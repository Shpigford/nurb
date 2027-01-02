"""The kind of job for what somebody touches: a phone in its stand, a lamp with a switch, a holder that something is pulled off.

Does it tip over, does it slide, and does what sits loosely in it stay there? These are sums of moments on the real shape with its real
weights, so there is no engine and nothing random. `standing` says whether a thing stays up by itself. This is about a hand on it.

What nobody can know goes in at both ends, in all combinations, and only what holds for all of them is said.
"""

import base64
import itertools

import numpy as np

VERSION = 2
G = 9.80665

# N, each the mean of 13 people and of the whole force: a tap, and the hardest of a finger sliding four ways (0.79 to 1.18).
# Asakawa, Crocker, Schmaltz and Jindrich 2017, J Electromyogr Kinesiol 34, 6-13. pubmed.ncbi.nlm.nih.gov/28314216
TAP, SWIPE = 0.50, 1.18
SLOWEST = 0.79
# A finger on glass: 0.54 (SD 0.21) with a screen protector, 1.48 (SD 0.46) without one. Heintz and Keenan 2018,
# PLoS ONE 13(2) e0191309. So this much of a finger's press goes along the screen while it slides.
DRAG = (0.33, 1.5)
# Print on a desk, and a phone in a print. Nobody has measured either, so this is wider than print on print (0.10 to 0.38,
# doi.org/10.1177/1464420720978997) and on steel (0.14 to 0.30, tribology.rs/journals/2024/2024-1/9-1546.pdf).
GRIP = (0.10, 0.50)
LIGHT, WALLS, LINE, INSIDE = 0.9, 3, 0.36, 0.10  # the least an ordinary print weighs: three lines all round, and a tenth inside
SPOTS = {"first": 3, "search": 3, "last": 9}  # to each side on a screen
EDGE = 0.03  # of the screen that no finger is on, at each side
REACH = 1.0  # mm between a thing and what it lies on that still count as touching
LOOSE = 8.0  # mm that it can move in its holder until a lip or a side stops it
FOOT = 0.05  # mm over the ground
BUMPED = 0.85  # of its height, where something gets knocked
SQUAT = 1.5  # times as high as its foot is wide. Nobody knocks over what is lower


# ---------------------------------------------------------------- the sums


def drags(into, up):
    """{what a finger does: [the ways it pushes for a drag of 1]}, as the part into the screen and the part along it."""
    across = np.cross(up, into)
    return {"tap": [(into, 0 * into)], "scroll": [(into, up), (into, -up)], "swipe": [(into, across), (into, -across)]}


def feet(points):
    """The corners of what stands on the ground in order round it, and how high the ground is. None on a point or a line."""
    from scipy.spatial import ConvexHull, QhullError

    low = points[:, 2].min()
    on = points[points[:, 2] < low + FOOT][:, :2]
    try:
        return on[ConvexHull(on).vertices], low
    except (QhullError, ValueError):
        return None


def tips(grams, middles, hull, low, spots, way):
    """(the least force in N that tips it at each spot, the way it goes over there). `way` has length 1. Endless where no force does
    it, and 0 where it goes over by itself."""
    along = np.roll(hull, -1, axis=0) - hull
    out = np.stack([along[:, 1], -along[:, 0]], 1) / np.linalg.norm(along, axis=1)[:, None]
    edge = (hull * out).sum(1)
    stays = (np.asarray(grams)[:, None] * (edge - middles[:, :2] @ out.T)).sum(0) * G / 1000
    turns = (way[:2] @ out.T) * (spots[:, 2:3] - low) + way[2] * (edge - spots[:, :2] @ out.T)
    least = np.where(turns > 1e-9, stays.clip(0) / turns.clip(1e-9), np.inf)
    least[:, stays <= 0] = 0.0
    which = least.argmin(1)
    return least[np.arange(len(spots)), which], out[which]


