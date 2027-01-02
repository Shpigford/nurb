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

/// The colors of a picture and for each pixel the number of its own, when there are 256 at most.
pub fn palette<const N: usize>(pixels: &[u8]) -> Option<(Vec<[u8; 4]>, Vec<u8>)> {
    let (pixels, _) = pixels.as_chunks::<N>();
    let whole = |pixel: &[u8; N]| -> [u8; 4] { std::array::from_fn(|i| if i < N { pixel[i] } else { 255 }) };
    let mut colors: Vec<[u8; 4]> = Vec::new();
    let mut slots = [u16::MAX; 1024];
    let mut numbers = Vec::with_capacity(pixels.len());
    for run in pixels.chunk_by(|a, b| a == b) {
        let color = whole(&run[0]);
        let mut slot = (u32::from_le_bytes(color).wrapping_mul(0x9E37_79B1) >> 22) as usize;
        let number = loop {
            match slots[slot] {
                u16::MAX if colors.len() == 256 => return None,
                u16::MAX => {
                    slots[slot] = colors.len() as u16;
                    colors.push(color);
                    break slots[slot];
                }
                there if colors[there as usize] == color => break there,
                _ => slot = (slot + 1) & 1023,
            }
        };
        numbers.resize(numbers.len() + run.len(), number as u8);
    }
    Some((colors, numbers))
}
