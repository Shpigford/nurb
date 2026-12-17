import ImageIO
import Testing
import UIKit
import simd
@testable import nurb

@MainActor struct ScanGapsTests {
    // A picture frame with a real opening, or the identical mesh against
    // photos of a solid panel. Both meshes are closed, including the frame.
    private func panel(open: Bool = true, photoOpen: Bool = false, repeated: Bool = false,
                       contrast: CGFloat = 1, scale: Float = 1, pinBase: Float? = nil, twin: Bool = false) throws -> ScanModel {
        func bar(_ x: Float, _ z: Float, _ w: Float, _ h: Float) -> [SIMD3<Float>] {
            ScanAlignment.box(low: SIMD3(x, -5, z) * scale, size: SIMD3(w, 10, h) * scale)
        }
        let frame = bar(-50, -50, 20, 100) + bar(30, -50, 20, 100) + bar(-30, -50, 60, 20) + bar(-30, 30, 60, 20)
        let solid = bar(-50, -50, 100, 100)
        var photo = photoOpen ? frame : solid
        if let pinBase {
            photo += ScanAlignment.box(low: [-2, -2, pinBase], size: [4, 4, 66 - pinBase])
        }
        var mesh = open ? frame : solid
        if twin {
            mesh = tiledPanel()
            for x: Float in [-10, 10] {
                func vertex(_ i: Int, _ z: Float) -> SIMD3<Float> {
                    let angle = Float(i) * .pi / 16
                    return [x + 2.3 * cos(angle), 2.3 * sin(angle), z]
                }
                for i in 0..<32 {
                    let a = vertex(i, 50), b = vertex(i+1, 50)
                    let c = vertex(i+1, 66), d = vertex(i, 66)
                    photo += [a, b, c, a, c, d, d, c, [x, 0, 66]]
                }
            }
        }
        let stl = Scan.stl(triangles: mesh.count / 3) { i in (mesh[i*3], mesh[i*3+1], mesh[i*3+2]) }
        var cameras = [ScanViews.Viewpoint]()
        let format = UIGraphicsImageRendererFormat()
        format.scale = 1
        let image = UIGraphicsImageRenderer(size: CGSize(width: 768, height: 768), format: format).image { renderer in
            let context = renderer.cgContext
            context.setFillColor(UIColor.black.cgColor)
            context.fill(CGRect(x: 0, y: 0, width: 768, height: 768))
            context.setFillColor(UIColor(white: contrast, alpha: 1).cgColor)
            for i in 0..<9 {
                let x = i % 3 * 256, y = i / 3 * 256
                let rotation = simd_quatf(angle: repeated ? 0 : Float(i - 4) * .pi / 12, axis: [0, 1, 0])
                let eye = rotation.act([0, 0, 0.3 * scale])
                cameras.append(.init(tile: [x, y, 256, 256], pixels: [256, 256], orientation: 1,
                    translation: eye, rotationXYZW: rotation.vector,
                    intrinsicsColumns: [[500, 0, 0], [0, 500, 0], [128, 128, 1]]))
                for (j, p) in photo.enumerated() {
                    let q = rotation.inverse.act(SIMD3(p.x, p.z, -p.y) / 1000 - eye)
                    let pixel = CGPoint(x: CGFloat(Float(x + 128) - 500 * q.x / q.z),
                                        y: CGFloat(Float(y + 128) + 500 * q.y / q.z))
                    if j % 3 == 0 { context.move(to: pixel) } else { context.addLine(to: pixel) }
                    if j % 3 == 2 { context.fillPath() }
                }
            }
        }
        let views = ScanViews(image: try #require(image.cgImage), views: cameras)
        return try #require(ScanModel(stl: stl, views: views))
    }

    @Test func compareTheOpeningToIndependentVisibleEdges() throws {
        let missing = try panel()
        #expect(missing.gaps.likelyMissing)
        let real = try panel(photoOpen: true)
        #expect(real.gaps.checked >= 6 && real.gaps.suspect == 0)
        #expect(real.stl == missing.stl)
        #expect(try !panel(repeated: true).gaps.likelyMissing)
        #expect(try !panel(contrast: 0.02).gaps.likelyMissing)
        let check = try #require(ScanCheck(size: missing.size, inputs: ["", "", ""], photoMM: missing.photoSize))
        let sent = try #require(missing.reviewed(check, canAttach: false))
        #expect(sent.check?.report?.contains("missing surfaces") == true)
        #expect(sent.data == missing.stl)
    }

    @Test func photosRevealAPinOutsideTheClosedMesh() throws {
        let model = try panel(open: false, pinBase: 49)
        let tip = try #require(model.tip)
        #expect(tip.estimate.face == "+Z")
        #expect(abs(tip.estimate.extra - 16) < 2)
        #expect(!model.needsRetry)
        let check = try #require(ScanCheck(size: model.size, inputs: ["", "", ""], photoMM: model.photoSize))
        let scan = try #require(model.reviewed(check, canAttach: false))
        #expect(scan.data == model.stl)
        let sent = try #require(scan.check)
        let saved = try JSONDecoder().decode(ScanCheck.self, from: JSONEncoder().encode(sent))
        #expect(saved.missingTip == tip.estimate)
        #expect(saved.report?.contains("beyond the +Z end of the original scan") == true)
        let edited = try #require(ScanCheck(size: model.size, inputs: ["", "", "105"], photoMM: model.photoSize))
        #expect(model.checkingBody(edited).missingTip == tip.estimate)
    }

    @Test func additionalSideViewConfirmsTipWithoutChangingSharedPhotos() throws {
        let model = try panel(open: false, pinBase: 49)
        let full = try #require(model.views)
        let primary = [full.views[2], full.views[4], full.views[4]]
        let sheet = try #require(full.image.cropping(to: CGRect(x: 0, y: 0, width: 768, height: 512)))
        var views = ScanViews(image: sheet, views: primary)
        #expect(ScanModel(stl: model.stl, views: views)?.tip == nil)

        let extra = full.views[6]
        let tile = extra.tile.map(CGFloat.init)
        let crop = CGRect(x: tile[0], y: tile[1], width: tile[2], height: tile[3])
        let image = try #require(full.image.cropping(to: crop))
        let file = URL.temporaryDirectory.appending(path: String.newID() + ".png")
        defer { try? FileManager.default.removeItem(at: file) }
        let data = try #require(UIImage(cgImage: image).pngData())
        try data.write(to: file)
        let k = try #require(extra.intrinsicsColumns)
        let intrinsics = simd_float3x3(k[0], k[1], k[2])
        views.unused = [.init(url: file, position: primary[0].translation, rotation: primary[0].rotationXYZW,
                              intrinsics: intrinsics)]
        #expect(ScanModel(stl: model.stl, views: views)?.tip == nil)
        views.unused = [.init(url: file, position: extra.translation, rotation: extra.rotationXYZW,
                              intrinsics: intrinsics)]
        let recovered = try #require(ScanModel(stl: model.stl, views: views))
        let tip = try #require(recovered.tip)
        #expect(abs(tip.estimate.extra - 16) < 2)
        #expect(tip.tile.maxY <= CGFloat(sheet.height))
        let check = try #require(ScanCheck(size: recovered.size, inputs: ["", "", ""], photoMM: recovered.photoSize))
        let scan = try #require(recovered.reviewed(check, canAttach: true))
        #expect(scan.data == model.stl)
        let attachment = try #require(scan.views)
        let source = try #require(CGImageSourceCreateWithData(attachment.data as CFData, nil))
        let info = try #require(CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [CFString: Any])
        #expect(info[kCGImagePropertyPixelHeight] as? Int == sheet.height)
        let exif = try #require(info[kCGImagePropertyExifDictionary] as? [CFString: Any])
        let json = try #require(exif[kCGImagePropertyExifUserComment] as? String)
        let manifest = try JSONDecoder().decode(ScanViews.Manifest.self, from: Data(json.utf8))
        #expect(manifest.views.map(\.tile) == primary.map(\.tile))
        #expect(manifest.check?.missingTip == tip.estimate)
        #expect(!json.contains(file.lastPathComponent))
    }

    // Real scans have small triangles at the base of a pin. Tile the
    // panel and keep only outside faces, including the shared perimeter.
    private func tiledPanel() -> [SIMD3<Float>] {
        var vertices = [SIMD3<Float>]()
        for x in 0..<50 {
            for y in 0..<5 {
                let cell = ScanAlignment.box(low: [Float(2*x-50), Float(2*y-5), -50], size: [2, 2, 100])
                for (i, outer) in [true, true, y == 0, y == 4, x == 0, x == 49].enumerated() where outer {
                    vertices += cell[(6*i)..<(6*i+6)]
                }
            }
        }
        return vertices
    }

    @Test func pairedTipsOnlyWarnAndNeverChangeTheSTL() throws {
        let model = try panel(open: false, twin: true)
        let check = try #require(ScanCheck(size: model.size, inputs: ["", "", ""], photoMM: model.photoSize))
        for canAttach in [true, false] {
            let scan = try #require(model.reviewed(check, canAttach: canAttach))
            #expect(scan.data == model.stl)
            #expect(scan.original == nil)
            #expect(scan.check?.missingTip?.face == "+Z")
        }
    }

    @Test func skipUnconfirmedTips() throws {
        #expect(try panel(open: false).tip == nil)
        #expect(try panel(open: false, repeated: true, pinBase: 49).tip == nil)
        #expect(try panel(open: false, contrast: 0.02, pinBase: 49).tip == nil)
        #expect(try panel(open: false, pinBase: 55).tip == nil)
    }

    @Test func onlyReplaceWhenTheSecondBuildHasSupportingEvidence() async throws {
        let first = try panel()
        let better = try panel(open: false)
        var modes = [ScanBuild]()
        let recovered = try await ScanBuild.run { mode in
            modes.append(mode)
            return mode == .standard ? first : better
        }
        #expect(modes == [.standard, .sensitive])
        #expect(recovered.stl == better.stl)
        for alternative in [try panel(open: false, repeated: true), try panel(open: false, scale: 1.3), nil] {
            let kept = try await ScanBuild.run { mode in
                if mode == .standard { return first }
                guard let alternative else { throw ScanBuild.Problem.processing }
                return alternative
            }
            #expect(kept.stl == first.stl && kept.gaps.likelyMissing)
        }
        await #expect(throws: CancellationError.self) {
            try await ScanBuild.run { mode in
                if mode == .standard { return first }
                throw CancellationError()
            }
        }
    }
}
