//! A closed shape made of triangles, with a tree over them: how deep a point is in it, for hundreds of thousands of points a second.
//!
//! Plain additions, products and square roots only, so that every processor gets the same answer to the last bit. What a system's
//! own math library works out, like a sine, comes in from Python as numbers or is not used.

use std::sync::OnceLock;
use std::sync::atomic::AtomicU64;

use crate::cells::Cells;

pub type V = [f64; 3];

#[inline(always)]
pub fn sub(a: V, b: V) -> V {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}
#[inline(always)]
pub fn add(a: V, b: V) -> V {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}
#[inline(always)]
pub fn by(a: V, s: f64) -> V {
    [a[0] * s, a[1] * s, a[2] * s]
}
#[inline(always)]
pub fn dot(a: V, b: V) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}
#[inline(always)]
pub fn cross(a: V, b: V) -> V {
    [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}
#[inline(always)]
pub fn long(a: V) -> f64 {
    dot(a, a).sqrt()
}

/// A box of the tree. Its children are the next one and `right`, or it has `many` triangles from `right` on.
#[derive(Clone, Copy)]
pub struct Node {
    pub low: V,
    pub high: V,
    pub right: u32,
    pub many: u32,
}

#[derive(Clone, Copy)]
pub struct Slab {
    pub way: V,
    pub low: f64,
    pub high: f64,
}

pub struct Solid {
    /// The corners of each triangle, in the order of the tree.
    pub triangles: Vec<[V; 3]>,
    pub nodes: Vec<Node>,
    /// Of each of them, whether it is on the wall of a hollow: a surface that closes round nothing, with the shape all round it.
    hollow: Vec<bool>,
    /// Of each of them, two planes that its triangles lie between, square to the way most of them look: a box round something flat that leans is mostly empty.
    pub slabs: Vec<Slab>,
    /// One corner of each surface that closes by itself.
    pub parts: Vec<V>,
    cells: OnceLock<Cells>,
    /// What was lately in the way of it, for whoever asks the next question: see `moves`. No answer depends on it.
    pub lately: [AtomicU64; 64],
}

/// Nothing is farther than this from anything.
const NO_SLAB: Slab = Slab { way: [0.0; 3], low: 0.0, high: 0.0 };

const LEAF: usize = 4;
const BINS: usize = 16;
const FORK: usize = 4_000; // triangles, which take a millisecond or two: a thread starts in a hundredth of that

fn room(low: V, high: V) -> f64 {
    let d = sub(high, low);
    d[0] * d[1] + d[1] * d[2] + d[2] * d[0]
}

const NOTHING: (V, V) = ([f64::INFINITY; 3], [f64::NEG_INFINITY; 3]);

fn join(a: (V, V), low: V, high: V) -> (V, V) {
    let mut out = a;
    for k in 0..3 {
        out.0[k] = out.0[k].min(low[k]);
        out.1[k] = out.1[k].max(high[k]);
    }
    out
}

impl Solid {
    /// `corners` are finite. Triangles without an area stay: they close the shape.
    pub fn new(points: &[V], faces: &[[u32; 3]]) -> Solid {
        Solid::made(points, faces, &places(points)).0
    }

    /// It, the numbers of its triangles in the order of the tree, and those of the corners in `parts`. `same` is what `places` says of the points.
    pub fn made(points: &[V], faces: &[[u32; 3]], same: &[u32]) -> (Solid, Vec<u32>, Vec<usize>) {
        let corners: Vec<[V; 3]> = faces.iter().map(|f| f.map(|n| points[n as usize])).collect();
        let (hollow, parts) = hollows(points, faces, &corners, same);
        let boxes: Vec<(V, V)> = corners.iter().map(|t| t.iter().fold(NOTHING, |b, p| join(b, *p, *p))).collect();
        let mut order: Vec<u32> = (0..corners.len() as u32).collect();
        let mut nodes = Vec::with_capacity(corners.len());
        if !corners.is_empty() {
            grow(&boxes, &mut order, 0, &mut nodes, 0);
        }
        let triangles: Vec<[V; 3]> = order.iter().map(|n| corners[*n as usize]).collect();
        let slabs = slabs(&nodes, &triangles);
        let hollow = order.iter().map(|n| hollow[*n as usize]).collect();
        (
            Solid {
                triangles,
                hollow,
                nodes,
                slabs,
                parts: parts.iter().map(|n| points[*n]).collect(),
                cells: OnceLock::new(),
                lately: [const { AtomicU64::new(u64::MAX) }; 64],
            },
            order,
            parts,
        )
    }

    /// The same triangles with their corners a little way off, by what `made` says of them: its tree is as good for those, and only its boxes are measured anew.
    pub fn moved(&self, points: &[V], faces: &[[u32; 3]], order: &[u32], parts: &[usize]) -> Solid {
        let triangles: Vec<[V; 3]> = order.iter().map(|n| faces[*n as usize].map(|n| points[n as usize])).collect();
        let mut nodes = self.nodes.clone();
        // Children come after their parents.
        for n in (0..nodes.len()).rev() {
            let Node { right, many, .. } = nodes[n];
            let (low, high) = if many > 0 {
                triangles[right as usize..(right + many) as usize].iter().flatten().fold(NOTHING, |b, p| join(b, *p, *p))
            } else {
                let (a, b) = (nodes[n + 1], nodes[right as usize]);
                join((a.low, a.high), b.low, b.high)
            };
            (nodes[n].low, nodes[n].high) = (low, high);
        }
        let slabs = slabs(&nodes, &triangles);
        Solid {
            triangles,
            nodes,
            hollow: self.hollow.clone(),
            slabs,
            parts: parts.iter().map(|n| points[*n]).collect(),
            cells: OnceLock::new(),
            lately: [const { AtomicU64::new(u64::MAX) }; 64],
        }
    }

    /// All of these as one. Where two of them lie on each other both surfaces stay. Their trees stay as they are, under a few new boxes.
    pub fn joined(some: &[&Solid]) -> Solid {
        let mut some: Vec<&Solid> = some.iter().copied().filter(|one| !one.nodes.is_empty()).collect();
        let many = |count: fn(&Solid) -> usize| some.iter().map(|one| count(one)).sum::<usize>();
        let mut out = Solid {
            triangles: Vec::with_capacity(many(|one| one.triangles.len())),
            nodes: Vec::with_capacity(many(|one| one.nodes.len()) + some.len()),
            hollow: Vec::with_capacity(many(|one| one.triangles.len())),
            slabs: Vec::with_capacity(many(|one| one.nodes.len()) + some.len()),
            parts: some.iter().flat_map(|one| one.parts.iter().copied()).collect(),
            cells: OnceLock::new(),
            lately: [const { AtomicU64::new(u64::MAX) }; 64],
        };
        out.hang(&mut some);
        out
    }

    /// Puts these trees under one box, half of them on each side of it.
    fn hang(&mut self, some: &mut [&Solid]) {
        let (nodes, triangles) = (self.nodes.len() as u32, self.triangles.len() as u32);
        match some {
            [] => {}
            [one] => {
                self.nodes.extend(
                    one.nodes.iter().map(|node| Node { right: node.right + if node.many > 0 { triangles } else { nodes }, ..*node }),
                );
                self.triangles.extend_from_slice(&one.triangles);
                self.hollow.extend_from_slice(&one.hollow);
                self.slabs.extend_from_slice(&one.slabs);
            }
            _ => {
                let (low, high) = some.iter().fold(NOTHING, |b, one| join(b, one.nodes[0].low, one.nodes[0].high));
                let k = (1..3).fold(0, |best, k| if high[k] - low[k] > high[best] - low[best] { k } else { best });
                let middle = |one: &Solid| one.nodes[0].low[k] + one.nodes[0].high[k];
                some.sort_by(|a, b| middle(a).total_cmp(&middle(b)));
                self.nodes.push(Node { low, high, right: 0, many: 0 });
                self.slabs.push(NO_SLAB);
                let (one, other) = some.split_at_mut(some.len() / 2);
                self.hang(one);
                self.nodes[nodes as usize].right = self.nodes.len() as u32;
                self.hang(other);
            }
        }
    }

    pub fn ends(&self) -> (V, V) {
        self.nodes.first().map_or(NOTHING, |node| (node.low, node.high))
    }

    /// The nearest point of the surface to `p`, or None when it is `cap` or farther.
    pub fn nearest_point(&self, p: V, cap: f64) -> Option<V> {
        self.nearest(p, cap).map(|n| point_on(p, &self.triangles[n]))
    }

    /// The number of the triangle that is the nearest to `p`, or None when it is `cap` or farther.
    pub fn nearest(&self, p: V, cap: f64) -> Option<usize> {
        let (_, which) = self.find(p, cap * cap);
        (which != usize::MAX).then_some(which)
    }

    /// (the square of how far it is to the surface, or `best` when that is more; which triangle that is)
    fn find(&self, p: V, mut best: f64) -> (f64, usize) {
        let mut which = usize::MAX;
        let mut stack = [(0u32, 0f64); 64];
        let mut top = 0;
        if let Some(root) = self.nodes.first() {
            stack[0] = (0, to_box(p, root));
            top = 1;
        }
        while top > 0 {
            top -= 1;
            let (at, off) = stack[top];
            if off >= best {
                continue;
            }
            let node = &self.nodes[at as usize];
            if node.many > 0 {
                for n in node.right as usize..(node.right + node.many) as usize {
                    let far = to_triangle_within(p, &self.triangles[n], best);
                    if far < best {
                        (best, which) = (far, n);
                    }
                }
            } else {
                let (a, b) = (at + 1, node.right);
                let (da, db) = (to_box(p, &self.nodes[a as usize]), to_box(p, &self.nodes[b as usize]));
                let (near, far) = if da <= db { ((a, da), (b, db)) } else { ((b, db), (a, da)) };
                stack[top] = far;
                stack[top + 1] = near;
                top += 2;
            }
        }
        (best, which)
    }

    /// Whether `p` is inside: how often a line straight up from it goes out more than in. An edge that two triangles share is asked with
    /// the same numbers in the same order for both, so the line never slips between them.
    pub fn inside(&self, p: V) -> bool {
        self.round(p, |_| true) > 0
    }

    /// The same, for thousands of points: where no triangle is near, it's looked up.
    #[inline]
    pub fn within(&self, p: V) -> bool {
        self.cells.get_or_init(|| Cells::new(self)).inside(self, p)
    }

    /// Whether all of another one is in a hollow of it.
    pub fn holds(&self, other: &Solid) -> bool {
        // Most things have none.
        self.hollow.contains(&true) && !other.triangles.is_empty() && other.triangles.iter().flatten().all(|p| self.shut_in(*p))
    }

    /// Whether `p` is in a hollow of it that has no opening.
    pub fn shut_in(&self, p: V) -> bool {
        self.round(p, |n| self.hollow[n]) < 0
    }

    /// How often these triangles go round `p`, below zero when they look inward.
    fn round(&self, p: V, which: impl Fn(usize) -> bool) -> i32 {
        let mut count = 0;
        let mut stack = [0u32; 64];
        let mut top = usize::from(!self.nodes.is_empty());
        while top > 0 {
            top -= 1;
            let at = stack[top];
            let node = &self.nodes[at as usize];
            if p[0] < node.low[0] || p[0] > node.high[0] || p[1] < node.low[1] || p[1] > node.high[1] || p[2] > node.high[2] {
                continue;
            }
            if node.many > 0 {
                for n in (node.right as usize..(node.right + node.many) as usize).filter(|n| which(*n)) {
                    count += above(p, &self.triangles[n]);
                }
            } else {
                stack[top] = at + 1;
                stack[top + 1] = node.right;
                top += 2;
            }
        }
        count
    }

    /// How deep `p` is in it, or below zero how far outside.
    pub fn depth(&self, p: V) -> f64 {
        self.depth_within(p, f64::INFINITY)
    }

    /// The same for a place whose depth is known to be less than `cap`, to either side: that is found sooner.
    pub fn depth_within(&self, p: V, cap: f64) -> f64 {
        let (far, which) = self.find(p, cap * cap);
        if which == usize::MAX {
            return if self.inside(p) { cap } else { -cap };
        }
        let t = &self.triangles[which];
        let (ab, ac, ap) = (sub(t[1], t[0]), sub(t[2], t[0]), sub(p, t[0]));
        let across = cross(ab, ac);
        let size = dot(across, across);
        // Straight over the nearest triangle, its side says it. Not at an edge or a corner, and not when it is a sliver: rounding its corners
        // can have turned it round.
        let (v, w) = (dot(cross(ap, ac), across), dot(cross(ab, ap), across));
        let hair = 1e-9 * size;
        let longest = dot(ab, ab).max(dot(ac, ac)).max(dot(sub(ac, ab), sub(ac, ab)));
        let wide = size > 1e-4 * longest;
        let inside =
            if wide && far > 1e-12 && v > hair && w > hair && v + w < size - hair { dot(ap, across) < 0.0 } else { self.inside(p) };
        if inside { far.sqrt() } else { -far.sqrt() }
    }
}

/// Does a surface of these triangles close? Each side of one is there as often one way as the other.
pub fn closes(faces: &[[u32; 3]]) -> bool {
    let side = |a: u32, b: u32| u64::from(a) << 32 | u64::from(b);
    let real = faces.iter().filter(|f| f[0] != f[1] && f[1] != f[2] && f[2] != f[0]);
    let (mut one, mut other): (Vec<u64>, Vec<u64>) =
        real.flat_map(|f| [(f[0], f[1]), (f[1], f[2]), (f[2], f[0])]).map(|(a, b)| (side(a, b), side(b, a))).unzip();
    one.sort_unstable();
    other.sort_unstable();
    !one.is_empty() && one == other
}

/// For each corner the number of the first one in its place: corners in one place are one corner.
pub fn places(points: &[V]) -> Vec<u32> {
    let mut same = std::collections::HashMap::with_capacity(points.len());
    points.iter().enumerate().map(|(n, p)| *same.entry(p.map(|x| (x + 0.0).to_bits())).or_insert(n as u32)).collect()
}

/// Of each triangle, whether its surface is the inside of a hollow: a closed one that looks inward has a volume below zero. And a corner of each surface.
fn hollows(points: &[V], faces: &[[u32; 3]], corners: &[[V; 3]], same: &[u32]) -> (Vec<bool>, Vec<usize>) {
    let mut parent = same.to_vec();
    fn root(parent: &mut [u32], mut n: u32) -> u32 {
        while parent[n as usize] != n {
            parent[n as usize] = parent[parent[n as usize] as usize];
            n = parent[n as usize];
        }
        n
    }
    for f in faces {
        let a = root(&mut parent, f[0]);
        for n in &f[1..] {
            let b = root(&mut parent, *n);
            parent[b as usize] = a;
        }
    }
    let mut volume = vec![0.0; points.len()];
    let whose: Vec<usize> = faces.iter().map(|f| root(&mut parent, f[0]) as usize).collect();
    for (t, of) in corners.iter().zip(&whose) {
        let from = points[*of];
        volume[*of] += dot(sub(t[0], from), cross(sub(t[1], from), sub(t[2], from)));
    }
    let mut roots = whose.clone();
    roots.sort_unstable();
    roots.dedup();
    (whose.iter().map(|of| volume[*of] < 0.0).collect(), roots)
}

fn slabs(nodes: &[Node], triangles: &[[V; 3]]) -> Vec<Slab> {
    // The triangles of a node are those from its first leaf on to its last.
    let ends = |from: usize, down: fn(&Node, usize) -> usize| {
        let mut at = from;
        while nodes[at].many == 0 {
            at = down(&nodes[at], at);
        }
        &nodes[at]
    };
    (0..nodes.len())
        .map(|n| {
            let (first, last) = (ends(n, |_, at| at + 1), ends(n, |node, _| node.right as usize));
            let some = &triangles[first.right as usize..(last.right + last.many) as usize];
            // Of many triangles the box alone is as good.
            if some.len() > 64 {
                return NO_SLAB;
            }
            let sum = some.iter().fold([0.0; 3], |sum, t| add(sum, cross(sub(t[1], t[0]), sub(t[2], t[0]))));
            let size = long(sum);
            if size < 1e-12 {
                return NO_SLAB;
            }
            let way = by(sum, 1.0 / size);
            let (mut low, mut high) = (f64::INFINITY, f64::NEG_INFINITY);
            for p in some.iter().flatten() {
                let at = dot(way, *p);
                (low, high) = (low.min(at), high.max(at));
            }
            Slab { way, low, high }
        })
        .collect()
}

fn grow(boxes: &[(V, V)], order: &mut [u32], first: usize, nodes: &mut Vec<Node>, level: usize) {
    let all = order.iter().fold(NOTHING, |b, n| join(b, boxes[*n as usize].0, boxes[*n as usize].1));
    let at = nodes.len();
    nodes.push(Node { low: all.0, high: all.1, right: first as u32, many: order.len() as u32 });
    if order.len() <= LEAF {
        return;
    }
    let middle = |n: u32, k: usize| boxes[n as usize].0[k] + boxes[n as usize].1[k];
    let spread = order.iter().fold(NOTHING, |b, n| {
        let m = [middle(*n, 0), middle(*n, 1), middle(*n, 2)];
        join(b, m, m)
    });
    let mut best = (f64::INFINITY, 0, 0);
    for k in 0..3 {
        let wide = spread.1[k] - spread.0[k];
        // A tree that got this deep is a list, so from there on it is cut in the middle.
        if wide <= 0.0 || level > 40 {
            continue;
        }
        let bin = |n: u32| (((middle(n, k) - spread.0[k]) / wide * BINS as f64) as usize).min(BINS - 1);
        let mut bins = [(NOTHING, 0usize); BINS];
        for n in order.iter() {
            let one = &mut bins[bin(*n)];
            *one = (join(one.0, boxes[*n as usize].0, boxes[*n as usize].1), one.1 + 1);
        }
        let mut right = [(0.0, 0usize); BINS];
        let (mut sum, mut many) = (NOTHING, 0);
        for b in (1..BINS).rev() {
            sum = join(sum, bins[b].0.0, bins[b].0.1);
            many += bins[b].1;
            right[b] = (if many > 0 { room(sum.0, sum.1) } else { 0.0 }, many);
        }
        let (mut sum, mut many) = (NOTHING, 0);
        for b in 1..BINS {
            sum = join(sum, bins[b - 1].0.0, bins[b - 1].0.1);
            many += bins[b - 1].1;
            if many > 0 && right[b].1 > 0 {
                let cost = room(sum.0, sum.1) * many as f64 + right[b].0 * right[b].1 as f64;
                if cost < best.0 {
                    best = (cost, k, b);
                }
            }
        }
    }
    let mut cut = 0;
    if best.0 < f64::INFINITY {
        let (_, k, b) = best;
        let wide = spread.1[k] - spread.0[k];
        let left = |n: u32| (((middle(n, k) - spread.0[k]) / wide * BINS as f64) as usize).min(BINS - 1) < b;
        order.sort_by_key(|n| !left(*n));
        cut = order.iter().take_while(|n| left(**n)).count();
    }
    if cut == 0 || cut == order.len() {
        cut = order.len() / 2;
    }
    let (left, right) = order.split_at_mut(cut);
    nodes[at].many = 0;
    if left.len().min(right.len()) < FORK {
        grow(boxes, left, first, nodes, level + 1);
        nodes[at].right = nodes.len() as u32;
        grow(boxes, right, first + cut, nodes, level + 1);
        return;
    }
    // Each half on a core of its own. The tree is the same.
    let mut other = Vec::with_capacity(right.len());
    std::thread::scope(|all| {
        all.spawn(|| grow(boxes, right, first + cut, &mut other, level + 1));
        grow(boxes, left, first, nodes, level + 1);
    });
    let from = nodes.len() as u32;
    nodes[at].right = from;
    nodes.extend(other.into_iter().map(|node| if node.many > 0 { node } else { Node { right: node.right + from, ..node } }));
}

#[inline(always)]
pub fn to_box(p: V, node: &Node) -> f64 {
    let mut sum = 0.0;
    for k in 0..3 {
        let off = (node.low[k] - p[k]).max(p[k] - node.high[k]).max(0.0);
        sum += off * off;
    }
    sum
}

/// The square of how far it is from `p` to the nearest point of a triangle, slivers too.
#[inline]
pub fn to_triangle(p: V, t: &[V; 3]) -> f64 {
    to_triangle_within(p, t, f64::INFINITY)
}

/// The same, or infinity when it is `cap` or more, which its plane mostly says already.
#[inline]
pub fn to_triangle_within(p: V, t: &[V; 3], cap: f64) -> f64 {
    let (ab, ac, ap) = (sub(t[1], t[0]), sub(t[2], t[0]), sub(p, t[0]));
    let across = cross(ab, ac);
    let size = dot(across, across);
    if size > 0.0 {
        let off = dot(ap, across);
        // By more than rounding can add.
        if off * off > cap * size * (1.0 + 1e-9) {
            return f64::INFINITY;
        }
        // Over the face itself?
        let v = dot(cross(ap, ac), across);
        let w = dot(cross(ab, ap), across);
        if v >= 0.0 && w >= 0.0 && v + w <= size {
            return off * off / size;
        }
    }
    let mut best = f64::INFINITY;
    for (a, b) in [(t[0], t[1]), (t[1], t[2]), (t[2], t[0])] {
        let (along, off) = (sub(b, a), sub(p, a));
        let size = dot(along, along);
        let on = if size > 0.0 { (dot(off, along) / size).clamp(0.0, 1.0) } else { 0.0 };
        let left = sub(off, by(along, on));
        best = best.min(dot(left, left));
    }
    best
}

/// The nearest point of a triangle.
pub fn point_on(p: V, t: &[V; 3]) -> V {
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

/// 1 when this triangle is over `p` and looks up, -1 when it looks down, else 0.
pub fn above(p: V, t: &[V; 3]) -> i32 {
    // Where the line y = p.y goes through the sides, seen from above, and what is to the right of `p` there.
    let (mut turns, mut hits) = (0, 0);
    for (a, b) in [(t[0], t[1]), (t[1], t[2]), (t[2], t[0])] {
        let (up, down) = (a[1] <= p[1], b[1] <= p[1]);
        if up == down {
            continue;
        }
        let (from, to) = if up { (a, b) } else { (b, a) }; // the same order for both triangles at this edge
        if from[0] + (to[0] - from[0]) * ((p[1] - from[1]) / (to[1] - from[1])) > p[0] {
            hits += 1;
            turns += if up { 1 } else { -1 };
        }
    }
    if hits != 1 {
        return 0;
    }
    let across = cross(sub(t[1], t[0]), sub(t[2], t[0]));
    if across[2] == 0.0 {
        return 0;
    }
    let z = t[0][2] - ((p[0] - t[0][0]) * across[0] + (p[1] - t[0][1]) * across[1]) / across[2];
    if z > p[2] { turns } else { 0 }
}
