import Foundation

/// One socket to the relay, and the encrypted channel through it to the computer.
///
/// The socket outlives the channel: when the computer goes away the relay says so, and
/// when it comes back this greets it again without reconnecting.
actor Connection {
    enum Event: Sendable {
        /// The computer answered the greeting, so requests go through.
        case ready
        /// The relay is there and the computer is not.
        case away
        /// Something in the library changed, or a turn started or ended.
        case changed([Working])
        /// The open conversation moved on.
        case chat(ChatNow)
        /// Somebody went to another step of putting this part together.
        case place(String, StepPlace)
        case closed(Ending)
    }

    enum Ending: Sendable, Equatable {
        case lost
        /// The computer no longer lets this phone in.
        case refused
        /// The relay asked for a pause this long.
        case wait(TimeInterval)
    }

    /// The computer's own answer, in words for a person.
    struct Refusal: Error, Equatable, LocalizedError {
        let code: String
        let message: String
        var errorDescription: String? { message }
    }

    struct Closed: Error {}

    private enum Pending {
        case message(CheckedContinuation<Data, Error>)
        case piece(CheckedContinuation<Data, Error>)

        func fail(_ error: Error) {
            switch self {
            case .message(let asked), .piece(let asked): asked.resume(throwing: error)
            }
        }
    }

    static let greetingTime: Duration = .seconds(8)
    /// Pieces on the way at once, for every blob together.
    private static let window = 8

    nonisolated let events: AsyncStream<Event>
    private let say: AsyncStream<Event>.Continuation
    private let computer: Computer
    private let socket: URLSessionWebSocketTask
    private let session: URLSession
    private var greeting: Noise.Greeting?
    private var greetings = 0
    private var channel: Channel?
    private var pending: [UInt32: Pending] = [:]
    private var lastID: UInt32 = 0
    private var flying = 0
    private var waiting: [CheckedContinuation<Void, Never>] = []
    private var ended = false
    private var lastHeard = ContinuousClock.now

    init(computer: Computer, relay: URL) {
        self.computer = computer
        (events, say) = AsyncStream.makeStream()
        let settings = URLSessionConfiguration.ephemeral
        settings.urlCache = nil
        session = URLSession(configuration: settings)
        socket = session.webSocketTask(with: computer.request(relay: relay))
        socket.maximumMessageSize = 1 << 20
    }

    func open() {
        socket.resume()
        Task { await listen() }
    }

    func close() {
        end(.lost)
    }

    // MARK: Asking

    /// Asks the computer and reads its answer as `Answer`.
    func ask<Answer: Decodable>(_ op: String, _ args: some Encodable = Nothing(), as: Answer.Type = Answer.self) async throws -> Answer {
        let data = try await withCheckedThrowingContinuation { post(op, args, .message($0)) }
        let reply = try JSONDecoder.nurb.decode(Reply<Answer>.self, from: data)
        if let refusal = reply.err { throw Refusal(code: refusal.code, message: refusal.message) }
        guard let ok = reply.ok else { throw Closed() }
        return ok
    }

    /// Reads a whole blob. The first piece goes alone, because most blobs are one piece.
    func blob(_ name: String) async throws -> Data {
        var whole = try await piece(name, at: 0)
        guard whole.count == Channel.pieceSize else { return whole }
        var offset = Channel.pieceSize
        while true {
            let start = offset
            let asked = (0..<Self.window).map { i in
                Task { try await self.piece(name, at: start + i * Channel.pieceSize) }
            }
            var pieces: [Data] = []
            do {
                for piece in asked { pieces.append(try await piece.value) }
            } catch {
                asked.forEach { $0.cancel() }
                throw error
            }
            for piece in pieces {
                whole.append(piece)
                if piece.count < Channel.pieceSize { return whole }
            }
            offset += Self.window * Channel.pieceSize
        }
    }

    private func piece(_ name: String, at offset: Int) async throws -> Data {
        if flying >= Self.window {
            // The slot is handed over, so `flying` does not change here.
            await withCheckedContinuation { waiting.append($0) }
        } else {
            flying += 1
        }
        defer {
            if waiting.isEmpty { flying -= 1 } else { waiting.removeFirst().resume() }
        }
        try Task.checkCancellation()
        return try await withCheckedThrowingContinuation {
            post("blob.get", BlobArgs(blob: name, offset: offset), .piece($0))
        }
    }

    /// The id goes under the kind's own name: `{"photo": …}` or `{"scan": …}`.
    private struct Key: CodingKey {
        var stringValue: String
        init(_ name: String) { stringValue = name }
        init?(stringValue: String) { self.stringValue = stringValue }
        var intValue: Int? { nil }
        init?(intValue: Int) { nil }
    }

    private struct BeginArgs: Encodable {
        let kind, id: String
        let name: String?
        let size: Int
        let sha256: String

        func encode(to encoder: Encoder) throws {
            var out = encoder.container(keyedBy: Key.self)
            try out.encode(id, forKey: Key(kind))
            if let name { try out.encode(name, forKey: Key("name")) }
            try out.encode(size, forKey: Key("size"))
            try out.encode(sha256, forKey: Key("sha256"))
        }
    }

    private struct PutArgs: Encodable {
        let kind, id: String
        let offset: Int

        func encode(to encoder: Encoder) throws {
            var out = encoder.container(keyedBy: Key.self)
            try out.encode(id, forKey: Key(kind))
            try out.encode(offset, forKey: Key("offset"))
        }
    }

    private struct PutAnswer: Decodable { let offset: Int }

    /// Sends a photo, from where an earlier try stopped.
    func send(_ photo: Photo) async throws {
        try await upload("photo", id: photo.id, name: nil, photo.data, sha256: photo.sha256)
    }

    /// Sends a scan of an object the same way, under its own operations.
    func send(_ scan: Scan) async throws {
        try await upload("scan", id: scan.id, name: nil, scan.data, sha256: scan.sha256)
    }

    /// Sends an attached file the same way, under its own operations.
    func send(_ file: Attachment) async throws {
        try await upload("file", id: file.id, name: file.name, file.data, sha256: file.sha256)
    }

    /// `kind` is `photo`, `scan` or `file`: it names the operations and the id's field.
    private func upload(_ kind: String, id: String, name: String?, _ data: Data, sha256: String) async throws {
        let begun: PutAnswer = try await ask("\(kind).begin", BeginArgs(kind: kind, id: id, name: name, size: data.count, sha256: sha256))
        var offset = begun.offset
        while offset < data.count {
            let piece = data.subdata(in: offset..<min(offset + Channel.pieceSize, data.count))
            offset = try await put(piece, kind: kind, of: id, at: offset)
        }
    }

    private func put(_ piece: Data, kind: String, of id: String, at offset: Int) async throws -> Int {
        let data = try await withCheckedThrowingContinuation {
            post("\(kind).put", PutArgs(kind: kind, id: id, offset: offset), .message($0), piece: piece)
        }
        let reply = try JSONDecoder.nurb.decode(Reply<PutAnswer>.self, from: data)
        if let refusal = reply.err { throw Refusal(code: refusal.code, message: refusal.message) }
        guard let ok = reply.ok else { throw Closed() }
        return ok.offset
    }

    private func post(_ op: String, _ args: some Encodable, _ asked: Pending, piece: Data? = nil) {
        guard channel != nil, !ended else { return asked.fail(Closed()) }
        lastID += 1
        pending[lastID] = asked
        do {
            let frames = try channel!.seal(JSONEncoder.nurb.encode(Request(id: lastID, op: op, args: args)))
            // Handed to the socket in the same turn they were sealed, because the computer
            // counts frames and two requests sent out of order would look like an attack.
            for frame in frames { send(frame) }
            if let piece { send(try channel!.seal(piece: piece, id: lastID)) }
        } catch {
            pending.removeValue(forKey: lastID)?.fail(error)
        }
    }

    private func send(_ frame: Data) {
        socket.send(.data(frame)) { [weak self] error in
            if error != nil { Task { await self?.end(.lost) } }
        }
    }

    // MARK: Listening

    private func listen() async {
        while !ended {
            do {
                switch try await socket.receive() {
                case .string(let text): try control(text)
                case .data(let frame): try heard(frame)
                @unknown default: break
                }
            } catch {
                return end(ending())
            }
        }
    }

    /// Why the socket stopped, from how it stopped.
    private func ending() -> Ending {
        if socket.closeCode.rawValue == 4003 { return .refused }
        guard let answer = socket.response as? HTTPURLResponse, answer.isFromRelay else { return .lost }
        switch answer.statusCode {
        case 403: return .refused
        case 429, 503:
            return .wait(answer.value(forHTTPHeaderField: "Retry-After").flatMap(TimeInterval.init) ?? 60)
        default: return .lost
        }
    }

    private struct Control: Decodable {
        let t: String
        let up: Bool?
    }

    private func control(_ text: String) throws {
        let said = try JSONDecoder().decode(Control.self, from: Data(text.utf8))
        guard said.t == "host" else { return }
        // Whichever it is, the channel to the old computer is over.
        channel = nil
        failPending()
        guard said.up == true else {
            greeting = nil
            say.yield(.away)
            return
        }
        var next = try computer.greeting()
        send(try next.first())
        greeting = next
        greetings += 1
        let this = greetings
        Task { [weak self] in
            try? await Task.sleep(for: Self.greetingTime)
            await self?.giveUp(on: this)
        }
    }

    /// A computer that went to sleep still looks connected to the relay for a while.
    private func giveUp(on this: Int) {
        guard greeting != nil, greetings == this else { return }
        end(.lost)
    }

    /// Closes when the computer has said nothing at all for a while. An answer can be late
    /// on a slow network, behind the pieces of a big part.
    func closeIfSilent() {
        if lastHeard.duration(to: .now) >= Self.greetingTime { end(.lost) }
    }

    private func heard(_ frame: Data) throws {
        lastHeard = .now
        if var opening = greeting {
            greeting = nil
            let answer = try opening.second(frame)
            channel = Channel(send: answer.send, receive: answer.receive)
            say.yield(.ready)
            return
        }
        guard channel != nil else { return }
        switch try channel!.open(frame) {
        case nil: break
        case .piece(let id, let bytes):
            if case .piece(let asked)? = pending.removeValue(forKey: id) { asked.resume(returning: bytes) }
        case .message(let data):
            let head = try JSONDecoder().decode(Head.self, from: data)
            if let id = head.id {
                switch pending.removeValue(forKey: id) {
                case .message(let asked): asked.resume(returning: data)
                // A blob that could not be read answers in words.
                case .piece(let asked):
                    let refusal = try JSONDecoder().decode(Reply<Nothing>.self, from: data).err
                    asked.resume(throwing: refusal.map { Refusal(code: $0.code, message: $0.message) } ?? Closed())
                case nil: break
                }
            } else if head.ev == "library" {
                say.yield(.changed(head.working ?? []))
            } else if head.ev == "place" {
                let said = try JSONDecoder.nurb.decode(PlaceEvent.self, from: data)
                say.yield(.place(said.part, said.place))
            } else if head.ev == "chat" {
                say.yield(.chat(try JSONDecoder.nurb.decode(ChatEvent.self, from: data).data))
            }
        }
    }

    private func failPending() {
        let failed = pending.values
        pending = [:]
        for asked in failed { asked.fail(Closed()) }
    }

    private func end(_ why: Ending) {
        guard !ended else { return }
        ended = true
        channel = nil
        greeting = nil
        failPending()
        socket.cancel(with: .goingAway, reason: nil)
        session.finishTasksAndInvalidate()
        say.yield(.closed(why))
        say.finish()
    }
}

