//! How deep points are in what stands there, for very many of them: looked up where that will do, and measured where it's close.

use std::cell::{Cell, RefCell};
use std::collections::{BinaryHeap, HashMap};
use std::hash::BuildHasherDefault;
use std::sync::Arc;

use crate::order::{Order, Quick};
use crate::solid::{Solid, V, by, dot, long, point_on, sub, to_box, to_triangle};

/// By the little cube of space that each is for, or None where that isn't in anything.
type Chunks = HashMap<[i32; 3], Option<Arc<Chunk>>, BuildHasherDefault<Quick>>;

const PLANES: usize = 12; // of a part of what stands there

/// How deep any point is in what stands there, looked up where that will do.
pub struct Field<'a> {
    pub solid: &'a Solid,
    pub step: f64,
    known: Vec<Cell<(i64, f64)>>,
    chunks: RefCell<Chunks>,
}

const KNOWN: usize = 1 << 18;

impl<'a> Field<'a> {
    pub fn new(solid: &'a Solid, step: f64) -> Field<'a> {
        Field { solid, step, known: vec![Cell::new((i64::MIN, 0.0)); KNOWN], chunks: RefCell::default() }
    }

    /// The depth at `p` and how much that may be off.
    #[inline]
    pub fn about(&self, p: V) -> (f64, f64) {
        self.about_in(p, self.step, 0)
    }

    #[inline]
    fn about_in(&self, p: V, step: f64, kind: i64) -> (f64, f64) {
        let mut n = [0i64; 3];
        let mut off = 0.0;
        for k in 0..3 {
            let x = (p[k] / step).floor();
            n[k] = x as i64;
            let left = p[k] - (x + 0.5) * step;
            off += left * left;
        }
        // A design is smaller than a million steps.
        let name = ((n[0] & 0x1f_ffff) << 42) | ((n[1] & 0x1f_ffff) << 21) | (n[2] & 0x1f_ffff) | (kind << 63);
        let cell = &self.known[((name as u64).wrapping_mul(0x9e37_79b9_7f4a_7c15) >> 46) as usize];
        let (whose, mut middle) = cell.get();
        if whose != name {
            middle = self.solid.depth(n.map(|n| (n as f64 + 0.5) * step));
            cell.set((name, middle));
        }
        (middle, off.sqrt() + 1e-9)
    }

    pub fn depth(&self, p: V) -> f64 {
        self.solid.depth(p)
    }

    /// The part of it round this place.
    fn chunk(&self, p: V) -> Option<Arc<Chunk>> {
        let step = self.step * 2.0;
        let name = p.map(|x| (x / step).floor() as i32);
        let mut chunks = self.chunks.borrow_mut();
        chunks
            .entry(name)
            .or_insert_with(|| {
                let middle = name.map(|n| (n as f64 + 0.5) * step);
                let depth = self.solid.depth(middle);
                (depth > step * 0.2).then(|| Arc::new(self.solid.chunk(middle, 12.0 * depth)))
            })
            .clone()
    }

    /// Is a point more than `need` mm deep that can be farther from `p` by these steps together, each to either side, and by `bend` any way? And if
    /// nobody knows, how clearly it is at `p` itself, with nothing at all below zero, and which of the steps costs the most, or `N` for `bend`.
    pub fn held<const N: usize>(&self, p: V, need: f64, steps: &[V; N], bend: f64) -> Held {
        // Most of them are nowhere near anything.
        let (depth, off) = self.about_in(p, self.step * 8.0, 1);
        if depth + off <= need {
            return Held::Maybe((depth - need).min(-1e-9), N);
        }
        let (depth, off) = self.about(p);
        let longs = steps.map(long);
        let most = |costs: &[f64; N]| (0..N).fold((bend, N), |best, n| if costs[n] >= best.0 { (costs[n], n) } else { best }).1;
        let all = longs.iter().sum::<f64>() + bend;
        if depth - off - need > all {
            return Held::Yes;
        }
        if depth + off <= need {
            return Held::Maybe((depth - need).min(-1e-9), N);
        }
        // Too near to call from what was looked up.
        let depth = if off > 0.1 * all || depth - off <= need { self.solid.depth(p) } else { depth - off };
        let left = depth - need;
        if left > all {
            return Held::Yes;
        }
        // A point that is hardly in something stays hard to tell however small the range gets, so another one is better.
        let some = self.step * 0.3;
        let plain = (left / (all + some), most(&longs));
        if depth <= need.max(0.0) {
            return Held::Maybe(plain.0, plain.1);
        }
        let Some(chunk) = self.chunk(p) else { return Held::Maybe(plain.0, plain.1) };
        // Outside of it a ball can still be in it, and how deep is only known by its nearest place.
        let need = need.max(0.0);
        let left = chunk.far - long(sub(p, chunk.at)) - need;
        let mut least = left / (all + some);
        // Of those that could still be passed, the nearest says what to cut.
        let mut close = if left > all { None } else { Some((least, plain.1)) };
        for (way, end) in &chunk.planes {
            let costs = steps.map(|step| dot(step, *way).abs());
            let (left, all) = (end - dot(*way, p) - need, costs.iter().sum::<f64>() + bend);
            let much = left / (all + some);
            least = least.min(much);
            if left <= all && close.is_none_or(|(other, _)| much < other) {
                close = Some((much, most(&costs)));
            }
        }
        let Some((_, side)) = close else { return Held::Yes };
        if least > plain.0 { Held::Maybe(least, side) } else { Held::Maybe(plain.0, plain.1) }
    }
}

pub enum Held {
    Yes,
    Maybe(f64, usize),
}

/// A part of what stands there that bulges nowhere inward: all that is behind these planes and not farther from `at` than `far`.
struct Chunk {
    at: V,
    far: f64,
    planes: Vec<(V, f64)>,
}

impl Solid {
    /// The one round this point in it. The nearest place of the surface gives the first plane, the nearest before that plane the next one, and so on.
    fn chunk(&self, at: V, far: f64) -> Chunk {
        let mut out = Chunk { at, far, planes: Vec::new() };
        // Boxes of the tree, and triangles after all of those, the nearest first. Each is looked at once, and not at all behind a plane.
        let boxes = self.nodes.len();
        let mut todo = BinaryHeap::from([std::cmp::Reverse((Order(0.0), 0usize))]);
        while let Some(std::cmp::Reverse((Order(off), n))) = todo.pop() {
            if off >= far * far {
                break;
            }
            if n >= boxes {
                let t = &self.triangles[n - boxes];
                if off <= 0.0 || out.planes.iter().any(|(way, end)| t.iter().all(|p| dot(*way, *p) >= end - 1e-6)) {
                    continue;
                }
                if out.planes.len() == PLANES {
                    out.far = off.sqrt();
                    break;
                }
                let q = point_on(at, t);
                let way = by(sub(q, at), 1.0 / off.sqrt());
                out.planes.push((way, dot(way, q)));
                continue;
            }
            let node = &self.nodes[n];
            let beyond = |(way, end): &(V, f64)| {
                (0..3).map(|k| way[k] * if way[k] > 0.0 { node.low[k] } else { node.high[k] }).sum::<f64>() >= end - 1e-6
            };
            if out.planes.iter().any(beyond) {
                continue;
            }
            if node.many > 0 {
                for t in node.right as usize..(node.right + node.many) as usize {
                    todo.push(std::cmp::Reverse((Order(to_triangle(at, &self.triangles[t])), boxes + t)));
                }
            } else {
                for part in [n + 1, node.right as usize] {
                    todo.push(std::cmp::Reverse((Order(to_box(at, &self.nodes[part])), part)));
                }
            }
        }
        out
    }
}
