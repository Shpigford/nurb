import SwiftUI

/// A part and the conversation that makes it. The part stays in view while you talk: above
/// the words on a phone, and beside them where there is room.
struct PartScreen: View {
    /// The project of the part as it was opened. Empty once that part is gone.
    private let project: String
    /// The part that was opened. Nil for one that was only just asked for, which is found
    /// by its project once the computer has it.
    var id: String?
    /// Asked for in a project a moment ago, so the computer may not have it yet.
    private let begun: Bool
    /// For what is about all of a project and no one part.
    private let whole: Part.Project?
    let pair: () -> Void
    /// The part this screen began with, as the computer last had it.
    @State private var first: Part?
    @Environment(AppState.self) private var state
    @Environment(\.horizontalSizeClass) private var width
    @Environment(\.verticalSizeClass) private var height
    @State private var shape: (blob: String, shape: Solid)?
    @State private var problem: String?
    @State private var findings: [Finding] = []
    @State private var hardware: [HardwareRow] = []
    /// Some of it is cut, ordered or bought, and whether anything is printed at all.
    @State private var mixed = false
    @State private var unprinted = false
    @State private var printSettings: [String] = []
    @State private var steps: [NextStep] = []
    /// The replies whose next steps were already answered, by picking one or by writing.
    @State private var stepsGone: Set<String> = []
    @State private var orbit = Orbit()
    @State private var placed = false
    @State private var text = ""
    @State private var photos: [Photo] = []
    @State private var files = FileDraft()
    @State private var spots: [Spot] = []
    /// The next tap on the part is a place to talk about.
    @State private var pointing = false
    @State private var handoff = Handoff()
    @State private var slicer: String?
    @State private var place = Resting.split
    /// Where the panel was before the keyboard came up.
    @State private var before: Resting?
    @State private var pulled: CGFloat = 0
    @State private var head: CGFloat = 90
    @State private var foot: CGFloat = 72
    @State private var card: CGFloat = 340
    /// Too little height beside the part for more than the card, as over an iPad's keyboard.
    @State private var short = false
    @State private var checking = false
    @State private var asking: Agent?
    @State private var resending: Outgoing?
    @State private var sizing = Sizing()
    /// The size to answer once the person agreed to the agent, and with what.
    @State private var sized: (ask: ChatAsk, given: Sizing.Given)?
    @FocusState private var measuring: Bool
    @State private var taking = false
    @State private var scan: Scan?
    @State private var scanning = false
    @FocusState private var writing: Bool

    /// How much of the screen the conversation takes.
    private enum Resting: Int, CaseIterable {
        case look, split, talk

        var name: String {
            switch self {
            case .look: "Small"
            case .split: "Half"
            case .talk: "Full"
            }
        }
    }

    init(chat: String, id: String? = nil, begun: Bool = false, pair: @escaping () -> Void) {
        (project, self.id, self.begun, whole, self.pair) = (chat, id, begun, nil, pair)
    }

    /// The conversation about a whole project.
    init(about whole: Part.Project, pair: @escaping () -> Void) {
        (project, id, begun, self.whole, self.pair) = (whole.id, whole.id, false, whole, pair)
    }

    /// The project whose conversation this is. A part on its own has one to itself.
    private var chat: String { first?.project.id ?? project }
    private var part: Part? {
        if whole != nil { return nil }
        if let id, let part = state.library?.part(id) { return part }
        return id == nil || named ? state.library?.parts(in: chat).first : nil
    }
    /// The empty part that the first message started went away when its system got a name, and the conversation
    /// is the whole system's now. Without a word in it the project itself is gone.
    private var named: Bool {
        guard whole == nil, let first, first.state == .draft, let library = state.library, library.part(first.id) == nil else { return false }
        return !(conversation?.whole == true && conversation?.rows.isEmpty == true)
    }
    private var talk: Talk { coming || whole != nil ? Talk(chat: chat, part: id) : state.talk(in: chat, about: id) }
    /// Not in the library yet, and never was.
    private var coming: Bool { begun && first == nil }
    private var conversation: Conversation? { state.conversation.flatMap { $0.talk == talk ? $0 : nil } }
    private var busy: Bool { conversation?.busy ?? (part.map(state.works) ?? (!coming && state.working[chat].map { whole == nil || $0.part == nil } == true)) }
    private var agent: Agent? { state.agent == nil ? nil : conversation?.agent ?? state.agent }
    private var unsent: [Outgoing] { state.outbox.messages.filter(talk.has) }
    /// It waits while another part of the project is being made.
    private var waits: Bool { conversation?.now?.elsewhere == true && conversation?.now?.queue.isEmpty == false }
    private var beside: Bool { width == .regular || height == .compact }

