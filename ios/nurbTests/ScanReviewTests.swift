import Foundation
import ImageIO
import Testing
import UIKit
import simd

@testable import nurb

struct ScanReviewTests {
    private let obj = """
        v -0.02 0 0
        v 0.02 0 0
        v 0.02 0.03 0
        v -0.02 0.03 0
        v -0.02 0 -0.02
        f 1 2 3 4
        f 1 2 5
        """

    @Test func measurementsAreOptionalAndValidatedInMillimetres() throws {
        let bytes = try #require(Scan.stl(obj: obj))
        #expect(String(decoding: bytes.prefix(80), as: UTF8.self).trimmingCharacters(in: .whitespaces) == "nurb scan units=mm")
        let model = try #require(ScanModel(stl: bytes))
        #expect(simd_distance(model.estimate, [40, 20, 30]) < 0.001)
        for bad in ["0", "NaN", "infinity", "-30", "3,2,5", "300"] {
            #expect(ScanCheck(size: model.size, inputs: ["", "", bad]) == nil)
        }
        #expect(ScanCheck(size: model.size, inputs: ["", "", ""])?.report == nil)
        #expect(ScanModel(stl: bytes.dropLast()) == nil)
    }

    @Test func measuredAxesResizeIndependentlyWithoutPhotos() throws {
        let bytes = try #require(Scan.stl(obj: obj))
        let model = try #require(ScanModel(stl: bytes))
        let check = try #require(ScanCheck(size: model.size, inputs: ["39.25", "20,5", "30"]))
        let scan = try #require(model.reviewed(check, canAttach: true))
        let resized = try #require(ScanModel(stl: scan.data))
        #expect(simd_distance(resized.size, [39.25, 20.5, 30]) < 0.001)
        #expect(scan.original?.data == bytes && scan.views == nil)
        #expect(scan.original?.name == "original-scan-\(scan.id).stl")
        #expect(scan.check?.measuredMM == [39.25, 20.5, 30])
        #expect(check.report == "Width 39.25 mm (measured), Depth 20.5 mm (measured), Height 30.0 mm (measured)")
        let partial = try #require(ScanCheck(size: model.size, inputs: ["", "20", " "]))
        #expect(partial.measuredMM == [nil, 20, nil])
        #expect(partial.report?.contains("Width 40.00 mm (scan estimate)") == true)
    }

    @Test func unchangedGeometryNeedsNoBackupAndMinimumAppliesAfterResizing() throws {
        let points = ScanAlignment.box(low: .zero, size: [12, 8, 6])
        let bytes = Scan.stl(triangles: 12) { i in (points[i*3], points[i*3+1], points[i*3+2]) }
        let model = try #require(ScanModel(stl: bytes))
        let same = try #require(ScanCheck(size: model.size, inputs: ["12", "", ""]))
        let scan = try #require(model.reviewed(same, canAttach: true))
        #expect(scan.data == bytes && scan.original == nil)
        let tiny = try #require(ScanCheck(size: model.size, inputs: ["9", "", ""]))
        #expect(model.reviewed(tiny, canAttach: true) == nil)
    }

    @MainActor @Test func measurementsAndAutomaticPhotosSurviveOfflineAndLeaveWithTheScan() throws {
        let folder = URL.temporaryDirectory.appending(path: String.newID())
        defer { try? FileManager.default.removeItem(at: folder) }
        let bytes = try #require(Scan.stl(obj: obj))
        let model = try #require(ScanModel(stl: bytes, views: try makeSheet()))
        let check = try #require(ScanCheck(size: model.size, inputs: ["42", "19", "30.125"]))
        let scan = try #require(model.reviewed(check, canAttach: true))
        let sheet = try #require(scan.views)
        let agent = Agent(id: "agent", label: "Agent", maker: "Local")
        let app = AppState(reach: .demo, outbox: Outbox(folder: folder))
        app.send("Holder", photos: [], scan: scan, to: agent, chat: .newID(), part: nil)
        let message = try #require(app.outbox.messages.first)
        app.sendAgain(message, to: agent)
        let outbox = Outbox(folder: folder)
        outbox.load()
        let draft = try #require(outbox.messages.first)
        #expect(draft.text == "Holder")
        #expect(draft.sentText.hasPrefix("Holder\n\n" + (check.report ?? "")))
        #expect(draft.sentText.contains("Use the resized scan for fit."))
        #expect(draft.files?.map(\.displayName) == ["Original scan", "Scan photos"])
        #expect(draft.id != message.id && outbox.messages.count == 1)
        let restored = try #require(outbox.draftScan(draft))
        #expect(restored.data == scan.data && restored.check == check)
        #expect(restored.views?.data == sheet.data)
        #expect(restored.original?.data == bytes)
        outbox.remove(draft.id)
        #expect(outbox.scan(restored.id) == nil)
        let refs = try #require(draft.files)
        #expect(refs.allSatisfy { outbox.file($0) == nil })
    }

