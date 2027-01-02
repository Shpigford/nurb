//! The compiled part of nurb's engine, `nurb._native`: loops over pixels, triangles and points that numpy can't do fast.
//!
//! A new function gets its loop in a file beside this one, in plain Rust on slices, and a few lines down here that check what
//! Python hands over, run it without the GIL and give the answer back. Its tests are in Python, like all others, and
//! `engine/tests/test_native.py` tries to break the border. `engine/CLAUDE.md` says what else belongs to it.

mod blend;
mod border;
mod depth;
mod front;
mod hands;
mod lines;
mod picture;
mod scene;
mod skin;
mod tone;
mod words;

use pyo3::prelude::*;

#[pymodule]
mod _native {
    use std::sync::Arc;

    use pyo3::buffer::PyBuffer;
    use pyo3::exceptions::{PyIndexError, PyValueError};
    use pyo3::prelude::*;
    use pyo3::types::PyByteArray;

    use crate::{blend, border, depth, front, lines, picture, scene, skin, words};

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
        if faces.len() > i32::MAX as usize {
            return Err(PyValueError::new_err("more than two billion triangles"));
        }
        if let Some(face) = faces.iter().position(|face| face.iter().any(|at| !(0..points.len() as i64).contains(at))) {
            return Err(no_corner(face));
        }
        let (w, h) = border::two(&depth, &first)?;
        let (depth, first) = (border::room(&mut depth, "depth")?, border::room(&mut first, "first")?);
        let corner = |at: i64| [points[at as usize][0], points[at as usize][1], near[at as usize]];
        let all = (0..faces.len() as u32).filter(|face| drawn[*face as usize] != 0);
        let all = all.map(|face| front::Triangle { part: 0, triangle: face, number: face as i32 });
        py.detach(|| front::fill(all, |_, face| faces[face as usize].map(corner), w, h, depth, first));
        Ok(())
    }

    /// Lays a see-through thing over `picture`, (h, w, 4) bytes, whose own things are as near as `depth`. The thing is what `Scene`
    /// filled and stroked: `near`, `first` and `lines`. `colors` are those of its faces and of its lines, and `shares` how much of
    /// a pixel each takes in front of what is there and behind it, (2, 2).
    #[pyfunction]
    #[allow(clippy::too_many_arguments)]
    fn glaze(
        py: Python<'_>,
        mut picture: PyBuffer<u8>,
        depth: PyBuffer<f64>,
        near: PyBuffer<f64>,
        first: PyBuffer<i32>,
        lines: PyBuffer<i16>,
        colors: PyBuffer<f64>,
        shares: PyBuffer<f64>,
    ) -> PyResult<()> {
        let [h, w, _] = border::shape(&picture, "picture", [None, None, Some(4)])?;
        border::shape(&depth, "depth", [Some(h), Some(w)])?;
        border::shape(&near, "near", [Some(h), Some(w)])?;
        border::shape(&first, "first", [Some(h), Some(w)])?;
        border::shape(&lines, "lines", [Some(h), Some(w)])?;
        border::apart(&depth, &picture)?;
        border::apart(&near, &picture)?;
        border::apart(&first, &picture)?;
        border::apart(&lines, &picture)?;
        border::shape(&colors, "colors", [Some(2), Some(3)])?;
        border::shape(&shares, "shares", [Some(2), Some(2)])?;
        let (colors, shares) = (border::rows::<f64, 3>(py, &colors, "colors")?, border::rows::<f64, 2>(py, &shares, "shares")?);
        let [face, line] = [0, 1].map(|i| blend::Glaze { color: colors[i], shares: shares[i] });
        let (near, first, lines) = (border::pixels(&near, "near")?, border::pixels(&first, "first")?, border::pixels(&lines, "lines")?);
        let (depth, picture) = (border::pixels(&depth, "depth")?, border::room(&mut picture, "picture")?);
        py.detach(|| blend::glaze(picture, depth, &blend::Thing { near, first, lines }, &face, &line));
        Ok(())
    }

    /// One picture on another, both (h, w, 4) bytes, as the bytes of a new one.
    #[pyfunction]
    fn over<'py>(py: Python<'py>, upper: PyBuffer<u8>, lower: PyBuffer<u8>) -> PyResult<Bound<'py, PyByteArray>> {
        let [h, w, _] = border::shape(&upper, "upper", [None, None, Some(4)])?;
        border::shape(&lower, "lower", [Some(h), Some(w), Some(4)])?;
        let (upper, lower) = (border::pixels(&upper, "upper")?, border::pixels(&lower, "lower")?);
        border::bytes(py, h * w * 4, |out| blend::over(upper, lower, out))
    }

    /// Puts a flat shape of this color under `picture`, (h, w, 4) bytes. `outline` has its corners in pixels, (n, 2).
    #[pyfunction]
    fn under(py: Python<'_>, mut picture: PyBuffer<u8>, outline: PyBuffer<f64>, color: [u8; 3]) -> PyResult<()> {
        let [_, w, _] = border::shape(&picture, "picture", [None, None, Some(4)])?;
        let outline = border::rows::<f64, 2>(py, &outline, "outline")?;
        let picture = border::room(&mut picture, "picture")?;
        py.detach(|| blend::under(picture, w, &outline, color));
        Ok(())
    }

    /// A picture, (h, w, 4) bytes, on a ground of this color, as the bytes of an RGB one.
    #[pyfunction]
    fn flat<'py>(py: Python<'py>, picture: PyBuffer<u8>, ground: [u8; 3]) -> PyResult<Bound<'py, PyByteArray>> {
        let [h, w, _] = border::shape(&picture, "picture", [None, None, Some(4)])?;
        let picture = border::pixels(&picture, "picture")?;
        border::bytes(py, h * w * 3, |out| blend::flat(picture, ground, out))
    }

    /// The colors of a picture, RGBA, and for each pixel the number of its own, or None when it has too many. With more than 256
    /// the rare ones become one that is close. The picture is (h, w, 3) or (h, w, 4) bytes.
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
    struct Skin(Arc<skin::Skin>);

    #[pymethods]
    impl Skin {
        #[new]
        fn new(py: Python<'_>, points: PyBuffer<f64>, faces: PyBuffer<i64>) -> PyResult<Self> {
            let (points, faces) = (border::rows::<f64, 3>(py, &points, "points")?, border::rows::<i64, 3>(py, &faces, "faces")?);
            py.detach(|| skin::Skin::new(&points, &faces)).map(|skin| Skin(Arc::new(skin))).map_err(|wrong| match wrong {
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
    }

    /// Shapes as they are seen from one side, each at all the places where it is. Their triangles are numbered from place to
    /// place.
    #[pyclass(frozen)]
    struct Scene(scene::Scene);

    /// A skin, which body each triangle is of, and which are sculpted. Without the last two there is one body, and nothing is.
    type Shape = (Py<Skin>, Option<PyBuffer<i32>>, Option<PyBuffer<u8>>);

    #[pymethods]
    impl Scene {
        /// `which` of the shapes is at each place, how far from where its skin is it is there, (n, 3), and the number of its
        /// first body. `camera` has five rows of three: a point of the world, how far a mm of it goes across and down on the
        /// picture and towards the eye, and where on the picture that point is, across and down. Drawn are the triangles
        /// that face the eye, or with `away` all others.
        #[new]
        fn new(
            py: Python<'_>,
            shapes: Vec<Shape>,
            which: PyBuffer<i32>,
            shifts: PyBuffer<f64>,
            bodies: PyBuffer<i32>,
            camera: PyBuffer<f64>,
            away: bool,
        ) -> PyResult<Self> {
            let shapes = shapes.into_iter().map(|(skin, body, rough)| {
                let skin = skin.get().0.clone();
                let many = skin.faces.len();
                let body = body.map(|body| border::list(py, &body, "body", many)).transpose()?;
                let rough = rough.map(|rough| border::list(py, &rough, "sculpted", many)).transpose()?;
                Ok(scene::Shape { skin, body, rough })
            });
            let shapes = shapes.collect::<PyResult<Vec<_>>>()?;
            let shifts = border::rows::<f64, 3>(py, &shifts, "shifts")?;
            let which = border::list(py, &which, "which", shifts.len())?;
            let bodies = border::list(py, &bodies, "bodies", shifts.len())?;
            let places = which.iter().zip(shifts).zip(bodies).map(|((which, shift), body)| {
                let shape = usize::try_from(*which).ok().filter(|which| *which < shapes.len());
                let shape = shape.ok_or_else(|| PyIndexError::new_err(format!("there is no shape {which}")))?;
                Ok(scene::Place { shape, shift, body })
            });
            let places = places.collect::<PyResult<Vec<_>>>()?;
            let all: usize = places.iter().map(|place| shapes[place.shape].skin.faces.len()).sum();
            if all > i32::MAX as usize {
                return Err(PyValueError::new_err("more than two billion triangles"));
            }
            border::shape(&camera, "camera", [Some(5), Some(3)])?;
            let camera = border::rows::<f64, 3>(py, &camera, "camera")?;
            let [middle, across, down, towards, [x, y, _]] = std::array::from_fn(|row| camera[row]);
            let camera = scene::Camera { middle, across, down, towards, at: [x, y] };
            Ok(Scene(py.detach(|| scene::Scene::new(shapes, places, &camera, away))))
        }

        /// As the function `fill`, for all its triangles.
        fn fill(&self, py: Python<'_>, mut depth: PyBuffer<f64>, mut first: PyBuffer<i32>) -> PyResult<()> {
            let (w, h) = border::two(&depth, &first)?;
            let (depth, first) = (border::room(&mut depth, "depth")?, border::room(&mut first, "first")?);
            py.detach(|| self.0.fill(w, h, depth, first));
            Ok(())
        }

        /// Gives each pixel of `color`, (h, w, 4) bytes, the color of the triangle in front of it, and nothing where there is
        /// none. `colors` has for each body its color in the five tones, (k, 15).
        fn paint(&self, py: Python<'_>, first: PyBuffer<i32>, colors: PyBuffer<u8>, mut color: PyBuffer<u8>) -> PyResult<()> {
            let [h, w] = border::shape(&first, "first", [None, None])?;
            border::shape(&color, "color", [Some(h), Some(w), Some(4)])?;
            border::apart(&first, &color)?;
            let colors = border::rows::<u8, 15>(py, &colors, "colors")?;
            let (first, color) = (border::pixels(&first, "first")?, border::room(&mut color, "color")?);
            py.detach(|| self.0.paint(first, w, &colors, color))
                .map_err(|face| PyIndexError::new_err(format!("triangle {face} isn't there, or its body has no color")))
        }

        /// Writes into `out`, (h, w) int16, which line is drawn in each pixel, and -1 beside them. `line` is that of each body.
        /// A crease sharper than `sharp`, a cosine, has one, and where a surface turns away. What is farther than `depth` by
        /// `slack` is hidden.
        #[allow(clippy::too_many_arguments)]
        fn stroke(
            &self,
            py: Python<'_>,
            line: PyBuffer<i16>,
            depth: PyBuffer<f64>,
            sharp: f64,
            slack: f64,
            wide: f64,
            mut out: PyBuffer<i16>,
        ) -> PyResult<()> {
            let (w, h) = border::two(&depth, &out)?;
            let line = line.to_vec(py)?;
            let (depth, out) = (border::pixels(&depth, "depth")?, border::room(&mut out, "out")?);
            py.detach(|| self.0.stroke(&line, sharp, &lines::Pen { depth, w, h, slack, wide }, out))
                .map_err(|body| PyIndexError::new_err(format!("body {body} has no line")))
        }
    }

    fn no_corner(face: usize) -> PyErr {
        PyIndexError::new_err(format!("triangle {face} has a corner that isn't there"))
    }

    /// The lines of a drawing as a PDF has them, each in a row of its own. `what` says what each does, `m`, `l`, `c` or `h`, and
    /// `at` has their numbers one after the other.
    #[pyfunction]
    fn drawn_lines(py: Python<'_>, what: &str, at: PyBuffer<f64>) -> PyResult<String> {
        let mut out = Vec::new();
        let good = words::lines(what.as_bytes(), &at.to_vec(py)?, |_, value| value, &mut out);
        in_words(good, out)
    }

    /// The same for letters, `size` high: each has its own lines, one unit high and up from its foot, and in `places` how far to
    /// the right it is.
    #[pyfunction]
    fn drawn_letters(py: Python<'_>, letters: Vec<(String, PyBuffer<f64>)>, places: Vec<f64>, size: f64) -> PyResult<String> {
        if letters.len() != places.len() {
            return Err(PyValueError::new_err(format!("{} letters have {} places", letters.len(), places.len())));
        }
        let mut out = Vec::new();
        let mut good = true;
        for ((what, at), place) in letters.iter().zip(places) {
            let put = |i: usize, value: f64| if i.is_multiple_of(2) { place + value * size } else { -value * size };
            good &= words::lines(what.as_bytes(), &at.to_vec(py)?, put, &mut out);
        }
        in_words(good, out)
    }

    fn in_words(good: bool, out: Vec<u8>) -> PyResult<String> {
        let wrong = || PyValueError::new_err("a line has other numbers than it needs, or isn't m, l, c or h");
        String::from_utf8(out).ok().filter(|_| good).ok_or_else(wrong)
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