    var body: some View {
        Group {
            if id != nil, part == nil, whole == nil, !named, !coming, state.library != nil {
                ContentUnavailableView(
                    "This part is gone", systemImage: "cube", description: Text("It is no longer in the library on your computer."))
            } else {
                screen
            }
        }
        .background(Theme.stage)
        .navigationTitle(whole?.name ?? (named ? part?.project.name ?? "New system" : part?.name ?? "New part"))
        .navigationBarTitleDisplayMode(.inline)
        .toolbarBackground(.hidden, for: .navigationBar)
        .onChange(of: part, initial: true) {
            if let part, first == nil || first?.id == part.id { first = part }
        }
        .onAppear { state.show(talk, part: id) }
        .onChange(of: talk) { was, now in
            // Which one it is can turn out while it is open: the computer was updated, or the part went into an assembly.
            state.hide(was)
            state.show(now, part: id)
        }
        .onChange(of: state.asks?.text, initial: true) {
            // From a step somebody has a question about.
            guard let asks = state.asks, asks.part == id else { return }
            state.asks = nil
            text = text.isEmpty ? asks.text : text + "\n" + asks.text
            writing = true
        }
        .onDisappear { state.hide(talk) }
        .asks($asking) { agent in
            if let sized { answer(sized.ask, sized.given) } else if let message = resending { state.sendAgain(message, to: agent) } else { send(to: agent) }
            (resending, sized) = (nil, nil)
        }
        .sheet(item: $handoff.file) { ShareSheet(file: $0).presentationDetents([.medium, .large]).presentationBackground(Theme.ground) }
        .fullScreenCover(isPresented: $taking) { CameraScreen(photos: $photos) }
        .fullScreenCover(isPresented: $scanning) { ObjectScanScreen(canAttach: state.attaches) { scan = $0 } }
        .picksFiles(files)
    }

