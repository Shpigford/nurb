"""Hanging a part on a pegboard or a grid wall: SKÅDIS, openGrid and Multiboard.

Each board is a lattice of holes at a fixed pitch, so the work is the same for all
three: find the flat face of the part that goes against the board, lay the board's
lattice over it, keep the holes whose connector fits wholly on that face, choose the
ones that hold the part steady, and join a connector at each. Only the connector and
the lattice differ between boards. A face is named by a point on it, the way a click
in the viewer or a label names a spot, so the same call works on a solid and on a
downloaded mesh opened with `load_mesh`.

The face's frame is fixed by the wall: +z comes out of the face toward the board, +y
is up the wall, which is the part's +Z on a standing face and its +Y on a face that
lies flat, and +x is across. Every lattice position the face offers is recorded with
the build, so the viewer draws the ones not used as ghosts beside the ones that are.

The dimensions, and where each comes from, are in topics/pegboards.md.
"""

import contextvars
import math

import numpy as np
from build123d import Align, Box, Location, Plane, Polygon, Pos, Vector, extrude

from .registry import reject

PEGBOARDS = contextvars.ContextVar("nurb_pegboards", default=None)

# How far a connector sinks into the part so the two join as one piece.
SINK = 0.6
# The plastic a connector keeps from the face's edge, so it never hangs over it.
MARGIN = 1.0
# Further than this from the nearest flat face and the point names no face.
NEAR = 1.0


def _recorded(shape, spec):
    """`shape`, with `spec` kept where a later move reaches it: on a Mesh, which bakes a
    move into its vertices, the mesh carries it; a solid keeps its own location."""
    from .meshpart import Mesh

    if isinstance(shape, Mesh):
        shape = Mesh(shape)
        shape.pegboards = shape.pegboards + (spec,)
        return shape
    held = PEGBOARDS.get()
    if held is not None:
        held.append(spec)
    return shape


# --- the face -------------------------------------------------------------------


def _point(at):
    if isinstance(at, Location):
        return np.array(tuple(at.position), dtype=float)
    try:
        point = np.array(tuple(at), dtype=float)
    except TypeError:
        point = None
    if point is None or point.shape != (3,):
        raise ValueError(f"`at` is a point on the face, like (0, -20, 30), not {at!r}")
    return point


def _flat_face(shape, point):
    """(triangles, unit normal) of the flat face nearest `point`, the normal pointing out."""
    from .meshpart import Mesh

    if isinstance(shape, Mesh):
        import trimesh

        mesh = shape.trimesh
        if not len(mesh.faces):
            raise ValueError("the part is empty, so there is no face to put pegs on")
        corners = np.asarray(mesh.triangles, dtype=float)
        normals = np.asarray(mesh.face_normals, dtype=float)
        area2 = np.linalg.norm(
            np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0]), axis=1
        )
        normal_len = np.linalg.norm(normals, axis=1)
        keep = np.isfinite(area2) & (area2 > 0) & np.isfinite(normal_len) & (normal_len > 0)
        corners, normals = corners[keep], normals[keep]
        if not len(corners):
            raise ValueError("the part is empty, so there is no face to put pegs on")
        with np.errstate(divide="ignore", invalid="ignore"):
            closest = trimesh.triangles.closest_point(corners, np.broadcast_to(point, (len(corners), 3)))
        distances = np.linalg.norm(closest - point, axis=1)
        valid = np.isfinite(distances) & np.all(np.isfinite(closest), axis=1)
        if not valid.any():
            raise ValueError("the part is empty, so there is no face to put pegs on")
        triangle = int(np.where(valid, distances, np.inf).argmin())
        if distances[triangle] > NEAR:
            raise ValueError(f"({_mm(point)}) is {distances[triangle]:.1f}mm from the part: name a point on the face that goes against the board")
        normal = normals[triangle]
        # Every triangle in the same plane facing the same way is the flat face; a
        # connector reaching across a gap between two such regions fails the fit anyway.
        level = (corners[:, 0] - corners[triangle, 0]) @ normal
        same = (normals @ normal > 0.9999) & (np.abs(level) < 0.02)
        return corners[same], normal / np.linalg.norm(normal)

    if not hasattr(shape, "faces"):
        raise TypeError(f"pegs go on a solid or a Mesh, not {type(shape).__name__}")
    from build123d import GeomType

    target = Vector(*point)
    faces = sorted(shape.faces(), key=lambda f: f.distance_to(target))
    if not faces or faces[0].distance_to(target) > NEAR:
        far = faces[0].distance_to(target) if faces else math.inf
        raise ValueError(f"({_mm(point)}) is {far:.1f}mm from the part: name a point on the face that goes against the board")
    face = faces[0]
    if face.geom_type != GeomType.PLANE:
        raise ValueError(
            f"the face at ({_mm(point)}) is curved, and a board is flat: put the pegs on a flat face, "
            "or add a flat pad to the back and put them on that"
        )
    vertices, triangles = face.tessellate(0.05)
    corners = np.array([[tuple(vertices[i]) for i in tri] for tri in triangles], dtype=float)
    normal = np.array(tuple(face.normal_at(face.center())), dtype=float)
    return corners, normal / np.linalg.norm(normal)


