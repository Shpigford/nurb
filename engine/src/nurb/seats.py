"""Ready-made holders for the boards nurb knows: a frame that snaps in from the front, a slot with a stopper that clicks in
behind the board, a cover that snaps on at the back, and posts and a rim inside.

Each call gives both sides of the fit in one frame, the one of `true_shape`: the board's back at z = 0 round its middle, its
printed side up. So whatever goes in the body and the piece that closes it are placed with the board's own place. Nothing of
them shows on a face but a thin even edge.

Everything that springs lies in the layers of its print, where plastic is strongest. In the frame and the cover it is a bow: a
strip along the edge, fixed at both ends, that gives way sideways as its bump passes the body's edge. It has no free tip to
break off, it prints as a bridge just over the front, and the front hides it. In the stopper it is an arm on each side.
"""

import contextvars

import numpy as np

from . import part_face
from .registry import reject

# The flat tops of the hooks that a part file has drawn from here, as (kind, long side): what `springs` finds them by again.
HOOKS = contextvars.ContextVar("nurb_seat_hooks", default=None)

GAP = 0.25  # mm round the board
CLOSE = 0.3  # mm between a post of the lid and the board
RIM, HIGH, LONG = 2.0, 1.2, 8.0  # mm: how thick the rim is, how far it stands past the board, how long each piece of it is
POST = 5.0  # mm across
DEEP = 60.0  # mm: farther than this from the board, nobody means that wall
BEHIND = 7.0  # mm free behind a board, for the plugs that lie there

PLATE, LOOSE = 2.4, 0.2  # mm: how thick a frame or cover is, and the gap round it
WALL, BEND, BOW = 1.6, 0.9, 1.0  # mm, from the opening out: the skirt, the room a bow bends into, and the bow
BORDER = GAP + WALL + BEND + BOW  # how far a frame reaches past its board
BOW_LONG, BOW_HIGH, UNDER = 28.0, 5.0, 0.8  # mm: its span, its height, and the air it bridges over the front
HOOK, SLACK = 0.55, 0.15  # mm: how far a bump stands out, and the gap beside it
BUMP = 8.0  # mm: how long a bump is along its bow
OFTEN = 0.9, 3.0  # mm: how thick the bow and how long its bump where it comes off again and again, 0.58 %. Its room in the body is the same


def bow_strain(bow, bump):
    """How far a bow is stretched as its bump passes the edge. The bump is flat and stiff, so only what is beside it bends:
    a beam fixed at both ends, pushed at the two ends of the bump."""
    a = (BOW_LONG - bump) / 2
    return 3 * (HOOK - SLACK) * bow * (BOW_LONG - a) / (a**2 * (2 * BOW_LONG - 3 * a))


BOW_STRAIN = bow_strain(BOW, BUMP)  # 0.83 %: PLA takes it now and then (1 %), and not again and again (0.6 %)
ARM, ARM_LONG, LEAD = 1.2, 11.0, 2.6  # mm: an arm of the stopper from its root to its hook, and the slope of every hook on its way in
ARM_STRAIN = 1.5 * (HOOK - SLACK) * ARM / (ARM_LONG - 0.5) ** 2  # 0.65 %, to the middle of its hook. It comes out once in a while

# What stands on the back of a board, which its face from the front can't say: (left, right, top, bottom) on the face as one
# looks at its front, and how far out, with room. Places from the maker's board file, known_parts.CLUE_BOARD. Its port is in `cords.PORTS`.
BACKS = {
    "CLUE": [((21.0, 30.2, 0, 7), 3.2), ((31.0, 38.0, 0, 5.5), 3.2), ((2.0, 10.4, 0, 8), 6.0), ((12.6, 18.6, 0.5, 6), 2.2), ((35.8, 51.4, 2.5, 13.6), 2.4), ((2.0, 8.6, 23.5, 30.5), 3.0)],
}


