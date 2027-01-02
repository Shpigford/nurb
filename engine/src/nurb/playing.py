"""The first kind of job: things that roll, fall, slide, stack, jump and land in a design, with rigid bodies.

It has the seven functions a kind has: `plain`, `shape`, `worth`, `known`, `cases`, `run` and `judge`. `job_runs` calls them in the
build worker, `trying` does the search, and neither knows anything of what is in here. `native/src/play.rs` is the physics.

What nobody can know is different in every case, over a real range, and only what holds over all of it counts.
"""

import base64
import collections
import concurrent.futures
import copy
import functools
import math

import numpy as np

from . import _native

VERSION = 3  # of what is played: another one plays everything again
STEP = 1 / 2000  # seconds, and half of it for the finer run
MOST_THINGS = 60
SMALL = 1.2  # mm. Under this, static, air and the lines of a print decide, and none of them is in here
CLOSER = 5  # every so manyth case of the last test is played with finer triangles and half the step, which takes five times as long
FILMED = 60  # pictures a second
COUNTS = {"first": (0, 12), "search": (100, 12), "last": (1000, 200)}  # the first seed, and how many
PLASTIC = 1.24e-3  # g/mm3
# Least and most of what differs from case to case. Printed plastic on itself starts to slip at 0.10 to 0.38
# (doi.org/10.1177/1464420720978997, incoherency.co.uk/notes/20241213.html), on steel at 0.14 to 0.30
# (tribology.rs/journals/2024/2024-1/9-1546.pdf). Nobody has measured bounce and rolling on a print, so those two are nurb's own, and wide.
GRIP, BOUNCE, ROLLING = (0.10, 0.38), (0.2, 0.6), (0.003, 0.02)
LEVEL = 1.0  # degrees that the table is off to each side
HELD = (0.02, 0.6)  # mm: the friction in a hinge pin, as its arm
SOLID = (0.35, 1.0)  # how much of a printed piece is plastic
HEAVIER = 30  # times the weight of a piece on a hinge. What is heavier sinks into it, without an error
STILL, MOVES, AWAY, TAKEN, WAITS = range(5)
OFF_TABLE = 400.0  # mm, for what fell away altogether
# Of so many things and more, one that goes wrong now and then doesn't make a handful useless: a run is good with so many of them wrong,
# and the design when so many are right on average.
CROWD, FEW_WRONG, MOSTLY = 10, 0.1, 0.95
MANY = {"battery": "batteries", "die": "dice", "box": "boxes"}


def plain(said):
    """The plan as numbers and text. It raises ValueError in one sentence."""
    things, puts, seen = [], [], {}
    for put in said["goes_in"]:
        first = len(things)
        for one in put["things"]:
            seen.setdefault(id(one), []).append(len(things))
            things.append({"called": one.called, "grams": one.grams, "parts": [[kind, list(sizes), corners, list(at), list(turned)] for kind, sizes, corners, at, turned in one.parts]})
        puts.append({**{k: v for k, v in put.items() if k != "things"}, "which": list(range(first, len(things)))})
    if not 0 < len(things) <= MOST_THINGS:
        raise ValueError(f"nurb can play out 1 to {MOST_THINGS} things at once, and this has {len(things)}")
    for one in things:
        if min(min(sizes) if sizes else SMALL for _, sizes, *_ in one["parts"]) * 2 < SMALL:
            raise ValueError(f"nurb can't play out a {one['called']} thinner than {SMALL:g} mm honestly. What is that small sticks and drifts")
    goals = []
    for goal in said["goals"]:
        goal = dict(goal)
        if "things" in goal:
            wanted = goal.pop("things")
            goal["which"] = sorted({n for one in wanted for n in seen.get(id(one), [])}) if wanted else list(range(len(things)))
            if not goal["which"]:
                raise ValueError(f"{goal['goal']}() is about a thing that never goes in. Say it once, marble = ball(16), and use marble in both places")
        # Ten screws that each have to get to the same tray are one goal about ten screws.
        same = next((one for one in goals if "place" in goal and one["goal"] == goal["goal"] != "hands_out" and one["place"] == goal["place"]), None)
        if same:
            same["which"] = sorted({*same["which"], *goal["which"]})
            continue
        goals.append(goal)
    if sum(goal["goal"] == "hands_out" for goal in goals) > 1:
        raise ValueError("one job has one hands_out(), because a hand takes from one place")
    return {"things": things, "puts": puts, "goals": goals, "seconds": said["seconds"], "table": said["table"], "hand_turns": said["hand_turns"], "motor": said.get("motor")}


