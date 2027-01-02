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

import contextvars
import math
import re

from build123d import Align, Box, Circle, Cone, Cylinder, Pos, RegularPolygon, Vector, extrude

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

# A hot insert pushes plastic up, and in a straight hole that sets as a ridge that holds the
# mating part off. The mouth is countersunk this far past the insert all round to take it, at
# 45 degrees so it prints whichever way the hole points. A starting point, not a standard.
INSERT_RELIEF = 0.5

KINDS = ("clearance", "counterbore", "countersink", "nut", "insert")

# A self-tapping screw cuts its own thread in a hole a little under its size. Printed
# plastic is softer than the moulded plastic the screw makers' tables are for, and a
# printed hole comes out small, so these are a starting point rather than a standard.
PILOT_HOLES = {"M2": 1.7, "M2.5": 2.2, "M3": 2.6, "M4": 3.5, "M5": 4.4, "M6": 5.3, "M8": 7.1}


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
    - "insert": a blind pocket for a heat-set insert, `depth` deep, its mouth countersunk
      for the plastic the hot insert pushes up. Insert holes differ by maker, so pass the
      one on the bag as `insert_dia`.
    - "self-tap": a pilot hole a self-tapping screw cuts its own thread in. Good for a
      circuit board that comes off rarely; an insert holds up to being undone often.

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
    if kind not in (*KINDS, "self-tap"):
        raise ValueError(f"hole() has no kind {kind!r}. Pick one of: {', '.join(KINDS)}, self-tap.")
    if depth <= 0:
        raise ValueError(f"hole() needs a positive depth, got {depth:g}")
    if insert_dia is not None and kind != "insert":
        raise ValueError('insert_dia only sizes kind="insert"')
    t = FASTENERS[key]
    shaft_dia = t["clearance"]
    if kind == "clearance":
        return Pos(0, 0, -LEAD) * Cylinder(shaft_dia / 2, depth + LEAD, align=_SEATED)
    if kind == "self-tap":
        return Pos(0, 0, -LEAD) * Cylinder(PILOT_HOLES[key] / 2, depth + LEAD, align=_SEATED)
    if kind == "insert":
        dia = INSERT_HOLES[key] if insert_dia is None else insert_dia
        if dia <= 0:
            raise ValueError(f"insert_dia must be positive, got {dia:g}")
        bore = Pos(0, 0, -LEAD) * Cylinder(dia / 2, depth + LEAD, align=_SEATED)
        return bore + _flare(_insert_od(INSERTS[key]["od"], dia) + 2 * INSERT_RELIEF, dia)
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
        shaft = Pos(0, 0, -LEAD) * Cylinder(shaft_dia / 2, depth + LEAD, align=_SEATED)
        return _flare(mouth, shaft_dia) + shaft
    # A nut sized on its across-corners number as a hexagon's corner-to-corner would be
    # narrower than the nut across its flats, so the hexagon is sized on the flats.
    pocket_depth = t["nut_height"] + DEPTH_SLACK
    if depth < pocket_depth + 2 + 1e-9:
        raise ValueError(
            f"depth {depth:g} leaves no hole above the {key} nut: the nut takes "
            f"{pocket_depth:g} and the two bridge steps take 2"
        )
    hexagon = nut_hexagon(key, NUT_SLACK)
    return _stepped(hexagon, shaft_dia, pocket_depth, depth, 1.0)


def _flare(mouth, dia):
    """A 45 degree cone from `mouth` across at the face down to `dia`, led past the face."""
    lead = Pos(0, 0, -LEAD) * Cylinder(mouth / 2, LEAD, align=_SEATED)
    return lead + Cone(mouth / 2, dia / 2, (mouth - dia) / 2, align=_SEATED)


def _insert_od(od, dia):
    """An insert's outside diameter, never less than its hole leaves it to bite."""
    return max(od, dia + 0.4)


# A heat-set insert's length and outside diameter, a common short style per thread.
# Like INSERT_HOLES, a starting point: the person's own bag outranks it.
INSERTS = {
    "M2": dict(length=4.0, od=3.6),
    "M2.5": dict(length=5.7, od=4.2),
    "M3": dict(length=5.7, od=4.6),
    "M4": dict(length=8.1, od=6.2),
    "M5": dict(length=9.5, od=7.0),
    "M6": dict(length=12.7, od=8.6),
    "M8": dict(length=12.7, od=10.6),
}

