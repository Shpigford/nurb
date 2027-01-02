"""The parts an assembly or a plate starts from, kept on disk as they were built, so a cold engine starts warm.

Building twenty parts takes a big assembly most of a minute, and the first change or print
after every start of the app paid for all of it. A part read back takes a few milliseconds.

Only the build worker reads and writes here, inside its walls. What is kept is the shape with
everything its build recorded on it, its triangles and what the checks worked out about it:
read back without those, the kernel can break a tie another way and the answers would differ
by which run they came from. A part that cannot be written down whole, like a gear, whose
teeth are known by the kernel's own handles, is built again as before.
"""

import contextlib
import hashlib
import io
import os
import pathlib
import pickle

import numpy as np
from nanocct.BinTools import BinTools
from nanocct.gp import gp_Trsf
from nanocct.TopAbs import TopAbs_Orientation
from nanocct.TopLoc import TopLoc_Location
from nanocct.TopoDS import TopoDS_Shape

from .platform_support import PRIVATE

# Where they go. None is nowhere, and only the build worker says where.
folder = None
passing = False  # what is built now is for this once, see `polish.SHARP`
ROOM = 600_000_000  # bytes in all; the biggest assembly measured takes about 80 MB


class _Base:
    """One OCCT shape where it was modeled. Everything in a file that is this shape, wherever
    it stands, shares it again when read, as it did when written."""

    def __init__(self, shape):
        self.shape = shape

    def __reduce__(self):
        return _base, (BinTools.Write_s(self.shape),)


def _base(data):
    shape = TopoDS_Shape()
    BinTools.Read_s(shape, io.BytesIO(data))
    return _Base(shape)


def _location(values):
    at = gp_Trsf()
    at.SetValues(*values)
    return TopLoc_Location(at)


def _placed(base, location, orientation):
    from build123d.topology import downcast

    return downcast(base.shape.Located(location).Oriented(TopAbs_Orientation(orientation)))


def _triangles(vertices, faces, metadata, normals):
    import trimesh

    return trimesh.Trimesh(vertices, faces, metadata=metadata, process=False, **normals)


def _project():
    """Stands for the project's folder in a file, which is another one wherever it is read."""


class _Writer(pickle.Pickler):
    def __init__(self, file, root=None):
        super().__init__(file, 5)
        self.bases, self.root = {}, root

    def reducer_override(self, value):
        if isinstance(value, pathlib.PurePath):
            if value != self.root:
                raise pickle.PicklingError(f"{value} can be gone when this part is read")
            return _project, ()
        if type(value).__name__ == "Trimesh":
            # Every number as it is, also the normals it has by now.
            given = {name: np.array(value._cache.cache[name]) for name in ("face_normals", "vertex_normals") if name in value._cache.cache}
            return _triangles, (np.array(value.vertices), np.array(value.faces), dict(value.metadata), given)
        # build123d's own way writes a place in 32 bits, which moves a piece by a hair.
        if isinstance(value, TopLoc_Location):
            at = value.Transformation()
            return _location, ([at.Value(r, c) for r in (1, 2, 3) for c in (1, 2, 3, 4)],)
        if isinstance(value, TopoDS_Shape) and not value.IsNull():
            shape = value.TShape()
            if shape not in self.bases:
                self.bases[shape] = _Base(value.Located(TopLoc_Location()).Oriented(TopAbs_Orientation.TopAbs_FORWARD))
            return _placed, (self.bases[shape], value.Location(), value.Orientation().value)
        return NotImplemented


class _Reader(pickle.Unpickler):
    """Makes nothing but shapes, plain values and nurb's own records of them."""

    def __init__(self, file, root=None):
        super().__init__(file)
        self.root = root

    def find_class(self, module, name):
        if (module, name) == (__name__, "_project") and self.root:
            return lambda: self.root
        if module == __name__ and name in ("_base", "_location", "_placed", "_triangles"):
            return globals()[name]
        if module == "builtins" and name in ("set", "frozenset", "slice", "complex", "range"):
            return super().find_class(module, name)
        if module.partition(".")[0] == "numpy" and name in ("_reconstruct", "ndarray", "dtype", "_frombuffer", "scalar"):
            return super().find_class(module, name)
        if module.partition(".")[0] in ("build123d", "nanocct", "nurb"):
            found = super().find_class(module, name)
            # A class, or what one of its own puts itself back together with.
            if isinstance(found, type) or (module, name) == ("build123d.topology.shape_core", "JointDict._restore"):
                return found
        raise pickle.UnpicklingError(f"{module}.{name} has no place in a kept part")


def name(key):
    from .engine_run import _engine  # another nurb or kernel can build the same source differently

    return hashlib.blake2b(repr((_engine(), key)).encode(), digest_size=16).hexdigest()