class Shape:
    """A design as the physics needs it."""

    def __init__(self, stage, hinges, closer=None):
        self.stage, self.hinges, self.closer = stage, hinges, closer


def shape(build, plan, fine):
    made = _shape(build, plan, 0.03, 0.08)
    if fine:
        made.closer = _shape(build, plan, 0.015, 0.04).stage
    return made


def _shape(build, plan, size, turn):
    from . import builder

    def corners(solid):
        mesh = builder.to_mesh(solid, size, angular=turn)
        return np.asarray(mesh.vertices, float).round(5), np.asarray(mesh.faces, np.int64)

    scene = build.scene
    # What an assembly only shows, like the glass beside it, isn't in the way: nurb can't say what of it is really there.
    still, moving = (scene.statics, scene.hinges) if scene else ([build.solid], [])
    points, faces, before = [np.zeros((0, 3))], [np.zeros((0, 3), np.int64)], 0
    for solid in still:
        at, of = corners(solid)
        points.append(at)
        faces.append(of + before)
        before += len(at)
    points, faces = np.concatenate(points), np.concatenate(faces)
    pieces, hinges = [], []
    for hinge in moving:
        least, most = _turns(hinge, still)
        at, of = corners(hinge.solid)
        origin, axis = tuple(hinge.axis.position), tuple(hinge.axis.direction)
        grams = max(hinge.solid.volume * PLASTIC, 0.01)
        pieces.append((at, of.astype(np.uint32), grams, origin, axis, (math.radians(least), math.radians(most))))
        hinges.append({"name": hinge.name, "grams": grams, "index": moving.index(hinge), "origin": origin, "axis": axis, "turns": (least, most)})
    every = np.concatenate([points, *(piece[0] for piece in pieces)])
    if not len(every):
        raise ValueError("there is nothing in this design for things to land on")
    low, high = every.min(0).tolist(), every.max(0).tolist()
    stage = _native.Stage(np.ascontiguousarray(points), np.ascontiguousarray(faces.astype(np.uint32)), pieces, low[2] if plan["table"] else None, low, high)
    return Shape(stage, hinges)


def _turns(hinge, still):
    """How far a piece can turn from where it was built, in degrees: as far as hinge() says, and no farther than to where it meets what stands
    still. The same look as the check of its motion, so a worker that has just built the design knows it already."""
    from .assembly import MOVING, _apart, _hinge_walk, _Meshes, _reach

    hinge = copy.copy(hinge)
    hinge.held = []
    near = [one for one in still if not _apart(_reach(hinge), one.bounding_box(), MOVING)]
    if not near:
        return hinge.lo - hinge.at, hinge.hi - hinge.at
    _, walk, hits, marks = _hinge_walk(hinge, near, _Meshes())
    if walk is None:
        raise ValueError(f"{hinge.name} runs into something where it stands, so it can't swing. Fix that first")
    # A snap that it has to be pushed past stops it too.
    stops = [*hits, *(edge for mark in marks if mark["kind"] == "catch" for edge in mark.get("span", [mark["at"]]))]
    return max([hinge.lo, *(one for one in stops if one <= hinge.at)]) - hinge.at, min([hinge.hi, *(one for one in stops if one >= hinge.at)]) - hinge.at


