"""Hanging a part on a wall: keyholes, French cleats, wall screws and adhesive strips.

Each one records the hardware it hangs on, the way fasten() records a screw, so the
viewer draws it and the part's hardware list says what to buy.

Wall screws are wood screws, not the metric machine screws fasten() knows, and they
are sold by gauge in some places and by millimetres in others, so a size here is "#8"
or "4mm". The heads in WALL_SCREWS are typical pan and flat heads, not a standard: the
person's own screw outranks them, and `head` overrides the number.

Adhesive strips (Command strips and the like) have no published size chart either. The
sizes here are a common small, medium and large, and a size can be written as measured,
"60x18". Every strip has a pull tab at one end that must hang free below the part, or
the strip cannot be pulled out to take the part down.
"""

from build123d import Align, Box, Cone, Cylinder, Location, Plane, Polygon, Pos, Rot, extrude

from .holes import HARDWARE, LEAD, _bore, _local_up

_SEATED = (Align.CENTER, Align.CENTER, Align.MIN)

# shank: the thread's outside, head: across a pan or flat head, head_height: a pan head's.
WALL_SCREWS = {
    "#6": dict(mm="3.5", shank=3.5, head=7.0, head_height=2.6),
    "#8": dict(mm="4", shank=4.2, head=8.2, head_height=3.0),
    "#10": dict(mm="5", shank=4.8, head=9.5, head_height=3.4),
}
# (in inches as shops write it, in mm there, the length in mm that shops with metric screws have in its place)
LENGTHS = (("1/2", 12.7, 12), ("5/8", 15.9, 16), ("3/4", 19.1, 20), ("1", 25.4, 25), ("1-1/4", 31.8, 30), ("1-1/2", 38.1, 40), ("1-3/4", 44.5, 45), ("2", 50.8, 50), ("2-1/2", 63.5, 60), ("3", 76.2, 75), ("4", 101.6, 100))
INTO = {"wall": 30.0, "wood": 20.0}  # mm of the screw that go into it: as deep as a usual wall plug, or into solid wood
_METRIC = {v["mm"]: k for k, v in WALL_SCREWS.items()}

# Around a head that slides in a keyhole, and around a shank in a hole or slot.
HEAD_SLACK = 1.0
SHANK_SLACK = 0.6
# Plastic a keyhole wants in front of its head channel, so it neither shows nor tears out.
KEYHOLE_COVER = 1.2

# (length, width) in mm, the whole strip with its tab. The tab is the last TAB mm.
STRIPS = {"small": (46.0, 16.0), "medium": (70.0, 19.0), "large": (92.0, 19.0)}
TAB = 15.0
STRIP_SLACK = 1.0
# Drawn thickness of a strip in the viewer. Foam strips are about this; nothing is cut to it.
STRIP_THICK = 1.0


def wall_screw(size):
    """"#8" from "#8", "8", "4mm" or "4 mm"; refuses what it does not know."""
    text = str(size).strip().lower().replace(" ", "").replace("no.", "#")
    if text.endswith("mm") and text[:-2] in _METRIC:
        return _METRIC[text[:-2]]
    key = text if text.startswith("#") else f"#{text}"
    if key in WALL_SCREWS:
        return key
    raise ValueError(
        f"no wall screw {size!r}. Use \"#6\", \"#8\" or \"#10\", or the same in millimetres, "
        f"\"3.5mm\", \"4mm\" or \"5mm\". The usual one for hanging is #8 (4mm)."
    )


def wall_screw_name(size, length):
    """What a wall screw is called in a list, like "#8 × 1-3/4 in (4 × 45 mm) wall screw"."""
    mm = WALL_SCREWS[size]["mm"]
    inches = next((inch for inch, _, metric in LENGTHS if metric == length), None)
    return f"{size} × {inches} in ({mm} × {length:g} mm) wall screw" if inches else f"{size} ({mm} × {length:g} mm) wall screw"


