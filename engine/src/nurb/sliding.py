"""The kind of job for what slides in a guide: a drawer, a lid in its track, a carriage on a rail. Does it stick when it's pulled at one side?

Pulled beside its middle it turns as far as its play allows, until it touches. Those places hold the turn back, and each of them rubs
against the pull. When the rubbing is as strong as the pull, it sticks, however hard somebody pulls. That is a sum on the real shape.
How much play there is hardly matters, and how long it is guided and where it is pulled does.

It is about a slow pull. A quick one gets a little further.
"""

import base64
import itertools

import numpy as np

VERSION = 1
# Printed plastic on itself, when it starts to slip: 0.12 to 0.38 (doi.org/10.1177/1464420720978997) and 0.10 (incoherency.co.uk/notes/20241213.html)
GRIP = (0.10, 0.38)
PLAY = 3.0  # mm between two sides that guide each other, at the most
FINGER = 8.0  # mm from the end of a grip to the middle of a finger on it
STEPS = {"first": 12, "search": 12, "last": 40}  # places on its way that are looked at before the one where it sticks is found closer
CLOSE = 0.5  # mm


def sticks(places, ways, gaps, pull, at, middle, about, grip):
    """(whether it sticks when it turns about `about`, the places it then touches). `pull` has length 1 and is where it goes."""
    from scipy.optimize import linprog

    side = np.cross(pull, about)
    turn = np.cross(at - middle, pull) @ about
    stand = np.abs(ways @ side) > 0.5  # only what is in the way of this turn
    places, ways, gaps = places[stand], ways[stand], gaps[stand]
    if abs(turn) < 1e-9 or not len(places):
        return False, places
    moves = np.stack([ways @ side, np.cross(places - middle, ways) @ about], 1)
    far = linprog([0, -np.sign(turn) * 100], A_ub=-moves, b_ub=gaps, bounds=[(-9, 9), (-0.5, 0.5)])
    if far.status or abs(far.x[1]) > 0.499:
        return False, places[:0]  # nothing stops it, so it comes out of its guide and doesn't stick in it
    on = moves @ far.x + gaps < 1e-4
    places, ways = places[on], ways[on]
    holds = np.stack([ways @ side, np.cross(places - middle, ways - grip * pull) @ about / 50])
    least = linprog(np.ones(len(places)), A_eq=holds, b_eq=[0, -turn / 50], bounds=(0, None))
    return bool(least.status or grip * least.fun >= 1), places


def plain(said):
    way = np.array(said["along"], float)
    if np.linalg.norm(way) < 1e-6:
        raise ValueError("slides(along=...) is the way it comes out, like (0, -1, 0) for toward the front")
    way = way / np.linalg.norm(way)
    out = {"piece": said["piece"] if isinstance(said["piece"], str) else None, "along": way.tolist(), "least": said["to"]}
    for name in ("piece", "inside", "by"):
        if (solid := said[name]) is not None and not isinstance(solid, str):
            from . import builder

            mesh = builder.to_mesh(solid, 0.1)
            out[f"{name}_mesh"] = [np.asarray(mesh.vertices).round(4).tolist(), np.asarray(mesh.faces).tolist()]
    return out


class Shape:
    """What slides, what it slides in, and where a finger is."""


