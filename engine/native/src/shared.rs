//! How much of one closed shape is in another, in mm3, without cutting either of them.
//!
//! Above a point of the ground a shape begins and ends where the column there goes through its triangles, so how much it has below a height is a
//! sum over its triangles, each with a sign for the way it looks. What two shapes share is the same sum over pairs: the volume below both of two
//! triangles, over the ground that both of them cover. Nothing has to be decided on the way, so nothing that touches, lies flat on something or
//! hardly has an area can send it wrong.

use crate::apart::Place;
use crate::hands;
use crate::solid::{Node, Solid, V, above, add, by, cross, dot};

/// For each of `tries`, which are `steps` places one after the other, how many of them the piece gets through before it shares more than `most` with what
/// `stands` there, where what they have `twice` is taken off again. 64-bit numbers in bytes.
pub fn stops(piece: &Solid, stands: &[&Solid], twice: &[&Solid], tries: &[Place], steps: usize, most: f64, out: &mut [u8]) {
    let size = tries.len() * piece.triangles.len() * stands.len();
    let twice: Vec<(&Solid, f64)> = twice.iter().map(|one| (*one, volume(one))).collect();
    hands::share(tries.chunks(steps).zip(out.chunks_exact_mut(8)), size, |(places, out)| {
        let free = places.iter().take_while(|place| !more(piece, stands, &twice, place, most)).count();
        out.copy_from_slice(&(free as i64).to_ne_bytes());
    });
}

fn volume(one: &Solid) -> f64 {
    one.triangles.iter().map(|t| dot(t[0], cross(t[1], t[2]))).sum::<f64>().abs() / 6.0
}

fn more(piece: &Solid, stands: &[&Solid], twice: &[(&Solid, f64)], place: &Place, most: f64) -> bool {
    let Some(root) = piece.nodes.first().map(|node| place.round(node)) else { return false };
    let room = |one: &Solid| {
        one.nodes
            .first()
            .map_or(0.0, |node| (0..3).map(|k| (root.high[k].min(node.high[k]) - root.low[k].max(node.low[k])).max(0.0)).product())
    };
    // No more than the boxes round them share, and mostly that is nothing.
    let mut left: f64 = stands.iter().map(|one| room(one)).sum();
    // And what is taken off again is no more than there is of it, so mostly nobody needs to know how much it is.
    let off: f64 = twice.iter().map(|(one, much)| room(one).min(*much)).sum();
    let mut sum = 0.0;
    for one in stands {
        if sum + left <= most {
            return false;
        }
        let its = room(one);
        if its > 0.0 {
            sum += shared(piece, one, place, most + off - sum);
            left -= its;
        }
        if sum > most + off {
            return true;
        }
    }
    sum > most && sum - twice.iter().map(|(one, _)| shared(piece, one, place, f64::INFINITY)).sum::<f64>() > most
}

