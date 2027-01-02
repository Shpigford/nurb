//! Is it proven that a piece can never leave what stands round it, however it is turned and moved?
//!
//! Three reasons, each of them enough, and all of them with less than the piece: with balls that lie inside it, so that a yes is a proof for
//! these shapes. A no says only that nobody knows.
//!
//! - Its largest ball can't get out. Where the middle `c` of the piece can be is then a closed room.
//! - A hole is too small for it. Whoever goes through a hole passes a flat plane across it, and the middle of a disc in the piece is somewhere on that plane. Then
//!   one diameter of the disc lies in the plane. When that is in something wherever `c` is in the hole and whichever way it points, nothing gets through.
//! - It sits tight. However it moves, at some moment it's the first time that it is moved or turned by more than a little. When it is in something in
//!   each of those places, it never comes that far.
//!
//! Whether that is so for a whole range of places at once is said by how far a ball can be from where it is in the middle of the range. Otherwise the range is cut in two.

use crate::solid::{Solid, V, add, by, cross, dot, long, sub, to_box, to_triangle};
use std::cell::{Cell, RefCell};
use std::collections::{BinaryHeap, HashMap, VecDeque};
use std::hash::BuildHasherDefault;
use std::rc::Rc;
use std::sync::Mutex;

const SPOTS: usize = 800; // places on the surface where a ball is looked for
const BALLS: usize = 160; // that are kept
const PLANES: usize = 12; // of a part of what stands there
const DEEP: u8 = 40; // times that a range is cut in two
const MANY: usize = 20_000; // ranges that one plane may take

/// Balls all round a circle, `z` along its axis.
#[derive(Clone, Copy)]
struct Ring {
    z: f64,
    r: f64,
    ball: f64,
}

#[derive(Clone, Copy)]
pub struct Ball {
    pub at: V,
    pub r: f64,
}

/// The largest balls that fit into a shape and touch it at many places all over it.
pub fn balls(piece: &Solid, gives: f64) -> Vec<Ball> {
    let sizes: Vec<f64> = piece.triangles.iter().map(|t| long(cross(sub(t[1], t[0]), sub(t[2], t[0]))) / 2.0).collect();
    let all: f64 = sizes.iter().sum();
    let (low, high) = piece.ends();
    let whole = long(sub(high, low));
    let mut found: Vec<Ball> = Vec::new();
    let mut add_from = |t: &[V; 3], at: V| {
        let across = cross(sub(t[1], t[0]), sub(t[2], t[0]));
        let size = long(across);
        if size < 1e-12 {
            return;
        }
        let inward = by(across, -1.0 / size);
        // The ball that touches here shrinks until nothing else of the surface is in it.
        let mut r = whole;
        for _ in 0..30 {
            let middle = add(at, by(inward, r));
            let Some(q) = piece.nearest_point(middle, r * 0.99) else { break };
            let off = sub(q, at);
            let along = dot(off, inward);
            if along <= 1e-12 {
                r = 0.0;
                break;
            }
            let smaller = dot(off, off) / (2.0 * along);
            if smaller >= r * 0.99 {
                break;
            }
            r = smaller;
        }
        if r > 1e-3 && r < whole {
            // And a smaller one in it, right under the surface: how far that is in something says more about a side or a corner.
            for r in [Some(r), (r > 1.2 * gives).then_some(gives)].into_iter().flatten() {
                let middle = add(at, by(inward, r));
                let depth = piece.depth(middle);
                if depth > 1e-3 {
                    found.push(Ball { at: middle, r: depth.min(r) });
                }
            }
        }
    };
    // Spread over the surface by size, but some on each side, and beside each corner of it.
    let (mut sum, mut next) = (0.0, 0.5);
    let step = all / SPOTS as f64;
    let fair = SPOTS / 2 / piece.triangles.len().max(1);
    let mut n = 0u32;
    for (t, size) in piece.triangles.iter().zip(&sizes) {
        sum += size;
        let mut here = 0;
        while next * step < sum || here < fair {
            if next * step < sum {
                next += 1.0;
            }
            (n, here) = (n + 1, here + 1);
            let (mut u, mut v) = ((n as f64 * 0.754877666246693).fract(), (n as f64 * 0.569840290998053).fract());
            if u + v > 1.0 {
                (u, v) = (1.0 - u, 1.0 - v);
            }
            add_from(t, add(t[0], add(by(sub(t[1], t[0]), u), by(sub(t[2], t[0]), v))));
        }
    }
    let every = piece.triangles.len() / 150 + 1;
    for t in piece.triangles.iter().step_by(every) {
        let middle = by(add(add(t[0], t[1]), t[2]), 1.0 / 3.0);
        for p in t {
            for share in [0.02, 0.1, 0.3] {
                add_from(t, add(*p, by(sub(middle, *p), share)));
            }
        }
    }
    for t in piece.triangles.iter().step_by(every) {
        let across = cross(sub(t[1], t[0]), sub(t[2], t[0]));
        let middle = add(by(add(add(t[0], t[1]), t[2]), 1.0 / 3.0), by(across, -0.01 * whole / long(across).max(1e-9)));
        for p in t {
            // From a corner inward, away from each side it is too near to, until a ball of this size fits.
            let mut at = add(*p, by(sub(middle, *p), 0.02));
            for _ in 0..30 {
                let Some(q) = piece.nearest_point(at, gives) else { break };
                let off = sub(at, q);
                let far = long(off);
                if far < 1e-9 {
                    break;
                }
                at = add(at, by(off, (gives - far) * 1.02 / far));
            }
            let depth = piece.depth(at);
            if depth > 0.3 * gives {
                found.push(Ball { at, r: depth.min(gives) });
            }
        }
    }
    // The largest, and then always the one that reaches farthest out of those that are kept.
    let mut kept: Vec<Ball> = Vec::new();
    let Some(mut pick) = (0..found.len()).max_by(|a, b| found[*a].r.total_cmp(&found[*b].r).then(b.cmp(a))) else { return kept };
    // A tiny one would have to be as deep in something as the piece itself.
    let worth = 0.5 * gives.min(found[pick].r);
    let mut out: Vec<f64> = found.iter().map(|b| if b.r < worth { f64::NEG_INFINITY } else { f64::INFINITY }).collect();
    for _ in 0..BALLS {
        let ball = Ball { at: found[pick].at, r: found[pick].r };
        for (out, one) in out.iter_mut().zip(&found) {
            *out = out.min(long(sub(one.at, ball.at)) + one.r - ball.r);
        }
        kept.push(ball);
        let Some(next) = (0..found.len()).max_by(|a, b| out[*a].total_cmp(&out[*b]).then(b.cmp(a))) else { break };
        if out[next] < 1e-3 * whole {
            break;
        }
        pick = next;
    }
    kept
}

