//! Shapes as they are seen from one side, each at all the places where it is.

use std::sync::Arc;

use crate::front::{self, Triangles};
use crate::lines;
use crate::skin::Skin;
use crate::tone;

/// One shape on the picture.
pub struct Shape {
    pub skin: Arc<Skin>,
    /// Its corners in pixels, and how near each is to the eye.
    pub at: Vec<[f64; 2]>,
    pub near: Vec<f64>,
    /// Which of its triangles are drawn: those that face the eye.
    pub drawn: Vec<u8>,
    /// Which body each triangle is of, counted from that of the place, or nothing when there is only one.
    pub body: Option<Vec<i32>>,
    /// The triangles of a sculpted surface, whose creases are its texture.
    pub rough: Option<Vec<u8>>,
}

pub struct Place {
    pub shape: usize,
    /// How far from where the shape is: across, down and towards the eye.
    pub shift: [f64; 3],
    pub body: i32,
}

pub struct Scene {
    pub shapes: Vec<Shape>,
    pub places: Vec<Place>,
    /// The number of the first triangle of each place, and of the one after the last.
    pub first: Vec<usize>,
}

impl Scene {
    /// Every array has to be as long as the skin says, and every place has to have a shape.
    pub fn new(shapes: Vec<Shape>, places: Vec<Place>) -> Scene {
        let mut first = vec![0];
        for place in &places {
            first.push(first[first.len() - 1] + shapes[place.shape].drawn.len());
        }
        Scene { shapes, places, first }
    }

    /// See `front::fill`.
    pub fn fill(&self, w: usize, h: usize, near: &mut [f64], front: &mut [i32]) -> Result<(), usize> {
        let parts: Vec<_> = self.places.iter().map(|place| {
            let shape = &self.shapes[place.shape];
            Triangles { at: &shape.at, near: &shape.near, faces: &shape.skin.faces, drawn: &shape.drawn, shift: place.shift }
        });
        front::fill(&parts.collect::<Vec<_>>(), w, h, near, front)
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
                    let shape = &self.shapes[place.shape];
                    let body = place.body + shape.body.as_ref().map_or(0, |body| body[triangle]);
                    let colors = usize::try_from(body).ok().and_then(|body| colors.get(body)).ok_or(run[0])?;
                    let corner = |i: usize| {
                        let [right, down] = shape.at[shape.skin.faces[triangle][i] as usize];
                        [right + place.shift[0], down + place.shift[1]]
                    };
                    tone::paint(&shape.skin, triangle, corner, colors, x, y, to);
                } else {
                    to.fill([0; 4]);
                }
                x += run.len();
            }
        }
        Ok(())
    }

    /// Writes the line of each stroked pixel into `out`, as `lines::stroke` does. Stroked are creases sharper than `sharp` (a
    /// cosine) between two drawn triangles, and where one is drawn and the other isn't. `line` is that of each body. Returns
    /// the number of one that has none.
    #[allow(clippy::too_many_arguments)]
    pub fn stroke(
        &self,
        line: &[i16],
        depth: &[f64],
        w: usize,
        h: usize,
        sharp: f64,
        slack: f64,
        wide: f64,
        out: &mut [i16],
    ) -> Result<(), i32> {
        let mut pen = lines::Pen::new(depth, w, h, slack, wide, out);
        for place in &self.places {
            let shape = &self.shapes[place.shape];
            for edge in &shape.skin.shared {
                let [a, b] = edge.faces.map(|face| face as usize);
                let smooth = || shape.rough.as_ref().is_none_or(|rough| rough[a] == 0 && rough[b] == 0);
                let owner = match (shape.drawn[a] != 0, shape.drawn[b] != 0) {
                    (false, false) => continue,
                    (true, true) if edge.bend < sharp && smooth() => a,
                    (true, true) => continue,
                    (true, false) => a,
                    (false, true) => b,
                };
                let body = place.body + shape.body.as_ref().map_or(0, |body| body[owner]);
                let line = usize::try_from(body).ok().and_then(|body| line.get(body)).ok_or(body)?;
                let end = |i: usize| {
                    let at = edge.ends[i] as usize;
                    [shape.at[at][0] + place.shift[0], shape.at[at][1] + place.shift[1], shape.near[at] + place.shift[2]]
                };
                pen.stroke(end(0), end(1), *line);
            }
        }
        Ok(())
    }
}
