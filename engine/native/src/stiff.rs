//! How stiff one cell of plastic is, from its sums (`cut.rs`): a brick with quadratic sides and 27 nodes, which bends and shears right
//! with a single cell across a wall. Its plastic lies in layers across z and is as stiff along x as along y.

use crate::cut::Sums;

pub const NODES: usize = 27;
pub const WIDE: usize = 81;
/// One cell, 81 x 81. Node a + 3 b + 9 c, and its move along x, y and z after each other.
pub type Cell = [f64; WIDE * WIDE];
/// Two nodes of a cell each, 27 x 27, for one pair of slopes.
pub type Pair = [f64; NODES * NODES];

/// The three quadratics on a line from -1 to 1, as sums of 1, x and x^2, and their slopes.
const LINES: [[f64; 3]; 3] = [[0.0, -0.5, 0.5], [1.0, 0.0, -1.0], [0.0, 0.5, 0.5]];
const SLOPES: [[f64; 3]; 3] = [[-0.5, 1.0, 0.0], [0.0, -2.0, 0.0], [0.5, 1.0, 0.0]];

type Table = [[[f64; 5]; 9]; 4];
/// Each product of two of them as powers of x: slope or not of the one, and of the other.
const TABLE: Table = {
    let mut out = [[[0.0; 5]; 9]; 4];
    let mut kind = 0;
    while kind < 4 {
        let (p, q) = (if kind & 1 == 1 { SLOPES } else { LINES }, if kind & 2 == 2 { SLOPES } else { LINES });
        let mut ab = 0;
        while ab < 9 {
            let mut ij = 0;
            while ij < 9 {
                out[kind][ab][ij % 3 + ij / 3] += p[ab / 3][ij % 3] * q[ab % 3][ij / 3];
                ij += 1;
            }
            ab += 1;
        }
        kind += 1;
    }
    out
};

/// The pairs of slopes that are needed. The others are these with the two nodes changed over.
pub const PAIRS: [(usize, usize); 6] = [(0, 0), (1, 1), (2, 2), (0, 1), (1, 2), (0, 2)];

/// For each of `PAIRS`, the sum over the plastic of the slope of one node along the first axis times that of another along the second.
pub fn pairs(sums: &Sums) -> [Pair; 6] {
    PAIRS.map(|(p, q)| {
        let table = |axis: usize| &TABLE[usize::from(p == axis) | usize::from(q == axis) << 1];
        let (x, y, z) = (table(0), table(1), table(2));
        let mut out = [0.0; NODES * NODES];
        for (c, z) in z.iter().enumerate() {
            let mut flat = [0.0; 25];
            for (layer, z) in sums.as_chunks::<25>().0.iter().zip(z) {
                for (flat, sum) in flat.iter_mut().zip(layer) {
                    *flat += sum * z;
                }
            }
            for (b, y) in y.iter().enumerate() {
                let mut line = [0.0; 5];
                for (row, y) in flat.as_chunks::<5>().0.iter().zip(y) {
                    for (line, flat) in line.iter_mut().zip(row) {
                        *line += flat * y;
                    }
                }
                for (a, x) in x.iter().enumerate() {
                    let sum = line[0] * x[0] + line[1] * x[1] + line[2] * x[2] + line[3] * x[3] + line[4] * x[4];
                    out[(a / 3 + b / 3 * 3 + c / 3 * 9) * NODES + a % 3 + b % 3 * 3 + c % 3 * 9] = sum;
                }
            }
        }
        out
    })
}

/// A plastic: how hard it pushes back along the layers (`xx`), across them (`zz`), sideways in between (`xy`, `xz`), and when it is sheared.
#[derive(Clone, Copy)]
pub struct Plastic {
    pub xx: f64,
    pub zz: f64,
    pub xy: f64,
    pub xz: f64,
    pub flat: f64,
    pub upright: f64,
}