/// How deep any point is in what stands there, looked up where that will do.
pub struct Field<'a> {
    solid: &'a Solid,
    step: f64,
    known: Vec<Cell<(i64, f32)>>,
    chunks: RefCell<HashMap<[i32; 3], Option<Rc<Chunk>>, BuildHasherDefault<Quick>>>,
}

const KNOWN: usize = 1 << 18;

impl<'a> Field<'a> {
    pub fn new(solid: &'a Solid, step: f64) -> Field<'a> {
        Field { solid, step, known: vec![Cell::new((i64::MIN, 0.0)); KNOWN], chunks: RefCell::default() }
    }

    /// The depth at `p` and how much that may be off.
    #[inline]
    fn about(&self, p: V) -> (f64, f64) {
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
            middle = self.solid.depth(n.map(|n| (n as f64 + 0.5) * step)) as f32;
            cell.set((name, middle));
        }
        (middle as f64, off.sqrt() + 1e-5)
    }

    fn depth(&self, p: V) -> f64 {
        self.solid.depth(p)
    }

    /// The part of it round this place.
    fn chunk(&self, p: V) -> Option<Rc<Chunk>> {
        let step = self.step * 2.0;
        let name = p.map(|x| (x / step).floor() as i32);
        let mut chunks = self.chunks.borrow_mut();
        chunks
            .entry(name)
            .or_insert_with(|| {
                let middle = name.map(|n| (n as f64 + 0.5) * step);
                let depth = self.solid.depth(middle);
                (depth > step * 0.2).then(|| Rc::new(self.solid.chunk(middle, 12.0 * depth)))
            })
            .clone()
    }

