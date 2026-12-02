import SwiftUI

struct PartScreen: View {
    let id: String
    @Environment(AppState.self) private var state
    @State private var shape: (blob: String, shape: Solid)?
    @State private var problem: String?
    @State private var findings: [Finding] = []
    @State private var orbit = Orbit()
    @State private var placed = false

    private var part: Part? { state.library?.part(id) }

    var body: some View {
        Group {
            if let part {
                screen(part)
            } else {
                ContentUnavailableView(
                    "This part is gone", systemImage: "cube", description: Text("It is no longer in the library on your computer."))
            }
        }
        .background(Theme.stage)
        .navigationTitle(part?.name ?? "")
        .navigationBarTitleDisplayMode(.inline)
        .toolbarBackground(.hidden, for: .navigationBar)
    }

    private func screen(_ part: Part) -> some View {
        GeometryReader { space in
            // Beside the part in a wide window, under it in a tall one.
            if space.size.width > space.size.height {
                HStack(alignment: .top, spacing: 16) {
                    AtMost(height: space.size.height - 24) { panel(part) }
                        .frame(width: min(360, space.size.width * 0.42))
                        .background(Theme.ground)
                        .clipShape(.rect(cornerRadius: 24))
                        .overlay { RoundedRectangle(cornerRadius: 24).strokeBorder(Theme.panelEdge, lineWidth: 1) }
                        .padding(.leading, 20)
                        .padding(.top, 8)
                    stage(part)
                }
            } else {
                VStack(spacing: 0) {
                    stage(part)
                    AtMost(height: space.size.height * 0.46) { panel(part) }
                        .background {
                            UnevenRoundedRectangle(topLeadingRadius: 24, topTrailingRadius: 24)
                                .fill(Theme.ground)
                                .stroke(Theme.panelEdge, lineWidth: 1)
                                .ignoresSafeArea(edges: .bottom)
                        }
                }
            }
        }
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button("Show the whole part", systemImage: "viewfinder") { placed = false }
                    .disabled(shape == nil)
            }
        }
        .task(id: "\(part.glb ?? "") \(state.reach == .connected)") { await load(part) }
        .task(id: "\(part.glb ?? "") \(part.builtAt ?? "") \(part.checks) \(state.reach == .connected)") { await check(part) }
    }

    @ViewBuilder private func stage(_ part: Part) -> some View {
        ZStack {
            if let shape {
                Stage(shape: shape.shape, blob: shape.blob, name: part.name, orbit: $orbit, placed: $placed)
                    // A build under way dims the shape it is about to replace.
                    .opacity(part.state == .building ? 0.45 : 1)
            } else if let problem {
                Text(problem)
                    .lineSpacing(4)
                    .multilineTextAlignment(.center)
                    .foregroundStyle(Theme.onStageMuted)
                    .padding(32)
            } else if part.glb != nil {
                ProgressView()
            } else {
                Image(systemName: "cube")
                    .font(.system(size: 64, weight: .ultraLight))
                    .foregroundStyle(Theme.onStageMuted)
                    .accessibilityHidden(true)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    /// Scrolls only when it has more to say than there is room for.
    private func panel(_ part: Part) -> some View {
        ViewThatFits(in: .vertical) {
            details(part)
            ScrollView { details(part) }
        }
    }

    private func details(_ part: Part) -> some View {
        VStack(alignment: .leading, spacing: 16) {
            VStack(alignment: .leading, spacing: 4) {
                HStack(alignment: .firstTextBaseline, spacing: 8) {
                    if let mark = part.mark {
                        Circle().fill(mark).frame(width: 10, height: 10).alignmentGuide(.firstTextBaseline) { $0[.bottom] + 3 }
                    }
                    Text(part.headline)
                        .font(Theme.title(22, .title2))
                        .tracking(-0.3)
                        .foregroundStyle(Theme.ink)
                        .accessibilityIdentifier("headline")
                }
                if let size = part.size {
                    Text(size).font(Theme.measure(14, .subheadline)).foregroundStyle(Theme.inkSoft)
                        .accessibilityIdentifier("size")
                }
            }
            if !findings.isEmpty {
                VStack(alignment: .leading, spacing: 0) {
                    ForEach(findings, id: \.self) { finding in
                        row {
                            VStack(alignment: .leading, spacing: 2) {
                                if let label = finding.label {
                                    Text(label.prefix(1).uppercased() + label.dropFirst()).font(Theme.text(16, .callout).weight(.semibold)).foregroundStyle(Theme.ink)
                                }
                                Text(finding.message).font(Theme.text(16, .callout)).lineSpacing(3).foregroundStyle(Theme.inkSoft)
                            }
                        }
                    }
                }
            }
            let pieces = state.library?.pieces(of: part) ?? []
            if !pieces.isEmpty {
                VStack(alignment: .leading, spacing: 0) {
                    ForEach(pieces) { piece in
                        NavigationLink(value: Place.part(piece.id)) {
                            row {
                                HStack(spacing: 12) {
                                    Picture(part: piece).frame(width: 44, height: 36)
                                    Text(piece.name).font(Theme.text(16, .callout)).foregroundStyle(Theme.ink)
                                    Spacer()
                                    Image(systemName: "chevron.right").font(.footnote.weight(.semibold)).foregroundStyle(Theme.muted)
                                }
                            }
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
            if let built = part.built {
                TimelineView(.everyMinute) { _ in
                    Text(Date.now.timeIntervalSince(built) < 60 ? "Built just now" : "Built \(built.formatted(.relative(presentation: .numeric, unitsStyle: .wide)))")
                        .font(Theme.text(14, .footnote))
                        .foregroundStyle(Theme.muted)
                }
            }
        }
        .frame(maxWidth: 560, alignment: .leading)
        .padding(.horizontal, 20)
        .padding(.top, 22)
        .padding(.bottom, 16)
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func row(@ViewBuilder _ content: () -> some View) -> some View {
        content()
            .padding(.vertical, 12)
            .frame(maxWidth: .infinity, alignment: .leading)
            .overlay(alignment: .top) { Theme.line.frame(height: 1) }
            .contentShape(.rect)
    }

    private func load(_ part: Part) async {
        guard let blob = part.glb else {
            shape = nil
            return
        }
        guard blob != shape?.blob else { return }
        do {
            let data = try await state.blob(blob)
            let next = try await Task.detached(priority: .userInitiated) { try Solid(data) }.value
            guard !Task.isCancelled else { return }
            (shape, problem) = ((blob, next), nil)
        } catch is GLBError {
            problem = "This part can't be shown here. Update nurb on this \(UIDevice.current.model)."
        } catch {
            guard !Task.isCancelled, shape == nil, state.reach != .connecting else { return }
            problem = "This part was not saved on this \(UIDevice.current.model). It shows up when your computer is in reach."
        }
    }

    private func check(_ part: Part) async {
        if part.checks == 0 { findings = [] }
        guard part.checks > 0, let detail = try? await state.detail(of: part), !Task.isCancelled else { return }
        findings = detail.findings
    }
}

/// As tall as what is in it, up to a limit. A frame's own limit grows to meet it.
private struct AtMost: Layout {
    let height: CGFloat

    private func cut(_ proposal: ProposedViewSize) -> ProposedViewSize {
        .init(width: proposal.width, height: min(proposal.height ?? height, height))
    }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        subviews.first?.sizeThatFits(cut(proposal)) ?? .zero
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        subviews.first?.place(at: bounds.origin, proposal: .init(bounds.size))
    }
}
