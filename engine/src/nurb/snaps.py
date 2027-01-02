"""Snap fits sized from the strain the plastic can take: a cantilever arm with its catch, and a ring for a lid.

A snap drawn by eye fails in two known ways. A hook too deep for its arm strains the
root past what the plastic stretches, and the arm snaps off on the first assembly or
the fiftieth. An arm printed standing up bends across its layer welds and peels. The
first is a formula and the second is a direction, so both are generated and checked:
the functions size the catch from the strain limit, and every snap rides on the part so
the checks can judge it against the material the project actually prints in.
"""

import contextvars
import math

import numpy as np
from build123d import Align, Axis, Circle, Location, Plane, Polygon, Pos, Rectangle, Vector, extrude, revolve

from .registry import reject

# Root strain a printed snap takes once, from the doctrine's "Features that flex". A
# material not listed has no published number and is held to PLA's, the lowest.
STRAIN = {"pla": 0.01, "abs": 0.015, "asa": 0.015, "petg": 0.025}
OFTEN = 0.6  # the share of the limit a catch that opens again and again may use
LEAD = 30.0  # degrees from the way the parts push together
CRACKS = 2.0  # times what the plastic takes once, and hardly any clip will have held
CLEAR = 0.5  # room around an engaged hook, so holding on costs the arm nothing
LAND = 0.5  # the flat top of a hook or bead
EMBED = 0.5  # how far an arm's root runs into the body it grows from
TILT = 30.0  # degrees an arm may rise off the bed before it bends across its layers

# How a clip comes open: (often, whether its back slopes so that it pulls apart).
OPENS = {"pull": (True, True), "press": (True, False), "never": (False, False)}
STEEPEST = 65.0  # degrees of a back that still lets go by a pull, whatever two printed faces rub (0.10 to 0.38)

SNAPS = contextvars.ContextVar("nurb_snaps", default=None)


def strain_limit(material, often=False):
    """The root strain a snap in `material` may take, and whether that number is PLA's stand-in."""
    known = (material or "pla").lower() in STRAIN
    limit = STRAIN.get((material or "pla").lower(), STRAIN["pla"])
    return limit * (OFTEN if often else 1.0), not known


def _record(spec, at, on_this_part):
    held = SNAPS.get()
    if held is not None and on_this_part:
        held.append((spec, Location(at)))


def _bent(length, thickness, depth, taper):
    """(the strain at its root, by how many degrees its hook turns) of an arm whose hook is pushed `depth` aside.

    The edge pushes on the middle of the hook's top, so only the arm up to there bends. Its thickness shrinks in a
    straight line, and for that the beam sum has an exact answer. An even arm is 1.5 x depth x thickness / reach²."""
    reach = max(length / 2, length - depth / math.tan(math.radians(LEAD)) - LAND / 2)  # a hook takes half of its arm at most
    left = 1 - reach / (2 * length) if taper else 1.0  # of the thickness, under the hook
    give = (2 * left - left**2 / 2 - 1.5 - math.log(left)) / (1 - left) ** 3 if taper else 1 / 3
    return depth * thickness / (2 * give * reach**2), math.degrees(depth / (2 * left * give * reach))


def _back(turn):
    """The slope of a hook's back that holds about 1.4 times as hard as the hook closes, and still lets go by a pull.

    The bent arm turns its hook, which makes the front steeper and the back flatter, and the pull along the arm bends it
    further open. So the same slope on both sides opens with little more than half the force that closed it. This line
    is where the forces come out at 1.4, for arms of 16 to 60mm, even and tapered, and friction from 0.10 to 0.38."""
    return min(43.5 + 2.3 * turn, STEEPEST)


def _hook(depth, back):
    """(length of the hook's back, of the whole hook) along the arm."""
    run = depth / math.tan(math.radians(LEAD))
    behind = depth / math.tan(math.radians(back)) if back else 0.0
    return behind, behind + LAND + run


