import SwiftUI

/// Where a tap leads. Ids rather than parts, so a rebuild shows up on the open screen.
enum Place: Hashable {
    case part(String)
    case project(Part.Project)
    /// A part just asked for, by the project the computer will make for it.
    case new(String)
    /// The same inside a project, by its id and the one this phone gave the part.
    case begun(String, String)
    /// The conversation about all of a project.
    case talk(Part.Project)
    #if THINGS
        /// The messages of something that sends them here.
        case thing(String)
    #endif
}

struct LibraryScreen: View {
    let pair: () -> Void
    /// Closes the demo, when this is one.
    var leave: () -> Void = {}
    @Environment(AppState.self) private var state
    @State private var path: [Place] = []
    @State private var showingComputer = false
    #if THINGS
        /// The thing on the sheet that asks about its messages, and the one whose message was tapped.
        @State private var askingThing: Thing?
        @State private var tappedThing: String?
    #endif
    @State private var text = ""
    @State private var photos: [Photo] = []
    @State private var files = FileDraft()
    @State private var asking: Agent?
    @State private var taking = false
    @State private var scan: Scan?
    @State private var scanning = false
    @FocusState private var writing: Bool

    var body: some View {
        NavigationStack(path: $path) {
            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    header
                    ReachNote(pair: pair)
                    #if THINGS
                    ForEach(state.things.active, id: \.thing) { yes in
                        NavigationLink(value: Place.thing(yes.thing)) { ThingRow(yes: yes) }.buttonStyle(.plain)
                    }
                    #endif
                    ForEach(state.printers) { printer in
                        if let status = printer.status { PrinterRow(name: printer.name, status: status) }
                    }
                    ForEach(state.bench.jobs.filter { $0.place?.begun == true }) { job in
                        if let part = state.library?.part(job.part) { GoOnCard(part: part, place: job.place) { state.bench.open(part) } }
                    }
                    content
                }
                .padding(.horizontal, 16)
                .padding(.bottom, 24)
            }
            .background(Theme.stage)
            .refreshable { state.refresh() }
            .scrollDismissesKeyboard(.interactively)
            .safeAreaInset(edge: .bottom, spacing: 0) { composer }
            .toolbar(.hidden, for: .navigationBar)
            .navigationTitle("Parts")
            .navigationDestination(for: Place.self) { place in
                switch place {
                case .part(let id): PartScreen(chat: state.library?.part(id)?.project.id ?? "", id: id, pair: pair)
                case .new(let chat): PartScreen(chat: chat, pair: pair)
                case .begun(let chat, let part): PartScreen(chat: chat, id: part, begun: true, pair: pair)
                case .talk(let project): PartScreen(about: project, pair: pair)
                case .project(let project): ProjectScreen(project: project, pair: pair) { path.append($0) }
                #if THINGS
                case .thing(let id): ThingScreen(id: id)
                #endif
                }
            }
        }
        .onChange(of: Alerts.shared.tapped, initial: true) { follow() }
        .onChange(of: state.brought, initial: true) { receive() }
        // A part made a moment ago is known here only once the library was read again.
        .onChange(of: state.library) { follow() }
        .task(id: Alerts.shared.tapped) {
            guard Alerts.shared.tapped != nil, (try? await Task.sleep(for: .seconds(30))) != nil else { return }
            Alerts.shared.tapped = nil
        }
        #if THINGS
        .sheet(isPresented: $showingComputer, onDismiss: { tappedThing = nil }) { ComputerSheet(pair: pair, thing: tappedThing) }
        .sheet(item: question) { thing in ThingSheet(thing: thing) { askingThing = nil } }
        .task(id: thingToAsk) {
            // One sheet goes before the next one comes.
            if let askingThing, askingThing != thingToAsk { self.askingThing = nil }
            guard thingToAsk != nil, (try? await Task.sleep(for: .seconds(0.8))) != nil else { return }
            askingThing = thingToAsk
        }
        #else
        .sheet(isPresented: $showingComputer) { ComputerSheet(pair: pair) }
        #endif
        .asks($asking, then: send)
        .fullScreenCover(item: building) { job in
            StepScreen(part: job.id) { words in
                state.asks = (job.id, words)
                state.bench.shown = nil
                if path.last != .part(job.id) { path = [.part(job.id)] }
            }
        }
        .fullScreenCover(isPresented: $taking) { CameraScreen(photos: $photos) }
        .fullScreenCover(isPresented: $scanning) { ObjectScanScreen(canAttach: state.attaches) { scan = $0 } }
        .picksFiles(files)
    }

    @ViewBuilder private var composer: some View {
        if state.reach == .demo {
            DemoBar(fill: Theme.ground, pair: pair)
                .overlay { RoundedRectangle(cornerRadius: 16).strokeBorder(Theme.panelEdge, lineWidth: 1) }
                .frame(maxWidth: 560)
                .padding(.horizontal, 12)
                .padding(.vertical, 8)
                .frame(maxWidth: .infinity)
        } else if let agent = state.agent, state.reach != .refused {
            Composer(
                placeholder: "What do you want to make?", text: $text, photos: $photos, files: files, scan: $scan, scanning: $scanning,
                focus: $writing, taking: $taking
            ) {
                if state.mayAsk(agent) { send(to: agent) } else { asking = agent }
            }
            .overTheGrid()
        }
    }

    private struct Building: Identifiable { let id: String }

    /// The part whose steps are open, from here or from its own page.
    private var building: Binding<Building?> {
        let now = state.bench.shown
        return Binding(get: { now.map(Building.init) }, set: { if $0 == nil { state.bench.shown = nil } })
    }

    #if THINGS
    /// What to ask about, while nothing else is going on here.
    private var thingToAsk: Thing? {
        let free = path.isEmpty && state.bench.shown == nil && !writing && !showingComputer && !taking && !scanning && asking == nil && !files.picking && Alerts.shared.tapped == nil
        return free ? state.askingThing : nil
    }

    private var question: Binding<Thing?> {
        // Read here, because SwiftUI doesn't notice a state that only a binding's closure reads.
        let now = askingThing
        return Binding(get: { now }, set: { if $0 == nil { putOff() } })
    }

    /// Swiping the question away is a "Not now".
    private func putOff() {
        if let askingThing { state.decline(askingThing) }
        askingThing = nil
    }
    #endif

    private func follow() {
        switch Alerts.shared.tapped {
        #if THINGS
            case .thing(let id):
                Alerts.shared.tapped = nil
                files.picking = false
                (taking, asking, scanning, writing, askingThing) = (false, nil, false, false, nil)
                // One this phone has no yes for leads to the library, where the question is.
                guard state.things.yes(to: id) != nil else { return }
                (tappedThing, showingComputer) = (id, true)
                return
        #endif
        case .library:
            path = []
            state.bench.shown = nil
            writing = false
            scanning = false
        case .part(let ref):
            guard let place = state.place(of: ref, from: path.last) else { return }
            state.bench.shown = nil
            if path.last != place { path = [place] }
        case nil: return
        }
        Alerts.shared.tapped = nil
        files.picking = false
        (showingComputer, taking, asking) = (false, false, nil)
    }

    /// Photos shared from another app start a new part here, with the person's words still to come.
    private func receive() {
        guard !state.brought.isEmpty, state.reach != .demo else { return }
        photos += state.brought
        state.brought = []
        files.picking = false
        (showingComputer, taking, scanning) = (false, false, false)
        #if THINGS
            askingThing = nil
        #endif
        path = []
        writing = true
    }

    /// To the agent the person said yes to, which the computer may have changed since.
    private func send(to agent: Agent) {
        let chat = String.newID()
        let taken = files.take()
        state.send(
            text.trimmingCharacters(in: .whitespacesAndNewlines), photos: photos, files: taken, scan: scan, to: agent, chat: chat, part: nil)
        (text, photos, scan, writing) = ("", [], nil, false)
        path.append(.new(chat))
    }

    /// Parts asked for here that the computer does not have yet, newest first.
    private var asked: [Outgoing] {
        let known = Set(state.library?.parts.map(\.project.id) ?? [])
        var seen = known
        return state.outbox.messages.filter { $0.new && !$0.begins && seen.insert($0.chat).inserted }.reversed()
    }

    private var header: some View {
        ViewThatFits(in: .horizontal) {
            HStack { title; Spacer(minLength: 12); corner }
            VStack(alignment: .leading, spacing: 8) { title; corner }
        }
        .padding(.top, 6)
    }

    private var title: some View {
        Text("Parts")
            .font(Theme.title(32, .largeTitle))
            .tracking(-0.6)
            .foregroundStyle(Theme.ink)
            .accessibilityAddTraits(.isHeader)
    }

    @ViewBuilder private var corner: some View {
        if state.reach == .demo {
            Button(action: leave) {
                Text("Leave the demo")
                    .font(Theme.text(15, .subheadline).weight(.medium))
                    .foregroundStyle(Theme.ink)
                    .padding(.horizontal, 14)
                    .frame(minHeight: 44)
                    .background(Theme.ground.opacity(0.7), in: .capsule)
            }
            .accessibilityIdentifier("leave-demo")
        } else {
            computer
        }
    }

    private var computer: some View {
        Button { showingComputer = true } label: {
            HStack(spacing: 8) {
                Circle().fill(state.reach.color).frame(width: 8, height: 8)
                Text(state.computer?.name ?? "")
                    .font(Theme.text(15, .subheadline).weight(.medium))
                    .lineLimit(1)
            }
            .foregroundStyle(Theme.ink)
            .padding(.horizontal, 14)
            .frame(minHeight: 44)
            .background(Theme.ground.opacity(0.7), in: .capsule)
        }
        .accessibilityLabel("\(state.computer?.name ?? "Your computer"), \(state.reach.words)")
        .accessibilityIdentifier("computer")
    }

    @ViewBuilder private var content: some View {
        if state.reach == .demo {
            Text("Open a part to turn it around and read the conversation that made it.")
                .lineSpacing(4)
                .foregroundStyle(Theme.onStageMuted)
                .padding(.bottom, 6)
        }
        if let library = state.library {
            if library.cards.isEmpty, asked.isEmpty {
                Text(
                    state.agent != nil
                        ? "No parts yet. Say what you need below, and \(Agent.speaker) makes it on \(state.computer?.name ?? "your computer")."
                        : "No parts yet. Make one in nurb on \(state.computer?.name ?? "your computer") and it shows up here.")
                    .lineSpacing(4)
                    .foregroundStyle(Theme.onStageMuted)
                    .padding(.top, 8)
            } else {
                CardGrid(cards: library.cards, asked: asked, going: Set(state.bench.jobs.filter { $0.place?.begun == true }.map(\.part)))
            }
        } else if state.reach == .connecting || state.reach == .connected {
            ProgressView("Reading your parts")
                .frame(maxWidth: .infinity)
                .padding(.top, 120)
        }
    }
}

