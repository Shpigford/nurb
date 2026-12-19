// Records one app's window and nothing else on the screen, at the display's full resolution,
// until it is told to stop with ctrl-C or a TERM. The pointer is left out.
//   swift record.swift <pid> <out.mp4>
import AppKit
import AVFoundation
import ScreenCaptureKit

final class Recorder: NSObject, SCStreamDelegate, SCRecordingOutputDelegate {
    func recordingOutputDidStartRecording(_ output: SCRecordingOutput) { print("recording"); fflush(stdout) }
    func recordingOutputDidFinishRecording(_ output: SCRecordingOutput) { exit(0) }
    func recordingOutput(_ output: SCRecordingOutput, didFailWithError error: Error) { fail("\(error)") }
    func stream(_ stream: SCStream, didStopWithError error: Error) { fail("\(error)") }
}

func fail(_ why: String) -> Never {
    FileHandle.standardError.write("record: \(why)\n".data(using: .utf8)!)
    exit(1)
}

// Top-level code picks the callback version of this one; a function gets the one that waits.
func start(_ stream: SCStream) async throws { try await stream.startCapture() }

let pid = pid_t(CommandLine.arguments[1])!
let file = URL(fileURLWithPath: CommandLine.arguments[2])
try? FileManager.default.removeItem(at: file)

_ = NSApplication.shared  // a command line program has no link to the window server until this
let content = try await SCShareableContent.excludingDesktopWindows(true, onScreenWindowsOnly: true)
guard let window = content.windows.filter({ $0.owningApplication?.processID == pid && $0.windowLayer == 0 })
    .max(by: { $0.frame.width * $0.frame.height < $1.frame.width * $1.frame.height })
else { fail("no window on screen for process \(pid)") }

let filter = SCContentFilter(desktopIndependentWindow: window)
let config = SCStreamConfiguration()
config.width = Int(filter.contentRect.width * CGFloat(filter.pointPixelScale))
config.height = Int(filter.contentRect.height * CGFloat(filter.pointPixelScale))
config.minimumFrameInterval = CMTime(value: 1, timescale: 60)
config.showsCursor = false
config.ignoreShadowsSingleWindow = true

let recorder = Recorder()
let stream = SCStream(filter: filter, configuration: config, delegate: recorder)
let saving = SCRecordingOutputConfiguration()
saving.outputURL = file
saving.videoCodecType = .hevc
try stream.addRecordingOutput(SCRecordingOutput(configuration: saving, delegate: recorder))
try await start(stream)

var traps: [DispatchSourceSignal] = []
for number in [SIGINT, SIGTERM] {
    signal(number, SIG_IGN)
    let trap = DispatchSource.makeSignalSource(signal: number, queue: .global())
    trap.setEventHandler { Task { try? await stream.stopCapture() } }
    trap.resume()
    traps.append(trap)
}
while true { try await Task.sleep(for: .seconds(60)) }
