//! The triangles of a picture as one skin: corners that lie on each other are one, and it knows which triangles share an edge.

/// Corners closer than this many parts of a mm are one.
const FINE: f64 = 1e8;

use crate::tone::{self, tone};

pub struct Skin {
    pub points: Vec<[f64; 3]>,
    pub faces: Vec<[u32; 3]>,
    /// Which way each triangle faces, or zero for one without an area.
    pub normals: Vec<[f64; 3]>,
    pub shared: Vec<Shared>,
    /// Which of the five tones each triangle has.
    pub tones: Vec<u8>,
    pub round: tone::Round,
}

/// An edge that exactly two triangles share.
pub struct Shared {
    pub ends: [u32; 2],
    /// The lower number first.
    pub faces: [u32; 2],
    /// The cosine of the angle between the two.
    pub bend: f64,
}

pub enum Wrong {
    /// This triangle has a corner that does not exist.
    Corner(usize),
    TooMany,
}

impl Skin {
    pub fn new(points: &[[f64; 3]], faces: &[[i64; 3]]) -> Result<Skin, Wrong> {
        // Numbers of corners and triangles fit in 32 bits, and one is left for "none".
        if points.len() >= u32::MAX as usize || faces.len() >= u32::MAX as usize / 3 {
            return Err(Wrong::TooMany);
        }
        let (points, faces) = weld(points, faces)?;
        let normals: Vec<_> = faces.iter().map(|face| normal(face.map(|corner| points[corner as usize]))).collect();
        let shared = shared(&faces, points.len(), &normals);
        let tones: Vec<u8> = normals.iter().map(|normal| tone(*normal) as u8).collect();
        let round = round(&points, &faces, &normals, &tones, &shared);
        Ok(Skin { points, faces, normals, shared, tones, round })
    }

    /// The edges to stroke and a triangle each is seen on: a crease sharper than `sharp` (a cosine) between two visible
    /// triangles, or where one faces the eye and the other doesn't. The creases of a `sculpted` surface are its texture.
    pub fn edges(&self, visible: &[u8], sculpted: Option<&[u8]>, sharp: f64) -> (Vec<[i32; 2]>, Vec<i32>) {
        let (mut ends, mut owner) = (Vec::new(), Vec::new());
        for edge in &self.shared {
            let [a, b] = edge.faces.map(|face| face as usize);
            let seen = (visible[a] != 0, visible[b] != 0);
            let drawn = match seen {
                (false, false) => false,
                (true, true) => edge.bend < sharp && sculpted.is_none_or(|rough| rough[a] == 0 && rough[b] == 0),
                _ => true,
            };
            if drawn {
                ends.push(edge.ends.map(|end| end as i32));
                owner.push(if seen.0 { a } else { b } as i32);
            }
        }
        (ends, owner)
    }
}

type Welded = (Vec<[f64; 3]>, Vec<[u32; 3]>);

/// The same triangles on corners of which no two lie on each other, in the order they come first, without those nobody uses.
fn weld(points: &[[f64; 3]], faces: &[[i64; 3]]) -> Result<Welded, Wrong> {
    const NEW: u32 = u32::MAX;
    let mut used = vec![false; points.len()];
    for (number, face) in faces.iter().enumerate() {
        for corner in face {
            *usize::try_from(*corner).ok().and_then(|at| used.get_mut(at)).ok_or(Wrong::Corner(number))? = true;
        }
    }
    let slots = (points.len() * 2).next_power_of_two().max(16);
    let mut table = vec![NEW; slots];
    let (mut kept, mut keys, mut becomes): (Vec<[f64; 3]>, Vec<[i64; 3]>, Vec<u32>) = (Vec::new(), Vec::new(), vec![NEW; points.len()]);
    for (at, point) in points.iter().enumerate() {
        if !used[at] {
            continue;
        }
        let key = point.map(|part| (part * FINE).round_ties_even() as i64);
        let mut slot = scattered(key) as usize & (slots - 1);
        becomes[at] = loop {
            let there = table[slot];
            if there == NEW {
                table[slot] = kept.len() as u32;
                kept.push(*point);
                keys.push(key);
                break table[slot];
            }
            if keys[there as usize] == key {
                break there;
            }
            slot = (slot + 1) & (slots - 1);
        };
    }
    Ok((kept, faces.iter().map(|face| face.map(|corner| becomes[corner as usize])).collect()))
}

