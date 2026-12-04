import SwiftUI

/// Where a message is written, with its photos, on the library and under a part.
struct Composer: View {
    @Environment(AppState.self) private var state
    let placeholder: String
    @Binding var text: String
    @Binding var photos: [Photo]
    /// Places on the part that go with the words.
    var spots: Binding<[Spot]> = .constant([])
    /// A scan of the object the part is for, made on this phone.
    var scan: Binding<Scan?> = .constant(nil)
    /// Opens the scanner. Nil where the screen offers none.
    var scanning: Binding<Bool>? = nil
    var focus: FocusState<Bool>.Binding
    /// Stops the turn that is running. Nil when none is.
    var stop: (() -> Void)?
    /// Whether the camera is open. The screen's, because this view is made anew when an
    /// iPhone is turned, and the camera with the photos in it must not go with it.
    @Binding var taking: Bool
    let send: () -> Void

    private var crowded: Bool { photos.count > Photo.most }
    private var empty: Bool { photos.isEmpty && scan.wrappedValue == nil && text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }
    private var open: Bool { focus.wrappedValue || !empty || !spots.wrappedValue.isEmpty }

    var body: some View {
        // The field stays the same view in both, or opening it would close the keyboard.
        let layout = open ? AnyLayout(VStackLayout(alignment: .leading, spacing: 4)) : AnyLayout(HStackLayout(spacing: 4))
        VStack(alignment: .leading, spacing: 8) {
            if !photos.isEmpty {
                HStack(spacing: 8) {
                    ForEach(photos) { photo in Shot(photo: photo, side: 64) { photos.removeAll { $0.id == photo.id } } }
                }
                .padding(.horizontal, 6)
                .padding(.top, 6)
                if crowded {
                    Text("Three photos at most. Take one out to send.").font(Theme.text(14, .footnote)).foregroundStyle(Theme.fail).padding(.horizontal, 6)
                }
            }
            if scan.wrappedValue != nil {
                ScanChip { scan.wrappedValue = nil }.padding(.horizontal, 6).padding(.top, 6)
            }
            if !spots.wrappedValue.isEmpty {
                ScrollView(.horizontal) {
                    HStack(spacing: 8) {
                        ForEach(Array(spots.wrappedValue.enumerated()), id: \.element.id) { at, spot in
                            SpotChip(number: at + 1) { spots.wrappedValue.removeAll { $0 == spot } }
                        }
                    }
                    .padding(.horizontal, 6)
                }
                .scrollIndicators(.hidden)
                .padding(.top, 6)
            }
            layout {
                if !open {
                    camera
                    scanner
                }
                TextField(placeholder, text: $text, prompt: Text(placeholder).foregroundStyle(Theme.muted), axis: .vertical)
                    .lineLimit(1...6)
                    .focused(focus)
                    .foregroundStyle(Theme.ink)
                    .padding(.horizontal, open ? 12 : 0)
                    .padding(.vertical, 11)
                    // A keyboard on an iPad: Return sends, and Shift makes a new line.
                    .onKeyPress(keys: [.return], phases: .down) { press in
                        guard !press.modifiers.contains(.shift) else { return .ignored }
                        if !empty, !crowded { send() }
                        return .handled
                    }
                    .accessibilityIdentifier("composer")
                if open {
                    HStack(spacing: 8) {
                        camera
                        scanner
                        Spacer()
                        stopButton
                        Button(action: send) {
                            Image(systemName: "arrow.up")
                                .font(.system(size: 18, weight: .bold))
                                .foregroundStyle(.white)
                                .frame(width: 44, height: 44)
                                .background(Theme.action, in: .circle)
                        }
                        .disabled(empty || crowded)
                        .opacity(empty || crowded ? 0.35 : 1)
                        .accessibilityLabel(stop == nil ? "Send" : "Send after this")
                        .accessibilityIdentifier("send")
                    }
                } else {
                    stopButton
                }
            }
        }
        .padding(6)
        .background(Theme.ground, in: .rect(cornerRadius: 28))
        .overlay { RoundedRectangle(cornerRadius: 28).strokeBorder(Theme.panelEdge, lineWidth: 1) }
        .contentShape(.rect(cornerRadius: 28))
        .onTapGesture { focus.wrappedValue = true }
        .buttonStyle(.plain)
        .dropDestination(for: DroppedPhoto.self) { dropped, _ in
            add(dropped.map(\.data))
            return true
        }
    }