# Hex key across flats for a socket head, ISO 4762, so a drawn screw reads as one.
_SOCKET_KEY = {"M2": 1.5, "M2.5": 2.0, "M3": 2.5, "M4": 3.0, "M5": 4.0, "M6": 5.0, "M8": 6.0}

# The hardware fasten() placed during the build running now: (spec, Location) pairs.
# builder.build opens it, so a nested part build in an assembly keeps its own.
HARDWARE = contextvars.ContextVar("nurb_hardware", default=None)


def fasten(at, size, kind="insert", depth=None, screw=None, insert_dia=None, insert_length=None, embed=False, side_entry=None):
    """Cut a hole for a fastener at `at`, and record the hardware that goes in it.

    `at` is where the hole's mouth sits and which way it goes in, like
    `Pos(x, y, top) * Rot(180, 0, 0)`; a bare point means straight up from below.
    Returns the placed cutter to subtract. The hardware is drawn in the viewer and
    counted in the part's hardware list, so the person knows what to buy.

    - "insert": a heat-set insert pocket, the insert's length plus 1mm deep unless
      `depth` says, its mouth countersunk for the plastic pushed up. It is sized
      by the insert saved in Settings for that thread, else a common one; pass
      `insert_dia` (the hole) and `insert_length` to override both.
    - "clearance", "counterbore", "countersink": the screw's side. `depth` is the
      hole's reach and `screw` is the screw's length, under the head for a socket head
      and overall for a flat head, as it is sold.
    - "nut": a nut pocket and the clearance hole past it, `depth` deep. With `embed=True`
      the nut is closed in instead: its pocket sits 0.6mm under the face, the print
      pauses to drop it in and closes over it, and the screw comes in through the hole
      in that cover. It has to face straight up or down; the 3MF carries the pause.

      For an M3 nut, side_entry is the distance in mm from the screw axis to
      the open edge along local -Y. The screw points up from the bed. Slide the
      nut in after printing and hold it against the stop while starting the screw.

    A hole that runs sideways stays round up to 16mm and gets a low roof past that.

    Place it in the frame of the part being returned. The hardware follows a move of
    the whole part, in the part or in an assembly, but not one made of a piece before
    it is joined, and not a mirror(): mirror the part's source instead.
    """
    at = _placed(at, "fasten()")
    key = str(size).strip().upper()
    if key not in FASTENERS:
        raise ValueError(
            f"fasten() has no size {size!r}. It knows {', '.join(FASTENERS)}, written like \"M3\"."
        )
    screws = ("clearance", "counterbore", "countersink")
    if kind not in KINDS:
        raise ValueError(f"fasten() has no kind {kind!r}. Pick one of: {', '.join(KINDS)}.")
    if kind != "insert" and (insert_dia is not None or insert_length is not None):
        raise ValueError('insert_dia and insert_length only size kind="insert"')
    if side_entry is not None and (kind != "nut" or embed):
        raise ValueError('Use side_entry with kind="nut" and leave out embed=True.')
    if embed and kind != "nut":
        raise ValueError('embed=True closes a nut into the print; for a magnet or a weight use magnet(method="embed") or weight()')
    if kind in screws and (screw is None or screw <= 0):
        raise ValueError(
            f'fasten(kind="{kind}") needs screw=<length in mm>: the screw that goes in, '
            "measured under the head for a socket head and overall for a flat head"
        )
    if kind not in screws and screw is not None:
        raise ValueError(f'screw= is the screw in a screw hole; kind="{kind}" holds {"an insert" if kind == "insert" else "a nut"}, not a screw')
    if kind == "insert":
        stock = insert_stock(key) if insert_dia is None and insert_length is None else insert_stock(key, saved=False)
        length = float(insert_length if insert_length is not None else stock["length"])
        dia = float(insert_dia if insert_dia is not None else stock["hole"])
        od = _insert_od(stock["od"], dia)
        depth = length + 1.0 if depth is None else depth
        if depth < length:
            raise ValueError(f"depth {depth:g} is shorter than the {length:g}mm insert it holds")
        spec = dict(kind="insert", size=key, length=round(length, 2), od=round(od, 2), depth=float(depth))
    elif depth is None:
        raise ValueError(f'fasten(kind="{kind}") needs depth=<mm>, how far the hole reaches from its mouth')
    elif kind == "nut":
        spec = dict(kind="nut", size=key)
    else:
        spec = dict(kind="screw", size=key, length=float(screw), head="flat" if kind == "countersink" else "socket", seat=kind)

    up = _local_up(at)
    sideways = abs(up[2]) < 0.3 and kind in ("insert", "clearance")
    if kind == "insert":
        bore = _bore(dia, depth, up) if sideways else Pos(0, 0, -LEAD) * Cylinder(dia / 2, depth + LEAD, align=_SEATED)
        cutter = bore + _flare(od + 2 * INSERT_RELIEF, dia)
    elif kind == "clearance" and sideways:
        cutter = _bore(FASTENERS[key]["clearance"], depth, up)
    elif side_entry is not None:
        from .side_nut import cutter as side_cutter

        cutter = side_cutter(spec, depth, side_entry, up)
    elif embed:
        from .magnets import COVER, EMBED_SLACK, cavity, embedded

        pocket = FASTENERS[key]["nut_height"] + DEPTH_SLACK
        if depth < COVER + pocket:
            raise ValueError(f"depth {depth:g} cannot hold an embedded {key} nut: it needs {COVER + pocket:g}mm, cover and nut")
        embedded(spec, up, COVER, EMBED_SLACK, pocket, 'Leave out embed=True for a nut that slides in from the face.')
        clearance = FASTENERS[key]["clearance"]
        cutter = Pos(0, 0, -LEAD) * Cylinder(clearance / 2, depth + LEAD, align=_SEATED) + cavity(spec)
    else:
        cutter = hole(key, depth, kind)
    placed = HARDWARE.get()
    if placed is not None:
        placed.append((spec, at))
    return at * cutter


