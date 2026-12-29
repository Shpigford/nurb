import SwiftUI

/// One step of putting a part together, for somebody at the workbench with glue on their fingers: large words, one large
/// picture and two buttons that stay where they are on every step.
struct StepScreen: View {
    let part: String
    /// Opens the part's conversation with this step in the message box.
    let ask: (String) -> Void
    @Environment(AppState.self) private var state
    @Environment(\.scenePhase) private var phase
    @State private var comparing = false
    @State private var large: BuildStep.Shot?

    private var bench: Bench { state.bench }
    private var job: Bench.Job? { bench.job(part) }
    private var name: String { state.library?.part(part)?.name ?? job?.steps?.title ?? "" }

    var body: some View {
        VStack(spacing: 0) {
            if let job, let steps = job.steps, steps.steps.indices.contains(job.index) {
                page(job, steps, steps.steps[job.index], job.index)
            } else {
                waiting
            }
        }
        .background(Theme.ground)
        .fullScreenCover(item: $large) { shot in LargePicture(shot: shot, part: part) }
        .onChange(of: job?.index) { comparing = false }
        // Nobody wants to wake a phone with glue on their fingers.
        .onAppear { UIApplication.shared.isIdleTimerDisabled = true }
        .onDisappear { UIApplication.shared.isIdleTimerDisabled = false }
        .onChange(of: phase) { UIApplication.shared.isIdleTimerDisabled = phase == .active }
        .sensoryFeedback(.success, trigger: job?.place?.coded == true) { _, now in now }
    }

    // MARK: A step

    private func page(_ job: Bench.Job, _ steps: BuildSteps, _ step: BuildStep, _ at: Int) -> some View {
        let coded = step.way == .code && job.place?.coded == true
        let last = at == steps.steps.count - 1
        let shown = Shown(step, comparing: comparing, coded: coded)
        return GeometryReader { room in
            VStack(spacing: 0) {
                if let line = signal(job, steps) {
                    Text(line)
                        .font(Theme.text(15, .subheadline).weight(.medium))
                        .foregroundStyle(Theme.ink)
                        .multilineTextAlignment(.center)
                        .padding(.horizontal, 20)
                        .padding(.vertical, 8)
                        .frame(maxWidth: .infinity, minHeight: 44)
                        .background(Theme.raised)
                        .accessibilityIdentifier("no-signal")
                }
                bar(step.n.map { "Step \($0) of \(steps.of)" } ?? (last ? "All \(steps.of) steps done" : "Before you start"), step)
                if room.size.width > room.size.height {
                    HStack(spacing: 0) {
                        pictures(shown, step).padding(.horizontal, 20).padding(.bottom, 12)
                        VStack(spacing: 0) {
                            ScrollView { words(shown, step) }.scrollBounceBehavior(.basedOnSize)
                            compare(step)
                            need(shown)
                            buttons(step, at, last: last, coded: coded, high: room.size.height < 500 ? 68 : 92)
                        }
                        .frame(width: min(460, room.size.width * 0.48))
                    }
                } else {
                    ViewThatFits(in: .vertical) {
                        VStack(spacing: 12) {
                            words(shown, step)
                            pictures(shown, step).padding(.horizontal, 16)
                        }
                        ScrollView {
                            VStack(spacing: 12) {
                                words(shown, step)
                                pictures(shown, step).padding(.horizontal, 16)
                            }
                            .padding(.bottom, 16)
                        }
                    }
                    .frame(maxHeight: .infinity, alignment: .top)
                    compare(step)
                    need(shown)
                    buttons(step, at, last: last, coded: coded, high: 92)
                }
            }
        }
    }

    /// What stands on the page: the step's own words and pictures, or others in their place.
    private struct Shown {
        let title, say: String
        let pictures: [BuildStep.Shot]
        let need: String?

        init(_ step: BuildStep, comparing: Bool, coded: Bool) {
            if let aside = coded ? step.done : comparing ? step.compare : nil {
                (title, say, pictures, need) = (aside.title, aside.say, [aside.picture], nil)
            } else {
                (title, say, pictures, need) = (step.title, step.say, step.pictures ?? [], step.need)
            }
        }
    }

    /// One line, and nothing else changes.
    private func signal(_ job: Bench.Job, _ steps: BuildSteps) -> String? {
        let why: String
        switch state.reach {
        case .connected, .connecting, .demo: return nil
        case .offline: why = "No signal"
        case .away: why = "Can't reach \(state.computer?.name ?? "your computer")"
        case .refused, .outdated: why = "Not connected"
        }
        return "\(why). " + (!job.whole ? "Some pictures aren't on this phone yet." : state.reach == .offline ? "All \(steps.of) steps are on this phone." : "All \(steps.of) steps are here.")
    }

