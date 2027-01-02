//! Where water stays on a map of heights. It fills every hollow to the lowest place it can run over, from the outside in: the lowest
//! open cell hands its level to its neighbors, which are never lower than that.

use std::cmp::Ordering;
use std::collections::BinaryHeap;

struct Open {
    level: f64,
    cell: usize,
}

impl PartialEq for Open {
    fn eq(&self, other: &Open) -> bool {
        self.cmp(other) == Ordering::Equal
    }
}
impl Eq for Open {}
impl PartialOrd for Open {
    fn partial_cmp(&self, other: &Open) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}
impl Ord for Open {
    /// The lowest first, and of two alike the first cell, so that the order is always the same.
    fn cmp(&self, other: &Open) -> Ordering {
        other.level.total_cmp(&self.level).then(other.cell.cmp(&self.cell))
    }
}

/// The level of the water in each cell, at least its ground. `ground` is NaN where there is none, a hole or the outside, and there
/// `holds` says how high water has to stand over the edge before it goes down. The rim of the map is outside. An endless level
/// is a cell that no water leaves.
pub fn levels(ground: &[f64], holds: &[f64], tall: usize, wide: usize, out: &mut [f64]) {
    out.fill(f64::INFINITY);
    let mut heap = BinaryHeap::new();
    for y in 0..tall {
        for x in 0..wide {
            let cell = y * wide + x;
            if ground[cell].is_nan() {
                continue;
            }
            let mut sill = f64::INFINITY;
            for (dy, dx) in [(0i64, 1i64), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)] {
                let (v, u) = (y as i64 + dy, x as i64 + dx);
                if v < 0 || u < 0 || v >= tall as i64 || u >= wide as i64 {
                    sill = 0.0;
                } else if ground[v as usize * wide + u as usize].is_nan() {
                    sill = sill.min(holds[v as usize * wide + u as usize]);
                }
            }
            if sill.is_finite() {
                out[cell] = ground[cell] + sill;
                heap.push(Open { level: out[cell], cell });
            }
        }
    }
    while let Some(Open { level, cell }) = heap.pop() {
        if level > out[cell] {
            continue;
        }
        let (y, x) = (cell / wide, cell % wide);
        let mut next = |to: usize| {
            if !ground[to].is_nan() {
                let over = level.max(ground[to]);
                if over < out[to] {
                    out[to] = over;
                    heap.push(Open { level: over, cell: to });
                }
            }
        };
        if x + 1 < wide {
            next(cell + 1);
        }
        if x > 0 {
            next(cell - 1);
        }
        if y + 1 < tall {
            next(cell + wide);
        }
        if y > 0 {
            next(cell - wide);
        }
    }
}
