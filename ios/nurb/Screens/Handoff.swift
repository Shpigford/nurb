import SwiftUI
import UIKit

/// What is being done with a finished part, and what came of it.
@MainActor @Observable
final class Handoff {
    enum Now: Equatable {
        case idle
        case working(String)
        case done(String)
        case failed(String)
    }

    private(set) var now = Now.idle
    /// The 3MF, once it is here, for the system's own sheet.
    var file: SharedFile?
    private var count = 0

    var working: Bool { if case .working = now { true } else { false } }

    /// `work` gives the words for when it is done, or nothing when that shows by itself.
    func run(_ doing: String, _ work: @escaping () async throws -> String?) {
        guard !working else { return }
        count += 1
        let this = count
        now = .working(doing)
        Task {
            do {
                let said = try await work()
                now = said.map(Now.done) ?? .idle
                guard said != nil else { return }
                AccessibilityNotification.Announcement(said!).post()
                try? await Task.sleep(for: .seconds(8))
                if this == count { now = .idle }
            } catch let refusal as Connection.Refusal {
                now = .failed(refusal.message)
            } catch {
                now = .failed("The connection ended before your computer answered. It may have done this anyway, so look before you try again.")
            }
        }
    }

    /// The part is another one now, so what was said about the last one is not true of it.
    func forget() {
        if !working { now = .idle }
    }
}

struct SharedFile: Identifiable {
    let url: URL
    var id: URL { url }
}

/// The system's sheet for sending a file somewhere.
struct ShareSheet: UIViewControllerRepresentable {
    let file: SharedFile

    func makeUIViewController(context: Context) -> UIActivityViewController {
        UIActivityViewController(activityItems: [file.url], applicationActivities: nil)
    }

    func updateUIViewController(_: UIActivityViewController, context: Context) {}
}

/// Under the status of a finished part: the way into the slicer, or how that is going.
struct HandoffRow: View {
    let handoff: Handoff
    /// The slicer on the computer. Nil when there is none, or the part is not ready for it.
    let slicer: String?
    let computer: String
    let open: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            switch handoff.now {
            case .working(let words): row { ProgressView() } words: { Text(words) }
            case .done(let words):
                row {
                    Image(systemName: "checkmark").font(.system(size: 11, weight: .bold)).foregroundStyle(.white)
                        .frame(width: 22, height: 22).background(Theme.pass, in: .circle)
                } words: { Text(words) }
            case .failed(let words):
                Text(words).font(Theme.text(15, .subheadline)).lineSpacing(3).foregroundStyle(Theme.fail)
                    .fixedSize(horizontal: false, vertical: true)
                button
            case .idle: button
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    @ViewBuilder private var button: some View {
        if let slicer {
            Button(action: open) {
                VStack(spacing: 0) {
                    Text("Open in \(slicer)").font(Theme.text().weight(.semibold))
                    Text("on \(computer)").font(Theme.text(14, .footnote)).lineLimit(1)
                }
                .padding(.horizontal, 16)
                .padding(.vertical, 8)
                .foregroundStyle(.white)
                .frame(maxWidth: .infinity, minHeight: 56)
                .background(Theme.action, in: .rect(cornerRadius: Theme.radius))
                .contentShape(.rect)
            }
            .buttonStyle(.plain)
            .accessibilityIdentifier("open-in-slicer")
        }
    }

    private func row(@ViewBuilder mark: () -> some View, @ViewBuilder words: () -> some View) -> some View {
        HStack(spacing: 12) {
            mark()
            words().font(Theme.text(16, .callout)).foregroundStyle(Theme.ink)
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 8)
        .frame(maxWidth: .infinity, minHeight: 56, alignment: .leading)
        .background(Theme.raised, in: .rect(cornerRadius: Theme.radius))
    }
}

/// Offered while the person waits, because that is when it is clear what it is for.
struct TellMe: View {
    @Environment(AppState.self) private var state

    private var title: String {
        state.ops.contains("printers.list") ? "Enable part and print alerts" : "Tell me when it's ready"
    }

    var body: some View {
        Button {
            Task { await Alerts.shared.ask() }
        } label: {
            Label(title, systemImage: "bell")
                .font(Theme.text().weight(.semibold))
                .foregroundStyle(Theme.ink)
                .frame(maxWidth: .infinity, minHeight: 48)
                .background(Theme.raised, in: .rect(cornerRadius: Theme.radius))
                .contentShape(.rect)
        }
        .buttonStyle(.plain)
        .accessibilityIdentifier("tell-me")
    }
}

/// What to do with a finished part, and the questions before anything becomes public.
struct ShareMenu: View {
    let part: Part
    let slicer: String?
    /// False when nothing in it is printed, so there is no file to share.
    let printed: Bool
    let handoff: Handoff
    let open: () -> Void
    @Environment(AppState.self) private var state
    @State private var review: AppState.LinkReview?
    @State private var making = false
    @State private var updating = false
    @State private var ending = false

    private var computer: String { state.computer?.name ?? "your computer" }

    var body: some View {
        Menu("Share", systemImage: "square.and.arrow.up") {
            if let slicer { Button("Open in \(slicer)", action: open) }
            if printed {
                Button("Share the 3MF file") {
                    handoff.run("Getting the file from \(computer)") {
                        handoff.file = SharedFile(url: try await state.file(of: part))
                        return nil
                    }
                }
            }
            Button("Copy a link") {
                if let link = part.link, link.current {
                    copy(link.url)
                } else if state.ops.contains("part.review") {
                    handoff.run("Checking what’s included") {
                        review = try await state.reviewLink(part)
                        if part.link == nil { making = true } else { updating = true }
                        return nil
                    }
                } else {
                    review = nil
                    if part.link == nil { making = true } else { updating = true }
                }
            }
            if part.link != nil { Button("Turn off the link", role: .destructive) { ending = true } }
        }
        .disabled(state.reach != .connected || part.state != .built || handoff.working)
        .accessibilityIdentifier("share")
        .confirmationDialog("Make a public link?", isPresented: $making, titleVisibility: .visible) {
            Button("Make the link and copy it") { make("Making the link") }
        } message: {
            Text(Self.disclosure(for: review))
        }
        .confirmationDialog("The link shows an older version", isPresented: $updating, titleVisibility: .visible) {
            Button("Update it and copy") { make("Updating the link") }
            Button("Copy it as it is") { if let link = part.link { copy(link.url) } }
        } message: {
            Text("Updating changes what everyone with the link sees.\n\n" + Self.disclosure(for: review))
        }
        .confirmationDialog("Turn off the link?", isPresented: $ending, titleVisibility: .visible) {
            Button("Turn it off", role: .destructive) {
                handoff.run("Turning off the link") {
                    try await state.unlink(part)
                    return "The link is off."
                }
            }
        } message: {
            Text("It stops working for everyone who has it.")
        }
    }

    static func disclosure(for review: AppState.LinkReview?) -> String {
        review?.summary ?? "Anyone with the link can download this part, its source and notes. This older computer also shares project files, including code this part doesn’t use."
    }

    private func make(_ doing: String) {
        handoff.run(doing) {
            UIPasteboard.general.string = try await state.link(to: part, digest: review?.digest)
            return "Link copied. Anyone who has it can see this part."
        }
    }

    private func copy(_ url: String) {
        handoff.run("Copying the link") {
            UIPasteboard.general.string = url
            return "Link copied. Anyone who has it can see this part."
        }
    }
}
