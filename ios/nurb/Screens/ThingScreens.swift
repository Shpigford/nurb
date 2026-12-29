import SwiftUI

private func said(_ text: some StringProtocol, _ size: CGFloat = 16, _ color: Color = Theme.ink) -> Text {
    // Verbatim, because the words can be somebody else's, and a link in them is not a link.
    Text(verbatim: String(text)).font(Theme.text(size, size < 16 ? .subheadline : .callout)).foregroundStyle(color)
}

private struct Line: View {
    var body: some View { Rectangle().fill(Theme.line).frame(height: 1) }
}

/// Asks whether a thing may send messages here, with every sentence it can send.
struct ThingSheet: View {
    let thing: Thing
    /// Closes this, after a yes or a no.
    let done: () -> Void
    @Environment(AppState.self) private var state
    @State private var busy = false
    @State private var trouble: ThingBook.Trouble?
    @State private var height: CGFloat = 540

    private var again: Bool { state.things.yes(to: thing.thing) != nil }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                Text(verbatim: "May \(thing.called) send you messages?")
                    .font(Theme.title(25))
                    .tracking(-0.4)
                    .foregroundStyle(Theme.ink)
                    .accessibilityAddTraits(.isHeader)
                said(again ? "Its messages have changed. It can only send these sentences, and nothing else:" : "Also when your computer is off. It can only send these sentences, and nothing else:", 16, Theme.inkSoft)
                    .lineSpacing(4)
                VStack(spacing: 0) {
                    Line()
                    ForEach(Array(thing.says.enumerated()), id: \.offset) { sentence in
                        said(sentence.element).padding(.vertical, 12).frame(maxWidth: .infinity, minHeight: 49, alignment: .leading)
                        Line()
                    }
                }
                said("If \(thing.itself) goes quiet for 3 hours, nurb tells you. It may have no power.", 16, Theme.inkSoft)
                    .lineSpacing(4)
                if let trouble { note(trouble) }
                VStack(spacing: 4) {
                    Button(action: accept) {
                        Text("Yes, send them to this \(Things.device == "iPad" ? "iPad" : "phone")")
                            .opacity(busy ? 0 : 1)
                            .overlay { if busy { ProgressView().tint(.white) } }
                    }
                    .buttonStyle(MainButton())
                    .disabled(busy)
                    .accessibilityIdentifier("thing-yes")
                    Button {
                        state.decline(thing)
                        done()
                    } label: {
                        Text("Not now").font(Theme.text(16, .callout).weight(.medium)).foregroundStyle(Theme.ink)
                            .frame(maxWidth: .infinity, minHeight: 48).contentShape(.rect)
                    }
                    .buttonStyle(.plain)
                    .disabled(busy)
                    .accessibilityIdentifier("thing-no")
                }
                .padding(.top, 4)
            }
            .padding(EdgeInsets(top: 28, leading: 24, bottom: 0, trailing: 24))
            .fixedSize(horizontal: false, vertical: true)
            .onGeometryChange(for: CGFloat.self, of: \.size.height) { height = $0 }
        }
        .scrollBounceBehavior(.basedOnSize)
        .presentationDetents([.height(height)])
        .presentationBackground(Theme.ground)
        .interactiveDismissDisabled(busy)
    }

    private func accept() {
        (busy, trouble) = (true, nil)
        Task {
            defer { busy = false }
            do throws(ThingBook.Trouble) {
                try await state.accept(thing)
                done()
            } catch { trouble = error }
        }
    }

    @ViewBuilder private func note(_ trouble: ThingBook.Trouble) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            switch trouble {
            case .alertsOff:
                said("Notifications for nurb are off on this \(Things.device). Turn them on, then say yes here.", 15)
                SettingsLink()
            case .unreachable: said("That didn’t work. Check the internet connection of this \(Things.device), then try again.", 15)
            case .changed: said("Its messages changed just now. Look at them again in a moment.", 15)
            case .gone: said("Your computer hasn’t passed this on yet. Leave nurb open there, and try again in a minute.", 15)
            }
        }
        .lineSpacing(3)
        .padding(.horizontal, 14)
        .padding(.vertical, 12)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Theme.warnWash, in: .rect(cornerRadius: Theme.radius))
        .accessibilityIdentifier("thing-trouble")
    }
}

private struct SettingsLink: View {
    var body: some View {
        Button("Open Settings") {
            if let url = URL(string: UIApplication.openNotificationSettingsURLString) { UIApplication.shared.open(url) }
        }
        .font(Theme.text(15, .subheadline).weight(.semibold))
        .foregroundStyle(Theme.ink)
        .buttonStyle(Roomy())
    }
}