    private func bar(_ title: String, _ step: BuildStep) -> some View {
        HStack(spacing: 0) {
            Button { bench.shown = nil } label: {
                Label("Close", systemImage: "xmark").labelStyle(CloseLabel())
                    .padding(.horizontal, 12)
                    .frame(minWidth: 92, minHeight: 48, alignment: .leading)
                    .contentShape(.rect)
            }
            .accessibilityIdentifier("close-steps")
            Text(title).font(Theme.text(16, .callout).weight(.semibold)).monospacedDigit().frame(maxWidth: .infinity)
                .accessibilityIdentifier("step-number")
            Button { ask("I'm at \(step.n.map { "step \($0)" } ?? "the page"), “\(step.title)” ") } label: {
                Text("Ask").padding(.horizontal, 12).frame(minWidth: 92, minHeight: 48, alignment: .trailing).contentShape(.rect)
            }
            .opacity(state.agent == nil ? 0 : 1)
            .disabled(state.agent == nil)
            .accessibilityHidden(state.agent == nil)
            .accessibilityIdentifier("ask-step")
        }
        .font(Theme.text(16, .callout).weight(.medium))
        .foregroundStyle(Theme.ink)
        .buttonStyle(.plain)
        .padding(.horizontal, 8)
    }

    private struct CloseLabel: LabelStyle {
        func makeBody(configuration: Configuration) -> some View {
            HStack(spacing: 10) {
                configuration.icon.font(.system(size: 13, weight: .semibold))
                configuration.title
            }
        }
    }

