import Foundation
import simd

/// The mesh can close a small opening. Look for a pair or rectangle of dark marks
/// in a photo, then check their locations in other views of the same face.
/// A shadow or printed dot can look like a hole. Report only what is visible.
struct ScanSpacing: Sendable {
    typealias Camera = ScanPhotoBox.Camera
    typealias Pixel = ScanPhotoBox.Pixel
    typealias Point = ScanPhotoBox.Point
    typealias Sheet = ScanPhotoBox.Sheet

    struct Grid: Codable, Equatable, Sendable {
        let columns, rows: Int
        let across, down: Double

        var countLabel: String { "\(columns) × \(rows)" }
        var pitchLabel: String { String(format: "%.1f × %.1f mm", across, down) }
    }

    // Match access_box on the computer. Use the aligned scan's low
    // bounds in XYZ order, even on the back of the object.
    struct Placement: Codable, Equatable, Sendable {
        let axis: Int
        let positive: Bool
        let offsets: [Pixel]

        var horizontal: Int { axis == 0 ? 1 : 0 }
        var vertical: Int { axis == 2 ? 1 : 2 }
        var reversed: Bool { positive == (axis == 1) }
        var face: String { (positive ? "" : "-") + (axis == 0 ? "X" : axis == 1 ? "Y" : "Z") }
        var axes: String { axis == 0 ? "Y, Z" : axis == 1 ? "X, Z" : "X, Y" }

        init?(axis: Int, positive: Bool, points: [Point], low: Point, size: Point) {
            self.axis = axis
            self.positive = positive
            let first = axis == 0 ? 1 : 0, second = axis == 2 ? 1 : 2
            let spans = Pixel(size[first], size[second])
            offsets = points.map {
                let p = $0 - low
                return Pixel(p[first], p[second])
            }
            guard offsets.allSatisfy({ $0.min() >= 0 && ($0 - spans).max() <= 0 }) else { return nil }
        }

        var report: String {
            let list = offsets.map { String(format: "(%.1f, %.1f)", $0.x, $0.y) }.joined(separator: ", ")
            return "Estimated mark centers on scan face \(face) in (\(axes)) mm from the low ends of the aligned scan bounds are \(list). Verify the physical edges before using these offsets."
        }
    }

    struct Spans: Codable, Equatable, Sendable {
        let long: Double
        var short: Double?
        var markDiameter: Double?
        var grid: Grid?
        var placement: Placement?

        var markSize: String? {
            markDiameter.map { String(format: "%.1f mm", $0) }
        }

        var label: String {
            if let short { return String(format: "%.1f × %.1f mm", long, short) }
            return String(format: "%.1f mm", long)
        }
    }

    let centers: [Pixel]
    let tile: CGRect
    let spans: Spans

    private struct Mark {
        let pixel: Pixel
        let radius: Double
        let pixelRadius: Double
        let ray: Point
    }

    private static let ring = (0..<16).map { i in
        let angle = Double(i) * .pi / 8
        return Pixel(cos(angle), sin(angle))
    }

