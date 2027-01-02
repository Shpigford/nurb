//! How far two closed shapes are apart, wherever one of them is moved to.

use crate::hands;
use crate::solid::{Node, Slab, Solid, V, add, by, cross, dot, long, point_on, sub, to_triangle};

/// A turn, row by row, and a move after it.
pub struct Place {
    pub turn: [V; 3],
    pub off: V,
}

impl Place {
    #[inline(always)]
    pub fn of(&self, p: V) -> V {
        [0, 1, 2].map(|k| dot(self.turn[k], p) + self.off[k])
    }

    /// A box round all that is in this one, once it stands there.
    pub fn round(&self, node: &Node) -> Node {
        let (middle, half) = (self.of(by(add(node.low, node.high), 0.5)), by(sub(node.high, node.low), 0.5));
        let wide = self.turn.map(|row| dot(row.map(f64::abs), half));
        Node { low: sub(middle, wide), high: add(middle, wide), ..*node }
    }

    /// The same seen from the other one.
    pub fn back(&self) -> Place {
        let turn = [0, 1, 2].map(|k| [self.turn[0][k], self.turn[1][k], self.turn[2][k]]);
        Place { turn, off: turn.map(|row| -dot(row, self.off)) }
    }
}

/// One question of `all`: two shapes, and where the second stands.
pub type Two<'a> = (&'a Solid, &'a Solid, Place);

/// The answers of `apart` to many questions, as bytes of 64-bit numbers.
pub fn all(asks: &[Two], within: f64, close: f64, touch: f64, out: &mut [u8]) {
    let size = asks.iter().map(|(a, b, _)| a.triangles.len().min(b.triangles.len()) * 4).sum();
    hands::share(asks.iter().zip(out.chunks_exact_mut(8)), size, |((a, b, place), out)| {
        out.copy_from_slice(&apart(a, b, place, within, close, touch).to_ne_bytes());
    });
}

/// How much air there is round a piece at each of these places, `within` at the most and 0 when it meets something.
pub fn gaps(piece: &Solid, stands: &[&Solid], at: &[Place], within: f64, out: &mut [u8]) {
    let size = at.len() * stands.iter().map(|one| piece.triangles.len().min(one.triangles.len()) * 4).sum::<usize>();
    hands::share(at.iter().zip(out.chunks_exact_mut(8)), size, |(place, out)| {
        let mut best = within;
        for one in stands {
            best = apart(one, piece, place, best, 0.0, 0.0);
            if best == 0.0 {
                break;
            }
        }
        out.copy_from_slice(&best.to_ne_bytes());
    });
}

/// The distance of `a` and `b`, which stands at this place seen from `a`, or `within` when it is more. 0 when they meet, also for one inside the
/// other. Between `touch` and `close` nobody needs it exactly, and then it is `touch`, which they have at least.
pub fn apart(a: &Solid, b: &Solid, place: &Place, within: f64, close: f64, touch: f64) -> f64 {
    if a.nodes.is_empty() || b.nodes.is_empty() {
        return within;
    }
    let wide = place.turn.map(|row| row.map(f64::abs));
    let there = |node: &Node| {
        let (middle, half) = (place.of(by(add(node.low, node.high), 0.5)), by(sub(node.high, node.low), 0.5));
        (middle, [0, 1, 2].map(|k| dot(wide[k], half)))
    };
    let between = |node: &Node, (middle, half): &(V, V)| {
        let mut sum = 0.0;
        for k in 0..3 {
            let off = (node.low[k] - middle[k] - half[k]).max(middle[k] - half[k] - node.high[k]).max(0.0);
            sum += off * off;
        }
        sum
    };
    let (mut best, least) = (within * within, touch * touch);
    // Nothing that is farther than this is worth a look.
    let mut enough = best;
    let (a_from_b, b_from_a) = (place, &place.back());
    let root = there(&b.nodes[0]);
    let mut todo = vec![(between(&a.nodes[0], &root), 0u32, 0u32, root)];
    while let Some((off, i, j, here)) = todo.pop() {
        if off >= enough {
            continue;
        }
        let (one, other) = (&a.nodes[i as usize], &b.nodes[j as usize]);
        if split(&a.slabs[i as usize], other, a_from_b, enough) || split(&b.slabs[j as usize], one, b_from_a, enough) {
            continue;
        }
        if one.many > 0 && other.many > 0 {
            for m in other.right as usize..(other.right + other.many) as usize {
                let u = b.triangles[m].map(|p| place.of(p));
                for n in one.right as usize..(one.right + one.many) as usize {
                    let t = &a.triangles[n];
                    if beside(t, &u) >= enough || beyond(t, &u, enough) || beyond(&u, t, enough) {
                        continue;
                    }
                    let far = two(t, &u);
                    if far == 0.0 {
                        return 0.0;
                    }
                    if far < best {
                        (best, enough) = (far, if far < close * close { far.min(least) } else { far });
                    }
                }
            }
            continue;
        }
        // The larger one is opened, and its nearer half is looked at first.
        let size = |node: &Node| long(sub(node.high, node.low));
        let parts = if other.many > 0 || one.many == 0 && size(one) >= size(other) {
            [i + 1, one.right].map(|i| (between(&a.nodes[i as usize], &here), i, j, here))
        } else {
            [j + 1, other.right].map(|j| {
                let here = there(&b.nodes[j as usize]);
                (between(one, &here), i, j, here)
            })
        };
        let [x, y] = parts;
        todo.extend(if x.0 < y.0 { [y, x] } else { [x, y] });
    }
    // Their surfaces don't meet, so one of them, or a part of it, can only be all inside the other.
    if b.parts.iter().any(|p| a.inside(place.of(*p))) || a.parts.iter().any(|p| b.inside(b_from_a.of(*p))) {
        return 0.0;
    }
    if best < close * close && best > least { touch } else { best.sqrt() }
}