    /// Is a point more than `need` mm deep that can be farther from `p` by these steps together, each to either side, and by `bend` any way? And if
    /// nobody knows, how clearly it is at `p` itself, with nothing at all below zero, and which of the steps costs the most, or `N` for `bend`.
    fn held<const N: usize>(&self, p: V, need: f64, steps: &[V; N], bend: f64) -> Held {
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

enum Held {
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
            let beyond = |(way, end): &(V, f64)| (0..3).map(|k| way[k] * if way[k] > 0.0 { node.low[k] } else { node.high[k] }).sum::<f64>() >= end - 1e-6;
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

/// The rows of a turn that brings the third axis to `n`.
fn axes_rows(n: V) -> [V; 3] {
    let least = if n[0].abs() <= n[1].abs() && n[0].abs() <= n[2].abs() { 0 } else if n[1].abs() <= n[2].abs() { 1 } else { 2 };
    let mut other = [0.0; 3];
    other[least] = 1.0;
    let a = cross(n, other);
    let a = by(a, 1.0 / long(a));
    let b = cross(n, a);
    [0, 1, 2].map(|k| [a[k], b[k], n[k]])
}

#[inline(always)]
fn turned(rows: &[V; 3], p: V) -> V {
    [dot(rows[0], p), dot(rows[1], p), dot(rows[2], p)]
}

/// The directions round a circle, by halving right angles.
fn circle(many: usize) -> Vec<[f64; 2]> {
    // 24 and 64 and so on are all reached from a twelfth or an eighth by halving.
    let mut out: Vec<[f64; 2]> = if many % 3 == 0 {
        let h = 3f64.sqrt() / 2.0;
        vec![[1.0, 0.0], [0.5, h], [-0.5, h], [-1.0, 0.0], [-0.5, -h], [0.5, -h]]
    } else {
        vec![[1.0, 0.0], [0.0, 1.0], [-1.0, 0.0], [0.0, -1.0]]
    };
    while out.len() < many {
        out = (0..out.len())
            .flat_map(|n| {
                let (a, b) = (out[n], out[(n + 1) % out.len()]);
                let m = [a[0] + b[0], a[1] + b[1]];
                let long = (m[0] * m[0] + m[1] * m[1]).sqrt();
                [a, [m[0] / long, m[1] / long]]
            })
            .collect();
    }
    out
}

/// The ball that fits in the piece all round a circle, or 0 when it is smaller than `enough`: `at` is its middle and two arrows to it. Between two
/// points that were asked it is less by a quarter of what it is there at the most.
fn around(piece: &Solid, round: &[[f64; 2]], at: [V; 3], enough: f64) -> f64 {
    let depth = |w: [f64; 2]| piece.depth(add(at[0], add(by(at[1], w[0]), by(at[2], w[1]))));
    let (many, r) = (round.len(), long(at[1]));
    let mut low = f64::INFINITY;
    let mut all: Vec<f64> = Vec::with_capacity(many);
    for w in round {
        all.push(depth(*w));
        low = low.min(all[all.len() - 1]);
        if low <= enough {
            return 0.0;
        }
    }
    let mut todo: Vec<_> = (0..many).map(|n| (round[n], all[n], round[(n + 1) % many], all[(n + 1) % many])).collect();
    while let Some((u, du, w, dw)) = todo.pop() {
        let apart = r * ((u[0] - w[0]) * (u[0] - w[0]) + (u[1] - w[1]) * (u[1] - w[1])).sqrt() * 1.001;
        if (du + dw - apart) / 2.0 >= low * 0.75 {
            continue;
        }
        let m = [u[0] + w[0], u[1] + w[1]];
        let long = (m[0] * m[0] + m[1] * m[1]).sqrt();
        let m = [m[0] / long, m[1] / long];
        let dm = depth(m);
        low = low.min(dm);
        if low <= enough {
            return 0.0;
        }
        todo.extend([(u, du, m, dm), (m, dm, w, dw)]);
    }
    low * 0.75
}

/// The widest disc round this axis, as rings from its edge to its middle.
fn disc(piece: &Solid, c: V, axis: V, core: f64) -> Vec<Ring> {
    let rows = axes_rows(axis);
    let (a, b) = ([rows[0][0], rows[1][0], rows[2][0]], [rows[0][1], rows[1][1], rows[2][1]]);
    let (low, high) = piece.ends();
    let round = circle(32);
    let ball = |r: f64| around(piece, &round, [c, by(a, r), by(b, r)], 0.2 * core);
    let (mut inner, mut outer) = (0.0, long(sub(high, low)));
    while outer - inner > 0.1 * core {
        let r = (inner + outer) / 2.0;
        if ball(r) > 0.0 { inner = r } else { outer = r }
    }
    let mut out: Vec<Ring> = Vec::new();
    for back in [0.0, 0.5 * core, core, 2.0 * core, 0.1 * inner, 0.2 * inner, 0.3 * inner, 0.45 * inner, 0.6 * inner, 0.8 * inner] {
        let r = inner - back;
        if r > 0.0 {
            let ball = ball(r);
            if ball > 0.0 {
                out.push(Ring { z: 0.0, r, ball });
            }
        }
    }
    out.push(Ring { z: 0.0, r: 0.0, ball: core });
    out
}

/// The round body round this axis through `c` that lies in the piece, as rings round it.
fn round(piece: &Solid, c: V, axis: V) -> Vec<Ring> {
    let rows = axes_rows(axis);
    let way = |k: usize| [rows[0][k], rows[1][k], rows[2][k]];
    let (a, b) = (way(0), way(1));
    let mut ends = [0f64; 2];
    let mut reach = 0f64;
    for p in piece.triangles.iter().flatten() {
        let off = sub(*p, c);
        let z = dot(off, axis);
        ends = [ends[0].min(z), ends[1].max(z)];
        reach = reach.max(dot(off, off) - z * z);
    }
    let reach = reach.sqrt();
    let round = circle(64);
    let least = |z: f64, r: f64, enough: f64| around(piece, &round, [add(c, by(axis, z)), by(a, r), by(b, r)], enough);
    let mut rings: Vec<(f64, f64, f64)> = Vec::new();
    for n in 0..13 {
        let z = ends[0] + (ends[1] - ends[0]) * (n as f64 + 0.5) / 13.0;
        let here = piece.depth(add(c, by(axis, z)));
        if here <= 0.0 {
            continue;
        }
        rings.push((z, 0.0, here));
        // The widest one, and one halfway.
        let (mut low, mut high, mut found) = (0.0, reach, 0.0);
        for _ in 0..7 {
            let r = (low + high) / 2.0;
            let d = least(z, r, 0.25 * here);
            if d > 0.0 { (low, found) = (r, d) } else { high = r }
            if d > 0.0 {
                rings.push((z, r, d));
            }
        }
        // As far out as its edge, a ring has hardly any ball left, and a little further in it has.
        for back in [0.5, 1.0] {
            let r = low - back * here;
            if r > 0.0 && found > 0.0 {
                let d = least(z, r, 0.25 * here);
                if d > 0.0 {
                    rings.push((z, r, d));
                }
            }
        }
    }
    rings.iter().map(|(z, r, ball)| Ring { z: *z, r: *r, ball: *ball }).collect()
}

fn own_middle(piece: &Solid) -> V {
    let (mut sum, mut all) = ([0.0; 3], 0.0);
    let from = piece.ends().0;
    for t in &piece.triangles {
        let p = t.map(|p| sub(p, from));
        let six = dot(p[0], cross(p[1], p[2]));
        all += six;
        sum = add(sum, by(add(add(p[0], p[1]), p[2]), six / 4.0));
    }
    if all > 0.0 { add(from, by(sum, 1.0 / all)) } else { from }
}

/// The axes that the piece is longest and thinnest along.
fn own_axes(piece: &Solid, c: V) -> [V; 3] {
    let mut m = [[0.0; 3]; 3];
    for t in &piece.triangles {
        let p = t.map(|p| sub(p, c));
        let six = dot(p[0], cross(p[1], p[2]));
        let sum = add(add(p[0], p[1]), p[2]);
        for i in 0..3 {
            for j in 0..3 {
                m[i][j] += six * (sum[i] * sum[j] + p[0][i] * p[0][j] + p[1][i] * p[1][j] + p[2][i] * p[2][j]) / 120.0;
            }
        }
    }
    // Jacobi's way: turn the largest number beside the diagonal away, until none is left.
    let mut v = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]];
    for _ in 0..40 {
        let (i, j) = [(0, 1), (0, 2), (1, 2)].into_iter().max_by(|a, b| m[a.0][a.1].abs().total_cmp(&m[b.0][b.1].abs())).unwrap_or((0, 1));
        if m[i][j].abs() <= 1e-12 * (m[0][0].abs() + m[1][1].abs() + m[2][2].abs()) {
            break;
        }
        let d = (m[j][j] - m[i][i]) / (2.0 * m[i][j]);
        let t = if d >= 0.0 { 1.0 } else { -1.0 } / (d.abs() + (d * d + 1.0).sqrt());
        let co = 1.0 / (t * t + 1.0).sqrt();
        let si = t * co;
        for row in &mut m {
            (row[i], row[j]) = (co * row[i] - si * row[j], si * row[i] + co * row[j]);
        }
        for k in 0..3 {
            (m[i][k], m[j][k]) = (co * m[i][k] - si * m[j][k], si * m[i][k] + co * m[j][k]);
        }
        for row in &mut v {
            (row[i], row[j]) = (co * row[i] - si * row[j], si * row[i] + co * row[j]);
        }
    }
    let mut order = [0, 1, 2];
    order.sort_by(|a, b| m[*a][*a].total_cmp(&m[*b][*b]));
    order.map(|k| {
        let one = [v[0][k], v[1][k], v[2][k]];
        by(one, 1.0 / long(one))
    })
}

/// A part of a flat plane that nothing gets through: squares of it.
struct Curtain {
    side: usize,
    at: f64,
    from: [f64; 2], // the corner of square 0, 0
    step: f64,
    shut: HashMap<[i32; 2], bool, BuildHasherDefault<Quick>>,
}

/// The two sides that a plane across this one has.
fn across(side: usize) -> [usize; 2] {
    [(side + 1) % 3, (side + 2) % 3]
}

impl Curtain {
    /// Does all of this lie in squares that are shut, or where `c` can't be anyway?
    fn shuts(&self, low: V, high: V, core: f64, field: &Field) -> bool {
        let [i, j] = across(self.side);
        let ends = |k: usize, n: usize| (((low[k] - self.from[n]) / self.step + 1e-9).floor() as i32, ((high[k] - self.from[n]) / self.step - 1e-9).floor() as i32);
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

struct Ask<'a> {
    field: Field<'a>,
    gives: f64,
    looked: usize,
}

impl Ask<'_> {
    /// Is a diameter of these rings in something, with their middle anywhere in this square of a plane and whichever way it points?
    fn spanned(&mut self, middle: V, side: usize, half: f64, rings: &[Ring]) -> bool {
        let [i, j] = across(side);
        let way = |w: [f64; 2]| {
            let mut out = [0.0; 3];
            (out[i], out[j]) = (w[0], w[1]);
            out
        };
        let eight = circle(8);
        // Half a turn is all there is. Each range: the middle of its place, its half sides, the two ends of where it points.
        let mut todo: Vec<(V, [f64; 2], [f64; 2], [f64; 2], u8)> = (0..4).map(|n| (middle, [half; 2], eight[n], eight[n + 1], 0)).collect();
        while let Some((c, size, a, b, level)) = todo.pop() {
            self.looked += 1;
            let m = [a[0] + b[0], a[1] + b[1]];
            let long_ = (m[0] * m[0] + m[1] * m[1]).sqrt();
            let m = [m[0] / long_, m[1] / long_];
            // Half the angle between the ends, or a little more.
            let angle = ((m[0] - a[0]) * (m[0] - a[0]) + (m[1] - a[1]) * (m[1] - a[1])).sqrt() * 1.03;
            let (to, beside) = (way(m), way([-m[1], m[0]]));
            let (u, v) = (way([size[0], 0.0]), way([0.0, size[1]]));
            let mut best = (f64::NEG_INFINITY, 0);
            let mut yes = false;
            'rings: for ring in rings {
                for r in [ring.r, -ring.r] {
                    match self.field.held(add(c, by(to, r)), self.gives - ring.ball, &[u, v, by(beside, r * angle), by(to, r * angle * angle / 2.0)], 0.0) {
                        Held::Yes => {
                            yes = true;
                            break 'rings;
                        }
                        Held::Maybe(much, side) => {
                            if much > best.0 {
                                best = (much, side);
                            }
                        }
                    }
                }
            }
            if yes {
                continue;
            }
            if best.0 <= 0.0 || level == DEEP {
                return false;
            }
            match best.1 {
                2.. => todo.extend([(c, size, a, m, level + 1), (c, size, m, b, level + 1)]),
                k => {
                    let mut size = size;
                    size[k] /= 2.0;
                    for off in [-size[k], size[k]] {
                        todo.push((add(c, way(if k == 0 { [off, 0.0] } else { [0.0, off] })), size, a, b, level + 1));
                    }
                }
            }
        }
        true
    }

