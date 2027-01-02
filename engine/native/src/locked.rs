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
use std::collections::{BinaryHeap, HashMap, VecDeque};
use std::sync::Mutex;

use crate::boxes::{Boxes, Curtain, Place, State, across};
use crate::field::{Field, Held};
use crate::hands;
use crate::inside::{Ball, Ring, axes_rows, balls, circle, disc, flat_axis, own_axes, own_middle, round, turned};
use crate::order::Order;
use crate::solid::{Solid, V, add, by, cross, dot, long, sub};

const CURTAINS: usize = 24; // holes, or parts of one, that are shut one after the other
const HALLS: usize = 8; // kept with what stands there, for pieces of so many sizes
const DEEP: u8 = 40; // times that a range is cut in two
const MANY: usize = 8_000; // ranges that one plane may take, and all planes together. A sieve has too many holes, and then nobody knows
const ALL: usize = 64_000;

struct Ask<'a> {
    field: Field<'a>,
    spare: Vec<Field<'a>>, // for other cores
    gives: f64,
    looked: usize,
}

impl Ask<'_> {
    /// Is a diameter of these rings in something, with their middle anywhere in this square of a plane and whichever way it points? No when that takes more than `until`.
    fn spanned(&mut self, middle: V, side: usize, half: f64, rings: &[Ring], until: usize) -> bool {
        let eight = circle(8);
        // Half a turn is all there is.
        let mut todo: Vec<Span> = (0..4).map(|n| Span { c: middle, size: [half; 2], a: eight[n], b: eight[n + 1], level: 0 }).collect();
        // All of a round are asked, side by side, before anything comes of it. So how many were asked is the same with any number of cores.
        while !todo.is_empty() {
            self.looked += todo.len();
            let mut cuts: Vec<Cut> = Vec::new();
            if todo.len() < SPLIT {
                cuts.extend(todo.iter().map(|one| one.cut(&self.field, self.gives, side, rings)));
            } else {
                cuts.resize_with(todo.len(), || Cut::No);
                let (solid, step, gives) = (self.field.solid, self.field.step, self.gives);
                let fields = Mutex::new(std::mem::take(&mut self.spare));
                hands::share(todo.chunks(8).zip(cuts.chunks_mut(8)), todo.len() * 10_000, |(some, cuts)| {
                    let free = { fields.lock().unwrap().pop() };
                    let field = free.unwrap_or_else(|| Field::new(solid, step));
                    for (one, cut) in some.iter().zip(cuts) {
                        *cut = one.cut(&field, gives, side, rings);
                    }
                    fields.lock().unwrap().push(field);
                });
                self.spare = fields.into_inner().unwrap();
            }
            todo.clear();
            for cut in cuts {
                match cut {
                    Cut::Yes => {}
                    Cut::No => return false,
                    Cut::Two(two) => todo.extend(two),
                }
            }
            if self.looked + todo.len() > until {
                return false;
            }
        }
        true
    }

    /// The squares of a plane that `c` can be in, from this place on, when a diameter is in something in each of them.
    fn curtain(&mut self, from: V, side: usize, step: f64, core: f64, rings: &[Ring]) -> Option<Curtain> {
        let [i, j] = across(side);
        let mut out = Curtain { side, at: from[side], from: [from[i] - step / 2.0, from[j] - step / 2.0], step, shut: HashMap::default() };
        let mut todo = VecDeque::from([[0, 0]]);
        let until = self.looked + MANY;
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
                if !self.spanned(middle, side, step / 2.0, rings, until) {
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
                    let steps = [
                        [half[0], 0.0, 0.0],
                        [0.0, half[1], 0.0],
                        [0.0, 0.0, half[2]],
                        cross(spins[0], v),
                        cross(spins[1], v),
                        cross(spins[2], v),
                    ];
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

/// Places in a plane and ways to point there: the middle of a square, its half sides, and the two ends of the ways.
struct Span {
    c: V,
    size: [f64; 2],
    a: [f64; 2],
    b: [f64; 2],
    level: u8,
}

enum Cut {
    Yes,
    No,
    Two([Span; 2]),
}

const SPLIT: usize = 16; // fewer are sooner asked than shared out

impl Span {
    /// Is a diameter of one of these rings in something in all of it? Or what it is cut into, when nobody knows.
    fn cut(&self, field: &Field, gives: f64, side: usize, rings: &[Ring]) -> Cut {
        let [i, j] = across(side);
        let way = |w: [f64; 2]| {
            let mut out = [0.0; 3];
            (out[i], out[j]) = (w[0], w[1]);
            out
        };
        let Span { c, size, a, b, level } = *self;
        let m = [a[0] + b[0], a[1] + b[1]];
        let long_ = (m[0] * m[0] + m[1] * m[1]).sqrt();
        let m = [m[0] / long_, m[1] / long_];
        // Half the angle between the ends, or a little more.
        let angle = ((m[0] - a[0]) * (m[0] - a[0]) + (m[1] - a[1]) * (m[1] - a[1])).sqrt() * 1.03;
        let (to, beside) = (way(m), way([-m[1], m[0]]));
        let (u, v) = (way([size[0], 0.0]), way([0.0, size[1]]));
        let mut best = (f64::NEG_INFINITY, 0);
        for ring in rings {
            for r in [ring.r, -ring.r] {
                match field.held(add(c, by(to, r)), gives - ring.ball, &[u, v, by(beside, r * angle), by(to, r * angle * angle / 2.0)], 0.0)
                {
                    Held::Yes => return Cut::Yes,
                    Held::Maybe(much, side) => {
                        if much > best.0 {
                            best = (much, side);
                        }
                    }
                }
            }
        }
        if best.0 <= 0.0 || level == DEEP {
            return Cut::No;
        }
        let level = level + 1;
        match best.1 {
            2.. => Cut::Two([Span { c, size, a, b: m, level }, Span { c, size, a: m, b, level }]),
            k => {
                let mut size = size;
                size[k] /= 2.0;
                Cut::Two([-size[k], size[k]].map(|off| Span {
                    c: add(c, way(if k == 0 { [off, 0.0] } else { [0.0, off] })),
                    size,
                    a,
                    b,
                    level,
                }))
            }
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

/// What stands there as a ball of one size finds it, with what is known of its holes. Alike pieces are asked about it one after the other.
pub struct Hall {
    boxes: Boxes,
    rings: Vec<Ring>, // that the curtains in it are for, none before the first
    step: f64,
    gives: f64,
}

const SEALED: u8 = 1;
const TOO_SMALL: u8 = 2;
const TIGHT: u8 = 3;
const OPEN: u8 = 4;

impl Hall {
    fn new(stands: &Solid, gives: f64, r: f64) -> Hall {
        let (low, high) = stands.ends();
        let middle = by(add(low, high), 0.5);
        let most = (0..3).map(|k| high[k] - middle[k]).fold(0.0, f64::max);
        let fine = r.max(most / 40.0);
        // With room all round for a few boxes that lie outside.
        let whole = most + 5.0 * fine;
        // A little off the middle, so that nothing in a design lies just on a side of a box.
        let root = Place {
            low: middle.map(|c| c - whole * 1.0137),
            high: middle.map(|c| c + whole * 0.9863),
            state: State::Raw,
            level: 0,
            room: 0.0,
            near: f64::INFINITY,
            parts: 0,
            told: 0,
        };
        let boxes = Boxes { all: vec![root], low, high, fine, core: gives - r, curtains: Vec::new(), been: Vec::new() };
        Hall { boxes, rings: Vec::new(), step: most / 200.0, gives }
    }

    /// Can it leave with its middle starting at `c`? SEALED or TOO_SMALL when that is out of the question, and OPEN when nobody knows.
    fn leaves(&mut self, c: V, ask: &mut Ask, disc: impl FnOnce() -> Vec<Ring>) -> u8 {
        let start = self.boxes.leaf(c, &ask.field);
        if self.boxes.all[start as usize].state == State::Shut {
            return OPEN; // it's drawn into something, and that says nothing
        }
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
        let (boxes, begun) = (&mut self.boxes, ask.looked);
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
                let side = if off[0] >= off[1] && off[0] >= off[2] {
                    0
                } else if off[1] >= off[2] {
                    1
                } else {
                    2
                };
                for share in [0.0, 0.25, 0.5, 0.75] {
                    let at = add(a, by(sub(b, a), share));
                    spots.push((-ask.field.depth(at), at, side));
                }
            }
            spots.sort_by(|a, b| a.0.total_cmp(&b.0));
            let narrow = spots.first().map_or(0.0, |s| s.0);
            let near = spots.into_iter().take_while(|s| s.0 < 3.0 * narrow + 0.1).take(60);
            let mut found = None;
            for (room, at, side) in near {
                // Each has to shut something, and a way that still leads past this many is one that nobody can tell.
                if ask.looked - begun > ALL || boxes.curtains.len() == CURTAINS {
                    return OPEN;
                }
                found = ask.curtain(at, side, (room / 2.0).max(self.step), boxes.core, &self.rings);
                if found.is_some() {
                    break;
                }
            }
            let Some(curtain) = found else { return OPEN };
            boxes.hang(curtain, &ask.field);
            match boxes.way(c, &ask.field) {
                Some(next) => path = next,
                None => return TOO_SMALL,
            }
        }
    }

    /// Is it for a ball and a disc like these? What is true for a little less is true for them.
    fn fits(&self, gives: f64, r: f64, rings: &mut Option<Vec<Ring>>, disc: impl FnOnce() -> Vec<Ring>) -> bool {
        let its = self.gives - self.boxes.core;
        if gives != self.gives || r < its || r > 1.02 * its {
            return false;
        }
        if self.rings.is_empty() {
            return true;
        }
        let mine = rings.get_or_insert_with(disc);
        self.rings.iter().all(|its| mine.iter().any(|ring| (ring.r - its.r).abs() + its.ball <= ring.ball))
    }
}

/// Whether it is sure that the piece can't get out of what stands there. `gives` is how deep it may be in something, and `most` how
/// many ranges one way to sit tight may take before it is too close to call. 0 is no, and else why. `halls` are kept with what stands there.
pub fn locked(piece: &Solid, stands: &Solid, halls: &Mutex<Vec<Hall>>, gives: f64, most: usize) -> (u8, usize) {
    let middle = own_middle(piece);
    let inner = Ball { at: middle, r: piece.depth(middle) };
    if inner.r > gives && stands.shut_in(middle) {
        return (SEALED, 0);
    }
    let found = balls(piece, gives);
    let Some(largest) = found.first() else { return (0, 0) };
    // Of the large ones, the one in the middle of everything.
    let to = |b: &Ball| long(sub(b.at, middle));
    let c = if inner.r > 0.9 * largest.r {
        &inner
    } else {
        found.iter().filter(|b| b.r > 0.9 * largest.r).min_by(|a, b| to(a).total_cmp(&to(b))).unwrap_or(largest)
    };
    let c = *c;
    if c.r > gives && stands.shut_in(c.at) {
        return (SEALED, 0);
    }
    let (low, high) = stands.ends();
    let whole = (0..3).map(|k| high[k] - low[k]).fold(0.0, f64::max) * 0.525;
    let mut ask =
        Ask { field: Field::new(stands, (whole / 100.0).min(c.r / 2.0).max(whole / 1000.0)), spare: Vec::new(), gives, looked: 0 };
    if found.iter().any(|ball| matches!(ask.field.held(ball.at, gives - ball.r, &[[0.0; 3]], 0.0), Held::Yes)) {
        return (0, 0); // it's drawn into something, and that says nothing about a way
    }
    let own = own_axes(piece, c.at);
    let flat = flat_axis(piece);
    // A board with a thick thing on it is widest round another place than its largest ball.
    let other = found.iter().filter(|b| b.r > 0.8 * gives && b.r < 0.6 * c.r).min_by(|a, b| to(a).total_cmp(&to(b))).copied();
    for c in std::iter::once(c).chain(other) {
        if (0..3).any(|k| c.at[k] <= low[k] || c.at[k] >= high[k]) {
            continue;
        }
        // The widest disc in it, a hair less so that it will do for the next one like it too.
        let disc = || {
            own.iter().chain([&flat]).map(|axis| disc(piece, c.at, *axis, c.r)).max_by(|a, b| a[0].r.total_cmp(&b[0].r)).unwrap_or_default()
        };
        let less = |rings: Vec<Ring>| rings.into_iter().map(|ring| Ring { ball: ring.ball * 0.98, ..ring }).collect::<Vec<_>>();
        // Who panicked in it left something half done, so it is thrown away.
        let mut halls = halls.lock().unwrap_or_else(|broken| {
            let mut halls = broken.into_inner();
            halls.clear();
            halls
        });
        let mut rings = None;
        let here = match halls.iter().position(|hall| hall.fits(gives, c.r, &mut rings, disc)) {
            Some(n) => n,
            None => {
                if halls.len() == HALLS {
                    halls.remove(0);
                }
                halls.push(Hall::new(stands, gives, c.r * 0.99));
                halls.len() - 1
            }
        };
        let told = halls[here].leaves(c.at, &mut ask, || less(rings.unwrap_or_else(disc)));
        if told != OPEN {
            return (told, ask.looked);
        }
    }
    let c = c.at;
    let reach = found.iter().map(|b| long(sub(b.at, c))).fold(0.0, f64::max);
    let mut ranges = Vec::new();
    let mut far = gives * 1.5;
    while far < 0.3 * reach {
        // Most pieces aren't tight at all: one that fits this far along one side needs no other question.
        let hit = (0..6).all(|n| {
            let mut at = c;
            at[n / 2] += if n % 2 == 0 { far } else { -far };
            found.iter().any(|ball| matches!(ask.field.held(add(at, sub(ball.at, c)), gives - ball.r, &[[0.0; 3]], 0.0), Held::Yes))
        });
        if hit {
            ranges.extend([0.5, 1.0, 2.0].map(|more| (far, more * far / reach / 2.0)));
        }
        far *= 1.4;
    }
    if ranges.is_empty() {
        return (0, ask.looked);
    }
    // Each size of the edge is a question of its own, and whoever is free takes the next one, with a field that somebody is done with.
    let fine = ask.field.step;
    let asks = Mutex::new(vec![ask]);
    let looked = || asks.lock().unwrap().iter().map(|ask| ask.looked).sum::<usize>();
    for (n, last) in [0, 2, 1, 3].into_iter().enumerate() {
        let round_ = n < 3;
        let axes = if round_ { [own[(last + 1) % 3], own[(last + 2) % 3], own[last]] } else { own };
        let balls: Vec<Ball> = if round_ {
            let few = circle(24);
            let rows = axes_rows(axes[2]);
            let mut rings = round(piece, c, axes[2], 0.2 * gives);
            rings.sort_by(|a, b| (b.r + b.z.abs() + 2.0 * b.ball).total_cmp(&(a.r + a.z.abs() + 2.0 * a.ball)));
            rings.truncate(16);
            rings
                .iter()
                .flat_map(|ring| {
                    few.iter()
                        .take(if ring.r == 0.0 { 1 } else { 24 })
                        .map(move |w| Ball { at: turned(&rows, [ring.r * w[0], ring.r * w[1], ring.z]), r: ring.ball })
                })
                .collect()
        } else {
            found.iter().map(|b| Ball { at: sub(b.at, c), r: b.r }).collect()
        };
        if balls.is_empty() {
            continue;
        }
        let mut hard = ranges.clone();
        // Mostly there is soon a way. What is too close to call is asked again, from the widest on, because that is the clearest.
        for many in [most / 10, most] {
            hard.reverse();
            let mut told = vec![None; hard.len()];
            hands::share(hard.iter().zip(&mut told), hard.len() * many * if round_ { 1 } else { 1_000 }, |((far, turn), told)| {
                let free = { asks.lock().unwrap().pop() };
                let mut ask = free.unwrap_or_else(|| Ask { field: Field::new(stands, fine), spare: Vec::new(), gives, looked: 0 });
                *told = ask.tight(c, &axes, round_, &balls, *far, *turn, many);
                asks.lock().unwrap().push(ask);
            });
            if told.contains(&Some(true)) {
                return (TIGHT, looked());
            }
            hard = hard.into_iter().zip(told).filter(|(_, told)| told.is_none()).map(|(one, _)| one).collect();
        }
    }
    (0, looked())
}
