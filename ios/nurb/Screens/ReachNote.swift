import SwiftUI

/// Says why the computer is not answering, above whatever this phone has saved.
struct ReachNote: View {
    let pair: () -> Void
    @Environment(AppState.self) private var state

    private var device: String { UIDevice.current.model }
    private var name: String { state.computer?.name ?? "your computer" }

    var body: some View {
        switch state.reach {
        case .connected, .connecting, .demo: EmptyView()
        case .away:
            // The time is read again each minute, because nothing else redraws this.
            TimelineView(.everyMinute) { _ in
                note("Can't reach \(name)", since + "It may be asleep, or nurb may be closed. Wake it and open nurb.", "Try again", state.tryAgain)
            }
        case .offline:
            note("No internet connection", "This \(device) is offline. The parts below are the ones it saved.", nil) {}
        case .refused:
            note("\(name) is not letting this \(device) in", "It may have been removed there. Make a new code in nurb on your computer to connect again.", "Scan a new code", pair)
        case .outdated(let message): note("Update needed", message, nil) {}
        }
    }

    private var since: String {
        guard let last = state.lastConnected else { return "" }
        if Date.now.timeIntervalSince(last) < 60 { return "Last connected just now. " }
        return "Last connected \(last.formatted(.relative(presentation: .numeric, unitsStyle: .wide))). "
    }

    private func note(_ title: String, _ words: String, _ action: String?, _ act: @escaping () -> Void) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(Theme.text(16, .callout).weight(.semibold)).foregroundStyle(Theme.ink)
                Text(words).font(Theme.text(15, .subheadline)).lineSpacing(3).foregroundStyle(Theme.inkSoft)
            }
            .accessibilityElement(children: .combine)
            .accessibilityIdentifier("reach-note")
            if let action {
                Button(action: act) {
                    Text(action)
                        .font(Theme.text(15, .subheadline).weight(.semibold))
                        .foregroundStyle(Theme.ink)
                        .padding(.horizontal, 14)
                        .frame(minHeight: 36)
                        .background(Theme.ground, in: .rect(cornerRadius: 8))
                        .contentShape(.rect.inset(by: -4))
                }
                .buttonStyle(.plain)
                .accessibilityIdentifier("reach-action")
            }
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 14)
        .frame(maxWidth: 560, alignment: .leading)
        .background(state.reach == .refused ? Theme.failWash : Theme.warnWash, in: .rect(cornerRadius: Theme.radius))
    }
}

/// Where the demo would have a composer. Nothing there can be asked, because nobody is
/// there to answer, and an answer made up for it would show something nurb did not do.
struct DemoBar: View {
    var fill = Theme.raised
    let pair: () -> Void
    @Environment(\.dynamicTypeSize) private var type

    var body: some View {
        // Side by side, until large words would leave the button no room.
        let side = type.isAccessibilitySize ? AnyLayout(VStackLayout(alignment: .leading, spacing: 10)) : AnyLayout(HStackLayout(spacing: 12))
        side {
            words.frame(maxWidth: .infinity, alignment: .leading)
            button
        }
        .padding(EdgeInsets(top: 10, leading: 16, bottom: 10, trailing: 10))
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(fill, in: .rect(cornerRadius: 16))
    }

    private var words: some View {
        Text("This is a demo. Connect your computer to make your own.")
            .font(Theme.text(15, .subheadline))
            .lineSpacing(2)
            .foregroundStyle(Theme.inkSoft)
            .fixedSize(horizontal: false, vertical: true)
    }

    private var button: some View {
        Button(action: pair) {
            Text("Connect")
                .font(Theme.text(15, .subheadline).weight(.semibold))
                .foregroundStyle(.white)
                .padding(.horizontal, 16)
                .frame(minHeight: 44)
                .background(Theme.action, in: .rect(cornerRadius: 10))
        }
        .buttonStyle(.plain)
        .fixedSize()
        .accessibilityLabel("Connect my computer")
        .accessibilityIdentifier("demo-connect")
    }
}

/// Which computer this is, and the way out.
struct ComputerSheet: View {
    let pair: () -> Void
    #if THINGS
        /// The thing whose message was tapped, which opens on its own page.
        var thing: String?
    #endif
    @Environment(AppState.self) private var state
    @Environment(\.dismiss) private var dismiss
    @State private var asking = false
    #if THINGS
        @State private var path: [Page] = []
    #endif
    @State private var size = PresentationDetent.medium

