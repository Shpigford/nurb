import Metal
import RealityKit
import UIKit

/// A part's triangles, sorted and ready to hand to RealityKit. Made off the main thread.
struct Solid: Sendable {
    struct Piece: Sendable {
        let name: String
        let look: Body.Look?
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
                name: body.name, look: body.look, positions: body.positions, normals: body.normals, plain: plain, tinted: tinted,
                outline: isBesideThePart(body.name) || isPrintedOn(body.name) ? [] : Self.bars(body.creases(), width: width))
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
    /// `BRIDGE_TINT` in the engine's builder, which multiplies the color under it.
    private static let bridge = SIMD3<Float>(89, 166, 255) / 255

    /// One entity for the part, in its own millimeters with Z up.
    static func entity(_ shape: Solid) throws -> Entity {
        let root = Entity()
        for piece in shape.pieces where !piece.positions.isEmpty {
            let paint = paint(piece.name, piece.look)
            let mesh = try mesh(piece.positions, piece.normals, [piece.plain, piece.tinted], shape.box)
            root.addChild(try ModelEntity(mesh: mesh, materials: [lit(paint.face, tint: paint.dim), lit(paint.face, tint: paint.dim * bridge)]))
            guard !piece.outline.isEmpty else { continue }
            var line = UnlitMaterial(color: paint.edge, applyPostProcessToneMap: false)
            line.faceCulling = .none
            let lines = try self.mesh(
                piece.outline, piece.outline, [Array(0..<UInt32(piece.outline.count))], shape.box)
            root.addChild(ModelEntity(mesh: lines, materials: [line]))
        }
        return root
    }

    /// A body's color, which the engine writes as the node's name.
    private static func paint(_ node: String, _ look: Body.Look?) -> (face: UIColor, edge: UIColor, dim: SIMD3<Float>) {
        // An assembly's piece names its part after the paint: text@sign@2.
        let name = String(node.prefix { $0 != "@" })
        let whole = SIMD3<Float>.one
        if name == "text" { return (UIColor(hex: 0xd9dde4), UIColor(hex: 0x8b95a6), whole) }
        // A table or a cable in the color the design gives it, and glass to look through.
        if name == "context", let look, look.color != nil || look.clear {
            return (UIColor(hex: look.color ?? 0x78818d, alpha: look.clear ? 0.35 : 1), .clear, whole * 0.4)
        }
        if name == "context" { return (UIColor(hex: 0x78818d, alpha: 0.3), .clear, whole) }
        // The screws and inserts, in the desktop viewer's metals.
        if name == "hardware-brass" { return (UIColor(hex: 0x9a6f22), .clear, whole) }
        if name == "hardware-steel" { return (UIColor(hex: 0x3f444c), .clear, whole) }
        if name == "hardware-rubber" { return (UIColor(hex: 0x1c1d21), .clear, whole) }
        if name == "hardware-bulb" { return (UIColor(hex: 0xf0bd55, alpha: 0.45), .clear, whole) }
        if name.hasPrefix("color-"), let hex = UInt32(name.dropFirst(6).prefix(6), radix: 16) {
            let rgb = [hex >> 16, hex >> 8 & 255, hex & 255]
            // On what is nearly black only a lighter line is seen, as on the desktop.
            let dark = rgb.max()! + rgb.min()! < 102
            // Dimmed, so the lit faces land near the swatch the person picked.
            return (UIColor(hex: hex), UIColor(hex: hex).mixed(with: dark ? .white : .black, dark ? 0.27 : 0.5), whole * 0.4)
        }
        return (part, partEdge, whole)
    }

    /// The desktop's light, worked out here: one steep key, and a little sky over ground.
    /// RealityKit's own lights go through a tone curve that turns the brand's red orange,
    /// so the light is baked into a small picture, across for how squarely a face meets
    /// the key and down for how far up it looks, and each vertex points into it. The
    /// numbers are `createLights()` in packages/ui/src/viewer/scene.ts.
    @MainActor private enum Light {
        static let key = normalize(SIMD3<Float>(0.4, -0.9, 2.9))
        static let strength: Float = 6
        static let sky = SIMD3<Float>(1, 1, 1)
        static let ground = linear(UIColor(hex: 0xbcd2e8))
        static let size = 64

        static func place(_ normal: SIMD3<Float>) -> SIMD2<Float> {
            let across = max(dot(normal, key), 0)
            let down = normal.z / 2 + 0.5
            // The middle of a square, so the far side never bleeds in.
            return (SIMD2(across, down) * Float(size - 1) + 0.5) / Float(size)
        }
    }

    private static func linear(_ color: UIColor) -> SIMD3<Float> {
        var (r, g, b): (CGFloat, CGFloat, CGFloat) = (0, 0, 0)
        color.getRed(&r, green: &g, blue: &b, alpha: nil)
        let open = { (v: CGFloat) in Float(v <= 0.04045 ? v / 12.92 : pow((v + 0.055) / 1.055, 2.4)) }
        return SIMD3(open(r), open(g), open(b))
    }

    private static func lit(_ color: UIColor, tint: SIMD3<Float>) throws -> UnlitMaterial {
        let albedo = linear(color) * tint
        var pixels: [UInt8] = []
        pixels.reserveCapacity(Light.size * Light.size * 4)
        for y in 0..<Light.size {
            // RealityKit counts a picture's rows from the bottom.
            let up = 1 - Float(y) / Float(Light.size - 1)
            for x in 0..<Light.size {
                let across = Float(x) / Float(Light.size - 1)
                let light = (mix(Light.ground, Light.sky, t: up) + Light.strength * across) / .pi
                let color = albedo * light
                for value in [color.x, color.y, color.z] {
                    let v = min(max(value, 0), 1)
                    pixels.append(UInt8((v <= 0.0031308 ? v * 12.92 : 1.055 * pow(v, 1 / 2.4) - 0.055) * 255 + 0.5))
                }
                pixels.append(255)
            }
        }
        guard let provider = CGDataProvider(data: Data(pixels) as CFData),
            let space = CGColorSpace(name: CGColorSpace.sRGB),
            let image = CGImage(
                width: Light.size, height: Light.size, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: Light.size * 4,
                space: space, bitmapInfo: .init(rawValue: CGImageAlphaInfo.noneSkipLast.rawValue), provider: provider,
                decode: nil, shouldInterpolate: true, intent: .defaultIntent)
        else { throw GLBError(what: "a color that cannot be drawn") }
        let picture = try TextureResource(image: image, options: .init(semantic: .color, mipmapsMode: .none))
        var material = UnlitMaterial(applyPostProcessToneMap: false)
        material.color = .init(texture: .init(picture))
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
            .init(semantic: .uv0, format: .float2, offset: 32),
        ]
        layout.vertexLayouts = [.init(bufferIndex: 0, bufferStride: 48)]
        let mesh = try LowLevelMesh(descriptor: layout)
        mesh.withUnsafeMutableBytes(bufferIndex: 0) { bytes in
            let out = bytes.bindMemory(to: SIMD3<Float>.self)
            for i in positions.indices {
                let at = Light.place(normals[i])
                out[i * 3] = positions[i]
                out[i * 3 + 1] = normals[i]
                out[i * 3 + 2] = SIMD3(at.x, at.y, 0)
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
