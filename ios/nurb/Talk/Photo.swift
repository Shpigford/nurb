import CoreTransferable
import CryptoKit
import ImageIO
import UIKit
import UniformTypeIdentifiers

/// A photo made ready to send: small enough to travel, upright, and with nothing in it but
/// the picture, so where it was taken stays here.
struct Photo: Identifiable, Equatable, Sendable {
    static let most = 3
    private static let side = 2048

    let id: String
    let data: Data

    init?(id: String = .newID(), _ original: Data) {
        let options = [
            kCGImageSourceCreateThumbnailFromImageAlways: true,
            kCGImageSourceCreateThumbnailWithTransform: true,
            kCGImageSourceThumbnailMaxPixelSize: Self.side,
        ] as CFDictionary
        let out = NSMutableData()
        guard let source = CGImageSourceCreateWithData(original as CFData, nil),
            let image = CGImageSourceCreateThumbnailAtIndex(source, 0, options),
            let file = CGImageDestinationCreateWithData(out, UTType.jpeg.identifier as CFString, 1, nil)
        else { return nil }
        CGImageDestinationAddImage(file, image, [kCGImageDestinationLossyCompressionQuality: 0.82] as CFDictionary)
        guard CGImageDestinationFinalize(file) else { return nil }
        (self.id, data) = (id, out as Data)
    }

    /// One already made ready, read back from this phone.
    init(saved data: Data, id: String) { (self.id, self.data) = (id, data) }

    var sha256: String { SHA256.hash(data: data).map { String(format: "%02x", $0) }.joined() }
    var image: UIImage? { UIImage(data: data) }
}

/// A picture dragged in from another app.
struct DroppedPhoto: Transferable {
    let data: Data

    static var transferRepresentation: some TransferRepresentation {
        DataRepresentation(importedContentType: .image) { DroppedPhoto(data: $0) }
    }
}
