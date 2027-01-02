"""The wires as steps of an assembly: everything on the table before the case, one move of the hand each, and water before the plug.

`instructions.assembly_plan` puts them in front of the steps for the case. What is wired together on the table is one
thing from then on, which goes into the piece that holds it before the piece its cables run through closes it.
"""

import functools
import json
import re
from dataclasses import dataclass

import numpy as np

from . import batteries, battery_kinds, board_bench, board_finding, circuit, cords, first_steps, message_offer, solder_picture, step_tools, wiring_case, wiring_words
from .part_face import short, wire_colors
from .wiring_case import _span
from .wiring_map import Map
from .wiring_picture import check, coin, first_pin, loose, magnets, picture, under_usb, water, way

ONLINE = " nurb also asks for your Wi-Fi and connects your phone, so it can message you."

_kept = {}


def of(record):
    """The wired table of a checked record, laid out once: a page asks for it at every step."""
    key = json.dumps(record, sort_keys=True)
    if key not in _kept:
        while len(_kept) > 7:
            _kept.pop(next(iter(_kept)))
        _kept[key] = Table(record)
    return _kept[key]


SOIL = re.compile(r"\b(soil|moisture)\b", re.I)


@dataclass(frozen=True)
class Lies:
    """A wire as it lies in the box: how it is drawn, its color, its way, and what it goes from and to."""

    tube: tuple
    color: str
    points: np.ndarray  # the way it was found, for whoever asks where it runs. How it lies on that is seconds of work, and only for pictures
    ends: list
    leaves: bool  # it goes out of the box, or to a thing in it that doesn't say where its cable starts
    spare: int = 0  # mm of its cable that are left over
    loop: bool = False  # and that lie in a loop on the picture
    r: float = 0.75
    tied: tuple | None = None  # from where to where on its way that loop is tied together, in mm


class Drawn:
    """The picture of one join, drawn at whatever size it is asked for."""

    def __init__(self, table, n):
        self.table, self.n = table, n

    def pixels(self, width, height, dark=False, scale=2.0, bare=False):
        return picture(self.table.map, self.n, width, height, dark, bare=bare).pixels(scale)

    def way(self, width, height):
        return way(self.table.map, self.n, width, height)


class Goes:
    """The picture of a wire or two on their way into their holes. `others` are the wires to parts that aren't on this map."""

    def __init__(self, map_, numbers, others):
        self.map, self.numbers, self.others = map_, numbers, others
        self.under = f"{wiring_words.captions_of(map_, numbers)[0]}."

    def pixels(self, width, height, dark=False, scale=2.0, bare=False):
        return solder_picture.wires_in(self.map, self.numbers, self.others, width, height, dark, bare).pixels(scale)

    def way(self, width, height):
        return solder_picture.way(self.map, self.numbers, width, height)


class Whole:
    """Everything with all its wires, for the last page of what has no case."""

    def __init__(self, map_):
        self.map = map_

    def pixels(self, width, height, dark=False, scale=2.0):
        return picture(self.map, len(self.map.record["joins"]) + 1, width, height, dark).pixels(scale)


class Checked:
    """The picture of a check in one state."""

    def __init__(self, table, n, test, state, small, magnet=None):
        self.table, self.n, self.test, self.state, self.small, self.magnet = table, n, test, state, small, magnet

    def pixels(self, width, height, dark=False, scale=2.0):
        return check(self.small, self.table.map, self.n, self.test, self.state, width, height, dark, self.magnet).pixels(scale)


class Alone:
    """A picture that belongs to no wire: `draw(width, height, dark)`."""

    def __init__(self, draw, on_a_phone=None):
        self.draw = draw
        self.on_a_phone = on_a_phone and Alone(on_a_phone)

    def pixels(self, width, height, dark=False, scale=2.0):
        return self.draw(width, height, dark).pixels(scale)


