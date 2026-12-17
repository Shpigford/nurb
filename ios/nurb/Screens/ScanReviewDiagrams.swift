import simd
import SwiftUI

private func silhouette(_ indices: Range<Int>, project: (Int) -> CGPoint) -> Path {
    // Give all faces the same winding so one fill draws the silhouette without seams.
    var shape = Path()
    for i in stride(from: indices.lowerBound, to: indices.upperBound, by: 3) {
        let a = project(i), b = project(i + 1), c = project(i + 2)
        let forward = (b.x - a.x) * (c.y - a.y) > (b.y - a.y) * (c.x - a.x)
        shape.move(to: a)
        shape.addLine(to: forward ? b : c)
        shape.addLine(to: forward ? c : b)
        shape.closeSubpath()
    }
    return shape
}

/// Look straight at the detected face. The horizontal axis flips on
/// opposite faces so the marks don't appear mirrored.
struct ScanMarkPositions: View {
    let model: ScanModel
    let placement: ScanSpacing.Placement
    @Environment(\.dynamicTypeSize) private var typeSize
    @ScaledMetric(relativeTo: .body) private var column: CGFloat = 100

    /// Which way the person is looking at the part.
    private var face: String {
        placement.axis == 2 ? placement.positive ? "Top face" : "Bottom face" : "Side face"
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                Canvas(rendersAsynchronously: true) { context, size in
                    let x = placement.horizontal, y = placement.vertical
                    let ratio = min((size.width - 56) / CGFloat(model.size[x]), (size.height - 56) / CGFloat(model.size[y]))
                    let width = CGFloat(model.size[x]) * ratio, height = CGFloat(model.size[y]) * ratio
                    let frame = CGRect(x: (size.width - width) / 2, y: (size.height - height) / 2,
                                       width: width, height: height)
                    func project(_ a: Double, _ b: Double) -> CGPoint {
                        let dx = CGFloat(a) * ratio
                        return CGPoint(x: placement.reversed ? frame.maxX - dx : frame.minX + dx,
                                       y: frame.maxY - CGFloat(b) * ratio)
                    }
                    let shape = silhouette(model.points.indices) { i in
                        let p = model.points[i] - model.low
                        return project(Double(p[x]), Double(p[y]))
                    }
                    context.fill(shape, with: .color(Theme.inkSoft))
                    context.stroke(Path(frame), with: .color(Theme.onStageMuted), style: StrokeStyle(dash: [4, 3]))
                    // The corner the distances start from.
                    let corner = project(0, 0), reach: CGFloat = placement.reversed ? -18 : 18
                    var origin = Path()
                    origin.move(to: CGPoint(x: corner.x + reach, y: corner.y))
                    origin.addLine(to: corner)
                    origin.addLine(to: CGPoint(x: corner.x, y: corner.y - 18))
                    context.stroke(origin, with: .color(Theme.ink), style: StrokeStyle(lineWidth: 3, lineCap: .round, lineJoin: .round))
                    for (i, offset) in placement.offsets.enumerated() {
                        let p = project(offset.x, offset.y)
                        let circle = Path(ellipseIn: CGRect(x: p.x - 12, y: p.y - 12, width: 24, height: 24))
                        context.fill(circle, with: .color(Theme.accent))
                        context.stroke(circle, with: .color(.white), lineWidth: 1.5)
                        context.draw(Text("\(i + 1)").font(Theme.text(14).weight(.semibold)).foregroundColor(.black), at: p)
                    }
                }
                .dynamicTypeSize(...DynamicTypeSize.xLarge)
                .frame(height: 260).background(Theme.stage, in: .rect(cornerRadius: Theme.radius))
                .accessibilityElement()
                .accessibilityLabel("Outline of the \(face.lowercased()) with \(placement.offsets.count) numbered marks")
                .accessibilityAddTraits(.isImage)
                VStack(alignment: .leading, spacing: 10) {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Estimated centers").font(Theme.title(20)).accessibilityAddTraits(.isHeader)
                        Text("\(face). Distances start at the marked corner of the dashed scan bounds.")
                            .font(Theme.text(15)).foregroundStyle(Theme.inkSoft)
                    }
                    // Two number columns can't hold accessibility text sizes, so each mark stacks instead.
                    let stacked = typeSize.isAccessibilitySize
                    let side = placement.reversed ? "From right" : "From left"
                    VStack(spacing: 0) {
                        if !stacked {
                            HStack(spacing: 8) {
                                Text("Mark")
                                Spacer(minLength: 0)
                                Text(side).frame(width: column, alignment: .trailing)
                                Text("From bottom").frame(width: column, alignment: .trailing)
                            }
                            .font(Theme.text(14)).foregroundStyle(Theme.muted).lineLimit(1).minimumScaleFactor(0.8)
                            .frame(minHeight: 40).accessibilityHidden(true)
                        }
                        ForEach(placement.offsets.indices, id: \.self) { i in
                            let p = placement.offsets[i]
                            let across = String(format: "%.1f mm", p.x), up = String(format: "%.1f mm", p.y)
                            // The number sits in a fixed disc, so it stops growing with the text size.
                            let badge = Text("\(i + 1)").font(Theme.text(14).weight(.semibold)).foregroundStyle(.black)
                                .dynamicTypeSize(...DynamicTypeSize.xLarge)
                                .frame(width: 24, height: 24).background(Theme.accent, in: .circle)
                            if !stacked || i > 0 { Divider() }
                            Group {
                                if stacked {
                                    HStack(alignment: .top, spacing: 12) {
                                        badge
                                        VStack(alignment: .leading, spacing: 4) {
                                            ForEach([(side, across), ("From bottom", up)], id: \.0) { name, value in
                                                Text(name).font(Theme.text(14)).foregroundStyle(Theme.muted)
                                                Text(value)
                                            }
                                        }
                                        Spacer(minLength: 0)
                                    }
                                    .padding(.vertical, 14)
                                } else {
                                    HStack(spacing: 8) {
                                        badge
                                        Spacer(minLength: 0)
                                        Text(across).frame(width: column, alignment: .trailing)
                                        Text(up).frame(width: column, alignment: .trailing)
                                    }
                                    .frame(minHeight: 48)
                                }
                            }
                            .font(Theme.measure(16)).lineLimit(1).minimumScaleFactor(0.8)
                            .accessibilityElement(children: .ignore)
                            .accessibilityLabel(String(format: "Mark %d, about %.1f mm from the %@, %.1f mm from the bottom",
                                                       i + 1, p.x, placement.reversed ? "right" : "left", p.y))
                        }
                    }
                    .padding(.horizontal, 14).background(Theme.raised, in: .rect(cornerRadius: Theme.radius))
                    Text("Estimated from photos. Check the edges on the real part before using these positions.")
                        .font(Theme.text(14)).foregroundStyle(Theme.muted)
                }
            }
            .padding(.horizontal, 20).padding(.top, 8).padding(.bottom, 24)
            .frame(maxWidth: 560).frame(maxWidth: .infinity)
        }
        .background(Theme.ground)
        .navigationTitle("Mark positions")
        .navigationBarTitleDisplayMode(.inline)
    }
}