def worth(plan, shape):
    """Everything in here is quick to play, so a run is always worth it, when the plan can be true of this design at all."""
    names = [hinge["name"] for hinge in shape.hinges]
    for name in [goal["piece"] for goal in plan["goals"] if goal["goal"] == "swings"] + ([plan["hand_turns"][0]] if plan["hand_turns"] else []) + ([plan["motor"]["piece"]] if plan["motor"] else []):
        if name not in names:
            return {"state": "cant", "why": f"no piece called {name!r} is on a hinge() of this design" + (f". There is {', '.join(names)}" if names else "")}
    heavy = max(plan["things"], key=lambda one: one["grams"])
    if light := next((hinge for hinge in shape.hinges if heavy["grams"] > HEAVIER * hinge["grams"] * SOLID[0]), None):
        return {"state": "cant", "why": f"a {heavy['called']} of {heavy['grams']:.0f} g is too heavy beside {light['name']}, which weighs {light['grams']:.1f} g at most, for nurb to play honestly"}
    for goal in plan["goals"]:
        if goal["goal"] == "settles_in":
            for put in plan["puts"]:
                if put["way"] == "let_go" and set(put["which"]) & set(goal["which"]) and _off(goal["place"], np.array(put["at"])) <= 0:
                    return {"state": "cant", "why": "a thing is let go inside the place it has to get to, so that says nothing"}
    return {"state": "run"}


def _off(place, at):
    planes = np.array(place)
    return float((planes[:, :3] @ at - planes[:, 3]).max())


def cases(plan, when):
    """Rows of numbers from 0 to 1, one column for each thing nobody knows. Each column has all its range in equal steps, so that even
    twelve cases see a slippery print and a rough one."""
    first, count = COUNTS[when]
    rng = np.random.default_rng(first)
    even = np.stack([(rng.permutation(count) + rng.random(count)) / count for _ in KNOBS], 1)
    return [{"seed": first + n, "closer": n % CLOSER == 0, **dict(zip(KNOBS, row.round(6).tolist()))} for n, row in enumerate(even)]


KNOBS = ("grip", "other_grip", "bounce", "rolling", "level_x", "level_y", "pin", "solid", "strong")


def _between(part, ends):
    return ends[0] + part * (ends[1] - ends[0])


def _turned(x, y, z):
    """Turned about X, then Y, then Z, in degrees, as x, y, z, w."""
    (a, b, c), (d, e, f) = ([g(math.radians(one) / 2) for one in (x, y, z)] for g in (math.sin, math.cos))
    return (a * e * f - d * b * c, d * b * f + a * e * c, d * e * c - a * b * f, d * e * f + a * b * c)


def _reach(thing):
    return max(np.linalg.norm(at) + (np.linalg.norm(sizes) if kind != "ball" else sizes[0]) if sizes else np.linalg.norm(corners, axis=1).max() for kind, sizes, corners, at, _ in thing["parts"])


def _start(plan, case):
    """A case as the compiled part takes it. Rounded, because sines differ in the last place from one computer to the next."""
    rng, starts = np.random.default_rng(case["seed"]), [None] * len(plan["things"])
    later = 0.0
    for put in plan["puts"]:
        for n, which in enumerate(put["which"]):
            way = rng.normal(size=4)
            way /= np.linalg.norm(way)
            if put["way"] == "pour":
                reach = _reach(plan["things"][which])
                low, high = np.array(put["low"]), np.array(put["high"])
                room = np.minimum(reach, (high - low) / 2)
                at, turned, speed = rng.uniform(low + room, high - room), way, (0.0, 0.0, 0.0)
                when = later
                later += 0.02 + math.sqrt(4 * reach / 9810)  # by then it has made way for the next one
            else:
                at = np.array(put["at"]) + rng.uniform(-1, 1, 3) * put["spread"]
                turned = way if put["any_way"] else _turned(*(np.array(put["turned"]) + rng.uniform(-3, 3, 3)))
                speed, when = np.array(put["speed"]) * rng.uniform(0.95, 1.05), n * put["every"]
            starts[which] = (tuple(np.round(at, 4).tolist()), tuple(np.round(turned, 6).tolist()), tuple(np.round(speed, 3).tolist()), round(when, 4))
    a, b = (math.radians(_between(case[one], (-LEVEL, LEVEL))) for one in ("level_x", "level_y"))
    down = (round(9.81 * math.sin(a), 5), round(9.81 * math.sin(b), 5), round(-9.81 * math.cos(a) * math.cos(b), 5))
    grip = _between(case["grip"], GRIP), _between(case["other_grip"], GRIP)
    return starts, down, (grip[0], max(grip)), _between(case["bounce"], BOUNCE), _between(case["rolling"], ROLLING), _between(case["pin"], HELD), _between(case["solid"], SOLID)


