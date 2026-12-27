"""The steps once the wires are in: the box is shut round the boards and stands first, then every other piece goes to
the place it has at the pot, the glass or whatever else the design shows.

`instructions.assembly_plan` works a case out from what can come off last. That is right for a box and wrong for what
stands round it: a pot next to the box touches it and has nothing to do with it. Here a piece goes where it hangs,
lies or stands, one move of the hand each, and a sentence says that place. What nobody can tell is None, and the usual
order has words for that.
"""

import re

import numpy as np

from . import wiring_words

WET_PLACE = re.compile(r"glass|jar|cup|bowl|water|bucket|tank", re.I)
EARTH = re.compile(r"\b(soil|earth|dirt|compost|sand)\b", re.I)
TUBE = re.compile(r"\b(tube|tubing|hose)\b", re.I)
TOUCH = 1.5  # mm
UP = np.array([0, 0, 1.0])


def order(table, blocks, things, joins, way_of):
    """(the steps for `blocks`, what to lift off again to fill the water in). The steps are None when the design doesn't say what closes it or where a piece goes."""
    case = _Case(table, blocks, things, joins, way_of)
    return case.steps(), case.lifts


def stood(blocks):
    """The blocks without what is only shown. No printed piece is ever put on somebody's saucer because it stands next to it."""
    from .instructions import PLACES

    return {i: b for i, b in blocks.items() if not b["thing"] or PLACES.search(b["label"].lower())}


