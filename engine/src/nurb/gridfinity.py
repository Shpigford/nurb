"""Gridfinity: the bin and the baseplate it locks into, to the published profile.

Gridfinity is Zack Freedman's open storage grid: a 42mm square cell, heights in 7mm
units, and a stepped 45 degree foot under every bin that drops into a matching socket
in a baseplate. A bin made from these numbers fits the millions already printed, and a
bin made from numbers that look about right rattles or jams. So every size here is
copied from the reference implementation, gridfinity-rebuilt-openscad
(github.com/kennetek/gridfinity-rebuilt-openscad, src/core/standard.scad and
src/core/gridfinity-baseplate.scad), which follows gridfinity.xyz/specification.
Do not tune them.
"""

import contextvars

from build123d import TOLERANCE, Align, Box, Pos, RectangleRounded, Rot, extrude, loft

from .magnets import magnet
from .registry import reject

PITCH = 42.0  # GRID_DIMENSIONS_MM
UNIT = 7.0  # height unit: a bin's height is a whole number of these
GAP = 0.5  # a bin is 41.5 per cell, BASE_TOP_DIMENSIONS, so neighbours clear
BIN_RADIUS = 7.5 / 2  # BASE_TOP_RADIUS
BASE_HEIGHT = 7.0  # the foot and the bridge tying the feet together
# BASE_PROFILE, from the bottom: 0.8 up and out at 45 degrees, 1.8 straight up, 2.15 at 45.
FOOT = (0.8, 1.8, 2.15)
# The reference's d_wall is 0.95, its minimum. Only the outside mates, so the wall here is
# 1.2, three lines from a 0.4 nozzle, where 0.95 is under what most printers lay down well.
WALL = 1.2
# STACKING_LIP_LINE, from the inner tip: 0.7 at 45, 1.8 up, 1.9 at 45. The next bin's foot sits in it.
LIP = (0.7, 1.8, 1.9)
LIP_SUPPORT = 1.2  # STACKING_LIP_SUPPORT_HEIGHT, so the tip is not a knife edge
LIP_TOP = 0.6  # STACKING_LIP_FILLET_RADIUS: the top is flattened this much rather than sharp
# The baseplate socket, _BASEPLATE_PROFILE, from the top: 2.15 at 45, 1.8 down, 0.7 at 45,
# then straight down to BASEPLATE_HEIGHT, so a foot touches the bands and never the floor.
SOCKET = (2.15, 1.8, 0.7)
PLATE_HEIGHT = 5.0  # BASEPLATE_HEIGHT
PLATE_RADIUS = 8.0 / 2  # BASEPLATE_OUTER_DIAMETER
# Magnets: 6mm x 2mm (gridfinity.xyz), in holes 6.5 across (MAGNET_HOLE_RADIUS), 8mm in from
# each side of a cell (d_hole_from_side), four to a cell so a bin holds in any rotation.
MAGNET = "6x2"
MAGNET_SLACK = 6.5 - 6.0
MAGNET_INSET = 8.0
# Under a baseplate's magnets: an embedded one's 0.6 cover and 2.2 cavity, with 0.8 below.
PLATE_FLOOR = 3.6

MAGNET_METHODS = ("press", "embed")

# The spec regions the helpers made while a part builds, as (low, high) corners: the
# viewer shows the grid under such a part, and the checks leave these regions alone.
USED = contextvars.ContextVar("nurb_gridfinity", default=None)


def _mark(low, high):
    used = USED.get()
    if used is not None:
        used.append((tuple(low), tuple(high)))
    return low, high


def moved_along(shapes):
    """Mark the regions of bins and plates again where these pieces of one print stand now."""
    for shape in shapes:
        where = getattr(shape, "location", None)
        for low, high in getattr(shape, "_nurb_spec", ()):
            corners = [(where * Pos(x, y, z)).position for x in (low[0], high[0]) for y in (low[1], high[1]) for z in (low[2], high[2])]
            _mark(*(tuple(pick(getattr(c, axis) for c in corners) for axis in "XYZ") for pick in (min, max)))


