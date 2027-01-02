//! How far a shape bends when something holds it and something else pulls on it, and how hard its plastic is pulled where.
//!
//! The shape is cut into cells at its surface (`cut.rs`), each cell bends like a brick with quadratic sides (`stiff.rs`), and the sum of
//! them is solved exactly (`halves.rs`). Everything that holds it is a spring. A wall or a table only pushes: whoever is pulled off it is
//! let go, and the sum is solved again until nothing changes any more.

use std::sync::Mutex;

use crate::bows;
use crate::cut::{self, Sums};
use crate::filling::{self, Filling};
use crate::grid::{self, Grid};
use crate::halves::{Order, Solved};
use crate::hands;
use crate::solid::{self, V};
use crate::stiff::{self, Cell, NODES, Plastic, WIDE};

pub struct Shape {
    fine: Level,
    /// The same in cells twice as large, where it is found out which places rest on something.
    coarse: Level,
    plastic: Plastic,
    /// All of it, and how much of that is filling, in mm3.
    volume: (f64, f64),
}

struct Level {
    grid: Grid,
    sums: Vec<Sums>,
    order: Order,
}

/// Holds one place along `way`, `stiff` N/mm. One that only pushes does nothing while the place moves along its way.
pub struct Spring {
    pub at: V,
    pub way: V,
    pub stiff: f64,
    pub pushes: bool,
}

pub struct Bent {
    pub moves: Vec<V>,
    pub pulls: Vec<[f64; 6]>,
    /// Which springs push, for each load.
    pub push: Vec<bool>,
    /// How many times each load it takes until something bows out, if that was asked.
    pub bows: Vec<f64>,
    pub rounds: usize,
}

/// A spring in its cell: how much each node counts.
struct Held {
    cell: usize,
    much: [f64; NODES],
}

/// A whole cell of plastic this thin is added to each, so that a node with hardly anything round it has something to stand on.
const GHOST: f64 = 1e-8;
/// The wall is soft at first and then gets as hard as it is. What lifts off a hard one does so row by row, and off a soft one at once.
const SOFT: [(f64, f64); 3] = [(1e-3, NEARLY), (3e-2, NEARLY), (1.0, SETTLED)];
/// A few rounds do. More than this means going round in circles.
const ROUNDS: usize = 40;
/// What is still wrong about where it rests, as a share of all the work done in bending, before the next step and at the end.
const NEARLY: f64 = 1e-2;
const SETTLED: f64 = 1e-3;
/// Sums, which take a few seconds.
const MOST: f64 = 3e11;
/// As far beyond its side, in halves of a cell, nobody asks a cell any more how hard the plastic is pulled.
const FAR: f64 = 0.2;

impl Shape {
    pub fn new(points: &[V], faces: &[[u32; 3]], low: V, size: f64, many: [usize; 3], plastic: Plastic, filling: Option<Filling>) -> Shape {
        let (cells, mut sums): (Vec<_>, Vec<_>) = cut::cells(points, faces, low, size, many).into_iter().unzip();
        let volume = sums.iter().map(|sums| sums[0]).sum::<f64>() * (size / 2.0).powi(3);
        let loose = filling.map_or(0.0, |filling| filling::loosen(points, faces, low, size, &cells, &mut sums, filling));
        let grid = Grid::new(low, size, many, cells);
        let line = [2.0, 0.0, 2.0 / 3.0, 0.0, 0.4];
        for sums in &mut sums {
            for (n, sum) in sums.iter_mut().enumerate() {
                *sum += GHOST * line[n % 5] * line[n / 5 % 5] * line[n / 25];
            }
        }
        let (larger, of) = grid.larger();
        let joined = grid::join(&grid.cells, &sums, &of, larger.cells.len());
        let level = |grid, sums| Level { order: Order::new(&grid), grid, sums };
        Shape { fine: level(grid, sums), coarse: level(larger, joined), plastic, volume: (volume, loose) }
    }

    /// Cells, unknowns, sums to solve it, mm3 in all and how many of them are filling.
    pub fn size(&self) -> (usize, usize, f64, f64, f64) {
        let Level { grid, order, .. } = &self.fine;
        (grid.cells.len(), grid.at.len() * 3, order.cost(), self.volume.0, self.volume.1)
    }

    pub fn bend(&self, springs: &[Spring], loads: &[Vec<(V, V)>], ask: &[V], hands: usize, bows: bool) -> Result<Bent, String> {
        if self.fine.order.cost() > MOST {
            return Err("that is too many cells".to_string());
        }
        let fine = Ready::new(&self.fine, &self.plastic, springs, hands)?;
        let coarse =
            if springs.iter().any(|spring| spring.pushes) { Some(Ready::new(&self.coarse, &self.plastic, springs, hands)?) } else { None };
        let mut bent = Bent { moves: Vec::new(), pulls: Vec::new(), push: Vec::new(), bows: Vec::new(), rounds: 0 };
        let mut on = vec![true; springs.len()];
        // What was solved last serves every load that rests on the same places.
        let mut last = None;
        for load in loads {
            if let Some(coarse) = &coarse {
                let mut soft = None;
                for (hard, enough) in SOFT {
                    bent.rounds += coarse.settle(load, hard, enough, &mut on, &mut soft)?.1;
                }
            }
            let (moves, rounds) = fine.settle(load, 1.0, SETTLED, &mut on, &mut last)?;
            bent.rounds += rounds;
            bent.push.extend(&on);
            if bows && let Some((solved, _, _)) = &last {
                bent.bows.push(self.bows(solved, &moves));
            }
            for at in ask {
                let (moved, pulled) = self.there(*at, &moves)?;
                bent.moves.push(moved);
                bent.pulls.push(pulled);
            }
        }
        Ok(bent)
    }

