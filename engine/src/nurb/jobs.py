"""The words for the job a design has to do, so that nurb can play it out before anybody prints it.

    from nurb import *
    from nurb.jobs import *

    @job(ramp, vary=dict(drop=(40, 120)))
    def lands(p):
        \"\"\"The marble has to land in the cup and stay there.\"\"\"
        marble = ball(16)
        return play(let_go(marble, at=(0, 0, p.drop + 9)), must=settles_in(marble, Pos(120, 0, 15) * Cylinder(19, 24)))

An import of its own, so that a design without a job loads none of this. Everything here only writes down what goes in and
what counts. What nobody can know, like how slippery a print is, nurb varies by itself, and it is no word here.
"""

import inspect
import math
import re
from dataclasses import dataclass, field

__all__ = ["job", "play", "ball", "rod", "disc", "block", "die", "screw", "battery", "thing", "let_go", "pour", "settles_in", "passes", "stays_out", "hands_out", "swings", "turned_by", "touch", "push", "knocked", "water", "drains", "keeps", "runs_through", "slides",
           "hang", "weight", "pull", "screw_hole", "clamped", "against_wall", "on_table"]

MOST_JOBS = 4  # on one design

# In g/cm3: what small things that roll and drop are made of.
WEIGHS = {"glass": 2.5, "steel": 7.85, "brass": 8.5, "aluminum": 2.7, "plastic": 1.15, "wood": 0.65, "rubber": 1.2, "stone": 2.6, "sugar": 1.5}
CELLS = {"AA": (14.5, 50.5, 23.0), "AAA": (10.5, 44.5, 11.5), "C": (26.2, 50.0, 65.0), "D": (34.2, 61.5, 140.0), "CR2032": (20.0, 3.2, 3.0), "18650": (18.5, 65.2, 46.0)}
# A hex socket head, DIN 912: how wide and how tall the head is.
HEADS = {"M2": (3.8, 2), "M2.5": (4.5, 2.5), "M3": (5.5, 3), "M4": (7, 4), "M5": (8.5, 5), "M6": (10, 6), "M8": (13, 8)}


@dataclass(frozen=True)
class Job:
    name: str
    goal: str  # in the person's words
    plan: object  # the function that says what goes in, for these sizes
    vary: dict


@dataclass(frozen=True)
class Plan:
    """What a job's function gives back: the kind it is of, a module of nurb's, and what was said to it."""

    kind: str
    said: dict


def _number(value, what, least=0.0, most=1e5):
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value) or not least <= value <= most:
        raise ValueError(f"{what} is a number of mm from {least:g} to {most:g}, not {value!r}")
    return float(value)


def _spot(value, what):
    try:
        x, y, z = value
    except (TypeError, ValueError):
        raise ValueError(f"{what} is three numbers, (x, y, z), not {value!r}") from None
    return tuple(_number(one, what, -1e5) for one in (x, y, z))


def job(design, vary=None):
    """The job `design` has to do. The function under it gets the sizes as `p` and returns `play(...)`. Its docstring says the
    goal in everyday words, and the person reads it beside the run. `vary` names the sizes nurb may try others of, each with
    the least and the most: its own, `"high"`, one of its parts, `"ramp.high"`, or one of a shared file, `"system.SLOT"`."""
    made = getattr(design, "_nurb", None)
    if made is None:
        raise ValueError("job() goes on the design itself: @job(ramp) under the @part or @assembly called ramp")
    ranges = {}
    for name, ends in (vary or {}).items():
        now = made.params.get(name)
        # The sizes of an assembly stand in its parts and shared files. Whether there is such a one is seen where those are.
        other = re.fullmatch(r"[A-Za-z]\w*\.[A-Za-z]\w*", str(name))
        if name not in made.params and not other:
            raise ValueError(f"{made.name} has no size called {name!r}, so it can't vary. It has {', '.join(made.params) or 'none'}. One of another part is written \"ramp.high\", and one of a shared file \"system.SLOT\"")
        if not other and type(now) not in (int, float):
            raise ValueError(f"{name} is no size, so it can't vary")
        try:
            lo, hi = (float(end) for end in ends)
        except (TypeError, ValueError):
            raise ValueError(f"vary={{{name!r}: (least, most)}} needs two numbers, not {ends!r}") from None
        if not (math.isfinite(lo) and math.isfinite(hi) and lo < hi):
            raise ValueError(f"{name} can't vary from {lo:g} to {hi:g}")
        ranges[name] = (lo, hi)

    def keep(fn):
        goal = " ".join((inspect.getdoc(fn) or "").split())
        if not goal:
            raise ValueError(f'{fn.__name__}() needs a docstring with the goal in everyday words, like """The marble has to land in the cup."""')
        held = design.__dict__.setdefault("_nurb_jobs", [])
        if len(held) >= MOST_JOBS:
            raise ValueError(f"a design has at most {MOST_JOBS} jobs")
        held.append(Job(fn.__name__, goal[:200], fn, ranges))
        return fn

    return keep


