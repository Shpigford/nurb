import Foundation

/// Which conversation: a project's, or with `part` the one of a part in it. The pieces of an assembly
/// share the assembly's.
struct Talk: Hashable, Sendable {
    let chat: String
    var part: String?

    /// Its transcript among what is saved.
    var kept: String { "chat.\(chat)" + (part.map { ".\($0)" } ?? "") }
    func has(_ message: Outgoing) -> Bool { message.chat == chat && (part == nil || message.talk == nil || message.talk == part) }
}

/// One conversation, while a screen shows it.
@MainActor @Observable
final class Conversation {
    let talk: Talk
    var chat: String { talk.chat }
    private(set) var rows: [ChatRow] = []
    /// Nil until the computer has said.
    private(set) var now: ChatNow?
    /// When `now` came, to count on from while nothing new does.
    private(set) var heard = Date.now
    /// Finished words whose rows are not here yet. The transcript can wait behind a build.
    private(set) var said: [ChatNow.Block] = []
    /// The sizes the agent asked for. Every read has all of them as they are now.
    private(set) var asks: [ChatAsk] = []
    private(set) var sizes = 0
    private(set) var planned = false
    private(set) var agent: Agent?
    private(set) var last = 0
    /// The whole transcript was read on this connection, so only what is new is missing.
    private(set) var whole = false
    /// Screens showing it. A part inside an assembly has the same conversation.
    var screens = 0
    /// The part on the newest screen, whose agent answers here.
    var part: String?

    init(_ talk: Talk) { self.talk = talk }

    var busy: Bool { now?.busy ?? false }
    /// The last thing anybody said, which something done by hand on the computer is not.
    var lastSaid: ChatRow? { rows.last { $0.text != nil && !$0.did } }
    /// Sizes still to come from the person.
    var missing: Int { asks.count(where: \.open) }

    /// `first` is the answer to opening it, which holds everything that is not a row yet.
    func heard(_ next: ChatNow, first: Bool = false) {
        guard next.chat == chat else { return }
        let known = Set(rows.map(\.id))
        said = ((first ? [] : said) + next.said).filter { !known.contains($0.id) }
        now = next
        heard = .now
        agent = next.agent
    }

    /// Out of reach, so nothing here is known to be going on.
    func lost() { (now, whole) = (nil, false) }

    /// The transcript past what is already here, or all of it.
    func read(_ more: ChatHistory, all: Bool) {
        whole = true
        let old = all ? [] : rows
        let known = Set(old.map(\.id))
        rows = old + more.rows.filter { !known.contains($0.id) }
        (last, sizes, planned) = (more.last, more.sizes, more.planned)
        asks = more.asks ?? []
        agent = now?.agent ?? more.agent ?? agent
        let landed = Set(rows.map(\.id))
        said.removeAll { landed.contains($0.id) }
    }

    /// As it goes onto this phone.
    var kept: ChatHistory { .init(rows: rows, last: last, sizes: sizes, planned: planned, asks: asks, agent: agent) }
}
