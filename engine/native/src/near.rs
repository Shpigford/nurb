//! Which of these boxes reach into which of those, with a tree over the one lot. A box has as many sides as the question needs: three for a place in a
//! design, eight for what a triangle can reach as it goes round a hinge.

pub struct Boxes<const D: usize> {
    boxes: Vec<([f64; D], [f64; D])>,
    /// The number of each of them before they were put in order.
    order: Vec<u32>,
    nodes: Vec<Node<D>>,
}

/// Its children are the next one and `right`, or it has `many` boxes from `right` on.
struct Node<const D: usize> {
    low: [f64; D],
    high: [f64; D],
    right: u32,
    many: u32,
}

const LEAF: usize = 8;

impl<const D: usize> Boxes<D> {
    /// A side may have no end, and none of them is NaN.
    pub fn new(low: &[[f64; D]], high: &[[f64; D]]) -> Boxes<D> {
        let mut all: Vec<(u32, [f64; D], [f64; D])> =
            low.iter().zip(high).enumerate().map(|(n, (low, high))| (n as u32, *low, *high)).collect();
        let mut nodes = Vec::with_capacity(all.len() / LEAF * 4 + 1);
        if !all.is_empty() {
            grow(&mut all, 0, &mut nodes);
        }
        Boxes { order: all.iter().map(|one| one.0).collect(), boxes: all.into_iter().map(|one| (one.1, one.2)).collect(), nodes }
    }

    /// Calls `found` with the number of each one that reaches into this box. Touching isn't reaching.
    #[inline(always)]
    pub fn each(&self, low: &[f64; D], high: &[f64; D], mut found: impl FnMut(u32)) {
        let reaches = |from: &[f64; D], to: &[f64; D]| (0..D).fold(true, |all, k| all & (low[k] < to[k]) & (high[k] > from[k]));
        let mut stack = [0u32; 64];
        let mut top = usize::from(!self.nodes.is_empty());
        while top > 0 {
            top -= 1;
            let at = stack[top];
            let node = &self.nodes[at as usize];
            if !reaches(&node.low, &node.high) {
                continue;
            }
            if node.many > 0 {
                let range = node.right as usize..(node.right + node.many) as usize;
                for (one, n) in self.boxes[range.clone()].iter().zip(&self.order[range]) {
                    if reaches(&one.0, &one.1) {
                        found(*n);
                    }
                }
            } else {
                (stack[top], stack[top + 1]) = (at + 1, node.right);
                top += 2;
            }
        }
    }
}

/// Half of them on each side of the middle one, along the side where their middles lie farthest apart. So it is never deeper than the number has bits.
fn grow<const D: usize>(all: &mut [(u32, [f64; D], [f64; D])], first: usize, nodes: &mut Vec<Node<D>>) {
    let (mut low, mut high) = ([f64::INFINITY; D], [f64::NEG_INFINITY; D]);
    let (mut least, mut most) = (low, high);
    let middle = |one: &(u32, [f64; D], [f64; D]), k: usize| one.1[k].max(-1e300) + one.2[k].min(1e300);
    for one in all.iter() {
        for k in 0..D {
            (low[k], high[k]) = (low[k].min(one.1[k]), high[k].max(one.2[k]));
            let at = middle(one, k);
            (least[k], most[k]) = (least[k].min(at), most[k].max(at));
        }
    }
    let here = nodes.len();
    nodes.push(Node { low, high, right: first as u32, many: all.len() as u32 });
    if all.len() <= LEAF {
        return;
    }
    let wide = |k: usize| most[k] - least[k];
    let k = (1..D).fold(0, |best, k| if wide(k) > wide(best) { k } else { best });
    let half = all.len() / 2;
    all.select_nth_unstable_by(half, |a, b| middle(a, k).total_cmp(&middle(b, k)).then(a.0.cmp(&b.0)));
    let (one, other) = all.split_at_mut(half);
    grow(one, first, nodes);
    nodes[here].right = nodes.len() as u32;
    nodes[here].many = 0;
    grow(other, first + half, nodes);
}

/// Boxes from these corners to those, as many of the one as of the other.
pub type Many<const D: usize> = (Vec<[f64; D]>, Vec<[f64; D]>);

/// Each (one of these, one of the others) that reach into each other, in order, as two numbers.
pub fn pairs<const D: usize>(these: &Many<D>, others: &Many<D>) -> Vec<[i64; 2]> {
    // To ask a tree costs less than to be in one, so it is made of the fewer.
    let turned = these.0.len() < others.0.len();
    let (few, many) = if turned { (these, others) } else { (others, these) };
    let tree = Boxes::new(&few.0, &few.1);
    let mut out = Vec::new();
    for (n, (low, high)) in many.0.iter().zip(&many.1).enumerate() {
        tree.each(low, high, |m| out.push(if turned { [i64::from(m), n as i64] } else { [n as i64, i64::from(m)] }));
    }
    out.sort_unstable();
    out
}

/// What goes round a hinge: where each triangle reaches in eight directions, and from which angle to which.
pub struct Round {
    pub low: Vec<[f64; 8]>,
    pub high: Vec<[f64; 8]>,
    pub angles: Vec<[f64; 2]>,
}

/// The turns from `low` to `high` degrees at which a triangle of the one could meet one of the other, as stretches in order that don't touch, and
/// which triangles of each that are.
pub fn turns(moving: &Round, still: &Round, low: f64, high: f64) -> (Vec<(f64, f64)>, Vec<bool>, Vec<bool>) {
    let tree = Boxes::new(&still.low, &still.high);
    let (mut stretches, mut one, mut other) = (Vec::new(), vec![false; moving.low.len()], vec![false; still.low.len()]);
    for (n, hit) in one.iter_mut().enumerate() {
        let [first, last] = moving.angles[n];
        tree.each(&moving.low[n], &moving.high[n], |m| {
            let m = m as usize;
            let [from, to] = still.angles[m];
            for turn in [-720.0, -360.0, 0.0, 360.0, 720.0] {
                let (begin, end) = (from - last + turn, to - first + turn);
                if end >= low && begin <= high {
                    (*hit, other[m]) = (true, true);
                    cover(&mut stretches, begin, end);
                }
            }
        });
    }
    (stretches, one, other)
}

/// Adds a stretch to some that are in order and don't touch.
#[inline(always)]
fn cover(all: &mut Vec<(f64, f64)>, begin: f64, end: f64) {
    let at = all.partition_point(|one| one.1 < begin);
    if all.get(at).is_some_and(|one| one.0 <= begin && one.1 >= end) {
        return;
    }
    let until = at + all[at..].partition_point(|one| one.0 <= end);
    if at == until {
        all.insert(at, (begin, end));
    } else {
        all[at] = (all[at].0.min(begin), all[until - 1].1.max(end));
        all.drain(at + 1..until);
    }
}
