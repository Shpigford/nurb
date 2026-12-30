"""Hanging a part on a SKÅDIS board with T-clips: round seats in its back, and a separate printed clip for each.

The clip goes through the seat and the board's slot with its bar upright, turns 90 degrees, and its bar
then lies across the slot behind the board and clamps the part to it. The lattice, the face and the record
of what went where are pegboards.py's own, so a seat sits on a slot's middle like everything else there.

Seat and clip are the SKÅDIS T-Clip System by Line Arc Line (CC BY 4.0,
printables.com/model/256896-skadis-t-clip-system), drawn anew from the surfaces of its STEP files, so its clips
fit these seats and these clips fit its seats. Never round these numbers. docs/makers/PEGBOARDS.md has them with
their sources, and says why there is no mini clip.

Everything is drawn in the seat's frame, pegboards.py's: z = 0 is the part's back, +z goes into the board,
y is up the wall. The front of a seat is at z = -DEEP.
"""

import math

import numpy as np
from build123d import Align, Axis, Box, Circle, Cone, Cylinder, GeomType, Location, Plane, Polygon, Polyline, Pos, Rot, SlotCenterToCenter, ThreePointArc, chamfer, extrude, fillet, make_face, revolve

from .pegboards import SKADIS, SKADIS_THICKNESS, SLOT_LENGTH, _chosen, _face, _fits, _join, _lattice, _mm, _recorded, _rows, _shift, _spec, placed
from .registry import reject

SLOT_WIDTH = 5.0
# The seat: a cone in the front, a floor the clip pulls against, and a slot through that floor.
DEEP = 5.4
FLOOR = 2.4
HOLE = (5.2, 15.2)
# Both cones open 40 degrees from the axis, and each comes to its point behind the back. The clip's is 0.065 smaller all round.
SLOPE = math.tan(math.radians(40))
SEAT_POINT = 7.332
CLIP_POINT = 7.254
ROUND = 1.0  # of every edge in the seat, and at both ends of the clip's cone and neck
# The nearest two slots are 28.28 apart, on the diagonal, so what turns on one keeps inside half of that.
APART = math.hypot(20, 20)
KEEP = APART / 2
# The flat a seat takes on the back. A little over KEEP, so two pads side by side join and leave no slit.
FLAT = 14.5
RIM = 12.05  # the radius of a pad's front, where the seat's round edge ends at 11.15
# A back may be this thick: the front of a deeper seat is sunk, and the handle still reaches out of it.
THICKEST = 9.0
# How far in front of the back stays free: a clip goes straight in, and is 19 long.
FRONT = 27.0
# The clip, all of it THICK so it prints flat.
THICK = 4.8
HANDLE = (-8.9, -5.401)  # front and underside. Its ends are arcs of the KEEP circle
LUG = 2.5  # how far the neck's two corners reach out of its round, to stop it after a quarter turn
BAR = (14.8, 3.5)
TIP = 1.5
RAMP = (0.846, 2.0, 31)  # under each arm of the bar, on the side that leads: where it begins, the round into it, its angle
TIGHT = 0.1  # shorter than what it holds, so it clamps


def _slot(wide, long, low, high):
    """A slot with round ends, upright, from z = low to z = high."""
    return Pos(0, 0, low) * extrude(Rot(0, 0, 90) * SlotCenterToCenter(long - wide, wide), high - low)


def _pad():
    """What a thin back gets in front of it: 45 degrees all round, so it prints standing too."""
    straight = DEEP - (FLAT - RIM)
    low = (Align.CENTER, Align.CENTER, Align.MIN)
    return Rot(180, 0, 0) * (Cylinder(FLAT, straight, align=low) + Pos(0, 0, straight) * Cone(FLAT, RIM, DEEP - straight, align=low))