    // Threshold at several levels to handle different materials. Work only
    // inside the projected scan bounds. A bright ring rules out long shadows.
    private static func marks(_ sheet: Sheet, _ camera: Camera, _ box: ScanPhotoBox.Box) -> [Mark] {
        let delta = box.centre - camera.eye
        guard dot(delta, camera.forward) > length(box.half) else { return [] }
        var lo = camera.high, hi = camera.low
        for i in 0..<8 {
            let signs = Point(i & 1 == 0 ? -1 : 1, i & 2 == 0 ? -1 : 1, i & 4 == 0 ? -1 : 1)
            let p = camera.project(box.corner(signs))
            lo = simd_min(lo, p)
            hi = simd_max(hi, p)
        }
        lo = simd_max(camera.low, lo - 5)
        hi = simd_min(camera.high, hi + 5)
        guard (hi - lo).min() > 12 else { return [] }
        let w = Int(hi.x - lo.x), h = Int(hi.y - lo.y)
        let origin = Pixel(floor(lo.x), floor(lo.y))
        let start = Int(origin.y) * sheet.width + Int(origin.x)
        var result = [Mark]()
        // Leave a clear border so the four neighbours are always in bounds.
        var mask = [Bool](repeating: false, count: w * h)
        var stack = [Int]()
        for threshold: UInt8 in [35, 70, 110, 150, 190] {
            for y in 1..<(h-1) {
                let row = start + y * sheet.width
                for x in 1..<(w-1) { mask[y*w+x] = sheet.pixels[row+x] < threshold }
            }
            for seed in mask.indices where mask[seed] {
                mask[seed] = false
                stack.append(seed)
                var left = w, right = 0, top = h, bottom = 0
                var sx = 0, sy = 0, count = 0
                while let i = stack.popLast() {
                    let x = i % w, y = i / w
                    left = min(left, x); right = max(right, x)
                    top = min(top, y); bottom = max(bottom, y)
                    sx += x; sy += y; count += 1
                    for j in [i-1, i+1, i-w, i+w] where mask[j] {
                        mask[j] = false
                        stack.append(j)
                    }
                }
                let a = right-left+1, b = bottom-top+1
                let fill = Double(count) / Double(a*b)
                guard min(a,b) >= 4, max(a,b) <= 60, max(a,b) <= 2 * min(a,b),
                    (0.52...0.96).contains(fill) else { continue }
                let p = origin + Pixel(Double(sx), Double(sy)) / Double(count) + 0.5
                let r = sqrt(Double(count) / .pi)
                let radius = r * length(delta) / length(camera.right)
                guard (0.8...15).contains(radius),
                    (p - camera.low).min() > 2*r + 2, (camera.high - p).min() > 2*r + 2,
                    result.allSatisfy({ distance($0.pixel, p) >= r }) else { continue }
                var bright = 0
                for direction in ring {
                    if sheet.brightness(p + direction * (1.65*r)) - sheet.brightness(p + direction * (0.45*r)) > 18 {
                        bright += 1
                    }
                }
                guard bright >= 13 else { continue }
                let offset = p - camera.centre
                let x = camera.right * (offset.x / length_squared(camera.right))
                let y = camera.down * (offset.y / length_squared(camera.down))
                let ray = normalize(camera.forward + x + y)
                guard length(cross(delta, ray)) <= length(box.half) else { continue }
                result.append(Mark(pixel: p, radius: radius, pixelRadius: r, ray: ray))
                if result.count > 24 { return [] }
            }
        }
        return result
    }

    // Measure across opposing edges on the plane we triangulated. The
    // dark region may be a screw head or a shadow inside a larger recess.
    private static func visibleDiameter(_ marks: [Mark], _ camera: Camera, _ sheet: Sheet,
                                        axis: Int, depth: Double) -> Double? {
        var diameters = [Double]()
        for mark in marks {
            let center = camera.eye + mark.ray * ((depth - camera.eye[axis]) / mark.ray[axis])
            func edge(_ direction: Pixel) -> Double? {
                var step = Point.zero
                step[(axis + 1) % 3] = direction.x
                step[(axis + 2) % 3] = direction.y
                let vector = camera.project(center + step) - mark.pixel
                let pixels = length(vector)
                guard pixels > 0, pixels.isFinite else { return nil }
                let unit = vector / pixels
                // Pixel values are sampled at their centers. The mark
                // finder leaves a border of two radii plus two pixels.
                let origin = mark.pixel - 0.5
                var best = 25.0, radius: Double?
                for r in stride(from: mark.pixelRadius * 0.5, through: mark.pixelRadius * 1.7, by: 0.25) {
                    let p = origin + unit * r
                    let contrast = sheet.brightness(p + unit * 0.75) - sheet.brightness(p - unit * 0.75)
                    if contrast > best {
                        best = contrast
                        radius = r / pixels
                    }
                }
                return radius
            }
            var widths = [Double]()
            for direction in ring.prefix(8) {
                if let a = edge(direction), let b = edge(-direction) {
                    widths.append(a + b)
                }
            }
            guard widths.count >= 7 else { return nil }
            let mean = widths.reduce(0, +) / Double(widths.count)
            guard widths.allSatisfy({ abs($0 - mean) < mean * 0.15 }) else { return nil }
            diameters.append(mean)
        }
        let mean = diameters.reduce(0, +) / Double(diameters.count)
        guard diameters.max()! - diameters.min()! < min(0.7, mean * 0.15) else { return nil }
        return mean
    }

