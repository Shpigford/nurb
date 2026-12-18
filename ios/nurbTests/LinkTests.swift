import CryptoKit
import Foundation
import Testing

@testable import nurb

struct PublicLinkTests {
    @MainActor @Test func olderComputersDiscloseExtraProjectFiles() {
        let fallback = ShareMenu.disclosure(for: nil)
        #expect(fallback.contains("project files"))
        #expect(fallback.contains("code this part doesn’t use"))
        let review = AppState.LinkReview(summary: "Fixed-size copy", digest: "checked")
        #expect(ShareMenu.disclosure(for: review) == review.summary)
    }
}

private func bytes(_ hex: String) -> Data {
    Data(stride(from: 0, to: hex.count, by: 2).map { i in
        let at = hex.index(hex.startIndex, offsetBy: i)
        return UInt8(hex[at..<hex.index(at, offsetBy: 2)], radix: 16)!
    })
}

struct NoiseTests {
    /// Published with the cacophony library, and the same one snow tests the computer's
    /// side against.
    private struct Vector: Decodable {
        struct Message: Decodable {
            let payload: String
            let ciphertext: String
        }
        let init_prologue: String
        let init_static: String
        let init_ephemeral: String
        let init_remote_static: String
        let messages: [Message]
    }

    @Test func matchesThePublishedVector() throws {
        let vector = try JSONDecoder().decode(
            Vector.self, from: Data(contentsOf: fixture("noise-ik-25519-chachapoly-sha256", "json")))
        var greeting = Noise.Greeting(
            prologue: bytes(vector.init_prologue),
            mine: try .init(rawRepresentation: bytes(vector.init_static)),
            theirs: try .init(rawRepresentation: bytes(vector.init_remote_static)),
            ephemeral: try .init(rawRepresentation: bytes(vector.init_ephemeral)))
        let messages = vector.messages.map { (bytes($0.payload), bytes($0.ciphertext)) }
        #expect(try greeting.first(payload: messages[0].0) == messages[0].1)
        var (payload, send, receive) = try greeting.second(messages[1].1)
        #expect(payload == messages[1].0)
        // After the greeting the two sides take turns, the phone first.
        #expect(messages.count == 6)
        for (i, (plain, sealed)) in messages.enumerated().dropFirst(2) {
            if i % 2 == 0 {
                #expect(try send.seal(plain) == sealed)
            } else {
                #expect(try receive.open(sealed) == plain)
            }
        }
    }

    @Test func anAnswerFromAnotherComputerDoesNotOpen() throws {
        let other = Noise.PrivateKey()
        var greeting = Noise.Greeting(prologue: Data(), mine: .init(), theirs: other.publicKey)
        _ = try greeting.first()
        let forged = Noise.PrivateKey().publicKey.rawRepresentation + Data(count: 16)
        #expect(throws: (any Error).self) { try greeting.second(forged) }
        #expect(throws: (any Error).self) { try greeting.second(Data(count: 47)) }
    }
}

struct ChannelTests {
    /// Two channels that hear each other, from the published vector's keys.
    private func pair() throws -> (Channel, Channel) {
        let vector = try JSONDecoder().decode([String: JSONValue].self, from: Data(contentsOf: fixture("noise-ik-25519-chachapoly-sha256", "json")))
        func key(_ name: String) throws -> Noise.PrivateKey { try .init(rawRepresentation: bytes(vector[name]!.text)) }
        var greeting = Noise.Greeting(
            prologue: bytes(vector["init_prologue"]!.text), mine: try key("init_static"),
            theirs: try key("resp_static").publicKey, ephemeral: try key("init_ephemeral"))
        _ = try greeting.first(payload: bytes("4c756477696720766f6e204d69736573"))
        let answer = try greeting.second(bytes("95ebc60d2b1fa672c1f46a8aa265ef51bfe38e7ccb39ec5be34069f1448088435361e70b2ed446e6c9ec387d1d6b3b840f194e373979d241b203c4acafccf5"))
        // One cipher both ways is enough to check framing and counting.
        return (Channel(send: answer.send, receive: answer.receive), Channel(send: answer.receive, receive: answer.send))
    }