class _Board:
    """What a holder has to know of a board: its size, what stands on either side, what has to be seen or pressed, its ports and holes."""

    def __init__(self, kind, who):
        from .board_paint import lit
        from .cords import BEND, PLUGS, PORTS, THICK
        from .known_parts import standing

        recipe = getattr(kind, "record", {}).get("face")
        if not recipe:
            raise ValueError(f'{who} needs a board nurb knows, like known("clue")')
        if "runs" not in kind.record and "batter" in kind.name.lower():
            raise ValueError(f"{who} is for boards, and would hide the lid and the switch of a battery holder. Give the holder a pocket as deep as it is, open at its switch and its wire, and snap_cover() over the side with its lid")
        face, back = part_face.of(kind.record), BACKS.get(recipe.get("name"), [])
        self.name, self.w, self.h, self.thick, self.corner = recipe.get("name", kind.name), face.w, face.h, face.thick, min(recipe.get("corner", 0.5), 5.0)
        w, h = self.w, self.h
        stands = list(standing(recipe, w, h))
        self.before = [(box, high) for _, box, high in stands]
        self.looks = [("round", _wider(box, 0.5)) for it, box, _ in stands if it["piece"] == "round" and it.get("kind") in ("lens", "mesh")]
        if glass := lit(recipe):  # only what lights up is seen, and the edge of its glass is hidden
            x, y, across, down = glass
            self.looks.append(("screen", (x, x + across, y, y + down)))
        self.pressed = []
        for it in recipe["pieces"]:
            if it["piece"] in ("button", "light"):
                r, high = (3.4, 5.0) if it["piece"] == "button" else (1.1, 0.4)  # its buttons are blocks of 6 mm that reach through a frame
                for x, y in it["at"] if isinstance(it["at"][0], (list, tuple)) else [it["at"]]:
                    self.pressed.append(((x - r, x + r, y - r, y + r), high))
                    self.looks.append((it["piece"], (x - r, x + r, y - r, y + r)))
        self.after = [(box, 2.0) for box in _soldered(recipe, kind)] + back
        hidden = PORTS.get(kind.record["name"], {})  # ports that its face doesn't show, on its back
        below = part_face.from_below(kind.record, face) or bool(hidden)
        self.ports = [(face.pins[pin], face.outs[pin]) for pin, end in face.ends.items() if end == "port" and pin.startswith("USB") and "GND" not in pin] or [(at, way) for at, way, _ in hidden.values()]
        for (x, y), (ox, oy) in self.ports:
            (self.after if below else self.before).append(((x - 7, x + 7, max(0, y - 6), min(h, y + 8)) if oy else (max(0, x - 8), min(w, x + 8), y - 7, y + 7), 3.0))
        self.port_z = -1.35 if below else self.thick + 1.35
        # The way for a plug: as wide and thick as it is with a millimeter round it, and as long as it is with the bend of its cable.
        plug = next((pin["end"] for pin in kind.record["pins"].values() if pin.get("end") in PLUGS), "usb-micro")
        wide, thick, *stiff = PLUGS[plug]
        self.plug, self.plug_long = (wide + 2, thick + 2), sum(stiff) + BEND + THICK[plug] + 2
        self.holes = [(it["across"], x, y) for it in recipe["pieces"] if it["piece"] == "hole" for x, y in it["at"] if it["across"] >= 2.0]

    def spot(self, x, y, z=0.0):
        from build123d import Pos

        return Pos(x - self.w / 2, self.h / 2 - y, z)

    def block(self, box, low, high, more=0.0):
        """A box over a place on the face, from one height to another."""
        from build123d import Box

        x0, x1, y0, y1 = box
        return self.spot((x0 + x1) / 2, (y0 + y1) / 2, (low + high) / 2) * Box(x1 - x0 + 2 * more, y1 - y0 + 2 * more, high - low)

    def windows(self, low, high):
        """What has to be seen or pressed, as cutters between two heights."""
        from build123d import Cylinder, Part

        out = Part()
        for name, (x0, x1, y0, y1) in self.looks:
            out += self.block((x0, x1, y0, y1), low, high) if name != "light" and name != "round" else self.spot((x0 + x1) / 2, (y0 + y1) / 2, (low + high) / 2) * Cylinder((x1 - x0) / 2, high - low)
        return out


def _drew(kind, long):
    hooks = HOOKS.get()
    if hooks is not None:
        hooks.add((kind, round(long, 3)))


def springs(leaf):
    """What gives way when this snaps in, as `snaps.bends` tells it, found by the flat tops of its hooks: 1 mm across, and as
    long as they were drawn. Looked for on the finished part, because a file turns a frame before it hands it over."""
    from build123d import GeomType

    out, hooks = [], getattr(leaf, "_nurb_seat_hooks", None) or ()
    for face in leaf.faces().filter_by(GeomType.PLANE) if hooks else ():
        for kind, long in hooks:
            if abs(face.area - long) > 0.02 or len(edges := sorted(face.edges(), key=lambda e: e.length)) != 4 or abs(edges[0].length - 1) > 0.01:
                continue
            at, normal = np.array(tuple(face.center())), np.array(tuple(face.normal_at()))
            side = np.array(tuple(edges[-1] % 0.5))
            across = np.cross(side, normal)  # the 1 mm
            if kind == "bow":
                out.append({"kind": "bow", "at": at - normal * HOOK, "along": side, "out": normal, "long": BOW_LONG, "thick": BOW if long == BUMP else OFTEN[0], "wide": BOW_HIGH + 2, "deep": HOOK})
            else:
                # Its root is where the rest of the stopper is.
                along = across * (np.sign(across @ (at - np.array(tuple(leaf.center())))) or 1.0)
                out.append({"kind": "arm", "at": at - normal * HOOK - along * (ARM_LONG - 0.5), "along": along, "out": normal, "long": ARM_LONG, "thick": ARM, "wide": long, "deep": HOOK})
    return out