    private func words(_ shown: Shown, _ step: BuildStep) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(shown.title)
                .font(Theme.title(28, .title))
                .tracking(-0.4)
                .foregroundStyle(Theme.ink)
                .accessibilityAddTraits(.isHeader)
                .accessibilityIdentifier("step-title")
            if !shown.say.isEmpty {
                Text(shown.say).font(Theme.text(18)).lineSpacing(3).foregroundStyle(Theme.inkSoft)
            }
            if step.way == .computer {
                Text("Do this one at your computer.").font(Theme.text(18).weight(.semibold)).foregroundStyle(Theme.ink)
                    .accessibilityIdentifier("at-the-computer")
            }
        }
        .fixedSize(horizontal: false, vertical: true)
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.horizontal, 20)
        .padding(.top, 6)
    }

    @ViewBuilder private func pictures(_ shown: Shown, _ step: BuildStep) -> some View {
        VStack(spacing: 16) {
            if let groups = step.groups, !comparing {
                ForEach(groups, id: \.title) { GroupRow(group: $0, part: part) }
            } else if shown.pictures.count > 2 {
                // What goes where comes first and large, and where its screws go in stands under it.
                picture(shown.pictures[0], shown.title, least: 200)
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 150), spacing: 12, alignment: .top)], spacing: 16) {
                    ForEach(shown.pictures.dropFirst(), id: \.light) { picture($0, shown.title, least: 110) }
                }
            } else {
                ForEach(shown.pictures, id: \.light) { picture($0, shown.title, least: shown.pictures.count > 1 ? 130 : 220) }
            }
            ForEach(step.notes ?? [], id: \.title) { note in
                VStack(alignment: .leading, spacing: 2) {
                    Text(note.title).font(Theme.text(17).weight(.semibold)).foregroundStyle(Theme.ink)
                    Text(note.say).font(Theme.text(17)).lineSpacing(3).foregroundStyle(Theme.inkSoft)
                }
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 4)
            }
        }
    }

    private func picture(_ shot: BuildStep.Shot, _ title: String, least: CGFloat) -> some View {
        VStack(spacing: 4) {
            Button { large = shot } label: {
                StepPicture(shot: shot, part: part)
                    .frame(maxWidth: .infinity, minHeight: least, idealHeight: least, maxHeight: .infinity)
                    .contentShape(.rect)
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Picture: \(shot.label ?? title)")
            .accessibilityHint("Makes it fill the screen")
            if let label = shot.label {
                Text(label).font(Theme.text(15, .subheadline)).foregroundStyle(Theme.inkSoft).multilineTextAlignment(.center)
            }
        }
    }

    @ViewBuilder private func compare(_ step: BuildStep) -> some View {
        if step.compare != nil {
            Button { comparing.toggle() } label: {
                HStack(spacing: 8) {
                    if comparing { Image(systemName: "chevron.left").font(.system(size: 12, weight: .semibold)) }
                    Text(comparing ? "Back to the boards" : "One looks different")
                    if !comparing { Image(systemName: "chevron.right").font(.system(size: 12, weight: .semibold)) }
                }
                .font(Theme.text(17).weight(.medium))
                .foregroundStyle(Theme.inkSoft)
                .frame(maxWidth: .infinity, minHeight: 50)
                .contentShape(.rect)
            }
            .buttonStyle(.plain)
            .accessibilityIdentifier("compare")
        }
    }

    @ViewBuilder private func need(_ shown: Shown) -> some View {
        if let need = shown.need {
            (Text("You need  ").fontWeight(.semibold) + Text(need))
                .font(Theme.text(18))
                .foregroundStyle(Theme.ink)
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, minHeight: 46, alignment: .leading)
                .padding(.horizontal, 20)
                .padding(.top, 10)
                .accessibilityIdentifier("step-need")
        }
    }

    // MARK: The buttons

    private func buttons(_ step: BuildStep, _ at: Int, last: Bool, coded: Bool, high: CGFloat) -> some View {
        // The filled one is for a plain Next. What somebody did at the computer, where this phone can't see it, is said with an outlined one.
        let quiet = step.way != .here && !coded
        return HStack(spacing: 10) {
            Button { bench.go(part, to: at - 1) } label: {
                Text("Back").font(Theme.text(18).weight(.semibold)).frame(width: 104, height: high)
            }
            .buttonStyle(StepButton(filled: false))
            .disabled(at == 0)
            .accessibilityIdentifier("step-back")
            Button { last ? bench.shown = nil : bench.go(part, to: at + 1) } label: {
                Text(last ? "Done" : coded ? "Next" : step.way == .code ? "It's on the board" : quiet ? "I've done it" : step.next)
                    .font(Theme.text(quiet ? 18 : 21, .title3).weight(.semibold))
                    .multilineTextAlignment(.center)
                    .minimumScaleFactor(0.7)
                    .frame(maxWidth: .infinity)
                    .frame(height: high)
            }
            .buttonStyle(StepButton(filled: !quiet))
            .accessibilityIdentifier("step-next")
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 14)
    }

    private struct StepButton: ButtonStyle {
        let filled: Bool
        @Environment(\.isEnabled) private var on

        func makeBody(configuration: Configuration) -> some View {
            configuration.label
                .foregroundStyle(filled ? Theme.ground : on ? Theme.ink : Theme.muted.opacity(0.6))
                .background(filled ? Theme.ink : Theme.ground, in: .rect(cornerRadius: Theme.radius))
                .overlay { if !filled { RoundedRectangle(cornerRadius: Theme.radius).strokeBorder(Theme.panelEdge, lineWidth: 1) } }
                .contentShape(.rect)
                .opacity(configuration.isPressed ? 0.7 : 1)
        }
    }

    // MARK: Before the steps are here

    private var waiting: some View {
        VStack(spacing: 16) {
            HStack {
                Button { bench.shown = nil } label: {
                    Label("Close", systemImage: "xmark").labelStyle(CloseLabel())
                        .font(Theme.text(16, .callout).weight(.medium)).foregroundStyle(Theme.ink)
                        .padding(.horizontal, 20).frame(minHeight: 48).contentShape(.rect)
                }
                .buttonStyle(.plain)
                Spacer()
            }
            Spacer()
            if let trouble = bench.trouble {
                message(trouble)
            } else if state.reach == .connected || state.reach == .connecting {
                ProgressView()
                Text("Getting the steps of \(name)").font(Theme.text()).foregroundStyle(Theme.inkSoft)
            } else {
                message("The steps aren't on this phone yet. They come as soon as \(state.computer?.name ?? "your computer") is in reach.")
            }
            Spacer()
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private func message(_ words: String) -> some View {
        VStack(spacing: 16) {
            Text(words).font(Theme.text()).lineSpacing(3).foregroundStyle(Theme.inkSoft).multilineTextAlignment(.center)
            if let part = state.library?.part(part) {
                Button("Try again") { bench.tryAgain(part) }.buttonStyle(MainButton(fill: Theme.raised, label: Theme.ink)).frame(maxWidth: 220)
            }
        }
        .padding(.horizontal, 32)
    }
}

/// What to get ready before the first step.
private struct GroupRow: View {
    let group: BuildStep.Group
    let part: String

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(group.title).font(Theme.text(20, .title3).weight(.semibold)).foregroundStyle(Theme.ink)
            if let picture = group.picture {
                StepPicture(shot: picture, part: part).frame(maxWidth: .infinity).frame(height: 170)
            }
            // The list of things says the same words with a picture beside each.
            if let things = group.things {
                ForEach(things, id: \.name) { thing in
                    HStack(spacing: 14) {
                        if let picture = thing.picture { StepPicture(shot: picture, part: part).frame(width: 64, height: 48) }
                        Text(thing.count > 1 ? "\(thing.count) × \(thing.name)" : thing.name).font(Theme.text(17)).foregroundStyle(Theme.ink)
                    }
                    .accessibilityElement(children: .combine)
                }
            } else {
                Text(group.say).font(Theme.text(17)).lineSpacing(3).foregroundStyle(Theme.inkSoft)
            }
        }
        .fixedSize(horizontal: false, vertical: true)
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.horizontal, 4)
        .padding(.top, 12)
    }
}

