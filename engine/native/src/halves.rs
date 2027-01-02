//! Solves for the nodes of a shape by halving it again and again where it is narrowest. What lies inside a half is taken out for good,
//! and only what the two share is left for the next step, so a slender part costs little and a thin wall is no harder than a thick one.
//!
//! The order of everything is fixed beforehand, so the answer is the same with any number of cores.

use std::thread;

use crate::border;
use crate::dense::Room;
use crate::grid::Grid;
use crate::stiff::{NODES, WIDE};

struct Half {
    /// Nodes that end here, and after them the ones that somebody else has as well. All in the order in which they are taken out.
    nodes: Vec<u32>,
    inside: usize,
    from: From,
    /// What it and everything in it takes, in sums.
    work: f64,
}

enum From {
    Cell(u32),
    /// The two halves, and where each of their shared nodes is in `nodes`.
    Two([(usize, Vec<u32>); 2]),
}

/// How a shape is halved. It only depends on its cells.
pub struct Order {
    /// Each comes after everything in it.
    halves: Vec<Half>,
    nodes: usize,
}

impl Order {
    pub fn new(grid: &Grid) -> Order {
        let many = grid.at.len();
        let mut have = vec![0u8; many];
        for node in grid.nodes.iter().flatten() {
            have[*node as usize] += 1;
        }
        let mut order = Order { halves: Vec::new(), nodes: many };
        if grid.cells.is_empty() {
            return order;
        }
        let mut cells: Vec<u32> = (0..grid.cells.len() as u32).collect();
        let mut seen = Seen { mark: vec![0; many], stamp: 0, place: vec![0; many], have };
        order.half(grid, &mut cells, &mut seen);
        // Now it is known when each node is taken out, and with all of them in that order the places in `Two` only grow.
        let mut rank = vec![0u32; many];
        let mut next = 0;
        for half in &order.halves {
            for node in &half.nodes[..half.inside] {
                rank[*node as usize] = next;
                next += 1;
            }
        }
        for n in 0..order.halves.len() {
            let inside = order.halves[n].inside;
            order.halves[n].nodes[inside..].sort_by_key(|node| rank[*node as usize]);
            for (place, node) in order.halves[n].nodes.iter().enumerate() {
                seen.place[*node as usize] = place as u32;
            }
            if let From::Two([(a, _), (b, _)]) = order.halves[n].from {
                let places = |half: usize| order.shared(half).iter().map(|node| seen.place[*node as usize]).collect();
                order.halves[n].from = From::Two([(a, places(a)), (b, places(b))]);
            }
        }
        order
    }

    /// Adds these cells and everything in them. Gives its number, and how many cells in it each shared node belongs to.
    fn half(&mut self, grid: &Grid, cells: &mut [u32], seen: &mut Seen) -> (usize, Vec<u8>) {
        let mut work = 1e4;
        let (from, all): (_, Vec<(u32, u8)>) = if let [cell] = cells {
            (From::Cell(*cell), grid.nodes[*cell as usize].iter().map(|n| (*n, 1)).collect())
        } else {
            let (axis, at) = narrowest(grid, cells, seen);
            cells.sort_by_key(|e| grid.cells[*e as usize][axis] >= at);
            let many = cells.iter().filter(|e| grid.cells[**e as usize][axis] < at).count();
            let (low, high) = cells.split_at_mut(many);
            let (a, b) = (self.half(grid, low, seen), self.half(grid, high, seen));
            let mut all: Vec<(u32, u8)> = Vec::new();
            seen.stamp += 1;
            for (half, have) in [&a, &b] {
                work += self.halves[*half].work;
                for (node, have) in self.shared(*half).iter().zip(have) {
                    let n = *node as usize;
                    if seen.mark[n] == seen.stamp {
                        all[seen.place[n] as usize].1 += have;
                    } else {
                        (seen.mark[n], seen.place[n]) = (seen.stamp, all.len() as u32);
                        all.push((*node, *have));
                    }
                }
            }
            (From::Two([(a.0, Vec::new()), (b.0, Vec::new())]), all)
        };
        let (mut inside, shared): (Vec<_>, Vec<_>) = all.into_iter().partition(|(n, have)| *have == seen.have[*n as usize]);
        inside.sort();
        let count = inside.len();
        let (k, m) = (count as f64 * 3.0, shared.len() as f64 * 3.0);
        work += k * k * k / 3.0 + k * k * m + k * m * m;
        let have = shared.iter().map(|(_, have)| *have).collect();
        let nodes = inside.into_iter().chain(shared).map(|(n, _)| n).collect();
        self.halves.push(Half { nodes, inside: count, from, work });
        (self.halves.len() - 1, have)
    }

