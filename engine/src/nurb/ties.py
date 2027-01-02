"""Zip-tie slots and anchors, and a cable clip, with the ties they take recorded.

Zip ties are sold by their width: 2.5mm for the small ones, 3.6 and 4.8 for the common
ones, 7.6 for heavy duty. The width is the only number a person reads off the bag, so it
is the size here, and the strap's thickness comes from the table below.

Each feature is laid out so it prints without support in the orientation its docstring
names: a slot's ceiling is at most the tie's width plus clearance, which any printer
bridges, an anchor's ends slope at 45 degrees, and the clip prints lying on its side,
so whatever flexes around the cable is drawn in single layers and never splits
along one.
"""

import math

from build123d import Align, Box, Circle, Cylinder, Plane, Polygon, Pos, Rectangle, Rot, extrude

from .holes import FASTENERS, HARDWARE, LEAD, _placed

# Width as sold -> the strap's thickness, about, in mm.
TIES = {2.5: 1.0, 3.6: 1.2, 4.8: 1.4, 7.6: 1.8}
# Room around the strap so it threads first time, even through a slot printed a little small.
CLEARANCE = 1.0
# An anchor's bridge: the legs beside the strap and the roof over it.
LEG = 2.0
ROOF = 1.6


def tie_width(width):
    """The width as a key of TIES, from 3.6 or "3.6" or "3.6mm"."""
    try:
        value = float(str(width).lower().replace("mm", "").strip())
    except ValueError:
        value = None
    if value not in TIES:
        sizes = ", ".join(f"{w:g}" for w in TIES)
        raise ValueError(f"no zip tie {width!r} wide. Zip ties come {sizes} mm wide; pick the one on the bag.")
    return value


def tie_name(size):
    """What a zip tie is called in a list, like "3.6 mm zip tie"."""
    return f"{tie_width(size):g} mm zip tie"


def _slot(width):
    """(across, along) of the hole a strap goes through: its thickness and its width, with room."""
    return TIES[width] + CLEARANCE, width + CLEARANCE


def _offsets(width, cable):
    """Where the slots sit along x: one in the middle, or a pair either side of a cable."""
    if cable is None:
        return (0.0,)
    across, _ = _slot(width)
    x = cable / 2 + across / 2 + 0.5
    return (-x, x)


def _record(spec, at):
    placed = HARDWARE.get()
    if placed is not None:
        placed.append((spec, at))


def zip_tie_slot(at, depth, width=3.6, cable=None):
    """Cut a slot a zip tie threads through at `at`, and record the tie.

    `at` is the slot's mouth and which way it goes into the part, the same as fasten():
    `Pos(x, y, top) * Rot(180, 0, 0)` for a top face. `depth` is how thick the plastic
    is there; the slot goes all the way through. `width` is the tie as sold, 2.5, 3.6,
    4.8 or 7.6 mm. The strap's width runs along the slot's own y.

    With `cable` (its diameter, mm), it cuts a pair of slots either side of a cable that
    runs along y, so one tie goes down one slot, under, and up the other to hold it
    down. Without, one slot for a tie that loops around an edge or a rib.

    Returns the placed cutter to subtract. Either way one tie is counted in the part's
    hardware list. A slot needs about half the tie's width of plastic around it, or
    tightening the tie tears it out; the zip_tie_wall check says where it does not.
    """
    at = _placed(at, "zip_tie_slot()")
    width = tie_width(width)
    if depth <= 0:
        raise ValueError(f"depth is how thick the plastic is where the slot goes through, got {depth:g}")
    if cable is not None and cable <= 0:
        raise ValueError(f"cable is the cable's diameter in mm, got {cable:g}")
    across, along = _slot(width)
    xs = _offsets(width, cable)
    cutter = None
    for x in xs:
        one = Pos(x, 0, -LEAD) * Box(across, along, depth + 2 * LEAD, align=(Align.CENTER, Align.CENTER, Align.MIN))
        cutter = one if cutter is None else cutter + one
    _record(dict(kind="zip_tie", size=f"{width:g}", slots=xs, depth=float(depth)), at)
    return at * cutter