    // Work on the triangulated plane. A regular perimeter alone cannot
    // tell us whether an interior mark exists, or whether a row is missing.
    private static func grid(_ corners: [Int], points: [Point], marks: [Mark],
                             depths: [[(Double, Int)]], depth: Double) -> (grid: Grid, ids: [Int])? {
        guard marks.count >= 6 else { return nil }
        let p = corners.map { points[$0] }
        let x = p[1] - p[0], y = p[3] - p[0]
        let normal = cross(x, y)
        let u = cross(y, normal) / length_squared(normal)
        let v = cross(normal, x) / length_squared(normal)
        let inside = points.indices.filter { i in
            let delta = points[i] - p[0]
            return (-0.08...1.08).contains(dot(delta, u)) && (-0.08...1.08).contains(dot(delta, v))
        }
        guard inside.count >= 6,
            inside.allSatisfy({ i in depths[i].contains { abs($0.0 - depth) < 2 } }) else { return nil }
        let radii = inside.map { marks[$0].radius }
        guard radii.min()! > 0.65 * radii.max()! else { return nil }

        for columns in 2...(inside.count / 2) where inside.count % columns == 0 {
            let rows = inside.count / columns
            let step = min(length(x) / Double(columns - 1), length(y) / Double(rows - 1))
            guard step > 3 * radii.max()! else { continue }
            var ids = [Int]()
            for i in inside.indices {
                let a = Double(i % columns) / Double(columns - 1)
                let b = Double(i / columns) / Double(rows - 1)
                let top = p[0] + x * a
                let bottom = p[3] + (p[2] - p[3]) * a
                let target = top + (bottom - top) * b
                guard let id = inside.first(where: { distance(points[$0], target) < min(2, step * 0.08) })
                else { break }
                ids.append(id)
            }
            guard Set(ids).count == inside.count else { continue }
            var across = 0.0, down = 0.0
            for i in ids.indices {
                let point = points[ids[i]]
                if i % columns > 0 { across += distance(point, points[ids[i - 1]]) }
                if i >= columns { down += distance(point, points[ids[i - columns]]) }
            }
            return (Grid(columns: columns, rows: rows, across: across / Double(ids.count - rows),
                         down: down / Double(ids.count - columns)), ids)
        }
        return nil
    }

    private static func matchedDepths(_ index: Int, _ cameras: [Camera], _ marks: [[Mark]],
                                      _ box: ScanPhotoBox.Box, _ axis: Int, _ face: Double,
                                      _ sign: Double) -> [[(Double, Int)]] {
        let eye = cameras[index].eye
        return marks[index].map { mark -> [(Double, Int)] in
            var hits = [(Double, Int)]()
            guard abs(mark.ray[axis]) > 0.5 else { return [] }
            for (other, second) in cameras.enumerated() where other != index {
                let delta = second.eye - eye
                for dotMark in marks[other] {
                    let cosine = dot(mark.ray, dotMark.ray)
                    guard (0.12...0.96).contains(cosine),
                        (0.5...1.7).contains(dotMark.radius / mark.radius) else { continue }
                    let along = (dot(mark.ray, delta) - cosine * dot(dotMark.ray, delta)) / (1 - cosine*cosine)
                    let q = eye + mark.ray * along
                    let inset = (face - q[axis]) * sign
                    guard along > 0, dot(q - second.eye, dotMark.ray) > 0,
                        inset > -4, inset < box.half[axis] * 0.8,
                        (abs(q - box.centre) - box.half).max() < 4,
                        length(cross(q - second.eye, dotMark.ray)) < 1.6 else { continue }
                    hits.append((q[axis], other))
                }
            }
            return hits
        }
    }