    fn shared(&self, half: usize) -> &[u32] {
        let half = &self.halves[half];
        &half.nodes[half.inside..]
    }

    /// How many sums it takes.
    pub fn cost(&self) -> f64 {
        self.halves.last().map_or(0.0, |all| all.work)
    }
}

struct Seen {
    mark: Vec<u32>,
    stamp: u32,
    place: Vec<u32>,
    /// How many cells each node has in all.
    have: Vec<u8>,
}

/// Where to cut: the plane across which the fewest nodes are shared, and not too far from the middle.
fn narrowest(grid: &Grid, cells: &[u32], seen: &mut Seen) -> (usize, u32) {
    let mut best = (f64::INFINITY, 0, 0);
    for axis in 0..3 {
        let at = |e: &u32| grid.cells[*e as usize][axis];
        let low = cells.iter().map(at).min().unwrap_or(0);
        let many = (cells.iter().map(at).max().unwrap_or(0) - low) as usize;
        if many == 0 {
            continue;
        }
        let step = [1, 3, 9][axis];
        let face = |e: &u32, side: usize| {
            let nodes = &grid.nodes[*e as usize];
            (0..NODES).filter(move |n| n / step % 3 == side).map(|n| nodes[n] as usize)
        };
        let (mut before, mut both) = (vec![0usize; many + 1], vec![0usize; many + 1]);
        let stamp = seen.stamp;
        for e in cells {
            let plane = (at(e) - low) as usize + 1;
            if plane <= many {
                before[plane] += 1;
                for n in face(e, 2) {
                    seen.mark[n] = stamp + plane as u32;
                }
            }
        }
        for e in cells {
            let plane = (at(e) - low) as usize;
            if plane > 0 {
                for n in face(e, 0) {
                    if seen.mark[n] == stamp + plane as u32 {
                        seen.mark[n] = 0;
                        both[plane] += 1;
                    }
                }
            }
        }
        seen.stamp += many as u32 + 1;
        let mut under = 0;
        for plane in 1..=many {
            under += before[plane];
            let share = under.max(cells.len() - under) as f64 / cells.len() as f64;
            if share > 0.8 && many > 2 {
                continue;
            }
            let cost = (both[plane] + 1) as f64 * (2.0 * share);
            if cost < best.0 {
                best = (cost, axis, low + plane as u32);
            }
        }
    }
    if best.0 == f64::INFINITY {
        // So uneven that no plane is near the middle: the one that is nearest to it.
        for axis in 0..3 {
            let mut at: Vec<u32> = cells.iter().map(|e| grid.cells[*e as usize][axis]).collect();
            at.sort();
            let middle = at[at.len() / 2].max(at[0] + 1);
            if at[0] != at[at.len() - 1] {
                return (axis, middle);
            }
        }
    }
    (best.1, best.2)
}

/// The shape with its unknowns taken out, ready for any load.
pub struct Solved<'a> {
    order: &'a Order,
    /// For each half the columns of what was taken out.
    columns: Vec<Vec<f64>>,
}

/// Less than this of a node's own stiffness left means that nothing holds it.
const LOOSE: f64 = 1e-13;

