import CryptoKit
import Foundation
import UniformTypeIdentifiers

/// A file picked on this phone to send with a message (Markdown spec, PDF, SVG, mesh, etc.).
struct Attachment: Identifiable, Equatable, Sendable {
    /// Matches the computer's upload limit (`FILE` in host.rs).
    static let maxBytes = 40 << 20
    /// Most files one message may carry (`FILES` in host.rs).
    static let most = 5

    let id: String
    let name: String
    let data: Data

    init(id: String = .newID(), name: String, data: Data) {
        self.id = id
        self.name = Self.clean(name)
        self.data = data
    }

    var sha256: String { SHA256.hash(data: data).map { String(format: "%02x", $0) }.joined() }

    /// Strips path separators, backslashes, control characters, and stray dots so a picked
    /// name is always a plain filename the computer accepts.
    static func clean(_ raw: String) -> String {
        let base = (raw as NSString).lastPathComponent.replacingOccurrences(of: "\\", with: "_")
        let filtered = String(base.unicodeScalars.filter { !CharacterSet.controlCharacters.contains($0) })
            .trimmingCharacters(in: .whitespacesAndNewlines)
        let stripped = filtered.trimmingCharacters(in: CharacterSet(charactersIn: ". "))
        return stripped.isEmpty ? "file" : filtered.trimmingCharacters(in: CharacterSet(charactersIn: "."))
    }

    enum Problem: LocalizedError, Equatable {
        case unreadable(String)
        case empty(String)
        case tooBig(String)

        var errorDescription: String? {
            switch self {
            case .unreadable(let name): "Could not read \(name)."
            case .empty(let name): "\(name) is empty."
            case .tooBig(let name): "\(name) is too big to send (over 40 MB)."
            }
        }
    }

    /// Reads a file chosen in the system picker, coordinating iCloud and third-party File Providers.
    static func read(from url: URL) throws -> Attachment {
        let access = url.startAccessingSecurityScopedResource()
        defer { if access { url.stopAccessingSecurityScopedResource() } }
        let name = clean(url.lastPathComponent)
        var coordinatorError: NSError?
        var outcome: Result<Attachment, Error>?
        NSFileCoordinator().coordinate(readingItemAt: url, options: [], error: &coordinatorError) { coordinated in
            outcome = Result {
                let values = try? coordinated.resourceValues(forKeys: [.fileSizeKey, .isDirectoryKey])
                if values?.isDirectory == true { throw Problem.unreadable(name) }
                if let size = values?.fileSize, size > maxBytes { throw Problem.tooBig(name) }
                let data: Data
                do { data = try Data(contentsOf: coordinated) } catch { throw Problem.unreadable(name) }
                if data.isEmpty { throw Problem.empty(name) }
                if data.count > maxBytes { throw Problem.tooBig(name) }
                return Attachment(name: name, data: data)
            }
        }
        if let outcome { return try outcome.get() }
        throw Problem.unreadable(name)
    }
}