def zip_tie_anchor(at, width=3.6):
    """A bridge on a face that a zip tie threads under, and the tie recorded.

    `at` is a point on the face, with the anchor standing out along its own z: a bare
    point for a top face. The strap runs under the bridge along x. Returns the solid to
    add to the part. Its ends slope at 45 degrees, so on a top face it prints as it is
    and on a side wall it prints when x points up, `Pos(...) * Rot(0, -90, 0)` on a face
    looking along -x. Never put one on a face that points down: it prints on air.
    """
    at = _placed(at, "zip_tie_anchor()")
    width = tie_width(width)
    _, along = _slot(width)
    tall = TIES[width] + CLEARANCE
    height = tall + ROOF
    top = 3.0
    base = top + 2 * height
    span = along + 2 * LEG
    profile = Polygon((-base / 2, 0), (base / 2, 0), (top / 2, height), (-top / 2, height), align=None)
    bridge = extrude(Plane.XZ * profile, amount=span / 2, both=True)
    # Over the strap only a roof as long as the top, so no 45 degree end thins to a knife edge.
    bridge -= Box(base + 2, along, height + 1, align=(Align.CENTER, Align.CENTER, Align.MIN))
    bridge += Pos(0, 0, tall) * Box(top, along, ROOF, align=(Align.CENTER, Align.CENTER, Align.MIN))
    _record(dict(kind="zip_tie", size=f"{width:g}", anchor=float(base)), at)
    return at * bridge


def tie_solid(spec):
    """The strap itself, a short length through its slot or under its bridge, in their frame."""
    width = tie_width(spec["size"])
    thick = TIES[width]
    if "anchor" in spec:
        return Pos(0, 0, CLEARANCE / 2) * Box(spec["anchor"] + 4, width, thick, align=(Align.CENTER, Align.CENTER, Align.MIN))
    straps = [Pos(x, 0, -2) * Box(thick, width, spec["depth"] + 4, align=(Align.CENTER, Align.CENTER, Align.MIN)) for x in spec["slots"]]
    out = straps[0]
    for strap in straps[1:]:
        out += strap
    return out


def tie_findings(shape, placed):
    """Each slot with less plastic around it than half its tie's width, at least 1.5mm,
    which the tie tears through when it is pulled tight."""
    from .checks import WARN, Finding, inside
    from .holes import _axis, _once

    found = []
    for spec, at in placed:
        if spec["kind"] != "zip_tie" or "slots" not in spec:
            continue
        width = tie_width(spec["size"])
        wall = max(1.5, width / 2)
        across, along = _slot(width)
        for x in spec["slots"]:
            ring = Box(across + 2 * wall, along + 2 * wall, spec["depth"], align=(Align.CENTER, Align.CENTER, Align.MIN))
            ring -= Box(across, along, spec["depth"], align=(Align.CENTER, Align.CENTER, Align.MIN))
            ring = at * Pos(x, 0, 0) * ring
            try:
                missing = 1 - inside(ring, shape, (across / 2, along / 2))
            except Exception:  # a kernel refusal on one ring must not hide the rest of the checks
                continue
            if missing > 0.02:
                mouth, _ = _axis(at * Pos(x, 0, 0))
                found.append(Finding(
                    "zip_tie_wall", WARN,
                    f"Less than {wall:g}mm of plastic around this {width:g} mm zip-tie slot: pulling the tie tight can tear it out. Move the slot in from the edge or thicken the part around it.",
                    value=round(missing, 3), where=tuple(round(v, 2) for v in mouth),
                ))
    return _once(found, "slots")


BASES = ("screw", "adhesive")


# The arms of a cable clip, in mm.
ARM = 1.2  # thick: three lines, the thinnest that prints solid
ROOM = 0.2  # between the cable and what is beside or over it
SLIT = 0.8  # beside what the cable lies on, so that an arm is free down to the plate. Two lines, so it prints open


def _arms(cable, material):
    """(how far each lip stands over the cable, how high it is over the plate, how high the cable's middle is).

    The arms are as long as the plastic needs for a cable that doesn't give at all: an even arm strains by
    1.5 x depth x thickness / length²."""
    from .snaps import strain_limit

    limit, _ = strain_limit(material, often=True)
    lip = max(0.3, 0.07 * cable)
    over = math.sqrt(cable * lip - lip**2) + ROOM  # from the cable's middle up to where a lip touches it
    high = max(math.sqrt(1.5 * lip * ARM / limit), cable / 2 + over)
    return lip, high, high - over


