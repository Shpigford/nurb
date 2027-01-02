//! How far two closed shapes are apart, wherever one of them is moved to.

use crate::solid::{Node, Solid, V, add, by, cross, dot, long, point_on, sub, to_triangle};

/// A turn, row by row, and a move after it.
pub struct Place {
    pub turn: [V; 3],
    pub off: V,
}

impl Place {
    #[inline(always)]
    fn of(&self, p: V) -> V {
        [0, 1, 2].map(|k| dot(self.turn[k], p) + self.off[k])
    }
}

/// The distance of `a` and `b`, which stands at this place seen from `a`, or `within` when it is more. 0 when they meet, also for one inside the
/// other. Below `close` nobody needs it exactly, only whether it is more than `touch`: then it is the distance of two places of them, and
/// the nearest are farther than `touch` too.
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
    let (mut best, touch) = (within * within, touch * touch);
    // Nothing that is farther than this is worth a look.
    let mut enough = best;
    let root = there(&b.nodes[0]);
    let mut todo = vec![(between(&a.nodes[0], &root), 0u32, 0u32, root)];
    while let Some((off, i, j, here)) = todo.pop() {
        if off >= enough {
            continue;
        }
        let (one, other) = (&a.nodes[i as usize], &b.nodes[j as usize]);
        if one.many > 0 && other.many > 0 {
            for u in &b.triangles[other.right as usize..(other.right + other.many) as usize] {
                let u = u.map(|p| place.of(p));
                for t in &a.triangles[one.right as usize..(one.right + one.many) as usize] {
                    if beside(t, &u) >= enough {
                        continue;
                    }
                    let far = two(t, &u);
                    if far < best {
                        if far == 0.0 {
                            return 0.0;
                        }
                        best = far;
                        enough = if best < close * close { best.min(touch) } else { best };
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
    let back = |p: V| {
        let p = sub(p, place.off);
        [0, 1, 2].map(|k| place.turn[0][k] * p[0] + place.turn[1][k] * p[1] + place.turn[2][k] * p[2])
    };
    if b.parts.iter().any(|p| a.inside(place.of(*p))) || a.parts.iter().any(|p| b.inside(back(*p))) {
        return 0.0;
    }
    best.sqrt()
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
