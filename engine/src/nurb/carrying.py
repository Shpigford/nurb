"""A kind of job: something hangs on, stands on, presses or pulls a part that stays in its place. Which sizes bend less for the same plastic?

It has the seven functions a kind has: `plain`, `shape`, `worth`, `known`, `cases`, `run` and `judge`. `under_load` does the sums.

It only ever compares two designs, in the same cases, and what it finds may be said only when it is true in all of them: for a solid print and a
loose one, for layers that hold badly, for whatever way round it is printed, for a screw that gives, and wherever the load really sits. How stiff
the plastic is in all is no case, because it cancels out. No number of N, kg or mm leaves `judge`.
"""

import base64
import functools
import math

import numpy as np

VERSION = 1  # of what is worked out: another one works everything out again
COMPARES = True  # a size on the safe side can still take more plastic than the first design
QUICK, FINE = 130, 800  # cells. Few rank designs as well as many do, and the last word has the finer ones
GAIN = 0.85  # what bends more than this share of the first design is no better that anybody would notice
WORSE = 1.05  # as much more pull or plastic may come from where the cells lie
# How many times the load it takes until a leg or a wall bows out. The softest plastic in use is two thirds as stiff as the one in the sums, and
# under a load that stays it gives in to half of that.
SURE = 3.0
# Under all of these a part is far on the safe side, and trying sizes is no use to anybody.
LITTLE = {"sag": 0.3, "share": 1 / 250, "pull": 4.0}
TOO_FAR = 0.12  # of the way from what holds it to the load: bent so far, it would carry another way than the sums say
LEANS = 0.3  # a load presses on what looks towards it
NEAR = 0.4  # mm that a place on the surface may be off

USUAL = {"skin": [0.9, 0.9, 0.1], "layers": 0.85, "turned": 0, "firm": 1.0, "sits": "all", "shift": [0.5, 0.5, 0.5]}
OTHERS = (
    {"sits": "near"},
    {"sits": "far"},
    {"sits": "side"},
    {"skin": None},
    {"skin": [1.3, 1.0, 0.25]},
    {"skin": [0.85, 0.8, 0.03]},
    {"layers": 0.6},
    {"turned": 1},
    {"turned": 2},
    {"firm": 0.03},
    {"shift": [0.1, 0.8, 0.35]},
)
WISHES = ("sag", "pull", "plastic")


def plain(said):
    """The plan as numbers and text. It raises ValueError in one sentence."""
    if said["least"] not in WISHES[:2]:
        raise ValueError(f"least= is what has to get less: \"sag\" or \"pull\", not {said['least']!r}")
    for one in said["no_more"]:
        if one not in WISHES:
            raise ValueError(f"no_more= names what may not get worse: {', '.join(WISHES)}, and not {one!r}")
    loads = []
    for one in said["loads"]:
        way = one["way"] or said["down"]
        size = math.sqrt(sum(x * x for x in way))
        loads.append({"what": one["what"], "force": [round(x / size * one["kg"] * 9.81, 6) for x in way], "place": one["place"]})
    # Whoever pulls at a stand does so while the pot is on it. Without its weight a push would only tip it over.
    weights = [n for n, one in enumerate(said["loads"]) if not one["way"]]
    for load, one in zip(loads, said["loads"]):
        load["with"] = weights if one["way"] else []
    return {"loads": loads, "held": said["held"], "least": said["least"], "no_more": [one for one in said["no_more"] if one != said["least"]]}


class Shape:
    """A part as the sums need it, cut into cells once for each way it may be printed."""

    def __init__(self, points, faces, up, cells):
        self.points, self.faces, self.up, self.cells, self.made, self.usual = points, faces, up, cells, {}, None

    def part(self, case):
        from . import under_load

        key = str((case["skin"], case["layers"], case["turned"], case["shift"]))
        if key not in self.made:
            up = tuple(np.roll(self.up, case["turned"]).tolist())
            skin = tuple(case["skin"]) if case["skin"] else under_load.SOLID
            self.made[key] = under_load.Part(self.points, self.faces, up=up, skin=skin, layers=case["layers"], cells=self.cells, shift=case["shift"])
        return self.made[key]


def shape(build, plan, fine):
    from . import builder

    if build.scene is not None or getattr(build.solid, "_nurb_pieces", None):
        raise ValueError("nurb works out what a load does to one part. Put the job on the part that carries it, and not on the assembly")
    mesh = builder.to_mesh(build.solid, 0.05, angular=0.2)
    return Shape(np.asarray(mesh.vertices, float), np.asarray(mesh.faces), tuple(build.context.up), FINE if fine else QUICK)


def _within(part, place):
    planes = np.array(place)
    return np.all([part.at[:, 0] * a + part.at[:, 1] * b + part.at[:, 2] * c <= d + NEAR for a, b, c, d in planes], 0)


