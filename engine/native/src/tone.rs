//! The color of each pixel.

/// The triangles of curved surfaces that the border between two tones runs through.
#[derive(Default)]
pub struct Round {
    /// For each triangle its row in `ways`, or -1. Empty when there are none.
    pub row: Vec<i32>,
    /// Which way the surface faces at each corner.
    pub ways: Vec<[[f64; 3]; 3]>,
}

/// What a triangle's pixels are colored by.
pub struct Painted<'a> {
    pub faces: &'a [[u32; 3]],
    pub tones: &'a [u8],
    pub round: &'a Round,
    /// Its corners on the picture.
    pub at: &'a [[f64; 2]],
    /// Which body each triangle belongs to, or nothing when there is only one.
    pub body: Option<&'a [i32]>,
    /// The color of each body in each of the five tones.
    pub colors: &'a [[u8; 15]],
}

/// Gives each pixel the color of the triangle in front of it, and nothing where there is none. Returns the number of a
/// triangle that isn't there.
pub fn paint(front: &[i32], w: usize, by: &Painted, out: &mut [u8]) -> Result<(), i32> {
    let (pixels, _) = out.as_chunks_mut::<4>();
    for (y, (front, pixels)) in front.chunks_exact(w.max(1)).zip(pixels.chunks_exact_mut(w.max(1))).enumerate() {
        let mut x = 0;
        // A row shows the same triangle many times in a row.
        for run in front.chunk_by(|a, b| a == b) {
            let here = &mut pixels[x..x + run.len()];
            match usize::try_from(run[0]) {
                Ok(number) => one(by, number, x, y, here).ok_or(run[0])?,
                Err(_) => here.fill([0; 4]),
            }
            x += run.len();
        }
    }
    Ok(())
}

#[inline(always)]
fn one(by: &Painted, number: usize, x: usize, y: usize, out: &mut [[u8; 4]]) -> Option<()> {
    let body = by.body.map_or(Some(0), |body| body.get(number).and_then(|body| usize::try_from(*body).ok()))?;
    let colors = by.colors.get(body)?;
    let color = |tone: usize| [colors[tone * 3], colors[tone * 3 + 1], colors[tone * 3 + 2], 255];
    let row = by.round.row.get(number).and_then(|row| usize::try_from(*row).ok());
    let Some(ways) = row.and_then(|row| by.round.ways.get(row)) else {
        out.fill(color(*by.tones.get(number)? as usize));
        return Some(());
    };
    let corner = |i: usize| by.at.get(by.faces.get(number)?[i] as usize).copied();
    let (a, b, c) = (corner(0)?, corner(1)?, corner(2)?);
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
    Some(())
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
