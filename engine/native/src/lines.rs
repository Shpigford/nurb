//! The strokes along the edges of a picture.

use crate::hands;

/// An edge to stroke, from one end to the other, each across, down and how near to the eye.
pub struct Stroke {
    pub ends: [[f64; 3]; 2],
    pub line: i16,
}

/// What a picture is stroked with. What a triangle is nearer than by more than `slack` is hidden. A stroke is `wide` pixels.
pub struct Pen<'a> {
    pub depth: &'a [f64],
    pub w: usize,
    pub h: usize,
    pub slack: f64,
    pub wide: f64,
}

/// So many rows are stroked at a time.
const ROWS: usize = 64;

impl Pen<'_> {
    /// Writes the line of each stroked pixel, and -1 beside the strokes. Where two meet the higher line wins.
    pub fn stroke(&self, strokes: &[Stroke], out: &mut [i16]) {
        if self.w == 0 || self.h == 0 {
            return;
        }
        let disc = disc(self.wide);
        let reach = disc.iter().map(|(_, y)| y.unsigned_abs()).max().unwrap_or(0);
        // Which strokes can touch which rows, in their order.
        let mut of = vec![Vec::new(); self.h.div_ceil(ROWS)];
        for (number, stroke) in strokes.iter().enumerate() {
            let [a, b] = stroke.ends.map(|end| self.row(end[1]));
            let rows = a.min(b).saturating_sub(reach) / ROWS..=(a.max(b) + reach).min(self.h - 1) / ROWS;
            of[rows].iter_mut().for_each(|of| of.push(number as u32));
        }
        let many = of.iter().map(Vec::len).sum::<usize>();
        hands::share(out.chunks_mut(self.w * ROWS).zip(of).enumerate(), many * 4, |(part, (out, of))| {
            out.fill(-1);
            for number in of {
                self.one(&strokes[number as usize], &disc, part * ROWS, out);
            }
        });
    }

    /// What is off the picture, or no number, lands on its edge.
    fn row(&self, y: f64) -> usize {
        (y as i64).clamp(0, self.h as i64 - 1) as usize
    }

    /// Its pixels in the rows from `first` on that `out` has, tried about once a pixel.
    fn one(&self, stroke: &Stroke, disc: &[(isize, isize)], first: usize, out: &mut [i16]) {
        let [a, b] = stroke.ends;
        let [dx, dy, dz]: [f64; 3] = std::array::from_fn(|i| b[i] - a[i]);
        let steps = (dx.hypot(dy).ceil() as i64).max(1);
        // An endless one is no edge.
        if steps > MOST_STEPS {
            return;
        }
        let each = 1.0 / steps as f64;
        let mut last = usize::MAX;
        for i in 0..=steps {
            let t = if i == steps { 1.0 } else { i as f64 * each };
            let x = ((a[0] + dx * t) as i64).clamp(0, self.w as i64 - 1) as usize;
            let y = self.row(a[1] + dy * t);
            let at = y * self.w + x;
            if at == last || a[2] + dz * t < self.depth[at] - self.slack {
                continue;
            }
            last = at;
            for &(ox, oy) in disc {
                let (Some(x), Some(y)) = (x.checked_add_signed(ox), y.checked_add_signed(oy)) else { continue };
                if x < self.w
                    && y >= first
                    && let Some(pixel) = out.get_mut((y - first) * self.w + x)
                {
                    *pixel = (*pixel).max(stroke.line);
                }
            }
        }
    }
}

const MOST_STEPS: i64 = 1 << 24;

/// The pixels round one that a stroke this wide covers, itself included.
fn disc(wide: f64) -> Vec<(isize, isize)> {
    let reach = (wide / 2.0).ceil().clamp(0.0, 64.0) as isize;
    let far = (wide / 2.0).powi(2) + 0.25;
    (-reach..=reach)
        .flat_map(|y| (-reach..=reach).map(move |x| (x, y)))
        .filter(|(x, y)| (x * x + y * y) as f64 <= far || (*x, *y) == (0, 0))
        .collect()
}

/// Where lines crowd they fade towards the face under them, so a grille reads as a grille: from this share of a spot being
/// lines to that one, down to `LEAST` of the line.
const CROWDED: (f64, f64) = (0.30, 0.62);
const LEAST: f64 = 0.3;
/// A spot is this many cells to each side of its own.
const REACH: usize = 3;

