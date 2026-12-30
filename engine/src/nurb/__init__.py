"""nurb -- agentic CAD for 3D printing.

A part file needs one import:

    from nurb import *

    @part
    def dispenser(width=80, height=120, wall=2):
        return Box(width, height, wall)

Everything that hands over is in `vocabulary`, and comes with the first name somebody asks for. It brings the CAD kernel,
which takes longer to load than all the rest of nurb, and the serve shows somebody's library without it.
"""

import importlib.metadata as _metadata
import os as _os
import pathlib as _pathlib
import sys as _sys
import types as _types

# Python writes the keys of every secure connection to this file, and can't connect at all when it may not open it (#1444).
# Before anything of nurb's is imported, because some of it gets ready to connect right then.
_os.environ.pop("SSLKEYLOGFILE", None)

# The version lives in pyproject.toml and nowhere else; a second copy here would drift.
try:
    __version__ = _metadata.version("nurb")
except _metadata.PackageNotFoundError:  # a source tree on PYTHONPATH, never installed
    __version__ = "0.0.0"

# Words of the vocabulary that a file of nurb's is called as well. `nurb.polish` is always the word.
_BOTH = frozenset({"assembly", "compartments", "crown", "grille", "polish"})


class _Nurb(_types.ModuleType):
    def __setattr__(self, name, value):
        # Python puts each file it imports here under its name, which would hide the word.
        if name not in _BOTH or not isinstance(value, _types.ModuleType):
            super().__setattr__(name, value)


_sys.modules[__name__].__class__ = _Nurb


def __getattr__(name):
    if name.startswith("_") and name != "__all__" or name not in _BOTH and (_pathlib.Path(__file__).parent / f"{name}.py").is_file():
        raise AttributeError(f"module {__name__!r} has no attribute {name!r}")  # a file of nurb's: the import goes on to it
    from . import vocabulary

    globals().update({word: value for word, value in vars(vocabulary).items() if not word.startswith("__") or word == "__all__"})
    if name not in globals():
        raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
    return globals()[name]
