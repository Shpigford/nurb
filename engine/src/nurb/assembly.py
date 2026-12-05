"""Assemblies: placed parts, a joint, and the sweep that catches a jam before a print.

Every rule in checks.py judges one solid being manufactured. Nothing judges two solids
being *used*: a door that cannot open past 45 degrees builds clean, checks clean,
exports watertight and prints beautifully, because no check anywhere holds the door and
its mount in the same hand. The failure is only visible in the motion, and the motion
was in nobody's model. This module puts it in the model.

An assembly is a part file whose function returns placed solids instead of one solid:

    from nurb import *

    @assembly
    def privacy_cover(open_deg=0.0):
        mount = use("prompter_mount")
        door = Pos(0, 30, 24) * Rot(0, 0, 180) * use("prompter_door")
        door = hinge(door, Axis((0, 38, 24), (1, 0, 0)), through=(0, 180), at=open_deg)
        machine = obstacle(Pos(0, -100, -110) * Box(224, 230, 219), "the prompter")
        return mount, door, machine

The joint parameter is an ordinary keyword default, so the viewer's existing slider
already animates it: drag `open_deg` and the door swings in the browser. All the viewer
knows of an assembly is which part each piece is, so it can open one and pull them apart.

Checking an assembly runs the sweep instead of the printability rules: each
hinged solid is rotated through its declared range and intersected against everything
else, and the finding reports the angle where it jams and the coordinates of the
contact. The printability rules still run where they belong, on the individual parts.

Collision is measured as intersection volume, so two faces that merely kiss at zero
volume are reported clear; in plastic a zero-clearance pass is already a bind, and the
declared range should carry the same honesty about clearance that a tongue's `fit`
carries about width.
"""

import copy
import functools
import pathlib
import sys
from dataclasses import dataclass, field

from .registry import PartDef, declared, param_docs, parameter_controls

# Findings come from checks.py's vocabulary so an assembly's report reads exactly like
# a part's: same severities, same line format, same sorting.
RULE = "motion"


class Interrupted(Exception):
    """Raised between poses when the sweep's `stop` callable turns true.

    A sweep is the one check that can run for seconds, and OCCT cannot be preempted
    mid-boolean, so this is how a caller who no longer wants the answer gets out: the
    dev server passes a `stop` that turns true when another rebuild is queued, so the
    queued geometry can land first and this sweep can retry once the project settles.
    """


@dataclass
class Hinge:
    solid: object
    axis: object  # build123d Axis
    lo: float
    hi: float
    at: float
    name: str
    step: float


@dataclass
class Drive:
    """One parameter that moves a whole mechanism, and the range it claims to reach."""

    param: str
    lo: float
    hi: float
    at: float
    step: float
    # The assembly's solids at another value of the parameter, in the order returned.
    repose: object = field(default=None, repr=False)
    rest: list = field(default_factory=list, repr=False)  # the solids at `at`


@dataclass
class Scene:
    """What the sweep needs: who moves, about what, and what is in the way."""

    hinges: list = field(default_factory=list)
    drive: Drive | None = None
    statics: list = field(default_factory=list)  # placed parts that do not move
    obstacles: list = field(default_factory=list)  # context geometry, never printed
    uses: tuple = ()  # the part files use() built, so a watcher can rebuild dependents
    instances: tuple = ()  # each printable use(), including repeats and its overrides


@dataclass(frozen=True)
class PrintInstance:
    """One physical part an assembly places, before the assembly moved it."""

    path: str
    overrides: tuple = ()
    # The part as built, in the orientation it was modelled to print in. Kept so an
    # export can lay the set out on a plate without building every part again.
    solid: object = field(default=None, compare=False, repr=False)


@dataclass
class _Recorder:
    draft: bool = False
    hinges: dict = field(default_factory=dict)  # id(solid) -> Hinge
    drive: tuple | None = None  # (param, lo, hi, step) as drive() declared it
    obstacles: dict = field(default_factory=dict)  # id(solid) -> name
    uses: set = field(default_factory=set)  # resolved paths use() has built
    instances: list = field(default_factory=list)  # flattened printable bill of materials