def _things(plan):
    return [([tuple(part) for part in one["parts"]], one["grams"]) for one in plan["things"]]


def run(shape, plan, cases, fine, stop=lambda: False, hands=1, show=False):
    """One outcome for each case, or None when `stop` said so. `show` also gives the way of everything."""
    places = [goal["place"] for goal in plan["goals"] if "place" in goal]
    takes = next((n for n, goal in enumerate(goal for goal in plan["goals"] if "place" in goal) if goal["goal"] == "hands_out"), None)
    turns = None
    if plan["hand_turns"]:
        name, degrees, seconds = plan["hand_turns"]
        hinge = next(hinge for hinge in shape.hinges if hinge["name"] == name)
        turns = hinge["index"], math.radians(min(max(degrees, hinge["turns"][0]), hinge["turns"][1])), seconds, None
    seconds = plan["seconds"] * (1 if takes is None else 1 + len(plan["things"]) / 4)
    rules = (min(seconds, 120.0), 4, FILMED if show else 0.0, takes)
    things, planes = _things(plan), [[tuple(plane) for plane in place] for place in places]

    def turning(case):
        """What turns in this case: a hand always the same way, and a motor as strong and as fast as this one is."""
        if not (motor := plan["motor"]):
            return turns
        index = next(hinge["index"] for hinge in shape.hinges if hinge["name"] == motor["piece"])
        strong, fast = (_between(case["strong"], motor[what]) for what in ("torque", "rpm"))
        return index, math.radians(motor["degrees"]), abs(motor["degrees"]) / (fast * 6), strong

    def one(case):
        closer = fine and case["closer"]
        return (shape.closer if closer else shape.stage).run(things, planes, _start(plan, case), (STEP / 2 if closer else STEP, *rules, turning(case)))

    if hands == 1 or len(cases) == 1:
        ran = []
        for case in cases:
            if stop():
                return None
            ran.append(one(case))
    else:
        with concurrent.futures.ThreadPoolExecutor(hands) as pool:
            waiting = [pool.submit(one, case) for case in cases]
            left = set(waiting)
            while left:
                _, left = concurrent.futures.wait(left, 0.05)
                if left and stop():
                    pool.shutdown(cancel_futures=True)
                    return None
            ran = [each.result() for each in waiting]
    return [_outcome(plan, shape, one, show) for one in ran]


def _outcome(plan, shape, ran, show):
    ends, seconds, turned, broken, film = ran
    goals, place = [], 0
    for goal in plan["goals"]:
        if "place" in goal:
            goals.append(_arrived(plan, goal, ends, place, seconds))
            place += 1
        else:
            index = next(hinge["index"] for hinge in shape.hinges if hinge["name"] == goal["piece"])
            far = abs(math.degrees(turned[index]))
            goals.append({"ok": far >= goal["least"] - 0.5, "off": max(0.0, goal["least"] - far), "number": round(far, 1), "unit": "°", "why": f"the motor couldn't push {goal['piece']} on" if plan["motor"] and plan["motor"]["piece"] == goal["piece"] else f"{goal['piece']} didn't swing far enough", "at": None})
    for goal, asked in zip(goals, plan["goals"]):
        goal.update(name=asked["goal"], kind="must")
        if broken:
            goal["ok"] = None  # the numbers ran away, which says nothing about the design
        if goal["ok"] or goal["ok"] is None:
            goal.pop("why")
            goal.pop("at")
    if crowd := _crowd(plan):
        arrives = [goal for goal in goals if goal["name"] in ARRIVES]
        if sum(crowd) - sum(goal["number"] for goal in arrives) <= FEW_WRONG * sum(crowd) and not broken:
            for goal in arrives:
                goal["ok"] = True
    out = {"goals": goals, "seconds": round(seconds, 3)}
    if show:
        rows = np.frombuffer(film, np.float32).reshape(-1, len(ends) + len(turned), 7)
        out["show"] = {"ways": {"a_second": FILMED, "count": len(rows), "rows": base64.b64encode(rows.tobytes()).decode(), "things": [{"called": one["called"], "parts": one["parts"]} for one in plan["things"]],
                                "pieces": [hinge["index"] for hinge in shape.hinges]}}
    return out