/// Draws the strokes in their colors, quieter where many of them crowd. What borders the page stays as it is.
///
/// How crowded a spot is gets counted in cells of `cell` pixels: a fade needs no more. `border` is how far the page is from
/// a pixel that the part is all round of.
#[allow(clippy::too_many_arguments)]
pub fn draw(
    lines: &[i16],
    depth: &[f64],
    w: usize,
    h: usize,
    tones: &[[u8; 3]],
    cell: usize,
    border: usize,
    out: &mut [u8],
) -> Result<(), i16> {
    if w == 0 || h == 0 || cell == 0 {
        return Ok(());
    }
    let (across, down) = (w.div_ceil(cell), h.div_ceil(cell));
    // Where the lines are, as numbers of pixels: nearly all of a picture has none, and is passed over in large steps.
    let mut on = Vec::new();
    let (steps, rest) = lines.as_chunks::<64>();
    for (n, step) in steps.iter().enumerate() {
        if step.iter().fold(-1, |most, line| most.max(*line)) >= 0 {
            on.extend(step.iter().enumerate().filter(|(_, line)| **line >= 0).map(|(i, _)| n * 64 + i));
        }
    }
    on.extend(rest.iter().enumerate().filter(|(_, line)| **line >= 0).map(|(i, _)| steps.len() * 64 + i));
    let (mut lined, mut solid) = (vec![0u32; across * down], vec![0u32; across * down]);
    for at in &on {
        lined[at / w / cell * across + at % w / cell] += 1;
    }
    let filled = |x: usize, y: usize| depth[y * w + x] > f64::NEG_INFINITY;
    for y in 0..down {
        for x in 0..across {
            let (px, py) = (x * cell + cell / 2, y * cell + cell / 2);
            solid[y * across + x] = (px < w && py < h && filled(px, py)) as u32;
        }
    }
    let (lined, solid) = (around(&lined, across, down), around(&solid, across, down));
    let all = ((2 * REACH + 1) * (2 * REACH + 1)) as f64;
    let share = |x: usize, y: usize| {
        let spot = y / cell * across + x / cell;
        let (lined, solid) = (lined[spot] as f64 / (cell * cell) as f64 / all, solid[spot] as f64 / all);
        let crowded = ((lined / solid.max(0.15) - CROWDED.0) / (CROWDED.1 - CROWDED.0)).clamp(0.0, 1.0);
        (1.0 - (1.0 - LEAST) * crowded, solid)
    };
    // Beside the page, and not beside a small hole that the page shows through.
    let inside = |x: usize, y: usize| {
        let near = |at: usize, end: usize| [at.saturating_sub(border), at, (at + border).min(end - 1)];
        near(y, h).iter().all(|y| near(x, w).iter().all(|x| filled(*x, *y)))
    };
    let (pixels, _) = out.as_chunks_mut::<4>();
    for at in on {
        let (x, y, line, pixel) = (at % w, at / w, lines[at], &mut pixels[at]);
        let tone = tones.get(line as usize).ok_or(line)?;
        let (share, solid) = share(x, y);
        if share < 1.0 && (solid > 0.75 || inside(x, y)) {
            for i in 0..3 {
                pixel[i] = (pixel[i] as f64 * (1.0 - share) + tone[i] as f64 * share).round_ties_even() as u8;
            }
        } else {
            pixel[..3].copy_from_slice(tone);
        }
        pixel[3] = 255;
    }
    Ok(())
}

/// The sum of each cell's surroundings, REACH to each side. Outside the picture is nothing.
fn around(cells: &[u32], w: usize, h: usize) -> Vec<u32> {
    let mut rows = vec![0; w * h];
    for (row, out) in cells.chunks_exact(w).zip(rows.chunks_exact_mut(w)) {
        for (x, out) in out.iter_mut().enumerate() {
            *out = row[x.saturating_sub(REACH)..(x + REACH + 1).min(w)].iter().sum();
        }
    }
    let mut all = vec![0; w * h];
    for (y, out) in all.chunks_exact_mut(w).enumerate() {
        for row in rows[y.saturating_sub(REACH) * w..(y + REACH + 1).min(h) * w].chunks_exact(w) {
            for (out, add) in out.iter_mut().zip(row) {
                *out += add;
            }
        }
    }
    all
}
