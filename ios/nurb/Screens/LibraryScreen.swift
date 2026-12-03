import SwiftUI

/// Where a tap leads. Ids rather than parts, so a rebuild shows up on the open screen.
enum Place: Hashable {
    case part(String)
    case project(Part.Project)
}

struct LibraryScreen: View {
    let pair: () -> Void
    @Environment(AppState.self) private var state
    @State private var path: [Place] = []
    @State private var showingComputer = false

    var body: some View {
        NavigationStack(path: $path) {
            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    header
                    ReachNote(pair: pair)
                    content
                }
                .padding(.horizontal, 16)
                .padding(.bottom, 24)
            }
            .background(Theme.stage)
            .refreshable { state.refresh() }
            .toolbar(.hidden, for: .navigationBar)
            .navigationTitle("Parts")
            .navigationDestination(for: Place.self) { place in
                switch place {
                case .part(let id): PartScreen(id: id)
                case .project(let project): ProjectScreen(project: project, pair: pair)
                }
            }
        }
        .sheet(isPresented: $showingComputer) { ComputerSheet(pair: pair) }
    }

    private var header: some View {
        ViewThatFits(in: .horizontal) {
            HStack { title; Spacer(minLength: 12); computer }
            VStack(alignment: .leading, spacing: 8) { title; computer }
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
        if let library = state.library {
            if library.cards.isEmpty {
                Text("No parts yet. Make one in nurb on \(state.computer?.name ?? "your computer") and it shows up here.")
                    .lineSpacing(4)
                    .foregroundStyle(Theme.onStageMuted)
                    .padding(.top, 8)
            } else {
                CardGrid(cards: library.cards)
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
    @Environment(AppState.self) private var state

    private var parts: [Part] { state.library?.parts(in: project.id) ?? [] }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                ReachNote(pair: pair)
                if parts.isEmpty {
                    Text("This project has no parts now.").foregroundStyle(Theme.onStageMuted)
                } else {
                    CardGrid(cards: parts.map(Library.Card.part))
                }
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 12)
        }
        .background(Theme.stage)
        .navigationTitle(project.name)
        .navigationBarTitleDisplayMode(.inline)
    }
}

struct CardGrid: View {
    let cards: [Library.Card]
    @Environment(\.horizontalSizeClass) private var width
    @Environment(\.dynamicTypeSize) private var type

    var body: some View {
        // Two across on a phone, and about four on an iPad. One when the words are large.
        let least: CGFloat = type.isAccessibilitySize ? 280 : width == .compact ? 150 : 230
        LazyVGrid(
            columns: [GridItem(.adaptive(minimum: least, maximum: 420), spacing: width == .compact ? 12 : 16, alignment: .top)],
            spacing: 20
        ) {
            ForEach(cards) { card in
                switch card {
                case .part(let part): NavigationLink(value: Place.part(part.id)) { PartCard(part: part) }
                case .project(let project, let parts):
                    NavigationLink(value: Place.project(project)) { ProjectCard(project: project, parts: parts) }
                }
            }
        }
        .buttonStyle(.plain)
    }
}

private struct PartCard: View {
    let part: Part

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Tile { Picture(part: part) }
            VStack(alignment: .leading, spacing: 2) {
                Text(part.name)
                    .font(Theme.text(16, .callout).weight(.semibold))
                    .foregroundStyle(Theme.ink)
                    .lineLimit(2)
                if let note = part.note {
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

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Tile { if let first = parts.first { Picture(part: first) } }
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
                Text(parts.count == 1 ? "1 part" : "\(parts.count) parts")
                    .font(Theme.text(14, .footnote))
                    .foregroundStyle(Theme.onStageMuted)
            }
        }
        .contentShape(.rect)
        .accessibilityElement(children: .combine)
        .accessibilityIdentifier("project-\(project.name)")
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
    let part: Part
    @Environment(AppState.self) private var state
    @Environment(\.colorScheme) private var scheme
    @State private var image: UIImage?

    private var name: String? { scheme == .dark ? part.pictureDark : part.picture }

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
            guard let name, let data = try? await state.blob(name) else { return }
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
            switch verdict {
            case .warn: Theme.warn
            case .fail: Theme.fail
            case .pass, .none: Theme.pass
            }
        }
    }
}

extension AppState.Reach {
    var color: Color {
        switch self {
        case .connected: Theme.pass
        case .connecting: Theme.muted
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
        }
    }
}
