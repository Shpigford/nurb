import CoreGraphics
import Foundation
import simd
import Testing
@testable import nurb

struct ScanSpacingTests {
    private let size = SIMD3<Float>(92, 70, 12)
    private let angles: [Float] = [0, 0.55, -0.6, 0.8]

    // By default the top face has four dark dots and a fifth mark in the middle.
    // The mesh is solid, as happens when reconstruction fills small holes.
    private func scan(pitch: SIMD2<Float> = [58, 36], poses: [Float]? = nil,
                      marks: [SIMD2<Float>]? = nil, faceOnly: [SIMD2<Float>] = [],
                      dotSize: CGSize = CGSize(width: 12, height: 12), firstSize: CGSize? = nil,
                      diameterMM: Float? = nil, missing: Bool = false, displaced: Bool = false) throws -> ScanModel {
        let positions = poses ?? angles
        let half = pitch / 2
        let dots = marks ?? [-half, [half.x, -half.y], [-half.x, half.y], half, .zero]
        let width = 256 * positions.count
        let context = try #require(CGContext(data: nil, width: width, height: 256, bitsPerComponent: 8,
            bytesPerRow: width, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: CGImageAlphaInfo.none.rawValue))
        context.setFillColor(gray: 0.95, alpha: 1)
        context.fill(CGRect(x: 0, y: 0, width: width, height: 256))
        context.setFillColor(gray: 0.18, alpha: 1)
        var cameras = [ScanViews.Viewpoint]()
        for (i, angle) in positions.enumerated() {
            let pose = simd_quatf(angle: angle - .pi/2, axis: [1,0,0])
            let eye = pose.act([0,0,0.3])
            cameras.append(.init(tile: [256*i, 0, 256, 256], pixels: [256, 256], orientation: 1,
                translation: eye, rotationXYZW: pose.vector,
                intrinsicsColumns: [[520,0,0], [0,520,0], [128,128,1]]))
            let visible = i == 0 ? dots + faceOnly : dots
            for (j, point) in visible.enumerated() {
                if j == 3 && (missing || (displaced && i != 0)) { continue }
                func project(_ xy: SIMD2<Float>) -> CGPoint {
                    let p = pose.inverse.act(SIMD3(xy.x, 6, -xy.y) / 1000 - eye)
                    return CGPoint(x: CGFloat(256*i + 128) - CGFloat(520 * p.x / p.z),
                                   y: 128 - CGFloat(520 * p.y / p.z))
                }
                if let diameterMM {
                    let rim = (0..<48).map { k in
                        let angle = Float(k) * .pi / 24
                        return project(point + SIMD2(cos(angle), sin(angle)) * (diameterMM / 2))
                    }
                    context.addLines(between: rim)
                    context.fillPath()
                } else {
                    let center = project(point)
                    let d = j == 0 ? firstSize ?? dotSize : dotSize
                    context.fillEllipse(in: CGRect(x: center.x - d.width/2, y: center.y - d.height/2,
                                                   width: d.width, height: d.height))
                }
            }
        }
        let points = ScanAlignment.box(low: -size/2, size: size)
        let stl = Scan.stl(triangles: points.count / 3) { i in
            (points[3*i], points[3*i+1], points[3*i+2])
        }
        let views = ScanViews(image: try #require(context.makeImage()), views: cameras)
        return try #require(ScanModel(stl: stl, views: views))
    }

    @Test func recoverCornerSpacingWithoutDrillingOrResizing() throws {
        for pitch: SIMD2<Float> in [[58, 36], [42, 42], [67, 27]] {
            let model = try scan(pitch: pitch)
            let spacing = try #require(model.spacing)
            #expect(spacing.centers.count == 4)
            let short = try #require(spacing.spans.short)
            #expect(distance(SIMD2(spacing.spans.long, short), SIMD2<Double>(pitch)) < 0.6)
            let check = try #require(ScanCheck(size: size, inputs: ["", "", ""], photoMM: model.photoSize))
            let sent = try #require(model.reviewed(check, canAttach: true))
            #expect(sent.data == model.stl)
            let saved = try JSONDecoder().decode(ScanCheck.self, from: JSONEncoder().encode(sent.check))
            #expect(saved.photoSpacingMM == spacing.spans)
            #expect(saved.report?.contains("between corner centers (photo estimate)") == true)
            let edited = try #require(ScanCheck(size: size, inputs: ["94", "", ""], photoMM: model.photoSize))
            #expect(model.checkingBody(edited).photoSpacingMM == nil)
            #expect(model.reviewed(edited, canAttach: false)?.check?.photoSpacingMM == nil)
        }
    }

    @Test func measurePairsInAnyDirection() throws {
        for end: SIMD2<Float> in [[30, 0], [0, 21], [28, -15]] {
            let model = try scan(marks: [-end, end])
            let spacing = try #require(model.spacing)
            #expect(spacing.centers.count == 2)
            #expect(spacing.spans.short == nil)
            #expect(abs(spacing.spans.long - Double(2 * length(end))) < 0.6)
            let check = try #require(ScanCheck(size: size, inputs: ["", "", ""]))
            let sent = try #require(model.reviewed(check, canAttach: true))
            #expect(sent.data == model.stl)
            let saved = try JSONDecoder().decode(ScanCheck.self, from: JSONEncoder().encode(sent.check))
            #expect(saved.photoSpacingMM == spacing.spans)
            #expect(saved.report?.contains("center to center (photo estimate)") == true)
            let edited = try #require(ScanCheck(size: size, inputs: ["", "", "13"]))
            #expect(model.checkingBody(edited).photoSpacingMM == nil)
        }
    }

    @Test func estimateOnlyTheVisibleDiameter() throws {
        for pixels: CGFloat in [8, 12, 16] {
            let model = try scan(marks: [[-30, 0], [30, 0]], dotSize: CGSize(width: pixels, height: pixels))
            let marks = try #require(model.spacing?.spans)
            let diameter = try #require(marks.markDiameter)
            // The face is 294 mm from the front camera with focal length 520 px.
            #expect(abs(diameter - Double(pixels) * 294 / 520) < 0.3)
            let check = try #require(ScanCheck(size: size, inputs: ["", "", ""]))
            let sent = try #require(model.reviewed(check, canAttach: true))
            let report = try #require(sent.check?.report)
            let label = try #require(marks.markSize)
            #expect(report.contains("visible marks are about \(label) across"))
            #expect(report.contains("do not establish hole diameter or depth"))
            #expect(sent.data == model.stl)
            let edited = try #require(ScanCheck(size: size, inputs: ["94", "", ""]))
            #expect(model.checkingBody(edited).report?.contains("visible marks") == false)
        }
        let corners = try scan()
        let diameter = try #require(corners.spacing?.spans.markDiameter)
        #expect(abs(diameter - 12.0 * 294 / 520) < 0.3)
    }

    @Test func measureOnTheFaceEvenWhenNoCameraLooksStraightAtIt() throws {
        let model = try scan(poses: [0.42, -0.51, 0.78, -0.93], marks: [[-28, -16], [28, 16]], diameterMM: 9)
        let diameter = try #require(model.spacing?.spans.markDiameter)
        #expect(abs(diameter - 9) < 0.3)
    }

    @Test func keepSpacingWithoutACommonDiameter() throws {
        for first in [CGSize(width: 16, height: 16), CGSize(width: 16, height: 10)] {
            let model = try scan(firstSize: first)
            let spacing = try #require(model.spacing)
            #expect(spacing.centers.count == 4)
            #expect(spacing.spans.markDiameter == nil)
        }
    }

    private func grid(columns: Int, rows: Int, dx: Float, dy: Float) -> [SIMD2<Float>] {
        var dots = [SIMD2<Float>]()
        for row in 0..<rows {
            for column in 0..<columns {
                let x = Float(column) - Float(columns - 1) / 2
                let y = Float(row) - Float(rows - 1) / 2
                dots.append([dx * x, dy * y])
            }
        }
        return dots
    }

    @Test func measureNeighborsAndPreserveOuterSpan() throws {
        // The longer side can have the shorter pitch.
        for (columns, rows) in [(3, 3), (4, 2), (5, 3)] {
            let dots = grid(columns: columns, rows: rows, dx: 16, dy: 22)
            let model = try scan(poses: [0.32, -0.45, 0.72, -0.8], marks: dots, diameterMM: 5)
            let result = try #require(model.spacing)
            let layout = try #require(result.spans.grid)
            #expect(result.centers.count == dots.count)
            let horizontal = (columns - 1) * 16 > (rows - 1) * 22
            #expect(layout.columns == (horizontal ? columns : rows))
            #expect(layout.rows == (horizontal ? rows : columns))
            #expect(abs(layout.across - (horizontal ? 16 : 22)) < 0.5)
            #expect(abs(layout.down - (horizontal ? 22 : 16)) < 0.5)
            #expect(abs(result.spans.long - layout.across * Double(layout.columns - 1)) < 0.6)
            let check = try #require(ScanCheck(size: size, inputs: ["", "", ""]))
            let sent = try #require(model.reviewed(check, canAttach: true))
            #expect(sent.data == model.stl)
            let saved = try JSONDecoder().decode(ScanCheck.self, from: JSONEncoder().encode(sent.check))
            #expect(saved.photoSpacingMM?.grid == layout)
            let report = try #require(saved.report)
            #expect(report.contains(layout.countLabel))
            #expect(report.contains(layout.pitchLabel))
            #expect(report.contains(result.spans.label))
            let edited = try #require(ScanCheck(size: size, inputs: ["95", "", ""]))
            #expect(model.checkingBody(edited).photoSpacingMM == nil)
        }
    }

    @Test func keepJustCornersWhenTheGridIsUncertain() throws {
        var incomplete = grid(columns: 3, rows: 3, dx: 26, dy: 20)
        let middle = incomplete.remove(at: 4)
        for model in try [scan(marks: incomplete), scan(marks: incomplete, faceOnly: [middle]),
                          scan(marks: incomplete + [[5, 0]]), scan(marks: incomplete + [middle, [13, 0]])] {
            let result = try #require(model.spacing)
            #expect(result.spans.grid == nil)
            #expect(result.centers.count == 4)
            #expect(abs(result.spans.long - 52) < 0.6)
        }
    }

    @Test func rejectAmbiguousOrUnsupportedPairs() throws {
        let pair: [SIMD2<Float>] = [[-30, 0], [30, 0]]
        #expect(try scan(marks: pair + [[0, 0]]).spacing == nil)
        #expect(try scan(marks: pair, faceOnly: [[0, 0]]).spacing == nil)
        let clutter: [SIMD2<Float>] = [[-32, 23], [-14, -22], [18, 24], [35, -18]]
        #expect(try scan(marks: pair, faceOnly: clutter).spacing == nil)
        #expect(try scan(marks: pair + [[0, -20], [0, 20]]).spacing == nil)
        #expect(try scan(marks: [[-30, 14], [30, 14]]).spacing == nil)
        #expect(try scan(poses: [0, 0.55, 0.55], marks: pair).spacing == nil)
        #expect(try scan(poses: [0, 0, 0], marks: pair).spacing == nil)
    }

    @Test func placeOffCenterMarksInTheAlignedScan() throws {
        let dots: [SIMD2<Float>] = [[-12, -20], [30, -20], [-12, 8], [30, 8]]
        let model = try scan(poses: [0.32, -0.45, 0.72, -0.8], marks: dots, diameterMM: 6)
        let placement = try #require(model.spacing?.spans.placement)
        #expect(placement.face == "Z")
        #expect(placement.offsets.count == dots.count)
        for dot in dots {
            let expected = SIMD2<Double>(dot) + SIMD2(46, 35)
            #expect(placement.offsets.contains { distance($0, expected) < 0.5 })
        }
        let check = try #require(ScanCheck(size: size, inputs: ["", "", ""]))
        let sent = try #require(model.reviewed(check, canAttach: true))
        let saved = try JSONDecoder().decode(ScanCheck.self, from: JSONEncoder().encode(sent.check))
        #expect(saved.photoSpacingMM?.placement == placement)
        #expect(saved.report?.contains(placement.report) == true)
        let changed = try #require(ScanCheck(size: size, inputs: ["", "72", ""]))
        #expect(model.reviewed(changed, canAttach: true)?.check?.report?.contains(placement.report) == false)
    }

    @Test func useTheLowBoundsEvenOnOppositeFaces() throws {
        let low = SIMD3<Double>(-10, 2, -7)
        let size = SIMD3<Double>(50, 40, 30)
        let expected: [SIMD2<Double>] = [[13, 17], [22, 17], [22, 13]]
        for axis in 0..<3 {
            for positive in [true, false] {
                let placement = try #require(ScanSpacing.Placement(axis: axis, positive: positive,
                    points: [[12, 15, 10]], low: low, size: size))
                #expect(placement.offsets == [expected[axis]])
                #expect(placement.face == (positive ? "" : "-") + ["X", "Y", "Z"][axis])
                #expect(placement.reversed == (positive ? axis == 1 : axis != 1))
            }
        }
        // A missing edge can put a real mark beyond the reconstructed bounds.
        #expect(ScanSpacing.Placement(axis: 2, positive: true, points: [[12, 15, 10], [-11, 15, 10]],
                                      low: low, size: size) == nil)
    }

    @Test func rejectMissingCornersAndInsufficientParallax() throws {
        #expect(try scan(missing: true).spacing == nil)
        #expect(try scan(displaced: true).spacing == nil)
        #expect(try scan(poses: [0, 0, 0, 0]).spacing == nil)
        #expect(try scan(poses: [0, 0.55, 0.55, 0.55]).spacing == nil)
    }
}