def _frame(normal, point, up=None):
    """The wall's frame on a face: z out of it, y up the wall, x across."""
    z = normal
    if up is None:
        world_up = np.array([0.0, 0.0, 1.0]) if abs(z[2]) < 0.9 else np.array([0.0, 1.0, 0.0])
    else:
        try:
            world_up = np.array(tuple(up), dtype=float)
        except TypeError:
            world_up = np.zeros(1)
        if world_up.shape != (3,) or np.linalg.norm(world_up) == 0:
            raise ValueError(f"up is the way up the wall in the part's own axes, like (0, 0, 1), not {up!r}")
        world_up = world_up / np.linalg.norm(world_up)
    y = world_up - z * float(world_up @ z)
    if np.linalg.norm(y) < 0.3:
        raise ValueError(f"up {tuple(up)} points straight out of the face: up the wall has to run along it")
    y /= np.linalg.norm(y)
    x = np.cross(y, z)
    return Plane(origin=tuple(point), x_dir=tuple(x), z_dir=tuple(z)), x, y


def _inside(points, triangles):
    """True for each 2D point that lies in at least one 2D triangle."""
    a, b, c = triangles[:, 0][None], triangles[:, 1][None], triangles[:, 2][None]
    p = points[:, None]

    def side(p1, p2, p3):
        return (p1[..., 0] - p3[..., 0]) * (p2[..., 1] - p3[..., 1]) - (p2[..., 0] - p3[..., 0]) * (p1[..., 1] - p3[..., 1])

    d1, d2, d3 = side(p, a, b), side(p, b, c), side(p, c, a)
    eps = 1e-9
    negative = (d1 < -eps) | (d2 < -eps) | (d3 < -eps)
    positive = (d1 > eps) | (d2 > eps) | (d3 > eps)
    return (~(negative & positive)).any(axis=1)


# --- the lattice ----------------------------------------------------------------


def _lattice(board, low, high, offset):
    """Every lattice position in the box low..high, as (u, v) in the face frame."""
    du, dv = board["pitch"]
    stagger = board.get("stagger", 0.0)
    out = []
    first = math.floor((low[0] - offset[0]) / du) - 1
    last = math.ceil((high[0] - offset[0]) / du) + 1
    for i in range(first, last + 1):
        u = offset[0] + i * du
        shift = stagger if i % 2 else 0.0
        below = math.floor((low[1] - offset[1] - shift) / dv) - 1
        above = math.ceil((high[1] - offset[1] - shift) / dv) + 1
        out.extend((u, offset[1] + shift + j * dv) for j in range(below, above + 1))
    return out


