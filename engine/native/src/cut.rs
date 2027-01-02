//! A closed shape cut into equal cells, exactly where its surface goes: for each cell the sums of x^a y^b z^c over the part of it that is
//! filled, with a, b and c from 0 to 4. That is all an element with quadratic sides needs to know of its plastic, so a wall
//! thinner than a cell, and one that lies anywhere in it, counts as thick as it is.
//!
//! Each triangle stands for the column below it, with the sign of the side it looks to, so nothing has to be searched or sorted.

use std::sync::Mutex;

use crate::hands;

pub const POWERS: usize = 125;
/// x^a y^b z^c is at a + 5 b + 25 c. A cell reaches from -1 to 1 along each axis.
pub type Sums = [f64; POWERS];
type P = [f64; 3];

/// The points and weights that add up a polynomial of degree 11 on a line from 0 to 1, as exact as a number can be.
#[allow(clippy::excessive_precision)]
const LINE: [(f64, f64); 6] = [
    (0.033765242898423989, 0.085662246189585178),
    (0.16939530676686776, 0.18038078652406930),
    (0.38069040695840156, 0.23395696728634552),
    (0.61930959304159844, 0.23395696728634552),
    (0.83060469323313224, 0.18038078652406930),
    (0.96623475710157603, 0.085662246189585178),
];

/// What lies between two planes across one axis.
fn slab(from: &[P], axis: usize, low: f64, high: f64, half: &mut Vec<P>, out: &mut Vec<P>) {
    side(from, axis, low, 1.0, half);
    side(half, axis, high, -1.0, out);
}

fn side(from: &[P], axis: usize, at: f64, way: f64, out: &mut Vec<P>) {
    out.clear();
    let Some(mut a) = from.last() else { return };
    let mut da = (a[axis] - at) * way;
    for b in from {
        let db = (b[axis] - at) * way;
        if (da < 0.0 && db > 0.0) || (da > 0.0 && db < 0.0) {
            let t = da / (da - db);
            let mut c = [0, 1, 2].map(|k| a[k] + (b[k] - a[k]) * t);
            c[axis] = at;
            out.push(c);
        }
        if db >= 0.0 {
            out.push(*b);
        }
        (a, da) = (b, db);
    }
}

/// The first and the last cell that something from `low` to `high` is in, counted in cells.
fn span(low: f64, high: f64, many: usize) -> (usize, usize) {
    let first = (low.floor().max(0.0) as usize).min(many - 1);
    (first, (high.ceil().max(1.0) as usize - 1).clamp(first, many - 1))
}

/// Each cell with something in it, and its sums. Row after row, so the order is the same with any number of cores.
/// `low` is the corner of the first cell, `size` how long a cell is, `many` how many there are along each axis.
pub fn cells(points: &[P], faces: &[[u32; 3]], low: P, size: f64, many: [usize; 3]) -> Vec<([u32; 3], Sums)> {
    let [nx, ny, nz] = many;
    let mut rows: Vec<Vec<u32>> = vec![Vec::new(); ny];
    let at = |n: u32| {
        let p = points[n as usize];
        [0, 1, 2].map(|k| (p[k] - low[k]) / size)
    };
    let mut flat = Vec::with_capacity(faces.len());
    for face in faces {
        let t = face.map(at);
        let up = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]);
        if up.abs() < 1e-14 {
            continue;
        }
        let ends = |f: fn(f64, f64) -> f64| f(f(t[0][1], t[1][1]), t[2][1]);
        let (first, last) = span(ends(f64::min), ends(f64::max), ny);
        for row in &mut rows[first..=last] {
            row.push(flat.len() as u32);
        }
        flat.push(t);
    }
    let out: Vec<Mutex<Vec<([u32; 3], Sums)>>> = (0..ny).map(|_| Mutex::new(Vec::new())).collect();
    let weight = faces.len() * 500 + nx * ny * nz * 50;
    hands::share(rows.iter().enumerate(), weight, |(j, row)| {
        *out[j].lock().unwrap() = one_row(row.iter().map(|t| &flat[*t as usize]), j, nx, nz);
    });
    out.into_iter().flat_map(|row| row.into_inner().unwrap()).collect()
}

