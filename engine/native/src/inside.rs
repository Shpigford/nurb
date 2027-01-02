//! What of a piece is sure to be there however it is turned: balls that lie inside it, and discs and round bodies of such balls.

use std::collections::HashMap;
use std::hash::BuildHasherDefault;

use crate::hands;
use crate::order::Quick;
use crate::solid::{Solid, V, add, by, cross, dot, long, sub};

const SPOTS: usize = 500; // places on the surface where a ball is looked for
const BALLS: usize = 160; // that are kept

/// Balls all round a circle, `z` along its axis.
#[derive(Clone, Copy)]
pub struct Ring {
    pub z: f64,
    pub r: f64,
    pub ball: f64,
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
    let from = |t: &[V; 3], at: V| {
        let mut two = [None; 2];
        let across = cross(sub(t[1], t[0]), sub(t[2], t[0]));
        let size = long(across);
        if size < 1e-12 {
            return two;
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
            for (r, out) in [Some(r), (r > 1.2 * gives).then_some(gives)].into_iter().zip(&mut two) {
                let Some(r) = r else { continue };
                let middle = add(at, by(inward, r));
                let depth = piece.depth(middle);
                if depth > 1e-3 {
                    *out = Some(Ball { at: middle, r: depth.min(r) });
                }
            }
        }
        two
    };
    let mut spots: Vec<(&[V; 3], V)> = Vec::new();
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
            spots.push((t, add(t[0], add(by(sub(t[1], t[0]), u), by(sub(t[2], t[0]), v)))));
        }
    }
    let every = piece.triangles.len() / 150 + 1;
    for t in piece.triangles.iter().step_by(every) {
        let middle = by(add(add(t[0], t[1]), t[2]), 1.0 / 3.0);
        for p in t {
            for share in [0.02, 0.1, 0.3] {
                spots.push((t, add(*p, by(sub(middle, *p), share))));
            }
        }
    }
    let mut each = vec![[None; 2]; spots.len()];
    const TOGETHER: usize = 16;
    hands::share(spots.chunks(TOGETHER).zip(each.chunks_mut(TOGETHER)), spots.len() * 5_000, |(some, out)| {
        for ((t, at), out) in some.iter().zip(out) {
            *out = from(t, *at);
        }
    });
    let mut found: Vec<Ball> = each.into_iter().flatten().flatten().collect();
    for t in piece.triangles.iter().step_by(every * 2) {
        let across = cross(sub(t[1], t[0]), sub(t[2], t[0]));
        let middle = add(by(add(add(t[0], t[1]), t[2]), 1.0 / 3.0), by(across, -0.01 * whole / long(across).max(1e-9)));
        for p in t {
            // From a corner inward, away from each side it is too near to, until a ball of this size fits.
            let mut at = add(*p, by(sub(middle, *p), 0.02));
            for _ in 0..12 {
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

/// The rows of a turn that brings the third axis to `n`.
pub fn axes_rows(n: V) -> [V; 3] {
    let least = if n[0].abs() <= n[1].abs() && n[0].abs() <= n[2].abs() {
        0
    } else if n[1].abs() <= n[2].abs() {
        1
    } else {
        2
    };
    let mut other = [0.0; 3];
    other[least] = 1.0;
    let a = cross(n, other);
    let a = by(a, 1.0 / long(a));
    let b = cross(n, a);
    [0, 1, 2].map(|k| [a[k], b[k], n[k]])
}

#[inline(always)]
pub fn turned(rows: &[V; 3], p: V) -> V {
    [dot(rows[0], p), dot(rows[1], p), dot(rows[2], p)]
}

/// The directions round a circle, by halving right angles.
pub fn circle(many: usize) -> Vec<[f64; 2]> {
    // 24 and 64 and so on are all reached from a twelfth or an eighth by halving.
    let mut out: Vec<[f64; 2]> = if many.is_multiple_of(3) {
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
        let apart = r * ((u[0] - w[0]) * (u[0] - w[0]) + (u[1] - w[1]) * (u[1] - w[1])).sqrt() * 1.002;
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
pub fn disc(piece: &Solid, c: V, axis: V, core: f64) -> Vec<Ring> {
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

/// The round body round this axis through `c` that lies in the piece, as rings round it, without balls smaller than `least`.
pub fn round(piece: &Solid, c: V, axis: V, least: f64) -> Vec<Ring> {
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
    let ball = |z: f64, r: f64, enough: f64| around(piece, &round, [add(c, by(axis, z)), by(a, r), by(b, r)], enough);
    let mut rings: Vec<(f64, f64, f64)> = Vec::new();
    for n in 0..13 {
        let z = ends[0] + (ends[1] - ends[0]) * (n as f64 + 0.5) / 13.0;
        let here = piece.depth(add(c, by(axis, z)));
        if here <= least {
            continue;
        }
        rings.push((z, 0.0, here));
        // The widest one, and one halfway.
        let (mut low, mut high, mut found) = (0.0, reach, 0.0);
        for _ in 0..7 {
            let r = (low + high) / 2.0;
            let d = ball(z, r, (0.25 * here).max(least));
            if d > 0.0 {
                (low, found) = (r, d)
            } else {
                high = r
            }
            if d > 0.0 {
                rings.push((z, r, d));
            }
        }
        // As far out as its edge, a ring has hardly any ball left, and a little further in it has.
        for back in [0.5, 1.0] {
            let r = low - back * here;
            if r > 0.0 && found > 0.0 {
                let d = ball(z, r, (0.25 * here).max(least));
                if d > 0.0 {
                    rings.push((z, r, d));
                }
            }
        }
    }
    rings.iter().map(|(z, r, ball)| Ring { z: *z, r: *r, ball: *ball }).collect()
}

pub fn own_middle(piece: &Solid) -> V {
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

/// The way that most of its surface looks. In a board with things on it that is square to the board, and its own axes aren't.
pub fn flat_axis(piece: &Solid) -> V {
    let mut looks: HashMap<[i32; 3], f64, BuildHasherDefault<Quick>> = HashMap::default();
    let mut most = (0.0, [0.0, 0.0, 1.0]);
    for t in &piece.triangles {
        let across = cross(sub(t[1], t[0]), sub(t[2], t[0]));
        let size = long(across);
        if size < 1e-9 {
            continue;
        }
        let way = by(across, 1.0 / size);
        let sum = looks.entry(way.map(|x| (x * 1000.0).round() as i32)).or_insert(0.0);
        *sum += size;
        if *sum > most.0 {
            most = (*sum, way);
        }
    }
    most.1
}

/// The axes that the piece is longest and thinnest along.
pub fn own_axes(piece: &Solid, c: V) -> [V; 3] {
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
