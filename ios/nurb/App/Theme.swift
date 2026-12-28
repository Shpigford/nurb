import CoreText
import SwiftUI

/// The colors and type of `packages/ui/tokens.css`. ThemeTests reads that file, so the two
/// cannot drift.
enum Theme {
    /// Light and dark, by the token's name.
    static let tokens: [String: (light: UInt32, dark: UInt32)] = [
        "ground": (0xffffff, 0x161b22),
        "stage": (0xe5f0fb, 0x0e1218),
        "line": (0xdce3ed, 0x2a3340),
        "panel-edge": (0xbdcee2, 0x36414f),
        "muted": (0x606c7b, 0x8d98a8),
        "on-stage-muted": (0x556174, 0x8f9bad),
        "ink-soft": (0x38424f, 0xc2cad5),
        "ink": (0x121821, 0xedf1f6),
        "accent": (0xff5230, 0xff5230),
        "accent-ink": (0xd6380e, 0xff7a5c),
        "raised": (0xeef2f8, 0x1e252f),
        "pass": (0x00a45a, 0x2bc27a),
        "warn": (0xe08700, 0xf0a024),
        "warn-wash": (0xfdf1dc, 0x2c2311),
        "fail": (0xb3001b, 0xff5468),
        "fail-wash": (0xfce8ea, 0x35161b),
    ]

    static let ground = color("ground")
    static let stage = color("stage")
    static let line = color("line")
    static let panelEdge = color("panel-edge")
    static let muted = color("muted")
    static let onStageMuted = color("on-stage-muted")
    static let inkSoft = color("ink-soft")
    static let ink = color("ink")
    static let accent = color("accent")
    /// Words that lead somewhere.
    static let accentInk = color("accent-ink")
    static let raised = color("raised")
    static let pass = color("pass")
    static let warn = color("warn")
    static let warnWash = color("warn-wash")
    static let fail = color("fail")
    static let failWash = color("fail-wash")
    /// Under white text, where the accent itself is too light to read against.
    static let action = Color(uiColor: UIColor(hex: 0xd6380e))

    static let radius: CGFloat = 12

    private static func color(_ name: String) -> Color {
        let (light, dark) = tokens[name]!
        return Color(uiColor: UIColor { UIColor(hex: $0.userInterfaceStyle == .dark ? dark : light) })
    }

    /// Headlines. Satoshi, or Instrument Sans in a build that could not fetch it.
    static func title(_ size: CGFloat, _ style: Font.TextStyle = .title) -> Font {
        .custom(hasSatoshi ? "Satoshi Variable" : "Instrument Sans", size: size, relativeTo: style).weight(.bold)
    }

    static func text(_ size: CGFloat = 17, _ style: Font.TextStyle = .body) -> Font {
        .custom("Instrument Sans", size: size, relativeTo: style)
    }

    /// For sizes, and nothing else.
    static func measure(_ size: CGFloat, _ style: Font.TextStyle = .footnote) -> Font {
        .custom("JetBrains Mono", size: size, relativeTo: style)
    }

    private static let hasSatoshi = !UIFont.fontNames(forFamilyName: "Satoshi Variable").isEmpty

    /// The files are put in the app by a build step, because Satoshi may not be kept in a
    /// public repository.
    static func registerFonts() {
        for file in Bundle.main.urls(forResourcesWithExtension: "ttf", subdirectory: "Fonts") ?? [] {
            CTFontManagerRegisterFontsForURL(file as CFURL, .process, nil)
        }
    }
}

extension UIColor {
    convenience init(hex: UInt32, alpha: CGFloat = 1) {
        self.init(
            red: CGFloat(hex >> 16 & 255) / 255, green: CGFloat(hex >> 8 & 255) / 255,
            blue: CGFloat(hex & 255) / 255, alpha: alpha)
    }

    /// A step from this color toward another.
    func mixed(with other: UIColor, _ amount: CGFloat) -> UIColor {
        let (a, b) = (parts, other.parts)
        let step = { (from: CGFloat, to: CGFloat) in from + (to - from) * amount }
        return UIColor(red: step(a.0, b.0), green: step(a.1, b.1), blue: step(a.2, b.2), alpha: step(a.3, b.3))
    }

    private var parts: (CGFloat, CGFloat, CGFloat, CGFloat) {
        var (red, green, blue, alpha): (CGFloat, CGFloat, CGFloat, CGFloat) = (0, 0, 0, 0)
        getRed(&red, green: &green, blue: &blue, alpha: &alpha)
        return (red, green, blue, alpha)
    }
}