def _cone(point, front, before, corners):
    """A cone from z = front down to the seat's floor, with `before` as its outline in front of that. The first of
    `corners` of those it has at its front and at its floor are rounded."""
    ends = [((point - front) * SLOPE, front), ((point + FLOOR) * SLOPE, -FLOOR)]
    outline = Polygon((0, before[0][1] if before else front), *before, *ends, (0, -FLOOR), align=None)
    rounded = [v for v in outline.vertices() if any(math.dist((v.X, v.Y), ends[n]) < 1e-6 for n in corners)]
    return revolve(Plane.XZ * fillet(rounded, ROUND), Axis.Z, 360)


def _hole():
    """What is cut for one seat: the slot, the cone, and whatever a thicker back has in front of them."""
    cone = _cone(SEAT_POINT, -DEEP, [(FLAT, -THICKEST - 0.1), (FLAT, -DEEP)], (0, 1))
    hole = cone + _slot(*HOLE, -FLOOR, 0.5)
    rim = [e for e in hole.edges() if abs(e.center().Z + FLOOR) < 1e-6 and e.bounding_box().max.Y < HOLE[1] / 2 + 0.01 and e.bounding_box().size.Y > 1]
    return fillet(rim, ROUND)


# From the seat's frame to the bed: on its side, so its layers run along the neck.
_LAID = Pos(0, 0, THICK / 2) * Rot(90, 0, 0)


def _clip(kind, thickness):
    """One clip on the bed. `_LAID.inverse()` puts it in its seat with its handle and its bar along x: turned,
    the way it holds."""
    t, under = THICK / 2, thickness - TIGHT
    turned = Rot(0, 0, 180)
    handle, front = kind == "standard", HANDLE[1] if kind == "standard" else -DEEP
    cone = _cone(CLIP_POINT, front, [(11.2, front - 0.5), (11.2, front)] if handle else [], (0, 1) if handle else (1,))
    corner = Polygon((0, 0), (0, -t), (LUG, -t), (LUG, 0), (0.96 * t, 0.28 * t), align=None)
    neck = extrude(Plane.XY.offset(-FLOOR) * (Circle(t) + corner + turned * corner), FLOOR + under + 1)
    # The round neck only just touches the clip's flat sides, where no edge can be rounded. So all of it is drawn wider
    # than it is, the neck rounded into its two ends, and then the sides are cut.
    wide = Pos(0, 0, under + BAR[1] / 2) * Box(BAR[0] + 2, 12, BAR[1])
    begin, bend, angle = RAMP
    start, middle, end = ((begin + bend * math.sin(a), under + bend - bend * math.cos(a)) for a in np.radians((0, angle / 2, angle)))
    far = (7, end[1] + (7 - end[0]) * math.tan(math.radians(angle)))
    below = extrude(Plane.YZ * make_face(ThreePointArc(start, middle, end) + Polyline(end, far, (7, under - 1), (begin, under - 1), start)), BAR[0], both=True)
    ramp = below & (Pos(10, 0, under) * Box(20, 40, 20) + Pos(0, t + 5, under) * Box(40, 10, 20))
    body = (cone + neck + wide).clean() - (ramp + turned * ramp - neck)
    near = lambda e, low, high: all(low - 1e-6 <= v.Z <= high + 1e-6 and math.hypot(v.X, v.Y) < 3.5 for v in e.vertices())  # noqa: E731
    body = fillet([e for e in body.edges() if near(e, -FLOOR, -FLOOR) or near(e, under, under + 0.7)], ROUND)
    outline = Plane.XY.offset(under) * SlotCenterToCenter(BAR[0] - THICK, THICK)
    bar = extrude(outline, BAR[1] + TIP)
    bar = chamfer(bar.faces().sort_by(Axis.Z)[-1].edges(), TIP)
    sides = Pos(0, 0, (under - 20) / 2) * Box(40, THICK, under + 20)
    # Laid down before the last cut, whose result has no move of its own left for the record to follow.
    clip = (_LAID * (body + Pos(0, 0, TIP) * wide)) & (_LAID * (sides + bar))
    return (clip + _LAID * _handle() if handle else clip).clean()