    private var camera: some View {
        Button { taking = true } label: {
            Image(systemName: "camera")
                .font(.system(size: 20, weight: .medium))
                .foregroundStyle(Theme.ink)
                .frame(width: 44, height: 44)
                .contentShape(.rect)
        }
        .disabled(photos.count >= Photo.most)
        .opacity(photos.count >= Photo.most ? 0.35 : 1)
        .accessibilityLabel("Add photos")
        .accessibilityIdentifier("add-photos")
    }

    /// Only on a phone that can scan, talking to a computer that takes scans, and one at a time.
    @ViewBuilder private var scanner: some View {
        if let scanning, state.scans, scan.wrappedValue == nil {
            Button { scanning.wrappedValue = true } label: {
                Image(systemName: "cube.transparent")
                    .font(.system(size: 20, weight: .medium))
                    .foregroundStyle(Theme.ink)
                    .frame(width: 44, height: 44)
                    .contentShape(.rect)
            }
            .accessibilityLabel("Scan an object")
            .accessibilityIdentifier("scan-object")
        }
    }

    @ViewBuilder private var stopButton: some View {
        if let stop {
            Button(action: stop) {
                RoundedRectangle(cornerRadius: 3)
                    .fill(Theme.ground)
                    .frame(width: 14, height: 14)
                    .frame(width: 44, height: 44)
                    .background(Theme.ink, in: .circle)
            }
            .accessibilityLabel("Stop")
            .accessibilityIdentifier("stop")
        }
    }

    private func add(_ pictures: [Data]) {
        Task {
            for picture in pictures where photos.count < Photo.most {
                if let photo = await Task.detached(operation: { Photo(picture) }).value { photos.append(photo) }
            }
        }
    }
}

/// The number a place on the part has, there and in the message about it.
struct SpotMark: View {
    let number: Int
    var side: CGFloat = 22

    var body: some View {
        Text("\(number)")
            .font(.system(size: side * 0.6, weight: .bold))
            .foregroundStyle(Theme.ground)
            .frame(width: side, height: side)
            .background(Theme.ink, in: .circle)
    }
}

/// A place on the part that goes with a message.
struct SpotChip: View {
    let number: Int
    var remove: (() -> Void)?

    var body: some View {
        HStack(spacing: 8) {
            SpotMark(number: number)
            Text("This spot").font(Theme.text(15, .subheadline).weight(.semibold)).foregroundStyle(Theme.ink)
            if let remove {
                Button(action: remove) {
                    Image(systemName: "xmark").font(.system(size: 11, weight: .bold)).foregroundStyle(Theme.muted)
                        .contentShape(.rect.inset(by: -16))
                }
                .accessibilityLabel("Remove spot \(number)")
            }
        }
        .padding(.leading, 7)
        .padding(.trailing, 12)
        .frame(minHeight: 36)
        .background(Theme.raised, in: .rect(cornerRadius: Theme.radius))
        .accessibilityElement(children: .contain)
        .accessibilityIdentifier("spot-\(number)")
    }
}

/// A scan not sent yet, with the way to take it out.
struct ScanChip: View {
    let remove: () -> Void