impl Plastic {
    /// `across` is how stiff it is across its layers, as a share of along them, and `thin` how much it gets thinner when it is pulled.
    pub fn new(stiff: f64, across: f64, thin: f64) -> Plastic {
        // Pulled along a layer it gets thinner by `thin` both ways, and so it does across, by as much less as it is softer there.
        let (up, side) = (stiff * across, thin * across);
        let rest = (1.0 - thin) - 2.0 * side * thin;
        Plastic {
            xx: stiff * (1.0 - side * thin) / ((1.0 + thin) * rest),
            xy: stiff * (thin + side * thin) / ((1.0 + thin) * rest),
            xz: up * thin / rest,
            zz: up * (1.0 - thin) / rest,
            flat: stiff / (2.0 * (1.0 + thin)),
            upright: up / (2.0 * (1.0 + thin)),
        }
    }

    /// How hard it is pulled (xx, yy, zz, xy, yz, zx) where it is stretched by this much.
    pub fn pulls(&self, e: [f64; 6]) -> [f64; 6] {
        [
            self.xx * e[0] + self.xy * e[1] + self.xz * e[2],
            self.xy * e[0] + self.xx * e[1] + self.xz * e[2],
            self.xz * (e[0] + e[1]) + self.zz * e[2],
            self.flat * e[3],
            self.upright * e[4],
            self.upright * e[5],
        ]
    }
}

/// The stiffness of a cell `size` mm wide.
pub fn cell(sums: &Sums, plastic: &Plastic, size: f64) -> Box<Cell> {
    let [xx, yy, zz, xy, yz, xz] = pairs(sums);
    let (p, half) = (plastic, size / 2.0);
    let mut out = Box::new([0.0; WIDE * WIDE]);
    for a in 0..NODES {
        for b in 0..NODES {
            let (ab, ba) = (a * NODES + b, b * NODES + a);
            let here = [
                [p.xx * xx[ab] + p.flat * yy[ab] + p.upright * zz[ab], p.xy * xy[ab] + p.flat * xy[ba], p.xz * xz[ab] + p.upright * xz[ba]],
                [p.xy * xy[ba] + p.flat * xy[ab], p.xx * yy[ab] + p.flat * xx[ab] + p.upright * zz[ab], p.xz * yz[ab] + p.upright * yz[ba]],
                [p.xz * xz[ba] + p.upright * xz[ab], p.xz * yz[ba] + p.upright * yz[ab], p.zz * zz[ab] + p.upright * (xx[ab] + yy[ab])],
            ];
            for (i, row) in here.iter().enumerate() {
                for (j, one) in row.iter().enumerate() {
                    out[(a * 3 + i) * WIDE + b * 3 + j] = one * half;
                }
            }
        }
    }
    out
}

/// How much each node of a cell counts at a place in it, from -1 to 1 along each axis, and its slopes there.
pub fn shares(at: [f64; 3]) -> ([f64; NODES], [[f64; 3]; NODES]) {
    let line = at.map(|x| LINES.map(|c| c[0] + x * (c[1] + x * c[2])));
    let slope = at.map(|x| SLOPES.map(|c| c[0] + x * c[1]));
    let (mut much, mut slopes) = ([0.0; NODES], [[0.0; 3]; NODES]);
    for n in 0..NODES {
        let (a, b, c) = (n % 3, n / 3 % 3, n / 9);
        much[n] = line[0][a] * line[1][b] * line[2][c];
        slopes[n] = [slope[0][a] * line[1][b] * line[2][c], line[0][a] * slope[1][b] * line[2][c], line[0][a] * line[1][b] * slope[2][c]];
    }
    (much, slopes)
}

/// The mean slopes of each node over the plastic of a cell.
pub fn mean_slopes(sums: &Sums) -> [[f64; 3]; NODES] {
    std::array::from_fn(|n| {
        let nodes = [n % 3, n / 3 % 3, n / 9];
        std::array::from_fn(|axis| {
            let line = |k: usize| if k == axis { &SLOPES[nodes[k]] } else { &LINES[nodes[k]] };
            let (x, y, z) = (line(0), line(1), line(2));
            (0..27).map(|k| x[k % 3] * y[k / 3 % 3] * z[k / 9] * sums[k % 3 + k / 3 % 3 * 5 + k / 9 * 25]).sum::<f64>() / sums[0]
        })
    })
}
