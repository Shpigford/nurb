"""Screw holes cut to the ISO tables, and the support-free counterbore under them.

`hole()` reads a thread size and a kind and returns the cutter, so a part never copies
a number out of a table. The rest of this note is the counterbore it builds on.

A counterbored hole prints mouth toward the bed, because that is where the screw head
comes from. That floats its ceiling: the shelf the head bears on is laid flat over the
open bore, and the smaller hole's first rim is a circle drawn on air. Slicers print it
badly or demand support inside a pocket nobody can clean.

The print-farm fix is sequential bridging, two sacrificial layers between bore and
hole. First a slot the hole's width, bridged chord-to-chord across the bore; then the
same slot turned ninety degrees, bridged across the first; then the round hole starts
over the crossing, ringed by material that bridges the short way at every point. Each
layer spans only what the one before it laid, so the whole stack prints support-free
and the screw never notices: the steps sit above the head's seat and every opening
clears the shaft.
"""

from build123d import Align, Box, Circle, Cone, Cylinder, Pos, RegularPolygon, extrude

# How far the cutter reaches past its own mouth, so a caller seating the mouth flush
# on the part's bottom face never leaves a coplanar-face boolean to the kernel's mood.
LEAD = 1.0

_SEATED = (Align.CENTER, Align.CENTER, Align.MIN)


def counterbore(hole_dia, head_dia, head_depth, depth, layer=1.0):
    """The negative space of a counterbored hole whose ceiling prints without support.

    Returns a cutter to subtract: mouth centred at the origin opening downward, hole
    rising up +z, which is a counterbore printed the way one is used, head toward the
    bed. `hole_dia` is the shaft's hole, `head_dia` and `head_depth` the head's pocket,
    `depth` the full reach of the hole from the mouth. Position it at the part's bottom
    face; the mouth runs 1mm long so a flush seat still cuts clean, and `depth` can
    be generous for a through hole, the excess sticks out the top harmlessly.

    Between pocket and hole sit two bridge steps, each `layer` tall: a slot across the
    bore, then the same slot turned ninety degrees across the first. Anything at or
    above the printed layer height bridges; the default is 1mm, exactly the printer's
    min_wall, so the sacrificial laminae between the steps never read as thin walls to
    the checker. Shrink it only when depth is tight, and expect min_wall to notice.
    """
    if hole_dia <= 0 or head_dia <= 0 or head_depth <= 0 or layer <= 0:
        raise ValueError("counterbore() needs positive dimensions throughout")
    if head_dia <= hole_dia:
        raise ValueError(
            f"a counterbore needs a head pocket wider than its hole, got head_dia "
            f"{head_dia:g} against hole_dia {hole_dia:g}. For a plain hole, cut a Cylinder."
        )
    if depth < head_depth + 2 * layer + 1e-9:
        raise ValueError(
            f"depth {depth:g} leaves no hole above the pocket: the head takes "
            f"{head_depth:g} and the two bridge steps take {2 * layer:g}"
        )
    return _stepped(Circle(head_dia / 2), hole_dia, head_depth, depth, layer)


def _stepped(section, hole_dia, pocket_depth, depth, layer):
    """A pocket of `section`'s shape at the mouth, two bridge steps, then the shaft."""
    pocket = Pos(0, 0, -LEAD) * extrude(section, pocket_depth + LEAD)
    width = max(section.bounding_box().size.X, section.bounding_box().size.Y)
    # The steps stay inside the pocket's outline: a slot cut square would notch the wall.
    inside = Pos(0, 0, pocket_depth) * extrude(section, 2 * layer)
    first = Pos(0, 0, pocket_depth) * Box(width, hole_dia, layer, align=_SEATED) & inside
    second = Pos(0, 0, pocket_depth + layer) * Box(hole_dia, width, layer, align=_SEATED) & inside
    shaft = Pos(0, 0, -LEAD) * Cylinder(hole_dia / 2, depth + LEAD, align=_SEATED)
    return pocket + first + second + shaft


# ISO 273 medium clearance, ISO 4762 socket head diameter and height, ISO 10642
# countersunk head diameter (ISO 7046 below M3), ISO 4032 hex nut across flats, across
# corners and thickness. In mm. The doctrine prints this table and a test holds the
# two together.
FASTENERS = {
    "M2": dict(clearance=2.4, head_dia=3.8, head_height=2.0, flat_head_dia=3.8, nut_flats=4.0, nut_corners=4.4, nut_height=1.6),
    "M2.5": dict(clearance=2.9, head_dia=4.5, head_height=2.5, flat_head_dia=4.7, nut_flats=5.0, nut_corners=5.5, nut_height=2.0),
    "M3": dict(clearance=3.4, head_dia=5.5, head_height=3.0, flat_head_dia=6.72, nut_flats=5.5, nut_corners=6.1, nut_height=2.4),
    "M4": dict(clearance=4.5, head_dia=7.0, head_height=4.0, flat_head_dia=8.96, nut_flats=7.0, nut_corners=7.7, nut_height=3.2),
    "M5": dict(clearance=5.5, head_dia=8.5, head_height=5.0, flat_head_dia=11.2, nut_flats=8.0, nut_corners=8.8, nut_height=4.7),
    "M6": dict(clearance=6.6, head_dia=10.0, head_height=6.0, flat_head_dia=13.44, nut_flats=10.0, nut_corners=11.1, nut_height=5.2),
    "M8": dict(clearance=9.0, head_dia=13.0, head_height=8.0, flat_head_dia=17.92, nut_flats=13.0, nut_corners=14.4, nut_height=6.8),
}

