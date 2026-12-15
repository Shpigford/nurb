import RealityKit
import SwiftUI

/// A 3D scan of the thing a part is for, made on this phone with Apple's guided capture and
/// built into a shape here, so the computer gets a few megabytes rather than a hundred
/// photos. The computer keeps it as the project's object, and the part fits around it.
///
/// Reference photos accompany the shape when the computer supports file attachments.
/// A phone builds at Apple's reduced detail, which is plenty for a holder or a mount and
/// not for a press fit, the same as the doctrine says of any scan.
struct ObjectScanScreen: View {
    let canAttach: Bool
    /// The finished scan, ready to go with the next message.
    let use: (Scan) -> Void
    @Environment(\.dismiss) private var dismiss
    @Environment(\.verticalSizeClass) private var height
    @State private var session: ObjectCaptureSession?
    @State private var capture: ObjectCaptureSession.CaptureState = .initializing
    @State private var stage = Stage.capturing
    @State private var detection = ScanDetection.idle
    @State private var photogrammetry: PhotogrammetrySession?
    @State private var started = false
    @State private var framing: ScanFraming?
    @State private var plainSurface = false
    @State private var cancelled = false
    @State private var review: ScanModel?
    @State private var coverage = ScanCoverage()
    @State private var folder = URL.temporaryDirectory
    @State private var retrying = false

    private enum Stage: Equatable { case capturing, building(Double), failed(String) }

    /// True on a phone that can scan: Object Capture needs a LiDAR camera.
    static var possible: Bool { ObjectCaptureSession.isSupported }

    var body: some View {
        if let review {
            ScanReview(model: review, canAttach: canAttach, rescan: reset) { scan in
                use(scan)
                dismiss()
            }
        } else {
            camera
        }
    }

    private var camera: some View {
        ZStack {
            Color(uiColor: UIColor(hex: 0x1b2029)).ignoresSafeArea()
            if let framing, capture == .ready {
                CameraPreview(session: framing.session).ignoresSafeArea()
            } else if let session, stage == .capturing, capture != .completed {
                ObjectCaptureView(session: session).ignoresSafeArea()
            }
            LinearGradient(
                stops: [
                    .init(color: .black.opacity(0.7), location: 0), .init(color: .clear, location: 0.3),
                    .init(color: .clear, location: 0.65), .init(color: .black.opacity(0.75), location: 1),
                ], startPoint: .top, endPoint: .bottom
            ).ignoresSafeArea().allowsHitTesting(false)
            if framing != nil && capture == .ready {
                ScanGuide(state: .ready, feedback: [], shots: 0, coverage: $coverage,
                          complete: false, atLimit: false, requestDetail: {})
            } else if guiding, let session {
                ScanGuide(state: capture, detection: detection, feedback: session.feedback, shots: session.numberOfShotsTaken,
                          coverage: $coverage, complete: session.userCompletedScanPass,
                          atLimit: session.numberOfShotsTaken >= session.maximumNumberOfInputImages) {
                    if session.canRequestImageCapture { session.requestImageCapture() }
                }
            }
            VStack(alignment: .leading, spacing: 0) {
                closeButton
                if !guiding {
                    Text(title).font(Theme.title(28)).tracking(-0.5).padding(.top, 20).padding(.bottom, 6)
                    Text(detail).lineSpacing(4).foregroundStyle(.white.opacity(0.85))
                        .fixedSize(horizontal: false, vertical: true)
                }
                Spacer(minLength: 24).allowsHitTesting(false)
                controls
            }
            .padding(.horizontal, 24)
            .padding(.vertical, 8)
            .frame(maxWidth: height == .compact ? .infinity : 560)
        }
        .font(Theme.text())
        .foregroundStyle(.white)
        .tint(.white)
        .buttonStyle(.plain)
        .preferredColorScheme(.dark)
        .task {
            guard !started else { return }
            started = true
            guard Self.possible else { start(); return }
            let preview = ScanFraming()
            framing = preview
            let available = await preview.start { hint in plainSurface = hint }
            guard !Task.isCancelled, !cancelled else { await preview.stop(); return }
            if available {
                capture = .ready
            } else {
                await handOff(preview)
            }
        }
        .task(id: capture == .ready && detection == .finding && framing == nil) {
            guard capture == .ready, detection == .finding, framing == nil, let session else { return }
            let accepted = await ScanDetection.find {
                session.state == .ready && session.startDetecting()
            }
            if !accepted, !Task.isCancelled, !cancelled, session.state == .ready {
                detection = .retry
            }
        }
        .onDisappear {
            if let framing { Task { await framing.stop() } }
        }
    }

