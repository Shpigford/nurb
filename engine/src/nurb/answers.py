"""What the serve reads back from the build worker.

The worker runs a part's code, which an AI wrote or a stranger shared, so by the time it
answers it may be saying whatever that code made it say. The serve runs with the person's
own access, outside the worker's isolation, so it reads an answer as plain values only:
strings, numbers, bytes, the usual containers, and the one small record a layout returns.
Anything else (an object that would run code as it is read) is refused, and the build is
reported as failed instead.
"""

import io
import pickle

import numpy as np

from .nest import Bed


class Garbled(ValueError):
    """The worker sent something the engine never sends. Treated as a failed build."""


def _bed(*fields):
    return Bed(*fields)


class _Writer(pickle.Pickler):
    """In the worker: say numpy values, paths and the layout record as the plain things they are."""

    def reducer_override(self, value):
        if isinstance(value, Bed):
            return _bed, tuple(getattr(value, f) for f in Bed.__dataclass_fields__)
        if isinstance(value, np.generic):
            return value.item().__class__, (value.item(),)
        if isinstance(value, np.ndarray):
            return list, (value.tolist(),)
        import pathlib

        if isinstance(value, pathlib.PurePath):
            return str, (str(value),)
        return NotImplemented


def write(value):
    out = io.BytesIO()
    _Writer(out, protocol=5).dump(value)
    return out.getvalue()


# Builtins a plain answer is allowed to name, besides the containers pickle builds itself.
_SAFE = {
    ("builtins", "set"), ("builtins", "frozenset"), ("builtins", "list"), ("builtins", "tuple"),
    ("builtins", "dict"), ("builtins", "str"), ("builtins", "bytes"), ("builtins", "bytearray"),
    ("builtins", "int"), ("builtins", "float"), ("builtins", "bool"), ("builtins", "complex"),
    ("nurb.answers", "_bed"),
}


class _Reader(pickle.Unpickler):
    def find_class(self, module, name):
        if (module, name) in _SAFE:
            return super().find_class(module, name)
        raise Garbled(f"the build worker sent a {module}.{name}, which the engine never sends")


def read(data):
    """A worker answer, as plain values. Raises Garbled for anything that is not."""
    try:
        return _Reader(io.BytesIO(data)).load()
    except Garbled:
        raise
    except Exception as exc:
        raise Garbled(f"the build worker's answer could not be read ({type(exc).__name__})") from None
