//! Which triangle is in front in each pixel.

/// Triangles to draw.
pub struct Triangles<'a, T> {
    /// Their corners on the picture, in pixels, and how near each is to the eye.
    pub at: &'a [[f64; 2]],
    pub near: &'a [f64],
    pub faces: &'a [[T; 3]],
    /// Which of them are drawn.
    pub drawn: &'a [u8],
    /// How far from there they are, across, down and towards the eye.
    pub shift: [f64; 3],
}

/// Writes for each pixel how near the nearest triangle is (-inf where nothing is) and its number (-1). A pixel belongs to a
/// triangle when its middle does, the edge included, and where two are equally near to the first of them.
///
/// It goes band by band, because a tall triangle touches another part of the memory with each row, and a whole picture is
/// far larger than what a processor has at hand. A band isn't.
///
/// The triangles are numbered through all of `parts`. Returns the number of one whose corner does not exist, if there is one.
pub fn fill<T: Copy + TryInto<usize>>(
    parts: &[Triangles<T>],
    w: usize,
    h: usize,
    near: &mut [f64],
    front: &mut [i32],
) -> Result<(), usize> {
    if w == 0 || h == 0 {
        return Ok(());
    }
    let tall = (BAND / w).clamp(8, 512);
    let bands = h.div_ceil(tall);
    // The triangles of each band, in their order, by counting.
    let mut start = vec![0u32; bands + 1];
    let mut of = Vec::new();
    let mut first = 0;
    for (part, its) in parts.iter().enumerate() {
        for (number, drawn) in its.drawn.iter().enumerate() {
            if *drawn == 0 {
                continue;
            }
            let (p, _) = its.corners(number).ok_or(first + number)?;
            let Some((top, bottom)) = middles(p[0][1], p[1][1], p[2][1], h) else { continue };
            if middles(p[0][0], p[1][0], p[2][0], w).is_some() {
                let bands = (top / tall) as u32..(bottom / tall) as u32 + 1;
                start[bands.start as usize + 1..=bands.end as usize].iter_mut().for_each(|count| *count += 1);
                of.push((One { part: part as u32, triangle: number as u32, number: (first + number) as i32 }, bands));
            }
        }
        first += its.drawn.len();
    }
    for band in 0..bands {
        start[band + 1] += start[band];
    }
    let mut place = start.clone();
    let mut sorted = vec![One { part: 0, triangle: 0, number: 0 }; start[bands] as usize];
    for (one, bands) in of {
        for band in bands {
            let to = &mut place[band as usize];
            sorted[*to as usize] = one;
            *to += 1;
        }
    }
    for (band, (near, front)) in near.chunks_mut(w * tall).zip(front.chunks_mut(w * tall)).enumerate() {
        near.fill(f64::NEG_INFINITY);
        front.fill(-1);
        for it in &sorted[start[band] as usize..start[band + 1] as usize] {
            let (p, z) = parts[it.part as usize].corners(it.triangle as usize).ok_or(it.number as usize)?;
            one(p, z, it.number, w, h, band * tall, near, front);
        }
    }
    Ok(())
}

/// A triangle of a part, and its number among all.
#[derive(Clone, Copy)]
struct One {
    part: u32,
    triangle: u32,
    number: i32,
}

/// So many pixels are worked on at a time: with 12 bytes each they fit the nearer memory of any processor of today.
const BAND: usize = 1 << 17;

impl<T: Copy + TryInto<usize>> Triangles<'_, T> {
    #[inline(always)]
    fn corners(&self, number: usize) -> Option<([[f64; 2]; 3], [f64; 3])> {
        let corners = self.faces.get(number)?;
        let corner = |i: usize| -> Option<([f64; 2], f64)> {
            let i: usize = corners[i].try_into().ok()?;
            let ([x, y], [right, down, nearer]) = (*self.at.get(i)?, self.shift);
            Some(([x + right, y + down], *self.near.get(i)? + nearer))
        };
        let (a, b, c) = (corner(0)?, corner(1)?, corner(2)?);
        Some(([a.0, b.0, c.0], [a.1, b.1, c.1]))
    }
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
    /// One through the slope, for a guess at where the edge crosses a row.
    steep: f64,
}