_active = []  # the recorder for the @assembly call currently executing, if any


def _recorder(who):
    if not _active:
        raise RuntimeError(f"{who} only means something inside an @assembly function")
    return _active[-1]


# --- the vocabulary an assembly file gets ------------------------------------


def project_root(start=None):
    """The nearest directory at or above `start` that holds a parts/ folder."""
    here = pathlib.Path(start or pathlib.Path.cwd()).resolve()
    for d in [here, *here.parents]:
        if (d / "parts").is_dir():
            return d
    return here


def _caller_root():
    """The project of the file that called."""
    frame = sys._getframe(2)
    here = frame.f_globals.get("__file__")
    return project_root(pathlib.Path(here).resolve().parent if here else None)


_built = {}  # (path, stamp, overrides, draft) -> shape

# Geometry can come from outside the part file: measured() reads measurements.toml
# and any part can import from system.py. A cache keyed on the part's mtime alone
# would keep serving the old solid after either of those changed -- silently, which
# is the exact failure measurements.toml exists to prevent.
_SHARED = ("system.py", "measurements.toml")


def _stamp(root, path):
    times = [path.stat().st_mtime_ns]
    for name in _SHARED:
        shared = root / name
        if shared.is_file():
            times.append(shared.stat().st_mtime_ns)
    return max(times)


def _sibling(root, name):
    path = root / "parts" / f"{name.replace('-', '_')}.py"
    if not path.is_file():
        raise FileNotFoundError(f"no part named {name!r} ({path} does not exist)")
    return path


def _build(root, path, overrides, draft):
    """A sibling part as built, cached on its file and the shared files that feed it."""
    from . import builder

    key = (str(path), _stamp(root, path), tuple(sorted(overrides.items())), draft)
    if key not in _built:
        _built[key] = builder.build(path, overrides=overrides or None, draft=draft)[0]
        # One stamp per file: a save invalidates, history does not accumulate.
        stale = [k for k in _built if k[0] == key[0] and k[1] != key[1]]
        for k in stale:
            del _built[k]
    return _built[key]


def cut_from(name, region):
    """The piece of the sibling part `name` inside `region`, for a fit test.

    A fit test prints the part's real mating surface, so it should be the part's own
    geometry and not a redrawing that can drift from it. Only a part whose name ends
    in `_fit_test` may call this, and it gets the part as saved, at its own defaults,
    so a print of the test answers for the part that will be printed. The result is a
    new solid that keeps nothing of the part but its shape: a whole part's split,
    scenery or placements can never ride along into the test's export.
    """
    from .meshpart import Mesh

    frame = sys._getframe(1)
    here = pathlib.Path(frame.f_globals.get("__file__") or "")
    if here.parent.name != "parts":
        # The library reads the call from the fit test's own source, to rebuild it and
        # link its measurements, so a call from a shared helper would go unseen.
        raise ValueError('call cut_from("<part>", region) in the fit test\'s own file, not from a helper')
    if not here.stem.endswith("_fit_test"):
        raise ValueError(
            "cut_from() is for fit tests: name the part <part>_fit_test. A part that "
            "places whole siblings is an @assembly with use()"
        )
    if name.replace("-", "_").endswith("_fit_test"):
        raise ValueError("cut a fit test from the part it tests, not from another fit test")
    root = project_root(here.resolve().parent)
    path = _sibling(root, name)
    built = _build(root, path, {}, False)
    if getattr(built, "_nurb_scene", None) is not None:
        raise ValueError(f"{name} is an assembly; cut from one of the parts it places")
    piece = built & region
    empty = not piece.trimesh.volume if isinstance(piece, Mesh) else not piece or piece.volume <= 0
    if empty:
        raise ValueError(
            f"the region does not overlap {name}; place the box over the surface to test "
            f"(the part spans {_span(built)})"
        )
    # A boolean already returns a fresh shape, but copy() and moved() carry these
    # markers, and a split or a scene riding along is how a test exports as the part.
    for marker in [a for a in vars(piece) if a.startswith("_nurb_")]:
        delattr(piece, marker)
    return piece


