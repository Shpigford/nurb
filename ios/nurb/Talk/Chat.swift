import Foundation

/// Who answers, and whose computers the words go to.
struct Agent: Codable, Equatable, Sendable {
    let id: String
    let label: String
    let maker: String

    /// Who speaks in a conversation, whichever model runs, as on the computer. The model's own
    /// name is for agreeing to send to it, starting it, and its sign-in, limits and errors.
    static let speaker = "nurb"
}

extension ChatNow {
    /// What is happening, for the line under the conversation.
    func words(quiet: Int) -> String {
        switch phase {
        case .restoring: return "Reading the conversation"
        case .starting: return "Starting \(agent.label)"
        case .stopping: return "Stopping"
        case .idle, .working:
            if let doing { return "\(Agent.speaker) is \(doing)" }
            if !text.isEmpty { return "\(Agent.speaker) is answering" }
            // An agent plans in silence, and a line that never changes reads as a hang.
            return quiet < 30 ? "\(Agent.speaker) is thinking" : "\(Agent.speaker) is thinking (\(quiet < 60 ? "\(quiet) s" : "\(quiet / 60) min"))"
        }
    }
}

/// A conversation as it is this moment. What is finished is in its transcript.
struct ChatNow: Codable, Equatable, Sendable {
    enum Phase: String, Codable, Sendable { case idle, restoring, starting, working, stopping }

    struct Message: Codable, Equatable, Identifiable, Sendable {
        let id: String
        let text: String
        let photos: Int
        /// Attached non-image files by name. Missing from computers before file attachments.
        var files: [String]? = nil
        /// This phone wrote it.
        let mine: Bool
    }

    struct Question: Codable, Equatable, Identifiable, Sendable {
        struct Option: Codable, Equatable, Sendable {
            let optionId: String
            let name: String
            let kind: String
        }
        let id: Int
        let title: String
        let options: [Option]
    }

    /// A finished block of words, under the id its row will have.
    struct Block: Codable, Equatable, Identifiable, Sendable {
        let id: String
        let text: String
    }

    let chat: String
    let agent: Agent
    let phase: Phase
    let doing: String?
    let quietS: Int
    let current: Message?
    let queue: [Message]
    /// Messages of this phone's that will not run until they are sent again.
    let returned: [String]
    let questions: [Question]
    let trouble: String?
    let retry: Bool
    let said: [Block]
    let text: String
    let notes: [String]
    /// The agent is at work on another part of this project. Nil for a whole project's conversation.
    var elsewhere: Bool?

    var busy: Bool { phase == .starting || phase == .working || phase == .stopping }
}

/// One row of the transcript: something said, the plan, a size that changed, or a part.
struct ChatRow: Codable, Equatable, Identifiable, Sendable {
    struct File: Codable, Equatable, Sendable {
        let name: String
        /// A small JPEG or PNG, in base64.
        let picture: String?
    }

    struct Plan: Codable, Equatable, Sendable {
        struct Size: Codable, Equatable, Sendable {
            let name: String
            let mm: Double
            let source: String
            let guess: Bool
        }
        let summary: String?
        let sizes: [Size]
        let doneWhen: [String]
    }

    struct Change: Codable, Equatable, Sendable {
        let name: String
        let was: Double
        let mm: Double
    }

    let id: String
    let seq: Int
    var mine: Bool?
    var text: String?
    var agent: String?
    var files: [File]?
    var plan: Plan?
    var size: Change?
    var part: String?
    /// Said in the library on the computer, about this part.
    var fromLibrary: Bool?

    /// Something the person did to the part on the computer, like a hole added by hand. The
    /// computer signs it "You", and nobody said it.
    var did: Bool { mine == false && agent == "You" }
}

/// A size the agent needs and only the person can get. Here while it is open, or answered
/// and waiting for the others.
struct ChatAsk: Codable, Equatable, Identifiable, Sendable {
    let id: String
    let name: String
    let measure: String
    let why: String
    let unit: String
    let guessMm: Double
    var diagram: String?
    let open: Bool
    let guessed: Bool
    let mm: Double?
}

struct ChatHistory: Codable, Sendable {
    var rows: [ChatRow]
    var last: Int
    var sizes: Int
    var planned: Bool
    var asks: [ChatAsk]?
    /// Messages asked about that the computer does not have and will not send.
    var lost: [String]?
    /// Kept here with the rows, for a message written with no computer in reach.
    var agent: Agent?
}

/// A project with a turn running.
struct Working: Codable, Equatable, Sendable {
    let chat: String
    let agent: String
    /// The part it is about in a project. Nil for the project's own conversation, and from an older computer.
    var part: String?
}

extension String {
    /// The computer names its rows this way, and this phone names what it makes the same.
    static func newID() -> String { UUID().uuidString.replacingOccurrences(of: "-", with: "").lowercased() }
}