struct ProjectScreen: View {
    let project: Part.Project
    let pair: () -> Void
    let open: (Place) -> Void
    @Environment(AppState.self) private var state
    @State private var text = ""
    @State private var photos: [Photo] = []
    @State private var files = FileDraft()
    @State private var asking: Agent?
    @State private var taking = false
    @State private var scan: Scan?
    @State private var scanning = false
    @FocusState private var writing: Bool

    private var parts: [Part] { state.library?.parts(in: project.id) ?? [] }
    /// Parts asked for in this project that the computer does not have yet, newest first.
    private var asked: [Outgoing] {
        var seen = Set(state.library?.parts.map(\.id) ?? [])
        return state.outbox.messages.filter { $0.begins && $0.chat == project.id && seen.insert($0.part ?? "").inserted }.reversed()
    }
    private var computer: String { state.computer?.name ?? "your computer" }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                ReachNote(pair: pair)
                // An older computer mixes it into the conversation of every part.
                if state.library?.face(of: project.id)?.new != nil {
                    NavigationLink(value: Place.talk(project)) { ProjectTalkRow(project: project) }.buttonStyle(.plain)
                }
                if parts.isEmpty, asked.isEmpty {
                    Text("This project has no parts now.").foregroundStyle(Theme.onStageMuted)
                } else {
                    CardGrid(cards: parts.map(Library.Card.part), asked: asked)
                }
            }
            .padding(.horizontal, 16)
            .padding(.top, 12)
            .padding(.bottom, 24)
        }
        .background(Theme.stage)
        .scrollDismissesKeyboard(.interactively)
        .safeAreaInset(edge: .bottom, spacing: 0) { bottom }
        .navigationTitle(project.name)
        .navigationBarTitleDisplayMode(.inline)
        .asks($asking, then: send)
        .fullScreenCover(isPresented: $taking) { CameraScreen(photos: $photos) }
        .fullScreenCover(isPresented: $scanning) { ObjectScanScreen(canAttach: state.attaches) { scan = $0 } }
        .picksFiles(files)
    }

    @ViewBuilder private var bottom: some View {
        if let agent = state.agent, state.reach != .refused, state.reach != .demo {
            switch state.library?.face(of: project.id)?.new {
            case .yes:
                Composer(
                    // A longer name would take a second line.
                    placeholder: project.name.count > 16 ? "Make a part for this project" : "Make a part for \(project.name)",
                    text: $text, photos: $photos, files: files, scan: $scan, scanning: $scanning, focus: $writing, taking: $taking
                ) {
                    if state.mayAsk(agent) { send(to: agent) } else { asking = agent }
                }
                .overTheGrid()
            case .trust:
                note("Somebody else made \(project.name). Open it in nurb on \(computer) and press Trust and build. Then you can make parts for it here.")
            case nil where state.fresh && !parts.isEmpty:
                note("To make a part for \(project.name) from here, update nurb on \(computer).")
            case nil: EmptyView()
            }
        }
    }

    /// What has to happen on the computer first, in the place of the message box.
    private func note(_ words: String) -> some View {
        Text(words)
            .font(Theme.text(15, .subheadline))
            .lineSpacing(3)
            .foregroundStyle(Theme.inkSoft)
            .padding(16)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Theme.ground, in: .rect(cornerRadius: 16))
            .overlay { RoundedRectangle(cornerRadius: 16).strokeBorder(Theme.panelEdge, lineWidth: 1) }
            .overTheGrid()
            .accessibilityIdentifier("no-new-part")
    }

    /// To the agent the person said yes to, which the computer may have changed since.
    private func send(to agent: Agent) {
        let part = String.newID()
        let taken = files.take()
        state.begin(part, in: project.id, text.trimmingCharacters(in: .whitespacesAndNewlines), photos: photos, files: taken, scan: scan, to: agent)
        (text, photos, scan, writing) = ("", [], nil, false)
        open(.begun(project.id, part))
    }
}