    private func reset() {
        plainSurface = false
        detection = .idle
        capture = .initializing
        stage = .capturing
        started = false
        review = nil
    }

    private func handOff(_ preview: ScanFraming) async {
        await preview.stop()
        guard !cancelled, framing === preview else { return }
        framing = nil
        start()
    }

    private func start() {
        stage = .capturing
        capture = .initializing
        coverage = ScanCoverage()
        retrying = false
        let work = URL.temporaryDirectory.appending(path: "object-scan-\(String.newID())")
        folder = work
        // Apple's sessions stop asynchronously. Even after dismissal, let them
        // finish before deleting this attempt's folder.
        Task {
            defer { try? FileManager.default.removeItem(at: work) }
            guard await capture(), !cancelled else { return }
            do {
                let result = try await ScanBuild.run { mode in
                    guard !cancelled else { throw CancellationError() }
                    return try await build(mode)
                }
                if !cancelled { review = result }
            } catch {
                guard !cancelled else { return }
                stage = .failed(ScanBuild.Problem.classify(error, during: .processing).message)
            }
        }
    }

    private var closeButton: some View {
        Button(action: close) {
            Image(systemName: "xmark")
                .font(.system(size: 17, weight: .semibold))
                .frame(width: 44, height: 44)
                .background(.black.opacity(0.6), in: .circle)
        }.accessibilityLabel("Cancel")
    }

    private var guiding: Bool {
        stage == .capturing && [.ready, .detecting, .capturing].contains(capture)
    }

    private var title: String {
        switch stage {
        case .failed: capture == .completed ? "Couldn’t build the shape" : "Couldn’t finish the scan"
        case .building: retrying ? "Looking for more detail…" : "Building the scan on your phone…"
        case .capturing:
            switch capture {
            case .finishing, .completed: "Saving the photos…"
            default: "Scan an object"
            }
        }
    }

    private var detail: String {
        switch stage {
        case .failed(let why): why
        case .building:
            retrying ? "Trying the same photos again. Keep nurb open." : "Keep nurb open. You’ll check the size before adding the scan to your message."
        case .capturing: "One moment."
        }
    }