class _Case:
    def __init__(self, table, blocks, things, joins, way_of):
        self.table, self.blocks, self.joins, self.way_of = table, blocks, joins, way_of
        self.things = {f"shown {n}": t for n, t in enumerate(things) if t["name"] not in ("", "an obstacle")}
        self.solid, self.kept, self.lifts, self.cables, self.exit = {}, {}, [], {}, None
        self.boards = next((i for i, b in blocks.items() if set(table.boards) & set(b["leaves"])), None)

    # ---- what is where

    def meshes(self, i):
        return (self.things.get(i) or self.blocks[i])["meshes"]

    def span(self, i):
        return _span(self.meshes(i))

    def touch(self, a, b):
        key = frozenset((a, b))
        if key not in self.kept:
            for i in key:
                if i not in self.solid:
                    self.solid[i] = _closed(self.meshes(i))
            self.kept[key] = _gap(self.solid[a], self.solid[b], self.meshes(a), self.meshes(b)) < TOUCH
        return self.kept[key]

    def device(self, i):
        return next((self.table.devices[p] for p in self.blocks[i]["leaves"] if p in self.table.devices), None)

    def printed(self, i):
        return i != self.boards and not self.blocks[i]["thing"] and all("how" not in leaf or leaf["how"] != "bought" for leaf in self.blocks[i]["leaves"].values())

    def cable(self, i):
        """A cable with a plug at each end: it is wired already, and comes along with what hangs on it."""
        called = self.device(i)
        return called is not None and i != self.boards and all(it["does"] == "pad" for it in self.table.record["devices"][called]["pins"].values())

    def inside(self, i, j):
        """How much of i's box lies in j's, from 0 to 1."""
        (low, high), (l2, h2) = self.span(i), self.span(j)
        return float(np.prod(np.clip(np.minimum(high, h2) - np.maximum(low, l2), 0, None) / np.maximum(high - low, 1e-6)))

    # ---- in words

    def name(self, i):
        """"the pump", "your pot", "the drinking glass": what somebody calls it, and the shop's name is in the list."""
        if i in self.things:
            first, _, rest = self.things[i]["name"].partition(" ")
            if first.lower() in ("a", "an", "the", "some") and rest:
                return f"the {rest}"
            return _low(self.things[i]["name"]) if first.lower() in ("your", "my") else f"the {_low(self.things[i]['name'])}"
        return f"the {self.table.called(self.blocks[i])}"

    def step(self, ids, said, way=UP, **more):
        return {"ids": ids, "ways": {i: way for i in ids}, "tilt": False, "said": said, **more}

    # ---- the box

    def steps(self):
        box = self.box()
        if box is None:
            return None
        first, inside = box
        rest = {i: b for i, b in self.blocks.items() if i not in inside}
        if not rest:
            return first
        round_it = self.around(rest)
        return first + (self.way_of(rest) if round_it is None else round_it)

    def box(self):
        """(the steps that shut the boards in, everything that is part of the box), or None."""
        through = next((i for i, b in self.blocks.items() if self.table.through in b["leaves"]), None)
        if self.boards is None or self.boards == through:
            return None
        middle = self.span(self.boards).mean(axis=0)
        # The boards can stand a little off what holds them.
        line = [self.boards, *(i for i in self.blocks if self.printed(i) and _round(self.meshes(i), middle))]
        mine = set(line)
        for i in line:
            more = [j for j in self.blocks if j not in mine and self.printed(j) and (self.touch(i, j) or self.screwed(i, j))]
            mine |= set(more)
            line += more
        holds = [i for i in line if i not in (self.boards, through) and _round(self.meshes(i), middle)]
        if not holds:
            return None
        through = through if through in mine else None
        hold, axis = holds[0], int(np.argmin(np.ptp(self.span(self.boards), axis=0)))
        others = [i for i in line if i not in (self.boards, hold)]
        side = {i: float(np.sign((self.span(i).mean(axis=0) - middle)[axis])) or 1.0 for i in others}
        way = np.zeros(3)
        way[axis] = self.open(hold, axis) or (side[through] if through else max(side.values(), key=list(side.values()).count, default=1.0))
        shuts = [i for i in others if side[i] == way[axis]]
        if not shuts:
            return None
        shuts.sort(key=lambda i: abs((self.span(i).mean(axis=0) - middle)[axis]))
        many = len({join["pairs"][0][0][0] for join in self.table.record["joins"] if join.get("through_piece") == self.table.through})
        cables = "the cable" if many < 2 else "both cables" if many == 2 else "all cables"
        what = "the boards" if len(self.blocks[self.boards]["leaves"]) > 1 else self.name(self.boards)
        out = {} if through is None or through in shuts else {"more": f"First put {cables} out through the opening in {self.name(hold)}, with all that hangs on {'it' if many < 2 else 'them'}."}
        near = _span([m for i in {self.boards, hold, *shuts, *([through] if through else [])} for m in self.meshes(i)])
        hang = {f"{i} hangs": cut for i in self.blocks if through and self.cable(i) and (cut := _near(self.meshes(i), near, 30))}
        steps = [self.step([hold], f"Take {self.name(hold)}, its open side towards you.", way), self.step([self.boards], f"Put {what} into {self.name(hold)}.", way, looks=hang if through not in shuts else {}, **out)]
        for n, i in enumerate(shuts):
            how = {"more": f"Pull {cables} gently through the hole while you close it. No wire may sit under the rim."} if i == through else {"more": "No wire may sit under the rim."} if n == 0 else {}
            if i == through and not hang:
                how["looks"] = self.hanging(through, way)
            steps.append(self.step([i], f"Close it with {self.name(i)}." if n == 0 else f"Put {self.name(i)} on {self.name(shuts[n - 1])}.", way, **how))
        if through and through not in shuts:
            i, how = through, {"more": f"{cables[:1].upper()}{cables[1:]} come{'s' if many < 2 else ''} out through the {'gap' if many < 2 else 'gaps'} at {'its edge' if many < 2 else 'its edges'}. No wire may sit under the rim."}
            steps.append(self.step([i], f"Put {self.name(i)} on {self.name(hold)}, over the opening.", -way, **how))
        return steps, {i for step in steps for i in step["ids"]}

    def hanging(self, through, way):
        """{"0.1 hangs": a cable out of the box's hole, its end free} for each thing whose cable the design doesn't draw."""
        from .wiring_steps import _curve, _hole, _tube

        self.exit = _hole(self.meshes(through), int(np.argmax(np.abs(way))))
        if self.exit is None:
            return {}
        self.exit, out = self.exit[0], {}
        ids = [i for i in self.blocks if self.device(i) in {join["pairs"][0][0][0] for join in self.table.record["joins"] if join.get("through_piece") == self.table.through}]
        for n, i in enumerate(ids):
            aside = np.cross(UP, way) * (n - (len(ids) - 1) / 2)
            self.cables[i] = way
            out[f"{i} hangs"] = [_tube(_curve([self.exit - way * 4, self.exit + way * 10 + aside * 3, self.exit + way * 24 + aside * 9 - UP * 14, self.exit + way * 28 + aside * 12 - UP * 40]), 2.2, "#8A9097")]
        return out

    def led(self, i, place):
        """The cable of a thing that is in its place now, from the box to it, over the rim of what it lies in."""
        from .wiring_steps import _curve, _tube

        way, (low, high) = self.cables[i], self.span(i)
        end = np.array([*(low + high)[:2] / 2, high[2] - 1])
        deep = next((t for t in place if self.inside(i, t) > 0.9), None)
        over = [end + UP * 12]
        if deep:
            (l2, h2), side = self.span(deep), np.sign(self.exit - end) * (1, 1, 0)
            over = [np.array([*((l2 + h2)[:2] / 2 + side[:2] * np.ptp([l2, h2], axis=0)[:2] * 0.3), h2[2] + 6]), end + UP * 20]
        middle = (self.exit + over[0]) / 2
        middle[2] = max(self.exit[2], over[0][2]) + 14
        return [_tube(_curve([self.exit - way * 4, self.exit + way * 9, middle, *over, end]), 2.2, "#8A9097")]

    def screwed(self, i, j):
        return any({i, j} <= {k for k in (i, j) for p in item["through"] if p in self.blocks[k]["leaves"]} for item in self.joins)

    def open(self, hold, axis):
        """1.0 or -1.0, the way the boards come out of the piece that holds them, or None when both or neither will do."""
        from .instructions import _in_the_way

        up, down = _in_the_way({i: self.blocks[i] for i in (self.boards, hold)}, [np.eye(3)[axis]])
        caught = up[self.boards, hold], down[self.boards, hold]
        return None if min(caught) > 0.01 or max(caught) < 0.02 else 1.0 if caught[0] < caught[1] else -1.0

    # ---- what stands round it

    def around(self, rest):
        """One step for each piece that goes to a pot or into a glass, or None when one of them goes nowhere."""
        places = self.places()
        if not places:
            return None
        cables = [i for i in rest if self.cable(i)]
        left = [i for i in rest if i not in cables]
        at, tubes = {}, [i for i in left if TUBE.search(self.blocks[i]["label"]) and self.device(i) is None]
        for i in left:
            if i not in tubes and (n := next((n for n, p in enumerate(places) if any(self.touch(i, t) for t in p)), None)) is not None:
                at[i] = n
        while more := {i: at[j] for i in left if i not in at and i not in tubes for j in at if self.touch(i, j)}:
            at.update(more)
        if any(i not in at and i not in tubes for i in left) or not at:
            return None
        used = [n for n in range(len(places)) if n in at.values()]
        names = [self.first(places[n], at, n) for n in used]
        dish = next((self.name(t) for n in used for t in places[n] if re.search(r"\b(saucer|tray)\b", self.things[t]["name"], re.I)), None)
        said = f"Stand {names[0]} on {dish}, and {wiring_words._listed(['the box', *names[1:]])} next to it." if dish else f"Stand the box next to {wiring_words._listed(names)}."
        steps = [{"ids": [], "ways": {}, "tilt": False, "said": said,
                  "also": [m for n in used for t in places[n] for m in self.things[t]["meshes"]]}]
        there, ends = [], []
        for n in used:
            waiting = [i for i in left if at.get(i) == n]
            while waiting:
                ready = [i for i in waiting if not any(self.before(j, i) for j in waiting if j != i)] or waiting
                i = min(ready, key=lambda i: (not any(self.touch(i, t) for t in places[n]), round(float(self.span(i)[0][2]))))
                with_it = [t for t in tubes if t not in there and self.device(i) and self.touch(i, t)]
                said, more = self.put(i, places[n], there)
                if with_it:
                    # Its other end stands free until the clip gets it.
                    top = max(float(self.span(t)[1][2]) for t in places[n]) + 34
                    free = {t: cut for t in with_it if (cut := _below(self.meshes(t), top, self.span(i)))}
                    steps.append(self.step([*with_it, i], near=True, said=f"Push {self.name(with_it[0])} onto {self.name(i)}, then {_low(said)}", looks=free))
                    ends += with_it
                else:
                    through = [t for t in tubes if t in there and self.touch(i, t)]
                    if self.printed(i) and any(self.touch(i, t) for t in places[n]):  # a lid, and what comes out of the glass
                        under = [f"{self.name(j)}’s cable" for j in there if at.get(j) == n and self.device(j) and any(self.inside(j, t) > 0.9 for t in places[n])]
                        out = [self.name(t) for t in through] + under if through else []
                        more = more or (f"{_big(wiring_words._listed(out))} go{'es' if len(out) == 1 else ''} through it." if out else "")
                    steps.append(self.step([i], said, near=True, **({"more": more} if more else {})))
                if i in self.cables:
                    steps[-1]["settles"] = [f"{i} hangs"]
                    steps[-1]["also"] = self.led(i, places[n])
                there += [*with_it, i]
                waiting.remove(i)
                if self.printed(i) and any(WET_PLACE.search(self.things[t]["name"]) and self.touch(i, t) for t in places[n]):
                    glass = next(t for t in places[n] if WET_PLACE.search(self.things[t]["name"]) and self.touch(i, t))
                    self.lifts = [f"Lift {self.name(i)} to fill {self.name(glass)}."]
        if any(t not in there for t in tubes):
            return None
        for t in ends:
            held = [i for i in there if i not in tubes and self.printed(i) and self.touch(i, t) and at[i] != next(at[j] for j in there if j not in tubes and self.device(j) and self.touch(j, t))]
            if held:
                steps.append({"ids": [], "ways": {}, "tilt": False, "said": f"Push the other end of {self.name(t)} into {self.name(held[0])}.", "names": [t], "settles": [t], "also": self.meshes(t)})
            else:
                next(s for s in steps if t in s["ids"])["looks"].pop(t, None)
        for i in cables:  # it lies there as soon as what hangs on it does
            mine = next((s for s in steps if any(self.device(j) in self.hangs(i) for j in s["ids"])), steps[-1])
            mine["ids"].append(i)
            mine["ways"][i] = UP
            mine.setdefault("settles", []).append(f"{i} hangs")
        return steps

    def hangs(self, cable):
        called = self.device(cable)
        return {d for join in self.table.record["joins"] for pair in join["pairs"] for d, _ in pair if any(e == called for e, _ in pair)} - {called}

    def places(self):
        """What is shown, a pot with its soil, its saucer and its plant as one, and what holds water last."""
        out = []
        for t in self.things:
            mine = [p for p in out if any(self.touch(t, other) for other in p)]
            out = [p for p in out if p not in mine] + [[one for p in mine for one in p] + [t]]
        return sorted(out, key=lambda p: any(WET_PLACE.search(self.things[t]["name"]) for t in p))

    def first(self, place, at, n):
        """"your pot" or "a drinking glass", the first time somebody hears of it: the one the pieces go to."""
        mine = [i for i, k in at.items() if k == n]
        best = max(place, key=lambda t: (not EARTH.search(self.things[t]["name"]), sum(self.touch(i, t) for i in mine), float(np.prod(np.ptp(self.span(t), axis=0)))))
        return _low(self.things[best]["name"]) if self.things[best]["name"].split()[0].lower() in ("a", "an", "your", "my", "some", "the") else self.name(best)

    def before(self, j, i):
        """Does j have to be there before i? What goes through a piece comes after it, and so does a cover after what it covers."""
        if self.printed(j) and self.goes_through(i, j):
            return True
        if self.printed(i) and self.touch(i, j) and self.inside(j, i) > 0.6 and not self.goes_through(j, i):
            return True
        return False

    def goes_through(self, i, j):
        """Is i a long thing that sticks out of j above and below?"""
        (low, high), (l2, h2) = self.span(i), self.span(j)
        middle = (low + high)[:2] / 2
        return bool(self.touch(i, j) and low[2] < l2[2] - 2 and high[2] > h2[2] + 2 and (middle > l2[:2]).all() and (middle < h2[:2]).all())

    def put(self, i, place, there):
        """(what the hand does with this piece, a smaller line)"""
        what, (low, high) = self.name(i), self.span(i)
        at = [t for t in place if self.touch(i, t)]
        earth = next((t for t in at if EARTH.search(self.things[t]["name"])), None)
        if self.device(i) and earth:
            by = next((j for j in there if self.printed(j) and self.goes_through(i, j)), None)
            return f"Push {what} {f'through {self.name(by)} ' if by else ''}into {self.name(earth)}.", "The end with its cable stays up, out of the soil."
        at = [t for t in at if not EARTH.search(self.things[t]["name"])]
        if at:
            t = max(at, key=lambda t: float(np.prod(np.ptp(self.span(t), axis=0))))
            its_low, its_high = self.span(t)
            if self.inside(i, t) > 0.9:
                return f"Put {what} into {self.name(t)}.", ""
            wide = np.ptp(self.span(t), axis=0)[:2]
            if low[2] < its_high[2] < high[2] and (np.abs(((low + high) - (its_low + its_high))[:2] / 2) > wide * 0.25).any():
                return f"Hang {what} on the rim of {self.name(t)}.", ""
            return f"Put {what} on {self.name(t)}.", ""
        on = [j for j in there if self.touch(i, j)]
        over = [j for j in on if self.printed(i) and self.inside(j, i) > 0.6]
        under = [j for j in on if j not in over] or on
        j = max(under, key=lambda j: (self.printed(j), -float(self.span(j)[0][2])))
        return f"{'Put' if self.printed(i) else 'Lay'} {what} on {self.name(j)}{f', over {wiring_words._listed([self.name(k) for k in over])}' if over and j not in over else ''}.", ""


