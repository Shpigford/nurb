import RealityKit
import SwiftUI

/// A 3D scan of the thing a part is for, made on this phone with Apple's guided capture and
/// built into a shape here, so the computer gets a few megabytes rather than a hundred
/// photos. The computer keeps it as the project's object, and the part fits around it.
///
/// Only the shape travels, in millimetres with up as up, as the engine's `scanned()` reads it.
/// A phone builds at Apple's reduced detail, which is plenty for a holder or a mount and
/// not for a press fit, the same as the doctrine says of any scan.
struct ObjectScanScreen: View {
    /// The finished scan, ready to go with the next message.
    let use: (Scan) -> Void
    @Environment(\.dismiss) private var dismiss
    @State private var session: ObjectCaptureSession?
    @State private var capture: ObjectCaptureSession.CaptureState = .initializing
    @State private var stage = Stage.capturing
    @State private var photogrammetry: PhotogrammetrySession?
    @State private var started = false
    private let folder = FileManager.default.temporaryDirectory.appending(path: "object-scan-\(String.newID())")

    private enum Stage: Equatable { case capturing, building(Double), failed(String) }

    /// True on a phone that can scan: Object Capture needs a LiDAR camera.
    static var possible: Bool { ObjectCaptureSession.isSupported }

    var body: some View {
        ZStack {
            Color(uiColor: UIColor(hex: 0x1b2029)).ignoresSafeArea()
            if let session, stage == .capturing, capture != .completed {
                ObjectCaptureView(session: session).ignoresSafeArea()
            }
            LinearGradient(
                stops: [
                    .init(color: .black.opacity(0.7), location: 0), .init(color: .clear, location: 0.3),
                    .init(color: .clear, location: 0.65), .init(color: .black.opacity(0.75), location: 1),
                ], startPoint: .top, endPoint: .bottom
            ).ignoresSafeArea().allowsHitTesting(false)
            VStack(alignment: .leading, spacing: 0) {
                Button(action: close) {
                    Image(systemName: "xmark")
                        .font(.system(size: 17, weight: .semibold))
                        .frame(width: 44, height: 44)
                        .background(.white.opacity(0.15), in: .circle)
                }
                .accessibilityLabel("Cancel")
                .padding(.bottom, 20)
                Text(title).font(Theme.title(28)).tracking(-0.5).padding(.bottom, 6)
                Text(detail)
                    .lineSpacing(4)
                    .foregroundStyle(.white.opacity(0.85))
                    .fixedSize(horizontal: false, vertical: true)
                Spacer(minLength: 24).allowsHitTesting(false)
                controls
            }
            .padding(.horizontal, 24)
            .padding(.vertical, 8)
            .frame(maxWidth: 560)
        }
        .font(Theme.text())
        .foregroundStyle(.white)
        .tint(.white)
        .buttonStyle(.plain)
        .preferredColorScheme(.dark)
        .onAppear {
            // Not `.task`, which is cancelled when the screen goes. Apple's sessions stop in their
            // own time after cancel(), and they abort the app if their folder is deleted first.
            guard !started else { return }
            started = true
            Task {
                if await capture() { await build() }
                try? FileManager.default.removeItem(at: folder)
            }
        }
    }

    private var title: String {
        switch stage {
        case .failed: "That scan did not work"
        case .building: "Building the scan on your phone…"
        case .capturing:
            switch capture {
            case .capturing: "Walk slowly around it"
            case .finishing, .completed: "Saving the photos…"
            default: "Scan an object"
            }
        }
    }

    private var detail: String {
        switch stage {
        case .failed(let why): why
        case .building: "This takes a few minutes. Keep nurb open; the scan goes with your next message."
        case .capturing:
            switch capture {
            case .detecting: "Fit the box around the object, then start."
            case .capturing: "Keep it in the middle of the screen and go all the way round, then press Done."
            case .finishing, .completed: "One moment."
            default: "Put it on a table with space all round, in good light. Shiny, black or see-through things scan badly."
            }
        }
    }

