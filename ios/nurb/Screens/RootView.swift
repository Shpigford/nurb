import SwiftUI

struct RootView: View {
    @Environment(AppState.self) private var state
    @State private var pairing = false

    var body: some View {
        @Bindable var state = state
        Group {
            if !state.begun {
                Theme.stage.ignoresSafeArea()
            } else if state.computer == nil {
                WelcomeScreen { pairing = true }
            } else {
                LibraryScreen { pairing = true }
            }
        }
        .fullScreenCover(isPresented: $pairing) { ScanScreen() }
        .sheet(item: $state.asking) { code in PairSheet(code: code) }
        .onChange(of: state.computer) { pairing = false }
    }
}

extension PairingCode: Identifiable {
    var id: Data { secret }
}

struct WelcomeScreen: View {
    let connect: () -> Void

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
                Text("Connect nurb on your computer, then describe or photograph what you need. Your computer makes it, and you see it here.")
                    .font(Theme.text())
                    .lineSpacing(4)
                    .foregroundStyle(Theme.inkSoft)
            }
            .padding(.bottom, 28)
            Button("Connect my computer", action: connect)
                .buttonStyle(MainButton())
                .accessibilityIdentifier("connect")
            Link("Get nurb for my computer", destination: URL(string: "https://nurb.app")!)
                .font(Theme.text(16, .callout).weight(.medium))
                .foregroundStyle(Theme.inkSoft)
                .frame(maxWidth: .infinity, minHeight: 48)
        }
        .frame(maxWidth: 560)
        .padding(.horizontal, 24)
        .padding(.vertical, 8)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Theme.stage)
    }
}

struct MainButton: ButtonStyle {
    var fill = Theme.action
    var label = Color.white

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(Theme.text().weight(.semibold))
            .foregroundStyle(label)
            .frame(maxWidth: .infinity, minHeight: 52)
            .background(fill, in: .rect(cornerRadius: Theme.radius))
            .opacity(configuration.isPressed ? 0.8 : 1)
    }
}
