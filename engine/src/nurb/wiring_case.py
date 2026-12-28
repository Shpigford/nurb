"""The steps once the wires are in: the box is shut round the boards and stands first, then every other piece goes to
the place it has at the pot, the glass or whatever else the design shows.

`instructions.assembly_plan` works a case out from what can come off last. That is right for a box and wrong for what
stands round it: a pot next to the box touches it and has nothing to do with it. Here a piece goes where it hangs,
lies or stands, one move of the hand each, and a sentence says that place. What nobody can tell is None, and the usual
order has words for that.
"""

import re

import numpy as np

from . import board_bench, wiring_words

WET_PLACE = re.compile(r"glass|jar|cup|bowl|water|bucket|tank", re.I)
WATER = re.compile(r"^((the|some|your) )?water\b", re.I)  # shown by the design, and in the glass once somebody pours it
EARTH = re.compile(r"\b(soil|earth|dirt|compost|sand)\b", re.I)
LEAVES = re.compile(r"\b(plant|leaf|leaves|herb|basil|flower|flowers)\b", re.I)  # nobody hangs a clip on these
TUBE = re.compile(r"\b(tube|tubing|hose)\b", re.I)
TOUCH = 1.5  # mm
TAPED = 4.0  # mm, and with foam tape in between
PLUG = 9.0, 4.5  # mm, the least room a small USB plug needs
TIP = 7.4, 3.2  # and its metal end, for a port with something close beside it
UP = np.array([0, 0, 1.0])


def order(table, blocks, things, joins, way_of):
    """(the steps for `blocks`, (what to lift off again for the water, what it is on) or None, how the power gets in or None, how the glass looks while it is filled). The steps are None when the design doesn't say what closes it or where a piece goes."""
    case = _Case(table, blocks, things, joins, way_of)
    return case.steps(), case.lifts, case.power, {"with": case.water, "raises": case.lifted}


def stood(blocks):
    """The blocks without what is only shown. No printed piece is ever put on somebody's saucer because it stands next to it."""
    from .instructions import PLACES

    return {i: b for i, b in blocks.items() if not b["thing"] or PLACES.search(b["label"].lower())}


