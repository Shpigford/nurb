import Foundation
import simd

/// A thin feature can disappear entirely from a closed mesh. Look beyond
/// the projected bounds, where the body cannot explain the silhouette.
struct ScanTip: Sendable {
    typealias Camera = ScanPhotoBox.Camera
    typealias Pixel = ScanPhotoBox.Pixel
    typealias Point = ScanPhotoBox.Point
    typealias Sheet = ScanPhotoBox.Sheet

    struct Estimate: Codable, Equatable, Sendable {
        let face: String
        let extra: Double

        var report: String {
            let amount = String(format: "%.0f mm", extra)
            return "Photos suggest a feature extends about \(amount) beyond the \(face) end of the original scan. Check the full span on the part before designing for clearance."
        }
    }

    let estimate: Estimate
    let axis: Int
    let tile: CGRect
    let end, start: Pixel
    private let support: Int

    private struct Hit {
        let pixel: Pixel
        let ray: Point
        let extent, background: Double

        // In an oblique view the projected box corner may hide a gap
        // between a loose object and the actual end plane.
        func connected(_ sheet: Sheet, camera: Camera, foot: Point) -> Bool {
            let start = camera.project(foot)
            guard (start - camera.low).min() > 1, (camera.high - start).min() > 2 else { return false }
            for i in 0...8 {
                let p = start + (pixel - start) * (Double(i) / 10)
                if abs(sheet.brightness(p) - background) < 18 { return false }
            }
            return true
        }
    }

    private static func hits(_ sheet: Sheet, _ camera: Camera, _ box: ScanPhotoBox.Box, _ direction: Point) -> [Hit] {
        guard abs(dot(camera.forward, direction)) < 0.6,
              dot(box.centre - camera.eye, camera.forward) > length(box.half) else { return [] }
        let normal = normalize(camera.project(box.centre + direction) - camera.project(box.centre))
        let tangent = Pixel(-normal.y, normal.x)
        var corners = [Pixel]()
        for i in 0..<8 {
            let signs = Point(i & 1 == 0 ? -1 : 1, i & 2 == 0 ? -1 : 1, i & 4 == 0 ? -1 : 1)
            corners.append(camera.project(box.corner(signs)))
        }
        let edge = corners.map { dot($0, normal) }.max()!
        let across = corners.map { dot($0, tangent) }
        let lo = across.min()!, hi = across.max()!
        guard edge.isFinite, hi - lo > 32, hi - lo < 2 * distance(camera.low, camera.high) else { return [] }

        func inside(_ p: Pixel) -> Bool {
            (p - camera.low).min() > 1 && (camera.high - p).min() > 2
        }

        // A shaft against clear background has matching flanks and ends
        // in that same background. Reject table edges and busy patches.
        func trace(_ base: Pixel) -> Hit? {
            let a = base + normal * 4
            guard inside(a), inside(base) else { return nil }
            let value = sheet.brightness(a)
            for width in [4.0, 8.0, 14.0, 22.0] {
                let step = tangent * width
                guard inside(a + step), inside(a - step) else { return nil }
                let u = value - sheet.brightness(a + step), v = value - sheet.brightness(a - step)
                guard u * v > 0, abs(u - v) < 30, min(abs(u), abs(v)) > 45 else { continue }
                let contrast = abs(u) < abs(v) ? u : v
                let background = value - contrast
                let polarity = contrast > 0 ? 1.0 : -1.0
                guard (sheet.brightness(base) - background) * polarity > 25 else { return nil }
                let threshold = max(26, abs(contrast) * 0.55)
                for r in stride(from: 5.0, to: 120, by: 1) {
                    let p = base + normal * r
                    guard inside(p) else { return nil }
                    if (value - sheet.brightness(p)) * polarity <= threshold { continue }
                    func clear(_ q: Pixel) -> Bool {
                        inside(q) && abs(sheet.brightness(q) - background) < 30
                    }
                    guard r >= 10, clear(p + normal * 4), clear(p + normal * 9),
                          (sheet.brightness((a + p) / 2) - background) * polarity > 30 else { return nil }
                    for d in [a, (a + p) / 2, p - normal * 3, p + normal * 5] {
                        guard clear(d + step), clear(d - step) else { return nil }
                    }
                    return Hit(pixel: p, ray: camera.ray(p), extent: r, background: background)
                }
                return nil
            }
            return nil
        }

        var candidates = [Hit]()
        for x in stride(from: lo, through: hi, by: 1) {
            guard let hit = trace(normal * edge + tangent * x) else { continue }
            if let last = candidates.last, distance(last.pixel, hit.pixel) < 4 {
                if last.extent <= hit.extent { candidates[candidates.count - 1] = hit }
            } else {
                candidates.append(hit)
                if candidates.count > 16 { return [] }
            }
        }
        return candidates
    }

    private struct Observation {
        let camera: Camera
        let sheet: Sheet
        let hits: [Hit]
    }

    private static func support(for point: Point, foot: Point, observations: [Observation]) -> [Int] {
        var support = [Int]()
        for (k, view) in observations.enumerated() {
            let camera = view.camera, ray = point - camera.eye
            guard dot(ray, camera.forward) > 0,
                  support.allSatisfy({ dot(observations[$0].camera.forward, camera.forward) < 0.95 }),
                  view.hits.contains(where: {
                      length(cross(ray, $0.ray)) < 2 && distance($0.pixel, camera.project(point)) < 4 &&
                          $0.connected(view.sheet, camera: camera, foot: foot)
                  }) else { continue }
            support.append(k)
        }
        return support
    }