def _long(through, into, length):
    """How long the screw is that goes `through` mm of the part and what stands in front of the wall, then into it: the one
    somebody asked for, or the shortest a shop has that holds."""
    into = into or "wall"
    if into not in INTO:
        raise ValueError(f'into is "wall" or "wood", not {into!r}')
    if length is None:
        return next((metric for _, inch, metric in LENGTHS if min(inch, metric) >= through + INTO[into] - 2), LENGTHS[-1][2])
    if length < through + 8:
        raise ValueError(f"a {length:g}mm screw leaves {max(length - through, 0):g}mm in the {into}, which holds nothing: make it {through + 8:g}mm or longer")
    return min((metric for _, _, metric in LENGTHS), key=lambda metric: abs(metric - length)) if any(abs(metric - length) <= 1 or abs(inch - length) <= 1 for _, inch, metric in LENGTHS) else float(length)


def plugs(placed):
    """[the row for the list] of the wall plugs that the screws in `placed` take, one for each size. In wood they take none."""
    sizes = [spec["size"] for spec, _ in placed if spec["kind"] == "wall_screw" and spec["into"] != "wood"]
    return [{"kind": "wall_plug", "size": size, "name": f"Wall plug for a {size} ({WALL_SCREWS[size]['mm']} mm) screw", "count": sizes.count(size),
             "note": "For drywall, brick or concrete: buy the kind for your wall. Its package says which drill bit. Where the screw meets solid wood you need none."} for size in dict.fromkeys(sizes)]


def _record(spec, at):
    placed = HARDWARE.get()
    if placed is not None:
        placed.append((spec, at))


def _place(at):
    return at if isinstance(at, Location) else Pos(*at)


def keyhole(at, screw="#8", lip=2.0, head=None, into=None, length=None):
    """Cut a keyhole the part hangs on a screw by, and record the screw.

    `at` is the keyhole's round entry on the back face, the face against the wall, and
    the way the keyhole goes into the part; a bare point means straight up from the bed,
    which is a part printed with its back on the bed. The slot runs along the frame's +y
    from the entry, and +y must be up on the wall: the head goes in the round hole and the
    part drops onto the screw. Returns the placed cutter to subtract.

    The slot is the shank's width through a `lip` (2mm) of plastic, and behind it a
    channel the head's width that the head slides up. The part needs `lip` plus the head
    plus 2.2mm of plastic there. `head` overrides the screw head's diameter in mm. `into` and
    `length` are as for wall_screw_hole.
    """
    at = _place(at)
    size = wall_screw(screw)
    t = WALL_SCREWS[size]
    head = t["head"] if head is None else float(head)
    if lip < 1.5:
        raise ValueError(f"lip {lip:g} is too thin to hold the part's weight on the screw head: use 1.5mm or more")
    if head <= t["shank"]:
        raise ValueError(f"a head of {head:g}mm is no wider than the {t['shank']:g}mm shank, so nothing holds it")
    # The channel leaves the head 0.5mm either way of the height mount_note tells the person.
    wide, slot, channel = head + HEAD_SLACK, t["shank"] + SHANK_SLACK, t["head_height"] + 1.0
    travel = wide
    entry = Pos(0, 0, -LEAD) * Cylinder(wide / 2, lip + channel + LEAD, align=_SEATED)
    neck = Pos(0, travel / 2, -LEAD) * Box(slot, travel, lip + LEAD, align=_SEATED)
    neck += Pos(0, travel, -LEAD) * Cylinder(slot / 2, lip + LEAD, align=_SEATED)
    run = Pos(0, travel / 2, lip) * Box(wide, travel, channel, align=_SEATED)
    run += Pos(0, travel, lip) * Cylinder(wide / 2, channel, align=_SEATED)
    # The screw rests at the top of the slot, which is where it is drawn and measured.
    _record(dict(kind="wall_screw", size=size, seat="keyhole", lip=float(lip), head_dia=head, channel=channel, into=into, length=_long(lip + 0.5, into, length)), at * Pos(0, travel, 0))
    return at * (entry + neck + run)