    /// The squares of a plane that `c` can be in, from this place on, when a diameter is in something in each of them.
    fn curtain(&mut self, from: V, side: usize, step: f64, core: f64, rings: &[Ring]) -> Option<Curtain> {
        let [i, j] = across(side);
        let mut out = Curtain { side, at: from[side], from: [from[i] - step / 2.0, from[j] - step / 2.0], step, shut: HashMap::default() };
        let mut todo = VecDeque::from([[0, 0]]);
        let before = self.looked;
        while let Some(name) = todo.pop_front() {
            if out.shut.contains_key(&name) {
                continue;
            }
            let mut middle = from;
            (middle[i], middle[j]) = (from[i] + name[0] as f64 * step, from[j] + name[1] as f64 * step);
            let mut u = [0.0; 3];
            let mut v = [0.0; 3];
            (u[i], v[j]) = (step / 2.0, step / 2.0);
            if !matches!(self.field.held(middle, core, &[u, v], 0.0), Held::Yes) {
                // `c` itself can be there.
                if self.looked - before > MANY || !self.spanned(middle, side, step / 2.0, rings) {
                    return None;
                }
                todo.extend([[name[0] + 1, name[1]], [name[0] - 1, name[1]], [name[0], name[1] + 1], [name[0], name[1] - 1]]);
            }
            out.shut.insert(name, true);
        }
        Some(out)
    }

