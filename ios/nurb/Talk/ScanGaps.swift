import Foundation
import simd

/// A hole in the projection should have visible edges in the photograph.
/// Check large spans across the silhouette, without assuming which shape was scanned.
struct ScanGaps: Sendable {
    typealias Camera = ScanPhotoBox.Camera
    typealias Pixel = ScanPhotoBox.Pixel
    typealias Sheet = ScanPhotoBox.Sheet

    private(set) var checked = 0
    private(set) var suspect = 0
    // Require a disagreement in at least three distinct directions and
    // a quarter of the usable views. One dark background can hide a real hole.
    var likelyMissing: Bool { suspect >= 3 && suspect * 4 >= checked }

    init() {}

    init(points: [SIMD3<Float>], sheet: Sheet, cameras: [Camera]) {
        // Repeated shots from one direction are a single observation. Skip
        // exceptionally dense imports rather than delaying the size review.
        guard points.count <= 600_000 else { return }
        var directions = [SIMD3<Double>]()
        for camera in cameras where directions.allSatisfy({ dot($0, camera.forward) < 0.97 }) {
            guard let fraction = Self.missing(points, camera, sheet) else { continue }
            directions.append(camera.forward)
            checked += 1
            // Ignore isolated chips and small gaps along the outline.
            if fraction > 0.06 { suspect += 1 }
        }
    }

    private static func missing(_ points: [SIMD3<Float>], _ camera: Camera, _ sheet: Sheet) -> Double? {
        var pixels = [Pixel]()
        pixels.reserveCapacity(points.count)
        var low = camera.high, high = camera.low
        for point in points {
            let p = SIMD3<Double>(point)
            guard dot(p - camera.eye, camera.forward) > 0 else { return nil }
            let q = camera.project(p)
            guard q.x.isFinite, q.y.isFinite else { return nil }
            pixels.append(q)
            low = simd_min(low, q)
            high = simd_max(high, q)
        }
        let span = high - low
        guard span.min() > 60, (low - camera.low).min() > 10, (camera.high - high).min() > 10 else { return nil }

        // Record the start and end of each triangle on a small grid. The running
        // sum is positive wherever a ray hits either the front or the back.
        let side = 96
        var grid = [Int](repeating: 0, count: side * (side + 1))
        func pixel(_ i: Int) -> Pixel { (pixels[i] - low) / span * Double(side) }
        for i in stride(from: 0, to: points.count, by: 3) {
            var a = pixel(i), b = pixel(i + 1), c = pixel(i + 2)
            if b.y < a.y { swap(&a, &b) }
            if c.y < b.y { swap(&b, &c) }
            if b.y < a.y { swap(&a, &b) }
            for row in Int(a.y.rounded())..<Int(c.y.rounded()) {
                let y = Double(row) + 0.5
                func x(_ u: Pixel, _ v: Pixel) -> Int {
                    Int((u.x + (v.x - u.x) * ((y - u.y)/(v.y - u.y))).rounded())
                }
                let left = x(a, c), right = y <= b.y ? x(a, b) : x(b, c)
                grid[row * (side + 1) + min(left, right)] += 1
                grid[row * (side + 1) + max(left, right)] -= 1
            }
        }
        // Require visible outer edges on a third of the rows. Across a wide
        // internal gap, both projected boundaries must lack a photo edge.
        var missing = 0, area = 0, edges = 0
        for row in 0..<side {
            var depth = 0, bounds = [Int]()
            for col in 0...side {
                let before = depth
                depth += grid[row * (side + 1) + col]
                if (before == 0) != (depth == 0) { bounds.append(col) }
            }
            guard let first = bounds.first, let last = bounds.last else { continue }
            func contrast(_ col: Int) -> Double {
                let p = low + Pixel(Double(col), Double(row) + 0.5) * span / Double(side)
                var lo = 255.0, hi = 0.0
                for delta in -4...4 {
                    let value = sheet.brightness(p + Pixel(Double(delta * 2), 0))
                    lo = min(lo, value)
                    hi = max(hi, value)
                }
                return hi - lo
            }
            area += last - first
            if max(contrast(first), contrast(last)) >= 25 { edges += 1 }
            for j in stride(from: 1, to: bounds.count - 1, by: 2) {
                let a = bounds[j], b = bounds[j + 1]
                if b - a >= 14 && max(contrast(a), contrast(b)) < 22 { missing += b - a }
            }
        }
        guard area > 0, edges >= 32 else { return nil }
        return Double(missing) / Double(area)
    }
}