/// The way to the conversation about all of a project, in the style of the library's other rows.
private struct ProjectTalkRow: View {
    let project: Part.Project
    @Environment(AppState.self) private var state

    private var works: Bool { state.working[project.id].map { $0.part == nil } == true }

    var body: some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 4) {
                Text("Project chat").font(Theme.title(16, .body)).foregroundStyle(Theme.ink)
                if works { AtWork() } else { Text("Ask for a change to all parts").font(Theme.text(14, .subheadline)).foregroundStyle(Theme.inkSoft) }
            }
            .multilineTextAlignment(.leading)
            Spacer(minLength: 0)
            Image(systemName: "chevron.right").font(.footnote.weight(.semibold)).foregroundStyle(Theme.muted)
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 12)
        .background(Theme.ground, in: .rect(cornerRadius: 16))
        .contentShape(.rect)
        .accessibilityElement(children: .combine)
        .accessibilityIdentifier("project-chat")
    }
}

private extension View {
    /// At the bottom of the library or a project, where the cards go by under it.
    func overTheGrid() -> some View {
        frame(maxWidth: 560)
            .padding(.horizontal, 12)
            .padding(.top, 20)
            .padding(.bottom, 8)
            .frame(maxWidth: .infinity)
            .background {
                LinearGradient(stops: [.init(color: Theme.stage.opacity(0), location: 0), .init(color: Theme.stage, location: 0.3)], startPoint: .top, endPoint: .bottom)
                    .ignoresSafeArea(edges: .bottom)
            }
    }
}

