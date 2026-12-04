import AVFoundation
import ImageIO
import SwiftUI
import UIKit
import simd

/// One size from one photo, on a phone with a LiDAR camera. The person taps both ends and
/// the photo's own depth turns that into millimetres. Measured against calipers it came within
/// about 1.5 mm when the phone looked straight down at something lying flat, and 5 to 15% off
/// at an angle, so the screen asks for the first and warns about the second.
struct MeasureScreen: View {
    /// What was measured, in mm, as the card's field takes it.
    let use: (String) -> Void
    @Environment(\.dismiss) private var dismiss
    @State private var camera = MeasureCamera()
    @State private var state = Status.asking
    @State private var shot: DepthShot?
    @State private var taps: [CGPoint] = []
    @State private var working = false
    /// A shot that did not work. The camera is still running, so the next one can.
    @State private var problem: String?

    private enum Status: Equatable { case asking, on, denied, failed(String) }

    /// True on a phone that can measure. Only LiDAR gives depth in millimetres.
    static var possible: Bool {
        #if DEBUG
            if ProcessInfo.processInfo.environment["NURB_MEASURE_SAMPLE"] != nil { return true }
        #endif
        return AVCaptureDevice.default(.builtInLiDARDepthCamera, for: .video, position: .back) != nil
    }

