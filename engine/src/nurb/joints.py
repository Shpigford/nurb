"""Dovetails, puzzle joints and a sliding lid: two printed pieces that lock by shape.

A joint between two printed pieces is a tongue on one and the same shape, a clearance
larger, cut from the other. Drawn by hand the clearance is the part that goes wrong:
zero and the pieces never go together, a guess and they rattle. So each joint here
comes as a pair, the tongue and its socket, with the socket grown by the fits table's
number, and refuses a clearance under the table's floor.

Every tongue is a prism standing up, so the two pieces slide together along Z and each
prints flat with straight walls. The sliding lid is the one exception, a lid that runs
along Y in a dovetail track cut into the top of a box's walls, its edges sloped 45
degrees so neither the lid nor the box overhangs.
"""

import math

from build123d import Circle, Kind, Plane, Polygon, Pos, Rectangle, extrude, offset

from .inplace import MOVING
from .measurements import FLOOR
from .registry import reject

SNUG = 0.2  # the fits table's snug pair: slides on by hand, no rattle
ANGLE = 15.0  # a dovetail's flare from straight, in degrees
TONGUE = 1.0  # how far a sliding lid's edge reaches into each wall
LIP = 1.0  # straight edge above and below a lid's slope, so neither the lid nor the wall's lip is a knife edge
WALL_LEFT = 1.0  # the wall a lid's track must leave behind it


def _clearance(clearance, least=FLOOR):
    if not isinstance(clearance, (int, float)) or clearance < least - 1e-9:
        reject(f"a {clearance}mm clearance binds: printed pieces need {least:g}mm or more", param="clearance")
    return float(clearance)


def _dovetail_face(width, depth, angle=ANGLE):
    """The tail seen from above: its narrow neck on the Y axis, flaring out along +X."""
    head = width / 2 + depth * math.tan(math.radians(angle))
    # The neck starts a little behind X = 0, so the tail fuses with the body it grows from.
    back = width / 2 - 0.5 * math.tan(math.radians(angle))
    return Polygon((-0.5, -back), (depth, -head), (depth, head), (-0.5, back), align=None)


def _puzzle_face(width, depth):
    """A jigsaw tab seen from above: a neck `width` across ending in a round head."""
    r = 0.75 * width
    neck = Pos((depth - r - 0.5) / 2, 0) * Rectangle(depth - r + 0.5, width)
    return neck + Pos(depth - r, 0) * Circle(r)


def _pair(face, height, clearance):
    """The tongue standing `height` tall from Z = 0, and its socket `clearance` larger
    across, half on each side, and `clearance / 2` past each end."""
    tongue = extrude(face, height)
    grown = offset(face, clearance / 2, kind=Kind.INTERSECTION)
    socket = Pos(0, 0, -clearance / 2) * extrude(grown, height + clearance)
    return tongue, socket


def head_width(kind, width, depth):
    """How wide a tongue is at its widest, for spacing them along a cut."""
    if kind == "puzzle":
        return 1.5 * width
    return width + 2 * depth * math.tan(math.radians(ANGLE))


def dovetail(width=8.0, depth=6.0, height=10.0, clearance=SNUG):
    """A dovetail tail and its socket, `(tail, socket)`, to join two printed pieces.

    The tail's neck, `width` across, sits on the Y axis at X = 0 and the tail flares
    15 degrees each side out to X = `depth`, standing from Z = 0 to `height`. Add the
    tail to one piece and cut the socket from the other, both moved by the same
    placement: `a += Pos(x, y, 0) * tail`, `b -= Pos(x, y, 0) * socket`. The pieces
    slide together along Z. The socket is `clearance` wider than the tail, and
    `clearance / 2` past each end, so a socket stopping short of the top still takes
    the whole tail. 0.2 is the fits table's snug, a joint that slides together by hand
    and is glued; read it from a provisional measurement so a fit test can step it.
    """
    if width < 3.0 or depth < 2.0:
        reject(f"a {width:g} x {depth:g}mm dovetail snaps at its neck: make it 3mm wide and 2mm deep or more", param="width")
    return _pair(_dovetail_face(width, depth), height, _clearance(clearance))