class _Case:
    def __init__(self, table, blocks, things, joins, way_of):
        self.table, self.blocks, self.joins, self.way_of = table, blocks, joins, way_of
        self.things = {f"shown {n}": t for n, t in enumerate(things) if t["name"] not in ("", "an obstacle")}
        self.solid, self.kept, self.lifts, self.cables, self.exit = {}, {}, None, {}, None
        self.water, self.lifted = [], []  # what the last look at the glass has in it, and the pieces that come off for it
        self.on = None  # what the box has been put on already
        self.power = None  # {"n": the join, "inside": is it plugged in before the box closes?, "shot": the picture of the last plug}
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
        carried = self.carried(inside)
        if carried:
            first, inside = first + carried, inside | {i for step in carried for i in step["ids"]}
        rest = {i: b for i, b in self.blocks.items() if i not in inside and not (b["thing"] and carried)}  # the desk it is clipped to is there already
        if not rest:
            return first
        shut = [i for i in inside if i != self.boards and self.device(i) is None]
        self.lead(shut, _span([m for i in shut for m in self.meshes(i)]), first, inside)
        round_it = self.around(rest, bool(carried))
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
        many = len({join["pairs"][0][0][0] for join in self.table.record["joins"] if join["kind"] == "wire" and join.get("through_piece") == self.table.through})
        cables = "the cable" if many < 2 else "both cables" if many == 2 else "all cables"
        what = "the boards" if len(self.blocks[self.boards]["leaves"]) > 1 else self.name(self.boards)
        out = {} if through is None or through in shuts else {"more": f"First put {cables} out through the opening in {self.name(hold)}, with all that hangs on {'it' if many < 2 else 'them'}."}
        near = _span([m for i in {self.boards, hold, *shuts, *([through] if through else [])} for m in self.meshes(i)])
        hang = {f"{i} hangs": cut for i in self.blocks if through and self.cable(i) and (cut := _near(self.meshes(i), near, 30))}
        steps = [self.step([hold], f"Take {self.name(hold)}, its open side towards you.", way), self.step([self.boards], f"Put {what} into {self.name(hold)}.", way, looks=hang if through not in shuts else {}, **out)]
        # What else lies in the box has to be in it before it closes, the deepest first, also what looks out of it and only comes in from the open side.
        low, high = near
        tucked = [i for i in self.blocks if i not in line and self.device(i) and not self.cable(i) and (self.span(i)[0] > low - 1).all() and (self.span(i)[1] < high + 1).all()]
        behind = [i for i in self.blocks if i not in (hold, through, self.boards, *shuts, *tucked) and (self.printed(i) or self.device(i) and not self.cable(i)) and self.inside(i, hold) > 0.5 and self.blocked(i, hold, -way)]
        early = 0
        if behind:
            tucked = sorted([*tucked, *behind], key=lambda i: float(self.span(i).mean(axis=0) @ way))
            early = max((n for n, i in enumerate(tucked, 1) if self.blocked(i, self.boards, way)), default=0)  # what the boards cover goes in before them
        boards = steps.pop()
        put = [self.step([i], f"Put {self.name(i)} into {self.name(hold)}.", way) for i in tucked]
        steps += [*put[:early], boards, *put[early:]]
        self.port(hold, shuts, [i for i in line if i != self.boards], way, near)
        self.table.lies = [tube for tube in self.table.lies if ((at := tube[1].vertices[:24].mean(axis=0)) > near[0] - 2).all() and (at < near[1] + 2).all()]
        steps[-1]["then"] = [*steps[-1].get("then", []), *self.table.lies]  # from here on the wires are seen, all of them in their places
        kept = "Its wires stay on." if not hang and through is None else ""
        port = f"The end with its USB socket goes to the opening for the plug." if self.power and self.power["inside"] is None else ""
        if words := " ".join(filter(None, [boards.get("more", ""), port if len(self.blocks[self.boards]["leaves"]) == 1 else "", kept])):
            boards["more"] = words
        # A look straight in, to hold beside the real one, where the wires lie on the open side.
        front = [float(mesh.vertices.mean(axis=0) @ way) for _, mesh in self.table.lies]
        look_in = []
        if front and np.mean(front) > float(self.span(self.boards).mean(axis=0) @ way):
            from . import instructions

            seen = [m for i in (hold, self.boards, *tucked) for m in [*self.meshes(i), *(face for p in self.blocks[i]["leaves"] for face in self.table.faces.get(p, ()))]]
            lean = np.array([0, -0.3, 0]) if abs(way[2]) > 0.5 else UP * 0.25  # not quite straight, so that the box still looks like one
            look_in = [(instructions._scene([*seen, *self.table.lies]), tuple(way + lean), "How the wires lie in it")]
        for n, i in enumerate(shuts):
            if self.power and self.power["inside"] == i:
                steps.append({"ids": [], "ways": {}, "tilt": False, "said": f"Push the USB cable through {self.name(i)} and plug it into {self.power['board']}.", "more": "Its other end stays unplugged for now.",
                              "names": [i], "shots": [(self.table.drawn(self.power["n"]), None, "")]})
            how = {"more": f"Pull {cables} gently through the hole while you close it. No wire may sit under the rim."} if i == through else {"more": "No wire may sit under the rim."} if n == 0 else {}
            if i == through and not hang:
                how["looks"] = self.hanging(through, way)
            if self.power and self.power["inside"] == i and self.power["cable"]:
                how["looks"] = {**how.get("looks", {}), "usb": self.power["cable"]}
            if n == 0 and look_in:
                how["beside"] = look_in
            steps.append(self.step([i], f"Close it with {self.name(i)}." if n == 0 else f"Put {self.name(i)} on {self.name(shuts[n - 1])}.", way, **how))
        if through and through not in shuts:
            i, how = through, {"more": f"{cables[:1].upper()}{cables[1:]} come{'s' if many < 2 else ''} out through the {'gap' if many < 2 else 'gaps'} at {'its edge' if many < 2 else 'its edges'}. No wire may sit under the rim."}
            steps.append(self.step([i], f"Put {self.name(i)} on {self.name(hold)}, over the opening.", -way, **how))
        return steps, {i for step in steps for i in step["ids"]}

    def port(self, hold, shuts, case, way, near):
        """Where the USB plug goes in. A port that nobody can reach from outside has a cable that `through` leads out of
        the box, and that is plugged in before the box closes. Any other has an opening of the box right in front of it."""
        from . import instructions
        from .wiring_steps import _curve, _holes, _tube

        n = next((n for n, (into, _) in self.table.map.cords.items() if self.table.record["joins"][n - 1]["pairs"]), None)
        if n is None:
            return
        into, away = self.table.map.cords[n]
        place = next((p for p, called in self.table.devices.items() if called == into), None)
        if place not in self.blocks[self.boards]["leaves"] or "usb" not in self.table.record["devices"][away]["name"].lower():
            return
        board = self.blocks[self.boards]["leaves"][place]["meshes"]
        said = {"n": n, "board": f"the {wiring_words.spoken(self.table.map, into)}"}
        scene = [m for i in (self.boards, *case) for m in self.meshes(i)]
        lid = next((i for i in shuts if self.table.record["joins"][n - 1].get("through_piece") in self.blocks[i]["leaves"]), None)
        if lid is not None:
            axis = int(np.argmax(np.abs(way)))
            holes = _holes(self.meshes(lid), axis)
            holes = holes[1:] if self.table.through in self.blocks[lid]["leaves"] else holes  # the roundest is for the other cables
            cable = []
            if len(holes) == 1:
                out = holes[0][0]
                cable = [_tube(_curve([out - way * 4, out + way * 14, out + way * 30 - UP * 12, out + way * 38 - UP * 50]), 1.9, "#23282E")]
            scene += cable
            self.power = {**said, "inside": lid, "cable": cable, "shot": (instructions._scene(scene), max(instructions.CORNERS, key=lambda c: float(c @ way)))}
            return
        found = self.reached(board, case)
        if found is None:
            return
        at, out = found
        wall = np.where(out > 0, near[1], near[0])
        at = np.where(out != 0, wall, at) + out * 9
        self.power = {**said, "inside": None, "at": at, "out": out, "shot": (instructions._scene([*scene, *_usb(at, out, way)]), max(instructions.CORNERS, key=lambda c: (float(c @ out) > 0.3, abs(way[2]) < 0.5 or c[2] > 0, float(c @ -way)))),
                      "cable": _usb(at - out * 9, out, way)}

    def reached(self, board, case):
        """(the middle of the edge with the port, the way out) when a USB plug gets to exactly one edge of the board from outside."""
        import manifold3d

        low, high = _span(board)
        middle, wide = (low + high) / 2, high - low
        thin, solids = int(np.argmin(wide)), [_closed(self.meshes(i)) for i in case]
        if any(solid is None for solid in solids):
            return None
        # A port sits on one side of its board, and which one the design doesn't say.
        return next((found[0] for size in (PLUG, TIP) for lift in (0, 1.5, -1.5, 3, -3) if len(found := self._edges(solids, middle, low, high, wide, thin, lift, size)) == 1), None)

    def _edges(self, solids, middle, low, high, wide, thin, lift, plug):
        """[(the middle of an edge, the way out)] where a plug this far above the middle of the board gets in."""
        import manifold3d

        found = []
        # Right through the box, or a wall at the far end of a wide one counts as open.
        far = max(80, *(float(np.ptp(np.reshape(solid.bounding_box(), (2, 3)), axis=0).max()) for solid in solids))
        for axis in (i for i in range(3) if i != thin):
            across = 3 - axis - thin
            for sign in (1.0, -1.0):
                free = []
                for off in np.linspace(-0.4, 0.4, 17):
                    size, at = np.zeros(3), middle.copy()
                    size[axis], size[thin], size[across] = far, plug[1], plug[0]
                    at[thin] += lift
                    at[across] += off * wide[across]
                    at[axis] = (high if sign > 0 else low)[axis] + sign * (far / 2 + 0.5)
                    beam = manifold3d.Manifold.cube(tuple(map(float, size)), True).translate(tuple(map(float, at)))
                    if all((solid ^ beam).volume() < 0.5 for solid in solids):
                        free.append(off)
                if free:
                    at, out = middle.copy(), np.zeros(3)
                    at[across] += float(np.mean(free)) * wide[across]
                    at[thin] += lift
                    out[axis] = sign
                    found.append((at, out))
        return found

    def way_out(self, case, near):
        """(where, which way) the cables leave a closed box whose design doesn't say it: the largest opening in its walls that isn't the USB plug's, or None."""
        import manifold3d

        solids = [_closed(self.meshes(i)) for i in case]
        if any(solid is None for solid in solids):
            return None
        (low, high), best = near, None
        for axis in (0, 1):
            across = 1 - axis
            for sign in (1.0, -1.0):
                wall, out = (high if sign > 0 else low)[axis], np.zeros(3)
                out[axis] = sign
                free = []
                for u in np.arange(low[across] + 5, high[across] - 4, 3.0):
                    for z in np.arange(low[2] + 4, high[2] - 1, 3.0):
                        at = np.array([0.0, 0.0, z])
                        at[across], at[axis] = u, wall
                        size = np.full(3, 4.0)
                        size[axis] = 24
                        beam = manifold3d.Manifold.cube(tuple(map(float, size)), True).translate(tuple(map(float, at)))
                        if all((solid ^ beam).volume() < 0.3 for solid in solids):
                            free.append(at)
                if self.power and self.power["inside"] is None and float(self.power["out"] @ out) > 0.9:
                    free = [at for at in free if abs(at[across] - self.power["at"][across]) > 9]
                if free and (best is None or len(free) > best[0]):
                    best = len(free), np.mean(free, axis=0), out
        return best and best[1:]

    def hanging(self, through, way):
        """{"0.1 hangs": a cable out of the box's hole, its end free} for each thing whose cable the design doesn't draw."""
        from .wiring_steps import _hole

        self.exit = _hole(self.meshes(through), int(np.argmax(np.abs(way))))
        if self.exit is None:
            return {}
        self.exit = self.exit[0]
        ids = [i for i in self.blocks if self.device(i) in {join["pairs"][0][0][0] for join in self.table.record["joins"] if join["kind"] == "wire" and join.get("through_piece") == self.table.through}]
        return self.hung(ids, way)

    def hung(self, ids, way):
        """The cables of these things, out of the opening and down beside the box."""
        from .wiring_steps import _curve, _tube

        out = {}
        for n, i in enumerate(ids):
            aside = np.cross(UP, way) * (n - (len(ids) - 1) / 2)
            self.cables[i] = way
            out[f"{i} hangs"] = [_tube(_curve([self.exit - way * 4, self.exit + way * 10 + aside * 3, self.exit + way * 24 + aside * 9 - UP * 14, self.exit + way * 28 + aside * 12 - UP * 40]), 2.2, "#8A9097")]
        return out

    def lead(self, case, near, steps, inside):
        """Give each thing outside the box that is wired to the boards, and whose cable nobody drew, a cable out of the box's opening."""
        hub = self.table.map.clusters[self.table.map.hub]
        drawn = [self.device(i) for i in self.blocks if self.cable(i)]
        boxed = {*hub, *(self.device(i) for i in inside)}  # a pump on a driver that lies outside has no cable to the box
        far = [i for i in self.blocks if i not in inside and (d := self.device(i)) and d not in drawn and d not in hub
               and any(d in ends and ends & boxed for join in self.table.record["joins"] if join["kind"] == "wire" for pair in join["pairs"] for ends in [{pair[0][0], pair[1][0]}])]
        if self.exit is not None or not far or (found := self.way_out(case, near)) is None:
            return
        self.exit, way = found
        hung = self.hung(far, way)
        for step in steps:
            if step["said"].startswith("Close it"):
                step["more"] = f"Lead {'the cable' if len(far) == 1 else 'both cables' if len(far) == 2 else 'all cables'} out through the opening first. {step.get('more', '')}".strip()
                step["rests"] = hung

    def led(self, i, place, lift=0.0):
        """The cable of a thing that is in its place now, or this far over it, from the box to it, over the rim of what it lies in."""
        from .wiring_steps import _curve, _tube

        way, (low, high) = self.cables[i], self.span(i)
        end = np.array([*(low + high)[:2] / 2, high[2] - 1 + lift])
        deep = None if lift else next((t for t in place if self.inside(i, t) > 0.9), None)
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

    def blocked(self, i, j, way):
        """Does j stand in i's way when it moves this way?"""
        from .instructions import _in_the_way

        return _in_the_way({k: self.blocks[k] for k in (i, j)}, [way])[0][i, j] > 0.02

    # ---- what stands round it

    def carried(self, inside):
        """The steps that bring a box to its place which doesn't stand beside it: it is clipped onto a desk, hangs on a
        door or sits on a shelf. None of them when it stands on its own."""
        inside = [i for i in inside if i != self.boards]
        low = min(float(self.span(i)[0][2]) for i in inside)
        tops = {t: self.span(t) for t in self.things if not re.search(r"\b(saucer|tray)\b", self.things[t]["name"], re.I) and not WATER.search(self.things[t]["name"])}
        if not tops or abs(low - min(float(l[2]) for l, _ in tops.values())) < 3:
            return []
        # A clip can be a piece of its own that tape or a screw holds to the box.
        clips = [i for i in self.blocks if i not in inside and self.printed(i) and any(self.touch(i, t) for t in tops) and any(_gap(_closed(self.meshes(i)), _closed(self.meshes(j)), self.meshes(i), self.meshes(j)) < TAPED for j in inside)]
        held = next(((i, t) for i in (*clips, *inside) for t in tops if self.touch(i, t)), None)
        if held is None:
            return []
        (i, t), what = held, "the box"
        self.on = t
        name, (l, h), (tl, th) = self.name(t), self.span(i), tops[t]
        if self.inside(t, i) > 0.8:
            said = f"Put {name} into {self.name(i)}."  # a bowl in its cradle
        elif l[2] < tl[2] - 1 and h[2] > th[2] + 1:
            said = f"Clip {what} onto the edge of {name}."
        elif l[2] < th[2] - 2:
            said = f"Hang {what} on {f'the rim of {name}' if re.search(r'pot', name) else name}."
        else:
            said = f"Put {what} on {name}."
        steps = [self.step([c], f"Fasten {self.name(c)} to the box.", near=True) for c in clips[:1]]
        return [*steps, {"ids": [], "ways": {}, "tilt": False, "said": said, "also": [m for m in self.things[t]["meshes"]]}]

    def around(self, rest, carried=False):
        """One step for each piece that goes to a pot or into a glass, or None when one of them goes nowhere."""
        places = self.places()
        if not places:
            return None
        cables = [i for i in rest if self.cable(i)]
        left = [i for i in rest if i not in cables and not rest[i]["thing"]]  # nobody puts the desk anywhere
        at, tubes = {}, [i for i in left if TUBE.search(self.blocks[i]["label"]) and self.device(i) is None]
        for i in left:
            if i not in tubes and (n := next((n for n, p in enumerate(places) if any(self.touch(i, t) for t in p)), None)) is not None:
                at[i] = n
        while more := {i: at[j] for i in left if i not in at and i not in tubes for j in at if self.touch(i, j)}:
            at.update(more)
        if any(i not in at and i not in tubes for i in left) or not at:
            return None
        used = [n for n in range(len(places)) if n in at.values()]
        # Nobody puts down the freezer that the box is on already.
        names = [self.first(places[n], at, n) for n in used if not carried or self.main(places[n], at, n) != self.on]
        dish = next((self.name(t) for n in used for t in places[n] if re.search(r"\b(saucer|tray)\b", self.things[t]["name"], re.I)), None)
        said = "" if not names else f"Stand {names[0]} on {dish}, and {wiring_words._listed(['the box', *names[1:]])} next to it." if dish else f"Stand the box next to {wiring_words._listed(names)}."
        if carried and names:  # the box has its place already
            said = f"Stand {names[0]} on {dish}." if dish else f"Stand {wiring_words._listed(names)} next to it."
        steps = [{"ids": [], "ways": {}, "tilt": False, "said": said,
                  "also": [m for n in used for t in places[n] if not WATER.search(self.things[t]["name"]) for m in self.things[t]["meshes"]]}] if said else []
        self.water = [m for n in used for t in places[n] if WATER.search(self.things[t]["name"]) for m in self.things[t]["meshes"]]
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
                    if self.device(i) and board_bench.magnetic(self.table.record["devices"][self.device(i)]["name"]):
                        more = more or "Its magnet goes on the part that moves, close beside it when that is shut."
                    steps.append(self.step([i], said, near=True, **({"more": more} if more else {})))
                if (rise := self.rise(i, places[n])) is not None:
                    steps[-1]["near"], steps[-1]["only"] = rise, _down(self.span(i), rise)
                if i in self.cables:
                    steps[-1]["settles"] = [f"{i} hangs"]
                    steps[-1]["only"] = [*steps[-1].get("only", []), *self.led(i, places[n], rise or 0.0)]
                    steps[-1]["then"] = self.led(i, places[n])
                there += [*with_it, i]
                waiting.remove(i)
                if self.printed(i) and any(WET_PLACE.search(self.things[t]["name"]) and self.touch(i, t) for t in places[n]):
                    glass = next(t for t in places[n] if WET_PLACE.search(self.things[t]["name"]) and self.touch(i, t))
                    self.lifts = self.name(i), self.name(glass)
                    lid = i
        if self.lifts:
            top = float(self.span(lid)[0][2])
            self.lifted = [p for i in there if i == lid or i not in tubes and at[i] == at[lid] and self.span(i)[0][2] > top for p in self.blocks[i]["leaves"]]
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

    def rise(self, i, place):
        """How far above its place a thing is drawn that goes into the glass or the earth: just over it, with room for an arrow."""
        into = next((t for t in place if not WATER.search(self.things[t]["name"]) and self.device(i) and (EARTH.search(self.things[t]["name"]) and self.touch(i, t) or self.inside(i, t) > 0.9)), None)
        if into is not None and not EARTH.search(self.things[into]["name"]):
            self.table.rim = float(self.span(into)[1][2])
        return None if into is None else float(self.span(into)[1][2] - self.span(i)[0][2] + 40)

    def hangs(self, cable):
        called = self.device(cable)
        return {d for join in self.table.record["joins"] for pair in join["pairs"] for d, _ in pair if any(e == called for e, _ in pair)} - {called}

    def places(self):
        """What is shown, a pot with its soil, its saucer and its plant as one, and what holds water last."""
        out = []
        for t in self.things:
            mine = [p for p in out if any(self.touch(t, other) or self.planted(t, other) or self.planted(other, t) for other in p)]
            out = [p for p in out if p not in mine] + [[one for p in mine for one in p] + [t]]
        return sorted(out, key=lambda p: any(WET_PLACE.search(self.things[t]["name"]) for t in p))

    def planted(self, t, pot):
        """Is t the earth or the leaves in this pot? A design leaves a gap round them now and then."""
        names = self.things[t]["name"], self.things[pot]["name"]
        return bool((EARTH.search(names[0]) or LEAVES.search(names[0])) and re.search(r"\bpot\b", names[1], re.I)) and self.inside(t, pot) > 0.2

    def main(self, place, at, n):
        """What people would name of a place: the one the pieces go to."""
        mine = [i for i, k in at.items() if k == n]
        return max(place, key=lambda t: (not EARTH.search(self.things[t]["name"]), bool(re.search(r"\bpot\b", self.things[t]["name"], re.I)) or not LEAVES.search(self.things[t]["name"]), sum(self.touch(i, t) for i in mine), float(np.prod(np.ptp(self.span(t), axis=0)))))

    def first(self, place, at, n):
        """"your pot" or "a drinking glass", the first time somebody hears of it."""
        best = self.main(place, at, n)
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
        return bool(self.touch(i, j) and low[2] < l2[2] - 2 and high[2] > h2[2] + 0.5 and (middle > l2[:2]).all() and (middle < h2[:2]).all())

    def put(self, i, place, there):
        """(what the hand does with this piece, a smaller line)"""
        what, (low, high) = self.name(i), self.span(i)
        at = [t for t in place if self.touch(i, t)]
        earth = next((t for t in at if EARTH.search(self.things[t]["name"])), None)
        if self.device(i) and earth:
            by = next((j for j in there if self.printed(j) and self.goes_through(i, j)), None)
            return f"Push {what} {f'through {self.name(by)} ' if by else ''}into {self.name(earth)}.", "The end with its cable stays up, out of the soil."
        if earth and low[2] < self.span(earth)[1][2] - 10 and self.printed(i):  # a stake
            return f"Push {what} into {self.name(earth)}.", ""
        at = [t for t in at if not EARTH.search(self.things[t]["name"]) and (re.search(r"\bpot\b", self.things[t]["name"], re.I) or not LEAVES.search(self.things[t]["name"]))]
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