impl Order {
    /// `cell` writes the stiffness of one cell, 81 x 81. An error names a node that nothing holds.
    pub fn solve(&self, grid: &Grid, hands: usize, cell: &(impl Fn(usize, &mut [f64]) + Sync)) -> Result<Solved<'_>, usize> {
        let mut columns: Vec<Vec<f64>> = vec![Vec::new(); self.halves.len()];
        if let Some(last) = self.halves.len().checked_sub(1) {
            self.take(&Job { grid, cell }, last, &mut columns, 0, hands, &mut Room::default())?;
        }
        Ok(Solved { order: self, columns })
    }

    /// The halves from `first` on up to `half` are in `columns`. Gives what is left for the nodes that others share.
    fn take(
        &self,
        job: &Job<impl Fn(usize, &mut [f64]) + Sync>,
        half: usize,
        columns: &mut [Vec<f64>],
        first: usize,
        hands: usize,
        room: &mut Room,
    ) -> Result<Vec<f64>, usize> {
        let this = &self.halves[half];
        let (n, k) = (this.nodes.len() * 3, this.inside * 3);
        let mut table = Table { n, k, columns: vec![0.0; k * n], square: vec![0.0; (n - k) * (n - k)] };
        match &this.from {
            From::Cell(e) => {
                let mut own = [0.0; WIDE * WIDE];
                (job.cell)(*e as usize, &mut own);
                let nodes = &job.grid.nodes[*e as usize];
                let mut at = [(0, 0); NODES];
                for (a, at) in at.iter_mut().enumerate() {
                    *at = (this.nodes.iter().position(|node| *node == nodes[a]).unwrap_or(0) as u32, a);
                }
                at.sort();
                table.add_cell(&own, &at);
            }
            From::Two([(low, low_at), (high, high_at)]) => {
                let (one, other) = columns.split_at_mut(low + 1 - first);
                let (one, other) = if hands > 1 && self.halves[*low].work.min(self.halves[*high].work) > WORTH {
                    let part = self.halves[*low].work / (self.halves[*low].work + self.halves[*high].work);
                    let mine = ((hands as f64 * part).round() as usize).clamp(1, hands - 1);
                    thread::scope(|all| {
                        let beside = all.spawn(move || self.take(job, *high, other, low + 1, hands - mine, &mut Room::default()));
                        let one = self.take(job, *low, one, first, mine, room);
                        (one, beside.join().unwrap_or_else(|why| std::panic::resume_unwind(why)))
                    })
                } else {
                    (self.take(job, *low, one, first, 1, room), self.take(job, *high, other, low + 1, 1, room))
                };
                table.add(&one?, low_at);
                table.add(&other?, high_at);
            }
        }
        border::take_out(&mut table.columns, n.max(1), &mut table.square, LOOSE, room).map_err(|j| this.nodes[j / 3] as usize)?;
        columns[half - first] = table.columns;
        Ok(table.square)
    }
}

struct Job<'a, C> {
    grid: &'a Grid,
    /// Writes the stiffness of one cell, 81 x 81.
    cell: &'a C,
}

/// Small halves aren't worth a thread.
const WORTH: f64 = 5e6;

/// The lower half of a square table, `n` high: the first `k` columns, and the square that is left right of them.
struct Table {
    n: usize,
    k: usize,
    columns: Vec<f64>,
    square: Vec<f64>,
}

impl Table {
    /// Column `j` from row `j` on.
    fn column(&mut self, j: usize) -> &mut [f64] {
        let (n, k) = (self.n, self.k);
        if j < k { &mut self.columns[j * n + j..(j + 1) * n] } else { &mut self.square[(j - k) * (n - k) + j - k..(j - k + 1) * (n - k)] }
    }

