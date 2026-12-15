import simd
import SwiftUI

struct ScanReview: View {
    let model: ScanModel
    let canAttach: Bool
    let rescan: () -> Void
    let use: (Scan) -> Void
    @Environment(\.dismiss) private var dismiss
    @State private var sides = ["", "", ""]
    @State private var saving = false
    @State private var failed = false
    @FocusState private var editing: Int?

    private var check: ScanCheck? {
        ScanCheck(size: model.size, inputs: sides, photoMM: model.photoSize)
    }
    private var valid: Bool { (check?.exportSize.max() ?? 0) >= 10 }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 12) {
                    ScanSpan(model: model, axis: editing ?? 0, check: check)
                    if model.gaps.likelyMissing || model.wall != nil {
                        VStack(alignment: .leading, spacing: 8) {
                            if let wall = model.wall {
                                Label("Check this opening", systemImage: "exclamationmark.triangle")
                                    .font(Theme.title(17))
                                WallSlice(wall: wall)
                                Text("The dashed curve shows where the wall might continue. The gap stays open.")
                                    .font(Theme.text(15))
                            } else {
                                Label("Parts may be missing", systemImage: "exclamationmark.triangle")
                                    .font(Theme.title(17))
                                Text("Some openings don’t match the photos. Check the shape before using it.")
                                    .font(Theme.text(15))
                            }
                            Text("If the gap isn’t real, scan that side more closely in even light.")
                                .font(Theme.text(15))
                            Button("Scan again", action: rescan).font(Theme.title(16)).tint(Theme.ink)
                                .frame(minHeight: 44)
                        }
                        .padding(14).background(Theme.warnWash, in: .rect(cornerRadius: Theme.radius))
                    }
                    Text("Enter any measurements you know. The scan resizes to match. Leave a field blank to keep that dimension unchanged.")
                        .font(Theme.text(15)).foregroundStyle(Theme.inkSoft)
                    measurements
                    if !valid {
                        Text(check == nil ? "Enter between half and twice the estimated size in mm." : "The longest side must be at least 10 mm.")
                            .foregroundStyle(Theme.fail)
                    }
                    if canAttach, let check, check.scale != .one {
                        Text("Your computer also keeps the original scan for reference.")
                            .font(Theme.text(14)).foregroundStyle(Theme.muted)
                    }
                    if canAttach && model.views != nil {
                        Text("When you send, scan photos go to your computer and AI tool. They may show your surroundings.")
                            .font(Theme.text(14)).foregroundStyle(Theme.muted)
                    }
                    if failed {
                        Text("Couldn’t prepare the scan photos. Try scanning again.").foregroundStyle(Theme.fail)
                    }
                }.padding(22)
            }
            .scrollDismissesKeyboard(.interactively)
            .safeAreaInset(edge: .bottom) {
                Button(editing != nil ? "Done" : "Use scan") {
                    if editing != nil { editing = nil } else { save() }
                }
                .buttonStyle(MainButton()).disabled(editing == nil && !valid)
                .opacity(editing != nil || valid ? 1 : 0.45).padding().background(Theme.ground)
            }
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } } }
            .navigationTitle("Check the size")
            .navigationBarTitleDisplayMode(.inline)
            .disabled(saving)
        }
        .font(Theme.text()).foregroundStyle(Theme.ink)
    }

    private var measurements: some View {
        VStack(spacing: 0) {
            HStack {
                Text("mm")
                Spacer()
                Text("Estimate")
                Text("Measured").frame(width: 108, alignment: .trailing)
            }.font(Theme.text(14)).foregroundStyle(Theme.muted).padding(.top, 12)
            ForEach(0..<3, id: \.self) { i in
                let label = ScanCheck.labels[i]
                if i > 0 { Divider() }
                HStack {
                    Text(label)
                    Spacer()
                    Text(String(format: "%.2f", model.estimate[i])).font(Theme.measure(16)).foregroundStyle(Theme.muted)
                    TextField("Optional", text: $sides[i])
                        .focused($editing, equals: i).keyboardType(.decimalPad)
                        .multilineTextAlignment(.trailing).font(Theme.measure(17))
                        .frame(width: 108).padding(.vertical, 13)
                        .accessibilityLabel("\(label) in millimetres")
                }
            }
        }.padding(.horizontal, 14).background(Theme.raised, in: .rect(cornerRadius: Theme.radius))
    }

    private func save() {
        guard let check, valid, !saving else { return }
        saving = true
        let model = model, canAttach = canAttach
        Task {
            let scan = await Task.detached { model.reviewed(check, canAttach: canAttach) }.value
            saving = false
            if let scan { use(scan) } else { failed = true }
        }
    }
}

private struct ScanSpan: View {
    let model: ScanModel
    let axis: Int
    let check: ScanCheck?

    var body: some View {
        VStack(spacing: 4) {
            Canvas(rendersAsynchronously: true) { context, size in
                let x = axis == 1 ? 1 : 0
                let spanSize = check?.exportSize ?? model.size
                let scale = check?.scale ?? .one
                let ratio = min((size.width - 50) / CGFloat(spanSize[x]), (size.height - 36) / CGFloat(spanSize.z))
                let width = CGFloat(spanSize[x]) * ratio, height = CGFloat(spanSize.z) * ratio
                let left = (size.width - width) / 2, bottom = (size.height + height) / 2
                func project(_ index: Int) -> CGPoint {
                    let p = (model.points[index] - model.low) * scale
                    return CGPoint(x: left + CGFloat(p[x]) * ratio, y: bottom - CGFloat(p.z) * ratio)
                }
                // Give all faces the same winding so one fill draws the silhouette without seams.
                var shape = Path()
                for i in stride(from: 0, to: model.points.count, by: 3) {
                    let a = project(i), b = project(i + 1), c = project(i + 2)
                    let forward = (b.x - a.x) * (c.y - a.y) > (b.y - a.y) * (c.x - a.x)
                    shape.move(to: a)
                    shape.addLine(to: forward ? b : c)
                    shape.addLine(to: forward ? c : b)
                    shape.closeSubpath()
                }
                context.fill(shape, with: .color(Theme.inkSoft))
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
                context.stroke(span, with: .color(Theme.accent), lineWidth: 2)
            }.frame(height: 112)
            Text(String(format: "%@ %.2f mm", ScanCheck.labels[axis], check?.measuredMM[axis] ?? model.estimate[axis])).font(Theme.measure(14))
        }
        .padding(12).background(Theme.stage, in: .rect(cornerRadius: Theme.radius))
    }
}

/// Show the cut through the measured triangles. Keep the provisional arc
/// visually distinct from the shape the computer will receive.
private struct WallSlice: View {
    let wall: ScanWall

    var body: some View {
        VStack(spacing: 6) {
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
            }.frame(height: 120).accessibilityHidden(true)
            Text(String(format: "Slice %.1f mm above the base", wall.height)).font(Theme.text(14))
        }
    }
}
