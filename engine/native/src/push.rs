//! The nearest pose in which a piece is in nothing: pushed out of each thing that it is in, straight or with a turn, until it is clear.

use crate::apart::{self, Place};
use crate::hands;
use crate::solid::{Solid, V, add, by, cross, dot, long, point_on, sub, to_triangle};

const SPOTS: usize = 400; // on the piece
const SIDES: usize = 400; // places on the sides of what stands there, as many as that near the piece
const ROWS: usize = 24; // things that it is pushed off at a time

/// Turned about the middle of the piece, and then moved.
#[derive(Clone, Copy)]
pub struct Pose {
    pub turn: [V; 3],
    pub off: V,
}

pub struct Piece<'a> {
    solid: &'a Solid,
    middle: V,
    reach: f64,
    spots: Vec<V>,
}

/// Something that the piece is in: which way is out, where, and how far.
struct Push {
    way: V,
    at: V,
    far: f64,
}

/// For each of these poses the one that it ends in, or None when it is still in something after `rounds`.
pub fn push(piece: &Solid, stands: &Solid, middle: V, poses: &[Pose], rounds: usize) -> Vec<Option<Pose>> {
    if piece.nodes.is_empty() || stands.nodes.is_empty() {
        return poses.iter().copied().map(Some).collect();
    }
    let reach = piece.triangles.iter().flatten().map(|p| long(sub(*p, middle))).fold(0.0, f64::max).max(1e-6);
    let all = Piece { solid: piece, middle, reach, spots: spots(piece).iter().map(|p| sub(*p, middle)).collect() };
    let mut out = vec![None; poses.len()];
    hands::share(poses.iter().zip(&mut out), poses.len() * 20_000, |(pose, out)| *out = all.out_of(stands, *pose, rounds));
    out
}

/// Places all over the surface, by size, and beside each corner.
fn spots(solid: &Solid) -> Vec<V> {
    let sizes: Vec<f64> = solid.triangles.iter().map(|t| long(cross(sub(t[1], t[0]), sub(t[2], t[0])))).collect();
    let step = sizes.iter().sum::<f64>() / SPOTS as f64;
    let (mut sum, mut next, mut n) = (0.0, 0.5, 0u32);
    let mut out = Vec::new();
    for (t, size) in solid.triangles.iter().zip(&sizes) {
        sum += size;
        while next * step < sum && out.len() < SPOTS * 2 {
            (next, n) = (next + 1.0, n + 1);
            let (mut u, mut v) = ((n as f64 * 0.754877666246693).fract(), (n as f64 * 0.569840290998053).fract());
            if u + v > 1.0 {
                (u, v) = (1.0 - u, 1.0 - v);
            }
            out.push(add(t[0], add(by(sub(t[1], t[0]), u), by(sub(t[2], t[0]), v))));
        }
    }
    let every = solid.triangles.len() * 3 / SPOTS + 1;
    out.extend(solid.triangles.iter().flatten().step_by(every));
    out
}

