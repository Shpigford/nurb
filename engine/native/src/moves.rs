//! How far a shape gets on a straight move before it meets another one. Every two triangles are asked when they first touch, so nothing thin is
//! jumped over, and it takes no longer for a large thing than for a small one.
//!
//! What is pressed a little into something, or slides along it, is asked with both of them a little smaller: `shrunk`.

use std::sync::atomic::Ordering::Relaxed;

use crate::apart::Place;
use crate::hands;
use crate::solid::{Node, Solid, V, add, by, cross, dot, long, places, sub};

/// A move: which way it goes, one long, and how far.
#[derive(Clone, Copy)]
pub struct Move {
    pub way: V,
    pub far: f64,
}

/// How far the piece gets on each of them, where each of these places has as many of them as the others, one place after the other: all of `far` when it meets nothing. 0 when it meets something where it starts.
pub fn slides(piece: &Solid, stands: &[&Solid], from: &[Place], moves: &[Move], whole: bool, out: &mut [u8]) {
    let size = moves.len() * stands.iter().map(|one| piece.triangles.len().min(one.triangles.len())).sum::<usize>() * 4;
    let each = (moves.len() / from.len().max(1)).max(1);
    let drawn: Vec<bool> = from.iter().map(|from| stands.iter().any(|one| starts_in(piece, one, from))).collect();
    hands::share(moves.iter().enumerate().zip(out.chunks_exact_mut(8)), size, |((n, go), out)| {
        let (place, from) = (n / each, &from[n / each]);
        if drawn[place] {
            out.copy_from_slice(&0f64.to_ne_bytes());
            return;
        }
        // What was in the way of this move from the last place mostly is again, and when only all of the way counts, that is all there is to know.
        let last = piece.lately.get(n % each).filter(|_| whole);
        if let Some((one, i, j)) = last.and_then(|last| pair(last.load(Relaxed), piece, stands)) {
            let (t, u) = (&piece.triangles[i], &stands[one].triangles[j]);
            if first(&t.map(|p| from.of(p)), u, go.way, go.far).is_some() {
                out.copy_from_slice(&0f64.to_ne_bytes());
                return;
            }
        }
        // What it comes to first is asked first, and then the others are soon out of the question.
        let mut order: Vec<(f64, usize)> = match piece.nodes.first() {
            Some(root) => stands
                .iter()
                .enumerate()
                .filter(|(_, one)| !one.nodes.is_empty())
                .map(|(n, one)| (meets(&from.round(root), &one.nodes[0], go, go.far), n))
                .collect(),
            None => Vec::new(),
        };
        order.sort_by(|a, b| a.0.total_cmp(&b.0));
        let mut best = go.far;
        for (at, one) in order {
            if at >= best {
                break;
            }
            let met = |i: usize, j: usize| {
                if let Some(last) = last.filter(|_| one < 1 << 16 && i < 1 << 24 && j < 1 << 24) {
                    last.store((one as u64) << 48 | (i as u64) << 24 | j as u64, Relaxed);
                }
            };
            best = slide(piece, stands[one], from, &Move { far: best, ..*go }, whole, met);
        }
        out.copy_from_slice(&best.to_ne_bytes());
    });
}

/// (which of what stands there, a triangle of the piece, one of that)
fn pair(name: u64, piece: &Solid, stands: &[&Solid]) -> Option<(usize, usize, usize)> {
    let (one, i, j) = ((name >> 48) as usize, (name >> 24 & 0xff_ffff) as usize, (name & 0xff_ffff) as usize);
    // It can be from another question, where something else stood there.
    (i < piece.triangles.len() && stands.get(one).is_some_and(|one| j < one.triangles.len())).then_some((one, i, j))
}

/// Is one of them in the other, where it starts?
fn starts_in(piece: &Solid, stands: &Solid, from: &Place) -> bool {
    let back = from.back();
    piece.parts.iter().any(|p| stands.inside(from.of(*p))) || stands.parts.iter().any(|p| piece.inside(back.of(*p)))
}

fn slide(piece: &Solid, stands: &Solid, from: &Place, go: &Move, whole: bool, met: impl Fn(usize, usize)) -> f64 {
    let mut best = go.far;
    // (when they meet, one and the box round it where it stands, the other)
    let mut todo = vec![(0.0, 0u32, from.round(&piece.nodes[0]), 0u32)];
    while let Some((at, i, here, j)) = todo.pop() {
        if at >= best {
            continue;
        }
        let (one, other) = (&piece.nodes[i as usize], &stands.nodes[j as usize]);
        if one.many > 0 && other.many > 0 {
            for i in one.right as usize..(one.right + one.many) as usize {
                let t = piece.triangles[i].map(|p| from.of(p));
                for j in other.right as usize..(other.right + other.many) as usize {
                    if let Some(at) = first(&t, &stands.triangles[j], go.way, best) {
                        if whole {
                            met(i, j);
                            return 0.0;
                        }
                        best = at;
                    }
                }
            }
            continue;
        }
        let size = |node: &Node| long(sub(node.high, node.low));
        let parts = if other.many > 0 || one.many == 0 && size(one) >= size(other) {
            [i + 1, one.right].map(|i| (i, from.round(&piece.nodes[i as usize]), j))
        } else {
            [j + 1, other.right].map(|j| (i, here, j))
        };
        let [a, b] = parts.map(|(i, here, j)| (meets(&here, &stands.nodes[j as usize], go, best), i, here, j));
        // What it comes to first is looked at first.
        for one in if a.0 < b.0 { [b, a] } else { [a, b] } {
            if one.0 < best {
                todo.push(one);
            }
        }
    }
    best
}