/// White card of rows on the light blue, with a line between two.
private struct Rows<Content: View>: View {
    @ViewBuilder let content: Content

    var body: some View {
        VStack(spacing: 0) {
            Group(subviews: content) { rows in
                ForEach(rows) { row in
                    row
                    if row.id != rows.last?.id { Line() }
                }
            }
        }
        .padding(.horizontal, 16)
        .background(Theme.ground, in: .rect(cornerRadius: 16))
    }
}

private struct ThingPage<Content: View>: View {
    let title: String
    @ViewBuilder let content: Content

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                Text(verbatim: title)
                    .font(Theme.title(28))
                    .tracking(-0.4)
                    .foregroundStyle(Theme.ink)
                    .accessibilityAddTraits(.isHeader)
                    .padding(.bottom, 20)
                content
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.horizontal, 16)
            .padding(.top, 8)
            .padding(.bottom, 24)
        }
        .background(Theme.stage)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar { ToolbarItem(placement: .principal) { Color.clear.frame(width: 1, height: 1).accessibilityHidden(true) } }
    }
}

private func aside(_ text: String) -> some View {
    said(text, 14, Theme.onStageMuted).lineSpacing(3).padding(.horizontal, 16)
}

private extension ThingMessage {
    /// What it said, also when this phone learned the words only later.
    @MainActor func shown(_ yes: ThingYes) -> String { text ?? words(yes) ?? "A new message. nurb shows it here once you say yes to its new sentences." }

    /// "18:04" today, "Friday" this week, and the day before that.
    var short: String {
        if Calendar.current.isDateInToday(when) { return when.formatted(date: .omitted, time: .shortened) }
        return day
    }

    var long: String { "\(day), \(when.formatted(date: .omitted, time: .shortened))" }

    private var day: String {
        if Calendar.current.isDateInToday(when) { return "Today" }
        if Calendar.current.isDateInYesterday(when) { return "Yesterday" }
        return when.timeIntervalSinceNow > -6 * 86400 ? when.formatted(.dateTime.weekday(.wide)) : when.formatted(.dateTime.month().day())
    }
}

/// One that sends messages here, over the parts: its name, the last thing it said, and when.
struct ThingRow: View {
    let yes: ThingYes
    @Environment(AppState.self) private var state

    private var last: ThingMessage? { state.things.messages[yes.thing]?.first }

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 12) {
                    name
                    Spacer(minLength: 0)
                    time
                }
                VStack(alignment: .leading, spacing: 4) {
                    name
                    time
                }
            }
            said(last?.shown(yes) ?? "No messages yet", 16, Theme.inkSoft).lineLimit(2)
        }
        .multilineTextAlignment(.leading)
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.horizontal, 16)
        .padding(.vertical, 12)
        .background(Theme.ground, in: .rect(cornerRadius: 16))
        .contentShape(.rect)
        .accessibilityElement(children: .combine)
        .accessibilityIdentifier("messages-\(yes.now.name)")
    }

    private var name: some View { Text(verbatim: yes.now.name).font(Theme.title(16, .body)).foregroundStyle(Theme.ink) }
    @ViewBuilder private var time: some View { if let last { said(last.short, 14, Theme.muted) } }
}

/// Everything that may send messages here, and what the computer has beside it.
struct ThingsScreen: View {
    let open: (String) -> Void
    @Environment(AppState.self) private var state
    @State private var asking: Thing?

    var body: some View {
        ThingPage(title: "Messages from your things") {
            if !state.things.active.isEmpty {
                Rows {
                    ForEach(state.things.active, id: \.thing) { yes in
                        let last = state.things.messages[yes.thing]?.first
                        row(yes.now.name, last.map { "\($0.shown(yes)) \($0.short)" } ?? "No messages yet") { open(yes.thing) }
                            .accessibilityIdentifier("thing-\(yes.now.name)")
                    }
                }
                aside("They send messages by themselves, also when your computer is off. Tap one to see them, or to stop them.").padding(.top, 16)
                if Alerts.shared.answer == .no {
                    VStack(alignment: .leading, spacing: 4) {
                        said("Notifications for nurb are off on this \(Things.device), so none of these show up.", 15).lineSpacing(3)
                        SettingsLink()
                    }
                    .padding(16)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Theme.warnWash, in: .rect(cornerRadius: 16))
                    .padding(.top, 16)
                }
            }
            if !state.things.others.isEmpty {
                said("Not sending to this \(Things.device)", 15).fontWeight(.semibold)
                    .padding(.horizontal, 16)
                    .padding(.top, state.things.active.isEmpty ? 0 : 24)
                    .padding(.bottom, 8)
                Rows {
                    ForEach(state.things.others) { thing in
                        row(thing.name, "Tap to see what it can send") { asking = thing }.accessibilityIdentifier("thing-\(thing.name)")
                    }
                }
            }
            if !state.things.any { aside("Nothing sends messages to this \(Things.device) now.") }
        }
        .sheet(item: $asking) { thing in ThingSheet(thing: thing) { asking = nil } }
    }

    private func row(_ name: String, _ detail: String, act: @escaping () -> Void) -> some View {
        Button(action: act) {
            HStack(spacing: 12) {
                VStack(alignment: .leading, spacing: 2) {
                    said(name)
                    said(detail, 14, Theme.muted).lineLimit(2)
                }
                Spacer(minLength: 0)
                Image(systemName: "chevron.right").font(.system(size: 14, weight: .semibold)).foregroundStyle(Theme.muted)
            }
            .multilineTextAlignment(.leading)
            .padding(.vertical, 10)
            .frame(minHeight: 64)
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
    }
}