/// How much of `piece`, which stands at this place, is in `other`. Once it is more than `enough` nobody needs the rest, and it is only more than that.
///
/// The box that both are in is cut into cells. Where the two lie in other layers of a cell there is nothing, and a cell with few triangles is added up.
pub fn shared(piece: &Solid, other: &Solid, place: &Place, enough: f64) -> f64 {
    let (Some(root), Some(all)) = (piece.nodes.first().map(|node| place.round(node)), other.nodes.first()) else { return 0.0 };
    // Everything they share is in here.
    let low = [0, 1, 2].map(|k| root.low[k].max(all.low[k]));
    let high = [0, 1, 2].map(|k| root.high[k].min(all.high[k]));
    if (0..3).any(|k| low[k] >= high[k]) {
        return 0.0;
    }
    let out = |from: &V, to: &V| to[2] <= low[2] || (0..2).any(|k| to[k] < low[k] || from[k] > high[k]);
    let gather = |solid: &Solid, round: &dyn Fn(&Node) -> Node, at: &dyn Fn(V) -> V| {
        let (mut some, mut todo) = (Vec::with_capacity(solid.triangles.len()), vec![0u32]);
        while let Some(i) = todo.pop() {
            let node = &solid.nodes[i as usize];
            let here = round(node);
            if out(&here.low, &here.high) {
                continue;
            }
            if node.many == 0 {
                todo.extend([node.right, i + 1]);
                continue;
            }
            for t in &solid.triangles[node.right as usize..(node.right + node.many) as usize] {
                let t = t.map(at);
                let (from, to) = ends(&t);
                if !out(&from, &to) {
                    let (t, sign) = looks(&t);
                    some.push(Side { t, sign, low: from, high: to });
                }
            }
        }
        some
    };
    let mut sides = [gather(piece, &|node| place.round(node), &|p| place.of(p)), gather(other, &|node| *node, &|p| p)];
    // The numbers of the triangles of each open cell, one cell after the other, and the last one is looked at next.
    let mut lists: [Vec<u32>; 2] = [0, 1].map(|n| (0..sides[n].len() as u32).collect());
    let mut todo = vec![Cell { low, high, from: [0, 0], idle: 0 }];
    let (mut sum, mut layers) = (0.0, [Vec::new(), Vec::new()]);
    while let Some(cell) = todo.pop() {
        let its = [0, 1].map(|n| lists[n].split_off(cell.from[n]));
        let pairs = its[0].len() * its[1].len();
        if pairs == 0 {
            continue;
        }
        for n in 0..2 {
            stacked(&sides[n], &its[n], &cell, &mut layers[n]);
        }
        if !meet(&sides, &its, &cell, &layers) {
            continue;
        }
        if pairs > PAIRS {
            let (after, k, at) = cuts(&sides, &its, &cell, &layers);
            // Where most of them go all through it, or meet in one point of it, a cut only doubles the work.
            let idle = if after < pairs / 4 * 3 { 0 } else { cell.idle + 1 };
            if idle < IDLE && after < usize::MAX {
                for lower in [true, false] {
                    let mut part = Cell { idle, from: lists.each_ref().map(Vec::len), ..cell };
                    if lower {
                        part.high[k] = at
                    } else {
                        part.low[k] = at
                    }
                    for n in 0..2 {
                        if k == 2 && lower && clean(&sides[n], &its[n], at) {
                            lists[n].extend(its[n].iter().filter(|i| sides[n][**i as usize].high[2] <= at));
                            if full(&sides[n], &its[n], &cell, at) {
                                lists[n].push(sides[n].len() as u32);
                                sides[n].push(lid(&low, &high, at));
                            }
                        } else {
                            lists[n].extend(its[n].iter().filter(|i| stays(&sides[n][**i as usize], k, at, lower)));
                        }
                    }
                    todo.push(part);
                }
                continue;
            }
        }
        sum += column(&sides, &its, &cell);
        if sum > enough {
            break;
        }
    }
    sum
}

/// A triangle, counterclockwise from above, with 1 when it looked up, -1 when it looked down and 0 when it covers no ground.
struct Side {
    t: [V; 3],
    sign: f64,
    low: V,
    high: V,
}

/// A box of what the two share, and from where on its triangles are in the lists: those in it, and those above it that say whether it is full.
#[derive(Clone, Copy)]
struct Cell {
    low: V,
    high: V,
    from: [usize; 2],
    idle: u32,
}

/// So few pairs are added up sooner than a cell is cut in two.
const PAIRS: usize = 96;
/// And so many cuts one after the other may bring nothing.
const IDLE: u32 = 3;
/// mm; where two share no more height than this they only touch.
const TOUCH: f64 = 1e-6;

/// Does a part of a cell need this triangle? What is below it never counts.
fn stays(side: &Side, k: usize, at: f64, lower: bool) -> bool {
    if lower { k == 2 || side.low[k] <= at } else { side.high[k] >= at }
}

/// Does no triangle go through this height, or only touch it? Then the shape is there all over the cell, or nowhere in it, and all that is above comes down to that.
fn clean(sides: &[Side], its: &[u32], at: f64) -> bool {
    its.iter().all(|i| sides[*i as usize].high[2] < at || sides[*i as usize].low[2] > at)
}

