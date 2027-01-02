//! How deep triangles are in each pixel: where one is for a thing that comes from below, and for one that comes from above.
//!
//! Every step is an addition, a multiplication, a division or a rounding of 64-bit numbers in a fixed order, so the answer is
//! the same to the last bit on every processor.

/// A picture among several in one array: how many rows and columns it has, and where its first pixel is.
#[derive(Clone, Copy)]
pub struct Picture {
    pub tall: usize,
    pub wide: usize,
    pub first: usize,
}

/// A row enters and leaves a triangle where it crosses its edges, with a hair of room, because an edge can run right through
/// the middles of pixels.
const HAIR: f64 = 1e-9;

/// Writes the lowest and the highest depth of what covers the middle of each pixel, inf and -inf where nothing does. `x`, `y`
/// and `z` are the corners of each triangle, and it is drawn into its own one of `pictures`, which all lie in `low` and `high`.
pub fn depths(x: &[[f64; 3]], y: &[[f64; 3]], z: &[[f64; 3]], pictures: &[Picture], low: &mut [f64], high: &mut [f64]) {
    low.fill(f64::INFINITY);
    high.fill(f64::NEG_INFINITY);
    for (((x, y), z), picture) in x.iter().zip(y).zip(z).zip(pictures) {
        one(x, y, z, picture, low, high);
    }
}

/// The first and the last of `size` pixels whose middle is between these.
#[inline(always)]
fn middles(from: f64, to: f64, size: usize) -> Option<(usize, usize)> {
    let (from, to) = ((from - 0.5).ceil().max(0.0), (to - 0.5).floor().min(size as f64 - 1.0));
    // Also no for what is no number.
    (from <= to).then_some((from as usize, to as usize))
}

#[inline(always)]
fn one(x: &[f64; 3], y: &[f64; 3], z: &[f64; 3], picture: &Picture, low: &mut [f64], high: &mut [f64]) {
    let least = |of: &[f64; 3]| of[0].min(of[1]).min(of[2]);
    let most = |of: &[f64; 3]| of[0].max(of[1]).max(of[2]);
    let across = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0]);
    // Seen from its edge it covers nothing.
    if across.is_nan() || across.abs() < 1e-9 || middles(least(x), most(x), picture.wide).is_none() {
        return;
    }
    let Some((top, bottom)) = middles(least(y), most(y), picture.tall) else { return };
    let (dz1, dz2) = (z[1] - z[0], z[2] - z[0]);
    let by_x = (dz1 * (y[2] - y[0]) - dz2 * (y[1] - y[0])) / across;
    let by_y = (dz2 * (x[1] - x[0]) - dz1 * (x[2] - x[0])) / across;
    // In the middle of pixel 0, 0.
    let start = z[0] - by_x * (x[0] - 0.5) - by_y * (y[0] - 0.5);
    let edges: [(f64, f64, f64, f64); 3] = std::array::from_fn(|a| {
        let b = (a + 1) % 3;
        let slope = (x[b] - x[a]) / (y[b] - y[a]);
        (y[a].min(y[b]), y[a].max(y[b]), x[a] - y[a] * slope, slope)
    });
    for row in top..=bottom {
        let middle = row as f64 + 0.5;
        let (mut enters, mut leaves) = (f64::INFINITY, f64::NEG_INFINITY);
        for (from, to, at, slope) in edges {
            // One along the row crosses it nowhere, and the two others do at its ends.
            if from < to && from <= middle && middle <= to {
                let at = at + middle * slope;
                (enters, leaves) = (enters.min(at), leaves.max(at));
            }
        }
        let Some((begin, end)) = middles(enters - HAIR, leaves + HAIR, picture.wide) else { continue };
        let pixels = picture.first + row * picture.wide;
        let here = start + by_y * row as f64;
        let (low, high) = (&mut low[pixels + begin..=pixels + end], &mut high[pixels + begin..=pixels + end]);
        for (i, (low, high)) in low.iter_mut().zip(high).enumerate() {
            let deep = here + by_x * (begin + i) as f64;
            *low = if deep < *low { deep } else { *low };
            *high = if deep > *high { deep } else { *high };
        }
    }
}