def _deepest(length, thickness, taper, limit, pulls):
    """The deepest hook, in steps of 0.05mm, that stays within `limit`, in the half of the arm a hook may take, and
    where it has to let go by a pull, flat enough at its back for that."""
    depth = 0.0
    for step in range(1, int(length * 20)):
        deeper = step / 20
        strain, turn = _bent(length, thickness, deeper, taper)
        back = _back(turn) if pulls else 0
        if strain > limit or back >= STEEPEST or _hook(deeper, back)[1] > length / 2:
            break
        depth = deeper
    return depth


def _depth(asked, most):
    if asked is None:
        # Rounded down, so the depth chosen never strains past the limit by a rounding.
        return math.floor(most * 20) / 20
    if asked <= 0:
        raise ValueError(f"a snap's depth is how far its catch stands proud: {asked:g} catches nothing")
    return asked


def snap_arm(
    length,
    thickness=2.0,
    width=6.0,
    depth=None,
    at=Plane.XY,
    material="pla",
    often=False,
    release=False,
    taper=True,
    on_this_part=True,
    opens=None,
):
    """A cantilever snap arm with its hook, and the catch it clicks into: `(arm, catch)`.

    `at` is the plane of the arm's root: its origin on the root's back face at one edge,
    `x_dir` along the arm, `z_dir` across its `width`, and the hook facing `z_dir` cross
    `x_dir`. On `Plane.XY` the arm lies on the bed along +x, `width` tall, and bends
    sideways in the layer plane, the way a snap arm prints well. Union `arm` into the
    body it grows from, whose face is at the root, and cut `catch` from the part it
    holds: a window in the face the arm slides along, 0.5mm larger than the hook all
    round so the engaged arm rests unbent.

    `opens` says how it comes open, so always say it: "pull" lets go of a good pull, and holds
    about 1.4 times as hard as it closes; "press" has a square back and holds until a
    finger presses the hook in through its window; "never" closes once, for good. The
    first two are made to open again and again.

    `depth` is how far the hook stands proud of the arm, which is how far the arm bends
    to pass. Left out, it is the deepest `material` takes for that. `taper` thins the arm
    to half at the tip, which takes the same catch for about a third less strain.

    `often` and `release` say the same in designs from before nurb 1.62. A call without
    `opens` is drawn and judged as it was then, so that it still fits what was printed.

    A part that only holds the catch, the socket an arm on another part clicks into,
    calls this with the same numbers and `on_this_part=False`, so the arm's strain is
    judged on the part that carries it and not here.

    Refuses an arm under 5mm wide or shorter than ten times its thickness. A depth past
    the strain limit builds, and the checks say what it costs.
    """
    if width < 5 - 1e-9:
        reject(f"a {width:g}mm snap arm twists and breaks: make it 5mm wide or more", param="width")
    if length < 10 * thickness - 1e-9:
        reject(
            f"a {length:g}mm arm {thickness:g}mm thick is too stiff to bend: make it {10 * thickness:g}mm long or more, or thinner",
            param="length",
        )
    if opens is not None:
        if opens not in OPENS:
            raise ValueError(f'snap_arm(): opens is "pull", "press" or "never", not {opens!r}')
        if often or release:
            raise ValueError("snap_arm(): opens says it all. Leave often and release out")
        often, release = OPENS[opens]
    limit, _ = strain_limit(material, often)
    t, slope = thickness, math.tan(math.radians(LEAD))
    if opens is None:
        # Left out, the strain sets the depth, unless the hook it makes would not fit in the
        # half of the arm a hook may take: then the arm's length does.
        room = (length / 2 - LAND) * slope / (2 if release else 1)
        depth = _depth(depth, min(limit * (1.09 if taper else 0.67) * length**2 / thickness, room))
        back, hook = _hook(depth, LEAD if release else 0)
    else:
        depth = _depth(depth, _deepest(length, thickness, taper, limit, release))
        slope_back = _back(_bent(length, thickness, depth, taper)[1]) if release else 0
        if slope_back >= STEEPEST:
            most = _deepest(length, thickness, taper, math.inf, True)
            reject(
                f"a {depth:g}mm hook turns so far as this arm bends that no back holds well and still pulls open: "
                f'make it {most:g}mm deep or less, the arm longer, or open it with a finger, opens="press"',
                param="depth",
            )
        back, hook = _hook(depth, slope_back)
    tip = thickness / 2 if taper else thickness
    if hook > length / 2:
        reject(
            f"a {depth:g}mm hook needs {hook:.1f}mm of arm and a {length:g}mm arm gives it half of that at most: "
            "make the arm longer or the hook shallower",
            param="length",
        )
    # The profile across the arm, in the root's plane: back face along y=0 rising to meet
    # the thinner tip, front face flat at y=t, the hook standing on it at the tip.
    r = t / 2  # the root relief, half the arm's thickness, each side
    # Flat under the relief, so its curve meets the back face tangent and leaves no sliver.
    beam = Polygon((0, 0), (2 * r, 0), (length, t - tip), (length, t), (0, t), align=None)
    root = Rectangle(EMBED + r, t + 2 * r, align=Align.MIN).moved(Location((-EMBED, -r))) - (
        Circle(r).moved(Location((r, -r))) + Circle(r).moved(Location((r, t + r)))
    )
    x0 = length - hook  # where the hook's back face meets the arm
    base = t - tip / 2
    # Counterclockwise like the beam, so every face extrudes the same way.
    tooth = Polygon(
        (x0, base),
        (length, base),
        (length, t),
        (x0 + back + LAND, t + depth),
        (x0 + back, t + depth),
        (x0, t),
        align=None,
    )
    arm = at * extrude(beam + root + tooth, amount=width)
    window = Rectangle(hook + 2 * CLEAR, depth + 2 * CLEAR, align=Align.MIN).moved(Location((x0 - CLEAR, t - CLEAR)))
    catch = at * extrude(window, amount=width + 2 * CLEAR).moved(Location((0, 0, -CLEAR)))
    _record(
        {
            "kind": "arm",
            "length": length,
            "thickness": thickness,
            "depth": depth,
            "taper": taper,
            "often": often,
            "release": release,
            "opens": opens,
            # A point on the hook's flat top, where the checks point.
            "mark": (x0 + back + LAND / 2, t + depth, width / 2),
        },
        at,
        on_this_part,
    )
    return arm, catch