struct ScanSpan: View {
    let model: ScanModel
    let axis: Int
    let check: ScanCheck?

    var body: some View {
        VStack(spacing: 8) {
            Canvas(rendersAsynchronously: true) { context, size in
                let x = axis == 1 ? 1 : 0, y = 2
                let spanSize = check?.exportSize ?? model.size
                let scale = check?.scale ?? .one
                let ratio = min((size.width - 50) / CGFloat(spanSize[x]), (size.height - 36) / CGFloat(spanSize[y]))
                let width = CGFloat(spanSize[x]) * ratio, height = CGFloat(spanSize[y]) * ratio
                let left = (size.width - width) / 2, bottom = (size.height + height) / 2
                func project(_ index: Int) -> CGPoint {
                    let p = (model.points[index] - model.low) * scale
                    return CGPoint(x: left + CGFloat(p[x]) * ratio, y: bottom - CGFloat(p[y]) * ratio)
                }
                context.fill(silhouette(model.points.indices, project: project), with: .color(Theme.inkSoft))
                var span = Path()
                let vertical = axis == 2
                let length = vertical ? height : width
                func mark(_ distance: CGFloat, _ tick: CGFloat) -> CGPoint {
                    vertical ? CGPoint(x: left + width + 12 + tick, y: bottom - height + distance)
                        : CGPoint(x: left + distance, y: bottom + 10 + tick)
                }
                span.move(to: mark(0, 0))
                span.addLine(to: mark(length, 0))
                for end in [0, length] {
                    span.move(to: mark(end, -5))
                    span.addLine(to: mark(end, 5))
                }
                context.stroke(span, with: .color(Theme.accent), style: StrokeStyle(lineWidth: 2, lineCap: .round))
            }.frame(height: 128).accessibilityHidden(true)
            let label = ScanCheck.labels[axis]
            let span = (check?.exportSize ?? model.size)[axis]
            let photo = model.photoSize != nil || (axis == 2 && check?.bodyPhotoHeightMM != nil)
            HStack(alignment: .firstTextBaseline, spacing: 8) {
                Text(photo ? "Scan \(label.lowercased())" : label).font(Theme.text(14)).foregroundStyle(Theme.onStageMuted)
                Text(String(format: "%.2f mm", span)).font(Theme.measure(16))
            }
            .accessibilityElement(children: .combine)
        }
        .frame(maxWidth: .infinity)
        .padding(.horizontal, 12).padding(.top, 12).padding(.bottom, 14)
        .background(Theme.stage, in: .rect(cornerRadius: Theme.radius))
    }
}