def wall_screw_hole(at, screw="#8", depth=10.0, into=None, length=None):
    """Cut a countersunk hole for a wall screw, and record the screw.

    The mounting tab's version of fasten(kind="countersink"), for the wood screw that
    goes into the wall rather than a metric screw. `at` is the mouth, where the head goes
    in, and which way the hole runs, `Pos(x, y, top) * Rot(180, 0, 0)` for a top face.
    `depth` reaches through the tab. A hole that runs sideways past 16mm gets a low roof.

    `into` is what the screw holds in. "wall" is drywall, brick or concrete and puts a wall
    plug for each screw on the list and into the steps. Say "wood" for a wooden wall, a stud, a
    desk or a cabinet, which take none. Without a word the steps say what to do in either.
    nurb picks a length that shops have. Give `length` in mm where it may not come through,
    like 20 for a 10mm tab under a cabinet bottom of 18mm.
    """
    at = _place(at)
    size = wall_screw(screw)
    t = WALL_SCREWS[size]
    mouth, shaft = t["head"] + 0.4, t["shank"] + SHANK_SLACK
    cone = (mouth - shaft) / 2
    if depth < cone + 1.0:
        raise ValueError(f"depth {depth:g} is too thin for a {size} countersink, which takes {cone:g}mm: make the tab {cone + 1:g}mm or more")
    if abs(_local_up(at)[2]) < 0.3:
        bore = _bore(shaft, depth, _local_up(at))
    else:
        bore = Pos(0, 0, -LEAD) * Cylinder(shaft / 2, depth + LEAD, align=_SEATED)
    cutter = Pos(0, 0, -LEAD) * Cylinder(mouth / 2, LEAD, align=_SEATED) + Cone(mouth / 2, shaft / 2, cone, align=_SEATED) + bore
    _record(dict(kind="wall_screw", size=size, seat="countersink", depth=float(depth), into=into, length=_long(float(depth), into, length)), at)
    return at * cutter


def french_cleat(length, side="part", depth=8.0, height=None, screws=2, screw="#8", into=None):
    """One half of a French cleat, the 45 degree pair a heavy part hangs on.

    The wall side screws to the wall with its bevel facing up and in; the part side is
    joined to the back of the part with its bevel facing down and in, and drops over the
    wall side, so the weight wedges the two together and against the wall. Either half
    can be cut along its length and shifted sideways, which is what makes a cleat easy
    to hang level.

    Returned as it hangs: `length` along x, centred; the wall is the plane y=0 and +y
    comes away from it, so the part's back sits at y=`depth`; z is up, from 0 to
    `height` (3 x depth). `screws` countersunk holes cross the wall side for `screw`, and
    are recorded; the part side has none. `into` is as for wall_screw_hole.

    The wall side's screws are recorded where they are cut, so turn the cleat last: return
    `Rot(90, 0, 0) * french_cleat(...)` as the part, and join nothing to it after the turn.

    Print the wall side on its back, `Rot(90, 0, 0)` puts the wall face on the bed, and
    the part side on whichever face the part prints on: the bevel is a 45 degree
    overhang either way and needs no support.
    """
    if side not in ("part", "wall"):
        raise ValueError(f"side is \"part\" or \"wall\", not {side!r}")
    height = 3 * depth if height is None else float(height)
    if depth < 6.0:
        raise ValueError(f"depth {depth:g} is too thin for a cleat to carry weight: use 6mm or more")
    if height < depth + 10.0:
        raise ValueError(f"height {height:g} leaves too little cleat under the {depth:g}mm bevel: use {depth + 10:g}mm or more")
    if side == "wall":
        profile = Polygon((0, 0), (depth, 0), (depth, height), (0, height - depth), align=None)
    else:
        profile = Polygon((0, 0), (depth, depth), (depth, height), (0, height), align=None)
    # The profile is drawn in the yz plane, then swept along x.
    cleat = Pos(-length / 2, 0, 0) * extrude(Plane.YZ * profile, length)
    if side == "wall" and screws:
        if length < 40.0 * screws:
            raise ValueError(f"a {length:g}mm cleat has no room for {screws} screws: give each 40mm, or use fewer")
        z = (height - depth) / 2
        span = length - 40.0
        for i in range(screws):
            x = 0.0 if screws == 1 else -span / 2 + span * i / (screws - 1)
            cleat -= wall_screw_hole(Pos(x, depth, z) * Rot(90, 0, 0), screw, depth=depth, into=into)
    return cleat


