//! Where arrays come in from Python and go back. Everything that is `unsafe` in this crate is in this file.

use pyo3::buffer::{Element, PyBuffer};
use pyo3::exceptions::{PySystemError, PyValueError};
use pyo3::prelude::*;
use pyo3::types::PyByteArray;

use crate::dense;

/// The shape of an array, when it has as many sides as `wanted` and those with a number are that long.
pub fn shape<T: Element, const N: usize>(array: &PyBuffer<T>, name: &str, wanted: [Option<usize>; N]) -> PyResult<[usize; N]> {
    let sides: Option<[usize; N]> = array.shape().try_into().ok();
    match sides {
        Some(sides) if sides.iter().zip(wanted).all(|(side, want)| want.is_none_or(|want| *side == want)) => Ok(sides),
        _ => {
            let wanted = wanted.map(|side| side.map_or("any".into(), |side| side.to_string())).join(", ");
            Err(PyValueError::new_err(format!("{name} is {:?} and has to be ({wanted})", array.shape())))
        }
    }
}

/// A picture's values, where they are. It has to lie in one piece, row after row.
pub fn pixels<'a, T: Element>(array: &'a PyBuffer<T>, name: &str) -> PyResult<&'a [T]> {
    let all = array.as_slice_ptr().ok_or_else(|| PyValueError::new_err(format!("{name} has gaps or another order in memory")))?;
    // SAFETY: `PyBuffer` has checked type and alignment, and `as_slice_ptr` the order; the length is the buffer's own. Python
    // neither frees nor resizes the memory while the PyBuffer is there, which 'a says. Nobody in nurb writes to an array
    // while a function in here has it. Were somebody to, every value would still be valid, and no index is read through this.
    Ok(unsafe { all.as_ref() })
}

/// Does the work of a call without the GIL. What goes wrong in it is an ordinary error in Python: PyO3 would make one of it that
/// `except Exception` lets through, and then a check that fails took the whole build along.
pub fn free<T: Send>(py: Python<'_>, work: impl FnOnce() -> T + Send) -> PyResult<T> {
    py.detach(|| std::panic::catch_unwind(std::panic::AssertUnwindSafe(work))).map_err(|why| {
        let why = why.downcast_ref::<&str>().map(|why| why.to_string()).or_else(|| why.downcast_ref::<String>().cloned());
        PySystemError::new_err(format!("nurb's compiled part went wrong: {}", why.unwrap_or_default()))
    })
}

/// A new bytearray of this size that `fill` writes, without the GIL.
pub fn bytes<'py>(py: Python<'py>, size: usize, fill: impl FnOnce(&mut [u8]) + Send) -> PyResult<Bound<'py, PyByteArray>> {
    PyByteArray::new_with(py, size, |out| {
        free(py, || fill(out))
    })
}

/// An array of numbers from Python as a copy, in rows of `N`. For what an index or the end of a loop is read from: nothing
/// outside can change it afterwards.
pub fn rows<T: Element + Copy + Default, const N: usize>(py: Python<'_>, array: &PyBuffer<T>, name: &str) -> PyResult<Vec<[T; N]>> {
    let [count, _] = shape(array, name, [None, Some(N)])?;
    let mut out = vec![[T::default(); N]; count];
    array.copy_to_slice(py, out.as_flattened_mut())?;
    Ok(out)
}

/// The same for a plain list of numbers, which has to have as many as `count` says.
pub fn list<T: Element + Copy>(py: Python<'_>, array: &PyBuffer<T>, name: &str, count: usize) -> PyResult<Vec<T>> {
    shape(array, name, [Some(count)])?;
    array.to_vec(py)
}

/// The values of an array that Python made for the answer, to write there. It has to lie in one piece.
pub fn room<'a, T: Element>(array: &'a mut PyBuffer<T>, name: &str) -> PyResult<&'a mut [T]> {
    let writable = if array.readonly() { None } else { array.as_slice_ptr() };
    let mut all = writable.ok_or_else(|| PyValueError::new_err(format!("{name} can't be written, or has gaps")))?;
    // SAFETY: as in `pixels`, and it is writable. The caller makes it for this one call (see `apart`), so nobody else has it.
    Ok(unsafe { all.as_mut() })
}

/// Says no when two arrays to write share memory.
pub fn apart<A: Element, B: Element>(a: &PyBuffer<A>, b: &PyBuffer<B>) -> PyResult<()> {
    let (x, y) = (a.buf_ptr() as usize, b.buf_ptr() as usize);
    if x < y.saturating_add(b.len_bytes()) && y < x.saturating_add(a.len_bytes()) {
        return Err(PyValueError::new_err("two arrays for the answer lie over each other"));
    }
    Ok(())
}

/// Numbers for Python, as a bytearray that numpy reads in place.
pub fn give<'py, T: Element>(py: Python<'py>, values: &[T]) -> Bound<'py, PyByteArray> {
    // SAFETY: an Element is a plain number without gaps, and the bytes are only read.
    PyByteArray::new(py, unsafe { std::slice::from_raw_parts(values.as_ptr().cast(), std::mem::size_of_val(values)) })
}

/// (width, height) of two arrays for each pixel of one picture, of which the second is written.
pub fn two<A: Element, B: Element>(a: &PyBuffer<A>, b: &PyBuffer<B>) -> PyResult<(usize, usize)> {
    let [h, w] = shape(a, "the first picture", [None, None])?;
    shape(b, "the second picture", [Some(h), Some(w)])?;
    apart(a, b)?;
    Ok((w, h))
}

/// `dense::take_out`, as wide as this processor can.
pub fn take_out(a: &mut [f64], n: usize, square: &mut [f64], least: f64, room: &mut dense::Room) -> Result<(), usize> {
    #[cfg(target_arch = "x86_64")]
    if is_x86_feature_detected!("avx2") && is_x86_feature_detected!("fma") {
        // SAFETY: this processor has both.
        return unsafe { dense::take_out_wide(a, n, square, least, room) };
    }
    dense::take_out(a, n, square, least, room)
}