def _held(part, plan, firm):
    from .under_load import Held

    out = []
    for one in plan["held"]:
        if one["how"] == "screw":
            off = part.at - np.array(one["at"])
            places = (off**2).sum(1) < (one["head"] / 2 + NEAR) ** 2
            if not places.any():
                raise ValueError(f"no part of the surface is within {one['head'] / 2:g} mm of the screw at {_spot(one['at'])}")
            out.append(Held(places, firm=firm))
            continue
        places = _within(part, one["place"])
        if not places.any():
            raise ValueError(f"the part has no surface in the place of {WORDS[one['how']]}")
        if one["how"] == "clamped":
            out.append(Held(places, firm=firm))
            continue
        # A wall or a table touches one side of it, the one that has the most surface there.
        way = -np.array(max(_sides(part, places), key=lambda side: side[0])[1])
        flat = places & (part.way @ way < -0.9)
        out.append(Held(flat, tuple(way), pushes=True))
        if one["how"] == "table":
            # What stands on a table doesn't slide off it.
            across = np.cross(way, np.eye(3)[int(np.argmin(np.abs(way)))])
            out += [Held(flat, tuple(across), firm=0.01), Held(flat, tuple(np.cross(way, across)), firm=0.01)]
    return out


WORDS = {"clamped": "clamped()", "wall": "against_wall()", "table": "on_table()"}


def _spot(at):
    return tuple(round(float(x), 1) + 0.0 for x in at)


def _sides(part, places):
    """(how much surface, which way) for each way something flat looks here."""
    ways = part.way[places].round(2)
    for way in np.unique(ways, axis=0):
        yield float(part.area[places][(ways == way).all(1)].sum()), way / math.sqrt((way**2).sum())


def _sits(part, load, held, sits):
    """Where a load presses: on all of its place, or only on half of it."""
    force = np.array(load["force"])
    places = _within(part, load["place"])
    if not places.any():
        raise ValueError(f"the part has no surface in the place where {load['what']} sits")
    towards = places & (part.way @ force < -LEANS * math.sqrt(force @ force))
    places = np.flatnonzero(towards if towards.any() else places)
    if sits == "all" or len(places) < 4:
        return places
    at, root = part.at[places], _middle(part, held)
    away = (at * part.area[places, None]).sum(0) / part.area[places].sum() - root
    down = force / math.sqrt(force @ force)
    away -= down * (away @ down)
    if sits == "side":
        away = np.cross(away, down)
    along = at @ away * (-1 if sits == "near" else 1)
    return places[along >= np.median(along)]


def _middle(part, held):
    places = np.concatenate([np.flatnonzero(one.places) for one in held])
    return part.at[places].mean(0)


def _one(shape, plan, cases, hands, bows, draw=None):
    """What cases that only differ in where the load sits come to: for each of them (each load's sag, pull, and where; how often the load until it bows out)."""
    from .under_load import Load

    part = shape.part(cases[0])
    held = _held(part, plan, cases[0]["firm"])
    alone = [[Load(_sits(part, load, held, case["sits"]), tuple(load["force"])) for load in plan["loads"]] for case in cases]
    loads = [[some[n], *(some[other] for other in load["with"])] for some in alone for n, load in enumerate(plan["loads"])]
    try:
        bent = part.bend(held, loads, hands=hands, bows=bows, draw=draw)
    except ValueError as exc:
        if "nothing holds" in str(exc) and any(one["how"] in ("table", "wall") for one in plan["held"]):
            raise ValueError("under this load the part tips over or comes off what it rests on, so something else has to hold it too, or a weight() has to be on it") from None
        raise
    rows = []
    for n, (load, *_) in enumerate(loads):
        force = np.array(load.force)
        place, pull = bent.weakest(n)
        rows.append({"sag": bent.sag(n, load.places, force / math.sqrt(force @ force)), "pull": pull, "at": part.at[place], "bows": bent.bows[n] if bows else math.inf,
                     "arm": _arm(part, held, load.places), "back": bent.back[n], "drawn": draw and (bent.drawn[0][n], bent.drawn[1][n])})
    many = len(plan["loads"])
    return [rows[n * many : (n + 1) * many] for n in range(len(cases))], part


def _arm(part, held, places):
    """How far the load is from the nearest thing that holds the part."""
    middle = part.at[places].mean(0)
    return math.sqrt(min(float(((part.at[np.flatnonzero(one.places)] - middle) ** 2).sum(1).min()) for one in held))


