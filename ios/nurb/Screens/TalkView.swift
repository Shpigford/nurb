import SwiftUI

/// What was said, what is being said, and what this phone has not sent yet.
struct TalkView: View {
    let conversation: Conversation
    /// The part on the screen, which needs no card of its own.
    let part: Part?
    let edit: (Outgoing) -> Void
    let again: (Outgoing) -> Void
    /// The answer to a size the agent asked for, while it is being written.
    let sizing: Sizing
    let sizeFocus: FocusState<Bool>.Binding
    let answer: (ChatAsk, Sizing.Given) -> Void
    let photo: (ChatAsk) -> Void
    /// What to do next, for after a finished reply.
    let steps: [NextStep]
    let pick: (NextStep) -> Void
    @Environment(AppState.self) private var state
    @State private var position = ScrollPosition(edge: .bottom)

    /// How much there is, and how much of it is under the bottom edge.
    private struct Extent: Equatable {
        let content, window, below: CGFloat
    }

    private var now: ChatNow? { conversation.now }
    private var rowIDs: Set<String> { Set(conversation.rows.map(\.id)) }

    /// Written here and shown nowhere else yet.
    private var unsent: [Outgoing] {
        let shown = rowIDs.union(now.map { [$0.current?.id].compactMap { $0 } + $0.queue.map(\.id) } ?? [])
        return state.outbox.messages.filter { $0.chat == conversation.chat && !shown.contains($0.id) }
    }

