import SwiftUI

/// The way to the steps of something that goes together: the same place and name every time, and one line that says how
/// things stand or what has to happen first.
struct Assembling {
    enum Look { case loud, quiet, off }

    /// What the steps are of, which for a piece is what it belongs to.
    let whole: Part
    let title: String
    let words: String
    let look: Look

    @MainActor init?(_ whole: Part, piece: Bool, job: Bench.Job?, reach: AppState.Reach, builds: Bool, computer: String, busy: Bool) {
        guard whole.assembles == true else { return nil }
        self.whole = whole
        title = piece ? "Assemble \(whole.name)" : "Assemble"
        let fix = whole.verdict == .fail
        // Steps that are on this phone need nobody.
        if job?.steps == nil {
            // An older computer may refuse the steps of anything that isn't built and fine.
            guard whole.steps != nil || (whole.state == .built && !fix) else { return nil }
            let first: String? = switch reach {
            case .demo: nil
            case .connected, .connecting: whole.steps == false ? "Undo the new size on \(computer) first" : nil
            case .away: "Open nurb on \(computer) first"
            case .offline: "Connect this \(UIDevice.current.model) to the internet first"
            case .refused: "Connect to \(computer) again first"
            case .outdated: "Update nurb first"
            }
            if reach == .demo || (reach == .connected && !builds) { return nil }
            if let first {
                (words, look) = (first, .off)
                return
            }
        }
        let place = (job?.place ?? whole.place).flatMap { $0.begun ? $0 : nil }
        let moving = busy || whole.state == .building
        words = fix ? "Read the steps now, build after the fix"
            : place?.words ?? (moving ? "The steps may still change" : piece ? "See where this piece goes" : "See how it goes together")
        look = piece || fix || (moving && place == nil) ? .quiet : .loud
    }
}

extension StepPlace {
    var words: String {
        guard let n, let of else { return "You're getting things ready" }
        return "You're at step \(n) of \(of)"
    }
}

struct AssembleButton: View {
    let way: Assembling
    let open: () -> Void

    var body: some View {
        Button(action: open) {
            VStack(spacing: 0) {
                Text(way.title).font(Theme.text(18).weight(.semibold))
                Text(way.words).font(Theme.text(14, .footnote)).foregroundStyle(way.look == .loud ? Theme.ground : Theme.inkSoft)
            }
            .multilineTextAlignment(.center)
        }
        .buttonStyle(Style(look: way.look))
        .disabled(way.look == .off)
        .accessibilityIdentifier("assemble")
    }

    private struct Style: ButtonStyle {
        let look: Assembling.Look

        func makeBody(configuration: Configuration) -> some View {
            configuration.label
                .foregroundStyle(look == .loud ? Theme.ground : look == .quiet ? Theme.ink : Theme.muted)
                .padding(.horizontal, 16)
                .padding(.vertical, 8)
                .frame(maxWidth: .infinity, minHeight: 56)
                .background(look == .loud ? Theme.ink : look == .quiet ? Theme.ground : Theme.raised, in: .rect(cornerRadius: Theme.radius))
                .overlay { if look == .quiet { RoundedRectangle(cornerRadius: Theme.radius).strokeBorder(Theme.panelEdge, lineWidth: 1) } }
                .opacity(configuration.isPressed ? 0.8 : 1)
                .contentShape(.rect)
        }
    }
}