class Boards:
    """The wired boards, for the step that puts the code on. On a page they stand alone, and the app draws its cable beside them."""

    def __init__(self, table):
        self.table = table

    def pixels(self, width, height, dark=False, scale=2.0):
        from PIL import Image

        from . import wiring_desk

        boards, room = Image.fromarray(wiring_desk.pixels(self.table.map, dark)), (round(width * scale), round(height * scale))
        boards.thumbnail(room)
        out = Image.new("RGBA", room, (0, 0, 0, 0))
        out.paste(boards, ((room[0] - boards.width) // 2, (room[1] - boards.height) // 2))
        return np.asarray(out)


class Table:
    corners = None  # to look from, the one the page looks from first: `instructions.assembly_plan` sets them

    def __init__(self, record, drawn=True):
        """Without `drawn` its steps say the same, for whoever asks only what they say: no wire has a way on the pictures or in the box."""
        self.record, self.map, self.is_drawn = record, Map(record, routed=drawn), drawn
        self.tests = board_bench.tests(record)
        self.ready = {}  # {the join after which it can be tried: [the numbers of the tests]}
        for n, it in self.tests.items():
            self.ready.setdefault(self._joined(wiring_words.tested(self.map, n, it["test"], it["device"]), n), []).append(n)
        self.devices = {device["piece"]: called for called, device in record["devices"].items() if "piece" in device}
        # The boards that are one thing once they are wired: what sits on each other in the middle.
        self.boards = [record["devices"][c]["piece"] for c in self.map.clusters[self.map.hub] if "piece" in record["devices"][c]]
        through = [join["through_piece"] for join in record["joins"] if "through_piece" in join and join["kind"] == "wire"]
        self.pours = {}
        self.power = None  # how the power gets into the closed box, from the same place
        self.lies, self.faces = [], {}  # the wires in the box, each a `Lies`, and the painted faces, once the case is worked out
        self.lid = None  # what closes the box the wires are in, by its name
        self.cable = []  # what `power_cable` drew, which goes in with the last plug
        self.nowhere = []  # what sticks to something, and the design doesn't show to what
        self.rim = 0.0  # how high the glass is that the pump lies in
        self.know = None  # the step before the first plug-in, while nothing has been plugged in
        self.lifts = None  # (what has to come off again for the water, the glass it is on), once the case is worked out
        self.through = max(set(through), key=through.count) if through else None
        self.shared = {ns[0]: ns for _, ns in circuit.shared(record) if all(n in self.map.wires for n in ns)}
        self.hung = {n for ns in self.shared.values() for n in ns[1:]}  # these hang on the first one's short wire, and go into no hole themselves
        self.batches = self._batches()

    def _batches(self):
        """The soldered wires of one part after the other, in the order of the design: they go in two at a time, and the boards
        are turned over once for all of them. [([(a wire or two)], do they go through holes)]"""
        out, last = [], None
        for n in sorted(self.map.wires):
            join, wires = self.record["joins"][n - 1], self.map.wires[n]
            if join["kind"] != "wire" or len(wires) != 1 or not self._joint(n):
                continue
            ends = wires[0].tail, wires[0].head
            of = {d for d, _ in ends}, any(map(self.map.soldered, ends))
            if n in self.hung:
                last = (n, of) if last == (n - 1, of) else None
                continue
            if last != (n - 1, of):
                out.append(([], of[1]))
            steps, last = out[-1][0], (n, of)
            if steps and len(steps[-1]) == 1 and wiring_words.together(self.map, steps[-1][0], n):
                steps[-1] = (*steps[-1], n)
            else:
                steps.append((n,))
        return out

    def rows(self):
        return wiring_words.rows(self.map)

    def _ends(self, wires):
        """These, with the wires of a cable in place of its plug: a plug that clicked in stays, and its other ends don't."""
        out = []
        for n in wires:
            plug = self.map.docked.get(n, (None,))[0]
            out += [m for m, ws in self.map.wires.items() if any(plug in (w.tail[0], w.head[0]) for w in ws)] if plug else [n]
        return list(dict.fromkeys(out))

    def _soldered(self, wires):
        return all(map(self._joint, wires))

    def _joint(self, n):
        """Whether this wire is soldered where it goes. One that got a pin only pushes in there."""
        join = self.record["joins"][n - 1]
        return circuit.soldered(self.record, join) and not circuit.pinned(self.record, join)

    def loose(self, wires, closed=True):
        """What the page shows when these wires may be loose: {"title", "more", "says"}. Raises ValueError for a number that is no wire."""
        if len(wires) > 12 or not (wires := self._ends(wires)) or any(n not in self.map.wires for n in wires):
            raise ValueError("this design has no such wire")
        soldered = self._soldered(wires)
        title, more = (wiring_words.tug_soldered if soldered else wiring_words.tug)(self.map, wires, closed)
        called, pin = self.map.wires[wires[0]][0].head
        kind = "sunk" if self.map.places[called].sunk(pin) else self.map.places[called].kind(pin)
        out = {"title": title, "more": more, "says": "Good is a small shiny hill. Loose is a ball." if soldered else " ".join(f"{words}." for words in wiring_words.good_and_loose(kind))}
        # A motor among them can be tried again right there.
        for n, it in self.tests.items():
            if it["test"] == "nudge" and set(wires) & set((said := wiring_words.check(self.map, n, "nudge", it["device"]))["wires"]):
                out["motor"] = {"wire": n, "run": said["run"], "states": said["states"]}
        return out

    def loose_pixels(self, wires, width, height, dark=False, scale=2.0):
        wires = self._ends(wires)
        if self._soldered(wires):
            holes = wiring_words.joints(self.map, wires)
            return (solder_picture.loose(self.map, wires, width, height, dark) if holes else self._tubes(wires)(width, height, dark)).pixels(scale)
        return loose(self.map, wires, width, height, dark).pixels(scale)

    def drawn(self, n):
        return Drawn(self, n)

    def brought(self):
        return wiring_words.brought(self.map)

    def unseen(self):
        """[(what the design wires without showing it, like a cable or a charger, how many)]: somebody has to get these too."""
        count = {}
        for device in self.record["devices"].values():
            if "piece" not in device:
                count[device["name"]] = count.get(device["name"], 0) + 1
        return [*circuit.sold_as(count).items(), *circuit.jumpers(self.record).items()]

    def _join(self, n):
        under = {self.map.places[d].face.ends[p] for w in self.map.wires.get(n, ()) for d, p in (w.tail, w.head) if self.map.places[d].kind(p) in ("terminal", "screw")}
        uses = [name for name, _, things in wiring_words.brought(self.map) if set(things) & set(self.map.stacked.get(n, ()))]
        tools = [step_tools.FLAT] * bool(under - {"edge"}) + [step_tools.PHILLIPS] * ("edge" in under or any(name.startswith("Screw") for name in uses))  # the big holes of a CLUE take a Phillips screw
        tools += [step_tools.IRON] * self._joint(n)
        return {**({"tools": tools} if tools else {}), "text": wiring_words.title(self.map, n), "more": " ".join(filter(None, [wiring_words.held(self.map, n), wiring_words.sentence(self.map, n)])), "pictures": [(Drawn(self, n), None, "")], "wire": n, **({"draws": True} if len(self.map.wires.get(n, ())) == 1 else {}),
                "says": " ".join(f"{words}." for words in wiring_words.captions(self.map, n) if words),
                # What sits on what with screws uses the ones from its package.
                **({"uses": uses} if uses else {})}

    def before(self, leaves):
        """The steps on the table, as dicts. Cables from outside, like a USB charger's, wait until the end."""
        out, pushed, power, last = [*self._board(), *self._coin(), *self._named(leaves)], set(), False, 0
        pin, self.know = self._first_pin(), self._know(leaves)
        late = self.late()
        every = max((n for n in range(1, len(self.record["joins"]) + 1) if n not in self.map.cords and n not in late), default=0)
        batch_of, told = {n: batch for batch in self.batches for some in batch[0] for n in some}, set()
        onto = self._onto_board()
        for n, join in enumerate(self.record["joins"], 1):
            batch = batch_of.get(n)
            if n in self.map.cords or n in late or batch and n != batch[0][0][0]:
                continue  # the wires of a batch come with its first
            if n in onto and n != max(onto[n][0]):
                continue  # these go in with the last of them
            numbers = [m for some in batch[0] for m in some] if batch else onto[n][0] if n in onto else [n]
            if power and n not in self.hung:
                out.append(self._unplug(last, n))
                power = False
            for place in dict.fromkeys(self.record["joins"][m - 1].get("through_piece") for m in numbers):
                if place in leaves and place not in pushed and _holed(leaves[place]["meshes"]):
                    pushed.add(place)
                    out.append(self._push(place, leaves))
            if circuit.pinned(self.record, join) and n not in self.hung:
                out += self._pins_on(n, told)
            if pin and n == pin[0] and n not in onto:
                out.append(pin[1])
            out += onto[n][1] if n in onto else self._solder(*batch, told) if batch else [] if n in self.hung else [self._join(n)]
            last = numbers[-1]
            ready = [test for m in numbers for test in self.ready.get(m, ())]
            if self.know and (ready or last == every and self.record["programs"]):
                out.append(self.know)  # before the very first time it gets power
                self.know = None
            if last == every and self.record["programs"] and not first_steps.drives(self.record):
                out += [self._code(), *self._feels()]
                power = True
            for test in ready:
                out.append(self._check(test, last))
                power = True
        if not every and self.record["programs"]:  # a board that needs no wire: nothing to wait for, and its code has to get on it all the same
            out += [*([self.know] if self.know else []), self._code(), *self._feels()]
            self.know, power = None, True
        if power:
            out.append(self._unplug(last, None))
        # Only now, so nothing has power while somebody's hands are on the wires, or from two sides at once.
        return self._diodes(self._leds(out + batteries.fill(self.record, self._said_of)))

    def late(self):
        """The numbers of the plugs that bring a battery's power."""
        return [n for n, join in enumerate(self.record["joins"], 1) if battery_kinds.plugs_in(self.record["devices"], join)]

    def power_in(self):
        """Their steps, for right before the box closes: until then nothing in it has power, whatever a hand or a screw touches."""
        return [{**step, "more": f"Only now, so that nothing had power while you worked on it. {step['more']}".strip()} for step in map(self._join, self.late())]

    def _said_of(self, called):
        return f"the {wiring_words.spoken(self.map, called)}" if "holder" in wiring_words.spoken(self.map, called) else "their holder"

    def _feels(self):
        """The step that finds out what dry is for this sensor in this soil, as [it] or []: the board is on the computer and
        says its number, and somebody holds the sensor in dry soil and in wet. nurb's own plant programs know theirs."""
        if not self.record.get("own", True) or {*self.record["programs"].values()} & {"waterer", "thirsty"}:
            return []
        for join in self.record["joins"]:
            for called, _ in join["pairs"][0] if join.get("signal") and join["kind"] == "wire" else ():
                if called not in self.record["programs"] and SOIL.search(self.record["devices"][called]["name"]):
                    return [{**wiring_words.feels(self.map, called), "pictures": [(Alone(lambda *size: water(self.map, *size)), None, "")], "feels": join["signal"]}]
        return []

    def _leds(self, steps):
        """A step for each LED before the first of its wires, on whichever board: which leg is plus, and where its resistor goes."""
        for called in self.record["devices"]:
            if not (one := circuit.led(self.record, called)):
                continue
            wires = {w.tail[1] if w.tail[0] == called else w.head[1]: (n, w) for n, ws in self.map.wires.items() for w in ws if len(ws) == 1 and called in (w.tail[0], w.head[0])}
            legs = [wires.get(leg) for leg in one[:2]]
            if None in legs:
                continue
            step = next((step for step in steps if {n for n, _ in legs} & {*(step.get("wires") or ()), *([step["wire"]] if "wire" in step else [])}), None)
            if step is None:
                continue
            ends = [(w.colors[0], wiring_words.printed(self.map, w.head if w.tail[0] == called else w.tail)) for _, w in legs]
            shines = next((word for word in ("red", "green", "yellow", "blue", "orange", "white") if re.search(rf"\b{word}\b", self.record["devices"][called]["name"], re.I)), "red")
            solders = any(circuit.soldered(self.record, self.record["joins"][n - 1]) for n, _ in legs)
            steps.insert(steps.index(step), {
                **wiring_words.legs(circuit.short(self.record, called), one[2], solders), "wires": [], "tools": [step_tools.IRON] * bool(one[2] and solders),
                "pictures": [(Alone(lambda *size, kind=(shines, one[2]), ends=ends: solder_picture.led(kind, ends, *size)), None, "")]})
        return steps

    def _diodes(self, steps):
        """A step for each diode before the first of its wires: which end is which."""
        for called in self.record["devices"]:
            if not (legs := circuit.diode(self.record, called)):
                continue
            wires = [next(((n, w) for n, ws in self.map.wires.items() for w in ws if (called, leg) in (w.tail, w.head)), None) for leg in legs]
            step = None if None in wires else next((step for step in steps if {n for n, _ in wires} & {*(step.get("wires") or ()), *([step["wire"]] if "wire" in step else [])}), None)
            if step is None:
                continue
            far = [w.head if w.tail[0] == called else w.tail for _, w in wires]
            ends = f"to the {wiring_words.spoken(self.map, far[0][0])}", f"into {wiring_words.printed(self.map, far[1])}"
            steps.insert(steps.index(step), {**wiring_words.one_way(wiring_words.printed(self.map, far[1])), "wires": [], "pictures": [(Alone(lambda *size, ends=ends: solder_picture.diode(ends, *size)), None, "")]})
        return steps

    def _board(self):
        """A circuit board of their own comes by mail, so somebody orders it before anything else."""
        if "own_board" not in self.record:
            return []
        from . import board_page, board_solder

        return [{"text": "Order your board.", "more": "A company makes it from one file. It comes by mail in one to three weeks.", "board": True, "on_paper": board_page.on_paper(self.record), "pictures": [(board_solder.Picture(board_page.draw, self.record), None, "")]}]

    def _onto_board(self):
        """{join: (the joins that are made together, their steps)} for what goes onto a board of their own: first the Pico with
        everything that is soldered, and then what plugs in, two things at a time, because a picture has room for two."""
        if "own_board" not in self.record:
            return {}
        from . import board_solder, own_board

        own, out, goes = self.record["own_board"], {}, {}
        for n, join in enumerate(self.record["joins"], 1):
            if other := next((a if b == "board" else b for (a, _), (b, _) in map(tuple, join["pairs"]) if "board" in (a, b)), None):
                goes.setdefault(other, []).append(n)
        out[goes[own["module"]][0]] = goes[own["module"]], board_solder.after_the_mail(self.record)
        holes = own_board.laid(self.record).holes
        # What has no plug is soldered in wire by wire, like any other wire.
        rows = sorted((row for row in own["rows"] if "solder" not in row), key=lambda row: min(hole.at[0] for hole in holes if hole.part == row["called"]))
        for k in range(0, len(rows), 2):
            two = rows[k:k + 2]
            numbers = sorted(n for row in two for n in goes[row["called"]])
            step = {**board_solder.plug_in(self.record, two, [wiring_words.on_row(self.map, row["called"]) for row in two], k == 0), "wires": numbers}
            out |= dict.fromkeys(numbers, (numbers, [step]))
        return out

    def _pins_on(self, n, told):
        """The step in which the bare wires of a part get their metal pins, before the first of them goes in, and a step of
        its own for the wires of several parts that share one pin."""
        if n in told:
            return []
        called = self.map.wires[n][0].tail[0]
        mine = [m for m, ws in sorted(self.map.wires.items()) if len(ws) == 1 and ws[0].tail[0] == called and circuit.pinned(self.record, self.record["joins"][m - 1]) and m not in self.hung]
        groups = [([m for m in mine if m not in self.shared], [])] + [([m], self.shared[m][1:]) for m in mine if m in self.shared]
        told.update(mine)
        out = []
        for some, others in groups:
            if some:
                colors = [self.map.wires[m][0].colors[0] for m in (*some, *others)]
                out.append({**wiring_words.pins_on(self.map, some, others), "wires": [*some, *others], "tools": [step_tools.IRON, step_tools.CUTTER, step_tools.STRIPPER],
                            "pictures": [(Alone(lambda *size, colors=colors, onto=colors[0] if others else None: solder_picture.join(colors if onto else colors[:2], *size, onto=onto, pin=True)), None, "")]})
        return out

    def _tubes(self, wires):
        colors = [self.map.wires[n][0].colors[0] for n in wires][:2]
        leg = bool(circuit.diode(self.record, self.map.wires[wires[0]][0].head[0]))
        return lambda width, height, dark: solder_picture.join(colors, width, height, dark, leg=leg)

    def _solder(self, steps, holes, told):
        """The steps for the soldered wires of one part. `told` is what somebody learned already: how the wires are cut, and
        how a joint is made."""
        out, numbers = [], [n for some in steps for n in some]
        if "cut" not in told and any(n in self.shared or circuit.cut_from_roll(self.record, self.record["joins"][n - 1]) for n in numbers):
            told.add("cut")
            said, rows = wiring_words.cut_wires(self.map)
            out.append({**said, "tools": [step_tools.CUTTER, step_tools.STRIPPER], "wires": [], "pictures": [(Alone(lambda *size: solder_picture.cut(rows, *size)), None, "")]})
        part, here, before, others = self._part(numbers)
        first = len(out)
        for n in (n for n in numbers if n in self.shared):
            ends = [self.map.wires[m][0].colors[0] for m in self.shared[n]]
            out.append({**wiring_words.gather(self.map, self.shared[n]), "wires": self.shared[n], "tools": [step_tools.IRON], "pictures": [(Alone(lambda *size, ends=ends: solder_picture.join(ends, *size, onto=ends[0])), None, "")]})
        for some in steps:
            if holes:
                out.append({**wiring_words.wires_in(self.map, some, [n for n in some if n in self.shared]), "wire": some[0], "wires": list(some), "draws": True, "pictures": [(Goes(part, [here[n] for n in some], others), None, "")]})
            else:
                out.append({**wiring_words.join_wires(self.map, some), "wire": some[0], "wires": list(some), "tools": [step_tools.IRON], "pictures": [(Alone(self._tubes(some)), None, "")]})
        out[first]["more"] = f"{wiring_words.USB_OUT} {out[first]['more']}"  # once for all the wires of a part: said in each step, nobody reads it any more
        if not holes:
            return out
        color = lambda: solder_picture.board_color(self.map, numbers)  # noqa: E731
        compare = Alone(solder_picture.compare), None, ""
        over = lambda *size, **how: solder_picture.turn(part, [here[n] for n in numbers], before, *size, **how)  # noqa: E731
        turn = Alone(over, functools.partial(over, alone=True)), None, ""
        if new := "joint" not in told:
            told.add("joint")
            out.append({**wiring_words.how_joint(wiring_words.joints(self.map, numbers)), "wires": numbers, "tools": [step_tools.IRON, step_tools.CUTTER], "use": step_tools.said([step_tools.IRON, "Solder", step_tools.CUTTER]), "pictures": [(Alone(lambda *size: solder_picture.how(color(), *size)), None, "")]})
        # On paper the three to compare it with are there once, and on the screen whenever somebody asks.
        out.append({**wiring_words.turn_over(self.map, numbers), "wires": numbers, "pictures": [turn, compare], "printed": [turn, compare] if new else [turn]})
        return out

    def _part(self, numbers):
        """(the table with only the boards and this part, {the number of a wire: its number there}, the ends that are soldered
        already, the wires that go to other parts). The names of the pins are then large enough to read."""
        keep = {*self.map.clusters[self.map.hub], *(end[0] for n in numbers for w in self.map.wires[n] for end in (w.tail, w.head))}
        joins = [n for n, join in enumerate(self.record["joins"], 1) if n <= numbers[-1] and n not in self.map.cords and n not in self.hung and all(d in keep for pair in join["pairs"] for d, _ in pair)]

        def fixed(n):
            """A join with the very holes it has on the whole table: a board has several GND, and a wire never changes its own."""
            join, wires = self.record["joins"][n - 1], self.map.wires.get(n, ())
            return {**join, "pairs": [[list(wires[0].tail), list(wires[0].head)]]} if join["kind"] == "wire" and len(wires) == 1 and circuit.soldered(self.record, join) else join

        small = Map({"devices": {d: it for d, it in self.record["devices"].items() if d in keep}, "joins": [fixed(n) for n in joins], "programs": {}}, routed=self.is_drawn)
        before = [end for n, wires in self.map.wires.items() if n < numbers[0] for w in wires for end in (w.tail, w.head) if end[0] in small.places and self.map.soldered(end) and end[1] in small.places[end[0]].face.pins]
        others = [w for n, wires in self.map.wires.items() if n < numbers[0] and n not in joins for w in wires]
        return small, {n: k for k, n in enumerate(joins, 1)}, before, others

    def _code(self):
        """The code goes on once every wire is in, and before the motor that it runs is tried."""
        name = board_finding.called(self.record["devices"][next(iter(self.record["programs"]))].get("runs"))
        wires = " It’s made for exactly these wires." if len(self.map.cords) < len(self.record["joins"]) else ""
        what = "when to water" if any("pump" in device["name"].lower() for device in self.record["devices"].values()) else "what to do"
        clock = " It also sets the clock. From then on it knows the time without power too. When the clocks change in spring or fall, put the code on again." if any(re.match(r"clock\b", device["name"], re.I) for device in self.record["devices"].values()) else ""
        online = ONLINE if message_offer.sentences(self.record) else ""
        return {"text": "Put the code on the board.", "more": f"The code tells the {name} {what}.{wires}{self._which()}{clock}{online}", "pictures": [(Boards(self), None, "")], "code": True,
                "on_paper": f"Plug the {name} into your computer and open this step in nurb. It has the button for that."}

    def _coin(self):
        """The step for the clock's battery, while the clock is still loose in somebody's hand. Without it the clock is never set."""
        names = [device["name"] for device in self.record["devices"].values() if "PCF8523" in device["name"]]
        return [{"text": "Put the coin battery into the clock.",
                 "more": "Turn the clock over: the metal holder is on its back. Slide the battery in from the edge with the notch. Its side with the + looks at you, like the + on the holder.",
                 "pictures": [(Alone(coin), None, "")], "uses": [names[0]]}] if names else []

    def _which(self):
        """Which of two sockets that lie over each other is the one for USB."""
        return " USB goes into the metal socket on top, not into the small white one below it." if under_usb(self.map) else ""

    def _first_pin(self):
        """(the first wire that goes onto a pin, the step before it): nobody who never had one in hand knows what a pin is."""
        wire = next((ws[0] for n, ws in sorted(self.map.wires.items()) if self.map.places[ws[0].head[0]].kind(ws[0].head[1]) == "post" and not self._joint(n)), None)
        if wire is None:
            return None
        board, sunk = self.map.places[wire.head[0]].face.recipe["color"], self.map.places[wire.head[0]].sunk(wire.head[1])
        return wire.n, {**wiring_words.first_pin(wire, sunk), "pictures": [(Alone(lambda *size: first_pin(wire.colors, board, *size, sunk=sunk)), None, "")]}

    def _know(self, leaves):
        """What a friend would say before the first plug-in of something that stands beside water, or None for anything else."""
        said = wiring_words.know(self.map, any(wiring_case.TUBE.search(leaf["label"]) for leaf in leaves.values()))
        return said and {**said, "pictures": [(Alone(lambda *size: water(self.map, *size)), None, "")]}

    def _named(self, leaves):
        """A step for a name on each of many things that look the same, before anybody has to know which one the left knee is."""
        kinds = {}
        for place, called in self.devices.items():
            if place in leaves:
                kinds.setdefault(self.record["devices"][called]["name"], []).append((place, called))
        out = []
        from . import instructions

        for name, same in kinds.items():
            if len(same) > 2:
                names = [wiring_words.thing(self.map, called) for _, called in same]
                out.append({"text": f"Give each {_low(short(name))} a name.", "more": f"They look the same. Write it on a piece of tape round the cable: {wiring_words._listed(names)}.",
                            "pictures": [(instructions._scene(leaves[place]["meshes"]), instructions.CORNERS[0], wiring_words._big(called)) for (place, _), called in zip(same, names)][:12], "uses": [leaves[same[0][0]]["label"]]})
        return out

    def _only(self, called, joins):
        """The record with the boards in the middle and one more thing, or none, and what is on the way to it."""
        keep = {*self.map.clusters[self.map.hub], *self._way(called)}
        rows = [join for n, join in enumerate(self.record["joins"], 1) if n <= joins and n not in self.map.cords and all(d in keep for pair in join["pairs"] for d, _ in pair)]
        return {"devices": {d: it for d, it in self.record["devices"].items() if d in keep}, "joins": rows, "programs": {}}

    def _joined(self, called, n):
        """The last join between a thing and the boards. A cable or a driver on the way has wires of its own, which come later than the thing's."""
        way = self._way(called)
        between = [set(pair) for pair in zip(way, way[1:])]
        return max([n, *(m for m, join in enumerate(self.record["joins"], 1) if m not in self.map.cords and any({a[0], b[0]} in between for a, b in join["pairs"]))])

    def _way(self, called):
        """This thing and the cables or drivers between it and the boards in the middle."""
        if called is None:
            return []
        middle, seen, line = self.map.clusters[self.map.hub], {called}, [[called]]
        for way in line:
            if way[-1] in middle:
                return way
            for n, join in enumerate(self.record["joins"], 1):
                for d in () if n in self.map.cords else {d for pair in join["pairs"] for end, d in ((pair[0][0], pair[1][0]), (pair[1][0], pair[0][0])) if end == way[-1]} - seen:
                    seen.add(d)
                    line.append([*way, d])
        return [called]

    def _check(self, test, n):
        """The step for a test once the join `n` is made. The board knows the test by its own number."""
        it = self.tests[test]
        said = wiring_words.check(self.map, test, it["test"], it["device"], it["pin"], n)
        thing = said.pop("thing")
        # A sensor that feels water and a pump that lies in it have a glass. Anything else is seen as it lies on the table,
        # and so is a sensor with a cable in between: there is no room for its glass.
        wet = ("water" in said["text"] or bool(said.get("wet")) and len(self._way(thing)) == 2) and any(thing == w.tail[0] for ws in self.map.wires.values() for w in ws)
        # What is on the table stays in the picture. Only a cup of water needs the room.
        magnet = thing if board_bench.magnetic(self.record["devices"][thing]["name"]) else None
        small = Map(self._only(thing, n), stand=thing, routed=self.is_drawn) if wet else Map(self._only(thing, n), routed=self.is_drawn) if magnet and not magnets(self.map, thing) else self.map
        states = ["out", "in", "water"] if said.get("wet") and wet else ["in"] if it["test"] == "nudge" and wet else ["out", "in"]
        pictures = [(Checked(self, n, it["test"] if wet else "plain", state, small, magnet), None, "") for state in states]
        return {"text": said["text"], "more": said["more"] + self._which(), "pictures": pictures, "printed": pictures[-1:],
                "on_paper": f"Plug the {wiring_words.thing(self.map, it['device'])} into your computer and open this step in nurb: it tells you what to do, and when it is right.",
                "check": {"test": it["test"], "wire": test, "states": said["states"], "looks": states, **{k: said[k] for k in ("wet", "run", "wires") if said.get(k)},
                          # Where to look when nothing comes: the steps that put it in.
                          "part": [k for k in board_bench.joins_of(self.record, thing) if k not in self.map.cords],
                          **({"harmless": True} if it["test"] != "nudge" and not board_bench.drives(self.record) else {})}}

    def _unplug(self, last, n):
        said = wiring_words.unplug(self.map, n)
        small = Map(self._only(None, last), routed=self.is_drawn)
        pictures = [(Checked(self, last, "unplug", state, small), None, "") for state in ("in", "out")]
        return {"text": said["text"], "more": said["more"], "pictures": pictures, "printed": pictures[-1:], "check": {"test": "unplug", "states": said["states"], "looks": ["in", "out"]}}

    def after(self):
        """What comes once the case is closed: the water, and then the plug, because a pump must never run dry."""
        out, plugs = [self.know] if self.know else [], [self._join(n) for n in self.map.cords]
        if self.power and len(plugs) == 1:
            plugs[0]["pictures"] = [(*self.power["shot"], "")]
            plugs[0]["with"] = self.power.get("cable") or [] if not self.power["inside"] else []
            if self.power["inside"]:
                plugs[0]["text"] = "Plug in the other end of the USB cable."
        if self.cable and len(plugs) == 1:
            (row,) = self.record["cords"]
            points = np.array(row["points"])
            # The way it goes on along the table, and from above: the table hides everything from below.
            plugs[0].update({"with": self.cable, "pictures": None, "towards": np.append((points[-1] - points[0])[:2], 1.0)})
            if row["held"]:
                plugs[0]["more"] = " ".join(filter(None, ["Lead the cable the way it lies in the picture.", plugs[0]["more"]]))
        if any("submersible" in device["name"].lower() for device in self.record["devices"].values()):
            lid, glass = self.lifts or (None, None)
            how = [*([f"Lift {lid} for that."] if lid else []), *(wiring_words.fill(self.map, row) for row in self.record.get("water", ()))]
            out.append({"text": f"Fill {glass} with water." if glass else "Now the water.", "more": " ".join([*how, "The pump must always be under water."]), "pictures": None, **self.pours})
            for plug in plugs[:1]:
                plug["more"] = " ".join(filter(None, ["Wipe up any drops first.", plug["more"]]))
            if watch := self._watch():
                out.append(watch)
                plugs[0]["more"] = plugs[0]["more"].removeprefix("Wipe up any drops first. ").removeprefix("Wipe up any drops first.")
            elif plugs:
                plugs[0]["more"] = " ".join(filter(None, [plugs[0]["more"], wiring_words.begins(self.record)]))
        if first_steps.drives(self.record):  # its code comes after its stand, and its own words after neither
            return out + plugs + first_steps.words(self.record)
        tried = wiring_words.tried(self.record)
        if packs := batteries.holders(self.record):
            boxed = any(set(packs) & set(it.ends) and not it.leaves for it in self.lies)
            plugs += [{**tried, "more": " ".join(filter(None, ["Switch the batteries on first.", tried.get("more")])), "pictures": None}] if tried else []
            return out + plugs + batteries.change(self.record, self._said_of, self.lid if boxed else None)
        return out + plugs + ([{**tried, "pictures": None}] if tried and not any("watch" in step for step in out) else []) + batteries.charge(self.record, lambda called: f"the {wiring_words.spoken(self.map, called)}")

    def _watch(self):
        """The first drink, with the board on the computer once more so that nurb hears it, or None where no pump of ours
        can be watched."""
        n, test = next(((n, it) for n, it in self.tests.items() if it["test"] == "nudge" and "submersible" in self.record["devices"][wiring_words.tested(self.map, n, "nudge", it["device"])]["name"].lower()), (None, None))
        if n is None or not self.record["programs"] or len(self.map.cords) != 1:
            return None
        said = wiring_words.check(self.map, n, "nudge", test["device"])
        return {**wiring_words.watch(self.map, test["device"], self.record), "pictures": None, "watch": {"wire": n, "run": said["run"], **({"again": again} if (again := wiring_words.again(self.map)) else {})}}

    def _push(self, place, leaves):
        """All cables that run through one piece, before the first wire is fastened: what hangs on them is often thicker than the hole."""
        cables = {}
        for join in self.record["joins"]:
            if join.get("through_piece") == place and join["kind"] == "wire":
                (a, _), (b, _) = join["pairs"][0]
                called = a if a not in self.map.clusters[self.map.hub] else b
                cables.setdefault(called, []).append(join["color"])
        name = leaves[place]["label"]
        what = {1: "the cable", 2: "both cables"}.get(len(cables), f"all {wiring_words.number(len(cables))} cables")
        things = [f"the {wiring_words.spoken(self.map, called)}" for called in cables]
        stay = " and ".join([", ".join(things[:-1]), things[-1]] if len(things) > 1 else things)
        shot, view = _pushed(leaves[place]["meshes"], self._middle(leaves), [(self.map.places[c].kind(next(iter(self.map.places[c].face.pins))) == "lead", colors) for c, colors in cables.items()])
        return {"text": f"Push {what} through the {name[:1].lower() + name[1:]}.", "more": f"From the outside in. {stay[:1].upper() + stay[1:]} {'stay' if len(things) > 1 else 'stays'} outside.", "pictures": [(shot, view, "")], "uses": [name]}

    def takes_its_cable(self, things):
        """The things beside the design without the cable that feeds it: that comes with its own step, and nothing stands on it."""
        cables = self.record.get("cords", ())
        mine = [thing for thing in things if thing["name"] in cords.NAMES] if len(cables) == 1 else []
        self.cable = [mesh for thing in mine for mesh in thing["meshes"]]
        return [thing for thing in things if thing not in mine]

    def painted(self, leaves):
        """{place: [the painted face]} of the parts that say which way they look."""
        from . import inside

        out = {place: inside.on_shape(called, self.record["devices"][called], leaves[place]["meshes"]) for place, called in self.devices.items() if place in leaves}
        self.faces = {place: leaves[place].get("paint") or [sheet] for place, sheet in out.items() if sheet}
        return self.faces

    def whole(self):
        return Whole(self.map)

    def _middle(self, leaves):
        """Where the boards are, which is the inside of the case."""
        meshes = [mesh for place in self.boards if place in leaves for _, mesh in leaves[place]["meshes"]]
        return np.mean([mesh.bounds.mean(axis=0) for mesh in meshes], axis=0) if meshes else np.zeros(3)

    # ---- the case

    def order(self, blocks, way_of, things=(), joins=(), glb=None):
        """The steps for the case and what stands round it, or None: `wiring_case.order`."""
        from . import inside

        self.lies = [Lies(wire(way, color, points[0], rest[-2]), color, points, *rest) for color, points, *rest, way in inside.in_the_box(self.record, glb)] if glb and self.is_drawn else []
        steps, self.lifts, self.power, self.pours = wiring_case.order(self, blocks, things, joins, way_of)
        return steps

    def called(self, block):
        """A piece in a sentence: "soil sensor", "soft tube"."""
        called = next((self.devices[p] for p in block["leaves"] if p in self.devices), None)
        return wiring_words.spoken(self.map, called) if called else _low(short(block["label"]))


# ---------------------------------------------------------------- the cables in a piece's hole


def _low(text):
    return text if text[1:2].isupper() else text[:1].lower() + text[1:]  # a USB cable, and never an uSB one


def _holed(meshes):
    low, high = _span(meshes)
    return _hole(meshes, int(np.argmin(high - low))) is not None


def _hole(meshes, axis):
    """(where, how wide) the hole is that cables go through, the roundest of `_holes`, or None when there is none, only a
    gap in its edge that a cable is laid into."""
    return next(iter(_holes(meshes, axis)), None)


def _holes(meshes, axis):
    """[(where, how wide)] of every hole you can see through along `axis` that a cable fits through, the roundest first."""
    from PIL import Image, ImageDraw
    from scipy import ndimage

    across = [i for i in range(3) if i != axis]
    low, high = _span(meshes)
    step = 0.4
    size = tuple(int(np.ceil((high[i] - low[i]) / step)) + 5 for i in across)
    seen = Image.new("L", size, 0)
    draw = ImageDraw.Draw(seen)
    for _, mesh in meshes:
        flat = (np.asarray(mesh.vertices)[:, across] - low[across]) / step + 2
        for a, b, c in flat[np.asarray(mesh.faces)]:
            draw.polygon([*map(tuple, (a, b, c))], fill=1)
    open_, count = ndimage.label(np.asarray(seen) == 0)
    found = []
    for n, spot in enumerate(ndimage.find_objects(open_), 1):
        rows, cols = spot
        tall, wide = rows.stop - rows.start, cols.stop - cols.start
        if rows.start == 0 or cols.start == 0 or min(tall, wide) * step < 4.5:
            continue
        full = (open_[spot] == n).mean()
        score = abs(full - np.pi / 4) + abs(tall - wide) / max(tall, wide)
        where = (low + high) / 2
        where[across] = low[across] + (np.array([(cols.start + cols.stop) / 2, (rows.start + rows.stop) / 2]) - 2) * step
        found.append((score, len(found), where, min(tall, wide) * step))
    return [(where, wide) for _, _, where, wide in sorted(found, key=lambda it: it[:2])]


class Wire:
    """The mesh of a wire that is worked out once somebody draws it. `way` gives its points, or None for one that can't lie anywhere
    without being in something: then there is nothing to see. For all else it is a mesh like any other."""

    def __init__(self, way, color, start, r, by=0.0):
        self.metadata, self._way, self._color, self._start, self._r, self._by = {"how": "bought", "wire": True, "lies": True}, way, color, start, r, by

    def copy(self):
        return Wire(self._way, self._color, self._start, self._r, self._by)

    def apply_translation(self, by):
        self._by = self._by + np.asarray(by, dtype=float)

    def line(self):
        """(its color, its radius, its points), or None when it can't lie anywhere."""
        points = self._way()
        return None if points is None else (self._color, self._r, np.asarray(points, dtype=float) + self._by)

    @functools.cached_property
    def _mesh(self):
        import trimesh

        points = self._way()
        if points is None:
            return trimesh.Trimesh([self._start + self._by] * 3, [(0, 1, 2)], process=False, metadata=self.metadata)
        return _tube(points + self._by, self._r, self._color)[1]

    def __getattr__(self, name):
        if name.startswith("_"):  # what Python itself asks for
            raise AttributeError(name)
        return getattr(self._mesh, name)

    def __reduce__(self):
        return _itself, (self._mesh,)


def _itself(mesh):
    return mesh


def wire(way, color, start, r):
    """(node name, mesh) of a wire that is worked out when it is drawn."""
    return f"color-{color.lstrip('#').upper()}-0", Wire(way, color, start, r)


def _tube(points, r, color):
    """A round wire along the points, as (node name, mesh)."""
    import trimesh

    points = np.asarray(points, dtype=float)
    along = np.gradient(points, axis=0)
    along /= np.linalg.norm(along, axis=1)[:, None]
    side = np.cross(along[0], [0.3, 0.5, 0.8])
    rings, turns = [], np.linspace(0, 2 * np.pi, 25)[:-1]  # fine enough that no facet gets an outline
    for p, d in zip(points, along):
        side = side - d * (side @ d)
        side /= np.linalg.norm(side)
        other = np.cross(d, side)
        rings.append(p + r * (np.cos(turns)[:, None] * side + np.sin(turns)[:, None] * other))
    n, verts = len(turns), np.concatenate([*rings, points[[0, -1]]])
    faces = []
    for i in range(len(points) - 1):
        for k in range(n):
            a, b = i * n + k, i * n + (k + 1) % n
            faces += [(a, b, b + n), (a, b + n, a + n)]
    last = (len(points) - 1) * n
    for k in range(n):
        faces += [((k + 1) % n, k, len(verts) - 2), (last + k, last + (k + 1) % n, len(verts) - 1)]
    return f"color-{color.lstrip('#').upper()}-0", trimesh.Trimesh(verts, faces, process=False, metadata={"how": "bought", "wire": True})  # its outline is a shade of its own color


def _curve(points, steps=14):
    """A smooth line through the points."""
    p = np.asarray(points, dtype=float)
    p = np.concatenate([[2 * p[0] - p[1]], p, [2 * p[-1] - p[-2]]])
    out = [((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3) / 2 for a, b, c, d in zip(p, p[1:], p[2:], p[3:]) for t in np.linspace(0, 1, steps, endpoint=False)]
    return np.array([*out, p[-2]])


def _pushed(meshes, inside, cables):
    """The piece from inside with the cables coming through its hole, their bare ends towards you: (what to draw, from where).
    `cables` is [(does it come as one cable, the colors of its wires)]."""
    from . import instructions

    low, high = _span(meshes)
    axis = int(np.argmin(high - low))
    where, wide = _hole(meshes, axis)
    into = np.zeros(3)
    into[axis] = np.sign(inside[axis] - where[axis]) or 1.0
    up = np.array([0, 0, 1.0]) if axis != 2 else np.array([0, 1.0, 0])
    side = np.cross(up, into)
    thick = (high - low)[axis]
    scene = list(meshes)
    for i, (one, colors) in enumerate(cables):
        o = i - (len(cables) - 1) / 2
        at = where + side * o * min(3.2, wide * 0.36)
        way = _curve([at - into * (thick + 70) - up * 46 + side * (o * 40 - 16), at - into * (thick / 2 + 26) - up * 6 + side * o * 10, at, at + into * 18 - up * 4 + side * o * 12, at + into * 32 - up * 15 + side * o * 24])
        if one:
            scene.append(_tube(way, 1.5, wire_colors("black")[0]))
        end, on = way[-1], way[-1] - way[-4]
        on /= np.linalg.norm(on)
        for k, color in enumerate(colors):
            f = k - (len(colors) - 1) / 2
            tip = [end, end + on * 8 + side * f * 3.4, end + on * 17 + side * f * 7.5]
            own = _curve(tip) if one else np.concatenate([way[:-1] + side * f * 1.6 * 0.95, _curve([p + side * f * 1.52 for p in (end,)] + [q + side * f * 0.4 for q in tip[1:]])])
            scene.append(_tube(own, 0.85, wire_colors(color)[0]))
            bare = own[-1] - own[-2]
            bare /= np.linalg.norm(bare)
            scene.append(_tube([own[-1], own[-1] + bare * 2, own[-1] + bare * 4.5], 0.5, "#D9975A"))
    return instructions._scene(scene), tuple(into + up * 0.42 + side * 0.55)
