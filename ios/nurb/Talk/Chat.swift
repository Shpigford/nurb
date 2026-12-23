import Foundation

/// Who answers, and whose computers the words go to.
struct Agent: Codable, Equatable, Sendable {
    let id: String
    let label: String
    let maker: String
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
}

extension String {
    /// The computer names its rows this way, and this phone names what it makes the same.
    static func newID() -> String { UUID().uuidString.replacingOccurrences(of: "-", with: "").lowercased() }
}