/// The square of how far the boxes round two triangles are apart.
#[inline(always)]
fn beside(t: &[V; 3], u: &[V; 3]) -> f64 {
    let mut sum = 0.0;
    for k in 0..3 {
        let (a, b) = (t[0][k].min(t[1][k]).min(t[2][k]), t[0][k].max(t[1][k]).max(t[2][k]));
        let (c, d) = (u[0][k].min(u[1][k]).min(u[2][k]), u[0][k].max(u[1][k]).max(u[2][k]));
        let off = (a - d).max(c - b).max(0.0);
        sum += off * off;
    }
    sum
}

/// Is the box of `node`, which stands at this place, farther than this from all between two planes?
#[inline(always)]
fn split(slab: &Slab, node: &Node, place: &Place, far: f64) -> bool {
    let middle = dot(slab.way, place.of(by(add(node.low, node.high), 0.5)));
    let half = by(sub(node.high, node.low), 0.5);
    let wide = (0..3)
        .map(|k| half[k] * (slab.way[0] * place.turn[0][k] + slab.way[1] * place.turn[1][k] + slab.way[2] * place.turn[2][k]).abs())
        .sum::<f64>();
    let off = (middle - wide - slab.high).max(slab.low - middle - wide);
    off > 0.0 && off * off >= far
}

/// Does all of `u` lie farther than this on one side of the plane of `t`?
#[inline(always)]
fn beyond(t: &[V; 3], u: &[V; 3], far: f64) -> bool {
    let across = cross(sub(t[1], t[0]), sub(t[2], t[0]));
    let [a, b, c] = u.map(|p| dot(sub(p, t[0]), across));
    let (least, most) = (a.min(b).min(c), a.max(b).max(c));
    let off = least.max(-most);
    off > 0.0 && off * off >= far * dot(across, across)
}

/// The square of how far two triangles are apart, 0 when they meet.
fn two(t: &[V; 3], u: &[V; 3]) -> f64 {
    let mut best = f64::INFINITY;
    for k in 0..3 {
        best = best.min(to_triangle(t[k], u)).min(to_triangle(u[k], t));
    }
    for i in 0..3 {
        for j in 0..3 {
            best = best.min(sides(t[i], t[(i + 1) % 3], u[j], u[(j + 1) % 3]));
        }
    }
    if best > 0.0 && (0..3).any(|k| through(t[k], t[(k + 1) % 3], u) || through(u[k], u[(k + 1) % 3], t)) {
        return 0.0;
    }
    best
}

/// The square of how far two sides are apart.
fn sides(p: V, q: V, r: V, s: V) -> f64 {
    let (d, e, off) = (sub(q, p), sub(s, r), sub(p, r));
    let (a, b, c, f, g) = (dot(d, d), dot(d, e), dot(e, e), dot(d, off), dot(e, off));
    let under = a * c - b * b;
    let mut x = if under > 1e-12 * a * c { ((b * g - c * f) / under).clamp(0.0, 1.0) } else { 0.0 };
    let mut y = if c > 0.0 { (b * x + g) / c } else { 0.0 };
    if !(0.0..=1.0).contains(&y) {
        y = y.clamp(0.0, 1.0);
        x = if a > 0.0 { ((b * y - f) / a).clamp(0.0, 1.0) } else { 0.0 };
    }
    let left = sub(add(p, by(d, x)), add(r, by(e, y)));
    dot(left, left)
}

/// Does this side go through the triangle?
fn through(p: V, q: V, t: &[V; 3]) -> bool {
    let across = cross(sub(t[1], t[0]), sub(t[2], t[0]));
    let (a, b) = (dot(sub(p, t[0]), across), dot(sub(q, t[0]), across));
    if a * b > 0.0 || a == b {
        return false;
    }
    let at = add(p, by(sub(q, p), a / (a - b)));
    let near = sub(at, point_on(at, t));
    dot(near, near) <= 1e-20 * dot(across, across).sqrt().max(1.0)
}
