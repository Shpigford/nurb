import Foundation
import RealityKit

/// A closer search uses the same photos but a fresh reconstruction.
enum ScanBuild: String {
    case standard, sensitive

    func configuration(checkpoints: URL) -> PhotogrammetrySession.Configuration {
        var config = PhotogrammetrySession.Configuration()
        switch self {
        case .standard: config.checkpointDirectory = checkpoints
        case .sensitive: config.featureSensitivity = .high
        }
        return config
    }

    @MainActor static func run(_ attempt: (ScanBuild) async throws -> ScanModel) async throws -> ScanModel {
        let first: ScanModel
        do {
            first = try await attempt(.standard)
        } catch let problem as Problem where problem.canRetry {
            try Task.checkCancellation()
            return try await attempt(.sensitive)
        }
        guard first.needsRetry else { return first }
        try Task.checkCancellation()
        // The first mesh is usable. Only replace it with a well-supported
        // alternative of comparable size, and never patch holes in either.
        do {
            let second = try await attempt(.sensitive)
            try Task.checkCancellation()
            guard second.gaps.checked >= max(6, first.gaps.checked - 2),
                second.gaps.suspect == 0, second.improvesWall(of: first),
                abs(second.size / first.size - 1).max() < 0.10 else { return first }
            return second
        } catch {
            if error is CancellationError || error as? Problem == .interrupted { throw error }
            return first
        }
    }

    enum Problem: String, Error {
        case storage, images, output, processing, empty, invalidShape, tooLarge, interrupted

        static func classify(_ error: Error, during step: Self) -> Self {
            if let problem = error as? Self { return problem }
            if let error = error as? PhotogrammetrySession.Error {
                switch error {
                case .insufficientStorage: return .storage
                case .invalidImages: return .images
                case .invalidOutput: return .output
                @unknown default: break
                }
            }
            if (error as? CocoaError)?.code == .fileWriteOutOfSpace { return .storage }
            if error is CancellationError { return .interrupted }
            return step
        }

        var canRetry: Bool {
            self == .processing || self == .empty || self == .invalidShape
        }

        var message: String {
            switch self {
            case .storage: "Your phone ran out of space. Free up some storage before scanning again."
            case .images: "Your phone couldn’t open the captured photos. Start a new scan."
            case .output: "Your phone couldn’t save or read the 3D shape. Check available storage and try again."
            case .processing: "Your phone tried twice to build the shape. Try soft, even light and move slowly so each view overlaps the last."
            case .empty: "The photos didn’t produce a surface. Fit the box closely around the object and keep it centered as you circle."
            case .invalidShape: "The shape came out incomplete. Include the top and sides, especially around openings."
            case .tooLarge: "The shape is too big to send. Fit the box more tightly around the object."
            case .interrupted: "The build stopped early. Keep nurb open until the size check appears."
            }
        }
    }

    #if DEBUG
    /// Keep only the latest build, without photos, paths or error descriptions.
    func record(_ result: String, error: Error? = nil, rejected: Int) {
        let code = error.map { "\(($0 as NSError).domain) \(($0 as NSError).code)" } ?? ""
        let line = "\(rawValue) \(result) rejected=\(rejected) \(code)\n"
        let url = URL.cachesDirectory.appending(path: "scan-build.log")
        let previous = self == .sensitive ? (try? String(contentsOf: url, encoding: .utf8)) : nil
        try? ((previous ?? "") + line).write(to: url, atomically: true, encoding: .utf8)
    }
    #endif
}