def slides(grams, way, grip):
    """The least force in N that pushes it over the ground, endless where a harder push only holds it better."""
    takes = np.hypot(*way[:2]) + grip * way[2]
    return grip * sum(grams) * G / 1000 / takes if takes > 1e-9 else np.inf


def held(places, ways, grams, middle, spot, way, grip):
    """The most force in N at this spot that what sits loosely in a holder takes before it tips out of it. 0 when it doesn't even stay there
    by itself. A lip stops it also when there is some room before it: then it slides there once and is held. Each place pushes back along
    its way. Only what it lies on also rubs, because there its own weight presses. With friction at its sides too, a sum like this lets
    a thing hold itself by squeezing, as if it were jammed in."""
    from scipy.optimize import linprog

    under, turns = ways[:, 2] > 0.7, np.arange(8) * np.pi / 4
    side = np.cross(ways[under], (1.0, 0, 0))
    side /= np.linalg.norm(side, axis=1)[:, None]
    other = np.cross(ways[under], side)
    pushes = np.concatenate([ways[~under], *(ways[under] + grip * (np.cos(a) * side + np.sin(a) * other) for a in turns)])
    at = np.concatenate([places[~under], np.tile(places[under], (len(turns), 1))]) - middle
    columns = np.r_[np.c_[pushes, np.cross(at, pushes) / 50], [np.r_[way, np.cross(spot - middle, way) / 50]]].T
    done = linprog(np.r_[np.zeros(len(pushes)), -1.0], A_eq=columns, b_eq=[0, 0, grams * G / 1000, 0, 0, 0], bounds=(0, 100.0))
    return float(done.x[-1]) if done.status == 0 else 0.0


# ---------------------------------------------------------------- the words, as numbers


def plain(said):
    """What is touched, as the job said it. `held` is the solid of a thing in its holder, with what it weighs."""
    if "knocked" in said:
        out = {"how": "knock", "grams": [0.0, 0.0]}
        if said["knocked"] is not None:
            from . import builder

            mesh = builder.to_mesh(said["knocked"], 0.1)
            out.update(grams=list(said["grams"]), middle=mesh.center_mass.round(3).tolist(), turns=(mesh.moment_inertia / mesh.volume).round(3).tolist())
        return out
    if "at" in said:
        way = np.array(said["toward"], float)
        if not np.linalg.norm(way) > 1e-6:
            raise ValueError("push(toward=...) is the way the hand goes, like (0, -1, 0) for toward the front")
        return {"how": "push", "at": list(said["at"]), "toward": (way / np.linalg.norm(way)).tolist(), "grams": None}
    from . import builder

    mesh = builder.to_mesh(said["held"], 0.1)
    points, faces = np.asarray(mesh.vertices, float), np.asarray(mesh.faces)
    least, most = said["grams"]
    # Its two largest sides: one is the screen, and the other leans on the holder.
    sides = {}
    for normal, area in zip(mesh.face_normals.round(2) + 0.0, mesh.area_faces):
        sides[tuple(normal)] = sides.get(tuple(normal), 0) + area
    (way, size), *_ = sorted(sides.items(), key=lambda one: -one[1])
    if size < 0.15 * mesh.area:
        raise ValueError("touch() is for something with a flat side that a finger is on, like a phone. Say push(at=..., toward=...) for anything else")
    way = mesh.face_normals[np.abs(mesh.face_normals - way).max(1) < 0.02][0]  # not rounded: over 150 mm that is a millimeter
    return {"how": "touch", "points": points.round(4).tolist(), "faces": faces.tolist(), "side": way.tolist(), "grams": [float(least), float(most)], "middle": mesh.center_mass.round(3).tolist()}


class Shape:
    """A design as these sums need it."""


