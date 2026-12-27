"""A rough shape of a part, on the stage while its agent is still planning.

The agent sends a short list of simple solids. The viewer draws them see-through with
outlines, and a phone shows them as a still picture. Nothing here reaches the kernel,
and nothing is stored: a sketch lives in this process until a build takes its place or
the turn ends. It is never a revision, so it cannot be measured, exported or sliced.
"""

import io
import itertools
import math
import threading
import time

from . import db

MAX_SHAPES = 40
# With every repeat counted, so 40 grids of 100 cannot reach the page.
MAX_DRAWN = 400
MAX_MM = 2000
ROUND = ("cylinder", "ball", "tube")
AXES = {"x": (1.0, 0.0, 0.0), "y": (0.0, 1.0, 0.0), "z": (0.0, 0.0, 1.0)}


class Refused(ValueError):
    """A list of shapes that cannot be drawn, in words the agent can act on."""


# {part id: sketch}. The newest few: a part that is never built keeps its sketch, and
# nobody looks at more than a handful of those.
_held = {}
_lock = threading.Lock()
KEEP = 50
# How long an outline stays on a finished part when no turn is known to end.
MARK_SECONDS = 15 * 60


def checked(shapes, motion=None):
    """The sketch the clients draw, or Refused."""
    if len(shapes) > MAX_SHAPES:
        raise Refused(
            f"{len(shapes)} shapes is too many: a sketch takes up to {MAX_SHAPES}. Draw only the main masses, "
            "and use repeat for a row or a grid of the same shape."
        )
    # Also false for infinity and for what is not a number, which JSON readers let in.
    if not all(abs(number) <= 10 * MAX_MM for number in _numbers([shapes, motion])):
        raise Refused("Every number in a sketch has to be a real size or place, in millimeters.")
    drawn, out = 0, []
    for at, shape in enumerate(shapes, start=1):
        name = f'shape {at} ("{shape["label"]}")'
        out.append(_shape(shape, name))
        drawn += math.prod(repeat["count"] for repeat in out[-1]["repeat"])
    if drawn > MAX_DRAWN:
        raise Refused(f"The repeats come to {drawn} shapes, and a sketch draws up to {MAX_DRAWN}. Lower the counts.")
    sketch = {"shapes": out, "motion": _motion(motion, {shape["label"] for shape in out}) if motion else None}
    lo, hi = bounds(sketch)
    span = max(h - l for l, h in zip(lo, hi))
    if span > MAX_MM:
        raise Refused(f"The sketch is {span:.0f} mm across, and the most is {MAX_MM} mm. Sizes are in millimeters.")
    return sketch


def _shape(shape, name):
    kind = shape["kind"]
    if kind in ROUND:
        if "diameter" not in shape:
            raise Refused(f"{name} is a {kind}, so it needs a diameter.")
        across = shape["diameter"]
        if kind == "ball":
            size = [across] * 3
        else:
            if "length" not in shape:
                raise Refused(f"{name} is a {kind}, so it needs a length.")
            size = [across, across, shape["length"]]
        if kind == "tube" and not 0 < shape.get("inner", 0) < across:
            raise Refused(f"{name} is a tube, so it needs an inner diameter smaller than its diameter.")
    else:
        if "size" not in shape:
            raise Refused(f"{name} is a {kind}, so it needs a size: [x, y, z].")
        size = shape["size"]
    if not all(0 < value <= MAX_MM for value in size):
        raise Refused(f"{name} has a size that is not between 0 and {MAX_MM} mm.")
    return {
        "kind": kind,
        "label": shape["label"],
        # For a round shape, its own box with the length along z. `axis` lays it down.
        "size": size,
        "at": shape["at"],
        "axis": shape.get("axis", "z") if kind in ("cylinder", "tube") else "z",
        "rotate": shape.get("rotate", [0, 0, 0]),
        "inner": shape["inner"] if kind == "tube" else None,
        "repeat": shape.get("repeat", []),
    }


