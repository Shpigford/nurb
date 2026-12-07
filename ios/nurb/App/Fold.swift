import SwiftUI

/// The hinge of an iPhone Duo's inner screen, with the margin the system keeps clear on each
/// side of it. Nil on every other device, and on a Duo while it is closed.
struct Fold: Equatable {
    /// In the coordinates of the view that asked.
    var frame: CGRect
    /// Bent rather than flat. A flat fold still divides the screen into two pages.
    var bent: Bool
    /// Runs top to bottom, so the screen is two pages side by side, as in a book.
    var upright: Bool { frame.height > frame.width }
}

extension GeometryProxy {
    var fold: Fold? {
        guard #available(iOS 27.1, *), let region = reservedRegions(kind: .division, options: .includeInactive).first else { return nil }
        return Fold(frame: region.frame, bent: region.isActive)
    }
}