def insert_stock(key, saved=True):
    """The insert for a thread: the one the person saved in Settings, else a common one."""
    from .workshop import saved_insert

    mine = saved_insert(key) if saved else None
    return mine or {"length": INSERTS[key]["length"], "od": INSERTS[key]["od"], "hole": INSERT_HOLES[key]}


def _placed(at, who):
    """Where something goes in, from what a design said: a Location, or a bare point."""
    from build123d import Location

    if isinstance(at, Location):
        return at
    try:
        point = [] if isinstance(at, str) else [float(v) for v in at]
    except (TypeError, ValueError):
        point = []
    if len(point) not in (2, 3):
        raise ValueError(
            f"{who} needs where it goes first, then the rest: a point like (x, y, z), or Pos(x, y, top) * Rot(180, 0, 0) for one that goes down "
            f"into a top face. It got {type(at).__name__} {str(at)[:60]!r} there"
        )
    return Pos(*point)


def _local_up(at):
    """World +z, the way the print grows, seen in the hole's own frame."""
    inv = at.inverse()
    v = (inv * Pos(0, 0, 1)).position - (inv * Pos(0, 0, 0)).position
    return (v.X, v.Y, v.Z)


# A sideways hole up to this wide is cut round: printed coupons showed round holes to 16mm
# as clean as any roofed one, and a roof there is only a visible point.
ROUND_UP_TO = 16.0
# Past that the crown gets a low roof, its chords rising this many degrees from horizontal.
# It peaks 0.15r above the circle where the old 45 degree teardrop peaked at 0.41r.
ROOF_SLOPE = 30.0


def teardrop(r, up=(0, 1)):
    """A circle of radius `r`, with a low roof pointing at `up` once it is wider than
    ROUND_UP_TO. The chords are tangent to the circle, so the bore stays round."""
    import math

    from build123d import Polygon

    if 2 * r <= ROUND_UP_TO:
        return Circle(r)
    a = math.atan2(up[1], up[0])
    t = math.radians(ROOF_SLOPE)
    peak = r / math.cos(t)
    tip = (peak * math.cos(a), peak * math.sin(a))
    side = [(r * math.cos(a + s), r * math.sin(a + s)) for s in (-t, t)]
    return Circle(r) + Polygon((0, 0), side[0], tip, side[1], align=None)


def _bore(dia, depth, up):
    """A round hole along +z, with a low roof toward `up` when it is big."""
    return Pos(0, 0, -LEAD) * extrude(teardrop(dia / 2, up), depth + LEAD)