def _armed(cable, width, plate, material):
    """The two arms with their lips, and what the cable lies on between them. The cable's middle is at x = 0."""
    from .snaps import LEAD, SNAPS

    lip, high, middle = _arms(cable, material)
    inner = cable / 2 + ROOM
    outer = inner + ARM
    tip, top = cable / 2 - lip, plate + high
    rise = (inner + ARM / 2 - tip) / math.tan(math.radians(LEAD))  # the slope that the cable spreads the arms with
    line = [(inner, plate - 0.5), (inner, top - (inner - tip)), (tip, top), (inner + ARM / 2, top + rise), (outer, top + rise), (outer, plate - 0.5)]
    r = ARM / 2
    root = Rectangle(r, r, align=Align.MIN).moved(Pos(outer, plate)) - Circle(r).moved(Pos(outer + r, plate + r))
    rest = Rectangle(2 * (inner - SLIT), middle - cable / 2, align=(Align.CENTER, Align.MIN)).moved(Pos(0, plate))
    # Each slit ends round, so that no crack starts there.
    fill = Rectangle(SLIT, SLIT / 2, align=Align.MIN).moved(Pos(inner - SLIT, plate)) - Circle(SLIT / 2).moved(Pos(inner - SLIT / 2, plate + SLIT / 2))
    half = Polygon(*line, align=None) + root + fill
    shape = half + half.mirror(Plane.YZ) + rest
    snaps = SNAPS.get()
    if snaps is not None:
        said = {"kind": "arm", "length": high, "thickness": ARM, "depth": lip, "touch": high, "gives": lip, "taper": False, "often": True, "release": True, "opens": "pull", "mark": (high, ARM + ROOM + lip, width / 2),
                "fix": "give cable_clip() the material this prints in"}
        for at in (Plane((outer, plate, 0), x_dir=(0, 1, 0), z_dir=(0, 0, 1)), Plane((-outer, plate, width), x_dir=(0, 1, 0), z_dir=(0, 0, -1))):
            snaps.append((said, at.location))
    return extrude(shape, amount=width, dir=(0, 0, 1)), outer


def cable_clip(cable, width=8.0, wall=1.6, base="screw", screw="M3", screw_length=12.0, material=None):
    """A clip that snaps over a cable `cable` mm across, on a base that screws or sticks on.

    Built as it prints: lying on its side, the cable running up out of the bed, so the
    arms that flex are drawn in whole layers. The face that goes against the wall is
    the plane y=0. The cable lies between two arms whose lips reach over it, so it pushes in
    with a click, stays, and pulls out again.

    - base="screw": a tab beside the ring with a clearance hole for `screw`, a socket or
      pan head `screw_length` long, counted in the part's hardware list.
    - base="adhesive": a wider flat pad for double-sided foam tape.

    `material` is what it prints in, "pla" when that isn't known, so always say it: the arms are
    as long as that plastic needs to give way again and again, also for a cable as hard as a rod.
    `width` is how long the clip is along the cable. Returns the part.

    Without `material` it is the ring from before nurb 1.62, `wall` thick, so that a design that
    has it stays as it is. That ring is stretched too far by any cable that doesn't give.
    """
    if cable <= 0:
        raise ValueError(f"cable is the cable's diameter in mm, got {cable:g}")
    if base not in BASES:
        raise ValueError(f'cable_clip() has no base {base!r}. Pick "screw" or "adhesive".')
    if wall < 0.8:
        raise ValueError(f"a ring {wall:g}mm thick snaps the first time it flexes; make wall at least 0.8")
    if material is not None:
        plate = 2.4
        ring, outer = _armed(cable, width, plate, material)
    else:
        # At least as thick as the ring, so the ring never bulges past the face that goes on the wall.
        plate = max(2.4, wall)
        inner = cable / 2
        outer = inner + wall
        middle = plate + inner
        ring = Pos(0, middle, 0) * (Cylinder(outer, width, align=(Align.CENTER, Align.CENTER, Align.MIN)) - Cylinder(inner, width, align=(Align.CENTER, Align.CENTER, Align.MIN)))
        ring -= Pos(0, middle, -1) * Box(cable * 0.75, outer + 1, width + 2, align=(Align.CENTER, Align.MIN, Align.MIN))
    if base == "adhesive":
        reach = outer + 5
        return ring + Box(2 * reach, plate, width, align=(Align.CENTER, Align.MIN, Align.MIN))
    from .holes import fasten

    key = str(screw).strip().upper()
    if key not in FASTENERS:
        raise ValueError(f"cable_clip() has no screw {screw!r}. It knows {', '.join(FASTENERS)}, written like \"M3\".")
    head = FASTENERS[key]["head_dia"]
    if width < head + 1:
        raise ValueError(f"an {key} head is {head:g}mm across and the clip is {width:g}mm long: make width at least {head + 1:g}")
    tab = head + 4
    left, right = -(outer + 1), outer + tab
    body = ring + Pos((left + right) / 2, 0, 0) * Box(right - left, plate, width, align=(Align.CENTER, Align.MIN, Align.MIN))
    return body - fasten(Pos(outer + tab / 2, plate, width / 2) * Rot(90, 0, 0), key, kind="clearance", depth=plate, screw=screw_length)