def shape(build, plan, fine):
    from . import builder, meeting

    out = Shape()
    scene, rows, turns, points, faces, many = build.scene, [], [], [], [], 0
    parts = list(builder.printed_parts(build.solid)) if scene else [("0", "", build.solid)]
    out.pieces = sorted({int(place.split(".")[0]) for place, *_ in parts}) if scene else [0]
    for _, name, solid in parts:
        mesh = builder.to_mesh(solid, 0.05)
        points.append(np.asarray(mesh.vertices, float))
        faces.append(np.asarray(mesh.faces) + many)
        many += len(points[-1])
        mine = weights(mesh, name, solid, build.context.material)
        rows += mine
        turns += [mesh.moment_inertia / mesh.volume] * len(mine)
    out.middles = np.array([at for at, _, _ in rows])
    out.grams = np.array([(least, most) for _, least, most in rows])
    out.turns = np.array(turns)  # how hard each is to turn about its own middle, for one gram: mm2
    out.points, out.faces = np.concatenate(points), np.concatenate(faces)
    out.ground = feet(out.points)
    hardware = builder._hardware_by_piece(build.solid)
    out.hangs = any(spec["kind"] in ("wall_screw", "strip") for _, spec, _ in hardware) or bool(getattr(build.solid, "_nurb_pegboards", None))
    out.touches = None
    if plan["how"] == "touch":
        held = meeting.Solid(plan["points"], plan["faces"])
        places, ways, gaps = meeting.between(held, meeting.Solid(out.points, out.faces), LOOSE)
        near = (gaps < REACH) | (ways[:, 2] < 0.7)
        # What lies on a floor presses on the floor, also where a place on its side is a little over it.
        places = np.where((ways[:, 2] >= 0.7)[:, None], places - gaps[:, None] * ways, places)
        out.touches = places[near], ways[near]
        out.into, out.up, out.screen = screen(plan, out)
    return out


def weights(mesh, name, solid, material):
    """[(its middle, the least, the most)] in grams: what is bought or cut as `standing` has it, and a print as nurb sets it up."""
    from . import making, standing
    from .engine_run import DENSITY

    if (mark := making.of(solid)) is not None:
        return standing._loads(mesh, name or mark.name, mark, material, None)
    volume, plastic = abs(mesh.volume) / 1000, DENSITY.get(material or "pla", DENSITY["pla"])
    skin = min(volume, mesh.area * WALLS * LINE / 1000)
    return [(mesh.centroid, LIGHT * skin * plastic, skin * plastic), (mesh.center_mass, LIGHT * INSIDE * (volume - skin) * plastic, (volume - skin) * plastic)]


def screen(plan, shape):
    """(the way into the screen, up along it, its corners as an origin and two sides)."""
    points, normal = np.array(plan["points"]), np.array(plan["side"])
    normal = normal / np.linalg.norm(normal)
    deep = points @ normal
    places, ways = shape.touches
    # A screen that leans looks up. One that stands straight has behind it what holds it highest, and before it a lip at the most.
    behind, before = (max(places[ways @ normal * side > 0.5][:, 2], default=-np.inf) for side in (1, -1))
    if normal[2] < -0.02 or abs(normal[2]) <= 0.02 and before > behind:
        normal, deep = -normal, -deep
    up = np.array((0, 0, 1.0)) - normal[2] * normal
    up = up / np.linalg.norm(up) if np.linalg.norm(up) > 0.2 else np.array((0, 1.0, 0)) - normal[1] * normal
    up = up / np.linalg.norm(up)
    across = np.cross(up, normal)
    face = points[deep > deep.max() - 0.05]
    u, v = face @ across, face @ up
    corner = across * u.min() + up * v.min() + normal * deep.max()
    return -normal, up, (corner, across * np.ptp(u), up * np.ptp(v))


