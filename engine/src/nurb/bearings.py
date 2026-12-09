"""Bearings, steel pins and rods, and a screw used as an axle: steel where plastic turns or bears.

A printed pin is a weld waiting to break, and a printed bushing wears oval. Steel costs a
few cents and does neither, so a part that spins, slides or pivots holds a bearing or a
pin in a pocket, and the pocket is the only part of it that is printed.

Bearings are sold by a number that fixes their size: a 608 is 8mm bore, 22mm across and
7mm wide in every skateboard on earth, and an LM8UU is the linear bearing that rides an
8mm rod. So a size here is that number. A pin or rod is its diameter and length, and an
"M3" pin is an ordinary screw doing the same job.
"""

from build123d import Circle, Cylinder, Location, Pos

from .checks import WARN, Finding
from .holes import FASTENERS, HARDWARE, LEAD, _SEATED, _bore, _local_up, _once, _stepped

# Deep groove ball bearings, (bore, outside, width) in mm, ISO 15. The 608 is the skateboard one.
BALL = {
    "MR105": (5, 10, 4),
    "623": (3, 10, 4),
    "624": (4, 13, 5),
    "625": (5, 16, 5),
    "626": (6, 19, 6),
    "608": (8, 22, 7),
    "688": (8, 16, 5),
    "6000": (10, 26, 8),
    "6001": (12, 28, 8),
}
# Linear ball bearings, (rod, outside, length) in mm: the LMxUU series a printer's own axes run on.
LINEAR = {
    "LM3UU": (3, 7, 10),
    "LM5UU": (5, 10, 15),
    "LM6UU": (6, 12, 19),
    "LM8UU": (8, 15, 24),
    "LM10UU": (10, 19, 29),
    "LM12UU": (12, 21, 30),
}

# The fit table's press and moving rows (doctrine, "Fits between printed parts"), on the
# steel's true diameter. A printed hole comes out a few tenths small, so press still grips.
FITS = {"press": 0.1, "moving": 0.3}
# A linear bearing's shell is thin, and a pocket that squeezes it pinches the balls on
# the rod, so it gets the snug row instead of press.
LINEAR_SLACK = 0.2
# The pocket is this much deeper than the bearing, so it sits just under the face.
DEPTH_SLACK = 0.2
# Plastic a pressed bearing wants around it: five perimeters at 0.4, so the ring is solid
# wall with no infill seam, which is where a press fit splits.
WALL = 2.0
# Past this a steel pin is sold as smooth rod, cut to length, rather than as a dowel pin.
ROD_FROM = 50


def _table(size):
    key = str(size).strip().upper()
    for suffix in ("-2RS", "2RS", "-ZZ", "ZZ", "-RS", "RS"):
        if key.endswith(suffix) and key[: -len(suffix)] in BALL:
            key = key[: -len(suffix)]
    if key in BALL:
        return "ball", key, BALL[key]
    if key in LINEAR:
        return "linear", key, LINEAR[key]
    raise ValueError(
        f"no bearing {size!r}. Ball bearings: {', '.join(BALL)} (a 608 is the skateboard one). "
        f"Linear: {', '.join(LINEAR)}. Write the number off the box, like \"608\" or \"LM8UU\"."
    )


def bearing_size(size):
    """The bearing's number written one way, so "608-2RS" and "608zz" are one row."""
    return _table(size)[1]


def bearing(at, size, through=None, slack=None):
    """Cut a press-fit pocket for a bearing at `at`, and record the bearing that goes in it.

    `at` is the pocket's mouth and which way it goes into the part, the same as fasten():
    `Pos(x, y, top) * Rot(180, 0, 0)` for a top face, a bare point for straight up from
    the bed. `size` is the number off the box: a ball bearing like "608" (22 across, 7
    wide, 8 bore) or a linear one like "LM8UU" (15 across, 24 long, for an 8mm rod).
    Returns the placed cutter to subtract. The bearing is drawn in the viewer and counted
    in the part's hardware list.

    The pocket is the bearing's outside plus `slack`, 0.1 for a ball bearing so it
    presses in snug and 0.2 for a linear one so its shell is not squeezed onto the rod,
    and 0.2 deeper than the bearing. `through` carries a hole on past the pocket for the
    shaft, that many mm: halfway between bore and outside, so it clears the inner race
    and a shoulder still bears on the outer one. From the bed side that shoulder is
    bridged like a counterbore. One running sideways gets a 45 degree roof.
    """
    if not isinstance(at, Location):
        at = Pos(*at)
    kind, key, (bore, outside, width) = _table(size)
    if slack is None:
        slack = FITS["press"] if kind == "ball" else LINEAR_SLACK
    if slack < 0:
        raise ValueError(f"slack must be zero or more, got {slack:g}")
    if through is not None and through <= 0:
        raise ValueError(f"through must be a positive depth in mm, got {through:g}")
    pocket, depth = outside + slack, width + DEPTH_SLACK
    relief = (bore + outside) / 2
    up = _local_up(at)
    if abs(up[2]) < 0.3:
        cutter = _bore(pocket, depth, up)
        if through:
            cutter = cutter + Pos(0, 0, depth) * _bore(relief, through, up)
    elif through and up[2] > 0:
        if through < 2:
            raise ValueError(
                f"through {through:g} is too short for the two bridge layers under a {key}'s shoulder: "
                "give it 2mm or more, or leave it out for a blind pocket"
            )
        # Opening on the bed side, the shoulder over the relief is a counterbore's floating
        # ceiling, and is bridged the same way. From above it stands on solid plastic.
        cutter = _stepped(Circle(pocket / 2), relief, depth, depth + through, 1.0)
    else:
        cutter = Pos(0, 0, -LEAD) * Cylinder(pocket / 2, depth + LEAD, align=_SEATED)
        if through:
            cutter = cutter + Cylinder(relief / 2, depth + through, align=_SEATED)
    placed = HARDWARE.get()
    if placed is not None:
        placed.append((dict(kind="bearing", size=key, slack=float(slack)), at))
    return at * cutter


