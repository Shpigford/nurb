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
    @Environment(\.dynamicTypeSize) private var typeSize
    @ScaledMetric(relativeTo: .body) private var field: CGFloat = 104

    private var check: ScanCheck? {
        ScanCheck(size: model.size, inputs: sides, photoMM: model.photoSize).map(model.checkingBody)
    }
    private var valid: Bool { (check?.exportSize.max() ?? 0) >= 10 }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 28) {
                    VStack(spacing: 12) {
                        ScanSpan(model: model, axis: editing ?? model.tip?.axis ?? 0, check: check)
                        if let tip = model.tip, let views = model.views {
                            Warning(title: "The scan may be too short") {
                                PhotoDetail(sheet: views.image, tile: tip.tile, marks: [tip.start, tip.end],
                                            label: "Photo of the part with the tip circled", tip: true)
                                    .clipShape(.rect(cornerRadius: 8))
                                let amount = String(format: "%.0f mm", tip.estimate.extra)
                                let dimension = ScanCheck.labels[tip.axis].lowercased()
                                Text("The circled tip looks about \(amount) beyond the original scan. Check the full \(dimension) on the part. Resizing won’t add the missing shape.")
                                if !model.gaps.likelyMissing && model.wall == nil {
                                    Button("Scan again", action: rescan).buttonStyle(QuietButton())
                                }
                            }
                        }
                        if model.gaps.likelyMissing || model.wall != nil {
                            Warning(title: model.wall == nil ? "Parts may be missing" : "Check this opening") {
                                if let wall = model.wall {
                                    ScanWallSlice(wall: wall)
                                    Text("The dashed curve shows where the wall might continue. The gap stays open.")
                                } else {
                                    Text("Some openings don’t match the photos. Check the shape before using it.")
                                }
                                Text("If the gap isn’t real, scan that side more closely in even light.")
                                Button("Scan again", action: rescan).buttonStyle(QuietButton())
                            }
                        }
                    }
                    measurements
                    if check?.photoSpacingMM != nil, let spacing = model.spacing, let views = model.views {
                        SpacingPreview(model: model, spacing: spacing, sheet: views.image)
                    }
                    if canAttach, check.map({ $0.scale != .one }) == true || model.views != nil {
                        VStack(alignment: .leading, spacing: 6) {
                            if let check, check.scale != .one {
                                Text("Your computer also keeps the original scan for reference.")
                            }
                            if model.views != nil {
                                Text("When you send, scan photos go to your computer and AI tool. They may show your surroundings.")
                            }
                        }
                        .font(Theme.text(14)).foregroundStyle(Theme.muted)
                    }
                }
                .padding(.horizontal, 20).padding(.top, 8).padding(.bottom, 24)
                .frame(maxWidth: 560).frame(maxWidth: .infinity)
            }
            .background(Theme.ground)
            .scrollDismissesKeyboard(.interactively)
            .safeAreaInset(edge: .bottom) {
                // The keyboard has its own Done, and the fields need the room.
                if editing == nil {
                    VStack(spacing: 8) {
                        if failed {
                            Text("Couldn’t prepare the scan photos. Try scanning again.")
                                .font(Theme.text(14)).foregroundStyle(Theme.fail)
                                .frame(maxWidth: .infinity, alignment: .leading)
                        }
                        Button(action: save) {
                            if saving {
                                ProgressView().tint(.white).accessibilityLabel("Preparing the scan")
                            } else {
                                Text("Use scan")
                            }
                        }
                        .buttonStyle(MainButton()).disabled(!valid).opacity(valid ? 1 : 0.45)
                    }
                    .frame(maxWidth: 520)
                    .padding(.horizontal, 20).padding(.top, 12).padding(.bottom, 8)
                    .frame(maxWidth: .infinity).background(Theme.ground)
                }
            }
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItemGroup(placement: .keyboard) {
                    Button { editing = (editing ?? 1) - 1 } label: { Image(systemName: "chevron.up") }
                        .disabled(editing == 0).accessibilityLabel("Previous measurement")
                    Button { editing = (editing ?? 1) + 1 } label: { Image(systemName: "chevron.down") }
                        .disabled(editing == 2).accessibilityLabel("Next measurement")
                    Spacer()
                    Button("Done") { editing = nil }.fontWeight(.semibold)
                }
            }
            .navigationTitle("Check the size")
            .navigationBarTitleDisplayMode(.inline)
            .disabled(saving)
        }
        .font(Theme.text()).foregroundStyle(Theme.ink).tint(Theme.ink)
    }

    /// What to measure first, while it can still change the estimates.
    private var hint: String? {
        if let photo = model.photoSize, let axis = (0..<3).first(where: { photo[$0] == photo.max() }) {
            let label = ScanCheck.labels[axis].lowercased()
            if check?.photoScale != nil { return "Your \(label) measurement sets the scale for the other photo estimates." }
            return sides.allSatisfy(\.isEmpty) ? "For a plain box, measure the \(label) to help refine the other estimates." : nil
        }
        if let check, check.bodyPhotoHeightMM != nil {
            if check.diameterScale != nil { return "Your height measurement also refined the diameter estimate." }
            return sides.allSatisfy(\.isEmpty) ? "Measure from base to rim to help refine the diameter estimate." : nil
        }
        return "The scan resizes to any size you enter."
    }

    private var caveat: String {
        if model.photoSize != nil { return "Photos can miss protrusions. Only the dimensions you enter resize the scan." }
        if check?.bodyPhotoHeightMM != nil { return "Only the dimensions you enter resize the scan." }
        return "Dimensions you leave blank stay unchanged."
    }

    private func refused(_ axis: Int) -> Bool {
        var one = ["", "", ""]
        one[axis] = sides[axis]
        return ScanCheck(size: model.size, inputs: one, photoMM: model.photoSize) == nil
    }

    private var measurements: some View {
        VStack(alignment: .leading, spacing: 10) {
            VStack(alignment: .leading, spacing: 4) {
                Text("Measurements").font(Theme.title(20)).accessibilityAddTraits(.isHeader)
                if let hint { Text(hint).font(Theme.text(15)).foregroundStyle(Theme.inkSoft) }
            }
            // Three columns can't hold accessibility text sizes, so each row stacks instead.
            let stacked = typeSize.isAccessibilitySize
            let heading = model.photoSize == nil ? "Estimate" : "Box estimate"
            VStack(spacing: 0) {
                if !stacked {
                    HStack(spacing: 12) {
                        Text("mm").accessibilityLabel("Millimetres")
                        Spacer(minLength: 0)
                        Text(heading)
                        Text("Measured").frame(width: field, alignment: .trailing)
                    }.font(Theme.text(14)).foregroundStyle(Theme.muted).frame(minHeight: 40)
                }
                ForEach(0..<3, id: \.self) { i in
                    let label = ScanCheck.labels[i]
                    let photo = i == 2 && check?.bodyPhotoHeightMM != nil
                    let estimate = check?.estimate(i) ?? model.estimate[i]
                    let name = Text(label).font(Theme.text(16).weight(editing == i ? .semibold : .regular))
                    let spoken = String(format: "%@ %.2f", photo ? "Photo estimate" : "Estimate", estimate)
                    if !stacked || i > 0 { Divider() }
                    Group {
                        if stacked {
                            VStack(alignment: .leading, spacing: 8) {
                                name
                                HStack(alignment: .firstTextBaseline, spacing: 6) {
                                    Text(photo ? "From photos" : heading).font(Theme.text(14))
                                    Text(String(format: "%.2f mm", estimate)).font(Theme.measure(15))
                                }
                                .foregroundStyle(Theme.muted).lineLimit(1).minimumScaleFactor(0.6)
                                .accessibilityElement(children: .ignore).accessibilityLabel(spoken)
                                entry(i, label: label, prompt: "Measured mm, optional", alignment: .leading)
                            }
                            .frame(maxWidth: .infinity, alignment: .leading).padding(.vertical, 14)
                        } else {
                            HStack(spacing: 12) {
                                VStack(alignment: .leading, spacing: 1) {
                                    name
                                    if photo { Text("From photos").font(Theme.text(13)).foregroundStyle(Theme.muted) }
                                }
                                .lineLimit(1).minimumScaleFactor(0.75)
                                Spacer(minLength: 0)
                                Text(String(format: "%.2f", estimate))
                                    .font(Theme.measure(16)).foregroundStyle(Theme.muted)
                                    .lineLimit(1).fixedSize().accessibilityLabel(spoken)
                                entry(i, label: label, prompt: "Optional", alignment: .trailing).frame(width: field)
                            }
                            .frame(minHeight: 56)
                        }
                    }
                    .contentShape(.rect).onTapGesture { editing = i }
                }
                if let diameter = check?.bodyDiameterMM {
                    Divider()
                    Figure(name: "Body diameter", value: String(format: "%.1f mm", diameter))
                }
            }
            .padding(.horizontal, 14).background(Theme.raised, in: .rect(cornerRadius: Theme.radius))
            if !valid {
                Text(check == nil ? "Enter between half and twice the estimate." : "The longest side must be at least 10 mm.")
                    .font(Theme.text(15)).foregroundStyle(Theme.fail)
            }
            VStack(alignment: .leading, spacing: 4) {
                if check?.bodyDiameterMM != nil {
                    Text("Diameter is estimated halfway up, excluding handles and rims. Check the full width for clearance.")
                }
                Text(caveat)
            }
            .font(Theme.text(14)).foregroundStyle(Theme.muted)
        }
    }

    private func entry(_ i: Int, label: String, prompt: String, alignment: TextAlignment) -> some View {
        TextField("", text: $sides[i], prompt: Text(prompt).font(Theme.text(15)).foregroundStyle(Theme.muted))
            .focused($editing, equals: i).keyboardType(.decimalPad)
            .multilineTextAlignment(alignment).font(Theme.measure(17))
            .padding(.horizontal, 10).frame(minHeight: 40)
            .background(Theme.ground, in: .rect(cornerRadius: 8))
            .overlay {
                RoundedRectangle(cornerRadius: 8)
                    .strokeBorder(refused(i) ? Theme.fail : editing == i ? Theme.action : Theme.panelEdge,
                                  lineWidth: editing == i ? 2 : 1)
            }
            .accessibilityLabel("\(label) in millimetres")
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

/// Something to check on the real part before the scan is used. It never blocks.
private struct Warning<Content: View>: View {
    let title: String
    @ViewBuilder let content: Content

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .firstTextBaseline, spacing: 8) {
                Image(systemName: "exclamationmark.triangle.fill").foregroundStyle(Theme.warn).accessibilityHidden(true)
                Text(title).font(Theme.title(17)).accessibilityAddTraits(.isHeader)
            }
            content
        }
        .font(Theme.text(15))
        .padding(16).frame(maxWidth: .infinity, alignment: .leading)
        .background(Theme.warnWash, in: .rect(cornerRadius: Theme.radius))
    }
}

