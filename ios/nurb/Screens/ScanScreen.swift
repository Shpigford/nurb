import AVFoundation
import SwiftUI
import VisionKit

/// Points the camera at the computer's screen, or takes the link by hand.
struct ScanScreen: View {
    @Environment(AppState.self) private var state
    @Environment(\.dismiss) private var dismiss
    @State private var camera: Camera = .asking
    @State private var working = false
    @State private var problem: String?
    @State private var last: String?

    private enum Camera { case asking, on, denied, missing }

    var body: some View {
        ZStack {
            Color(uiColor: UIColor(hex: 0x1b2029)).ignoresSafeArea()
            if camera == .on {
                Scanner { read($0) }.ignoresSafeArea()
                LinearGradient(
                    stops: [.init(color: .black.opacity(0.72), location: 0), .init(color: .clear, location: 0.42)],
                    startPoint: .top, endPoint: .bottom
                ).ignoresSafeArea().allowsHitTesting(false)
            }
            VStack(alignment: .leading, spacing: 0) {
                Button { dismiss() } label: {
                    Image(systemName: "xmark")
                        .font(.system(size: 17, weight: .semibold))
                        .frame(width: 44, height: 44)
                        .background(.white.opacity(0.15), in: .circle)
                }
                .accessibilityLabel("Close")
                .padding(.bottom, 24)
                Text("Scan the code on your computer")
                    .font(Theme.title(28))
                    .tracking(-0.5)
                    .padding(.bottom, 8)
                Text("In nurb, open Settings, then Phones, and choose Connect a phone.")
                    .lineSpacing(4)
                    .foregroundStyle(.white.opacity(0.85))
                Spacer(minLength: 24)
                middle.frame(maxWidth: .infinity)
                Spacer(minLength: 24)
                PasteLink { read($0) }.disabled(working)
            }
            .padding(.horizontal, 24)
            .padding(.vertical, 8)
            .frame(maxWidth: 560)
        }
        .font(Theme.text())
        .foregroundStyle(.white)
        .tint(.white)
        .preferredColorScheme(.dark)
        .task { await askForCamera() }
    }

    @ViewBuilder private var middle: some View {
        if working {
            VStack(spacing: 14) {
                ProgressView().controlSize(.large)
                Text("Connecting").font(Theme.text().weight(.semibold))
            }
        } else if let problem {
            note(problem)
        } else {
            switch camera {
            case .asking: EmptyView()
            case .on: Corners().stroke(.white, style: .init(lineWidth: 4, lineCap: .round)).frame(width: 248, height: 248)
            case .denied:
                VStack(spacing: 16) {
                    note("nurb can't use the camera. Allow it in Settings, or copy the link on your computer instead.")
                    Link("Open Settings", destination: URL(string: UIApplication.openSettingsURLString)!)
                        .font(Theme.text().weight(.semibold))
                        .frame(minHeight: 44)
                }
            case .missing: note("There is no camera here. Copy the link on your computer instead.")
            }
        }
    }

    private func note(_ text: String) -> some View {
        Text(text)
            .lineSpacing(4)
            .multilineTextAlignment(.center)
            .padding(20)
            .background(.black.opacity(0.6), in: .rect(cornerRadius: Theme.radius))
            .accessibilityIdentifier("scan-note")
    }

    private func askForCamera() async {
        guard DataScannerViewController.isSupported else {
            camera = .missing
            return
        }
        camera = await AVCaptureDevice.requestAccess(for: .video) ? .on : .denied
    }

    private func read(_ text: String) {
        guard !working else { return }
        guard let code = PairingCode(text) else {
            // The scanner keeps seeing the same wrong code, which is worth saying once.
            if text != last { problem = "That is not a nurb code. Choose Connect a phone in nurb on your computer to get one." }
            last = text
            return
        }
        guard text != last else { return }
        last = text
        working = true
        problem = nil
        Task {
            do {
                try await state.pair(code)
                dismiss()
            } catch {
                problem = error.localizedDescription
                // Reaching the computer can work the second time; a used code cannot.
                if case AppState.PairingTrouble.used = error {} else { last = nil }
            }
            working = false
        }
    }
}

/// The system's own button, because iOS lets it read the clipboard without stopping to ask.
private struct PasteLink: View {
    let pasted: (String) -> Void