def _motion(motion, labels):
    unknown = [label for label in motion["moves"] if label not in labels]
    if unknown:
        raise Refused(f'motion moves "{unknown[0]}", and no shape has that label. The labels are: {", ".join(sorted(labels))}.')
    if motion["kind"] == "hinge":
        if "at" not in motion or "axis" not in motion:
            raise Refused("A hinge needs at, a point on its pin, and axis: x, y or z.")
        return {"kind": "hinge", "moves": motion["moves"], "at": motion["at"], "axis": motion["axis"], "angle": motion.get("angle", 90)}
    if "travel" not in motion:
        raise Refused("A slide needs travel: [x, y, z], how far it goes.")
    return {"kind": "slide", "moves": motion["moves"], "travel": motion["travel"]}


def put(part_id, sketch, over=None, turn=None):
    """`over` is the revision whose shape is on screen, or None while there is none.
    `turn` is the message its agent is answering."""
    sketch = {"id": f"sketch-{db.new_id()}", **sketch}
    with _lock:
        _held.pop(part_id, None)
        _held[part_id] = {"sketch": sketch, "over": over, "turn": turn, "at": time.monotonic(), "pictures": {}}
        while len(_held) > KEEP:
            _held.pop(next(iter(_held)))
    return sketch


def of(part_id, over=None):
    """The part's sketch, until a build of another revision puts a new shape on screen."""
    held = _held.get(part_id)
    if held is None or held["over"] != over:
        return None
    # An agent outside the app never says that it gave up on a change.
    if over is not None and time.monotonic() - held["at"] > MARK_SECONDS:
        return None
    return held["sketch"]


def drop(part_id):
    """Take a part's sketch away, for something else that is shown in its place."""
    with _lock:
        _held.pop(part_id, None)


def end_turn(turn, part_ids, asking):
    """A turn is over, so what it was about to do is not. It ends what it drew, and what
    was still up on the parts it was about. `asking` are the parts nobody has written yet
    when the turn finished: it has asked something about their sketches, which stay for
    the answer. Returns the parts that lost theirs."""
    with _lock:
        gone = [
            part_id for part_id, held in _held.items()
            if (part_id in part_ids or (turn and held["turn"] == turn)) and part_id not in asking
        ]
        for part_id in gone:
            del _held[part_id]
    return gone


def offsets(shape):
    """Where each repeat of a shape stands, from the first."""
    steps = [[[n * d for d in repeat["step"]] for n in range(repeat["count"])] for repeat in shape["repeat"]]
    return [[sum(axis) for axis in zip([0, 0, 0], *each)] for each in itertools.product(*steps)]


def _turned(points, degrees):
    """About z, then y, then x, which is what build123d's Rot(x, y, z) comes to."""
    import numpy as np

    for axis, angle in reversed(list(enumerate(degrees))):
        if angle:
            points = points @ _rotation(np.eye(3)[axis], angle).T
    return points


def _rotation(axis, degrees):
    import numpy as np

    x, y, z = axis
    a = math.radians(degrees)
    cross = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]], dtype=float)
    return np.eye(3) + math.sin(a) * cross + (1 - math.cos(a)) * cross @ cross


def _outline(shape):
    """The lines of one shape in place, each a run of points."""
    import numpy as np

    x, y, z = (value / 2 for value in shape["size"])
    turn = np.linspace(0, 2 * math.pi, 41)
    ring = np.stack([np.cos(turn), np.sin(turn), np.zeros_like(turn)], axis=1)
    if shape["kind"] == "ball":
        lines = [ring * x, ring[:, [0, 2, 1]] * x, ring[:, [2, 0, 1]] * x]
    elif shape["kind"] in ROUND:
        rims = [ring * across / 2 for across in (shape["size"][0], shape["inner"]) if across]
        lines = [rim + [0, 0, side * z] for rim in rims for side in (-1, 1)]
    else:
        square = np.array([(-1, -1), (1, -1), (1, 1), (-1, 1), (-1, -1)]) * [x, y]
        lines = [np.column_stack([square, np.full(5, side * z)]) for side in (-1, 1)]
        lines += [np.array([[*corner, -z], [*corner, z]]) for corner in square[:4]]
    lay = {"x": [0, 90, 0], "y": [90, 0, 0], "z": [0, 0, 0]}[shape["axis"]]
    return [_turned(_turned(line, lay), shape["rotate"]) + np.array(shape["at"], dtype=float) for line in lines]