    /// Offered under the last answer, and only while nothing else is waiting for the person.
    private var offered: [NextStep] {
        guard let now, now.phase == .idle, now.trouble == nil, now.notes.isEmpty, conversation.missing == 0, unsent.isEmpty,
            conversation.lastSaid?.mine == false else { return [] }
        return steps
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                ForEach(conversation.rows) { row($0) }
                if let current = now?.current, !rowIDs.contains(current.id) {
                    let local = mine(current.id)
                    Mine(
                        text: current.text, photos: local?.photos ?? [], more: local == nil ? current.photos : 0,
                        names: local?.files?.map(\.name) ?? current.files ?? [])
                }
                ForEach(conversation.said) { Said(agent: conversation.agent?.label, text: $0.text) }
                if let text = now?.text, !text.isEmpty { Said(agent: conversation.agent?.label, text: text) }
                ForEach(Array((now?.notes ?? []).enumerated()), id: \.offset) { Text($1).foregroundStyle(Theme.muted) }
                if let now { working(now) }
                if let trouble = now?.trouble, now?.busy == false { Trouble(text: trouble, retry: now?.retry == true ? { state.retry(conversation.chat) } : nil) }
                ForEach(now?.questions ?? []) { asked($0) }
                ForEach(now?.queue ?? []) { waiting($0) }
                ForEach(unsent) { pending($0) }
                if !offered.isEmpty {
                    FlowRow(spacing: 8) {
                        ForEach(offered) { step in
                            Button(step.label) { pick(step) }
                                .buttonStyle(StepButton())
                                .accessibilityIdentifier("next-\(step.id)")
                        }
                    }
                }
                if conversation.missing > 0 {
                    SizeCard(asks: conversation.asks, busy: conversation.busy, agent: conversation.agent?.label ?? "your agent", sizing: sizing, focus: sizeFocus, answer: answer, photo: photo)
                }
            }
            .font(Theme.text(16, .callout))
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.horizontal, 20)
            .padding(.vertical, 16)
        }
        .scrollPosition($position)
        .onAppear { if state.reach == .demo { position.scrollTo(edge: .top) } }
        // Follows the end from the end. Reading further up is left alone.
        .onScrollGeometryChange(for: Extent.self) {
            Extent(content: $0.contentSize.height, window: $0.containerSize.height, below: $0.contentSize.height - $0.visibleRect.maxY)
        } action: { was, now in
            // In the demo it is read from the beginning, by somebody who was not there.
            if state.reach != .demo, was.content != now.content || was.window != now.window, was.below < 40 { position.scrollTo(edge: .bottom) }
        }
        .onChange(of: offered) { was, now in if was.isEmpty, !now.isEmpty, state.reach != .demo { position.scrollTo(edge: .bottom) } }
        .onChange(of: unsent.count) { was, now in if now > was { position.scrollTo(edge: .bottom) } }
        .scrollDismissesKeyboard(.interactively)
        .accessibilityIdentifier("talk")
    }

    private func mine(_ id: String) -> Outgoing? { state.outbox.messages.first { $0.id == id } }

    @ViewBuilder private func row(_ row: ChatRow) -> some View {
        if let plan = row.plan {
            PlanCard(plan: plan)
        } else if let size = row.size {
            Text("\(size.name) changed from \(millimeters(size.was)) to \(millimeters(size.mm))")
                .font(Theme.text(14, .footnote))
                .foregroundStyle(Theme.muted)
        } else if let id = row.part {
            if id != part?.id, let written = state.library?.part(id) {
                NavigationLink(value: Place.part(id)) {
                    HStack(spacing: 12) {
                        Picture(part: written).frame(width: 48, height: 40)
                        Text(written.name).fontWeight(.semibold).foregroundStyle(Theme.ink)
                        Spacer()
                        Image(systemName: "chevron.right").font(.footnote.weight(.semibold)).foregroundStyle(Theme.muted)
                    }
                    .padding(12)
                    .overlay { RoundedRectangle(cornerRadius: 14).strokeBorder(Theme.line, lineWidth: 1) }
                    .contentShape(.rect)
                }
                .buttonStyle(.plain)
            }
        } else if row.did {
            Text(row.text ?? "")
                .font(Theme.text(14, .footnote))
                .foregroundStyle(Theme.muted)
                .textSelection(.enabled)
        } else if row.mine == true {
            VStack(alignment: .trailing, spacing: 6) {
                if row.fromLibrary == true { caption("From library chat") }
                Mine(text: row.text ?? "", files: row.files ?? [])
            }
        } else {
            let who = row.agent ?? conversation.agent?.label
            Said(agent: row.fromLibrary == true ? [who, "From library chat"].compactMap { $0 }.joined(separator: " · ") : who, text: row.text ?? "")
        }
    }

    @ViewBuilder private func working(_ now: ChatNow) -> some View {
        if now.phase == .restoring || now.busy, now.questions.isEmpty {
            TimelineView(.periodic(from: conversation.heard, by: 10)) { time in
                HStack(spacing: 8) {
                    Circle().fill(Theme.accent).frame(width: 8, height: 8)
                    Text(doing(now, quiet: now.quietS + Int(time.date.timeIntervalSince(conversation.heard))))
                        .font(Theme.text(15, .subheadline))
                        .foregroundStyle(Theme.muted)
                }
                .accessibilityElement(children: .combine)
                .accessibilityIdentifier("working")
            }
        }
    }

    private func doing(_ now: ChatNow, quiet: Int) -> String {
        let name = now.agent.label
        switch now.phase {
        case .restoring: return "Reading the conversation"
        case .starting: return "Starting \(name)"
        case .stopping: return "Stopping"
        case .idle, .working:
            if let doing = now.doing { return "\(name) is \(doing)" }
            if !now.text.isEmpty { return "\(name) is answering" }
            // An agent plans in silence, and a line that never changes reads as a hang.
            return quiet < 30 ? "\(name) is thinking" : "\(name) is thinking (\(quiet < 60 ? "\(quiet) s" : "\(quiet / 60) min"))"
        }
    }

    private func asked(_ question: ChatNow.Question) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(question.title).lineSpacing(3).foregroundStyle(Theme.ink)
            FlowRow(spacing: 8) {
                ForEach(question.options, id: \.optionId) { option in
                    Button(option.name) { state.answer(question, option.optionId, in: conversation.chat) }
                        .buttonStyle(SmallButton())
                }
            }
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Theme.raised, in: .rect(cornerRadius: 14))
    }

    /// In line behind the turn that is running.
    @ViewBuilder private func waiting(_ message: ChatNow.Message) -> some View {
        let mine = mine(message.id)
        VStack(alignment: .trailing, spacing: 6) {
            Mine(
                text: message.text, photos: mine?.photos ?? [], more: mine == nil ? message.photos : 0,
                names: mine?.files?.map(\.displayName) ?? message.files ?? [], dashed: true)
            if let mine {
                caption("Goes next, when this is done.")
                actions(mine)
            } else {
                caption(message.mine ? "Goes next, when this is done." : "Waiting on \(state.computer?.name ?? "your computer")")
            }
        }
    }

    private func pending(_ message: Outgoing) -> some View {
        VStack(alignment: .trailing, spacing: 6) {
            Mine(text: message.sentText, photos: message.photos, names: message.files?.map(\.displayName) ?? [], scans: message.scans?.count ?? 0, dashed: true)
            switch message.state {
            case .held(let why):
                caption(why).foregroundStyle(Theme.inkSoft)
                actions(message)
            case .waiting where state.reach != .connected:
                caption("Waiting for \(state.computer?.name ?? "your computer"). It sends when nurb is open there.")
                actions(message)
            case .handing where state.reach != .connected:
                caption("The connection went while this was sending. It finishes when \(state.computer?.name ?? "your computer") is in reach.")
            case .waiting, .handing: caption("Sending")
            case .sent: caption("Sent")
            }
        }
        .accessibilityIdentifier("unsent")
    }

    private func caption(_ text: String) -> some View {
        Text(text)
            .font(Theme.text(14, .footnote))
            .multilineTextAlignment(.trailing)
            .foregroundStyle(Theme.muted)
            .frame(maxWidth: 290, alignment: .trailing)
            .frame(maxWidth: .infinity, alignment: .trailing)
    }

    private func actions(_ message: Outgoing) -> some View {
        HStack(spacing: 20) {
            if case .held = message.state { Button("Send again") { again(message) }.foregroundStyle(Theme.ink) }
            Button("Edit") { edit(message) }.foregroundStyle(Theme.ink)
            Button("Delete") { Task { if await state.take(message) != nil { state.outbox.remove(message.id) } } }.foregroundStyle(Theme.fail)
        }
        .font(Theme.text(15, .subheadline).weight(.semibold))
        .buttonStyle(Roomy())
    }
}

