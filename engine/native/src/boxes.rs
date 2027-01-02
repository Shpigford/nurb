//! Where the middle of a piece can be: the room round what stands there, in boxes that are small where it matters, and the widest way out through them.

use std::collections::{BinaryHeap, HashMap};
use std::hash::BuildHasherDefault;

use crate::field::{Field, Held};
use crate::order::{Order, Quick};
use crate::solid::{V, add, by, long, sub};

/// A part of a flat plane that nothing gets through: squares of it.
pub struct Curtain {
    pub side: usize,
    pub at: f64,
    pub from: [f64; 2], // the corner of square 0, 0
    pub step: f64,
    pub shut: HashMap<[i32; 2], bool, BuildHasherDefault<Quick>>,
}

/// The two sides that a plane across this one has.
pub fn across(side: usize) -> [usize; 2] {
    [(side + 1) % 3, (side + 2) % 3]
}

impl Curtain {
    /// Does all of this lie in squares that are shut, or where `c` can't be anyway?
    fn shuts(&self, low: V, high: V, core: f64, field: &Field) -> bool {
        let [i, j] = across(self.side);
        let ends = |k: usize, n: usize| {
            (((low[k] - self.from[n]) / self.step + 1e-9).floor() as i32, ((high[k] - self.from[n]) / self.step - 1e-9).floor() as i32)
        };
        let ((a, b), (c, d)) = (ends(i, 0), ends(j, 1));
        if !(a..=b).any(|x| (c..=d).any(|y| self.shut.contains_key(&[x, y]))) {
            return false;
        }
        (a..=b).all(|x| (c..=d).all(|y| self.shut.contains_key(&[x, y]) || self.solid_at([x, y], core, field)))
    }

    fn solid_at(&self, name: [i32; 2], core: f64, field: &Field) -> bool {
        let [i, j] = across(self.side);
        let (mut at, mut u, mut v) = ([self.at; 3], [0.0; 3], [0.0; 3]);
        (at[i], at[j]) = (self.from[0] + (name[0] as f64 + 0.5) * self.step, self.from[1] + (name[1] as f64 + 0.5) * self.step);
        (u[i], v[j]) = (self.step / 2.0, self.step / 2.0);
        matches!(field.held(at, core, &[u, v], 0.0), Held::Yes)
    }
}

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum State {
    Raw, // nobody has looked at it
    New, // `c` itself is free there, or may be
    Shut,
    Split,
}

#[derive(Clone, Copy)]
pub struct Place {
    pub low: V,
    pub high: V,
    pub state: State,
    pub level: u8,
    pub room: f64,  // how much there is round `c` in its middle
    pub near: f64,  // how far it is from there to the surface at most
    pub parts: u32, // its two halves are this one and the next
    pub told: u8,   // what came out for a piece that starts in it, or 0
}

/// The room round the place where the piece starts, in boxes that are small where it matters.
pub struct Boxes {
    pub all: Vec<Place>,
    pub low: V,
    pub high: V,
    pub fine: f64,
    pub core: f64, // how deep `c` itself can't be
    pub curtains: Vec<Curtain>,
    pub been: Vec<u32>, // where the last search for a way came by
}

impl Boxes {
    pub fn middle(&self, n: u32) -> (V, V) {
        let one = &self.all[n as usize];
        (by(add(one.low, one.high), 0.5), by(sub(one.high, one.low), 0.5))
    }

    fn cut(&mut self, n: u32, side: usize, middle: f64) {
        let one = self.all[n as usize];
        let parts = self.all.len() as u32;
        let (mut a, mut b) = (one, one);
        a.high[side] = middle;
        b.low[side] = middle;
        // What was measured in its middle says how far it can be in theirs.
        let moved = (one.high[side] - middle).max(middle - one.low[side]);
        for mut part in [a, b] {
            (part.state, part.level, part.near) = (State::Raw, one.level + 1, one.near + moved + 1e-9);
            self.all.push(part);
        }
        (self.all[n as usize].state, self.all[n as usize].parts) = (State::Split, parts);
    }

    /// What is known of it, cut until it's small enough for where it is.
    pub fn get(&mut self, n: u32, field: &Field) -> State {
        let state = self.all[n as usize].state;
        if state != State::Raw {
            return state;
        }
        let (at, half) = self.middle(n);
        let depth = field.solid.depth_within(at, self.all[n as usize].near);
        let side = if half[0] >= half[1] && half[0] >= half[2] {
            0
        } else if half[1] >= half[2] {
            1
        } else {
            2
        };
        let wide = half[side];
        self.all[n as usize].room = self.core - depth;
        self.all[n as usize].near = depth.abs();
        let level = self.all[n as usize].level;
        let sides = [[half[0], 0.0, 0.0], [0.0, half[1], 0.0], [0.0, 0.0, half[2]]];
        self.all[n as usize].state =
            if depth - long(half) > self.core || depth > self.core && matches!(field.held(at, self.core, &sides, 0.0), Held::Yes) {
                State::Shut
            } else if level < 9 || wide > (self.core - depth).max(self.fine) {
                self.cut(n, side, at[side]);
                State::Split
            } else {
                State::New
            };
        self.all[n as usize].state
    }

    pub fn leaf(&mut self, at: V, field: &Field) -> u32 {
        let mut n = 0;
        while self.get(n, field) == State::Split {
            let parts = self.all[n as usize].parts;
            let one = &self.all[parts as usize];
            n = if (0..3).all(|k| at[k] <= one.high[k]) { parts } else { parts + 1 };
        }
        n
    }