def _outline(w, h, r):
    """A rectangle with round corners. The kernel has no arc of radius 0, so square ones are a plain rectangle."""
    from build123d import Rectangle, RectangleRounded

    return RectangleRounded(w, h, r) if r > 0.001 else Rectangle(w, h)


def _flat(w, h, r, low, high):
    from build123d import Pos, extrude

    return Pos(0, 0, low) * extrude(_outline(w, h, min(r, min(w, h) / 2 - 0.1)), high - low)


def _corner(corner, width, height):
    """A radius that an opening of this size can have."""
    if not 0 <= corner < min(width, height) / 2:
        reject(f"corner goes from 0, for square corners, to under {min(width, height) / 2:g}mm in an opening of {width:g} x {height:g}mm, not {corner:g}mm", param="corner")


def _snapped(w, h, r, busy=(), lift=-1, often=False):
    """(room, plate) for a plate with a skirt that snaps into an opening of w x h: its outside at z = 0, everything else
    below. `busy` are the sides something else comes through: "x" or "y", and `lift` the end with the notch that opens it, 0 for none."""
    from build123d import Box, Plane, Polygon, Pos, Rot, extrude

    bow, bump_long = OFTEN if often else (BOW, BUMP)
    out_w, out_h, low = w + 2 * (BORDER - GAP), h + 2 * (BORDER - GAP), -PLATE - UNDER - BOW_HIGH
    fits = [side for side, long in (("x", h), ("y", w)) if long >= BOW_LONG + 2]
    if not fits:
        raise ValueError(f"a snapped plate needs one side of {BOW_LONG + 2:g} mm or more for its springs, and this opening is {w:g} x {h:g} mm")
    side = next((one for one in fits if one not in busy), fits[0])
    edge = (out_w if side == "x" else out_h) / 2
    plate = _flat(out_w, out_h, r + BORDER, low, 0) - _flat(w, h, r, low - 1, -PLATE)
    room = _flat(out_w + 2 * LOOSE, out_h + 2 * LOOSE, r + BORDER + LOOSE, low - 0.1, 3)
    top, bottom = -PLATE - UNDER, low
    middle = (top + bottom) / 2
    for turn in (0, 180) if side == "x" else (90, 270):
        at = Rot(0, 0, turn) * Pos(edge, 0, 0)
        plate -= at * Pos(-(bow + BOW + BEND) / 2, 0, (top + low) / 2 - 0.5) * Box(BOW + BEND - bow, BOW_LONG, top - low + 1)
        plate -= at * Pos(-(BOW + BEND) / 2 + 0.5, 0, top + UNDER / 2) * Box(BOW + BEND + 1, BOW_LONG, UNDER)
        # Sloped on both sides: one lets it in, and the other lets it out again.
        bump = [(-0.2, middle + 2.0), (HOOK, middle + 1.25), (HOOK, middle + 0.25), (-0.2, middle + 0.25 - LEAD)]
        plate += at * (Plane.XZ * extrude(Polygon(*bump, align=None), bump_long / 2, both=True))
        room += at * Pos(LOOSE / 2 + 0.3, 0, middle) * Box(LOOSE + 0.6, 9, 4.6)
    _drew("bow", bump_long)
    if lift:  # a fingernail or a coin goes in here
        room += Pos(0, lift * (out_h / 2 + 0.6), -PLATE / 2 - 0.4) * Box(16, 2.4, PLATE + 0.8) if side == "x" else Pos(lift * (out_w / 2 + 0.6), 0, -PLATE / 2 - 0.4) * Box(2.4, 16, PLATE + 0.8)
    return room, plate


