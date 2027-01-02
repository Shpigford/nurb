"""Cable channels: a U-shaped base and a lid that snaps on, in pieces that join into a run.

A piece is a hub with arms. A straight is two arms back to back, a corner two at 90
degrees, a tee three, a cross four, a wye a stem and two branches, a bend two at any
angle. Every piece shares one cross-section, so any piece butts against any other and
a run along a desk, a wall or a grid is a kit of pieces, each held where it is by its
own mount.

The lid's catches bend in the printed layers, never across them. Each is a finger cut
free from the lid's skirt by a slit at its tip and a slot through the roof beside it,
a cantilever lying along the channel. Its hook faces in with its lead facing down, so
pressing the lid on pushes the finger out until the hook drops into a pocket in the
outside of the base's wall. The lid prints roof down, so every finger lies on the bed
and bends sideways, which lets its hook stand 0.7mm proud and give 0.5mm: 0.6% of
strain on a 24mm finger and 1.0% on the shortest, 20mm, where PLA takes 0.6% again
and again and 1% once; a skirt that flexes across its layers gets
about 0.3. Each finger is recorded as a snap arm, so the strain and layer checks judge
it in the project's material.
"""

import contextvars
import itertools
import math

from build123d import Align, Box, Circle, Cylinder, Location, Plane, Polygon, Pos, Rectangle, Rot, extrude

from .joints import SNUG
from .registry import reject
from .snaps import CLEAR, LAND, LEAD, SNAPS

CHANNELS = contextvars.ContextVar("nurb_channels", default=None)
_LIDS = itertools.count(1)  # names each lid, so channel_print finds its catches

# Each piece's arms as angles in degrees, arm 0 along +x. A bend and a wye take `angle`.
PIECES = {
    "straight": lambda a: (0.0, 180.0),
    "corner": lambda a: (0.0, 90.0),
    "tee": lambda a: (0.0, 90.0, 180.0),
    "cross": lambda a: (0.0, 90.0, 180.0, 270.0),
    "wye": lambda a: (180.0, a, -a),
    "bend": lambda a: (180.0, a),
}
MOUNTS = ("adhesive", "screws", "opengrid", "multiboard")
FLOOR = {"adhesive": 2.0, "screws": 3.0}

ROOF = 2.0  # the lid's top
SKIRT = 2.0  # the lid's skirt, which is each finger's thickness
FIT = SNUG  # between the skirt and the base's wall: slides on by hand, no rattle
DEPTH = 0.7  # how far a finger's hook stands in from the skirt
FINGER = 24.0  # a finger's length, where the arm has room
SHORTEST = 20.0  # ten times its thickness, and the length DEPTH was sized for
SLIT = 0.8  # the cuts that free a finger: two extrusion widths, so they print open
END = 4.0  # skirt kept between a finger's tip and the arm's end, so the end is not a loose flap
APART = 30.0  # between fingers along one long arm
HOOK = 8.0  # how long a hook runs along its finger
BELOW = 1.0  # skirt under a hook
ABOVE = 1.5  # wall kept over a pocket, so the wall's top edge does not crack off
FILL = 0.4  # of the inside a bundle of cables may take: the conduit-fill convention
SHOWN = (4.0, 6.0, 8.0)  # cable diameters the capacity is said for


def _arms(piece, angle, length):
    """((angle, reach), ...) for a piece: every arm reaches length/2 from the centre."""
    if isinstance(piece, str):
        key = piece.strip().lower()
        if key not in PIECES:
            raise ValueError(f"cable_channel() has no piece {piece!r}. Pick one of {', '.join(PIECES)}, or pass the arms' angles in degrees, like (0, 135)")
        if key in ("wye", "bend") and not 15 <= angle <= 165:
            reject(f"a {key} turns from 15 to 165 degrees, not {angle:g}", param="angle")
        angles = PIECES[key](angle)
    else:
        angles = tuple(float(a) for a in piece)
        if len(angles) < 2:
            raise ValueError("a channel piece needs two arms or more, so cables go in one end and out another")
    return tuple((a % 360.0, length / 2) for a in angles)


def _footprint(arms, half, extend=0.0):
    """The piece seen from above, each arm `2 * half` wide, the hub round."""
    shape = Circle(half)
    for angle, reach in arms:
        shape += Rot(0, 0, angle) * Pos((reach + extend) / 2, 0) * Rectangle(reach + extend, 2 * half)
    return shape


