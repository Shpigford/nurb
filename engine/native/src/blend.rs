//! See-through colors on a picture.

use crate::hands;

/// So many pixels are worked on at a time.
const PART: usize = 1 << 15;

/// What a see-through thing looks like: its color and its share of a pixel, in front of what is there and behind it.
pub struct Glaze {
    pub color: [f64; 3],
    pub shares: [f64; 2],
}

/// A see-through thing for each pixel: how near it is, which of its triangles is in front, and which line is on it.
pub struct Thing<'a> {
    pub near: &'a [f64],
    pub first: &'a [i32],
    pub lines: &'a [i16],
}

/// Lays it over `picture`, whose own things are as near as `depth` says: its faces, and its lines.
pub fn glaze(picture: &mut [u8], depth: &[f64], thing: &Thing, face: &Glaze, line: &Glaze) {
    let (pixels, _) = picture.as_chunks_mut::<4>();
    let all = pixels.len();
    hands::share(pixels.chunks_mut(PART).enumerate(), all / 4, |(part, pixels)| {
        let here = part * PART..part * PART + pixels.len();
        let (depth, near, first, lines) = (&depth[here.clone()], &thing.near[here.clone()], &thing.first[here.clone()], &thing.lines[here]);
        for (i, pixel) in pixels.iter_mut().enumerate() {
            if first[i] < 0 {
                continue;
            }
            let with = if lines[i] >= 0 { line } else { face };
            let share = with.shares[usize::from(near[i] <= depth[i])];
            if share > 0.0 {
                *pixel = mixed(with.color, share, *pixel);
            }
        }
    });
}

/// One picture on another, both RGBA.
pub fn over(upper: &[u8], lower: &[u8], out: &mut [u8]) {
    let ((upper, _), (lower, _), (out, _)) = (upper.as_chunks::<4>(), lower.as_chunks::<4>(), out.as_chunks_mut::<4>());
    let all = out.len();
    hands::share(out.chunks_mut(PART).zip(upper.chunks(PART)).zip(lower.chunks(PART)), all / 4, |((out, upper), lower)| {
        for ((out, [r, g, b, share]), lower) in out.iter_mut().zip(upper).zip(lower) {
            *out = mixed([*r, *g, *b].map(f64::from), *share as f64 / 255.0, *lower);
        }
    });
}

/// A picture on a ground of one color, RGB.
pub fn flat(picture: &[u8], ground: [u8; 3], out: &mut [u8]) {
    let ((pixels, _), (out, _)) = (picture.as_chunks::<4>(), out.as_chunks_mut::<3>());
    for (out, [r, g, b, share]) in out.iter_mut().zip(pixels) {
        let share = *share as f64 / 255.0;
        *out = std::array::from_fn(|i| ([*r, *g, *b][i] as f64 * share + ground[i] as f64 * (1.0 - share)).round_ties_even() as u8);
    }
}

/// A color that covers this share of a pixel, over what is there.
#[inline(always)]
fn mixed(color: [f64; 3], share: f64, under: [u8; 4]) -> [u8; 4] {
    let there = under[3] as f64 / 255.0;
    let all = share + there * (1.0 - share);
    if all <= 0.0 {
        return [0; 4];
    }
    let part = |i: usize| ((color[i] * share + under[i] as f64 * there * (1.0 - share)) / all).round_ties_even() as u8;
    [part(0), part(1), part(2), (all * 255.0).round_ties_even() as u8]
}

/// Puts a flat shape of one color under a picture. `outline` are its corners in pixels, one after the other, and a pixel
/// belongs to it when its middle does, by counting how often the outline is crossed on the way there.
pub fn under(picture: &mut [u8], w: usize, outline: &[[f64; 2]], color: [u8; 3]) {
    let (pixels, _) = picture.as_chunks_mut::<4>();
    let size = pixels.len();
    let rows = pixels.chunks_exact_mut(w.max(1)).enumerate();
    hands::share(rows, size / 4, |(y, row)| {
        let middle = y as f64 + 0.5;
        let mut hits = Vec::new();
        for (i, a) in outline.iter().enumerate() {
            let b = outline[(i + 1) % outline.len()];
            if (a[1] <= middle && b[1] > middle) || (b[1] <= middle && a[1] > middle) {
                hits.push(a[0] + (middle - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
            }
        }
        hits.sort_unstable_by(f64::total_cmp);
        for pair in hits.as_chunks::<2>().0 {
            let (from, to) = ((pair[0] - 0.5).ceil().max(0.0) as usize, (pair[1] - 0.5).floor().min(w as f64 - 1.0));
            if to < from as f64 {
                continue;
            }
            for pixel in &mut row[from..=to as usize] {
                *pixel = match pixel[3] {
                    255 => continue,
                    0 => [color[0], color[1], color[2], 255],
                    share => {
                        mixed([pixel[0], pixel[1], pixel[2]].map(f64::from), share as f64 / 255.0, [color[0], color[1], color[2], 255])
                    }
                };
            }
        }
    });
}
