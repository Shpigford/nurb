import CryptoKit
import Foundation

/// What a code on the computer's screen says: `https://nurb.app/pair#1.<room>.<key>.<secret>`
struct PairingCode: Equatable, Sendable {
    let room: Data
    let computerKey: Data
    let secret: Data

    /// Nil for anything that is not one of our codes.
    init?(_ text: String) {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard let link = URLComponents(string: trimmed),
            link.scheme == "https", link.host == "nurb.app", link.path == "/pair",
            let fragment = link.fragment
        else { return nil }
        let fields = fragment.split(separator: ".", omittingEmptySubsequences: false)
        guard fields.count == 4, fields[0] == "1" else { return nil }
        let keys = fields.dropFirst().compactMap { Data(base64URL: String($0)) }
        guard keys.count == 3, keys.allSatisfy({ $0.count == 32 }) else { return nil }
        (room, computerKey, secret) = (keys[0], keys[1], keys[2])
    }

    private func label(_ label: String) -> String {
        Data(SHA256.hash(data: Data(label.utf8) + secret)).base64URL
    }

    /// What the relay lets this phone in by.
    var joinToken: String { label("nurb-join-1") }
    /// What proves to the computer that this phone saw the code.
    var proof: String { label("nurb-pair-1") }
}

/// A computer this phone is paired with. Kept in the Keychain, whole.
struct Computer: Codable, Equatable, Sendable {
    var name: String
    let room: Data
    let computerKey: Data
    let phoneKey: Data
    let joinToken: String

    init(code: PairingCode, phoneKey: Noise.PrivateKey = .init()) {
        name = "your computer"
        room = code.room
        computerKey = code.computerKey
        self.phoneKey = phoneKey.rawRepresentation
        joinToken = code.joinToken
    }

    func greeting() throws -> Noise.Greeting {
        Noise.Greeting(
            prologue: Data("nurb-relay-1".utf8) + room,
            mine: try .init(rawRepresentation: phoneKey),
            theirs: try .init(rawRepresentation: computerKey))
    }

    func request(relay: URL) -> URLRequest {
        var request = URLRequest(url: relay.appending(path: "v1/phone"), timeoutInterval: 15)
        request.setValue("Bearer \(joinToken)", forHTTPHeaderField: "Authorization")
        request.setValue(room.map { String(format: "%02x", $0) }.joined(), forHTTPHeaderField: "X-Nurb-Room")
        return request
    }
}

extension Data {
    var base64URL: String {
        base64EncodedString()
            .replacingOccurrences(of: "+", with: "-")
            .replacingOccurrences(of: "/", with: "_")
            .replacingOccurrences(of: "=", with: "")
    }

    init?(base64URL text: String) {
        let plain = text.replacingOccurrences(of: "-", with: "+").replacingOccurrences(of: "_", with: "/")
        self.init(base64Encoded: plain + String(repeating: "=", count: (4 - plain.count % 4) % 4))
    }
}