# A heat-set insert's hole is set by whoever made the insert, not by a standard: these
# are a common starting point for the short style, and the bag in the drawer outranks them.
INSERT_HOLES = {"M2": 3.2, "M2.5": 3.6, "M3": 4.0, "M4": 5.6, "M5": 6.4, "M6": 8.0, "M8": 10.0}

# Slack a printed pocket needs around hardware: head and cone diameter, nut across flats,
# and depth so the head or nut sits just under flush.
HEAD_SLACK = 0.4
NUT_SLACK = 0.2
DEPTH_SLACK = 0.2

KINDS = ("clearance", "counterbore", "countersink", "nut", "insert")


def hole(size, depth, kind="clearance", insert_dia=None):
    """A screw hole cut to the ISO tables: clearance, counterbore, countersink, nut or insert.

    Returns a cutter to subtract, the same way up as `counterbore`: mouth centred at the
    origin, hole rising up +z, so it seats on a bottom face as it is. For a top face,
    flip it: `Pos(x, y, top) * Rot(180, 0, 0) * hole("M3", 8)`. `depth` is the reach
    from the mouth; a generous one makes a through hole. Every kind uses the medium
    clearance column.

    - "clearance": a plain hole the screw passes through.
    - "counterbore": a socket head pocket, bridged so its ceiling prints without support.
    - "countersink": a 90 degree cone for a flat head screw.
    - "nut": a hex pocket for a nut, sized across the flats so the nut goes in, with the
      same bridge steps as a counterbore and the clearance hole above.
    - "insert": a blind pocket for a heat-set insert, `depth` deep. Insert holes differ
      by maker, so pass the one on the bag as `insert_dia`.

    It never cuts a thread: a printed thread under M5 strips, and a nut or an insert is
    the answer.
    """
    key = str(size).strip().upper()
    if key not in FASTENERS:
        raise ValueError(
            f"hole() has no size {size!r}. It knows {', '.join(FASTENERS)}, written like \"M3\"."
        )
    if kind in ("thread", "threaded", "tapped", "tap"):
        raise ValueError(
            "hole() never models a thread: a printed thread under M5 strips the first time it is "
            'torqued. Use kind="nut" for a nut pocket or kind="insert" for a heat-set insert.'
        )
    if kind not in KINDS:
        raise ValueError(f"hole() has no kind {kind!r}. Pick one of: {', '.join(KINDS)}.")
    if depth <= 0:
        raise ValueError(f"hole() needs a positive depth, got {depth:g}")
    if insert_dia is not None and kind != "insert":
        raise ValueError('insert_dia only sizes kind="insert"')
    t = FASTENERS[key]
    shaft_dia = t["clearance"]
    if kind == "clearance":
        return Pos(0, 0, -LEAD) * Cylinder(shaft_dia / 2, depth + LEAD, align=_SEATED)
    if kind == "insert":
        dia = INSERT_HOLES[key] if insert_dia is None else insert_dia
        if dia <= 0:
            raise ValueError(f"insert_dia must be positive, got {dia:g}")
        return Pos(0, 0, -LEAD) * Cylinder(dia / 2, depth + LEAD, align=_SEATED)
    if kind == "counterbore":
        return counterbore(
            shaft_dia, t["head_dia"] + HEAD_SLACK, t["head_height"] + DEPTH_SLACK, depth
        )
    if kind == "countersink":
        mouth = t["flat_head_dia"] + HEAD_SLACK
        cone_height = (mouth - shaft_dia) / 2
        if depth < cone_height:
            raise ValueError(
                f"depth {depth:g} is shallower than the {key} countersink, which takes {cone_height:g}"
            )
        lead = Pos(0, 0, -LEAD) * Cylinder(mouth / 2, LEAD, align=_SEATED)
        cone = Cone(mouth / 2, shaft_dia / 2, cone_height, align=_SEATED)
        shaft = Pos(0, 0, -LEAD) * Cylinder(shaft_dia / 2, depth + LEAD, align=_SEATED)
        return lead + cone + shaft
    # A nut sized on its across-corners number as a hexagon's corner-to-corner would be
    # narrower than the nut across its flats, so the hexagon is sized on the flats.
    pocket_depth = t["nut_height"] + DEPTH_SLACK
    if depth < pocket_depth + 2 + 1e-9:
        raise ValueError(
            f"depth {depth:g} leaves no hole above the {key} nut: the nut takes "
            f"{pocket_depth:g} and the two bridge steps take 2"
        )
    hexagon = RegularPolygon((t["nut_flats"] + NUT_SLACK) / 2, 6, major_radius=False, rotation=30)
    return _stepped(hexagon, shaft_dia, pocket_depth, depth, 1.0)
