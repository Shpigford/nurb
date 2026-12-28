"""Which way up words stand once the thing is put together, and whether they read the right way round.

`add_text` writes down where its words begin, which way they run and where their top is. In an assembly that is held
against up, and only when the design says what up is: a wall or a desk is drawn with it, or a screen that somebody looks
at. A part by itself lies the way it prints, so there nothing is said, and neither is anything about words on something
that turns, on a dial, on a stamp, or on a face that looks up or down, which people read from every side.
"""

import contextvars
import copy
import re
from dataclasses import dataclass

import numpy as np
from build123d import Axis, Compound, Location

# Everything `add_text` wrote in the build running now. None outside a build.
WRITTEN = contextvars.ContextVar("nurb_written", default=None)

HANGS_ON = re.compile(r"\b(wall|pegboard|door|fence|fridge|refrigerator)$", re.I)
STANDS_ON = re.compile(r"\b(desk|table|floor|shelf|cabinet|counter|countertop|worktop|workbench|nightstand|dresser|sideboard|window ?sill)$", re.I)
SAMPLE = 16  # corners of the letters a finished part is searched for
NEAR = 1e-3
# Words made of these alone say the same in a mirror, or upside down.
MIRRORED, ON_ITS_HEAD = set("AHIMOTUVWXY8 "), set("HINOSXZ80 ")
FLIPS = [np.diag(d) for d in ((-1.0, 1.0, 1.0), (1.0, -1.0, 1.0), (1.0, 1.0, -1.0))]


@dataclass(frozen=True, eq=False)
class Words:
    """One `add_text`: what it says, and in the part's own frame which way it runs, its top, the side it looks to,
    and some corners of its letters, by which it is found again on a part that was joined afterwards."""

    says: str
    turned: float
    right: tuple
    top: tuple
    out: tuple
    at: tuple
    corners: np.ndarray

    # A move copies what a shape carries, and this never changes.
    def __deepcopy__(self, memo):
        return self


@dataclass(frozen=True, eq=False)
class Written:
    """The words on a shape, as it stood when they were written down."""

    words: tuple
    owner: object
    location: object

    def __deepcopy__(self, memo):
        return self


def write(before, after, says, turned, plane, sketch, up):
    """Keep the words on `after`. `sketch` is their outline on the part, moved by `up` to where its corners end."""
    round_it = Axis((0, 0, 0), plane.z_dir)
    corners = np.array([tuple(v) for v in sketch.vertices()]) + np.array(tuple(up))
    words = Words(
        " ".join(says.split()), turned, tuple(plane.x_dir.rotate(round_it, turned)), tuple(plane.y_dir.rotate(round_it, turned)), tuple(plane.z_dir),
        tuple(map(float, corners.mean(axis=0))), corners[np.linspace(0, len(corners) - 1, min(SAMPLE, len(corners))).astype(int)],
    )
    after._nurb_written = Written((*_own(before), words), after.wrapped, after.location)
    if (all_of_them := WRITTEN.get()) is not None:
        all_of_them.append(words)


def _own(shape):
    found = getattr(shape, "_nurb_written", None)
    return found.words if found is not None and shape.wrapped is not None and shape.wrapped.IsPartner(found.owner) and shape.location == found.location else ()


def settle(shape):
    """Find the words again on a part that was joined, cut or mirrored after `add_text`."""
    drawn = WRITTEN.get()
    found = getattr(shape, "_nurb_written", None)
    if not drawn or getattr(shape, "wrapped", None) is None or found is not None and shape.wrapped.IsPartner(found.owner):
        return
    points = np.array([tuple(v) for v in shape.vertices()])
    if not len(points):
        return

    def there(corners):
        return all(np.abs(points - corner).max(axis=1).min() < NEAR for corner in corners)

    words = []
    for one in drawn:
        for flip in (np.eye(3), *FLIPS):
            # An "O" in the middle is its own mirror image.
            if there(one.corners @ flip) and not any(np.allclose(np.array(one.at) @ flip, other.at, atol=NEAR) for other in words):
                words.append(Words(one.says, one.turned, *(tuple(np.array(v) @ flip) for v in (one.right, one.top, one.out, one.at)), one.corners @ flip))
    if words:
        shape._nurb_written = Written(tuple(words), shape.wrapped, shape.location)