def _fitting(footprint, positions, flat):
    """The positions whose connector footprint, with MARGIN, lies wholly on the face."""
    left, right, down, up = footprint
    step = 1.0
    us = np.arange(-left - MARGIN, right + MARGIN + 1e-9, step)
    vs = np.arange(-down - MARGIN, up + MARGIN + 1e-9, step)
    # The edges themselves, not only a grid inside them, so a corner cannot hang over.
    us = np.unique(np.append(us, right + MARGIN))
    vs = np.unique(np.append(vs, up + MARGIN))
    return _fits(np.array([(u, v) for u in us for v in vs]), positions, flat)


def _fits(points, positions, flat):
    """The positions where every one of `points` around them lies on the face."""
    return [(u, v) for u, v in positions if _inside(points + (u, v), flat).all()]


def _rows(positions):
    """The positions grouped by height, top row first, each row left to right."""
    rows = {}
    for u, v in positions:
        rows.setdefault(round(v, 3), []).append((u, v))
    return [sorted(rows[v]) for v in sorted(rows, reverse=True)]


def _stable(board, fitting):
    """The few positions that hold a part steady: the widest pair at the top, and the
    widest pair at the bottom when the face reaches that far down."""
    if not fitting:
        return []
    band = board.get("stagger") or 0.0
    top_v = max(v for _, v in fitting)
    low_v = min(v for _, v in fitting)
    top = [p for p in fitting if p[1] >= top_v - band - 1e-6]
    chosen = [min(top, key=lambda p: (p[0], -p[1])), max(top, key=lambda p: (p[0], p[1]))]
    if top_v - low_v >= min(board["pitch"]) - 1e-6:
        bottom = [p for p in fitting if p[1] <= low_v + band + 1e-6]
        chosen += [min(bottom, key=lambda p: (p[0], p[1])), max(bottom, key=lambda p: (p[0], -p[1]))]
    out = []
    for p in chosen:
        if p not in out and (p[1] >= top_v - band - 1e-6 or all(math.dist(p, q) >= min(board["pitch"]) - 1e-6 for q in out)):
            out.append(p)
    return out


def _choose(board, fitting, pegs):
    rows = _rows(fitting)
    if pegs == "stable":
        return _stable(board, fitting)
    if pegs == "top":
        return list(rows[0]) if rows else []
    if pegs == "all":
        return list(fitting)
    try:
        picked = [(int(column), int(row)) for column, row in pegs]
    except (TypeError, ValueError):
        raise ValueError(
            f"pegs is \"stable\", \"top\", \"all\" or a list of (column, row) pairs counted from 1 at the top left, "
            f"like [(1, 1), (3, 1)], not {pegs!r}"
        ) from None
    out = []
    for column, row in picked:
        if not (1 <= row <= len(rows) and 1 <= column <= len(rows[row - 1])):
            size = ", ".join(f"row {i} has {len(r)}" for i, r in enumerate(rows, 1)) or "none fit"
            raise ValueError(f"no peg at column {column}, row {row} on this face: {size}")
        out.append(rows[row - 1][column - 1])
    return out


def _mm(point):
    return ", ".join(f"{v:g}" for v in np.round(point, 1))




# --- the boards -----------------------------------------------------------------

# SKÅDIS: 5 x 15 slots with round ends, in columns 20 apart, 40 apart down a column,
# every other column 20 lower. IKEA publishes none of it; these are the numbers the
# community libraries agree on, cited in topics/pegboards.md.
SKADIS = dict(key="skadis", name="SKÅDIS", pitch=(20.0, 40.0), stagger=20.0)
SLOT_LENGTH = 15.0
# The hook: an arm 4.4 wide through the slot, 0.3 clear of each side, resting in the
# slot's round bottom end, and behind the board a plate 3 thick reaching 6 below the arm,
# so it goes in 6 high and drops 6 to hang. Its top is cut at 45 degrees from 6 above
# the arm's middle at the face: raised 6 to go in, that still clears the 15 slot by 0.5,
# and printed upside down from how it hangs, every hook grows from the part at 45
# degrees with nothing in the air.
HOOK_WIDTH = 4.4
ARM_HEIGHT = 5.0
HOOK_DROP = 6.0
HOOK_PLATE = 3.0
HOOK_ROOF = 6.0
BOARD_PLAY = 0.5
# Measured SKÅDIS boards are said to be anything from 3 to 5.85 thick; 5 is the usual.
SKADIS_THICKNESS = 5.0