def _file(key):
    return pathlib.Path(folder) / f"{name(key)}.part"


def _bodies(shape):
    """Every shape in this one that triangles or answers are kept under, in the same order each time."""
    from .color import bodies

    if not hasattr(shape, "wrapped"):  # a part of triangles, which have no others
        return []
    return [shape, *(body for _, body in bodies(shape) or []), *shape.solids()]


def _plain(value):
    """Whether a value says all of itself in its repr, which is all that a file is known by."""
    return isinstance(value, (bool, int, float, str, type(None))) or isinstance(value, (tuple, list)) and all(map(_plain, value))


def _goes_on_disk(key):
    # A copy of the project that a size is checked in is gone after that, so nothing is ever read back for it.
    return _plain(key[2]) and not (key[4] and pathlib.Path(key[4]).parent.name.endswith(".trials"))


def find(key, root=None):
    """(shape, measurements it read) as `assembly._built` holds them, or None. `root` is the project's folder, when nothing
    of it is being built."""
    from . import builder, checks
    from .meshpart import ROOT

    if folder is None or not _goes_on_disk(key):
        return None
    file = _file(key)
    try:
        with open(file, "rb") as kept:
            shape, read, meshes, answers = _Reader(kept, root or ROOT.get()).load()
            os.utime(kept.fileno() if os.utime in os.supports_fd else file)  # the last one used is the last one dropped
        held = _bodies(shape)
        for at, tolerance, angular, points, faces, *rest in meshes:
            body = held[at].wrapped
            builder._facets.setdefault((body.TShape(), body.Orientation(), tolerance, angular), builder._Facets(points, faces.astype(np.int64), *rest))
        for at, what, value in answers:
            checks.kept(held[at], what, lambda value=value: value)
    except FileNotFoundError:
        return None
    except Exception:  # half written, or by something else: the part is built instead
        with contextlib.suppress(OSError):
            file.unlink()
        return None
    _written[key] = len(meshes), len(answers), _asked(shape)
    return shape, read


# What each part's file held when it was last written, or None for one that cannot be.
_written = {}


def _asked(shape):
    held = getattr(shape, "_nurb_asked", None)
    return len(held[1]) if held else 0


def keep(built, whole={}):
    """Write down what is new in `assembly._built`, and the parts that were built by themselves, once whoever asked has their
    answer. Those have the triangles of their print file with them: reading moves a number in its last place, and then the
    kernel can cut a flat face into triangles another way than it did for the original."""
    from . import builder, checks, measurements
    from .color import bodies

    if folder is None or passing:
        return
    for gone in _written.keys() - built.keys() - whole.keys():
        del _written[gone]
    wrote = False
    for key, (shape, read) in [*built.items(), *whole.items()]:
        if _written.get(key, ()) is None or not _goes_on_disk(key) or measurements.OUTSIDE in read:
            continue
        try:
            if key in whole and hasattr(shape, "wrapped"):
                for body in [one for _, one in bodies(shape) or []] or [shape]:
                    builder._facets_of(body, builder.FILE, 0.1)
                # An STL has no colors, so it is one body.
                builder._facets_of(shape, builder.FILE, builder.STL_ANGLE)
            meshes, answers = [], []
            seen = set()
            for at, body in enumerate(_bodies(shape)):
                name = body.wrapped.TShape(), body.wrapped.Orientation()
                if name in seen:
                    continue
                seen.add(name)
                meshes += [(at, *of[2:], f.points, f.faces.astype(np.int32), f.flats, f.owner, f.off) for of, f in builder._facets.items() if of[:2] == name]
                answers += [(at, of[2], value) for of, value in checks._KEPT.items() if of[:2] == name]
            now = len(meshes), len(answers), _asked(shape)
            if _written.get(key) == now:
                continue
            data = io.BytesIO()
            _Writer(data, (getattr(shape, "_nurb_rooms", None) or [None])[-1]).dump((shape, read, meshes, answers))
        except Exception:  # not every record of a build can be written down
            _written[key] = None
            continue
        file = _file(key)
        part = file.with_suffix(f".{os.getpid()}")
        try:
            file.parent.mkdir(parents=True, exist_ok=True, mode=PRIVATE)
            part.write_bytes(data.getbuffer())
            part.replace(file)
        except OSError:  # a full disk, or on Windows another worker that reads it now. It costs time and nothing else
            with contextlib.suppress(OSError):
                part.unlink()
            continue
        wrote = True
        _written[key] = now
    if wrote:
        _make_room()


def _make_room():
    """This project's share. The serve keeps all of them together under the same limit."""
    left = ROOM
    with contextlib.suppress(OSError):
        for file in sorted(pathlib.Path(folder).iterdir(), key=lambda f: -f.stat().st_mtime):
            left -= file.stat().st_size
            if left < 0:
                file.unlink()