    /// Adds the lower half of another square one, each of its nodes at its place here. The places only grow.
    fn add(&mut self, from: &[f64], at: &[u32]) {
        let m = at.len() * 3;
        // Most of them lie beside each other.
        let mut runs: Vec<(usize, usize, usize)> = Vec::new();
        for (p, to) in at.iter().enumerate() {
            match runs.last_mut() {
                Some((first, place, many)) if *place + *many == *to as usize && *first + *many == p => *many += 1,
                _ => runs.push((p, *to as usize, 1)),
            }
        }
        let mut now = 0;
        for (q, to) in at.iter().enumerate() {
            let (first, _, many) = runs[now];
            if q == first + many {
                now += 1;
            }
            for i in 0..3 {
                let (j, source) = (*to as usize * 3 + i, &from[(q * 3 + i) * m..][..m]);
                let column = self.column(j);
                for (first, place, many) in &runs[now..] {
                    let skip = (q * 3 + i).saturating_sub(first * 3);
                    let (low, high) = (first * 3 + skip, (first + many) * 3);
                    for (x, y) in column[place * 3 + skip - j..].iter_mut().zip(&source[low..high]) {
                        *x += y;
                    }
                }
            }
        }
    }

    /// Adds a cell, each of its nodes at its place here, sorted by place.
    fn add_cell(&mut self, own: &[f64; WIDE * WIDE], at: &[(u32, usize); NODES]) {
        for (q, (to, b)) in at.iter().enumerate() {
            for i in 0..3 {
                let j = *to as usize * 3 + i;
                let (column, source) = (self.column(j), &own[(b * 3 + i) * WIDE..][..WIDE]);
                for (row, a) in &at[q..] {
                    for c in (if *row == *to { i } else { 0 })..3 {
                        column[*row as usize * 3 + c - j] += source[a * 3 + c];
                    }
                }
            }
        }
    }
}

impl Solved<'_> {
    /// How far each node moves under this load, three numbers each, in place.
    pub fn moves(&self, load: &mut [[f64; 3]]) {
        assert_eq!(load.len(), self.order.nodes);
        let mut x = Vec::new();
        for (half, columns) in self.order.halves.iter().zip(&self.columns) {
            gather(load, half, &mut x);
            let n = x.len();
            for (j, column) in columns.chunks_exact(n.max(1)).enumerate() {
                x[j] /= column[j];
                let by = -x[j];
                for (x, c) in x[j + 1..].iter_mut().zip(&column[j + 1..]) {
                    *x = c.mul_add(by, *x);
                }
            }
            scatter(load, half, &x, half.nodes.len());
        }
        for (half, columns) in self.order.halves.iter().zip(&self.columns).rev() {
            gather(load, half, &mut x);
            let n = x.len();
            for (j, column) in columns.chunks_exact(n.max(1)).enumerate().rev() {
                let sum = along(&column[j + 1..], &x[j + 1..]);
                x[j] = (x[j] - sum) / column[j];
            }
            scatter(load, half, &x, half.inside);
        }
    }
}

fn gather(from: &[[f64; 3]], half: &Half, x: &mut Vec<f64>) {
    x.clear();
    x.extend(half.nodes.iter().flat_map(|n| from[*n as usize]));
}

fn scatter(to: &mut [[f64; 3]], half: &Half, x: &[f64], many: usize) {
    for (n, x) in half.nodes[..many].iter().zip(x.as_chunks::<3>().0) {
        to[*n as usize] = *x;
    }
}

/// The sum of products, in eight lanes so that its order is written down and still quick.
fn along(a: &[f64], b: &[f64]) -> f64 {
    let (x, y) = (a.as_chunks::<8>(), b.as_chunks::<8>());
    let mut lanes = [0.0; 8];
    for (x, y) in x.0.iter().zip(y.0) {
        for k in 0..8 {
            lanes[k] += x[k] * y[k];
        }
    }
    lanes.iter().sum::<f64>() + x.1.iter().zip(y.1).map(|(x, y)| x * y).sum::<f64>()
}
