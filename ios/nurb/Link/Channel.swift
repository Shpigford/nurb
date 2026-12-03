import Foundation

/// What fits in a frame, and how a longer message is cut. relay/PROTOCOL.md has the layout.
struct Channel: Sendable {
    enum Heard: Equatable {
        /// A whole JSON message.
        case message(Data)
        /// A piece of the blob that request asked for.
        case piece(id: UInt32, Data)
    }

    static let pieceSize = 65_000
    private static let body = 65_535 - 16 - 1
    private static let most = 8 << 20

    private var send: Noise.Cipher
    private var receive: Noise.Cipher
    private var partial = Data()

    init(send: Noise.Cipher, receive: Noise.Cipher) {
        self.send = send
        self.receive = receive
    }

    mutating func seal(_ json: Data) throws -> [Data] {
        var frames: [Data] = []
        var rest = json[...]
        repeat {
            let piece = rest.prefix(Self.body)
            rest = rest.dropFirst(piece.count)
            frames.append(try send.seal(Data([rest.isEmpty ? 0 : 1]) + piece))
        } while !rest.isEmpty
        return frames
    }

    /// A piece of a photo, for the request that said where it goes.
    mutating func seal(piece: Data, id: UInt32) throws -> Data {
        try send.seal(Data([2]) + withUnsafeBytes(of: id.bigEndian) { Data($0) } + piece)
    }

    /// Nil while a longer message is still arriving.
    mutating func open(_ frame: Data) throws -> Heard? {
        let plain = try receive.open(frame)
        guard let kind = plain.first else { throw Noise.BadFrame() }
        let body = plain.dropFirst()
        switch kind {
        case 0, 1:
            guard partial.count + body.count <= Self.most else { throw Noise.BadFrame() }
            partial.append(body)
            guard kind == 0 else { return nil }
            defer { partial = Data() }
            return .message(partial)
        case 2:
            guard body.count >= 4 else { throw Noise.BadFrame() }
            let id = body.prefix(4).reduce(UInt32(0)) { $0 << 8 | UInt32($1) }
            return .piece(id: id, Data(body.dropFirst(4)))
        default:
            throw Noise.BadFrame()
        }
    }
}