def nut_hexagon(size, slack):
    """A nut's outline, sized on its flats plus `slack` so the nut goes in."""
    return RegularPolygon((FASTENERS[size]["nut_flats"] + slack) / 2, 6, major_radius=False, rotation=30)


def hardware_solid(spec):
    """The hardware itself as a solid, in the frame of the hole it sits in."""
    if spec["kind"] in ("magnet", "weight", "nfc_tag"):
        from .magnets import magnet_solid

        return magnet_solid(spec)
    if spec["kind"] == "bumper":
        from .feet import bumper_solid

        return bumper_solid(spec)
    if spec["kind"] == "zip_tie":
        from .ties import tie_solid

        return tie_solid(spec)
    if spec["kind"] == "board":
        from .boards import board_solid

        return board_solid(spec)
    if spec["kind"] in ("wall_screw", "strip"):
        from .mounts import mount_solid

        return mount_solid(spec)
    if spec["kind"] == "oring":
        from .orings import oring_solid

        return oring_solid(spec)
    if spec["kind"] in ("bearing", "pin"):
        from .bearings import solid

        return solid(spec)
    if spec["kind"] in ("lamp_socket", "bulb", "lamp_puck"):
        from .lamps import bulb_solid, puck_solid, socket_solid

        return {"lamp_socket": socket_solid, "bulb": bulb_solid, "lamp_puck": puck_solid}[spec["kind"]](spec)
    t = FASTENERS[spec["size"]]
    nominal = float(spec["size"][1:])
    if spec["kind"] == "insert":
        length, od = spec["length"], spec["od"]
        return Cylinder(od / 2, length, align=_SEATED) - Cylinder(nominal * 0.42, length, align=_SEATED)
    if spec["kind"] == "nut":
        hexagon = RegularPolygon(t["nut_flats"] / 2, 6, major_radius=False, rotation=30)
        nut = extrude(hexagon, t["nut_height"]) - Cylinder(nominal * 0.42, t["nut_height"], align=_SEATED)
        # A closed or side-fed pocket leaves material between the face and nut.
        return Pos(0, 0, spec["cover"] + DEPTH_SLACK / 2) * nut if "cover" in spec else nut
    length = spec["length"]
    if spec["head"] == "flat":
        head = t["flat_head_dia"]
        cone = (head - nominal) / 2
        body = Cone(head / 2, nominal / 2, cone, align=_SEATED) + Pos(0, 0, cone) * Cylinder(
            nominal / 2, max(length - cone, 0.1), align=_SEATED
        )
        top = 0.0
    else:
        h = t["head_height"]
        # A screw in a plain hole stands on the surface; one in a counterbore sits in it.
        top = -h if spec.get("seat") == "clearance" else 0.0
        body = Pos(0, 0, top) * Cylinder(t["head_dia"] / 2, h, align=_SEATED) + Pos(0, 0, top + h) * Cylinder(
            nominal / 2, length, align=_SEATED
        )
    socket = RegularPolygon(_SOCKET_KEY[spec["size"]] / 2, 6, major_radius=False)
    return body - Pos(0, 0, top - LEAD) * extrude(socket, LEAD + nominal * 0.5)


def hardware_name(spec):
    """What the hardware is called in a list, built from its numbers so names never drift."""
    size = spec["size"]
    if spec["kind"] in ("magnet", "weight", "nfc_tag"):
        from .magnets import magnet_name

        return magnet_name(size, "NFC tag" if spec["kind"] == "nfc_tag" else spec["kind"])
    if spec["kind"] == "bumper":
        from .feet import bumper_name

        return bumper_name(size)
    if spec["kind"] == "zip_tie":
        from .ties import tie_name

        return tie_name(size)
    if spec["kind"] == "board":
        from .boards import BOARDS

        return BOARDS[size]["name"]
    if spec["kind"] in ("wall_screw", "strip"):
        from .mounts import mount_name

        return mount_name(spec)
    if spec["kind"] == "oring":
        from .orings import oring_name

        return oring_name(size)
    if spec["kind"] == "bearing":
        from .bearings import bearing_name

        return bearing_name(spec)
    if spec["kind"] == "pin":
        from .bearings import pin_name

        return pin_name(spec)
    if spec["kind"] in ("lamp_socket", "bulb", "lamp_puck"):
        from .lamps import lamp_name

        return lamp_name(spec)
    if spec["kind"] == "insert":
        return f"{size} × {spec['length']:g} mm heat-set insert"
    from .inventory import inventory_name

    return inventory_name(spec)