    @ViewBuilder private var controls: some View {
        VStack(spacing: 12) {
            switch stage {
            case .building(let done):
                ProgressView(value: done).tint(.white).accessibilityLabel("Building the scan")
            case .failed:
                Button("Close", action: close).buttonStyle(MainButton())
            case .capturing:
                switch capture {
                case .ready:
                    Button("Find the object") { _ = session?.startDetecting() }.buttonStyle(MainButton())
                case .detecting:
                    Button("Start scanning") { session?.startCapturing() }.buttonStyle(MainButton())
                case .capturing:
                    Button("Done") { session?.finish() }.buttonStyle(MainButton())
                default:
                    ProgressView().tint(.white)
                }
            }
        }
        .frame(maxWidth: .infinity)
        .padding(.bottom, 12)
    }

    private var images: URL { folder.appending(path: "images", directoryHint: .isDirectory) }
    private var checkpoints: URL { folder.appending(path: "checkpoints", directoryHint: .isDirectory) }
    private var model: URL { folder.appending(path: "model", directoryHint: .isDirectory) }

    /// True once the photos are saved. Returning releases the capture session, which has to be
    /// gone before a photogrammetry session starts on a phone.
    private func capture() async -> Bool {
        guard Self.possible else {
            stage = .failed("This phone can't make 3D scans. It needs a LiDAR camera.")
            return false
        }
        do {
            for url in [images, checkpoints, model] { try FileManager.default.createDirectory(at: url, withIntermediateDirectories: true) }
        } catch {
            stage = .failed("There's no room on this phone for a scan.")
            return false
        }
        var configuration = ObjectCaptureSession.Configuration()
        configuration.checkpointDirectory = checkpoints
        let session = ObjectCaptureSession()
        session.start(imagesDirectory: images, configuration: configuration)
        self.session = session
        for await state in session.stateUpdates {
            capture = state
            switch state {
            case .completed:
                self.session = nil
                return true
            case .failed:
                // Cancelling ends here too, and then the screen is already going.
                self.session = nil
                stage = .failed("The camera stopped before the scan was done. Try again in better light.")
                return false
            default: break
            }
        }
        self.session = nil
        return false
    }

    /// The photos into a shape, and the shape into the scan that is sent.
    private func build() async {
        stage = .building(0)
        let model = model
        let couldNot = "The scan could not be built from those photos. Go round once more, slowly."
        do {
            var configuration = PhotogrammetrySession.Configuration()
            configuration.checkpointDirectory = checkpoints
            let photogrammetry = try PhotogrammetrySession(input: images, configuration: configuration)
            self.photogrammetry = photogrammetry
            defer { self.photogrammetry = nil }
            // A directory gets an OBJ, which is plain text to read the shape from.
            try photogrammetry.process(requests: [.modelFile(url: model, detail: .reduced)])
            // Read on to the end even after an error, so the folder outlives the pipeline.
            var failed = false
            outputs: for try await output in photogrammetry.outputs {
                switch output {
                case .requestProgress(_, let done): stage = .building(done)
                case .requestError: failed = true
                case .processingCancelled: return
                case .processingComplete: break outputs
                default: break
                }
            }
            guard !failed else { return stage = .failed(couldNot) }
            let made = try await Task.detached { () -> Data? in
                let found = try FileManager.default.contentsOfDirectory(at: model, includingPropertiesForKeys: nil)
                guard let obj = found.first(where: { $0.pathExtension.lowercased() == "obj" }) else { return nil }
                return Scan.stl(obj: try String(contentsOf: obj, encoding: .utf8))
            }.value
            guard let made else { return stage = .failed("The scan came out empty. Try again with the object in the middle.") }
            guard made.count <= Scan.most else { return stage = .failed("That scan is too big to send. Scan a smaller area.") }
            use(Scan(data: made))
            dismiss()
        } catch {
            stage = .failed(couldNot)
        }
    }

    /// Asks the running session to stop; the work deletes the folder once it has.
    private func close() {
        session?.cancel()
        photogrammetry?.cancel()
        dismiss()
    }
}
