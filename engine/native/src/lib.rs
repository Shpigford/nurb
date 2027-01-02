//! The compiled part of nurb's engine, `nurb._native`: loops over pixels, triangles and points that numpy can't do fast.
//!
//! A new function gets its loop in a file beside this one, in plain Rust on slices, and a few lines down here that check what
//! Python hands over, run it without the GIL and give the answer back. Its tests are in Python, like all others, and
//! `engine/tests/test_native.py` tries to break the border. `engine/CLAUDE.md` says what else belongs to it.

mod apart;
mod bend;
mod blend;
mod border;
mod bows;
mod boxes;
mod cells;
mod cut;
mod dense;
mod depth;
mod field;
mod filling;
mod front;
mod grid;
mod halves;
mod hands;
mod inside;
mod lines;
mod locked;
mod meet;
mod moves;
mod near;
mod order;
mod picture;
mod play;
mod pools;
mod push;
mod scene;
mod shadows;
mod shared;
mod skin;
mod solid;
mod stiff;
mod surface;
mod tone;
mod words;

use pyo3::prelude::*;

#[pymodule]
mod _native {
    use std::sync::{Arc, Mutex};

    use pyo3::buffer::PyBuffer;
    use pyo3::exceptions::{PyIndexError, PyValueError};
    use pyo3::prelude::*;
    use pyo3::types::PyByteArray;

    use crate::{
        apart, bend, blend, border, depth, filling, front, lines, locked, moves, near, picture, play, pools, push, scene, shadows, shared,
        skin, solid, stiff, surface, words,
    };

    /// What this was built from. Whatever keeps an answer of this module on disk names it.
    #[pymodule_export]
    const SOURCES: &str = env!("NURB_NATIVE_SOURCES");