def bill(placed, bed=None):
    """Hardware placed in a build, counted: one row per distinct piece, most first.

    `bed` is the height the part stands on when it prints as built, or a function of
    (spec, at) giving it per magnet. Given one, a row for magnets embedded mid-print
    carries a `note` with the heights to pause at."""
    from .magnets import pause_height, pause_note

    rows, pauses, sides = {}, {}, {}
    for spec, at in placed:
        # A bulb drawn in a shade is the one its base already lists.
        if spec.get("listed") is False:
            continue
        item = {k: spec[k] for k in ("kind", "size", "length", "od", "head", "pipe") if k in spec}
        key = tuple(sorted(item.items()))
        row = rows.setdefault(key, {**item, "name": hardware_name(item), "count": 0})
        row["count"] += 1
        if spec.get("method") == "side" and spec["kind"] == "nut":
            sides[key] = sides.get(key, 0) + 1
        if bed is not None and spec.get("method") == "embed":
            pauses.setdefault(key, []).append(pause_height(spec, at, bed(spec, at) if callable(bed) else bed))
    for key, heights in pauses.items():
        rows[key]["note"] = pause_note(heights, rows[key]["count"], sides.get(key, 0))
    for key, count in sides.items():
        row = rows[key]
        what = "the nut" if row["count"] == 1 else str(count)
        hold = "it" if count == 1 else "each nut"
        note = f"Slide {what} in from the side after printing. Hold {hold} against the stop while starting the screw."
        row["note"] = f"{row['note']}. {note}" if row.get("note") else note
    from .mounts import mount_note, plugs

    from .lamps import lamp_note

    for key, row in rows.items():
        if lamp_note(row["kind"]):
            row["note"] = lamp_note(row["kind"])
        if row["kind"] == "wall_screw":
            note = mount_note([(spec, at) for spec, at in placed if spec["kind"] == "wall_screw" and spec["size"] == row["size"]])
            if note:
                row["note"] = note
    order = {"board": -1, "screw": 0, "insert": 1, "nut": 2, "magnet": 3, "weight": 4, "nfc_tag": 4, "bumper": 5, "zip_tie": 6, "oring": 7, "bearing": 8, "pin": 9, "wall_screw": 10, "wall_plug": 10.5, "strip": 11, "lamp_socket": 12, "bulb": 13, "lamp_puck": 14}
    return sorted([*rows.values(), *plugs(placed)], key=lambda r: (order[r["kind"]], r["name"]))


# Screw lengths a hardware shop stocks, for the length a finding suggests instead.
STOCK_LENGTHS = (4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 25, 30, 35, 40, 45, 50, 60)


def _axis(at):
    """(point, direction) of a hole's mouth and the way it goes in, in world space."""
    mouth = (at * Pos(0, 0, 0)).position
    return mouth, (at * Pos(0, 0, 1)).position - mouth


def _tip(spec):
    """How far along its hole a screw's tip reaches from the mouth."""
    if spec["head"] == "socket" and spec.get("seat") == "counterbore":
        return FASTENERS[spec["size"]]["head_height"] + spec["length"]
    return spec["length"]


def screw_findings(placed):
    """Each screw that threads into an insert: does it reach, and does it stop short of
    the bottom of the pocket? Read from where fasten() put them, so no geometry is cut."""
    from .checks import WARN, Finding

    inserts = [(spec, *_axis(at)) for spec, at in placed if spec["kind"] == "insert"]
    found = []
    for spec, at in placed:
        if spec["kind"] != "screw":
            continue
        start, way = _axis(at)
        tip = start + way * _tip(spec)
        for insert, mouth, into in inserts:
            if insert["size"] != spec["size"] or way.dot(into) < 0.99:
                continue
            reach = (tip - mouth).dot(into)
            off = (tip - mouth) - into * reach
            if off.length > 0.3 or reach < -1.0:
                continue
            name, length, depth = hardware_name(spec), insert["length"], insert["depth"]
            if reach > depth - 0.05:
                fits = [n for n in STOCK_LENGTHS if spec["length"] - (reach - (depth - 0.5)) >= n and reach - (spec["length"] - n) >= length / 2]
                better = f" An {spec['size']} × {fits[-1]} mm screw fits." if fits else " Make the pocket deeper or the screw shorter."
                found.append(Finding(
                    "screw_fit", WARN,
                    f"{name} reaches {reach:.1f}mm into an insert pocket {depth:g}mm deep: it bottoms out before it clamps.{better}",
                    value=round(reach - depth, 2), where=tuple(round(v, 2) for v in tip),
                ))
            elif reach < length / 2:
                fits = [n for n in STOCK_LENGTHS if reach + (n - spec["length"]) >= length * 0.8 and reach + (n - spec["length"]) <= depth - 0.5]
                better = f" An {spec['size']} × {fits[0]} mm screw reaches." if fits else ""
                found.append(Finding(
                    "screw_fit", WARN,
                    f"{name} reaches only {max(reach, 0):.1f}mm into a {length:g}mm insert, too few threads to hold.{better}",
                    value=round(reach, 2), where=tuple(round(v, 2) for v in tip),
                ))
            break
    return _once(found, "screws")