func millimeters(_ value: Double) -> String {
    value.formatted(.number.precision(.fractionLength(0...2)).grouping(.never)) + " mm"
}

/// Something the person said.
private struct Mine: View {
    let text: String
    var files: [ChatRow.File] = []
    /// Photos still on this phone.
    var photos: [String] = []
    /// Photos this phone has no picture of.
    var more = 0
    /// Attached non-image filenames from the outbox or live queue.
    var names: [String] = []
    /// Scans of the object still on this phone.
    var scans = 0
    var dashed = false
    @Environment(AppState.self) private var state

    var body: some View {
        VStack(alignment: .trailing, spacing: 6) {
            let pictures = files.compactMap { $0.picture.flatMap { Data(base64Encoded: $0) } } + photos.compactMap { state.outbox.photo($0)?.data }
            // A scan arrives as scan.stl, which a person knows as the scan they made.
            let shownNames =
                files.filter { $0.picture == nil }.map { $0.name.lowercased() == "scan.stl" ? "Scan of the object" : $0.name } + names
            if !pictures.isEmpty {
                HStack(spacing: 6) {
                    ForEach(Array(pictures.enumerated()), id: \.offset) { Thumb(data: $1) }
                }
                .accessibilityElement()
                .accessibilityLabel(pictures.count == 1 ? "1 photo" : "\(pictures.count) photos")
                .accessibilityIdentifier("message-photos")
            }
            if !shownNames.isEmpty {
                VStack(alignment: .trailing, spacing: 4) {
                    ForEach(Array(shownNames.enumerated()), id: \.offset) { _, name in
                        HStack(spacing: 6) {
                            Image(systemName: name == "Scan of the object" ? "cube.transparent" : "doc.text")
                                .font(.system(size: 13, weight: .medium))
                            Text(name)
                                .lineLimit(1)
                                .truncationMode(.middle)
                        }
                        .font(Theme.text(14, .footnote).weight(.medium))
                        .foregroundStyle(Theme.inkSoft)
                        .padding(.horizontal, 10)
                        .padding(.vertical, 6)
                        .background(Theme.raised, in: .rect(cornerRadius: 10))
                    }
                }
                .accessibilityIdentifier("message-files")
            }
            if more > 0 { Text(more == 1 ? "1 photo" : "\(more) photos").font(Theme.text(14, .footnote)).foregroundStyle(Theme.muted) }
            if scans > 0 { Text("Scan of the object").font(Theme.text(14, .footnote)).foregroundStyle(Theme.muted) }
            let (spots, words) = Spot.split(text)
            if !spots.isEmpty {
                VStack(alignment: .trailing, spacing: 6) {
                    ForEach(Array(spots.enumerated()), id: \.offset) { at, _ in SpotChip(number: at + 1) }
                }
            }
            if !words.isEmpty {
                Text(words)
                    .lineSpacing(3)
                    .foregroundStyle(Theme.ink)
                    .textSelection(.enabled)
                    .padding(.horizontal, 14)
                    .padding(.vertical, 10)
                    .background { if !dashed { RoundedRectangle(cornerRadius: 18).fill(Theme.stage) } }
                    .overlay { if dashed { RoundedRectangle(cornerRadius: 18).strokeBorder(Theme.panelEdge, style: .init(lineWidth: 1, dash: [4, 3])) } }
            }
        }
        .frame(maxWidth: 290, alignment: .trailing)
        .frame(maxWidth: .infinity, alignment: .trailing)
    }
}