def snap_ring(diameter, depth=None, at=Plane.XY, material="pla", often=True, release=True, on_this_part=True):
    """A bead round a rim and the groove a lid's skirt clicks over it with: `(bead, groove)`.

    `diameter` is the rim's outside, which the lid's bore fits over. `at` is the plane
    of the bead's bottom edge: its origin on the rim's axis, `z_dir` the way the lid lifts
    off. Union `bead` into the rim and cut `groove` from the lid's bore, which is the
    bead's own section 0.5mm larger so the engaged skirt rests unstretched.

    `depth` is how far the bead stands proud of the rim. Left out, it is the strain
    limit times the diameter for `material`: a lid opens again and again unless `often`
    says otherwise. `release` angles the bead's underside like its lead so the lid pulls
    off; without it the underside is flat and the lid stays on. The lid calls it with
    the rim's numbers and `on_this_part=False`, for the groove alone.
    """
    limit, _ = strain_limit(material, often)
    depth = _depth(depth, limit * diameter)
    r0, r1 = diameter / 2 - EMBED, diameter / 2

    def ring(proud, below):
        """The bead's section `proud` deep from `below` up, revolved: the lead on top,
        the back face under it. Slopes rather than an offset outline, so a groove's
        faces print at the bead's angles instead of rounding into flat ledges."""
        run = proud / math.tan(math.radians(LEAD))
        back = run if release else 0.0
        top = r1 + proud
        up = [(top, back), (top, back + LAND), (r1, back + LAND + run), (r0, back + LAND + run)]
        low = [(r0, 0), (r1, 0)] if release else [(r0, 0), (top, 0)]
        section = Polygon(*[(r, z + below) for r, z in low + up], align=None)
        return at * revolve(Plane.XZ * section, Axis.Z), back + LAND + run

    bead, tall = ring(depth, 0.0)
    # Deeper by the clearance and centred on the bead, so the engaged skirt rests unstretched.
    wider = ring(depth + CLEAR, 0.0)[1]
    groove, _ = ring(depth + CLEAR, -(wider - tall) / 2)
    back = depth / math.tan(math.radians(LEAD)) if release else 0.0
    top = r1 + depth
    _record(
        {
            "kind": "ring",
            "diameter": diameter,
            "depth": depth,
            "often": often,
            "release": release,
            "mark": (top, 0, back + LAND / 2),
        },
        at,
        on_this_part,
    )
    return bead, groove


