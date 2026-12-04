import SwiftUI

struct RootView: View {
    @Environment(AppState.self) private var state
    @State private var pairing = false
    /// While the demo is open. Closing it drops everything it had.
    @State private var demo: AppState?

    var body: some View {
        @Bindable var state = state
        Group {
            if !state.begun {
                Theme.stage.ignoresSafeArea()
            } else if let demo {
                LibraryScreen(pair: { pairing = true }, leave: { self.demo = nil }).environment(demo)
            } else if state.computer == nil {
                WelcomeScreen(connect: { pairing = true }, demo: { Task { demo = await AppState.demo() } })
            } else {
                LibraryScreen { pairing = true }
            }
        }
        .fullScreenCover(isPresented: $pairing) { ScanScreen() }
        .sheet(item: $state.asking) { code in PairSheet(code: code) }
        .onChange(of: state.computer) { (pairing, demo) = (false, nil) }
    }
}

extension URL {
    static let privacy = URL(string: "https://nurb.app/privacy")!
}

extension PairingCode: Identifiable {
    var id: Data { secret }
}

struct WelcomeScreen: View {
    let connect: () -> Void
    let demo: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Image("WelcomePart")
                .resizable()
                .scaledToFit()
                .frame(maxWidth: 520, maxHeight: .infinity)
                .frame(maxWidth: .infinity)
                .accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 10) {
                Text("Your parts, wherever you are")
                    .font(Theme.title(32, .largeTitle))
                    .tracking(-0.6)
                    .foregroundStyle(Theme.ink)
                Text("Describe or photograph what you need. nurb on your computer designs it for your 3D printer, and you see it here.")
                    .font(Theme.text())
                    .lineSpacing(4)
                    .foregroundStyle(Theme.inkSoft)
            }
            // The picture gives up its room before a word does.
            .fixedSize(horizontal: false, vertical: true)
            .padding(.bottom, 28)
            Button("Connect my computer", action: connect)
                .buttonStyle(MainButton())
                .accessibilityIdentifier("connect")
            Button("Try a demo", action: demo)
                .buttonStyle(MainButton(fill: Theme.ground, label: Theme.ink))
                .overlay { RoundedRectangle(cornerRadius: Theme.radius).strokeBorder(Theme.panelEdge, lineWidth: 1) }
                .padding(.top, 12)
                .accessibilityIdentifier("try-demo")
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 28) { links }
                VStack(spacing: 0) { links }
            }
            .font(Theme.text(16, .callout).weight(.medium))
            .foregroundStyle(Theme.inkSoft)
            .frame(maxWidth: .infinity)
        }
        .frame(maxWidth: 560)
        .padding(.horizontal, 24)
        .padding(.vertical, 8)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Theme.stage)
    }

    @ViewBuilder private var links: some View {
        Link("Get nurb for my computer", destination: URL(string: "https://nurb.app")!).frame(minHeight: 48)
        Link("Privacy", destination: .privacy).frame(minHeight: 48)
    }
}

struct MainButton: ButtonStyle {
    var fill = Theme.action
    var label = Color.white

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(Theme.text().weight(.semibold))
            .foregroundStyle(label)
            .multilineTextAlignment(.center)
            .frame(maxWidth: .infinity, minHeight: 52)
            .background(fill, in: .rect(cornerRadius: Theme.radius))
            .opacity(configuration.isPressed ? 0.8 : 1)
    }
}
