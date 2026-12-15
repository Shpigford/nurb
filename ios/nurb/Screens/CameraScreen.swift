import AVFoundation
import PhotosUI
import SwiftUI

/// Up to three photos of one thing, taken here or picked from the ones already there.
struct CameraScreen: View {
    @Binding var photos: [Photo]
    @Environment(\.dismiss) private var dismiss
    @State private var shots: [Photo] = []
    @State private var picked: [PhotosPickerItem] = []
    @State private var camera = Camera.asking
    @State private var shooter = Shooter()
    @State private var working = false
    @State private var problem: String?

    private enum Camera { case asking, on, denied, missing }
    private var room: Int { Photo.most - photos.count - shots.count }

    var body: some View {
        ZStack {
            Color(uiColor: UIColor(hex: 0x1b2029)).ignoresSafeArea()
            if camera == .on {
                CameraPreview(session: shooter.session).ignoresSafeArea()
                LinearGradient(
                    stops: [
                        .init(color: .black.opacity(0.7), location: 0), .init(color: .clear, location: 0.34),
                        .init(color: .clear, location: 0.62), .init(color: .black.opacity(0.7), location: 1),
                    ], startPoint: .top, endPoint: .bottom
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
                .padding(.bottom, 20)
                Text("Get the whole thing in")
                    .font(Theme.title(28))
                    .tracking(-0.5)
                    .padding(.bottom, 6)
                Text("Add one from the side too. Up to three photos.")
                    .lineSpacing(4)
                    .foregroundStyle(.white.opacity(0.85))
                Spacer(minLength: 24)
                note.frame(maxWidth: .infinity)
                Spacer(minLength: 24)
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
        .task { await start() }
        .onDisappear { shooter.stop() }
        .onChange(of: picked) { take(picked) }
    }

    @ViewBuilder private var note: some View {
        if let problem {
            words(problem)
        } else if camera == .missing {
            words("There is no camera here. Choose from your photos instead.")
        } else if camera == .denied {
            VStack(spacing: 16) {
                words("nurb can't use the camera. Allow it in Settings, or choose from your photos.")
                Link("Open Settings", destination: URL(string: UIApplication.openSettingsURLString)!)
                    .font(Theme.text().weight(.semibold))
                    .frame(minHeight: 44)
            }
        }
    }

    private func words(_ text: String) -> some View {
        Text(text)
            .lineSpacing(4)
            .multilineTextAlignment(.center)
            .padding(20)
            .background(.black.opacity(0.6), in: .rect(cornerRadius: Theme.radius))
    }

    private var controls: some View {
        VStack(spacing: 22) {
            HStack(spacing: 10) {
                ForEach(shots) { shot in Shot(photo: shot, side: 60) { shots.removeAll { $0.id == shot.id } } }
                ForEach(0..<max(room, 0), id: \.self) { _ in
                    RoundedRectangle(cornerRadius: 16).strokeBorder(.white.opacity(0.35), lineWidth: 2).frame(width: 60, height: 60)
                }
            }
            .accessibilityElement(children: .contain)
            .accessibilityLabel(shots.isEmpty ? "No photos yet" : "\(shots.count) of \(Photo.most) photos")
            HStack {
                PhotosPicker(selection: $picked, maxSelectionCount: max(room, 1), matching: .images) {
                    Text("Photos")
                        .fontWeight(.semibold)
                        .frame(width: 104, height: 48)
                        .background(.white.opacity(0.15), in: .rect(cornerRadius: Theme.radius))
                }
                .disabled(room == 0)
                .accessibilityLabel("Choose from your photos")
                .accessibilityIdentifier("pick-photos")
                Spacer(minLength: 8)
                Button(action: shoot) {
                    Circle().fill(.white).padding(4)
                        .overlay { Circle().strokeBorder(.white, lineWidth: 4).padding(-4) }
                        .frame(width: 68, height: 68)
                }
                .disabled(camera != .on || room == 0 || working)
                .opacity(camera != .on || room == 0 ? 0.35 : 1)
                .accessibilityLabel("Take a photo")
                Spacer(minLength: 8)
                Button {
                    photos += shots
                    dismiss()
                } label: {
                    Text(shots.isEmpty ? "Add" : "Add \(shots.count)")
                        .fontWeight(.semibold)
                        .frame(width: 104, height: 48)
                        .background(Theme.action, in: .rect(cornerRadius: Theme.radius))
                }
                .disabled(shots.isEmpty)
                .opacity(shots.isEmpty ? 0.35 : 1)
                .accessibilityLabel(shots.count == 1 ? "Add 1 photo" : "Add \(shots.count) photos")
                .accessibilityIdentifier("use-photos")
            }
            .dynamicTypeSize(...DynamicTypeSize.xxLarge)
        }
        .padding(.bottom, 12)
    }

    private func start() async {
        guard AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back) != nil else {
            camera = .missing
            return
        }
        guard await AVCaptureDevice.requestAccess(for: .video) else {
            camera = .denied
            return
        }
        camera = await shooter.start() ? .on : .missing
    }

    private func shoot() {
        working = true
        problem = nil
        Task {
            await add(await shooter.shoot())
            working = false
        }
    }

    private func take(_ items: [PhotosPickerItem]) {
        guard !items.isEmpty else { return }
        picked = []
        problem = nil
        Task {
            for item in items { await add(try? await item.loadTransferable(type: Data.self)) }
        }
    }

    private func add(_ picture: Data?) async {
        guard room > 0 else { return }
        let photo = await Task.detached { picture.flatMap { Photo($0) } }.value
        if let photo { shots.append(photo) } else { problem = "That photo could not be read. Try another one." }
    }
}

/// The camera. Its session may only be touched from its own queue.
private final class Shooter: NSObject, AVCapturePhotoCaptureDelegate, @unchecked Sendable {
    let session = AVCaptureSession()
    private let output = AVCapturePhotoOutput()
    private let queue = DispatchQueue(label: "app.nurb.camera")
    private var waiting: CheckedContinuation<Data?, Never>?
    private var turning: AVCaptureDevice.RotationCoordinator?

    func start() async -> Bool {
        await withCheckedContinuation { done in
            queue.async { [self] in
                if session.inputs.isEmpty {
                    guard let device = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back),
                        let input = try? AVCaptureDeviceInput(device: device), session.canAddInput(input), session.canAddOutput(output)
                    else { return done.resume(returning: false) }
                    session.beginConfiguration()
                    session.sessionPreset = .photo
                    session.addInput(input)
                    session.addOutput(output)
                    session.commitConfiguration()
                    turning = .init(device: device, previewLayer: nil)
                }
                session.startRunning()
                done.resume(returning: true)
            }
        }
    }

    func stop() {
        queue.async { [self] in
            session.stopRunning()
            finish(nil)
        }
    }

    func shoot() async -> Data? {
        await withCheckedContinuation { asked in
            queue.async { [self] in
                guard session.isRunning, waiting == nil else { return asked.resume(returning: nil) }
                waiting = asked
                if let angle = turning?.videoRotationAngleForHorizonLevelCapture, let connection = output.connection(with: .video),
                    connection.isVideoRotationAngleSupported(angle)
                {
                    connection.videoRotationAngle = angle
                }
                output.capturePhoto(with: AVCapturePhotoSettings(), delegate: self)
            }
        }
    }

    func photoOutput(_: AVCapturePhotoOutput, didFinishProcessingPhoto photo: AVCapturePhoto, error: Error?) {
        let data = error == nil ? photo.fileDataRepresentation() : nil
        queue.async { [self] in finish(data) }
    }

    private func finish(_ data: Data?) {
        waiting?.resume(returning: data)
        waiting = nil
    }
}

struct CameraPreview: UIViewRepresentable {
    let session: AVCaptureSession

    final class Layered: UIView {
        override class var layerClass: AnyClass { AVCaptureVideoPreviewLayer.self }
        var preview: AVCaptureVideoPreviewLayer { layer as! AVCaptureVideoPreviewLayer }
        private var turning: AVCaptureDevice.RotationCoordinator?

        override func layoutSubviews() {
            super.layoutSubviews()
            // It arrives with the session's camera, and an iPad is held any way up.
            guard let connection = preview.connection, let device = (preview.session?.inputs.first as? AVCaptureDeviceInput)?.device else { return }
            if turning == nil { turning = .init(device: device, previewLayer: preview) }
            if let angle = turning?.videoRotationAngleForHorizonLevelPreview, connection.isVideoRotationAngleSupported(angle) {
                connection.videoRotationAngle = angle
            }
        }
    }

    func makeUIView(context: Context) -> Layered {
        let view = Layered()
        view.preview.session = session
        view.preview.videoGravity = .resizeAspectFill
        return view
    }

    func updateUIView(_: Layered, context: Context) {}
}