# ---------------------------------------------------------------- what goes in


@dataclass(eq=False)
class Thing:
    """Something that goes into the design. The same one, used twice, is two of them."""

    called: str
    parts: list = field(repr=False)  # (kind, sizes, corners, at, turned)
    grams: float

    def __mul__(self, count):
        return [self] * count

    __rmul__ = __mul__


STILL = (0.0, 0.0, 0.0, 1.0)
HERE = (0.0, 0.0, 0.0)


def _made(called, parts, cm3, grams, of):
    if of not in WEIGHS:
        raise ValueError(f"of= is one of {', '.join(WEIGHS)}. For anything else say grams=")
    grams = cm3 * WEIGHS[of] if grams is None else _number(grams, "grams", 0.01)
    return Thing(called, parts, grams)


def ball(diameter, grams=None, of="glass"):
    """A marble, a bead, a round sweet or a ball."""
    r = _number(diameter, "a diameter", 2, 500) / 2
    return _made("ball", [("ball", [r], [], HERE, STILL)], 4 / 3 * math.pi * r**3 / 1000, grams, of)


def rod(diameter, length, grams=None, of="steel"):
    """Something round and long, standing up along Z: a pin, a dowel, a pen."""
    r, half = _number(diameter, "a diameter", 1.5, 500) / 2, _number(length, "a length", 0.8, 1000) / 2
    return _made("rod", [("cylinder", [r, half], [], HERE, STILL)], 2 * math.pi * r * r * half / 1000, grams, of)


def disc(diameter, thick, grams=None, of="steel"):
    """A coin, a washer without its hole or a flat round sweet, lying flat."""
    one = rod(diameter, thick, grams, of)
    return Thing("disc", one.parts, one.grams)


def battery(size):
    """A battery by its name, standing up: "AA", "AAA", "C", "D", "CR2032" or "18650"."""
    if size not in CELLS:
        raise ValueError(f"battery() knows {', '.join(CELLS)}, not {size!r}. Any other is rod(diameter, length, grams)")
    d, long, grams = CELLS[size]
    return Thing("battery", rod(d, long, grams).parts, grams)


def block(x, y, z, grams=None, of="plastic"):
    sides = [_number(one, "a side", 0.8, 1000) / 2 for one in (x, y, z)]
    return _made("block", [("box", sides, [], HERE, STILL)], 8 * math.prod(sides) / 1000, grams, of)


def die(size=16.0, grams=None):
    return Thing("die", block(size, size, size).parts, block(size, size, size, grams).grams)


def screw(size, length):
    """A screw by its name and the length under its head, "M3" and 8, standing on its tip. Its thread is a plain rod."""
    if size not in HEADS:
        raise ValueError(f"screw() knows {', '.join(HEADS)}, not {size!r}. Any other is thing(a solid, grams=...)")
    wide, tall = HEADS[size]
    d, long = float(size[1:]), _number(length, "a length", 2, 200)
    shaft, head = math.pi * d * d / 4 * long, math.pi * wide * wide / 4 * tall
    middle = (shaft * long / 2 + head * (long + tall / 2)) / (shaft + head)
    parts = [("cylinder", [d / 2, long / 2], [], (0.0, 0.0, long / 2 - middle), STILL), ("cylinder", [wide / 2, tall / 2], [], (0.0, 0.0, long + tall / 2 - middle), STILL)]
    return Thing("screw", parts, (shaft + head) * WEIGHS["steel"] / 1000)


def thing(*solids, grams, called="thing"):
    """Anything else, from solids without hollows. Something with a dent or an arm comes in several."""
    parts = [("hull", [], _corners(one)[0], HERE, STILL) for one in solids]
    if not parts:
        raise ValueError("thing() needs at least one solid")
    return Thing(str(called)[:40], parts, _number(grams, "grams", 0.01))