    #if THINGS
        private enum Page: Hashable {
            case things
            case thing(String)
        }
    #endif

    private var name: String { state.computer?.name ?? "your computer" }

    var body: some View {
        pages
        .tint(Theme.accentInk)
        .presentationDetents([.medium, .large], selection: $size)
        .presentationBackground(Theme.ground)
        #if THINGS
        .onChange(of: thing, initial: true) { if let thing { path = [.things, .thing(thing)] } }
        .onChange(of: path.isEmpty, initial: true) { size = path.isEmpty ? .medium : .large }
        #endif
    }

    #if THINGS
    private var pages: some View {
        NavigationStack(path: $path) {
            page
                .toolbar(.hidden, for: .navigationBar)
                .navigationTitle(name)
                .navigationDestination(for: Page.self) { page in
                    switch page {
                    case .things: ThingsScreen { path.append(.thing($0)) }.navigationTitle("Messages from your things")
                    case .thing(let id): ThingScreen(id: id)
                    }
                }
        }
    }
    #else
    private var pages: some View { page }
    #endif

    private var page: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(name)
                .font(Theme.title(24))
                .tracking(-0.4)
                .foregroundStyle(Theme.ink)
            HStack(spacing: 8) {
                Circle().fill(state.reach.color).frame(width: 8, height: 8)
                Text(state.reach.words)
            }
            .foregroundStyle(Theme.inkSoft)
            Text("Parts and messages are encrypted in transit. Keep this computer awake with nurb running for remote access and print alerts.")
                .font(Theme.text(15, .subheadline))
                .lineSpacing(3)
                .foregroundStyle(Theme.muted)
                .padding(.top, 10)
            Link("What nurb keeps, and who sees it", destination: .privacy)
                .font(Theme.text(15, .subheadline).weight(.semibold))
                .foregroundStyle(Theme.ink)
                .buttonStyle(Roomy())
                .accessibilityIdentifier("privacy")
            #if THINGS
            if state.things.any {
                Button { path = [.things] } label: {
                    HStack(spacing: 12) {
                        Text("Messages from your things")
                        Spacer(minLength: 0)
                        Image(systemName: "chevron.right").font(.system(size: 14, weight: .semibold)).foregroundStyle(Theme.muted)
                    }
                    .foregroundStyle(Theme.ink)
                    .padding(.horizontal, 16)
                    .frame(minHeight: 52)
                    .background(Theme.raised, in: .rect(cornerRadius: Theme.radius))
                    .contentShape(.rect)
                }
                .buttonStyle(.plain)
                .padding(.top, 10)
                .accessibilityIdentifier("things")
            }
            #endif
            if state.alertable, Alerts.shared.answer == .unasked, Alerts.shared.token != nil,
               state.printers.contains(where: { $0.status != nil }) {
                TellMe().padding(.top, 10)
            }
            if state.alertable, Alerts.shared.answer == .no {
                HStack(spacing: 12) {
                    Text("Alerts for parts and prints are off.")
                        .font(Theme.text(15, .subheadline))
                        .lineSpacing(3)
                        .foregroundStyle(Theme.inkSoft)
                    Spacer(minLength: 0)
                    Button("Open Settings") {
                        if let url = URL(string: UIApplication.openNotificationSettingsURLString) { UIApplication.shared.open(url) }
                    }
                    .font(Theme.text(15, .subheadline).weight(.semibold))
                    .foregroundStyle(Theme.ink)
                    .buttonStyle(Roomy())
                }
                .padding(.top, 14)
                .accessibilityIdentifier("alerts-off")
            }
            Spacer(minLength: 20)
            Button("Connect a different computer") {
                dismiss()
                pair()
            }
            .buttonStyle(MainButton(fill: Theme.line, label: Theme.ink))
            Button("Disconnect", role: .destructive) { asking = true }
                .font(Theme.text().weight(.semibold))
                .foregroundStyle(Theme.fail)
                .frame(maxWidth: .infinity, minHeight: 48)
                .accessibilityIdentifier("disconnect")
        }
        .font(Theme.text())
        .padding(24)
        .background(Theme.ground)
        .confirmationDialog("Disconnect from \(name)?", isPresented: $asking, titleVisibility: .visible) {
            Button("Disconnect", role: .destructive) {
                dismiss()
                Task { await state.forget() }
            }
        } message: {
            Text("The parts saved on this \(UIDevice.current.model) are removed. They stay on your computer.")
        }
    }
}