def worth(plan, shape):
    """All of it takes some milliseconds, so it is run whenever it can be true of this design."""
    if shape.hangs:
        return {"state": "cant", "why": "this hangs on a wall or is screwed on, so nobody tips it over"}
    if shape.ground is None:
        return {"state": "cant", "why": "this stands on a point or an edge the way it is drawn, so nurb can't say what tips it. Draw it the way it stands on the desk"}
    if plan["how"] == "touch":
        places, ways = shape.touches
        if not len(places) or ways[:, 2].max() < 0.1:
            return {"state": "cant", "why": "the thing in touch() doesn't rest on the design where it is drawn. Put it where it really stands, against what holds it, within a millimeter"}
    elif plan["how"] == "knock":
        wide = min(np.ptp(shape.ground[0] @ np.array((np.cos(a), np.sin(a)))) for a in np.arange(12) * np.pi / 12)
        if np.ptp(shape.points[:, 2]) < SQUAT * wide:
            return {"state": "safe"}
    elif np.linalg.norm(shape.points - plan["at"], axis=1).min() > 60 and not _inside(shape, plan["at"]):
        return {"state": "cant", "why": "push(at=...) is a place in the air. Say a place on the design or on what it holds"}
    return {"state": "run"}


def _inside(shape, at):
    return bool(((shape.points.min(0) - 1 <= at) & (at <= shape.points.max(0) + 1)).all())


KNOBS = ("held", "print", "drag", "grip")


def cases(plan, when):
    """Every end of every range with every other: 0 is the least and 1 the most."""
    knobs = {"touch": KNOBS, "push": ("print",), "knock": ("held", "print")}[plan["how"]]
    return [{"spots": SPOTS[when], **dict.fromkeys(KNOBS, 0), **dict(zip(knobs, ends))} for ends in itertools.product((0, 1), repeat=len(knobs))]


def run(shape, plan, cases, fine, stop=lambda: False, hands=1, show=False):
    staying = {}
    out = []
    for case in cases:
        if stop():
            return None
        grams, middles = shape.grams[:, case["print"]], shape.middles
        if plan["how"] == "push":
            goal, moved = _pushed(shape, plan, grams, middles)
            out.append({"goals": [goal]})
            if show:
                out[-1]["show"] = {"ways": film(shape, plan, grams, middles, *moved)}
            continue
        if plan["how"] == "knock":
            goal, moved = _knocked(shape, plan, case)
            out.append({"goals": [goal]})
            if show:
                out[-1]["show"] = {"ways": film(shape, plan, *moved)}
            continue
        held = plan["grams"][case["held"]]
        grams, middles = np.r_[grams, held], np.concatenate([middles, [plan["middle"]]])
        corner, across, up = shape.screen
        parts = np.linspace(EDGE, 1 - EDGE, case["spots"])
        spots = np.array([corner + across * u + up * v for v in parts for u in parts])
        moves, goals, drag, grip = [], [], DRAG[case["drag"]], GRIP[case["grip"]]
        for name, ways in drags(shape.into, shape.up).items():
            limit, worst, slip = TAP if name == "tap" else SWIPE, None, np.inf
            for into, along in ways:
                way = (into + drag * along) / np.hypot(1, drag * np.linalg.norm(along))
                least, over = tips(grams, middles, *shape.ground, spots, way)
                n = int(least.argmin())
                if worst is None or least[n] < worst[0]:
                    worst = float(least[n]), over[n], spots[n], way
                slip = min(slip, slides(grams, way, grip))
            goals.append(_goal(name, worst[0], limit, f"it tips over {_side(worst[1], shape)} when somebody {DOES[name]} here", worst[2]))
            moves.append((worst[2], worst[3] * limit, worst[1]))
            if name == "swipe":
                slid = slip
        if case["grip"] not in staying:
            staying[case["grip"]] = _staying(shape, plan, grip)
        most, spot = staying[case["grip"]]
        goals.append(_goal("stays_in", most * held, TAP, "the thing it holds slips or tips when somebody taps here", spot))
        out.append({"goals": goals, "slides": bool(slid < SLOWEST)})
        if show:
            n = int(np.argmax([goal["off"] or 1e-9 / goal["number"] for goal in goals[:3]]))
            out[-1]["show"] = {"ways": film(shape, plan, grams, middles, *moves[n])}
    return out


DOES = {"tap": "taps", "scroll": "scrolls", "swipe": "swipes sideways"}


