import Foundation
import ImageIO
import RealityKit
import UniformTypeIdentifiers
import simd

/// A reference photo the existing desktop attachment path can display, save and give to any
/// agent. Keep camera information with the pixels even through project checkout and sync.
struct ScanViews: Sendable {
    struct Shot: Sendable {
        let url: URL
        let position: SIMD3<Float>
        let rotation: SIMD4<Float>
        let intrinsics: simd_float3x3?
    }

    struct Viewpoint: Codable, Sendable {
        let tile: [Int] // left, top, width, height in the sheet, after applying EXIF orientation
        let pixels: [Int] // original sensor image, before orientation
        let orientation: Int
        let translation: SIMD3<Float>
        let rotationXYZW: SIMD4<Float>
        let intrinsicsColumns: [SIMD3<Float>]?
    }

    struct Manifest: Codable {
        let version: Int
        let originalSHA256: String?
        let stlSHA256: String
        let millimetresPerMetre: Float
        let yawRadians: Float
        let check: ScanCheck?
        let views: [Viewpoint]
    }

    let image: CGImage
    let views: [Viewpoint]
    // Local candidates for checking an ambiguous silhouette. Only the
    // original sheet and its viewpoints go into the attachment.
    var unused: [Shot] = []

    static func make(_ poses: PhotogrammetrySession.Poses) -> ScanViews? {
        let urls = poses.urlsBySample
        let shots = poses.posesBySample.keys.sorted().compactMap { id -> Shot? in
            guard let pose = poses.posesBySample[id], let url = urls[id] else { return nil }
            var k: simd_float3x3?
            if #available(iOS 26, *) { k = pose.intrinsics }
            return Shot(url: url, position: pose.translation, rotation: pose.rotation.vector, intrinsics: k)
        }
        return make(shots)
    }

    /// Spread views across camera directions, so lingering on one side doesn't fill the sheet.
    static func make(_ shots: [Shot]) -> ScanViews? {
        let side = 768, columns = min(4, shots.count), rows = min(3, (shots.count + 3) / 4)
        guard !shots.isEmpty, let canvas = CGContext(
            data: nil, width: side * columns, height: side * rows, bitsPerComponent: 8, bytesPerRow: 0,
            space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue
        ) else { return nil }
        canvas.setFillColor(red: 0.09, green: 0.11, blue: 0.14, alpha: 1)
        canvas.fill(CGRect(x: 0, y: 0, width: canvas.width, height: canvas.height))
        var remaining = shots
        var directions: [SIMD3<Float>] = []
        var views: [Viewpoint] = []
        func direction(_ shot: Shot) -> SIMD3<Float> {
            simd_quatf(vector: shot.rotation).act([0, 0, -1])
        }
        func distance(_ shot: Shot) -> Float {
            let ray = direction(shot)
            return directions.map { simd_distance_squared(ray, $0) }.min() ?? 0
        }
        while views.count < columns * rows, !remaining.isEmpty {
            let index = remaining.indices.max { distance(remaining[$0]) < distance(remaining[$1]) } ?? 0
            let shot = remaining.remove(at: index)
            let view = autoreleasepool { () -> Viewpoint? in
                let options = [
                    kCGImageSourceCreateThumbnailFromImageAlways: true,
                    kCGImageSourceCreateThumbnailWithTransform: true,
                    kCGImageSourceThumbnailMaxPixelSize: side,
                ] as CFDictionary
                guard let source = CGImageSourceCreateWithURL(shot.url as CFURL, nil),
                    let info = CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [CFString: Any],
                    let w = info[kCGImagePropertyPixelWidth] as? Int, let h = info[kCGImagePropertyPixelHeight] as? Int,
                    let photo = CGImageSourceCreateThumbnailAtIndex(source, 0, options)
                else { return nil }
                let x = views.count % columns * side + (side - photo.width) / 2
                let y = views.count / columns * side + (side - photo.height) / 2
                canvas.draw(photo, in: CGRect(x: x, y: canvas.height - y - photo.height, width: photo.width, height: photo.height))
                let k = shot.intrinsics ?? (try? PhotogrammetrySample(contentsOf: shot.url).camera?.intrinsics)
                return Viewpoint(
                    tile: [x, y, photo.width, photo.height], pixels: [w, h],
                    orientation: info[kCGImagePropertyOrientation] as? Int ?? 1,
                    translation: shot.position, rotationXYZW: shot.rotation,
                    intrinsicsColumns: k.map { [$0.columns.0, $0.columns.1, $0.columns.2] })
            }
            if let view {
                views.append(view)
                directions.append(direction(shot))
            }
        }
        guard !views.isEmpty, let image = canvas.makeImage() else { return nil }
        return ScanViews(image: image, views: views, unused: remaining)
    }

    func attachment(for scan: Scan, yaw: Float) -> Attachment? {
        let manifest = Manifest(
            version: 5, originalSHA256: scan.original?.sha256, stlSHA256: scan.sha256, millimetresPerMetre: 1000,
            yawRadians: yaw, check: scan.check, views: views)
        let data = NSMutableData()
        guard let json = try? JSONEncoder().encode(manifest),
            let output = CGImageDestinationCreateWithData(data, UTType.jpeg.identifier as CFString, 1, nil)
        else { return nil }
        // Re-encode from pixels. Never copy location, device or source file metadata.
        CGImageDestinationAddImage(output, image, [
            kCGImageDestinationLossyCompressionQuality: 0.87,
            kCGImagePropertyExifDictionary: [kCGImagePropertyExifUserComment: String(decoding: json, as: UTF8.self)],
        ] as CFDictionary)
        guard CGImageDestinationFinalize(output), data.length <= 10 << 20 else { return nil }
        return Attachment(name: "scan-views-\(scan.id).jpg", data: data as Data)
    }
}