def shape(build, plan, fine):
    from . import builder, meeting

    out, pieces = Shape(), []
    if build.scene:
        for place, name, solid in builder.printed_parts(build.solid):
            pieces.append((name or getattr(solid, "label", "") or "", solid, int(place.split(".")[0])))
    out.names = [name for name, *_ in pieces]
    mesh = lambda solid: (lambda one: (np.asarray(one.vertices, float), np.asarray(one.faces)))(builder.to_mesh(solid, 0.05))  # noqa: E731
    out.moves = out.stays = out.number = None
    if "piece_mesh" in plan:
        out.moves = meeting.Solid(*plan["piece_mesh"])
    elif out.names.count(plan["piece"]) == 1:
        _, solid, out.number = pieces[out.names.index(plan["piece"])]
        out.moves = meeting.Solid(*mesh(solid))
    rest = [mesh(solid) for name, solid, _ in pieces if name != plan["piece"]] if "inside_mesh" not in plan else [plan["inside_mesh"]]
    if rest and out.moves is not None:
        counts = np.cumsum([0, *(len(points) for points, _ in rest)])
        out.stays = meeting.Solid(np.concatenate([points for points, _ in rest]), np.concatenate([np.asarray(faces) + many for (_, faces), many in zip(rest, counts)]))
    if out.stays is not None:
        out.middle = out.moves.middle
        out.rims = out.moves.rims(), out.stays.rims()
        out.ends = ends(np.array(plan["by_mesh"][0]) if "by_mesh" in plan else out.moves.points, np.array(plan["along"]))
    return out


def ends(grip, along):
    """The two outermost places for a finger on a grip, in the middle of its height."""
    across, up = sides(along)
    wide, deep, high = grip @ across, grip @ along, grip @ up
    low, far = wide.min(), wide.max()
    inside = min(FINGER, (far - low) / 2)
    return [across * x + along * deep.max() + up * (high.min() + high.max()) / 2 for x in (low + inside, far - inside)]


def sides(along):
    """(to the side, up) for what goes this way."""
    up = np.array((0, 0, 1.0)) if abs(along[2]) < 0.9 else np.array((0, 1.0, 0))
    across = np.cross(along, up)
    across /= np.linalg.norm(across)
    return across, np.cross(across, along)


def stuck(shape, along, out, at, grip, middle=None):
    """Whether it sticks when it has come this far out, turning to the side or nodding, and the places it then touches."""
    from . import meeting

    moved = along * out
    places, ways, gaps = meeting.between(shape.moves.moved(moved), shape.stays, PLAY, shape.rims[0] + moved, shape.rims[1])
    across, up = sides(along)
    for about in (up, across):
        yes, on = sticks(places, ways, gaps, along, at + moved, shape.middle + moved, about, grip)
        if yes:
            return on
    return None


def opens(shape, along, far, at, grip, steps):
    """(how far it comes before it sticks, the places that hold it there), or `far` and None."""
    last = 0.0
    for out in np.linspace(0, far, steps):
        on = stuck(shape, along, out, at, grip)
        if on is not None:
            break
        last = out
    else:
        return far, None
    while out - last > CLOSE:
        middle = (last + out) / 2
        now = stuck(shape, along, middle, at, grip)
        last, out, on = (middle, out, on) if now is None else (last, middle, now)
    return float(last), on


def worth(plan, shape):
    if shape.moves is None:
        return {"state": "cant", "why": f"no piece called {plan['piece']!r} is placed once in this design, so nurb doesn't know what slides. There is {', '.join(sorted(set(filter(None, shape.names)))) or 'only one piece'}. Or give slides() the solid itself, and the one it slides in with inside="}
    if shape.stays is None:
        return {"state": "cant", "why": "nothing is there that it could slide in"}
    along = np.array(plan["along"])
    from . import meeting

    _, ways, _ = meeting.between(shape.moves, shape.stays, PLAY, *shape.rims)
    guided = [(ways @ one).min(initial=0) < -0.5 and (ways @ one).max(initial=0) > 0.5 for one in sides(along)]
    if not guided[0]:
        return {"state": "cant", "why": f"it isn't guided at both sides within {PLAY:g} mm where it is drawn, so nurb can't say how it turns. Draw it closed, in its guide"}
    # Far on the safe side: it never sticks at twice the friction of a print, all the way.
    if all(opens(shape, along, plan["least"], at, 2 * GRIP[1], 5)[1] is None for at in shape.ends):
        return {"state": "safe"}
    return {"state": "run"}


def cases(plan, when):
    return [{"end": end, "grip": grip, "steps": STEPS[when]} for grip, end in itertools.product(GRIP, (0, 1))]