def snap_frame(kind, cable=True, often=False):
    """A board behind a thin frame that snaps in from the front: `(block, pocket, frame)`.

    All three lie where `true_shape(kind)` lies, so place each with the board's own place, `at`. In the body's file
    `body + at * block - at * pocket`: the block is the plastic the pocket needs round it, for a hollow body or a thin one, and
    its front is where the body's face belongs. The frame is a part of its own, flush with that face, with openings for the screen,
    the buttons and the lights. It prints face down, `Rot(180, 0, 0) * frame`. In the assembly
    `at * Rot(180, 0, 0) * use("frame")`. Print the body on its back, so that the pocket looks up.

    cable: a way for a USB plug from the port, open to the back, so that it can be plugged in when all is together. False when it
        gets its power another way.
    often: True when the frame comes off again and again. Its springs then bend easier, and the body stays the same.
    The cable leaves on the side of the board's port. When that is the top, turn the board round, `at * Rot(0, 0, 180)`, and
    turn the picture in its program."""
    from build123d import Box, Part, Pos

    b = _Board(kind, "snap_frame()")
    under = b.thick + LOOSE  # where the frame ends over the board
    lift = Pos(0, 0, under + PLATE)
    busy = {"y" if oy else "x" for _, (_, oy) in b.ports} if cable else ()
    lift_at = next((ox - oy for _, (ox, oy) in b.ports), -1)  # the notch goes where the cable leaves, which is the side nobody looks at
    room, plate = (lift * one for one in _snapped(b.w + 2 * GAP, b.h + 2 * GAP, b.corner, busy, lift=lift_at, often=often))
    block = lift * _flat(b.w + 2 * BORDER + 6, b.h + 2 * BORDER + 6, b.corner + BORDER + 2, -PLATE - UNDER - BOW_HIGH - 2, 0)
    pocket = room + _flat(b.w + 2 * GAP, b.h + 2 * GAP, b.corner, -BEHIND, under + 0.01)
    half, taken = POST / 2, [box for box, _ in b.after]
    ledges = Part()
    for x, y in _spots(b.w, b.h, [_wider(box, 0.5) for box in taken]):
        ledges += b.block((x - half, x + half, y - half, y + half), -BEHIND - 1, 0)
    # The frame's skirt goes down round them. In 1.53.1 they had square corners and its own were round, so it never went all
    # the way in. Now each leaves room for the other: a frame printed anew goes into a body from then.
    plate -= Pos(0, 0, (under - BEHIND) / 2) * Box(b.w + 2 * GAP, b.h + 2 * GAP, under + BEHIND)
    pocket -= ledges & _flat(b.w + 2 * (GAP - LOOSE), b.h + 2 * (GAP - LOOSE), max(b.corner - LOOSE, 0.1), -BEHIND - 1, 0)
    way = Part()
    for port in b.ports if cable else ():
        way += _way_out(b, port, b.plug_long, -DEEP, under)
    for box, high in b.before:
        if high > LOOSE:
            deep = min(b.thick + high + 0.4, under + PLATE - 0.8)
            plate -= b.block(box, b.thick, deep, 0.2)
            for (x0, x1, y0, y1), _ in b.pressed:  # no thin web between the glass and a button beside it
                between = (x1 - 0.1, box[0], y0, y1) if x1 < box[0] else (box[1], x0 + 0.1, y0, y1)
                if 0 < between[1] - between[0] < 1.4 and y0 > box[2] and y1 < box[3]:
                    plate -= b.block(between, b.thick, deep)
    frame = plate - b.windows(b.thick, under + PLATE + 1) - way
    return block, pocket + way, frame.solids().sort_by(lambda one: one.volume)[-1]


def _wider(box, by):
    x0, x1, y0, y1 = box
    return x0 - by, x1 + by, y0 - by, y1 + by


def _way_out(b, port, long, low, high):
    """The room for a plug straight out of a port, between two heights."""
    from build123d import Box

    (x, y), (ox, oy) = port
    size = (b.plug[0], long + 6, high - low) if oy else (long + 6, b.plug[0], high - low)
    return b.spot(x + ox * (long - 6) / 2, y + oy * (long - 6) / 2, (low + high) / 2) * Box(*size)