def pin(at, size, length, fit="press", depth=None, record=True):
    """Cut a hole for a steel pin, a rod, or a screw used as an axle, and record it.

    `at` is the hole's mouth and which way it goes in, as in fasten(). `size` is the
    pin's diameter in mm, `3` for a 3mm dowel pin or `8` for 8mm smooth rod, or a thread
    like "M3" for an ordinary socket-head screw doing a pin's job. `length` is the pin's
    own, as sold. `depth` is how far the hole reaches, the pin's length unless it says;
    a shorter hole leaves the rest of a steel pin standing out of the face. A screw's
    head sits on the face and its shank runs on past `depth`, so its hole goes right
    through the part and the tip comes out into a nut or insert on the far side.

    `fit` is the fit table's: "press" (0.1 over) where the pin is held, "moving" (0.3
    over) where the part turns or slides on it. A pin through two parts is pressed in
    one and moving in the other, so cut the second hole with `record=False` and the
    pin is counted once. One running sideways gets a 45 degree roof.
    """
    if not isinstance(at, Location):
        at = Pos(*at)
    if fit not in FITS:
        raise ValueError(f"pin() has no fit {fit!r}. Pick \"press\" where it is held or \"moving\" where it turns.")
    text = str(size).strip().upper()
    if text in FASTENERS:
        dia = float(text[1:])
        spec = dict(kind="screw", size=text, length=float(length), head="socket", seat="clearance")
    else:
        try:
            dia = float(text.replace("MM", ""))
        except ValueError:
            dia = 0.0
        if not 1 <= dia <= 30:
            raise ValueError(
                f"pin() has no size {size!r}. Give a steel pin's diameter in mm, like 3 or 8, "
                f"or a thread like \"M3\" for a screw used as the pin."
            )
        spec = dict(kind="pin", size=f"{dia:g}", length=float(length))
    if length <= 0:
        raise ValueError(f"pin() needs the pin's length in mm, got {length:g}")
    depth = float(length if depth is None else depth)
    if depth <= 0:
        raise ValueError(f"depth must be positive, got {depth:g}")
    spec["depth"] = depth
    hole_dia = dia + FITS[fit]
    up = _local_up(at)
    if abs(up[2]) < 0.3:
        cutter = _bore(hole_dia, depth, up)
    else:
        cutter = Pos(0, 0, -LEAD) * Cylinder(hole_dia / 2, depth + LEAD, align=_SEATED)
    placed = HARDWARE.get()
    if record and placed is not None:
        placed.append((spec, at))
    return at * cutter


def pin_name(spec):
    """"3 × 20 mm dowel pin" or "8 mm smooth rod, 300 mm long", as a shop lists them."""
    if spec["length"] >= ROD_FROM:
        return f"{spec['size']} mm smooth rod, {spec['length']:g} mm long"
    return f"{spec['size']} × {spec['length']:g} mm dowel pin"


def bearing_name(spec):
    kind, key, (bore, outside, width) = _table(spec["size"])
    if kind == "ball":
        return f"{key} ball bearing ({bore:g} × {outside:g} × {width:g} mm)"
    return f"{key} linear bearing ({bore:g} mm rod)"


def solid(spec):
    """The bearing or pin itself, in the frame of its hole."""
    if spec["kind"] == "bearing":
        _, _, (bore, outside, width) = _table(spec["size"])
        ring = Cylinder(outside / 2, width, align=_SEATED) - Cylinder(bore / 2, width, align=_SEATED)
        return Pos(0, 0, DEPTH_SLACK / 2) * ring
    # Pushed home from the mouth: what the hole cannot take stands out of the face.
    return Pos(0, 0, min(0.0, spec["depth"] - spec["length"])) * Cylinder(float(spec["size"]) / 2, spec["length"], align=_SEATED)


def wall_findings(shape, placed):
    """Each pressed bearing with less than WALL of plastic around it, which splits the
    ring along a layer as the bearing goes in, or lets it creep loose."""
    found = []
    for spec, at in placed:
        if spec["kind"] != "bearing":
            continue
        _, key, (_, outside, width) = _table(spec["size"])
        r = (outside + spec["slack"]) / 2
        # Below a rim chamfer, which only eases the bearing in, like the insert check.
        lead = min(1.0, width / 3)
        ring = Pos(0, 0, lead) * (Cylinder(r + WALL, width - lead, align=_SEATED) - Cylinder(r, width - lead, align=_SEATED))
        up = _local_up(at)
        if abs(up[2]) < 0.3:
            # Leave out the teardrop's roof, which bearing() cut on purpose.
            ring = ring - _bore(2 * r, width + 1, up)
        ring = at * ring
        try:
            missing = (ring - shape).volume / ring.volume
        except Exception:  # a kernel refusal on one ring must not hide the rest of the checks
            continue
        if missing > 0.02:
            mouth = (at * Pos(0, 0, 0)).position
            found.append(Finding(
                "bearing_wall", WARN,
                f"Less than {WALL:g}mm of plastic around the {key} bearing here: the ring splits along a layer as it is pressed in, or lets it creep loose. Give it a boss at least {2 * (r + WALL):.1f}mm across.",
                value=round(missing, 3), where=tuple(round(v, 2) for v in mouth),
                plain=f"The wall around this {key} bearing is thinner than {WALL:g}mm, so it can crack when the bearing is pressed in.",
            ))
    return _once(found, "bearings")
