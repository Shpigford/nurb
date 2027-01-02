"""What the kernel made once in a build, kept for when the same lines of a design run again.

A design says where its pieces are at a position by running: `turn=30` in, placed solids out. So its motion is read by
running it at every position, and nearly all of that time the kernel cut the same screws and gears out of the same
blocks again. Here each such step is kept under exactly what it was made from, and the next run gets that same shape
back. What is left of a position is the design's own arithmetic.

It also says by itself what a position does to a shape. Whatever only moves comes back as the same kernel shape in
another place. A spring that is pressed is made from other numbers, so it is made anew, and is another shape.

A step is only answered from here for the very same inputs, or for the same ones moved together, and then what comes out
moved with them. The third box of one size gets what the third one was, so whatever was one shape is one, and what were two
are two. The build itself is never answered from here, it only fills this.

One thing a run could still see is that an edge it finds in two shapes is the same in the kernel's eyes only until it was
moved twice. So a run that compares such twins (`in`, `==`, a set of edges), that asks what the last step made (Select.LAST),
that fails, or that rounds edges that aren't the shape's own is thrown away and done again without any of this.
"""

import contextlib
import copy
import enum
import functools

import numpy as np

_memory = None  # the `Memory` in use, while an assembly's own lines run
_around = None  # the one of the assembly that is being built, also while a part it places builds
_posing = False  # its lines run again, at another position
_inside = 0  # a kept step is at work, and what it asks of the kernel is its own business


class Memory:
    def __init__(self):
        self.steps = {}  # (which step, what it was made from) -> [what came out, the first time, the second time, ...]
        self.turns = {}  # the same -> how often this run has come there
        self.parts = {}  # (file, overrides, draft) -> what use() got
        self.useless = False  # this design looks at objects, so its positions are built without


class _Unsure(BaseException):
    """This run asks for something that only a real one can answer. No Exception, so that a design's own `except` rarely sees it."""

    def __init__(self):
        _memory.useless = True  # and when it does and goes on, that run doesn't count either


class _Unknown(Exception):
    """Made from something this file has no exact words for, so it is made again."""


def posing():
    """Whether an assembly's lines run only to say where its pieces are. What a build finds out besides that is known."""
    return _posing


def parts():
    """What use() got in this build, or None outside of one."""
    return _around.parts if _around is not None else None


@contextlib.contextmanager
def _as(memory, around, posed):
    global _memory, _around, _posing
    before = _memory, _around, _posing
    _memory, _around, _posing = memory, around, posed
    try:
        yield
    finally:
        _memory, _around, _posing = before


def lines(memory):
    """An assembly's own lines run in here. One placed in another is kept with that one."""
    _install()
    around = memory if _around is None and not _posing else _around
    return _as(around, around, _posing)


def _had(key):
    """What this step made when the build came to it, as often as this run has by now, or None."""
    turn = _memory.turns[key] = _memory.turns.get(key, -1) + 1
    had = _memory.steps.get(key, ())
    return had[turn] if _posing and turn < len(had) else None


def apart():
    """A part that use() builds runs in here. It is kept whole, and its steps are not."""
    return _as(None, _around, _posing)


def again(memory, run):
    """`run()` at another position, with everything in `memory` taken from there."""
    if not memory.useless:
        try:
            memory.turns.clear()
            with _as(memory, memory, True):
                out = run()
            if not memory.useless:
                return out
        except _Unsure:
            pass
        except Exception:
            pass  # whatever went wrong has to go wrong by itself too
    with _as(None, None, True):
        return run()


# --- what a step was made from --------------------------------------------------


def square(location):
    """Where a kernel's location puts things, 4 x 4."""
    if location.IsIdentity():
        return np.eye(4)
    at = location.Transformation()
    return np.array([[at.Value(r, c) for c in (1, 2, 3, 4)] for r in (1, 2, 3)] + [[0.0, 0.0, 0.0, 1.0]])


def _seen(base, place):
    """`place` from `base`, as one value for any two that moved together."""
    return tuple(((np.linalg.inv(base) @ place).round(9) + 0.0)[:3].ravel().tolist())


def stands(shape):
    """(what it is, where it stands, 4 x 4) of a TopoDS. It is the kernel's own shape, and a compound is what it holds and how
    that lies to its first: build123d wraps one round every Box, and a cut may leave its move on the inside of it."""
    from nanocct.TopAbs import TopAbs_ShapeEnum
    from nanocct.TopoDS import TopoDS_Iterator

    way, at = shape.Orientation(), square(shape.Location())
    if shape.ShapeType() != TopAbs_ShapeEnum.TopAbs_COMPOUND:
        return (shape.TShape(), way), at
    held, inner = [], TopoDS_Iterator(shape, False, False)
    while inner.More():
        held.append(stands(inner.Value()))
        inner.Next()
    first = held[0][1] if held else np.eye(4)
    return (tuple([(what, _seen(first, place)) for what, place in held]), way), at @ first