def snap_opening(body, width, height, at, corner=3.0, cable=None, down=False):
    """`body` with an opening that snap_cover() closes: at the back or the bottom of a hollow body, or in its front. Returns the new body.

    body: the printed piece, hollow, in its own file. An opening that is there already may be as large as it likes.
    width, height: the opening, big enough for what goes in through it. The frame round it reaches the body's walls by itself.
    at: the middle of the opening on the body's outside, with +Z out of it and +Y up: `Pos(0, 40, 56) * Rot(-90, 0, 0) * Rot(0, 0, 180)`
        for a back that looks at +Y.
    cable: a way for a power cable under the cover, at its lower edge: (kind, place) of the board it goes into, as in
        `(CLUE, AT)`, or how many mm it is from the middle to the right, seen from outside. Give snap_cover() the same.
    down: True when this opening looks at the bed as the body prints, like one in a front that prints face down. Otherwise the
        body prints with its other end down. Neither needs supports."""
    from build123d import Box, Face, Part, Plane, Pos, RectangleRounded, extrude, loft, section

    _corner(corner, width, height)
    x = _cable_at(cable, at)
    room, _ = _snapped(width + 1, height + 1, corner, {"y"} if x is not None else (), 0 if x is not None else -1)
    local, edge = at.inverse() * body, BORDER - GAP + 0.5 + LOOSE  # from the opening to the outside of what goes in
    low = -PLATE - UNDER - BOW_HIGH - 0.1  # where the cover's skirt ends
    ledge = low - (edge + 1 if down else 2)

    def filled(z):
        """The body's outline at this height, with all that is inside it."""
        faces = section(local, section_by=Plane.XY.offset(z)).faces()
        return Pos(0, 0, -z) * max((Face(face.outer_wire()) for face in faces), key=lambda face: face.area) if faces else None

    inside = [face for z in (-0.5, low / 2, ledge) if (face := filled(z))]
    if not inside:
        raise ValueError("snap_opening(): there is nothing of the body at that place. Check at: it lies on the body's outside, with +Z out of it")
    least = inside[0]  # the narrowest of them, where the walls lean or have an edge
    for face in inside[1:]:
        least = least & face or least
    box = least.bounding_box()
    needs = edge + 1.2

    def fits(w, h, r):
        over = RectangleRounded(w + 2 * needs, h + 2 * needs, r + needs) - least
        return not over or over.area < 0.5

    if not fits(width, height, corner):
        # What would: rounder corners first, as the case has them, and then a smaller opening.
        found = next(((width - less, height - less, r) for less in range(0, int(min(width, height)) - 16, 2) for r in range(3, 25) if 2 * r < min(width, height) - less and fits(width - less, height - less, r)), None)
        hint = "Move it to the middle of the body" if found is None else f"Take {found[0]:g} x {found[1]:g} mm with corner={found[2]}, here and in snap_cover()"
        raise ValueError(
            f"snap_opening(): a cover for {width:g} x {height:g} mm with corner={corner:g} doesn't fit the body there, which is {box.size.X:.0f} x {box.size.Y:.0f} mm, from ({box.min.X:.0f}, {box.min.Y:.0f}) to "
            f"({box.max.X:.0f}, {box.max.Y:.0f}) round the middle of the opening. It takes {needs:.1f} mm more than the opening on each side. {hint}"
        )
    if down:
        wide = corner + BORDER + LOOSE  # the room for the skirt has these corners, and the slope under it narrows them with the rest
        corner = max(0.1, wide - edge)
        least = least & RectangleRounded(width + 2 * needs + 3, height + 2 * needs + 3, corner + needs)  # it stands on the front itself, and a ring is enough
    frame = Pos(0, 0, ledge) * extrude(least, -ledge) - _flat(width, height, corner, ledge - 1, 1)
    if down:
        # The skirt ends on a slope, because a ledge would hang in the air there.
        frame -= loft([Pos(0, 0, low - edge) * _outline(width, height, corner), Pos(0, 0, low) * RectangleRounded(width + 2 * edge, height + 2 * edge, wide)])
    else:
        # It grows out of the walls at 45 degrees, from as deep as they are away.
        round_ = min(corner, min(width, height) / 2 - 0.1)
        away = lambda p: np.hypot(max(abs(p.X) - width / 2 + round_, 0), max(abs(p.Y) - height / 2 + round_, 0)) - round_  # noqa: E731
        far = max(away(edge_ @ t) for edge_ in least.edges() for t in np.linspace(0, 1, 9)) + 0.1
        deep = filled(ledge - far) or least
        cone = loft([Pos(0, 0, ledge - far) * RectangleRounded(width + 2 * far, height + 2 * far, corner + far), Pos(0, 0, ledge) * RectangleRounded(width, height, max(corner, 0.05))])  # from a plain rectangle the slope would bulge
        slope = Pos(0, 0, ledge - far) * extrude(least & deep, far) - cone
        frame += slope
    if x is not None:
        frame -= Pos(x, -height / 2 - 100, -100) * Box(CORD, 200.1, 220)
    cut = Part() + room + _flat(width, height, corner, ledge - 0.01, 1)
    # Joined where the body is, so that what it remembers of its screws stays true: they follow where the returned piece was moved to.
    return body + at * frame - at * cut


CORD = 12.8  # mm: wide enough that a plug goes through too


def snap_cover(width, height, corner=3.0, cable=None, at=None, often=False):
    """The cover for snap_opening(), with the same numbers. A part of its own, flush with the body.

    It lies round the middle of the opening, its outside at z = 0 looking to +Z, so `at * cover` puts it in its place. It prints with
    that side down, `Rot(180, 0, 0) * cover`. A notch at its lower edge takes a fingernail or a coin, or the way of the cable does.
    cable: the same as in snap_opening(). With the place of a board it needs at too, the one of snap_opening().
    often: True when it comes off again and again, like over batteries. Its springs then bend easier, and the opening stays the same.
    hold_board(cover, ..., closes=True) puts posts on it that keep a board in its seat."""
    from build123d import Box, Pos

    _corner(corner, width, height)
    x = _cable_at(cable, at)
    _, cover = _snapped(width + 1, height + 1, corner, {"y"} if x is not None else (), often=often)
    if x is None:
        return cover
    up = -height / 2 + 8.4  # a plug lies in there, however low the opening is
    return cover - Pos(x, up - 50, 0) * Box(CORD, 100, 60)


def _cable_at(cable, at):
    """How far to the right of the opening's middle a cable goes out, or None without one."""
    if cable is None or isinstance(cable, (int, float)):
        return cable
    if at is None:
        raise ValueError("snap_cover(): with the place of a board as cable, give at too, the same as in snap_opening()")
    kind, place = cable
    b = _Board(kind, "snap_opening()")
    if not b.ports:
        raise ValueError(f"nurb doesn't know where the port of the {kind.name} is. Say cable= in mm from the middle of the opening to the right")
    (x, y), (ox, oy) = b.ports[0]
    turn = at.inverse() * place
    start, end = ((turn * b.spot(x + ox * d, y + oy * d, b.port_z)).position for d in (0, 10))
    if start.Y - end.Y < 9:
        raise ValueError("snap_opening(): the board's port doesn't look at the lower edge of the opening, so its cable can't leave there by itself. Turn the board, or say cable= in mm from the middle to the right")
    return round(float(start.X), 2)