/// One of them: what it said, what it can say, and the way to stop it.
struct ThingScreen: View {
    let id: String
    @Environment(AppState.self) private var state
    @Environment(\.dismiss) private var dismiss
    @State private var busy = false
    @State private var failed = false
    @State private var asking: Thing?

    var body: some View {
        if let yes = state.things.yes(to: id) {
            let thing = yes.now, messages = state.things.messages[id] ?? []
            ThingPage(title: thing.name) {
                if let next = state.things.changed(yes) {
                    VStack(alignment: .leading, spacing: 4) {
                        said("It can send other sentences now. They show up here once you say yes to them.", 15).lineSpacing(3)
                        Button("See the new sentences") { asking = next }
                            .font(Theme.text(15, .subheadline).weight(.semibold))
                            .foregroundStyle(Theme.ink)
                            .buttonStyle(Roomy())
                    }
                    .padding(16)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Theme.warnWash, in: .rect(cornerRadius: 16))
                    .padding(.bottom, 20)
                }
                heading("Last messages")
                Rows {
                    if messages.isEmpty { said("None yet", 16, Theme.muted).frame(maxWidth: .infinity, minHeight: 50, alignment: .leading) }
                    ForEach(messages.prefix(Things.kept)) { message in
                        VStack(alignment: .leading, spacing: 2) {
                            said(message.shown(yes))
                            said(message.long, 14, Theme.muted)
                        }
                        .padding(.vertical, 10)
                        .frame(maxWidth: .infinity, minHeight: 64, alignment: .leading)
                        .accessibilityElement(children: .combine)
                    }
                }
                heading("Messages it can send").padding(.top, 20)
                Rows {
                    ForEach(Array(thing.says.enumerated()), id: \.offset) { said($0.element).padding(.vertical, 12).frame(maxWidth: .infinity, minHeight: 50, alignment: .leading) }
                }
                aside("And one from nurb, when \(thing.short) goes quiet for 3 hours.").padding(.vertical, 16)
                Button {
                    (busy, failed) = (true, false)
                    Task {
                        defer { busy = false }
                        do {
                            try await state.stop(yes)
                            dismiss()
                        } catch { failed = true }
                    }
                } label: {
                    Text("Stop its messages")
                        .font(Theme.text(16, .callout).weight(.semibold))
                        .foregroundStyle(Theme.fail)
                        .opacity(busy ? 0 : 1)
                        .overlay { if busy { ProgressView() } }
                        .frame(maxWidth: .infinity, minHeight: 52)
                        .background(Theme.ground, in: .rect(cornerRadius: Theme.radius))
                        .contentShape(.rect)
                }
                .buttonStyle(.plain)
                .disabled(busy)
                .accessibilityIdentifier("thing-stop")
                .padding(.bottom, 10)
                if failed {
                    said("It can still send messages. Check the internet connection of this \(Things.device), then try again.", 14, Theme.fail).lineSpacing(3).padding(.horizontal, 16)
                } else {
                    aside("\(thing.itself.prefix(1).uppercased() + thing.itself.dropFirst()) goes on, it only stops writing to you. This works without your computer too.")
                }
            }
            .task(id: messages.count) { Alerts.shared.clear(thing: id) }
            .sheet(item: $asking) { thing in ThingSheet(thing: thing) { asking = nil } }
        } else {
            ThingPage(title: "Stopped") { aside("It sends no messages to this \(Things.device) now.") }
        }
    }

    private func heading(_ text: String) -> some View {
        said(text, 15).fontWeight(.semibold).padding(.horizontal, 16).padding(.bottom, 8).accessibilityAddTraits(.isHeader)
    }
}
