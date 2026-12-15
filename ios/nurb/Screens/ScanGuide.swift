import CoreMotion
import RealityKit
import SwiftUI

/// The corners are a framing reference. Only the camera can flag a distance problem.
struct ScanGuide: View {
    let state: ObjectCaptureSession.CaptureState
    var detection: ScanDetection = .idle
    let feedback: Set<ObjectCaptureSession.Feedback>
    let shots: Int
    @Binding var coverage: ScanCoverage
    let complete: Bool
    let atLimit: Bool
    let requestDetail: () -> Void
    @Environment(\.scenePhase) private var phase
    @Environment(\.verticalSizeClass) private var height
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var tilt: Int?
    @State private var heading: Double?
    @State private var flash = false
    @State private var motion: CMMotionManager?

    private var cue: ScanCue {
        ScanCue.current(state: state, feedback: feedback, goal: coverage.goal(lap: complete), atLimit: atLimit, detection: detection)
    }

    // A real field-of-view warning pauses capture. Keep the angle visible
    // while the person reframes, but do not request an extra photo.
    private var angle: ScanCue {
        state == .capturing && cue == .centre ? .angle(coverage.goal(lap: complete)) : cue
    }

    private var detailShot: Int? {
        guard phase == .active, let tilt, cue.target?.contains(tilt) == true,
            coverage.needsDetail(heading, tilt: tilt, lap: complete) else { return nil }
        return shots
    }

    private var tint: Color {
        switch cue {
        case .adjustBox, .manualBox, .finding, .frame, .circle, .lower, .upper, .overhead: .white
        case .ready, .limit: Theme.pass
        default: Theme.warn
        }
    }

