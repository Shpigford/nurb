import CryptoKit
import Foundation
import simd

/// A 3D scan of the thing a part is made for, made on this phone and ready to send: its
/// shape, in millimetres, as a binary STL. The computer keeps it as the project's
/// object, so the part can fit around it.
struct Scan: Identifiable, Equatable, Sendable {
    /// What the computer takes. A scan made on a phone is a few megabytes.
    static let most = 40 << 20

    let id: String
    let data: Data
    var views: Attachment?
    var original: Attachment?
    var check: ScanCheck?

    var attachments: [Attachment] { [original, views].compactMap { $0 } }

    init(id: String = .newID(), data: Data) { (self.id, self.data) = (id, data) }

    var sha256: String { SHA256.hash(data: data).map { String(format: "%02x", $0) }.joined() }
    var triangles: Int { data.count < 84 ? 0 : (data.count - 84) / 50 }

    /// The shape in a Wavefront OBJ, as a binary STL scaled by `scale` and turned from the
    /// OBJ's Y up to the engine's Z up. Object Capture writes metres, and the computer works
    /// in millimetres, with the object standing on the bed. Faces with more than three
    /// corners are split into fans. Texture and normal indices stay behind. Nil when there is no triangle in it.
    static func stl(obj text: String, scale: Float = 1000) -> Data? {
        var points: [SIMD3<Float>] = []
        var triangles: [(Int, Int, Int)] = []
        for line in text.split(whereSeparator: \.isNewline) {
            let words = line.split(separator: " ", omittingEmptySubsequences: true)
            guard let head = words.first else { continue }
            if head == "v", words.count >= 4, let x = Float(words[1]), let y = Float(words[2]), let z = Float(words[3]) {
                points.append(SIMD3(x, -z, y) * scale)
            } else if head == "f", words.count >= 4 {
                // A corner is `v`, `v/vt`, `v//vn` or `v/vt/vn`, counted from 1, or from the end when negative.
                let corners = words.dropFirst().compactMap { word -> Int? in
                    guard let index = Int(word.split(separator: "/", omittingEmptySubsequences: false)[0]) else { return nil }
                    return index < 0 ? points.count + index : index - 1
                }
                guard corners.count >= 3, corners.allSatisfy({ (0..<points.count).contains($0) }) else { continue }
                for k in 1..<(corners.count - 1) { triangles.append((corners[0], corners[k], corners[k + 1])) }
            }
        }
        guard !triangles.isEmpty else { return nil }
        return stl(triangles: triangles.count) { index in
            let (a, b, c) = triangles[index]
            return (points[a], points[b], points[c])
        }
    }

    /// Recompute normals from the final positions, including any rotation.
    static func stl(triangles count: Int, face: (Int) -> (SIMD3<Float>, SIMD3<Float>, SIMD3<Float>)) -> Data {
        // STL has no standard unit. Mark our own files so even a tiny scan stays in mm.
        var out = Data("nurb scan units=mm".utf8)
        out.append(Data(repeating: 32, count: 80 - out.count))
        withUnsafeBytes(of: UInt32(count).littleEndian) { out.append(contentsOf: $0) }
        out.reserveCapacity(84 + count * 50)
        func put(_ v: SIMD3<Float>) {
            for value in [v.x, v.y, v.z] { withUnsafeBytes(of: value.bitPattern.littleEndian) { out.append(contentsOf: $0) } }
        }
        for i in 0..<count {
            let (p, q, r) = face(i)
            let n = simd_cross(q - p, r - p)
            let length = simd_length(n)
            put(length > 0 ? n / length : .zero)
            put(p)
            put(q)
            put(r)
            out.append(contentsOf: [0, 0])
        }
        return out
    }
}