    @ViewBuilder
    private var controls: some View {
        let layout = height == .compact ? AnyLayout(HStackLayout(spacing: 16)) : AnyLayout(VStackLayout(spacing: 12))
        layout {
            switch stage {
            case .building(let done):
                ProgressView(value: done).tint(.white).accessibilityLabel("Building the scan")
            case .failed:
                if Self.possible {
                    Button("Scan again") {
                        detection = .idle
                        start()
                    }.buttonStyle(MainButton())
                } else {
                    Button("Close", action: close).buttonStyle(MainButton())
                }
            case .capturing:
                switch capture {
                case .ready:
                    if detection == .finding {
                        ProgressView().tint(.white).accessibilityLabel("Finding the object")
                    } else {
                        if detection == .idle {
                            if plainSurface {
                                ScanTapeTip()
                            } else {
                                Text("Use a well-lit table with room to walk around it.")
                                    .font(Theme.text(15)).multilineTextAlignment(.center)
                            }
                        }
                        Button(detection == .retry ? "Try again" : "Find the object") {
                            detection = .finding
                            if let framing {
                                capture = .initializing
                                Task { await handOff(framing) }
                            }
                        }.buttonStyle(MainButton())
                    }
                case .detecting:
                    if plainSurface || session?.cameraTracking == .limited(reason: .insufficientFeatures) {
                        ScanTapeTip()
                    }
                    Button("Start scanning") { session?.startCapturing() }.buttonStyle(MainButton())
                case .capturing:
                    if let session {
                        let shots = session.numberOfShotsTaken
                        let ready = coverage.goal(lap: session.userCompletedScanPass) == .ready || shots >= session.maximumNumberOfInputImages
                        if !ready {
                            Text(height == .compact ? "Finish anytime." : "The dots are a rough preview. Finish anytime to check the shape.")
                                .font(Theme.text(15)).multilineTextAlignment(.center)
                        }
                        Button { session.finish() } label: {
                            if ready {
                                Label("Finish scan", systemImage: "checkmark.circle.fill")
                            } else {
                                Text("Finish scan")
                            }
                        }
                        .buttonStyle(MainButton(fill: ready ? Theme.pass : Theme.action, label: ready ? .black : .white))
                        .disabled(shots == 0).opacity(shots == 0 ? 0.5 : 1)
                        .sensoryFeedback(.success, trigger: ready)
                    }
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

    /// True once the photos are saved. Returning releases the capture session, which has to be
    /// gone before a photogrammetry session starts on a phone.
    private func capture() async -> Bool {
        guard Self.possible else {
            stage = .failed("This phone can't make 3D scans. It needs a LiDAR camera.")
            return false
        }
        do {
            for url in [images, checkpoints] { try FileManager.default.createDirectory(at: url, withIntermediateDirectories: true) }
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
            case .detecting:
                detection = .idle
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
        stage = .failed("The camera stopped. Start a new scan.")
        return false
    }

    /// The photos into a shape, and the shape into the scan that is sent.
    private func build(_ mode: ScanBuild) async throws -> ScanModel {
        retrying = mode == .sensitive
        stage = .building(0)
        let model = folder.appending(path: mode.rawValue, directoryHint: .isDirectory)
        var step = ScanBuild.Problem.output
        var rejected = 0
        do {
            try FileManager.default.createDirectory(at: model, withIntermediateDirectories: true)
            step = .images
            let configuration = mode.configuration(checkpoints: checkpoints)
            let photogrammetry = try PhotogrammetrySession(input: images, configuration: configuration)
            self.photogrammetry = photogrammetry
            defer { self.photogrammetry = nil }
            step = .processing
            // A directory gets an OBJ. Poses are optional, even when the model succeeds.
            try photogrammetry.process(requests: [.modelFile(url: model, detail: .reduced), .poses])
            var poses: PhotogrammetrySession.Poses?
            var modelError: Error?
            // Drain the outputs before releasing the session or starting a retry.
            outputs: for try await output in photogrammetry.outputs {
                switch output {
                case .requestProgress(.modelFile, let done): stage = .building(done)
                case .requestComplete(_, .poses(let found)): poses = found
                case .requestError(.modelFile, let error): modelError = error
                case .invalidSample, .skippedSample: rejected += 1
                case .processingCancelled: throw CancellationError()
                case .processingComplete: break outputs
                default: break
                }
            }
            guard !cancelled else { throw CancellationError() }
            if let modelError { throw modelError }
            step = .output
            let result = try await Task.detached { [poses] in
                let found = try FileManager.default.contentsOfDirectory(at: model, includingPropertiesForKeys: nil)
                guard let obj = found.first(where: { $0.pathExtension.lowercased() == "obj" }),
                      let made = Scan.stl(obj: try String(contentsOf: obj, encoding: .utf8))
                else { throw ScanBuild.Problem.empty }
                guard made.count <= Scan.most else { throw ScanBuild.Problem.tooLarge }
                guard let result = ScanModel(stl: made, views: poses.flatMap(ScanViews.make))
                else { throw ScanBuild.Problem.invalidShape }
                return result
            }.value
            #if DEBUG
            mode.record("built wall=\(result.wall != nil) gaps=\(result.gaps.suspect)/\(result.gaps.checked)", rejected: rejected)
            #endif
            return result
        } catch {
            let problem = ScanBuild.Problem.classify(error, during: step)
            #if DEBUG
            mode.record(problem.rawValue, error: error, rejected: rejected)
            #endif
            throw problem
        }
    }

    /// Asks the running session to stop; the work deletes the folder once it has.
    private func close() {
        cancelled = true
        session?.cancel()
        photogrammetry?.cancel()
        dismiss()
    }
}

private struct ScanTapeTip: View {
    var body: some View {
        Label("Plain surface? Scattered bits of painter’s tape can help, but they’re optional.", systemImage: "lightbulb")
            .font(Theme.text(15))
            .fixedSize(horizontal: false, vertical: true)
            .padding(12)
            .background(.black.opacity(0.72), in: .rect(cornerRadius: Theme.radius))
    }
}