    fn bows(&self, solved: &Solved, moves: &[V]) -> f64 {
        let Level { grid, sums, .. } = &self.fine;
        let adds: Vec<Mutex<Option<Box<[f64; NODES * NODES]>>>> = grid.cells.iter().map(|_| Mutex::new(None)).collect();
        hands::share(adds.iter().enumerate(), adds.len() * 40_000, |(e, adds)| {
            let slopes = stiff::mean_slopes(&sums[e]).map(|slope| slope.map(|x| x * 2.0 / grid.size));
            let pulls = self.plastic.pulls(stretch(&grid.nodes[e], &slopes, moves));
            *adds.lock().unwrap() = Some(bows::stiffer(&sums[e], grid.size, pulls));
        });
        let adds: Vec<_> = adds.into_iter().filter_map(|one| one.into_inner().unwrap()).collect();
        let more = |moves: &[V]| {
            let mut out = vec![[0.0; 3]; moves.len()];
            for (adds, nodes) in adds.iter().zip(&grid.nodes) {
                let here = nodes.map(|n| moves[n as usize]);
                for (row, node) in adds.as_chunks::<NODES>().0.iter().zip(nodes) {
                    let out = &mut out[*node as usize];
                    for (much, u) in row.iter().zip(&here) {
                        for k in 0..3 {
                            out[k] += much * u[k];
                        }
                    }
                }
            }
            out
        };
        bows::out(moves.len(), |load| solved.moves(load), more)
    }

    /// How far a place moves and how hard it is pulled.
    fn there(&self, at: V, moves: &[V]) -> Result<(V, [f64; 6]), String> {
        let Level { grid, sums, .. } = &self.fine;
        let (own, place) = find(grid, at)?;
        // A cell with hardly anything in it has little to say about its slopes. One beside it that is fuller and nearly reaches here knows more.
        let (mut best, mut cell, mut inside) = (0.0, own, place);
        for n in 0..27i64 {
            let off = [n % 3 - 1, n / 3 % 3 - 1, n / 9 - 1];
            let from = grid.cells[own];
            let Some(e) = grid.cell([0, 1, 2].map(|k| from[k] as i64 + off[k])) else { continue };
            let there = [0, 1, 2].map(|k| place[k] - 2.0 * off[k] as f64);
            let far = there.iter().map(|x| (x.abs() - 1.0).max(0.0)).sum::<f64>();
            let good = sums[e][0] * (1.0 - far / FAR);
            if good > best {
                (best, cell, inside) = (good, e, there);
            }
        }
        let much = stiff::shares(place).0;
        let mut moved = [0.0; 3];
        for (node, much) in grid.nodes[own].iter().zip(much) {
            for k in 0..3 {
                moved[k] += much * moves[*node as usize][k];
            }
        }
        let slopes = stiff::shares(inside).1.map(|slope| slope.map(|x| x * 2.0 / grid.size));
        Ok((moved, self.plastic.pulls(stretch(&grid.nodes[cell], &slopes, moves))))
    }
}

/// How much the plastic is stretched (xx yy zz xy yz zx) where the nodes round it have these slopes.
fn stretch(nodes: &[u32; NODES], slopes: &[V; NODES], moves: &[V]) -> [f64; 6] {
    let mut all = [[0.0; 3]; 3];
    for (node, slope) in nodes.iter().zip(slopes) {
        let u = moves[*node as usize];
        for i in 0..3 {
            for k in 0..3 {
                all[i][k] += slope[k] * u[i];
            }
        }
    }
    [all[0][0], all[1][1], all[2][2], all[0][1] + all[1][0], all[1][2] + all[2][1], all[2][0] + all[0][2]]
}

fn find(grid: &Grid, at: V) -> Result<(usize, V), String> {
    grid.find(at).ok_or_else(|| format!("({:.1}, {:.1}, {:.1}) isn't on the part", at[0], at[1], at[2]))
}

/// What was solved, how hard the wall was and which springs pushed.
type Last<'a> = Option<(Solved<'a>, f64, Vec<bool>)>;

/// A level with what holds it.
struct Ready<'a> {
    level: &'a Level,
    plastic: &'a Plastic,
    springs: &'a [Spring],
    held: Vec<Held>,
    /// The springs that always hold, added up for each cell, and the others in it.
    fixed: Vec<Option<Box<Cell>>>,
    others: Vec<Vec<u32>>,
    /// How many cores may work on it.
    hands: usize,
}

