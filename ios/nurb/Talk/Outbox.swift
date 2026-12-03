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

    var id = String.newID()
    let chat: String
    let text: String
    let photos: [String]
    /// The agent the person agreed to send it to.
    let agent: String
    /// Starts a part of its own.
    let new: Bool
    let part: String?
    var state = State.waiting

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

    func load() {
        guard messages.isEmpty, let data = try? Data(contentsOf: list) else { return }
        messages = (try? JSONDecoder().decode([Outgoing].self, from: data)) ?? []
    }

    func add(_ message: Outgoing, photos: [Photo]) {
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        for photo in photos {
            try? photo.data.write(to: file(photo.id), options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
        }
        messages.append(message)
        save()
    }

    func photo(_ id: String) -> Photo? {
        (try? Data(contentsOf: file(id))).map { Photo(saved: $0, id: id) }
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
        save()
        return message
    }

    /// These are in a transcript now, so they are the computer's.
    func landed(_ ids: Set<String>) {
        for message in messages where ids.contains(message.id) { remove(message.id) }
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
