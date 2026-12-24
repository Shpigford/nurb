"""Hinges between two bodies: the knuckles, the pin, the clearance, generated.

The leaves of a hinge are always the person's own: a box's back wall, a lid, a
stand's two panels. What every hinge shares is the joint, and drawn by hand the joint
fails in known ways. A round pin lying down droops its underside into the bore and
fuses. A knuckle hung off the edge of a wall prints on air. A body that reaches the
axis inside the other half's knuckles prints free and jams on the first turn. Each
has a fixed answer, so `add_hinge` takes the two bodies and an axis and does all of it.

`living_hinge` is the other kind: no pin, a strip thin enough to bend, which only
lasts in a material that forgives bending, PP among those a project can name. It tags the part so the checks can say so.
"""

import collections
import copy
import functools
import math

from build123d import Align, Axis, Box, Circle, Cone, Cylinder, Plane, Polygon, Pos, Rectangle, Vector, extrude, offset

from .holes import teardrop
from .inplace import MOVING, joined
from .registry import reject

KINDS = ("in_place", "pin", "snap")
UP = Vector(0, 0, 1)
SLACK = 0.3  # on a rod's diameter: the bore rule's slack, 2.05 for 1.75 filament
EMBED = 0.5  # how far a knuckle's support runs into its own body

# Sweeping one knuckle is most of what a hinged part costs, and a slider that leaves the
# hinge alone asks for the same sweep again. Held for the life of the build worker.
_ROOMS = collections.OrderedDict()
ROOM_LIMIT = 64


