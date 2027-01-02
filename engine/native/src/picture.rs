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