def _told(value, base=None):
    """What a step was given, in values that are equal when it is. With `base` shapes are told as seen from there, and then
    nothing else in it may have a place of its own."""
    from build123d import Axis, Color, Location, Plane, Shape, Vector
    from nanocct.BRepAlgoAPI import BRepAlgoAPI_BuilderAlgo
    from nanocct.TopoDS import TopoDS_Shape

    if value is None or isinstance(value, (bool, int, float, str, enum.Enum, type)):
        return type(value), value
    if isinstance(value, Shape):
        if value.children or value.parent is not None or getattr(value, "joints", None):
            raise _Unknown
        # A cut gives these to what it leaves.
        says = value.label, value.for_construction, _told(value.color), id(value._material)
        return type(value), _told(value.wrapped, base), says
    if isinstance(value, TopoDS_Shape):
        what, at = stands(value)
        return what, (at + 0.0).tobytes() if base is None else _seen(base, at)
    if isinstance(value, (list, tuple)):
        return type(value), tuple([_told(one, base) for one in value])
    if isinstance(value, BRepAlgoAPI_BuilderAlgo):
        return type(value), value.FuzzyValue(), value.Glue()
    if base is not None:
        raise _Unknown
    if isinstance(value, Vector):
        return Vector, value.X, value.Y, value.Z
    if isinstance(value, Location):
        return Location, (square(value.wrapped) + 0.0).tobytes()
    if isinstance(value, Plane):
        return Plane, _told(value.origin), _told(value.x_dir), _told(value.z_dir)
    if isinstance(value, Axis):
        return Axis, _told(value.position), _told(value.direction)
    if isinstance(value, Color):
        return Color, tuple(value)
    raise _Unknown


# --- the steps ---------------------------------------------------------------------


def _copied(made, move=None):
    from build123d import Shape

    if isinstance(made, Shape):
        if made.children or made.parent is not None:
            raise _Unknown
        return copy.copy(made) if move is None else made.moved(move)
    if isinstance(made, (list, tuple)):
        return type(made)([_copied(one, move) for one in made])
    return _own(made)


def _own(shape):
    """A TopoDS of one's own for the same kernel shape, because moving one in its place changes it for everybody who has it."""
    from build123d.topology import downcast
    from nanocct.TopoDS import TopoDS_Shape

    return downcast(shape.Located(shape.Location())) if isinstance(shape, TopoDS_Shape) else shape


def _move(before, now):
    """What brings a thing from one place to another, as a Location, or None when it is there."""
    from build123d import Location
    from nanocct.gp import gp_Trsf
    from nanocct.TopLoc import TopLoc_Location

    if np.array_equal(before, now):
        return None
    move = gp_Trsf()
    move.SetValues(*(now @ np.linalg.inv(before))[:3].ravel().tolist())
    return Location(TopLoc_Location(move))


def _its_own(shape, edges):
    """Whether these edges, corners or faces are the shape's own, and not those of a twin."""
    from nanocct.NCollection import NCollection_IndexedMap
    from nanocct.TopExp import TopExp
    from nanocct.TopoDS import TopoDS_Shape
    from nanocct.TopTools import TopTools_ShapeMapHasher

    held = NCollection_IndexedMap[TopoDS_Shape, TopTools_ShapeMapHasher]()
    for one in edges:
        TopExp.MapShapes_s(shape.wrapped, one.wrapped.ShapeType(), held)
        if not held.Contains(one.wrapped):
            return False
    return True