def _straight_from(arms, i, side, half, inner):
    """How far from the centre arm i's wall on `side` (+1 left, -1 right) is free of the
    other arms: where a finger may start. `half` is the outside of the widest thing on
    that wall, `inner` the inside of the narrowest."""
    a = arms[i][0]
    out = 0.0
    for j, (b, _) in enumerate(arms):
        delta = ((b - a) * side) % 360.0
        if j == i or not 1e-6 < delta < 180 - 1e-6:
            continue
        r = math.radians(delta)
        y = half if math.cos(r) > 0 else inner
        out = max(out, (half + y * math.cos(r)) / math.sin(r))
    return out


def _along(points, side, start, length):
    """A section across an arm's left wall, as (y, z) points, mirrored onto the right
    wall for side -1, run along the arm from `start` for `length`."""
    section = Polygon(*[(side * y, z) for y, z in points], align=None)
    return Pos(start, 0, 0) * extrude(Plane.YZ * section, length, dir=(1, 0, 0))


def capacity(width, height, diameter):
    """How many cables `diameter` across fit an inside `width` by `height`, at 40% fill."""
    if diameter > min(width, height):
        return 0
    return math.floor(FILL * width * height / (math.pi * diameter**2 / 4))


def cable_channel(piece="straight", length=100.0, width=22.0, height=15.0, angle=45.0, mount="adhesive", wall=2.0):
    """A cable channel piece: `(base, lid)`, the lid seated on the base as it snaps on.

    `piece` is "straight", "corner", "tee", "cross", "wye" or "bend", or the arms'
    angles in degrees for any other junction, like (0, 135). Arm 0 runs along +x; every
    arm reaches `length / 2` from the centre, so a straight is `length` end to end and a
    cross is `length` across both ways. `angle` is how far a bend turns, and how far
    each branch of a wye turns off the stem.

    `width` and `height` are the inside, in mm. `mount` is how the base holds on:
    "adhesive", a flat back for double-sided tape; "screws", a countersunk hole for a
    #6 (3.5mm) wood screw down the middle of each arm; "openGrid" or "Multiboard",
    Multiconnect slots in a 6.5mm back under the arms that run along x, which hang level
    on the wall. The arm ends are open, so pieces butt end to end.

    Pass both to `channel_print` to lay them out as they print. Each lid catch is a
    snap arm the checks judge; a piece without room for two catches is refused.
    """
    mount_key = str(mount).strip().lower().replace(" ", "")
    if mount_key not in MOUNTS:
        raise ValueError(f'cable_channel() has no mount {mount!r}. Pick "adhesive", "screws", "openGrid" or "Multiboard".')
    if width < 6:
        reject(f"a channel {width:g}mm wide inside takes no more than a thread: make it 6mm or more", param="width")
    pocket = DEPTH - FIT + CLEAR  # how deep each hook's pocket goes into the wall
    if wall < pocket + 1.0:
        reject(f"the lid's hooks sit in pockets {pocket:g}mm deep in the wall, which leaves too little behind them: make the wall {pocket + 1:g}mm or more", param="wall")
    arms = _arms(piece, angle, length)
    run = DEPTH / math.tan(math.radians(LEAD))
    tall = 2 * run + LAND
    drop = BELOW + tall + ABOVE + CLEAR
    slope = 1 / math.tan(math.radians(LEAD))
    # Measured down from the wall's top: where the hook's back face crosses the wall's
    # outside, which the pocket's top meets, and the pocket's bottom.
    meets = drop - BELOW - run - LAND - (DEPTH - FIT) * slope - 0.1
    sill = drop - BELOW + CLEAR
    if height < sill + 0.5:
        reject(f"the lid's catches need {sill + 0.5:.1f}mm of wall: make the channel {math.ceil(sill + 0.5):g}mm tall or more", param="height")

    from .pegboards import SLOT_BACK, SLOT_TOP, SLOT_WIDE

    grid = mount_key in ("opengrid", "multiboard")
    floor = SLOT_BACK if grid else FLOOR[mount_key]
    wi = width / 2
    wo = wi + wall
    top = floor + height
    inner = FIT + wo  # the skirt's inside
    outer = inner + SKIRT
    if grid and 2 * wo < SLOT_TOP + SLOT_WIDE + 1.0:
        need = SLOT_TOP + SLOT_WIDE + 1.0 - 2 * wall
        reject(f"a Multiconnect slot needs the channel {SLOT_TOP + SLOT_WIDE + 1.0:g}mm wide outside: make it {math.ceil(need):g}mm wide inside", param="width")

    base = extrude(_footprint(arms, wo), top)
    base -= Pos(0, 0, floor) * extrude(_footprint(arms, wi, extend=1.0), height + 1)
    roof = Pos(0, 0, top) * extrude(_footprint(arms, outer), ROOF)
    skirt = Pos(0, 0, top - drop) * extrude(_footprint(arms, outer) - _footprint(arms, inner, extend=1.0), drop)
    lid = roof + skirt

    # The fingers, and the pocket each catches in, in the base's wall.
    zb = top - drop + BELOW  # the hook's bottom
    cuts, pockets, fingers, starts = [], [], [], []
    for i, (a, reach) in enumerate(arms):
        for side in (1, -1):
            start = _straight_from(arms, i, side, outer, wi) + 1.0
            starts.append(start)
            tip = reach - END - SLIT
            while True:
                long = min(FINGER, tip - start)
                if long < SHORTEST:
                    break
                fingers.append((a, side, tip - long, long))
                tip -= long + APART
    if len(fingers) < 2:
        # Every arm reaches length / 2, so two walls long enough for a finger each set the length.
        need = 2 * (sorted(starts)[1] + SHORTEST + END + SLIT)
        reject(f"this piece has no room for the lid's catches: make it {math.ceil(need):g}mm long or more", param="length")

    held, token = [], next(_LIDS)
    for a, side, root, long in fingers:
        frame = Rot(0, 0, a)
        tip = root + long
        # Free the finger: a slit at its tip, and a slot through the roof along its inside,
        # round at the root so the bend does not start a crack there.
        y_slot = side * (inner - SLIT / 2)
        cuts.append(frame * Pos(tip + SLIT / 2, side * (inner - SLIT + outer + 1) / 2, top - drop - 1) * Box(SLIT, outer + 1 - inner + SLIT, drop + ROOF + 2, align=(Align.CENTER, Align.CENTER, Align.MIN)))
        cuts.append(frame * Pos((root + tip + SLIT) / 2, y_slot, top - 1) * Box(tip + SLIT - root, SLIT, ROOF + 2, align=(Align.CENTER, Align.CENTER, Align.MIN)))
        cuts.append(frame * Pos(root, y_slot, top - 1) * Cylinder(SLIT / 2, ROOF + 2, align=(Align.CENTER, Align.CENTER, Align.MIN)))
        # The hook, standing in from the skirt at the finger's tip, lead underneath.
        hook = [(inner + 0.5, zb), (inner, zb), (inner - DEPTH, zb + run), (inner - DEPTH, zb + run + LAND), (inner, zb + tall), (inner + 0.5, zb + tall)]
        lid += frame * _along(hook, side, tip - HOOK, HOOK)
        # The hook's pocket in the wall's outside. Its top slopes with the hook's back face,
        # so it prints without a bridge and the lid lifts no further than it takes to meet
        # the hook; it is deeper than the hook by CLEAR, so the engaged finger rests unbent.
        def roof_at(y):
            return top - meets + (y - wo) * slope

        y_in, y_out = wo - pocket, wo + 1
        opening = [(y_in, top - sill), (y_out, top - sill), (y_out, roof_at(y_out)), (y_in, roof_at(y_in))]
        pockets.append(frame * _along(opening, side, tip - HOOK - CLEAR, HOOK + 2 * CLEAR))
        # The snap arm's frame: its root on the finger's outer face, along the arm, the hook
        # facing in. On the left wall z runs down from the roof's top, on the right up from the skirt's bottom.
        if side == 1:
            at = Plane(origin=(root, outer, top + ROOF), x_dir=(1, 0, 0), z_dir=(0, 0, -1))
        else:
            at = Plane(origin=(root, -outer, top - drop), x_dir=(1, 0, 0), z_dir=(0, 0, 1))
        at = Location(frame) * Location(at)
        mark_z = (top + ROOF - (zb + run + LAND / 2)) if side == 1 else (zb + run + LAND / 2 - (top - drop))
        held.append(
            (
                {
                    "kind": "arm",
                    "length": long,
                    "thickness": SKIRT,
                    "depth": DEPTH,
                    # A hook this long touches with its inner end first, and the gap to the wall is free.
                    "touch": long - HOOK,
                    "gives": DEPTH - FIT,
                    "taper": False,
                    "often": True,
                    "release": True,
                    "lid": token,
                    "mark": (long - HOOK / 2, SKIRT + DEPTH, mark_z),
                },
                at,
            )
        )
    for cut in cuts:
        lid -= cut
    for pocket_cut in pockets:
        base -= pocket_cut

    if mount_key == "screws":
        from .mounts import wall_screw_hole

        for a, reach in arms:
            x = max(reach / 2, wi + 6)
            base -= wall_screw_hole(Rot(0, 0, a) * Pos(x, 0, floor) * Rot(180, 0, 0), screw="#6", depth=floor)
    elif grid:
        base = _grid(base, arms, wo, wi, floor, mount_key)

    snaps = SNAPS.get()
    if snaps is not None:
        snaps.extend(held)
    # By a number the specs carry, so a copy of the lid made by moving it still finds them.
    lid._nurb_channel_snaps = token
    record = CHANNELS.get()
    if record is not None:
        record.append(dict(width=float(width), height=float(height), mount=mount_key, catches=len(held)))
    return base, lid