impl Edge {
    #[inline(always)]
    fn at(&self, x: f64) -> f64 {
        self.row - self.slope * (x - self.from)
    }
}

/// Draws a triangle where it crosses the band of rows that begins with `first`.
#[inline(always)]
#[allow(clippy::too_many_arguments)]
fn one(p: [[f64; 2]; 3], z: [f64; 3], number: i32, w: usize, h: usize, first: usize, near: &mut [f64], front: &mut [i32]) {
    let Some((left, right)) = middles(p[0][0], p[1][0], p[2][0], w) else { return };
    let Some((top, bottom)) = middles(p[0][1], p[1][1], p[2][1], h) else { return };
    let steep: [f64; 3] = std::array::from_fn(|i| 1.0 / (p[(i + 1) % 3][1] - p[i][1]));
    let edges = |y: f64| -> [Edge; 3] {
        std::array::from_fn(|i| {
            let (a, b) = (p[i], p[(i + 1) % 3]);
            Edge { from: a[0], slope: b[1] - a[1], row: (b[0] - a[0]) * (y - a[1]), steep: steep[i] }
        })
    };
    let area = |e: &[Edge; 3], x: f64| e[0].at(x) + e[1].at(x) + e[2].at(x);
    let turned = area(&edges(top as f64 + 0.5), left as f64 + 0.5);
    // Seen from its edge it covers nothing.
    if turned.is_nan() || turned.abs() < 1e-9 {
        return;
    }
    let sign = if turned > 0.0 { 1.0 } else { -1.0 };
    for y in top.max(first)..=bottom.min(first + near.len() / w - 1) {
        let e = edges(y as f64 + 0.5);
        let Some((from, to)) = span(&e, sign, left, right) else { continue };
        let row = (y - first) * w;
        let (near, front) = (&mut near[row + from..=row + to], &mut front[row + from..=row + to]);
        paint(&e, z, number, from, near, front);
    }
}

/// How many pixels of a row are worked out before they are compared. Loops this plain, and longer than a few steps, are what
/// a compiler does several steps of at once.
const AT_ONCE: usize = 64;

/// The pixels of one row that the triangle covers, `from` on.
#[inline(always)]
fn paint(e: &[Edge; 3], z: [f64; 3], number: i32, from: usize, near: &mut [f64], front: &mut [i32]) {
    let here = |x: f64| {
        let (w0, w1, w2) = (e[0].at(x), e[1].at(x), e[2].at(x));
        (w1 * z[0] + w2 * z[1] + w0 * z[2]) / (w0 + w1 + w2)
    };
    let mut x = from as f64 + 0.5;
    if near.len() < 4 {
        for (near, front) in near.iter_mut().zip(front) {
            let new = here(x);
            if new > *near {
                (*near, *front) = (new, number);
            }
            x += 1.0;
        }
        return;
    }
    let mut new = [0.0; AT_ONCE];
    for (near, front) in near.chunks_mut(AT_ONCE).zip(front.chunks_mut(AT_ONCE)) {
        // A few more than there are, so that all go side by side.
        let (new, _) = new[..near.len().next_multiple_of(8)].as_chunks_mut::<8>();
        for (new, steps) in new.iter_mut().zip(STEPS.as_chunks::<8>().0) {
            for i in 0..8 {
                new[i] = here(x + steps[i]);
            }
        }
        for ((near, front), new) in near.iter_mut().zip(front).zip(new.as_flattened()) {
            let nearer = *new > *near;
            *near = if nearer { *new } else { *near };
            *front = if nearer { number } else { *front };
        }
        x += AT_ONCE as f64;
    }
}

const STEPS: [f64; AT_ONCE] = {
    let mut steps = [0.0; AT_ONCE];
    let mut at = 0;
    while at < AT_ONCE {
        steps[at] = at as f64;
        at += 1;
    }
    steps
};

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
    let guess = (edge.from + edge.row * edge.steep - 0.5).floor();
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