def add_hinge(
    fixed,
    moving,
    axis,
    length,
    diameter=8.0,
    knuckles=5,
    kind="in_place",
    through=(0, 180),
    gap=MOVING,
    rod=1.75,
    opening=None,
):
    """Hinge `moving` to `fixed` about `axis`, and return both with their knuckles: `(fixed, moving)`.

    Pass each body as it prints. `axis` is a build123d `Axis` through the middle of
    the hinge, lying flat, at least half the diameter above the bed; `length` is the
    hinge's extent along it. Knuckles alternate along it, the fixed body's first, so an
    odd count gives the fixed body both ends. Each knuckle grows out of its own body,
    so put the axis where the two bodies meet. Under each knuckle a 45 degree support
    leans into its own body, or drops square to the bed when the bed is nearer, so a
    knuckle off the edge of a wall, a lid or a plate prints on it. Each body is cut
    back from where the other's knuckles pass as the hinge swings through `through`,
    in degrees from the print pose, positive lifting the moving body off the bed.

    - `"in_place"`, the default: prints already assembled. Each joint between knuckles
      is a 45 degree cone pin in a socket `gap` larger, which prints with nothing in
      the air. Return both through `print_in_place(fixed, moving, gap=gap)`.
    - `"pin"`: a bore along the axis for a rod `rod` mm across (1.75 is
      filament) plus 0.3 of slack. Print the bodies together or apart, then push the
      rod through.
    - `"snap"`: the fixed body carries a pin and the moving body's knuckles are open
      barrels, their mouths `opening` mm wide and facing up, that clip down over it and
      come off again. Facing up, the barrel flexes at its bottom, along the layers.

    Refuses, through `reject`, a hinge too small for its pin, knuckles too short, an
    axis standing up, and a knuckle its body cannot reach.
    """
    if kind not in KINDS:
        raise ValueError(f"add_hinge kind {kind!r} is not one of {', '.join(KINDS)}")
    if gap < MOVING:
        raise ValueError(f"a {gap}mm gap prints fused: a hinge needs {MOVING}mm or more")
    if knuckles < 3:
        reject(f"knuckles {knuckles} must be 3 or more, so the pin holds from both sides", param="knuckles")
    a = Vector(axis.direction).normalized()
    if abs(a.Z) > 1e-6:
        reject(
            "a hinge axis standing up stacks its knuckles, and each one above the first starts on "
            "air over the one below: print the part so the axis lies flat on the bed"
        )
    r = diameter / 2
    least_diameter = 4.0 if kind == "pin" else 6.0
    if diameter < least_diameter:
        reject(
            f"a {diameter:g}mm hinge has no room for its pin and the wall around it: make it {least_diameter:g}mm or more",
            param="diameter",
        )

    if kind == "in_place":
        cone = r / 2  # half the knuckle, leaving the other half as wall around the socket
        socket = cone - gap + gap * math.sqrt(2)  # a 45 degree cone offset `gap` square to its face
        least = 2 * socket + 1.0  # a moving knuckle can take a socket from each side
    elif kind == "pin":
        bore = (rod + SLACK) / 2
        if r - bore < 1.2 - 1e-9:  # a tie is enough wall, or the length it names is refused too
            reject(
                f"a {rod:g}mm rod in a {diameter:g}mm knuckle leaves {r - bore:.1f}mm of wall: "
                f"make the hinge {math.ceil(20 * (bore + 1.2)) / 10:g}mm or more across",
                param="diameter",
            )
        least = 2.0
    else:
        pin = r / 2
        bore = pin + gap
        opening = 0.85 * 2 * pin if opening is None else opening
        if not 0 < opening < 2 * pin:
            reject(
                f"opening {opening:g} must be narrower than the {2 * pin:g}mm pin, or the barrel never holds it",
                param="opening",
            )
        least = 3.0
    width = (length - (knuckles - 1) * gap) / knuckles
    if width < least:
        most = int((length + gap) / (least + gap))
        fix = (
            f"use {most} knuckles or a longer hinge"
            if most >= 3
            else f"make it {math.ceil((3 * least + 2 * gap) * 10) / 10:g}mm long or more"
        )
        reject(
            f"{knuckles} knuckles in {length:g}mm are {width:.1f}mm each, under the {least:.1f}mm a "
            f"knuckle needs: {fix}",
            param="knuckles",
        )

    start = Vector(axis.position) - a * (length / 2)
    if start.Z < r - 1e-6:
        reject(f"the hinge axis is {start.Z:g}mm above the bed, under the knuckles' {r:g}mm radius: raise it")
    across = UP.cross(a).normalized()

    def plane(at, x=across, z=a):
        return Plane(origin=start + a * at, x_dir=x, z_dir=z)

    def rod_along(at, radius, extent):
        return plane(at) * Cylinder(radius, extent, align=(Align.CENTER, Align.CENTER, Align.MIN))

    spans = [(i * (width + gap), i * (width + gap) + width) for i in range(knuckles)]
    owner = ["fixed" if i % 2 == 0 else "moving" for i in range(knuckles)]
    bodies = {"fixed": fixed, "moving": moving}

    def knuckle(i):
        """What holds the knuckle up, for `profile` to draw its outline from: under it is
        either a 45 degree support leaning into its own body or a square drop to the
        bed, whichever its body leaves room for."""
        s0, s1 = spans[i]
        body = bodies[owner[i]]
        toward = 1.0 if (body.center() - start).dot(across) >= 0 else -1.0
        # A 45 degree line off the knuckle's far side, falling toward its own body.
        far = -toward * across * (r / math.sqrt(2)) - UP * (r / math.sqrt(2))
        fall = (toward * across - UP).normalized()
        reach = 0.0
        for at in (s0 + 0.2, (s0 + s1) / 2, s1 - 0.2):
            origin = start + a * at + far
            hits = [(Vector(v) - origin).dot(fall) for v in body.intersect(Axis(origin, fall)).vertices()]
            reach = max(reach, min([t for t in hits if t > 1e-6], default=math.inf))
        if reach >= (start.Z + far.Z) * math.sqrt(2):
            return None
        point = far + fall * (reach + EMBED)
        # To the nanometer, because the kernel finds the same wall a hair apart from one
        # build to the next, and the outline drawn from this is swept once and kept.
        return (round(point.dot(across), 6), round(point.Z, 6))

    @functools.cache
    def profile(support):
        if support is None:
            # The bed comes first, and a 45 degree face meeting the bed is a bevel on the
            # first layer: drop square to it instead.
            return Circle(r) + Rectangle(2 * r, start.Z, align=(Align.CENTER, Align.MAX))
        u, v = support
        base, turn = math.atan2(v, u), math.acos(r / math.hypot(u, v))
        tangents = [(r * math.cos(base + k * turn), r * math.sin(base + k * turn)) for k in (1, -1)]
        # The teardrop as well: a strut that meets its body almost straight down covers
        # the far flank only, and the near one would overhang at 65 degrees.
        edge = r / math.sqrt(2)
        drop = Polygon((-edge, -edge), (0, -r * math.sqrt(2)), (edge, -edge), align=None)
        return Circle(r) + drop + Polygon((u, v), *tangents, align=None)

    def room(support, sign):
        """`swept` from the store, or into it. The support, the radius and the height over
        the bed are all `profile` draws from, so they name the exact outline, where its
        corners alone could stand for two different curves. A copy goes out, because a
        boolean or a mesh can write on the shape it is given."""
        key = (support, r, start.Z, gap, tuple(through), sign)
        if key not in _ROOMS:
            # Its own drawing of the outline: `offset` writes on the one it is given, and a
            # knuckle grown from that one would come out ordered differently than from a clean one.
            _ROOMS[key] = swept(profile.__wrapped__(support), sign)
            if len(_ROOMS) > ROOM_LIMIT:
                _ROOMS.popitem(last=False)
        _ROOMS.move_to_end(key)
        return copy.deepcopy(_ROOMS[key])

    def swept(outline, sign):
        """Where a knuckle passes, widened by the gap, as the hinge swings through
        `through`, seen from the other body: `sign` turns it the way it moves relative
        to that body. Above the axis the swept area as it is; below, each side squared
        to its bounding rectangle, so a notch in the other body has a flat floor and
        square sides that drop straight to the bed."""
        lo, hi = through
        steps = max(2, math.ceil((hi - lo) / 5) + 1)
        wide = offset(outline, gap)
        area = None
        for k in range(steps):
            turned = wide.rotate(Axis.Z, sign * (lo + (hi - lo) * k / (steps - 1)))
            area = turned if area is None else area + turned
        big = 4 * (r + start.Z + 1e3)
        shape = area & Rectangle(big, big, align=(Align.CENTER, Align.MIN))
        for side in (Align.MIN, Align.MAX):
            quarter = area & Rectangle(big, big, align=(side, Align.MAX))
            if quarter.area > 1e-6:
                box = quarter.bounding_box()
                shape = shape + Rectangle(box.size.X, box.size.Y, align=(Align.MIN, Align.MIN)).moved(
                    Pos(box.min.X, box.min.Y)
                )
        return shape

    supports = [knuckle(i) for i in range(knuckles)]
    # Positive angles lift the moving body off the bed, whichever side of the axis it is on.
    lift = 1.0 if (moving.center() - start).dot(across) >= 0 else -1.0

    # Each body cut back from where the other's knuckles pass, then given its own.
    out = {}
    for name, body in bodies.items():
        before = len(body.solids())
        sign = lift if name == "fixed" else -lift
        for (s0, _), o, support in zip(spans, owner, supports):
            if o != name:
                body = body - extrude(plane(s0 - gap) * room(support, sign), amount=width + 2 * gap)
        for (s0, _), o, support in zip(spans, owner, supports):
            if o == name:
                body = body + extrude(plane(s0) * profile(support), amount=width)
        if len(body.solids()) > before:
            reject(f"the {name} body does not reach its knuckles: put the axis where the two bodies meet")
        out[name] = body

    if kind == "in_place":
        # The seam goes 45 degrees under the axis: an apex whose only edge rises from it
        # reads to the floating rule as a tip on air, and a base circle whose vertex sits
        # at its very bottom lands the rule's probe on the knuckle's face.
        seam = (across - UP).normalized()
        for i in range(knuckles - 1):
            face = spans[i][1]
            outward = 1 if owner[i] == "fixed" else -1  # the fixed knuckle carries the cone
            carrier, other = ("fixed", "moving")
            at, into = (face, face + gap) if outward == 1 else (face + gap, face)
            pointing = a * outward
            out[carrier] += Plane(origin=start + a * at, x_dir=seam, z_dir=pointing) * Cone(
                cone, 0, cone, align=(Align.CENTER, Align.CENTER, Align.MIN)
            )
            out[other] -= Plane(origin=start + a * into, x_dir=seam, z_dir=pointing) * Cone(
                socket, 0, socket, align=(Align.CENTER, Align.CENTER, Align.MIN)
            )
    else:
        hole = teardrop(bore)
        if kind == "pin":
            cutter = extrude(plane(-1) * hole, amount=length + 2)
            out = {name: body - cutter for name, body in out.items()}
        else:
            out["fixed"] += rod_along(0, pin, length)
            mouth = Rectangle(opening, 4 * r, align=(Align.CENTER, Align.MIN))
            # Cut one at a time: overlapping tools in one cut leave their overlap behind.
            out["moving"] -= extrude(plane(-1) * hole, amount=length + 2)
            out["moving"] -= extrude(plane(-1) * mouth, amount=length + 2)
    # Where each knuckle has material whatever its kind: under the axis and beside it, between the bore and the rim.
    inside = {"in_place": 0.75 * r, "pin": (r + (rod + SLACK) / 2) / 2, "snap": (r + r / 2 + gap) / 2}[kind]
    joined(
        origin=start,
        axis=a * lift,
        through=through,
        # Nothing of the hinge itself is further from the axis than this.
        reach=max([r, *(math.hypot(*s) if s else math.hypot(r, start.Z) for s in supports)]) + gap,
        knuckles=[(o, start + a * ((s0 + s1) / 2) + way * inside) for o, (s0, s1) in zip(owner, spans) for way in (-UP, across, -across)],
    )
    return out["fixed"], out["moving"]