    var body: some View {
        HStack(spacing: 16) {
            Text("Or copy the link there and paste it here")
                .font(Theme.text(16, .callout))
                .foregroundStyle(.white.opacity(0.85))
                .frame(maxWidth: .infinity, alignment: .leading)
            PasteButton(payloadType: String.self) { texts in
                Task { @MainActor in pasted(texts.first ?? "") }
            }
            .labelStyle(.titleAndIcon)
            .buttonBorderShape(.roundedRectangle(radius: Theme.radius))
            .controlSize(.large)
            .tint(Color(uiColor: UIColor(hex: 0xd6380e)))
            .accessibilityIdentifier("paste-link")
        }
        .padding(16)
        .background(.black.opacity(0.45), in: .rect(cornerRadius: 20))
    }
}

private struct Corners: Shape {
    func path(in rect: CGRect) -> Path {
        let (arm, radius): (CGFloat, CGFloat) = (44, 20)
        var path = Path()
        for turn in 0..<4 {
            var corner = Path()
            corner.move(to: .init(x: 0, y: arm))
            corner.addLine(to: .init(x: 0, y: radius))
            corner.addQuadCurve(to: .init(x: radius, y: 0), control: .zero)
            corner.addLine(to: .init(x: arm, y: 0))
            path.addPath(
                corner,
                transform: CGAffineTransform(translationX: rect.midX, y: rect.midY)
                    .rotated(by: .pi / 2 * CGFloat(turn))
                    .translatedBy(x: -rect.width / 2, y: -rect.height / 2))
        }
        return path
    }
}

private struct Scanner: UIViewControllerRepresentable {
    let read: (String) -> Void

    func makeUIViewController(context: Context) -> DataScannerViewController {
        let scanner = DataScannerViewController(
            recognizedDataTypes: [.barcode(symbologies: [.qr])], isHighlightingEnabled: false)
        scanner.delegate = context.coordinator
        // It will not start before it is on the screen.
        Task { @MainActor in try? scanner.startScanning() }
        return scanner
    }

    func updateUIViewController(_ scanner: DataScannerViewController, context: Context) {
        context.coordinator.read = read
        if scanner.viewIfLoaded?.window != nil, !scanner.isScanning { try? scanner.startScanning() }
    }

    static func dismantleUIViewController(_ scanner: DataScannerViewController, coordinator: Coordinator) {
        scanner.stopScanning()
    }

    func makeCoordinator() -> Coordinator { Coordinator(read: read) }

    final class Coordinator: NSObject, DataScannerViewControllerDelegate {
        var read: (String) -> Void
        init(read: @escaping (String) -> Void) { self.read = read }

        func dataScanner(_: DataScannerViewController, didAdd added: [RecognizedItem], allItems _: [RecognizedItem]) {
            for case .barcode(let code) in added { code.payloadStringValue.map(read) }
        }
    }
}

/// A pairing link that opened the app. It asks first: a link can come from anyone.
struct PairSheet: View {
    let code: PairingCode
    @Environment(AppState.self) private var state
    @Environment(\.dismiss) private var dismiss
    @State private var working = false
    @State private var problem: String?

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Connect to this computer?")
                .font(Theme.title(24))
                .tracking(-0.4)
            Text(
                state.computer.map { "Only do this if you just opened the link in nurb on your own computer. It takes the place of \($0.name)." }
                    ?? "Only do this if you just opened the link in nurb on your own computer."
            )
            .lineSpacing(4)
            .foregroundStyle(Theme.inkSoft)
            if let problem { Text(problem).foregroundStyle(Theme.fail) }
            Spacer(minLength: 8)
            Button(working ? "Connecting" : "Connect") {
                working = true
                problem = nil
                Task {
                    do {
                        try await state.pair(code)
                        dismiss()
                    } catch {
                        problem = error.localizedDescription
                    }
                    working = false
                }
            }
            .buttonStyle(MainButton())
            .disabled(working)
            Button("Not now") { dismiss() }
                .font(Theme.text(16, .callout).weight(.medium))
                .frame(maxWidth: .infinity, minHeight: 44)
        }
        .font(Theme.text())
        .foregroundStyle(Theme.ink)
        .padding(24)
        .presentationDetents([.medium])
        .presentationBackground(Theme.ground)
    }
}