def strain(spec):
    """The root strain a snap takes as it goes on."""
    if spec["kind"] == "ring":
        return spec["depth"] / spec["diameter"]
    if "touch" in spec:
        # An even arm that touches, and gives way, elsewhere than an arm with its hook at the tip.
        return 1.5 * spec["gives"] * spec["thickness"] / spec["touch"] ** 2
    return _bent(spec["length"], spec["thickness"], spec["depth"], spec["taper"])[0]


def _old(spec):
    """Is it an arm from before nurb 1.62, or one that is still drawn like that?"""
    return spec["kind"] == "arm" and not spec.get("opens")


def _judged(spec):
    """The strain a snap is judged by. An old arm is judged by the rule that drew it, which takes the arm for longer than it
    is: a clip that holds doesn't turn into a fault because nurb was updated. `said` tells the agent what it comes to, and
    `findings` the person where it is so much that it will hardly have held."""
    if not _old(spec):
        return strain(spec)
    k = 1.09 if spec["taper"] else 0.67
    return spec["depth"] * spec["thickness"] / (k * spec["length"] ** 2)


def said(shape, material):
    """Lines for the agent about arms from before nurb 1.62, whose strain their own rule puts too low. Not for the person."""
    old = []
    for spec, _ in placed_snaps(shape):
        if _old(spec) and "touch" not in spec:  # the lid of a cable channel brings its own arms
            old.append((strain(spec), strain_limit(material, spec["often"])[0]))
    if not old:
        return []
    took, limit = max(old, key=lambda one: one[0] / one[1])
    return [
        f"  snap    an arm here is drawn without opens=, the way nurb did before 1.62. It really strains {took:.2%}, and {(material or 'pla').upper()} takes {limit:.2%} for this. "
        "Leave it as it is when one of its two halves may be printed already. In a new design say opens=\"pull\", \"press\" or \"never\" in place of often and release, the same in both halves"
    ]


def placed_snaps(shape):
    """(spec, Location) for each snap on `shape`, where the shape is now. Like the
    hardware, a snap is recorded in the frame `at` names, so pass `at` in the pose the
    part prints in, or move the finished part as a whole."""
    held = getattr(shape, "_nurb_snaps", None) or []
    return [(spec, shape.location * at) for spec, at in held]


def bends(leaf):
    """What gives way when this is snapped on or into: {"kind": "arm" | "bow" | "ring", "at", "along", "out", "long", "thick",
    "wide", "deep"}, in mm and where the part stands. An arm is fixed at `at`, a bow at both ends with `at` its middle, and each
    gives way against `out`. Round the bead of a ring it is the other piece that widens."""
    from .seats import springs

    out = springs(leaf)
    for spec, at in placed_snaps(leaf):
        point = lambda *p: np.array(tuple((at * Pos(*p)).position))  # noqa: B023, E731
        zero = point(0, 0, 0)
        x, y, z = (point(*axis) - zero for axis in np.eye(3))
        if spec["kind"] == "ring":
            out.append({"kind": "ring", "at": point(0, 0, spec["mark"][2]), "along": z, "out": x, "long": spec["diameter"], "thick": 0.0, "wide": 0.0, "deep": spec["depth"]})
        elif "mark" in spec and "length" in spec:
            wide = 2 * spec["mark"][2]
            out.append({"kind": "arm", "at": zero + z * wide / 2 + y * spec["thickness"], "along": x, "out": y, "long": spec["length"], "thick": spec["thickness"], "wide": wide, "deep": spec["depth"]})
    return [{k: [round(float(n), 4) for n in v] if isinstance(v, np.ndarray) else v if isinstance(v, str) else round(float(v), 3) for k, v in one.items()} for one in out]


