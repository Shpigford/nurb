//! A print is a skin of solid plastic round a loose filling. What lies deeper than the skin counts for less.

use std::sync::Mutex;

use crate::cut::{POWERS, Sums};
use crate::hands;
use crate::solid::{Solid, V, sub};

/// How thick the skin is at the sides and above and below, in mm, and how stiff the filling is as a share of the plastic.
#[derive(Clone, Copy)]
pub struct Filling {
    pub side: f64,
    pub top: f64,
    pub share: f64,
}

/// At least so many places along each side of a cell where it is looked how deep they are.
const MANY: usize = 4;

/// Takes what the filling lacks out of the sums of each cell. Gives how many mm3 are filling.
pub fn loosen(points: &[V], faces: &[[u32; 3]], low: V, size: f64, cells: &[[u32; 3]], sums: &mut [Sums], filling: Filling) -> f64 {
    // Above and below the skin may be thicker or thinner than at the sides. In a shape stretched by that it is as thick all round.
    let tall = filling.side / filling.top;
    let stretched: Vec<V> = points.iter().map(|p| [p[0], p[1], p[2] * tall]).collect();
    let solid = Solid::new(&stretched, faces);
    // So small that no corner of a box reaches through the skin, however that leans, or there would be more filling than there is shape.
    let many = ((size / (1.25 * filling.side.min(filling.top))).ceil() as usize).clamp(MANY, 64);
    let step = size / many as f64;
    let total = Mutex::new(vec![0.0; cells.len()]);
    hands::share(cells.iter().zip(sums).enumerate(), cells.len() * many.pow(3) * 300, |(n, (cell, sums))| {
        let mut inner = [0.0; POWERS];
        for k in 0..many * many * many {
            let at = [k % many, k / many % many, k / many / many];
            let mut p = [0, 1, 2].map(|d| low[d] + (cell[d] as f64 + (at[d] as f64 + 0.5) / many as f64) * size);
            p[2] *= tall;
            let cap = filling.side + step * tall.max(1.0);
            let deep = solid.depth_within(p, cap) - filling.side;
            if deep < filling.side - cap {
                continue;
            }
            // This box of it, from -1 to 1 in the cell.
            let mut ends = at.map(|n| [n, n + 1].map(|n| 2.0 * n as f64 / many as f64 - 1.0));
            // At the edge of the filling only the deeper part of the box belongs to it.
            if let Some(near) = solid.nearest_point(p, cap) {
                let way = sub(p, near);
                let axis = (0..3).fold(0, |best, k| if way[k].abs() > way[best].abs() { k } else { best });
                let wide = if axis == 2 { step * tall } else { step };
                let share = (deep / wide + 0.5).clamp(0.0, 1.0);
                if share == 0.0 {
                    continue;
                }
                let inward = way[axis] > 0.0;
                let [from, to] = ends[axis];
                ends[axis] = if inward { [to - (to - from) * share, to] } else { [from, from + (to - from) * share] };
            }
            let [x, y, z] = ends.map(powers);
            for (layer, z) in inner.as_chunks_mut::<25>().0.iter_mut().zip(z) {
                for (row, y) in layer.as_chunks_mut::<5>().0.iter_mut().zip(y) {
                    for (sum, x) in row.iter_mut().zip(x) {
                        *sum += x * y * z;
                    }
                }
            }
        }
        for (sum, inner) in sums.iter_mut().zip(&inner) {
            *sum -= (1.0 - filling.share) * inner;
        }
        total.lock().unwrap()[n] = inner[0];
    });
    total.into_inner().unwrap().iter().sum::<f64>() * (size / 2.0).powi(3)
}

/// The sums of 1, x, x^2, x^3 and x^4 along a line.
fn powers([from, to]: [f64; 2]) -> [f64; 5] {
    let (mut a, mut b) = (from, to);
    std::array::from_fn(|n| {
        let sum = (b - a) / (n + 1) as f64;
        (a, b) = (a * from, b * to);
        sum
    })
}