def inside(point, zones):
    """True when `point` lies in one of the spec regions."""
    return any(all(lo - 0.01 <= v <= hi + 0.01 for lo, v, hi in zip(low, point, high)) for low, high in zones)


def covers(box, zones):
    """True when one spec region contains the entire bounding box."""
    return any(
        all(lo - TOLERANCE <= a and b <= hi + TOLERANCE for lo, a, b, hi in zip(low, box.min, box.max, high))
        for low, high in zones
    )


def without(shape, zones):
    """`shape` with the spec regions cut away, or None when nothing is left."""
    for low, high in zones:
        size = [hi - lo for lo, hi in zip(low, high)]
        shape = shape - Pos(*low) * Box(*size, align=(Align.MIN, Align.MIN, Align.MIN))
    return shape if shape.volume > 1e-3 else None


def _whole(name, value, least=1):
    if value != int(value) or value < least:
        reject(f"{name} must be a whole number of {least} or more, got {value:g}", param=name)
    return int(value)


def _rings(sections):
    return loft([Pos(0, 0, z) * RectangleRounded(x, y, r) for z, x, y, r in sections], ruled=True)


def _foot():
    """One cell's foot, its bottom at z=0, up to the top of the profile."""
    top = PITCH - GAP
    out = sum(FOOT[i] for i in (0, 2))  # 2.95 in from the top's edge at the bottom
    z1, z2 = FOOT[0], FOOT[0] + FOOT[1]
    z3 = z2 + FOOT[2]
    return _rings(
        [
            (0.0, top - 2 * out, top - 2 * out, BIN_RADIUS - out),
            (z1, top - 2 * FOOT[2], top - 2 * FOOT[2], BIN_RADIUS - FOOT[2]),
            (z2, top - 2 * FOOT[2], top - 2 * FOOT[2], BIN_RADIUS - FOOT[2]),
            (z3, top, top, BIN_RADIUS),
        ]
    )


def _cells(grid_x, grid_y):
    for i in range(grid_x):
        for j in range(grid_y):
            yield (i - (grid_x - 1) / 2) * PITCH, (j - (grid_y - 1) / 2) * PITCH


def _magnet_spots(grid_x, grid_y):
    d = PITCH / 2 - MAGNET_INSET
    for x, y in _cells(grid_x, grid_y):
        for sx in (-1, 1):
            for sy in (-1, 1):
                yield x + sx * d, y + sy * d


def _magnet_method(magnets):
    if magnets in (None, False, "none"):
        return None
    if magnets not in MAGNET_METHODS:
        raise ValueError(f'magnets must be None, "press" or "embed", not {magnets!r}')
    return magnets