/// Whether it is there in the middle of the cell, at this height.
fn full(sides: &[Side], its: &[u32], cell: &Cell, z: f64) -> bool {
    let p = [(cell.low[0] + cell.high[0]) / 2.0, (cell.low[1] + cell.high[1]) / 2.0, z];
    its.iter().map(|i| &sides[*i as usize]).filter(|side| side.high[2] > z).map(|side| over(p, side)).sum::<f64>() > 0.0
}

/// Full from here down, all over the ground.
fn lid(low: &V, high: &V, z: f64) -> Side {
    let (x, y) = (high[0] - low[0] + 1.0, high[1] - low[1] + 1.0);
    let t = [[low[0] - x, low[1] - y, z], [low[0] + 4.0 * x, low[1] - y, z], [low[0] - x, low[1] + 4.0 * y, z]];
    let (low, high) = ends(&t);
    Side { t, sign: 1.0, low, high }
}

/// The heights that triangles have in this cell, from below, those that hang together as one, and how many there are in it.
fn stacked(sides: &[Side], its: &[u32], cell: &Cell, out: &mut Vec<(f64, f64, usize)>) {
    out.clear();
    let (low, high) = (cell.low[2], cell.high[2]);
    out.extend(
        its.iter()
            .map(|i| &sides[*i as usize])
            .filter(|side| side.low[2] <= high && side.high[2] >= low)
            .map(|side| (side.low[2].max(low), side.high[2].min(high), 1)),
    );
    out.sort_unstable_by(|a, b| a.0.total_cmp(&b.0));
    let mut kept = 0;
    for k in 1..out.len() {
        let (a, b, many) = out[k];
        if a - out[kept].1 <= TOUCH {
            out[kept] = (out[kept].0, out[kept].1.max(b), out[kept].2 + many);
        } else {
            kept += 1;
            out[kept] = (a, b, many);
        }
    }
    out.truncate(kept + 1);
}

/// (how many pairs are left, along which side, where) for the best of some cuts through a cell.
fn cuts(sides: &[Vec<Side>; 2], its: &[Vec<u32>; 2], cell: &Cell, layers: &[Vec<(f64, f64, usize)>; 2]) -> (usize, usize, f64) {
    let mut best = (usize::MAX, 0, 0.0);
    let mut look = |k: usize, at: f64| {
        if at <= cell.low[k] || at >= cell.high[k] {
            return;
        }
        let [one, other] = [0, 1].map(|n| {
            let (mut lower, mut upper, mut through) = (0, 0, false);
            for side in its[n].iter().map(|i| &sides[n][*i as usize]) {
                let (below, above) =
                    if k == 2 { (side.high[2] <= at, side.high[2] >= at) } else { (side.low[k] <= at, side.high[k] >= at) };
                lower += usize::from(below);
                upper += usize::from(above);
                through |= k == 2 && side.low[2] <= at && side.high[2] >= at;
            }
            (if through { its[n].len() } else { lower + usize::from(k == 2) }, upper)
        });
        let after = one.0 * other.0 + one.1 * other.1;
        if after < best.0 {
            best = (after, k, at);
        }
    };
    for k in 0..2 {
        look(k, (cell.low[k] + cell.high[k]) / 2.0);
        // Most of them can be in one corner of it.
        for n in 0..2 {
            let middle =
                its[n].iter().map(|i| &sides[n][*i as usize]).map(|side| side.low[k].max(cell.low[k]) + side.high[k].min(cell.high[k]));
            look(k, middle.sum::<f64>() / (2 * its[n].len()) as f64);
        }
    }
    for some in layers {
        // Between the two layers with the most even numbers below and above.
        let all: usize = some.iter().map(|layer| layer.2).sum();
        let (mut sum, mut even) = (0, None);
        for two in some.windows(2) {
            sum += two[0].2;
            let most = sum.max(all - sum);
            if even.is_none_or(|(least, _)| most < least) {
                even = Some((most, (two[0].1 + two[1].0) / 2.0));
            }
        }
        if let Some((_, at)) = even {
            look(2, at);
        }
    }
    best
}

