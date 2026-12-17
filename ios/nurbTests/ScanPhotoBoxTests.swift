import Testing
import UIKit
import simd

@testable import nurb

@MainActor struct ScanPhotoBoxTests {
    private let size = SIMD3<Float>(54, 29, 78)
    private let actual = SIMD3<Float>(51, 26, 75)

    /// Render a known box from a ring of cameras without calling the estimator's projection.
    private func sheet(disagree: Bool = false) throws -> ScanViews {
        var cameras = [ScanViews.Viewpoint]()
        let format = UIGraphicsImageRendererFormat()
        format.scale = 1
        let image = UIGraphicsImageRenderer(size: CGSize(width: 1024, height: 768), format: format).image { renderer in
            let context = renderer.cgContext
            context.setFillColor(UIColor.black.cgColor)
            context.fill(CGRect(x: 0, y: 0, width: 1024, height: 768))
            context.setFillColor(UIColor.white.cgColor)
            for i in 0..<12 {
                let x = i % 4 * 256, y = i / 4 * 256
                let around = simd_quatf(angle: Float(i) * .pi / 6 + 0.2, axis: [0, 1, 0])
                let rotation = around * simd_quatf(angle: -0.42, axis: [1, 0, 0])
                let eye = rotation.act([0, 0, 0.3])
                cameras.append(.init(tile: [x, y, 256, 256], pixels: [256, 256], orientation: 1,
                    translation: eye, rotationXYZW: rotation.vector,
                    intrinsicsColumns: [[500, 0, 0], [0, 500, 0], [128, 128, 1]]))
                let sides = disagree && i % 3 == 1 ? size * 1.1 : actual
                let vertices = ScanAlignment.box(low: -sides / 2, size: sides)
                for (j, point) in vertices.enumerated() {
                    let p = rotation.inverse.act(SIMD3(point.x, point.z, -point.y) / 1000 - eye)
                    let px = Float(x + 128) - 500 * p.x / p.z
                    let py = Float(y + 128) + 500 * p.y / p.z
                    let pixel = CGPoint(x: CGFloat(px), y: CGFloat(py))
                    if j % 3 == 0 { context.move(to: pixel) } else { context.addLine(to: pixel) }
                    if j % 3 == 2 { context.fillPath() }
                }
            }
        }
        return ScanViews(image: try #require(image.cgImage), views: cameras)
    }

    @Test func estimateUsesHeldOutViewsAndLeavesTheMeasurementsAlone() throws {
        let views = try sheet()
        let points = ScanAlignment.box(low: -size / 2, size: size)
        let bytes = Scan.stl(triangles: 12) { i in (points[i*3], points[i*3+1], points[i*3+2]) }
        let model = try #require(ScanModel(stl: bytes, views: views))
        let photo = try #require(model.photoSize)
        #expect(abs(photo - actual).max() < 0.5)
        #expect(model.estimate == photo)
        let check = try #require(ScanCheck(size: size, inputs: ["52.1", "", ""], photoMM: photo))
        let sent = try #require(model.reviewed(check, canAttach: true))
        #expect(sent.original?.data == bytes && sent.views != nil && sent.attachments.count == 2)
        let resized = try #require(ScanModel(stl: sent.data))
        #expect(simd_distance(resized.size, [52.1, size.y, size.z]) < 0.001)
        #expect(check.measuredMM == [52.1, nil, nil])
        #expect(check.report?.contains("Width 52.1 mm (measured)") == true)
        #expect(check.report?.contains(String(format: "Depth %.2f mm (photo estimate)", photo.y)) == true)
        let legacy = try #require(model.reviewed(check, canAttach: false))
        #expect(legacy.data == sent.data && legacy.attachments.isEmpty && legacy.check == check)
    }

    @Test func sharesViewsEvenWhenTheEstimateIsRejectedAndNoMeasurementsAreKnown() throws {
        let views = try sheet(disagree: true)
        let points = ScanAlignment.box(low: -size / 2, size: size)
        let bytes = Scan.stl(triangles: 12) { i in (points[i*3], points[i*3+1], points[i*3+2]) }
        let model = try #require(ScanModel(stl: bytes, views: views))
        #expect(model.photoSize == nil && model.estimate == size)
        let check = try #require(ScanCheck(size: size, inputs: ["", "", ""]))
        let sent = try #require(model.reviewed(check, canAttach: true))
        #expect(sent.data == bytes && sent.views != nil && sent.check?.report == nil)
    }

    @Test func strayTrianglesDoNotSetTheStartingThicknessOrDisappearFromTheExport() throws {
        // The two tiny outliers inflate depth by 38%. The measured surfaces are still broad.
        var points = ScanAlignment.box(low: -size / 2, size: size)
        for y: Float in [-20, 20] {
            points += [[-1, y, 0], [1, y, 0], [0, y, 1]]
        }
        let bytes = Scan.stl(triangles: points.count / 3) { i in (points[3*i], points[3*i+1], points[3*i+2]) }
        let views = try sheet()
        let model = try #require(ScanModel(stl: bytes, views: views))
        #expect(model.size.y == 40)
        #expect(ScanPhotoBox.estimate(views, low: model.low, size: model.size, yaw: 0) == nil)
        let photo = try #require(model.photoSize)
        #expect(abs(photo - actual).max() < 0.5)
        let check = try #require(ScanCheck(size: model.size, inputs: ["", "", ""], photoMM: photo))
        let saved = try #require(model.reviewed(check, canAttach: true))
        #expect(saved.data == bytes)
        #expect(saved.check?.report?.contains("may miss protrusions") == true)
        let conflicting = try #require(ScanModel(stl: bytes, views: try sheet(disagree: true)))
        #expect(conflicting.photoSize == nil)
    }

    @Test func oneLongMeasurementRefinesOnlyEstimates() throws {
        let photo = SIMD3<Float>(52.50, 25.68, 78.81)
        let check = try #require(ScanCheck(size: size, inputs: ["", "", "76.2"], photoMM: photo))
        #expect(abs(check.estimate(0) - 50.76) < 0.01)
        #expect(abs(check.estimate(1) - 24.83) < 0.01)
        #expect(check.estimate(2) == photo.z)
        #expect(check.photoMM == photo)
        #expect(check.exportSize == [54, 29, 76.2])
        #expect(check.measuredMM == [nil, nil, 76.2])
        #expect(check.report?.contains("scaled photo estimate") == true)
        #expect(check.report?.contains("Height 76.2 mm (measured)") == true)
        let saved = try JSONEncoder().encode(check)
        #expect(try JSONDecoder().decode(ScanCheck.self, from: saved) == check)
        for inputs in [["", "26", ""], ["", "", "60"], ["50", "", "76.2"], ["", "", ""]] {
            let independent = try #require(ScanCheck(size: size, inputs: inputs, photoMM: photo))
            #expect(independent.photoScale == nil)
            #expect(independent.estimate(1) == photo.y)
        }
    }

    @Test func earlierPhotoChecksStayUnscaledAfterRestoringADraft() throws {
        let old = #"{"scannedMM":[54,29,78],"measuredMM":[null,null,76.2],"photoMM":[52.5,25.68,78.81]}"#
        let check = try JSONDecoder().decode(ScanCheck.self, from: Data(old.utf8))
        #expect(check.photoScale == nil)
        #expect(check.estimate(0) == 52.5)
        #expect(check.exportSize == [54, 29, 76.2])
    }

    @Test func narrowProtrusionsRemainInTheScanAndOverrideOnlyWithAMeasurement() throws {
        let body = ScanAlignment.box(low: -size / 2, size: size)
        let button = ScanAlignment.box(low: [-4, 14.5, -5], size: [8, 8, 10])
        let points = body + button
        let bytes = Scan.stl(triangles: points.count / 3) { i in (points[3*i], points[3*i+1], points[3*i+2]) }
        let model = try #require(ScanModel(stl: bytes, views: try sheet()))
        #expect(model.size.y == 37)
        let photo = try #require(model.photoSize)
        let check = try #require(ScanCheck(size: model.size, inputs: ["", "", "75"], photoMM: photo))
        #expect(check.exportSize.y == 37)
        #expect(check.report?.contains("may miss protrusions") == true)
        let sent = try #require(model.reviewed(check, canAttach: true))
        #expect(sent.original?.data == bytes)
        let restored = try #require(ScanModel(stl: sent.data))
        #expect(restored.size.y == 37)
        #expect(restored.size.z == 75)
    }

    @Test func skipsInconsistentAndRepeatedViews() throws {
        let views = try sheet(disagree: true)
        let repeated = ScanViews(image: views.image, views: Array(repeating: views.views[0], count: 12))
        for samples in [views, repeated, ScanViews(image: views.image, views: Array(views.views.prefix(8)))] {
            #expect(ScanPhotoBox.estimate(samples, low: -size/2, size: size, yaw: 0) == nil)
        }
    }

    @Test func portraitCameraUsesTheUprightTileAfterBedRotation() throws {
        let view = ScanViews.Viewpoint(tile: [20, 10, 200, 400], pixels: [800, 400], orientation: 6,
            translation: [0, 0, 0.5], rotationXYZW: [0, 0, 0, 1],
            intrinsicsColumns: [[500, 0, 0], [0, 500, 0], [400, 200, 1]])
        let camera = try #require(ScanPhotoBox.Camera(view, yaw: .pi/2, width: 240, height: 420))
        #expect(distance(camera.project([0, 40, 10]), [125, 230]) < 0.001)
    }
}
