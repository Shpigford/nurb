import CryptoKit
import Foundation

/// The phone's half of `Noise_IK_25519_ChaChaPoly_SHA256`, as relay/PROTOCOL.md uses it.
/// https://noiseprotocol.org/noise.html, checked against the published vectors in
/// NoiseTests.
enum Noise {
    typealias PrivateKey = Curve25519.KeyAgreement.PrivateKey
    typealias PublicKey = Curve25519.KeyAgreement.PublicKey

    struct BadFrame: Error {}

    /// One direction of an open channel. The nonce is a count, so a frame that was
    /// dropped, repeated or swapped does not open.
    struct Cipher: Sendable {
        private let key: SymmetricKey
        private var count: UInt64 = 0

        fileprivate init(key: Data) { self.key = SymmetricKey(data: key) }

        private func nonce() throws -> ChaChaPoly.Nonce {
            try .init(data: Data(count: 4) + withUnsafeBytes(of: count.littleEndian) { Data($0) })
        }

        mutating func seal(_ plain: Data, authenticating: Data = Data()) throws -> Data {
            let box = try ChaChaPoly.seal(plain, using: key, nonce: nonce(), authenticating: authenticating)
            count += 1
            return box.ciphertext + box.tag
        }

        mutating func open(_ frame: Data, authenticating: Data = Data()) throws -> Data {
            guard frame.count >= 16 else { throw BadFrame() }
            let box = try ChaChaPoly.SealedBox(
                nonce: nonce(), ciphertext: frame.dropLast(16), tag: frame.suffix(16))
            let plain = try ChaChaPoly.open(box, using: key, authenticating: authenticating)
            count += 1
            return plain
        }
    }

    /// The greeting. `first()` goes to the computer, and `second(_:)` takes its answer.
    struct Greeting {
        private var hash: Data
        private var chain: Data
        private var cipher: Cipher?
        private let mine: PrivateKey
        private let ephemeral: PrivateKey
        private let theirs: PublicKey

        init(prologue: Data, mine: PrivateKey, theirs: PublicKey, ephemeral: PrivateKey = .init()) {
            // The name is exactly 32 bytes, so it is the first hash as it stands.
            hash = Data("Noise_IK_25519_ChaChaPoly_SHA256".utf8)
            chain = hash
            self.mine = mine
            self.theirs = theirs
            self.ephemeral = ephemeral
            mix(prologue)
            mix(theirs.rawRepresentation)
        }

        /// -> e, es, s, ss
        mutating func first(payload: Data = Data()) throws -> Data {
            let e = ephemeral.publicKey.rawRepresentation
            mix(e)
            try mixKey(ephemeral, theirs)
            let s = try seal(mine.publicKey.rawRepresentation)
            try mixKey(mine, theirs)
            return e + s + (try seal(payload))
        }

        /// <- e, ee, se
        mutating func second(_ answer: Data) throws -> (payload: Data, send: Cipher, receive: Cipher) {
            let answer = Data(answer)
            guard answer.count >= 48 else { throw BadFrame() }
            let e = try PublicKey(rawRepresentation: answer.prefix(32))
            mix(e.rawRepresentation)
            try mixKey(ephemeral, e)
            try mixKey(mine, e)
            let payload = try open(Data(answer.dropFirst(32)))
            let (send, receive) = Self.derive(chain, Data())
            return (payload, Cipher(key: send), Cipher(key: receive))
        }

        private mutating func mix(_ data: Data) {
            hash = Data(SHA256.hash(data: hash + data))
        }

        private mutating func mixKey(_ a: PrivateKey, _ b: PublicKey) throws {
            let shared = try a.sharedSecretFromKeyAgreement(with: b).withUnsafeBytes { Data($0) }
            let (next, key) = Self.derive(chain, shared)
            chain = next
            cipher = Cipher(key: key)
        }

        private mutating func seal(_ plain: Data) throws -> Data {
            guard let sealed = try cipher?.seal(plain, authenticating: hash) else { throw BadFrame() }
            mix(sealed)
            return sealed
        }

        private mutating func open(_ sealed: Data) throws -> Data {
            guard let plain = try cipher?.open(sealed, authenticating: hash) else { throw BadFrame() }
            mix(sealed)
            return plain
        }

        private static func derive(_ chain: Data, _ input: Data) -> (Data, Data) {
            let out = HKDF<SHA256>.deriveKey(
                inputKeyMaterial: .init(data: input), salt: chain, info: Data(), outputByteCount: 64
            ).withUnsafeBytes { Data($0) }
            return (Data(out.prefix(32)), Data(out.suffix(32)))
        }
    }
}