/// Can the two share anything in this cell? At a height where one has no triangle it is there all over the cell, or nowhere in it.
fn meet(sides: &[Vec<Side>; 2], its: &[Vec<u32>; 2], cell: &Cell, layers: &[Vec<(f64, f64, usize)>; 2]) -> bool {
    // Every height where a layer of one of them begins or ends, and what is between two of those.
    let (mut at, mut next) = (cell.low[2], [0, 0]);
    while at < cell.high[2] {
        let mut until = cell.high[2];
        let mut open = [false; 2];
        for n in 0..2 {
            while next[n] < layers[n].len() && layers[n][next[n]].1 <= at {
                next[n] += 1;
            }
            if let Some((from, to, _)) = layers[n].get(next[n]) {
                open[n] = *from <= at;
                until = until.min(if open[n] { *to } else { *from });
            }
        }
        if until - at > TOUCH {
            let middle = (at + until) / 2.0;
            if (0..2).all(|n| open[n] || full(&sides[n], &its[n], cell, middle)) {
                return true;
            }
        }
        at = until;
    }
    false
}

/// The sign of a triangle that is over this point, or 0. An edge belongs to one of the two triangles at it.
fn over(p: V, side: &Side) -> f64 {
    if side.sign == 0.0 || (0..2).any(|k| p[k] < side.low[k] || p[k] > side.high[k]) {
        0.0
    } else {
        f64::from(above(p, &side.t)) * side.sign
    }
}

/// What the two share in this cell.
fn column(sides: &[Vec<Side>; 2], its: &[Vec<u32>; 2], cell: &Cell) -> f64 {
    let mut sum = 0.0;
    for side in its[0].iter().map(|i| &sides[0][*i as usize]).filter(|side| side.sign != 0.0) {
        let mut patch = Patch { at: [[0.0; 3]; 12], many: 3 };
        patch.at[..3].copy_from_slice(&side.t);
        for k in 0..2 {
            if side.low[k] < cell.low[k] {
                patch = patch.cut(|p| p[k] - cell.low[k]);
            }
            if side.high[k] > cell.high[k] {
                patch = patch.cut(|p| cell.high[k] - p[k]);
            }
        }
        if patch.many < 3 {
            continue;
        }
        let from = [0, 1].map(|k| side.low[k].max(cell.low[k]));
        let to = [0, 1].map(|k| side.high[k].min(cell.high[k]));
        for other in its[1].iter().map(|i| &sides[1][*i as usize]) {
            if other.sign != 0.0 && (0..2).all(|k| from[k] < other.high[k] && other.low[k] < to[k]) {
                sum += side.sign * other.sign * below(patch, &other.t, cell.low[2], cell.high[2]);
            }
        }
    }
    sum
}

fn ends(t: &[V; 3]) -> (V, V) {
    ([0, 1, 2].map(|k| t[0][k].min(t[1][k]).min(t[2][k])), [0, 1, 2].map(|k| t[0][k].max(t[1][k]).max(t[2][k])))
}

/// The triangle with its corners counterclockwise from above, and 1 when it looked up, -1 when it looked down, or 0 when it covers no ground.
#[inline(always)]
fn looks(t: &[V; 3]) -> ([V; 3], f64) {
    let twice = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]);
    if twice > LEAST {
        (*t, 1.0)
    } else if twice < -LEAST {
        ([t[0], t[2], t[1]], -1.0)
    } else {
        (*t, 0.0)
    }
}

/// So much smaller than anything that how steep a triangle is stays a number.
const LEAST: f64 = 1e-30;

/// What differs by no more than rounding is the same. Else two flat faces at one height cross each other wherever the last bit says so, and what is
/// cut along that is no piece of anything.
#[inline(always)]
fn clear(x: f64) -> f64 {
    if x.abs() < 1e-9 { 0.0 } else { x }
}

/// A piece of the ground with straight sides, and a height at each corner.
#[derive(Clone, Copy)]
struct Patch {
    at: [V; 12],
    many: usize,
}

impl Patch {
    /// What of it has a `side` of zero or more.
    #[inline(always)]
    fn cut(&self, side: impl Fn(&V) -> f64) -> Patch {
        let mut out = Patch { at: [[0.0; 3]; 12], many: 0 };
        if self.many == 0 {
            return out;
        }
        let mut last = self.at[self.many - 1];
        let mut was = clear(side(&last));
        for p in &self.at[..self.many] {
            let is = clear(side(p));
            if was < 0.0 && is > 0.0 || was > 0.0 && is < 0.0 {
                let q = was / (was - is);
                out.put(add(by(last, 1.0 - q), by(*p, q)));
            }
            if is >= 0.0 {
                out.put(*p);
            }
            (last, was) = (*p, is);
        }
        out
    }