# Multiconnect, the slot an item hangs by on openGrid (28 apart) and Multiboard (25).
# The board side is a printed head: a 20 disc, a 45 degree cone down to 15, a 15 neck.
# The slot is that head plus 0.15 a side: open 15.3 at the face, flaring at 45 degrees
# to a 20.3 pocket at its floor, 4.15 in. It runs straight down out of the bottom edge
# from a round top end, which sits 13 below the face's top edge.
MULTICONNECT = {
    "opengrid": dict(key="opengrid", name="openGrid", pitch=(28.0, 28.0)),
    "multiboard": dict(key="multiboard", name="Multiboard", pitch=(25.0, 25.0)),
}
SLOT_OPEN = 15.3 / 2
SLOT_WIDE = 20.3 / 2
SLOT_DEPTH = 4.15
SLOT_POCKET = 1.2121
SLOT_FLARE = SLOT_WIDE - SLOT_OPEN
SLOT_TOP = 13.0
# The plastic a slot needs behind the face: its 4.15 and 2.35 behind the floor.
SLOT_BACK = 6.5


def _hook(thickness):
    """One SKÅDIS hook at the bottom of its slot, the arm's centre on the face at the origin."""
    reach = thickness + BOARD_PLAY
    r = HOOK_WIDTH / 2

    def tab(z, top, bottom, depth):
        # Square in section: a round bottom would seat lower in the slot's round end, but
        # where the 45 degree top cuts past it the plate's corners would hang over air.
        outline = Polygon((-r, bottom), (r, bottom), (r, top), (-r, top), align=None)
        return extrude(Plane.XY.offset(z) * outline, depth)

    # Into the plate as well as the part, so the three are one piece.
    arm = tab(-SINK, HOOK_ROOF + SINK, -ARM_HEIGHT / 2, reach + SINK + HOOK_PLATE / 2)
    plate = tab(reach, HOOK_ROOF, -ARM_HEIGHT / 2 - HOOK_DROP, HOOK_PLATE)
    # Everything above the 45 degree line y = HOOK_ROOF - z goes. Drawn in YZ, whose own
    # axes are world y and z, and swept across the hook's width.
    far = reach + HOOK_PLATE + 2
    roof = Polygon((HOOK_ROOF + 2, -2), (HOOK_ROOF - far, far), (30, far), (30, -2), align=None)
    return (arm + plate) - extrude(Plane.YZ * roof, HOOK_WIDTH, both=True)


def _slot(length):
    """A Multiconnect slot cut into the face, its round end at the origin and its channel
    running `length` down along -y. The face is z = 0 and the cut goes into -z."""
    from build123d import Axis, revolve

    lead = 0.5
    neck = SLOT_DEPTH - SLOT_POCKET - SLOT_FLARE
    half = [(0, lead), (SLOT_OPEN, lead), (SLOT_OPEN, -neck), (SLOT_WIDE, -neck - SLOT_FLARE), (SLOT_WIDE, -SLOT_DEPTH), (0, -SLOT_DEPTH)]
    whole = half + [(-x, z) for x, z in reversed(half[1:-1])]
    # Drawn in XZ, whose own y is world +Z: the profile's second number is depth.
    channel = extrude(Plane.XZ * Polygon(*whole, align=None), length, dir=(0, -1, 0))
    end = revolve(Plane.XZ * Polygon(*half, align=None), Axis.Z, 360)
    return channel + end


