import CoreGraphics
import Foundation
import simd

/// Fit six upright planes to the silhouettes of a box. This sees only the scan
/// and local camera views. Caliper readings are independent of the estimate.
enum ScanPhotoBox {
    typealias Point = SIMD3<Double>
    typealias Pixel = SIMD2<Double>

    struct Camera {
        let eye, right, down, forward: Point
        let centre, low, high: Pixel

        init?(_ view: ScanViews.Viewpoint, yaw: Float, width: Int, height: Int) {
            guard let k = view.intrinsicsColumns, k.count == 3, k[0].x > 0, k[1].y > 0,
                view.pixels.count == 2, min(view.pixels[0], view.pixels[1]) > 0, view.tile.count == 4 else { return nil }
            let tile = view.tile.map(Double.init)
            low = [tile[0], tile[1]]
            high = low + [tile[2], tile[3]]
            guard low.min() >= 0, high.x <= Double(width), high.y <= Double(height),
                min(tile[2], tile[3]) >= 32 else { return nil }

            // Camera poses are in metres, Y up. Match the STL conversion and bed rotation.
            let rotation = simd_quatf(angle: yaw, axis: [0, 0, 1])
            func aligned(_ p: SIMD3<Float>) -> Point { Point(rotation.act([p.x, -p.z, p.y])) }
            let pose = simd_quatf(vector: view.rotationXYZW)
            eye = aligned(view.translation) * 1000
            forward = aligned(pose.act([0, 0, -1]))
            let x = aligned(pose.act([1, 0, 0])) * Double(k[0].x) / Double(view.pixels[0])
            let y = aligned(pose.act([0, -1, 0])) * Double(k[1].y) / Double(view.pixels[1])
            let u = Double(k[2].x) / Double(view.pixels[0]), v = Double(k[2].y) / Double(view.pixels[1])
            let axes: (Point, Point, Pixel)
            switch view.orientation {
            case 1: axes = (x, y, [u, v])
            case 3: axes = (-x, -y, [1-u, 1-v])
            case 6: axes = (-y, x, [1-v, u])
            case 8: axes = (y, -x, [v, 1-u])
            default: return nil
            }
            right = axes.0 * tile[2]
            down = axes.1 * tile[3]
            centre = low + axes.2 * (high - low)
        }

        func project(_ point: Point) -> Pixel {
            let ray = point - eye
            return centre + Pixel(dot(ray, right), dot(ray, down)) / dot(ray, forward)
        }
    }

    struct Box {
        var centre, half: Point
        func corner(_ signs: Point) -> Point { centre + signs * half }
    }

    struct Match {
        let offset: Double
        let position, extent: Point
    }

    /// Sample two short strips along each visible outline edge. A sharp change
    /// across the strip is a candidate boundary, even when only part of it is lit.
    struct Sheet {
        let pixels: UnsafeBufferPointer<UInt8>
        let width: Int

        func brightness(_ p: Pixel) -> Double {
            let x = Int(p.x), y = Int(p.y), index = y * width + x
            let u = p.x - Double(x), v = p.y - Double(y)
            func row(_ i: Int) -> Double { Double(pixels[i]) * (1-u) + Double(pixels[i+1]) * u }
            return row(index) * (1-v) + row(index+width) * v
        }

        func offset(at p: Pixel, along edge: Pixel, normal: Pixel, radius: Int) -> Double? {
            var profile = [Double](repeating: 0, count: 2 * radius + 7)
            for i in profile.indices {
                let middle = p + Double(i - radius - 3) * normal
                for j in 0..<16 {
                    profile[i] += brightness(middle + edge * ((Double(j) - 7.5) * 0.28 / 15))
                }
            }
            // Centred derivative after a three-sample blur. Interpolate the peak
            // so a small object needn't jump a whole pixel between iterations.
            func contrast(_ i: Int) -> Double {
                let a = profile[i+2] - profile[i-2], b = profile[i+1] - profile[i-1]
                return abs(a + 2 * b) / 128
            }
            var peak = 0, best = 5.0
            for i in 3...(2 * radius + 3) {
                let value = contrast(i)
                if value > best { best = value; peak = i }
            }
            guard peak != 0 else { return nil }
            let a = contrast(peak-1), b = contrast(peak+1)
            let subpixel = (a - b) * 0.5 / (a + b - 2 * best - 1e-8)
            return Double(peak - radius - 3) + min(0.5, max(-0.5, subpixel))
        }

        func matches(_ box: Box, _ camera: Camera, radius: Int) -> [Match] {
            var result = [Match]()
            let relative = camera.eye - box.centre
            guard dot(-relative, camera.forward) > length(box.half) else { return [] }
            for axis in 0..<3 {
                let j = (axis+1) % 3, k = (axis+2) % 3
                for a in [-1.0, 1.0] {
                    for b in [-1.0, 1.0] {
                        // The shared edge is on the silhouette when exactly one face is visible.
                        guard (a * relative[j] > box.half[j]) != (b * relative[k] > box.half[k]) else { continue }
                        var signs = Point.zero
                        signs[j] = a
                        signs[k] = b
                        signs[axis] = -1
                        let start = camera.project(box.corner(signs))
                        signs[axis] = 1
                        let end = camera.project(box.corner(signs))
                        let edge = end - start
                        guard length(edge).isFinite, length(edge) >= 20,
                            (simd_min(start, end) - camera.low).min() > Double(radius + 5),
                            (camera.high - simd_max(start, end)).min() > Double(radius + 5) else { continue }
                        let normal = normalize(Pixel(edge.y, -edge.x))
                        for t in [-0.4, 0.4] {
                            signs[axis] = t
                            let point = box.corner(signs)
                            let p = camera.project(point)
                            guard let delta = offset(at: p, along: edge, normal: normal, radius: radius) else { continue }
                            // Motion of this projected point along the edge normal per mm.
                            let direction = camera.right * normal.x + camera.down * normal.y
                            let depth = dot(point - camera.eye, camera.forward)
                            let gradient = (direction - camera.forward * dot(p - camera.centre, normal)) / depth
                            result.append(Match(offset: delta, position: gradient, extent: gradient * signs))
                        }
                    }
                }
            }
            return result
        }
    }
}

