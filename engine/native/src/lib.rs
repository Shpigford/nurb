//! The compiled part of nurb's engine, `nurb._native`: loops over pixels, triangles and points that numpy can't do fast.
//!
//! A new function gets its loop in a file beside this one, in plain Rust on slices, and a few lines down here that check what
//! Python hands over, run it without the GIL and give the answer back. Its tests are in Python, like all others, and
//! `engine/tests/test_native.py` tries to break the border. `engine/CLAUDE.md` says what else belongs to it.

mod border;
mod locked;
mod picture;
mod solid;

use pyo3::prelude::*;

#[pymodule]
mod _native {
    use std::sync::Mutex;

    use pyo3::buffer::PyBuffer;
    use pyo3::exceptions::PyValueError;
    use pyo3::prelude::*;
    use pyo3::types::PyByteArray;

    use crate::{border, locked, picture, solid};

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
            let [many, _] = border::shape(&points, "points", [None, Some(3)])?;
            border::shape(&faces, "faces", [None, Some(3)])?;
            let (points, faces) = (border::pixels(&points, "points")?, border::pixels(&faces, "faces")?);
            if let Some(wrong) = faces.iter().find(|n| **n as usize >= many) {
                return Err(PyValueError::new_err(format!("faces has the number {wrong}, and there are {many} points")));
            }
            if points.iter().any(|x| !(x.abs() < 1e9)) {
                return Err(PyValueError::new_err("points has a number that no place in a design has"));
            }
            // `shape` has checked that both are rows of three.
            let (points, faces) = (points.as_chunks().0, faces.as_chunks().0);
            Ok(Solid { solid: py.detach(|| solid::Solid::new(points, faces)), halls: Mutex::default() })
        }

        /// How deep each of these points is in it, below zero how far outside: float64 in bytes.
        fn depths<'py>(&self, py: Python<'py>, points: PyBuffer<f64>) -> PyResult<Bound<'py, PyByteArray>> {
            let [many, _] = border::shape(&points, "points", [None, Some(3)])?;
            let points = border::pixels(&points, "points")?;
            border::bytes(py, many * 8, |out| {
                for (p, out) in points.chunks_exact(3).zip(out.chunks_exact_mut(8)) {
                    out.copy_from_slice(&self.solid.depth([p[0], p[1], p[2]]).to_ne_bytes());
                }
            })
        }

        /// The balls that stand for it in `locked`: [(x, y, z, r)].
        fn balls(&self, py: Python<'_>, gives: f64) -> Vec<(f64, f64, f64, f64)> {
            py.detach(|| locked::balls(&self.solid, gives).iter().map(|b| (b.at[0], b.at[1], b.at[2], b.r)).collect())
        }

        /// Whether it is proven that this can't get out of `stands`: 0 is no, and else why. And how many ranges that took.
        fn locked(&self, py: Python<'_>, stands: PyRef<'_, Solid>, gives: f64, rigid: f64, most: usize) -> (u8, usize) {
            let stands = &*stands;
            py.detach(|| locked::locked(&self.solid, &stands.solid, &stands.halls, gives, rigid, most))
        }
    }
}
