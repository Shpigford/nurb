import RealityKit
import SwiftUI
import Testing
@testable import nurb

struct ScanCueTests {
    private func cue(_ feedback: Set<ObjectCaptureSession.Feedback> = [],
                     state: ObjectCaptureSession.CaptureState = .capturing,
                     goal: ScanCoverage.Goal = .sides, atLimit: Bool = false) -> ScanCue {
        .current(state: state, feedback: feedback, goal: goal, atLimit: atLimit)
    }

    @Test func guidanceFollowsTheCurrentGoal() {
        #expect(ScanCue.tilt(gravityZ: 0) == 0)
        #expect(ScanCue.tilt(gravityZ: -0.5) == 30)
        #expect(ScanCue.tilt(gravityZ: -1.001) == 90)
        #expect(cue(state: .ready) == .frame)
        #expect(cue(state: .detecting) == .adjustBox)
        #expect(cue().prompt(tilt: 30).title == "Circle slowly")
        #expect(cue(goal: .lower).prompt(tilt: 40).symbol == "arrow.down")
        #expect(cue(goal: .upper).prompt(tilt: 40).symbol == "arrow.up")
        #expect(cue(goal: .upper).prompt(tilt: 60).title == "Circle from above")
        #expect(cue(goal: .overhead).prompt(tilt: 80).title == "Look down from above")
    }

    @Test func cameraOverridesAngleButLowLightIsOptional() {
        #expect(cue([.objectTooFar, .movingTooFast], goal: .upper) == .closer)
        #expect(cue([.objectTooClose], goal: .ready) == .back)
        #expect(cue([.environmentTooDark, .outOfFieldOfView]) == .light)
        #expect(cue([.environmentLowLight]) == .circle)
        #expect(cue([.environmentLowLight], goal: .ready) == .ready)
        #expect(cue([.environmentTooDark], goal: .ready) == .light)
        #expect(cue([.movingTooFast]) == .slow)
        #expect(cue([.outOfFieldOfView, .objectTooFar]) == .centre)
        #expect(cue([.objectTooClose], atLimit: true) == .limit)
    }

    @Test func manualBoxFeedbackDoesNotHideTheAngleGuideOrReadiness() {
        #expect(cue([.objectNotDetected], state: .detecting) == .manualBox)
        #expect(cue([.objectNotDetected], state: .ready) == .frame)
        for goal in [ScanCoverage.Goal.sides, .lower, .upper, .overhead, .ready] {
            #expect(cue([.objectNotDetected], goal: goal) == cue(goal: goal))
        }
        #expect(cue([.objectNotDetected, .objectTooFar]) == .closer)
        #expect(cue([.objectNotDetected, .outOfFieldOfView]) == .centre)
    }

    @MainActor @Test func oneTapSurvivesCameraWarmupAndStopsWhenAccepted() async {
        var calls = 0
        let started = await ScanDetection.find(interval: .zero) {
            calls += 1
            return calls == 4
        }
        #expect(started && calls == 4)
        #expect(ScanCue.current(state: .ready, feedback: [], goal: .sides, atLimit: false, detection: .finding) == .finding)
        let missing = await ScanDetection.find(interval: .zero) { false }
        #expect(!missing)
        #expect(ScanCue.current(state: .ready, feedback: [], goal: .sides, atLimit: false, detection: .retry) == .noSurface)
    }

    @MainActor @Test func leavingTheScannerStopsDetection() async {
        var calls = 0
        let pending = Task { @MainActor in
            await ScanDetection.find {
                calls += 1
                withUnsafeCurrentTask { $0?.cancel() }
                return false
            }
        }
        let accepted = await pending.value
        #expect(!accepted && calls == 1)
    }

    private func circle(_ coverage: inout ScanCoverage, tilt: Int, sign: Double = 1) {
        for i in 0..<12 {
            let angle = sign * Double(i) * .pi / 6 + 2
            coverage.record(ScanCoverage.heading(x: cos(angle), y: sin(angle)), tilt: tilt)
        }
    }

    @Test func aShortArcNeverCompletesANewHeight() {
        for sign: Double in [1, -1] {
            var coverage = ScanCoverage()
            #expect(coverage.goal(lap: true) == .ready)
            circle(&coverage, tilt: 30, sign: sign)
            for (tilt, goal) in [(15, ScanCoverage.Goal.lower), (60, .upper)] {
                for heading: Double in [0, 35, 355, 10, 20, 45, 55, 65, 75, 85, 95, 105] {
                    coverage.record(sign * heading, tilt: tilt)
                }
                #expect(coverage.goal(lap: false) == goal)
                #expect(coverage.goal(lap: true) == goal)
                #expect(!coverage.needsDetail(3, tilt: tilt, lap: true))
                #expect(coverage.needsDetail(180, tilt: tilt, lap: true))
                circle(&coverage, tilt: tilt, sign: sign)
            }
            #expect(coverage.goal(lap: false) == .overhead)
            #expect(coverage.needsDetail(nil, tilt: 85, lap: false))
            coverage.record(nil, tilt: 85)
            #expect(!coverage.needsDetail(nil, tilt: 85, lap: false))
            coverage.restartMotion()
            #expect(coverage.goal(lap: false) == .ready)
        }
    }

    @Test func eachHeightCountsOnlyItsOwnViewsInAnyOrder() {
        var coverage = ScanCoverage()
        coverage.record(nil, tilt: 70)
        circle(&coverage, tilt: 50)
        circle(&coverage, tilt: 22)
        #expect(coverage.sides.angles.isEmpty)
        #expect(coverage.goal(lap: true) == .sides)
        #expect(!coverage.needsDetail(30, tilt: 22, lap: true))
        #expect(coverage.needsDetail(30, tilt: 23, lap: true))
        circle(&coverage, tilt: 49)
        #expect(coverage.goal(lap: false) == .ready)
    }

    @Test func oneMissedSectionCanBeFilledInWithoutRepeatingTheCircle() {
        var coverage = ScanCoverage()
        circle(&coverage, tilt: 35)
        for h in stride(from: 0, through: 270, by: 30) { coverage.record(Double(h), tilt: 20) }
        #expect(coverage.goal(lap: true) == .lower)
        coverage.record(-45, tilt: 20)
        #expect(coverage.goal(lap: true) == .upper)
        for h in stride(from: 0, to: 360, by: 45) { coverage.record(Double(h), tilt: 55) }
        #expect(coverage.goal(lap: true) == .overhead)
    }

    @Test func partialLapsDoNotAddUpAcrossReferenceFrames() {
        var coverage = ScanCoverage()
        circle(&coverage, tilt: 35)
        for i in 0..<12 { coverage.record(Double(i) * 20, tilt: 15) }
        coverage.record(75, tilt: 55)
        coverage.restartMotion()
        for i in 0..<10 { coverage.record(Double(i) * 20 - 180, tilt: 15) }
        #expect(coverage.goal(lap: false) == .lower)
        #expect(coverage.upper.angles.isEmpty)
        #expect(ScanCoverage.heading(x: 0, y: 0) == nil)
    }
}
