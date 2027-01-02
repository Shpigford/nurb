//! How much more of the same load it takes until a thin leg or wall bows out to the side: pushed along, it gets softer sideways, and at some
//! load nothing of its stiffness is left.
//!
//! The load at which that happens is found by Lanczos' way: a few dozen solves of the same shape, each for what the pushed plastic adds
//! in the shape the last one gave.

use crate::cut::Sums;
use crate::solid::{V, dot};
use crate::stiff::{self, NODES};

/// What a cell adds to its stiffness when its plastic is pulled this hard (xx yy zz xy yz zx), the same along x, y and z. The sums are exact
/// for its plastic alone: looked up at a few places in between, a cell with hardly anything in it would give way where nothing is.
pub fn stiffer(sums: &Sums, size: f64, pulls: [f64; 6]) -> Box<[f64; NODES * NODES]> {
    let all = stiff::pairs(sums);
    let [xx, yy, zz, xy, yz, xz] = pulls.map(|pull| pull * size / 2.0);
    let mut out = Box::new([0.0; NODES * NODES]);
    for a in 0..NODES {
        for b in 0..NODES {
            let (ab, ba) = (a * NODES + b, b * NODES + a);
            out[ab] = xx * all[0][ab]
                + yy * all[1][ab]
                + zz * all[2][ab]
                + xy * (all[3][ab] + all[3][ba])
                + yz * (all[4][ab] + all[4][ba])
                + xz * (all[5][ab] + all[5][ba]);
        }
    }
    out
}

const STEPS: usize = 30;
/// As exact as anybody needs to know it.
const ENOUGH: f64 = 1e-2;

/// How many times the load it takes, or infinity. `solve` gives the moves for a load in place, `adds` what the pulls add for some moves.
pub fn out(nodes: usize, solve: impl Fn(&mut [V]), adds: impl Fn(&[V]) -> Vec<V>) -> f64 {
    let along = |a: &[V], b: &[V]| -> f64 { a.iter().zip(b).map(|(a, b)| dot(*a, *b)).sum() };
    let take = |from: &mut [V], much: f64, what: &[V]| {
        for (x, y) in from.as_flattened_mut().iter_mut().zip(what.as_flattened()) {
            *x -= much * y;
        }
    };
    // Something of everything to begin with, and the same each time.
    let mut seed = 1u64;
    let mut force: Vec<V> = vec![[0.0; 3]; nodes];
    for x in force.as_flattened_mut() {
        seed = seed.wrapping_mul(0x5851_f42d_4c95_7f2d).wrapping_add(0x1405_7b7e_f767_814f);
        *x = (seed >> 40) as f64 / (1u64 << 24) as f64 - 0.5;
    }
    let mut moves = force.clone();
    solve(&mut moves);
    let mut all: Vec<(Vec<V>, Vec<V>)> = Vec::new();
    let (mut middle, mut beside) = (Vec::new(), Vec::new());
    let mut size = along(&force, &moves).max(0.0).sqrt();
    let mut best = f64::INFINITY;
    while all.len() < STEPS && size > 1e-300 {
        for x in force.as_flattened_mut().iter_mut().chain(moves.as_flattened_mut()) {
            *x /= size;
        }
        // What gives way is the other way round from what gets stiffer.
        let mut next = adds(&moves);
        next.as_flattened_mut().iter_mut().for_each(|x| *x = -*x);
        middle.push(along(&next, &moves));
        all.push((force, moves));
        let mut to = next.clone();
        solve(&mut to);
        for _ in 0..2 {
            for (force, moves) in &all {
                let much = along(&to, force);
                take(&mut to, much, moves);
                take(&mut next, much, force);
            }
        }
        size = along(&next, &to).max(0.0).sqrt();
        let (most, last) = largest(&middle, &beside);
        best = if most > 0.0 { 1.0 / most } else { f64::INFINITY };
        if all.len() > 3 && size * last.abs() < ENOUGH * most.abs() {
            break;
        }
        beside.push(size);
        (force, moves) = (next, to);
    }
    best
}

/// The largest value that belongs to a table with these numbers in its middle and beside it, and how much of its vector is in the last row.
fn largest(middle: &[f64], beside: &[f64]) -> (f64, f64) {
    let n = middle.len();
    // It is where the count of values above changes from one to none.
    let above = |x: f64| {
        let (mut count, mut d) = (0, 1.0f64);
        for k in 0..n {
            let b = if k > 0 { beside[k - 1] } else { 0.0 };
            d = x - middle[k] - b * b / d;
            if d.abs() < 1e-300 {
                d = 1e-300;
            }
            count += usize::from(d < 0.0);
        }
        count
    };
    let wide: f64 = middle.iter().chain(beside).map(|x| x.abs()).fold(0.0, f64::max) * 3.0 + 1e-300;
    let (mut low, mut high) = (-wide, wide);
    for _ in 0..100 {
        let half = (low + high) / 2.0;
        if above(half) > 0 { low = half } else { high = half }
    }
    let (mut before, mut now, mut all) = (0.0, 1.0f64, 1.0);
    for k in 0..n - 1 {
        let b = if k > 0 { beside[k - 1] } else { 0.0 };
        let next = ((high - middle[k]) * now - b * before) / beside[k];
        (before, now) = (now, next);
        all += now * now;
    }
    (high, now / all.sqrt())
}
