import Foundation
import simd

/// The same triangle corners drive the dimension preview and the file sent to the computer.
struct ScanModel: Sendable {
    private let original: Data
    let yaw: Float
    let gaps: ScanGaps
    private let inspection: ScanWall.Inspection
    var wall: ScanWall? { inspection.gap }
    let needsRetry: Bool
    let photoSize: SIMD3<Float>?
    let bodyDiameter: Float?
    let bodyPhotoHeight: Float?
    let spacing: ScanSpacing?
    let tip: ScanTip?
    let points: [SIMD3<Float>]
    let low: SIMD3<Float>
    let size: SIMD3<Float>
    let views: ScanViews?

    init?(stl: Data, views: ScanViews? = nil) {
        guard stl.count >= 134, stl.count <= Scan.most,
            stl.count == 84 + 50 * Int(stl.withUnsafeBytes { $0.loadUnaligned(fromByteOffset: 80, as: UInt32.self) })
        else { return nil }
        var points = [SIMD3<Float>]()
        stl.withUnsafeBytes { bytes in
            for start in stride(from: 96, to: stl.count, by: 50) {
                for offset in stride(from: start, to: start + 36, by: 12) {
                    let point = SIMD3<Float>(
                        bytes.loadUnaligned(fromByteOffset: offset, as: Float.self),
                        bytes.loadUnaligned(fromByteOffset: offset + 4, as: Float.self),
                        bytes.loadUnaligned(fromByteOffset: offset + 8, as: Float.self))
                    points.append(point)
                }
            }
        }
        guard points.allSatisfy({ $0.x.isFinite && $0.y.isFinite && $0.z.isFinite }) else { return nil }
        let rim = ScanAlignment.roundRim(points)
        let angle = ScanAlignment.yaw(points, rim: rim)
        if angle != 0 {
            let c = cos(angle), s = sin(angle)
            for i in points.indices {
                let p = points[i]
                points[i] = [c * p.x - s * p.y, s * p.x + c * p.y, p.z]
            }
        }
        let low = points.reduce(points[0], simd_min)
        let size = points.reduce(points[0], simd_max) - low
        guard size.min() > 0, size.max().isFinite else { return nil }
        let result = rim.map { rim in
            let c = cos(Double(angle)), s = sin(Double(angle))
            let p = rim.centre
            let centre = ScanAlignment.XY(c * p.x - s * p.y, s * p.x + c * p.y)
            return ScanWall.check(points, rim: .init(centre: centre, radius: rim.radius), low: low.z, height: size.z)
        }
        inspection = result ?? ScanWall.Inspection()
        let section = inspection.gap
        let body = inspection.body.map {
            ScanPhotoBox.Box(centre: .init($0.centre, Double(low.z + size.z / 2)),
                             half: .init($0.radius, $0.radius, Double(size.z) / 2))
        }
        original = stl
        yaw = angle
        let analysis = views.flatMap { views in
            ScanPhotoBox.withSheet(views, yaw: angle) { sheet, cameras in
                let gaps = ScanGaps(points: points, sheet: sheet, cameras: cameras)
                var box = ScanAlignment.flatCoverage(points, low: low, size: size) >= 0.35
                    ? ScanPhotoBox.estimate(sheet, cameras: cameras, low: low, size: size) : nil
                if box == nil, let (origin, span) = ScanAlignment.faceBounds(points, low: low, size: size) {
                    box = ScanPhotoBox.estimate(sheet, cameras: cameras, low: origin, size: span)
                }
                let diameter = body.flatMap { ScanPhotoBox.diameter($0, cameras, sheet) }
                var height: Float?
                if let body, let diameter, box == nil, !gaps.likelyMissing {
                    height = ScanPhotoBox.bodyHeight(body, diameter: diameter, cameras: cameras, sheet: sheet)
                }
                let retry = section?.blendsIntoWall(sheet, cameras: cameras) == true
                let spacing = ScanSpacing.find(sheet, cameras: cameras, low: low, size: size)
                let tip = ScanTip.find(sheet, cameras: cameras, low: low, size: size, yaw: angle, unused: views.unused)
                return (tip: tip, gaps: gaps, box: box, retry: retry, diameter: diameter, height: height, spacing: spacing)
            }
        }
        gaps = analysis?.gaps ?? ScanGaps()
        needsRetry = gaps.likelyMissing || analysis?.retry == true
        photoSize = analysis?.box
        let diameter = analysis?.diameter ?? body.map { Float(2 * $0.half.x) }
        bodyDiameter = gaps.likelyMissing || photoSize != nil ? nil : diameter
        bodyPhotoHeight = analysis?.height
        spacing = analysis?.spacing
        tip = analysis?.tip
        self.points = points
        self.low = low
        self.size = size
        self.views = views
    }

    /// Losing the circular rim on retry would disable the test entirely.
    /// Only count a repair when the replacement has more intact sections.
    func improvesWall(of first: ScanModel) -> Bool {
        wall == nil && (first.wall == nil || inspection.intactSlices > first.inspection.intactSlices)
    }

    var estimate: SIMD3<Float> { photoSize ?? size }

    func checkingBody(_ input: ScanCheck) -> ScanCheck {
        var check = input
        // A manual change to one horizontal axis can turn a circle into an ellipse.
        let round = check.scale.x == 1 && check.scale.y == 1
        check.bodyPhotoHeightMM = round ? bodyPhotoHeight : nil
        check.bodyDiameterMM = round ? bodyDiameter.map { $0 * (check.diameterScale ?? 1) } : nil
        check.missingTip = tip?.estimate
        check.photoSpacingMM = check.scale == .one ? spacing?.spans : nil
        return check
    }

    func reviewed(_ check: ScanCheck, canAttach: Bool) -> Scan? {
        guard check.scannedMM == size, check.photoMM == photoSize, check.exportSize.max() >= 10 else { return nil }
        let scale = check.scale
        var scan = Scan(data: export(scale: scale))
        if canAttach && scale != .one {
            scan.original = Attachment(name: "original-scan-\(scan.id).stl", data: stl)
        }
        scan.check = checkingBody(check)
        if gaps.likelyMissing || wall != nil { scan.check?.possibleGaps = true }
        if canAttach, let views {
            guard let sheet = views.attachment(for: scan, yaw: yaw) else { return nil }
            scan.views = sheet
        }
        return scan
    }

    var stl: Data { export(scale: .one) }

    // Scale after alignment, about the camera reconstruction origin. This keeps the
    // transform reversible for photo projection and leaves unmeasured axes intact.
    private func export(scale: SIMD3<Float>) -> Data {
        if yaw == 0 && scale == .one { return original }
        return Scan.stl(triangles: points.count / 3) { i in
            let start = 3 * i
            return (points[start] * scale, points[start + 1] * scale, points[start + 2] * scale)
        }
    }
}