def puzzle(width=6.0, depth=10.0, height=10.0, clearance=SNUG):
    """A jigsaw tab and its socket, `(tab, socket)`, to join two printed pieces.

    Placed like `dovetail`: a neck `width` across leaves the Y axis along +X and ends
    in a round head 1.5 times as wide, its far side at X = `depth`, standing from
    Z = 0 to `height`. A puzzle tab locks harder than a dovetail on a thin plate,
    where a dovetail's shallow flare has little to catch on.
    """
    if width < 3.0:
        reject(f"a {width:g}mm puzzle neck snaps: make it 3mm or more", param="width")
    if depth < 1.5 * width + 1.0:
        reject(f"a {depth:g}mm deep tab leaves no neck under its head: make it {1.5 * width + 1:g}mm or more", param="depth")
    return _pair(_puzzle_face(width, depth), height, _clearance(clearance))


def sliding_lid(box, wall, thickness=3.0, clearance=MOVING):
    """A lid that slides into a track along the top of a box, `(box, lid)`.

    `box` is an open-topped box as it prints, its walls `wall` mm thick on all four
    sides of its bounding box. The lid fills the opening flush with the rim, and its
    two long edges and far end reach 1mm into the walls; the edges slope 45 degrees,
    wider at the bottom, so the walls hold it down and neither piece overhangs. It
    slides in along +Y through the front wall, which is cut down to let it pass. The lid comes
    back where it sits closed; to print it, lay it on the bed beside the box with
    `print_in_place`. `clearance` is on the track's width, never under 0.3, because a
    lid that slides on the printer that made it seizes on the next one at 0.2.
    """
    c = _clearance(clearance, MOVING)
    if thickness < TONGUE + 2 * LIP - 1e-9:
        reject(f"a {thickness:g}mm lid is too thin for its sloped edge: make it {TONGUE + 2 * LIP:g}mm or more", param="thickness")
    need = TONGUE + c / 2 + WALL_LEFT
    if wall < need - 1e-9:
        reject(f"{wall:g}mm walls cannot hold the lid's track: make them {need:.2f}mm or more", param="wall")
    bb = box.bounding_box()
    top = bb.max.Z
    inner = bb.size.X - 2 * wall
    if inner < 4 * TONGUE or bb.size.Z < thickness + 2 * wall:
        reject("the box is too small for a sliding lid: make it bigger")

    def section(grow):
        """The lid's cross-section in the XZ plane, `grow` larger every way, as a face."""
        half = inner / 2
        f = thickness - TONGUE - LIP
        points = [
            (-half - TONGUE, 0),
            (half + TONGUE, 0),
            (half + TONGUE, f),
            (half, f + TONGUE),
            (half, thickness),
            (-half, thickness),
            (-half, f + TONGUE),
            (-half - TONGUE, f),
        ]
        face = Polygon(*points, align=None)
        return offset(face, grow, kind=Kind.INTERSECTION) if grow else face

    # The XZ plane's normal is -Y, so the section is extruded back along -amount to run +Y.
    def run(face, y0, y1):
        return Pos(bb.center().X, y1, top - thickness) * extrude(Plane.XZ * face, y1 - y0)

    far = bb.max.Y - wall + TONGUE
    lid = run(section(0), bb.min.Y, far)
    track = run(section(c / 2), bb.min.Y - 1, far + c / 2)
    return box - track, lid


def tongues(kind, width, depth, height, clearance):
    """The joint's tongue and socket for `split_for_bed`: a dovetail or a puzzle tab."""
    if kind == "puzzle":
        return puzzle(width, depth, height, clearance)
    return dovetail(width, depth, height, clearance)

