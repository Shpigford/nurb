//! Is one piece in the way of another one that goes straight out? Two depth pictures along the way say so for the whole way at once: how far
//! back the one begins in each pixel, and how far ahead the other one ends. `shadows.py` says what counts as in the way.

use crate::depth::{self, Picture};
use crate::hands;
use crate::solid::{Solid, V, cross, dot, sub};

/// What `shadows.py` asks of two pieces.
pub struct Ask<'a> {
    pub piece: &'a Solid,
    pub other: &'a Solid, // or what is left of it without the piece
    pub frame: [V; 3],    // two axes across the way, and the way
    pub off: V,           // how far the piece was moved before, in that frame
    /// The box round each in that frame, where it is at home.
    pub its: [(V, V); 2],
    pub most: f64,    // mm that may be in the way
    pub smaller: f64, // mm2 that the smaller of them covers about
}

/// The numbers that `shadows.py` decides by.
#[derive(Clone, Copy)]
pub struct Rules {
    pub covers: f64,
    pub first: usize,
    pub finer: usize,
    pub enough: f64,
}

const LARGEST: usize = 4096;

pub fn blocked(asks: &[Ask], rules: Rules, out: &mut [u8]) {
    hands::share(asks.iter().zip(out), asks.len() * 4000, |(ask, out)| *out = ask.blocked(rules) as u8);
}

/// A triangle in the frame of a way, with the box round it.
struct Seen {
    at: [V; 3],
    low: V,
    high: V,
}

type Flat = [f64; 2];

impl Ask<'_> {
    fn blocked(&self, rules: Rules) -> bool {
        let [(low, high), (its_low, its_high)] = self.its;
        let mut low: Flat = [0, 1].map(|k| (low[k] + self.off[k]).max(its_low[k]));
        let mut high: Flat = [0, 1].map(|k| (high[k] + self.off[k]).min(its_high[k]));
        let mut size = rules.first;
        loop {
            match self.look(&mut low, &mut high, size, rules) {
                Some(said) => return said,
                None => size *= rules.finer,
            }
        }
    }

    /// The triangles that look along the way, or back, and could count between these. `end` is how far along the other one's are.
    fn some(&self, solid: &Solid, off: V, ahead: bool, low: Flat, high: Flat, end: f64) -> Vec<Seen> {
        let mut out = Vec::new();
        if solid.nodes.is_empty() {
            return out;
        }
        let close = |a: V, b: V| (0..2).all(|k| a[k] < high[k] && b[k] > low[k]) && if ahead { b[2] > end } else { a[2] < end };
        let mut todo = vec![0u32];
        while let Some(n) = todo.pop() {
            let node = &solid.nodes[n as usize];
            let ends = |k: usize| {
                let way = self.frame[k];
                let (mut from, mut to) = (off[k], off[k]);
                for i in 0..3 {
                    let (a, b) = (way[i] * node.low[i], way[i] * node.high[i]);
                    from += a.min(b);
                    to += a.max(b);
                }
                (from - 1e-9, to + 1e-9)
            };
            let all = [ends(0), ends(1), ends(2)];
            if !close(all.map(|e| e.0), all.map(|e| e.1)) {
                continue;
            }
            if node.many == 0 {
                todo.extend([node.right, n + 1]);
                continue;
            }
            for t in &solid.triangles[node.right as usize..(node.right + node.many) as usize] {
                let looks = dot(cross(sub(t[1], t[0]), sub(t[2], t[0])), self.frame[2]);
                if if ahead { looks <= 0.0 } else { looks >= 0.0 } {
                    continue;
                }
                let at = t.map(|p| [0, 1, 2].map(|k| dot(p, self.frame[k]) + off[k]));
                let (a, b) =
                    ([0, 1, 2].map(|k| at[0][k].min(at[1][k]).min(at[2][k])), [0, 1, 2].map(|k| at[0][k].max(at[1][k]).max(at[2][k])));
                if close(a, b) {
                    out.push(Seen { at, low: a, high: b });
                }
            }
        }
        out
    }

    /// One picture of both between these. None when it takes a finer one, and then `low` and `high` are where.
    fn look(&self, low: &mut Flat, high: &mut Flat, size: usize, rules: Rules) -> Option<bool> {
        let most = self.most;
        let (mut back, mut front) = (self.its[0].0[2] + self.off[2], self.its[1].1[2]);
        let mut mine = self.some(self.piece, self.off, false, *low, *high, front - most);
        let mut its = self.some(self.other, [0.0; 3], true, *low, *high, back + most);
        // Only what of the one is behind some of the other, and only where both are.
        for round in 0..2 {
            if round == 1 {
                let close = |s: &Seen, low: &Flat, high: &Flat| (0..2).all(|k| s.low[k] < high[k] && s.high[k] > low[k]);
                mine.retain(|s| s.low[2] < front - most && close(s, low, high));
                its.retain(|s| s.high[2] > back + most && close(s, low, high));
            }
            if mine.is_empty() || its.is_empty() {
                return Some(false);
            }
            let least = |of: &[Seen], k: usize| of.iter().map(|s| s.low[k]).fold(f64::INFINITY, f64::min);
            let largest = |of: &[Seen], k: usize| of.iter().map(|s| s.high[k]).fold(f64::NEG_INFINITY, f64::max);
            for k in 0..2 {
                low[k] = low[k].max(least(&mine, k).max(least(&its, k)));
                high[k] = high[k].min(largest(&mine, k).min(largest(&its, k)));
            }
            (back, front) = (least(&mine, 2), largest(&its, 2));
        }
        let room: Flat = [0, 1].map(|k| high[k] - low[k]);
        if !(room[0] >= most && room[1] >= most) {
            return Some(false);
        }
        let best = room.map(|room| (rules.enough * room / most).ceil());
        let [wide, tall] = best.map(|best| best.min(size as f64) as usize);
        let scale = [wide as f64 / room[0], tall as f64 / room[1]];
        let draw = |some: &[Seen]| {
            let of =
                |k: usize| some.iter().map(|s| s.at.map(|p| if k < 2 { (p[k] - low[k]) * scale[k] } else { p[2] })).collect::<Vec<_>>();
            let (mut a, mut b) = (vec![0.0; wide * tall], vec![0.0; wide * tall]);
            depth::depths(&of(0), &of(1), &of(2), &vec![Picture { tall, wide, first: 0 }; some.len()], &mut a, &mut b);
            (a, b)
        };
        let (begins, ends) = (draw(&mine).0, draw(&its).1);
        // A pixel of nothing round it all, and where the way is shut by more than may be.
        let mut hit = vec![false; (wide + 2) * (tall + 2)];
        let (mut many, mut from, mut to) = (0usize, [usize::MAX; 2], [0usize; 2]);
        for row in 0..tall {
            for col in 0..wide {
                if ends[row * wide + col] - begins[row * wide + col] > most {
                    hit[(row + 1) * (wide + 2) + col + 1] = true;
                    many += 1;
                    from = [from[0].min(col + 1), from[1].min(row + 1)];
                    to = [to[0].max(col + 1), to[1].max(row + 1)];
                }
            }
        }
        let pixel = [1.0 / scale[0], 1.0 / scale[1]];
        let coarse = pixel[0].max(pixel[1]);
        // The last picture that fits in memory has the last word.
        let finer = size < LARGEST && (best[0] > size as f64 || best[1] > size as f64);
        let least = rules.covers * self.smaller * (scale[0] * scale[1]);
        if many == 0 {
            if !finer || coarse < most / 1.5 {
                return Some(false);
            }
        } else {
            let room = 2.0 * widest(&hit, wide + 2, pixel);
            let many = many as f64;
            if !finer {
                return Some(many >= least && room - coarse > most);
            }
            if many > 1.3 * least && room - 2.0 * coarse > most {
                return Some(true);
            }
            if many < 0.7 * least || room + 2.0 * coarse < most {
                return Some(false);
            }
        }
        if coarse < most / 1.5 {
            // Nothing that matters falls between two pixels any more, so it is where something was hit.
            let pixels = [wide as f64, tall as f64];
            for k in 0..2 {
                let (a, b) = ((from[k] as f64 - 2.5).max(0.0), (to[k] as f64 + 1.5).min(pixels[k]));
                (low[k], high[k]) = (low[k] + a * pixel[k], low[k] + a * pixel[k] + (b - a) * pixel[k]);
            }
        } else {
            for k in 0..2 {
                high[k] = low[k] + [wide, tall][k] as f64 * pixel[k];
            }
        }
        None
    }
}

