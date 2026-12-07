import AppIntents
import SwiftUI

@main
struct NurbApp: App {
    @UIApplicationDelegateAdaptor private var delegate: AppDelegate
    @State private var state: AppState
    @Environment(\.scenePhase) private var phase

    init() {
        Theme.registerFonts()
        let state = AppState()
        _state = State(initialValue: state)
        // Visual Intelligence hands its picture to the app through this.
        AppDependencyManager.shared.add(dependency: state)
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(state)
                .font(Theme.text())
                .tint(Theme.ink)
                .onOpenURL { state.open($0) }
                .onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { $0.webpageURL.map(state.open) }
                #if DEBUG
                    .task { await pairFromLaunch() }
                #endif
        }
        .onChange(of: phase, initial: true) {
            switch phase {
            case .active: state.appeared()
            case .background: state.disappeared()
            default: break
            }
        }
    }

    #if DEBUG
        /// The simulator has no camera, so `ios/bin/e2e` hands the code over at launch.
        private func pairFromLaunch() async {
            guard let link = ProcessInfo.processInfo.environment["NURB_PAIR"], let code = PairingCode(link) else { return }
            do {
                try await state.pair(code)
                NSLog("NURB paired with %@", state.computer?.name ?? "")
            } catch {
                NSLog("NURB pairing refused: %@", error.localizedDescription)
            }
        }
    #endif
}