def slide_in(kind, way="down", length=20.0, through=12.0):
    """A board that slides into a slot along its edges, and a stopper that clicks in after it: `(slot, stopper)`.

    Both lie where `true_shape(kind)` lies, so place each with the board's own place, `at`. In the body's file `body - at * slot`:
    the body has to be solid round the board. The stopper is a part of its own, and `at * use("stopper")` puts it there. It prints as it lies.

    way: where the board comes in from, seen from its front: "down", "up", "left" or "right". Take the side nobody looks at.
    length: how far it is from the board to the body's outside there. The stopper ends flush with it.
    through: how far the openings for the screen and the buttons go to the front."""
    from build123d import Box, Part, Pos, Rot

    b = _Board(kind, "slide_in()")
    ways = {"up": (0, 0), "left": (90, 1), "down": (180, 0), "right": (270, 1)}
    if way not in ways:
        raise ValueError(f'slide_in(): way is "down", "up", "left" or "right", not {way!r}')
    if length < 18:
        raise ValueError("slide_in(): the stopper needs 18 mm between the board and the body's outside")
    turn, across = ways[way]
    wide, tall = (b.h, b.w) if across else (b.w, b.h)
    out = Rot(0, 0, turn)  # +Y is the way out from here on
    front = b.thick + max([high for _, high in (*b.before, *b.pressed)], default=0) + 0.5
    edge = 2.0  # mm of the board that lie in the slot on each side
    inner = wide - 2 * edge

    def profile(start, end, less):
        """The slot's section along the way: the board with its edges, and the room for what stands on both its sides."""
        low, high = -BEHIND, front
        flat = Box(wide + 2 * GAP - 2 * less, end - start, b.thick + 0.4 - 2 * less)
        deep = Box(inner - 2 * less, end - start, high - low - 2 * less)
        return Pos(0, (start + end) / 2, b.thick / 2) * flat + Pos(0, (start + end) / 2, (low + high) / 2) * deep

    top = tall / 2
    slot = profile(-top - GAP, top + length + 1, 0)
    long, tip, free = ARM_LONG, top + 1.5, inner / 2 - SLACK
    _drew("arm", front + BEHIND - 2 * SLACK)
    stopper = profile(top + 0.3, top + length, SLACK)
    low, high = -BEHIND + SLACK, front - SLACK
    for side in (1, -1):
        # An arm along each side of it, that bends inward in the layers.
        cut = Pos(side * (free - ARM - BEND / 2), tip + (long + LEAD) / 2 - 1, (low + high) / 2) * Box(BEND, long + LEAD + 2, high - low + 2)
        ear = Pos(side * (free + 3), top + length / 2, b.thick / 2) * Box(6, length + 2, b.thick + 2)
        stopper = stopper - cut - ear
        stopper += Pos(side * (free - 0.01), 0, 0) * _wedge(side, tip, low, high, 0)
        slot += Pos(side * inner / 2, 0, 0) * _wedge(side, tip, low - SLACK, high + SLACK, 0.1)
    # The board's edges end where the stopper begins, so it needs feet that reach them.
    lift = Pos(0, top + length, front - SLACK) * Box(14, 3, 1.8)
    windows = b.windows(0, b.thick + through)
    ways_out = Part()
    for port in b.ports:
        (_, _), (ox, oy) = port
        if (ox, oy) == {"up": (0, -1), "down": (0, 1), "left": (-1, 0), "right": (1, 0)}[way]:
            ways_out += _way_out(b, port, length + 10, b.port_z - b.plug[1] / 2, b.port_z + b.plug[1] / 2)
    stopper = (out * (stopper - lift)) - ways_out
    return out * slot + windows + ways_out, stopper.solids().sort_by(lambda one: one.volume)[-1]


def _wedge(side, tip, low, high, grow):
    """The hook at the end of an arm of the stopper, or the notch it clicks into."""
    from build123d import Box, Polygon, Pos, extrude

    if grow:
        return Pos(side * HOOK / 2, tip + 2.2, (low + high) / 2) * Box(HOOK + 0.1, 4.8, high - low)
    line = [(-side * 0.2, tip), (side * HOOK, tip + LEAD), (side * HOOK, tip + LEAD + 1), (-side * 0.2, tip + LEAD + 1.75)]
    return Pos(0, 0, low) * extrude(Polygon(*line, align=None), high - low, dir=(0, 0, 1))