    var body: some View {
        ZStack(alignment: .top) {
            if state != .detecting && cue != .limit {
                GeometryReader { proxy in
                    let size = proxy.size
                    let side = min(size.width, size.height) * (height == .compact ? 0.44 : 0.54)
                    ZStack {
                        corners(side: side)
                        if let tilt, let target = angle.target {
                            level(tilt, target)
                                .offset(x: side / 2 + 30)
                        }
                    }
                    .frame(width: size.width, height: size.height)
                    .shadow(color: .black.opacity(0.65), radius: 3, y: 1)
                }
                .ignoresSafeArea()
                .accessibilityHidden(true)
            }
            let prompt = cue.prompt(tilt: tilt)
            VStack(spacing: 6) {
                HStack(spacing: 10) {
                    if height != .compact, angle.target != nil, tilt != nil {
                        ScanOrbit(coverage: coverage)
                    }
                    Label(prompt.title, systemImage: prompt.symbol)
                        .font(Theme.title(21)).foregroundStyle(tint)
                        .symbolEffect(.pulse, isActive: !reduceMotion && prompt.symbol.hasPrefix("arrow."))
                }
                if height != .compact {
                    Text(cue == .light && shots > 0 ? "Finish now or add light to keep scanning." : prompt.hint)
                        .font(Theme.text(15))
                        .fixedSize(horizontal: false, vertical: true)
                    if cue == .centre, angle.target != nil {
                        Text("Then " + angle.prompt(tilt: tilt).title.lowercased() + ".")
                            .font(Theme.text(14)).foregroundStyle(.white.opacity(0.85))
                    }
                    if (cue == .frame || cue == .circle) && feedback.contains(.environmentLowLight) {
                        Label("More light can help, but it’s optional.", systemImage: "sun.max")
                            .font(Theme.text(14)).foregroundStyle(.white.opacity(0.85))
                    }
                }
            }
            .multilineTextAlignment(.center)
            .padding(.horizontal, 18).padding(.vertical, 12)
            .frame(maxWidth: height == .compact ? 240 : 320)
            .background(.black.opacity(0.72), in: .rect(cornerRadius: 18))
            .padding(.horizontal, height == .compact ? 130 : 24)
            .padding(.top, height == .compact ? 8 : 68)
            .accessibilityElement(children: .combine)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
        .allowsHitTesting(false)
        .task(id: phase) {
            guard phase == .active else { return }
            let motion = CMMotionManager()
            guard motion.isDeviceMotionAvailable else { return }
            motion.deviceMotionUpdateInterval = 0.1
            coverage.restartMotion()
            motion.startDeviceMotionUpdates(using: .xArbitraryZVertical)
            self.motion = motion
            defer { motion.stopDeviceMotionUpdates() }
            while !Task.isCancelled {
                if let sample = motion.deviceMotion {
                    let matrix = sample.attitude.rotationMatrix
                    heading = ScanCoverage.heading(x: -matrix.m31, y: -matrix.m32)
                    tilt = ScanCue.tilt(gravityZ: sample.gravity.z)
                }
                try? await Task.sleep(for: .milliseconds(100))
            }
        }
        .onChange(of: shots) { previous, current in
            guard state == .capturing, current > previous, phase == .active,
                  let sample = motion?.deviceMotion else { return }
            let matrix = sample.attitude.rotationMatrix
            // The device's negative Z axis in the horizontal reference plane.
            coverage.record(ScanCoverage.heading(x: -matrix.m31, y: -matrix.m32),
                            tilt: ScanCue.tilt(gravityZ: sample.gravity.z))
        }
        .task(id: detailShot) {
            // Give automatic capture first chance. Moving away, a camera
            // warning or a new photo cancels this one extra request.
            guard detailShot != nil else { return }
            try? await Task.sleep(for: .milliseconds(1200))
            if !Task.isCancelled { requestDetail() }
        }
        .sensoryFeedback(.selection, trigger: shots)
        .task(id: shots) {
            guard shots > 0, !reduceMotion else { return }
            flash = true
            try? await Task.sleep(for: .milliseconds(200))
            if !Task.isCancelled { flash = false }
        }
    }

    private func corners(side: CGFloat) -> some View {
        ZStack {
            ForEach(0..<4) { i in
                ZStack(alignment: .topLeading) {
                    Path { path in
                        path.move(to: CGPoint(x: 0, y: 30))
                        path.addLine(to: CGPoint(x: 0, y: 12))
                        path.addQuadCurve(to: CGPoint(x: 12, y: 0), control: .zero)
                        path.addLine(to: CGPoint(x: 30, y: 0))
                    }
                    .stroke(style: StrokeStyle(lineWidth: 4, lineCap: .round))
                    if cue == .closer || cue == .back {
                        Image(systemName: cue == .closer ? "arrow.down.right" : "arrow.up.left")
                            .font(.system(size: 22, weight: .bold))
                            .offset(x: cue == .closer ? 10 : -26, y: cue == .closer ? 10 : -26)
                    }
                }
                .frame(width: side, height: side)
                .rotationEffect(.degrees(Double(i) * 90))
            }
        }
        .foregroundStyle(flash && tint == .white ? Theme.pass : tint)
    }

    private func level(_ tilt: Int, _ target: ClosedRange<Int>) -> some View {
        // Higher angles move the dot up, following the instruction to raise the phone.
        let middle = (target.lowerBound + target.upperBound) / 2
        return ZStack {
            Capsule().fill(.black.opacity(0.65)).frame(width: 22, height: 164)
            Capsule().fill(Theme.pass).frame(width: 14, height: CGFloat(target.upperBound - target.lowerBound) * 1.55)
                .offset(y: CGFloat(45 - middle) * 1.55)
            Circle().fill(.white)
                .overlay(Circle().stroke(.black.opacity(0.6), lineWidth: 1))
                .frame(width: 18, height: 18)
                .offset(y: CGFloat(45 - max(0, tilt)) * 1.55)
                .animation(reduceMotion ? nil : .linear(duration: 0.1), value: tilt)
        }
    }
}

/// Project three rings of sampled directions into a small dome. A completed
/// row means enough views for that angle, even if Apple's ring still has gaps.
private struct ScanOrbit: View {
    let coverage: ScanCoverage

    var body: some View {
        Canvas { context, _ in
            func dot(_ x: Double, _ y: Double, _ filled: Bool) {
                let rect = CGRect(x: x - 1.7, y: y - 1.7, width: 3.4, height: 3.4)
                context.fill(Path(ellipseIn: rect), with: .color(filled ? Theme.pass : .white.opacity(0.42)))
            }
            func ring(_ row: ScanCoverage.Ring, y: Double, radius: Double, count: Int) {
                for i in 0..<count {
                    let degrees = 360 * Double(i) / Double(count)
                    let angle = degrees * .pi / 180
                    let seen = row.angles.contains { abs(($0 - degrees).remainder(dividingBy: 360)) <= 180 / Double(count) }
                    dot(25 + radius * cos(angle), y + 0.2 * radius * sin(angle), row.complete || seen)
                }
            }
            ring(coverage.lower, y: 32, radius: 23, count: 16)
            ring(coverage.sides, y: 22, radius: 20, count: 16)
            ring(coverage.upper, y: 12, radius: 14, count: 12)
            dot(25, 3, coverage.overhead)
        }
        .frame(width: 50, height: 39)
        .accessibilityHidden(true)
    }
}
