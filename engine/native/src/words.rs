//! The lines of a drawing as the text a PDF has for them.

/// How many numbers each kind of line has: to a point, straight or bent, or back to where it began.
pub fn numbers(what: u8) -> Option<usize> {
    match what {
        b'm' | b'l' => Some(2),
        b'c' => Some(6),
        b'h' => Some(0),
        _ => None,
    }
}

/// Writes lines into `out`, each in a row of its own: its numbers, then its letter. `at` has all numbers one after the other,
/// across and down by turns, and `put` says where each of them goes. Returns false for a line that isn't one, or when there
/// are more or fewer numbers than the lines have.
pub fn lines(what: &[u8], at: &[f64], put: impl Fn(usize, f64) -> f64, out: &mut Vec<u8>) -> bool {
    let mut rest = at;
    for &what in what {
        let Some((here, after)) = numbers(what).and_then(|many| rest.split_at_checked(many)) else { return false };
        rest = after;
        if !out.is_empty() {
            out.push(b'\n');
        }
        for (i, value) in here.iter().enumerate() {
            thousandths(put(i, *value), out);
            out.push(b' ');
        }
        out.push(what);
    }
    rest.is_empty()
}

/// A number with three places behind the point. What is no number, or larger than any page, is 0.
fn thousandths(value: f64, out: &mut Vec<u8>) {
    let all = (value * 1000.0).round_ties_even();
    let all = if all.abs() < 1e15 { all as i64 } else { 0 };
    if all < 0 {
        out.push(b'-');
    }
    let all = all.unsigned_abs();
    let (whole, part) = (all / 1000, all % 1000);
    let mut digits = [0u8; 20];
    let (mut first, mut left) = (digits.len(), whole);
    loop {
        first -= 1;
        digits[first] = b'0' + (left % 10) as u8;
        left /= 10;
        if left == 0 {
            break;
        }
    }
    out.extend_from_slice(&digits[first..]);
    out.extend_from_slice(&[b'.', b'0' + (part / 100) as u8, b'0' + (part / 10 % 10) as u8, b'0' + (part % 10) as u8]);
}