    /// Is the piece in something in each place at the edge of these: `c` moved by up to `far` mm along each side, and turned by up to `turn`
    /// about each of its axes? `turn` is the tangent of half the angle. None after `most` ranges. What is round needn't be turned about its own axis, the last one.
    fn tight(&mut self, c: V, own: &[V; 3], round: bool, balls: &[Ball], far: f64, turn: f64, most: usize) -> Option<bool> {
        let sides = if round { 5 } else { 6 };
        let mut lately = [balls[0]; 4];
        let before = self.looked;
        // What looks the most like a way is cut first, so that one that is there is soon found.
        let mut todo: BinaryHeap<Range> = BinaryHeap::new();
        let mut fresh: Vec<([f64; 6], [f64; 6], u8)> = (0..sides * 2)
            .map(|face| {
                let (k, sign) = (face / 2, if face % 2 == 0 { 1.0 } else { -1.0 });
                let (mut at, mut half) = ([0.0; 6], [far, far, far, turn, turn, if round { 0.0 } else { turn }]);
                (at[k], half[k]) = (sign * half[k], 0.0);
                (at, half, 0)
            })
            .collect();
        loop {
            for (at, half, level) in fresh.drain(..) {
                self.looked += 1;
                let t = add(add(by(own[0], at[3]), by(own[1], at[4])), by(own[2], at[5]));
                let size = dot(t, t);
                let rows = turn_of(t);
                let wide = (half[3] * half[3] + half[4] * half[4] + half[5] * half[5]).sqrt();
                // How a little more of each turn moves a point `v`: across `v` by this, and by no more than `bend` besides.
                let least = 1.0 + size - size.sqrt() * wide;
                let spins = [0, 1, 2].map(|n| by(add(own[n], cross(t, own[n])), 2.0 * half[3 + n] / least));
                let angle = 2.0 * wide * (1.0 + size).sqrt() / least;
                let axis = turned(&rows, own[2]);
                let spins = if round { spins.map(|s| sub(s, by(axis, dot(s, axis)))) } else { spins };
                let middle = add(c, [at[0], at[1], at[2]]);
                let ask = |ball: &Ball| {
                    let v = turned(&rows, ball.at);
                    let steps = [[half[0], 0.0, 0.0], [0.0, half[1], 0.0], [0.0, 0.0, half[2]], cross(spins[0], v), cross(spins[1], v), cross(spins[2], v)];
                    self.field.held(add(middle, v), self.gives - ball.r, &steps, angle * angle / 2.0 * long(ball.at))
                };
                if lately.iter().any(|ball| matches!(ask(ball), Held::Yes)) {
                    continue;
                }
                let (mut best, mut yes) = ((f64::NEG_INFINITY, 0), false);
                for ball in balls {
                    match ask(ball) {
                        Held::Yes => {
                            lately.rotate_right(1);
                            lately[0] = *ball;
                            yes = true;
                            break;
                        }
                        Held::Maybe(much, side) => {
                            if much > best.0 {
                                best = (much, side);
                            }
                        }
                    }
                }
                if yes {
                    continue;
                }
                if best.0 <= 0.0 || level == DEEP {
                    return Some(false);
                }
                let side = if best.1 < 6 { best.1 } else { (3..6).fold(3, |best, n| if half[n] > half[best] { n } else { best }) };
                todo.push(Range { much: Order(best.0), at, half, level, side });
            }
            let Some(one) = todo.pop() else { return Some(true) };
            if self.looked - before > most {
                return None;
            }
            let (mut a, mut b, mut half) = (one.at, one.at, one.half);
            half[one.side] /= 2.0;
            a[one.side] -= half[one.side];
            b[one.side] += half[one.side];
            fresh.extend([(a, half, one.level + 1), (b, half, one.level + 1)]);
        }
    }
}

/// Places and turns that the piece can have together, and how clearly it's in something in their middle. The least clear one comes first.
struct Range {
    much: Order,
    at: [f64; 6],
    half: [f64; 6],
    level: u8,
    side: usize,
}
impl PartialEq for Range {
    fn eq(&self, other: &Self) -> bool {
        self.cmp(other).is_eq()
    }
}
impl Eq for Range {}
impl PartialOrd for Range {
    fn partial_cmp(&self, other: &Self) -> Option<std::cmp::Ordering> {
        Some(self.cmp(other))
    }
}
impl Ord for Range {
    fn cmp(&self, other: &Self) -> std::cmp::Ordering {
        other.much.cmp(&self.much).then(other.level.cmp(&self.level))
    }
}