def rows(shape, material):
    """One row per snap for the part's rail: what it is and how hard it works."""
    out = []
    for spec, _ in placed_snaps(shape):
        limit, stand_in = strain_limit(material, spec["often"])
        out.append(
            {
                "kind": spec["kind"],
                "size": spec["length"] if spec["kind"] == "arm" else spec["diameter"],
                "depth": round(spec["depth"], 2),
                "strain": round(strain(spec), 4),
                "limit": round(limit, 4),
                "material": (material or "pla").upper(),
                "stand_in": stand_in,
                "often": spec["often"],
                "release": spec["release"],
                **({"old": True} if _old(spec) else {}),
            }
        )
    return out


def findings(shape, ctx):
    """A snap strained past what its material takes, or one that bends across its layers."""
    from .checks import FAIL, WARN, Finding

    up = Vector(*ctx.up).normalized()
    material = (ctx.material or "pla").upper()
    found = []
    for spec, at in placed_snaps(shape):
        frame = Plane(at)
        once, stand_in = strain_limit(ctx.material, False)
        limit = once * (OFTEN if spec["often"] else 1.0)
        took = _judged(spec)
        name = "snap arm" if spec["kind"] == "arm" else "snap ring"
        where = tuple(round(c, 2) for c in frame.from_local_coords(Vector(*spec["mark"])))
        if took > limit + 1e-9:
            whose = f"PLA's {once:.1%}, as {material} has no published limit" if stand_in else f"{material}'s {once:.1%}"
            use = " for a catch that opens often" if spec["often"] else ""
            if "fix" in spec:
                fix = spec["fix"]
            elif spec["kind"] == "arm":
                if spec.get("opens"):
                    most = _deepest(spec["length"], spec["thickness"], spec["taper"], limit, spec["release"])
                else:
                    most = math.floor(limit * (1.09 if spec["taper"] else 0.67) * spec["length"] ** 2 / spec["thickness"] * 20) / 20
                fix = f"make the hook {most:g}mm deep, the arm longer, or thinner"
                if not spec["taper"]:
                    fix += ", or tapered"
            else:
                fix = f"make the bead {math.floor(limit * spec['diameter'] * 20) / 20:g}mm proud, or slot the skirt into fingers"
            found.append(
                Finding(
                    "snap_strain",
                    FAIL if took > once + 1e-9 else WARN,
                    f"{name} strains {took:.2%} going on, past {limit:.2%} ({whose}{use}): {fix}",
                    plain=f"this snap bends further than {material} stretches and will crack. {fix[0].upper()}{fix[1:]}",
                    value=round(took, 4),
                    where=where,
                )
            )
        elif _old(spec) and "touch" not in spec and not stand_in and (really := strain(spec)) > CRACKS * once:
            found.append(
                Finding(
                    "snap_cracks",
                    WARN,
                    f"{name} really strains {really:.2%} going on, more than {CRACKS:g} times the {once:.1%} {material} takes once, so it will probably crack. The rule from before nurb 1.62 that drew it says {took:.2%}. "
                    "Draw it anew with opens= in both halves, with a longer arm where the hook has to stay this deep. Ask first whether one half is printed already: then both are printed again",
                    plain="This clip will probably crack when it bends. Ask for a longer or thinner one.",
                    value=round(really, 4),
                    where=where,
                )
            )
        if spec["kind"] == "arm":
            along = frame.x_dir
            tilt = math.degrees(math.asin(min(1.0, abs(along.dot(up)))))
            bad = tilt > TILT
        else:
            tilt = math.degrees(math.acos(min(1.0, abs(frame.z_dir.dot(up)))))
            bad = tilt > TILT
        if bad:
            what = "arm rises {:.0f} degrees off the bed" if spec["kind"] == "arm" else "ring's axis leans {:.0f} degrees from upright"
            found.append(
                Finding(
                    "snap_layers",
                    WARN,
                    f"{name}: the {what.format(tilt)}, so it bends across layer welds and peels: "
                    "print it so the flex lies in the layer plane",
                    plain="this snap bends across the printed layers and will split along them. Print the part so the snap lies flat",
                    value=round(tilt, 1),
                    where=where,
                )
            )
    return found
