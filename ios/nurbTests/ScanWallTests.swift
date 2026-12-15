import Foundation
import Testing
import simd
@testable import nurb

struct ScanWallTests {
    /// Cut a slot across the angular seam. The intact far side hides the
    /// opening in a front projection. The rim and base are always continuous.
    private func tube(gap: Range<Int>, halfWidth: Int = 5, rotation: Float = 0) throws -> ScanModel {
        var points = [SIMD3<Float>]()
        func vertex(_ i: Int, _ level: Int) -> SIMD3<Float> {
            let phi = Float(i % 120) * .pi / 60 + rotation
            return [40 * cos(phi) + 8, 40 * sin(phi) - 5, Float(level) * 2.5 + 4]
        }
        for level in 0..<40 {
            for i in 0..<120 {
                if gap.contains(level) && min(i, 119 - i) < halfWidth { continue }
                let a = vertex(i, level), b = vertex(i + 1, level)
                let c = vertex(i, level + 1), d = vertex(i + 1, level + 1)
                points += [a, b, c, b, d, c]
            }
        }
        let stl = Scan.stl(triangles: points.count / 3) { i in
            (points[i * 3], points[i * 3 + 1], points[i * 3 + 2])
        }
        return try #require(ScanModel(stl: stl))
    }

    @Test func hiddenGapAcrossSeamIsShownWithoutChangingTheExport() throws {
        for angle: Float in [0, 1.2, -1.7] {
            let model = try tube(gap: 18..<32, rotation: angle)
            let wall = try #require(model.wall)
            #expect((45...80).contains(wall.height))
            #expect(wall.estimate.allSatisfy { abs(length($0) - 40) < 0.1 })
            #expect(!model.needsRetry)
            let check = try #require(ScanCheck(size: model.size, inputs: ["", "", ""]))
            let result = try #require(model.reviewed(check, canAttach: false))
            #expect(result.check?.possibleGaps == true)
            #expect(result.data == model.stl)
            #expect(result.triangles == (120 * 40 - 10 * 14) * 2)
        }
    }

    @Test func ignoreChipsAndRequireEvidenceOnRetry() throws {
        let intact = try tube(gap: 0..<0)
        let chip = try tube(gap: 18..<19)
        let broken = try tube(gap: 18..<32)
        let mostlyMissing = try tube(gap: 16..<35, halfWidth: 35)
        #expect(intact.wall == nil && chip.wall == nil)
        #expect(intact.improvesWall(of: broken))
        #expect(!mostlyMissing.improvesWall(of: broken))
        #expect(!broken.improvesWall(of: intact))
    }

    @Test func aPhotoRetryNeedsDistinctFrontViewsWithoutVisibleEdges() throws {
        let gap = try #require(tube(gap: 18..<32, rotation: -.pi / 2).wall)
        func camera(_ angle: Float) throws -> ScanPhotoBox.Camera {
            let rotation = simd_quatf(angle: angle, axis: [0, 1, 0])
            let eye = rotation.act([0, 0, 0.3]) + SIMD3<Float>(0.008, Float(gap.centre.z / 1000), 0.005)
            let view = ScanViews.Viewpoint(tile: [0, 0, 256, 256], pixels: [256, 256], orientation: 1,
                translation: eye, rotationXYZW: rotation.vector,
                intrinsicsColumns: [[500, 0, 0], [0, 500, 0], [128, 128, 1]])
            return try #require(ScanPhotoBox.Camera(view, yaw: 0, width: 256, height: 256))
        }
        let front = try camera(0), side = try camera(0.35), back = try camera(.pi)
        var pixels = [UInt8](repeating: 70, count: 256 * 256)
        pixels.withUnsafeBufferPointer { buffer in
            let sheet = ScanPhotoBox.Sheet(pixels: buffer, width: 256)
            #expect(gap.blendsIntoWall(sheet, cameras: [front, side]))
            #expect(!gap.blendsIntoWall(sheet, cameras: [front, front, back]))
        }
        for i in pixels.indices where (120..<136).contains(i % 256) { pixels[i] = 220 }
        pixels.withUnsafeBufferPointer { buffer in
            let sheet = ScanPhotoBox.Sheet(pixels: buffer, width: 256)
            #expect(!gap.blendsIntoWall(sheet, cameras: [front, side]))
        }
    }

    @Test func textureTipNeedsRepeatedFramesAndClearsWithDetail() {
        var texture = ScanTexture()
        let plain = ScanTexture.plain(width: 768, height: 1024) { x, _ in x / 4 }
        let patterned = ScanTexture.plain(width: 768, height: 1024) { x, y in
            (x / 8 + y / 8).isMultiple(of: 2) ? 20 : 160
        }
        #expect(plain && !patterned)
        for sample in [plain, plain, patterned, plain, plain] { texture.observe(plain: sample) }
        #expect(!texture.suggestTape)
        texture.observe(plain: plain)
        #expect(texture.suggestTape)
        for _ in 0..<3 { texture.observe(plain: patterned) }
        #expect(!texture.suggestTape)
    }
}