ARRIVES = "settles_in", "passes"


def _crowd(plan):
    """How many things each goal is about that is about getting somewhere, or nothing when they are few."""
    many = [len(goal["which"]) for goal in plan["goals"] if goal["goal"] in ARRIVES]
    return many if sum(many) >= CROWD else []


def _called(plan):
    """What goes in, in one word: screws."""
    names = {plan["things"][n]["called"] for goal in plan["goals"] if goal["goal"] in ARRIVES for n in goal["which"]}
    return MANY.get(name := names.pop(), f"{name}s") if len(names) == 1 else "things"


def _arrived(plan, goal, ends, place, seconds):
    """Whether all the things a goal is about did what it asks, and about the worst of them why not. `off` counts those that didn't,
    each for half and for how far it was off, so that a search sees one more that gets there."""
    worst, missed, got, each = None, 0.0, 0, []
    for n in goal["which"]:
        at, how, speed, touches, when, visits = ends[n]
        nearest, last, first = visits[place]
        if goal["goal"] == "settles_in":
            good, off = how in (STILL, MOVES) and last <= 0, max(last, 0)
        elif goal["goal"] == "passes":
            good, off = first >= 0, max(nearest, 0)
        elif goal["goal"] == "stays_out":
            good, off = first < 0, max(-nearest, 0)
        else:
            good, off = how == TAKEN, max(last, 1)
        got += good
        if good:
            continue
        off = min(float(off), OFF_TABLE) if how != AWAY or goal["goal"] != "settles_in" else OFF_TABLE
        missed += 0.5 + off / OFF_TABLE / 2
        each.append([_why(plan, goal, ends, n, place, seconds), [round(x, 1) for x in ends[n][0]]])
        if worst is None or off > worst[0]:
            worst = off, n
    out = {"ok": worst is None, "off": round(missed, 4), "number": got, "unit": f"of {len(goal['which'])}", "why": "", "at": None, **({"each": each} if each and _crowd(plan) else {})}
    if worst:
        out.update(why=_why(plan, goal, ends, worst[1], place, seconds), at=[round(x, 1) for x in ends[worst[1]][0]])
    return out


def _why(plan, goal, ends, n, place, seconds):
    at, how, _, touches, _, visits = ends[n]
    name = plan["things"][n]["called"]
    if goal["goal"] == "stays_out":
        return f"a {name} got into the place it has to stay out of"
    if how == WAITS:
        return f"a {name} wasn't let go yet when the time was up"
    if how == AWAY:
        return f"a {name} left the design here"
    if visits[place][2] >= 0 and goal["goal"] == "settles_in":
        return f"a {name} was in the place and came out again"
    if how == MOVES:
        return f"a {name} was still moving after {seconds:.0f} s"
    others = [f"another {plan['things'][m]['called']}" for m in range(len(ends)) if touches >> (3 + m) & 1]
    on = others[:1] + ["the design"] * bool(touches & 1) + ["a piece on a hinge"] * bool(touches & 4) + ["the table"] * bool(touches & 2)
    return f"a {name} stopped before it got there" + (f", leaning on {' and '.join(on)}" if on else "")


