"""Flat springs sized from the strain the plastic can take: serpentine, leaf, spiral and centering.

A printed spring fails the way a snap does, only more often: every press bends it, so a
beam strained past what the plastic stretches cracks in a few dozen cycles, and one
printed standing up bends across its layer welds and splits. So all four lie flat on
the bed in the plane `at` names, flexing in the layer plane, and each rides on the part
with the strain it takes at full travel so the checks can judge it in the project's
material. The strain numbers are beam theory on an ideal strip, an estimate good for
choosing between designs, not a promise about one print.
"""

import contextvars
import math

from build123d import Align, Circle, Edge, Face, Location, Plane, Polygon, Rectangle, Vector, Wire, extrude

from .inplace import MOVING
from .registry import reject
from .snaps import EMBED, OFTEN, TILT, strain_limit

GAP = 0.5  # the least room between two passes of a spring, so the slicer never bridges them
THICKNESS = 1.2  # three 0.4mm lines: the thinnest beam that prints as solid strands

SPRINGS = contextvars.ContextVar("nurb_springs", default=None)


def _record(spec, at):
    held = SPRINGS.get()
    if held is not None:
        held.append((spec, Location(at)))


def _check(thickness, height, travel, what="travel"):
    if thickness < 0.8 - 1e-9:
        reject(f"a {thickness:g}mm beam is two lines or fewer and tears: make it 0.8mm or more", param="thickness")
    if height <= 0:
        raise ValueError(f"a spring's height is how tall it prints: {height:g} makes nothing")
    if travel <= 0:
        raise ValueError(f"a spring's {what} is how far it moves: {travel:g} moves nothing")


def serpentine_spring(length, width, travel, thickness=THICKNESS, height=5.0, at=Plane.XY, material="pla", often=True):
    """A zigzag spring that pushes back along its length, for a button, a latch or a clip.

    It lies on `at` along +x from 0 to `length`, `width` across centered on y=0 and
    `height` tall: on `Plane.XY` every fold stands upright and bends in the layer plane.
    Each end is a bar the full width, running 0.5mm past 0 and `length` so it unions into
    the body whose face is there. `travel` is how far the ends move together or apart.

    The folds are as many as fit with room for `travel`, because more folds bend each
    one less. A thicker beam makes it stiffer and strains it more. Refuses a length with
    no room for one fold; a strain past the limit builds, and the checks say what it costs.
    """
    _check(thickness, height, travel)
    t = thickness
    # The two end bars and the n folds between them leave n + 1 gaps, and pushed home each
    # closes by its share of the travel while still keeping GAP open.
    n = math.floor((length - t - travel) / (t + GAP)) - 1
    if n < 1:
        reject(
            f"a {length:g}mm serpentine has no room to fold and still move {travel:g}mm: "
            f"make it {travel + 3 * t + 2 * GAP:.1f}mm long or more",
            param="length",
        )
    pitch = (length - t) / (n + 1)
    gap = pitch - t
    bend = pitch / 2  # the radius of each U on the beam's center line
    reach = width / 2 - bend - t / 2  # how far each straight runs either side of y=0
    if reach < t:
        reject(
            f"a {width:g}mm serpentine is too narrow for its {gap:.1f}mm folds: make it {2 * (bend + 1.5 * t):.1f}mm wide or more",
            param="width",
        )
    span = 2 * reach
    profile = Rectangle(t + EMBED, width, align=(Align.MAX, Align.CENTER)).moved(Location((t, 0)))
    profile += Rectangle(t + EMBED, width, align=(Align.MIN, Align.CENTER)).moved(Location((length - t, 0)))
    for i in range(1, n + 1):
        profile += Rectangle(t, span).moved(Location((t / 2 + i * pitch, 0)))
    for i in range(n + 1):
        side = 1 if i % 2 == 0 else -1
        ring = Circle(bend + t / 2) - Circle(bend - t / 2)
        half = ring & Rectangle(2 * bend + t, bend + t / 2, align=(Align.CENTER, Align.MIN))
        middle = t / 2 + i * pitch + pitch / 2
        profile += half.moved(Location((middle, side * reach), (0, 0, 0 if side > 0 else 180)))
        if i in (0, n):
            # Square the corner where a fold turns off an end bar, so the bar's edge runs
            # straight into the bend instead of leaving a sliver between them.
            near, far = (-EMBED, middle) if i == 0 else (middle, length + EMBED)
            corner = Rectangle(far - near, bend + t / 2, align=(Align.MIN, Align.MIN)).moved(
                Location((near, reach if side > 0 else -width / 2))
            )
            profile += corner - Circle(bend - t / 2).moved(Location((middle, side * reach)))
    spring = at * extrude(profile, amount=height)
    # Each fold is a beam held square at both ends and moved sideways by its share.
    took = 3 * t * (travel / n) / span**2
    _record(
        {
            "kind": "serpentine",
            "size": length,
            "travel": travel,
            "count": n,
            "strain": took,
            "often": often,
            "mark": (length / 2, 0, height),
        },
        at,
    )
    return spring