def hold_board(body, kind, at, wall="behind", closes=False, through=12.0, clear=()):
    """`body` with a seat inside it for a board nurb knows. Returns the new body.

    body: the printed piece, in its own file.
    kind: the board, like known("clue"), the same as in device().
    at: where it lies in this piece, the same place as in `at * true_shape(kind)`.
    wall: where this piece's wall is, seen from the board: "front" for the one its printed side looks at, with the window
        for its screen, or "behind" for the floor or the back it stands on.
    closes: True for the lid or cover that goes on last. It gets only posts, which end 0.3 mm before the board.
    through: how many mm the openings go outward from the board. More for a thick wall.
    clear: what else is there, as solids in this piece's own file, like the board behind this one: `[AT_2 * true_shape(PUMP_BOARD)]`.
        The posts and the rim stay 0.6 mm away from it.

    The first piece gets posts under the board and a rim round it, or posts with pilot holes when the board has holes for
    screws, and those screws are drawn and listed. Then nothing has to close it. A board without holes needs both pieces."""
    from build123d import Box, Part, Pos, Rot

    from .holes import _placed

    if wall not in ("front", "behind"):
        raise ValueError(f'hold_board(): wall is "front" or "behind", not {wall!r}')
    b, at = _Board(kind, "hold_board()"), _placed(at, "hold_board()")
    front, way = wall == "front", 1 if wall == "front" else -1
    mine = [*b.before, *b.pressed] if front else b.after
    screwed = not closes and len(b.holes) > 1
    others = _solids(at, clear)
    # A post goes from the board to the wall, and the rim from the wall past the board.
    post = lambda box: _apart(b, others, box, *((b.thick, DEEP) if front else (-DEEP, 0)))  # noqa: E731
    rim = lambda box: _apart(b, others, box, *((-HIGH, DEEP) if front else (-DEEP, b.thick + HIGH)))  # noqa: E731
    spots = _corners(b) if screwed else _spots(b.w, b.h, [_wider(box, 0.5) for box, _ in mine], post)
    gap = CLOSE if closes else 0.0
    start = b.thick + gap if front else -gap
    frame = at.inverse() * body

    def grown(box):
        """A block from the board to this piece's wall, as far as the wall is away there."""
        ends = lambda one: one.bounding_box().max.Z if front else one.bounding_box().min.Z  # noqa: E731
        near = lambda one: one.bounding_box().min.Z if front else one.bounding_box().max.Z  # noqa: E731
        left = [one for one in (b.block(box, *sorted((start, start + way * DEEP))) - frame).solids() if abs(near(one) - start) < 0.01]
        far = max((abs(ends(one) - start) for one in left), default=0.0)
        if far > DEEP - 0.01:
            there = (b.block(box, *sorted((b.thick - start, b.thick - start - way * DEEP))) & frame) if not closes else None
            hint = f"It has one on the other side, so take wall={'behind' if front else 'front'!r}, or turn the board over" if there else "Check at, which is the place the board has in this piece's own file, and wall"
            raise ValueError(f"hold_board(): this piece has no wall {'in front of' if front else 'behind'} the board within {DEEP:g} mm. {hint}")
        return left

    half = POST / 2
    out = frame
    for x, y in spots:
        box = [x - half, x + half, y - half, y + half]
        for (px, py), (_, oy) in () if closes else b.ports:
            # A plug's way that only grazes a post would leave a sliver of it, so the post ends there.
            low, mid = (0, px) if oy else (2, py)
            box[low], box[low + 1] = (edge if 0 < way_in * (edge - end) < 0.1 else end for end, edge, way_in in ((box[low], mid + b.plug[0] / 2, 1), (box[low + 1], mid - b.plug[0] / 2, -1)))
        for one in grown(box):
            out += one
    if not closes and not screwed:
        past = b.thick if front else 0.0
        for box in _rim(b.w, b.h, [box for box, high in (*b.before, *b.pressed, *b.after) if high > 0.5], rim):
            for one in grown(box):
                out += one
            out += b.block(box, *sorted((past, past - way * (b.thick + HIGH))))

    # Room for what stands out, then the openings.
    cuts = Part()
    for box, high in b.before if front else b.after:
        cuts += b.block(box, *sorted((b.thick if front else 0.0, (b.thick if front else 0.0) + way * (high + 0.5))), 0.5)
    if front:
        cuts += b.windows(b.thick, b.thick + through)
    for port in b.ports:
        cuts += _way_out(b, port, through, b.port_z - b.plug[1] / 2, b.port_z + b.plug[1] / 2)
    out = at * (out - cuts)
    return _screws(out, at, [(b.holes[0][0], x, y) for x, y in spots], b.spot, b.thick, front) if screwed else out


def _corners(b):
    """The hole nearest to each corner: four screws hold any board, however many holes it has."""
    return list(dict.fromkeys(min(((x, y) for _, x, y in b.holes), key=lambda p: np.hypot(p[0] - x, p[1] - y)) for x, y in ((0, 0), (b.w, 0), (0, b.h), (b.w, b.h))))


