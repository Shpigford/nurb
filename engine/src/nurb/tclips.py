"""Hanging a part on a SKÅDIS board with T-clips: round seats in its back, and a separate printed clip for each.

The clip goes through the seat and the board's slot with its bar upright, turns 90 degrees, and its bar
then lies across the slot behind the board and clamps the part to it. The lattice, the face and the record
of what went where are pegboards.py's own, so a seat sits on a slot's middle like everything else there.

The sizes are those of the SKÅDIS T-clip system by Line Arc Line (CC BY), so its clips fit these seats
and these clips fit its seats. Both shapes are drawn here from those numbers: see topics/pegboards.md.

Everything is drawn in the seat's frame, pegboards.py's: z = 0 is the part's back, +z goes into the board,
y is up the wall. The front of a seat is at z = -DEEP.
"""

import math

import numpy as np
from build123d import Align, Box, Cone, Cylinder, Location, Plane, Polygon, Pos, Rot, SlotCenterToCenter, extrude

from .pegboards import SKADIS, SKADIS_THICKNESS, SLOT_LENGTH, _chosen, _face, _fits, _join, _lattice, _mm, _recorded, _rows, _shift, _spec, placed
from .registry import reject

SLOT_WIDTH = 5.0
# The seat: a 45 degree cone in the front, a floor the clip pulls against, and a slot through that floor.
DEEP = 5.4
FLOOR = 2.4
CONE = (21.7 / 2, 16.0 / 2)  # its radius at the front, and at the floor
HOLE = (5.2, 15.2)
# The nearest two slots are 28.28 apart, on the diagonal, so what turns on one keeps inside half of that.
APART = math.hypot(20, 20)
KEEP = APART / 2
# The flat a seat takes on the back. A little over KEEP, so two pads side by side join and leave no slit.
FLAT = 14.5
RIM = 1.2
# A back may be this thick: the front of a deeper seat is sunk, and the handle still reaches out of it.
THICKEST = 9.0
# How far in front of the back stays free: a clip goes straight in, and is 19 long.
FRONT = 27.0
# The clip, all of it THICK so it prints flat.
THICK = 4.8
HANDLE = (27.6, 3.2)
BAR = (14.8, 3.5)
TIP = 1.5
TIGHT = 0.1  # shorter than what it holds, so it clamps


def _slot(wide, long, low, high):
    """A slot with round ends, upright, from z = low to z = high."""
    return Pos(0, 0, low) * extrude(Rot(0, 0, 90) * SlotCenterToCenter(long - wide, wide), high - low)


def _pad():
    """What a thin back gets in front of it: 45 degrees all round, so it prints standing too."""
    top = CONE[0] + RIM
    straight = DEEP - (FLAT - top)
    low = (Align.CENTER, Align.CENTER, Align.MIN)
    return Rot(180, 0, 0) * (Cylinder(FLAT, straight, align=low) + Pos(0, 0, straight) * Cone(FLAT, top, DEEP - straight, align=low))


def _hole():
    """What is cut for one seat: the slot, the cone, and whatever a thicker back has in front of them."""
    low = (Align.CENTER, Align.CENTER, Align.MIN)
    cone = Pos(0, 0, -DEEP) * Cone(CONE[0], CONE[1], DEEP - FLOOR, align=low)
    front = Pos(0, 0, -THICKEST - 0.1) * Cylinder(FLAT, THICKEST + 0.1 - DEEP, align=low)
    return _slot(*HOLE, -FLOOR - 0.5, 0.5) + cone + front


# From the seat's frame to the bed: on its side, so its layers run along the neck.
_LAID = Pos(0, 0, THICK / 2) * Rot(90, 0, 0)


def _clip(kind, thickness):
    """One clip on the bed. `_LAID.inverse()` puts it in its seat with its handle and its bar along x: turned,
    the way it holds."""
    t = THICK / 2

    def inside(radius):
        # How long it may be in the round seat, with 0.2 of room at its corners.
        return math.sqrt((radius - 0.2) ** 2 - t**2)

    bar = thickness - TIGHT
    end = bar + BAR[1] + TIP
    half = [(inside(CONE[0]), -DEEP), (inside(CONE[1]), -FLOOR), (t, -FLOOR), (t, bar), (BAR[0] / 2, bar), (BAR[0] / 2, bar + BAR[1]), (BAR[0] / 2 - TIP, end)]
    if kind == "standard":
        under, top = -DEEP - 0.3, -DEEP - 0.3 - HANDLE[1]
        grip = HANDLE[0] / 2
        half = [(grip - 1, top), (grip, top + 1), (grip, under), (half[0][0], under), *half]
    outline = Polygon(*half, *[(-x, z) for x, z in reversed(half)], align=None)
    clip = extrude(Plane.XZ * outline, t, both=True)

    def corner(x, y, cut, low, high):
        """Takes the edge along z at (x, y) off, `cut` along each side."""
        sx, sy = math.copysign(1, x), math.copysign(1, y)
        edge = Polygon((x + sx, y + sy), (x - sx * cut, y + sy), (x - sx * cut, y), (x, y - sy * cut), (x + sx, y - sy * cut), align=None)
        return Pos(0, 0, low) * extrude(edge, high - low, dir=(0, 0, 1))

    # Two opposite corners of the neck turn past the slot's sides. The other two stop it a quarter turn on.
    cuts = [corner(s * t, s * t, 1.9, -FLOOR, bar) for s in (1, -1)]
    # The slot's ends are round, and the bar's are flat.
    cuts += [corner(sx * BAR[0] / 2, sy * t, 2.0, bar, end + 1) for sx in (1, -1) for sy in (1, -1)]
    # Laid down before the cut, whose result has no move of its own left for the record to follow.
    return (_LAID * clip).cut(*[_LAID * cut for cut in cuts]).clean()


def skadis_clip(kind="standard", board_thickness=SKADIS_THICKNESS):
    """One T-clip for a seat from skadis_clip_seats, flat on the bed the way it prints.

    `kind` is "standard", with a handle to turn it by, or "flush", which ends level with the
    seat and is turned with pliers. `board_thickness` is the person's board, best read with
    `measured()`: about 5.2mm painted and 4.8 raw. It sets how tight the clip holds.
    """
    if kind not in ("standard", "flush"):
        raise ValueError(f'kind is "standard" or "flush", not {kind!r}')
    if not 2.0 <= board_thickness <= 10.0:
        reject(f"a {board_thickness:g}mm board is not a SKÅDIS board, which measures 3 to 6mm: measure it", param="board_thickness")
    return _recorded(_clip(kind, board_thickness), dict(board=SKADIS["key"], kind="clip", style=kind, at=_LAID, thickness=float(board_thickness)))


# --- the seats ------------------------------------------------------------------


def _taken(shape, plane, low, high, since):
    """A test of a place on the face: does the part stand in front of a seat there, deeper than `since`?

    What stands there is cut out as a slab and drawn from the front as a picture, two pixels to a mm."""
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
    seen = (np.stack([corners @ across, corners @ up], axis=-1) - low + APART) * 2
    picture = Image.new("1", tuple(int(n) + 2 for n in (high - low + 2 * APART) * 2))
    draw = ImageDraw.Draw(picture)
    for triangle in seen:
        draw.polygon([tuple(corner) for corner in triangle], fill=1, outline=1)
    vs, us = np.nonzero(np.array(picture))
    spots = np.stack([us, vs], axis=-1) / 2 - APART + low
    return lambda u, v: bool((np.hypot(*(spots - (u, v)).T) < KEEP - 0.5).any())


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

