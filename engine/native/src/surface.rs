//! Places all over the surface of a shape, each with its area and the way it looks, and what is true on average round each of them.

use std::collections::HashMap;
use std::hash::BuildHasherDefault;

use crate::hands;
use crate::order::Quick;
use crate::solid::{V, add, by, cross, dot, long, sub};

pub struct Spot {
    pub at: V,
    pub area: f64,
    pub way: V,
}

/// About one for each `step` mm each way. A triangle longer than that is halved across its longest side until it isn't.
pub fn over(points: &[V], faces: &[[u32; 3]], step: f64) -> Vec<Spot> {
    let mut out: Vec<Spot> = Vec::new();
    // What lies close together and looks the same way is one place, or slivers side by side would be thousands.
    let mut places: HashMap<([i64; 3], [i64; 3]), usize, BuildHasherDefault<Quick>> = HashMap::default();
    let mut left = Vec::new();
    for face in faces {
        let t = face.map(|n| points[n as usize]);
        let across = cross(sub(t[1], t[0]), sub(t[2], t[0]));
        let size = long(across);
        if size < 1e-9 {
            continue;
        }
        let way = by(across, 1.0 / size);
        let looks = way.map(|x| (x * 3.0).round() as i64);
        left.push((t, size / 2.0));
        while let Some((t, area)) = left.pop() {
            let sides = [0, 1, 2].map(|k| dot(sub(t[(k + 1) % 3], t[k]), sub(t[(k + 1) % 3], t[k])));
            let k = (0..3).fold(0, |best, k| if sides[k] > sides[best] { k } else { best });
            if sides[k] > 4.0 * step * step {
                let middle = by(add(t[k], t[(k + 1) % 3]), 0.5);
                left.push(([t[k], middle, t[(k + 2) % 3]], area / 2.0));
                left.push(([middle, t[(k + 1) % 3], t[(k + 2) % 3]], area / 2.0));
                continue;
            }
            let at = by(add(add(t[0], t[1]), t[2]), 1.0 / 3.0);
            let key = (at.map(|x| (x / step + 0.137).floor() as i64), looks);
            let n = *places.entry(key).or_insert_with(|| {
                out.push(Spot { at: [0.0; 3], area: 0.0, way: [0.0; 3] });
                out.len() - 1
            });
            let spot = &mut out[n];
            *spot = Spot { at: add(spot.at, by(at, area)), area: spot.area + area, way: add(spot.way, by(way, area)) };
        }
    }
    for spot in &mut out {
        spot.at = by(spot.at, 1.0 / spot.area);
        spot.way = by(spot.way, 1.0 / long(spot.way).max(1e-12));
    }
    out
}

/// For each place the mean of `values`, `many` for each, over the surface within `reach` mm that looks about the same way: the far side of
/// a thin wall doesn't count.
pub fn round(spots: &[Spot], values: &[f64], many: usize, reach: f64) -> Vec<f64> {
    let cell = |at: V| at.map(|x| (x / reach).floor() as i64);
    let mut cells: HashMap<[i64; 3], Vec<u32>, BuildHasherDefault<Quick>> = HashMap::default();
    for (n, spot) in spots.iter().enumerate() {
        cells.entry(cell(spot.at)).or_default().push(n as u32);
    }
    let mut out = vec![0.0; spots.len() * many];
    if many == 0 {
        return out;
    }
    const PART: usize = 256;
    hands::share(out.chunks_mut(PART * many).enumerate(), spots.len() * 400, |(part, out)| {
        for (n, out) in out.chunks_exact_mut(many).enumerate() {
            let here = &spots[part * PART + n];
            let (own, mut area) = (cell(here.at), 0.0);
            for k in 0..27 {
                let Some(some) = cells.get(&[own[0] + k % 3 - 1, own[1] + k / 3 % 3 - 1, own[2] + k / 9 - 1]) else { continue };
                for other in some.iter().map(|n| *n as usize) {
                    let spot = &spots[other];
                    let off = sub(spot.at, here.at);
                    if dot(off, off) <= reach * reach && dot(spot.way, here.way) > 0.5 {
                        area += spot.area;
                        for (out, value) in out.iter_mut().zip(&values[other * many..]) {
                            *out += value * spot.area;
                        }
                    }
                }
            }
            for out in out {
                *out /= area;
            }
        }
    });
    out
}

/// How hard plastic is pulled apart (from xx yy zz xy yz zx), along its strongest way or across its layers, where it takes only `weak` as
/// much. Nothing where it is only pushed together.
pub fn tension(pulls: &[f64; 6], weak: f64) -> f64 {
    let [x, y, z, xy, yz, xz] = *pulls;
    // The largest root of the cubic, from above, where each step stays above it.
    let (a, b) = (x + y + z, x * y + y * z + z * x - xy * xy - yz * yz - xz * xz);
    let c = x * (y * z - yz * yz) - xy * (xy * z - yz * xz) + xz * (xy * yz - y * xz);
    let mut most = (x + xy.abs() + xz.abs()).max(y + xy.abs() + yz.abs()).max(z + xz.abs() + yz.abs());
    for _ in 0..60 {
        let (value, slope) = (((most - a) * most + b) * most - c, (3.0 * most - 2.0 * a) * most + b);
        if slope <= 0.0 || value <= 0.0 {
            break;
        }
        let next = most - value / slope;
        if next >= most {
            break;
        }
        most = next;
    }
    let open = z.max(0.0);
    most.max((open * open + yz * yz + xz * xz).sqrt() / weak).max(0.0)
}
