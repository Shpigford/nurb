import RealityKit
import SwiftUI

/// The part, to turn with a finger. Two fingers slide it, a pinch brings it closer, and
/// the orbit belongs to whoever shows this, so a new shape does not move the view.
struct Stage: View {
    let shape: Solid
    /// The shape's blob, which is a different one whenever the part is.
    let blob: String
    let name: String
    @Binding var orbit: Orbit
    /// False until the first fit, so nothing shows from the wrong place.
    @Binding var placed: Bool

    @State private var size = CGSize(width: 1, height: 1)
    @State private var part = Entity()
    @State private var camera = PerspectiveCamera()
    @State private var pinch: CGFloat = 1
    @Environment(\.colorScheme) private var scheme

    private var aspect: Float { Float(size.width / max(size.height, 1)) }

    var body: some View {
        RealityView { content in
            content.camera = .virtual
            camera.camera.fieldOfViewInDegrees = Orbit.fieldOfView * 180 / .pi
            for light in lights() { content.add(light) }
            content.add(part)
            content.add(camera)
            look()
        } update: { _ in
            look()
        }
        .onGeometryChange(for: CGSize.self, of: \.size) { size = $0 }
        .task(id: blob) { show() }
        .onChange(of: aspect) { if !placed { place() } }
        .gesture(Fingers(
            turn: { orbit.turn($0, $1) },
            slide: { orbit.slide($0, $1, height: Float(size.height)) },
            scroll: { orbit.zoom(by: exp($0 * 0.004)) }))
        .simultaneousGesture(
            MagnifyGesture()
                .onChanged { value in
                    orbit.zoom(by: Float(value.magnification / pinch))
                    pinch = value.magnification
                }
                .onEnded { _ in pinch = 1 })
        .onTapGesture(count: 2) { withAnimation { orbit.fit(shape.box, aspect: aspect) } }
        .accessibilityElement()
        .accessibilityLabel("\(name), from all sides")
        .accessibilityHint("Drag to turn it. Swipe up or down to turn it with VoiceOver.")
        .accessibilityAdjustableAction { orbit.turn($0 == .increment ? 60 : -60, 0) }
        .accessibilityIdentifier("stage")
    }

    private func show() {
        part.children.removeAll()
        // RealityKit has Y up, and a part has Z up.
        part.transform.rotation = simd_quatf(angle: -.pi / 2, axis: [1, 0, 0])
        if let entity = try? PartModel.entity(shape) { part.addChild(entity) }
        place()
    }

    private func place() {
        guard size.width > 1 else { return }
        if placed { orbit.follow(shape.box, aspect: aspect) } else { orbit.fit(shape.box, aspect: aspect) }
        placed = true
    }

    private func look() {
        let world = { (p: SIMD3<Float>) in SIMD3(p.x, p.z, -p.y) }
        camera.camera.near = max(orbit.distance - orbit.radius * 6, orbit.radius / 100)
        camera.camera.far = orbit.distance + orbit.radius * 30
        camera.look(at: world(orbit.target), from: world(orbit.eye), relativeTo: nil)
        camera.isEnabled = true
    }

    /// The desktop's light: one steep key, and enough from the sides and below that a face
    /// turned away from it is still a color and not a hole.
    private func lights() -> [Entity] {
        [([0.4, 2.9, 0.9], 5200), ([0.9, 0.35, 1], 2300), ([-1, 0.3, -0.7], 1700), ([0, -1, 0], 900)].map {
            (from: SIMD3<Float>, intensity: Float) in
            let light = DirectionalLight()
            light.light.intensity = intensity
            light.look(at: .zero, from: from, relativeTo: nil)
            return light
        }
    }
}

/// One finger turns and two slide. SwiftUI's own drag cannot tell them apart.
private struct Fingers: UIGestureRecognizerRepresentable {
    let turn: (Float, Float) -> Void
    let slide: (Float, Float) -> Void
    let scroll: (Float) -> Void

    func makeUIGestureRecognizer(context: Context) -> UIPanGestureRecognizer {
        let pan = UIPanGestureRecognizer()
        pan.maximumNumberOfTouches = 2
        // A mouse wheel or a trackpad on an iPad.
        pan.allowedScrollTypesMask = .all
        pan.delegate = context.coordinator
        return pan
    }

    func handleUIGestureRecognizerAction(_ pan: UIPanGestureRecognizer, context: Context) {
        let moved = pan.translation(in: pan.view)
        pan.setTranslation(.zero, in: pan.view)
        guard pan.state == .changed else { return }
        switch pan.numberOfTouches {
        case 0: scroll(Float(moved.y))
        case 1: turn(Float(moved.x), Float(moved.y))
        default: slide(Float(moved.x), Float(moved.y))
        }
    }

    func makeCoordinator(converter: CoordinateSpaceConverter) -> Together { Together() }

    /// Two fingers pinch and slide at once.
    final class Together: NSObject, UIGestureRecognizerDelegate {
        func gestureRecognizer(_: UIGestureRecognizer, shouldRecognizeSimultaneouslyWith other: UIGestureRecognizer) -> Bool {
            other is UIPinchGestureRecognizer
        }
    }
}