/// The rows of a turn about `t`, which is as long as the tangent of half the angle.
fn turn_of(t: V) -> [V; 3] {
    let w = 1.0 / (1.0 + dot(t, t)).sqrt();
    let [x, y, z] = by(t, w);
    [
        [1.0 - 2.0 * (y * y + z * z), 2.0 * (x * y - w * z), 2.0 * (x * z + w * y)],
        [2.0 * (x * y + w * z), 1.0 - 2.0 * (x * x + z * z), 2.0 * (y * z - w * x)],
        [2.0 * (x * z - w * y), 2.0 * (y * z + w * x), 1.0 - 2.0 * (x * x + y * y)],
    ]
}

#[derive(Clone, Copy, PartialEq, Debug)]
enum State {
    Raw, // nobody has looked at it
    New, // `c` itself is free there, or may be
    Shut,
    Split,
}

#[derive(Clone, Copy)]
struct Cell_ {
    low: V,
    high: V,
    state: State,
    level: u8,
    room: f64,  // how much there is round `c` in its middle
    near: f64,  // how far it is from there to the surface at most
    parts: u32, // its two halves are this one and the next
    told: u8,   // what came out for a piece that starts in it, or 0
}

/// The room round the place where the piece starts, in boxes that are small where it matters.
struct Boxes {
    all: Vec<Cell_>,
    low: V,
    high: V,
    fine: f64,
    core: f64, // how deep `c` itself can't be
    curtains: Vec<Curtain>,
    been: Vec<u32>, // where the last search for a way came by
}

