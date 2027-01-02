//! The compiled part of nurb's engine, `nurb._native`: loops over pixels, triangles and points that numpy can't do fast.
//!
//! A new function gets its loop in a file beside this one, in plain Rust on slices, and a few lines down here that check what
//! Python hands over, run it without the GIL and give the answer back. Its tests are in Python, like all others, and
//! `engine/tests/test_native.py` tries to break the border. `engine/CLAUDE.md` says what else belongs to it.

mod border;
mod front;
mod lines;
mod picture;
mod tone;

use pyo3::prelude::*;

#[pymodule]
mod _native {
    use pyo3::buffer::PyBuffer;
    use pyo3::exceptions::PyIndexError;
    use pyo3::prelude::*;
    use pyo3::types::PyByteArray;

    use crate::{border, front, lines, picture, tone};

    /// What this was built from. Whatever keeps an answer of this module on disk names it.
    #[pymodule_export]
    const SOURCES: &str = env!("NURB_NATIVE_SOURCES");

    /// An RGBA picture at half its size, (h, w, 4) bytes: the mean of each four pixels, weighted by how opaque they are.
    #[pyfunction]
    fn halve<'py>(py: Python<'py>, image: PyBuffer<u8>) -> PyResult<Bound<'py, PyByteArray>> {
        let [h, w, _] = border::shape(&image, "image", [None, None, Some(4)])?;
        let pixels = border::pixels(&image, "image")?;
        border::bytes(py, (h / 2) * (w / 2) * 4, |out| picture::halve(pixels, w, out))
    }

    /// Which triangle is in front in each pixel: writes how near it is into `depth` and its number into `first`, both (h, w).
    #[pyfunction]
    fn fill(
        py: Python<'_>,
        points: PyBuffer<f64>,
        near: PyBuffer<f64>,
        faces: PyBuffer<i64>,
        drawn: PyBuffer<u8>,
        mut depth: PyBuffer<f64>,
        mut first: PyBuffer<i32>,
    ) -> PyResult<()> {
        let points = border::rows::<f64, 2>(py, &points, "points")?;
        let near = border::list(py, &near, "near", points.len())?;
        let faces = border::rows::<i64, 3>(py, &faces, "faces")?;
        let drawn = border::list(py, &drawn, "drawn", faces.len())?;
        let [h, w] = border::shape(&depth, "depth", [None, None])?;
        border::shape(&first, "first", [Some(h), Some(w)])?;
        border::apart(&depth, &first)?;
        let (depth, first) = (border::room(&mut depth, "depth")?, border::room(&mut first, "first")?);
        let all = front::Triangles { at: &points, near: &near, faces: &faces, drawn: &drawn };
        py.detach(|| front::fill(&all, w, h, depth, first))
            .map_err(|face| PyIndexError::new_err(format!("triangle {face} has a corner that isn't there")))
    }

    /// Gives each pixel of `color`, (h, w, 4) bytes, the color of the triangle in front of it, and nothing where there is none.
    #[pyfunction]
    fn flat(py: Python<'_>, first: PyBuffer<i32>, colors: PyBuffer<u8>, mut color: PyBuffer<u8>) -> PyResult<()> {
        let [h, w] = border::shape(&first, "first", [None, None])?;
        border::shape(&color, "color", [Some(h), Some(w), Some(4)])?;
        border::apart(&first, &color)?;
        let (first, colors) = (border::pixels(&first, "first")?, border::rows::<u8, 3>(py, &colors, "colors")?);
        let color = border::room(&mut color, "color")?;
        py.detach(|| tone::flat(first, &colors, color)).map_err(no_triangle)
    }

    /// Lets the border between two tones run through the triangles of a curved surface. `row` has for each triangle its row in
    /// the others or -1, `corners` its corners on the picture, `ways` how the surface faces there, `tones` its five colors.
    #[pyfunction]
    fn round(
        py: Python<'_>,
        first: PyBuffer<i32>,
        row: PyBuffer<i32>,
        corners: PyBuffer<f64>,
        ways: PyBuffer<f64>,
        tones: PyBuffer<u8>,
        mut color: PyBuffer<u8>,
    ) -> PyResult<()> {
        let [h, w] = border::shape(&first, "first", [None, None])?;
        border::shape(&color, "color", [Some(h), Some(w), Some(4)])?;
        border::apart(&first, &color)?;
        let first = border::pixels(&first, "first")?;
        let row = row.to_vec(py)?;
        let corners = border::rows::<f64, 6>(py, &corners, "corners")?;
        let ways = border::rows::<f64, 9>(py, &ways, "ways")?;
        let tones = border::rows::<u8, 15>(py, &tones, "tones")?;
        let bent = tone::Bent { row: &row, corners: &corners, ways: &ways, tones: &tones };
        let color = border::room(&mut color, "color")?;
        py.detach(|| tone::round(first, w, &bent, color)).map_err(no_triangle)
    }

    fn no_triangle(number: i32) -> PyErr {
        PyIndexError::new_err(format!("there is no triangle {number}"))
    }

    /// Writes into `out`, (h, w) int16, which line is drawn in each pixel, and -1 beside them. `ends` has for each edge both
    /// its ends: across, down and how near to the eye, `line` its line. What is farther than `depth` by `slack` is hidden.
    #[pyfunction]
    fn stroke(
        py: Python<'_>,
        ends: PyBuffer<f64>,
        line: PyBuffer<i16>,
        depth: PyBuffer<f64>,
        slack: f64,
        wide: f64,
        mut out: PyBuffer<i16>,
    ) -> PyResult<()> {
        let ends = border::rows::<f64, 6>(py, &ends, "ends")?;
        let line = border::list(py, &line, "line", ends.len())?;
        let [h, w] = border::shape(&depth, "depth", [None, None])?;
        border::shape(&out, "out", [Some(h), Some(w)])?;
        border::apart(&depth, &out)?;
        let (depth, out) = (border::pixels(&depth, "depth")?, border::room(&mut out, "out")?);
        let edges = lines::Edges { ends: &ends, line: &line };
        py.detach(|| lines::stroke(&edges, depth, w, h, slack, wide, out));
        Ok(())
    }

    /// Draws those lines on `color`, (h, w, 4) bytes, in their `tones`, fainter where they crowd in cells of `cell` pixels.
    #[pyfunction]
    fn draw_lines(
        py: Python<'_>,
        line: PyBuffer<i16>,
        depth: PyBuffer<f64>,
        tones: PyBuffer<u8>,
        cell: usize,
        edge: usize,
        mut color: PyBuffer<u8>,
    ) -> PyResult<()> {
        let [h, w] = border::shape(&line, "line", [None, None])?;
        border::shape(&depth, "depth", [Some(h), Some(w)])?;
        border::shape(&color, "color", [Some(h), Some(w), Some(4)])?;
        border::apart(&line, &color)?;
        border::apart(&depth, &color)?;
        let (line, depth) = (border::pixels(&line, "line")?, border::pixels(&depth, "depth")?);
        let tones = border::rows::<u8, 3>(py, &tones, "tones")?;
        let color = border::room(&mut color, "color")?;
        py.detach(|| lines::draw(line, depth, w, h, &tones, cell, edge, color))
            .map_err(|line| PyIndexError::new_err(format!("line {line} has no color")))
    }
}