def _handle():
    top, under = HANDLE
    # A round's seam lies where it begins, and one across the handle's end spoils the chamfer there.
    grip = Pos(0, 0, (top + under) / 2) * (Rot(0, 0, 90) * Cylinder(KEEP, under - top) & Box(2 * KEEP, THICK, under - top))
    ends = lambda z: [e for e in grip.edges() if abs(e.center().Z - z) < 1e-6 and e.geom_type != GeomType.LINE]  # noqa: E731
    grip = fillet(ends(top), 1.5)
    grip = chamfer([e for e in grip.edges() if abs(abs(e.center().Y) - THICK / 2) < 1e-6 and abs(e.center().Z - under) > 1e-6], 0.5)
    return chamfer(ends(under), 0.5)


def skadis_clip(kind="standard", board_thickness=SKADIS_THICKNESS):
    """One T-clip for a seat from skadis_clip_seats, flat on the bed the way it prints.

    `kind` is "standard", with a handle to turn it by, or "flush", which ends level with the
    seat and is turned with pliers. `board_thickness` is the person's board, best read with
    `measured()`: 5.25mm painted and 4.82 raw. It sets how tight the clip holds.
    """
    if kind not in ("standard", "flush"):
        raise ValueError(f'kind is "standard" or "flush", not {kind!r}')
    if not 2.0 <= board_thickness <= 10.0:
        reject(f"a {board_thickness:g}mm board is not a SKÅDIS board, which measures 3 to 6mm: measure it", param="board_thickness")
    return _recorded(_clip(kind, board_thickness), dict(board=SKADIS["key"], kind="clip", style=kind, at=_LAID, thickness=float(board_thickness)))


# --- the seats ------------------------------------------------------------------


def _taken(shape, plane, low, high, since):
    """A test of a place on the face: does the part stand in front of a seat there, deeper than `since`?

    What stands there is cut out as a slab and drawn from the front as a picture, four pixels to a mm."""
    from PIL import Image, ImageDraw

    from .meshpart import Mesh

    wide, tall = high - low
    middle = (low + high) / 2
    slab = plane * Pos(*middle, -(since + FRONT) / 2) * Box(wide + 2 * APART, tall + 2 * APART, FRONT - since)
    there = Mesh(shape) & slab
    if not there.triangles:
        return lambda u, v: False
    origin, across, up = (np.array(tuple(one)) for one in (plane.origin, plane.x_dir, plane.y_dir))
    corners = np.asarray(there.trimesh.triangles) - origin
    seen = (np.stack([corners @ across, corners @ up], axis=-1) - low + APART) * 4
    picture = Image.new("1", tuple(int(n) + 2 for n in (high - low + 2 * APART) * 4))
    draw = ImageDraw.Draw(picture)
    for triangle in seen:
        draw.polygon([tuple(corner) for corner in triangle], fill=1, outline=1)
    vs, us = np.nonzero(np.array(picture))
    spots = np.stack([us, vs], axis=-1) / 4 - APART + low
    return lambda u, v: bool((np.hypot(*(spots - (u, v)).T) < KEEP).any())


def _pair(fitting):
    """The two seats furthest apart at one height near the top, or else the two furthest apart of all."""
    rows = [row for row in _rows(fitting) if len(row) > 1 and row[0][1] > max(v for _, v in fitting) - SKADIS["pitch"][1]]
    if rows:
        row = max(rows, key=lambda row: row[-1][0] - row[0][0])
        return [row[0], row[-1]]
    return list(max(((p, q) for p in fitting for q in fitting), key=lambda pair: math.dist(*pair))) if len(fitting) > 1 else fitting