def living_hinge(first, second, axis, length, span=3.0, thickness=0.5):
    """Join two bodies lying on the bed with a strip thin enough to fold, and return the part.

    `axis` lies on the bed along the fold line, through the middle of the strip; the
    strip is `span` across it, `length` along it and `thickness` tall, and both bodies
    are cut back to its edges so the strip is all that joins them. 0.4 to 0.6mm is two
    or three layers, the range that bends without tearing. Return the result as the
    part, last: it is tagged so the checks can say what the material will make of it.
    """
    a = Vector(axis.direction).normalized()
    if abs(a.Z) > 1e-6 or abs(Vector(axis.position).Z) > 1e-6:
        raise ValueError("living_hinge's axis lies on the bed, along the fold line")
    if not 0.2 <= thickness <= 1.0:
        reject(f"a {thickness:g}mm living hinge does not fold: keep it 0.4 to 0.6mm", param="thickness")
    frame = Plane(origin=Vector(axis.position), x_dir=a, z_dir=UP)
    cut = frame * Box(length, span, 1e3, align=(Align.CENTER, Align.CENTER, Align.MIN))
    strip = frame * Box(length, span, thickness, align=(Align.CENTER, Align.CENTER, Align.MIN))
    part = (first - cut) + (second - cut) + strip
    if len(part.solids()) != 1:
        reject("the two bodies do not both reach the strip: put the axis where they meet, between their edges")
    part._nurb_living_hinge = strip
    return part


# Mean flexes to failure, printed and folded 180 degrees (Balderrama-Armendariz et al.).
# PP passed a million there; the rest of the materials a project can name were not tested.
LASTS = {"pla": 160, "petg": 860}


def findings(shape, ctx):
    """A living hinge in a material that cracks when bent."""
    from .checks import WARN, Finding

    material = (ctx.material or "pla").lower()
    if material == "pp":
        return []
    flexes = LASTS.get(material)
    name = material.upper()
    if flexes:
        message = f"a living hinge in {name} lasts about {flexes} flexes; one that lives is PP, or a pin hinge"
        plain = f"this bending strip lasts about {flexes} flexes in {name}. Print it in PP, or use a hinge with a pin"
    else:
        message = f"a living hinge in {name}: print it in PP, which passed a million flexes where PLA failed at 160, or use a pin hinge"
        plain = f"this bending strip is in {name}. Print it in PP, which lasts about a million flexes, or use a hinge with a pin"
    return [
        Finding(
            "living_hinge",
            WARN,
            message,
            plain=plain,
            value=flexes or 0,
            where=tuple(round(c, 2) for c in shape._nurb_living_hinge.center()),
        )
    ]