def leaf_spring(length, travel, thickness=1.6, height=5.0, at=Plane.XY, material="pla", often=True, taper=True):
    """A strip held at one end that pushes back at the other, for a pawl, a detent or a card holder.

    `at` is the plane of the root, as for `snap_arm`: origin on the root's back face at
    one edge, `x_dir` along the strip, `z_dir` up through its `height`, and the tip
    bending toward `z_dir` cross `x_dir`. On `Plane.XY` it lies on the bed and bends
    sideways in the layer plane. The root runs 0.5mm back past x=0, relieved by half the
    thickness each side, so it unions into the body there. `travel` is how far the tip moves.

    `taper` thins it to half at the tip, which takes the same travel for 40% less strain.
    Refuses a strip shorter than ten times its thickness.
    """
    _check(thickness, height, travel)
    if length < 10 * thickness - 1e-9:
        reject(
            f"a {length:g}mm leaf {thickness:g}mm thick barely bends: make it {10 * thickness:g}mm long or more, or thinner",
            param="length",
        )
    t = thickness
    tip = t / 2 if taper else t
    r = t / 2
    # The same section as a snap arm without its hook: the strain rule is the same beam.
    beam = Polygon((0, 0), (2 * r, 0), (length, t - tip), (length, t), (0, t), align=None)
    root = Rectangle(EMBED + r, t + 2 * r, align=Align.MIN).moved(Location((-EMBED, -r))) - (
        Circle(r).moved(Location((r, -r))) + Circle(r).moved(Location((r, t + r)))
    )
    spring = at * extrude(beam + root, amount=height)
    k = 1.09 if taper else 0.67
    _record(
        {
            "kind": "leaf",
            "size": length,
            "travel": travel,
            "count": 1,
            "strain": travel * t / (k * length**2),
            "often": often,
            "mark": (length, t - tip / 2, height),
        },
        at,
    )
    return spring


def _strip(inner, outer, start, sweep, t, hub, frame):
    """One flat strip winding out from radius `inner` at `start` degrees to `outer`
    `sweep` degrees on, on its center line, with a spoke at each end reaching 0.5mm into
    a hub of radius `hub` and a frame whose bore is radius `frame`."""
    steps = max(8, math.ceil(sweep / 10))

    def edge(offset):
        points = []
        for i in range(steps + 1):
            a = math.radians(start + sweep * i / steps)
            rad = inner + (outer - inner) * i / steps + offset
            points.append((rad * math.cos(a), rad * math.sin(a)))
        return Edge.make_spline(points)

    low, high = edge(-t / 2), edge(t / 2)
    # Out along the outer edge and back along the inner, so the face looks up like a sketch's.
    wire = Wire([high, Edge.make_line(high @ 1, low @ 1), low.reversed(), Edge.make_line(low @ 0, high @ 0)])
    strip = Face(wire)
    # Each spoke runs a little into the strip, because faces that only share an edge do not fuse.
    lap = 0.2
    first = Rectangle(inner + t / 2 - hub + EMBED, t + lap, align=Align.MIN).moved(Location((hub - EMBED, -t)))
    last = Rectangle(frame + EMBED - outer + t / 2, t + lap, align=Align.MIN).moved(Location((outer - t / 2, -lap)))
    return strip + first.moved(Location((0, 0), (0, 0, start))) + last.moved(Location((0, 0), (0, 0, start + sweep)))