def strip_size(size):
    """(length, width) of a strip from "small", "medium", "large" or a measured "60x18"."""
    text = str(size).strip().lower().replace("×", "x").replace("mm", "").replace(" ", "")
    if text in STRIPS:
        return STRIPS[text]
    try:
        numbers = [float(p) for p in text.split("x")]
    except ValueError:
        numbers = []
    if len(numbers) != 2 or not all(10 <= n <= 300 for n in numbers) or max(numbers) <= TAB + 5:
        raise ValueError(
            f"no adhesive strip {size!r}. Use \"small\", \"medium\" or \"large\", or the strip as "
            f"measured, length then width with its tab, like \"60x18\"."
        )
    return max(numbers), min(numbers)


def strip_name(size):
    """What a strip is called in a list, like "Medium adhesive strip (Command size)"."""
    if size in STRIPS:
        return f"{size.capitalize()} adhesive strip (Command size)"
    return f"{size.replace('x', ' × ')} mm adhesive strip"


def _strip_key(size):
    length, width = strip_size(size)
    return next((k for k, v in STRIPS.items() if v == (length, width)), f"{length:g}x{width:g}")


def _strip(at, size, style, depth):
    at = _place(at)
    key = _strip_key(size)
    length, width = strip_size(key)
    _record(dict(kind="strip", size=key, style=style, depth=float(depth)), at)
    return at, length - TAB + STRIP_SLACK, width + STRIP_SLACK


def strip_recess(at, size="medium", depth=0.5):
    """Cut a shallow pocket that locates an adhesive strip, and record the strip.

    `at` is the middle of the pocket's tab end on the back face, the face against the
    wall, and the way into the part; the pocket runs along +y from there. Put that end at
    the part's bottom edge, so the strip's pull tab hangs out below the part: the strip
    comes off only by pulling the tab straight down. The pocket is the sticky length and
    width plus 1mm, and `depth` (0.5mm) deep, shallower than the foam, so the strip
    stands proud of the back and meets the wall. Returns the placed cutter to subtract.
    """
    if not 0 < depth <= 0.8:
        raise ValueError(f"depth {depth:g} would sink the strip below the back so it never touches the wall: keep it 0.8mm or less")
    at, long, wide = _strip(at, size, "recess", depth)
    return at * Pos(0, long / 2, -LEAD) * Box(wide, long, depth + LEAD, align=_SEATED)


def strip_pad(at, size="medium", height=1.0):
    """A flat raised pad an adhesive strip sticks to, and the strip recorded.

    For a back that is not flat, ribbed or textured: the pad gives the strip a flat face
    to stick to and the wall something to meet. `at` is as strip_recess's, the tab end on
    the back face; the pad stands `height` (1mm) out of the back, along -z of `at`, and
    runs along +y. Returns the placed pad to add, sunk 1mm into the part so it joins.
    """
    if height <= 0:
        raise ValueError(f"height must be positive, got {height:g}. For a pocket, use strip_recess")
    at, long, wide = _strip(at, size, "pad", -height)
    return at * Pos(0, long / 2, -height) * Box(wide, long, height + LEAD, align=_SEATED)


