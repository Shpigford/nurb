import CoreGraphics
import Foundation
import Testing
import simd
@testable import nurb

struct ScanWallTests {
    /// Cut a slot across the angular seam. The intact far side hides the
    /// opening in a front projection. The rim and base are always continuous.
    private func tube(gap: Range<Int>, halfWidth: Int = 5, rotation: Float = 0,
                      taper: Float = 0, oval: Float = 0, handle: Bool = false) throws -> ScanModel {
        var points = [SIMD3<Float>]()
        func vertex(_ i: Int, _ level: Int) -> SIMD3<Float> {
            let phi = Float(i % 120) * .pi / 60 + rotation
            let radius = 40 - taper * Float(40 - level) / 40
            let extra = level < 36 ? oval : 0
            return [(radius + extra) * cos(phi) + 8, radius * sin(phi) - 5, Float(level) * 2.5 + 4]
        }
        for level in 0..<40 {
            for i in 0..<120 {
                if gap.contains(level) && min(i, 119 - i) < halfWidth { continue }
                let a = vertex(i, level), b = vertex(i + 1, level)
                let c = vertex(i, level + 1), d = vertex(i + 1, level + 1)
                points += [a, b, c, b, d, c]
            }
        }
        if handle {
            for z: Float in [24, 74] {
                points += ScanAlignment.box(low: [46, -10, z], size: [32, 10, 10])
            }
            points += ScanAlignment.box(low: [68, -10, 34], size: [10, 10, 40])
        }
        let stl = Scan.stl(triangles: points.count / 3) { i in
            (points[i * 3], points[i * 3 + 1], points[i * 3 + 2])
        }
        return try #require(ScanModel(stl: stl))
    }

    @Test func diameterExcludesHandleAndNeverChangesTheScan() throws {
        let model = try tube(gap: 0..<0, handle: true)
        #expect(abs(model.size.x - 110) < 0.1)
        let diameter = try #require(model.bodyDiameter)
        #expect(abs(diameter - 80) < 0.1)
        let check = try #require(ScanCheck(size: model.size, inputs: ["", "", ""]))
        let scan = try #require(model.reviewed(check, canAttach: true))
        #expect(scan.data == model.stl)
        let stored = try JSONDecoder().decode(ScanCheck.self, from: JSONEncoder().encode(scan.check))
        #expect(stored.report?.contains("Estimated body diameter is 80.0 mm halfway up") == true)
        let edited = try #require(ScanCheck(size: model.size, inputs: ["", "79", ""]))
        #expect(model.checkingBody(edited).bodyDiameterMM == nil)
        #expect(model.reviewed(edited, canAttach: false)?.check?.bodyDiameterMM == nil)
    }

    @Test func diameterRequiresCompleteStraightRoundSections() throws {
        #expect(try tube(gap: 18..<32).bodyDiameter == nil)
        #expect(try tube(gap: 16..<35, halfWidth: 35).bodyDiameter == nil)
        #expect(try tube(gap: 0..<0, taper: 5).bodyDiameter == nil)
        #expect(try tube(gap: 0..<0, oval: 4).bodyDiameter == nil)
    }