def spiral_spring(outer, inner, turn, thickness=1.0, height=5.0, at=Plane.XY, material="pla", often=True):
    """A flat coil that turns back, for a knob, a reel or a lid that closes itself.

    It winds out on `at` around its origin from a hub `inner` across to a frame whose
    bore is `outer` across, `height` tall. A spoke at each end reaches 0.5mm into the hub
    and the frame, so union it with both: a hub cylinder of `inner` and a ring bored to
    `outer`. `turn` is how many degrees the hub turns against the frame.

    The coils are as many as fit with room to wind `turn` tighter, because a longer strip
    bends less for the same turn. Refuses a hub and frame too close for one coil.
    """
    _check(thickness, height, turn, what="turn")
    if outer <= inner:
        raise ValueError(f"a spiral's outer diameter is its frame's bore, so it is more than the {inner:g}mm hub")
    t, wound = thickness, turn / 360
    hub, frame = inner / 2, outer / 2
    # A pass of the strip, and the room between, at every angle. Wound tighter by `turn`
    # the coils crowd in by a share of a pitch each, so the room left after is GAP.
    coils = None
    for quarter in range(math.floor(4 * (frame - hub) / (t + GAP)), 3, -1):
        n = quarter / 4
        pitch = (frame - hub + t) / (n + 2)
        if pitch - t - pitch * wound / n >= GAP:
            coils = n
            break
    if coils is None:
        reject(
            f"a {inner:g}mm hub in a {outer:g}mm bore leaves no room for a coil that winds {turn:g} degrees: "
            "make the bore larger, the hub smaller or the strip thinner",
            param="outer",
        )
    # n coils on the center line, with a pitch's room from the hub and from the frame.
    pitch = (frame - hub + t) / (coils + 2)
    start, end = hub + pitch - t / 2, frame - pitch + t / 2
    spring = at * extrude(_strip(start, end, 0, 360 * coils, t, hub, frame), amount=height)
    length = 2 * math.pi * coils * (start + end) / 2
    # A coil under a turn bends evenly along its whole length.
    _record(
        {
            "kind": "spiral",
            "size": outer,
            "travel": turn,
            "count": coils,
            "strain": math.radians(turn) * t / (2 * length),
            "often": often,
            "mark": (end, 0, height),
        },
        at,
    )
    return spring


def centering_spring(outer, inner, travel, arms=3, thickness=1.0, height=5.0, at=Plane.XY, material="pla", often=True):
    """Curved arms that hold a hub in the middle of a ring and pull it back when pushed off.

    It lies on `at` around its origin: `arms` strips curve out from a hub `inner` across
    to a ring whose bore is `outer` across, `height` tall, each with a spoke at both ends
    reaching 0.5mm into the hub and the ring. Union it with both. `travel` is how far the
    hub moves off center, any way in the plane.

    The arms sweep as far round as they can with room for `travel` between them, up to
    a full turn, because a longer arm bends less. Its strain is a rough estimate, each
    curved arm treated as a straight beam. Refuses a ring too tight for the arms.
    """
    _check(thickness, height, travel)
    if arms < 2:
        reject("one arm swings the hub off center: give it 2 arms or more", param="arms")
    t, hub, frame = thickness, inner / 2, outer / 2
    gap = max(GAP, travel + MOVING)
    start, end = hub + gap + t / 2, frame - gap - t / 2
    # Neighboring arms pass each other (end - start) * 360 / (arms * sweep) apart.
    sweep = min(360.0, 360 * (end - start) / (arms * (t + gap))) if end > start else 0.0
    if sweep < 90:
        reject(
            f"a {outer:g}mm ring round a {inner:g}mm hub has no room for {arms} arms that move {travel:g}mm: "
            "make the ring larger, the hub smaller, or use fewer arms",
            param="outer",
        )
    profile = None
    for i in range(arms):
        arm = _strip(start, end, 360 * i / arms, sweep, t, hub, frame)
        profile = arm if profile is None else profile + arm
    spring = at * extrude(profile, amount=height)
    length = math.radians(sweep) * (start + end) / 2
    _record(
        {
            "kind": "centering",
            "size": outer,
            "travel": travel,
            "count": arms,
            # A rough estimate: each curved arm as a straight beam held square at both ends
            # and moved sideways by the travel. No published model for this shape was found.
            "strain": 3 * t * travel / length**2,
            "often": often,
            "mark": (end, 0, height),
        },
        at,
    )
    return spring