def _usb(at, out, flat):
    """A USB plug with its cable, its tip at this point and its back this way out. `flat` is across its thin side."""
    import trimesh

    from .wiring_steps import _curve, _tube

    side = np.cross(out, flat)
    rows = []
    for color, long, wide, thick, far in (("#B8C0C8", 6, 7.4, 2.6, 3), ("#4A525C", 17, 11, 7, 14.5)):
        block = trimesh.creation.box(np.abs(out) * long + np.abs(side) * wide + np.abs(flat) * thick)
        block.apply_translation(at + out * far)
        rows.append((f"color-{color[1:]}-0", block))
    end = at + out * 23
    return [*rows, _tube(_curve([end - out, end + out * 14, end + out * 34 - UP * 10, end + out * 48 - UP * 40]), 1.9, "#4A525C")]


def stream(tube, pump, rim):
    """The middle of a tube as points, from the pump to its other end: the way the water goes. Without what lies in the glass."""
    import trimesh
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import dijkstra

    whole = trimesh.util.concatenate([mesh for _, mesh in tube])
    whole.merge_vertices(digits_vertex=3)
    at, (a, b) = np.asarray(whole.vertices), np.asarray(whole.edges_unique).T
    net = coo_matrix((np.linalg.norm(at[a] - at[b], axis=1), (a, b)), shape=(len(at),) * 2)
    far = dijkstra(net, directed=False, indices=0)
    end = int(np.argmax(np.where(np.isfinite(far), far, -1)))
    far = dijkstra(net, directed=False, indices=end)
    bins = (np.where(np.isfinite(far), far, 0) / 4).astype(int)
    points = np.array([at[bins == n].mean(axis=0) for n in range(1, bins.max()) if (bins == n).any()])
    if len(points) < 3:
        return points[:0]
    points = np.array([points[max(0, n - 2):n + 3].mean(axis=0) for n in range(len(points))])
    middle = np.mean(_span(pump), axis=0)
    if np.linalg.norm(points[-1] - middle) < np.linalg.norm(points[0] - middle):
        points = points[::-1]
    over = np.flatnonzero(points[:, 2] > rim)
    return points[over[0]:] if len(over) else points


def _down(span, rise):
    """An arrow under a thing that is drawn this far over its place: down there it goes."""
    import trimesh

    from .wiring_steps import _tube

    (low, high) = span
    at = np.array([*(low + high)[:2] / 2, low[2] + rise - 5])
    head = trimesh.creation.cone(5.5, 11, sections=24)
    head.apply_transform(trimesh.transformations.rotation_matrix(np.pi, [1, 0, 0]))
    head.apply_translation(at - UP * 18)
    return [_tube(np.array([at, at - UP * 9, at - UP * 18.5]), 2.0, "#F0421F"), ("color-F0421F-0", head)]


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