impl Piece<'_> {
    fn place(&self, pose: &Pose) -> Place {
        let turned = pose.turn.map(|row| dot(row, self.middle));
        Place { turn: pose.turn, off: sub(add(self.middle, pose.off), turned) }
    }

    fn out_of(&self, stands: &Solid, mut pose: Pose, rounds: usize) -> Option<Pose> {
        // The triangle that each spot was the nearest to, a round before.
        let mut lately = vec![u32::MAX; self.spots.len()];
        for _ in 0..rounds {
            let found = self.found(stands, &pose, &mut lately);
            if found.is_empty() {
                // What has a spot in something doesn't fit, so only here it has to be asked.
                return self.fits(stands, &pose).then_some(pose);
            }
            // As little as it takes for all of them together: [way, lever about the middle] · step = far.
            let (mut m, mut want) = ([[0.0; 6]; 6], [0.0; 6]);
            for one in &found {
                let lever = by(cross(one.at, one.way), 1.0 / self.reach);
                let row = [one.way[0], one.way[1], one.way[2], lever[0], lever[1], lever[2]];
                for i in 0..6 {
                    want[i] += row[i] * (one.far.min(3.0) + 0.02);
                    for j in 0..6 {
                        m[i][j] += row[i] * row[j];
                    }
                }
            }
            for (i, row) in m.iter_mut().enumerate() {
                row[i] += 0.02;
            }
            let step = solve(m, want);
            // The tangent of half an angle this small is half of it.
            let half = by([step[3], step[4], step[5]], 0.5 / self.reach);
            pose = Pose { turn: after(half, &pose.turn), off: add(pose.off, [step[0], step[1], step[2]]) };
        }
        self.fits(stands, &pose).then_some(pose)
    }

    fn fits(&self, stands: &Solid, pose: &Pose) -> bool {
        apart::apart(stands, self.solid, &self.place(pose), 1e-9, 0.0, 0.0) > 0.0
    }

    /// What it has to be pushed off, the deepest first. `at` is from its middle.
    fn found(&self, stands: &Solid, pose: &Pose, lately: &mut [u32]) -> Vec<Push> {
        let middle = add(self.middle, pose.off);
        let mut all: Vec<Push> = Vec::new();
        let (mut low, mut high) = ([f64::INFINITY; 3], [f64::NEG_INFINITY; 3]);
        let mut last = None;
        for (spot, lately) in self.spots.iter().zip(lately) {
            let at = pose.turn.map(|row| dot(row, *spot));
            let here = add(middle, at);
            for k in 0..3 {
                (low[k], high[k]) = (low[k].min(here[k]), high[k].max(here[k]));
            }
            if let Some(out) = way_out(stands, here, &mut last, lately) {
                let far = long(out);
                all.push(Push { way: by(out, 1.0 / far), at, far });
            }
        }
        // And what stands there can have a side in it that none of these sees.
        let place = self.place(pose);
        let back = place.back();
        let mut near = Vec::new();
        let mut todo = vec![0u32];
        while let Some(n) = todo.pop() {
            let node = &stands.nodes[n as usize];
            if (0..3).any(|k| node.low[k] > high[k] || node.high[k] < low[k]) {
                continue;
            }
            if node.many == 0 {
                todo.extend([node.right, n + 1]);
            } else {
                near.extend(node.right..node.right + node.many);
            }
        }
        let every = near.len() * 3 / SIDES + 1;
        let apart = self.reach / 12.0;
        for (n, t) in near.iter().step_by(every).map(|n| stands.triangles[*n as usize]).enumerate() {
            let (mut last, mut near_now) = (None, u32::MAX);
            for k in 0..3 {
                let (p, q) = (t[k], t[(k + 1) % 3]);
                let many = ((long(sub(q, p)) / apart) as usize + 1).min(64);
                for i in 0..many {
                    let here = add(p, by(sub(q, p), (i as f64 + 0.5) / many as f64));
                    if (0..3).any(|k| here[k] < low[k] || here[k] > high[k]) {
                        continue;
                    }
                    if let Some(out) = way_out(self.solid, back.of(here), &mut last, &mut near_now) {
                        // The piece goes the other way until its surface is there.
                        let out = by(place.turn.map(|row| dot(row, out)), -1.0);
                        let far = long(out);
                        all.push(Push { way: by(out, 1.0 / far), at: sub(here, middle), far });
                    }
                }
            }
            if n > SIDES {
                break;
            }
        }
        all.sort_by(|a, b| b.far.total_cmp(&a.far));
        let mut kept: Vec<Push> = Vec::new();
        for one in all {
            if kept.len() == ROWS {
                break;
            }
            if kept.iter().all(|other| dot(other.way, one.way) < 0.9 || long(sub(other.at, one.at)) > self.reach / 3.0) {
                kept.push(one);
            }
        }
        kept
    }
}

/// From a place in something to the nearest one on its surface, or None when it isn't in it. `last` is the last one that was asked about, and how far it was:
/// this one is no farther than that and the way from there,
/// and no farther than the triangle `lately`, which then is its nearest. So nothing beyond is looked at.
fn way_out(solid: &Solid, p: V, last: &mut Option<(V, f64)>, lately: &mut u32) -> Option<V> {
    if (0..3).any(|k| p[k] < solid.nodes[0].low[k] || p[k] > solid.nodes[0].high[k]) || !solid.within(p) {
        return None;
    }
    let most = last.map_or(f64::INFINITY, |(q, far)| (far + long(sub(p, q))) * 1.000001 + 1e-9);
    let most = solid.triangles.get(*lately as usize).map_or(most, |t| most.min(to_triangle(p, t).sqrt() * 1.000001 + 1e-9));
    let which = solid.nearest(p, most)?;
    *lately = which as u32;
    let out = sub(point_on(p, &solid.triangles[which]), p);
    let far = long(out);
    *last = Some((p, far));
    (far > 1e-6).then_some(out)
}

/// A turn about `half`, as long as the tangent of half its angle, after another one.
fn after(half: V, turn: &[V; 3]) -> [V; 3] {
    let w = 1.0 / (1.0 + dot(half, half)).sqrt();
    let [x, y, z] = by(half, w);
    let rows = [
        [1.0 - 2.0 * (y * y + z * z), 2.0 * (x * y - w * z), 2.0 * (x * z + w * y)],
        [2.0 * (x * y + w * z), 1.0 - 2.0 * (x * x + z * z), 2.0 * (y * z - w * x)],
        [2.0 * (x * z - w * y), 2.0 * (y * z + w * x), 1.0 - 2.0 * (x * x + y * y)],
    ];
    rows.map(|row| [0, 1, 2].map(|k| row[0] * turn[0][k] + row[1] * turn[1][k] + row[2] * turn[2][k]))
}

/// Six unknowns, by Gauss: it has more than nothing on its diagonal and is the same across it.
fn solve(mut m: [[f64; 6]; 6], mut want: [f64; 6]) -> [f64; 6] {
    for i in 0..6 {
        for j in i + 1..6 {
            let share = m[j][i] / m[i][i];
            let row = m[i];
            for (to, from) in m[j].iter_mut().zip(row).skip(i) {
                *to -= share * from;
            }
            want[j] -= share * want[i];
        }
    }
    for i in (0..6).rev() {
        let rest: f64 = (i + 1..6).map(|j| m[i][j] * want[j]).sum();
        want[i] = (want[i] - rest) / m[i][i];
    }
    want
}