def _head():
    """The Multiconnect head as it hangs in a slot, for drawing where another could go."""
    from build123d import Cone, Cylinder

    seat = (Align.CENTER, Align.CENTER, Align.MIN)
    return (
        Pos(0, 0, -SLOT_DEPTH + 0.15) * Cylinder(10, 1, align=seat)
        + Pos(0, 0, -SLOT_DEPTH + 1.15) * Cone(10, 7.5, 2.5, align=seat)
        + Pos(0, 0, -0.5) * Cylinder(7.5, 0.5 + 6.0, align=seat)
    )


# --- placing --------------------------------------------------------------------


def _shift(shift):
    try:
        su, sv = (float(v) for v in shift)
    except (TypeError, ValueError):
        raise ValueError(f"shift is how far to move the board's holes across and up the face in mm, like (5, 0), not {shift!r}") from None
    return su, sv


def _face(shape, at, up):
    point = _point(at)
    flat, normal = _flat_face(shape, point)
    plane, x, y = _frame(normal, point, up)
    origin = np.array(tuple(plane.origin))
    flat2 = np.stack([(flat - origin) @ x, (flat - origin) @ y], axis=-1)
    low, high = flat2.reshape(-1, 2).min(axis=0), flat2.reshape(-1, 2).max(axis=0)
    return point, plane, flat2, low, high


def _join(shape, pieces, cut=False):
    from .meshpart import Mesh

    if isinstance(shape, Mesh):
        out = shape
        for piece in pieces:
            out = out - piece if cut else out + piece
        return out
    return shape.cut(*pieces).clean() if cut else shape.fuse(*pieces).clean()


def skadis_pegs(shape, at, pegs="stable", shift=(0, 0), board_thickness=SKADIS_THICKNESS, up=None):
    """The part with SKÅDIS hooks on the flat face at `at`, to hang it on an IKEA SKÅDIS board.

    `at` is any point on the face that goes against the board, the spot a click on the
    part names. The board's slots are laid over that face, and a hook joins at the
    slots `pegs` picks among those with room: "stable", the widest pair at the top and
    at the bottom; "top", every slot in the top row; "all"; or a list of (column, row)
    pairs counted from 1 at the top left of the slots that fit. `shift` moves the slots
    across and up the face in mm. `board_thickness` is the person's board, best read with
    `measured()`: published measurements of SKÅDIS run from 3 to 5.85mm. `up` is the way
    up the wall in the part's axes, +Z on a standing face and +Y on a flat one unless said.
    Works on a solid and on a Mesh.
    """
    if not 2.0 <= board_thickness <= 10.0:
        reject(f"a {board_thickness:g}mm board is not a SKÅDIS board, which measures 3 to 6mm: measure it", param="board_thickness")
    point, plane, flat2, low, high = _face(shape, at, up)
    centre = (low + high) / 2
    su, sv = _shift(shift)
    # The arm hangs at the bottom of its slot, 5 below the slot's middle.
    drop = (SLOT_LENGTH - ARM_HEIGHT) / 2
    # Up to the top of the hook's roof where it sinks into the part, which must stay on the face.
    footprint = (HOOK_WIDTH / 2, HOOK_WIDTH / 2, drop + ARM_HEIGHT / 2, HOOK_ROOF + SINK - drop)
    du, dv = SKADIS["pitch"]
    best = None
    # Of the ways the slots can sit about the face's middle, the one with the most room.
    # Columns alternate by half the column spacing, so half a pitch each way covers every way.
    for pu in (0, du / 2):
        for pv in np.arange(0, dv / 2, 2.5):
            offset = (centre[0] + pu, centre[1] + pv)
            fitting = _fitting(footprint, _lattice(SKADIS, low, high, offset), flat2)
            spread = (max(u for u, _ in fitting) - min(u for u, _ in fitting)) if fitting else 0
            if best is None or (len(fitting), spread) > best[0]:
                best = ((len(fitting), spread), offset)
    # The person's shift moves the chosen slots, after the search, so it is honoured to the mm.
    offset = (best[1][0] + su, best[1][1] + sv)
    fitting = _fitting(footprint, _lattice(SKADIS, low, high, offset), flat2)
    if not fitting:
        need = (HOOK_WIDTH + 2 * MARGIN, footprint[2] + footprint[3] + 2 * MARGIN)
        reject(f"the face at ({_mm(point)}) has no room for a SKÅDIS hook{' with that shift' if su or sv else ''}: one needs a flat {need[0]:g} by {need[1]:g}mm. Put the hooks on a bigger flat face")
    chosen = _chosen(SKADIS, fitting, pegs)
    hook = _hook(board_thickness)
    joined = [plane * Pos(u, v - drop, 0) * hook for u, v in chosen]
    return _recorded(_join(shape, joined), _spec(SKADIS, "hook", plane, chosen, fitting, low, high, thickness=float(board_thickness)))


