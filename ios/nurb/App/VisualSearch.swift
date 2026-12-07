// The simulator has no Visual Intelligence, so this is on a phone or an iPad only.
#if canImport(VisualIntelligence)
import AppIntents
import ImageIO
import UniformTypeIdentifiers
import VideoToolbox
import VisualIntelligence

/// nurb in Visual Intelligence. Whatever the camera or a screenshot shows, nurb offers one
/// thing: a new part made for it. Tapping it opens the library with the picture in the new
/// part's message, and the person says what they want.
@available(iOS 26.0, *)
struct PictureSearch: IntentValueQuery {
    func values(for input: SemanticContentDescriptor) async throws -> [PictureForPart] {
        // With no computer there is nobody to make it.
        guard Keychain.read() != nil, let picture = input.pixelBuffer.flatMap(Looked.keep) else { return [] }
        return [PictureForPart(id: picture)]
    }
}

/// A picture Visual Intelligence handed over, by the name it is kept under here.
@available(iOS 26.0, *)
struct PictureForPart: AppEntity {
    static var typeDisplayRepresentation: TypeDisplayRepresentation { "New part" }
    static var defaultQuery: PictureForPartQuery { PictureForPartQuery() }

    let id: String

    var displayRepresentation: DisplayRepresentation {
        DisplayRepresentation(
            title: "Make a part for this", subtitle: "Start a new part in nurb with this picture",
            image: Looked.thumbnail(id).map { .init(data: $0) })
    }
}

@available(iOS 26.0, *)
struct PictureForPartQuery: EntityQuery {
    func entities(for identifiers: [String]) async throws -> [PictureForPart] {
        identifiers.filter { Looked.picture($0) != nil }.map(PictureForPart.init)
    }
}

@available(iOS 26.0, *)
struct OpenPictureForPart: OpenIntent {
    static var title: LocalizedStringResource { "Make a part for this" }

    @Parameter(title: "Picture") var target: PictureForPart
    @Dependency private var state: AppState

    @MainActor func perform() async throws -> some IntentResult {
        if let picture = Looked.picture(target.id) { state.bring([picture]) }
        return .result()
    }
}

/// "More results" under nurb's answer, which opens the app with the same picture.
@available(iOS 26.0, *)
@AppIntent(schema: .visualIntelligence.semanticContentSearch)
struct PictureSearchInApp: AppIntent {
    static var openAppWhenRun: Bool { true }

    var semanticContent: SemanticContentDescriptor
    @Dependency private var state: AppState

    @MainActor func perform() async throws -> some IntentResult {
        if let id = semanticContent.pixelBuffer.flatMap(Looked.keep), let picture = Looked.picture(id) { state.bring([picture]) }
        return .result()
    }
}

/// The last picture Visual Intelligence showed nurb, kept until the person picks it or the
/// next one comes. It stays on this phone unless they send it.
enum Looked {
    private static let folder = URL.cachesDirectory.appending(path: "Looked", directoryHint: .isDirectory)

    @available(iOS 26.0, *)
    static func keep(_ buffer: CVReadOnlyPixelBuffer) -> String? {
        let image: CGImage? = buffer.withUnsafeBuffer { pixels in
            var image: CGImage?
            VTCreateCGImageFromCVPixelBuffer(pixels, options: nil, imageOut: &image)
            return image
        }
        guard let image, let picture = jpeg(image, side: 2048), let thumbnail = jpeg(image, side: 240) else { return nil }
        let id = String.newID()
        try? FileManager.default.removeItem(at: folder)
        do {
            try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
            try picture.write(to: folder.appending(path: "\(id).jpg"))
            try thumbnail.write(to: folder.appending(path: "\(id).thumb.jpg"))
        } catch {
            return nil
        }
        return id
    }

    static func picture(_ id: String) -> Data? { read("\(id).jpg") }
    static func thumbnail(_ id: String) -> Data? { read("\(id).thumb.jpg") }

    private static func read(_ name: String) -> Data? {
        // The name came from outside, so it may only name a file in this folder.
        guard !name.contains("/") else { return nil }
        return try? Data(contentsOf: folder.appending(path: name))
    }

    /// A Mac screenshot can be far larger than a phone's camera frame.
    private static func jpeg(_ image: CGImage, side: Int) -> Data? {
        let out = NSMutableData()
        guard let file = CGImageDestinationCreateWithData(out, UTType.jpeg.identifier as CFString, 1, nil) else { return nil }
        let options = [kCGImageDestinationLossyCompressionQuality: 0.85, kCGImageDestinationImageMaxPixelSize: side] as CFDictionary
        CGImageDestinationAddImage(file, image, options)
        return CGImageDestinationFinalize(file) ? out as Data : nil
    }
}
#endif