    @MainActor private func makeSheet() throws -> ScanViews {
        let file = URL.temporaryDirectory.appending(path: String.newID() + ".jpg")
        defer { try? FileManager.default.removeItem(at: file) }
        let image = UIGraphicsImageRenderer(size: CGSize(width: 80, height: 40)).image { ctx in
            UIColor.red.setFill()
            ctx.fill(CGRect(x: 0, y: 0, width: 80, height: 40))
        }
        let out = try #require(CGImageDestinationCreateWithURL(file as CFURL, "public.jpeg" as CFString, 1, nil))
        CGImageDestinationAddImage(out, try #require(image.cgImage), [
            kCGImagePropertyOrientation: 6,
            kCGImagePropertyGPSDictionary: [kCGImagePropertyGPSLatitude: 40.0, kCGImagePropertyGPSLatitudeRef: "N"],
        ] as CFDictionary)
        #expect(CGImageDestinationFinalize(out))
        let shots = (0..<16).map { i in
            ScanViews.Shot(url: file, position: [Float(i), 0, 1],
                           rotation: simd_quatf(angle: Float(i) * .pi / 8, axis: [0, 1, 0]).vector,
                           intrinsics: matrix_identity_float3x3)
        }
        return try #require(ScanViews.make(shots))
    }

    @MainActor @Test func sheetKeepsTheCameraForEachTileAndDropsPrivateMetadata() throws {
        let bytes = try #require(Scan.stl(obj: obj))
        let views = try makeSheet()
        #expect(views.unused.count == 4)
        #expect(views.unused.allSatisfy { shot in !views.views.contains { $0.translation == shot.position } })
        let model = try #require(ScanModel(stl: bytes, views: views))
        let check = try #require(ScanCheck(size: model.size, inputs: ["40.8", "", "31.4"]))
        let scan = try #require(model.reviewed(check, canAttach: true))
        let attachment = try #require(scan.views)
        #expect(attachment.name == "scan-views-\(scan.id).jpg")
        let source = try #require(CGImageSourceCreateWithData(attachment.data as CFData, nil))
        let info = try #require(CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [CFString: Any])
        #expect(info[kCGImagePropertyGPSDictionary] == nil)
        let exif = try #require(info[kCGImagePropertyExifDictionary] as? [CFString: Any])
        let json = try #require(exif[kCGImagePropertyExifUserComment] as? String)
        let manifest = try JSONDecoder().decode(ScanViews.Manifest.self, from: Data(json.utf8))
        #expect(manifest.version == 5 && manifest.check == scan.check)
        #expect(manifest.yawRadians == model.yaw)
        #expect(manifest.views.count == 12)
        #expect(manifest.views[0].translation.x == 0)
        #expect(manifest.views[1].translation.x == 8)
        #expect(manifest.views[0].orientation == 6)
        #expect(manifest.views[0].tile[2] < manifest.views[0].tile[3])
        #expect(manifest.views[0].intrinsicsColumns?.last == [0, 0, 1])
        #expect(manifest.stlSHA256 == scan.sha256)
        #expect(manifest.originalSHA256 == Scan(data: bytes).sha256)
        let resized = try #require(ScanModel(stl: scan.data))
        let scale = try #require(manifest.check?.scale)
        for (point, raw) in zip(resized.points, model.points) {
            #expect(simd_distance(point / scale, raw) < 0.001)
        }
        #expect(abs(manifest.millimetresPerMetre - 1000) < 0.01)
    }
}