def _once(found, noun):
    """One finding per distinct message: four screws that all bottom out are one fix."""
    from dataclasses import replace

    seen = {}
    for finding in found:
        seen.setdefault(finding.message, []).append(finding)
    return [
        same[0] if len(same) == 1 else replace(same[0], message=f"{same[0].message} {len(same)} {noun} have the same problem.")
        for same in seen.values()
    ]


def insert_wall(size):
    """The plastic an insert wants around it, mm: its thread's radius, never under 1.5."""
    return max(1.5, float(size[1:]) / 2)


def at_insert_mouth(where, placed):
    """Is this point on the relief fasten() cut around an insert's mouth?"""
    return any(
        (Vector(*where) - _axis(at)[0]).length < spec["od"] / 2 + INSERT_RELIEF + 0.1
        for spec, at in placed
        if spec["kind"] == "insert"
    )


def insert_findings(shape, placed):
    """Each insert with less plastic around it than insert_wall(), which bulges or
    splits as the hot insert is pressed in."""
    from .checks import WARN, Finding, inside

    found = []
    for spec, at in placed:
        if spec["kind"] != "insert":
            continue
        r, wall, length = spec["od"] / 2, insert_wall(spec["size"]), spec["length"]
        # Below a rim chamfer, which only eases the insert in, and outside the roof a
        # sideways pocket carries, which fasten() cut on purpose.
        lead = min(1.5, length / 3)
        inner = r * 2**0.5 if abs(_local_up(at)[2]) < 0.3 else r
        ring = at * Pos(0, 0, lead) * (
            Cylinder(inner + wall, length - lead, align=_SEATED) - Cylinder(inner, length - lead, align=_SEATED)
        )
        try:
            missing = 1 - inside(ring, shape, inner)
        except Exception:  # a kernel refusal on one ring must not hide the rest of the checks
            continue
        if missing > 0.02:
            mouth, _ = _axis(at)
            found.append(Finding(
                "insert_wall", WARN,
                f"Less than {wall:g}mm of plastic around the {spec['size']} insert here: it can bulge or split as it is pressed in. Give it a boss at least {2 * (r + wall):.1f}mm across.",
                value=round(missing, 3), where=tuple(round(v, 2) for v in mouth),
            ))
    return _once(found, "inserts")