impl<'a> Ready<'a> {
    fn new(level: &'a Level, plastic: &'a Plastic, springs: &'a [Spring], hands: usize) -> Result<Ready<'a>, String> {
        let many = level.grid.cells.len();
        let (mut fixed, mut others): (Vec<Option<Box<Cell>>>, _) = (vec![None; many], vec![Vec::new(); many]);
        let held = held(&level.grid, springs.iter().map(|spring| spring.at))?;
        for (n, (spring, held)) in springs.iter().zip(&held).enumerate() {
            if spring.pushes {
                others[held.cell].push(n as u32);
            } else {
                let mut one = [0.0; NODES * NODES];
                both(&mut one, spring.stiff, held);
                spread(&one, spring.way, &mut fixed[held.cell].get_or_insert_with(|| Box::new([0.0; WIDE * WIDE]))[..]);
            }
        }
        Ok(Ready { level, plastic, springs, held, fixed, others, hands })
    }

    fn solve(&self, hard: f64, on: &[bool]) -> Result<Solved<'a>, String> {
        let Level { grid, sums, order } = self.level;
        let cell = |e: usize, out: &mut [f64]| {
            out.copy_from_slice(&stiff::cell(&sums[e], self.plastic, grid.size)[..]);
            if let Some(fixed) = &self.fixed[e] {
                for (out, fixed) in out.iter_mut().zip(fixed.iter()) {
                    *out += fixed;
                }
            }
            // Most of them push the same way.
            let mut sum: Option<(V, [f64; NODES * NODES])> = None;
            for n in self.others[e].iter().map(|n| *n as usize).filter(|n| on[*n]) {
                let way = self.springs[n].way;
                if let Some((before, all)) = &sum
                    && *before != way
                {
                    spread(all, *before, out);
                    sum = None;
                }
                both(&mut sum.get_or_insert((way, [0.0; NODES * NODES])).1, self.springs[n].stiff * hard, &self.held[n]);
            }
            if let Some((way, all)) = sum {
                spread(&all, way, out);
            }
        };
        order.solve(grid, self.hands, &cell).map_err(|_| "nothing holds the part, or not in every direction".to_string())
    }

    /// Solves it until nothing changes about where it rests. Gives how far each node moves, and how many rounds it took.
    fn settle(&self, load: &[(V, V)], hard: f64, enough: f64, on: &mut [bool], last: &mut Last<'a>) -> Result<(Vec<V>, usize), String> {
        let grid = &self.level.grid;
        let mut force = vec![[0.0; 3]; grid.at.len()];
        for (held, (_, pull)) in held(grid, load.iter().map(|(at, _)| *at))?.iter().zip(load) {
            for (node, much) in grid.nodes[held.cell].iter().zip(held.much) {
                for k in 0..3 {
                    force[*node as usize][k] += much * pull[k];
                }
            }
        }
        for round in 1..=ROUNDS {
            if last.as_ref().is_none_or(|(_, before, same)| *before != hard || same != on) {
                *last = Some((self.solve(hard, on)?, hard, on.to_vec()));
            }
            let Some((solved, _, _)) = last else { break };
            let mut moves = force.clone();
            solved.moves(&mut moves);
            let work: f64 = force.as_flattened().iter().zip(moves.as_flattened()).map(|(f, u)| f * u).sum();
            let (mut wrong, mut next) = (0.0, on.to_vec());
            for ((spring, held), on) in self.springs.iter().zip(&self.held).zip(&mut next).filter(|((spring, _), _)| spring.pushes) {
                let nodes = grid.nodes[held.cell].iter().zip(held.much);
                let off: f64 = nodes.map(|(node, much)| much * solid::dot(spring.way, moves[*node as usize])).sum();
                if (off < 0.0) != *on {
                    *on = !*on;
                    wrong += spring.stiff * hard * off * off;
                }
            }
            if wrong <= enough * work {
                return Ok((moves, round));
            }
            on.copy_from_slice(&next);
        }
        Err("what it rests on never settled".to_string())
    }
}

fn held(grid: &Grid, places: impl Iterator<Item = V>) -> Result<Vec<Held>, String> {
    places.map(|at| find(grid, at).map(|(cell, at)| Held { cell, much: stiff::shares(at).0 })).collect()
}

/// Adds how much each two nodes of a cell hold a spring together.
fn both(sum: &mut [f64; NODES * NODES], stiff: f64, held: &Held) {
    for (row, a) in sum.as_chunks_mut::<NODES>().0.iter_mut().zip(held.much) {
        for (sum, b) in row.iter_mut().zip(held.much) {
            *sum += stiff * a * b;
        }
    }
}

/// Adds them to the stiffness of a cell, along `way`.
fn spread(sum: &[f64; NODES * NODES], way: V, out: &mut [f64]) {
    for (a, row) in sum.as_chunks::<NODES>().0.iter().enumerate() {
        for i in (0..3).filter(|i| way[*i] != 0.0) {
            let out = &mut out[(a * 3 + i) * WIDE..][..WIDE];
            for (out, sum) in out.as_chunks_mut::<3>().0.iter_mut().zip(row) {
                for j in 0..3 {
                    out[j] += sum * way[i] * way[j];
                }
            }
        }
    }
}
