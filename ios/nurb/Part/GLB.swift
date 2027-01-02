import Foundation
import simd

/// One body of a part, as the engine writes it: indexed triangles in millimeters, Z up.
struct Body: Equatable, Sendable {
    var name: String
    var positions: [SIMD3<Float>]
    var normals: [SIMD3<Float>]
    /// Whether the engine tinted this vertex, which marks the underside of a bridge.
    var tinted: [Bool]
    var indices: [UInt32]
    /// What something shown beside the design is made of, when the design says it.
    var look: Look? = nil

    struct Look: Equatable, Sendable {
        var color: UInt32?
        var clear: Bool
    }
}

/// Whether a node is only drawn beside the part and never printed: a stand-in, or hardware. A stand-in
/// that moves with the assembly has a number after its name, as in `context@@3`.
func isBesideThePart(_ node: String) -> Bool {
    node.prefix { $0 != "@" } == "context" || node.hasPrefix("hardware-")
}

/// Whether a node is what is printed on a board, names and gold edges, which has no edges of its own to draw.
func isPrintedOn(_ node: String) -> Bool {
    node.prefix { $0 != "@" }.hasSuffix("-paint")
}

/// How a part stands when it is used, as the computer wrote it into the GLB. Without it, a part is shown as it is drawn.
struct Stands: Decodable, Sendable {
    /// The rotation that stands it up, row by row.
    let turn: [Float]
    /// What it holds covers it, so that is see-through.
    let clear: Bool
    /// The side to look from, once it stands.
    let from: [Float]?
    /// A bit of wall behind it, or of a desk under it, seen from one side only.
    let patch: Patch?

    struct Patch: Decodable, Sendable {
        let points: [[Float]]
        let faces: [[UInt32]]
        let color: String
        let share: Float
    }

    /// Nil for anything that is no rotation.
    var rotation: simd_float3x3? {
        guard turn.count == 9 else { return nil }
        let matrix = simd_float3x3(rows: [0, 3, 6].map { SIMD3(turn[$0], turn[$0 + 1], turn[$0 + 2]) })
        return abs(matrix.determinant - 1) < 0.01 ? matrix : nil
    }

    /// Read by itself, so what this app can't read never keeps the part from showing.
    init?(glb data: Data) {
        struct Document: Decodable {
            struct Asset: Decodable {
                struct Extras: Decodable { let stands: Stands? }
                let extras: Extras?
            }
            let asset: Asset
        }
        let data = Data(data)
        guard data.count > 20 else { return nil }
        let size = Int(data.withUnsafeBytes { $0.loadUnaligned(fromByteOffset: 12, as: UInt32.self) })
        guard data.count >= 20 + size, let read = try? JSONDecoder().decode(Document.self, from: data.subdata(in: 20..<20 + size)),
            let stands = read.asset.extras?.stands, stands.rotation != nil else { return nil }
        self = stands
    }
}

struct GLBError: Error, Equatable {
    let what: String
}

