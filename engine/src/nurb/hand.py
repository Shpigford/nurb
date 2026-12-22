"""What a person did to a part by hand: an edge they rounded, a hole they added.

`hand_plan.py` writes one of these calls into the part's source for a click. `near` is where
the click landed, as a sum of the part's own numbers, so it follows the part when a size
changes. Each call looks for the edge or face there that faces the same way, and says no
when it is not clearly the same one: an edit in a wrong place is worse than no edit.
"""

import contextvars
import math

# Further than this from where it should be, an edge or a face is only taken when no other could be meant.
NEAR = 0.5
# And never further than this, whatever else there is.
FAR = 1.5
# How closely a face has to point the way the clicked one did.
SAME_WAY = 0.9
# What the running build did by hand, one row an edit, for the page and the agent to read.
DONE = contextvars.ContextVar("nurb_hand", default=None)
# Notes on a shape that are about that exact shape, so an edited one works them out again.
_OWN = {"_nurb_sharp", "_nurb_bodies", "_nurb_finished", "_nurb_color", "_nurb_text", "_nurb_hand"}


class Lost(ValueError):
    """The place an edit was made is not there any more, or not clearly."""


def said(name):
    """added_hole_2 -> Added hole 2."""
    words = name.replace("_", " ")
    return words[:1].upper() + words[1:]


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def edge_faces(shape):
    out = {}
    for face in shape.faces():
        for edge in face.edges():
            out.setdefault(edge, []).append(face)
    return out


def normals_at(faces, at):
    """Which way an edge's two faces point at a spot on it. All zeros where one has no direction."""
    out = []
    for face in faces:
        try:
            out.append(tuple(face.normal_at(at)))
        except Exception:
            out.append((0.0, 0.0, 0.0))
    return out


def same_way(have, want):
    return len(have) == len(want) and any(
        all(dot(a, b) > SAME_WAY for a, b in zip(have, w)) for w in (want, tuple(want)[::-1])
    )


def _ordered(items, near):
    """(distance, item, closest point) from the nearest on, measured only as far as somebody reads."""
    from build123d import Vector

    def least(item):
        box = item.bounding_box()
        return math.sqrt(sum(max(lo - p, p - hi, 0) ** 2 for lo, p, hi in zip(box.min, near, box.max)))

    waiting = sorted(((least(item), i, item) for i, item in enumerate(items)), key=lambda row: row[:2])
    ready = []
    for floor, i, item in waiting:
        ready.sort(key=lambda row: row[:2])
        while ready and ready[0][0] <= floor:
            far, _, got, at = ready.pop(0)
            yield far, got, at
        far, at, _ = item.distance_to_with_closest_points(Vector(*near))
        ready.append((far, i, item, at))
    for far, _, got, at in sorted(ready, key=lambda row: row[:2]):
        yield far, got, at


def edges_near(shape, near, facing, most=2):
    """The nearest edges whose two faces point the way `facing` says."""
    faces = edge_faces(shape)
    out = []
    for far, edge, at in _ordered([e for e, fs in faces.items() if len(fs) == 2], near):
        if same_way(normals_at(faces[edge], at), facing):
            out.append((far, edge, at))
            if len(out) == most:
                break
    return out


def faces_near(shape, near, facing, most=2):
    """The nearest flat faces that point the way `facing` says."""
    from build123d import GeomType

    out = []
    for far, face, at in _ordered(
        [f for f in shape.faces() if f.geom_type == GeomType.PLANE and dot(tuple(f.normal_at()), facing) > SAME_WAY], near
    ):
        out.append((far, face, at))
        if len(out) == most:
            break
    return out


def choose(found, name, what):
    if not found:
        raise Lost(f"{said(name)}: the {what} it was made on is gone. Put the size you changed back, or ask for a fix in the chat.")
    far = found[0][0]
    if far > FAR or far > NEAR and not (len(found) > 1 and far < found[1][0] / 4):
        raise Lost(
            f"{said(name)}: the {what} it was made on has moved, and the nearest one is {far:.1f} mm away. "
            "Put the size you changed back, or ask for a fix in the chat."
        )
    return found[0]


def _changed(part, name, change):
    """`change` made to the part in its own frame, with everything the part carries kept."""
    from . import color
    from .meshpart import Mesh

    if isinstance(part, Mesh) or not hasattr(part, "faces"):
        raise Lost(f"{said(name)}: this part is a mesh, so it has no edges or flat faces to change by hand.")
    out = change(part)
    # What rides on a part, such as its screws, is placed by the part's own location.
    at = part.location
    if tuple(at.position) + tuple(at.orientation) != (0.0,) * 6:
        _describe_from(out, at)
    for key, value in vars(part).items():
        if key.startswith("_nurb") and key not in _OWN:
            setattr(out, key, value)
    if getattr(part, "color", None) is not None:
        out.color = part.color
    out.label = part.label
    colored = color.settled(part)
    if color.coloring(colored) is not None:
        color.carry(colored, out, part - out)
    return out


def _describe_from(shape, at):
    """Give a shape this location without moving it: its geometry is written again as seen from there."""
    from build123d.topology import downcast
    from nanocct.BRepBuilderAPI import BRepBuilderAPI_Transform

    shape.wrapped = downcast(BRepBuilderAPI_Transform(shape.wrapped, at.inverse().wrapped.Transformation(), True).Shape())
    shape.location = at