def _goal(name, least, limit, why, at):
    good = least >= limit
    out = {"name": name, "kind": "must", "ok": bool(good), "off": round(max(0.0, 1 - least / limit), 4), "number": round(min(least, 99.0), 3), "unit": "N"}
    return out if good else {**out, "why": why, "at": np.round(at, 1).tolist()}


def _side(out, shape):
    """Which way that is for somebody in front of the screen."""
    ahead = shape.into[:2] / max(np.linalg.norm(shape.into[:2]), 1e-9)
    deep, wide = out @ ahead, out @ np.array((ahead[1], -ahead[0]))
    return ("backward" if deep > 0 else "forward") if abs(deep) >= abs(wide) else ("to the right" if wide > 0 else "to the left")


def knock(grams, middles, turns, hull, low, high):
    """(the knock in g m/s that just tips it over the nearest edge, which way). Its weight has to get up over that edge, and a knock gives
    what is heavy less speed."""
    mass = grams.sum()
    middle = grams @ middles / mass
    along = np.roll(hull, -1, axis=0) - hull
    long = np.linalg.norm(along, axis=1)
    out = np.stack([along[:, 1], -along[:, 0]], 1) / long[:, None]
    back, up = (hull * out).sum(1) - middle[:2] @ out.T, middle[2] - low
    if back.min() <= 0:
        return 0.0, out[int(back.argmin())]
    best = np.inf, None
    for far, way, edge in zip(back, out, along / long[:, None]):
        axis = np.array((*edge, 0.0))
        apart = middles - middle
        off = (apart**2).sum(1) - (apart @ axis) ** 2
        turn = (grams * (np.einsum("i,nij,j->n", axis, turns, axis) + off)).sum() + mass * (far**2 + up**2)
        energy = mass * G * 1000 * (np.hypot(far, up) - up)
        best = min(best, (np.sqrt(2 * energy * turn) / (BUMPED * high) / 1000, tuple(way)))
    return float(best[0]), np.array(best[1])


def _knocked(shape, plan, case):
    from .standing import SIDES

    grams, middles, turns = shape.grams[:, case["print"]], shape.middles, shape.turns
    if plan["grams"][1]:
        grams, middles, turns = np.r_[grams, plan["grams"][case["held"]]], np.concatenate([middles, [plan["middle"]]]), np.concatenate([turns, [plan["turns"]]])
    hull, low = shape.ground
    high = float(np.ptp(shape.points[:, 2]))
    hard, way = knock(grams, middles, turns, hull, low, high)
    side = max(SIDES, key=lambda one: np.dot(one[1], way))[0]
    level = shape.points[np.abs(shape.points[:, 2] - low - BUMPED * high) < 0.1 * high]
    level = level if len(level) else shape.points
    at = level[int((level[:, :2] @ way).argmin())].copy()
    at[2] = low + BUMPED * high
    goal = {"name": "steady", "kind": "most", "ok": True, "off": 0.0, "number": round(hard, 2), "unit": "g m/s", "why": f"it goes over toward the {side}", "at": np.round(at, 1).tolist()}
    return goal, (grams, middles, at, None, way)


def _staying(shape, plan, grip):
    """(the least tap in N for each gram of the thing that moves it in its holder, where)."""
    places, ways = shape.touches
    corner, across, up = shape.screen
    spots = [corner + across * u + up * v for v in (EDGE, 0.5, 1 - EDGE) for u in (EDGE, 0.5, 1 - EDGE)]
    least = [held(places, ways, 1000.0, np.array(plan["middle"]), spot, shape.into, grip) / 1000 for spot in spots]
    n = int(np.argmin(least))
    return least[n], spots[n]


def _pushed(shape, plan, grams, middles):
    from .standing import SIDES

    at = np.array([plan["at"]], float)
    least, over = tips(grams, middles, *shape.ground, at, np.array(plan["toward"]))
    side = max(SIDES, key=lambda one: np.dot(one[1], over[0]))[0]
    goal = {"name": "steady", "kind": "most", "ok": True, "off": 0.0, "number": round(min(float(least[0]), 99.0), 3), "unit": "N", "why": f"it goes over toward the {side}", "at": plan["at"]}
    return goal, (at[0], np.array(plan["toward"]) * min(least[0], 99.0) * 1.1, over[0])