private struct Thumb: View {
    let data: Data
    @State private var image: UIImage?

    var body: some View {
        Theme.raised
            .overlay { if let image { Image(uiImage: image).resizable().scaledToFill() } }
            .frame(width: 88, height: 88)
            .clipShape(.rect(cornerRadius: 14))
            .task(id: data) { image = await UIImage(data: data)?.byPreparingThumbnail(ofSize: .init(width: 264, height: 264)) }
    }
}

/// Something the agent said.
private struct Said: View {
    let agent: String?
    let text: String

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            if let agent { Text(agent).font(Theme.text(14, .footnote)).foregroundStyle(Theme.muted) }
            VStack(alignment: .leading, spacing: 10) {
                ForEach(Array(Prose.read(text).enumerated()), id: \.offset) { _, block in
                    switch block {
                    case .paragraph(let words): Text(Prose.inline(words))
                    case .heading(let words): Text(Prose.inline(words)).fontWeight(.semibold).foregroundStyle(Theme.ink)
                    case .item(let mark, let words):
                        HStack(alignment: .firstTextBaseline, spacing: 8) {
                            Text(mark).foregroundStyle(Theme.muted)
                            Text(Prose.inline(words))
                        }
                    case .code(let words):
                        Text(words).font(Theme.measure(13)).padding(12).frame(maxWidth: .infinity, alignment: .leading)
                            .background(Theme.raised, in: .rect(cornerRadius: Theme.radius))
                    }
                }
            }
            .lineSpacing(4)
            .foregroundStyle(Theme.inkSoft)
            .tint(Theme.action)
            .textSelection(.enabled)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// What is going to be built, as soon as the agent has said so, while a wrong number is
/// still easy to catch.
private struct PlanCard: View {
    let plan: ChatRow.Plan

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            VStack(alignment: .leading, spacing: 4) {
                Text("The plan").fontWeight(.semibold).foregroundStyle(Theme.ink)
                if let summary = plan.summary { Text(summary).lineSpacing(3).foregroundStyle(Theme.inkSoft) }
            }
            VStack(spacing: 0) {
                ForEach(Array(plan.sizes.enumerated()), id: \.offset) { _, size in
                    HStack(spacing: 12) {
                        VStack(alignment: .leading, spacing: 0) {
                            Text(size.name).foregroundStyle(Theme.ink)
                            Text(size.source).font(Theme.text(14, .footnote)).foregroundStyle(Theme.muted)
                        }
                        Spacer(minLength: 0)
                        Text((size.guess ? "~" : "") + millimeters(size.mm)).font(Theme.measure(14, .subheadline)).foregroundStyle(Theme.ink)
                    }
                    .padding(.vertical, 9)
                    .overlay(alignment: .top) { Theme.line.frame(height: 1) }
                    .accessibilityElement(children: .combine)
                }
            }
            if !plan.doneWhen.isEmpty {
                VStack(alignment: .leading, spacing: 6) {
                    Text("Done when").font(Theme.text(14, .footnote)).foregroundStyle(Theme.muted)
                    ForEach(plan.doneWhen, id: \.self) { item in
                        HStack(alignment: .firstTextBaseline, spacing: 8) {
                            Text("•").foregroundStyle(Theme.muted).accessibilityHidden(true)
                            Text(item).lineSpacing(3).foregroundStyle(Theme.inkSoft)
                        }
                    }
                }
                .padding(.top, 8)
                .frame(maxWidth: .infinity, alignment: .leading)
                .overlay(alignment: .top) { Theme.line.frame(height: 1) }
            }
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .overlay { RoundedRectangle(cornerRadius: 14).strokeBorder(Theme.line, lineWidth: 1) }
        .accessibilityElement(children: .contain)
        .accessibilityIdentifier("plan")
    }
}

