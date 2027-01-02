//! Work on finished pixels.

/// `image` is RGBA, `w` pixels wide, `out` the picture at half its size, where an odd last row or column is left out.
///
/// Averaging straight alpha would drag the color of the transparent background into every silhouette pixel, so the colors
/// count by how opaque they are.
pub fn halve(image: &[u8], w: usize, out: &mut [u8]) {
    if w < 2 {
        return;
    }
    for (rows, out) in image.chunks_exact(w * 8).zip(out.chunks_exact_mut(w / 2 * 4)) {
        let (upper, lower) = rows.split_at(w * 4);
        for ((a, b), out) in upper.chunks_exact(8).zip(lower.chunks_exact(8)).zip(out.chunks_exact_mut(4)) {
            out.copy_from_slice(&mean(a, b));
        }
    }
}

#[inline(always)]
fn mean(a: &[u8], b: &[u8]) -> [u8; 4] {
    let four = [[a[0], a[1], a[2], a[3]], [a[4], a[5], a[6], a[7]], [b[0], b[1], b[2], b[3]], [b[4], b[5], b[6], b[7]]];
    // Nearly every block of a flat-shaded picture is one color.
    if four[0] == four[1] && four[0] == four[2] && four[0] == four[3] {
        return if four[0][3] == 0 { [0; 4] } else { four[0] };
    }
    let alpha = four.iter().map(|p| p[3] as f64).sum::<f64>() / 4.0;
    let share = if alpha > 0.0 { alpha / 255.0 } else { 1.0 };
    let color = |i: usize| four.iter().map(|p| p[i] as f64 * (p[3] as f64 / 255.0)).sum::<f64>() / 4.0 / share;
    [color(0), color(1), color(2), alpha].map(|value| value.round_ties_even() as u8)
}

/// A picture's colors in a palette: 256 at most, and for each pixel the number of its own.
///
/// What nurb draws has a few dozen flat colors and up to some thousand mixtures of them, each in a few pixels along an edge.
/// Where there are more than 256, the rare ones take the nearest of those that stay, and no part of one changes by more than
/// `CLOSE`. A picture for which that isn't enough, like a photo, has none.
pub fn palette<const N: usize>(pixels: &[u8]) -> Option<(Vec<[u8; 4]>, Vec<u8>)> {
    let (pixels, _) = pixels.as_chunks::<N>();
    let whole = |pixel: &[u8; N]| -> [u8; 4] { std::array::from_fn(|i| if i < N { pixel[i] } else { 255 }) };
    let (mut colors, mut counts): (Vec<[u8; 4]>, Vec<u32>) = (Vec::new(), Vec::new());
    const NONE: u16 = u16::MAX;
    let mut slots = vec![NONE; SLOTS];
    let mut numbers = Vec::with_capacity(pixels.len());
    for run in pixels.chunk_by(|a, b| a == b) {
        let color = whole(&run[0]);
        let mut slot = (u32::from_le_bytes(color).wrapping_mul(0x9E37_79B1) >> 18) as usize;
        let number = loop {
            match slots[slot] {
                NONE if colors.len() == MIXED => return None,
                NONE => {
                    slots[slot] = colors.len() as u16;
                    colors.push(color);
                    counts.push(0);
                    break slots[slot];
                }
                there if colors[there as usize] == color => break there,
                _ => slot = (slot + 1) % SLOTS,
            }
        };
        counts[number as usize] += run.len() as u32;
        numbers.resize(numbers.len() + run.len(), number);
    }
    if colors.len() <= 256 {
        return Some((colors, numbers.into_iter().map(|number| number as u8).collect()));
    }
    let (kept, becomes) = fewer(&colors, &counts)?;
    Some((kept, numbers.into_iter().map(|number| becomes[number as usize]).collect()))
}

/// How many colors are looked at, and the places for them in the table.
const MIXED: usize = 8192;
const SLOTS: usize = 1 << 14;
/// Out of 255: what nobody sees in a pixel that is a mixture anyway.
const CLOSE: u8 = 12;
/// So many of the palette are the most common colors. The others are those that are farthest from all before them.
const COMMON: usize = 160;

/// 256 of these colors, and for each of all which of them it becomes.
fn fewer(colors: &[[u8; 4]], counts: &[u32]) -> Option<(Vec<[u8; 4]>, Vec<u8>)> {
    let mut order: Vec<usize> = (0..colors.len()).collect();
    order.sort_unstable_by_key(|at| (std::cmp::Reverse(counts[*at]), colors[*at]));
    let apart = |a: [u8; 4], b: [u8; 4]| (0..4).map(|i| a[i].abs_diff(b[i])).max().unwrap_or(0);
    let (mut kept, mut becomes, mut far) = (Vec::with_capacity(256), vec![0u8; colors.len()], vec![u8::MAX; colors.len()]);
    for number in 0..256 {
        // Of those that are equally far the most common one, which comes first.
        let next = if number < COMMON { order[number] } else { *order.iter().rev().max_by_key(|at| far[**at])? };
        kept.push(colors[next]);
        for (at, color) in colors.iter().enumerate() {
            let here = apart(*color, colors[next]);
            if here < far[at] {
                (far[at], becomes[at]) = (here, number as u8);
            }
        }
    }
    (far.iter().all(|far| *far <= CLOSE)).then_some((kept, becomes))
}
