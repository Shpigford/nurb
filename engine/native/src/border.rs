//! Where arrays come in from Python and go back. Everything that is `unsafe` in this crate is in this file.

use pyo3::buffer::{Element, PyBuffer};
use pyo3::exceptions::PyValueError;
use pyo3::prelude::*;
use pyo3::types::PyByteArray;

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

/// A new bytearray of this size that `fill` writes, without the GIL.
pub fn bytes<'py>(py: Python<'py>, size: usize, fill: impl FnOnce(&mut [u8]) + Send) -> PyResult<Bound<'py, PyByteArray>> {
    PyByteArray::new_with(py, size, |out| {
        py.detach(|| fill(out));
        Ok(())
    })
}