    private var screen: some View {
        GeometryReader { space in
            arranged(in: space)
                // Opening or closing an iPhone Duo is a different screen, so the part is framed again.
                .onChange(of: space.fold == nil) { placed = false }
        }
        .toolbar {
            if let part, part.glb != nil, state.ops.contains("part.file") {
                ToolbarItem(placement: .topBarTrailing) { ShareMenu(part: part, slicer: slicer, printed: !unprinted, handoff: handoff, open: openInSlicer) }
            }
            if whole == nil {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Show the whole part", systemImage: "viewfinder") { placed = false }
                        .disabled(shape == nil)
                }
            }
        }
        .onChange(of: part?.glb) { handoff.forget() }
        .onChange(of: text.isEmpty) { if !text.isEmpty, let lastSaid { stepsGone.insert(lastSaid) } }
        .task(id: "\(part?.glb ?? "") \(state.reach)") { await load() }
        .task(id: "\(part?.id ?? "") \(part?.glb ?? "") \(part?.builtAt ?? "") \(part?.checks ?? 0) \(state.reach == .connected)") { await check() }
    }

    @ViewBuilder private func arranged(in space: GeometryProxy) -> some View {
        let fold = space.fold
        if let fold, fold.bent, !fold.upright, fold.frame.minY > 160 {
            // Stood on a table: the part above the fold, and the conversation on the half that lies flat.
            VStack(spacing: 0) {
                stage.frame(height: fold.frame.minY)
                floating
                    .padding(.horizontal, 20)
                    .padding(.top, fold.frame.height)
                    .padding(.bottom, 12)
            }
            .onChange(of: space.size.height - fold.frame.maxY < 480, initial: true) { short = $1 }
        } else if beside {
            // Open like a book, the conversation is the left page and the part the right.
            let book = fold.flatMap { $0.upright && $0.frame.minX > 300 ? $0 : nil }
            HStack(alignment: .top, spacing: 0) {
                floating
                    .frame(width: book.map { $0.frame.minX - 20 } ?? min(380, space.size.width * 0.46))
                    .padding(.leading, 20)
                    .padding(.vertical, 12)
                stage.padding(.leading, book?.frame.width ?? 0)
            }
            .onChange(of: space.size.height < 480, initial: true) { short = $1 }
        } else {
            VStack(spacing: 0) {
                // Gives up all its room while a size is typed, rather than push the card down.
                stage
                    .frame(minHeight: 0, maxHeight: .infinity)
                    .opacity(measuring ? 0 : 1)
                panel
                    .frame(height: tall(in: space.size.height))
                    .background {
                        UnevenRoundedRectangle(topLeadingRadius: 24, topTrailingRadius: 24)
                            .fill(Theme.ground)
                            .stroke(Theme.panelEdge, lineWidth: 1)
                            .ignoresSafeArea(edges: .bottom)
                    }
            }
            .onChange(of: writing || measuring) {
                // Writing needs the room, and gives it back.
                withAnimation(.snappy) {
                    if writing || measuring {
                        before = place
                        place = .talk
                    } else if let was = before {
                        (place, before) = (was, nil)
                    }
                }
            }
        }
    }

    /// The conversation as a card of its own, where it sits beside the part rather than under it.
    private var floating: some View {
        panel
            .background(Theme.ground)
            .clipShape(.rect(cornerRadius: 24))
            .overlay { RoundedRectangle(cornerRadius: 24).strokeBorder(Theme.panelEdge, lineWidth: 1) }
    }

    // MARK: The part

    private var stage: some View {
        ZStack {
            if let shape {
                Stage(shape: shape.shape, blob: shape.blob, name: part?.name ?? "The part", orbit: $orbit, placed: $placed, spots: spots, pointing: pointing) { spot in
                    guard agent != nil else { return }
                    if !spots.contains(spot) { spots.append(spot) }
                    (pointing, checking, writing) = (false, false, true)
                }
                    // A build under way dims the shape it is about to replace.
                    .opacity(part?.state == .building ? 0.45 : 1)
            } else if let whole {
                if !writing { ProjectPictures(project: whole, parts: state.library?.parts(in: whole.id) ?? []).padding(16) }
            } else if let problem {
                Text(problem)
                    .lineSpacing(4)
                    .multilineTextAlignment(.center)
                    .foregroundStyle(Theme.onStageMuted)
                    .padding(32)
            } else if part?.glb != nil {
                ProgressView()
            } else if let part, part.picture != nil {
                VStack(spacing: 8) {
                    Picture(part: part)
                    if !writing {
                        Text("Rough sketch")
                            .font(Theme.text(15, .subheadline))
                            .foregroundStyle(Theme.onStageMuted)
                    }
                }
                .padding(16)
                .accessibilityElement(children: .combine)
                .accessibilityIdentifier("sketch")
            } else if busy, !writing {
                Steps(sizes: conversation?.sizes ?? 0, planned: conversation?.planned ?? false)
            } else {
                Image(systemName: "cube")
                    .font(.system(size: 64, weight: .ultraLight))
                    .foregroundStyle(Theme.onStageMuted)
                    .accessibilityHidden(true)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .overlay(alignment: .bottomTrailing) {
            if shape != nil, agent != nil, beside || (!writing && !measuring) { pointer }
        }
    }

    /// Touching and holding the part does the same, and nobody would guess that.
    private var pointer: some View {
        Button { pointing.toggle() } label: {
            Label(pointing ? "Tap a spot on the part" : "Point at a spot", systemImage: "scope")
                .font(Theme.text(15, .subheadline).weight(.semibold))
                .foregroundStyle(pointing ? Theme.ground : Theme.ink)
                .padding(.horizontal, 16)
                .frame(minHeight: 44)
                .background(pointing ? Theme.ink : Theme.ground.opacity(0.85), in: .capsule)
                .contentShape(.capsule)
        }
        .buttonStyle(.plain)
        .accessibilityHint(pointing ? "Stops pointing" : "Then tap the part where you mean")
        .accessibilityIdentifier("point")
        .padding(.trailing, beside ? 20 : 16)
        .padding(.bottom, beside ? 20 : 12)
    }

    // MARK: The conversation

    private func tall(in space: CGFloat) -> CGFloat {
        let least = min(head + foot, space)
        // The number pad takes more than a third, and the question has to stay in view over it.
        // A spot is worth seeing while it is written about, and a thin strip hides it.
        let talk = measuring ? space : max(space - (spots.isEmpty ? 104 : 230), least)
        // A question without its words is no use, so a size card gets the room it needs.
        let split = needed > 0 ? min(max(space * 0.56, least + card + 32), talk) : max(space * 0.56, least)
        let heights: [Resting: CGFloat] = [.look: least, .split: split, .talk: talk]
        return min(max(heights[place]! - pulled, least), space)
    }

    private var pull: some Gesture {
        DragGesture(minimumDistance: 8, coordinateSpace: .global)
            .onChanged { pulled = $0.translation.height }
            .onEnded { drag in
                let far = drag.predictedEndTranslation.height
                let step = abs(far) > 420 ? 2 : abs(far) > 60 ? 1 : 0
                let next = Resting(rawValue: min(max(place.rawValue + (far < 0 ? step : -step), 0), 2)) ?? place
                withAnimation(.snappy) { (place, pulled) = (next, 0) }
                before = nil
                if next != .talk { (writing, measuring) = (false, false) }
            }
    }

    private var panel: some View {
        VStack(spacing: 0) {
            VStack(spacing: 0) {
                if !beside { grabber }
                if !(measuring && beside && short) { header }
                if !writing, !measuring { under }
            }
            .contentShape(.rect)
            .gesture(pull, isEnabled: !beside)
            .onGeometryChange(for: CGFloat.self, of: \.size.height) { head = $0 }
            VStack(spacing: 0) {
                Theme.line.frame(height: 1)
                if checking, let part {
                    ScrollView { Checks(part: part, findings: findings, hardware: hardware, mixed: mixed, printSettings: printSettings) }
                } else if let conversation {
                    TalkView(
                        conversation: conversation, part: part, edit: edit, again: again,
                        sizing: sizing, sizeFocus: $measuring, answer: answer, photo: photograph,
                        steps: offered, pick: pick)
                    .onPreferenceChange(SizeCardHeight.self) { if $0 > 0 { card = $0 } }
                }
            }
            .frame(minHeight: 0, maxHeight: .infinity, alignment: .top)
            .clipped()
            // The keyboard leaves room for the card or for this, and the card has the field.
            if state.reach == .demo {
                DemoBar(pair: pair)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 8)
                    .onGeometryChange(for: CGFloat.self, of: \.size.height) { foot = $0 }
            } else if agent != nil, !measuring || (beside && !short) {
                VStack(spacing: 6) {
                    if state.reach != .connected, state.reach != .connecting {
                        Text("\(state.reach == .away ? "Can't reach \(state.computer?.name ?? "your computer")" : state.reach.words). What you write waits here.")
                            .font(Theme.text(14, .footnote))
                            .foregroundStyle(Theme.muted)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(.horizontal, 12)
                            .accessibilityIdentifier("out-of-reach")
                    }
                    Composer(
                        placeholder: whole != nil && !busy ? "Ask for a change to all parts" : busy ? "Add something for \(Agent.speaker)" : part == nil || part?.state == .draft ? "Say more about it" : "Ask for a change",
                        text: $text, photos: $photos, files: files, spots: $spots, scan: $scan, scanning: $scanning, focus: $writing,
                        stop: conversation?.busy == true ? { state.stop(chat) } : nil, taking: $taking, send: submit)
                }
                .padding(.horizontal, 12)
                .padding(.vertical, 8)
                .onGeometryChange(for: CGFloat.self, of: \.size.height) { foot = $0 }
            }
        }
    }

    private var grabber: some View {
        Capsule()
            .fill(Theme.panelEdge)
            .frame(width: 36, height: 5)
            .padding(.top, 8)
            .frame(maxWidth: .infinity)
            .accessibilityElement()
            .accessibilityLabel("Conversation size")
            .accessibilityValue(place.name)
            .accessibilityAdjustableAction { way in
                withAnimation(.snappy) { place = Resting(rawValue: place.rawValue + (way == .increment ? 1 : -1)) ?? place }
            }
            .accessibilityIdentifier("grabber")
    }

    private var headline: String {
        if needed > 0 { return needed == 1 ? "\(Agent.speaker) needs a size" : "\(Agent.speaker) needs \(needed) sizes" }
        if let whole, !waits { return busy ? "\(Agent.speaker) is working on \(whole.name)" : "Project chat" }
        if busy { return part?.glb == nil ? "\(Agent.speaker) is designing this" : "\(Agent.speaker) is working on this" }
        if waits, part?.glb == nil { return state.turn(of: talk.part, in: chat) ?? "Waits for its turn" }
        if let part { return mixed && part.state == .built && part.verdict != .fail ? "Ready to make" : part.headline }
        return unsent.isEmpty ? "Not made yet" : "Not sent yet"
    }

    /// Sizes the person has to give before anything goes on.
    private var needed: Int { busy ? 0 : conversation?.missing ?? 0 }
    private var mark: Color? { busy || needed > 0 ? Theme.accent : part?.mark }

    private var header: some View {
        Button {
            withAnimation(.snappy) {
                checking.toggle()
                if checking, place == .look { place = .split }
            }
            writing = false
        } label: {
            HStack(spacing: 12) {
                VStack(alignment: .leading, spacing: 4) {
                    HStack(alignment: .firstTextBaseline, spacing: 8) {
                        if let mark {
                            Circle().fill(mark).frame(width: 10, height: 10).alignmentGuide(.firstTextBaseline) { $0[.bottom] + 3 }
                        }
                        Text(headline)
                            .font(Theme.title(22, .title2))
                            .tracking(-0.3)
                            .foregroundStyle(Theme.ink)
                            .multilineTextAlignment(.leading)
                            .accessibilityIdentifier("headline")
                    }
                    if whole != nil, !busy, needed == 0 {
                        Text("About all parts of this project")
                            .font(Theme.text(15, .subheadline))
                            .foregroundStyle(Theme.inkSoft)
                            .multilineTextAlignment(.leading)
                    } else if busy, part?.glb == nil {
                        Text(state.alerting ? "You can close the app. Your \(UIDevice.current.model) tells you when it's ready." : "It can take several minutes. You can close the app.")
                            .font(Theme.text(15, .subheadline))
                            .foregroundStyle(Theme.inkSoft)
                            .multilineTextAlignment(.leading)
                    } else if measuring, !beside {
                        // The card needs the line more than this does.
                        EmptyView()
                    } else if needed > 0, part?.size == nil {
                        Text(needed == 1 ? "Measure it, or let \(Agent.speaker) guess." : "Measure them, or let \(Agent.speaker) guess.")
                            .font(Theme.text(15, .subheadline))
                            .foregroundStyle(Theme.inkSoft)
                            .multilineTextAlignment(.leading)
                    } else if let size = part?.size {
                        Text(size).font(Theme.measure(14, .subheadline)).foregroundStyle(Theme.inkSoft)
                            .accessibilityIdentifier("size")
                        if let needs = part?.needs, !busy {
                            Text(needs)
                                .font(Theme.text(15, .subheadline))
                                .foregroundStyle(Theme.inkSoft)
                                .multilineTextAlignment(.leading)
                                .accessibilityIdentifier("needs")
                        }
                    }
                }
                .fixedSize(horizontal: false, vertical: true)
                Spacer(minLength: 0)
                if part?.built != nil {
                    Image(systemName: "chevron.down")
                        .font(.system(size: 14, weight: .semibold))
                        .foregroundStyle(Theme.muted)
                        .rotationEffect(.degrees(checking ? 180 : 0))
                        .accessibilityHidden(true)
                }
            }
            .padding(.horizontal, 20)
            .padding(.vertical, 14)
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
        // Not `disabled`, which would dim the words.
        .allowsHitTesting(part?.built != nil)
        .accessibilityHint(part?.built == nil ? "" : checking ? "Shows the conversation" : "Shows what was checked")
        .accessibilityIdentifier("checks")
    }

    /// What to do next. The way to the steps is always here and always first.
    @ViewBuilder private var under: some View {
        let offer = busy && state.alertable && Alerts.shared.answer == .unasked && Alerts.shared.token != nil
        let ready = !busy && needed == 0 && part?.state == .built && part?.verdict != .fail && state.reach == .connected
        let sends = (ready && slicer != nil) || handoff.now != .idle
        let way = part.flatMap { state.assembling($0, busy: busy || needed > 0) }
        if way != nil || offer || sends {
            VStack(spacing: 10) {
                if let way { AssembleButton(way: way) { state.bench.open(way.whole) } }
                if offer {
                    TellMe()
                } else if sends {
                    HandoffRow(handoff: handoff, slicer: ready ? slicer : nil, computer: state.computer?.name ?? "your computer", open: openInSlicer)
                }
            }
            .fixedSize(horizontal: false, vertical: true)
            .padding(.horizontal, 20)
            .padding(.bottom, 14)
        }
    }

    private func openInSlicer() {
        guard let part, let slicer else { return }
        let computer = state.computer?.name ?? "your computer"
        handoff.run("Opening in \(slicer)") {
            _ = try await state.openOnComputer(part)
            return "Open on \(computer). Start the print from there."
        }
    }

    // MARK: Next steps

    private var lastSaid: String? { conversation?.lastSaid?.id }
    /// The steps this phone can do now, until the person writes or picks one.
    private var offered: [NextStep] {
        guard state.reach == .connected, agent != nil, text.isEmpty, photos.isEmpty, spots.isEmpty, scan == nil,
            let lastSaid, !stepsGone.contains(lastSaid) else { return [] }
        return steps.filter { $0.say != nil || ($0.id == "print_file" && state.ops.contains("part.file")) }
    }

    private func pick(_ step: NextStep) {
        if let lastSaid { stepsGone.insert(lastSaid) }
        if let say = step.say {
            text = say
            submit()
        } else if let part {
            handoff.run("Getting the file from \(state.computer?.name ?? "your computer")") {
                handoff.file = SharedFile(url: try await state.file(of: part))
                return nil
            }
        }
    }

    // MARK: Writing

    private func submit() {
        guard let agent else { return }
        (resending, sized) = (nil, nil)
        guard !state.mayAsk(agent) else { return send(to: agent) }
        // A field that has the keyboard gets it back when the sheet goes, after the sending.
        writing = false
        asking = agent
    }

    /// To the agent the person said yes to, which the computer may have changed since.
    private func send(to agent: Agent) {
        let taken = files.take()
        let words = Spot.join(spots, text.trimmingCharacters(in: .whitespacesAndNewlines))
        if let whole {
            state.send(toAll: whole.id, words, photos: photos, files: taken, scan: scan, to: agent)
        } else if named, talk.part == chat {
            state.send(toAll: chat, words, photos: photos, files: taken, scan: scan, to: agent)
        } else if coming, let id {
            state.begin(id, in: chat, words, photos: photos, files: taken, scan: scan, to: agent)
        } else {
            state.send(words, photos: photos, files: taken, scan: scan, to: agent, chat: chat, part: named ? nil : part)
        }
        (text, photos, spots, scan, checking, writing) = ("", [], [], nil, false, false)
    }

    private func again(_ message: Outgoing) {
        guard let agent else { return }
        sized = nil
        guard state.mayAsk(agent) else {
            (resending, asking) = (message, agent)
            return
        }
        state.sendAgain(message, to: agent)
    }

    private func answer(_ ask: ChatAsk, _ given: Sizing.Given) {
        guard let agent else { return }
        resending = nil
        guard state.mayAsk(agent) else {
            (sized, asking) = ((ask, given), agent)
            return
        }
        Task {
            if await sizing.send(given, with: { size, id in
                try await state.answer(ask, size: size, unit: sizing.unit(for: ask), how: sizing.how, skip: given == .skip, id: id, to: agent, talk: talk, part: named ? nil : part)
            }), conversation?.missing == 0 { measuring = false }
        }
    }

    /// A photo in place of a size is an ordinary message, with its first words written.
    private func photograph(_ ask: ChatAsk) {
        if text.isEmpty { text = "I can't measure the \(ask.name.lowercased()). Here is a photo." }
        (measuring, taking) = (false, true)
    }

    /// Back into the composer, ahead of anything written since.
    private func edit(_ message: Outgoing) {
        Task {
            guard let message = await state.take(message) else { return }
            photos = message.photos.compactMap(state.outbox.photo) + photos
            let refs = message.files ?? []
            files.prepend(refs.filter { $0.role == nil }.compactMap(state.outbox.file))
            if let back = state.outbox.draftScan(message) { scan = back }
            let (back, words) = Spot.split(message.text)
            spots = back + spots.filter { !back.contains($0) }
            text = [words, text].filter { !$0.isEmpty }.joined(separator: "\n")
            state.outbox.remove(message.id)
            writing = true
        }
    }

    // MARK: Reading

    private func load() async {
        guard let blob = part?.glb else {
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

    private func check() async {
        guard let part else { return }
        if part.checks == 0 { findings = [] }
        if part.state != .built { (hardware, printSettings) = ([], []) }
        if part.state != .built, part.state != .failed { steps = [] }
        guard part.state == .built || part.state == .failed || part.checks > 0, let detail = try? await state.detail(of: part), !Task.isCancelled else { return }
        (findings, hardware) = (detail.findings.filter { $0.severity == "fail" }, detail.hardware ?? [])
        (mixed, unprinted) = (detail.mixed, detail.unprinted)
        slicer = state.ops.contains("part.open") && !unprinted ? detail.slicer : nil
        printSettings = part.state == .built ? detail.printSettings ?? [] : []
        steps = detail.nextSteps ?? []
    }
}

/// What has really happened on the way to a first version, read from what the agent wrote
/// down. There is no bar, because nobody knows how far along it is.
private struct Steps: View {
    let sizes: Int
    let planned: Bool

    var body: some View {
        let current = planned ? 3 : sizes > 0 ? 1 : 0
        let names = ["Thinking it through", sizes > 0 ? "Noting the sizes, \(sizes) so far" : "Noting the sizes", "Pinning the plan", "Building the first version"]
        VStack(alignment: .leading, spacing: 14) {
            ForEach(Array(names.enumerated()), id: \.offset) { at, name in
                HStack(spacing: 12) {
                    Group {
                        if at < current {
                            Image(systemName: "checkmark").font(.system(size: 11, weight: .bold)).foregroundStyle(.white)
                                .frame(width: 22, height: 22).background(Theme.pass, in: .circle)
                        } else if at == current {
                            Circle().fill(Theme.ground).strokeBorder(Theme.accent, lineWidth: 5).frame(width: 22, height: 22)
                        } else {
                            Circle().strokeBorder(Theme.panelEdge, lineWidth: 2).frame(width: 22, height: 22)
                        }
                    }
                    Text(name)
                        .fontWeight(at == current ? .semibold : .regular)
                        .foregroundStyle(at == current ? Theme.ink : Theme.onStageMuted)
                }
                .accessibilityElement(children: .combine)
                .accessibilityValue(at < current ? "Done" : at == current ? "Now" : "Not yet")
            }
        }
        .padding(16)
        .accessibilityIdentifier("steps")
    }
}

/// What to fix before printing, and what is inside an assembly.
private struct Checks: View {
    let part: Part
    let findings: [Finding]
    let hardware: [HardwareRow]
    let mixed: Bool
    var printSettings: [String] = []
    @Environment(AppState.self) private var state

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            if findings.isEmpty, part.state == .built {
                Text(mixed ? "Nothing to fix." : "Nothing to fix before printing.").font(Theme.text(16, .callout)).foregroundStyle(Theme.inkSoft).padding(.top, 16)
            }
            if !findings.isEmpty {
                VStack(alignment: .leading, spacing: 0) {
                    ForEach(Array(findings.enumerated()), id: \.offset) { at, finding in
                        row(line: at > 0) {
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
                            row(line: true) {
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
            if !hardware.isEmpty {
                VStack(alignment: .leading, spacing: 0) {
                    Text(mixed ? "What you'll need" : "Hardware").font(Theme.text(14, .footnote).weight(.semibold)).foregroundStyle(Theme.muted).padding(.bottom, 4)
                    if mixed {
                        ForEach(HardwareRow.Way.allCases, id: \.self) { way in
                            let rows = hardware.filter { $0.way == way }
                            if !rows.isEmpty {
                                Text(way.rawValue).font(Theme.text(16, .callout).weight(.semibold)).foregroundStyle(Theme.ink).padding(.top, 12).padding(.bottom, 8)
                                    .accessibilityAddTraits(.isHeader)
                                needs(rows, dots: false)
                            }
                        }
                    } else {
                        needs(hardware, dots: true)
                    }
                }
                .accessibilityIdentifier("hardware")
            }
            if !printSettings.isEmpty {
                VStack(alignment: .leading, spacing: 0) {
                    Text("Slicer settings").font(Theme.text(14, .footnote).weight(.semibold)).foregroundStyle(Theme.muted).padding(.bottom, 4)
                    ForEach(printSettings, id: \.self) { line in
                        row(line: true) {
                            Text(line).font(Theme.text(16, .callout)).foregroundStyle(Theme.ink)
                        }
                    }
                }
                .accessibilityIdentifier("print-settings")
            }
            if let built = part.built {
                TimelineView(.everyMinute) { _ in
                    Text(Date.now.timeIntervalSince(built) < 60 ? "Built just now" : "Built \(built.formatted(.relative(presentation: .numeric, unitsStyle: .wide)))")
                        .font(Theme.text(14, .footnote))
                        .foregroundStyle(Theme.muted)
                }
            }
        }
        .padding(.horizontal, 20)
        .padding(.bottom, 16)
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    /// A dot is a screw or an insert in its metal's color, which a panel is not.
    private func needs(_ rows: [HardwareRow], dots: Bool) -> some View {
        ForEach(rows, id: \.self) { item in
            row(line: true) {
                HStack(alignment: .top, spacing: 12) {
                    if dots {
                        Circle().fill(Color(UIColor(hex: item.kind == "insert" ? 0x9a6f22 : 0x3f444c))).frame(width: 8, height: 8).padding(.top, 7)
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        Text(item.name).font(Theme.text(16, .callout)).foregroundStyle(Theme.ink)
                        if let note = item.note {
                            Text(note).font(Theme.text(14, .footnote)).foregroundStyle(Theme.muted)
                        }
                    }
                    Spacer()
                    Text("× \(item.count)").font(Theme.text(16, .callout)).monospacedDigit().foregroundStyle(Theme.inkSoft)
                }
            }
            .accessibilityElement(children: .combine)
        }
    }

    private func row(line: Bool, @ViewBuilder _ content: () -> some View) -> some View {
        content()
            .padding(.vertical, 12)
            .frame(maxWidth: .infinity, alignment: .leading)
            .overlay(alignment: .top) { if line { Theme.line.frame(height: 1) } }
            .contentShape(.rect)
    }
}