    var body: some View {
        let result = shot?.measure(taps)
        ZStack {
            Color(uiColor: UIColor(hex: 0x1b2029)).ignoresSafeArea()
            if let shot {
                ZoomImage(image: shot.uiImage, marks: taps.map(shot.toDisplay), label: result.map { "\(Self.mm($0.face)) mm" }) { point in
                    let raw = shot.toRaw(point)
                    taps = taps.count >= 2 ? [raw] : taps + [raw]
                }
                .id(shot.id)
                .ignoresSafeArea()
            } else if state == .on {
                MeasurePreview(session: camera.session).ignoresSafeArea()
            }
            LinearGradient(
                stops: [
                    .init(color: .black.opacity(0.7), location: 0), .init(color: .clear, location: 0.34),
                    .init(color: .clear, location: 0.6), .init(color: .black.opacity(0.75), location: 1),
                ], startPoint: .top, endPoint: .bottom
            ).ignoresSafeArea().allowsHitTesting(false)
            VStack(alignment: .leading, spacing: 0) {
                Button { dismiss() } label: {
                    Image(systemName: "xmark")
                        .font(.system(size: 17, weight: .semibold))
                        .frame(width: 44, height: 44)
                        .background(.white.opacity(0.15), in: .circle)
                }
                .accessibilityLabel("Close")
                .padding(.bottom, 20)
                Text(shot == nil ? "Look straight down at it" : "Tap both ends")
                    .font(Theme.title(28))
                    .tracking(-0.5)
                    .padding(.bottom, 6)
                Text(shot == nil ? "Lay it flat, then hold the phone 20 to 40 cm above it. Next you tap the two ends." : "Pinch to zoom in on an edge.")
                    .lineSpacing(4)
                    .foregroundStyle(.white.opacity(0.85))
                    .fixedSize(horizontal: false, vertical: true)
                Spacer(minLength: 24).allowsHitTesting(false)
                if let shot { controls(shot, result) } else { shutter }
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
        .onDisappear { camera.stop() }
    }

    @ViewBuilder private var shutter: some View {
        VStack(spacing: 22) {
            switch state {
            case .asking, .on: EmptyView()
            case .denied:
                VStack(spacing: 16) {
                    note("nurb can't use the camera. Allow it in Settings.")
                    Link("Open Settings", destination: URL(string: UIApplication.openSettingsURLString)!)
                        .font(Theme.text().weight(.semibold))
                        .frame(minHeight: 44)
                }
            case .failed(let why): note(why)
            }
            if let problem { note(problem) }
            Button(action: shoot) {
                Circle().fill(.white).padding(4)
                    .overlay { Circle().strokeBorder(.white, lineWidth: 4).padding(-4) }
                    .frame(width: 68, height: 68)
            }
            .disabled(state != .on || working)
            .opacity(state != .on || working ? 0.35 : 1)
            .accessibilityLabel("Take the photo")
        }
        .frame(maxWidth: .infinity)
        .padding(.bottom, 12)
    }

    private func controls(_ shot: DepthShot, _ result: DepthShot.Measured?) -> some View {
        let off = result?.off == true
        return VStack(spacing: 12) {
            if off {
                HStack(alignment: .top, spacing: 10) {
                    Image(systemName: "exclamationmark.triangle").foregroundStyle(Theme.warn).padding(.top, 2)
                    VStack(alignment: .leading, spacing: 2) {
                        Text("This one may be off").fontWeight(.semibold)
                        Text("One end is farther from the phone than the other. Lay it flat and take it from straight above.")
                            .font(Theme.text(15, .subheadline))
                            .lineSpacing(3)
                            .foregroundStyle(.white.opacity(0.85))
                    }
                    Spacer(minLength: 0)
                }
                .padding(.horizontal, 16)
                .padding(.vertical, 14)
                .background(Color(uiColor: UIColor(hex: 0x121821)).opacity(0.88), in: .rect(cornerRadius: Theme.radius))
                .accessibilityElement(children: .combine)
            }
            HStack(spacing: 12) {
                Button { (self.shot, taps) = (nil, []) } label: {
                    Text("Retake")
                        .fontWeight(.semibold)
                        .frame(width: 112, height: 48)
                        .background(off ? Theme.action : .white.opacity(0.15), in: .rect(cornerRadius: Theme.radius))
                }
                Button {
                    guard let result else { return }
                    use(Self.mm(result.face))
                    dismiss()
                } label: {
                    Text(result.map { off ? "Use \(Self.mm($0.face)) mm anyway" : "Use \(Self.mm($0.face)) mm" } ?? "Use this size")
                        .fontWeight(.semibold)
                        .lineLimit(1)
                        .minimumScaleFactor(0.8)
                        .frame(maxWidth: .infinity, minHeight: 48)
                        .background(off ? .white.opacity(0.15) : Theme.action, in: .rect(cornerRadius: Theme.radius))
                }
                .disabled(result == nil)
                .opacity(result == nil ? 0.35 : 1)
                .accessibilityIdentifier("use-measured")
            }
            .dynamicTypeSize(...DynamicTypeSize.xxLarge)
        }
        .padding(.bottom, 12)
    }

    private func note(_ text: String) -> some View {
        Text(text)
            .lineSpacing(4)
            .multilineTextAlignment(.center)
            .padding(20)
            .background(.black.opacity(0.6), in: .rect(cornerRadius: Theme.radius))
    }

    /// One decimal, with a point, which the card reads in any region.
    static func mm(_ value: Double) -> String { String(format: "%.1f", value) }

    private func start() async {
        #if DEBUG
            // A simulator has no LiDAR, so a photo taken on a phone stands in for the camera.
            if let path = ProcessInfo.processInfo.environment["NURB_MEASURE_SAMPLE"] {
                if let data = FileManager.default.contents(atPath: path), case .success(let sample) = DepthShot.read(data) { shot = sample }
                return
            }
        #endif
        guard await AVCaptureDevice.requestAccess(for: .video) else {
            state = .denied
            return
        }
        if let problem = await camera.start() { state = .failed(problem) } else { state = .on }
    }

    private func shoot() {
        (working, problem) = (true, nil)
        Task {
            switch await camera.shoot() {
            case .success(let made): (shot, taps) = (made, [])
            case .failure(let problem): self.problem = problem.text
            }
            working = false
        }
    }
}

struct MeasureProblem: Error {
    let text: String
}

/// One photo with its depth, both in the sensor's own orientation, which is where the
/// calibration holds. Only the display is turned.
struct DepthShot: @unchecked Sendable {
    let id = UUID()
    let image: CGImage
    let uiImage: UIImage
    let orientation: UIImage.Orientation
    let depth: [Float]
    let depthWidth: Int
    let depthHeight: Int
    /// The camera's focal lengths and centre, in photo pixels.
    let fx, fy, cx, cy: Double

    struct Measured {
        /// Both ends on the plane at the depth between them, in mm.
        let face: Double
        /// An end's own depth is this far from the depth between them, which happens when the
        /// photo was taken at an angle or an end is off the object.
        let off: Bool
    }

    static func make(_ photo: AVCapturePhoto) -> Result<DepthShot, MeasureProblem> {
        guard let depth = photo.depthData, let image = photo.cgImageRepresentation() else {
            return .failure(MeasureProblem(text: "That photo came back without its depth. Take it again."))
        }
        let exif = (photo.metadata[kCGImagePropertyOrientation as String] as? UInt32).flatMap(CGImagePropertyOrientation.init)
        return make(image: image, depth: depth, exif: exif)
    }

    /// A photo saved with its depth, as the camera writes one.
    static func read(_ data: Data) -> Result<DepthShot, MeasureProblem> {
        guard let source = CGImageSourceCreateWithData(data as CFData, nil),
            let image = CGImageSourceCreateImageAtIndex(source, 0, nil),
            // The camera writes it as disparity, one over the distance, and converting undoes that.
            let info = (CGImageSourceCopyAuxiliaryDataInfoAtIndex(source, 0, kCGImageAuxiliaryDataTypeDepth)
                ?? CGImageSourceCopyAuxiliaryDataInfoAtIndex(source, 0, kCGImageAuxiliaryDataTypeDisparity)) as? [AnyHashable: Any],
            let depth = try? AVDepthData(fromDictionaryRepresentation: info)
        else { return .failure(MeasureProblem(text: "That photo has no depth.")) }
        let properties = CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [CFString: Any]
        let exif = (properties?[kCGImagePropertyOrientation] as? UInt32).flatMap(CGImagePropertyOrientation.init)
        return make(image: image, depth: depth, exif: exif)
    }

    private static func make(image: CGImage, depth raw: AVDepthData, exif: CGImagePropertyOrientation?) -> Result<DepthShot, MeasureProblem> {
        let data = raw.converting(toDepthDataType: kCVPixelFormatType_DepthFloat32)
        guard let calibration = data.cameraCalibrationData else {
            return .failure(MeasureProblem(text: "That photo came back without its depth. Take it again."))
        }
        let map = data.depthDataMap
        CVPixelBufferLockBaseAddress(map, .readOnly)
        defer { CVPixelBufferUnlockBaseAddress(map, .readOnly) }
        let (w, h, row) = (CVPixelBufferGetWidth(map), CVPixelBufferGetHeight(map), CVPixelBufferGetBytesPerRow(map))
        guard let base = CVPixelBufferGetBaseAddress(map), (image.width > image.height) == (w > h) else {
            return .failure(MeasureProblem(text: "That photo came back without its depth. Take it again."))
        }
        var depth = [Float](repeating: 0, count: w * h)
        for y in 0..<h {
            let line = base.advanced(by: y * row).assumingMemoryBound(to: Float32.self)
            for x in 0..<w { depth[y * w + x] = line[x] }
        }
        let m = calibration.intrinsicMatrix
        let scale = Double(image.width) / Double(calibration.intrinsicMatrixReferenceDimensions.width)
        let turned = UIImage.Orientation(exif ?? .up)
        return .success(
            DepthShot(
                image: image, uiImage: UIImage(cgImage: image, scale: 1, orientation: turned), orientation: turned,
                depth: depth, depthWidth: w, depthHeight: h,
                fx: Double(m.columns.0.x) * scale, fy: Double(m.columns.1.y) * scale,
                cx: Double(m.columns.2.x) * scale, cy: Double(m.columns.2.y) * scale))
    }

    /// Metres at a photo pixel: the median of the valid depths around it.
    private func depth(at p: CGPoint) -> Double? {
        let u = Int(p.x / Double(image.width) * Double(depthWidth))
        let v = Int(p.y / Double(image.height) * Double(depthHeight))
        var near: [Float] = []
        for dy in -1...1 {
            for dx in -1...1 {
                let (x, y) = (u + dx, v + dy)
                guard x >= 0, y >= 0, x < depthWidth, y < depthHeight else { continue }
                let d = depth[y * depthWidth + x]
                if d.isFinite, d > 0 { near.append(d) }
            }
        }
        return near.isEmpty ? nil : Double(near.sorted()[near.count / 2])
    }

    private func point(_ p: CGPoint, at z: Double) -> SIMD3<Double> {
        SIMD3((p.x - cx) * z / fx, (p.y - cy) * z / fy, z)
    }

    func measure(_ taps: [CGPoint]) -> Measured? {
        guard taps.count == 2 else { return nil }
        // An edge's own depth mixes the face with whatever is behind it, so both ends go on
        // the plane at the depth read between them. That stayed within 1.5 mm of calipers.
        let inside = stride(from: 0.2, through: 0.8, by: 0.05).compactMap { t in
            depth(at: CGPoint(x: taps[0].x + (taps[1].x - taps[0].x) * t, y: taps[0].y + (taps[1].y - taps[0].y) * t))
        }.sorted()
        guard !inside.isEmpty else { return nil }
        let z = inside[inside.count / 2]
        // Square-on photos had their ends within 3% of the middle, and every bad one past 14%.
        let off = [taps[0], taps[1]].contains { end in depth(at: end).map { abs($0 - z) / z > 0.08 } ?? true }
        return Measured(face: simd_distance(point(taps[0], at: z), point(taps[1], at: z)) * 1000, off: off)
    }

    private var size: (w: Double, h: Double) { (Double(image.width), Double(image.height)) }

    func toRaw(_ d: CGPoint) -> CGPoint {
        switch orientation {
        case .right: CGPoint(x: d.y, y: size.h - d.x)
        case .down: CGPoint(x: size.w - d.x, y: size.h - d.y)
        case .left: CGPoint(x: size.w - d.y, y: d.x)
        default: d
        }
    }

    func toDisplay(_ r: CGPoint) -> CGPoint {
        switch orientation {
        case .right: CGPoint(x: size.h - r.y, y: r.x)
        case .down: CGPoint(x: size.w - r.x, y: size.h - r.y)
        case .left: CGPoint(x: r.y, y: size.w - r.x)
        default: r
        }
    }
}

extension UIImage.Orientation {
    init(_ exif: CGImagePropertyOrientation) {
        self =
            switch exif {
            case .right: .right
            case .down: .down
            case .left: .left
            default: .up
            }
    }
}

/// The LiDAR camera. Its session may only be touched from its own queue.
final class MeasureCamera: NSObject, AVCapturePhotoCaptureDelegate, @unchecked Sendable {
    let session = AVCaptureSession()
    private let output = AVCapturePhotoOutput()
    private let queue = DispatchQueue(label: "app.nurb.measure")
    private var waiting: CheckedContinuation<Result<DepthShot, MeasureProblem>, Never>?
    private var turning: AVCaptureDevice.RotationCoordinator?

    /// Nil when it is running, otherwise what went wrong.
    func start() async -> String? {
        await withCheckedContinuation { done in
            queue.async { [self] in
                if session.inputs.isEmpty, let problem = setUp() { return done.resume(returning: problem) }
                session.startRunning()
                done.resume(returning: nil)
            }
        }
    }

    private func setUp() -> String? {
        let broken = "The camera could not start. Close this and try again."
        guard let device = AVCaptureDevice.default(.builtInLiDARDepthCamera, for: .video, position: .back),
            let input = try? AVCaptureDeviceInput(device: device)
        else { return broken }
        let format = device.formats.filter {
            !$0.isVideoBinned && !$0.supportedDepthDataFormats.isEmpty
                && $0.formatDescription.mediaSubType.rawValue == kCVPixelFormatType_420YpCbCr8BiPlanarFullRange
        }.max { $0.formatDescription.dimensions.width < $1.formatDescription.dimensions.width }
        let depthFormat = format?.supportedDepthDataFormats.filter {
            [kCVPixelFormatType_DepthFloat32, kCVPixelFormatType_DepthFloat16].contains($0.formatDescription.mediaSubType.rawValue)
        }.max { $0.formatDescription.dimensions.width < $1.formatDescription.dimensions.width }
        guard let format, let depthFormat else { return broken }
        session.beginConfiguration()
        defer { session.commitConfiguration() }
        session.sessionPreset = .inputPriority
        guard session.canAddInput(input), session.canAddOutput(output) else { return broken }
        session.addInput(input)
        session.addOutput(output)
        guard (try? device.lockForConfiguration()) != nil else { return broken }
        device.activeFormat = format
        device.activeDepthDataFormat = depthFormat
        device.unlockForConfiguration()
        output.maxPhotoQualityPrioritization = .quality
        output.isDepthDataDeliveryEnabled = output.isDepthDataDeliverySupported
        guard output.isDepthDataDeliveryEnabled else { return broken }
        turning = .init(device: device, previewLayer: nil)
        return nil
    }

    func stop() {
        queue.async { [self] in
            session.stopRunning()
            finish(.failure(MeasureProblem(text: "")))
        }
    }

    func shoot() async -> Result<DepthShot, MeasureProblem> {
        await withCheckedContinuation { asked in
            queue.async { [self] in
                guard session.isRunning, waiting == nil else {
                    return asked.resume(returning: .failure(MeasureProblem(text: "The camera stopped. Close this and try again.")))
                }
                waiting = asked
                if let angle = turning?.videoRotationAngleForHorizonLevelCapture, let connection = output.connection(with: .video),
                    connection.isVideoRotationAngleSupported(angle)
                {
                    connection.videoRotationAngle = angle
                }
                let settings = AVCapturePhotoSettings()
                settings.isDepthDataDeliveryEnabled = true
                settings.photoQualityPrioritization = .quality
                output.capturePhoto(with: settings, delegate: self)
            }
        }
    }

    func photoOutput(_: AVCapturePhotoOutput, didFinishProcessingPhoto photo: AVCapturePhoto, error: Error?) {
        let made = error == nil ? DepthShot.make(photo) : .failure(MeasureProblem(text: "That photo did not work. Take it again."))
        queue.async { [self] in finish(made) }
    }

    private func finish(_ result: Result<DepthShot, MeasureProblem>) {
        waiting?.resume(returning: result)
        waiting = nil
    }
}

private struct MeasurePreview: UIViewRepresentable {
    let session: AVCaptureSession

    final class Layered: UIView {
        override class var layerClass: AnyClass { AVCaptureVideoPreviewLayer.self }
        var preview: AVCaptureVideoPreviewLayer { layer as! AVCaptureVideoPreviewLayer }
        private var turning: AVCaptureDevice.RotationCoordinator?

        override func layoutSubviews() {
            super.layoutSubviews()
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

/// A photo you can pinch into, reporting taps in the displayed image's own pixels. The marks
/// and the size stay the same size on screen at any zoom.
private struct ZoomImage: UIViewRepresentable {
    let image: UIImage
    let marks: [CGPoint]
    let label: String?
    let tap: (CGPoint) -> Void

    final class Scroller: UIScrollView, UIScrollViewDelegate {
        let picture = UIImageView()
        private let lines = CAShapeLayer()
        private let sizeTag = UILabel()
        var tap: ((CGPoint) -> Void)?
        private var marks: [CGPoint] = []
        private var fitted = CGSize.zero

        init(image: UIImage) {
            super.init(frame: .zero)
            picture.image = image
            picture.frame = CGRect(origin: .zero, size: image.size)
            picture.isUserInteractionEnabled = true
            picture.addGestureRecognizer(UITapGestureRecognizer(target: self, action: #selector(tapped)))
            lines.strokeColor = UIColor.white.cgColor
            lines.fillColor = UIColor.black.withAlphaComponent(0.25).cgColor
            picture.layer.addSublayer(lines)
            sizeTag.font = UIFont(name: "JetBrains Mono", size: 16).map { UIFontMetrics(forTextStyle: .callout).scaledFont(for: $0) }
            sizeTag.textColor = .white
            sizeTag.textAlignment = .center
            sizeTag.backgroundColor = UIColor(hex: 0x121821).withAlphaComponent(0.85)
            sizeTag.layer.cornerRadius = 16
            sizeTag.layer.masksToBounds = true
            sizeTag.isHidden = true
            picture.addSubview(sizeTag)
            addSubview(picture)
            contentSize = image.size
            delegate = self
            showsVerticalScrollIndicator = false
            showsHorizontalScrollIndicator = false
            contentInsetAdjustmentBehavior = .never
        }

        required init?(coder: NSCoder) { fatalError() }

        func viewForZooming(in _: UIScrollView) -> UIView? { picture }

        func scrollViewDidZoom(_: UIScrollView) {
            center()
            draw()
        }

        override func layoutSubviews() {
            super.layoutSubviews()
            guard bounds.size != fitted, bounds.width > 0 else { return }
            fitted = bounds.size
            let fit = min(bounds.width / picture.bounds.width, bounds.height / picture.bounds.height)
            minimumZoomScale = fit
            maximumZoomScale = fit * 12
            zoomScale = fit
            center()
            draw()
        }

        private func center() {
            let x = max((bounds.width - contentSize.width) / 2, 0)
            let y = max((bounds.height - contentSize.height) / 2, 0)
            contentInset = UIEdgeInsets(top: y, left: x, bottom: y, right: x)
        }

        @objc private func tapped(_ gesture: UITapGestureRecognizer) { tap?(gesture.location(in: picture)) }

        func show(_ points: [CGPoint], label: String?) {
            marks = points
            sizeTag.text = label.map { "  \($0)  " }
            sizeTag.accessibilityLabel = label
            draw()
        }

        /// In the picture's pixels, scaled back by the zoom so it reads the same at any zoom.
        private func draw() {
            let k = 1 / max(zoomScale, 0.0001)
            let path = UIBezierPath()
            if marks.count == 2 {
                path.move(to: marks[0])
                path.addLine(to: marks[1])
            }
            for p in marks {
                path.move(to: CGPoint(x: p.x + 9 * k, y: p.y))
                path.addArc(withCenter: p, radius: 9 * k, startAngle: 0, endAngle: .pi * 2, clockwise: true)
            }
            lines.lineWidth = 2.5 * k
            lines.path = path.cgPath
            sizeTag.isHidden = sizeTag.text == nil || marks.count < 2
            guard marks.count == 2 else { return }
            sizeTag.transform = .identity
            sizeTag.sizeToFit()
            sizeTag.bounds.size = CGSize(width: sizeTag.bounds.width, height: 32)
            sizeTag.transform = CGAffineTransform(scaleX: k, y: k)
            // Beside the line, so it never hides an end.
            let mid = CGPoint(x: (marks[0].x + marks[1].x) / 2, y: (marks[0].y + marks[1].y) / 2)
            let side = abs(marks[1].x - marks[0].x) < abs(marks[1].y - marks[0].y)
            // Towards the middle of the photo, where there is room for it.
            let left: CGFloat = mid.x > picture.bounds.midX ? -1 : 1
            let up: CGFloat = mid.y > picture.bounds.midY ? -1 : 1
            sizeTag.center =
                side
                ? CGPoint(x: mid.x + left * (sizeTag.bounds.width / 2 + 16) * k, y: mid.y)
                : CGPoint(x: mid.x, y: mid.y + up * 32 * k)
        }
    }

    func makeUIView(context: Context) -> Scroller { Scroller(image: image) }

    func updateUIView(_ view: Scroller, context: Context) {
        view.tap = tap
        view.show(marks, label: label)
    }
}
