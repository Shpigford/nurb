//! Shapes as they are seen from one side, each at all the places where it is.

use std::sync::Arc;

use crate::front::{self, Triangle};
use crate::lines;
use crate::skin::{Skin, dot};
use crate::tone;

/// How the world is looked at.
pub struct Camera {
    /// This point of the world is at `at` on the picture.
    pub middle: [f64; 3],
    /// How far a mm of the world goes across and down on the picture, in pixels, and towards the eye, in mm.
    pub across: [f64; 3],
    pub down: [f64; 3],
    pub towards: [f64; 3],
    pub at: [f64; 2],
}

impl Camera {
    /// How far something that reaches so far in the world goes across, down and towards the eye.
    fn way(&self, from: [f64; 3]) -> [f64; 3] {
        [dot(from, self.across), dot(from, self.down), dot(from, self.towards)]
    }

    fn project(&self, point: [f64; 3]) -> [f64; 3] {
        let [x, y, near] = self.way(std::array::from_fn(|i| point[i] - self.middle[i]));
        snapped([x + self.at[0], y + self.at[1], near])
    }
}

/// Corners lie on a grid this fine, in parts of a pixel and of a mm. Edges often end exactly where two pixels meet, and without
/// it the last digit of a sum decides which of them has the line: another one on another processor.
const GRID: f64 = (1 << 16) as f64;

fn snapped(at: [f64; 3]) -> [f64; 3] {
    at.map(|part| (part * GRID).round_ties_even() * (1.0 / GRID))
}

pub struct Shape {
    pub skin: Arc<Skin>,
    /// Which body each triangle is of, counted from that of the place, or nothing when there is only one.
    pub body: Option<Vec<i32>>,
    /// The triangles of a sculpted surface, whose creases are its texture.
    pub rough: Option<Vec<u8>>,
}

pub struct Place {
    pub shape: usize,
    /// How far from where the shape is.
    pub shift: [f64; 3],
    pub body: i32,
}

/// A shape from that side.
struct Seen {
    shape: Shape,
    /// Its corners across, down and how near to the eye.
    at: Vec<[f64; 3]>,
    /// The triangles that are drawn.
    drawn: Vec<u32>,
    shown: Vec<bool>,
}

pub struct Scene {
    shapes: Vec<Seen>,
    places: Vec<Place>,
    /// The number of the first triangle of each place, and of the one after the last.
    first: Vec<usize>,
}

/// What looks away from the eye by less than this is seen from its edge.
const EDGEWISE: f64 = 1e-6;

impl Scene {
    /// Every place has to have a shape, and `body` and `rough` of it one for each triangle. Drawn are the triangles that face
    /// the eye, or with `away` all others.
    pub fn new(shapes: Vec<Shape>, mut places: Vec<Place>, camera: &Camera, away: bool) -> Scene {
        let shapes: Vec<_> = shapes
            .into_iter()
            .map(|shape| {
                let at = shape.skin.points.iter().map(|point| camera.project(*point)).collect();
                let shown: Vec<_> = shape.skin.normals.iter().map(|normal| (dot(*normal, camera.towards) > EDGEWISE) != away).collect();
                let drawn = shown.iter().enumerate().filter(|(_, shown)| **shown).map(|(number, _)| number as u32).collect();
                Seen { shape, at, drawn, shown }
            })
            .collect();
        let mut first = vec![0];
        for place in &mut places {
            place.shift = snapped(camera.way(place.shift));
            first.push(first[first.len() - 1] + shapes[place.shape].shown.len());
        }
        Scene { shapes, places, first }
    }

    /// See `front::fill`.
    pub fn fill(&self, w: usize, h: usize, near: &mut [f64], front: &mut [i32]) {
        let corners = |place: u32, triangle: u32| {
            let place = &self.places[place as usize];
            let seen = &self.shapes[place.shape];
            seen.shape.skin.faces[triangle as usize].map(|corner| moved(seen.at[corner as usize], place.shift))
        };
        let all = self.places.iter().enumerate().flat_map(|(number, place)| {
            let (first, number) = (self.first[number], number as u32);
            let one = move |triangle: &u32| Triangle { part: number, triangle: *triangle, number: (first + *triangle as usize) as i32 };
            self.shapes[place.shape].drawn.iter().map(one)
        });
        front::fill(all, corners, w, h, near, front);
    }