def _near(meshes, span, room):
    """The part of these meshes that is no farther than this from a box, or None."""
    low, high = span
    return _cut(meshes, [(axis, low @ axis - room) for axis in np.eye(3)] + [(-axis, -(high @ axis) - room) for axis in np.eye(3)])


def _below(meshes, top, span):
    """A tube up to this height, only the end that goes to the thing in `span`, or None when that leaves nothing."""
    middle = span.mean(axis=0)
    return _cut(meshes, [(-UP, -top)], lambda parts: min(parts, key=lambda p: float(np.linalg.norm(np.reshape(p.bounding_box(), (2, 3)).mean(axis=0) - middle))))


def _cut(meshes, planes, pick=None):
    """What is on the side each (normal, how far along it) points to, as the same kind of rows, or None when nothing is."""
    import trimesh

    solid = _closed(meshes)
    for normal, far in planes:
        solid = solid and solid.trim_by_plane(tuple(map(float, normal)), float(far))
    if solid is None or solid.is_empty():
        return None
    made = (pick(solid.decompose()) if pick else solid).to_mesh()
    return [(meshes[0][0], trimesh.Trimesh(made.vert_properties[:, :3], made.tri_verts, process=False))]


def _low(text):
    return text[:1].lower() + text[1:]


def _big(text):
    return text[:1].upper() + text[1:]


def _closed(meshes):
    """These meshes as one solid to measure from, or None when they don't close."""
    import manifold3d
    import trimesh

    whole = trimesh.util.concatenate([trimesh.Trimesh(m.vertices, m.faces, process=False) for _, m in meshes])
    whole.merge_vertices(digits_vertex=3)
    made = manifold3d.Manifold(manifold3d.Mesh(vert_properties=np.asarray(whole.vertices, dtype=np.float32), tri_verts=np.asarray(whole.faces, dtype=np.uint32)))
    return None if made.is_empty() else made


def _gap(a, b, meshes_a, meshes_b):
    """How far apart two things are, up to 2 mm, from their boxes when one of them has no solid."""
    (low, high), (other_low, other_high) = _span(meshes_a), _span(meshes_b)
    apart = float(np.linalg.norm(np.maximum(0, np.maximum(other_low - high, low - other_high))))
    return apart if apart > 2 or a is None or b is None else a.min_gap(b, 2)


def _span(meshes):
    return np.array([np.min([m.bounds[0] for _, m in meshes], axis=0), np.max([m.bounds[1] for _, m in meshes], axis=0)])


def _round(meshes, point):
    low, high = _span(meshes)
    return bool((low - 1 < point).all() and (point < high + 1).all())