/// A picture of the steps, from this phone or the computer.
private struct StepPicture: View {
    let shot: BuildStep.Shot
    let part: String
    @Environment(AppState.self) private var state
    @Environment(\.colorScheme) private var scheme
    @State private var image: UIImage?

    var body: some View {
        ZStack {
            Color.clear
            if let image { Image(uiImage: image).resizable().scaledToFit() }
        }
        .task(id: "\(scheme == .dark ? shot.dark : shot.light) \(state.reach == .connected)") {
            guard let data = await state.bench.picture(scheme == .dark ? shot.dark : shot.light, of: part), !Task.isCancelled else { return }
            image = UIImage(data: data)
        }
    }
}

extension BuildStep.Shot: Identifiable {
    var id: String { light }
}

private struct LargePicture: View {
    let shot: BuildStep.Shot
    let part: String
    @Environment(\.dismiss) private var dismiss
    @State private var zoom: CGFloat = 1
    @State private var held: CGFloat = 1
    @State private var moved: CGSize = .zero
    @State private var before: CGSize = .zero

    var body: some View {
        StepPicture(shot: shot, part: part)
            .scaleEffect(zoom)
            .offset(moved)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(Theme.ground)
            .contentShape(.rect)
            .gesture(
                MagnifyGesture().onChanged { zoom = min(max(held * $0.magnification, 1), 5) }.onEnded { _ in
                    held = zoom
                    if zoom == 1 { (moved, before) = (.zero, .zero) }
                }
                .simultaneously(with: DragGesture().onChanged { if zoom > 1 { moved = CGSize(width: before.width + $0.translation.width, height: before.height + $0.translation.height) } }.onEnded { _ in before = moved }))
            .onTapGesture { dismiss() }
            .accessibilityAddTraits(.isButton)
            .accessibilityLabel("Close the picture")
            .accessibilityIdentifier("large-picture")
    }
}

/// On top of the library: what somebody is building, and the way back to it.
struct GoOnCard: View {
    let part: Part
    let place: StepPlace?
    let go: () -> Void

    var body: some View {
        VStack(spacing: 14) {
            HStack(spacing: 14) {
                Picture(part: part).frame(width: 84, height: 72)
                VStack(alignment: .leading, spacing: 2) {
                    Text(part.name).font(Theme.text(20, .title3).weight(.semibold)).foregroundStyle(Theme.ink)
                    Text(words).font(Theme.text(16, .callout)).foregroundStyle(Theme.inkSoft).accessibilityIdentifier("go-on-place")
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            .accessibilityElement(children: .combine)
            Button(action: go) {
                Text("Go on building")
                    .font(Theme.text(18).weight(.semibold))
                    .foregroundStyle(Theme.ground)
                    .frame(maxWidth: .infinity, minHeight: 56)
                    .background(Theme.ink, in: .rect(cornerRadius: Theme.radius))
                    .contentShape(.rect)
            }
            .buttonStyle(.plain)
            .accessibilityIdentifier("go-on")
        }
        .padding(16)
        .frame(maxWidth: 560)
        .background(Theme.ground, in: .rect(cornerRadius: Theme.radius))
        .overlay { RoundedRectangle(cornerRadius: Theme.radius).strokeBorder(Theme.panelEdge, lineWidth: 1) }
    }

    private var words: String {
        guard let n = place?.n, let of = place?.of else { return "You're getting things ready" }
        return "You're at step \(n) of \(of)"
    }
}