def _drawn(sketch):
    """Each solid's lines at rest, then those of what moves, where it ends up."""
    import numpy as np

    motion = sketch["motion"]
    rest, moved = [], []
    for shape in sketch["shapes"]:
        lines = _outline(shape)
        for offset in map(np.array, offsets(shape)):
            rest.append([line + offset for line in lines])
            if motion and shape["label"] in motion["moves"]:
                moved.append([_moved(line, motion) for line in rest[-1]])
    return rest, moved


def _moved(points, motion):
    import numpy as np

    if motion["kind"] == "slide":
        return points + np.array(motion["travel"], dtype=float)
    pin = np.array(motion["at"], dtype=float)
    return (points - pin) @ _rotation(AXES[motion["axis"]], motion["angle"]).T + pin


def _numbers(value):
    if isinstance(value, dict):
        value = list(value.values())
    if isinstance(value, list):
        return [number for each in value for number in _numbers(each)]
    return [value] if isinstance(value, (int, float)) else []


def bounds(sketch):
    """The box of the shapes at rest, which is what stands on the bed."""
    import numpy as np

    points = np.vstack([line for solid in _drawn(sketch)[0] for line in solid])
    return points.min(axis=0).tolist(), points.max(axis=0).tolist()


# The viewer's `sketch` colors, by theme: what is planned is blue, what is made is orange.
FILL = (0x4D, 0xA3, 0xFF, 30)
LINE = {False: (0x2B, 0x74, 0xC9), True: (0x6D, 0xB3, 0xFF)}


def picture(sketch_id, dark=False, width=640, height=480):
    """The sketch as a PNG on nothing, from the corner every part's picture is taken
    from. None once another sketch has taken its place or its turn is over."""
    with _lock:
        held = next((held for held in _held.values() if held["sketch"]["id"] == sketch_id), None)
    if held is None:
        return None
    if dark not in held["pictures"]:
        held["pictures"][dark] = _png(held["sketch"], dark, width, height)
    return held["pictures"][dark]


def _png(sketch, dark, width, height):
    import numpy as np
    from PIL import Image, ImageDraw
    from scipy.spatial import ConvexHull

    from . import raster

    scale = raster.SUPERSAMPLE
    w, h = width * scale, height * scale
    rest, moved = _drawn(sketch)
    project, _ = raster._camera(np.vstack([line for solid in rest + moved for line in solid]), raster.VIEW, w, h)

    def outlines(solid):
        """Its lines on the picture, the first of them its silhouette: every kind of
        shape is convex but a tube, and a tube's outside is."""
        lines = [project(line)[0] for line in solid]
        points = np.vstack(lines)
        around = points[ConvexHull(points).vertices]
        return [[tuple(p) for p in line] for line in (np.vstack([around, around[:1]]), *lines)]

    image = Image.new("RGBA", (w, h))
    pen = ImageDraw.Draw(image)
    rest, moved = [outlines(solid) for solid in rest], [outlines(solid) for solid in moved]
    for solid in rest:
        layer = Image.new("RGBA", (w, h))
        ImageDraw.Draw(layer).polygon(solid[0], fill=FILL)
        image.alpha_composite(layer)
    line = LINE[dark]
    for solids, color, thick in ((moved, (*line, 90), scale), (rest, (*line, 255), 2 * scale)):
        for solid in solids:
            for points in solid:
                pen.line(points, fill=color, width=thick, joint="curve")
    out = io.BytesIO()
    image.resize((width, height), Image.LANCZOS).save(out, "PNG")
    return out.getvalue()