/// Show the cut through the measured triangles. Keep the provisional arc
/// visually distinct from the shape the computer will receive.
struct ScanWallSlice: View {
    let wall: ScanWall

    var body: some View {
        VStack(spacing: 8) {
            Canvas { context, size in
                let points = wall.segments.flatMap { [$0.0, $0.1] } + wall.estimate
                guard let first = points.first else { return }
                let low = points.reduce(first, simd_min), high = points.reduce(first, simd_max)
                let centre = (low + high) / 2
                let scale = min((size.width - 8) / (high.x - low.x), (size.height - 8) / (high.y - low.y))
                func project(_ p: ScanWall.XY) -> CGPoint {
                    CGPoint(x: size.width / 2 + (p.x - centre.x) * scale, y: size.height / 2 - (p.y - centre.y) * scale)
                }
                var shape = Path()
                for (a, b) in wall.segments {
                    shape.move(to: project(a))
                    shape.addLine(to: project(b))
                }
                context.stroke(shape, with: .color(Theme.ink), style: StrokeStyle(lineWidth: 2, lineCap: .round))
                var curve = Path()
                curve.addLines(wall.estimate.map(project))
                context.stroke(curve, with: .color(Theme.action), style: StrokeStyle(lineWidth: 3, dash: [4, 3]))
            }.frame(height: 132)
            HStack(alignment: .firstTextBaseline, spacing: 8) {
                Text("Slice above the base").font(Theme.text(14)).foregroundStyle(Theme.muted)
                Text(String(format: "%.1f mm", wall.height)).font(Theme.measure(14))
            }
        }
        .frame(maxWidth: .infinity).padding(12)
        .background(Theme.ground, in: .rect(cornerRadius: 8))
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(String(format: "Slice %.1f mm above the base, with a dashed curve across the gap", wall.height))
        .accessibilityAddTraits(.isImage)
    }
}