def _kept(name, fn, moves=False, edges=False):
    """`fn` with its answers kept. `moves` when what it makes of a shape goes along with the shape. `edges` for one that is
    told which edges, corners or faces to work on: those have to be the shape's own, and next to a shape out of here they might be
    a twin's."""

    @functools.wraps(fn)
    def step(*args, **kwargs):
        from build123d.topology.shape_core import SkipClean

        global _inside
        if _memory is None or _inside:
            return fn(*args, **kwargs)
        args = tuple([list(one) if hasattr(one, "__next__") else one for one in args])
        key, here = None, stands(args[0].wrapped)[1] if moves else None
        for base in (here, None) if moves else (None,):
            with contextlib.suppress(_Unknown):
                key = name, base is None, SkipClean.clean, tuple([_told(one, base) for one in args]), tuple([(k, _told(v, base)) for k, v in sorted(kwargs.items())])
                break
        if key is not None and (had := _had(key)) is not None:
            made, stood = had
            return _copied(made, None if key[1] else _move(stood, here))
        if edges and _posing and not all(_its_own(args[0], one) for one in (*args, *kwargs.values()) if isinstance(one, list)):
            raise _Unsure
        _inside += 1
        try:
            made = fn(*args, **kwargs)
        finally:
            _inside -= 1
        if key is not None:
            with contextlib.suppress(_Unknown):
                _memory.steps.setdefault(key, []).append((_copied(made), here))
        return made

    return step


def once(told, make):
    """`make()`, a shape of nurb's own that is the same for the same `told`, once in a build."""
    if _memory is None or _inside:
        return make()
    if told not in _memory.steps:
        _memory.steps[told] = make()
    return copy.copy(_memory.steps[told])


def _kept_clean(fn):
    """Shape.clean() changes the shape it is called on."""

    def clean(self):
        global _inside
        if _memory is None or _inside:
            return fn(self)
        what, here = stands(self.wrapped)
        if (had := _had(("clean", what))) is None:
            _inside += 1
            try:
                fn(self)
            finally:
                _inside -= 1
            _memory.steps.setdefault(("clean", what), []).append((_own(self.wrapped), self._history, self._history_at, here))
            return self
        made, self._history, self._history_at, stood = had
        move = _move(stood, here)
        self.wrapped = _own(made if move is None else made.Moved(move.wrapped))
        return self

    return functools.wraps(fn)(clean)


def _looking():
    return _posing and _memory is not None and not _inside


def _compared(fn):
    """Whether two are one. They can be one in a real run and not here, when both stand in one place by two ways."""

    @functools.wraps(fn)
    def compare(self, other):
        same = fn(self, other)
        if same is False and _looking() and hasattr(other, "wrapped") and self.wrapped.IsPartner(other.wrapped):
            if np.allclose(square(self.wrapped.Location()), square(other.wrapped.Location()), atol=1e-7):
                raise _Unsure
        return same

    return compare


def _hashed(fn):
    """Two that can be one get one hash, so that a set compares them."""
    return functools.wraps(fn)(lambda self: hash(self.wrapped.TShape()) if _looking() else fn(self))


def _asked(fn):
    @functools.wraps(fn)
    def ask(*args, **kwargs):
        if _looking():
            raise _Unsure
        return fn(*args, **kwargs)

    return ask


@functools.cache
def _install():
    """Once, and idle outside `during` and `again`. Whatever a later build123d calls by another name is simply not kept."""
    import build123d as b
    from build123d.topology import history, one_d, shape_core, three_d, two_d

    for cls in (b.Edge, b.Wire, b.Face, b.Shell, b.Solid):
        for name, held in list(vars(cls).items()):
            if isinstance(held, classmethod) and name.lstrip("_").startswith(("make_", "combine", "extrude", "revolve", "sweep", "loft", "thicken")):
                setattr(cls, name, classmethod(_kept(f"{cls.__name__}.{name}", held.__func__)))
    b.Compound.make_text = classmethod(_kept("Compound.make_text", vars(b.Compound)["make_text"].__func__))
    two_d._make_topods_face_from_wires = _kept("face", two_d._make_topods_face_from_wires)
    for cls, names, moves, edges in (
        (shape_core.Shape, ("_bool_op", "intersect"), True, False),
        (shape_core.Shape, ("mirror", "scale", "transform_geometry"), False, False),
        (one_d.Mixin1D, ("offset_2d",), False, False),
        (three_d.Mixin3D, ("fillet", "chamfer", "hollow", "offset_3d"), True, True),
        (b.Face, ("fillet_2d", "chamfer_2d"), True, True),
        (b.Wire, ("fillet_2d", "chamfer_2d"), True, True),
    ):
        for name in names:
            if name in vars(cls):
                setattr(cls, name, _kept(f"{cls.__name__}.{name}", vars(cls)[name], moves, edges))
    shape_core.Shape.clean = _kept_clean(shape_core.Shape.clean)
    for name in ("__eq__", "is_same", "is_equal"):
        setattr(shape_core.Shape, name, _compared(vars(shape_core.Shape)[name]))
    shape_core.Shape.__hash__ = _hashed(shape_core.Shape.__hash__)
    history.ShapeHistory._from = _asked(history.ShapeHistory._from)