def _solids(at, clear):
    """What a seat keeps clear of, round the board."""
    from .builder import to_mesh
    from .standing import _solid

    return [_solid(to_mesh(at.inverse() * one, 0.1)) for one in clear]


def _apart(b, others, box, low, high):
    """Is this box over the face free of them, with room round it?"""
    import manifold3d

    if not others:
        return True
    x0, x1, y0, y1 = _wider(box, 0.6)
    room = manifold3d.Manifold.cube((x1 - x0, y1 - y0, high - low)).translate((x0 - b.w / 2, b.h / 2 - y1, low))
    return all((room ^ one).volume() < 1e-6 for one in others)


def _screws(body, at, holes, spot, thick, front):
    """Pilot holes in the posts, and the screws that go through the board into them."""
    from build123d import Rot

    from .boards import _pilot
    from .checks import inside
    from .holes import HARDWARE, STOCK_LENGTHS

    placed, turn = HARDWARE.get(), Rot(0, 0, 0) if front else Rot(180, 0, 0)
    for across, x, y in holes:
        size = "M3" if across >= 3 else "M2.5" if across >= 2.4 else "M2"
        mouth = at * spot(x, y, thick if front else 0) * turn
        room = next((far for far in np.arange(12, 1, -0.5) if inside(mouth * _probe(far), body) > 0.99), 0)
        fits = [n for n in STOCK_LENGTHS if 1.5 * float(size[1:]) <= n - thick <= room - 1]
        if not fits:
            raise ValueError(f"hold_board(): the board lies too close to its wall for a {size} screw. Move it 6 mm or more away from it")
        body = body - mouth * _pilot(size, fits[-1] - thick + 0.5)
        if placed is not None:
            placed.append((dict(kind="screw", size=size, length=float(fits[-1]), head="tapping", seat="clearance"), at * spot(x, y, 0 if front else thick) * turn))
    return body


def _probe(far):
    from build123d import Align, Cylinder

    return Cylinder(1, far, align=(Align.CENTER, Align.CENTER, Align.MIN))


def _soldered(recipe, kind):
    """The rows of solder points on the back."""
    if any(pin.get("end") == "hole" for pin in kind.record["pins"].values()):
        for it in recipe["pieces"]:
            if it["piece"] == "pins" and not it.get("header"):
                (x0, y0), (x1, y1) = it["from"], it["to"]
                yield min(x0, x1) - 1, max(x0, x1) + 1, min(y0, y1) - 1, max(y0, y1) + 1


def _free(box, taken):
    x0, x1, y0, y1 = box
    return all(x1 <= a or x0 >= b or y1 <= c or y0 >= d for a, b, c, d in taken)


def _spots(w, h, taken, free=lambda box: True):
    """Up to four places for a post, each as near to its corner as there is room."""
    half, out = POST / 2, []
    places = [(x, y) for x in np.arange(half, w - half + 0.01, 0.5) for y in np.arange(half, h - half + 0.01, 0.5) if _free(box := (x - half, x + half, y - half, y + half), taken) and free(box)]
    for corner in ((0, 0), (w, 0), (0, h), (w, h)):
        near = [(x, y) for x, y in places if all(abs(x - a) >= POST or abs(y - b) >= POST for a, b in out) and abs(x - corner[0]) <= w / 2 and abs(y - corner[1]) <= h / 2]
        if near:
            out.append(min(near, key=lambda p: np.hypot(p[0] - corner[0], p[1] - corner[1])))
    if len(out) < 3:
        raise ValueError("hold_board(): too much stands on that side of the board for posts. Hold it from the other side, or by its edges")
    return [(float(x), float(y)) for x, y in out]


def _rim(w, h, taken, clear=lambda box: True):
    """Two pieces of rim along each edge, as near to its ends as nothing sticks out there, and shorter where that leaves little room."""
    grown = lambda x0, x1, y0, y1: (x0 - 0.7, x1 + 0.7, y0 - 0.6, y1 + 0.6) if abs(y1 - y0 - RIM) < 1e-6 else (x0 - 0.6, x1 + 0.6, y0 - 0.7, y1 + 0.7)  # noqa: E731
    for edge, box in (
        (w, lambda a, b: (a, b, -GAP - RIM, -GAP)), (w, lambda a, b: (a, b, h + GAP, h + GAP + RIM)),
        (h, lambda a, b: (-GAP - RIM, -GAP, a, b)), (h, lambda a, b: (w + GAP, w + GAP + RIM, a, b)),
    ):
        for long in (LONG, 5.0, 2.6):
            free = [float(a) for a in np.arange(0, edge - long + 0.01, 0.1) if _free(grown(*box(a, a + long)), taken) and clear(box(a, a + long))]
            if free:
                yield from (box(a, a + long) for a in dict.fromkeys((free[0], free[-1])))
                break
