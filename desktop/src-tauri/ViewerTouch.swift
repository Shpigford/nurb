import WebKit

// WebKit on macOS can collapse a two-finger slide into one mouse drag.
// Observe direct contacts alongside WebKit, leaving taps, the trackpad and
// scrolling outside the viewer to its own recognizers.
@_cdecl("nurb_attach_viewer_touch")
@MainActor public func attachViewerTouch(_ pointer: UnsafeMutableRawPointer) {
    guard #available(macOS 27, *) else { return }
    let web = Unmanaged<WKWebView>.fromOpaque(pointer).takeUnretainedValue()
    let observer = ViewerTouch(target: nil, action: nil)
    observer.allowedTouchTypes = .direct
    web.addGestureRecognizer(observer)
}

// WebKit draws an app's page 60 times a second at most, also on a screen that shows 120. Only it has the switch, and no
// public name for it, so a WebKit without one stays at 60.
@_cdecl("nurb_full_frame_rate")
@MainActor public func fullFrameRate(_ pointer: UnsafeMutableRawPointer) {
    let preferences = Unmanaged<WKWebView>.fromOpaque(pointer).takeUnretainedValue().configuration.preferences
    let features = NSSelectorFromString("_features"), set = NSSelectorFromString("_setEnabled:forFeature:")
    guard WKPreferences.responds(to: features), preferences.responds(to: set),
          let all = WKPreferences.perform(features)?.takeUnretainedValue() as? [NSObject],
          let near60 = all.first(where: { $0.value(forKey: "key") as? String == "PreferPageRenderingUpdatesNear60FPSEnabled" })
    else { return }
    typealias Set = @convention(c) (AnyObject, Selector, Bool, AnyObject) -> Void
    unsafeBitCast(preferences.method(for: set), to: Set.self)(preferences, set, false, near60)
}

private final class ViewerTouch: NSGestureRecognizer {
    private var tracking = false

    override func canPrevent(_ other: NSGestureRecognizer) -> Bool { false }
    override func canBePrevented(by other: NSGestureRecognizer) -> Bool { false }

    override func touchesBegan(with event: NSEvent) { update(event) }
    override func touchesMoved(with event: NSEvent) { update(event) }
    override func touchesEnded(with event: NSEvent) { update(event) }
    override func touchesCancelled(with event: NSEvent) {
        finish()
        state = .failed
    }
    override func reset() {
        finish()
        super.reset()
    }

    private func update(_ event: NSEvent) {
        guard let web = view as? WKWebView else { return }
        let contacts = event.touches(matching: .touching, in: web)
        guard contacts.count == 2 else {
            finish()
            if contacts.isEmpty { state = .failed }
            return
        }
        // Fractions keep hit testing correct at every app text size.
        let points = contacts.map { touch in
            let p = touch.location(in: web)
            let x = p.x / web.bounds.width
            let y = p.y / web.bounds.height
            return "[\(x),\(web.isFlipped ? y : 1 - y)]"
        }
        send("[\(points.joined(separator: ","))]", to: web)
        tracking = true
    }

    private func finish() {
        guard tracking, let web = view as? WKWebView else { return }
        tracking = false
        send("null", to: web)
    }

    private func send(_ points: String, to web: WKWebView) {
        web.evaluateJavaScript("window.dispatchEvent(new CustomEvent('nurb-touch', { detail: { start: \(!tracking), points: \(points) } }))", completionHandler: nil)
    }
}
