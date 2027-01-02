//! Which triangle is in front in each pixel.

/// The corners of the triangles on the picture, in pixels, and how near each is to the eye.
pub struct Triangles<'a, T> {
    pub at: &'a [[f64; 2]],
    pub near: &'a [f64],
    pub faces: &'a [[T; 3]],
    /// Which of them are drawn.
    pub drawn: &'a [u8],
}

/// Writes for each pixel how near the nearest triangle is (-inf where nothing is) and its number (-1). A pixel belongs to a
/// triangle when its middle does, the edge included, and where two are equally near to the first of them.
///
/// Returns the number of a triangle whose corner does not exist, if there is one.
pub fn fill<T: Copy + TryInto<usize>>(all: &Triangles<T>, w: usize, h: usize, near: &mut [f64], front: &mut [i32]) -> Result<(), usize> {
    near.fill(f64::NEG_INFINITY);
    front.fill(-1);
    for (number, (corners, drawn)) in all.faces.iter().zip(all.drawn).enumerate() {
        if *drawn == 0 {
            continue;
        }
        let corner = |i: usize| -> Option<([f64; 2], f64)> {
            let i: usize = corners[i].try_into().ok()?;
            Some((*all.at.get(i)?, *all.near.get(i)?))
        };
        let (Some(a), Some(b), Some(c)) = (corner(0), corner(1), corner(2)) else {
            return Err(number);
        };
        one([a.0, b.0, c.0], [a.1, b.1, c.1], number as i32, w, h, near, front);
    }
    Ok(())
}

/// The first and last pixel whose middle is between these, a hair of room included.
#[inline(always)]
fn middles(a: f64, b: f64, c: f64, size: usize) -> Option<(usize, usize)> {
    const HAIR: f64 = 1e-6;
    let low = (a.min(b).min(c) - 0.5 - HAIR).ceil().max(0.0);
    let high = (a.max(b).max(c) - 0.5 + HAIR).floor().min(size as f64 - 1.0);
    // Also no for what is no number.
    (low <= high).then_some((low as usize, high as usize))
}

/// How far a point is inside of one edge, times the edge's length: its part that changes along a row, and the rest.
#[derive(Clone, Copy)]
struct Edge {
    from: f64,
    slope: f64,
    row: f64,
}

impl Edge {
    #[inline(always)]
    fn at(&self, x: f64) -> f64 {
        self.row - self.slope * (x - self.from)
    }
}

#[inline(always)]
fn one(p: [[f64; 2]; 3], z: [f64; 3], number: i32, w: usize, h: usize, near: &mut [f64], front: &mut [i32]) {
    let Some((left, right)) = middles(p[0][0], p[1][0], p[2][0], w) else { return };
    let Some((top, bottom)) = middles(p[0][1], p[1][1], p[2][1], h) else { return };
    let edges = |y: f64| -> [Edge; 3] {
        std::array::from_fn(|i| {
            let (a, b) = (p[i], p[(i + 1) % 3]);
            Edge { from: a[0], slope: b[1] - a[1], row: (b[0] - a[0]) * (y - a[1]) }
        })
    };
    let area = |e: &[Edge; 3], x: f64| e[0].at(x) + e[1].at(x) + e[2].at(x);
    let turned = area(&edges(top as f64 + 0.5), left as f64 + 0.5);
    // Seen from its edge it covers nothing. NaN ends here too.
    if !(turned.abs() >= 1e-9) {
        return;
    }
    let sign = if turned > 0.0 { 1.0 } else { -1.0 };
    for y in top..=bottom {
        let e = edges(y as f64 + 0.5);
        let Some((from, to)) = span(&e, sign, left, right) else { continue };
        let near = &mut near[y * w + from..=y * w + to];
        let front = &mut front[y * w + from..=y * w + to];
        paint(&e, z, number, from, near, front);
    }
}

/// The pixels of one row that the triangle covers, `from` on. Eight at a time, which any processor does side by side.
#[inline(always)]
fn paint(e: &[Edge; 3], z: [f64; 3], number: i32, from: usize, near: &mut [f64], front: &mut [i32]) {
    let here = |x: f64| {
        let (w0, w1, w2) = (e[0].at(x), e[1].at(x), e[2].at(x));
        (w1 * z[0] + w2 * z[1] + w0 * z[2]) / (w0 + w1 + w2)
    };
    let (mut eights, mut fronts) = (near.chunks_exact_mut(8), front.chunks_exact_mut(8));
    let mut x = from as f64 + 0.5;
    for (near, front) in (&mut eights).zip(&mut fronts) {
        let (near, front): (&mut [f64; 8], &mut [i32; 8]) = (near.try_into().unwrap(), front.try_into().unwrap());
        let new: [f64; 8] = std::array::from_fn(|i| here(x + i as f64));
        for i in 0..8 {
            let nearer = new[i] > near[i];
            near[i] = if nearer { new[i] } else { near[i] };
            front[i] = if nearer { number } else { front[i] };
        }
        x += 8.0;
    }
    for (near, front) in eights.into_remainder().iter_mut().zip(fronts.into_remainder()) {
        let new = here(x);
        if new > *near {
            (*near, *front) = (new, number);
        }
        x += 1.0;
    }
}

/// The pixels of a row that are inside of all three edges. Along a row each edge is passed once, also in rounded numbers,
/// so only the two ends have to be tried.
#[inline(always)]
fn span(e: &[Edge; 3], sign: f64, left: usize, right: usize) -> Option<(usize, usize)> {
    let inside = |edge: &Edge, x: usize| edge.at(x as f64 + 0.5) * sign >= 0.0;
    let (mut from, mut to) = (left, right);
    for edge in e {
        if inside(edge, from) {
            if inside(edge, to) {
                continue;
            }
            to = border(from, to, edge, |x| inside(edge, x));
        } else {
            if !inside(edge, to) {
                return None;
            }
            from = border(from, to, edge, |x| !inside(edge, x)) + 1;
        }
    }
    (from <= to).then_some((from, to))
}

/// The last pixel for which `same` holds. It does at `low`, and not at `high`.
#[inline(always)]
fn border(mut low: usize, mut high: usize, edge: &Edge, same: impl Fn(usize) -> bool) -> usize {
    // Where the edge crosses the row, rounded: nearly always right on the first try.
    let guess = (edge.from + edge.row / edge.slope - 0.5).floor();
    if guess > low as f64 && guess < high as f64 {
        let guess = guess as usize;
        if same(guess) {
            low = guess;
            if guess + 1 < high {
                if same(guess + 1) { low = guess + 1 } else { high = guess + 1 }
            }
        } else {
            high = guess;
            if guess - 1 > low {
                if same(guess - 1) { low = guess - 1 } else { high = guess - 1 }
            }
        }
    }
    while high - low > 1 {
        let middle = (low + high) / 2;
        if same(middle) { low = middle } else { high = middle }
    }
    low
}
