import SwiftUI

/// The answer to a card, while it is being written. The screen's, because the card is made
/// anew when an iPhone is turned, and what was typed must not go with it.
@MainActor @Observable
final class Sizing {
    /// What was typed, that they do not know, or that they will not say.
    enum Given { case size, guess, skip }

    var text = "" {
        didSet {
            guard text != oldValue else { return }
            problem = nil
            // A size typed over the camera's is no longer the camera's.
            if how == "camera", text != measured { (how, measured) = (nil, nil) }
        }
    }
    /// What the person picked, which then holds for the sizes after it.
    var unit: String? {
        // The camera's number is in mm, so switching to inches would send it as inches.
        didSet { if how == "camera", unit != "mm" { text = "" } }
    }
    var how: String?
    /// The measuring screen is up. Kept here, because the card is made anew when an iPhone turns.
    var measuring = false
    private var measured: String?
    private(set) var problem: String?
    private(set) var sending = false
    private var ask: String?
    private var id = String.newID()

    func unit(for ask: ChatAsk) -> String { how == "camera" ? "mm" : unit ?? ask.unit }

    /// What the camera measured, in mm, in the field.
    func fromCamera(_ mm: String) {
        (measured, how) = (mm, "camera")
        text = mm
    }

    /// What was typed belongs to the question it was typed for.
    func turn(to ask: ChatAsk) {
        guard self.ask != ask.id else { return }
        (self.ask, id, text, problem, measured, measuring) = (ask.id, .newID(), "", nil, nil, false)
        if how == "camera" { how = nil }
    }

    /// True when the computer has it. The answer keeps its id until then, so trying again
    /// after a lost reply is not a second answer.
    func send(_ given: Given, with answer: (String?, String) async throws -> Void) async -> Bool {
        let typed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !sending, given != .size || !typed.isEmpty else { return false }
        (sending, problem) = (true, nil)
        defer { sending = false }
        do {
            try await answer(given == .size ? typed : nil, id)
            return true
        } catch let refusal as Connection.Refusal {
            problem = refusal.message
        } catch {
            problem = "That did not reach your computer. Try again."
        }
        return false
    }
}

/// Asks for one real size. The person is holding the thing and a pair of calipers, so there
/// is one question at a time, with what is answered so far above it.
struct SizeCard: View {
    let asks: [ChatAsk]
    /// A turn is running, and the agent may be about to ask for more.
    let busy: Bool
    let agent: String
    @Bindable var sizing: Sizing
    var focus: FocusState<Bool>.Binding
    let answer: (ChatAsk, Sizing.Given) -> Void
    let photo: (ChatAsk) -> Void
    @Environment(AppState.self) private var state
    @ScaledMetric(relativeTo: .subheadline) private var units: CGFloat = 112