    // A side view exposes the most shaft beyond the box. Favour axes with
    // several leads and spread the backup views around those axes.
    private static func sideViews(_ shots: [ScanViews.Shot], yaw: Float, scores: [Int]) -> ScanViews? {
        let rotation = simd_quatf(angle: yaw, axis: [0, 0, 1])
        var remaining = shots.map { shot in
            let f = simd_quatf(vector: shot.rotation).act([0, 0, -1])
            let ray = Point(rotation.act([f.x, -f.z, f.y]))
            let weight = (0..<3).map { Double(min(3, scores[$0])) * (1 - 3 * abs(ray[$0])) }.max()!
            return (shot: shot, ray: ray, weight: weight)
        }
        var chosen = [Point]()
        var selected = [ScanViews.Shot]()
        while selected.count < 8, !Task.isCancelled {
            func score(_ i: Int) -> Double {
                let candidate = remaining[i]
                let separation = chosen.map { distance($0, candidate.ray) }.min() ?? 1
                return min(1, separation) * candidate.weight
            }
            guard let i = remaining.indices.max(by: { score($0) < score($1) }), score(i) > 0.1 else { break }
            let next = remaining.remove(at: i)
            chosen.append(next.ray)
            selected.append(next.shot)
        }
        return ScanViews.make(selected)
    }

    static func find(_ sheet: Sheet, cameras: [Camera], low: SIMD3<Float>, size: SIMD3<Float>,
                     yaw: Float, unused: [ScanViews.Shot]) -> ScanTip? {
        let box = ScanPhotoBox.Box(centre: Point(low + size / 2), half: Point(size / 2))
        var best: ScanTip?
        var scores = [0, 0, 0]
        var leads = [(axis: Int, sign: Double, views: [Observation])]()
        func observe(_ sheet: Sheet, _ cameras: [Camera], _ axis: Int, _ sign: Double) -> [Observation] {
            var direction = Point.zero
            direction[axis] = sign
            return cameras.compactMap { camera in
                let found = hits(sheet, camera, box, direction)
                return found.isEmpty ? nil : Observation(camera: camera, sheet: sheet, hits: found)
            }
        }
        for axis in 0..<3 {
            for sign in [-1.0, 1.0] {
                let views = observe(sheet, cameras, axis, sign)
                guard !views.isEmpty else { continue }
                match(views, original: views.count, box: box, axis: axis, sign: sign, best: &best)
                leads.append((axis, sign, views))
                scores[axis] = max(scores[axis], views.count)
            }
        }
        guard best == nil, !leads.isEmpty, let extra = sideViews(unused, yaw: yaw, scores: scores) else { return best }
        // Both sheets own temporary pixel buffers. Complete all matching
        // here and always point the preview at a hit on the original sheet.
        ScanPhotoBox.withSheet(extra, yaw: yaw, minimumViews: 1) { more, additional in
            for (axis, sign, primary) in leads {
                let views = primary + observe(more, additional, axis, sign)
                match(views, original: primary.count, box: box, axis: axis, sign: sign, best: &best)
            }
        }
        return best
    }

    private static func match(_ observations: [Observation], original: Int, box: ScanPhotoBox.Box,
                              axis: Int, sign: Double, best: inout ScanTip?) {
        var direction = Point.zero
        direction[axis] = sign
        let views = observations.indices
        guard views.count >= 3 else { return }

        // Triangulate from two separated rays, then require support
        // in a third direction in both image and millimetre space.
        for i in views where i < original {
            for j in views where j > i {
                let delta = observations[j].camera.eye - observations[i].camera.eye
                for a in observations[i].hits {
                    for b in observations[j].hits {
                        let c = dot(a.ray, b.ray)
                        guard abs(c) < 0.9 else { continue }
                        let t = (dot(a.ray, delta) - c * dot(b.ray, delta)) / (1 - c * c)
                        let q = observations[i].camera.eye + a.ray * t
                        let extra = dot(q - box.centre, direction) - box.half[axis]
                        let foot = q - extra * direction
                        guard t > 0, extra > max(5, box.half[axis] * 0.12), extra < box.half[axis],
                              (abs(foot - box.centre) - box.half).max() < 1 else { continue }
                        let support = support(for: q, foot: foot, observations: observations)
                        guard support.count >= 3, support.contains(i), support.contains(j) else { continue }
                        if let best, best.support > support.count ||
                            best.support == support.count && best.estimate.extra >= extra { continue }
                        let camera = observations[i].camera
                        let span = camera.high - camera.low
                        let tile = CGRect(x: camera.low.x, y: camera.low.y, width: span.x, height: span.y)
                        let face = (sign > 0 ? "+" : "-") + ["X", "Y", "Z"][axis]
                        best = ScanTip(estimate: Estimate(face: face, extra: extra), axis: axis, tile: tile,
                                       end: a.pixel, start: camera.project(foot), support: support.count)
                    }
                }
            }
        }
    }
}