/// The second action on a card. Outlined, because the card under it is already tinted.
private struct QuietButton: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(Theme.text(16).weight(.semibold)).foregroundStyle(Theme.ink)
            .frame(maxWidth: .infinity, minHeight: 44)
            .overlay { RoundedRectangle(cornerRadius: 8).strokeBorder(Theme.ink.opacity(0.28), lineWidth: 1) }
            .contentShape(.rect)
            .opacity(configuration.isPressed ? 0.6 : 1)
    }
}

/// A name and its size. Every figure here is an estimate, so each one says so.
private struct Figure: View {
    let name: String
    let value: String
    var estimated = true

    var body: some View {
        let label = Text(name).font(Theme.text(16))
        let figure = Text((estimated ? "≈ " : "") + value).font(Theme.measure(16))
        ViewThatFits(in: .horizontal) {
            HStack(alignment: .firstTextBaseline, spacing: 12) {
                label
                Spacer(minLength: 0)
                figure
            }
            VStack(alignment: .leading, spacing: 2) {
                label
                figure
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .lineLimit(1)
        .padding(.vertical, 12).frame(minHeight: 48)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(name), \(estimated ? "about " : "")\(value)")
    }
}

private struct PhotoDetail: View {
    let sheet: CGImage
    let label: String
    var grid: ScanSpacing.Grid?
    var tip = false
    private let points: [CGPoint]
    private let crop: CGRect

    init(sheet: CGImage, tile: CGRect, marks: [SIMD2<Double>], label: String,
         grid: ScanSpacing.Grid? = nil, tip: Bool = false) {
        self.sheet = sheet
        self.label = label
        self.grid = grid
        self.tip = tip
        let points = marks.map { CGPoint(x: $0.x, y: $0.y) }
        self.points = points
        let bounds = Path { $0.addLines(points) }.boundingRect
        let pad = max(bounds.width, bounds.height) * (tip ? 0.85 : 0.32)
        let area = bounds.insetBy(dx: -2 * pad, dy: -pad)
        // Stay between 3:2 and 16:9, so every photo fills its card at a steady height.
        let width = min(tile.width, max(area.width, area.height * 3 / 2))
        let height = min(tile.height, max(area.height, width * 9 / 16))
        let x = min(max(area.midX - width / 2, tile.minX), tile.maxX - width)
        let y = min(max(area.midY - height / 2, tile.minY), tile.maxY - height)
        crop = CGRect(x: x, y: y, width: width, height: height).integral.intersection(tile)
    }

    var body: some View {
        Canvas { context, size in
            guard let image = sheet.cropping(to: crop) else { return }
            let scale = min(size.width / crop.width, size.height / crop.height)
            let frame = CGRect(x: (size.width - crop.width * scale) / 2, y: (size.height - crop.height * scale) / 2,
                               width: crop.width * scale, height: crop.height * scale)
            context.draw(Image(decorative: image, scale: 1).interpolation(.high), in: frame)
            let centers = points.map {
                CGPoint(x: frame.minX + ($0.x - crop.minX) * scale, y: frame.minY + ($0.y - crop.minY) * scale)
            }
            let ring: CGFloat = 9
            var line = Path()
            // Stop each line at the ring, so the mark inside it stays visible.
            func join(_ a: Int, _ b: Int, open: Bool = false) {
                let from = centers[a], to = centers[b]
                let length = hypot(to.x - from.x, to.y - from.y)
                let start = open ? 0 : ring + 3, end = ring + 3
                guard length > start + end + 2 else { return }
                let unit = CGPoint(x: (to.x - from.x) / length, y: (to.y - from.y) / length)
                line.move(to: CGPoint(x: from.x + unit.x * start, y: from.y + unit.y * start))
                line.addLine(to: CGPoint(x: to.x - unit.x * end, y: to.y - unit.y * end))
                if open {
                    // A tick where the scan ends.
                    line.move(to: CGPoint(x: from.x - unit.y * 7, y: from.y + unit.x * 7))
                    line.addLine(to: CGPoint(x: from.x + unit.y * 7, y: from.y - unit.x * 7))
                }
            }
            if tip {
                join(0, 1, open: true)
            } else if let grid {
                for i in centers.indices {
                    if i % grid.columns > 0 { join(i - 1, i) }
                    if i >= grid.columns { join(i - grid.columns, i) }
                }
            } else {
                for i in centers.indices.dropFirst() { join(i - 1, i) }
                if centers.count == 4 { join(3, 0) }
            }
            context.stroke(line, with: .color(.black.opacity(0.5)), style: StrokeStyle(lineWidth: 4, lineCap: .round))
            context.stroke(line, with: .color(.white), style: StrokeStyle(lineWidth: 2, lineCap: .round))
            for point in centers.dropFirst(tip ? 1 : 0) {
                let dot = Path(ellipseIn: CGRect(x: point.x - ring, y: point.y - ring, width: 2 * ring, height: 2 * ring))
                context.stroke(dot, with: .color(.black.opacity(0.35)), lineWidth: 6.5)
                context.stroke(dot, with: .color(.white), lineWidth: 4.5)
                context.stroke(dot, with: .color(Theme.accent), lineWidth: 2.5)
            }
        }
        .aspectRatio(crop.width / max(crop.height, 1), contentMode: .fit)
        .frame(maxWidth: .infinity, maxHeight: 260)
        // The sheet's own backdrop, for a photo too narrow to fill the card.
        .background(Color(red: 0.09, green: 0.11, blue: 0.14))
        .accessibilityElement().accessibilityLabel(label).accessibilityAddTraits(.isImage)
    }
}

private struct SpacingPreview: View {
    let model: ScanModel
    let spacing: ScanSpacing
    let sheet: CGImage

    var body: some View {
        let spans = spacing.spans
        VStack(alignment: .leading, spacing: 10) {
            Text("Marks in the photos").font(Theme.title(20)).accessibilityAddTraits(.isHeader)
            VStack(spacing: 0) {
                PhotoDetail(sheet: sheet, tile: spacing.tile, marks: spacing.centers,
                            label: "Photo of the part with \(spacing.centers.count) marks circled", grid: spans.grid)
                VStack(spacing: 0) {
                    if let grid = spans.grid {
                        Figure(name: "Grid", value: grid.countLabel, estimated: false)
                        Divider()
                        Figure(name: "Neighbor spacing", value: grid.pitchLabel)
                        Divider()
                        Figure(name: "Outer centers", value: spans.label)
                    } else {
                        Figure(name: "Center spacing", value: spans.label)
                    }
                    if let size = spans.markSize {
                        Divider()
                        Figure(name: "Visible width", value: size)
                    }
                    if let placement = spans.placement {
                        Divider()
                        NavigationLink {
                            ScanMarkPositions(model: model, placement: placement)
                        } label: {
                            HStack {
                                Text("Mark positions").font(Theme.text(16).weight(.semibold))
                                Spacer()
                                Image(systemName: "chevron.right").font(.footnote.weight(.semibold)).foregroundStyle(Theme.muted)
                            }
                            .frame(minHeight: 48).contentShape(.rect)
                        }
                        .buttonStyle(Roomy())
                    }
                }
                .padding(.horizontal, 14)
            }
            .background(Theme.raised).clipShape(.rect(cornerRadius: Theme.radius))
            Text(spans.markSize == nil
                ? "Estimated from photos. Check the circled marks before using this spacing."
                : "Estimated from photos. A screw head or shadow can hide the actual hole size.")
                .font(Theme.text(14)).foregroundStyle(Theme.muted)
        }
    }
}