def run(shape, plan, cases, fine, stop=lambda: False, hands=1, show=False):
    along, out = np.array(plan["along"]), []
    across, _ = sides(along)
    for case in cases:
        if stop():
            return None
        came, on = opens(shape, along, plan["least"], shape.ends[case["end"]], case["grip"], case["steps"])
        goal = {"name": "opens", "kind": "must", "ok": on is None, "off": round(max(0.0, 1 - came / plan["least"]), 4), "number": round(came, 1), "unit": "mm"}
        if on is not None:
            side = "left" if case["end"] == 0 else "right"
            goal.update(why=f"pulled at its {side} end it can stick here", at=on[int((on @ along).argmax())].round(1).tolist())
        outcome = {"goals": [goal]}
        if show:
            outcome["show"] = {"ways": film(shape, along, came, shape.ends[case["end"]], on)}
        out.append(outcome)
    return out


PICTURES, SPEED, ENDS = 30, 60.0, 0.8  # a second, mm a second, and seconds held still at the end


def film(shape, along, came, at, on):
    """It comes out as far as it does, with a finger at the handle, like the ways that `playing` records."""
    still, rows = (0.0, 0.0, 0.0, 1.0), []
    for out in [*np.arange(0, came, SPEED / PICTURES), *[came] * int(ENDS * PICTURES)]:
        moved = along * out
        rows.append([(*(at + moved), *still), *([(*moved, *still)] * (shape.number is not None))])
    return {"a_second": PICTURES, "trail": False, "count": len(rows), "rows": base64.b64encode(np.array(rows, np.float32).tobytes()).decode(),
            "things": [{"called": "finger", "parts": [["ball", [FINGER - 1], [], [0, 0, 0], [0, 0, 0, 1]]]}], "pieces": [] if shape.number is None else [shape.number],
            # Where it jams is at the two ends of what is still guided.
            "marks": [] if on is None else [on[n].round(2).tolist() for n in (int((on @ along).argmax()), int((on @ along).argmin()))]}


def known(shape, plan):
    """A plain block in a plain channel: it sticks from a friction of its length over twice how far beside its middle it is pulled."""
    for beside in (20.0, 60.0):
        places = np.array([(x, y, 0) for x in (-50.0, 50.0) for y in (0.0, 80.0)])
        ways = np.array([(-np.sign(x), 0, 0) for x in places[:, 0]])
        rule = 80 / (2 * beside)
        said = [sticks(places, ways, np.full(4, 0.3), np.array((0, -1.0, 0)), np.array((beside, 0, 0)), np.array((0, 40.0, 0)), np.array((0, 0, 1.0)), rule * part)[0] for part in (0.97, 1.03)]
        if said != [False, True]:
            return "in nurb's own check a plain block didn't stick where it does by hand, so nothing here can be trusted"
    return None


def judge(plan, cases, first, chosen=None):
    def one(outcomes):
        goals = [outcome["goals"][0] for outcome in outcomes]
        came = [goal["number"] for goal in goals]
        failed = [goal for goal in goals if not goal["ok"]]
        # At every friction there is, pulled at the end that is worse.
        rough, smooth = [all(goal["ok"] for goal, case in zip(goals, cases) if case["grip"] == grip) for grip in reversed(GRIP)]
        said = {"holds": True if rough and smooth else None if smooth else False, "wrong": [], "unsure": [], "mm": [min(came), max(came)]}
        if failed:
            worst = min(failed, key=lambda goal: goal["number"])
            said["unsure" if smooth else "wrong"].append({"goal": "opens", "why": worst["why"], "at": worst["at"]})
        said["worked"], said["of"] = len(goals) - len(failed), len(goals)
        said["runs"] = [("failed" if failed else "worked", int(np.argmin(came)))]
        return said

    out = {"may_say": "number", "first": one(first)}
    if chosen is not None:
        out["chosen"] = one(chosen)
    out["holds"] = out["chosen" if chosen is not None else "first"]["holds"]
    # That it can stick is enough to look for a better size: nobody knows how smooth a print gets.
    out["search"] = out["holds"] is not True
    return out