fn scattered(key: [i64; 3]) -> u64 {
    let mut out = 0u64;
    for part in key {
        out = (out ^ part as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15);
        out ^= out >> 32;
    }
    out
}

/// As trimesh works it out, to the last digit, because the tone of a face at 45 degrees hangs on that.
fn normal([a, b, c]: [[f64; 3]; 3]) -> [f64; 3] {
    let (u, v): ([f64; 3], [f64; 3]) = (std::array::from_fn(|i| b[i] - a[i]), std::array::from_fn(|i| c[i] - b[i]));
    let cross = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    let long = dot(cross, cross).sqrt();
    if long > f64::EPSILON * 100.0 {
        let share = 1.0 / long;
        cross.map(|part| part * share)
    } else {
        [0.0; 3]
    }
}

pub fn dot(a: [f64; 3], b: [f64; 3]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

/// Every edge that exactly two triangles share. The edges are put in order by their lower end, by counting, and the few at
/// each corner are then compared with each other.
fn shared(faces: &[[u32; 3]], points: usize, normals: &[[f64; 3]]) -> Vec<Shared> {
    let edges = |face: &[u32; 3]| {
        let [a, b, c] = *face;
        [[a.min(b), a.max(b)], [b.min(c), b.max(c)], [c.min(a), c.max(a)]]
    };
    let mut start = vec![0u32; points + 1];
    for face in faces {
        for [low, _] in edges(face) {
            start[low as usize + 1] += 1;
        }
    }
    for at in 0..points {
        start[at + 1] += start[at];
    }
    let mut at = start.clone();
    let mut sorted = vec![[0u32; 2]; faces.len() * 3];
    for (number, face) in faces.iter().enumerate() {
        for [low, high] in edges(face) {
            let place = &mut at[low as usize];
            sorted[*place as usize] = [high, number as u32];
            *place += 1;
        }
    }
    let mut out = Vec::with_capacity(faces.len() * 3 / 2);
    for low in 0..points {
        let here = &mut sorted[start[low] as usize..start[low + 1] as usize];
        here.sort_unstable();
        for same in here.chunk_by(|a, b| a[0] == b[0]) {
            let [[high, a], [_, b]] = *same else { continue };
            if a != b {
                let bend = dot(normals[a as usize], normals[b as usize]).clamp(-1.0, 1.0);
                out.push(Shared { ends: [low as u32, high], faces: [a, b], bend });
            }
        }
    }
    out
}

/// Two triangles that meet flatter than this many degrees are one curved surface.
const ROUND: f64 = 12.0;

/// Where the border between two tones runs over a curved surface, it runs through its triangles. By whole triangles it had
/// teeth: a bowl's wall looked as if dark splinters stuck in it. So those near such a border know which way the surface
/// faces at each of their corners.
fn round(points: &[[f64; 3]], faces: &[[u32; 3]], normals: &[[f64; 3]], tones: &[u8], shared: &[Shared]) -> tone::Round {
    let flat = ROUND.to_radians().cos();
    let curves = |edge: &&Shared| edge.bend > flat;
    let mut near = vec![false; points.len()];
    let mut any = false;
    for edge in shared.iter().filter(curves) {
        let [a, b] = edge.faces.map(|face| face as usize);
        if tones[a] != tones[b] {
            any = true;
            faces[a].iter().chain(&faces[b]).for_each(|corner| near[*corner as usize] = true);
        }
    }
    if !any {
        return tone::Round::default();
    }
    // The triangles that touch the border, and those around them for how the surface bends there.
    let touches = |near: &[bool], face: &[u32; 3]| face.iter().any(|corner| near[*corner as usize]);
    let touching: Vec<bool> = faces.iter().map(|face| touches(&near, face)).collect();
    for (face, _) in faces.iter().zip(&touching).filter(|(_, touching)| **touching) {
        face.iter().for_each(|corner| near[*corner as usize] = true);
    }
    const NONE: u32 = u32::MAX;
    let mut place = vec![NONE; faces.len()];
    let mut curved = Vec::new();
    for (number, face) in faces.iter().enumerate() {
        if touches(&near, face) {
            place[number] = curved.len() as u32;
            curved.push(number);
        }
    }
    // Each surface by itself, so a sharp rim doesn't bend the wall below it.
    let mut surface: Vec<u32> = (0..curved.len() as u32).collect();
    fn first(of: &mut [u32], mut at: u32) -> u32 {
        while of[at as usize] != at {
            of[at as usize] = of[of[at as usize] as usize];
            at = of[at as usize];
        }
        at
    }
    for edge in shared.iter().filter(curves) {
        let [a, b] = edge.faces.map(|face| place[face as usize]);
        if a != NONE && b != NONE {
            let (a, b) = (first(&mut surface, a), first(&mut surface, b));
            surface[a.max(b) as usize] = a.min(b);
        }
    }
    // The corners in question, those at each point together, by counting.
    let at_border = |row: usize| faces[curved[row]].iter().enumerate().filter(|(_, corner)| near[**corner as usize]);
    let mut start = vec![0u32; points.len() + 1];
    for row in 0..curved.len() {
        at_border(row).for_each(|(_, corner)| start[*corner as usize + 1] += 1);
    }
    for at in 0..points.len() {
        start[at + 1] += start[at];
    }
    let mut place = start.clone();
    let mut corners = vec![0u32; start[points.len()] as usize];
    for row in 0..curved.len() {
        for (i, corner) in at_border(row) {
            let to = &mut place[*corner as usize];
            corners[*to as usize] = (row * 3 + i) as u32;
            *to += 1;
        }
    }
    let of: Vec<u32> = (0..curved.len() as u32).map(|row| first(&mut surface, row)).collect();
    let mut ways = vec![[0.0; 3]; curved.len() * 3];
    let mut angles: Vec<(u32, u32, f64)> = Vec::new();
    for point in start.windows(2) {
        let here = &corners[point[0] as usize..point[1] as usize];
        angles.clear();
        // Each triangle counts by its angle there, or a flat wall in two would pull twice as hard as one in one.
        angles.extend(here.iter().map(|at| {
            let row = (*at / 3) as usize;
            (*at, of[row], angle(faces[curved[row]].map(|corner| points[corner as usize]), (*at % 3) as usize))
        }));
        for (n, (_, its, _)) in angles.iter().enumerate() {
            // Few surfaces meet at a point, and each is done with its first triangle.
            if angles[..n].iter().any(|before| before.1 == *its) {
                continue;
            }
            let same = || angles[n..].iter().filter(|one| one.1 == *its);
            let mut sum = [0.0; 3];
            for (at, _, angle) in same() {
                let normal = normals[curved[(*at / 3) as usize]];
                (0..3).for_each(|i| sum[i] += normal[i] * angle);
            }
            let long = dot(sum, sum).sqrt().max(1e-12);
            same().for_each(|(at, ..)| ways[*at as usize] = sum.map(|part| part / long));
        }
    }
    let mut out = tone::Round { row: vec![-1; faces.len()], ..Default::default() };
    for (number, ways) in curved.iter().zip(ways.as_chunks::<3>().0) {
        if touching[*number] && ways.iter().any(|way| tone(*way) as u8 != tones[*number]) {
            out.row[*number] = out.ways.len() as i32;
            out.ways.push(*ways);
        }
    }
    out
}

/// The angle of a triangle at one of its corners.
fn angle(corner: [[f64; 3]; 3], at: usize) -> f64 {
    let side = |to: usize| -> [f64; 3] {
        let way: [f64; 3] = std::array::from_fn(|i| corner[to][i] - corner[at][i]);
        let long = dot(way, way).sqrt().max(1e-12);
        way.map(|part| part / long)
    };
    dot(side((at + 1) % 3), side((at + 2) % 3)).clamp(-1.0, 1.0).acos()
}
