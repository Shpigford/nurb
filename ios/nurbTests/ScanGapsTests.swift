import Testing
import UIKit
import simd
@testable import nurb

@MainActor struct ScanGapsTests {
    // A picture frame with a real opening, or the identical mesh against
    // photos of a solid panel. Both meshes are closed, including the frame.
    private func panel(open: Bool = true, photoOpen: Bool = false, repeated: Bool = false,
                       contrast: CGFloat = 1, scale: Float = 1) throws -> ScanModel {
        func bar(_ x: Float, _ z: Float, _ w: Float, _ h: Float) -> [SIMD3<Float>] {
            ScanAlignment.box(low: SIMD3(x, -5, z) * scale, size: SIMD3(w, 10, h) * scale)
        }
        let frame = bar(-50, -50, 20, 100) + bar(30, -50, 20, 100) + bar(-30, -50, 60, 20) + bar(-30, 30, 60, 20)
        let solid = bar(-50, -50, 100, 100)
        let mesh = open ? frame : solid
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
                for (j, p) in (photoOpen ? frame : solid).enumerated() {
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