/// Why the last turn did not finish.
private struct Trouble: View {
    let text: String
    let retry: (() -> Void)?

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(text).lineSpacing(3).foregroundStyle(Theme.ink).accessibilityIdentifier("trouble")
            if let retry { Button("Try again", action: retry).buttonStyle(SmallButton()) }
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Theme.warnWash, in: .rect(cornerRadius: 14))
    }
}

struct SmallButton: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(Theme.text(15, .subheadline).weight(.semibold))
            .foregroundStyle(Theme.ink)
            .padding(.horizontal, 14)
            .frame(minHeight: 36)
            .background(Theme.ground, in: .rect(cornerRadius: 8))
            .opacity(configuration.isPressed ? 0.7 : 1)
            .contentShape(.rect.inset(by: -4))
    }
}

/// A next step, on the conversation's own ground.
private struct StepButton: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(Theme.text(15, .subheadline).weight(.semibold))
            .foregroundStyle(Theme.ink)
            .padding(.horizontal, 14)
            .frame(minHeight: 44)
            .overlay { RoundedRectangle(cornerRadius: 8).strokeBorder(Theme.line, lineWidth: 1) }
            .opacity(configuration.isPressed ? 0.7 : 1)
            .contentShape(.rect)
    }
}

/// Words as a button, with room around them for a finger.
struct Roomy: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label.opacity(configuration.isPressed ? 0.6 : 1).padding(.vertical, 4).contentShape(.rect.inset(by: -10))
    }
}

/// Buttons side by side, and under each other when they do not fit.
private struct FlowRow<Content: View>: View {
    let spacing: CGFloat
    @ViewBuilder let content: Content

    var body: some View {
        ViewThatFits(in: .horizontal) {
            HStack(spacing: spacing) { content }
            VStack(alignment: .leading, spacing: spacing) { content }
        }
    }
}