def skadis_clip_seats(shape, at, seats="two", shift=(0, 0), up=None):
    """The part with round seats in the flat back at `at`, to clamp it to an IKEA SKÅDIS board with T-clips.

    A separate printed clip, `skadis_clip()`, goes through each seat from the front. `at`, `shift`
    and `up` are as for skadis_pegs. `seats` picks among the board's slots that have room for one:
    "two", the pair furthest apart near the top; "stable", a pair at the top and one at the bottom;
    "all"; or a list of (column, row) pairs counted from 1 at the top left. A seat takes a flat
    29mm circle on the back and nothing in front of it for 27mm. A back thinner than 5.4mm gets a
    pad there. Works on a solid and on a Mesh.
    """
    point, plane, flat2, low, high = _face(shape, at, up)
    centre = (low + high) / 2
    su, sv = _shift(shift)
    steps = np.arange(-math.floor(FLAT), FLAT, 1.0)
    disc = [(u, v) for u in steps for v in steps if math.hypot(u, v) < FLAT] + [(FLAT * math.cos(a), FLAT * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 73)]
    taken = _taken(shape, plane, low, high, THICKEST + 0.05)
    free = {}

    def fitting(offset):
        flat = _fits(np.array(disc), _lattice(SKADIS, low, high, offset), flat2)
        return flat, [p for p in flat if not free.setdefault(p, taken(*p))]

    def room(offset):
        some = fitting(offset)[1]
        # As many as fit, then far apart, then high up, where the weight pulls the part off the board.
        pair = _pair(some)
        return len(some), math.dist(pair[0], pair[-1]) if some else 0, sum(v for _, v in pair)

    du, dv = SKADIS["pitch"]
    ways = [(centre[0] + pu, centre[1] + pv) for pu in (0, du / 2) for pv in np.arange(0, dv / 2, 2.5)]
    best = max(ways, key=room)
    flat, open_ = fitting((best[0] + su, best[1] + sv))
    if not open_:
        where = f"the face at ({_mm(point)}) has no room for a T-clip seat{' with that shift' if su or sv else ''}"
        reject(f"{where}: something of the part stands in front of it. A seat needs a back of {THICKEST:g}mm or less and {FRONT:g}mm free in front of a {APART:.0f}mm circle, for the clip and the fingers that turn it" if flat
               else f"{where}: one needs a flat circle of {2 * FLAT:g}mm. Use a bigger flat back, or skadis_pegs")
    chosen = _pair(open_) if seats == "two" else _chosen(SKADIS, open_, seats)
    spots = [plane * Pos(u, v, 0) for u, v in chosen]
    out = _join(_join(shape, [spot * _pad() for spot in spots]), [spot * _hole() for spot in spots], cut=True)
    return _recorded(out, _spec(SKADIS, "seat", plane, chosen, open_, low, high))


# --- on the board ---------------------------------------------------------------


def skadis_hung(part, clip):
    """The part on its board, for an @assembly: (the part, a clip turned tight in each seat, the board).

    `return skadis_hung(use("tool_holder"), use("tool_holder_clip"))`. `part` has its seats from
    skadis_clip_seats and stays where it is, so stand it up first when it prints on its back. The
    clip is counted once for each seat. The board is only shown.
    """
    from .assembly import again, obstacle

    seats = [at * Pos(u, v, 0) for spec, at in placed(part) if spec["kind"] == "seat" for u, v in spec["active"]]
    kept, thickness = next(((at, spec["thickness"]) for spec, at in placed(clip) if spec["kind"] == "clip"), (None, 0))
    if not seats or kept is None:
        raise ValueError("skadis_hung takes a part with seats from skadis_clip_seats, and the clip from skadis_clip")
    clips = [(clip if n == 0 else again(clip)) for n in range(len(seats))]
    turned = [seat * kept.inverse() * one for seat, one in zip(seats, clips)]
    return part, *turned, obstacle(_board(part, thickness), "SKÅDIS pegboard")


def _board(part, thickness):
    """The board behind a part with seats, one slot further than the part on every side."""
    spec, at = next((spec, at) for spec, at in placed(part) if spec["kind"] == "seat")
    low, high = np.array(spec["face"][:2]) - 25, np.array(spec["face"][2:]) + 25
    slots = [Pos(u, v, 0) * _slot(SLOT_WIDTH, SLOT_LENGTH, -1, thickness + 1) for u, v in _lattice(SKADIS, low, high, spec["active"][0]) if (low + 10 < (u, v)).all() and ((u, v) < high - 10).all()]
    sheet = Pos(*(low + high) / 2, thickness / 2) * Box(*(high - low), thickness)
    return at * sheet.cut(*slots)


# --- after the build --------------------------------------------------------------


