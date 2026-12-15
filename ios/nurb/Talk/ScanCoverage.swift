import Foundation

/// Use the phone's direction when the shutter fires. This describes the views
/// collected, not the quality of the surface the camera will reconstruct.
struct ScanCoverage {
    enum Goal { case sides, lower, upper, overhead, ready }

    /// Each height needs its own sweep. Include the gap across the start of
    /// the circle so a dense cluster on one side never completes a row.
    struct Ring {
        let tilt: ClosedRange<Int>
        let minimum: Int
        private(set) var angles = [Double]()
        private(set) var complete = false

        func needs(_ angle: Double) -> Bool {
            angles.allSatisfy { abs(($0 - angle).remainder(dividingBy: 360)) >= 8 }
        }

        mutating func record(_ angle: Double) {
            guard needs(angle) else { return }
            angles.append(angle)
            guard !complete, angles.count >= minimum else { return }
            let sorted = angles.sorted()
            var previous = sorted.last! - 360
            for angle in sorted {
                if angle - previous > 65 { return }
                previous = angle
            }
            complete = true
        }

        mutating func restartMotion() {
            // A new horizontal reference invalidates partial sweeps.
            if !complete { angles.removeAll() }
        }
    }

    static let sideTilt = 23...49
    static let lowerTilt = 0...22
    static let upperTilt = 50...69
    static let overheadTilt = 70...90

    private(set) var sides = Ring(tilt: sideTilt, minimum: 12)
    private(set) var lower = Ring(tilt: lowerTilt, minimum: 8)
    private(set) var upper = Ring(tilt: upperTilt, minimum: 8)
    private(set) var overhead = false
    private var hasMotion = false

    func goal(lap: Bool) -> Goal {
        if lap && !hasMotion { return .ready }
        if !sides.complete { return .sides }
        if !lower.complete { return .lower }
        if !upper.complete { return .upper }
        return overhead ? .ready : .overhead
    }

    // The horizontal component of a steep overhead shot is mostly wrist rotation.
    static func heading(x: Double, y: Double) -> Double? {
        guard hypot(x, y) >= 0.35 else { return nil }
        return atan2(y, x) * 180 / .pi
    }

    func needsDetail(_ heading: Double?, tilt: Int, lap: Bool) -> Bool {
        let ring: Ring
        switch goal(lap: lap) {
        case .sides: ring = sides
        case .lower: ring = lower
        case .upper: ring = upper
        case .overhead: return Self.overheadTilt.contains(tilt)
        case .ready: return false
        }
        guard let heading, ring.tilt.contains(tilt) else { return false }
        return ring.needs(heading)
    }

    mutating func record(_ heading: Double?, tilt: Int) {
        hasMotion = true
        if Self.overheadTilt.contains(tilt) { overhead = true; return }
        guard let heading else { return }
        if lower.tilt.contains(tilt) { lower.record(heading) }
        if sides.tilt.contains(tilt) { sides.record(heading) }
        if upper.tilt.contains(tilt) { upper.record(heading) }
    }

    mutating func restartMotion() {
        sides.restartMotion()
        lower.restartMotion()
        upper.restartMotion()
    }
}