def mount_solid(spec):
    """The wall screw or strip itself, in the frame it was recorded in."""
    if spec["kind"] == "strip":
        length, width = strip_size(spec["size"])
        # On the recess floor or the pad face, standing out toward the wall, tab hanging below.
        return Pos(0, length / 2 - TAB, spec["depth"] - STRIP_THICK) * Box(width, length, STRIP_THICK, align=_SEATED)
    t = WALL_SCREWS[spec["size"]]
    shank = t["shank"] / 2
    if spec["seat"] == "keyhole":
        seat = spec["lip"] + 0.5
        head = Pos(0, 0, seat) * Cylinder(spec["head_dia"] / 2, t["head_height"], align=_SEATED)
        # A stub of the shank toward the wall, enough to read as a screw without framing the wall.
        return head + Pos(0, 0, seat - 8) * Cylinder(shank, 8, align=_SEATED)
    cone = (t["head"] - t["shank"]) / 2
    return Cone(t["head"] / 2, shank, cone, align=_SEATED) + Cylinder(shank, spec["depth"] + 4, align=_SEATED)


def mount_name(spec):
    return strip_name(spec["size"]) if spec["kind"] == "strip" else wall_screw_name(spec["size"], spec["length"])


def mount_note(placed):
    """The line under a wall screw row: how far apart and how far out, for keyholes."""
    holes = [(spec, at) for spec, at in placed if spec.get("seat") == "keyhole"]
    if not holes:
        return None
    out = f"leave the heads {holes[0][0]['lip'] + 0.5:g} mm out of the wall"
    if len(holes) == 2:
        apart = (holes[0][1].position - holes[1][1].position).length
        said = f"Screw them into the wall {apart:.0f} mm apart and {out}"
    else:
        said = out[0].upper() + out[1:]
    count = sum(1 for spec, _ in placed if spec["kind"] == "wall_screw")
    return said if count == len(holes) else f"For the {len(holes)} keyholes: {said[0].lower()}{said[1:]}"


def findings(shape, placed):
    """A keyhole with too little plastic in front of it, and a strip whose tab is trapped."""
    from .checks import WARN, Finding, inside

    found = []
    for spec, at in placed:
        if spec.get("seat") == "keyhole":
            wide = spec["head_dia"] + HEAD_SLACK
            # In front of the whole channel: the entry sits `wide` below the slot's top, where `at` is.
            cover = at * Pos(0, -wide / 2, spec["lip"] + spec["channel"]) * Box(wide, 2 * wide, KEYHOLE_COVER, align=_SEATED)
            try:
                missing = 1 - inside(cover, shape)
            except Exception:  # a kernel refusal on one probe must not hide the rest of the checks
                continue
            if missing > 0.02:
                need = spec["lip"] + spec["channel"] + KEYHOLE_COVER
                found.append(Finding(
                    "keyhole", WARN,
                    f"Less than {KEYHOLE_COVER:g}mm of plastic in front of the {spec['size']} keyhole: it shows through or tears out. Make the part {need:.1f}mm thick there, or thin the lip.",
                    value=round(missing, 3), where=tuple(round(v, 2) for v in at.position),
                    plain=f"The keyhole shows through the front. The part needs to be {need:.1f}mm thick there.",
                ))
        elif spec["kind"] == "strip":
            length, width = strip_size(spec["size"])
            # Where the tab hangs below the strip: the part's back must not cover it.
            tab = at * Pos(0, -TAB / 2 - 1.0, 0) * Box(width, TAB - 2.0, 2.0, align=_SEATED)
            try:
                covered = inside(tab, shape)
            except Exception:
                continue
            if covered > 0.05:
                found.append(Finding(
                    "strip_tab", WARN,
                    "An adhesive strip's pull tab is covered by the part, so the strip cannot be pulled out: move the strip's tab end (at) to the part's bottom edge so the tab hangs out below.",
                    value=round(covered, 3), where=tuple(round(v, 2) for v in at.position),
                    plain="An adhesive strip's pull tab is under the part, so the part cannot be taken down cleanly.",
                ))
    from .holes import _once

    return _once(found, "keyholes" if found and found[0].rule == "keyhole" else "strips")
