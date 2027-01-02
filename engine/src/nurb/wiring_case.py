"""The steps once the wires are in: the box is shut round the boards and stands first, then every other piece goes to
the place it has at the pot, the glass or whatever else the design shows.

`instructions.assembly_plan` works a case out from what can come off last. That is right for a box and wrong for what
stands round it: a pot next to the box touches it and has nothing to do with it. Here a piece goes where it hangs,
lies or stands, one move of the hand each, and a sentence says that place. What nobody can tell is None, and the usual
order has words for that.
"""

import functools
import re

import numpy as np

from . import board_bench, ropes, seat, step_tools, wiring_arm, wiring_words
from .circuit import SERVO
from .inside import SLACK

WET_PLACE = re.compile(r"glass|jar|cup|bowl|water|bucket|tank", re.I)
WATER = re.compile(r"^((the|some|your) )?water\b", re.I)  # shown by the design, and in the glass once somebody pours it
EARTH = re.compile(r"\b(soil|earth|dirt|compost|sand)\b", re.I)
LEAVES = re.compile(r"\b(plant|leaf|leaves|herb|basil|flower|flowers)\b", re.I)  # nobody hangs a clip on these
TUBE = re.compile(r"\b(tube|tubing|hose)\b", re.I)
MAGNET = re.compile(r"\bmagnets?\b", re.I)
ITS_MAGNET = "Its magnet goes on the part that moves, close beside it when that is shut."
TOUCH = 1.5  # mm
TAPED = 4.0  # mm, and with foam tape in between
PLUG = 9.0, 4.5  # mm, the least room a small USB plug needs
TIP = 7.4, 3.2  # and its metal end, for a port with something close beside it
PULLED = 20.0  # mm: how far out of its port an unplugged USB cable is drawn
UP = np.array([0, 0, 1.0])