def findings(shape):
    """Seats the board has no slots for, or that a clip can't be turned in, and a clip standing up to print."""
    from .checks import FAIL, WARN, Finding

    found = []

    def say(severity, message, plain, at):
        found.append(Finding("skadis_seat", severity, message, where=tuple(round(v, 2) for v in at.position), plain=plain))

    walls = []
    for spec, at in placed(shape):
        if spec["kind"] == "clip" and abs((Location((0, 0, 0), tuple(at.orientation)) * Pos(0, 1, 0)).position.Z) < 0.7:
            say(WARN, "This T-clip prints standing up, so its neck is pulled apart between layers and snaps. Lay it on its flat side, the way skadis_clip() returns it.", "The clip prints standing up and will snap. Print it lying flat.", at)
        if spec["board"] != SKADIS["key"] or spec["kind"] == "clip":
            continue
        for wall in walls:  # one board: the same plane, the same way up
            by = wall[0][1].inverse() * at
            if abs(by.position.Z) < 0.1 and max(abs(a) for a in by.orientation) < 0.1:
                wall.append((spec, at, by))
                break
        else:
            walls.append([(spec, at, Location())])
    for wall in walls:
        spots = [((by * Pos(u, v, 0)).position, spec["kind"]) for spec, _, by in wall for u, v in spec["active"]]
        seats = [spot for spot, kind in spots if kind == "seat"]
        if not seats:
            continue
        first, at = seats[0], wall[0][1]

        def off(spot):
            column = (spot.X - first.X) / SKADIS["pitch"][0]
            up = (spot.Y - first.Y - SKADIS["stagger"] * (round(column) % 2)) / SKADIS["pitch"][1]
            return max(abs(column - round(column)) * SKADIS["pitch"][0], abs(up - round(up)) * SKADIS["pitch"][1])

        if lost := [spot for spot, _ in spots if off(spot) > 0.3]:
            say(FAIL, f"{len(lost)} of {len(spots)} SKÅDIS connectors on this back are off the board's grid by up to {max(map(off, lost)):.1f}mm from the first seat, so they meet no slot. Make all seats in one skadis_clip_seats() call, or give a second call a shift that lands on the same slots: columns 20mm apart, 40mm up and down, every other column 20mm higher.",
                "Some of the places that hang on the pegboard miss its slots.", at * Pos(*lost[0]))
        if near := next(((a, b) for n, a in enumerate(seats) for b in seats[:n] if math.dist(tuple(a), tuple(b)) < APART - 0.1), None):
            say(FAIL, f"Two T-clip seats are {math.dist(*map(tuple, near)):.1f}mm apart. Their clips turn in circles of {APART:.1f}mm and hit each other.", "Two clips for the pegboard are so close that they can't turn.", at * Pos(*near[0]))
        if len(spots) < 2:
            say(WARN, "One T-clip lets the part swing round it. Use two seats: a wider or taller back has room for a second, or add a hook with skadis_pegs().", "One clip lets it swing on the pegboard. Two hold it still.", at * Pos(*first))
        for spec, own, _ in wall:
            if spec["kind"] == "seat":
                face = np.array(spec["face"])
                taken = _taken(shape, Plane(own), face[:2], face[2:], DEEP + 0.05)
                if shut := [p for p in spec["active"] if taken(*p)]:
                    say(FAIL, f"Something was added in front of {len(shut)} of {len(spec['active'])} T-clip seats after they were cut. Keep a {APART:.0f}mm circle free for {FRONT:g}mm in front of the back, and call skadis_clip_seats() last.", "A pegboard clip can't be pushed in or turned: the part is in its way.", own * Pos(*shut[0], 0))
    return found


def way_out(shape):
    """What the steps say of a T-clip: the way it comes out to the front, as the build has it, and whether it takes
    pliers to turn. Nothing for any other part."""
    for spec, at in placed(shape):
        if spec["kind"] == "clip":
            return {"turns": [round(v, 5) for v in (at.position - (at * Pos(0, 0, 1)).position)], "pliers": spec["style"] == "flush"}
    return {}