def place_findings(shape, placed):
    """Each screw, insert or nut that is recorded where the part has no hole for it. The record stays where the
    call said, so moving the cutter afterwards leaves the hardware list, the pictures and the steps behind."""
    import numpy as np

    from .builder import _moved
    from .checks import WARN, Finding, _within
    from .meshpart import Mesh
    from .mounts import WALL_SCREWS

    if isinstance(shape, Mesh):  # it can't be asked about one point
        return []
    found = []
    for spec, at in placed:
        if spec["kind"] == "wall_screw" and spec["seat"] == "countersink":
            across = WALL_SCREWS[spec["size"]]["head"]
        elif spec["kind"] in ("screw", "insert", "nut") and "cover" not in spec:
            across = spec.get("od") or FASTENERS[spec["size"]]["nut_flats" if spec["kind"] == "nut" else "clearance"]
        else:
            continue
        ring = [(math.cos(a) * (across / 2 + 0.7), math.sin(a) * (across / 2 + 0.7)) for a in (k * math.pi / 4 for k in range(8))]
        found.append((spec, at, ring))
    if not found:
        return []

    def spots(at, around, depths):
        return _moved(np.array([(x, y, z) for z in depths for x, y in around], dtype=float), at.wrapped)

    # All of them in one question: three spots down the middle and eight around each.
    near = np.concatenate([spots(at, [(0, 0), *ring], (1, 2, 3)) for _, at, ring in found])
    lost = []
    for (spec, at, ring), there in zip(found, _within(shape, near).reshape(-1, 3, 9)):
        middle, close = there[:, 0].all(), there[:, 1:].any()
        # Close around the shaft, all the way down: a screw through a circuit board only reaches its post further on.
        reach = int(spec.get("length") or spec.get("depth") or 0)
        if middle or not (close or reach > 3 and _within(shape, spots(at, ring, range(4, reach + 1))).any()):
            lost.append((spec, at))
    if not lost:
        return []
    many = len(lost) > 1
    return [Finding(
        "hole_moved", WARN,
        f"{len(lost)} recorded {'fasteners sit' if many else 'fastener sits'} where the part has no hole. A cutter that is moved after it was made, like Pos(x, y, z) * wall_screw_hole((0, 0, 0)), "
        "leaves its fastener behind, so the pictures and the steps show it in the wrong place. Give the whole place in the call instead: wall_screw_hole(Pos(x, y, z) * Rot(180, 0, 0)).",
        plain=f"{'These screws are' if many else 'This screw is'} drawn where there is no hole, so the steps show {'them' if many else 'it'} in the wrong place.",
        value=float(len(lost)), where=tuple(round(v, 2) for v in _axis(lost[0][1])[0]),
    )]


FASTENS = re.compile(r"\b(bolts?|screws?|threaded rods?|steel rods?|metal rods?|dowels?|dowel pins?|steel pins?|metal pins?|rivets?|axles?)\b|\bM\d+(\.\d)?\s*[x×]", re.I)
THERE = re.compile(r"\b(existing|already|old|in the (wall|stud))\b", re.I)


def shown_findings(parts, shown, accepted=0):
    """Bolts, screws and pins that go through a piece but were drawn as scenery, with show_with() or obstacle(). Scenery has no
    step and no place in the order, so somebody hangs the thing up with the bolts still in their hand. As a warning it was
    passed over in silence, so the design doesn't pass."""
    from .checks import FAIL, Finding

    lost = [one for one in shown if FASTENS.search(label := getattr(one, "label", "") or "") and not THERE.search(label) and any(_goes_through(one, part) for part in parts)]
    if len(lost) <= accepted:
        return []
    names = list(dict.fromkeys(" ".join(one.label.split()) for one in lost))
    said = ", ".join(names)
    return [Finding(
        "hardware_shown", FAIL,
        f"{said}: {len(lost)} of them go through the part and hold it together, but they are drawn as scenery, so no step puts them in. Return them from an @assembly instead, with their washers and nuts, each where it "
        f'sits: [use("the_part"), *(made(at * bolt, "bought", "{names[0]}") for at in places)]. Take them out of show_with() and obstacle(). '
        "Only when the part just stores them, accept it on the card: [accepted] hardware_shown.",
        plain=f"Nothing says how to put in: {said}. The steps leave {'it' if len(lost) == 1 else 'them'} out.",
        value=float(len(lost)), where=tuple(round(v, 2) for v in lost[0].center()),
    )]


def _goes_through(pin, part):
    """Whether the material of `part` lies all around this along some of its length, like around a bolt in its hole."""
    box = pin.bounding_box()
    size = tuple(box.size)
    along = max(range(3), key=lambda k: size[k])
    a, b = (k for k in range(3) if k != along)
    if size[along] < 1.5 * max(size[a], size[b]) or not hasattr(part, "solids"):
        return False
    from .checks import _within

    mid = tuple(box.center())
    spots = []
    for step in (0.2, 0.35, 0.5, 0.65, 0.8):
        for wide in (0.3, 0.5):  # a bolt's head is as wide as its box, and its shaft about half of that
            for k in range(8):
                at = list(mid)
                at[along] = mid[along] + (step - 0.5) * size[along]
                at[a] += math.cos(k * math.pi / 4) * (size[a] * wide + 0.8)
                at[b] += math.sin(k * math.pi / 4) * (size[b] * wide + 0.8)
                spots.append(at)
    return bool(_within(part, spots).reshape(-1, 8).all(axis=1).any())