    #[inline(always)]
    fn put(&mut self, p: V) {
        if self.many < self.at.len() {
            self.at[self.many] = p;
            self.many += 1;
        }
    }

    /// The volume between it and a height that changes evenly over it.
    #[inline(always)]
    fn under(&self, height: impl Fn(&V) -> f64) -> f64 {
        let mut sum = 0.0;
        if self.many < 3 {
            return sum;
        }
        let (a, first) = (self.at[0], height(&self.at[0]));
        for n in 1..self.many - 1 {
            let (b, c) = (self.at[n], self.at[n + 1]);
            let twice = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
            sum += twice * (first + height(&b) + height(&c));
        }
        sum / 6.0
    }

    /// The same for a height that ends at `low` and `high`, from `low` on.
    #[inline(always)]
    fn between(&self, height: impl Fn(&V) -> f64, low: f64, high: f64) -> f64 {
        let (mut least, mut most) = (f64::INFINITY, f64::NEG_INFINITY);
        for p in &self.at[..self.many] {
            let h = height(p);
            (least, most) = (least.min(h), most.max(h));
        }
        if most <= low {
            return 0.0;
        }
        if least >= high {
            return self.under(|_| high - low);
        }
        let over = |from: f64| {
            if least >= from {
                self.under(|p| height(p) - from)
            } else if most <= from {
                0.0
            } else {
                // What the cut leaves at the edge is zero there, however steep it is.
                self.cut(|p| height(p) - from).under(|p| (height(p) - from).max(0.0))
            }
        };
        over(low) - over(high)
    }
}

/// The volume below both of these, over the ground that both of them cover, from `low` and up to `high`. Both are counterclockwise from above.
fn below(mut both: Patch, u: &[V; 3], low: f64, high: f64) -> f64 {
    for k in 0..3 {
        let (p, q) = (u[k], u[(k + 1) % 3]);
        // From the same end for both triangles at this edge, so that what one leaves the other takes.
        let (p, q, sign) = if (p[0], p[1]) < (q[0], q[1]) { (p, q, 1.0) } else { (q, p, -1.0) };
        let side = |x: &V| sign * ((q[0] - p[0]) * (x[1] - p[1]) - (q[1] - p[1]) * (x[0] - p[0]));
        if both.at[..both.many].iter().all(|p| clear(side(p)) >= 0.0) {
            continue;
        }
        both = both.cut(side);
        if both.many < 3 {
            return 0.0;
        }
    }
    let (a, b) = ([u[1][0] - u[0][0], u[1][1] - u[0][1], u[1][2] - u[0][2]], [u[2][0] - u[0][0], u[2][1] - u[0][1], u[2][2] - u[0][2]]);
    let twice = a[0] * b[1] - a[1] * b[0];
    let (x, y) = ((a[2] * b[1] - a[1] * b[2]) / twice, (a[0] * b[2] - a[2] * b[0]) / twice);
    let (least, most) = (u[0][2].min(u[1][2]).min(u[2][2]), u[0][2].max(u[1][2]).max(u[2][2]));
    // Never beyond the triangle's own corners, also for one that is as good as upright.
    let other = |p: &V| (u[0][2] + x * (p[0] - u[0][0]) + y * (p[1] - u[0][1])).clamp(least, most);
    let own = |p: &V| p[2];
    let (mut over, mut under) = (false, false);
    for p in &both.at[..both.many] {
        let d = clear(p[2] - other(p));
        over |= d > 0.0;
        under |= d < 0.0;
    }
    match (over, under) {
        (false, _) => both.between(own, low, high),
        (true, false) => both.between(other, low, high),
        _ => both.cut(|p| other(p) - p[2]).between(own, low, high) + both.cut(|p| p[2] - other(p)).between(other, low, high),
    }
}