def _span(shape):
    try:
        bb = shape.bounding_box()
    except AttributeError:
        lo, hi = shape.trimesh.bounds
        return f"X {lo[0]:.1f} to {hi[0]:.1f}, Y {lo[1]:.1f} to {hi[1]:.1f}, Z {lo[2]:.1f} to {hi[2]:.1f}"
    return f"X {bb.min.X:.1f} to {bb.max.X:.1f}, Y {bb.min.Y:.1f} to {bb.max.Y:.1f}, Z {bb.min.Z:.1f} to {bb.max.Z:.1f}"


def use(name, **overrides):
    """Build a sibling part by name and return its solid, placed where it was modelled.

    Cached, so dragging an assembly slider in the viewer does not pay for a rebuild of
    every part it places. The cache stamp covers the part file and the shared files
    that can feed its geometry, so a save to any of them lands on the next build. Each
    call returns a fresh wrapper around the cached geometry, because the caller is
    about to move it and two assemblies sharing one Python object would move each
    other.
    """
    from .meshpart import Mesh

    rec = _recorder("use()")
    root = _caller_root()
    path = _sibling(root, name)
    rec.uses.add(str(path))
    built = _build(root, path, overrides, rec.draft)
    if isinstance(built, Mesh):
        raise ValueError(
            f"{name} is a mesh part, and an assembly places solids with joints and "
            "clearances that a mesh cannot carry. Join meshes inside one part with + instead"
        )
    shape = copy.copy(built)
    shape.label = name
    nested = getattr(shape, "_nurb_scene", None)
    if nested is None:
        rec.instances.append(
            PrintInstance(str(path), tuple(sorted(overrides.items())), built)
        )
    else:
        # A nested assembly is not itself printable. Its leaf instances already carry
        # the exact overrides used while building it, so flatten those without losing
        # repeated parts or rebuilding from defaults later.
        rec.instances.extend(nested.instances)
    return shape


def hinge(solid, axis, through, at=0.0, name=None, step=3.0):
    """Declare that this solid rotates about `axis`, and pose it at `at` degrees.

    `through` is the range the assembly claims to reach, and the claim is what the
    sweep tests: motion is checked against the declaration the same way min_wall is
    checked against the card. Positive angles follow the right hand rule about the
    axis direction, so the axis is also how you pick which way is opening.

    `step` is the coarse sweep resolution; the jam angle itself is bisected to a tenth
    of a degree regardless. It is also the sweep's price: every step is a kernel
    boolean against the scene, so a full circle at the default 3.0 walks 120 poses and
    can take seconds on real geometry. A free spinner that only needs a gross clearance
    audit should declare a larger step; the 3-degree walk is for doors hunting a jam.
    """
    rec = _recorder("hinge()")
    lo, hi = float(through[0]), float(through[1])
    if not lo <= at <= hi:
        raise ValueError(f"hinge posed at {at} degrees, outside its declared ({lo}, {hi})")
    posed = solid.rotate(axis, at) if at else solid
    rec.hinges[id(posed)] = Hinge(
        solid=posed,
        axis=axis,
        lo=lo,
        hi=hi,
        at=float(at),
        name=name or getattr(solid, "label", "") or "the moving part",
        step=float(step),
    )
    return posed


def drive(param, through, step=3.0):
    """Declare that the parameter named `param` moves the whole mechanism through `through`.

    A hinge moves one solid about one axis. A gear train, a rack, a planetary set or
    a cam moves many solids at once, each by its own rule, and those rules are already
    written in the assembly: it poses every gear from the parameter. So the parameter
    is the joint. The sweep calls the assembly again at each step of `through` and
    checks every pair whose placement relative to each other changed, which is what
    catches teeth that grind at one angle and clear at the next.

    `step` is in the parameter's own units, degrees for a turn and mm for a slide.
    One step's motion should be smaller than a tooth's width or the sweep can step
    over a clash, so a train that turns 60 degrees for a tooth wants a step of a few
    degrees. The viewer's slider spans exactly `through`.
    """
    rec = _recorder("drive()")
    if rec.drive is not None:
        raise ValueError(f"drive() declared twice: an assembly has one drive, and {rec.drive[0]!r} is it")
    lo, hi = float(through[0]), float(through[1])
    if not lo < hi:
        raise ValueError(f"drive({param!r}) needs a range that goes somewhere, not ({lo}, {hi})")
    if step <= 0:
        raise ValueError(f"drive({param!r}) needs a positive step, not {step}")
    rec.drive = (param, lo, hi, float(step))