def _grid(base, arms, wo, wi, floor, board):
    """Multiconnect slots under the arms that run along x, which hang level on the wall,
    one row for all of them so the slots keep the board's pitch.

    A slot opens down the wall, so a head slides up into it from below: none goes over an
    arm that runs down from the level run, whose floor would be in the head's way."""
    from .pegboards import multiconnect_slots
    from .registry import Rejected

    name = "openGrid" if board == "opengrid" else "Multiboard"
    nothing = f'this piece has no level run long enough for {name} slots under it: make it longer, turn it less, or use "screws" or "adhesive"'
    level = [(a, reach) for a, reach in arms if min(a % 180, 180 - a % 180) < 1e-6]
    if not level:
        reject(f'{name} slots go under an arm that runs level along the wall, and this piece has none: use "screws" or "adhesive"', param="mount")
    others = [(b, r) for b, r in arms if (b, r) not in level]
    lows, highs = [], []
    for a, reach in level:
        # Clear of the arms that leave the level run, so every slot lies under solid floor.
        start = max(_straight_from([(a, reach)] + others, 0, s, wo, wi) for s in (1, -1))
        if start >= reach:
            continue
        lows.append(-reach if abs(a - 180) < 1e-6 else start)
        highs.append(-start if abs(a - 180) < 1e-6 else reach)
    if not lows:
        reject(nothing, param="mount")
    low, high = min(lows), max(highs)
    # Two level arms are one run end to end: an arm leaving between them leaves the floor whole.
    slab = Pos((low + high) / 2, 0, 0) * Box(high - low, 2 * wo, floor, align=(Align.CENTER, Align.CENTER, Align.MIN))
    # A shallow notch in the slab's bottom edge over each arm running down, so no slot is
    # placed in that arm's way while the face stays one face.
    for b, reach in others:
        if math.sin(math.radians(b)) > -1e-6:
            continue
        u = (math.cos(math.radians(b)), math.sin(math.radians(b)))
        corners = [(t * u[0] + w * u[1], t * u[1] - w * u[0]) for t in (0, reach) for w in (-wo, wo)]
        xs = [x for x, _ in corners] + [_cross_x(p, q, -wo) for p in corners for q in corners if (p[1] + wo) * (q[1] + wo) < 0]
        slab -= Pos((min(xs) + max(xs)) / 2, -wo, -1) * Box(max(xs) - min(xs), 4.0, floor + 2, align=(Align.CENTER, Align.CENTER, Align.MIN))
    try:
        slotted = multiconnect_slots(slab, ((low + high) / 2, 0, 0), board=name)
    except Rejected:
        reject(nothing, param="mount")
    return base - (slab - slotted)


