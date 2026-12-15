import Foundation
import Testing
import simd

@testable import nurb

struct ScanAlignmentTests {
    private func mesh(_ points: [SIMD3<Float>], angle: Float = 0) throws -> ScanModel {
        let rotation = simd_quatf(angle: angle, axis: [0, 0, 1])
        let data = Scan.stl(triangles: points.count / 3) { i in
            (rotation.act(points[3 * i]), rotation.act(points[3 * i + 1]), rotation.act(points[3 * i + 2]))
        }
        return try #require(ScanModel(stl: data))
    }

    @Test func rotationIsRemovedAndDoesNotReturnOnExport() throws {
        let size = SIMD3<Float>(69, 69, 34)
        let corners = ScanAlignment.box(low: [-32, -30, 2], size: size)
        for degrees: Float in [-44, -10.8, -5, 0, 12, 44] {
            let angle = degrees * .pi / 180
            let model = try mesh(corners, angle: angle)
            #expect(abs(model.yaw + angle) < 0.0001)
            #expect(simd_distance(model.size, size) < 0.001)
            let exported = try #require(ScanModel(stl: model.stl))
            #expect(exported.yaw == 0)
            #expect(simd_distance(exported.size, size) < 0.001)
            #expect(abs(exported.low.z - 2) < 0.001)
        }
    }

    @Test func aPartialScanKeepsEveryTriangleWithoutFillingInAWall() throws {
        let points = ScanAlignment.box(low: [-30, -30, 0], size: [70, 68, 34])
        let model = try mesh(Array(points.dropLast(6)), angle: 0.22)
        let check = try #require(ScanCheck(size: model.size, inputs: ["69", "", "34.5"]))
        let sent = try #require(model.reviewed(check, canAttach: true))
        #expect(sent.original?.data == model.stl && sent.triangles == 10)
        #expect(sent.attachments.count == 1)
        #expect(simd_distance(model.estimate, [70, 68, 34]) < 0.001)
        #expect(check.measuredMM == [69, nil, 34.5])
        let exported = try #require(ScanModel(stl: sent.data))
        #expect(simd_distance(exported.size, [69, 68, 34.5]) < 0.001)
        for i in stride(from: 0, to: exported.points.count, by: 3) {
            let a = exported.points[i], b = exported.points[i + 1], c = exported.points[i + 2]
            let normal = simd_normalize(simd_cross(b - a, c - a))
            let saved = sent.data.withUnsafeBytes { raw in
                SIMD3<Float>((0..<3).map { raw.loadUnaligned(fromByteOffset: 84 + i / 3 * 50 + $0 * 4, as: Float.self) })
            }
            #expect(simd_distance(normal, saved) < 0.001)
        }
    }

    @Test func roundRimWithSideHandleMeasuresThroughTheHandle() throws {
        var body = [SIMD3<Float>]()
        for i in 0..<64 {
            let angle = Float(i) * .pi / 32
            let next = Float(i + 1) * .pi / 32
            body += [[40 * cos(angle), 40 * sin(angle), 90], [40 * cos(next), 40 * sin(next), 90], [0, 0, 0]]
        }
        let handle = ScanAlignment.box(low: [55, -4, 20], size: [15, 8, 50])
        for angle: Float in [-2.5, -0.55, 0.43, 1.2] {
            let model = try mesh(body + handle, angle: angle)
            #expect(simd_distance(model.size, [110, 80, 90]) < 0.001)
            #expect(abs(model.yaw + angle) < 0.0001)
            #expect(ScanModel(stl: model.stl)?.yaw == 0)
        }
    }

    @Test func aCylinderKeepsItsShapeAndAngle() throws {
        var points = [SIMD3<Float>]()
        let top = SIMD3<Float>(0, 0, 12)
        func rim(_ i: Int) -> SIMD3<Float> {
            let a = Float(i) * .pi / 64
            return [30 * cos(a), 30 * sin(a), 0]
        }
        for i in 0..<128 {
            let a = rim(i), b = rim(i + 1)
            points += [a, b, b + top, a, b + top, a + top, top, a + top, b + top]
        }
        let model = try mesh(points, angle: 0.15)
        #expect(ScanAlignment.flatCoverage(model.points, low: model.low, size: model.size) < 0.35)
        #expect(model.yaw == 0)
    }
}

extension ScanAlignment {
    static func box(low: Point, size: Point) -> [Point] {
        let corners = (0..<8).map { i in
            low + Point(i & 1 == 0 ? 0 : size.x, i & 2 == 0 ? 0 : size.y, i & 4 == 0 ? 0 : size.z)
        }
        let faces = [[0, 2, 3, 1], [4, 5, 7, 6], [0, 1, 5, 4], [2, 6, 7, 3], [0, 4, 6, 2], [1, 3, 7, 5]]
        return faces.flatMap { face in [0, 1, 2, 0, 2, 3].map { corners[face[$0]] } }
    }
}