extension Connection {
    struct Nothing: Codable, Sendable {}

    struct BlobArgs: Encodable {
        let blob: String
        let offset: Int
    }

    private struct Request<Args: Encodable>: Encodable {
        let id: UInt32
        let op: String
        let args: Args
    }

    private struct Head: Decodable {
        let id: UInt32?
        let ev: String?
        let working: [Working]?
    }

    private struct PlaceEvent: Decodable {
        let part: String
        let place: StepPlace
    }

    private struct ChatEvent: Decodable { let data: ChatNow }

    private struct Reply<Answer: Decodable>: Decodable {
        struct Err: Decodable {
            let code: String
            let message: String
        }
        let ok: Answer?
        let err: Err?
    }
}

extension JSONDecoder {
    /// The computer speaks snake_case.
    static var nurb: JSONDecoder {
        let decoder = JSONDecoder()
        decoder.keyDecodingStrategy = .convertFromSnakeCase
        return decoder
    }
}

extension JSONEncoder {
    static var nurb: JSONEncoder {
        let encoder = JSONEncoder()
        encoder.keyEncodingStrategy = .convertToSnakeCase
        return encoder
    }
}

extension HTTPURLResponse {
    /// The relay answers with a status and no page. One with a page is from something on the way,
    /// like a hotel's or a school's firewall, which knows nothing of this phone.
    var isFromRelay: Bool { value(forHTTPHeaderField: "Content-Type") == nil }
}