def _on(solid, place):
    """(words, right, top, out, at) for each on a piece, turned and moved to where it stands."""
    found = getattr(solid, "_nurb_written", None)
    if found is None or not solid.wrapped.IsPartner(found.owner):
        return []
    # A part is moved from where it was when its words went on.
    whole = _matrix(place * solid.location * found.location.inverse())
    turn, shift = whole[:3, :3], whole[:3, 3]
    return [(one, *(turn @ np.array(v) for v in (one.right, one.top, one.out)), turn @ np.array(one.at) + shift) for one in found.words]


def _matrix(location):
    t = location.wrapped.Transformation()
    return np.array([[t.Value(r, c) for c in range(1, 5)] for r in range(1, 4)])


def _stands(scene):
    """Whether the design says that +Z is up: it is drawn on a desk or at a wall, or with a screen upright in it."""
    screens = [d for d in (scene.circuit or {}).get("devices", {}).values() if "front" in d and any(p["piece"] == "screen" for p in d.get("face", {}).get("pieces", ()))]
    upright = [d["top"] for d in screens if abs(d["front"][2]) < 0.5]
    if any(top[2] < -0.5 for top in upright):
        return False
    if any(top[2] > 0.5 for top in upright):
        return True
    pieces = [*scene.statics, *(h.solid for h in scene.hinges)]
    if not pieces:
        return False
    box = Compound(children=[copy.copy(s) for s in pieces]).bounding_box()
    for place in scene.obstacles:
        named, room = (getattr(place, "label", "") or "").strip(), place.bounding_box()
        size = room.size
        if HANGS_ON.search(named) and min(size.X, size.Y) < size.Z / 4 and max(size.X, size.Y) > min(size.X, size.Y) * 4:
            return True
        middle = box.center()
        if STANDS_ON.search(named) and room.max.Z < box.min.Z + 1 and room.min.X < middle.X < room.max.X and room.min.Y < middle.Y < room.max.Y:
            return True
    return False


def _pieces(scene, place):
    """Each piece that stands still, with where the assembly it is in was put."""
    from . import making

    if scene.drive:
        return
    for solid in scene.statics:
        inner = getattr(solid, "_nurb_scene", None)
        if inner is not None:
            yield from _pieces(inner, place * solid.location)
        elif (mark := making.of(solid)) is None or mark.how not in ("bought", "cutter"):
            yield place, solid


def _same(says, letters):
    return says == says[::-1] and set(says) <= letters


def findings(scene, accepted=0):
    from .checks import WARN, Finding

    # Nearly every assembly has no words on it, and is asked nothing.
    lettered = [(solid, on) for place, solid in _pieces(scene, Location()) if (on := _on(solid, place))]
    if not lettered or not _stands(scene):
        return []
    found = []
    for solid, on in lettered:
        name = (getattr(solid, "label", "") or "a piece").replace("_", " ")
        for one, right, top, out, at in on:
            if abs(out[2]) > 0.75:
                continue
            same = [other for other in on if np.dot(other[3], out) > 0.95]
            # Round a dial, or for somebody on each side: that is meant.
            if any(np.dot(other[2], top) < 0.95 for other in same):
                continue
            where = tuple(round(float(v), 3) for v in at)
            if np.dot(np.cross(right, top), out) < 0:
                if _same(one.says, MIRRORED):
                    continue
                found.append(Finding(
                    "words_turned", WARN,
                    f"{one.says!r} on {name} is mirrored in the finished thing: the part was mirrored after add_text(). Mirror the bare body first, and call add_text() on the result, last",
                    plain=f"“{one.says}” on the {name} is mirrored in the finished thing. Ask for it to be written the right way round", where=where,
                ))
            elif top[2] / np.sqrt(1 - out[2] ** 2) < -0.9:
                if _same(one.says, ON_ITS_HEAD):
                    continue
                found.append(Finding(
                    "words_turned", WARN,
                    f"{one.says!r} on {name} stands on its head in the finished thing. Give that add_text() rotation={(one.turned + 180) % 360:g}, and look at the assembly again",
                    plain=f"“{one.says}” on the {name} stands on its head in the finished thing. Ask for it to be turned round", where=where,
                ))
    return found if len(found) > accepted else []