impl Boxes {
    fn middle(&self, n: u32) -> (V, V) {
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
    fn get(&mut self, n: u32, field: &Field) -> State {
        let state = self.all[n as usize].state;
        if state != State::Raw {
            return state;
        }
        let (at, half) = self.middle(n);
        let depth = field.solid.depth_within(at, self.all[n as usize].near);
        let side = if half[0] >= half[1] && half[0] >= half[2] { 0 } else if half[1] >= half[2] { 1 } else { 2 };
        let wide = half[side];
        self.all[n as usize].room = self.core - depth;
        self.all[n as usize].near = depth.abs();
        let level = self.all[n as usize].level;
        let sides = [[half[0], 0.0, 0.0], [0.0, half[1], 0.0], [0.0, 0.0, half[2]]];
        self.all[n as usize].state = if depth - long(half) > self.core || depth > self.core && matches!(field.held(at, self.core, &sides, 0.0), Held::Yes) {
            State::Shut
        } else if level < 9 || wide > (self.core - depth).max(self.fine) {
            self.cut(n, side, at[side]);
            State::Split
        } else {
            State::New
        };
        self.all[n as usize].state
    }

    fn leaf(&mut self, at: V, field: &Field) -> u32 {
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
                        self.curtains.iter().any(|c| c.side == k && c.at == at && c.shuts([0, 1, 2].map(|i| one.low[i].max(me.low[i])), [0, 1, 2].map(|i| one.high[i].min(me.high[i])), self.core, field))
                    });
                    if !shut {
                        out.push(m);
                    }
                }
            }
        }
    }

    /// Cut all boxes that it goes through, and remember it.
    fn hang(&mut self, curtain: Curtain, field: &Field) {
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
        let at = self.middle(n).0;
        (0..3).any(|k| at[k] <= self.low[k] || at[k] >= self.high[k])
    }

    /// The way out with the most room where it is narrowest, from the start, or None when there is none.
    fn way(&mut self, c: V, field: &Field) -> Option<Vec<u32>> {
        loop {
            let (way, loose) = self.widest(c, field)?;
            if loose.is_empty() {
                return Some(way);
            }
            // It leads through boxes that are partly in a wall. Those as deep in one as its deepest are the middle of walls, and smaller ones tell.
            for n in loose {
                let (at, half) = self.middle(n);
                let side = if half[0] >= half[1] && half[0] >= half[2] { 0 } else if half[1] >= half[2] { 1 } else { 2 };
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
                let loose = if way.iter().any(can) { (0..from.len() as u32).filter(|n| from[*n as usize] != u32::MAX && self.all[*n as usize].room < 0.6 * narrow && can(n)).chain(way.iter().copied().filter(can)).collect() } else { vec![] };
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

#[derive(Default)]
struct Quick(u64);
impl std::hash::Hasher for Quick {
    fn finish(&self) -> u64 {
        self.0
    }
    fn write(&mut self, bytes: &[u8]) {
        for b in bytes {
            self.write_u64(*b as u64);
        }
    }
    fn write_u64(&mut self, x: u64) {
        self.0 = (self.0.rotate_left(23) ^ x).wrapping_mul(0x9e37_79b9_7f4a_7c15);
    }
    fn write_i32(&mut self, x: i32) {
        self.write_u64(x as u32 as u64);
    }
    fn write_usize(&mut self, x: usize) {
        self.write_u64(x as u64);
    }
}

/// What stands there as a ball of one size finds it, with what is known of its holes. Alike pieces are asked about it one after the other.
pub struct Hall {
    boxes: Boxes,
    rings: Vec<Ring>, // that the curtains in it are for, none before the first
    step: f64,
}

const SEALED: u8 = 1;
const TOO_SMALL: u8 = 2;
const TIGHT: u8 = 3;
const OPEN: u8 = 4;

impl Hall {
    fn new(stands: &Solid, core: f64, r: f64) -> Hall {
        let (low, high) = stands.ends();
        let middle = by(add(low, high), 0.5);
        let whole = (0..3).map(|k| high[k] - middle[k]).fold(0.0, f64::max) * 1.05;
        // A little off the middle, so that nothing in a design lies just on a side of a box.
        let root = Cell_ { low: middle.map(|c| c - whole * 1.0137), high: middle.map(|c| c + whole * 0.9863), state: State::Raw, level: 0, room: 0.0, near: f64::INFINITY, parts: 0, told: 0 };
        let boxes = Boxes { all: vec![root], low, high, fine: r.max(whole / 40.0), core, curtains: Vec::new(), been: Vec::new() };
        Hall { boxes, rings: Vec::new(), step: whole / 200.0 }
    }

    /// Can it leave with its middle starting at `c`? SEALED or TOO_SMALL when that is out of the question, and OPEN when nobody knows.
    fn leaves(&mut self, c: V, ask: &mut Ask, disc: impl FnOnce() -> Vec<Ring>) -> u8 {
        let start = self.boxes.leaf(c, &ask.field);
        let known = self.boxes.all[start as usize].told;
        if known != 0 {
            return known;
        }
        let told = self.search(c, ask, disc);
        for n in std::mem::take(&mut self.boxes.been) {
            self.boxes.all[n as usize].told = told;
        }
        told
    }

    fn search(&mut self, c: V, ask: &mut Ask, disc: impl FnOnce() -> Vec<Ring>) -> u8 {
        let boxes = &mut self.boxes;
        let Some(mut path) = boxes.way(c, &ask.field) else { return if boxes.curtains.is_empty() { SEALED } else { TOO_SMALL } };
        if self.rings.is_empty() {
            self.rings = disc();
        }
        loop {
            // The narrowest places on the way first. A plane across it there, or a little before or after.
            let mut spots: Vec<(f64, V, usize)> = Vec::new();
            for two in path.windows(2) {
                let ((a, _), (b, _)) = (boxes.middle(two[0]), boxes.middle(two[1]));
                let off = sub(b, a).map(f64::abs);
                let side = if off[0] >= off[1] && off[0] >= off[2] { 0 } else if off[1] >= off[2] { 1 } else { 2 };
                for share in [0.0, 0.25, 0.5, 0.75] {
                    let at = add(a, by(sub(b, a), share));
                    spots.push((-ask.field.depth(at), at, side));
                }
            }
            spots.sort_by(|a, b| a.0.total_cmp(&b.0));
            let narrow = spots.first().map_or(0.0, |s| s.0);
            let found = spots.into_iter().take_while(|s| s.0 < 3.0 * narrow + 0.1).take(60).find_map(|(room, at, side)| ask.curtain(at, side, (room / 2.0).max(self.step), boxes.core, &self.rings));
            let Some(curtain) = found else { return OPEN };
            boxes.hang(curtain, &ask.field);
            match boxes.way(c, &ask.field) {
                Some(next) => path = next,
                None => return TOO_SMALL,
            }
        }
    }

    /// Is it for a ball and a disc like these? What is true for a little less is true for them.
    fn fits(&self, core: f64, r: f64, rings: &mut Option<Vec<Ring>>, disc: impl FnOnce() -> Vec<Ring>) -> bool {
        if core > self.boxes.core || self.boxes.core - core > 0.02 * r {
            return false;
        }
        if self.rings.is_empty() {
            return true;
        }
        let mine = rings.get_or_insert_with(disc);
        self.rings.iter().all(|its| mine.iter().any(|ring| (ring.r - its.r).abs() + its.ball <= ring.ball))
    }
}

/// Whether it is sure that the piece can't get out of what stands there. `gives` is how deep it may be in something, `rigid` the same
/// for one that sits tight, and `most` how many ranges one way to do that may take before it is too close to call. 0 is no, and else why. `halls` are kept with what stands there.
pub fn locked(piece: &Solid, stands: &Solid, halls: &Mutex<Vec<Hall>>, gives: f64, rigid: f64, most: usize) -> (u8, usize) {
    let found = balls(piece, gives);
    let Some(largest) = found.first() else { return (0, 0) };
    // Of the large ones, the one in the middle of everything.
    let middle = own_middle(piece);
    let inner = Ball { at: middle, r: piece.depth(middle) };
    let to = |b: &Ball| long(sub(b.at, middle));
    let c = if inner.r > 0.9 * largest.r { &inner } else { found.iter().filter(|b| b.r > 0.9 * largest.r).min_by(|a, b| to(a).total_cmp(&to(b))).unwrap_or(largest) };
    let (c, r) = (c.at, c.r);
    if r > gives && stands.shut_in(c) {
        return (SEALED, 0);
    }
    let (low, high) = stands.ends();
    let whole = (0..3).map(|k| high[k] - low[k]).fold(0.0, f64::max) * 0.525;
    let mut ask = Ask { field: Field::new(stands, (whole / 100.0).min(r / 2.0).max(whole / 1000.0)), gives, looked: 0 };
    if (0..3).all(|k| c[k] > low[k] && c[k] < high[k]) {
        // The widest disc in it, a hair less so that it will do for the next one like it too.
        let disc = || {
            let widest = own_axes(piece, c).iter().map(|axis| disc(piece, c, *axis, r)).max_by(|a, b| a[0].r.total_cmp(&b[0].r)).unwrap_or_default();
            widest.into_iter().map(|ring| Ring { ball: ring.ball, ..ring }).collect::<Vec<_>>()
        };
        let less = |rings: Vec<Ring>| rings.into_iter().map(|ring| Ring { ball: ring.ball * 0.98, ..ring }).collect::<Vec<_>>();
        // Nobody waits here long, and who panicked in it left nothing half done that matters: it is thrown away.
        let mut halls = halls.lock().unwrap_or_else(|broken| {
            let mut halls = broken.into_inner();
            halls.clear();
            halls
        });
        let mut rings = None;
        let here = match halls.iter().position(|hall| hall.fits(gives - r, r, &mut rings, disc)) {
            Some(n) => n,
            None => {
                if halls.len() == 8 {
                    halls.remove(0);
                }
                halls.push(Hall::new(stands, gives - r * 0.99, r));
                halls.len() - 1
            }
        };
        let told = halls[here].leaves(c, &mut ask, || less(rings.unwrap_or_else(disc)));
        if told != OPEN {
            return (told, ask.looked);
        }
    }
    let found = if rigid < gives { balls(piece, rigid) } else { found };
    let (gives, own) = (rigid, own_axes(piece, c));
    ask.gives = rigid;
    let reach = found.iter().map(|b| long(sub(b.at, c))).fold(0.0, f64::max);
    for (n, last) in [0, 2, 1, 3].into_iter().enumerate() {
        let round_ = n < 3;
        let axes = if round_ { [own[(last + 1) % 3], own[(last + 2) % 3], own[last]] } else { own };
        let balls: Vec<Ball> = if round_ {
            let few = circle(24);
            let rows = axes_rows(axes[2]);
            let mut rings = round(piece, c, axes[2]);
            rings.sort_by(|a, b| (b.r + b.z.abs() + 2.0 * b.ball).total_cmp(&(a.r + a.z.abs() + 2.0 * a.ball)));
            rings.truncate(16);
            rings.iter().flat_map(|ring| few.iter().take(if ring.r == 0.0 { 1 } else { 24 }).map(move |w| Ball { at: turned(&rows, [ring.r * w[0], ring.r * w[1], ring.z]), r: ring.ball })).collect()
        } else {
            found.iter().map(|b| Ball { at: sub(b.at, c), r: b.r }).collect()
        };
        if balls.is_empty() {
            continue;
        }
        let mut far = gives * 1.5;
        let mut hard = Vec::new();
        while far < 0.3 * reach {
            for more in [0.5, 1.0, 2.0] {
                hard.push((far, more * far / reach / 2.0));
            }
            far *= 1.4;
        }
        // Mostly there is soon a way. What is too close to call is asked again, from the widest on, because that is the clearest.
        for many in [most / 10, most] {
            hard.reverse();
            let mut still = Vec::new();
            for (far, turn) in hard {
                match ask.tight(c, &axes, round_, &balls, far, turn, many) {
                    Some(true) => return (TIGHT, ask.looked),
                    Some(false) => {}
                    None => still.push((far, turn)),
                }
            }
            hard = still;
        }
    }
    (0, ask.looked)
}

#[derive(PartialEq)]
struct Order(f64);
impl Eq for Order {}
impl PartialOrd for Order {
    fn partial_cmp(&self, other: &Self) -> Option<std::cmp::Ordering> {
        Some(self.cmp(other))
    }
}
impl Ord for Order {
    fn cmp(&self, other: &Self) -> std::cmp::Ordering {
        self.0.total_cmp(&other.0)
    }
}

impl Solid {
    /// The nearest point of the surface to `p`, or None when it is farther than `cap`.
    fn nearest_point(&self, p: V, cap: f64) -> Option<V> {
        let far = self.nearest(p, cap);
        if far >= cap {
            return None;
        }
        // Once more, for the point itself.
        let mut stack = vec![0u32];
        while let Some(at) = stack.pop() {
            let node = &self.nodes[at as usize];
            if (0..3).any(|k| p[k] + far * 1.000001 + 1e-9 < node.low[k] || p[k] - far * 1.000001 - 1e-9 > node.high[k]) {
                continue;
            }
            if node.many > 0 {
                for t in &self.triangles[node.right as usize..(node.right + node.many) as usize] {
                    if to_triangle(p, t).sqrt() <= far {
                        return Some(point_on(p, t));
                    }
                }
            } else {
                stack.extend([node.right, at + 1]);
            }
        }
        None
    }
}

fn point_on(p: V, t: &[V; 3]) -> V {
    let (ab, ac, ap) = (sub(t[1], t[0]), sub(t[2], t[0]), sub(p, t[0]));
    let across = cross(ab, ac);
    let size = dot(across, across);
    if size > 0.0 {
        let v = dot(cross(ap, ac), across);
        let w = dot(cross(ab, ap), across);
        if v >= 0.0 && w >= 0.0 && v + w <= size {
            return sub(p, by(across, dot(ap, across) / size));
        }
    }
    let mut best = (f64::INFINITY, t[0]);
    for (a, b) in [(t[0], t[1]), (t[1], t[2]), (t[2], t[0])] {
        let along = sub(b, a);
        let size = dot(along, along);
        let on = if size > 0.0 { (dot(sub(p, a), along) / size).clamp(0.0, 1.0) } else { 0.0 };
        let q = add(a, by(along, on));
        let off = sub(p, q);
        if dot(off, off) < best.0 {
            best = (dot(off, off), q);
        }
    }
    best.1
}