def order(table, blocks, things, joins, way_of):
    """(the steps for `blocks`, (what to lift off again for the water, what it is on) or None, how the power gets in or None, how the glass looks while it is filled). The steps are None when the design doesn't say what closes it or where a piece goes."""
    case = _Case(table, blocks, things, joins, way_of)
    return case.clear(case.steps()), case.lifts, case.power, {"with": case.water, "raises": case.lifted}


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
        self.on = None  # what the box is put on
        self.seen = set()  # the shown things that a step has brought into the picture
        self.ends = set()  # the pieces that are closed on each other
        self.beside = set()  # what goes on once the box is closed, in an order that was worked out without the box
        self.power = None  # {"n": the join, "inside": is it plugged in before the box closes?, "shot": the picture of the last plug}
        self.boards = next((i for i, b in blocks.items() if set(table.boards) & set(b["leaves"])), None)
        self.arms = {on: it for called, device in table.record["devices"].items() if "arm" in device and (it := self.armed(called, device["arm"])) for on in [it["on"]]}
        self.turns = {i for it in self.arms.values() for i in (it["on"], *it["mates"])}  # what a servo turns is no part of the box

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
            self.kept[key] = _gap(self.solid[a], self.solid[b], self.meshes(a), self.meshes(b)) < TOUCH or bool(self.stuck(a, b))
        return self.kept[key]

    def sits(self, a, b):
        """Do they really touch, and not only come close?"""
        return self.touch(a, b) and _gap(self.solid[a], self.solid[b], self.meshes(a), self.meshes(b)) < 0.1

    def stuck(self, a, b):
        """The tape between something and what is only shown, like a box on somebody's jar. It is as thick as it is."""
        if not (a in self.things or b in self.things):
            return []
        return [item for item in self.joins if self.sticks(item, a) and self.sticks(item, b)]

    def sticks(self, item, i):
        from .instructions import TAPE

        mine = item.get("meshes") or [item["mesh"]]
        return bool(TAPE.search(item["name"])) and _gap(_closed(mine), self.whole(i), mine, self.meshes(i)) < TOUCH

    def device(self, i):
        return next((self.table.devices[p] for p in self.blocks[i]["leaves"] if p in self.table.devices), None)

    def printed(self, i):
        return i != self.boards and not self.blocks[i]["thing"] and all("how" not in leaf or leaf["how"] != "bought" for leaf in self.blocks[i]["leaves"].values())

    def bought(self, i):
        """One bought thing that is no cable: a sensor, or a screw board that no wire goes to."""
        return i == self.boards or not self.blocks[i]["thing"] and not self.printed(i) and not self.cable(i)

    def cable(self, i):
        """A cable with a plug at each end: it is wired already, and comes along with what hangs on it."""
        called = self.device(i)
        return called is not None and i != self.boards and not any(self.holds(item, i) for item in self.joins) and all(it["does"] == "pad" for it in self.table.record["devices"][called]["pins"].values())

    def inside(self, i, j, span=None):
        """How much of i's box lies in j's, from 0 to 1."""
        (low, high), (l2, h2) = self.span(i), self.span(j) if span is None else span
        return float(np.prod(np.clip(np.minimum(high, h2) - np.maximum(low, l2), 0, None) / np.maximum(high - low, 1e-6)))

    # ---- in words

    def name(self, i):
        """"the pump", "your pot", "the drinking glass": what somebody calls it, and the shop's name is in the list."""
        if i in self.things:
            first, _, rest = self.things[i]["name"].partition(" ")
            if first.lower() in ("a", "an", "the", "some", "its") and rest:
                return f"the {rest}"
            return _low(self.things[i]["name"]) if first.lower() in ("your", "my") else f"the {_low(self.things[i]['name'])}"
        return f"the {self.table.called(self.blocks[i])}"

    def step(self, ids, said, way=UP, **more):
        return {"ids": ids, "ways": {i: way for i in ids}, "tilt": False, "said": said, **more}

    # ---- the box

    def steps(self):
        box = self.box()
        if box is None:
            rest = self.without_tops({i: b for i, b in self.blocks.items() if i not in self.turns})
            return self.with_arms(self.way_of(rest), 0) if self.arms and rest else None
        first, inside = box
        self.big = float(np.linalg.norm(np.ptp(_span([m for i in inside for m in self.meshes(i)]), axis=0)))
        small = self.small(inside)
        carried = self.carried(inside)
        if carried:
            first, inside = first + carried, inside | {i for step in carried for i in step["ids"]}
        within = {i for ids, lid in small.values() for i in (*ids, lid)}
        rest = {i: b for i, b in self.blocks.items() if i not in inside | within | self.turns and not (b["thing"] and carried)}  # the desk it is clipped to is there already
        shut = [i for i in inside if i != self.boards and self.device(i) is None]
        if rest:
            self.lead(shut, _span([m for i in shut for m in self.meshes(i)]), first, inside)
        rest = self.without_tops(rest)
        on_it = self.on_the_box(rest, shut)
        rest = {i: b for i, b in rest.items() if not any(i in step["ids"] for step in on_it)}
        stand = lambda pieces: [{"ids": [], "ways": {}, "tilt": False, "said": f"Stand {self.name(t)} on {self.name(i)}.", "also": self.show(self.with_it(t))} for t, i in self.standing(pieces).items() if t not in self.seen]  # noqa: E731
        on_it += stand(shut)
        later = [i for i, b in rest.items() if not b["thing"] and self.printed(i)]
        # A tray that something stands on goes on like any piece, with its screws, before the jar is in the way.
        around = None if not rest or self.standing(later) else self.around(rest, bool(carried))
        self.beside = set() if around else set(rest)
        then = on_it + ([] if not rest else around or self.way_of(rest)) + stand(later)
        then += self.magnets(then)
        self.nowhere(inside)
        for it in self.arms.values():  # one that a servo turns, like a head with eyes in it, goes onto the shaft instead
            it["case"] = {base: small.pop(base) for base, (_, lid) in list(small.items()) if {base, lid} & {it["on"], *it["mates"]}}
        for base, (ids, _) in small.items():
            # One that is the clip itself goes on before the box gets to its place.
            some, step = next((some, step) for some in (then, first) for step in some if base in step["ids"])
            at = some.index(step)
            step["ids"].remove(base)
            led = [i for i in ids if i in self.cables]
            ends = {"settles": [f"{i} hangs" for i in led], "then": [m for i in led for m in self.led(i, [])]} if led else {}
            said = step["said"] if "said" in step and not step["ids"] else f"Put {self.name(base)} in its place."
            some[at:at + 1] = [*([step] if step["ids"] else []), {**self.closes(base, said, step["ways"].pop(base), True, near=True), **ends}]
        if small:
            first[0]["apart"] = list(small)[-1]
            first = self.packed(small) + first
        steps = self.set_down(first, carried, then)
        steps = self.with_arms(steps, len(steps) - len(carried) - len(then)) if self.arms else steps
        self.lay(steps, *self.boxed)
        return steps

    def set_down(self, first, carried, then=()):
        """All steps. A wall or a desk is not in the picture before the box gets there."""
        steps = [*first, *then]
        next(iter([*carried[-1:], *then[:1]]), steps[-1])["places"] = "first" if carried or then else "last"
        return steps

    # ---- what a servo turns

    def armed(self, called, arm):
        """{"servo", "on": the piece it turns, "mates": what is screwed to that piece and to nothing else, "arm"}, or None."""
        servo, on = (next((i for i, b in self.blocks.items() if place in b["leaves"]), None) for place in (self.table.record["devices"][called]["piece"], arm["piece"]))
        if servo is None or on is None or servo == on:
            return None
        mates = [j for j in self.blocks if j not in (servo, on) and self.printed(j) and self.screwed(j, on) and not any(self.screwed(j, k) for k in self.blocks if k not in (j, on))]
        return {"called": called, "servo": servo, "on": on, "mates": mates, "at": arm["at"], "arm": wiring_arm.Arm(self.meshes(servo), self.meshes(on), self.table.record["devices"][called]["top"], arm["kind"], bool(arm.get("over")))}

    def without_tops(self, rest):
        """These without what sits only on something a servo turns, like a hat on a head: it goes on after that."""
        for on, it in self.arms.items():
            it["tops"] = [i for i in rest if self.printed(i) and self.touch(i, on) and not any(self.touch(i, j) for j in (*self.blocks, *self.things) if j != i and j not in self.turns)]
            rest = {i: b for i, b in rest.items() if i not in it["tops"]}
        return rest

    def top(self, i, on):
        ways = [UP, *(sign * axis for axis in np.eye(3) for sign in (-1, 1))]
        return self.step([i], f"Put {self.name(i)} on {self.name(on)}.", next((way for way in ways if not self.blocked(i, on, way)), UP), near=True)

    def with_arms(self, steps, boxed):
        """The steps, with those for each arm where a hand still gets to it: after the box is closed, before what covers
        it, and before the box goes anywhere far from the computer."""
        for on, it in self.arms.items():
            ahead, main = self.arm_steps(it, {i for step in steps[:boxed] or steps for i in step["ids"]})
            out, start = it["arm"].out, boxed
            for k, step in enumerate(steps[boxed:], boxed):
                into = step.get("lands") and self.on is not None and any(self.inside(self.on, i) > 0.8 for i in self.blocks if self.printed(i))
                if into or step.get("bowl") or it["servo"] in step["ids"] or any(self.blocked(i, on, step["ways"][i]) and not self.blocked(on, i, out) for i in step["ids"]):
                    start = k + 1
            end = next((k for k in range(start, len(steps)) if steps[k].get("lands") or any(self.blocked(on, i, out) for i in steps[k]["ids"])), len(steps))
            if ahead:
                steps[0]["apart"] = next(iter(it.get("case", ())), on)
            steps = [*ahead, *steps[:end], *main, *(self.top(i, on) for i in it.get("tops", ())), *steps[end:]]
            boxed += len(ahead)
        return steps

    def arm_steps(self, it, there):
        """(what is made ready on the table first, the steps at the servo)."""
        from . import instructions

        on, arm, name, which = it["on"], it["arm"], self.name(it["on"]), wiring_arm.ARMS[it["arm"].kind]
        servo, way, bag = self.name(it["servo"]), arm.points(self.meshes(on), self.table.corners[0]), f"It came in the bag with {self.name(it['servo'])}."
        page = lambda said: {"ids": [], "ways": {}, "page": said}  # noqa: E731
        points = f"It points {way}, exactly as in the picture." if way else "Turn it exactly as in the picture."
        turn = page({**wiring_words.turned(self.table.map, it["called"], it["at"]), **({"pictures": [(instructions._scene([*(m for i in (*there, *self.bowls()) for m in self.meshes(i)), *self.power["cable"]]), self.power["eye"], "")]} if self.power and "eye" in self.power else {})})
        pulled = {**self.table._unplug(len(self.table.record["joins"]), None), "more": "The arm stays where it is now. Never turn it by hand."}
        if self.power and "eye" in self.power:
            shots = [(instructions._scene([*self.power["scene"], *cable]), self.power["eye"], "") for cable in (self.power["cable"], instructions._moved(self.power["cable"], self.power["out"] * PULLED))]
            pulled.update(pictures=shots, printed=shots[-1:])
        out = page(pulled)

        def close(blocks, extra, side):
            """What is right round the shaft, seen from the side the hand comes from."""
            # Only what is close under the shaft's end, or one would look into a box that is cut open.
            planes = [(sign * axis, float(sign * axis @ arm.tip) - (7 if sign * axis @ arm.out > 0.9 else 26)) for axis in np.eye(3) for sign in (1, -1)]
            near = [cut for i in blocks for m in self.meshes(i) if (cut := _cut([m], planes))]
            return [(instructions._scene([*(m for cut in near for m in cut), *extra]), max(self.table.corners, key=lambda c: float(c @ side)), "")]

        def lay(said, more, blocks, side=1):
            return {"ids": [], "ways": {}, "tilt": False, "said": said, "more": more, "names": [it["servo"]], "then": arm.arm(), "shots": close(blocks, [*arm.arm(14 * side), *arm.arrow(3.2 if side > 0 else -3.2, side)], arm.out * side)}

        def fasten(blocks):
            return {"ids": [], "ways": {}, "tilt": False, "said": f"Fasten the arm with the smallest screw from the bag of {servo}.", "more": "It goes into the middle of the shaft. Stop as soon as it is tight.", "tools": [step_tools.PHILLIPS], "names": [it["servo"]],
                    "then": arm.screw(), "shots": close(blocks, [*arm.arm(), *arm.screw(15), *arm.arrow(4.5)], arm.out)}

        case = it.get("case")  # closed on the table first, and then it is one piece
        whole = [*case, *(i for ids, lid in case.values() for i in (*ids, lid))] if case else [on]
        if it["mates"] and not case:
            ahead = self.lying(on, [], -arm.out, f"Take {name}, the side for {servo} towards you.", [])
            ahead.append(lay(f"Lay {which} into {name}.", f"{bag} Its collar, the part with the teeth inside, looks at you.", [on], -1))
            ahead += [self.step([j], f"Put {self.name(j)} on {name}, over the arm.", -arm.out) for j in it["mates"]]
            push = self.closes(on, f"Push {name} onto the shaft of {servo}.", arm.out, True, more=points)
            return ahead, [turn, push, *([fasten([*there, on, *it["mates"]])] if arm.through else []), out]
        ahead, base = (self.packed(case), next(iter(case))) if case else ([], on)
        ahead += [self.step([j], f"Put {self.name(j)} on {name}.", arm.out) for j in it["mates"] if j not in whole]
        if arm.over:
            put = self.closes(base, f"Lay {name} over the shaft of {servo}.", arm.out, bool(case), near=True, more=points)
            return ahead, [turn, put, lay(f"Press {which} onto the shaft.", f"{bag} It lies on {name} and takes it along.", [*there, *whole]), fasten([*there, *whole]), out]
        put = self.closes(base, f"Put {name} over the arm.", arm.out, bool(case), near=True, more=points)
        return ahead, [turn, lay(f"Press {which} onto the shaft of {servo}.", f"{bag} Its sides point as in the picture.", there), fasten(there), out, put]

    def small(self, inside):
        """{a small case of its own: (what lies in it, its lid)}, on a cable away from the boards."""
        out = {}
        for i in self.blocks:
            if i in inside or not (self.bought(i) and self.device(i)):
                continue
            shells = [j for j in self.blocks if j not in inside and self.printed(j) and (self.touch(i, j) or self.inside(i, j) > 0.8)]
            # It may lie in the base alone, with its lid well above it.
            lids = [j for j in self.blocks if j not in inside and self.printed(j) and len(shells) == 1 and j != shells[0] and self.inside(i, shells[0]) > 0.8 and self.screwed(shells[0], j)]
            if len(shells + lids) == 2 and self.screwed(*shells, *lids):
                base, lid = sorted(shells + lids, key=lambda j: -float(np.prod(np.ptp(self.span(j), axis=0))))
                out.setdefault(base, ([], lid))[0].append(i)
        for base, (ids, _) in out.items():  # and what only joins wires, like a lever connector
            ids += [i for i in self.blocks if i not in inside and i not in ids and self.cable(i) and self.inside(i, base) > 0.8]
        return out

    def packed(self, small):
        """The steps that shut such a sensor in, while it all lies on the table: once it is in the freezer nobody reaches its screws."""
        steps = []
        for base, (ids, lid) in small.items():
            self.ends |= {base, lid}
            axis = int(np.argmin(np.ptp(self.span(ids[0]), axis=0)))
            way = np.eye(3)[axis] * (float(np.sign((self.span(lid) - self.span(base)).mean(axis=0)[axis])) or 1.0)
            steps += [*self.lying(base, ids, way, f"Take {self.name(base)}, its open side towards you.", steps), self.step([lid], f"Close it with {self.name(lid)}.", way)]
        return steps

    def box(self):
        """(the steps that shut the boards in, everything that is part of the box), or None."""
        through = next((i for i, b in self.blocks.items() if self.table.through in b["leaves"]), None)
        if self.boards is None or self.boards == through:
            return None
        middle = self.span(self.boards).mean(axis=0)
        # The boards can stand a little off what holds them.
        line = [self.boards, *(i for i in self.blocks if i not in self.turns and self.printed(i) and _round(self.meshes(i), middle))]
        mine = set(line)
        for i in line:
            # A tab that is taped to somebody's lid is no part of the box, however close it comes to it.
            more = [j for j in self.blocks if j not in mine | self.turns and self.printed(j) and (self.touch(i, j) and not any(self.stuck(j, t) for t in self.things) or self.screwed(i, j))]
            mine |= set(more)
            line += more
        around = [i for i in line if i != self.boards and _round(self.meshes(i), middle)]
        around = [i for i in around if not any(self.inside(i, j) > 0.95 for j in around if j != i)]  # a cradle in the box is not the box
        through = through if through in mine else None
        # The piece with the cables' hole holds the boards only when no other does, and most boxes open across the flat side of the boards.
        flat = [int(axis) for axis in np.argsort(np.ptp(self.span(self.boards), axis=0), kind="stable")]
        found = [it for hold in sorted(around, key=lambda i: i == through) for axis in flat if (it := self.opens(hold, axis, line, through, middle))]
        if not found:
            return None
        hold, shuts, way = next((it for it in found if not self.blocked(it[1][0], it[0], it[2], 0.3)), found[0])
        through = None if through == hold else through
        self.ends |= {hold, *shuts, through}
        many = len({join["pairs"][0][0][0] for join in self.table.record["joins"] if join["kind"] == "wire" and join.get("through_piece") == self.table.through})
        cables = "the cable" if many < 2 else "both cables" if many == 2 else "all cables"
        out = {} if through is None or through in shuts else {"more": f"First put {cables} out through the opening in {self.name(hold)}, with all that hangs on {'it' if many < 2 else 'them'}."}
        ends = [hold, *shuts, *([through] if through and through not in shuts else [])]
        near = _span([m for i in (self.boards, *ends) for m in self.meshes(i)])
        hang = {f"{i} hangs": cut for i in self.blocks if through and self.cable(i) and (cut := _near(self.meshes(i), near, 30))}
        # What else lies in the box has to be in it before it closes, also what looks out of it and only comes in from the open side.
        low, high = near
        tucked = [i for i in self.blocks if i not in line and self.bought(i) and (self.span(i)[0] > low - 1).all() and (self.span(i)[1] < high + 1).all()]
        behind = [i for i in self.blocks if i not in (self.boards, *ends, *tucked, *self.turns) and (self.printed(i) or self.bought(i)) and (self.inside(i, hold) > 0.5 and self.blocked(i, hold, -way) or i in line and self.inside(i, None, near) > 0.9)]
        # What the closed box lets out nowhere is in it too, like a motor with only its shaft outside.
        ways, shell = [sign * axis for axis in np.eye(3) for sign in (1, -1)], [i for i in line if i != self.boards]
        behind += [i for i in self.blocks if i not in (self.boards, *ends, *tucked, *behind, *self.turns) and self.bought(i) and self.inside(i, None, near) > 0.3 and all(any(self.blocked(i, j, to) for j in shell) for to in ways)]
        # Each half gets what is screwed to it while it lies open: once the box is closed nobody reaches those screws.
        halves = self.halves(ends, [self.boards, *tucked, *behind])
        side = {half: way if half == hold or half not in shuts else -way for half in ends}  # where each lies open
        # One in the middle of a stack carries things on the side away from the boards, like motors on the lid of their box.
        side.update({half: way for half, ids in halves.items() if ids and all(np.array_equal(side[half], -way) and self.blocked(i, half, -way, 0.3) and not self.blocked(i, half, way, 0.3) for i in [i for i in ids if self.bought(i)] or ids)})
        units = self.units(halves, side)
        deep = lambda i, out: float(self.span(i).mean(axis=0) @ out)  # noqa: E731
        for half, ids in halves.items():
            # The boards first where they can, and then the deepest.
            halves[half] = self.free(sorted(ids, key=lambda i: (half == hold and i != self.boards, deep(i, side[half]) if behind or half != hold else 0)), side[half])
        steps, last, brings = [], None, {}
        for i, (on, from_) in units.items():
            steps += self.lying(i, on, from_, f"Take {self.name(i)}.", steps)
        for half in [i for i in ends if i != hold and halves[i]] + [hold]:
            more = {"more": f"The wires go over to {self.name(last)}, so keep the two close together."} if last and half == hold else {}
            steps += self.lying(half, halves[half], side[half], f"Take {self.name(half)}, {f'the side for {self.name(halves[half][0])}' if half in shuts and side[half] is way else 'its open side' if half == hold else 'its inner side'} towards you.", steps, units, shown=half in shuts and side[half] is way, **more)
            if half != hold:
                brings[half] = half
                # A key or a window has no wires, so nothing goes over to a half that holds only those.
                if any(j == self.boards or self.device(j) for i in halves[half] for j in (i, *units.get(i, ((), None))[0])):
                    last = half
        boards = next(step for step in steps if self.boards in step["ids"])
        boards["looks"] = hang if through not in shuts else {}
        if self.boards in halves[hold]:
            boards.update({"more": " ".join(filter(None, [boards.get("more"), out["more"]]))} if out else {})
        self.port(shuts, [i for i in line if i != self.boards], [i for i in (*tucked, *behind) if i not in line], way, near)
        self.table.lies = [it for it in self.table.lies if (it.points[0] > near[0] - 2).all() and (it.points[0] < near[1] + 2).all()]
        within = {self.table.devices[p] for i in {i for step in steps for i in step["ids"]} for p in self.blocks[i]["leaves"] if p in self.table.devices}
        self.table.lies = [it for it in self.table.lies if not (it.leaves and within.issuperset(it.ends))]
        several = len(self.blocks[self.boards]["leaves"]) > 1
        on_it = any(n not in self.table.map.cords and n not in self.table.late() for n in range(1, len(self.table.record["joins"]) + 1))
        kept = f"{'Their' if several else 'Its'} wires stay on." if not hang and through is None and on_it else ""
        port = f"The end with its USB socket goes to the opening for the plug." if self.power and self.power["inside"] is None else ""
        if words := " ".join(filter(None, [boards.get("more", ""), port if not several and self.boards in halves[hold] else "", kept])):
            boards["more"] = words
        # A look straight in, to hold beside the real one, where the wires lie on the open side.
        inside = {self.table.devices[p] for i in halves[hold] for p in self.blocks[i]["leaves"] if p in self.table.devices}
        # With the first bit of those that go out, up to the opening. Through a lid they come in with it.
        lies = [it for it in self.table.lies if inside.issuperset(it.ends) or it.leaves and through not in shuts and inside & set(it.ends)]
        if lies and np.mean([float(it.points.mean(axis=0) @ way) for it in lies]) > float(self.span(self.boards).mean(axis=0) @ way):
            from . import instructions

            seen = [m for i in (hold, *halves[hold]) for m in [*self.meshes(i), *(face for p in self.blocks[i]["leaves"] for face in self.table.faces.get(p, ()))]]
            # Those to a thing on the other half too, with that thing where it comes to sit.
            over = [it for it in self.table.lies if not it.leaves and inside & set(it.ends) and not inside.issuperset(it.ends)]
            far = set().union(*(set(it.ends) - inside for it in over))
            seen += [m for i, block in self.blocks.items() if i not in halves[hold] for p, leaf in block["leaves"].items() if self.table.devices.get(p) in far for m in leaf["meshes"]]
            lies = [*lies, *over]
            lean = np.array([0, -0.3, 0]) if abs(way[2]) > 0.5 else UP * 0.25  # not quite straight, so that the box still looks like one
            steps.append({"ids": [], "ways": {}, "page": {"text": "Lay the wires as in the picture.", "more": "Whatever is too long goes in a loop beside the boards. No wire may lie on the rim.",
                          "pictures": [(instructions._scene([*seen, *(it.tube for it in lies)]), tuple(way + lean), "")]}, "out": any(it.leaves for it in lies)})
        steps += self.open_try({i for step in steps for i in step["ids"]}, way)
        self.table.lid = self.name(shuts[0]) if shuts else None
        for n, i in enumerate(shuts):
            if self.power and self.power["inside"] == i:
                steps.append({"ids": [], "ways": {}, "tilt": False, "said": f"Push the USB cable through {self.name(i)} and plug it into {self.power['board']}.", "more": "Its other end stays unplugged for now.",
                              "names": [i], "shots": [(self.table.drawn(self.power["n"]), None, "")]})
            how = {"more": f"Pull {cables} gently through the hole while you close it. No wire may sit under the rim."} if i == through else {"more": "No wire may sit under the rim."} if n == 0 else {}
            if i == through and not hang:
                how["looks"] = self.hanging(through, way)
            if self.power and self.power["inside"] == i and self.power["cable"]:
                how["looks"] = {**how.get("looks", {}), "usb": self.power["cable"]}
            steps.append(self.closes(i, f"Close it with {self.name(i)}." if n == 0 else f"Put {self.name(i)} on {self.name(shuts[n - 1])}.", way, i in brings, **how))
        if through and through not in shuts:
            i, how = through, {"more": f"{cables[:1].upper()}{cables[1:]} come{'s' if many < 2 else ''} out through the {'gap' if many < 2 else 'gaps'} at {'its edge' if many < 2 else 'its edges'}. No wire may sit under the rim."}
            if self.boards not in halves[hold]:
                how["more"] = f"{out['more']} {how['more']}"
            steps.append(self.closes(i, f"Put {self.name(i)} on {self.name(hold)}, over the opening.", -way, i in brings, **how))
        self.boxed = None if through in halves and through != hold else hold, {i for half in halves if half != hold for i in halves[half]}, {i for step in steps for i in step["ids"]}
        return steps, {i for step in steps for i in step["ids"]}

    def open_try(self, there, way):
        """The steps that try it while the box is open, or none: a pump needs its glass first, a servo its arm, and what
        goes to a door or into a pot its place."""
        record = self.table.record
        outside = any("piece" in device and not any(device["piece"] in self.blocks[i]["leaves"] for i in there) for device in record["devices"].values())
        if not record["programs"] or not self.table.map.cords or outside or any("submersible" in device["name"].lower() or "piece" in device and SERVO.search(device["name"]) for device in record["devices"].values()):
            return []
        cable = self.power["cable"] if self.power and self.power["inside"] is None else []
        unplug = {**self.table._unplug(len(record["joins"]), None), "more": "It works, so now the box can be closed."}
        seen = {"ids": [], "ways": {}, "from": way, "only": cable, "board": self.meshes(self.boards)[0][1]}
        if not cable:
            return [{**seen, "page": wiring_words.early(self.table.map)}, {"ids": [], "ways": {}, "page": unplug}]
        # The same box in both, and only the plug moves.
        return [{**seen, "page": wiring_words.early(self.table.map)}, {**seen, "page": {k: v for k, v in unplug.items() if k not in ("pictures", "printed")}, "pulls": self.power["out"] * PULLED}]

    def clear(self, steps):
        """The same steps, with what is beside the box coming from where it really gets to its place: a wheel goes onto its shaft
        from the side, however free it is above it."""
        there, aside = [], {}
        for step in steps or ():
            if "apart" in step:
                aside[step["apart"]], there = there, []
            if "brings" in step:
                there += aside.pop(step["brings"][0], [])
            for i in step["ids"]:
                before = [j for j in there if j not in step["ids"]]
                shut = lambda way, i=i, before=before: any(self.blocked(i, j, way) for j in before)
                if i in self.beside and i in step["ways"] and shut(step["ways"][i]):
                    (low, high), (its_low, its_high) = _span([m for j in before for m in self.meshes(j)]), self.span(i)
                    far = lambda way, low=low, high=high, its_low=its_low, its_high=its_high: float(np.where(way > 0, high - its_low, its_high - low) @ np.abs(way))
                    sides = sorted((sign * axis for axis in np.eye(3)[:2] for sign in (1, -1)), key=far)
                    step["ways"][i] = next((way for way in (UP, *sides, -UP) if not shut(way)), step["ways"][i])
            there += step["ids"]
        return steps

    def lay(self, steps, hold, brought, box):
        """The wires while the box fills: one hangs from its thing until the other end is in too, and then it lies in its place.
        One that goes out through `hold`, from a thing that is `brought` on another piece, waits until the two are together. One that
        leaves the `box` lies in its place once that much of it is there, and one to a thing that comes later, like the eyes of a head, waits for that."""
        from .wiring_steps import wire

        home = {self.table.devices[p]: i for step in steps for i in step["ids"] for p in self.blocks[i]["leaves"] if p in self.table.devices}
        groups = {}
        for it in self.table.lies:
            groups.setdefault(frozenset(it.ends), []).append(it)
        on, loose = {}, {}  # {the key of a wire whose other end is still free: [(it, from its first end, its way, what it lies on)]}
        there, aside, waits = set(), {}, {ends: {home[d] for d in ends if d in home and (home[d] in box or not any(it.leaves for it in its))} for ends, its in groups.items()}
        # What comes after the box hangs on its cable all the while, so that comes out before the box closes and is led along.
        late = {ends: next(iter(blocks - box)) for ends, blocks in waits.items() if blocks - box and blocks & box}
        self.late, led = {id(it) for ends in late for it in groups[ends]}, False
        for ends, blocks in waits.items():
            if hold is not None and blocks & brought and any(it.leaves for it in groups[ends]):
                blocks.add(hold)
        for step in steps:
            if "board" in step:  # it is tried with the other half beside it
                other = set().union(*aside.values())
                over = [ends for ends, blocks in waits.items() if blocks <= there | other]
                step["hides"] = [f"{'-'.join(sorted(ends))} from {i}" for ends in over for i in waits[ends]]
                step["between"] = lambda by, over=over, there=frozenset(there), comes=frozenset(other), other=other: self.spans([(it, home.get(it.ends[0]) not in other) for ends in over for it in groups[ends]], there, comes, by)
            if "apart" in step:
                aside[step["apart"]], there = there, set()
            comes = {*step["ids"], *(aside.pop(step["brings"][0]) if "brings" in step else ())}
            stood = there
            there, hang, new = there | comes, [], {}
            for ends, blocks in list(waits.items()):
                if blocks <= there:
                    del waits[ends]
                    step["then"] = [*step.get("then", []), *(it.tube for it in groups[ends])]
                    step["settles"] = [*step.get("settles", []), *(f"{'-'.join(sorted(ends))} from {i}" for i in blocks)]
                    if blocks - comes:
                        hang += [(it, home.get(it.ends[0]) in comes) for it in groups[ends]]
                    if ends not in late and (said := self.spare(ends, groups[ends], "brings" in step)) and "left over" not in (step.get("more") or "") and "Loop the" not in (step.get("more") or ""):
                        step["more"] = " ".join(filter(None, [step.get("more"), said]))
                elif step["ids"] and (i := step["ids"][0]) in blocks and i != hold:
                    new[f"{'-'.join(sorted(ends))} from {i}"] = [(it, home.get(it.ends[0]) == i) for it in groups[ends]]
                    on[f"{'-'.join(sorted(ends))} from {i}"] = i
                    if ends in late and (said := self.spare(ends, groups[ends], False)):
                        step["more"] = " ".join(filter(None, [step.get("more"), said]))
            if hang:
                step["between"] = lambda by, hang=hang, stood=frozenset(stood), comes=frozenset(comes): self.spans([(it, not first) for it, first in hang], stood, comes, by)
            for key in step.get("settles", ()):
                loose.pop(key, None)
            # One that lies there already is laid anew when what comes would be in it. Nobody works that out before a picture needs it.
            moved = {key: rows for key, rows in loose.items() if on[key] in there}
            # One that is led along is laid from its own way again when something comes to where that is, and never stays under it.
            for key, rows in moved.items():
                if id(rows[0][0]) in self.late and comes and self.passes(rows, comes):
                    moved[key] = [(it, first, None) for it, first, _ in rows]
                    if led and "Lead the cable" not in (step.get("more") or ""):
                        step["more"] = " ".join(filter(None, [f"Lead the cable of {self.name(late[frozenset(rows[0][0].ends)])} through its opening.", step.get("more")]))
            if not led and "under the rim" in (step.get("more") or "") and (out := [i for ends, i in late.items() if ends in waits]):
                step["more"] = " ".join([*(f"Let {self.name(i)} hang out on its cable." for i in dict.fromkeys(out)), step["more"]])
                led = True
            hung = [(key, it, first, None) for key, its in new.items() for it, first in its] + [(key, it, first, way) for key, its in moved.items() for it, first, way in its]
            for led_along in (False, True):  # apart, so the others needn't be laid anew with it
                rows = [row for row in hung if (id(row[1]) in self.late) is led_along]
                ways = functools.cache(lambda rows=rows, there=frozenset(there): self.lies_loose([row[1:] for row in rows], there))
                for key in dict.fromkeys(key for key, *_ in rows):
                    loose[key] = [(it, first, lambda n=n, ways=ways: ways()[n]) for n, (mine, it, first, _) in enumerate(rows) if mine == key]
                    tubes = [wire(way, it.color, it.points[0 if first else -1], it.r) for it, first, way in loose[key]]
                    if key in new:
                        step["looks"] = {**step.get("looks", {}), key: tubes}
                    else:
                        step["settles"], step["rests"] = [*step.get("settles", []), key], {**step.get("rests", {}), key: tubes}

    def passes(self, rows, ids):
        """Do these wires run through where these are?"""
        low, high = _span([m for i in ids for m in self.meshes(i)])
        return any(((it.points > low) & (it.points < high)).all(axis=1).any() for it, *_ in rows)

    def solids(self, ids):
        """What these are together, to lay a wire on, with the screws and the tape that hold them."""
        import manifold3d

        there = {p for i in ids for p in self.blocks[i]["leaves"]}
        holds = [("holds", n) for n, item in enumerate(self.joins) if item["through"] and there.issuperset(item["through"])]
        for key in holds:
            if key not in self.solid:
                item = self.joins[key[1]]
                self.solid[key] = _closed(item.get("meshes") or [item["mesh"]])
        return manifold3d.Manifold.batch_boolean([one for one in (*(self.whole(i) for i in sorted(ids)), *(self.solid[key] for key in holds)) if one is not None], manifold3d.OpType.Add)

    def lies_loose(self, rows, ids):
        """[the way of each wire whose other end is still free, or None] on what is there: it falls from its contact to the middle, and lies
        there. One that has a way already keeps it, or starts from that when something is in it now."""
        rows = [(it, first, way and way()) for it, first, way in rows]
        (low, high), ways, solid = _span([m for i in ids for m in self.meshes(i)]), [], self.solids(ids)
        if all(way is not None and ropes.clear(way, it.r, solid) for it, _, way in rows):
            return [way for *_, way in rows]
        middle, inner = (low + high) / 2, (high - low) / 2 - 5
        for it, first, way in rows:
            points = it.points if first else it.points[::-1]
            if way is None and (it.tied or id(it) in self.late):
                way = points  # its loop is tied already, or it is led out, and only the end hangs free
            if way is None:
                long = float(np.linalg.norm(np.diff(points, axis=0), axis=1).sum())
                off, start = points[1] - points[0], points[0]
                off, over = off / np.linalg.norm(off), (middle - start) * (1, 1, 0)
                over = over / max(np.linalg.norm(over), 1e-6)
                # Laid out as flat as there is room for, towards the middle if it can be, so it comes down in one long bend.
                for by, to in ((by, to) for to in (0.15, 0.5, 1.2, 4) for by in np.radians((0, 35, -35, 75, -75))):
                    way = self.laid_out(start, off, np.array([over[0] * np.cos(by) - over[1] * np.sin(by), over[0] * np.sin(by) + over[1] * np.cos(by)]), to, long, middle, inner)
                    if (ropes.tube(way[2::4], 1.0) ^ solid).is_empty():
                        break
            ways.append(way)
        # Nothing holds it, so a hand lays it inside, off the rim.
        lay = lambda some, those: ropes.lie(some, [(2, 0)] * len(some), solid, [rows[n][0].r for n in those], floor=float(low[2]), inside=(middle, inner), tied=[_tied(*rows[n][:2]) for n in those])  # noqa: E731
        found = lay(ways, range(len(ways)))
        # Where something is over it now, it comes out by the way it has in the finished thing, which is free.
        if shut := [n for n, way in enumerate(found) if way is None]:
            for n, way in zip(shut, lay([np.array(rows[n][0].points if rows[n][1] else rows[n][0].points[::-1]) for n in shut], shut)):
                found[n] = way
        return found

    def laid_out(self, start, off, ahead, rise, long, middle, inner):
        """A loose wire as a hand lays it before it lets go: off its contact, over the things to one side, and round before the rim."""
        way, turn = [start, start + off * 1.5, start + off * 3, start + off * 4.5], np.radians(17)
        for _ in range(int(max(long - 4.5, 12) / ropes.STEP)):
            for sign in (0, 1, 1, 1):
                ahead = np.array([ahead[0] * np.cos(turn * sign) - ahead[1] * np.sin(turn * sign), ahead[0] * np.sin(turn * sign) + ahead[1] * np.cos(turn * sign)])
                there = way[-1][:2] + ahead * 12  # as far as it needs to turn back
                if (np.abs(there - middle[:2]) < inner[:2]).all() or not (np.abs(way[-1][:2] - middle[:2]) < inner[:2]).all():
                    break
            way.append(way[-1] + np.array([*ahead, rise]) / np.hypot(1, rise) * ropes.STEP)
        return np.array(way)

    def spans(self, rows, stood, comes, by):
        """The wires between what stands there and what is in the hand, this far `by` from its place."""
        from .wiring_steps import wire

        ways = functools.cache(lambda: self.spanned(rows, stood, comes, np.asarray(by, dtype=float)))
        return [wire(lambda n=n: ways()[n], it.color, it.points[0 if first else -1], it.r) for n, (it, first) in enumerate(rows)]

    def spanned(self, rows, stood, comes, by):
        """[the points of each of those, or None for one that is too short for it or can't be there]."""
        solid, up, out, ways, long = self.solids(stood) + self.solids(comes).translate(tuple(map(float, by))), by / np.linalg.norm(by), [None] * len(rows), {}, []
        under = min(float((np.asarray(mesh.vertices) @ up).min()) for i in comes for _, mesh in self.meshes(i))
        for n, (it, first) in enumerate(rows):
            way = it.points if first else it.points[::-1]
            far = float(np.linalg.norm(np.diff(way, axis=0), axis=1).sum()) + SLACK
            # What lies on the piece in the hand is lifted with it, and what is below it stays.
            way = way + by * np.clip((way @ up - under) / 3 + 0.5, 0, 1)[:, None]
            if np.linalg.norm(way[-1] - way[0]) < far * 0.95:
                ways[n] = way
                long.append(max(far - SLACK, float(np.linalg.norm(np.diff(way, axis=0), axis=1).sum())))
        for n, way in zip(ways, ropes.lie(list(ways.values()), [(2, 2)] * len(ways), solid, [rows[n][0].r for n in ways], long=long, tied=[_tied(*rows[n]) for n in ways]) if ways else ()):
            out[n] = way
        return out

    def spare(self, ends, wires, closing):
        """What to do with the rest of the cable between these two, or nothing when it is no longer than its way."""
        spare = max(it.spare for it in wires)
        if not spare:
            return "Loop the spare cable beside the board." if any("arm" in self.table.record["devices"][d] for d in ends) else ""
        cm = max(5, round(spare / 50) * 5)
        much = f"About {cm} cm ({round(cm / 2.54)} inches) of cable is left over"
        return f"{much}: lay it flat in a loop where there is room." if wires[0].loop and not closing else f"{much}. Loop it beside the board."

    def opens(self, hold, axis, line, through, middle):
        """(the piece that holds the boards, what closes it, the way they come off) along one axis, or None when nothing closes it there."""
        others = [i for i in line if i not in (self.boards, hold)]
        side = {i: self.side(i, hold, middle, axis) for i in others}
        way = np.zeros(3)
        way[axis] = self.open(hold, axis) or (side[through] if through in side else max(side.values(), key=list(side.values()).count, default=1.0))
        shuts = sorted((i for i in others if side[i] == way[axis]), key=lambda i: abs((self.span(i).mean(axis=0) - middle)[axis]))
        # A bar that is screwed to the lid from inside closes nothing.
        shuts = [i for n, i in enumerate(shuts) if self.screwed(i, hold) or i == through or not any(self.screwed(i, j) and self.inner(i, hold, j, axis) for j in shuts[n + 1:])]
        # Nor does something small that nothing screws on, like the pin that a finger presses.
        wide = lambda i: np.delete(np.ptp(self.span(i), axis=0), axis)  # noqa: E731
        shuts = [i for i in shuts if i == through or (wide(i) > 0.4 * wide(hold)).any() or any(self.screwed(i, j) for j in (hold, *others) if j != i)]
        return (hold, shuts, way) if shuts else None

    def lying(self, i, on, way, said, before, units=(), shown=False, **more):
        """The steps that put things on a piece while it lies open on the table, apart from what these steps have there already.
        `shown`: the words name the side of the first of them."""
        apart = next((step["ids"][0] for step in reversed(before) if "takes" in step), None)
        first = self.held(on[0], i, way) if shown and on else None
        up = way if first is None else first["way"]
        steps = [self.step([i], said, up, takes=True, **more, **({} if apart is None else {"apart": apart}))]
        eyes = {}
        for j in on:
            what = "the boards" if j == self.boards and len(self.blocks[j]["leaves"]) > 1 else self.name(j)
            # What sits on a bought thing, like a Pico on its screw board, goes there.
            under = next((k for k in on[:on.index(j)] if j == self.boards and self.bought(k) and self.touch(j, k)), i)
            found = self.held(j, i, way) if under == i else None
            from_ = way if found is None else found["way"]
            eye = eyes.setdefault(tuple(from_), seat.Eye(self.meshes(i), from_))
            eye.spots.append(self.meshes(j))
            step = {**self.closes(j, f"Put {what} {'into' if under == i and self.inside(j, i) > 0.5 else 'on'} {self.name(under)}.", from_, j in units), "from": from_, "eye": eye}
            if found:
                by = found["by"]
                if held := seat.words(found, what.endswith("s"), by and self.name(by), by in self.ends):
                    step["more"] = held
            if from_ @ up < -0.5:
                step["more"] = " ".join(filter(None, [f"Turn {self.name(i)} over first.", step.get("more")]))
            up = from_
            front = self.table.record["devices"].get(self.device(j), {}).get("front")
            if front and what.endswith(" lights"):  # from behind they are a plain board
                step["more"] = " ".join(filter(None, [step.get("more"), seat.facing(front, from_)]))
                step["shines"] = front
            steps.append(step)
        return steps

    def held(self, j, i, way):
        """What holds this in the piece it goes into, from `seat.held`, or None when a screw or tape does, or its shape doesn't say."""
        fast = any(self.holds(item, j) and item.get("fastens", True) for item in self.joins) or any(leaf.get("glued") for leaf in self.blocks[j]["leaves"].values())
        # What closes the box is on before anything that goes over it, so when both keep it in, that one is named.
        others = sorted((q for q in self.blocks if q != j and not self.cable(q) and not self.blocks[q]["thing"]), key=lambda q: q == i or q not in self.ends)
        solids = [None] if fast else [self.whole(q) for q in (j, *others)]
        if any(solid is None for solid in solids):
            return None
        found = seat.held(solids[0], self.whole(i), solids[1:], way)
        # Only a board has to be held: a connector hangs on its wires, and a mounting strip sticks by itself.
        return {**found, "by": None if found["by"] is None else others[found["by"]], "loose": found["loose"] and self.device(j) is not None and not self.cable(j)}

    def whole(self, i):
        if i not in self.solid:
            self.solid[i] = _closed(self.meshes(i))
        return self.solid[i]

    def closes(self, i, said, way, brings, **more):
        """The step that puts a piece of the box to the rest, with all that was put on it while it lay open."""
        return {**self.step([], said, **more), "names": [i], "brings": (i, way)} if brings else self.step([i], said, way, **more)

    def side(self, i, hold, middle, axis):
        """1.0 or -1.0: on which side of the boards a piece is, or of what holds them when it reaches round them too."""
        low, high = self.span(i)
        other = self.span(hold).mean(axis=0) if low[axis] < middle[axis] < high[axis] else middle
        return float(np.sign(((low + high) / 2 - other)[axis])) or 1.0

    def inner(self, i, hold, shut, axis):
        """Does this piece lie between these two?"""
        low, high = _span([*self.meshes(hold), *self.meshes(shut)])
        return self.inside(i, None, (low, high)) > 0.9 and np.ptp(self.span(i)[:, axis]) < np.ptp([low[axis], high[axis]]) * 0.9

    def halves(self, ends, loose):
        """{each piece of the box: what goes on it}: what it is screwed to, also over a bar between them, and else what
        touches it. The first gets the rest."""
        of, more = {end: end for end in ends}, True
        while more := {i: of[j] for i in loose if i not in of for j in of if self.screwed(i, j)}:
            of.update(more)
        of.update({i: ends[0] for i in loose if i not in of and self.touch(i, ends[0])})
        # A printed piece that sits in another piece of the box goes in there, however close it comes to a board.
        of.update({i: on for i in loose if i not in of and self.printed(i) and (on := next((end for end in ends[1:] if self.sits(i, end)), None)) is not None})
        while more := {i: ends[0] if ends[0] in on else on[0] for i in loose if i not in of and (on := [of[j] for j in of if self.touch(i, j)])}:
            of.update(more)
        return {end: [i for i in loose if of.get(i, ends[0]) == end] for end in ends}

    def units(self, halves, side):
        """{a piece: (what is screwed to it before it goes into its half, the side that comes from)}, because no screwdriver gets there later. Takes those out of `halves`."""
        from .instructions import _shut_off

        out = {}
        for half, ids in halves.items():
            for i in [i for i in ids if self.bought(i)]:
                on = next(((j, -item["way"]) for j in ids if self.printed(j) for item in self.joins if self.holds(item, i) and self.holds(item, j) and not self.holds(item, half)
                           and (item["way"] @ side[half] > 0.5 or _shut_off(item, self.meshes(half)))), None)
                if on is not None:
                    out.setdefault(on[0], ([], on[1]))[0].append(i)
                    ids.remove(i)
        return out

    def holds(self, item, i):
        return any(p in self.blocks[i]["leaves"] for p in item["through"])

    def free(self, ids, out):
        """These in an order in which each gets to its place from this side, and a screwdriver to its screws."""
        from .instructions import _shut_off

        def later(i, j):
            """Does j have to wait for i?"""
            screws = [item for item in self.joins if self.holds(item, i)]
            return self.blocked(i, j, out) or any(_shut_off(item, self.meshes(j)) for item in screws)

        done = []
        while ids:
            i = next((i for i in ids if not any(later(j, i) for j in ids if j != i)), ids[0])
            ids = [j for j in ids if j != i]
            done.append(i)
        return done

    def port(self, shuts, case, within, way, near):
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
        scene = [m for i in (self.boards, *case, *within) for m in self.meshes(i)]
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
            self.power = {**said, "inside": lid, "cable": cable, "shot": (instructions._scene(scene), max(self.table.corners, key=lambda c: float(c @ way)))}
            return
        found = self.reached(board, case)
        if found is None:
            return
        at, out = found
        wall = np.where(out > 0, near[1], near[0])
        at = np.where(out != 0, wall, at) + out * 9
        flat = np.eye(3)[int(np.argmin(np.ptp(_span(board), axis=0)))]
        # A hollow stand that the plug goes into would hide it.
        seen = [i for i in case if not ((self.span(i)[0] < at + out * 14).all() and (at + out * 14 < self.span(i)[1]).all())]
        scene = [m for i in (self.boards, *seen, *within, *self.turns, *self.bowls()) for m in self.meshes(i)]
        scene += [m for it in self.arms.values() for m in [*it["arm"].arm(), *(it["arm"].screw() if it["arm"].through else [])]]
        eye = max(self.table.corners, key=lambda c: (float(c @ out) > 0.3, abs(way[2]) < 0.5 or c[2] > 0, float(c @ -way)))
        self.power = {**said, "inside": None, "at": at, "out": out, "eye": eye, "scene": scene, "shot": (instructions._scene([*scene, *_usb(at, out, flat)]), eye),
                      "cable": _usb(at - out * 9, out, flat)}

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
        far = max([80, *(float(np.ptp(np.reshape(solid.bounding_box(), (2, 3)), axis=0).max()) for solid in solids)])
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
        said = f"Lead {'the cable' if len(far) == 1 else 'both cables' if len(far) == 2 else 'all cables'} out through the opening first."
        shown = next((step["page"] for step in steps if step.get("out")), None)  # said where one sees it
        if shown:
            shown["more"] = f"{said} {shown['more']}"
        for step in steps:
            if step.get("said", "").startswith("Close it"):
                step["more"] = step.get("more", "") if shown else f"{said} {step.get('more', '')}".strip()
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
        return any(self.holds(item, i) and self.holds(item, j) for item in self.joins)

    def open(self, hold, axis):
        """1.0 or -1.0, the way the boards come out of the piece that holds them, or None when both or neither will do."""
        from .instructions import _in_the_way

        up, down = _in_the_way({i: self.blocks[i] for i in (self.boards, hold)}, [np.eye(3)[axis]])
        caught = up[self.boards, hold], down[self.boards, hold]
        return None if min(caught) > 0.01 or max(caught) < 0.02 else 1.0 if caught[0] < caught[1] else -1.0

    def blocked(self, i, j, way, much=0.02):
        """Does j stand in i's way when it moves this way, with more than this share of it?"""
        from .instructions import _in_the_way

        key = i, j, tuple(way)
        if key not in self.kept:
            two = {k: self.blocks[k] for k in (i, j)}
            self.kept[key] = _in_the_way(two, [way])[0][i, j]
        return self.kept[key] > much

    # ---- what stands round it

    def carried(self, inside):
        """The steps that bring a box to its place which doesn't stand beside it: it is clipped onto a desk, hangs on a
        door or sits on a shelf. None of them when it stands on its own."""
        inside = [i for i in self.blocks if i in inside and i != self.boards]
        low = min(float(self.span(i)[0][2]) for i in inside)
        # What stands on a piece, also on one that comes later like the tray of a scale, is nothing to clip the box to.
        carries = self.standing([i for i, b in self.blocks.items() if not b["thing"] and self.printed(i)])
        tops = {t: self.span(t) for t in self.things if t not in carries and not MAGNET.search(self.things[t]["name"]) and not re.search(r"\b(saucer|tray)\b", self.things[t]["name"], re.I) and not WATER.search(self.things[t]["name"])}
        tops = {t: span for t, span in tops.items() if np.linalg.norm(np.ptp(span, axis=0)) > self.big / 2}  # nobody stands a box on its own cable
        on = any(abs(low - float(h[2])) < 1 for _, h in tops.values())  # a desk can be drawn as thin as a sheet
        taped = [(i, t) for i in inside for t in tops if self.stuck(i, t)]
        if not tops or not taped and not on and abs(low - min(float(l[2]) for l, _ in tops.values())) < 3:
            return []
        # A clip can be a piece of its own that tape or a screw holds to the box.
        clips = [i for i in self.blocks if i not in inside and self.printed(i) and any(self.touch(i, t) for t in tops) and not any(self.stuck(i, t) for t in tops) and any(_gap(_closed(self.meshes(i)), _closed(self.meshes(j)), self.meshes(i), self.meshes(j)) < TAPED for j in inside)]
        # What it stands on says more than what it only touches, like the jar beside it.
        pairs = sorted(((i, t) for i in (*clips, *inside) for t in tops), key=lambda it: abs(float(self.span(it[0])[0][2] - tops[it[1]][1][2])) > 2)
        held = next(iter(taped), None) or next((pair for pair in pairs if self.touch(*pair)), None)
        if held is None:
            return []
        (i, t), what = held, "the box"
        self.on = t
        name, (l, h), (tl, th) = self.name(t), self.span(i), tops[t]
        if self.inside(t, i) > 0.8:
            said = f"Put {name} into {self.name(i)}."  # a bowl in its cradle
        elif taped:
            said = f"Stick {what} on {name}."
        elif self.device(i) and EARTH.search(self.things[t]["name"]):  # its own sensor is what it stands on
            said = f"Push {self.name(i)} into {name}."
        elif l[2] < tl[2] - 1 and h[2] > th[2] + 1:
            said = f"Clip {what} onto the edge of {name}."
        elif l[2] < th[2] - 2:
            said = f"Hang {what} on {f'the rim of {name}' if re.search(r'\bpot\b', name) else name}."
        else:
            said = f"Put {what} on {name}."
        listed = lambda t: {"uses": [self.things[t]["label"]]} if "label" in self.things[t] else {}  # noqa: E731, its name on the list of what to get
        # What stands in the box goes in on the table, wherever the box goes then.
        bowls = [(o, k) for o, k in self.bowls().items() if o in tops and o != t]
        ways = [UP, *(sign * axis for axis in np.eye(3) for sign in (-1, 1))]
        steps = [self.step([], f"Put {self.name(o)} into {self.name(k)}.", also=list(self.things[o]["meshes"]), bowl=True, **listed(o)) for o, k in bowls]
        steps += [self.step([c], f"Fasten {self.name(c)} to the box.", next((way for way in ways if not any(self.blocked(c, j, way) for j in inside)), UP), near=True) for c in clips[:1]]
        return [*steps, {"ids": [], "ways": {}, "tilt": False, "said": said, "lands": True, "also": self.show(self.with_it(t)), **listed(t), **({"back": [m for j in inside for m in self.meshes(j)]} if taped else {})}]

    def show(self, things):
        """What these look like, for the step that brings them into the picture: only the ones that aren't in it yet."""
        new = [t for t in dict.fromkeys(things) if t not in self.seen]
        self.seen.update(new)
        return [m for t in new for m in self.things[t]["meshes"]]

    def magnetic(self, i):
        return bool(self.device(i)) and board_bench.magnetic(self.table.record["devices"][self.device(i)]["name"])

    def nowhere(self, inside):
        """Tape with only one side on something: the design doesn't show what the thing goes on, and nobody can say it."""
        from .instructions import TAPE

        for item in self.joins:
            if TAPE.search(item["name"]) and sum(self.sticks(item, i) for i in (*self.things, *(i for i, b in self.blocks.items() if not b["thing"]))) < 2:
                i = next((i for i in self.blocks if self.holds(item, i)), None)
                low, high = _span(item.get("meshes") or [item["mesh"]])
                around = None if i is None else _span([m for j in inside for m in self.meshes(j)]) if i in inside else self.span(i)
                if around is not None and ((low > around[0] + 0.5) & (high < around[1] - 0.5)).all():
                    item["fastens"] = False  # it lies in the box, for something there
                    continue
                item["nowhere"] = True
                self.table.nowhere.append("the box" if i is None or i in inside else self.name(i))

    def with_it(self, t):
        """What this stands with, like the lid on its jar. Nobody hears of that as a step, and it is in the picture."""
        place = next((p for p in self.places() if t in p), [t])
        return [t, *(o for o in place if o != t and o not in self.bowls() and not WATER.search(self.things[o]["name"]))]

    def standing(self, box):
        """{somebody's own thing that stands on a piece of the box, like a jar on its foot: that piece}. The box is under it, and never on it."""
        from .instructions import PLACES

        out, down = {}, (0.0, 0.0, -TOUCH)
        for t in self.things:
            low = float(self.span(t)[0][2])
            if PLACES.search(self.things[t]["name"].lower()) or t in self.bowls() or MAGNET.search(self.things[t]["name"]) or np.linalg.norm(np.ptp(self.span(t), axis=0)) < self.big / 2 or (whole := self.whole(t)) is None:
                continue
            for i in box:
                if self.printed(i) and low > self.span(i)[0][2] + 0.5 and self.touch(i, t) and (under := self.whole(i)) and (whole.translate(down) ^ under).volume() > (whole ^ under).volume() + 100:
                    out[t] = i
        return out

    def on_the_box(self, rest, shut):
        """The steps for what is taped to the outside of the box itself, like a door switch beside the lid of a jar."""
        from .instructions import TAPE

        steps = []
        for i in rest:
            if self.device(i) and not self.cable(i) and any(TAPE.search(item["name"]) and self.holds(item, i) and any(self.holds(item, j) for j in shut) for item in self.joins):
                led = {"settles": [f"{i} hangs"], "then": self.led(i, [])} if i in self.cables else {}
                steps.append(self.step([i], f"Stick {self.name(i)} on the box.", near=True, back=self.meshes(i), **led))
        return steps

    def magnets(self, then):
        """The steps for the magnet of a door switch, which the design only shows: on the part that moves, beside the switch."""
        steps = []
        for i in self.blocks:
            if not self.magnetic(i):
                continue
            mine = [t for t in self.things if MAGNET.search(self.things[t]["name"])]
            t = min(mine, key=lambda t: float(np.linalg.norm((self.span(t) - self.span(i)).mean(axis=0))), default=None)
            on = [] if t is None else [o for o in (*self.things, *self.blocks) if o not in (*mine, i) and (o in self.things or self.printed(o)) and self.touch(o, t)]
            if not on:
                self.table.nowhere.append(f"the magnet of {self.name(i)}")
                continue
            on = min(on, key=lambda o: o not in self.things)
            tape = [item for item in self.joins if self.sticks(item, t) and not self.sticks(item, i)]
            by = (self.span(t) - self.span(i)).mean(axis=0)
            where = ("above" if by[2] > 0 else "below") if abs(by[2]) > max(abs(by[0]), abs(by[1])) else "beside"
            for step in then:
                if i in step["ids"] and step.get("more") == ITS_MAGNET:
                    del step["more"]
            steps.append({"ids": [], "ways": {}, "tilt": False, "said": f"{'Stick' if tape else 'Put'} the magnet on {self.name(on)}, right {where} {self.name(i)}.",
                          "more": f"It came with {self.name(i)}. When it is shut, the two are as close together as in the picture.", "names": [i], "uses": [self.things[t].get("label", f"Magnet that came with {self.name(i)}")], "also": self.show([*(self.with_it(on) if on in self.things else ()), t]), "tape": tape, **({"back": self.meshes(t)} if tape else {})})
        return steps

    def bowls(self):
        """{what stands in a printed piece, like a bowl in its cradle: that piece}."""
        from .instructions import DISH

        return {t: k for t in self.things for k in [next((i for i in self.blocks if self.printed(i) and self.inside(t, i) > 0.8), None)] if k is not None and DISH.search(self.things[t]["name"])}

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
        # A door is there already, and nobody stands it next to the box.
        names = [self.first(places[n], at, n) for n in used if self.on not in places[n] and not self.seen.intersection(places[n]) and not all(self.magnetic(i) for i in at if at[i] == n)]
        dish = next((self.name(t) for n in used for t in places[n] if re.search(r"\b(saucer|tray)\b", self.things[t]["name"], re.I)), None)
        said = "" if not names else f"Stand {names[0]} on {dish}, and {wiring_words._listed(['the box', *names[1:]])} next to it." if dish else f"Stand the box next to {wiring_words._listed(names)}."
        if carried and names:  # the box has its place already
            said = f"Stand {names[0]} on {dish}." if dish else f"Stand {wiring_words._listed(names)} next to it."
        standing = self.show(t for n in used for t in places[n] if not WATER.search(self.things[t]["name"]))
        steps = [] if not names else [{"ids": [], "ways": {}, "tilt": False, "said": said, "also": standing}]
        self.water = [m for n in used for t in places[n] if WATER.search(self.things[t]["name"]) for m in self.things[t]["meshes"]]
        there, ends = [], []
        for n in used:
            waiting = [i for i in left if at.get(i) == n]
            while waiting:
                ready = [i for i in waiting if not any(self.before(j, i) for j in waiting if j != i)] or waiting
                held = [i for i in waiting if any(self.touch(i, t) for t in [*places[n], *there])]  # nothing goes on before what it goes on
                ready = [i for i in ready if i in held] or held or ready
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
                    if self.magnetic(i):
                        more = more or ITS_MAGNET
                    steps.append(self.step([i], said, near=True, **({"more": more} if more else {}), **({"back": self.meshes(i)} if said.startswith("Stick") else {})))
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
        if standing and not names:  # it is there already, and comes into the picture with what goes on it
            steps[0]["also"] = [*steps[0].get("also", []), *standing]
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
            if self.its_own(t) or MAGNET.search(self.things[t]["name"]):
                continue
            mine = [p for p in out if any(self.touch(t, other) or self.planted(t, other) or self.planted(other, t) for other in p)]
            out = [p for p in out if p not in mine] + [[one for p in mine for one in p] + [t]]
        return sorted(out, key=lambda p: any(WET_PLACE.search(self.things[t]["name"]) for t in p))

    def its_own(self, t):
        """Is this shown thing a bit of the box's own, like the arm of its motor? Nobody stands anything on that."""
        return bool(np.linalg.norm(np.ptp(self.span(t), axis=0)) < self.big / 2 and any(self.device(i) and self.touch(t, i) for i in self.blocks))

    def planted(self, t, pot):
        """Is t the earth or the leaves in this pot? A design leaves a gap round them now and then."""
        names = self.things[t]["name"], self.things[pot]["name"]
        return bool((EARTH.search(names[0]) or LEAVES.search(names[0])) and re.search(r"\bpot\b", names[1], re.I)) and self.inside(t, pot) > 0.2

    def first(self, place, at, n):
        """"your pot" or "a drinking glass", the first time somebody hears of it: the one the pieces go to."""
        mine = [i for i, k in at.items() if k == n]
        best = max(place, key=lambda t: (not EARTH.search(self.things[t]["name"]), bool(re.search(r"\bpot\b", self.things[t]["name"], re.I)) or not LEAVES.search(self.things[t]["name"]), sum(self.touch(i, t) for i in mine), float(np.prod(np.ptp(self.span(t), axis=0)))))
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
            if self.stuck(i, t):
                return f"Stick {what} on {self.name(t)}.", ""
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


def _tied(it, first):
    """Where the tied loop of a wire is, from the end it is laid from."""
    if it.tied is None or first:
        return it.tied
    long = float(np.linalg.norm(np.diff(it.points, axis=0), axis=1).sum())
    return long - it.tied[1], long - it.tied[0]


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
    return text if text[1:2].isupper() else text[:1].lower() + text[1:]  # a USB cable, and never an uSB one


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