    @Test func aShortScanRecoversHeightBeforeCalibratingDiameter() throws {
        let tube = try tube(gap: 0..<0)
        // Render the side view by intersecting each camera ray with an
        // 80 mm cylinder, 105 mm tall. The mesh is missing 5 mm of height.
        let context = try #require(CGContext(data: nil, width: 256, height: 256,
            bitsPerComponent: 8, bytesPerRow: 256, space: CGColorSpaceCreateDeviceGray(),
            bitmapInfo: CGImageAlphaInfo.none.rawValue))
        context.setFillColor(gray: 0, alpha: 1)
        context.fill(CGRect(x: 0, y: 0, width: 256, height: 256))
        context.setFillColor(gray: 1, alpha: 1)
        for x in 0..<256 {
            let slope = (Double(x) + 0.5 - 128) / 500
            let a = 1 + slope * slope
            let disc = 300 * 300 - a * (300 * 300 - 40 * 40)
            guard disc >= 0 else { continue }
            let depth = (300 - sqrt(disc)) / a
            let half = 52.5 * 500 / depth
            context.fill(CGRect(x: Double(x), y: 128 - half, width: 1, height: 2 * half))
        }
        let cameras = (0..<12).map { i in
            let pose = simd_quatf(angle: Float(i) * .pi / 6, axis: [0, 1, 0])
            return ScanViews.Viewpoint(tile: [0, 0, 256, 256], pixels: [256, 256], orientation: 1,
                translation: pose.act([0, 0, 0.3]) + [0.008, 0.054, 0.005], rotationXYZW: pose.vector,
                intrinsicsColumns: [[500, 0, 0], [0, 500, 0], [128, 128, 1]])
        }
        let image = try #require(context.makeImage())
        let views = ScanViews(image: image, views: cameras)
        let model = try #require(ScanModel(stl: tube.stl, views: views))
        let height = try #require(model.bodyPhotoHeight)
        #expect(abs(height - 105) < 0.5)
        let check = try #require(ScanCheck(size: model.size, inputs: ["", "", "108"]))
        let preview = model.checkingBody(check)
        let sent = try #require(model.reviewed(preview, canAttach: false))
        #expect(sent.check == preview)
        let diameter = try #require(preview.bodyDiameterMM)
        #expect(abs(diameter - 80 * 108 / 105) < 0.6)
        #expect(preview.report?.contains("108.0 mm (measured)") == true)
        #expect(preview.report?.contains("scale for the diameter estimate") == true)
        let resized = try #require(ScanModel(stl: sent.data))
        #expect(distance(resized.size, [80, 80, 108]) < 0.1)
        for input in ["", "105", "120"] {
            let original = try #require(ScanCheck(size: model.size, inputs: ["", "", input]))
            let unchecked = model.checkingBody(original)
            #expect(unchecked.diameterScale == nil)
            #expect(unchecked.bodyDiameterMM == model.bodyDiameter)
            if input.isEmpty {
                #expect(unchecked.report?.contains("mm (photo estimate)") == true)
                #expect(model.reviewed(original, canAttach: false)?.data == model.stl)
            }
        }
    }

    @Test func oppositePhotoEdgesNeedIndependentViewsAndMeshAgreement() throws {
        // At 300 mm, a 76 mm cylinder with a 500 px focal length spans 128 px.
        let cameras = try (0..<12).map { i in
            let pose = simd_quatf(angle: Float(i) * .pi / 6, axis: [0, 1, 0])
            let view = ScanViews.Viewpoint(tile: [0, 0, 256, 256], pixels: [256, 256], orientation: 1,
                translation: pose.act([0, 0, 0.3]), rotationXYZW: pose.vector,
                intrinsicsColumns: [[500, 0, 0], [0, 500, 0], [128, 128, 1]])
            return try #require(ScanPhotoBox.Camera(view, yaw: 0, width: 256, height: 256))
        }
        let pixels = (0..<256*256).map { UInt8((64..<192).contains($0 % 256) ? 220 : 10) }
        try pixels.withUnsafeBufferPointer { buffer in
            let sheet = ScanPhotoBox.Sheet(pixels: buffer, width: 256)
            let body = ScanPhotoBox.Box(centre: .zero, half: [40, 40, 50])
            let value = try #require(ScanPhotoBox.diameter(body, cameras, sheet))
            #expect(abs(value - 76) < 0.3)
            #expect(ScanPhotoBox.bodyHeight(body, diameter: value, cameras: cameras, sheet: sheet) == nil)
            #expect(ScanPhotoBox.diameter(body, Array(repeating: cameras[0], count: 12), sheet) == nil)
            let smaller = ScanPhotoBox.Box(centre: .zero, half: [35, 35, 50])
            #expect(ScanPhotoBox.diameter(smaller, cameras, sheet) == nil)
        }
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