    @Test func aLongMessageIsCutAndPutBack() throws {
        var (phone, computer) = try pair()
        let long = Data((0..<200_000).map { UInt8(truncatingIfNeeded: $0 &* 7) })
        let frames = try phone.seal(long)
        #expect(frames.count == 4)
        #expect(frames.allSatisfy { $0.count <= 65_535 })
        for frame in frames.dropLast() { #expect(try computer.open(frame) == nil) }
        #expect(try computer.open(frames.last!) == .message(long))
    }

    @Test func aRepeatedSwappedOrAlteredFrameDoesNotOpen() throws {
        var (phone, computer) = try pair()
        let frames = try [Data("one".utf8), Data("two".utf8)].map { try phone.seal($0)[0] }
        #expect(throws: (any Error).self) { try computer.open(frames[1]) }
        #expect(try computer.open(frames[0]) == .message(Data("one".utf8)))
        #expect(throws: (any Error).self) { try computer.open(frames[0]) }
        var altered = frames[1]
        altered[altered.startIndex] ^= 1
        #expect(throws: (any Error).self) { try computer.open(altered) }
        #expect(try computer.open(frames[1]) == .message(Data("two".utf8)))
    }
}

struct PairingTests {
    private let key = Data(repeating: 7, count: 32).base64URL

    @Test func readsACode() throws {
        let code = try #require(PairingCode(" https://nurb.app/pair#1.\(key).\(key).\(key)\n"))
        #expect(code.secret == Data(repeating: 7, count: 32))
        // Worked out by hand from PROTOCOL.md: the hash of the label and the secret.
        let join = SHA256.hash(data: Data("nurb-join-1".utf8) + code.secret)
        #expect(code.joinToken == Data(join).base64URL)
        #expect(code.joinToken.count == 43)
        #expect(code.proof != code.joinToken)
    }

    @Test(arguments: [
        "", "hello", "https://nurb.app/pair", "https://nurb.app/pair#1.a.b.c", "https://nurb.app/pair#2.K.K.K",
        "https://evil.example/pair#1.K.K.K", "http://nurb.app/pair#1.K.K.K", "https://nurb.app/pair#1.K.K",
        "https://nurb.app/pair#1.K.K.K.K", "https://nurb.app/s/abc#1.K.K.K",
    ])
    func refusesAnythingElse(_ text: String) {
        #expect(PairingCode(text.replacingOccurrences(of: "K", with: key)) == nil)
    }

    @Test func aTypedCodeIsTidiedAndHashedLikeTheComputerDoes() {
        #expect(PairingCode.tidy(" 7rk-m4q\n") == "7RKM4Q")
        #expect(PairingCode.tidy("7RK M4O") == nil)
        #expect(PairingCode.tidy("7RKM4") == nil)
        // The same values the desktop's tests and PROTOCOL.md give.
        #expect(PairingCode.find(typed: "7RKM4Q") == "3dd92c9ffd819c66f99770dad7c5293d471ae5f51b2ae0a29f755940b64dc2df")
        #expect(PairingCode.secret(typed: "7RKM4Q").map { String(format: "%02x", $0) }.joined()
            == "86207b2822b89e50243ef7ed18251559a61c1841d1edb94edf9c2753b07ecf99")
    }

    @Test func tokensTravelInHeadersAndNotInTheAddress() throws {
        let code = try #require(PairingCode("https://nurb.app/pair#1.\(key).\(key).\(key)"))
        let request = Computer(code: code).request(relay: URL(string: "wss://relay.example")!)
        #expect(request.url?.absoluteString == "wss://relay.example/v1/phone")
        #expect(request.value(forHTTPHeaderField: "Authorization") == "Bearer \(code.joinToken)")
        #expect(request.value(forHTTPHeaderField: "X-Nurb-Room") == String(repeating: "07", count: 32))
    }
}

private enum JSONValue: Decodable {
    case string(String), other
    init(from decoder: Decoder) throws {
        self = (try? decoder.singleValueContainer().decode(String.self)).map(JSONValue.string) ?? .other
    }
    var text: String { if case .string(let text) = self { text } else { "" } }
}

private final class Anchor {}

func fixture(_ name: String, _ type: String) throws -> URL {
    try #require(Bundle(for: Anchor.self).url(forResource: name, withExtension: type))
}

/// A file elsewhere in the repository. The simulator reads this Mac's disk.
func repository(_ path: String) -> URL {
    URL(filePath: #filePath).deletingLastPathComponent().appending(path: "../../\(path)").standardizedFileURL
}
