//! The compiled part of nurb's engine, `nurb._native`: loops over pixels, triangles and points that numpy can't do fast.
//!
//! A new function gets its loop in a file beside this one, in plain Rust on slices, and a few lines down here that check what
//! Python hands over, run it without the GIL and give the answer back. Its tests are in Python, like all others, and
//! `engine/tests/test_native.py` tries to break the border. `engine/CLAUDE.md` says what else belongs to it.

mod border;
mod depth;
mod front;
mod lines;
mod picture;
mod skin;
mod tone;

use pyo3::prelude::*;

#[pymodule]
mod _native {
    use pyo3::buffer::PyBuffer;
    use pyo3::exceptions::{PyIndexError, PyValueError};
    use pyo3::prelude::*;
    use pyo3::types::PyByteArray;

    use crate::{border, depth, front, lines, picture, skin, tone};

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
        depth: PyBuffer<f64>,
        first: PyBuffer<i32>,
    ) -> PyResult<()> {
        filled(py, &points, &near, &border::rows::<i64, 3>(py, &faces, "faces")?, &drawn, depth, first)
    }

    fn filled<T: Copy + Sync + TryInto<usize>>(
        py: Python<'_>,
        points: &PyBuffer<f64>,
        near: &PyBuffer<f64>,
        faces: &[[T; 3]],
        drawn: &PyBuffer<u8>,
        mut depth: PyBuffer<f64>,
        mut first: PyBuffer<i32>,
    ) -> PyResult<()> {
        let points = border::rows::<f64, 2>(py, points, "points")?;
        let near = border::list(py, near, "near", points.len())?;
        let drawn = border::list(py, drawn, "drawn", faces.len())?;
        let [h, w] = border::shape(&depth, "depth", [None, None])?;
        border::shape(&first, "first", [Some(h), Some(w)])?;
        border::apart(&depth, &first)?;
        let (depth, first) = (border::room(&mut depth, "depth")?, border::room(&mut first, "first")?);
        let all = front::Triangles { at: &points, near: &near, faces, drawn: &drawn };
        py.detach(|| front::fill(&all, w, h, depth, first)).map_err(no_corner)
    }

    /// The colors of a picture, RGBA, and for each pixel the number of its own, or None when it has more than 256. The picture
    /// is (h, w, 3) or (h, w, 4) bytes.
    #[pyfunction]
    #[allow(clippy::type_complexity)]
    fn palette<'py>(py: Python<'py>, image: PyBuffer<u8>) -> PyResult<Option<(Bound<'py, PyByteArray>, Bound<'py, PyByteArray>)>> {
        let [_, _, channels] = border::shape(&image, "image", [None; 3])?;
        let pixels = border::pixels(&image, "image")?;
        let found = match channels {
            3 => py.detach(|| picture::palette::<3>(pixels)),
            4 => py.detach(|| picture::palette::<4>(pixels)),
            _ => return Err(PyValueError::new_err(format!("image has {channels} channels and has to have 3 or 4"))),
        };
        Ok(found.map(|(colors, numbers)| (border::give(py, colors.as_flattened()), border::give(py, &numbers))))
    }

    /// How deep triangles are in each pixel: writes the lowest and the highest into `low` and `high`, inf and -inf where
    /// nothing is. `x`, `y` and `z` are their corners, (n, 3), and `pictures` has for each the rows and columns of the picture it
    /// is drawn into and where in `low` and `high` that begins, (n, 3).
    #[pyfunction]
    #[allow(clippy::too_many_arguments)]
    fn depths(
        py: Python<'_>,
        x: PyBuffer<f64>,
        y: PyBuffer<f64>,
        z: PyBuffer<f64>,
        pictures: PyBuffer<i64>,
        mut low: PyBuffer<f64>,
        mut high: PyBuffer<f64>,
    ) -> PyResult<()> {
        let (x, y, z) = (border::rows::<f64, 3>(py, &x, "x")?, border::rows::<f64, 3>(py, &y, "y")?, border::rows::<f64, 3>(py, &z, "z")?);
        let pictures = border::rows::<i64, 3>(py, &pictures, "pictures")?;
        if [y.len(), z.len(), pictures.len()] != [x.len(); 3] {
            return Err(PyValueError::new_err("x, y, z and pictures have a row for each triangle"));
        }
        let [size] = border::shape(&low, "low", [None])?;
        border::shape(&high, "high", [Some(size)])?;
        border::apart(&low, &high)?;
        let pictures = pictures.into_iter().map(|[tall, wide, first]| {
            let whole = |number: i64| usize::try_from(number).ok();
            let (tall, wide, first) = (whole(tall)?, whole(wide)?, whole(first)?);
            (tall.checked_mul(wide)?.checked_add(first)? <= size).then_some(depth::Picture { tall, wide, first })
        });
        let pictures = pictures
            .collect::<Option<Vec<_>>>()
            .ok_or_else(|| PyIndexError::new_err(format!("a picture doesn't lie in the {size} pixels")))?;
        let (low, high) = (border::room(&mut low, "low")?, border::room(&mut high, "high")?);
        py.detach(|| depth::depths(&x, &y, &z, &pictures, low, high));
        Ok(())
    }

    /// The triangles of a picture as one skin: corners that lie on each other are one. `points` are the corners, (n, 3), and
    /// `faces` has three of them for each triangle, (m, 3). The triangles keep their order.
    #[pyclass(frozen)]
    struct Skin(skin::Skin);

    #[pymethods]
    impl Skin {
        #[new]
        fn new(py: Python<'_>, points: PyBuffer<f64>, faces: PyBuffer<i64>) -> PyResult<Self> {
            let (points, faces) = (border::rows::<f64, 3>(py, &points, "points")?, border::rows::<i64, 3>(py, &faces, "faces")?);
            py.detach(|| skin::Skin::new(&points, &faces)).map(Skin).map_err(|wrong| match wrong {
                skin::Wrong::Corner(face) => no_corner(face),
                skin::Wrong::TooMany => PyValueError::new_err("more than two billion corners or triangles"),
            })
        }

        /// The corners that are left, float64.
        #[getter]
        fn points<'py>(&self, py: Python<'py>) -> Bound<'py, PyByteArray> {
            border::give(py, self.0.points.as_flattened())
        }

        /// Three of those for each triangle, uint32.
        #[getter]
        fn faces<'py>(&self, py: Python<'py>) -> Bound<'py, PyByteArray> {
            border::give(py, self.0.faces.as_flattened())
        }

        /// Which way each triangle faces, float64.
        #[getter]
        fn normals<'py>(&self, py: Python<'py>) -> Bound<'py, PyByteArray> {
            border::give(py, self.0.normals.as_flattened())
        }

        /// The edges to stroke, as the numbers of two corners (int32), and a triangle that each is seen on (int32).
        #[pyo3(signature = (visible, sharp, sculpted = None))]
        fn edges<'py>(
            &self,
            py: Python<'py>,
            visible: PyBuffer<u8>,
            sharp: f64,
            sculpted: Option<PyBuffer<u8>>,
        ) -> PyResult<(Bound<'py, PyByteArray>, Bound<'py, PyByteArray>)> {
            let many = self.0.faces.len();
            let visible = border::list(py, &visible, "visible", many)?;
            let sculpted = sculpted.map(|rough| border::list(py, &rough, "sculpted", many)).transpose()?;
            let (ends, owner) = py.detach(|| self.0.edges(&visible, sculpted.as_deref(), sharp));
            Ok((border::give(py, ends.as_flattened()), border::give(py, &owner)))
        }

        /// As the function `fill`, for the triangles of this skin. `points` are its corners on the picture.
        fn fill(
            &self,
            py: Python<'_>,
            points: PyBuffer<f64>,
            near: PyBuffer<f64>,
            drawn: PyBuffer<u8>,
            depth: PyBuffer<f64>,
            first: PyBuffer<i32>,
        ) -> PyResult<()> {
            filled(py, &points, &near, &self.0.faces, &drawn, depth, first)
        }

        /// Gives each pixel of `color`, (h, w, 4) bytes, the color of the triangle in front of it, and nothing where there is
        /// none. `colors` has for each body its color in the five tones, (k, 15), and `body` which one each triangle is of.
        #[pyo3(signature = (first, points, colors, color, body = None))]
        fn paint(
            &self,
            py: Python<'_>,
            first: PyBuffer<i32>,
            points: PyBuffer<f64>,
            colors: PyBuffer<u8>,
            mut color: PyBuffer<u8>,
            body: Option<PyBuffer<i32>>,
        ) -> PyResult<()> {
            let [h, w] = border::shape(&first, "first", [None, None])?;
            border::shape(&color, "color", [Some(h), Some(w), Some(4)])?;
            border::apart(&first, &color)?;
            border::shape(&points, "points", [Some(self.0.points.len()), Some(2)])?;
            let points = border::rows::<f64, 2>(py, &points, "points")?;
            let colors = border::rows::<u8, 15>(py, &colors, "colors")?;
            let body = body.map(|body| border::list(py, &body, "body", self.0.faces.len())).transpose()?;
            let (first, color) = (border::pixels(&first, "first")?, border::room(&mut color, "color")?);
            let (faces, tones, round) = (&self.0.faces, &self.0.tones, &self.0.round);
            let by = tone::Painted { faces, tones, round, at: &points, body: body.as_deref(), colors: &colors };
            py.detach(|| tone::paint(first, w, &by, color))
                .map_err(|face| PyIndexError::new_err(format!("triangle {face} isn't there, or its body has no color")))
        }
    }

    fn no_corner(face: usize) -> PyErr {
        PyIndexError::new_err(format!("triangle {face} has a corner that isn't there"))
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
