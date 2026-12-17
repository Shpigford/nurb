import Foundation
import simd

/// A round wall can be missing on just one side. The opposite wall hides
/// the opening in a silhouette, so inspect the actual horizontal sections.
struct ScanWall: Sendable {
    typealias XY = SIMD2<Double>
    let height: Double
    let centre: SIMD3<Double>
    let segments: [(XY, XY)]
    let estimate: [XY]

    private static let directions: [XY] = (0..<120).map { i in
        let angle = Double(i) * .pi / 60
        return XY(cos(angle), sin(angle))
    }

    /// If the projected gap blends into the wall from multiple directions,
    /// try a fresh reconstruction. A distinct edge could be a real opening.
    func blendsIntoWall(_ sheet: ScanPhotoBox.Sheet, cameras: [ScanPhotoBox.Camera]) -> Bool {
        guard estimate.count >= 2 else { return false }
        let mid = estimate[estimate.count / 2]
        let normal = normalize(SIMD3<Double>(mid.x, mid.y, 0))
        let point = centre + SIMD3<Double>(mid.x, mid.y, 0)
        var views = [SIMD3<Double>]()
        for camera in cameras {
            let direction = normalize(camera.eye - point)
            guard dot(direction, normal) > 0.5,
                views.allSatisfy({ dot($0, direction) < 0.97 }) else { continue }
            let points = estimate.map { centre + SIMD3<Double>($0.x, $0.y, 0) }
            guard points.allSatisfy({ dot($0 - camera.eye, camera.forward) > 0 }) else { continue }
            let pixels = points.map(camera.project)
            let edge = pixels.last! - pixels[0]
            guard length(edge) > 10 else { continue }
            let samples = [pixels[0] - edge * 0.25] + pixels + [pixels.last! + edge * 0.25]
            guard samples.allSatisfy({ ($0 - camera.low).min() > 2 && (camera.high - $0).min() > 2 }) else { continue }
            let values = samples.map(sheet.brightness)
            if values.max()! - values.min()! < 22 { views.append(direction) }
        }
        return views.count >= 2
    }

    struct Inspection {
        var gap: ScanWall?
        var intactSlices = 0
        var body: ScanAlignment.Rim?
    }

    static func check(_ points: [SIMD3<Float>], rim: ScanAlignment.Rim, low: Float, height: Float) -> Inspection {
        var result = Inspection()
        guard points.count <= 600_000, height.isFinite, height > 0, rim.radius > 0 else { return result }
        // Slice the body from 30% to 85% of its height, clear of the foot and lip.
        var rows = Array(repeating: [(XY, XY)](), count: 23)
        let step = Double(height) / 40
        let bottom = Double(low) + 12 * step
        for i in stride(from: 0, to: points.count, by: 3) {
            var a = SIMD3<Double>(points[i]), b = SIMD3<Double>(points[i + 1]), c = SIMD3<Double>(points[i + 2])
            if b.z < a.z { swap(&a, &b) }
            if c.z < b.z { swap(&b, &c) }
            if b.z < a.z { swap(&a, &b) }
            guard a.z < c.z, a.z <= bottom + 22 * step, c.z > bottom else { continue }
            let first = max(0, Int(ceil((a.z - bottom) / step)))
            let end = min(rows.count, Int(ceil((c.z - bottom) / step)))
            guard first < end else { continue }
            for j in first..<end {
                let z = bottom + Double(j) * step
                func cut(_ p: SIMD3<Double>, _ q: SIMD3<Double>) -> XY {
                    let v = p + (q - p) * ((z - p.z) / (q.z - p.z))
                    return XY(v.x, v.y) - rim.centre
                }
                rows[j].append((cut(a, c), z < b.z ? cut(a, b) : cut(b, c)))
            }
        }

        // Sample three-degree rays. Ignore a handle outside the rim. A
        // recessed or solid section still counts as material along that ray.
        let n = directions.count
        var runs = [Int](repeating: 0, count: n)
        var diameters = [Double]()
        for (j, row) in rows.enumerated() {
            var radii = [Double](repeating: 0, count: n)
            var outside = [Bool](repeating: false, count: n)
            for (a, b) in row {
                let delta = b - a
                let normal = XY(-delta.y, delta.x)
                let numerator = dot(a, normal)
                for (k, ray) in directions.enumerated() {
                    let r = numerator / dot(ray, normal)
                    guard r > 0 else { continue }
                    let hit = ray * r
                    guard dot(hit - a, hit - b) <= 0 else { continue }
                    if r < 1.1 * rim.radius { radii[k] = max(radii[k], r) }
                    else { outside[k] = true }
                }
            }
            let wall = radii.filter { $0 > 0 }.sorted()
            guard wall.count >= n * 3 / 4, wall[wall.count / 2] >= 0.72 * rim.radius,
                wall[wall.count * 9 / 10] - wall[wall.count / 10] < rim.radius * 0.16 else {
                runs = [Int](repeating: 0, count: n)
                continue
            }
            if wall.count == n { result.intactSlices += 1 }
            // Pair opposite sides at 30%, 50% and 70% to cancel small centre
            // errors. Skip rays through a handle or a wider outer shell.
            if j <= 16, j.isMultiple(of: 8), wall.count == n {
                let widths = (0..<n/2).compactMap { i -> Double? in
                    let other = i + n/2
                    return outside[i] || outside[other] ? nil : radii[i] + radii[other]
                }.sorted()
                if widths.count >= n * 3 / 8,
                    widths[widths.count * 9 / 10] - widths[widths.count / 10] < 0.1 * rim.radius {
                    diameters.append(widths[widths.count / 2])
                }
            }
            for k in 0..<n { runs[k] = radii[k] == 0 ? runs[k] + 1 : 0 }
            // Only report gaps that persist through three adjacent slices.
            for k in 0..<n where runs[k] >= 3 && runs[(k + n - 1) % n] < 3 {
                var width = 1
                while runs[(k + width) % n] >= 3 { width += 1 }
                guard width >= 4, width + 2 > (result.gap?.estimate.count ?? 0) else { continue }
                // Use support just beyond the rounded-off edges. This arc is
                // a visual aid only. The exported triangles are never changed.
                let left = radii[(k + n - 3) % n], right = radii[(k + width + 2) % n]
                guard left > 0, right > 0 else { continue }
                let arc = (0...(width + 1)).map { i in
                    directions[(k + n - 1 + i) % n] * (left + (right - left) * Double(i) / Double(width + 1))
                }
                let h = Double(j + 12) * step
                result.gap = ScanWall(height: h, centre: [rim.centre.x, rim.centre.y, Double(low) + h],
                                segments: row, estimate: arc)
            }
        }
        if result.gap == nil, diameters.count == 3,
            diameters.max()! - diameters.min()! < min(2, 0.05 * rim.radius) {
            result.body = .init(centre: rim.centre, radius: diameters[1] / 2)
        }
        return result
    }
}
