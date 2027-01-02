//! The color of each pixel.

/// Gives each pixel the color of the triangle in front of it, and nothing where there is none.
pub fn flat(front: &[i32], colors: &[[u8; 3]], out: &mut [u8]) -> Result<(), i32> {
    let (pixels, _) = out.as_chunks_mut::<4>();
    // A row of pixels shows the same triangle again and again.
    let (mut last, mut color) = (-1, [0u8; 4]);
    for (number, pixel) in front.iter().zip(pixels) {
        if *number != last {
            last = *number;
            color = match usize::try_from(last) {
                Ok(at) => {
                    let [r, g, b] = *colors.get(at).ok_or(last)?;
                    [r, g, b, 255]
                }
                Err(_) => [0; 4],
            };
        }
        *pixel = color;
    }
    Ok(())
}

/// The triangles of curved surfaces that the border between two tones runs through.
pub struct Bent<'a> {
    /// For each triangle its row in the others, or -1.
    pub row: &'a [i32],
    /// The corners on the picture.
    pub corners: &'a [[f64; 6]],
    /// Which way the surface faces at each corner.
    pub ways: &'a [[f64; 9]],
    /// Its color in each of the five tones of `raster._tones`.
    pub tones: &'a [[u8; 15]],
}

/// Gives the pixels of those triangles the tone of the way the surface faces there, in place of one for the whole triangle.
pub fn round(front: &[i32], w: usize, bent: &Bent, out: &mut [u8]) -> Result<(), i32> {
    let (pixels, _) = out.as_chunks_mut::<4>();
    for (y, (front, pixels)) in front.chunks_exact(w.max(1)).zip(pixels.chunks_exact_mut(w.max(1))).enumerate() {
        for (x, (number, pixel)) in front.iter().zip(pixels).enumerate() {
            let Ok(at) = usize::try_from(*number) else { continue };
            let Ok(row) = usize::try_from(*bent.row.get(at).ok_or(*number)?) else { continue };
            let (Some(p), Some(n), Some(tones)) = (bent.corners.get(row), bent.ways.get(row), bent.tones.get(row)) else {
                return Err(*number);
            };
            let (ab, ac) = ([p[2] - p[0], p[3] - p[1]], [p[4] - p[0], p[5] - p[1]]);
            let ap = [x as f64 + 0.5 - p[0], y as f64 + 0.5 - p[1]];
            let area = ab[0] * ac[1] - ab[1] * ac[0];
            let area = if area.abs() < 1e-9 { 1e-9 } else { area };
            let v = (ap[0] * ac[1] - ap[1] * ac[0]) / area;
            let w = (ab[0] * ap[1] - ab[1] * ap[0]) / area;
            let u = 1.0 - v - w;
            let way: [f64; 3] = std::array::from_fn(|i| u * n[i] + v * n[3 + i] + w * n[6 + i]);
            let long = (way[0] * way[0] + way[1] * way[1] + way[2] * way[2]).sqrt().max(1e-12);
            let tone = tone(way.map(|part| part / long)) * 3;
            pixel[..3].copy_from_slice(&tones[tone..tone + 3]);
        }
    }
    Ok(())
}

/// Front, side, top, chamfer or under, as in `raster._tones`.
fn tone([x, y, z]: [f64; 3]) -> usize {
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
