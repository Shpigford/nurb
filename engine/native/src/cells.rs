//! Whether a point is in a closed shape, looked up: where no triangle is near, all of a little cell is in it or none. From a cell with a triangle a line goes up
//! only to the next one without.

use crate::solid::{Solid, V};

const SIDE: usize = 128; // cells along the longest side

pub struct Cells {
    low: V,
    per: f64, // cells in a mm
    many: [usize; 3],
    /// How often the shape is round each of them.
    cells: Vec<i8>,
}

const NEAR: i8 = i8::MIN;

impl Cells {
    pub fn new(solid: &Solid) -> Cells {
        let (low, high) = solid.ends();
        let long = (0..3).map(|k| high[k] - low[k]).fold(0.0, f64::max);
        if !(long > 0.0 && long.is_finite()) {
            return Cells { low: [0.0; 3], per: 0.0, many: [0; 3], cells: Vec::new() };
        }
        let per = SIDE as f64 / long;
        let many = [0, 1, 2].map(|k| (((high[k] - low[k]) * per) as usize + 1).min(SIDE + 1));
        let mut all = Cells { low, per, many, cells: vec![0; many[0] * many[1] * many[2]] };
        // A hair more than the box round each triangle, so that rounding puts no point of it into a cell that isn't marked.
        for t in &solid.triangles {
            let end = |k: usize, far: fn(f64, f64) -> f64, hair: f64| {
                let x = (far(far(t[0][k], t[1][k]), t[2][k]) - low[k]) * per + hair;
                (x.max(0.0) as usize).min(many[k] - 1)
            };
            let (from, to) = ([0, 1, 2].map(|k| end(k, f64::min, -1e-6)), [0, 1, 2].map(|k| end(k, f64::max, 1e-6)));
            for x in from[0]..=to[0] {
                for y in from[1]..=to[1] {
                    let row = all.row(x, y);
                    all.cells[row + from[2]..=row + to[2]].fill(NEAR);
                }
            }
        }
        for x in 0..many[0] {
            for y in 0..many[1] {
                let row = all.row(x, y);
                let mut last = None;
                for z in 0..many[2] {
                    if all.cells[row + z] == NEAR {
                        last = None;
                        continue;
                    }
                    // Nothing is between it and the one below, so they are alike.
                    let here = last.unwrap_or_else(|| {
                        let p = [x, y, z].map(|n| (n as f64 + 0.5) / per);
                        i8::try_from(solid.winding([low[0] + p[0], low[1] + p[1], low[2] + p[2]], f64::INFINITY)).unwrap_or(NEAR)
                    });
                    all.cells[row + z] = here;
                    last = Some(here);
                }
            }
        }
        all
    }

    #[inline(always)]
    fn row(&self, x: usize, y: usize) -> usize {
        (x * self.many[1] + y) * self.many[2]
    }

    /// The same as `Solid::inside`, for the shape that it is of.
    #[inline]
    pub fn inside(&self, solid: &Solid, p: V) -> bool {
        let mut n = [0; 3];
        for k in 0..3 {
            let x = (p[k] - self.low[k]) * self.per;
            if !(x >= 0.0 && x < self.many[k] as f64) {
                return self.per == 0.0 && solid.inside(p);
            }
            n[k] = x as usize;
        }
        let row = self.row(n[0], n[1]);
        let row = &self.cells[row..row + self.many[2]];
        if row[n[2]] != NEAR {
            return row[n[2]] > 0;
        }
        match (n[2] + 1..self.many[2]).find(|z| row[*z] != NEAR) {
            Some(z) => i32::from(row[z]) + solid.winding(p, self.low[2] + (z as f64 + 0.5) / self.per) > 0,
            None => solid.inside(p),
        }
    }
}
