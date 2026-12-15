import AVFoundation
import Foundation

/// Object Capture owns its camera and doesn't expose preview pixels. Use
/// the framing step to sample luma locally, then release the camera before
/// starting Object Capture. No frames are retained or sent.
final class ScanFraming: NSObject, AVCaptureVideoDataOutputSampleBufferDelegate, @unchecked Sendable {
    let session = AVCaptureSession()
    private let queue = DispatchQueue(label: "app.nurb.scan.framing")
    private let output = AVCaptureVideoDataOutput()
    private var update: (@MainActor @Sendable (Bool) -> Void)?
    private var texture = ScanTexture()
    private var lastSample = 0.0

    func start(update: @escaping @MainActor @Sendable (Bool) -> Void) async -> Bool {
        guard await AVCaptureDevice.requestAccess(for: .video), !Task.isCancelled else { return false }
        return await withCheckedContinuation { done in
            queue.async { [self] in
                guard let device = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back),
                    let input = try? AVCaptureDeviceInput(device: device), session.canAddInput(input)
                else { return done.resume(returning: false) }
                session.addInput(input)
                session.sessionPreset = .high
                let format = kCVPixelFormatType_420YpCbCr8BiPlanarFullRange
                guard session.canAddOutput(output) else { return done.resume(returning: false) }
                session.addOutput(output)
                guard output.availableVideoPixelFormatTypes.contains(format) else { return done.resume(returning: false) }
                output.videoSettings = [kCVPixelBufferPixelFormatTypeKey as String: format]
                output.alwaysDiscardsLateVideoFrames = true
                output.setSampleBufferDelegate(self, queue: queue)
                self.update = update
                session.startRunning()
                done.resume(returning: session.isRunning)
            }
        }
    }

    func stop() async {
        await withCheckedContinuation { done in
            queue.async { [self] in
                update = nil
                output.setSampleBufferDelegate(nil, queue: nil)
                if session.isRunning { session.stopRunning() }
                done.resume()
            }
        }
    }

    func captureOutput(_: AVCaptureOutput, didOutput sample: CMSampleBuffer, from _: AVCaptureConnection) {
        let now = ProcessInfo.processInfo.systemUptime
        guard now - lastSample >= 0.15, let update,
            let buffer = CMSampleBufferGetImageBuffer(sample), CVPixelBufferGetPlaneCount(buffer) == 2,
            CVPixelBufferLockBaseAddress(buffer, .readOnly) == kCVReturnSuccess else { return }
        defer { CVPixelBufferUnlockBaseAddress(buffer, .readOnly) }
        guard let address = CVPixelBufferGetBaseAddressOfPlane(buffer, 0) else { return }
        lastSample = now
        let width = CVPixelBufferGetWidthOfPlane(buffer, 0), height = CVPixelBufferGetHeightOfPlane(buffer, 0)
        let stride = CVPixelBufferGetBytesPerRowOfPlane(buffer, 0)
        let pixels = address.assumingMemoryBound(to: UInt8.self)
        let previous = texture.suggestTape
        texture.observe(plain: ScanTexture.plain(width: width, height: height) { x, y in Int(pixels[y * stride + x]) })
        if texture.suggestTape != previous {
            let hint = texture.suggestTape
            Task { @MainActor in update(hint) }
        }
    }
}