extension ScanPhotoBox {
    /// Solve for centre and half-size together. Reweight large residuals so a
    /// shadow or a seam can lose to a boundary seen from several directions.
    static func step(_ matches: [Match], from box: Box) -> Box? {
        typealias Matrix = simd_double3x3
        func outer(_ a: Point, _ b: Point) -> Matrix { Matrix(a * b.x, a * b.y, a * b.z) }
        var move = Point.zero, grow = Point.zero
        for _ in 0..<4 {
            var c = Matrix(diagonal: .zero), h = c, cross = c
            var u = Point.zero, v = Point.zero
            for m in matches {
                let a = m.position, b = m.extent
                let error = (dot(a, move) + dot(b, grow) - m.offset) / 1.5
                let weight = 1 / sqrt(1 + error * error)
                c += outer(a, a * weight)
                h += outer(b, b * weight)
                cross += outer(a, b * weight)
                u += a * (weight * m.offset)
                v += b * (weight * m.offset)
            }
            // Eliminate the centre to solve two 3x3 systems.
            guard c.determinant > 1e-8 else { return nil }
            let eliminate = cross.transpose * c.inverse
            let reduced = h - eliminate * cross
            guard reduced.determinant > 1e-8 else { return nil }
            grow = reduced.inverse * (v - eliminate * u)
            move = c.inverse * (u - cross * grow)
        }
        return Box(centre: box.centre + move, half: box.half + grow)
    }

    static func estimate(_ views: ScanViews, low: SIMD3<Float>, size: SIMD3<Float>, yaw: Float) -> SIMD3<Float>? {
        withSheet(views, yaw: yaw) { sheet, cameras in
            estimate(sheet, cameras: cameras, low: low, size: size)
        }
    }

    static func withSheet<T>(_ views: ScanViews, yaw: Float, _ body: (Sheet, [Camera]) -> T?) -> T? {
        let image = views.image
        let w = image.width, h = image.height
        let cameras = views.views.compactMap { Camera($0, yaw: yaw, width: w, height: h) }
        guard cameras.count >= 3,
            let context = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4,
                space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue), let data = context.data else { return nil }
        context.draw(image, in: CGRect(x: 0, y: 0, width: w, height: h))
        defer { withExtendedLifetime(context) {} }
        // Use the same luma weights as the photo pipeline. Device Gray can
        // change which edge wins on saturated surfaces. Compact RGBX in place.
        let raw = data.assumingMemoryBound(to: UInt8.self)
        for i in 0..<(w*h) {
            raw[i] = UInt8((77 * Int(raw[i*4]) + 150 * Int(raw[i*4+1]) + 29 * Int(raw[i*4+2])) >> 8)
        }
        let pixels = UnsafeBufferPointer(start: raw, count: w * h)
        let sheet = Sheet(pixels: pixels, width: w)
        return body(sheet, cameras)
    }

    static func estimate(_ sheet: Sheet, cameras: [Camera], low: SIMD3<Float>, size: SIMD3<Float>) -> SIMD3<Float>? {
        guard cameras.count >= 9, let first = cameras.first,
            cameras.contains(where: { dot($0.forward, first.forward) < 0.5 }) else { return nil }
        let start = Box(centre: Point(low + size / 2), half: Point(size / 2))

        func fit(_ train: [Camera]) -> Box? {
            var box = start
            for radius in [22, 16, 10, 7, 6] {
                let observations = train.flatMap { sheet.matches(box, $0, radius: radius) }
                guard observations.count >= train.count * 6, let next = step(observations, from: box),
                    length(next.centre).isFinite, length(next.half).isFinite,
                    abs(next.half / start.half - 1).max() < 0.2,
                    abs((next.centre - start.centre) / start.half).max() < 0.35 else { return nil }
                box = next
            }
            return box
        }

        // Hold out every third view in turn. Only offer an estimate if all
        // three fits improve unseen outlines and agree on the dimensions.
        guard let all = fit(cameras) else { return nil }
        for fold in 0..<3 {
            let train = cameras.indices.filter { $0 % 3 != fold }.map { cameras[$0] }
            let test = cameras.indices.filter { $0 % 3 == fold }.map { cameras[$0] }
            guard let box = fit(train) else { return nil }
            func errors(_ shape: Box) -> [Double] {
                test.flatMap { sheet.matches(shape, $0, radius: 22) }.map { abs($0.offset) }.sorted()
            }
            let before = errors(start), after = errors(box)
            guard before.count >= test.count * 6, after.count >= test.count * 6,
                after[after.count / 2] < min(2, before[before.count / 2] * 0.8),
                after[after.count * 4 / 5] < 3,
                abs((box.half - all.half) * 2).max() < 1 else { return nil }
        }
        return SIMD3<Float>(all.half * 2)
    }
}