struct CardGrid: View {
    let cards: [Library.Card]
    var asked: [Outgoing] = []
    /// The ones somebody is building, which have a card of their own above.
    var going: Set<String> = []
    @Environment(\.horizontalSizeClass) private var width
    @Environment(\.dynamicTypeSize) private var type
    @State private var fold: Fold?
    @State private var room: CGFloat = 0

    var body: some View {
        grid(columns)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background { GeometryReader { space in Color.clear.onChange(of: space.fold, initial: true) { fold = $1 } } }
            .onGeometryChange(for: CGFloat.self, of: \.size.width) { room = $0 }
    }

    private var columns: [GridItem] {
        // Each page of an open iPhone Duo is about a phone wide, so it takes a phone's columns,
        // and the fold falls between two cards rather than through one.
        if let fold, fold.upright, fold.frame.minX > 0, fold.frame.maxX < room {
            let page = min(fold.frame.minX, room - fold.frame.maxX)
            let least: CGFloat = type.isAccessibilitySize ? 280 : 150
            let across = max(1, Int((page + 12) / (least + 12)))
            let card = (page - CGFloat(across - 1) * 12) / CGFloat(across)
            let gutter = fold.frame.maxX - CGFloat(across) * card - CGFloat(across - 1) * 12
            return (0..<across * 2).map { GridItem(.fixed(card), spacing: $0 == across - 1 ? gutter : 12, alignment: .top) }
        }
        // Two across on a phone, and about four on an iPad. One when the words are large.
        let least: CGFloat = type.isAccessibilitySize ? 280 : width == .compact ? 150 : 230
        return [GridItem(.adaptive(minimum: least, maximum: 420), spacing: width == .compact ? 12 : 16, alignment: .top)]
    }