def _cross_x(p, q, y):
    """Where the segment p-q crosses the line at height y."""
    t = (y - p[1]) / (q[1] - p[1])
    return p[0] + t * (q[0] - p[0])


def channel_print(base, lid, gap=8.0):
    """The base and its lid side by side as they print: the lid roof down beside the base."""
    from .inplace import print_in_place

    turned = Rot(180, 0, 0) * lid
    box, under = base.bounding_box(), turned.bounding_box()
    move = Pos(0, box.max.Y - under.min.Y + gap, -under.min.Z)
    turned = move * turned
    # The lid's catches were recorded seated on the base; they print where the lid is now.
    mine = getattr(lid, "_nurb_channel_snaps", None)
    snaps = SNAPS.get()
    if snaps is not None and mine is not None:
        moved = Location(move) * Location(Rot(180, 0, 0))
        snaps[:] = [(spec, moved * at) if spec.get("lid") == mine else (spec, at) for spec, at in snaps]
    return print_in_place(base, turned, gap=gap)


def rows(shape):
    """One row per channel piece on the part, for the part's rail."""
    out = []
    for spec in getattr(shape, "_nurb_channels", None) or []:
        out.append(
            {
                **spec,
                "fits": [{"diameter": d, "count": capacity(spec["width"], spec["height"], d)} for d in SHOWN],
            }
        )
    return out