    var body: some View {
        HStack(spacing: 8) {
            Image(systemName: "cube.transparent").font(.system(size: 15, weight: .semibold)).foregroundStyle(Theme.ink)
            Text("Scan of the object").font(Theme.text(15, .subheadline).weight(.semibold)).foregroundStyle(Theme.ink)
            Button(action: remove) {
                Image(systemName: "xmark").font(.system(size: 11, weight: .bold)).foregroundStyle(Theme.muted)
                    .contentShape(.rect.inset(by: -16))
            }
            .accessibilityLabel("Remove the scan")
        }
        .padding(.horizontal, 12)
        .frame(minHeight: 36)
        .background(Theme.raised, in: .rect(cornerRadius: Theme.radius))
        .accessibilityElement(children: .contain)
        .accessibilityIdentifier("scan-chip")
    }
}

/// A photo not sent yet, with the way to take it out.
struct Shot: View {
    let photo: Photo
    let side: CGFloat
    let remove: () -> Void
    @State private var image: UIImage?

    var body: some View {
        Color.gray.opacity(0.3)
            .overlay { if let image { Image(uiImage: image).resizable().scaledToFill() } }
            .frame(width: side, height: side)
            .clipShape(.rect(cornerRadius: 16))
            .overlay(alignment: .topTrailing) {
                Button(action: remove) {
                    Image(systemName: "xmark")
                        .font(.system(size: 10, weight: .bold))
                        .foregroundStyle(.white)
                        .frame(width: 22, height: 22)
                        .background(.black.opacity(0.75), in: .circle)
                        .padding(4)
                        .frame(width: 44, height: 44, alignment: .topTrailing)
                        .contentShape(.rect)
                }
                .accessibilityLabel("Remove photo")
            }
            .task(id: photo.id) { image = await photo.image?.byPreparingThumbnail(ofSize: .init(width: side * 4, height: side * 4)) }
    }
}

/// Asks once for each agent, before the first words go to it.
struct AgreeSheet: View {
    let agent: Agent
    let agreed: (Agent) -> Void
    @Environment(AppState.self) private var state
    @Environment(\.dismiss) private var dismiss
    @State private var height: CGFloat = 520

    private var computer: String { state.computer?.name ?? "your computer" }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                Text("Send this to \(agent.label)?")
                    .font(Theme.title(26))
                    .tracking(-0.5)
                    .accessibilityAddTraits(.isHeader)
                Text(
                    "\(agent.label) designs your part. It runs on \(computer) with your own \(agent.label) account, and these go from there to \(agent.maker == agent.label ? "the company that makes it" : "\(agent.maker), the company that makes it"):"
                )
                .lineSpacing(4)
                .foregroundStyle(Theme.inkSoft)
                VStack(alignment: .leading, spacing: 0) {
                    ForEach(["Your messages", "The photos you add", "The design and sizes of the part"], id: \.self) { item in
                        Text(item)
                            .padding(.vertical, 12)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .overlay(alignment: .top) { Theme.line.frame(height: 1) }
                    }
                }
                .overlay(alignment: .bottom) { Theme.line.frame(height: 1) }
                VStack(spacing: 4) {
                    Button("Agree and send") {
                        state.agree(to: agent)
                        dismiss()
                        agreed(agent)
                    }
                    .buttonStyle(MainButton())
                    .accessibilityIdentifier("agree")
                    Button("Not now") { dismiss() }
                        .font(Theme.text(16, .callout).weight(.medium))
                        .frame(maxWidth: .infinity, minHeight: 48)
                        .accessibilityIdentifier("not-now")
                }
            }
            .padding(.horizontal, 24)
            .padding(.top, 32)
            .onGeometryChange(for: CGFloat.self, of: \.size.height) { height = $0 }
        }
        .scrollBounceBehavior(.basedOnSize)
        .font(Theme.text())
        .foregroundStyle(Theme.ink)
        .presentationDetents([.height(height + 12)])
        .presentationBackground(Theme.ground)
    }
}

extension View {
    /// Shows the agreement when there is an agent to agree to, and goes on from there.
    func asks(_ agent: Binding<Agent?>, then send: @escaping (Agent) -> Void) -> some View {
        sheet(item: agent) { AgreeSheet(agent: $0, agreed: send) }
    }
}

extension Agent: Identifiable {}
