"""Cable drag chains: links that print already joined and bend one way, to a set radius.

A drag chain carries cables to something that moves, a printer's bed or toolhead, a
laser's gantry, a desk that rises, and keeps them from kinking by never letting them
bend tighter than the chain's radius. Each link's side walls are cranked: narrow at the
front, where they sit inside the link before, wide at the back, where they hold the
link after. The pivot between them is the in-place hinge's 45 degree cone in a socket,
which prints with nothing in the air and also snaps together by hand, so one joint
does both jobs: rows of links print joined, and a row's last link snaps onto the next
row's first.

The stops are the ends of the links themselves. Under the pivot each end is square to
the next link's face, so the chain cannot sag past straight; over it each end is cut
back along the line the next link's face sweeps through up to the most bend allowed,
so the links meet there and the chain cannot curl tighter than its radius.
"""

import math

from build123d import Align, Box, Circle, Cone, Plane, Polygon, Pos, Rot, extrude

from .inplace import MOVING, print_in_place
from .registry import reject

MOUNTS = ("screws", "multiconnect")
EMBED = 0.5  # how far each end runs into the link's middle
BRIDGE = 2.0  # the least of a link's middle, joining its narrow front to its wide back
PIN_WALL = 0.8  # plastic left behind a socket, between it and the cable
TAB = 3.0  # a screw tab's thickness
MULTICONNECT_BACK = 6.5  # what a Multiconnect slot needs behind its face
# A cone's seam 45 degrees under its axis, as add_hinge puts it: a seam vertex at the very
# bottom or level with the pivot lands the checks' probes on a point with no normal.
SEAM = (1, 0, -1)
MOST_TURN = 45  # degrees a joint may turn: past it the top stop catches on a corner only
SLOT_FACE = (22.5, 24.5)  # the face one Multiconnect slot needs, across and along, with its margins


class DragChain:
    """What `drag_chain` worked out, kept so `bend_chain` can lay the links out running."""

    def __init__(self, links, pitch, height, bend_most, row_links, row_step):
        self.links = links
        self.pitch = pitch
        self.height = height
        self.bend_most = bend_most  # degrees, at each joint
        self.row_links = row_links
        self.row_step = row_step

    @property
    def turn_joints(self):
        """As few joints as make the U-turn's half circle without passing the stop."""
        return math.ceil(180 / self.bend_most - 1e-9)

    @property
    def travel(self):
        """How far the moving end goes: each joint the turn rolls along moves it two links."""
        return 2 * self.pitch * max(0, self.links + 1 - self.turn_joints)


def _end(e, back, h, bend):
    """A link's back end across the axis, pivot at the origin, the next link forward on +x.

    Square at x = e under the pivot, so the next link's face stops it sagging past
    straight; over it, the arc of radius e and then the tangent at `bend` degrees, so the
    next link's face, turned up by anything to `bend`, stays outside.
    """
    t = math.radians(bend)
    far = 4 * (e + h + back)
    body = Polygon((-back, -h / 2), (e, -h / 2), (e, h / 2), (-back, h / 2), align=None)
    # Beyond the tangent at `bend`: the half-plane its line bounds.
    n = (math.cos(t), math.sin(t))
    foot = (e * n[0], e * n[1])
    body -= Polygon(
        (foot[0] - far * n[1], foot[1] + far * n[0]),
        (foot[0] + far * n[1], foot[1] - far * n[0]),
        (foot[0] + far * n[1] + far * n[0], foot[1] - far * n[0] + far * n[1]),
        (foot[0] - far * n[1] + far * n[0], foot[1] + far * n[0] + far * n[1]),
        align=None,
    )
    # Between the two lines, the corner outside the arc: a true arc, not short chords.
    wedge = Polygon((0, 0), (far, 0), (far * n[0], far * n[1]), align=None)
    return body - (wedge - Circle(e))


def _across(face, y_hi, y_lo):
    """A profile drawn in x and z, standing between y_lo and y_hi."""
    return Pos(0, y_hi, 0) * extrude(Plane.XZ * face, amount=y_hi - y_lo)


