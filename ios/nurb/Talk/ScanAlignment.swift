import Foundation
import simd

/// Object Capture sets up from gravity but can leave a box diagonal on the bed.
/// Find the smallest enclosing rectangle in plan, without tipping the object.
enum ScanAlignment {
    typealias XY = SIMD2<Double>
    typealias Point = SIMD3<Float>

    struct Rim {
        let centre: XY
        let radius: Double
    }

    static func yaw(_ points: [Point], rim: Rim?) -> Float {
        let footprint = Set(points.map { XY(Double($0.x), Double($0.y)) })
        let outline = hull(footprint)
        guard outline.count >= 3 else { return 0 }

        // Rotating calipers. Each supporting corner advances around the hull once,
        // even for a round object with thousands of boundary vertices.
        var indices = [Int](repeating: 0, count: 4)
        func support(_ direction: XY, _ slot: Int, _ first: Bool) -> Double {
            func extent(_ i: Int) -> Double { simd_dot(outline[i], direction) }
            if first {
                indices[slot] = outline.indices.max { extent($0) < extent($1) } ?? 0
            }
            var i = indices[slot]
            while extent((i + 1) % outline.count) > extent(i) {
                i = (i + 1) % outline.count
            }
            indices[slot] = i
            return extent(i)
        }
        let low = outline.reduce(outline[0], simd_min)
        let span = outline.reduce(outline[0], simd_max) - low
        if let rim, let handle = handleAngle(rim, footprint: footprint) { return handle }
        let original = span.x * span.y
        var best = original, angle = 0.0
        for i in outline.indices {
            let x = simd_normalize(outline[(i + 1) % outline.count] - outline[i])
            let y = XY(-x.y, x.x)
            let width = support(x, 0, i == 0) + support(-x, 1, i == 0)
            let depth = support(y, 2, i == 0) + support(-y, 3, i == 0)
            let area = width * depth
            if area < best {
                best = area
                // Choose the equivalent orientation nearest to the captured one.
                angle = -atan2(x.y, x.x).remainder(dividingBy: .pi / 2)
            }
        }
        // Avoid chasing noise around circular footprints.
        return best < original * 0.995 ? Float(angle) : 0
    }

    static func roundRim(_ points: [Point]) -> Rim? {
        let top = points.reduce(points[0].z) { max($0, $1.z) }
        let bottom = points.reduce(top) { min($0, $1.z) }
        let band = top - (top - bottom) * 0.07
        let rim = hull(Set(points.lazy.filter { $0.z >= band }.map { XY(Double($0.x), Double($0.y)) }))
        guard rim.count >= 16, var previous = rim.last else { return nil }

        // Weight by arc length so extra vertices on one side cannot pull the centre.
        var centre = XY.zero, perimeter = 0.0, longest = 0.0
        for p in rim {
            let length = distance(p, previous)
            centre += (p + previous) * (length / 2)
            perimeter += length
            longest = max(longest, length)
            previous = p
        }
        centre /= perimeter
        let radius = perimeter / (2 * .pi)
        guard longest < 0.6 * radius,
            rim.allSatisfy({ abs(distance($0, centre) / radius - 1) < 0.05 }) else { return nil }
        return Rim(centre: centre, radius: radius)
    }

    /// A thin handle can tuck diagonally into a smaller rectangle. With a round
    /// rim and one narrow protrusion, measure along the protrusion instead.
    private static func handleAngle(_ rim: Rim, footprint: Set<XY>) -> Float? {
        let centre = rim.centre
        let outer = footprint.filter { distance($0, centre) > 1.25 * rim.radius }
        guard outer.count >= 4 else { return nil }
        let axis = normalize(outer.reduce(XY.zero) { $0 + ($1 - centre) })
        guard outer.allSatisfy({ dot(normalize($0 - centre), axis) > 0.93 }) else { return nil }
        let angle = -atan2(axis.y, axis.x)
        return abs(angle) < 0.0001 ? 0 : Float(angle)
    }

    private static func hull(_ points: Set<XY>) -> [XY] {
        guard points.count >= 3 else { return [] }
        let sorted = points.sorted { $0.x == $1.x ? $0.y < $1.y : $0.x < $1.x }
        func chain(_ ordered: some Sequence<XY>) -> [XY] {
            var result = [XY]()
            for point in ordered {
                while result.count >= 2 {
                    let a = result[result.count - 2], b = result[result.count - 1]
                    let u = b - a, v = point - b
                    if u.x * v.y > u.y * v.x { break }
                    result.removeLast()
                }
                result.append(point)
            }
            result.removeLast()
            return result
        }
        return chain(sorted) + chain(sorted.reversed())
    }

    /// An open scan can miss the back and underside. Require a broad, nearly flat
    /// outer face in each of three perpendicular directions before estimating dimensions from photos.
    static func flatCoverage(_ points: [Point], low: Point, size: Point) -> Float {
        var positive = Point.zero, negative = Point.zero
        for i in stride(from: 0, to: points.count, by: 3) {
            let a = points[i], b = points[i + 1], c = points[i + 2]
            let area = simd_cross(b - a, c - a) * 0.5
            let length = simd_length(area)
            let centre = (a + b + c) / 3 - low
            for axis in 0..<3 where abs(area[axis]) > 0.94 * length {
                let band = size[axis] * 0.08
                if abs(centre[axis]) < band { negative[axis] += abs(area[axis]) }
                if abs(centre[axis] - size[axis]) < band { positive[axis] += abs(area[axis]) }
            }
        }
        let faces = Point(size.y * size.z, size.x * size.z, size.x * size.y)
        return (simd_max(positive, negative) / faces).min()
    }

    // A few protruding triangles can put an entire face outside the search
    // band. Find the broad surfaces themselves before checking the photos.
    static func faceBounds(_ points: [Point], low: Point, size: Point) -> (Point, Point)? {
        var area = [Point.zero, Point.zero], depth = area
        for i in stride(from: 0, to: points.count, by: 3) {
            let a = points[i], b = points[i + 1], c = points[i + 2]
            let normal = abs(simd_cross(b - a, c - a)) * 0.5
            let length = simd_length(normal)
            let centre = (a + b + c) / 3 - low
            for axis in 0..<3 where normal[axis] > 0.94 * length {
                let side = centre[axis] < size[axis] / 2 ? 0 : 1
                let inset = side == 0 ? centre[axis] : size[axis] - centre[axis]
                guard inset < size[axis] * 0.25 else { continue }
                area[side][axis] += normal[axis]
                depth[side][axis] += normal[axis] * inset
            }
        }
        let faces = Point(size.y * size.z, size.x * size.z, size.x * size.y)
        var offset = Point.zero, span = size
        for axis in 0..<3 {
            guard min(area[0][axis], area[1][axis]) > faces[axis] * 0.25 else { continue }
            offset[axis] = depth[0][axis] / area[0][axis]
            span[axis] -= offset[axis] + depth[1][axis] / area[1][axis]
        }
        guard offset.max() > 0.5 || (size - span - offset).max() > 0.5 else { return nil }
        guard flatCoverage(points, low: low + offset, size: span) >= 0.35 else { return nil }
        return (low + offset, span)
    }
}