def gridfinity_bin(grid_x=1, grid_y=1, height_units=3, lip=True, hollow=True, magnets=None):
    """A gridfinity bin `grid_x` by `grid_y` cells, standing on the bed, centred on the origin.

    `height_units` counts 7mm units from the bed to the top of the wall, so 3 is 21mm and
    6 is 42mm; the stacking lip, on by default, rises 4.4mm above that so another bin
    stacks on top. Each cell has the spec foot that seats in any gridfinity baseplate.
    `hollow=False` leaves it solid above the floor, for cutting a tool's pocket into.
    `magnets` puts a 6x2mm magnet in each corner of every cell's foot through `magnet()`,
    so they show in the part's hardware list: "press" for pockets open on the bottom,
    glued in after the print, or "embed" for cavities the print closes over.
    """
    grid_x, grid_y = _whole("grid_x", grid_x), _whole("grid_y", grid_y)
    height_units = _whole("height_units", height_units, least=2)
    method = _magnet_method(magnets)
    width, depth = grid_x * PITCH - GAP, grid_y * PITCH - GAP
    top = height_units * UNIT
    lip_height = sum(LIP) - LIP_TOP if lip else 0.0
    corner = (width / 2, depth / 2)
    # The foot's 45 degree bands meet the bed and its corners are small by design.
    spec = [_mark((-corner[0], -corner[1], 0.0), (corner[0], corner[1], sum(FOOT)))]
    body = Pos(0, 0, sum(FOOT)) * extrude(
        RectangleRounded(width, depth, BIN_RADIUS), top + lip_height - sum(FOOT)
    )
    foot = _foot()
    body += [Pos(x, y, 0) * foot for x, y in _cells(grid_x, grid_y)]
    if hollow:
        inner = (width - 2 * WALL, depth - 2 * WALL, BIN_RADIUS - WALL)
        floor = BASE_HEIGHT
        if lip:
            # The lip is a socket like the baseplate's, its tip LIP_SUPPORT above where it
            # leaves the wall at 45 degrees, so the pocket narrows to the tip and opens again.
            tip = sum(LIP[i] for i in (0, 2))  # 2.6 in from the outside
            band = LIP[2]
            lean = tip - WALL
            rim = top + lip_height
            # The lip narrows to a 0.6mm rim by design, where the next bin's foot sits.
            spec.append(_mark((-corner[0], -corner[1], top - LIP_SUPPORT - lean), (corner[0], corner[1], rim)))
            sections = [
                (floor, *inner),
                (top - LIP_SUPPORT - lean, *inner),
                (top - LIP_SUPPORT, width - 2 * tip, depth - 2 * tip, BIN_RADIUS - tip),
                (top, width - 2 * tip, depth - 2 * tip, BIN_RADIUS - tip),
                (top + LIP[0], width - 2 * band, depth - 2 * band, BIN_RADIUS - band),
                (top + LIP[0] + LIP[1], width - 2 * band, depth - 2 * band, BIN_RADIUS - band),
                (rim + 0.01, width - 2 * LIP_TOP + 0.02, depth - 2 * LIP_TOP + 0.02, BIN_RADIUS - LIP_TOP),
            ]
            body -= _rings(sections)
        else:
            body -= Pos(0, 0, floor) * extrude(RectangleRounded(*inner), top - floor + 1)
    if method:
        body = body.cut(*[magnet((x, y, 0), MAGNET, method=method, slack=MAGNET_SLACK) for x, y in _magnet_spots(grid_x, grid_y)])
    body._nurb_spec = spec
    return body


def gridfinity_baseplate(grid_x=1, grid_y=1, magnets=None):
    """A gridfinity baseplate `grid_x` by `grid_y` sockets, on the bed, centred on the origin.

    Without magnets it is the open frame: the socket's bands and nothing under them, 5mm
    tall. With `magnets` ("press" or "embed") it gains a 3.6mm floor carrying a 6x2mm magnet
    under each corner of every bin, recorded with `magnet()` like any other.
    """
    grid_x, grid_y = _whole("grid_x", grid_x), _whole("grid_y", grid_y)
    method = _magnet_method(magnets)
    floor = PLATE_FLOOR if method else 0.0
    height = floor + PLATE_HEIGHT
    # The socket's walls rise to knife edges between cells, as the spec draws them.
    spec = _mark((-grid_x * PITCH / 2, -grid_y * PITCH / 2, floor), (grid_x * PITCH / 2, grid_y * PITCH / 2, height))
    plate = extrude(RectangleRounded(grid_x * PITCH, grid_y * PITCH, PLATE_RADIUS), height)
    a, b, c = SOCKET
    sections = [
        (height + 0.01, PITCH, PITCH, PLATE_RADIUS),
        (height - a, PITCH - 2 * a, PITCH - 2 * a, PLATE_RADIUS - a),
        (height - a - b, PITCH - 2 * a, PITCH - 2 * a, PLATE_RADIUS - a),
        (height - a - b - c, PITCH - 2 * (a + c), PITCH - 2 * (a + c), PLATE_RADIUS - a - c),
        (floor - (0 if method else 0.01), PITCH - 2 * (a + c), PITCH - 2 * (a + c), PLATE_RADIUS - a - c),
    ]
    socket = _rings(sections[::-1])
    cutters = [Pos(x, y, 0) * socket for x, y in _cells(grid_x, grid_y)]
    if method:
        cutters += [
            magnet(Pos(x, y, floor) * Rot(180, 0, 0), MAGNET, method=method, slack=MAGNET_SLACK)
            for x, y in _magnet_spots(grid_x, grid_y)
        ]
    plate = plate.cut(*cutters)
    plate._nurb_spec = [spec]
    return plate
