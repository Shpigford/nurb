import Foundation
import simd

/// A place on the part, as the sentence the desktop writes for a click on it (spot.ts), so
/// an agent and the transcript read the same thing from either.
struct Spot: Equatable, Identifiable, Sendable {
    let line: String
    let point: SIMD3<Float>
    var id: String { line }

    init(point: SIMD3<Float>, normal: SIMD3<Float>) {
        let place = [point.x, point.y, point.z].map(Self.mm).joined(separator: ", ")
        self.init("This spot on the part: \(place) mm, on \(Self.facing(normal)).")!
    }

    /// Reads the sentence back, or nothing from any other line.
    init?(_ line: some StringProtocol) {
        let line = line.trimmingCharacters(in: .whitespaces)
        guard let found = line.wholeMatch(of: #/This spot on the (?:part|object): (.+) mm, on .+\./#) else { return nil }
        let place = found.1.components(separatedBy: ", ").compactMap { Float($0) }
        guard place.count == 3 else { return nil }
        (self.line, point) = (line, SIMD3(place[0], place[1], place[2]))
    }

    /// A message as its spots and the words that were typed.
    static func split(_ text: String) -> (spots: [Spot], words: String) {
        let lines = text.components(separatedBy: "\n")
        let words = lines.filter { Spot($0) == nil }.joined(separator: "\n")
        return (lines.compactMap { Spot($0) }, words.trimmingCharacters(in: .whitespacesAndNewlines))
    }

    static func join(_ spots: [Spot], _ words: String) -> String {
        (spots.map(\.line) + [words]).filter { !$0.isEmpty }.joined(separator: "\n")
    }

    /// Tenths, rounded the way JavaScript rounds: a half goes up, also below zero.
    private static func mm(_ value: Float) -> String {
        let tenths = Int((Double(value) * 10 + 0.5).rounded(.down))
        return tenths % 10 == 0 ? "\(tenths / 10)" : "\(tenths < 0 ? "-" : "")\(abs(tenths) / 10).\(abs(tenths) % 10)"
    }

    private static func facing(_ n: SIMD3<Float>) -> String {
        if abs(n.z) > 0.9 { return n.z > 0 ? "a face pointing up" : "a face pointing down" }
        if abs(n.x) > 0.9 { return "a side face pointing \(n.x > 0 ? "+" : "-")X" }
        if abs(n.y) > 0.9 { return "a side face pointing \(n.y > 0 ? "+" : "-")Y" }
        return "a sloped face"
    }
}

/// A line from the eye, in the part's millimeters.
struct Ray {
    let from: SIMD3<Float>
    let along: SIMD3<Float>
}

extension Solid {
    /// Where a line first meets the part, and the way the part faces there. Never the
    /// scenery around it, and only a face seen from its outside, as on the desktop.
    func hit(_ ray: Ray) -> (point: SIMD3<Float>, normal: SIMD3<Float>)? {
        var nearest = Float.infinity
        var normal = SIMD3<Float>.zero
        for piece in pieces where piece.name != "context" && !piece.name.hasPrefix("hardware-") {
            for indices in [piece.plain, piece.tinted] {
                for t in stride(from: 0, to: indices.count, by: 3) {
                    let a = piece.positions[Int(indices[t])]
                    let (ab, ac) = (piece.positions[Int(indices[t + 1])] - a, piece.positions[Int(indices[t + 2])] - a)
                    let p = cross(ray.along, ac)
                    let facing = dot(ab, p)
                    guard facing > 1e-9 else { continue }
                    let s = ray.from - a
                    let u = dot(s, p) / facing
                    guard u >= 0, u <= 1 else { continue }
                    let q = cross(s, ab)
                    let v = dot(ray.along, q) / facing
                    guard v >= 0, u + v <= 1 else { continue }
                    let far = dot(ac, q) / facing
                    if far > 0, far < nearest { (nearest, normal) = (far, normalize(cross(ab, ac))) }
                }
            }
        }
        return nearest.isFinite ? (ray.from + ray.along * nearest, normal) : nil
    }

    /// Whether the part itself is in the way of this place.
    func hides(_ point: SIMD3<Float>, from eye: SIMD3<Float>) -> Bool {
        guard let hit = hit(Ray(from: eye, along: normalize(point - eye))) else { return false }
        return simd_distance(eye, hit.point) < simd_distance(eye, point) - max(box.radius * 0.01, 0.3)
    }
}

extension Orbit {
    private var axes: (right: SIMD3<Float>, up: SIMD3<Float>, forward: SIMD3<Float>) {
        (
            SIMD3(-sin(yaw), cos(yaw), 0), SIMD3(-sin(pitch) * cos(yaw), -sin(pitch) * sin(yaw), cos(pitch)),
            -SIMD3(cos(pitch) * cos(yaw), cos(pitch) * sin(yaw), sin(pitch))
        )
    }

    /// The line under a finger.
    func ray(at place: CGPoint, in size: CGSize) -> Ray {
        let half = tan(Self.fieldOfView / 2)
        let x = Float(place.x / size.width * 2 - 1) * half * Float(size.width / size.height)
        let y = Float(1 - place.y / size.height * 2) * half
        let axes = axes
        return Ray(from: eye, along: normalize(axes.forward + axes.right * x + axes.up * y))
    }

    /// Where a place on the part is on the screen. Nil when it is behind the eye.
    func place(of point: SIMD3<Float>, in size: CGSize) -> CGPoint? {
        let (axes, away) = (axes, point - eye)
        let deep = dot(away, axes.forward) * tan(Self.fieldOfView / 2)
        guard deep > 0 else { return nil }
        let x = dot(away, axes.right) / (deep * Float(size.width / size.height))
        let y = dot(away, axes.up) / deep
        return CGPoint(x: CGFloat(x + 1) / 2 * size.width, y: CGFloat(1 - y) / 2 * size.height)
    }
}