    /// Gives each pixel the color of the triangle in front of it, and nothing where there is none. `colors` has for each body
    /// its color in the five tones. Returns the number of a triangle that isn't there or whose body has no color.
    pub fn paint(&self, front: &[i32], w: usize, colors: &[[u8; 15]], out: &mut [u8]) -> Result<(), i32> {
        let (pixels, _) = out.as_chunks_mut::<4>();
        let mut here = 0;
        for (y, (front, pixels)) in front.chunks_exact(w.max(1)).zip(pixels.chunks_exact_mut(w.max(1))).enumerate() {
            let mut x = 0;
            // A row shows the same triangle many times in a row.
            for run in front.chunk_by(|a, b| a == b) {
                let to = &mut pixels[x..x + run.len()];
                if let Ok(number) = usize::try_from(run[0]) {
                    if number >= self.first[self.places.len()] {
                        return Err(run[0]);
                    }
                    if !(self.first[here]..self.first[here + 1]).contains(&number) {
                        here = self.first.partition_point(|first| *first <= number) - 1;
                    }
                    let (place, triangle) = (&self.places[here], number - self.first[here]);
                    let seen = &self.shapes[place.shape];
                    let colors = of(colors, seen.shape.body_of(place, triangle)).ok_or(run[0])?;
                    let skin = &seen.shape.skin;
                    let corner = |i: usize| moved(seen.at[skin.faces[triangle][i] as usize], place.shift);
                    tone::paint(skin, triangle, corner, colors, x, y, to);
                } else {
                    to.fill([0; 4]);
                }
                x += run.len();
            }
        }
        Ok(())
    }

    /// Writes the line of each stroked pixel, and -1 beside them. Stroked are creases sharper than `sharp` (a cosine) between
    /// two drawn triangles, and where one is drawn and the other isn't. `line` is that of each body. Returns the number of a
    /// body that has none.
    pub fn stroke(&self, line: &[i16], sharp: f64, pen: &lines::Pen, out: &mut [i16]) -> Result<(), i32> {
        // What is stroked of each shape: the two ends, and a triangle the edge is seen on.
        let strokes: Vec<Vec<([u32; 2], usize)>> = self.shapes.iter().map(|seen| seen.strokes(sharp)).collect();
        let mut all = Vec::with_capacity(self.places.iter().map(|place| strokes[place.shape].len()).sum());
        for place in &self.places {
            let seen = &self.shapes[place.shape];
            for (ends, owner) in &strokes[place.shape] {
                let body = seen.shape.body_of(place, *owner);
                let ends = ends.map(|end| moved(seen.at[end as usize], place.shift));
                all.push(lines::Stroke { ends, line: *of(line, body).ok_or(body)? });
            }
        }
        pen.stroke(&all, out);
        Ok(())
    }
}

impl Shape {
    fn body_of(&self, place: &Place, triangle: usize) -> i32 {
        place.body.saturating_add(self.body.as_ref().map_or(0, |body| body[triangle]))
    }
}

impl Seen {
    fn strokes(&self, sharp: f64) -> Vec<([u32; 2], usize)> {
        let smooth = |a: usize, b: usize| self.shape.rough.as_ref().is_none_or(|rough| rough[a] == 0 && rough[b] == 0);
        let edges = self.shape.skin.shared.iter().filter_map(|edge| {
            let [a, b] = edge.faces.map(|face| face as usize);
            let owner = match (self.shown[a], self.shown[b]) {
                (true, true) if edge.bend < sharp && smooth(a, b) => a,
                (true, false) => a,
                (false, true) => b,
                _ => return None,
            };
            Some((edge.ends, owner))
        });
        edges.collect()
    }
}

#[inline(always)]
fn moved(at: [f64; 3], shift: [f64; 3]) -> [f64; 3] {
    [at[0] + shift[0], at[1] + shift[1], at[2] + shift[2]]
}

fn of<T>(list: &[T], body: i32) -> Option<&T> {
    usize::try_from(body).ok().and_then(|body| list.get(body))
}
