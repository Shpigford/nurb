//! Takes the first unknowns out of a small full table (Cholesky), which is where nearly all the time of `halves.rs` goes.
//!
//! A table is the lower half of a square one, column after column: the columns to take out, `n` high, and the square that is left of it.
//! Every product is added with a single rounding (`mul_add`), which a processor either does in one step or is worked out to the same bit,
//! so all of them get the same numbers.

/// How many columns are taken out at a time, first a few and then all of them together, and the small block that fits into a processor's
/// registers.
const WIDE: usize = 48;
const FEW: usize = 8;
const ROWS: usize = 8;
const COLUMNS: usize = 4;

/// The same numbers in the two orders in which `rest` needs them.
#[derive(Default)]
pub struct Room {
    left: Vec<[f64; ROWS]>,
    top: Vec<[f64; COLUMNS]>,
}

/// Turns `a`, `n` high, into the columns of the root, and takes them out of `square`. Says which one has nothing left to stand on: less than
/// `least` of what it came with.
#[inline(always)]
pub fn take_out(a: &mut [f64], n: usize, square: &mut [f64], least: f64, room: &mut Room) -> Result<(), usize> {
    let k = a.len() / n;
    let came: Vec<f64> = (0..k).map(|j| a[j * n + j]).collect();
    for first in (0..k).step_by(WIDE) {
        let last = (first + WIDE).min(k);
        for from in (first..last).step_by(FEW) {
            let to = (from + FEW).min(last);
            for j in from..to {
                let (done, rest) = a.split_at_mut(j * n);
                let column = &mut rest[j..n];
                for before in from..j {
                    let other = &done[before * n + j..(before + 1) * n];
                    let by = -other[0];
                    for (x, y) in column.iter_mut().zip(other) {
                        *x = y.mul_add(by, *x);
                    }
                }
                if column[0].is_nan() || column[0] <= came[j] * least {
                    return Err(j);
                }
                let by = 1.0 / column[0].sqrt();
                for x in column {
                    *x *= by;
                }
            }
            let (done, rest) = a.split_at_mut(to * n);
            subtract(&done[from * n..], n, to, rest, n, to, last - to, room);
        }
        let (done, rest) = a.split_at_mut(last * n);
        subtract(&done[first * n..], n, last, rest, n, last, k - last, room);
        subtract(&done[first * n..], n, k, square, n - k, 0, n - k, room);
    }
    Ok(())
}

/// Takes what the columns `done` say from row `from` on out of `many` columns of `a`, `high` high, whose middle starts at row `row`.
#[inline(always)]
#[allow(clippy::too_many_arguments)]
fn subtract(done: &[f64], n: usize, from: usize, a: &mut [f64], high: usize, row: usize, many: usize, room: &mut Room) {
    if many == 0 {
        return;
    }
    let (deep, rows) = (done.len() / n, n - from);
    let Room { left, top } = room;
    left.clear();
    left.resize(rows.div_ceil(ROWS) * deep, [0.0; ROWS]);
    top.clear();
    top.resize(many.div_ceil(COLUMNS) * deep, [0.0; COLUMNS]);
    for (p, column) in done.chunks_exact(n).enumerate() {
        strips(&column[from..], &mut left[p..], deep);
        strips(&column[from..from + many], &mut top[p..], deep);
    }
    for (strip, top) in top.chunks_exact(deep).enumerate() {
        let j = strip * COLUMNS;
        for (strip, left) in left.chunks_exact(deep).enumerate().skip(j / ROWS) {
            let i = strip * ROWS;
            let sums = block(left, top);
            // What lies above the middle is written too, and nobody reads it.
            for (c, sums) in sums.iter().enumerate().take(many - j) {
                let at = (j + c) * high + row + i;
                if let Some(whole) = a[at..].first_chunk_mut::<ROWS>()
                    && rows - i >= ROWS
                {
                    for (x, sum) in whole.iter_mut().zip(sums) {
                        *x -= sum;
                    }
                } else {
                    for (x, sum) in a[at..at + rows - i].iter_mut().zip(sums) {
                        *x -= sum;
                    }
                }
            }
        }
    }
}

/// Lays a column out in strips of `N` rows, `deep` apart.
#[inline(always)]
fn strips<const N: usize>(column: &[f64], out: &mut [[f64; N]], deep: usize) {
    let (whole, rest) = column.as_chunks::<N>();
    for (strip, part) in whole.iter().enumerate() {
        out[strip * deep] = *part;
    }
    if !rest.is_empty() {
        out[whole.len() * deep][..rest.len()].copy_from_slice(rest);
    }
}

/// The sums of one small block. Four names and no loop over them, or they don't stay in registers, and that takes four times as long.
#[inline(always)]
fn block(left: &[[f64; ROWS]], top: &[[f64; COLUMNS]]) -> [[f64; ROWS]; COLUMNS] {
    let more = |sum: [f64; ROWS], l: &[f64; ROWS], t: f64| -> [f64; ROWS] { std::array::from_fn(|i| l[i].mul_add(t, sum[i])) };
    let (mut a, mut b, mut c, mut d) = ([0.0; ROWS], [0.0; ROWS], [0.0; ROWS], [0.0; ROWS]);
    for (l, t) in left.iter().zip(top) {
        a = more(a, l, t[0]);
        b = more(b, l, t[1]);
        c = more(c, l, t[2]);
        d = more(d, l, t[3]);
    }
    [a, b, c, d]
}

/// The same for a processor that does four at once.
#[cfg(target_arch = "x86_64")]
#[target_feature(enable = "avx2,fma")]
pub fn take_out_wide(a: &mut [f64], n: usize, square: &mut [f64], least: f64, room: &mut Room) -> Result<(), usize> {
    take_out(a, n, square, least, room)
}