FIX = {
    "serpentine": "make it longer or wider, the beam thinner, or the travel shorter",
    "leaf": "make the leaf longer, thinner or tapered, or the travel shorter",
    "spiral": "make the bore larger, the hub smaller, the strip thinner, or the turn smaller",
    "centering": "make the ring larger, the arms thinner, or the travel shorter",
}


def placed_springs(shape):
    """(spec, Location) for each spring on `shape`, where the shape is now."""
    held = getattr(shape, "_nurb_springs", None) or []
    return [(spec, shape.location * at) for spec, at in held]


def rows(shape, material):
    """One row per spring for the part's rail: what it is, how far it moves, how hard it works."""
    out = []
    for spec, _ in placed_springs(shape):
        limit, stand_in = strain_limit(material, spec["often"])
        out.append(
            {
                "kind": spec["kind"],
                "size": round(spec["size"], 2),
                "travel": round(spec["travel"], 2),
                "count": spec["count"],
                "strain": round(spec["strain"], 4),
                "limit": round(limit, 4),
                "material": (material or "pla").upper(),
                "stand_in": stand_in,
                "often": spec["often"],
            }
        )
    return out


def findings(shape, ctx):
    """A spring strained past what its material takes, or one that bends across its layers."""
    from .checks import FAIL, WARN, Finding

    up = Vector(*ctx.up).normalized()
    material = (ctx.material or "pla").upper()
    found = []
    for spec, at in placed_springs(shape):
        frame = Plane(at)
        once, stand_in = strain_limit(ctx.material, False)
        limit = once * (OFTEN if spec["often"] else 1.0)
        took = spec["strain"]
        name = f"{spec['kind']} spring"
        where = tuple(round(c, 2) for c in frame.from_local_coords(Vector(*spec["mark"])))
        if took > limit + 1e-9:
            whose = f"PLA's {once:.1%}, as {material} has no published limit" if stand_in else f"{material}'s {once:.1%}"
            use = " for a spring that flexes often" if spec["often"] else ""
            fix = FIX[spec["kind"]]
            found.append(
                Finding(
                    "spring_strain",
                    FAIL if took > once + 1e-9 else WARN,
                    f"{name} strains {took:.2%} at full travel, past {limit:.2%} ({whose}{use}): {fix}",
                    plain=f"this spring bends further than {material} stretches and will crack. {fix[0].upper()}{fix[1:]}",
                    value=round(took, 4),
                    where=where,
                )
            )
        tilt = math.degrees(math.acos(min(1.0, abs(frame.z_dir.dot(up)))))
        if tilt > TILT:
            found.append(
                Finding(
                    "spring_layers",
                    WARN,
                    f"{name}: it leans {tilt:.0f} degrees from flat on the bed, so it bends across layer welds and splits: "
                    "print it lying flat",
                    plain="this spring bends across the printed layers and will split along them. Print the part so the spring lies flat",
                    value=round(tilt, 1),
                    where=where,
                )
            )
    return found