def worth(plan, shape):
    """One quick look at the design as it is, in 30 ms: a key ring on a hook isn't worth another."""
    rows, _ = _usual(shape, plan)
    for row, load in zip(rows, plan["loads"]):
        if row["sag"] > TOO_FAR * max(row["arm"], 20):
            return {"state": "cant", "why": f"{load['what']} bends this so far that nurb can't work it out honestly. Make it much thicker where it is held first"}
    if all(row["sag"] < LITTLE["sag"] and row["sag"] < LITTLE["share"] * max(row["arm"], 20) and row["pull"] < LITTLE["pull"] and row["bows"] > 2 * SURE for row in rows):
        # Never "safe": an agent would hear that it holds, and nobody knows that.
        return {"state": "enough", "why": "it hardly bends under this, so other sizes are no use to anybody"}
    return {"state": "run"}


@functools.lru_cache(maxsize=4)
def _strip(cells):
    """How far a clamped strip sags, as a share of what every book says."""
    from .under_load import SOLID, STIFF, THIN, Held, Load, Part

    points = np.array([[x, y, z] for x in (0, 100.0) for y in (0, 20.0) for z in (0, 5.0)])
    faces = np.array([[0, 1, 3], [0, 3, 2], [4, 6, 7], [4, 7, 5], [0, 4, 5], [0, 5, 1], [2, 3, 7], [2, 7, 6], [0, 2, 6], [0, 6, 4], [1, 5, 7], [1, 7, 3]])
    part = Part(points, faces, skin=SOLID, layers=1.0, cells=cells)
    end = part.at[:, 0] > 99.99
    bent = part.bend([Held(part.at[:, 0] < 0.01)], [[Load(end, (0, 0, -5.0))]])
    # A strip that is held at its whole end can't get thinner there, which makes it a little stiffer than the book has it.
    return bent.sag(0, end, (0, 0, -1)) / (5 * 100**3 / (3 * STIFF * 20 * 5**3 / 12) * (1 - 0.15 * THIN**2))


def known(shape, plan):
    """The cases with an obvious answer. What went wrong in a sentence, or None."""
    if abs(_strip(shape.cells) - 1) > 0.04:
        return "in nurb's own check a strip didn't bend as it does in life, so nothing here can be trusted"
    rows, _ = _usual(shape, plan)
    for row, load in zip(rows, plan["loads"]):
        force = sum((np.array(plan["loads"][n]["force"]) for n in load["with"]), np.array(load["force"]))
        off = row["back"] + force
        if math.sqrt(off @ off) > 0.01 * math.sqrt(force @ force):
            return f"what holds the part doesn't push back as hard as {load['what']} pulls, so something about held= is wrong"
    return None


def cases(plan, when):
    """The usual print, and for the last word every end of what nobody knows."""
    return [dict(USUAL), *({**USUAL, **other} for other in OTHERS)] if when == "last" else [dict(USUAL)]


def run(shape, plan, cases, fine, stop=lambda: False, hands=1, show=False):
    """One outcome for each case, or None when `stop` said so."""
    if cases == [USUAL] and not show:
        return [_outcome(plan, *_usual(shape, plan, hands))]
    groups = {}
    for n, case in enumerate(cases):
        groups.setdefault(str({k: v for k, v in case.items() if k != "sits"}), []).append(n)
    out = [None] * len(cases)
    for numbers in groups.values():
        if stop():
            return None
        some = [cases[n] for n in numbers]
        drawing = _drawing(shape) if show else None
        rows, part = _one(shape, plan, some, hands, True, drawing and drawing[:2])
        for n, row in zip(numbers, rows):
            out[n] = _outcome(plan, row, _plastic(part))
            if show:
                out[n]["show"] = {"corners": _shown(drawing, row)}
        shape.made.clear()  # each is a few MB, and no case needs another's
    return out


def _drawing(shape):
    """(corners, which way the surface looks at each, triangles) of the part, small enough that a bent one is drawn round. A corner at an edge
    is there once for each side of it, so that each has its own color."""
    corners = shape.points[shape.faces]
    short = max(float(np.ptp(shape.points, 0).max()) / 50, 1.0)
    done = []
    while len(corners):
        sides = ((corners - corners[:, [1, 2, 0]]) ** 2).sum(2)
        k, rows = sides.argmax(1), np.arange(len(corners))
        long = sides[rows, k] > (2 * short) ** 2
        done.append(corners[~long])
        corners, k, rows = corners[long], k[long], rows[: int(long.sum())]
        a, b, c = (corners[rows, (k + n) % 3] for n in range(3))
        middle = (a + b) / 2
        corners = np.concatenate([np.stack([a, middle, c], 1), np.stack([middle, b, c], 1)])
    corners = np.concatenate(done)
    ways = np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0])
    size = np.sqrt((ways**2).sum(1))
    corners, ways = corners[size > 1e-9], ways[size > 1e-9] / size[size > 1e-9, None]
    key = np.concatenate([corners.reshape(-1, 3).round(3), np.repeat(ways, 3, 0).round(1)], 1)
    _, first, same = np.unique(key, axis=0, return_index=True, return_inverse=True)
    return corners.reshape(-1, 3)[first], np.repeat(ways, 3, 0)[first], same.reshape(-1, 3)