@functools.lru_cache(maxsize=32)
def _slope(kind, sizes, step):
    """How far a round thing rolls down a slope of uneven triangles, as a part of what a book says: 5/7 of g for a ball, 2/3 for a rod."""
    tilt, long, wide = math.radians(6), 400.0, 60.0
    rng, points = np.random.default_rng(1), []
    for n in range(41):
        for y in np.linspace(-wide / 2, wide / 2, 5):
            x = n * long / 40 + (rng.uniform(-3, 3) if 0 < n < 40 else 0)
            points.append((x, y, -x * math.tan(tilt)))
    faces = [corner for n in range(40) for j in range(4) for a in [n * 5 + j] for corner in ((a, a + 5, a + 1), (a + 1, a + 5, a + 6))]
    stage = _native.Stage(np.array(points).round(5), np.array(faces, np.uint32), [], None, [0.0, -30.0, -60.0], [400.0, 30.0, 0.0])
    lies = (math.sqrt(0.5), 0.0, 0.0, math.sqrt(0.5)) if kind == "cylinder" else (0.0, 0.0, 0.0, 1.0)
    start = ((40.0, 0.0, -40 * math.tan(tilt) + sizes[0] / math.cos(tilt) + 0.01), lies, (0.0, 0.0, 0.0), 0.0)
    ran = stage.run([([(kind, list(sizes), [], (0.0, 0.0, 0.0), (0.0, 0.0, 0.0, 1.0))], 10.0)], [], ([start], (0.0, 0.0, -9.81), (0.6, 0.6), 0.0, 0.0, 0.0, 1.0), (step, 0.5, 4, 0.0, None, None))
    return (ran[0][0][0][0] - 40) / math.cos(tilt) / (0.5 * (5 / 7 if kind == "ball" else 2 / 3) * 9810 * math.sin(tilt) * 0.25)


def known(shape, plan):
    """The cases with an obvious answer. What went wrong in a sentence, or None."""
    round_ones = {(kind, tuple(sizes)) for one in plan["things"] for kind, sizes, *_ in one["parts"][:1] if kind in ("ball", "cylinder") and sizes[0] >= 2.5}
    for kind, sizes in sorted(round_ones):
        if abs(_slope(kind, sizes, STEP) - 1) > 0.08:
            return "in nurb's own check a round thing didn't roll down a slope as it does in life, so nothing here can be trusted"
    for number, goal in enumerate(plan["goals"]):
        if goal["goal"] not in ("settles_in", "hands_out"):
            continue
        # One of them, put into the place by hand: it has to count, and to stay there.
        planes, which = np.array(goal["place"]), goal["which"][0]
        alone = {**plan, "things": [plan["things"][which]], "goals": [{"goal": "settles_in", "which": [0], "place": goal["place"]}], "hand_turns": None, "motor": None, "seconds": 3.0}
        middle = _middle(planes)
        tries = []
        for lies in ((0, 0, 0), (90, 0, 0), (0, 90, 0)):
            alone["puts"] = [{"way": "let_go", "which": [0], "at": middle, "spread": (0, 0, 0), "turned": lies, "any_way": False, "speed": (0, 0, 0), "every": 0}]
            tries += run(shape, alone, [{"seed": 1, "closer": False, **dict.fromkeys(KNOBS, 0.5)}], False)
            if tries[-1]["goals"][0]["ok"]:
                break
        else:
            first = tries[0]["goals"][0]
            return f"a {alone['things'][0]['called']} that is put right into the place of {goal['goal']}() doesn't stay in it: it ends at {first.get('at')}. Look whether that place lies where the thing would rest, with the thing's middle in it, and not in the wall or in the air"
    return None


def _middle(planes):
    """A point well inside."""
    at = np.zeros(3)
    # Each step goes back from the plane it is farthest over, which ends where all are about equally far.
    at = np.linalg.lstsq(planes[:, :3], planes[:, 3], rcond=None)[0]
    best, low = at, math.inf
    for n in range(400):
        off = planes[:, :3] @ at - planes[:, 3]
        if off.max() < low:
            best, low = at.copy(), off.max()
        at = at - planes[off.argmax(), :3] * max(off.max() + 1, 0.05) / (1 + n / 20)
    return [round(float(x), 3) for x in best]


# ---------------------------------------------------------------- what it comes to


def _worked(outcomes):
    return [None if any(goal["ok"] is None for goal in one["goals"]) else all(goal["ok"] for goal in one["goals"]) for one in outcomes]


