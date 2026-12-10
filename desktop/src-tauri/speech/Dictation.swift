// Dictation through Apple's on-device transcriber (macOS 26), linked into the
// app by build.rs. Rust calls the three @_cdecl functions; words come back
// through the callback as (kind, text).
import AVFoundation
import Foundation
import Speech

public typealias Emit = @convention(c) (Int32, UnsafePointer<CChar>) -> Void

// The kinds dictation.rs maps to names.
private let HEARD: Int32 = 0      // the words so far that may still change
private let SAID: Int32 = 1       // words that will not change
private let PREPARING: Int32 = 2  // downloading the speech model, first use only
private let LISTENING: Int32 = 3
private let FAILED: Int32 = 4
private let ENDED: Int32 = 5

private let lock = NSLock()
private var current: AnyObject?

@_cdecl("nurb_dictation_available")
public func dictationAvailable() -> Bool {
    if #available(macOS 26, *) { return SpeechTranscriber.isAvailable }
    return false
}

/// `file` is a debug hook: a path to an audio file to hear instead of the microphone, or NULL.
@_cdecl("nurb_dictation_start")
public func dictationStart(_ emit: Emit, _ file: UnsafePointer<CChar>?) {
    guard #available(macOS 26, *) else { return }
    let session = Listening(emit, file: file.map { String(cString: $0) })
    lock.lock()
    let previous = current as? Listening
    current = session
    lock.unlock()
    // Its last words belong to a box that has moved on.
    previous?.silenced = true
    Task {
        await previous?.stop()
        await session.run()
    }
}

@_cdecl("nurb_dictation_stop")
public func dictationStop() {
    guard #available(macOS 26, *) else { return }
    lock.lock()
    let session = current as? Listening
    current = nil
    lock.unlock()
    Task { await session?.stop() }
}

private struct Failure: Error { let message: String }

@available(macOS 26, *)
private final class Listening: @unchecked Sendable {
    let emit: Emit
    let file: String?
    let engine = AVAudioEngine()
    var input: AsyncStream<AnalyzerInput>.Continuation?
    var analyzer: SpeechAnalyzer?
    var stopped = false
    var silenced = false

    init(_ emit: Emit, file: String?) {
        self.emit = emit
        self.file = file
    }

    func send(_ kind: Int32, _ text: String = "") {
        if !silenced { text.withCString { emit(kind, $0) } }
    }

    func run() async {
        do {
            if file == nil, !(await AVCaptureDevice.requestAccess(for: .audio)) {
                throw Failure(message: "nurb can't use the microphone. Allow it in System Settings › Privacy & Security › Microphone, then try again.")
            }
            guard let locale = await SpeechTranscriber.supportedLocale(equivalentTo: Locale.current) else {
                throw Failure(message: "Dictation doesn't support your Mac's language yet.")
            }
            let transcriber = SpeechTranscriber(locale: locale, preset: .progressiveTranscription)
            if let request = try await AssetInventory.assetInstallationRequest(supporting: [transcriber]) {
                send(PREPARING)
                try await request.downloadAndInstall()
            }
            guard !stopped else { return send(ENDED) }
            guard let format = await SpeechAnalyzer.bestAvailableAudioFormat(compatibleWith: [transcriber]) else {
                throw Failure(message: "Dictation couldn't start on this Mac.")
            }
            let (stream, continuation) = AsyncStream<AnalyzerInput>.makeStream()
            input = continuation
            let analyzer = SpeechAnalyzer(modules: [transcriber])
            self.analyzer = analyzer
            let results = Task {
                for try await result in transcriber.results {
                    send(result.isFinal ? SAID : HEARD, String(result.text.characters))
                }
            }
            try await analyzer.start(inputSequence: stream)
            if let file {
                send(LISTENING)
                try await feed(file: file, to: format, into: continuation)
                await stop()
            } else {
                try listen(to: format, into: continuation)
                send(LISTENING)
                if stopped { await stop() }
            }
            try await results.value
            send(ENDED)
        } catch let failure as Failure {
            await stop()
            send(FAILED, failure.message)
            send(ENDED)
        } catch {
            await stop()
            send(FAILED, "Dictation stopped: \(error.localizedDescription)")
            send(ENDED)
        }
    }

    func listen(to format: AVAudioFormat, into continuation: AsyncStream<AnalyzerInput>.Continuation) throws {
        let node = engine.inputNode
        let natural = node.outputFormat(forBus: 0)
        guard natural.sampleRate > 0, let converter = AVAudioConverter(from: natural, to: format) else {
            throw Failure(message: "No microphone found. Connect one, or pick it in System Settings › Sound.")
        }
        node.installTap(onBus: 0, bufferSize: 4096, format: natural) { buffer, _ in
            if let converted = convert(buffer, with: converter) {
                continuation.yield(AnalyzerInput(buffer: converted))
            }
        }
        engine.prepare()
        try engine.start()
    }

    // At the speed it was spoken, the way a microphone delivers it.
    func feed(file path: String, to format: AVAudioFormat, into continuation: AsyncStream<AnalyzerInput>.Continuation) async throws {
        let audio = try AVAudioFile(forReading: URL(fileURLWithPath: path))
        guard let converter = AVAudioConverter(from: audio.processingFormat, to: format) else {
            throw Failure(message: "Dictation can't read that audio file.")
        }
        while !stopped, audio.framePosition < audio.length,
              let buffer = AVAudioPCMBuffer(pcmFormat: audio.processingFormat, frameCapacity: 4096) {
            try audio.read(into: buffer)
            try await Task.sleep(for: .seconds(Double(buffer.frameLength) / audio.processingFormat.sampleRate))
            if let converted = convert(buffer, with: converter) {
                continuation.yield(AnalyzerInput(buffer: converted))
            }
        }
    }

    func stop() async {
        stopped = true
        if engine.isRunning {
            engine.stop()
            engine.inputNode.removeTap(onBus: 0)
        }
        guard let input else { return }
        self.input = nil
        input.finish()
        try? await analyzer?.finalizeAndFinishThroughEndOfInput()
    }
}

private func convert(_ buffer: AVAudioPCMBuffer, with converter: AVAudioConverter) -> AVAudioPCMBuffer? {
    let ratio = converter.outputFormat.sampleRate / converter.inputFormat.sampleRate
    let capacity = AVAudioFrameCount((Double(buffer.frameLength) * ratio).rounded(.up)) + 1
    guard let out = AVAudioPCMBuffer(pcmFormat: converter.outputFormat, frameCapacity: capacity) else { return nil }
    var given = false
    var error: NSError?
    converter.convert(to: out, error: &error) { _, status in
        if given {
            status.pointee = .noDataNow
            return nil
        }
        given = true
        status.pointee = .haveData
        return buffer
    }
    return error == nil && out.frameLength > 0 ? out : nil
}