def obstacle(solid, name="an obstacle"):
    """Context geometry: the wall, the machine, the shelf above.

    It collides like anything else and is displayed like anything else. What it is
    not is printed -- an assembly is never exported as one STL anyway, but the name
    keeps the intent readable in the file.
    """
    rec = _recorder("obstacle()")
    rec.obstacles[id(solid)] = name
    solid.label = name
    return solid


def show_with(part, *solids):
    """Show a part next to what it is made for: the phone on the stand, the tool in the holder.

    Each solid is drawn as see-through scenery beside the part and is never printed,
    checked or exported, so a stand-in object cannot fail the part's checks or end up
    in the person's 3MF. The person can hide it from the View menu. Call it last, on
    the part you return: anything done to its result rebuilds the shape and drops it.
    """
    part._nurb_shown = [*getattr(part, "_nurb_shown", []), *solids]
    return part


def _flatten(result):
    if isinstance(result, (tuple, list)):
        out = []
        for item in result:
            out.extend(_flatten(item))
        return out
    return [result]


def assembly(fn):
    """Mark a function as an assembly. Its keyword defaults are parameters, exactly
    like a part's, so the viewer's sliders drive the pose.

    The function returns its placed solids (a tuple, or one solid); the runtime
    compounds them for display and carries the recorded joints on the compound, which
    is how the checks know to sweep instead of running the printability rules.
    """
    params, takes_draft = declared(fn)

    @functools.wraps(fn)
    def wrapped(**kwargs):
        from build123d import Compound

        draft = bool(kwargs.pop("draft", False))
        rec = _Recorder(draft=draft)
        _active.append(rec)
        try:
            if takes_draft:
                kwargs["draft"] = draft
            result = fn(**kwargs)
        finally:
            _active.pop()

        solids = _flatten(result)
        returned = {id(s) for s in solids}
        for h in rec.hinges.values():
            if id(h.solid) not in returned:
                raise ValueError(
                    f"hinge({h.name!r}) was declared but the hinged solid was not "
                    f"returned. Return what hinge() returned, not what went in."
                )
        scene = Scene(
            uses=tuple(sorted(rec.uses)),
            instances=tuple(rec.instances),
        )
        if rec.drive is not None:
            scene.drive = _declare_drive(fn, kwargs, draft, rec.drive, len(solids))
            scene.drive.rest = solids
        for s in solids:
            if id(s) in rec.hinges:
                scene.hinges.append(rec.hinges[id(s)])
            elif id(s) in rec.obstacles:
                scene.obstacles.append(s)
            else:
                scene.statics.append(s)
        comp = Compound(children=[copy.copy(s) for s in solids])
        comp._nurb_scene = scene
        return comp

    choices, colors = parameter_controls(fn, params)
    wrapped._nurb = PartDef(
        fn=wrapped,
        name=fn.__name__,
        params=params,
        accepts_draft=True,
        docs=param_docs(fn, params),
        choices=choices,
        colors=colors,
    )
    return wrapped