def _right(plan, outcomes):
    """Of a crowd, which part of it got where it has to, in each run."""
    many = sum(_crowd(plan))
    return many and [sum(goal["number"] for goal in one["goals"] if goal["name"] in ARRIVES) / many for one in outcomes]


def _holds(plan, cases, outcomes):
    """Nearly always, in each third of everything nobody knows, and where it was played closer. Of a crowd nearly all, on average."""
    good = _worked(outcomes)
    if sum(one is None for one in good) > len(good) / 50:
        return None
    if len(good) < 100:
        return all(good)
    good = [float(bool(one)) for one in good]
    right = _right(plan, outcomes)
    if sum(good) < (0.9 if right else 0.98) * len(good):
        return False
    share, all_of, part_of = (right, MOSTLY, MOSTLY - 0.03) if right else (good, 0.98, 0.95)
    if sum(share) < all_of * len(share):
        return False
    groups = [lambda case, knob=knob, third=third: int(case[knob] * 3) == third for knob in KNOBS for third in range(3)]
    for group in (*groups, lambda case: case["closer"]):
        some = [one for one, case in zip(share, cases) if group(case)]
        if sum(some) < part_of * len(some):
            return False
    return True


def _told(plan, outcomes):
    """What went wrong in these runs: for each goal how often, why and where. Of a crowd how many things, and not how many runs."""
    wrong = []
    for number, asked in enumerate(plan["goals"]):
        if each := [pair for one in outcomes for pair in one["goals"][number].get("each", ())]:
            whys = collections.defaultdict(list)
            for why, at in each:
                whys[why].append(at)
            for why, spots in sorted(whys.items(), key=lambda pair: -len(pair[1]))[:3]:
                wrong.append({"goal": asked["goal"], "number": number + 1, "a run": round(len(spots) / len(outcomes), 1), "why": why, "at": [round(float(x), 1) + 0.0 for x in np.median(spots, 0)]})
            continue
        failed = [one["goals"][number] for one in outcomes if one["goals"][number]["ok"] is False]
        whys = collections.defaultdict(list)
        for goal in failed:
            whys[goal["why"]].append(goal["at"])
        for why, spots in sorted(whys.items(), key=lambda pair: -len(pair[1]))[:3]:
            spots = [spot for spot in spots if spot]
            where = [round(float(x), 1) + 0.0 for x in np.median(spots, 0)] if spots else None
            wrong.append({"goal": asked["goal"], "number": number + 1, "runs": len(spots) or len(failed), "why": why, **({"at": where} if where else {})})
    return wrong


def judge(plan, cases, first, chosen=None):
    """What the outcomes come to. `holds` is yes, no, or None for can't tell. `search` is whether to look for better sizes."""

    def one(outcomes):
        good = _worked(outcomes)
        right = _right(plan, outcomes)
        # Rounded down, so that it only says all when it was all of them.
        crowd = {"average": f"{math.floor(10 * sum(right) / len(right) * (many := sum(_crowd(plan))) + 1e-6) / 10:g} of {many} {_called(plan)}"} if right else {}
        return {"holds": _holds(plan, cases, outcomes), **crowd, "worked": sum(map(bool, good)), "of": len(good), "wrong": _told(plan, outcomes),
                "runs": [pair for pair in (("worked", good.index(True) if True in good else None), ("failed", _plainest(outcomes, good))) if pair[1] is not None]}

    said = {"may_say": "number", "first": one(first)}
    if chosen is not None:
        said["chosen"] = one(chosen)
    said["holds"] = said["chosen" if chosen is not None else "first"]["holds"]
    said["search"] = said["holds"] is False
    return said


def _plainest(outcomes, good):
    """The failed run that shows what mostly goes wrong."""
    failed = [n for n, ok in enumerate(good) if ok is False]
    if not failed:
        return None
    why = lambda n: next((goal["why"] for goal in outcomes[n]["goals"] if goal["ok"] is False), "")  # noqa: E731
    most = collections.Counter(map(why, failed)).most_common(1)[0][0]
    return next(n for n in failed if why(n) == most)
