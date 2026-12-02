import Metal
import RealityKit
import UIKit

/// A part's triangles, sorted and ready to hand to RealityKit. Made off the main thread.
struct Solid: Sendable {
    struct Piece: Sendable {
        let name: String
        let positions: [SIMD3<Float>]
        let normals: [SIMD3<Float>]
        let plain: [UInt32]
        let tinted: [UInt32]
        let outline: [SIMD3<Float>]
    }

    let pieces: [Piece]
    let box: Bounds

    init(_ data: Data) throws {
        let bodies = try readGLB(data)
        box = Bounds(bodies)
        // Thin enough to read as a drawn line on a whole part, at any size of part.
        let width = max(box.radius, 1) * 0.0034
        pieces = bodies.map { body in
            var (plain, tinted): ([UInt32], [UInt32]) = ([], [])
            for t in stride(from: 0, to: body.indices.count, by: 3) {
                if body.tinted[Int(body.indices[t])] {
                    tinted += body.indices[t..<t + 3]
                } else {
                    plain += body.indices[t..<t + 3]
                }
            }
            return Piece(
                name: body.name, positions: body.positions, normals: body.normals, plain: plain, tinted: tinted,
                outline: body.name == "context" ? [] : Self.bars(body.creases(), width: width))
        }
    }

    /// A line on this hardware is one pixel wide, which is nothing at three pixels to the
    /// point, so each edge is a thin square bar instead.
    private static func bars(_ lines: [SIMD3<Float>], width: Float) -> [SIMD3<Float>] {
        var out: [SIMD3<Float>] = []
        out.reserveCapacity(lines.count / 2 * 24)
        for i in stride(from: 0, to: lines.count, by: 2) {
            let (a, b) = (lines[i], lines[i + 1])
            let along = normalize(b - a)
            guard along.x.isFinite else { continue }
            let side = normalize(cross(along, abs(along.z) < 0.9 ? SIMD3(0, 0, 1) : SIMD3(1, 0, 0))) * width / 2
            let up = normalize(cross(side, along)) * width / 2
            let corners = [side + up, up - side, -side - up, side - up]
            for c in 0..<4 {
                let (p, q) = (corners[c], corners[(c + 1) % 4])
                out += [a + p, b + p, b + q, a + p, b + q, a + q]
            }
        }
        return out
    }
}

@MainActor
enum PartModel {
    private static let part = UIColor(hex: 0xff5230)
    private static let partEdge = UIColor(hex: 0xa32409)

    /// One entity for the part, in its own millimeters with Z up.
    static func entity(_ shape: Solid) throws -> Entity {
        let root = Entity()
        for piece in shape.pieces where !piece.positions.isEmpty {
            let paint = paint(piece.name)
            let mesh = try mesh(piece.positions, piece.normals, [piece.plain, piece.tinted], shape.box)
            root.addChild(ModelEntity(mesh: mesh, materials: [matte(paint.face), matte(paint.face.mixed(with: .black, 0.62))]))
            guard !piece.outline.isEmpty else { continue }
            var line = UnlitMaterial(color: paint.edge)
            line.faceCulling = .none
            let lines = try self.mesh(
                piece.outline, piece.outline, [Array(0..<UInt32(piece.outline.count))], shape.box)
            root.addChild(ModelEntity(mesh: lines, materials: [line]))
        }
        return root
    }

    /// A body's color, which the engine writes as the node's name.
    private static func paint(_ name: String) -> (face: UIColor, edge: UIColor) {
        if name == "text" { return (UIColor(hex: 0xe9edf3), UIColor(hex: 0x8b95a6)) }
        if name == "context" { return (UIColor(hex: 0xaab6c6, alpha: 0.35), .clear) }
        if name.hasPrefix("color-"), let hex = UInt32(name.dropFirst(6).prefix(6), radix: 16) {
            return (UIColor(hex: hex), UIColor(hex: hex).mixed(with: .black, 0.5))
        }
        return (part, partEdge)
    }

    private static func matte(_ color: UIColor) -> PhysicallyBasedMaterial {
        var material = PhysicallyBasedMaterial()
        material.baseColor = .init(tint: color.withAlphaComponent(1))
        material.roughness = 0.9
        material.metallic = 0.0
        material.specular = 0.0
        let alpha = color.cgColor.alpha
        if alpha < 1 { material.blending = .transparent(opacity: .init(floatLiteral: Float(alpha))) }
        return material
    }

    private static func mesh(_ positions: [SIMD3<Float>], _ normals: [SIMD3<Float>], _ groups: [[UInt32]], _ box: Bounds) throws -> MeshResource {
        var layout = LowLevelMesh.Descriptor()
        layout.vertexCapacity = positions.count
        layout.indexCapacity = groups.reduce(0) { $0 + $1.count }
        layout.indexType = .uint32
        layout.vertexAttributes = [
            .init(semantic: .position, format: .float3, offset: 0),
            .init(semantic: .normal, format: .float3, offset: 16),
        ]
        layout.vertexLayouts = [.init(bufferIndex: 0, bufferStride: 32)]
        let mesh = try LowLevelMesh(descriptor: layout)
        mesh.withUnsafeMutableBytes(bufferIndex: 0) { bytes in
            let out = bytes.bindMemory(to: SIMD3<Float>.self)
            for i in positions.indices {
                out[i * 2] = positions[i]
                out[i * 2 + 1] = normals[i]
            }
        }
        mesh.withUnsafeMutableIndices { bytes in
            let out = bytes.bindMemory(to: UInt32.self)
            var at = 0
            for index in groups.joined() {
                out[at] = index
                at += 1
            }
        }
        // Scenery can reach past the part, so the bounds come from what is drawn.
        let low = positions.reduce(box.low, min)
        let high = positions.reduce(box.high, max)
        var at = 0
        for (material, group) in groups.enumerated() where !group.isEmpty {
            mesh.parts.append(
                .init(
                    indexOffset: at * 4, indexCount: group.count, topology: .triangle, materialIndex: material,
                    bounds: BoundingBox(min: low, max: high)))
            at += group.count
        }
        return try MeshResource(from: mesh)
    }
}
