//! The color of each pixel.

use crate::skin::Skin;

/// The triangles of curved surfaces that the border between two tones runs through.
#[derive(Default)]
pub struct Round {
    /// For each triangle its row in `ways`, or -1. Empty when there are none.
    pub row: Vec<i32>,
    /// Which way the surface faces at each corner.
    pub ways: Vec<[[f64; 3]; 3]>,
}

/// Gives a run of pixels, from `x` in row `y` on, the color of a triangle of this skin. `corner` are its corners on the
/// picture, `colors` its body's in the five tones.
#[inline(always)]
pub fn paint(skin: &Skin, triangle: usize, corner: impl Fn(usize) -> [f64; 2], colors: &[u8; 15], x: usize, y: usize, out: &mut [[u8; 4]]) {
    let color = |tone: usize| [colors[tone * 3], colors[tone * 3 + 1], colors[tone * 3 + 2], 255];
    let row = skin.round.row.get(triangle).and_then(|row| usize::try_from(*row).ok());
    let Some(row) = row else {
        return out.fill(color(skin.tones[triangle] as usize));
    };
    let (ways, a, b, c) = (&skin.round.ways[row], corner(0), corner(1), corner(2));
    let (ab, ac) = ([b[0] - a[0], b[1] - a[1]], [c[0] - a[0], c[1] - a[1]]);
    let area = ab[0] * ac[1] - ab[1] * ac[0];
    let area = if area.abs() < 1e-9 { 1e-9 } else { area };
    for (i, pixel) in out.iter_mut().enumerate() {
        let ap = [(x + i) as f64 + 0.5 - a[0], y as f64 + 0.5 - a[1]];
        let v = (ap[0] * ac[1] - ap[1] * ac[0]) / area;
        let w = (ab[0] * ap[1] - ab[1] * ap[0]) / area;
        let u = 1.0 - v - w;
        let way: [f64; 3] = std::array::from_fn(|i| u * ways[0][i] + v * ways[1][i] + w * ways[2][i]);
        let long = (way[0] * way[0] + way[1] * way[1] + way[2] * way[2]).sqrt().max(1e-12);
        *pixel = color(tone(way.map(|part| part / long)));
    }
}

/// Which of the five tones something has by the way it faces: front, side, top, chamfer or under.
pub fn tone([x, y, z]: [f64; 3]) -> usize {
    if z < -0.3 {
        4
    } else if z > 0.85 {
        2
    } else if z > 0.3 {
        3
    } else if -y >= x {
        0
    } else {
        1
    }
}