def multiconnect_slots(shape, at, board="openGrid", pegs="all", shift=0, up=None):
    """The part with Multiconnect slots cut into the flat face at `at`, to hang it on an
    openGrid or a Multiboard wall.

    The item hangs on Multiconnect heads screwed or snapped into the board, so the slots
    sit 28mm apart for openGrid and 25mm for Multiboard. Each runs down out of the face's
    bottom edge from a round end 13mm below its top, and needs 6.5mm of plastic behind
    the face. `pegs` is "all", "stable" (the two outermost) or a list of (column, 1)
    pairs; `shift` moves the slots across in mm; `up` is as for skadis_pegs. Works on a
    solid and on a Mesh.
    """
    key = str(board).lower().replace(" ", "")
    if key not in MULTICONNECT:
        raise ValueError(f"board is \"openGrid\" or \"Multiboard\", not {board!r}")
    spec = MULTICONNECT[key]
    point, plane, flat2, low, high = _face(shape, at, up)
    try:
        su = float(shift)
    except (TypeError, ValueError):
        raise ValueError(f"shift is how far to move the slots across the face in mm, like 5, not {shift!r}") from None
    v = high[1] - SLOT_TOP
    # Down to just inside the bottom edge: past it the channel leaves the face, as it should.
    footprint = (SLOT_WIDE, SLOT_WIDE, v - low[1] - MARGIN - 0.5, SLOT_WIDE)
    du = spec["pitch"][0]
    best = None

    def row(start):
        return [(start + i * du, v) for i in range(math.floor((low[0] - start) / du) - 1, math.ceil((high[0] - start) / du) + 2)]

    for phase in (0, du / 2):
        start = (low[0] + high[0]) / 2 + phase
        fitting = _fitting(footprint, row(start), flat2)
        if best is None or len(fitting) > best[0]:
            best = (len(fitting), start)
    # The shift moves the chosen row after the search, so it is honoured to the mm.
    fitting = _fitting(footprint, row(best[1] + su), flat2)
    if not fitting:
        reject(
            f"the face at ({_mm(point)}) has no room for a Multiconnect slot: one needs a flat face "
            f"{2 * SLOT_WIDE + 2 * MARGIN:.1f}mm wide and {SLOT_TOP + SLOT_WIDE:g}mm tall, running to the bottom edge"
        )
    chosen = _chosen(spec, fitting, pegs)
    length = v - low[1] + 5.0
    cutters = [plane * Pos(u, v, 0) * _slot(length) for u, _ in chosen]
    for (u, _), cutter in zip(chosen, cutters):
        _backed(shape, plane, u, v, low)
    return _recorded(_join(shape, cutters, cut=True), _spec(spec, "slot", plane, chosen, fitting, low, high))


def _backed(shape, plane, u, v, low):
    """Refuse a slot without SLOT_BACK of plastic behind the face, which would break through."""
    from .meshpart import Mesh

    tall = v + SLOT_WIDE - low[1]
    probe = plane * Pos(u, v + SLOT_WIDE - tall / 2, -SLOT_BACK / 2) * Box(2 * SLOT_WIDE, tall, SLOT_BACK)
    try:
        missing = (Mesh(probe) - shape).volume if isinstance(shape, Mesh) else (probe - shape).volume
    except Exception:  # a kernel refusal on the probe must not block a part that may be fine
        return
    if missing / probe.volume > 0.02:
        reject(f"a Multiconnect slot needs {SLOT_BACK:g}mm of plastic behind the face, and this part is thinner there: thicken the back to {SLOT_BACK:g}mm")