    private func grid(_ columns: [GridItem]) -> some View {
        LazyVGrid(columns: columns, spacing: 20) {
            ForEach(asked) { message in NavigationLink(value: message.begins ? Place.begun(message.chat, message.part ?? "") : .new(message.chat)) { AskedCard(message: message) } }
            ForEach(cards) { card in
                switch card {
                case .part(let part):
                    VStack(spacing: 8) {
                        NavigationLink(value: Place.part(part.id)) { PartCard(part: part) }
                        if !going.contains(part.id) { CardSteps(part: part) }
                    }
                case .project(let project, let parts):
                    // Which one it means is clear only when there is one.
                    let whole = parts.filter { $0.assembles == true }
                    VStack(spacing: 8) {
                        NavigationLink(value: Place.project(project)) { ProjectCard(project: project, parts: parts) }
                        if whole.count == 1, !going.contains(whole[0].id) { CardSteps(part: whole[0]) }
                    }
                }
            }
        }
        .buttonStyle(.plain)
    }
}

/// Straight to the steps from a card. While they can't come it leads to the part, which says why.
private struct CardSteps: View {
    let part: Part
    @Environment(AppState.self) private var state

    var body: some View {
        if let way = state.assembling(part) {
            Group {
                if way.look == .off {
                    NavigationLink(value: Place.part(part.id)) { label }
                } else {
                    Button { state.bench.open(part) } label: { label }
                }
            }
            .accessibilityLabel("Assemble \(part.name)")
            .accessibilityIdentifier("assemble-\(part.slug)")
        }
    }

