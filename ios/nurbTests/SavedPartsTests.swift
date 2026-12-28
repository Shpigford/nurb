import CryptoKit
import Foundation
import Network
import Testing

@testable import nurb

/// The whole model over a relay and a computer in this file: whatever ends the connection, the parts
/// saved on the phone stay, and only a removal deletes them. Android has the same cases in `SavedPartsTest`.
@MainActor @Suite(.serialized) struct SavedPartsTests {
    @Test func droppedByTheComputer() async throws { try await stays { try await $0.upgrade(); await $0.close(4002) } }
    @Test func aRequestTooBigForTheRelay() async throws { try await stays { try await $0.upgrade(); await $0.close(1009) } }
    @Test func aLineThatBreaks() async throws { try await stays { try await $0.upgrade() } }
    @Test func aComputerTheRelayForgot() async throws { try await stays { try await $0.answer("404 Not Found") } }
    @Test func aFirewallsPage() async throws { try await stays { try await $0.answer("403 Forbidden", page: "<html>Blocked</html>") } }
    @Test func anAppThatIsTooOld() async throws {
        let model = try await stays { try await $0.upgrade(); try await $0.helloFromANewerComputer() }
        guard case .outdated(let says) = model.reach else { return #expect(Bool(false), "\(model.reach)") }
        #expect(says.hasPrefix("Update nurb on this"))
    }
    @Test func removedWhileConnected() async throws { try await goes { try await $0.upgrade(); await $0.close(4003) } }
    @Test func removedWhileAway() async throws { try await goes { try await $0.answer("403 Forbidden") } }

    @discardableResult private func stays(_ end: @escaping @Sendable (Line) async throws -> Void) async throws -> AppState {
        let (model, saved) = try await after(end)
        #expect(model.reach != .refused)
        #expect(model.library?.parts.isEmpty == false, "on the screen")
        #expect(await saved.library() != nil, "saved")
        return model
    }

    private func goes(_ end: @escaping @Sendable (Line) async throws -> Void) async throws {
        let (model, saved) = try await after(end)
        #expect(model.reach == .refused)
        #expect(model.library == nil)
        #expect(await saved.library() == nil)
    }

    /// Connects the model, ends its connection once, and looks when it says why or comes again.
    private func after(_ end: @escaping @Sendable (Line) async throws -> Void) async throws -> (AppState, Saved) {
        let folder = URL.temporaryDirectory.appending(path: UUID().uuidString)
        let saved = Saved(folder: folder)
        await saved.keep(try #require(await AppState.demo().library))
        let relay = try await OneRelay(end)
        defer { relay.stop() }
        let code = PairingCode(room: Line.room, computerKey: Line.key.publicKey.rawRepresentation, secret: Data(repeating: 9, count: 32))
        let model = AppState(relay: URL(string: "ws://127.0.0.1:\(relay.port)")!, saved: saved, outbox: Outbox(folder: folder.appending(path: "outbox")), computer: Computer(code: code))
        model.appeared()
        for _ in 0..<100 {
            if case .outdated = model.reach { break }
            if model.reach == .refused || relay.calls > 1 { break }
            try await Task.sleep(for: .milliseconds(100))
        }
        #expect(relay.failed == nil)
        #expect(relay.calls > 0, "it never called")
        // Time to delete, if it is going to.
        try await Task.sleep(for: .milliseconds(300))
        model.disappeared()
        return (model, saved)
    }
}

/// Ends the first call as it is told, and leaves the next ones alone.
private final class OneRelay: @unchecked Sendable {
    private let listener: NWListener
    private let lock = NSLock()
    private var count = 0
    private var wrong: (any Error)?
    var calls: Int { lock.withLock { count } }
    var failed: (any Error)? { lock.withLock { wrong } }
    var port: UInt16 { listener.port!.rawValue }

    init(_ end: @escaping @Sendable (Line) async throws -> Void) async throws {
        let settings = NWParameters.tcp
        settings.requiredInterfaceType = .loopback
        listener = try NWListener(using: settings)
        listener.newConnectionHandler = { [weak self] call in
            guard let self else { return }
            let first = lock.withLock { count += 1; return count == 1 }
            guard first else { return call.cancel() }
            call.start(queue: .global())
            Task {
                do { try await end(Line(call: call)) } catch { self.lock.withLock { self.wrong = error } }
                // What was sent last has to arrive first.
                try? await Task.sleep(for: .milliseconds(300))
                call.cancel()
            }
        }
        await withCheckedContinuation { ready in
            listener.stateUpdateHandler = { if $0 == .ready { ready.resume() } }
            listener.start(queue: .global())
        }
    }

    func stop() { listener.cancel() }
}

/// One call from the phone, answered byte by byte, because a refusal comes before there is a socket.
private struct Line: Sendable {
    static let room = Data(repeating: 7, count: 32)
    static let key = Noise.PrivateKey()
    struct Broken: Error {}

    let call: NWConnection

    private func read(_ count: Int) async throws -> Data {
        try await withCheckedThrowingContinuation { got in
            call.receive(minimumIncompleteLength: count, maximumLength: count) { data, _, _, error in
                if let data, data.count == count { got.resume(returning: data) } else { got.resume(throwing: error ?? Broken()) }
            }
        }
    }
    private func write(_ data: Data) async {
        await withCheckedContinuation { sent in call.send(content: data, completion: .contentProcessed { _ in sent.resume() }) }
    }
    private func headers() async throws -> String {
        var said = Data()
        while !said.suffix(4).elementsEqual("\r\n\r\n".utf8) { said += try await read(1) }
        return String(decoding: said, as: UTF8.self)
    }

    func answer(_ status: String, page: String? = nil) async throws {
        _ = try await headers()
        let type = page == nil ? "" : "Content-Type: text/html\r\n"
        await write(Data("HTTP/1.1 \(status)\r\n\(type)Content-Length: \(page?.utf8.count ?? 0)\r\nConnection: close\r\n\r\n\(page ?? "")".utf8))
    }
    func upgrade() async throws {
        let asked = try await headers()
        let key = try #require(asked.split(separator: "\r\n").first { $0.lowercased().hasPrefix("sec-websocket-key:") }).split(separator: " ")[1]
        let accept = Data(Insecure.SHA1.hash(data: Data("\(key)258EAFA5-E914-47DA-95CA-C5AB0DC85B11".utf8))).base64EncodedString()
        await write(Data("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: \(accept)\r\n\r\n".utf8))
    }
    func close(_ code: UInt16) async { await frame(8, Data([UInt8(code >> 8), UInt8(code & 255)])) }

    private func frame(_ kind: UInt8, _ data: Data) async {
        let size = data.count < 126 ? [UInt8(data.count)] : [126, UInt8(data.count >> 8), UInt8(data.count & 255)]
        await write(Data([0x80 | kind]) + size + data)
    }
    private func heard() async throws -> Data {
        var size = Int(try await read(2)[1] & 127)
        if size == 126 { size = try await read(2).reduce(0) { $0 << 8 | Int($1) } }
        let mask = [UInt8](try await read(4))
        return Data(try await read(size).enumerated().map { $1 ^ mask[$0 % 4] })
    }

    /// The computer's half of the greeting in `relay/PROTOCOL.md`, and then an answer to hello that asks for a newer app.
    func helloFromANewerComputer() async throws {
        await frame(1, Data(#"{"t":"host","up":true}"#.utf8))
        let first = try await heard()
        var chain = Data("Noise_IK_25519_ChaChaPoly_SHA256".utf8), hash = chain
        var key = Data()
        func mix(_ data: Data) { hash = Data(SHA256.hash(data: hash + data)) }
        func derive(_ input: Data) -> (Data, Data) {
            let out = HKDF<SHA256>.deriveKey(inputKeyMaterial: .init(data: input), salt: chain, info: Data(), outputByteCount: 64).withUnsafeBytes { Data($0) }
            return (Data(out.prefix(32)), Data(out.suffix(32)))
        }
        func meet(_ mine: Noise.PrivateKey, _ theirs: Data) throws {
            let shared = try mine.sharedSecretFromKeyAgreement(with: .init(rawRepresentation: theirs)).withUnsafeBytes { Data($0) }
            (chain, key) = derive(shared)
        }
        mix(Data("nurb-relay-1".utf8) + Self.room)
        mix(Self.key.publicKey.rawRepresentation)
        let theirs = Data(first.prefix(32)), sealed = Data(first.dropFirst(32).prefix(48)), payload = Data(first.dropFirst(80))
        mix(theirs)
        try meet(Self.key, theirs)
        var cipher = Noise.Cipher(key: key)
        let phone = try cipher.open(sealed, authenticating: hash)
        mix(sealed)
        try meet(Self.key, phone)
        cipher = Noise.Cipher(key: key)
        _ = try cipher.open(payload, authenticating: hash)
        mix(payload)
        let fresh = Noise.PrivateKey()
        mix(fresh.publicKey.rawRepresentation)
        try meet(fresh, theirs)
        try meet(fresh, phone)
        cipher = Noise.Cipher(key: key)
        await frame(2, fresh.publicKey.rawRepresentation + (try cipher.seal(Data(), authenticating: hash)))
        let (toComputer, toPhone) = derive(Data())
        var channel = Channel(send: .init(key: toPhone), receive: .init(key: toComputer))
        struct Asked: Decodable { let id: Int, op: String }
        guard case .message(let said) = try channel.open(try await heard()) else { throw Broken() }
        let asked = try JSONDecoder().decode(Asked.self, from: said)
        #expect(asked.op == "hello")
        let answer = #"{"id":\#(asked.id),"ok":{"proto":2,"min":2,"name":"Studio Mac","epoch":"e","seq":1,"reset":false,"ops":[]}}"#
        for sealed in try channel.seal(Data(answer.utf8)) { await frame(2, sealed) }
        try await Task.sleep(for: .seconds(1))
    }
}