fn one_row<'a>(row: impl Iterator<Item = &'a [P; 3]>, j: usize, nx: usize, nz: usize) -> Vec<([u32; 3], Sums)> {
    let mut sums: Vec<Option<Box<Sums>>> = (0..nx * nz).map(|_| None).collect();
    // What ends in a cell fills everything below it as well: only the sums over x and y.
    let mut below = vec![[0.0; 25]; nx * nz];
    let (mut half, mut a, mut b, mut c) = (Vec::new(), Vec::new(), Vec::new(), Vec::new());
    for t in row {
        slab(t, 1, j as f64, j as f64 + 1.0, &mut half, &mut a);
        if a.len() < 3 {
            continue;
        }
        let (first, last) = ends(&a, 0, nx);
        for i in first..=last {
            slab(&a, 0, i as f64, i as f64 + 1.0, &mut half, &mut b);
            if b.len() < 3 {
                continue;
            }
            let (first, last) = ends(&b, 2, nz);
            for k in first..=last {
                slab(&b, 2, k as f64, k as f64 + 1.0, &mut half, &mut c);
                if c.len() >= 3 {
                    let middle = [i, j, k].map(|n| n as f64 + 0.5);
                    for p in &mut c {
                        *p = [0, 1, 2].map(|d| (p[d] - middle[d]) * 2.0);
                    }
                    let here = sums[k * nx + i].get_or_insert_with(|| Box::new([0.0; POWERS]));
                    piece(&c, here, &mut below[k * nx + i]);
                }
            }
        }
    }
    let mut out = Vec::new();
    for i in 0..nx {
        let mut over = [0.0; 25];
        for k in (0..nz).rev() {
            let mut all = sums[k * nx + i].take().map_or([0.0; POWERS], |sums| *sums);
            for (c, height) in [(0, 2.0), (2, 2.0 / 3.0), (4, 0.4)] {
                for (sum, flat) in all[c * 25..].iter_mut().zip(&over) {
                    *sum += flat * height;
                }
            }
            for (sum, flat) in over.iter_mut().zip(&below[k * nx + i]) {
                *sum += flat;
            }
            if all[0] > 8.0 * LEAST {
                out.push(([i as u32, j as u32, k as u32], all));
            }
        }
    }
    out
}

/// A cell with less than this share of it filled is left out.
const LEAST: f64 = 1e-3;

fn ends(of: &[P], axis: usize, many: usize) -> (usize, usize) {
    let (low, high) = of.iter().fold((f64::INFINITY, f64::NEG_INFINITY), |(low, high), p| (low.min(p[axis]), high.max(p[axis])));
    span(low, high, many)
}

/// Adds what lies under one flat piece in its cell to `sums`, and its shadow to `below`.
fn piece(of: &[P], sums: &mut Sums, below: &mut [f64; 25]) {
    let p = of[0];
    for pair in of[1..].windows(2) {
        let (q, r) = (pair[0], pair[1]);
        let (u, v) = ([0, 1, 2].map(|k| q[k] - p[k]), [0, 1, 2].map(|k| r[k] - q[k]));
        let twice = u[0] * v[1] - u[1] * v[0];
        for (s, ws) in LINE {
            for (t, wt) in LINE {
                let at = [0, 1, 2].map(|k| p[k] + s * (u[k] + t * v[k]));
                let w = twice * s * ws * wt;
                let mut flat = [0.0; 25];
                let mut y = w;
                for b in 0..5 {
                    let mut x = y;
                    for a in 0..5 {
                        flat[b * 5 + a] = x;
                        x *= at[0];
                    }
                    y *= at[1];
                }
                for (sum, flat) in below.iter_mut().zip(&flat) {
                    *sum += flat;
                }
                // From the floor of the cell, at -1, up to here.
                let (mut z, mut floor) = (at[2], -1.0);
                for c in 0..5 {
                    let height = (z - floor) / (c + 1) as f64;
                    for (sum, flat) in sums[c * 25..].iter_mut().zip(&flat) {
                        *sum += flat * height;
                    }
                    z *= at[2];
                    floor = -floor;
                }
            }
        }
    }
}
