import RealityKit
import SwiftUI

enum ScanDetection {
    case idle, finding, retry

    /// A ready camera may still need a few frames to find the tabletop.
    /// Stop at the first accepted request, even if the state update arrives later.
    @MainActor static func find(interval: Duration = .milliseconds(250), start: () -> Bool) async -> Bool {
        for attempt in 0...20 {
            if attempt > 0 { try? await Task.sleep(for: interval) }
            guard !Task.isCancelled else { return false }
            if start() { return true }
        }
        return false
    }
}

enum ScanCue: Equatable {
    case finding, noSurface, manualBox
    case frame, adjustBox, circle, lower, upper, overhead, ready, limit
    case closer, back, centre, light, slow

    static func tilt(gravityZ: Double) -> Int {
        // Face up is -1, upright is 0. The back camera points along negative Z.
        Int((asin(min(1, max(-1, -gravityZ))) * 180 / .pi).rounded())
    }

    static func current(state: ObjectCaptureSession.CaptureState, feedback: Set<ObjectCaptureSession.Feedback>,
                        goal: ScanCoverage.Goal, atLimit: Bool, detection: ScanDetection = .idle) -> Self {
        if state == .capturing && atLimit { return .limit }
        if feedback.contains(.environmentTooDark) { return .light }
        if state == .ready && detection == .retry { return .noSurface }
        if state == .ready && detection == .finding { return .finding }
        // A failed automatic box can stay in feedback after the user sets one manually.
        if state == .detecting && feedback.contains(.objectNotDetected) { return .manualBox }
        if feedback.contains(.outOfFieldOfView) { return .centre }
        if feedback.contains(.objectTooClose) { return .back }
        if feedback.contains(.objectTooFar) { return .closer }
        if feedback.contains(.movingTooFast) { return .slow }
        if state == .detecting { return .adjustBox }
        guard state == .capturing else { return .frame }
        return angle(goal)
    }

    static func angle(_ goal: ScanCoverage.Goal) -> Self {
        switch goal {
        case .sides: return .circle
        case .lower: return .lower
        case .upper: return .upper
        case .overhead: return .overhead
        case .ready: return .ready
        }
    }

    var target: ClosedRange<Int>? {
        switch self {
        case .circle: ScanCoverage.sideTilt
        case .lower: ScanCoverage.lowerTilt
        case .upper: ScanCoverage.upperTilt
        case .overhead: ScanCoverage.overheadTilt
        default: nil
        }
    }

    func prompt(tilt: Int?) -> (symbol: String, title: String, hint: String) {
        if let tilt, let target, !target.contains(tilt) {
            let raise = tilt < target.lowerBound
            return (raise ? "arrow.up" : "arrow.down", raise ? "Raise your phone" : "Lower your phone",
                    "Aim at the object. Move the dot into the green band.")
        }
        switch self {
        case .frame: return ("viewfinder", "Frame the object", "Fit the whole object just inside the corners.")
        case .finding: return ("viewfinder", "Finding the object", "Keep the object and some of the table in view.")
        case .noSurface: return ("viewfinder", "Can’t find the table", "Aim down at the object with some table visible around it.")
        case .manualBox: return ("cube", "Fit the box", "Drag the edges around the object. Keep the table outside the box.")
        case .adjustBox: return ("cube", "Check the box", "Adjust the box to fit just the object.")
        case .circle: return ("arrow.triangle.2.circlepath", "Circle slowly", "Get close and keep the whole object in view.")
        case .lower: return ("arrow.triangle.2.circlepath", "Circle the base", "Stay low and walk slowly around the object.")
        case .upper: return ("arrow.triangle.2.circlepath", "Circle from above", "Keep this angle as you walk around the object.")
        case .overhead: return ("arrow.down.to.line", "Look down from above", "Keep the whole top in view. Pause for a moment.")
        case .ready: return ("checkmark.circle.fill", "Angles covered", "Finish to check the shape, or keep scanning any gaps.")
        case .limit: return ("checkmark.circle.fill", "Capture complete", "Finish to build the shape.")
        case .closer: return ("arrow.down.right.and.arrow.up.left", "Move closer", "Keep the whole object in view.")
        case .back: return ("arrow.up.left.and.arrow.down.right", "Move back", "Leave space around every edge.")
        case .centre: return ("scope", "Move back a little", "Keep the whole box in view so photos can resume.")
        case .light: return ("sun.max.fill", "Too dark to scan", "Add light to keep scanning.")
        case .slow: return ("tortoise.fill", "Slow down", "Hold still for a moment.")
        }
    }
}