def _corners(solid):
    """(the corners, the planes) of a solid without hollows."""
    import numpy as np

    from .builder import to_mesh

    try:
        mesh = to_mesh(solid, 0.05)
    except Exception:
        raise ValueError(f"this has to be a solid, like Pos(0, 0, 10) * Cylinder(19, 24), not {type(solid).__name__}") from None
    points, faces = np.asarray(mesh.vertices, float).round(5), np.asarray(mesh.faces)
    if not len(faces):
        raise ValueError("this solid is empty")
    normals = np.cross(points[faces[:, 1]] - points[faces[:, 0]], points[faces[:, 2]] - points[faces[:, 0]])
    size = np.linalg.norm(normals, axis=1)
    normals, first = (normals[size > 1e-9] / size[size > 1e-9, None]), points[faces[size > 1e-9, 0]]
    planes = np.unique(np.column_stack([normals, (normals * first).sum(1)]).round(5) + 0.0, axis=0)
    if (points @ planes[:, :3].T - planes[:, 3]).max() > 0.25:
        raise ValueError("this solid has a hollow or a dent. A place is the room inside, like a plain Box or Cylinder that fills the cup, and a thing with an arm comes in several solids")
    return np.unique(points, axis=0).tolist(), planes.tolist()


def _things(things):
    flat = []
    for one in things if isinstance(things, (list, tuple)) else [things]:
        flat += _things(one) if isinstance(one, (list, tuple)) else [one]
    for one in flat:
        if not isinstance(one, Thing):
            raise ValueError(f"this takes things like ball(16) or 10 * [screw('M3', 8)], not {one!r}")
    return flat


def let_go(things, at, spread=(1.0, 1.0, 1.0), turned=(0.0, 0.0, 0.0), any_way=False, speed=(0.0, 0.0, 0.0), every=0.0):
    """Things that somebody lets go with their middle at `at`, within `spread` mm of it to each side. `turned` is degrees about X, Y
    and Z, and `any_way` leaves that open. `speed` is mm a second, for what is pushed or thrown. Several go one after the other,
    `every` so many seconds."""
    return {"way": "let_go", "things": _things(things), "at": _spot(at, "at"), "spread": _spot(spread, "spread"), "turned": _spot(turned, "turned"),
            "any_way": bool(any_way), "speed": _spot(speed, "speed"), "every": _number(every, "every", 0, 30)}


def pour(things, within):
    """Things that are poured in, any way round, from somewhere in the solid `within`, which is over the opening."""
    points, _ = _corners(within)
    return {"way": "pour", "things": _things(things), "low": [min(p[i] for p in points) for i in range(3)], "high": [max(p[i] for p in points) for i in range(3)]}


# ---------------------------------------------------------------- what counts


def _goal(kind, things, place):
    if place is None:  # only the place was said: all of them
        things, place = None, things
    return {"goal": kind, "things": None if things is None else _things(things), "place": _corners(place)[1]}


def settles_in(things, place=None):
    """Each of these has to come to rest with its middle in this place, a solid without hollows, and stay. Without things, all."""
    return _goal("settles_in", things, place)


def passes(things, place=None):
    """Each of these has to come through this place, wherever it ends."""
    return _goal("passes", things, place)


def stays_out(things, place=None):
    """None of these may ever come into this place."""
    return _goal("stays_out", things, place)


def hands_out(place):
    """A hand takes the lowest thing out of this place again and again. Each time another has to come, until none is left."""
    return {"goal": "hands_out", "things": None, "place": _corners(place)[1]}


def swings(piece, least):
    """The hinged piece of this name has to be at least `least` degrees from where it was built at the end."""
    return {"goal": "swings", "piece": str(piece), "least": _number(least, "least", 0.1, 360)}


# What turns by itself: the least and the most it can push with, in N mm, and how fast it goes free, in turns a minute. The least
# is half of what makers say, where nobody else has measured it.
MOTORS = {
    # adafruit.com/product/3777: 0.4 kg cm at 3 V and 0.8 at 6 V by its maker, 120 and 250 turns measured by the shop
    "gear_motor": {"torque": (39.0, 78.0), "rpm": (90.0, 250.0)},
    # static.rapidonline.com/pdf/37-1330t.pdf says 1.8 kg cm, adafruit.com/product/169 says 2.5; a turn takes 0.6 to 0.72 s
    "servo": {"torque": (88.0, 245.0), "rpm": (83.0, 100.0)},
}


def turned_by(motor, piece, degrees):
    """The motor that turns what the assembly has on the hinge() of this name, by the name known() has for it: turned_by("servo", "arm", 90).
    nurb knows how hard it can push and how fast it goes, over the range of what is published, and it stops where it can't push on."""
    if motor not in MOTORS:
        raise ValueError(f"nurb knows how hard {' and '.join(MOTORS)} can push, and not {motor!r}")
    return {"motor": motor, "piece": str(piece), "degrees": _number(degrees, "the degrees", -36000, 36000), **{what: list(ends) for what, ends in MOTORS[motor].items()}}