def _declare_drive(fn, kwargs, draft, declared_drive, count):
    """The Drive a scene carries, with a way to rebuild the mechanism at any value."""
    param, lo, hi, step = declared_drive
    if param not in kwargs:
        named = ", ".join(k for k in kwargs if k != "draft") or "none"
        raise ValueError(
            f"drive({param!r}) names no parameter of this assembly (it has: {named}). "
            "Name the keyword default the slider moves"
        )
    at = kwargs[param]
    if isinstance(at, bool) or not isinstance(at, (int, float)):
        raise ValueError(f"drive({param!r}) needs a number parameter, and {param} defaults to {at!r}")
    if not lo <= at <= hi:
        raise ValueError(f"{param} is {at}, outside the ({lo:g}, {hi:g}) its drive() declares")

    def repose(value):
        rec = _Recorder(draft=draft)
        _active.append(rec)
        try:
            out = _flatten(fn(**{**kwargs, param: value}))
        finally:
            _active.pop()
        if len(out) != count:
            raise ValueError(
                f"the assembly returns {len(out)} solids at {param}={value:g} and {count} "
                f"at {param}={at:g}: return the same solids, in the same order, at every value"
            )
        return out

    return Drive(param, lo, hi, float(at), step, repose)


# --- the sweep ---------------------------------------------------------------


_EPS = 1e-4  # mm3; below this an intersection is numerical noise, not a collision


def _inside(bb, outer, slack=0.5):
    return (
        bb.min.X >= outer.min.X - slack
        and bb.min.Y >= outer.min.Y - slack
        and bb.min.Z >= outer.min.Z - slack
        and bb.max.X <= outer.max.X + slack
        and bb.max.Y <= outer.max.Y + slack
        and bb.max.Z <= outer.max.Z + slack
    )


def _apart(a, b):
    return (
        a.max.X < b.min.X
        or b.max.X < a.min.X
        or a.max.Y < b.min.Y
        or b.max.Y < a.min.Y
        or a.max.Z < b.min.Z
        or b.max.Z < a.min.Z
    )


def _hits(moved, others):
    """The overlap volume and where it is, or (0, None)."""
    worst, where = 0.0, None
    box = moved.bounding_box()
    for other in others:
        # Disjoint boxes cannot intersect, and this reject is what keeps a clean
        # sweep of a real scene affordable: at most poses the mover is nowhere near
        # most of the scene, and an OCCT boolean is the expensive way to learn that.
        if _apart(box, other.bounding_box()):
            continue
        try:
            common = moved & other
            vol = common.volume if common else 0.0
        except Exception:  # an empty boolean, depending on kernel mood
            vol = 0.0
        if vol > max(_EPS, worst):
            bb = common.bounding_box()
            # A real intersection is a subset of both inputs. OCCT handed a
            # degenerate solid can return chunks of the other operand instead,
            # which would read as a huge phantom collision; refusing it loudly
            # names the solid to fix, where a silent zero would hide it and a
            # phantom finding would send someone redesigning a working hinge.
            label = getattr(other, "label", "") or "a fixed part"
            if not _inside(bb, other.bounding_box()):
                raise ValueError(
                    f"intersecting with {label} returned geometry outside it "
                    f"({vol:.0f}mm3) -- that solid is likely degenerate"
                )
            worst = vol
            where = (
                (bb.min.X + bb.max.X) / 2,
                (bb.min.Y + bb.max.Y) / 2,
                (bb.min.Z + bb.max.Z) / 2,
                label,
            )
    return worst, where