    /// The boxes beside this one that aren't shut.
    fn beside(&mut self, n: u32, field: &Field, out: &mut Vec<u32>, todo: &mut Vec<u32>) {
        out.clear();
        todo.clear();
        todo.push(0);
        let me = self.all[n as usize];
        while let Some(m) = todo.pop() {
            let one = self.all[m as usize];
            // It has to share a side with it, and not only an edge.
            let over: [f64; 3] = [0, 1, 2].map(|k| one.high[k].min(me.high[k]) - one.low[k].max(me.low[k]));
            if over.iter().any(|o| *o < 0.0) || over.iter().filter(|o| **o == 0.0).count() > 1 {
                continue;
            }
            match self.get(m, field) {
                State::Split => {
                    let parts = self.all[m as usize].parts;
                    todo.extend([parts + 1, parts]);
                }
                State::Shut => {}
                _ if m == n => {}
                _ => {
                    let side = (0..3).find(|k| over[*k] == 0.0);
                    let shut = side.is_some_and(|k| {
                        let at = if one.low[k] == me.high[k] { me.high[k] } else { me.low[k] };
                        self.curtains.iter().any(|c| {
                            c.side == k
                                && c.at == at
                                && c.shuts(
                                    [0, 1, 2].map(|i| one.low[i].max(me.low[i])),
                                    [0, 1, 2].map(|i| one.high[i].min(me.high[i])),
                                    self.core,
                                    field,
                                )
                        })
                    });
                    if !shut {
                        out.push(m);
                    }
                }
            }
        }
    }

    /// Cut all boxes that it goes through, and remember it.
    pub fn hang(&mut self, curtain: Curtain, field: &Field) {
        let mut todo = vec![0u32];
        while let Some(n) = todo.pop() {
            let one = self.all[n as usize];
            if one.low[curtain.side] >= curtain.at || one.high[curtain.side] <= curtain.at {
                continue;
            }
            match self.get(n, field) {
                State::Split => todo.extend([self.all[n as usize].parts, self.all[n as usize].parts + 1]),
                State::New => self.cut(n, curtain.side, curtain.at),
                _ => {}
            }
        }
        self.curtains.push(curtain);
    }

    fn outside(&self, n: u32) -> bool {
        let (at, half) = self.middle(n);
        // Or it goes on past the room that is looked at, where nobody knows its neighbors.
        let edge = |k: usize| at[k] - half[k] <= self.all[0].low[k] || at[k] + half[k] >= self.all[0].high[k];
        (0..3).any(|k| at[k] <= self.low[k] || at[k] >= self.high[k] || edge(k))
    }

    /// The way out with the most room where it is narrowest, from the start, or None when there is none.
    pub fn way(&mut self, c: V, field: &Field) -> Option<Vec<u32>> {
        loop {
            let (way, loose) = self.widest(c, field)?;
            if loose.is_empty() {
                return Some(way);
            }
            // It leads through boxes that are partly in a wall. Those as deep in one as its deepest are the middle of walls, and smaller ones tell.
            for n in loose {
                let (at, half) = self.middle(n);
                let side = if half[0] >= half[1] && half[0] >= half[2] {
                    0
                } else if half[1] >= half[2] {
                    1
                } else {
                    2
                };
                self.cut(n, side, at[side]);
            }
        }
    }

    fn widest(&mut self, c: V, field: &Field) -> Option<(Vec<u32>, Vec<u32>)> {
        let start = self.leaf(c, field);
        let mut from: Vec<u32> = vec![u32::MAX; self.all.len()];
        let mut heap = BinaryHeap::new();
        let (mut some, mut todo) = (Vec::new(), Vec::new());
        from[start as usize] = start;
        heap.push((Order(f64::INFINITY), std::cmp::Reverse((0u32, start))));
        while let Some((Order(wide), std::cmp::Reverse((steps, at)))) = heap.pop() {
            if self.outside(at) {
                let (mut way, mut at) = (vec![at], at);
                while at != start {
                    at = from[at as usize];
                    way.push(at);
                }
                way.reverse();
                let narrow = way.iter().map(|n| self.all[*n as usize].room).fold(f64::INFINITY, f64::min);
                let small = self.fine / 8.0;
                let can = |n: &u32| {
                    let one = &self.all[*n as usize];
                    one.state == State::New && one.room < 0.0 && (0..3).any(|k| one.high[k] - one.low[k] > 2.0 * small)
                };
                let loose = if way.iter().any(can) {
                    (0..from.len() as u32)
                        .filter(|n| from[*n as usize] != u32::MAX && self.all[*n as usize].room < 0.6 * narrow && can(n))
                        .chain(way.iter().copied().filter(can))
                        .collect()
                } else {
                    vec![]
                };
                self.been = (0..from.len() as u32).filter(|n| from[*n as usize] != u32::MAX).collect();
                let mut loose: Vec<u32> = loose;
                loose.sort_unstable();
                loose.dedup();
                return Some((way, loose));
            }
            self.beside(at, field, &mut some, &mut todo);
            from.resize(self.all.len(), u32::MAX);
            for to in &some {
                if from[*to as usize] == u32::MAX {
                    from[*to as usize] = at;
                    heap.push((Order(wide.min(self.all[*to as usize].room)), std::cmp::Reverse((steps + 1, *to))));
                }
            }
        }
        self.been = (0..from.len() as u32).filter(|n| from[*n as usize] != u32::MAX).collect();
        None
    }
}
