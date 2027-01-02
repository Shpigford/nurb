import Foundation
import simd

/// Where the eye is, in millimeters with Z up. It belongs to the screen and not to the
/// part, so a rebuild changes the part and leaves the view alone.
struct Orbit: Equatable {
    var target = SIMD3<Float>.zero
    /// Around the part, from +X toward +Y.
    var yaw: Float = -47 * .pi / 180
    /// Above the bed. The desktop's own first view.
    var pitch: Float = 30 * .pi / 180
    var distance: Float = 300
    /// The part's size, which the gestures and the limits are measured against.
    private(set) var radius: Float = 50

    static let fieldOfView: Float = 32 * .pi / 180

    var eye: SIMD3<Float> {
        target + distance * SIMD3(cos(pitch) * cos(yaw), cos(pitch) * sin(yaw), sin(pitch))
    }

    /// The whole part in view, from the first angle. `aspect` is width over height.
    /// `from` is the side a wall mount is seen from, which goes round to where its front is.
    mutating func fit(_ box: Bounds, aspect: Float, from: [Float]? = nil) {
        self = Orbit()
        if let from, from.count == 3 { yaw = atan2(from[1] > 0 ? -sin(yaw) : sin(yaw), from[0] < 0 ? -cos(yaw) : cos(yaw)) }
        target = box.center
        radius = max(box.radius, 1)
        distance = radius * Self.reach(aspect)
    }

    /// How far away, for each millimeter of radius, the whole of it fits.
    private static func reach(_ aspect: Float) -> Float {
        let across = 2 * atan(tan(fieldOfView / 2) * max(aspect, 0.1))
        return 1 / sin(min(fieldOfView, across) / 2)
    }

    /// The window changed shape. The part takes as much of it as before, so one that fit
    /// still fits when the conversation makes room or takes it.
    mutating func reshape(from old: Float, to new: Float) {
        distance *= Self.reach(new) / Self.reach(old)
    }

    /// The part changed under the same view. Only one so different that the old view
    /// would show nothing useful is framed again.
    mutating func follow(_ box: Bounds, aspect: Float, from: [Float]? = nil) {
        let moved = simd_distance(box.center, target)
        if moved > radius * 2 || box.radius > radius * 2 || box.radius < radius / 2 {
            fit(box, aspect: aspect, from: from)
        } else {
            radius = max(box.radius, 1)
        }
    }

    mutating func turn(_ dx: Float, _ dy: Float) {
        yaw -= dx * 0.009
        pitch = min(max(pitch + dy * 0.009, -1.55), 1.55)
    }

    /// `height` is the view's, so the part stays under the fingers.
    mutating func slide(_ dx: Float, _ dy: Float, height: Float) {
        let scale = 2 * distance * tan(Self.fieldOfView / 2) / max(height, 1)
        let right = SIMD3(-sin(yaw), cos(yaw), 0)
        let up = SIMD3(-sin(pitch) * cos(yaw), -sin(pitch) * sin(yaw), cos(pitch))
        target += (up * dy - right * dx) * scale
    }

    mutating func zoom(by factor: Float) {
        guard factor.isFinite, factor > 0 else { return }
        distance = min(max(distance / factor, radius * 0.6), radius * 20)
    }
}

struct Bounds: Equatable, Sendable {
    var low = SIMD3<Float>(repeating: .infinity)
    var high = SIMD3<Float>(repeating: -.infinity)

    init(_ bodies: [Body]) {
        // Scenery around a part says where it goes, not how big it is.
        let printed = bodies.filter { !isBesideThePart($0.name) }
        for body in printed.isEmpty ? bodies : printed {
            for point in body.positions {
                low = min(low, point)
                high = max(high, point)
            }
        }
        if low.x > high.x { (low, high) = (.zero, .zero) }
    }

    /// With what the part is shown with, as far as the part stays large. The numbers are `aroundMade`'s on the desktop.
    func reaching(_ bodies: [Body]) -> Bounds {
        let room = (high - low).max() * 0.6
        var out = self
        for point in bodies.filter({ isBesideThePart($0.name) }).flatMap(\.positions) {
            out.low = min(out.low, point)
            out.high = max(out.high, point)
        }
        (out.low, out.high) = (max(out.low, low - room), min(out.high, high + room))
        return out
    }

    var center: SIMD3<Float> { (low + high) / 2 }
    var radius: Float { simd_distance(low, high) / 2 }
}