def play(*goes_in, must, seconds=5.0, table=True, hand_turns=None, motor=None):
    """Lets things roll, fall, slide and stack in the design. `must` is one goal or a list of them. The design stands on a table, or
    with table=False hangs free. What the assembly puts on a hinge() swings by itself, and hand_turns=("its name", degrees,
    seconds) has a hand turn it, or motor=turned_by(...) a motor."""
    flat = []
    for one in goes_in:
        flat += one if isinstance(one, (list, tuple)) else [one]
    if not flat or not all(isinstance(one, dict) and "way" in one for one in flat):
        raise ValueError("play() starts with what goes in: let_go(...) or pour(...)")
    goals = list(must) if isinstance(must, (list, tuple)) else [must]
    if not goals or not all(isinstance(one, dict) and "goal" in one for one in goals):
        raise ValueError("must= is what has to happen: settles_in(...), passes(...), stays_out(...), hands_out(...) or swings(...)")
    if hand_turns is not None:
        name, degrees, takes = hand_turns
        hand_turns = [str(name), _number(degrees, "the degrees", -3600, 3600), _number(takes, "the seconds", 0.1, 60)]
    if motor is not None and (hand_turns is not None or not isinstance(motor, dict) or "torque" not in motor):
        raise ValueError('motor= is turned_by("servo", "the piece", degrees), and then no hand turns anything')
    return Plan("playing", {"motor": motor, "goes_in": flat, "goals": goals, "seconds": _number(seconds, "seconds", 0.2, 60), "table": bool(table), "hand_turns": hand_turns})


# ---------------------------------------------------------------- a hand on something that stands on a desk


def _weight(grams, what):
    """(the least, the most) in grams of something a person has."""
    if isinstance(grams, (tuple, list)):
        least, most = (_number(one, "grams", 1, 20000) for one in grams)
    else:
        least = most = _number(grams, "grams", 1, 20000)
    if least > most:
        raise ValueError(f"grams= of {what} is a number or (the least, the most)")
    return least, most


def touch(held, grams):
    """A finger taps, scrolls and swipes on something the design holds up, like a phone in its stand. `held` is that thing as a solid
    where it stands in the design, leaning on what holds it, and `grams` is what it weighs, one number or (least, most). Nothing
    may tip over, and the thing may not rock."""
    if not hasattr(held, "faces"):
        raise ValueError(f"touch() starts with the thing as a solid, like Pos(0, 0, 80) * Box(71, 8, 147), not {type(held).__name__}")
    return Plan("touching", {"held": held, "grams": _weight(grams, "the thing")})


def push(at, toward):
    """A hand pushes or pulls at the place `at`, the way `toward`, like on a lamp's switch or a hook for headphones. nurb looks for the
    sizes that take the hardest push before it tips."""
    return Plan("touching", {"at": _spot(at, "at"), "toward": _spot(toward, "toward")})


def knocked(holding=None, grams=None):
    """Somebody bumps into it near its top, like into a pen cup or a vase. nurb looks for the sizes that take the hardest knock before it goes over.
    `holding` is what stands in it as a solid, and `grams` what that weighs, one number or (least, most); 0 as the least is empty."""
    if holding is None:
        return Plan("touching", {"knocked": None, "grams": (0.0, 0.0)})
    if not hasattr(holding, "faces"):
        raise ValueError(f"knocked(holding=...) is a solid, not {type(holding).__name__}")
    least, most = grams if isinstance(grams, (tuple, list)) else (grams, grams)
    return Plan("touching", {"knocked": holding, "grams": (_number(least, "grams"), _number(most, "grams", 1))})


# ---------------------------------------------------------------- water


def drains():
    """Hardly any of the water may stay, like in a soap dish. nurb looks for the sizes that keep the least."""
    return {"must": "drains"}


def keeps(ml):
    """One hollow has to take this much before it runs over, like a saucer under a pot."""
    return {"must": "keeps", "ml": _number(ml, "ml", 1, 50000)}


def runs_through():
    """It may not run over under a tap, like a funnel. The design stands with its spout down."""
    return {"must": "runs_through"}


