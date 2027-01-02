import Foundation

/// A message this phone wrote. It stays here until it is in the transcript, so one written
/// with no computer in reach is kept, seen, and still the person's to change.
struct Outgoing: Codable, Identifiable, Equatable, Sendable {
    enum State: Codable, Equatable, Sendable {
        /// For the computer to be in reach.
        case waiting
        /// Handed over, and no answer yet, so the computer may have it or not.
        case handing
        /// The computer has it.
        case sent
        /// It came back, and this says why.
        case held(String)
    }

    struct FileRef: Codable, Equatable, Hashable, Sendable {
        let id: String
        let name: String
        enum Role: String, Codable { case views, original }
        var role: Role?
        var displayName: String {
            switch role {
            case .views: "Scan photos"
            case .original: "Original scan"
            case nil: name
            }
        }
    }

    var id = String.newID()
    let chat: String
    let text: String
    var scanCheck: ScanCheck?
    var sentText: String {
        let backup = files?.contains { $0.role == .original } == true
            ? "Use the resized scan for fit. The original scan is for reference only." : nil
        return [text, scanCheck?.report, backup].compactMap { $0 }.filter { !$0.isEmpty }.joined(separator: "\n\n")
    }
    let photos: [String]
    /// A scan of the object the part is for, at most one. Missing from messages kept before scans.
    var scans: [String]? = nil
    /// Files picked on this phone. Missing from messages kept before file attachments.
    var files: [FileRef]? = nil
    /// The agent the person agreed to send it to.
    let agent: String
    /// Starts a part of its own, or with `part` one in the project that `chat` names.
    let new: Bool
    /// The part it is about in a project, and for one that it starts the id this phone made.
    let part: String?
    /// The part whose conversation it is in, by its id. Nil where a project has only one, and in messages
    /// kept from before.
    var talk: String? = nil
    var state = State.waiting

    /// Starts a part in a project that is there.
    var begins: Bool { new && part != nil }
    /// What stands for a part that is only words so far.
    var title: String {
        text.isEmpty ? (files?.first { $0.role == nil }?.name ?? (scans?.isEmpty == false ? "From a scan" : "From a photo")) : text
    }

    /// Still to go out. Saying it again is safe, because its id is the transcript row's.
    var unsent: Bool { state == .waiting || state == .handing }
    /// Only the computer can say whether it can still be changed.
    var shared: Bool { state == .handing || state == .sent }
}

/// The messages that are not in a transcript yet, kept through a restart.
@MainActor @Observable
final class Outbox {
    private(set) var messages: [Outgoing] = []
    private let folder: URL

    init(folder: URL = .applicationSupportDirectory.appending(path: "outbox")) {
        self.folder = folder
    }

    private var list: URL { folder.appending(path: "messages.json") }
    private func file(_ photo: String) -> URL { folder.appending(path: photo + ".jpg") }
    private func scanFile(_ scan: String) -> URL { folder.appending(path: scan + ".stl") }
    private func attachmentFile(_ id: String) -> URL { folder.appending(path: id + ".file") }

    func load() {
        guard messages.isEmpty, let data = try? Data(contentsOf: list) else { return }
        messages = (try? JSONDecoder().decode([Outgoing].self, from: data)) ?? []
    }

    func add(_ message: Outgoing, photos: [Photo], scans: [Scan] = [], files: [Attachment] = []) {
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        for photo in photos {
            try? photo.data.write(to: file(photo.id), options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
        }
        for scan in scans {
            try? scan.data.write(to: scanFile(scan.id), options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
        }
        for attachment in files {
            try? attachment.data.write(to: attachmentFile(attachment.id), options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
        }
        messages.append(message)
        save()
    }

    func photo(_ id: String) -> Photo? {
        (try? Data(contentsOf: file(id))).map { Photo(saved: $0, id: id) }
    }

    func scan(_ id: String) -> Scan? {
        (try? Data(contentsOf: scanFile(id))).map { Scan(id: id, data: $0) }
    }

    /// Reunite the scan and its sheet when a waiting message goes back into the composer.
    func draftScan(_ message: Outgoing) -> Scan? {
        guard var scan = message.scans?.first.flatMap(scan) else { return nil }
        scan.check = message.scanCheck
        scan.views = message.files?.first { $0.role == .views }.flatMap(file)
        scan.original = message.files?.first { $0.role == .original }.flatMap(file)
        return scan
    }

    func file(_ ref: Outgoing.FileRef) -> Attachment? {
        (try? Data(contentsOf: attachmentFile(ref.id))).map { Attachment(id: ref.id, name: ref.name, data: $0) }
    }

    func mark(_ id: String, _ state: Outgoing.State) {
        guard let at = messages.firstIndex(where: { $0.id == id }), messages[at].state != state else { return }
        messages[at].state = state
        save()
    }

    @discardableResult
    func remove(_ id: String) -> Outgoing? {
        guard let at = messages.firstIndex(where: { $0.id == id }) else { return nil }
        let message = messages.remove(at: at)
        let kept = Set(messages.flatMap(\.photos))
        for photo in message.photos where !kept.contains(photo) { try? FileManager.default.removeItem(at: file(photo)) }
        let keptScans = Set(messages.flatMap { $0.scans ?? [] })
        for scan in message.scans ?? [] where !keptScans.contains(scan) { try? FileManager.default.removeItem(at: scanFile(scan)) }
        let keptFiles = Set(messages.flatMap { $0.files?.map(\.id) ?? [] })
        for ref in message.files ?? [] where !keptFiles.contains(ref.id) { try? FileManager.default.removeItem(at: attachmentFile(ref.id)) }
        save()
        return message
    }

    /// These are in a transcript now, so they are the computer's.
    func landed(_ ids: Set<String>, lost: [String] = []) {
        for message in messages where ids.contains(message.id) { remove(message.id) }
        // A stop can already have returned this message with a more specific reason while history was in flight.
        for message in messages where message.state == .sent && lost.contains(message.id) {
            mark(message.id, .held("Not sent. Your computer no longer has it."))
        }
    }

    func clear() {
        messages = []
        try? FileManager.default.removeItem(at: folder)
    }

    private func save() {
        guard let data = try? JSONEncoder().encode(messages) else { return }
        try? data.write(to: list, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
    }
}