def _shown(drawing, rows):
    """The bent shape for the page, float32 and uint32 in base64: where each corner is, and for each load how far it moves in mm and how hard it is
    pulled. The page draws two of them with the same scale, which it picks."""

    def packed(values, kind=np.float32):
        return base64.b64encode(np.ascontiguousarray(values, kind).tobytes()).decode()

    return {"points": packed(drawing[0]), "faces": packed(drawing[2], np.uint32), "loads": [{"shift": packed(row["drawn"][0]), "pull": packed(row["drawn"][1]), "at": list(_spot(row["at"]))} for row in rows]}


def _plastic(part):
    """What it takes with a usual filling, and printed solid. Nobody knows which it will be, and the same plastic has to be the same in both."""
    return part.plastic(), part.plastic(density=1.0)


def _usual(shape, plan, hands=1):
    """What the usual case comes to. It is asked for three times, and worked out once."""
    if shape.usual is None or shape.usual[0] != plan:
        (rows,), part = _one(shape, plan, [USUAL], hands, True)
        shape.usual = plan, (rows, _plastic(part))
    return shape.usual[1]


def _outcome(plan, rows, plastic):
    goals = []
    for name in (plan["least"], *plan["no_more"]):
        kind = "least" if name == plan["least"] else "no_more"
        if name == "plastic":
            goals += [{"name": name, "kind": kind, "ok": True, "off": 0.0, "number": round(one, 1), "unit": "mm3"} for one in plastic]
            continue
        for n, row in enumerate(rows):
            goals.append({"name": name, "kind": kind, "ok": True, "off": 0.0, "number": float(f"{row[name]:.5g}"), "unit": {"sag": "mm", "pull": "N/mm2"}[name], "load": n, "at": list(_spot(row["at"]))})
    out = {"goals": goals, "bows": [round(min(row["bows"], 1e6), 2) for row in rows]}
    weak = min(range(len(rows)), key=lambda n: rows[n]["bows"])
    if rows[weak]["bows"] < SURE:
        out["out"] = f"something thin in it bows out to the side when {plan['loads'][weak]['what']} is on it"
    return out


# ---------------------------------------------------------------- what it comes to

SHARES = ((0.25, "a quarter as much"), (1 / 3, "a third as much"), (0.5, "half as much"), (2 / 3, "two thirds as much"), (0.75, "three quarters as much"))


def _said(low, high):
    """A range of shares in everyday words: the one all of it is close to, or what is true of all of it."""
    word = min(SHARES, key=lambda share: max(abs(low - share[0]), abs(high - share[0])))
    if max(abs(low - word[0]), abs(high - word[0])) <= 0.15 * word[0]:
        return f"about {word[1]}"
    above = next((text for share, text in SHARES if high <= share * 1.05), None)
    return f"at most {above}" if above else "a little less"


def judge(plan, cases, first, chosen=None):
    """What the outcomes come to. Alone, a design is neither right nor wrong here, there is only better. Unless something in it bows out."""

    def one(outcomes, name):
        why = next((each["out"] for each in outcomes if each.get("out")), None)
        wrong = [{"goal": "stands", "runs": sum("out" in each for each in outcomes), "why": why}] if why else []
        at = next((goal["at"] for each in outcomes for goal in each["goals"] if "at" in goal), None)
        return {"wrong": wrong, "pulled_most_at": at, "runs": [(name, 0)]}

    said = {"may_say": "compare", "holds": False if any(one.get("out") for one in first) else None, "search": chosen is None, "first": one(first, "first")}
    if chosen is None:
        return said
    said["chosen"] = one(chosen, "chosen")
    shares, steady = {}, True
    for before, after in zip(first, chosen):
        for was, now in zip(before["goals"], after["goals"]):
            low, high = shares.get(was["name"], (math.inf, 0.0))
            share = now["number"] / max(was["number"], 1e-9)
            shares[was["name"]] = min(low, share), max(high, share)
            steady &= share <= (GAIN if was["kind"] == "least" else WORSE)
    said["holds"] = steady and not any(one.get("out") for one in chosen)
    if said["holds"]:
        words = {"sag": "bends {}", "pull": "its plastic is pulled {}"}
        said["chosen"]["say"] = [words[name].format(_said(low, high)) for name, (low, high) in shares.items() if name in words and high <= GAIN]
        # Only when the first one would do it in any plastic, and the chosen one in none.
        if all(min(one["bows"]) < 0.8 for one in first):
            said["chosen"]["say"].append("the first one would bow out to the side, and this one doesn't")
    return said