def drag_chain(
    links=12,
    width=12.0,
    height=14.0,
    bend_radius=40.0,
    pitch=None,
    wall=2.4,
    floor=1.6,
    gap=MOVING,
    row_length=200.0,
    mount="screws",
    screw="M3",
    tab=20.0,
):
    """A cable drag chain of `links` links that prints joined, and its two mounting ends.

    Returns a print-in-place part, straight along +x on the bed, the fixed end at the
    origin. `width` and `height` are the space inside for the cables, `bend_radius` the
    tightest curl, measured to the pins along the chain's middle; it sets how far each
    joint can turn. `pitch` is the pin-to-pin length of one link, by default the least
    its height allows; a longer one bends less smoothly. `wall` is each side plate's
    thickness and `floor` the floor's and roof's. Links past `row_length` start a new
    row beside the last, and each row's last link snaps onto the next row's first.

    Each end carries a tab on the bed: `"screws"` puts two countersunk `screw` holes in
    it, and `"multiconnect"` thickens it to 6.5mm and cuts Multiconnect slots in its
    underside, to hang on an openGrid wall. The chain bends upward only, roof inward.
    """
    from .holes import hole

    if mount not in MOUNTS:
        raise ValueError(f"drag_chain mount {mount!r} is not one of {', '.join(MOUNTS)}")
    if gap < MOVING:
        raise ValueError(f"a {gap}mm gap prints fused: links that turn need {MOVING}mm or more")
    if not isinstance(links, int) or links < 2:
        reject(f"links {links!r} must be a whole number, 2 or more", param="links")
    if floor < 1.2:
        reject(f"a {floor:g}mm floor flexes off its cables: make it 1.2mm or more", param="floor")
    # The socket goes into the narrow plate from outside and must stop short of the cables.
    cone = wall - PIN_WALL - gap * (math.sqrt(2) - 1)
    if cone < 1.0:
        least = math.ceil(10 * (1.0 + PIN_WALL + gap * (math.sqrt(2) - 1))) / 10
        reject(f"a {wall:g}mm wall leaves no room for the pin: make it {least:g}mm or more", param="wall")
    h = height + 2 * floor
    # The next link's face stands this far from the pivot, the plate's round end
    # inside it by the gap.
    d = h / 2 + gap
    e = d - gap
    least_pitch = 2 * d + BRIDGE
    pitch = least_pitch if pitch is None else float(pitch)
    if pitch < least_pitch - 1e-9:
        reject(
            f"a {pitch:g}mm pitch is shorter than a {h:g}mm tall link can turn in: make it {least_pitch:.1f}mm or more",
            param="pitch",
        )
    # Past 45 degrees a joint's top stop is a sliver the next link swings over.
    tightest = pitch / (2 * math.sin(math.radians(MOST_TURN / 2)))
    if bend_radius < tightest - 1e-9:
        reject(
            f"a {bend_radius:g}mm bend radius turns each {pitch:.1f}mm link past the {MOST_TURN} degrees its "
            f"ends can stop: make it {math.ceil(tightest):g}mm or more",
            param="bend_radius",
        )
    bend = math.degrees(2 * math.asin(pitch / (2 * bend_radius)))

    inner = width / 2  # the cable space's side
    narrow = inner + wall  # the front plates' outside
    wide = narrow + gap + wall  # the back plates' outside
    z = h / 2  # the pivots' height
    socket = cone - gap + gap * math.sqrt(2)  # as add_hinge sizes it, `gap` square to the cone's face
    back_end = _end(e, d + EMBED, h, bend)
    front_end = back_end.mirror(Plane.YZ)
    channel = Box(1e4, width, height, align=(Align.CENTER, Align.CENTER, Align.CENTER))

    def back(at):
        """The wide plates behind a pivot at x = at, each with its cone pointing in."""
        body = None
        for side in (1, -1):
            plates = Pos(at, 0, z) * (
                _across(back_end, wide, narrow + gap) if side == 1 else _across(back_end, -narrow - gap, -wide)
            )
            pin = Plane(origin=(at, side * (narrow + gap), z), x_dir=SEAM, z_dir=(0, -side, 0)) * Cone(
                cone, 0, cone, align=(Align.CENTER, Align.CENTER, Align.MIN)
            )
            body = plates + pin if body is None else body + plates + pin
        return body

    def front(at):
        """The narrow end in front of a pivot at x = at, socketed from both sides."""
        body = Pos(at, 0, z) * _across(front_end, narrow, -narrow)
        # The roof ends square where the stop's slope leaves the top, not at a knife edge
        # where it meets the cables.
        reach = (e - h / 2 * math.sin(math.radians(bend))) / math.cos(math.radians(bend))
        body -= Pos(at - reach, 0, z + height / 2) * Box(
            2 * e, width, h, align=(Align.MAX, Align.CENTER, Align.MIN)
        )
        for side in (1, -1):
            body -= Plane(origin=(at, side * narrow, z), x_dir=SEAM, z_dir=(0, -side, 0)) * Cone(
                socket, 0, socket, align=(Align.CENTER, Align.CENTER, Align.MIN)
            )
        return body

    def middle(x0, x1):
        return Pos(x0, 0, 0) * Box(x1 - x0, 2 * wide, h, align=(Align.MIN, Align.CENTER, Align.MIN))

    def mounting(body, x0, x1, toward):
        """A tab on the bed from x0 to x1, carrying the mount, joined to `body`."""
        thick = MULTICONNECT_BACK if mount == "multiconnect" else TAB
        across = 2 * wide
        if mount == "multiconnect" and across < SLOT_FACE[0]:
            # Wider than the chain by a step that prints, never a sliver of one.
            across = max(SLOT_FACE[0], across + 2)
        plate = Pos(min(x0, x1), 0, 0) * Box(abs(x1 - x0), across, thick, align=(Align.MIN, Align.CENTER, Align.MIN))
        if mount == "screws":
            for k in (0.3, 0.75):
                x = x0 + (x1 - x0) * k
                plate -= Pos(x, 0, thick) * Rot(180, 0, 0) * hole(screw, thick + 1, kind="countersink")
            return body + plate
        from .pegboards import multiconnect_slots

        # Cut in the tab alone, whose underside is the face against the wall, and running
        # out of its free end so it slides down onto the heads.
        return body + multiconnect_slots(plate, ((x0 + x1) / 2, 0, 0), up=(toward, 0, 0))

    if mount == "multiconnect":
        tab = max(tab, SLOT_FACE[1])
    most = max(1, int((row_length - 2 * (d + BRIDGE + tab)) // pitch))
    per_row = math.ceil(links / math.ceil(links / most))  # rows as even as the count allows
    row_step = 2 * wide + 4.0
    link = front(0) + middle(d, pitch - d) + back(pitch)
    link -= Pos(0, 0, z) * channel
    bodies = []
    for i in range(links):
        r, k = divmod(i, per_row)
        bodies.append(Pos(k * pitch, -r * row_step, 0) * link)
    # The fixed end holds the first link's front; the moving end sits in the last link's back.
    start = middle(-d - BRIDGE, -d) + back(0)
    start = mounting(start - Pos(0, 0, z) * channel, -d - BRIDGE - tab, -d - BRIDGE + EMBED, 1)
    last_r, last_k = divmod(links - 1, per_row)
    at = (last_k + 1) * pitch
    end = front(at) + middle(at + d, at + d + BRIDGE)
    end = mounting(end - Pos(0, 0, z) * channel, at + d + BRIDGE + tab, at + d + BRIDGE - EMBED, -1)
    bodies = [start, *bodies, Pos(0, -last_r * row_step, 0) * end]
    whole = print_in_place(*bodies, gap=gap)
    whole._nurb_drag_chain = DragChain(links, pitch, h, bend, per_row, row_step)
    return whole


def bend_chain(chain, travel=0.0):
    """A drag chain's bodies laid out running, for an assembly to return: the fixed end
    where it printed, a U-turn up and back over at the chain's bend radius, and the
    moving end on top, `travel` mm along. Pass the part as `use()` returns it, and name
    the assembly's parameter `travel`: this declares it as the drive, over the whole
    travel the chain reaches, so its slider rolls the turn and the sweep checks every
    link through it.
    """
    from build123d import Location

    info = getattr(chain, "_nurb_drag_chain", None)
    if info is None:
        raise ValueError("bend_chain takes a part built by drag_chain(), as use() returns it")
    from .assembly import _active, drive

    if _active:
        # A link's length of travel turns a joint a fraction of its stop, so no step jumps one.
        drive("travel", through=(0, info.travel), step=info.pitch)
    if not 0 <= travel <= info.travel + 1e-9:
        raise ValueError(f"travel {travel:g} is outside this chain's 0 to {info.travel:g}mm")
    solids = chain.solids()
    p, z, n = info.pitch, info.height / 2, info.turn_joints
    turn = 180 / n
    # Where the turn starts, in joints from the fixed end: half the travel, since the
    # moving end goes twice as far as the turn rolls.
    u = travel / (2 * p)

    def ramp(x):
        return min(1.0, max(0.0, x))

    posed, place = [], Location()
    for j, body in enumerate(solids):
        if j:
            # Joint j - 1 sits at x = (j - 1) * pitch in the straight chain, between body
            # j - 1 and body j; a ramp a joint wide spreads the turn as it rolls.
            x = (j - 1) * p
            angle = turn * (ramp(j - u) - ramp(j - u - n))
            place = place * Pos(x, 0, z) * Rot(0, -angle, 0) * Pos(-x, 0, -z)
        # Undo the rows: link i printed in row i // row_links, back to its place in line.
        i = min(max(j - 1, 0), info.links - 1)
        r = i // info.row_links
        straight = Pos(r * info.row_links * p, r * info.row_step, 0)
        posed.append(place * straight * body)
    posed[0]._nurb_instances = getattr(chain, "_nurb_instances", ())
    for body in posed[1:]:
        body._nurb_posed = True  # it prints with the first
    return posed