    /// Goes wrong on purpose, in a thread of its own or not, so that a test can see what becomes of it.
    #[pyfunction]
    fn go_wrong(py: Python<'_>, beside: bool) -> PyResult<()> {
        let wrong = || panic!("on purpose");
        border::free(py, || if beside { std::thread::scope(|all| all.spawn(wrong).join().unwrap_or_else(|why| std::panic::resume_unwind(why))) } else { wrong() })
    }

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
        border::free(py, || front::fill(all, |_, face| faces[face as usize].map(corner), w, h, depth, first))?;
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
        border::free(py, || blend::glaze(picture, depth, &blend::Thing { near, first, lines }, &face, &line))?;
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
        border::free(py, || blend::under(picture, w, &outline, color))?;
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
            3 => border::free(py, || picture::palette::<3>(pixels))?,
            4 => border::free(py, || picture::palette::<4>(pixels))?,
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
        border::free(py, || depth::depths(&x, &y, &z, &pictures, low, high))?;
        Ok(())
    }

    /// The level that water gets to on a map of heights, (tall, wide), before it runs over somewhere, written into `level`. `ground` is NaN where there is none, and
    /// there `holds` says how high water stands over the edge before it goes down. inf where no water gets away.
    #[pyfunction]
    fn water_levels(py: Python<'_>, ground: PyBuffer<f64>, holds: PyBuffer<f64>, mut level: PyBuffer<f64>) -> PyResult<()> {
        let [tall, wide] = border::shape(&ground, "ground", [None, None])?;
        border::shape(&holds, "holds", [Some(tall), Some(wide)])?;
        border::shape(&level, "level", [Some(tall * wide)])?;
        border::apart(&ground, &level)?;
        border::apart(&holds, &level)?;
        let (ground, holds) = (border::pixels(&ground, "ground")?, border::pixels(&holds, "holds")?);
        if holds.iter().any(|one| one.is_nan()) {
            return Err(PyValueError::new_err("holds has a NaN"));
        }
        let level = border::room(&mut level, "level")?;
        border::free(py, || pools::levels(ground, holds, tall, wide, level))?;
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
            border::free(py, || skin::Skin::new(&points, &faces))?.map(|skin| Skin(Arc::new(skin))).map_err(|wrong| match wrong {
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
            Ok(Scene(border::free(py, || scene::Scene::new(shapes, places, &camera, away))?))
        }

        /// As the function `fill`, for all its triangles.
        fn fill(&self, py: Python<'_>, mut depth: PyBuffer<f64>, mut first: PyBuffer<i32>) -> PyResult<()> {
            let (w, h) = border::two(&depth, &first)?;
            let (depth, first) = (border::room(&mut depth, "depth")?, border::room(&mut first, "first")?);
            border::free(py, || self.0.fill(w, h, depth, first))?;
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
            border::free(py, || self.0.paint(first, w, &colors, color))?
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
            border::free(py, || self.0.stroke(&line, sharp, &lines::Pen { depth, w, h, slack, wide }, out))?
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
        border::free(py, || lines::draw(line, depth, w, h, &tones, cell, edge, color))?
            .map_err(|line| PyIndexError::new_err(format!("line {line} has no color")))
    }

    /// A closed shape with a tree over its triangles, made once and asked often. `points` are (n, 3), and `faces` (m, 3) numbers of them.
    #[pyclass(frozen)]
    struct Solid {
        solid: solid::Solid,
        halls: Mutex<Vec<locked::Hall>>,
    }

    #[pymethods]
    impl Solid {
        #[new]
        fn new(py: Python<'_>, points: PyBuffer<f64>, faces: PyBuffer<u32>) -> PyResult<Solid> {
            let (points, faces) = corners(py, &points, &faces)?;
            Ok(Solid { solid: border::free(py, || solid::Solid::new(&points, &faces))?, halls: Mutex::default() })
        }

        /// The same, or None when its surface doesn't close.
        #[staticmethod]
        fn closed(py: Python<'_>, points: PyBuffer<f64>, faces: PyBuffer<u32>) -> PyResult<Option<Solid>> {
            let (points, faces) = corners(py, &points, &faces)?;
            Ok(border::free(py, || solid::closes(&faces).then(|| Solid { solid: solid::Solid::new(&points, &faces), halls: Mutex::default() }))?)
        }

        /// How deep each of these points is in it, below zero how far outside: float64 in bytes.
        fn depths<'py>(&self, py: Python<'py>, points: PyBuffer<f64>) -> PyResult<Bound<'py, PyByteArray>> {
            let points = border::rows::<f64, 3>(py, &points, "points")?;
            border::bytes(py, points.len() * 8, |out| {
                for (p, out) in points.iter().zip(out.chunks_exact_mut(8)) {
                    out.copy_from_slice(&self.solid.depth(*p).to_ne_bytes());
                }
            })
        }

        /// It with every side moved in by this many mm, or less where it is thin.
        #[staticmethod]
        fn shrunk(py: Python<'_>, points: PyBuffer<f64>, faces: PyBuffer<u32>, much: f64) -> PyResult<Solid> {
            let (points, faces) = corners(py, &points, &faces)?;
            if !(0.0..1e3).contains(&much) {
                return Err(PyValueError::new_err(format!("{much} mm is no step inward")));
            }
            Ok(Solid { solid: border::free(py, || moves::shrunk(&points, &faces, much))?, halls: Mutex::default() })
        }

        /// How far this gets on straight moves from a place, or from several that have as many each, (n, 3, 4), before it meets something of what `stands` there: float64 in bytes, one for each row of
        /// `moves`, which is which way it goes, one long, and how far, (n, 4). 0 when it meets something where it starts. With `whole` it is 0 too when it
        /// doesn't get all of the way, which is known sooner.
        fn slides<'py>(
            &self,
            py: Python<'py>,
            stands: Vec<Py<Solid>>,
            at: PyBuffer<f64>,
            moves: PyBuffer<f64>,
            whole: bool,
        ) -> PyResult<Bound<'py, PyByteArray>> {
            let moves = border::rows::<f64, 4>(py, &moves, "moves")?;
            places(moves.as_flattened(), "moves")?;
            let [many, _, _] = border::shape(&at, "at", [None, Some(3), Some(4)])?;
            if many == 0 || !moves.len().is_multiple_of(many) {
                return Err(PyValueError::new_err(format!("{} moves don't go round {many} places", moves.len())));
            }
            let at = at.to_vec(py)?;
            places(&at, "at")?;
            let from: Vec<_> = at.as_chunks::<12>().0.iter().map(place).collect();
            let moves: Vec<_> = moves.iter().map(|m| moves::Move { way: [m[0], m[1], m[2]], far: m[3].max(0.0) }).collect();
            let stands: Vec<&solid::Solid> = stands.iter().map(|one| &one.get().solid).collect();
            border::bytes(py, moves.len() * 8, |out| moves::slides(&self.solid, &stands, &from, &moves, whole, out))
        }

        /// How much air there is round this at each place of `at`, (n, 3, 4), among what `stands` there: `within` at the most, and 0 when it meets something.
        /// float64 in bytes.
        fn gaps<'py>(&self, py: Python<'py>, stands: Vec<Py<Solid>>, at: PyBuffer<f64>, within: f64) -> PyResult<Bound<'py, PyByteArray>> {
            border::shape(&at, "at", [None, Some(3), Some(4)])?;
            let at = at.to_vec(py)?;
            places(&at, "at")?;
            places(&[within], "within")?;
            let at: Vec<_> = at.as_chunks::<12>().0.iter().map(place).collect();
            let stands: Vec<&solid::Solid> = stands.iter().map(|one| &one.get().solid).collect();
            border::bytes(py, at.len() * 8, |out| apart::gaps(&self.solid, &stands, &at, within.max(0.0), out))
        }

        /// How much of this is in each of what `stands` there, in mm3: float64 in bytes.
        fn shares<'py>(&self, py: Python<'py>, stands: Vec<Py<Solid>>, at: PyBuffer<f64>) -> PyResult<Bound<'py, PyByteArray>> {
            border::shape(&at, "at", [Some(1), Some(3), Some(4)])?;
            let at = at.to_vec(py)?;
            places(&at, "at")?;
            let at = place(&at.as_chunks::<12>().0[0]);
            let stands: Vec<&solid::Solid> = stands.iter().map(|one| &one.get().solid).collect();
            border::bytes(py, stands.len() * 8, |out| {
                for (one, out) in stands.iter().zip(out.chunks_exact_mut(8)) {
                    out.copy_from_slice(&shared::shared(&self.solid, one, &at, f64::INFINITY).to_ne_bytes());
                }
            })
        }

        /// `at`, (n, 3, 4), are tries of so many `steps` each, one place after the other: how many of them this gets through before it shares more than
        /// `most` mm3 with what `stands` there, where what those have `twice` is taken off again. int64 in bytes, one for each try.
        fn stops<'py>(
            &self,
            py: Python<'py>,
            stands: Vec<Py<Solid>>,
            twice: Vec<Py<Solid>>,
            at: PyBuffer<f64>,
            steps: usize,
            most: f64,
        ) -> PyResult<Bound<'py, PyByteArray>> {
            let [many, _, _] = border::shape(&at, "at", [None, Some(3), Some(4)])?;
            if steps == 0 || !many.is_multiple_of(steps) {
                return Err(PyValueError::new_err(format!("{many} places are no tries of {steps} steps")));
            }
            let at = at.to_vec(py)?;
            places(&at, "at")?;
            places(&[most], "most")?;
            let at: Vec<_> = at.as_chunks::<12>().0.iter().map(place).collect();
            let stands: Vec<&solid::Solid> = stands.iter().map(|one| &one.get().solid).collect();
            let twice: Vec<&solid::Solid> = twice.iter().map(|one| &one.get().solid).collect();
            border::bytes(py, many / steps * 8, |out| shared::stops(&self.solid, &stands, &twice, &at, steps, most.max(0.0), out))
        }

        /// All of these as one. Where two of them lie on each other both surfaces stay.
        #[staticmethod]
        fn joined(py: Python<'_>, some: Vec<Py<Solid>>) -> PyResult<Solid> {
            let some: Vec<&solid::Solid> = some.iter().map(|one| &one.get().solid).collect();
            Ok(Solid { solid: border::free(py, || solid::Solid::joined(&some))?, halls: Mutex::default() })
        }

        /// From each of `poses`, which are the rows of a turn about `middle` and a move after it, (n, 12), to the nearest one in which this is in nothing of
        /// what `stands` there, or None when that isn't found in so many `rounds`.
        #[allow(clippy::type_complexity)]
        fn pushed(
            &self,
            py: Python<'_>,
            stands: PyRef<'_, Solid>,
            middle: [f64; 3],
            poses: PyBuffer<f64>,
            rounds: usize,
        ) -> PyResult<Vec<Option<[[f64; 3]; 4]>>> {
            let rows = border::rows::<f64, 12>(py, &poses, "poses")?;
            places(rows.as_flattened(), "poses")?;
            places(&middle, "middle")?;
            let poses: Vec<_> = rows
                .iter()
                .map(|m| push::Pose { turn: [[m[0], m[1], m[2]], [m[3], m[4], m[5]], [m[6], m[7], m[8]]], off: [m[9], m[10], m[11]] })
                .collect();
            let stands = &stands.solid;
            let found = border::free(py, || push::push(&self.solid, stands, middle, &poses, rounds.min(1000)))?;
            Ok(found.into_iter().map(|pose| pose.map(|pose| [pose.turn[0], pose.turn[1], pose.turn[2], pose.off])).collect())
        }

        /// Whether all of `other` is in a hollow of this that has no opening.
        fn holds(&self, py: Python<'_>, other: PyRef<'_, Solid>) -> PyResult<bool> {
            let other = &other.solid;
            border::free(py, || self.solid.holds(other))
        }

        /// Whether it is proven that this can't get out of `stands`: 0 is no, and else why. And how many ranges that took.
        fn locked(&self, py: Python<'_>, stands: PyRef<'_, Solid>, gives: f64, most: usize) -> PyResult<(u8, usize)> {
            let stands = &*stands;
            border::free(py, || locked::locked(&self.solid, &stands.solid, &stands.halls, gives, most))
        }
    }

    /// For each of `asks`, rows of two numbers of `solids`: how far the second is from the first when it stands at its one of `at`, (n, 3, 4),
    /// or `within` when it is more, and 0 when they meet. Between `touch` and `close` it is `touch`. float64 in bytes.
    #[pyfunction]
    #[allow(clippy::too_many_arguments)]
    fn distances<'py>(
        py: Python<'py>,
        solids: Vec<Py<Solid>>,
        asks: PyBuffer<i64>,
        at: PyBuffer<f64>,
        within: f64,
        close: f64,
        touch: f64,
    ) -> PyResult<Bound<'py, PyByteArray>> {
        let asks = border::rows::<i64, 2>(py, &asks, "asks")?;
        border::shape(&at, "at", [Some(asks.len()), Some(3), Some(4)])?;
        let at = at.to_vec(py)?;
        places(&at, "at")?;
        places(&[within, close, touch], "a distance")?;
        let solid = |n: i64| usize::try_from(n).ok().and_then(|n| solids.get(n)).map(|one| &one.get().solid);
        let mut all = Vec::with_capacity(asks.len());
        for (row, (ask, at)) in asks.iter().zip(at.as_chunks::<12>().0).enumerate() {
            let (Some(a), Some(b)) = (solid(ask[0]), solid(ask[1])) else {
                return Err(PyIndexError::new_err(format!("row {row} of asks names a solid that isn't there")));
            };
            all.push((a, b, place(at)));
        }
        border::bytes(py, all.len() * 8, |out| apart::all(&all, within.max(0.0), close, touch, out))
    }

    /// For each of `asks`, rows of (piece, other, the shape of the other, way): is the other one in the way of the piece, when that goes out to the
    /// end? One byte each. `solids` are the shapes, the pieces first. `frames` are (ways, 3, 3), `low` and `high` the boxes round each piece
    /// along each way, (ways, pieces, 3), `most` how much may be in the way, (pieces, pieces), and `volumes` one number for each. `off` is how far the pieces were
    /// moved before, and `rules` are what share has to be covered, and the pixels of the first picture, how much finer each next one is and how many are enough.
    #[pyfunction]
    #[allow(clippy::too_many_arguments)]
    fn blocked<'py>(
        py: Python<'py>,
        solids: Vec<Py<Solid>>,
        asks: PyBuffer<i64>,
        frames: PyBuffer<f64>,
        low: PyBuffer<f64>,
        high: PyBuffer<f64>,
        most: PyBuffer<f64>,
        volumes: PyBuffer<f64>,
        off: [f64; 3],
        rules: (f64, usize, usize, f64),
    ) -> PyResult<Bound<'py, PyByteArray>> {
        let asks = border::rows::<i64, 4>(py, &asks, "asks")?;
        let [ways, _, _] = border::shape(&frames, "frames", [None, Some(3), Some(3)])?;
        let [_, pieces, _] = border::shape(&low, "low", [Some(ways), None, Some(3)])?;
        border::shape(&high, "high", [Some(ways), Some(pieces), Some(3)])?;
        border::shape(&most, "most", [Some(pieces), Some(pieces)])?;
        let (frames, low, high, most) = (frames.to_vec(py)?, low.to_vec(py)?, high.to_vec(py)?, most.to_vec(py)?);
        let volumes = border::list(py, &volumes, "volumes", pieces)?;
        for (numbers, name) in [(&frames, "frames"), (&low, "low"), (&high, "high"), (&volumes, "volumes"), (&off.to_vec(), "off")] {
            places(numbers, name)?;
        }
        let (covers, first, finer, enough) = rules;
        if !(1..=4096).contains(&first) || !(2..=64).contains(&finer) || !(enough > 0.0 && enough <= 64.0) || covers.is_nan() {
            return Err(PyValueError::new_err("rules make no picture"));
        }
        let here = |at: &[i64; 4]| {
            let within = |n: i64, many: usize| usize::try_from(n).ok().filter(|n| *n < many);
            Some([within(at[0], pieces)?, within(at[1], pieces)?, within(at[2], solids.len())?, within(at[3], ways)?])
        };
        let solids: Vec<&solid::Solid> = solids.iter().map(|one| &one.get().solid).collect();
        if solids.len() < pieces {
            return Err(PyValueError::new_err(format!("{} solids for {pieces} pieces", solids.len())));
        }
        let three = |of: &[f64], at: usize| [of[at], of[at + 1], of[at + 2]];
        let mut all = Vec::with_capacity(asks.len());
        for (row, ask) in asks.iter().enumerate() {
            let Some([piece, other, shape, way]) = here(ask) else {
                return Err(PyIndexError::new_err(format!("row {row} of asks names something that isn't there")));
            };
            let most = most[piece * pieces + other];
            // A picture gets as fine as this says, so it can't be nothing.
            if !(1e-3..1e9).contains(&most) {
                return Err(PyValueError::new_err(format!("{most} mm in the way is no number to ask for")));
            }
            let frame = [0, 1, 2].map(|k| three(&frames, (way * 3 + k) * 3));
            let its = [piece, other].map(|n| (three(&low, (way * pieces + n) * 3), three(&high, (way * pieces + n) * 3)));
            all.push(shadows::Ask {
                piece: solids[piece],
                other: solids[shape],
                frame,
                off: frame.map(|axis| solid::dot(axis, off)),
                its,
                most,
                smaller: [piece, other]
                    .into_iter()
                    .zip(its)
                    .map(|(n, (low, high))| volumes[n] / (high[2] - low[2]).max(1e-6))
                    .fold(f64::INFINITY, f64::min),
            });
        }
        border::bytes(py, all.len(), |out| shadows::blocked(&all, shadows::Rules { covers, first, finer, enough }, out))
    }

    /// Each pair of (box, box of the others) that reach into each other, int64 in bytes, by the first and then the second. `low` and `high` are (n, 3), and
    /// a side may have no end.
    #[pyfunction]
    fn reaching<'py>(
        py: Python<'py>,
        low: PyBuffer<f64>,
        high: PyBuffer<f64>,
        others_low: PyBuffer<f64>,
        others_high: PyBuffer<f64>,
    ) -> PyResult<Bound<'py, PyByteArray>> {
        let (these, others) = (boxes::<3>(py, &low, &high)?, boxes::<3>(py, &others_low, &others_high)?);
        Ok(border::give(py, border::free(py, || near::pairs(&these, &others))?.as_flattened()))
    }

    /// The turns from `low` to `high` degrees at which something could meet, and which triangles of both that are, one byte each. Each of the two has
    /// what its triangles reach in eight directions, from (n, 8) and to (n, 8), and from which angle to which, (n, 2).
    #[pyfunction]
    #[allow(clippy::type_complexity)]
    fn turns<'py>(
        py: Python<'py>,
        moving: (PyBuffer<f64>, PyBuffer<f64>, PyBuffer<f64>),
        still: (PyBuffer<f64>, PyBuffer<f64>, PyBuffer<f64>),
        low: f64,
        high: f64,
    ) -> PyResult<(Vec<(f64, f64)>, Bound<'py, PyByteArray>, Bound<'py, PyByteArray>)> {
        places(&[low, high], "a turn")?;
        let round = |(from, to, angles): &(PyBuffer<f64>, PyBuffer<f64>, PyBuffer<f64>)| {
            let (low, high) = boxes::<8>(py, from, to)?;
            border::shape(angles, "angles", [Some(low.len()), Some(2)])?;
            let angles = border::rows::<f64, 2>(py, angles, "angles")?;
            places(angles.as_flattened(), "angles")?;
            Ok::<_, PyErr>(near::Round { low, high, angles })
        };
        let (moving, still) = (round(&moving)?, round(&still)?);
        let (stretches, one, other) = border::free(py, || near::turns(&moving, &still, low, high))?;
        let bytes = |some: Vec<bool>| border::give(py, &some.into_iter().map(u8::from).collect::<Vec<u8>>());
        Ok((stretches, bytes(one), bytes(other)))
    }

    const MOST_CELLS: usize = 1_000_000;

    /// A shape cut into cells, ready to be held and pulled.
    #[pyclass(frozen)]
    struct Cells {
        shape: bend::Shape,
    }

    #[pymethods]
    impl Cells {
        /// `low` is the corner of the first cell, `size` how wide each is and `many` how many there are along each axis. `plastic` is how stiff
        /// it is along its layers in N/mm2, which share of that it has across them, and how much it gets thinner when it is pulled. `loose` says that
        /// only a skin of it is solid: how thick that is at the sides and above and below, and how stiff the rest is as a share of it.
        #[new]
        fn new(
            py: Python<'_>,
            points: PyBuffer<f64>,
            faces: PyBuffer<u32>,
            low: [f64; 3],
            size: f64,
            many: [usize; 3],
            plastic: [f64; 3],
            loose: Option<[f64; 3]>,
        ) -> PyResult<Cells> {
            let (points, faces) = corners(py, &points, &faces)?;
            // What is inside is told from what lies above each triangle, and that needs all of them.
            let same = solid::places(&points);
            if !solid::closes(&faces.iter().map(|face| face.map(|n| same[n as usize])).collect::<Vec<_>>()) {
                return Err(PyValueError::new_err("the surface doesn't close"));
            }
            let [stiff, across, thin] = plastic;
            if !(stiff > 0.0 && stiff < 1e9 && across > 0.0 && across <= 2.0 && (0.0..0.45).contains(&thin)) {
                return Err(PyValueError::new_err(format!("no plastic is like {plastic:?}")));
            }
            if many.contains(&0)
                || many.iter().try_fold(1usize, |all, n| all.checked_mul(*n)).is_none_or(|all| all > MOST_CELLS)
                || !(size > 1e-3 && size < 1e6)
            {
                return Err(PyValueError::new_err(format!("{many:?} cells of {size} mm can't be worked with")));
            }
            places(&low, "low")?;
            if let Some(loose) = loose
                && !(loose[0] > 0.0 && loose[1] > 0.0 && loose[2] > 0.0 && loose.iter().all(|x| *x < 1e6))
            {
                return Err(PyValueError::new_err(format!("no print has a skin like {loose:?}")));
            }
            let plastic = stiff::Plastic::new(stiff, across, thin);
            let filling = loose.map(|[side, top, share]| filling::Filling { side, top, share });
            Ok(Cells { shape: border::free(py, || bend::Shape::new(&points, &faces, low, size, many, plastic, filling))? })
        }

        /// Cells, unknowns, sums to solve it, and the plastic in mm3, and how much of that is filling.
        #[getter]
        fn size(&self) -> (usize, usize, f64, f64, f64) {
            self.shape.size()
        }

        /// How far the places `ask` move, (loads, places, 3), how hard they are pulled, (loads, places, 6) as xx yy zz xy yz zx, which springs push,
        /// (loads, springs), if `bows` how many times each load it takes until something bows out, and how many rounds it took. `springs` are their places, ways, stiffness in N/mm, and whether they only push.
        /// `pulls` are places, forces in N, and which load each belongs to. `hands` is how many cores may work on it, which changes no number.
        #[allow(clippy::type_complexity)]
        fn bend<'py>(
            &self,
            py: Python<'py>,
            springs: (PyBuffer<f64>, PyBuffer<f64>, PyBuffer<f64>, PyBuffer<u8>),
            pulls: (PyBuffer<f64>, PyBuffer<f64>, PyBuffer<i64>),
            loads: usize,
            ask: PyBuffer<f64>,
            hands: usize,
            bows: bool,
        ) -> PyResult<(Bound<'py, PyByteArray>, Bound<'py, PyByteArray>, Bound<'py, PyByteArray>, Vec<f64>, usize)> {
            let at = border::rows::<f64, 3>(py, &springs.0, "springs")?;
            let ways = border::rows::<f64, 3>(py, &springs.1, "ways")?;
            let stiff = border::list(py, &springs.2, "stiffness", at.len())?;
            let pushes = border::list(py, &springs.3, "pushes", at.len())?;
            let on = border::rows::<f64, 3>(py, &pulls.0, "pulls")?;
            let forces = border::rows::<f64, 3>(py, &pulls.1, "forces")?;
            let which = border::list(py, &pulls.2, "loads", on.len())?;
            let ask = border::rows::<f64, 3>(py, &ask, "ask")?;
            if ways.len() != at.len() || forces.len() != on.len() {
                return Err(PyValueError::new_err("each spring needs a way, and each pull a force"));
            }
            if stiff.iter().any(|stiff| !(*stiff >= 0.0 && *stiff < 1e12)) {
                return Err(PyValueError::new_err("no spring is as stiff as that"));
            }
            for (numbers, name) in [(&at, "springs"), (&ways, "ways"), (&on, "pulls"), (&forces, "forces"), (&ask, "ask")] {
                places(numbers.as_flattened(), name)?;
            }
            let springs: Vec<bend::Spring> =
                (0..at.len()).map(|n| bend::Spring { at: at[n], way: ways[n], stiff: stiff[n], pushes: pushes[n] != 0 }).collect();
            let mut all = vec![Vec::new(); loads];
            for ((at, force), load) in on.iter().zip(&forces).zip(&which) {
                let Some(load) = usize::try_from(*load).ok().and_then(|load| all.get_mut(load)) else {
                    return Err(PyIndexError::new_err(format!("load {load} isn't one of {loads}")));
                };
                load.push((*at, *force));
            }
            let bent = border::free(py, || self.shape.bend(&springs, &all, &ask, hands, bows))?.map_err(PyValueError::new_err)?;
            Ok((
                border::give(py, bent.moves.as_flattened()),
                border::give(py, bent.pulls.as_flattened()),
                border::give(py, &bent.push.iter().map(|on| u8::from(*on)).collect::<Vec<_>>()),
                bent.bows,
                bent.rounds,
            ))
        }
    }

    /// Places all over a surface, about one for each `step` mm each way: where (n, 3), how much of it (n) and which way it looks (n, 3).
    #[pyfunction]
    #[allow(clippy::type_complexity)]
    fn spots<'py>(
        py: Python<'py>,
        points: PyBuffer<f64>,
        faces: PyBuffer<u32>,
        step: f64,
    ) -> PyResult<(Bound<'py, PyByteArray>, Bound<'py, PyByteArray>, Bound<'py, PyByteArray>)> {
        let (points, faces) = corners(py, &points, &faces)?;
        if !(step >= 0.05 && step < 1e6) {
            return Err(PyValueError::new_err(format!("a place for each {step} mm is too much")));
        }
        let all = border::free(py, || surface::over(&points, &faces, step))?;
        let (at, way): (Vec<_>, Vec<_>) = all.iter().map(|spot| (spot.at, spot.way)).unzip();
        let area: Vec<f64> = all.iter().map(|spot| spot.area).collect();
        Ok((border::give(py, at.as_flattened()), border::give(py, &area), border::give(py, way.as_flattened())))
    }

    /// How hard the plastic is pulled apart at places with these pulls, (n, 6) as xx yy zz xy yz zx, when it takes `weak` as much across its
    /// layers as along them.
    #[pyfunction]
    fn tensions<'py>(py: Python<'py>, pulls: PyBuffer<f64>, weak: f64) -> PyResult<Bound<'py, PyByteArray>> {
        let pulls = border::rows::<f64, 6>(py, &pulls, "pulls")?;
        if !(weak > 0.01 && weak <= 1.0) {
            return Err(PyValueError::new_err(format!("{weak} isn't a share of its strength")));
        }
        Ok(border::give(py, &pulls.iter().map(|pulls| surface::tension(pulls, weak)).collect::<Vec<_>>()))
    }

    /// For each of these places the mean of its `values`, (n, any), over the surface within `reach` mm that looks about the same way.
    #[pyfunction]
    fn round_about<'py>(
        py: Python<'py>,
        at: PyBuffer<f64>,
        area: PyBuffer<f64>,
        ways: PyBuffer<f64>,
        values: PyBuffer<f64>,
        reach: f64,
    ) -> PyResult<Bound<'py, PyByteArray>> {
        let at = border::rows::<f64, 3>(py, &at, "at")?;
        let area = border::list(py, &area, "area", at.len())?;
        let ways = border::rows::<f64, 3>(py, &ways, "ways")?;
        let [_, many] = border::shape(&values, "values", [Some(at.len()), None])?;
        let values = values.to_vec(py)?;
        places(at.as_flattened(), "at")?;
        if ways.len() != at.len() || !(reach > 1e-3 && reach < 1e6) {
            return Err(PyValueError::new_err("each place needs a way, and a reach above nothing"));
        }
        let all: Vec<surface::Spot> = (0..at.len()).map(|n| surface::Spot { at: at[n], area: area[n], way: ways[n] }).collect();
        Ok(border::give(py, &border::free(py, || surface::round(&all, &values, many, reach))?))
    }

    /// Boxes from `low` to `high`, as many of the one as of the other.
    fn boxes<const D: usize>(py: Python<'_>, low: &PyBuffer<f64>, high: &PyBuffer<f64>) -> PyResult<near::Many<D>> {
        let (low, high) = (border::rows::<f64, D>(py, low, "low")?, border::rows::<f64, D>(py, high, "high")?);
        if low.len() != high.len() || low.as_flattened().iter().chain(high.as_flattened()).any(|x| x.is_nan()) {
            return Err(PyValueError::new_err("boxes need a low and a high corner each, and no side that is no number"));
        }
        if u32::try_from(low.len()).is_err() {
            return Err(PyValueError::new_err(format!("{} boxes are too many", low.len())));
        }
        Ok((low, high))
    }

    /// The corners of a shape and which of them each triangle has.
    #[allow(clippy::type_complexity)]
    fn corners(py: Python<'_>, points: &PyBuffer<f64>, faces: &PyBuffer<u32>) -> PyResult<(Vec<[f64; 3]>, Vec<[u32; 3]>)> {
        let points = border::rows::<f64, 3>(py, points, "points")?;
        let faces = border::rows::<u32, 3>(py, faces, "faces")?;
        if let Some(face) = faces.iter().position(|face| face.iter().any(|n| *n as usize >= points.len())) {
            return Err(no_corner(face));
        }
        places(points.as_flattened(), "points")?;
        Ok((points, faces))
    }

    /// A design to let things roll and fall in. `points` are in mm. `table` is what it stands on, if anything, and `low` and
    /// `high` are its corners.
    /// Each piece that turns comes with its triangles, how heavy it is in grams, a point of its axis, its direction, and how far it
    /// turns from where it was built, in radians.
    #[pyclass(frozen)]
    struct Stage(play::Stage);

    type Piece = (PyBuffer<f64>, PyBuffer<u32>, f32, [f32; 3], [f32; 3], [f32; 2]);
    /// What a solid of a thing is, its sizes, the corners of its hull, where it sits and how it is turned.
    type Part = (String, Vec<f32>, Vec<[f32; 3]>, [f32; 3], [f32; 4]);
    /// Where each thing starts, how it is turned, how fast it goes and when it is let go. Then which way is down, the friction on the
    /// design and between things, the bounce, what rolling costs, what holds a hinge back, and how
    /// heavy the pieces are as part of solid ones.
    type Case = (Vec<([f32; 3], [f32; 4], [f32; 3], f32)>, [f32; 3], [f32; 2], f32, f32, f32, f32);
    /// The step and the time in seconds, rounds of the solver, pictures a second, the place where a hand takes things, and which
    /// piece a hand turns, how far and how long.
    type Rules = (f32, f32, usize, f32, Option<usize>, Option<(usize, f32, f32, Option<f32>)>);
    /// Of each thing: where it is, how it ended, its speed, what it touches, when, and for each place how near, how far off and when.
    type Ended = ([f32; 3], u8, f32, u64, f32, Vec<(f32, f32, f32)>);
    type Ran<'py> = (Vec<Ended>, f32, Vec<f32>, bool, Bound<'py, PyByteArray>);

    #[pymethods]
    impl Stage {
        #[new]
        fn new(
            py: Python<'_>,
            points: PyBuffer<f64>,
            faces: PyBuffer<u32>,
            pieces: Vec<Piece>,
            table: Option<f32>,
            low: [f32; 3],
            high: [f32; 3],
        ) -> PyResult<Self> {
            let (points, faces) = corners(py, &points, &faces)?;
            let wrong = || PyValueError::new_err("these triangles make no surface");
            let still = if faces.is_empty() { None } else { Some(border::free(py, || play::skin(&points, &faces))?.ok_or_else(wrong)?) };
            let mut turning = Vec::new();
            for (points, faces, grams, origin, axis, turns) in pieces {
                let (points, faces) = corners(py, &points, &faces)?;
                if !finite(&[grams, axis[0], axis[1], axis[2], origin[0], origin[1], origin[2], turns[0], turns[1]])
                    || grams <= 0.0
                    || turns[0] > turns[1]
                {
                    return Err(PyValueError::new_err("a piece that turns has no weight, no axis or no way to go"));
                }
                if axis.iter().map(|x| x * x).sum::<f32>() < 1e-9 {
                    return Err(PyValueError::new_err("an axis points nowhere"));
                }
                turning.push(border::free(py, || play::piece(&points, &faces, grams, origin, axis, turns))?.ok_or_else(wrong)?);
            }
            if !finite(&low) || !finite(&high) || !finite(&[table.unwrap_or(0.0)]) {
                return Err(PyValueError::new_err("the table is nowhere"));
            }
            Ok(Stage(play::Stage { still, pieces: turning, table, low, high }))
        }

        /// Lets `things` go once. `places` are the planes around each: a normal and how far out it lies. Cases run side by side in
        /// threads of Python, one core for each.
        fn run<'py>(
            &self,
            py: Python<'py>,
            things: Vec<(Vec<Part>, f32)>,
            places: Vec<Vec<[f32; 4]>>,
            case: Case,
            rules: Rules,
        ) -> PyResult<Ran<'py>> {
            let bad = |what: &str| PyValueError::new_err(format!("{what} is not a number that can be"));
            if things.is_empty() || things.len() > 60 {
                return Err(PyValueError::new_err("between one and sixty things can be let go"));
            }
            let things = things.into_iter().map(|(parts, grams)| {
                let parts = parts.into_iter().map(|(kind, sizes, hull, at, turned)| {
                    if !finite(&sizes)
                        || !finite(&at)
                        || !finite(&turned)
                        || !finite(hull.as_flattened())
                        || sizes.iter().any(|size| *size <= 0.0)
                    {
                        return Err(bad("a size of a thing"));
                    }
                    let kind = match (kind.as_str(), sizes.as_slice()) {
                        ("ball", [r]) => play::Kind::Ball(*r),
                        ("cylinder", [r, half]) => play::Kind::Cylinder(*r, *half),
                        ("box", [x, y, z]) => play::Kind::Box([*x, *y, *z]),
                        ("hull", []) => play::Kind::Hull(hull),
                        _ => return Err(PyValueError::new_err(format!("a thing can't be a {kind} with {} sizes", sizes.len()))),
                    };
                    Ok(play::Solid { kind, at, turned })
                });
                let parts = parts.collect::<PyResult<Vec<_>>>()?;
                play::Thing::new(&parts, grams).ok_or_else(|| PyValueError::new_err("a thing has no body or no weight"))
            });
            let things = things.collect::<PyResult<Vec<_>>>()?;
            if places.iter().any(|place| place.is_empty() || !finite(place.as_flattened())) {
                return Err(bad("a place"));
            }
            let (starts, down, grip, bounce, rolling, stiff, solid) = case;
            let starts: Vec<_> = starts.into_iter().map(|(at, turned, speed, when)| play::Start { at, turned, speed, when }).collect();
            let well = starts.iter().all(|one| finite(&one.at) && finite(&one.turned) && finite(&one.speed) && one.when.is_finite());
            if starts.len() != things.len()
                || !well
                || !finite(&down)
                || !finite(&grip)
                || !finite(&[bounce, rolling, stiff])
                || solid <= 0.0
            {
                return Err(bad("a case"));
            }
            let case = play::Case { starts, down, grip, bounce, rolling, stiff, solid };
            let (step, seconds, rounds, film, taken_from, driven) = rules;
            if !(1e-5..=0.01).contains(&step)
                || !(0.0..=120.0).contains(&seconds)
                || !(1..=64).contains(&rounds)
                || !(0.0..=1000.0).contains(&film)
            {
                return Err(bad("a step or a time"));
            }
            let there = taken_from.is_none_or(|place| place < places.len());
            if !there
                || driven.is_some_and(|(which, angle, takes, strong)| {
                    which >= self.0.pieces.len()
                        || !finite(&[angle, takes, strong.unwrap_or(1.0)])
                        || takes <= 0.0
                        || strong.is_some_and(|strong| strong <= 0.0)
                })
            {
                return Err(PyIndexError::new_err("there is no such place or piece"));
            }
            let places: Vec<_> = places.into_iter().map(play::Place).collect();
            let rules = play::Rules { step, seconds, rounds, film, taken_from, driven };
            let ran = border::free(py, || play::run(&self.0, &things, &places, &case, &rules))?;
            let ends = ran.ends.into_iter().map(|end| {
                let visits = end.visits.iter().map(|visit| (visit.nearest, visit.last, visit.first)).collect();
                (end.at, end.how, end.speed, end.touches, end.when, visits)
            });
            Ok((ends.collect(), ran.seconds, ran.turned, ran.broken, border::give(py, &ran.film)))
        }
    }

    fn finite(numbers: &[f32]) -> bool {
        numbers.iter().all(|one| one.is_finite() && one.abs() < 1e7)
    }

    /// Three rows of a turn, each with how far it is moved after it.
    fn place(at: &[f64; 12]) -> apart::Place {
        apart::Place { turn: [0, 1, 2].map(|k| [at[k * 4], at[k * 4 + 1], at[k * 4 + 2]]), off: [at[3], at[7], at[11]] }
    }

    /// Says no to a number that no place in a design has.
    fn places(numbers: &[f64], name: &str) -> PyResult<()> {
        match numbers.iter().find(|x| x.is_nan() || x.abs() > 1e9) {
            Some(x) => Err(PyValueError::new_err(format!("{name} has {x}, and no place in a design does"))),
            None => Ok(()),
        }
    }
}
