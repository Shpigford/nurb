import Foundation

/// Pictures another app handed to nurb, waiting for the app to take them in. The share
/// extension writes here and the app reads, through the folder the two share.
enum Inbox {
    static var folder: URL? { group?.appending(path: "Inbox", directoryHint: .isDirectory) }

    /// What the app and its extensions share. Nil when this build has no such folder, which
    /// takes a team that signs for it.
    static var group: URL? {
        (Bundle.main.object(forInfoDictionaryKey: "NurbAppGroup") as? String)
            .flatMap { FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: $0) }
    }

    /// The names of one share's pictures, which sort after every share before it and in the
    /// order they came in it.
    static func names(_ count: Int) -> [String] {
        let stamp = Int(Date.now.timeIntervalSince1970 * 1000)
        return (0..<count).map { "\(stamp)-\($0)" }
    }

    /// `folder` is the shared one, except in tests, which run where no build was signed for it.
    static func put(_ picture: Data, as name: String, in folder: URL? = folder) throws {
        try picture.write(to: place(name, in: folder), options: .completeFileProtectionUntilFirstUserAuthentication)
    }

    /// Copied rather than read, because a share extension has little memory and a photo can
    /// be tens of megabytes.
    static func put(copying file: URL, as name: String, in folder: URL? = folder) throws {
        try FileManager.default.copyItem(at: file, to: place(name, in: folder))
    }

    private static func place(_ name: String, in folder: URL?) throws -> URL {
        guard let folder else { throw CocoaError(.fileNoSuchFile) }
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        return folder.appending(path: name)
    }

    /// Everything waiting, oldest first, and the folder empty after. The folder is moved aside
    /// first, so two readers at once never both get the same pictures.
    static func take(from folder: URL? = folder) -> [Data] {
        guard let folder else { return [] }
        let taken = FileManager.default.temporaryDirectory.appending(path: "Inbox-\(UUID().uuidString)", directoryHint: .isDirectory)
        guard (try? FileManager.default.moveItem(at: folder, to: taken)) != nil else { return [] }
        defer { try? FileManager.default.removeItem(at: taken) }
        let names = (try? FileManager.default.contentsOfDirectory(atPath: taken.path())) ?? []
        return names.sorted { $0.localizedStandardCompare($1) == .orderedAscending }.compactMap { try? Data(contentsOf: taken.appending(path: $0)) }
    }
}
