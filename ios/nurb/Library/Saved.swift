import CryptoKit
import Foundation

/// What this phone keeps of the library, so it opens with no computer in reach: the list,
/// and the pictures and shapes already seen.
actor Saved {
    private let folder: URL
    private let most: Int
    /// The demo's files are named for what they are, because people read that folder.
    private let plain: Bool
    private var running: [String: Task<Data, Error>] = [:]

    init(folder: URL = .applicationSupportDirectory.appending(path: "library"), most: Int = 200 << 20, plain: Bool = false) {
        self.folder = folder
        self.most = most
        self.plain = plain
        var blobs = folder.appending(path: "blobs")
        try? FileManager.default.createDirectory(
            at: blobs, withIntermediateDirectories: true,
            attributes: [.protectionKey: FileProtectionType.completeUntilFirstUserAuthentication])
        // It can all be read from the computer again, so a backup has no use for it.
        var values = URLResourceValues()
        values.isExcludedFromBackup = true
        try? blobs.setResourceValues(values)
    }

    private var list: URL { folder.appending(path: "library.json") }

    private func file(_ blob: String) -> URL {
        let name = plain ? blob : SHA256.hash(data: Data(blob.utf8)).map { String(format: "%02x", $0) }.joined()
        return folder.appending(path: "blobs").appending(path: name)
    }

    func library() -> Library? {
        (try? Data(contentsOf: list)).flatMap { try? JSONDecoder().decode(Library.self, from: $0) }
    }

    func keep(_ library: Library) {
        guard let data = try? JSONEncoder().encode(library) else { return }
        try? data.write(to: list, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
    }

    func blob(_ name: String) -> Data? {
        let file = file(name)
        guard let data = try? Data(contentsOf: file) else { return nil }
        // Read again, so it is among the last to go.
        try? FileManager.default.setAttributes([.modificationDate: Date()], ofItemAtPath: file.path)
        return data
    }

    /// The saved copy, or the computer's, read once however many screens ask.
    func blob(_ name: String, from read: @escaping @Sendable (String) async throws -> Data) async throws -> Data {
        if let saved = blob(name) { return saved }
        if let already = running[name] { return try await already.value }
        let task = Task { try await read(name) }
        running[name] = task
        defer { running[name] = nil }
        let data = try await task.value
        try? data.write(to: file(name), options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
        return data
    }

    /// Something this phone made itself, which it may write again.
    func put(_ data: Data, as name: String) {
        try? data.write(to: file(name), options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
    }

    /// Drops the oldest until it fits.
    func trim() {
        let keys: Set<URLResourceKey> = [.fileSizeKey, .contentModificationDateKey]
        let files = (try? FileManager.default.contentsOfDirectory(
            at: folder.appending(path: "blobs"), includingPropertiesForKeys: Array(keys))) ?? []
        let known = files.compactMap { url in
            (try? url.resourceValues(forKeys: keys)).map { (url, $0.fileSize ?? 0, $0.contentModificationDate ?? .distantPast) }
        }
        var total = known.reduce(0) { $0 + $1.1 }
        for (url, size, _) in known.sorted(by: { $0.2 < $1.2 }) where total > most {
            try? FileManager.default.removeItem(at: url)
            total -= size
        }
    }

    func forget() {
        try? FileManager.default.removeItem(at: list)
        let blobs = folder.appending(path: "blobs")
        for file in (try? FileManager.default.contentsOfDirectory(at: blobs, includingPropertiesForKeys: nil)) ?? [] {
            try? FileManager.default.removeItem(at: file)
        }
    }
}