    static func find(_ sheet: Sheet, cameras: [Camera], low: SIMD3<Float>, size: SIMD3<Float>) -> ScanSpacing? {
        guard cameras.count >= 3, size.max() >= 15 else { return nil }
        let box = ScanPhotoBox.Box(centre: Point(low + size / 2), half: Point(size / 2))
        let marks = cameras.map { Self.marks(sheet, $0, box) }
        var best: ScanSpacing?
        var pairs = [(spacing: ScanSpacing, a: Point, b: Point, alignment: Double)]()
        for (index, camera) in cameras.enumerated() where marks[index].count >= 2 {
            let axis = (0..<3).max { abs(camera.forward[$0]) < abs(camera.forward[$1]) }!
            guard abs(camera.forward[axis]) >= 0.74 else { continue }
            let sign = camera.forward[axis] < 0 ? 1.0 : -1.0
            let face = box.centre[axis] + sign * box.half[axis]
            let eye = camera.eye
            guard sign * (eye[axis] - face) > 4 else { continue }
            // A parallel plane preserves angles and ratios. Triangulate
            // its actual depth from the other photos before reporting mm.
            let points = marks[index].map { eye + $0.ray * ((face - eye[axis]) / $0.ray[axis]) }
            let depths = matchedDepths(index, cameras, marks, box, axis, face, sign)
            let tile = CGRect(x: camera.low.x, y: camera.low.y,
                width: camera.high.x - camera.low.x, height: camera.high.y - camera.low.y)
            func measurement(_ ids: [Int], depth: Double, long: Double, short: Double? = nil) -> ScanSpacing {
                let scale = (depth - eye[axis]) / (face - eye[axis])
                let plane = points.map { eye + ($0 - eye) * scale }
                let layout = ids.count == 4
                    ? grid(ids, points: plane, marks: marks[index], depths: depths, depth: depth) : nil
                let indices = layout?.ids ?? ids
                let selected = indices.map { marks[index][$0] }
                let placement = Placement(axis: axis, positive: sign > 0, points: indices.map { plane[$0] },
                                          low: Point(low), size: Point(size))
                let diameter = visibleDiameter(selected, camera, sheet, axis: axis, depth: depth)
                return ScanSpacing(centers: selected.map(\.pixel), tile: tile,
                                   spans: Spans(long: long, short: short, markDiameter: diameter,
                                                grid: layout?.grid, placement: placement))
            }
            let alignment = abs(camera.forward[axis])
            // Busy faces can supply many plausible matches, including
            // shadows beside a repeated pattern of actual holes.
            // Don't let an oblique view hide extra marks in a clearer one.
            let moreDirect = cameras.indices.contains {
                marks[$0].count >= 2 && -sign * cameras[$0].forward[axis] > alignment
            }
            if best == nil, alignment > 0.85, !moreDirect, points.count <= 5 {
                // Two marks alone give no right-angle check. Require a centered,
                // isolated pair with both marks corroborated in another view.
                for a in points.indices where !depths[a].isEmpty {
                    for b in points.indices where b > a && !depths[b].isEmpty {
                        let radius = max(marks[index][a].radius, marks[index][b].radius)
                        guard min(marks[index][a].radius, marks[index][b].radius) > 0.8 * radius,
                            let depth = commonDepth([depths[a], depths[b]], cameras: cameras) else { continue }
                        let scale = (depth - eye[axis]) / (face - eye[axis])
                        let p = eye + (points[a] - eye) * scale
                        let q = eye + (points[b] - eye) * scale
                        let span = distance(p, q)
                        var offset = (p + q) / 2 - box.centre
                        offset[axis] = 0
                        guard span > max(12, 6 * radius), length(offset) < span * 0.1 else { continue }
                        let crowded = points.indices.contains { i in
                            guard i != a, i != b, (0.7...1.4).contains(marks[index][i].radius / radius) else {
                                return false
                            }
                            // A row of three can lose the middle mark in side views.
                            if depths[i].isEmpty {
                                return distance(points[i], (points[a] + points[b]) / 2) < span / 4
                            }
                            return depths[i].contains { abs($0.0 - depth) < 2 }
                        }
                        if crowded { continue }
                        let pair = measurement([a, b], depth: depth, long: span)
                        pairs.append((pair, p, q, alignment))
                    }
                }
            }
            // Rectangles need all four corners near the same outer face.
            let shallow = depths.map { hits in hits.filter { (face - $0.0) * sign < 14 } }
            let valid = points.indices.filter { !shallow[$0].isEmpty }
            guard valid.count >= 4 else { continue }
            for a in valid {
                for b in valid where b > a {
                    let x = points[b] - points[a]
                    for c in valid where c > b {
                        let y = points[c] - points[a]
                        let shorter = min(length(x), length(y))
                        guard shorter > max(9, 4 * marks[index][a].radius),
                            abs(dot(normalize(x), normalize(y))) < 0.075 else { continue }
                        let target = points[b] + y
                        guard let d = valid.first(where: { distance(points[$0], target) < min(2.5, 0.08 * shorter) }) else { continue }
                        let ids = [a,b,c,d]
                        let radii = ids.map { marks[index][$0].radius }
                        guard radii.min()! > 0.6 * radii.max()!,
                            let depth = commonDepth(ids.map { shallow[$0] }, cameras: cameras) else { continue }
                        let scale = (depth - eye[axis]) / (face - eye[axis])
                        let width = length(x + points[d] - points[c]) * scale / 2
                        let height = length(y + points[d] - points[b]) * scale / 2
                        if let best, let short = best.spans.short, best.spans.long * short >= width * height { continue }
                        let order = width > height ? [a,b,d,c] : [a,c,d,b]
                        best = measurement(order, depth: depth, long: max(width, height), short: min(width, height))
                    }
                }
            }
        }
        if let best { return best }
        guard let front = pairs.max(by: { $0.alignment < $1.alignment }) else { return nil }
        // A different plausible pair on another face would be ambiguous.
        for pair in pairs {
            let direct = max(distance(front.a, pair.a), distance(front.b, pair.b))
            let reversed = max(distance(front.a, pair.b), distance(front.b, pair.a))
            if min(direct, reversed) > 3 { return nil }
        }
        return front.spacing
    }

    private static func commonDepth(_ hits: [[(Double, Int)]], cameras: [Camera]) -> Double? {
        let values = hits.flatMap { $0 }.map { $0.0 }.sorted()
        let median = values[values.count / 2]
        var counts = [Int](repeating: 0, count: cameras.count)
        for corner in hits {
            let nearby = Set(corner.filter { abs($0.0 - median) < 2 }.map { $0.1 })
            guard !nearby.isEmpty else { return nil }
            for view in nearby { counts[view] += 1 }
        }
        // One other view must see both endpoints. Another direction must
        // confirm at least one of them, or two corners for a rectangle.
        let minimum = hits.count == 2 ? 1 : 2
        let views = counts.indices.filter { counts[$0] >= 2 }
        guard views.contains(where: { i in
            counts.indices.contains { counts[$0] >= minimum && dot(cameras[i].forward, cameras[$0].forward) < 0.96 }
        }) else { return nil }
        return median
    }
}
