/// Look for detail in the centre of the framing guide. Smooth gradients
/// (such as reflections on a cup) provide few distinctive points to match.
struct ScanTexture {
    private var streak = 0
    private(set) var suggestTape = false

    mutating func observe(plain: Bool) {
        guard plain != suggestTape else { streak = 0; return }
        streak += 1
        if streak >= 3 {
            suggestTape = plain
            streak = 0
        }
    }

    static func plain(width: Int, height: Int, pixel: (Int, Int) -> Int) -> Bool {
        let step = min(width, height) / 256
        guard step > 0 else { return false }
        var edges = 0
        for row in -22..<22 {
            let y = height / 2 + row * step
            for col in -22..<22 {
                let x = width / 2 + col * step
                let centre = 2 * pixel(x, y)
                let dx = centre - pixel(x - step * 2, y) - pixel(x + step * 2, y)
                let dy = centre - pixel(x, y - step * 2) - pixel(x, y + step * 2)
                if max(abs(dx), abs(dy)) > 14 { edges += 1 }
            }
        }
        return edges < 44 * 44 / 5
    }
}