def known(shape, plan):
    """A plain block by hand, and what nobody tips and what everybody does."""
    hull, low = np.array([(0, 0), (40, 0), (40, 60), (0, 60)], float), 0.0
    by_hand = 0.2 * G * 20 / 100
    least, _ = tips([200.0], np.array([(20, 30, 50)], float), hull, low, np.array([(0, 30, 100.0)]), np.array((1.0, 0, 0)))
    if abs(least[0] - by_hand) > 1e-6:
        return "in nurb's own check a plain block didn't tip at the push that it does by hand, so nothing here can be trusted"
    for outcome in run(shape, {**plan}, cases(plan, "first")[-1:], False):
        for goal in outcome["goals"]:
            if goal["name"] != "stays_in" and goal["number"] <= 0:
                return "the design tips over by itself the way it is drawn, before anybody touches it"
            if goal["name"] == "stays_in" and goal["number"] <= 0:
                return "the thing in touch() doesn't lie still where it is drawn, so nurb can't say what a finger does to it. Lean it against what holds it, so that it touches at its foot and at its back"
    return None


def judge(plan, cases, first, chosen=None):
    """A goal is reached when it is at every end of every range, and missed when it is at none. Anything else nurb can't tell."""

    def one(outcomes):
        if plan["how"] != "touch":
            return {"wrong": [], "holds": True, "only": "nobody can say how hard people push or knock, so nurb only says which sizes take more of it", "goes": outcomes[0]["goals"][0]["why"], "runs": [("failed", 0)]}
        said = {"wrong": [], "unsure": []}
        for goals in zip(*(one["goals"] for one in outcomes)):
            failed = [goal for goal in goals if not goal["ok"]]
            if failed:
                worst = max(failed, key=lambda goal: goal["off"])
                said["wrong" if len(failed) == len(goals) else "unsure"].append({"goal": worst["name"], "why": worst["why"], "at": worst["at"]})
        if not any(all(goal["ok"] for goal in one["goals"]) for one in outcomes):
            # One thing or the other goes wrong at every end.
            said["wrong"], said["unsure"] = said["wrong"] + said["unsure"], []
        said["holds"] = False if said["wrong"] else None if said["unsure"] else True
        if all(one.get("slides") for one in outcomes):
            said["also"] = "a swipe pushes it over a smooth desk. Rubber feet help there, and a longer foot doesn't"
        said["worked"], said["of"] = sum(all(goal["ok"] for goal in one["goals"]) for one in outcomes), len(outcomes)
        off = [max(goal["off"] for goal in one["goals"]) for one in outcomes]
        said["runs"] = [("failed", int(np.argmax(off)))] if max(off) > 0 else [("worked", 0)]
        return said

    out = {"may_say": "yes_no" if plan["how"] == "touch" else "compare", "first": one(first)}
    if chosen is not None:
        out["chosen"] = one(chosen)
        if plan["how"] != "touch":
            times = [b["goals"][0]["number"] / max(a["goals"][0]["number"], 1e-6) for a, b in zip(first, chosen)]
            out["chosen"]["times"] = [round(min(times), 1), round(max(times), 1)]
    out["holds"] = out["chosen" if chosen is not None else "first"]["holds"]
    out["search"] = out["holds"] is False or plan["how"] != "touch" and chosen is None
    return out


PICTURES = 30  # a second
COMES, PUSHES, ENDS = 0.4, 0.35, 0.5  # seconds: a finger on its way, how long it pushes at the least, and the end held still
FINGER = 7.0  # mm, half as thick as a fingertip