def _limit(h, others, direction, stop=None):
    """The last clear angle sweeping from the pose toward one end of the range.

    Coarse steps find the first collision, bisection then pins the boundary to under
    a tenth of a degree. Angles are absolute joint angles, not offsets from the pose.
    """
    end = h.hi if direction > 0 else h.lo
    span = abs(end - h.at)
    if span < 1e-9:
        return end, None
    clear, hit, contact = h.at, None, None
    steps = int(span // h.step) + 1
    for i in range(1, steps + 1):
        if stop and stop():
            raise Interrupted
        t = h.at + direction * min(i * h.step, span)
        moved = h.solid.rotate(h.axis, t - h.at)
        vol, where = _hits(moved, others)
        if vol:
            hit, contact = t, where
            break
        clear = t
    if hit is None:
        return end, None
    while abs(hit - clear) > 0.1:
        if stop and stop():
            raise Interrupted
        mid = (hit + clear) / 2
        moved = h.solid.rotate(h.axis, mid - h.at)
        vol, where = _hits(moved, others)
        if vol:
            hit, contact = mid, where
        else:
            clear = mid
    return clear, contact


def sweep(scene, stop=None):
    """Findings for every declared joint, in checks.py's own vocabulary.

    Each hinge sweeps alone; other hinged solids stand frozen at their pose, which is
    the conservative reading of a mechanism you can only move one hand at a time.

    `stop` is polled between poses; when it turns true the sweep raises Interrupted
    instead of finishing an answer nobody wants anymore.
    """
    from .checks import FAIL, Finding

    found = drive_sweep(scene.drive, stop) if scene.drive else []
    for h in scene.hinges:
        others = (
            scene.statics
            + scene.obstacles
            + [o.solid for o in scene.hinges if o is not h]
        )
        if not others:
            continue
        vol, where = _hits(h.solid, others)
        if vol:
            found.append(
                Finding(
                    RULE,
                    FAIL,
                    f"{h.name} collides before it moves, posed at {h.at:.0f} deg "
                    f"against {where[3]}",
                    value=h.at,
                    where=where[:3],
                )
            )
            continue
        for direction, end in ((+1, h.hi), (-1, h.lo)):
            reached, contact = _limit(h, others, direction, stop)
            if contact is None:
                continue
            found.append(
                Finding(
                    RULE,
                    FAIL,
                    f"{h.name} jams at {reached:.1f} deg of the "
                    f"({h.lo:.0f}, {h.hi:.0f}) declared, striking {contact[3]}",
                    value=reached,
                    where=contact[:3],
                )
            )
    return found


# --- the drive sweep ----------------------------------------------------------
#
# A gear train sweeps many solids against each other at every pose, which B-rep
# booleans price at a second or more a pair on helical teeth. Meshes answer the same
# question in milliseconds: each solid is tessellated once, because a placed part
# shares its geometry with every other placement of it and only its location moves,
# and manifold intersects the moved meshes. The tolerance is a hundredth of a
# millimetre, a tenth of the play a printed pair carries, so a mesh contact is a real one.

_MESH_TOLERANCE = 0.01
_MESH_EPS = 0.01  # mm3; a mesh boolean's noise floor on faces that merely touch


def _matrix(solid):
    import numpy as np

    t = solid.location.wrapped.Transformation()
    return np.array([[t.Value(r, c) for c in range(1, 5)] for r in range(1, 4)] + [[0, 0, 0, 1]])


class _Meshes:
    """Each solid as a manifold where it is placed, tessellated once per shape."""

    def __init__(self):
        self.local = {}

    def __call__(self, solid):
        import manifold3d
        import numpy as np
        from build123d import Location

        from .meshpart import _from_solid

        key = solid.wrapped.TShape()
        if key not in self.local:
            at_origin = copy.copy(solid)
            at_origin.location = Location()
            tri = _from_solid(at_origin)
            self.local[key] = manifold3d.Manifold(
                manifold3d.Mesh(
                    vert_properties=np.asarray(tri.vertices, dtype=np.float32),
                    tri_verts=np.asarray(tri.faces, dtype=np.uint32),
                )
            )
        return self.local[key].transform(_matrix(solid)[:3])


def _label(solid, i):
    return getattr(solid, "label", "") or f"solid {i + 1}"


def _same_place(a, b):
    """True when two solids are the same shape in the same place.

    A placed part shares its geometry with every placement of it, so its matrix says
    where it went. A solid the assembly makes itself, a shaft or an obstacle, is made
    anew on every call, so the test falls back to where its vertices landed.
    """
    import numpy as np
    from build123d import Vector

    if a.wrapped.TShape() == b.wrapped.TShape():
        return np.allclose(_matrix(a), _matrix(b), atol=1e-6)
    va, vb = a.vertices(), b.vertices()
    return len(va) == len(vb) and all((Vector(x) - Vector(y)).length < 1e-6 for x, y in zip(va, vb))


def _moved_pairs(rest, poses):
    """The pairs whose placement relative to each other changes anywhere along the drive.

    Every pose of the walk is asked, not just the neighbours of the slider's value: a
    dwell, a cam or a lost-motion slide starts a pair moving halfway through the range.
    """
    import numpy as np

    def delta(a, b):
        # How far a solid moved from its rest pose, or None for "moved, by its own rule".
        if a.wrapped.TShape() == b.wrapped.TShape():
            return _matrix(b) @ np.linalg.inv(_matrix(a))
        return np.eye(4) if _same_place(a, b) else None

    pairs = set()
    for posed in poses:
        deltas = [delta(a, b) for a, b in zip(rest, posed)]
        for i in range(len(rest)):
            for j in range(i + 1, len(rest)):
                di, dj = deltas[i], deltas[j]
                if di is None or dj is None or not np.allclose(di, dj, atol=1e-6):
                    pairs.add((i, j))
    return sorted(pairs)


def _drive_hits(solids, pairs, meshes):
    """The worst overlap among `pairs` at one pose: (volume, where, a, b) or None."""
    placed = {}

    def mesh(i):
        if i not in placed:
            placed[i] = meshes(solids[i])
        return placed[i]

    worst = None
    for i, j in pairs:
        a, b = mesh(i).bounding_box(), mesh(j).bounding_box()
        if any(a[k + 3] < b[k] or b[k + 3] < a[k] for k in range(3)):
            continue
        common = mesh(i) ^ mesh(j)
        vol = common.volume()
        if vol > _MESH_EPS and (worst is None or vol > worst[0]):
            lo, hi = common.bounding_box()[:3], common.bounding_box()[3:]
            where = tuple(round((a + b) / 2, 2) for a, b in zip(lo, hi))
            worst = (vol, where, _label(solids[i], i), _label(solids[j], j))
    return worst


def _drive_limit(d, pairs, meshes, direction, stop):
    """The last clear value walking from the declared pose toward one end."""
    end = d.hi if direction > 0 else d.lo
    span = abs(end - d.at)
    clear, hit, contact = d.at, None, None
    steps = int(span // d.step) + (0 if span % d.step < 1e-9 else 1)
    for i in range(1, steps + 1):
        if stop and stop():
            raise Interrupted
        t = d.at + direction * min(i * d.step, span)
        found = _drive_hits(d.repose(t), pairs, meshes)
        if found:
            hit, contact = t, found
            break
        clear = t
    if hit is None:
        return end, None
    resolution = min(0.1, d.step / 10)
    while abs(hit - clear) > resolution:
        if stop and stop():
            raise Interrupted
        mid = (hit + clear) / 2
        found = _drive_hits(d.repose(mid), pairs, meshes)
        if found:
            hit, contact = mid, found
        else:
            clear = mid
    return clear, contact


def drive_sweep(d, stop=None):
    """Findings for a drive: the value where the mechanism jams, and what struck what."""
    from .checks import FAIL, Finding

    values = sorted({min(d.at + i * d.step, d.hi) for i in range(1, int((d.hi - d.at) / d.step) + 2)}
                    | {max(d.at - i * d.step, d.lo) for i in range(1, int((d.at - d.lo) / d.step) + 2)})
    pairs = _moved_pairs(d.rest, [d.repose(v) for v in values if v != d.at])
    if not pairs:
        return []
    meshes = _Meshes()
    found = _drive_hits(d.rest, pairs, meshes)
    if found:
        _, where, a, b = found
        return [
            Finding(
                RULE,
                FAIL,
                f"{a} and {b} collide before anything moves, at {d.param} = {d.at:g}",
                plain=f"{a} and {b} overlap already, before anything turns. Their teeth are out of step or they sit too close",
                value=d.at,
                where=where,
            )
        ]
    out = []
    for direction in (+1, -1):
        reached, contact = _drive_limit(d, pairs, meshes, direction, stop)
        if contact is None:
            continue
        _, where, a, b = contact
        out.append(
            Finding(
                RULE,
                FAIL,
                f"jams at {d.param} = {reached:.1f} of the ({d.lo:g}, {d.hi:g}) declared: {a} strikes {b}",
                plain=f"it jams when {d.param} reaches {reached:.1f}: {a} runs into {b}",
                value=reached,
                where=where,
            )
        )
    return out