def water(must, ml=None, soapy=False):
    """Water on the design, as it stands in use with Z up. `must` is drains(), keeps(ml) or runs_through(). `ml` is how much is poured on it,
    and without it, it rains until every hollow is full. Say soapy=True where soap is in the water."""
    if not isinstance(must, dict) or must.get("must") not in ("drains", "keeps", "runs_through"):
        raise ValueError("water(must=...) is drains(), keeps(ml) or runs_through()")
    return Plan("watering", {"ml": None if ml is None else _number(ml, "ml", 1, 50000), **must, "soapy": bool(soapy)})


# ---------------------------------------------------------------- what slides in a guide


def slides(piece, along, to, by=None, inside=None):
    """Something that slides in a guide may not stick when it is pulled at one side, like a drawer or a lid in its track. `piece` is the name
    of that piece in the assembly, drawn closed, `along` the way it comes out, and `to` how many mm it has to. `by` is a solid
    around its handle; without it, a hand is anywhere on its front. Where the design is one part, `piece` and `inside` are the two solids."""
    for solid, what in ((by, "by"), (inside, "inside"), (None if isinstance(piece, str) else piece, "piece")):
        if solid is not None and not hasattr(solid, "faces"):
            raise ValueError(f"slides({what}=...) is a solid, not {type(solid).__name__}")
    if not isinstance(piece, str) and inside is None:
        raise ValueError("slides() needs the name of a piece of the assembly, or the solid that slides and, as inside=, the one it slides in")
    return Plan("sliding", {"piece": piece, "along": _spot(along, "along"), "to": _number(to, "to", 1, 2000), "by": by, "inside": inside})


# ---------------------------------------------------------------- what hangs on it, and what holds it


def weight(kg, on, called="the weight"):
    """Something of so many kg that hangs on, stands on or lies on the surface in the place `on`, a solid that reaches over it. An honest guess of
    the most it will be: nurb compares shapes with it and says nothing of what the part holds."""
    return {"what": str(called)[:40], "kg": _number(kg, "kg", 0.005, 300), "way": None, "place": _corners(on)[1]}


def pull(kg, on, way, called="the pull"):
    """A hand or a strap that pulls or presses as hard as so many kg weigh, on the surface in the place `on`, towards `way`, (x, y, z). Every
    weight() of the job is there while it does."""
    way = _spot(way, "way")
    if not any(way):
        raise ValueError("way= is where it pulls to, like (0, 0, 1) for up")
    return {**weight(kg, on, called), "way": way}


def screw_hole(at, head=9.0):
    """A screw with its head, `head` mm across, at `at`, the middle of its hole on the side the head is on."""
    return {"how": "screw", "at": list(_spot(at, "at")), "head": _number(head, "head", 3, 60)}


def clamped(place):
    """Everything of the part in this solid is held still: glued, taped, gripped, or hooked into a pegboard."""
    return {"how": "clamped", "place": _corners(place)[1]}


def against_wall(place):
    """The flat side of the part in this solid lies against a wall, which pushes and never pulls."""
    return {"how": "wall", "place": _corners(place)[1]}


def on_table(place):
    """What of the part is in this solid stands on a table or another level thing, and doesn't slide."""
    return {"how": "table", "place": _corners(place)[1]}


def hang(*loads, held, least="sag", no_more=("pull", "plastic"), down=(0.0, 0.0, -1.0)):
    """Looks for sizes that bend less under each of these loads, for the same plastic. `held` is a list of what holds the part: screw_hole(),
    clamped(), against_wall(), on_table(). `least` is "sag" or "pull", how hard the plastic is pulled, and `no_more` what may not get worse
    than in the design as it is. `down` is where down is when it is used, which isn't how it is printed."""
    flat = []
    for one in loads:
        flat += one if isinstance(one, (list, tuple)) else [one]
    if not flat or len(flat) > 6 or not all(isinstance(one, dict) and "kg" in one for one in flat):
        raise ValueError("hang() starts with one to six loads: weight(kg=5, on=a solid) or pull(kg=5, on=a solid, way=(1, 0, 0))")
    held = list(held) if isinstance(held, (list, tuple)) else [held]
    if not held or not all(isinstance(one, dict) and "how" in one for one in held):
        raise ValueError("held= is what holds the part: screw_hole(...), clamped(...), against_wall(...) or on_table(...)")
    down = _spot(down, "down")
    if not any(down):
        raise ValueError("down= is where down is when it is used, like (0, -1, 0)")
    no_more = [no_more] if isinstance(no_more, str) else list(no_more)
    return Plan("carrying", {"loads": flat, "held": held, "least": least, "no_more": no_more, "down": down})