/// When a box first meets another one on this move, or infinity.
#[inline(always)]
fn meets(one: &Node, other: &Node, go: &Move, far: f64) -> f64 {
    let (mut from, mut to) = (0f64, far);
    for k in 0..3 {
        let (low, high) = (other.low[k] - one.high[k] - 1e-9, other.high[k] - one.low[k] + 1e-9);
        if go.way[k].abs() < 1e-12 {
            if low > 0.0 || high < 0.0 {
                return f64::INFINITY;
            }
            continue;
        }
        let (a, b) = (low / go.way[k], high / go.way[k]);
        (from, to) = (from.max(a.min(b)), to.min(a.max(b)));
    }
    if from <= to { from } else { f64::INFINITY }
}

/// When a triangle that goes this way first touches another one, if that is before `far`.
fn first(t: &[V; 3], u: &[V; 3], way: V, far: f64) -> Option<f64> {
    let mut best = far;
    let mut found = false;
    let mut take = |at: Option<f64>| {
        if let Some(at) = at.filter(|at| *at >= 0.0 && *at < best) {
            (best, found) = (at, true);
        }
    };
    for k in 0..3 {
        take(hits(t[k], way, u));
        take(hits(u[k], by(way, -1.0), t));
        for j in 0..3 {
            take(pass(t[k], t[(k + 1) % 3], u[j], u[(j + 1) % 3], way));
        }
    }
    found.then_some(best)
}

/// How far it is from `p` along `way` to this triangle.
#[inline(always)]
fn hits(p: V, way: V, t: &[V; 3]) -> Option<f64> {
    let (ab, ac, ap) = (sub(t[1], t[0]), sub(t[2], t[0]), sub(p, t[0]));
    let side = cross(way, ac);
    let flat = dot(ab, side);
    // Along the triangle it is one of its sides that is met.
    if flat.abs() < 1e-12 * long(ab) * long(ac) {
        return None;
    }
    let u = dot(ap, side) / flat;
    if !(0.0..=1.0).contains(&u) {
        return None;
    }
    let turned = cross(ap, ab);
    let v = dot(way, turned) / flat;
    if v < 0.0 || u + v > 1.0 {
        return None;
    }
    Some(dot(ac, turned) / flat)
}

/// When the side from `p` to `q`, which goes this way, meets the one from `r` to `s`.
#[inline(always)]
fn pass(p: V, q: V, r: V, s: V, way: V) -> Option<f64> {
    let (d, e, off) = (sub(q, p), sub(s, r), sub(r, p));
    // p + d x + way t = r + e y
    let across = cross(d, e);
    let flat = -dot(way, across);
    if flat.abs() < 1e-12 * long(d) * long(e) {
        return None;
    }
    let x = -dot(cross(off, e), way) / flat;
    if !(0.0..=1.0).contains(&x) {
        return None;
    }
    let y = -dot(cross(off, d), way) / flat;
    if !(0.0..=1.0).contains(&y) {
        return None;
    }
    Some(-dot(off, across) / flat)
}

/// A shape with every side moved in by this much. What is thinner than a few times that is moved less, so that nothing turns inside out.
pub fn shrunk(points: &[V], faces: &[[u32; 3]], much: f64) -> Solid {
    let name = places(points);
    let (whole, order, parts) = Solid::made(points, faces, &name);
    let mut looks: Vec<Vec<V>> = vec![Vec::new(); points.len()];
    for face in faces {
        let t = face.map(|n| points[n as usize]);
        let across = cross(sub(t[1], t[0]), sub(t[2], t[0]));
        let size = long(across);
        if size < 1e-12 {
            continue;
        }
        let way = by(across, 1.0 / size);
        for n in face {
            let its = &mut looks[name[*n as usize] as usize];
            if its.iter().all(|other| dot(*other, way) < 1.0 - 1e-9) {
                its.push(way);
            }
        }
    }
    let mut moved = points.to_vec();
    const MANY: usize = 64;
    hands::share(moved.chunks_mut(MANY).enumerate(), points.len() * 200, |(k, some)| {
        for (n, p) in some.iter_mut().enumerate() {
            *p = inward(&whole, *p, &looks[name[k * MANY + n] as usize], much);
        }
    });
    whole.moved(&moved, faces, &order, &parts)
}

/// Where a corner with sides that look these ways goes.
fn inward(whole: &Solid, p: V, its: &[V], much: f64) -> V {
    // The shortest step that is in by 1 from each of its sides: pushed off one after the other until all are content.
    let mut step = [0.0; 3];
    for _ in 0..60 {
        let mut worst = 0f64;
        for way in its {
            let left = dot(*way, step) + 1.0;
            if left > 0.0 {
                step = sub(step, by(*way, left));
                worst = worst.max(left);
            }
        }
        if worst < 1e-3 {
            break;
        }
    }
    let far = long(step);
    if far < 1e-9 {
        return p;
    }
    // A corner that is sharper than this goes only so far.
    let step = by(step, 1f64.min(3.0 / far));
    let mut share = much;
    // Only whether it is that deep is asked, so nothing farther is looked at.
    while share > much / 20.0 && whole.depth_within(add(p, by(step, share)), 0.3 * share) < 0.3 * share {
        share /= 2.0;
    }
    add(p, by(step, share))
}