def _in_solid(part, solid, new, name):
    """The part with one of its bodies replaced."""
    from build123d import Compound

    got = new.solids()
    if len(got) != 1:
        raise Lost(f"{said(name)}: it would cut the part in two here.")
    solids = part.solids()
    return got[0] if len(solids) == 1 else Compound(children=[got[0] if s.is_same(solid) else s for s in solids])


def _record(**row):
    done = DONE.get()
    if done is not None:
        done.append(row)


def _round(values, digits=3):
    return [round(float(v), digits) + 0.0 for v in values]


def hand_round(part, name, near, facing, radius):
    """An edge the person rounded by hand. nurb writes this step from a click: keep it as it is when you change the part.

    near: a spot on the edge, as sums of the part's own sizes, so it moves when they do.
    facing: which way the two faces that meet there point.
    """

    def change(part):
        from build123d import GeomType

        _, edge, at = choose(edges_near(part, near, facing), name, "edge")
        solid = next((s for s in part.solids() if any(e.is_same(edge) for e in s.edges())), None)
        if solid is None:
            raise Lost(f"{said(name)}: the edge it was made on is not part of a solid any more.")
        try:
            new = solid.fillet(radius, [next(e for e in solid.edges() if e.is_same(edge))])
            fits = new.is_valid and 0 < solid.volume - new.volume
        except Exception:
            fits = False
        if not fits:
            raise Lost(f"{said(name)}: {radius:g} mm does not fit on this edge. Make it smaller, or give it more room.")
        steps = 1 if edge.geom_type == GeomType.LINE else 24
        _record(name=name, kind="round", size=radius, at=_round(at), facing=[_round(f, 4) for f in facing],
                line=[_round(edge.position_at(i / steps)) for i in range(steps + 1)])
        return _in_solid(part, solid, new, name)

    return _changed(part, name, change)


def hand_hole(part, name, near, facing, diameter):
    """A hole the person added by hand. nurb writes this step from a click: keep it as it is when you change the part.

    It goes straight in, through the first wall it meets.
    near: its middle on the face, as sums of the part's own sizes, so it moves when they do.
    facing: which way that face points.
    """

    def change(part):
        _, face, at = choose(faces_near(part, near, facing), name, "face")
        solid = next((s for s in part.solids() if any(f.is_same(face) for f in s.faces())), None)
        if solid is None:
            raise Lost(f"{said(name)}: the face it was made on is not part of a solid any more.")
        tool, depth = drill(solid, face, at, diameter, name)
        new = solid - tool
        _record(name=name, kind="hole", size=diameter, at=_round(at), facing=_round(facing, 4), depth=round(depth, 3))
        return _in_solid(part, solid, new, name)

    return _changed(part, name, change)


def still_there(shape, row):
    """Whether a change made by hand is on the finished part, and was not filled in or left behind after."""
    from build123d import Vector

    at = Vector(*row["at"])
    if row["kind"] == "hole":
        spot = at - Vector(*row["facing"]) * min(row["depth"], 1.0) * 0.5
        return shape.distance_to(spot) > row["size"] * 0.4
    return shape.distance_to(at) > row["size"] * 0.02


def ring(face, at, radius, count=16):
    n = face.normal_at()
    from build123d import Plane

    plane = Plane(at, z_dir=n)
    return [at + (plane.x_dir * math.cos(a) + plane.y_dir * math.sin(a)) * radius for a in (i * 2 * math.pi / count for i in range(count))]


def ways_out(solid, at, starts, inward):
    """How deep the first way out of the solid is below each start, seen from `at`'s plane. Zero where there is none."""
    from build123d import Axis
    from nanocct.BRepIntCurveSurface import BRepIntCurveSurface_Inter

    from .checks import _wall_hits

    ray = BRepIntCurveSurface_Inter()
    ray.Load(solid.wrapped, 1e-6)
    out = []
    for start in starts:
        deep = [(q - at).dot(inward) for q, way in _wall_hits(ray, Axis(start, inward), 1e4) if way is not None and way.dot(inward) > 1e-6]
        out.append(min((d for d in deep if d > 1e-3), default=0.0))
    return out


def drill(solid, face, at, diameter, name):
    """What to cut for a hole here, and how deep it goes."""
    from build123d import Align, Cylinder, Plane

    n = face.normal_at()
    around = ring(face, at, diameter / 2 + 0.05)
    if any(face.distance_to(p) > 1e-3 for p in around):
        raise Lost(f"{said(name)}: a hole of {diameter:g} mm does not fit on this face. Make it smaller, or give it more room.")
    # Through the first wall: the furthest first way out, from the middle and the rim.
    depth = max(ways_out(solid, at, [at, *around[::4]], -n))
    if not depth:
        raise Lost(f"{said(name)}: there is nothing behind this face to make a hole in.")
    tool = Plane(at - n * (depth + 0.01), z_dir=n) * Cylinder(diameter / 2, depth + 0.02, align=(Align.CENTER, Align.CENTER, Align.MIN))
    return tool, depth