    private var label: some View {
        Text("Assemble")
            .font(Theme.text(16, .callout).weight(.semibold))
            .foregroundStyle(Theme.ink)
            .frame(maxWidth: .infinity, minHeight: 44)
            .background(Theme.ground, in: .rect(cornerRadius: Theme.radius))
            .overlay { RoundedRectangle(cornerRadius: Theme.radius).strokeBorder(Theme.panelEdge, lineWidth: 1) }
            .contentShape(.rect)
    }
}

/// A part that is only words so far.
private struct AskedCard: View {
    let message: Outgoing
    @Environment(AppState.self) private var state

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Tile { Image(systemName: "cube").font(.system(size: 28, weight: .light)).foregroundStyle(Theme.muted) }
            VStack(alignment: .leading, spacing: 2) {
                Text(message.title)
                    .font(Theme.text(16, .callout).weight(.semibold))
                    .foregroundStyle(Theme.ink)
                    .lineLimit(2)
                Text(words).font(Theme.text(14, .footnote)).foregroundStyle(Theme.onStageMuted)
            }
        }
        .contentShape(.rect)
        .accessibilityElement(children: .combine)
        .accessibilityIdentifier("asked")
    }

    private var words: String {
        switch message.state {
        case .waiting, .handing: state.reach == .connected ? "Sending" : "Waiting to send"
        case .sent: message.begins ? state.turn(of: message.part, in: message.chat) ?? "Starting" : "Starting"
        case .held: "Not sent"
        }
    }
}

/// Says who is at work, in place of what the card says otherwise.
private struct AtWork: View {
    var body: some View {
        HStack(spacing: 5) {
            Circle().fill(Theme.accent).frame(width: 7, height: 7)
            Text("\(Agent.speaker) is working").font(Theme.text(14, .footnote))
        }
        .foregroundStyle(Theme.onStageMuted)
    }
}

private struct PartCard: View {
    let part: Part
    @Environment(AppState.self) private var state

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Tile { Picture(part: part) }
            VStack(alignment: .leading, spacing: 2) {
                Text(part.name)
                    .font(Theme.text(16, .callout).weight(.semibold))
                    .foregroundStyle(Theme.ink)
                    .lineLimit(2)
                if state.works(on: part) {
                    AtWork()
                } else if let note = part.note {
                    HStack(spacing: 5) {
                        if let color = part.mark { Circle().fill(color).frame(width: 7, height: 7) }
                        Text(note).font(Theme.text(14, .footnote))
                    }
                    .foregroundStyle(Theme.onStageMuted)
                } else if let size = part.size {
                    Text(size).font(Theme.measure(12)).foregroundStyle(Theme.onStageMuted)
                }
            }
        }
        .contentShape(.rect)
        .accessibilityElement(children: .combine)
        .accessibilityIdentifier("part-\(part.slug)")
    }
}

private struct ProjectCard: View {
    let project: Part.Project
    let parts: [Part]
    @Environment(AppState.self) private var state

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Tile { ProjectPictures(project: project, parts: parts) }
                // Cards behind the first say there is more than one, above the row's own top.
                .background(alignment: .top) {
                    RoundedRectangle(cornerRadius: Theme.radius)
                        .fill(Theme.ground.opacity(0.6))
                        .stroke(Theme.panelEdge.opacity(0.6), lineWidth: 1)
                        .frame(height: 40)
                        .padding(.horizontal, 12)
                        .offset(y: -7)
                }
            VStack(alignment: .leading, spacing: 2) {
                Text(project.name)
                    .font(Theme.text(16, .callout).weight(.semibold))
                    .foregroundStyle(Theme.ink)
                    .lineLimit(2)
                if state.working[project.id] != nil {
                    AtWork()
                } else {
                    let count = state.library?.count(of: project.id) ?? parts.count
                    Text(count == 1 ? "1 part" : "\(count) parts")
                        .font(Theme.text(14, .footnote))
                        .foregroundStyle(Theme.onStageMuted)
                }
            }
        }
        .contentShape(.rect)
        .accessibilityElement(children: .combine)
        .accessibilityIdentifier("project-\(project.name)")
    }
}