def _chosen(board, fitting, pegs):
    chosen = _choose(board, fitting, pegs)
    if not chosen:
        reject(f"no {board['name']} connectors chosen: use pegs=\"stable\" or name at least one")
    return chosen


def _spec(board, kind, plane, chosen, fitting, low, high, **extra):
    def plain(points):
        return [(round(float(u), 3), round(float(v), 3)) for u, v in points]

    return dict(
        board=board["key"],
        name=board["name"],
        kind=kind,
        at=Location(plane),
        pitch=board["pitch"],
        active=plain(chosen),
        available=plain(fitting),
        face=[round(float(v), 2) for v in (*low, *high)],
        **extra,
    )


# --- after the build --------------------------------------------------------------


def placed(shape):
    """(spec, Location) for each pegboard call on `shape`, where the shape is now."""
    held = getattr(shape, "_nurb_pegboards", None) or getattr(shape, "pegboards", None) or []
    if not held:
        return []  # and an empty part has no location to ask for
    where = getattr(shape, "location", None) or Location()
    return [(spec, where * spec["at"]) for spec in held]


def ghosts(shape):
    """A connector at every place the face had room for one and none went: the viewer
    draws them faintly, the way PegBloom shows the pegs it could add."""
    out = []
    for spec, at in placed(shape):
        if spec["kind"] == "clip":
            continue
        free = [p for p in spec["available"] if p not in spec["active"]]
        if spec["kind"] == "hook":
            hook = _hook(spec["thickness"])
            drop = (SLOT_LENGTH - ARM_HEIGHT) / 2
            out += [at * Pos(u, v - drop, 0) * hook for u, v in free]
        elif spec["kind"] == "seat":
            from .tclips import _LAID, _clip

            clip = _LAID.inverse() * _clip("standard", SKADIS_THICKNESS)
            out += [at * Pos(u, v, 0) * clip for u, v in free]
        else:
            head = _head()
            out += [at * Pos(u, v, 0) * head for u, v in free]
    return out


def rows(shape):
    """One row per pegboard call for the part's rail: the board, its pitch, and where
    each connector is and could be, on the face as seen from behind."""
    from .labels import facing

    out = []
    for spec, at in placed(shape):
        if spec["kind"] == "clip":  # the clip itself, which has no face
            continue
        normal = (at * Location((0, 0, 1))).position - at.position
        out.append(
            dict(
                board=spec["name"],
                kind=spec["kind"],
                pitch=list(spec["pitch"]),
                facing=facing((normal.X, normal.Y, normal.Z)),
                face=spec["face"],
                active=[list(p) for p in spec["active"]],
                available=[list(p) for p in spec["available"]],
            )
        )
    return out


def findings(shape):
    """Hooks that print in the air. A hook drops behind the board, so printed the way it
    hangs its tip starts with nothing under it; printed upside down, its 45 degree top
    is the underside and every layer sits on the one before."""
    from . import tclips
    from .checks import WARN, Finding

    found = tclips.findings(shape)
    for spec, at in placed(shape):
        if spec["kind"] != "hook":
            continue
        up = (at * Location((0, 1, 0))).position - at.position
        if up.Z < -0.7:
            continue
        return found + [
            Finding(
                "skadis_print",
                WARN,
                "The SKÅDIS hooks print with their tips in mid-air and need support under each one. Printed upside down "
                "from how it hangs, each hook grows from the part at 45 degrees and needs none: model the part that way "
                "and pass up=(0, 0, -1), or leave it and tell the person to support the hooks.",
                value=round(up.Z, 3),
                where=tuple(round(v, 2) for v in at.position),
                plain="The pegboard hooks print in mid-air and need supports. Printed upside down, they need none.",
            )
        ]
    return found
