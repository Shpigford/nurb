import ImageIO
import Testing
import UIKit
import UniformTypeIdentifiers
@testable import nurb

/// A see-through picture reaches the agent as it looks, not with its faint parts made solid.
struct PhotoTests {
    @Test func aFaintShadowStaysFaint() throws {
        // Black at 10% strength, the way a soft shadow under a cut-out is drawn.
        let format = UIGraphicsImageRendererFormat()
        format.opaque = false
        let png = UIGraphicsImageRenderer(size: CGSize(width: 40, height: 40), format: format).pngData { context in
            UIColor.black.withAlphaComponent(0.1).setFill()
            context.fill(CGRect(x: 0, y: 0, width: 40, height: 40))
        }
        let photo = try #require(Photo(png))
        let image = try #require(CGImageSourceCreateWithData(photo.data as CFData, nil).flatMap { CGImageSourceCreateImageAtIndex($0, 0, nil) })
        var pixel = [UInt8](repeating: 0, count: 4)
        let context = try #require(
            CGContext(data: &pixel, width: 1, height: 1, bitsPerComponent: 8, bytesPerRow: 4, space: CGColorSpace(name: CGColorSpace.sRGB)!,
                bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue))
        context.draw(image, in: CGRect(x: 0, y: 0, width: 1, height: 1))
        // About 230: ImageIO puts it on white. Dropping the transparency would give 0.
        #expect(pixel[0] > 200)
    }
}