def film(shape, plan, grams, middles, spot, push, out):
    """How it goes over, as places and turns like the ones `playing` records: first the finger and what it holds up, then its own pieces. It
    turns about the edge of its foot as fast as the sum of moments says, until something of it lies on the ground. `push` in N is None for a
    knock, and without enough of it nothing moves."""
    hull, low = shape.ground
    edge = np.array((*hull[int((hull @ out).argmax())], low))
    out, axis = np.array((*out, 0.0)), np.array((-out[1], out[0], 0.0))
    grams, mass = np.asarray(grams, float), float(np.sum(grams))
    middle = grams @ middles / mass
    about = float((grams * ((middles - edge) ** 2).sum(1)).sum()) * 1.2  # g mm2, and a fifth more for how far each piece reaches itself
    held = np.array(plan["points"]) if plan["how"] == "touch" else np.zeros((0, 3))
    every = np.concatenate([shape.points, held])
    angle = speed = now = 0.0
    step, angles = 1 / 2000, []
    lean = lambda angle, points: _turn(points - edge, axis, angle) + edge  # noqa: E731
    if push is None:
        up = np.hypot((edge - middle) @ out, middle[2] - low) - (middle[2] - low)
        speed = 1.05 * np.sqrt(2 * mass * G * 1000 * max(up, 0.0) / about)
    count = 0
    while now < 3.0:
        if count % int(1 / step / PICTURES) == 0:
            angles.append(angle)
            if angle > 0.05 and lean(angle, every)[:, 2].min() < low - 0.3:
                up = angles[-2]
                for _ in range(8):  # and lies there, not in the ground
                    middle_way = (up + angle) / 2
                    up, angle = (up, middle_way) if lean(middle_way, every)[:, 2].min() < low else (middle_way, angle)
                angles[-1] = up
                break
        at = lean(angle, middle[None])[0]
        moment = mass * G * 1000 * ((at - edge) @ out)  # its own weight, g mm2 / s2: below 0 it falls back
        if push is not None:
            on, way = lean(angle, spot[None])[0] - edge, _turn(push[None], axis, angle)[0]
            moment += ((way @ out) * on[2] - way[2] * (on @ out)) * 1e6
        speed += moment / about * step
        angle += speed * step
        if angle <= 0:
            angle = speed = 0.0
            if now > PUSHES:
                break
        now, count = now + step, count + 1
    rows = []
    comes = np.arange(int(COMES * PICTURES)) / (COMES * PICTURES)
    face = -(push / np.linalg.norm(push) if push is not None else out)
    still = (0.0, 0.0, 0.0, 1.0)
    for part in comes:
        far = (1 - part) * 45 + FINGER
        rows.append([(*(spot + face * far), *still), *([(0, 0, 0, *still)] * (len(held) > 0)), *[(0, 0, 0, *still)] * len(shape.pieces)])
    for angle in angles + [angles[-1]] * int(ENDS * PICTURES):
        turn = (*(axis * np.sin(angle / 2)), np.cos(angle / 2))
        place = (*(edge - _turn(edge[None], axis, angle)[0]), *turn)
        on = lean(angle, (spot + face * FINGER)[None])[0]
        rows.append([(*on, *turn) if angle < 0.6 else (np.nan,) * 7, *([place] * (len(held) > 0)), *[place] * len(shape.pieces)])
    things = [{"called": "finger", "parts": [["ball", [FINGER], [], [0, 0, 0], [0, 0, 0, 1]]]}]
    if len(held):
        things.append({"called": "thing", "parts": [["hull", [], held.round(2).tolist(), [0, 0, 0], [0, 0, 0, 1]]]})
    return {"a_second": PICTURES, "trail": False, "count": len(rows), "rows": base64.b64encode(np.array(rows, np.float32).tobytes()).decode(), "things": things, "pieces": shape.pieces}


def _turn(points, axis, angle):
    """Points turned about an axis through nothing."""
    return points * np.cos(angle) + np.cross(axis, points) * np.sin(angle) + np.outer(points @ axis, axis) * (1 - np.cos(angle))