    private var answered: [ChatAsk] { asks.filter { !$0.open } }

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            ForEach(answered) { ask in
                HStack(alignment: .firstTextBaseline) {
                    Text(ask.name).font(Theme.text(15, .subheadline)).foregroundStyle(Theme.muted)
                    Spacer()
                    Text((ask.guessed ? "~" : "") + millimeters(ask.mm ?? 0)).font(Theme.measure(14, .subheadline)).foregroundStyle(Theme.ink)
                }
                .accessibilityElement(children: .combine)
            }
            if let ask = asks.first(where: \.open) { card(ask) }
        }
        .background { GeometryReader { Color.clear.preference(key: SizeCardHeight.self, value: $0.size.height) } }
        .accessibilityElement(children: .contain)
        .accessibilityIdentifier("size-card")
    }

    private func card(_ ask: ChatAsk) -> some View {
        let unit = sizing.unit(for: ask)
        let away = state.reach != .connected
        let off = away || busy || sizing.sending
        return VStack(alignment: .leading, spacing: 14) {
            VStack(alignment: .leading, spacing: 4) {
                HStack(alignment: .firstTextBaseline) {
                    Text(ask.name).font(Theme.text().weight(.semibold)).foregroundStyle(Theme.ink).accessibilityAddTraits(.isHeader)
                    Spacer()
                    if asks.count > 1 { Text("\(answered.count + 1) of \(asks.count)").font(Theme.text(14, .footnote)).foregroundStyle(Theme.muted) }
                    Button("Skip") { answer(ask, .skip) }
                        .font(Theme.text(15, .subheadline).weight(.semibold))
                        .foregroundStyle(Theme.ink)
                        .buttonStyle(Roomy())
                        .padding(.leading, 8)
                        .disabled(off)
                        .opacity(off ? 0.35 : 1)
                        .accessibilityLabel("Skip \(ask.name)")
                        .accessibilityIdentifier("skip-size")
                }
                if let diagram = ask.diagram, let bytes = Data(base64Encoded: diagram), let image = UIImage(data: bytes) {
                    Image(uiImage: image).resizable().scaledToFit()
                        .frame(maxWidth: .infinity, maxHeight: 144)
                        .accessibilityHidden(true)
                }
                Text(ask.measure).lineSpacing(3).foregroundStyle(Theme.inkSoft)
                Text(ask.why).font(Theme.text(14, .footnote)).foregroundStyle(Theme.muted)
            }
            VStack(alignment: .leading, spacing: 8) {
                HStack(spacing: 8) {
                    TextField(ask.name, text: $sizing.text, prompt: Text(unit == "in" ? "5/16" : "0").foregroundStyle(Theme.muted))
                        .font(Theme.measure(20, .title3))
                        .foregroundStyle(Theme.ink)
                        // Inches come in fractions, and only this one has the slash.
                        .keyboardType(unit == "in" ? .numbersAndPunctuation : .decimalPad)
                        .autocorrectionDisabled()
                        .submitLabel(.done)
                        .focused(focus)
                        .onSubmit { if !off { answer(ask, .size) } }
                        .padding(.horizontal, 14)
                        .frame(minHeight: 52)
                        .overlay {
                            RoundedRectangle(cornerRadius: Theme.radius)
                                .strokeBorder(sizing.problem != nil ? Theme.fail : focus.wrappedValue ? Theme.action : Theme.panelEdge, lineWidth: focus.wrappedValue ? 2 : 1)
                        }
                        .contentShape(.rect)
                        .onTapGesture { focus.wrappedValue = true }
                        .accessibilityIdentifier("size-field")
                        // A keyboard that is already up keeps its kind until it is told.
                        .onChange(of: unit) {
                            Task { UIApplication.shared.sendAction(#selector(UIResponder.reloadInputViews), to: nil, from: nil, for: nil) }
                        }
                    Choice(label: "Unit", options: [("mm", "mm"), ("in", "in")], picked: unit, height: 44) { sizing.unit = $0 }
                        .frame(width: min(units, 170))
                }
                if let problem = sizing.problem {
                    Text(problem).font(Theme.text(14, .footnote)).foregroundStyle(Theme.fail).accessibilityIdentifier("size-problem")
                }
            }
            if sizing.how == "camera" {
                HStack(spacing: 12) {
                    Text("From the camera, ±2 mm").font(Theme.text(15, .subheadline)).foregroundStyle(Theme.inkSoft)
                    Spacer(minLength: 0)
                    Button("Measure again") { sizing.measuring = true }
                        .font(Theme.text(15, .subheadline).weight(.semibold))
                        .foregroundStyle(Theme.ink)
                        .buttonStyle(Roomy())
                        .fixedSize()
                }
                .padding(.horizontal, 4)
                .frame(minHeight: 44)
            } else {
                // An older nurb on the computer refuses a size from the camera.
                if MeasureScreen.possible, state.measures.contains("camera") {
                    Button { sizing.measuring = true } label: {
                        Label("Measure with the camera", systemImage: "camera.viewfinder")
                            .font(Theme.text(16, .callout).weight(.semibold))
                            .foregroundStyle(Theme.ink)
                            .frame(maxWidth: .infinity, minHeight: 44)
                            .overlay { RoundedRectangle(cornerRadius: Theme.radius).strokeBorder(Theme.panelEdge, lineWidth: 1) }
                            .contentShape(.rect)
                    }
                    .buttonStyle(.plain)
                    .accessibilityIdentifier("measure-size")
                }
                Choice(label: "Measured with", options: [("calipers", "Calipers"), ("ruler", "Ruler"), ("lookup", "Looked up")], picked: sizing.how) { sizing.how = $0 }
            }
            VStack(spacing: 8) {
                let empty = sizing.text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
                Button("Use this size") { answer(ask, .size) }
                    .buttonStyle(MainButton())
                    .disabled(empty || off)
                    .opacity(empty || off ? 0.35 : 1)
                    .accessibilityIdentifier("use-size")
                ViewThatFits(in: .horizontal) {
                    HStack {
                        guessButton(ask, off: off)
                        Spacer(minLength: 12)
                        photoButton(ask)
                    }
                    VStack(alignment: .leading, spacing: 4) {
                        guessButton(ask, off: off)
                        photoButton(ask)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
                .font(Theme.text(15, .subheadline).weight(.semibold))
                .foregroundStyle(Theme.ink)
                .buttonStyle(Roomy())
            }
            if away {
                Text("Can't reach \(state.computer?.name ?? "your computer"). You can answer here when it is back, or write the size below and it goes then.")
                    .font(Theme.text(14, .footnote))
                    .lineSpacing(2)
                    .foregroundStyle(Theme.muted)
            } else if busy {
                Text("You can answer when \(agent) is done.").font(Theme.text(14, .footnote)).foregroundStyle(Theme.muted)
            }
        }
        .padding(16)
        .background(Theme.ground, in: .rect(cornerRadius: 14))
        .overlay { RoundedRectangle(cornerRadius: 14).strokeBorder(Theme.panelEdge, lineWidth: 1) }
        .onChange(of: ask.id, initial: true) { sizing.turn(to: ask) }
        .fullScreenCover(isPresented: $sizing.measuring) { MeasureScreen { sizing.fromCamera($0) } }
    }

    private func guessButton(_ ask: ChatAsk, off: Bool) -> some View {
        Button("I don't know, use \(millimeters(ask.guessMm))") { answer(ask, .guess) }
            .disabled(off)
            .opacity(off ? 0.35 : 1)
            .fixedSize()
            .accessibilityIdentifier("guess-size")
    }

    private func photoButton(_ ask: ChatAsk) -> some View {
        Button("Send a photo") { photo(ask) }.fixedSize().accessibilityIdentifier("photo-size")
    }
}

/// How tall the card is, for the panel it is in.
struct SizeCardHeight: PreferenceKey {
    static let defaultValue: CGFloat = 0
    static func reduce(value: inout CGFloat, nextValue: () -> CGFloat) { value = max(value, nextValue()) }
}

/// One of a few, side by side. Nothing has to be picked yet.
private struct Choice: View {
    let label: String
    let options: [(value: String, name: String)]
    let picked: String?
    var height: CGFloat = 36
    let pick: (String) -> Void
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        HStack(spacing: 2) {
            ForEach(options, id: \.value) { option in
                let on = option.value == picked
                Button { pick(option.value) } label: {
                    Text(option.name)
                        .font(Theme.text(15, .subheadline).weight(on ? .semibold : .regular))
                        .lineLimit(1)
                        .minimumScaleFactor(0.7)
                        .foregroundStyle(on ? Theme.ink : Theme.muted)
                        .frame(maxWidth: .infinity, minHeight: height)
                        .frame(maxHeight: .infinity)
                        // Raised from the row it is in, which in the dark means lighter.
                        .background(on ? scheme == .dark ? Theme.panelEdge : Theme.ground : .clear, in: .rect(cornerRadius: 9))
                        .contentShape(.rect)
                }
                .accessibilityAddTraits(on ? .isSelected : [])
                .accessibilityIdentifier("pick-\(option.value)")
            }
        }
        .buttonStyle(.plain)
        .padding(4)
        .fixedSize(horizontal: false, vertical: true)
        .background(Theme.raised, in: .rect(cornerRadius: Theme.radius))
        .accessibilityElement(children: .contain)
        .accessibilityLabel(label)
    }
}