/// Reads exactly what `builder.to_glb` writes, and refuses anything else rather than
/// guess. `engine/tests/golden/part.glb` is read by a test on both sides, so the writer
/// cannot change without this hearing of it.
func readGLB(_ data: Data) throws -> [Body] {
    struct Document: Decodable {
        struct Accessor: Decodable {
            let bufferView: Int
            let byteOffset: Int?
            let componentType: Int
            let count: Int
            let type: String
        }
        struct View: Decodable {
            let byteOffset: Int?
            let byteStride: Int?
        }
        struct Primitive: Decodable {
            let attributes: [String: Int]
            let indices: Int
            let mode: Int?
        }
        struct Extras: Decodable {
            struct Look: Decodable {
                let color: String?
                let clear: Bool?
            }
            let look: Look?
        }
        struct Mesh: Decodable {
            let primitives: [Primitive]
            let extras: Extras?
        }
        struct Node: Decodable {
            let name: String?
            let mesh: Int?
            let matrix: [Float]?
        }
        let accessors: [Accessor]
        let bufferViews: [View]
        let meshes: [Mesh]
        let nodes: [Node]
    }

    let data = Data(data)
    func word(_ at: Int) -> Int { Int(data.withUnsafeBytes { $0.loadUnaligned(fromByteOffset: at, as: UInt32.self) }) }
    guard data.count > 28, word(0) == 0x4654_6C67, word(4) == 2 else { throw GLBError(what: "not a GLB") }
    let size = word(12)
    let start = 20 + size + 8
    guard start <= data.count else { throw GLBError(what: "cut short") }
    let document: Document
    do {
        document = try JSONDecoder().decode(Document.self, from: data.subdata(in: 20..<20 + size))
    } catch {
        throw GLBError(what: "a layout the engine does not write")
    }

    func read<Raw, Value>(_ index: Int?, _ type: String, _ component: Int, _ raw: Raw.Type, _ stride: Int, _ value: (Raw) -> Value) throws -> [Value] {
        guard let index, document.accessors.indices.contains(index) else { throw GLBError(what: "a missing \(type)") }
        let accessor = document.accessors[index]
        guard accessor.type == type, accessor.componentType == component, accessor.count >= 0,
            document.bufferViews.indices.contains(accessor.bufferView),
            document.bufferViews[accessor.bufferView].byteStride == nil
        else { throw GLBError(what: "an unexpected \(type)") }
        let at = start + (document.bufferViews[accessor.bufferView].byteOffset ?? 0) + (accessor.byteOffset ?? 0)
        guard at >= start, accessor.count <= data.count / stride, at + accessor.count * stride <= data.count else {
            throw GLBError(what: "cut short")
        }
        return data.withUnsafeBytes { bytes in
            (0..<accessor.count).map { value(bytes.loadUnaligned(fromByteOffset: at + $0 * stride, as: Raw.self)) }
        }
    }
    typealias Three = (Float, Float, Float)
    let vector = { (v: Three) in SIMD3(v.0, v.1, v.2) }

    return try document.nodes.compactMap { node in
        guard let index = node.mesh else { return nil }
        guard node.matrix == nil || node.matrix == identity, document.meshes.indices.contains(index),
            document.meshes[index].primitives.count == 1, let mesh = document.meshes[index].primitives.first,
            mesh.mode ?? 4 == 4
        else { throw GLBError(what: "a node the engine does not write") }
        let positions = try read(mesh.attributes["POSITION"], "VEC3", 5126, Three.self, 12, vector)
        // Scenery is merged from several solids, and that loses its normals.
        var normals: [SIMD3<Float>]?
        if let normal = mesh.attributes["NORMAL"] { normals = try read(normal, "VEC3", 5126, Three.self, 12, vector) }
        var tinted = Array(repeating: false, count: positions.count)
        if let color = mesh.attributes["COLOR_0"] {
            tinted = try read(color, "VEC4", 5121, UInt32.self, 4) { $0 != 0xFFFF_FFFF }
        }
        let indices = try read(mesh.indices, "SCALAR", 5125, UInt32.self, 4) { $0 }
        guard normals?.count ?? positions.count == positions.count, tinted.count == positions.count, indices.count % 3 == 0,
            indices.allSatisfy({ $0 < positions.count })
        else { throw GLBError(what: "a mesh that does not add up") }
        let name = node.name ?? "part"
        let look = document.meshes[index].extras?.look.map { said in
            Body.Look(color: said.color.flatMap { UInt32($0.dropFirst(), radix: 16) }, clear: said.clear ?? false)
        }
        var body = normals.map { Body(name: name, positions: positions, normals: $0, tinted: tinted, indices: indices) }
            ?? Body(name: name, faces: indices.map { positions[Int($0)] })
        body.look = look
        return body
    }
}

private let identity: [Float] = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]

extension Body {
    /// Three points to a face, each lit as flat.
    fileprivate init(name: String, faces: [SIMD3<Float>]) {
        let normals = stride(from: 0, to: faces.count, by: 3).flatMap { t in
            let normal = normalize(cross(faces[t + 1] - faces[t], faces[t + 2] - faces[t]))
            return Array(repeating: normal.x.isFinite ? normal : SIMD3(0, 0, 1), count: 3)
        }
        self.init(
            name: name, positions: faces, normals: normals, tinted: Array(repeating: false, count: faces.count),
            indices: Array(0..<UInt32(faces.count)))
    }

    /// The outline, as pairs of points: every open edge, and every crease sharper than 25
    /// degrees, which keeps a round side clean while each modeled corner shows. The same
    /// rule the desktop draws by.
    func creases(sharperThan degrees: Float = 25) -> [SIMD3<Float>] {
        struct Edge {
            let from: UInt32
            let to: UInt32
            let normal: SIMD3<Float>
            var kept: Bool
        }
        // Vertices are split where faces meet, so the two sides of a corner only find
        // each other by position.
        var seen: [SIMD3<Int32>: UInt32] = [:]
        let welded = positions.map { point -> UInt32 in
            let key = SIMD3<Int32>(truncatingIfNeeded: SIMD3<Int64>((point * 1e4).rounded(.toNearestOrAwayFromZero)))
            if let already = seen[key] { return already }
            seen[key] = UInt32(seen.count)
            return UInt32(seen.count - 1)
        }
        var edges: [UInt64: Edge] = [:]
        let limit = cos(degrees * .pi / 180)
        for t in stride(from: 0, to: indices.count, by: 3) {
            let (i, j, k) = (indices[t], indices[t + 1], indices[t + 2])
            let a = positions[Int(i)]
            let normal = normalize(cross(positions[Int(j)] - a, positions[Int(k)] - a))
            guard normal.x.isFinite else { continue }
            for (from, to) in [(i, j), (j, k), (k, i)] {
                let (p, q) = (welded[Int(from)], welded[Int(to)])
                guard p != q else { continue }
                let key = UInt64(min(p, q)) << 32 | UInt64(max(p, q))
                if let other = edges[key] {
                    edges[key]!.kept = dot(other.normal, normal) <= limit
                } else {
                    edges[key] = Edge(from: from, to: to, normal: normal, kept: true)
                }
            }
        }
        return edges.values.filter(\.kept).flatMap { [positions[Int($0.from)], positions[Int($0.to)]] }
    }
}