/// A system in place, or else what the project makes. Things of which none is the main one share the room.
struct ProjectPictures: View {
    let project: Part.Project
    let parts: [Part]
    @Environment(AppState.self) private var state

    var body: some View {
        if let system = state.library?.face(of: project.id)?.system, let light = system.picture {
            Picture(light: light, dark: system.pictureDark)
        } else {
            let main = state.library?.main(of: project.id) ?? Array(parts.prefix(1))
            VStack(spacing: 4) {
                ForEach([0, 2].filter { $0 < main.count }, id: \.self) { row in
                    HStack(spacing: 4) {
                        ForEach(main[row..<min(row + 2, main.count)]) { Picture(part: $0).frame(maxWidth: .infinity, maxHeight: .infinity) }
                        // The third keeps its size.
                        if row == 2, main.count == 3 { Color.clear }
                    }
                }
            }
        }
    }
}

private struct Tile<Content: View>: View {
    @ViewBuilder let content: Content

    var body: some View {
        Color.clear
            .aspectRatio(1.25, contentMode: .fit)
            .overlay { content.padding(4) }
            .background(Theme.ground, in: .rect(cornerRadius: Theme.radius))
            .overlay { RoundedRectangle(cornerRadius: Theme.radius).strokeBorder(Theme.panelEdge, lineWidth: 1) }
            .clipShape(.rect(cornerRadius: Theme.radius))
    }
}

/// The computer's own picture of the part.
struct Picture: View {
    let light: String?
    let dark: String?
    @Environment(AppState.self) private var state
    @Environment(\.colorScheme) private var scheme
    @State private var image: UIImage?

    init(part: Part) { self.init(light: part.picture, dark: part.pictureDark) }
    init(light: String?, dark: String?) { (self.light, self.dark) = (light, dark) }

    private var name: String? { scheme == .dark ? dark : light }

    var body: some View {
        Group {
            if let image {
                Image(uiImage: image).resizable().scaledToFit()
            } else if name == nil {
                Image(systemName: "cube")
                    .font(.system(size: 28, weight: .light))
                    .foregroundStyle(Theme.muted)
            } else {
                Color.clear
            }
        }
        .accessibilityHidden(true)
        // Again when the computer comes back, for a picture that was not saved.
        .task(id: "\(name ?? "") \(state.reach == .connected)") {
            // A sketch goes when its agent stops, and there is nothing in its place.
            guard let name else { return image = nil }
            guard let data = try? await state.blob(name) else { return }
            image = await UIImage(data: data)?.byPreparingForDisplay()
        }
    }
}

extension Part {
    /// The dot beside its status, and none when there is nothing to say.
    var mark: Color? {
        switch state {
        case .draft, .unbuilt, .building: nil
        case .failed: Theme.fail
        case .built:
            verdict == .fail ? Theme.fail : Theme.pass
        }
    }
}

extension AppState.Reach {
    var color: Color {
        switch self {
        case .connected: Theme.pass
        case .connecting, .demo: Theme.muted
        case .away, .offline, .outdated: Theme.warn
        case .refused: Theme.fail
        }
    }

    @MainActor var words: String {
        switch self {
        case .connected: "Connected"
        case .connecting: "Connecting"
        case .away: "Can't be reached"
        case .offline: "This \(UIDevice.current.model) has no internet connection"
        case .refused: "Not letting this \(UIDevice.current.model) in"
        case .outdated: "Needs an update"
        case .demo: "Demo"
        }
    }
}