/// How far the place that is farthest from everything that isn't hit is from there, in mm. Nothing at the rim is hit.
fn widest(hit: &[bool], wide: usize, pixel: Flat) -> f64 {
    let tall = hit.len() / wide;
    let far = f64::INFINITY;
    // First along each row, then across them: the lowest of parabolas, one for each row, standing on how far it is in that row.
    let mut row = vec![0.0; hit.len()];
    for (hit, row) in hit.chunks_exact(wide).zip(row.chunks_exact_mut(wide)) {
        let mut last = far;
        for (hit, out) in hit.iter().zip(row.iter_mut()) {
            last = if *hit { last + 1.0 } else { 0.0 };
            *out = last;
        }
        last = far;
        for out in row.iter_mut().rev() {
            last = if *out == 0.0 { 0.0 } else { last + 1.0 };
            *out = out.min(last);
        }
    }
    let (x, y) = (pixel[0] * pixel[0], pixel[1] * pixel[1]);
    let mut most = 0f64;
    let (mut at, mut ends, mut own) = (vec![0usize; tall], vec![0.0; tall + 1], vec![0.0; tall]);
    for col in 0..wide {
        if (0..tall).all(|n| row[n * wide + col] == 0.0) {
            continue;
        }
        for n in 0..tall {
            own[n] = row[n * wide + col] * row[n * wide + col] * x;
        }
        let meet = |a: usize, b: usize| ((own[b] - own[a]) / y + (b * b) as f64 - (a * a) as f64) / (2.0 * (b as f64 - a as f64));
        let mut k = 0;
        (at[0], ends[0], ends[1]) = (0, -far, far);
        for n in 1..tall {
            let mut s = meet(at[k], n);
            while s <= ends[k] {
                k -= 1;
                s = meet(at[k], n);
            }
            k += 1;
            (at[k], ends[k], ends[k + 1]) = (n, s, far);
        }
        k = 0;
        for n in 0..tall {
            while ends[k + 1] < n as f64 {
                k += 1;
            }
            let off = n as f64 - at[k] as f64;
            most = most.max(off * off * y + own[at[k]]);
        }
    }
    most.sqrt()
}
