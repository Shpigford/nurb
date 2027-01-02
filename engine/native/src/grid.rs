//! The cells of a shape with a number for each of their nodes, and the same shape in cells twice as large.

use crate::cut::{POWERS, Sums};
use crate::solid::V;
use crate::stiff::NODES;

pub struct Grid {
    pub low: V,
    pub size: f64,
    pub many: [usize; 3],
    pub cells: Vec<[u32; 3]>,
    /// The nodes of each cell, and where each node is, in half cells from `low`.
    pub nodes: Vec<[u32; NODES]>,
    pub at: Vec<[u32; 3]>,
    /// Which cell is where, `NONE` where nothing is.
    place: Vec<u32>,
}

const NONE: u32 = u32::MAX;

impl Grid {
    pub fn new(low: V, size: f64, many: [usize; 3], cells: Vec<[u32; 3]>) -> Grid {
        let wide = many.map(|n| 2 * n + 1);
        let mut place = vec![NONE; many.iter().product()];
        let mut number = vec![NONE; wide.iter().product()];
        let key = |cell: &[u32; 3], n: usize| {
            let p = [n % 3, n / 3 % 3, n / 9];
            let p = [0, 1, 2].map(|k| cell[k] as usize * 2 + p[k]);
            (p[2] * wide[1] + p[1]) * wide[0] + p[0]
        };
        for (e, cell) in cells.iter().enumerate() {
            place[(cell[2] as usize * many[1] + cell[1] as usize) * many[0] + cell[0] as usize] = e as u32;
            for n in 0..NODES {
                number[key(cell, n)] = 0;
            }
        }
        let mut at = Vec::new();
        for (key, number) in number.iter_mut().enumerate().filter(|(_, number)| **number == 0) {
            *number = at.len() as u32;
            at.push([key % wide[0], key / wide[0] % wide[1], key / wide[0] / wide[1]].map(|n| n as u32));
        }
        let nodes = cells.iter().map(|cell| std::array::from_fn(|n| number[key(cell, n)])).collect();
        Grid { low, size, many, cells, nodes, at, place }
    }

    pub fn cell(&self, at: [i64; 3]) -> Option<usize> {
        let mut key = 0;
        for k in [2, 1, 0] {
            if at[k] < 0 || at[k] >= self.many[k] as i64 {
                return None;
            }
            key = key * self.many[k] + at[k] as usize;
        }
        Some(self.place[key]).filter(|e| *e != NONE).map(|e| e as usize)
    }

    /// The cell a place on the surface belongs to, and where in it, from -1 to 1. What lies in a cell that was left out, because hardly
    /// anything is in it, belongs to the nearest one beside it.
    pub fn find(&self, p: V) -> Option<(usize, V)> {
        let q = [0, 1, 2].map(|k| (p[k] - self.low[k]) / self.size);
        let own = q.map(|x| x.floor() as i64);
        let inside = |cell: [i64; 3]| [0, 1, 2].map(|k| 2.0 * (q[k] - cell[k] as f64) - 1.0);
        if let Some(e) = self.cell(own) {
            return Some((e, inside(own)));
        }
        let mut best: Option<(f64, usize, V)> = None;
        for n in 0..27 {
            let cell = [own[0] + n % 3 - 1, own[1] + n / 3 % 3 - 1, own[2] + n / 9 - 1];
            let Some(e) = self.cell(cell) else { continue };
            let at = inside(cell);
            let off: f64 = at.iter().map(|x| (x.abs() - 1.0).max(0.0).powi(2)).sum();
            if best.is_none_or(|(least, _, _)| off < least) {
                best = Some((off, e, at));
            }
        }
        best.map(|(_, e, at)| (e, at))
    }

    /// The same shape in cells twice as large, in which each cell lies with its seven neighbours, and the larger cell of each one.
    pub fn larger(&self) -> (Grid, Vec<u32>) {
        let many = self.many.map(|n| n.div_ceil(2));
        let mut place = vec![NONE; many.iter().product()];
        let mut cells = Vec::new();
        let mut of = Vec::with_capacity(self.cells.len());
        for cell in &self.cells {
            let big = cell.map(|n| n / 2);
            let here = &mut place[(big[2] as usize * many[1] + big[1] as usize) * many[0] + big[0] as usize];
            if *here == NONE {
                *here = cells.len() as u32;
                cells.push(big);
            }
            of.push(*here);
        }
        (Grid::new(self.low, self.size * 2.0, many, cells), of)
    }
}

/// The sums of large cells from those of the small ones in them: (x +- 1) / 2 for each x.
pub fn join(cells: &[[u32; 3]], sums: &[Sums], of: &[u32], count: usize) -> Vec<Sums> {
    let turn: [[[f64; 5]; 5]; 2] = [-1.0, 1.0].map(|side| {
        let mut out = [[0.0; 5]; 5];
        out[0][0] = 0.5;
        for a in 1..5 {
            for j in 0..=a {
                out[a][j] = 0.5 * (side * out[a - 1][j] + if j > 0 { out[a - 1][j - 1] } else { 0.0 });
            }
        }
        out
    });
    let mut out = vec![[0.0; POWERS]; count];
    for ((cell, sums), of) in cells.iter().zip(sums).zip(of) {
        let mut now = *sums;
        for (axis, step) in [1, 5, 25].into_iter().enumerate() {
            let turn = &turn[(cell[axis] & 1) as usize];
            let before = now;
            for n in 0..POWERS {
                let a = n / step % 5;
                let first = n - a * step;
                now[n] = (0..=a).map(|j| turn[a][j] * before[first + j * step]).sum();
            }
        }
        for (out, now) in out[*of as usize].iter_mut().zip(&now) {
            *out += now;
        }
    }
    out
}
