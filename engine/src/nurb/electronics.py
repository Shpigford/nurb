"""The words a design uses for its electronics: what each bought thing is, and what is joined to what.

    from nurb import *
    from nurb.electronics import *

An import of its own, because `io`, `out`, `back` and `need` are names that designs without
electronics use for other things. Everything here only writes down a plain record on the
assembly. `circuit.py` checks it, outside the build.
"""

import keyword
import math
import re
from dataclasses import dataclass

import numpy as np

from . import batteries, battery_kinds, circuit, color, going_online, making, moving, own_board as boards_own, own_words, part_face, quotes
from .assembly import _recorder, obstacle
from .scenery import glass_of_water, potted_plant
from .seats import hold_board, slide_in, snap_cover, snap_frame, snap_opening

__all__ = ["component", "supply", "need", "ground", "io", "out", "back", "switch", "pad", "select", "device", "wire", "plug", "runs", "water", "room", "left_out", "servo_arm", "potted_plant", "glass_of_water", "known", "chain", "true_shape", "power_cable", "hold_board", "snap_frame", "slide_in", "snap_opening", "snap_cover"]
if moving.OPEN:
    __all__.append("bridge")
if boards_own.OPEN:
    __all__ += ["own_board", "over_board"]

SAFE = "nurb doesn't help with mains wiring or anything over 30 V. Use a finished power supply or USB charger that gives a low voltage, and describe only that side"
LOOSE = re.compile(r"\b(18650|21700|26650|16340)\b|\b(loose|bare|single|raw)\b.*\b(li-?ion|li-?po|lithium)\b|\blithium(-ion)? cells?\b", re.I)


class Pin(dict):
    """What one pin does and what it can take: only the numbers somebody published."""


def _pin(does, **said):
    said = {k: v for k, v in said.items() if v is not None and v is not False}
    if does in ("supply", "io", "out") and "volts" not in said:
        raise ValueError(f"{does}() needs the volts it gives at most")
    for k, v in said.items():
        if k in circuit.VOLTS or k in circuit.CURRENT:
            if type(v) not in (int, float) or not math.isfinite(v) or v < 0:
                raise ValueError(f"{does}(): {k} is a number, in {'V' if k in circuit.VOLTS else 'mA'}, not {v!r}. Leave it out when nobody says it, and name it in the component's unsure")
            if k in circuit.VOLTS and v > (circuit.SURVIVES if k == "high" else circuit.MOST_VOLTS):
                raise ValueError(f"{v:g} V: {SAFE}")
        elif k in circuit.OHMS:
            if type(v) not in (int, float) or not 0 < v <= 1e7:
                raise ValueError(f"{does}(): {k} is how many ohms the resistor has, like 10000, not {v!r}")
        elif k == "watts":
            if type(v) not in (int, float) or not 0 < v <= 100:
                raise ValueError(f"{does}(): watts is the heat its maker allows, like 0.6, not {v!r}")
        elif k == "count":
            if type(v) is not int or not 0 < v <= 100:
                raise ValueError(f"{does}(): count is how many of this pin there are, like 8, not {v!r}")
        elif k == "end" and not (isinstance(v, str) and circuit.END.fullmatch(v)):
            raise ValueError(f'{does}(): end is how the pin is held: "pin", "socket", "block", "hole", "screw", "clamp" or "bare", or the kind of its plug, like "usb-c"')
        elif k == "at":
            if not isinstance(v, (tuple, list)) or len(v) != 2 or not all(type(n) in (int, float) and math.isfinite(n) for n in v):
                raise ValueError(f"{does}(): at is where the pin sits on the board in mm, like at=(4.4, 7)")
            said[k] = list(v)
        elif k == "fed":
            said[k] = [v] if isinstance(v, str) else list(v)
        elif k in ("analog", "converter", "optional", "parallel", "rests_off"):
            said[k] = True
        elif k == "no" and not (isinstance(v, str) and re.fullmatch(r"[A-Z]{0,2}\d{1,3}|[A-Z]{1,2}", v)):
            raise ValueError(f'{does}(): no is the number of the pin in its maker\'s drawing, like "12", not {v!r}')
        elif not isinstance(v, str) or not v.strip():
            raise ValueError(f"{does}(): {k} is a word or two, not {v!r}")
        elif k == "code" and not circuit.CODE.fullmatch(v):
            raise ValueError(f"{does}(): code is the pin's name in the board's own language, like board.P1, and nothing else")
    return Pin(does=does, **said)


def supply(volts, gives=None, fed=(), converter=False, parallel=False, at=None, *, label=None, end=None, count=None, no=None, watts=None, empty=None):
    """A pin that gives power: `volts`, and `gives` mA at most to what is wired to it. `fed` names the needs of the same thing
    its power comes in by. `converter` for one that turns one voltage into another by switching, a buck or a boost. `parallel`
    only when its maker says it may be joined with others like it. `watts` is the heat its maker allows a regulator. `empty` is
    what a battery still gives when it is used up."""
    return _pin("supply", empty=empty, volts=volts, gives=gives, fed=fed or None, converter=converter, parallel=parallel, at=at, label=label, end=end, count=count, no=no, watts=watts)


def need(volts=None, low=None, high=None, takes=None, peak=None, optional=False, at=None, *, label=None, end=None, count=None, no=None, charges=None, plug=None):
    """A pin that takes power: made for `volts`, works from `low`, survives `high`. `takes` mA while it runs, `peak` as it
    starts. `optional` when the thing runs without it. On a charger's battery pin, `charges` is its mA and `plug` the maker whose batteries fit."""
    return _pin("need", charges=charges, plug=plug, volts=volts, low=low, high=high, takes=takes, peak=peak, optional=optional, at=at, label=label, end=end, count=count, no=no)


def ground(at=None, *, label=None, end=None, count=None, no=None):
    """The minus side: GND, 0 V."""
    return _pin("ground", at=at, label=label, end=end, count=count, no=no)


def io(volts, high=None, gives=None, analog=False, code=None, bus=None, busy=None, at=None, *, label=None, end=None, count=None, no=None, reads=None, pulls_up=None, pulls_to=None):
    """A pin of a board or chip that code sets or reads. It gives `volts` at most and survives `high`, which is the same
    when left out. `analog` when it can measure a voltage, `code` what the board's language calls it, `busy` what the board
    itself already uses it for. `pulls_up` is the ohms of a resistor that pulls it up, and `pulls_to` the pin of the same thing
    that resistor goes to, when that isn't always at `volts`. `reads` is the lowest voltage it notices as on."""
    return _pin("io", volts=volts, high=volts if high is None else high, gives=gives, analog=analog, code=code, bus=bus, busy=busy, at=at, label=label, end=end, count=count, no=no, reads=reads, pulls_up=pulls_up, pulls_to=pulls_to)


def out(volts, analog=False, gives=None, at=None, *, label=None, end=None, count=None, no=None, pulls_up=None, pulls_to=None, pulls_down=None):
    """A pin that always drives its wire, like a sensor's signal: `volts` at most. A button is out(0) and ground(). `pulls_down`
    is the ohms of the resistor that alone brings it to 0 V, when nothing else in the thing does."""
    return _pin("out", volts=volts, analog=analog, gives=gives, at=at, label=label, end=end, count=count, no=no, pulls_up=pulls_up, pulls_to=pulls_to, pulls_down=pulls_down)


def back(at=None, *, label=None, end=None, count=None, no=None):
    """The other lead of a motor, lamp or LED, on its way to ground or to a switch()."""
    return _pin("back", at=at, label=label, end=end, count=count, no=no)


def switch(limit, by, at=None, *, label=None, end=None, count=None, no=None, peak=None, rests_off=False):
    """A driver's output that joins a motor's or lamp's lead to ground when the pin `by` of the same thing says so. It
    carries `limit` mA all the time, and `peak` for a moment. `rests_off` when a resistor in it keeps it off while nothing
    drives `by`, as its schematic or its maker says."""
    return _pin("switch", limit=limit, by=by, at=at, label=label, end=end, count=count, no=no, peak=peak, rests_off=rests_off)


def bridge(limit, by, other, fed, at=None, *, label=None, end=None, count=None, no=None, peak=None, rests_off=False):
    """One of the two ends of a driver that turns a motor both ways. The pin `by` of the same thing puts it on plus, and else
    it is on ground. `other` is the end beside it, and the motor goes between the two. `fed` names the needs of the same thing
    that its current comes in by. `limit`, `peak` and `rests_off` are those of switch()."""
    if not moving.OPEN:
        raise ValueError(moving.NOT_YET)
    return _pin("bridge", limit=limit, by=by, other=other, fed=fed, at=at, label=label, end=end, count=count, no=no, peak=peak, rests_off=rests_off)


def pad(at=None, *, label=None, end=None, count=None, no=None):
    """Bare metal that only passes a wire on, to the pins `same` names: the plus pins of a servo board, or a cable's ends."""
    return _pin("pad", at=at, label=label, end=end, count=count, no=no)


def select(at=None, *, label=None, end=None, count=None, no=None):
    """A pin that is tied to plus or ground on purpose, like one that picks an address or switches a chip on."""
    return _pin("select", at=at, label=label, end=end, count=count, no=no)


@dataclass(frozen=True)
class Component:
    name: str
    record: dict


def component(name, pins, sources, same=(), one_of=(), own=None, runs=None, runs_like=None, motor=False, always=False, diode=False, proven=(), address=None, isolated=False, either=(), unsure=(), feels=None, pumps=None, face=None, comes_with=(), cells=None, battery=None):
    """What one thing to buy is: its pins, their limits, and who says so.

    name: what to ask for in the shop.
    pins: {"3V": supply(3.3, gives=600), "GND": ground()}, by the names printed on it. A module whose
        pads have no names printed beside them gets the names of the maker's drawing, and no="12", the number of the pad there.
    sources: [("what it says", "https://...", "the words as they stand on that page")], where each number was read. At
        least one. For what is printed on the thing itself, say that in place of the link and leave the words out.
        When the words stand in a drawing of a PDF and not in its text, the number of that page comes after them.
    same: pins that are one piece of metal inside, like [("V+", "1+", "2+")]. Its grounds always are, unless `isolated`.
    one_of: needs of which one is enough, like [("USB", "BAT")].
    own: mA it draws for itself, like a board with its screen on.
    runs: the board, when code goes on it, like "clue_nrf52840_express".
    runs_like: instead of runs, for a board nurb's book doesn't have: the id of the one there whose program runs on it too.
    motor: True for anything with a coil: a motor, a pump, a relay without a board, a solenoid.
    always: True for a motor that runs whenever there is power, like a fan.
    diode: True for a driver that has the diode a motor needs.
    proven: for a driver, the motors its maker sells it for, by their component's name: [("Submersible pump, 3 V", "https://...")].
    address: its address on I2C, like 0x40.
    either: leads that may be swapped, like [("red", "black")].
    unsure: what nobody published, in plain words.
    feels: for a soil sensor, ("water", what it gives in dry air, what it gives in water), in volts or as its chip counts. nurb
        runs the code through a pretend week with it.
    pumps: ml of water a pump gives in a second, for the same.
    face: what it looks like: read_guide(topic="part-faces"). Without it, a plain board with its names.
    comes_with: what else its package has for this, like [("screw", 5)].
    cells: for a battery holder, what goes in, how many and how it opens: ("AA battery", 3, "Slide its lid off.").
    battery: what gives the power, when it is a battery: {"kind": "lithium", "mah": 500, "charge": 500, "protected": True}.
    """
    if not isinstance(name, str) or not name.strip():
        raise ValueError("component() needs the name to ask for in the shop")
    if battery is not None:
        if not battery_kinds.OPEN:
            raise ValueError(f"{name}: nurb doesn't know batteries by their kind yet. Use a finished holder for AA or AAA batteries, or a USB power bank")
        try:
            battery = battery_kinds.clean(battery)
        except ValueError as why:
            raise ValueError(f"{name}: {why}") from None
    elif LOOSE.search(name) and "power bank" not in name.lower():
        raise ValueError(f"{name}: nurb doesn't help with loose lithium cells or homemade battery packs. Use a USB power bank, or a finished holder for AA or AAA batteries")
    if not isinstance(pins, dict) or not pins or not all(isinstance(p, str) and p.strip() and isinstance(it, Pin) for p, it in pins.items()):
        raise ValueError(f'{name} needs its pins, like pins={{"VCC": need(3.3), "GND": ground()}}')
    sources, proven = ([tuple(one) if isinstance(one, (tuple, list)) else (one,) for one in given or ()] for given in (sources, proven))
    if runs and runs_like:
        raise ValueError(f"{name}: say runs for a board of nurb's book, or runs_like for one that only runs the same program")
    linked = lambda rows, most=2: all(2 <= len(one) <= most and all(isinstance(s, str) and s.strip() for s in one[:3]) and all(type(page) is int and page > 0 for page in one[3:]) and circuit.link_ok(one[1]) for one in rows)  # noqa: E731
    if not linked(proven):
        raise ValueError(f'{name}: proven names the motor and where its maker says so, like proven=[("Submersible pump, 3 V", "https://...")]')
    if own is not None and (type(own) not in (int, float) or not 0 <= own < math.inf):
        raise ValueError(f"{name}: own is how many mA it draws for itself, not {own!r}")
    if address is not None and (type(address) is not int or not 0 <= address <= 127):
        raise ValueError(f"{name}: address is its number on I2C, like 0x40, not {address!r}")
    if not sources or not linked(sources, 4):
        raise ValueError(f'{name} needs where its numbers come from, like sources=[("3.3 to 5.5 V, 5 mA", "https://...")]')

    for one in sources:
        if len(one) > 2 and (why := quotes.problem(one[2])):
            raise ValueError(f"{name}: {why}")

    comes_with = [tuple(one) if isinstance(one, (tuple, list)) else (one,) for one in comes_with]
    if not all(len(one) == 2 and isinstance(one[0], str) and one[0].strip() and type(one[1]) is int and 0 < one[1] < 1000 for one in comes_with):
        raise ValueError(f'{name}: comes_with is what and how many, like comes_with=[("screw", 5)]')

    def groups(value, what):
        value = [list(one) for one in ([value] if value and isinstance(value[0], str) else value)]
        for p in [p for one in value for p in one]:
            has(p, what)
        return value

    def has(p, what):
        if p not in pins:
            raise ValueError(f"{name}: {what} names {p!r}, which is not one of its pins: {', '.join(pins)}")

    for p, it in pins.items():
        for other in it.get("fed", ()):
            has(other, f"{p}'s fed")
            if pins[other]["does"] != "need":
                raise ValueError(f"{name}: {p} is fed by {other}, so {other} has to be a need()")
        for k in ("by", "pulls_to", "other"):
            if k in it:
                has(it[k], f"{p}'s {k}")
        if it["does"] == "bridge" and (p == it["other"] or pins[it["other"]]["does"] != "bridge" or pins[it["other"]].get("other") != p or pins[it["other"]].get("by") == it["by"]):
            raise ValueError(f"{name}: {p} and {it['other']} are the two ends of one bridge(), so each names the other one, and each has a pin of its own in by=")
    record = {
        "name": " ".join(name.split()), "pins": {p: dict(it) for p, it in pins.items()}, "sources": [list(one) for one in sources],
        "unsure": [unsure] if isinstance(unsure, str) else list(unsure),
    }
    if face is not None:
        try:
            record["face"] = part_face.clean(face)
        except ValueError as exc:
            raise ValueError(f"{name}: {exc}") from None
    if cells is not None:
        if not (isinstance(cells, (tuple, list)) and len(cells) == 3 and all(isinstance(one, str) and one.strip() for one in (cells[0], cells[2])) and type(cells[1]) is int and 0 < cells[1] <= 16):
            raise ValueError(f'{name}: cells is what goes in, how many and how it opens, like ("AA battery", 3, "Slide its lid off.")')
        record["cells"] = list(cells)
    if battery is not None:
        if not any(it["does"] == "supply" for it in pins.values()):
            raise ValueError(f'{name}: a battery gives its power at a pin, like "red": supply(4.2, empty=3.0, gives=1000)')
        record["battery"] = battery
    if same:
        record["same"] = groups(same, "same")
    if one_of:
        record["one_of"] = groups(one_of, "one_of")
        if not all(pins[p]["does"] == "need" for one in record["one_of"] for p in one):
            raise ValueError(f"{name}: one_of names needs, the pins its power can come in by")
    if either:
        record["either"] = groups(either, "either")
    record.update({k: v for k, v in (("runs", runs or runs_like), ("like", bool(runs_like)), ("motor", bool(motor)), ("always", bool(always)), ("diode", bool(diode)), ("isolated", bool(isolated)), ("proven", [list(one) for one in proven]), ("comes_with", [list(one) for one in comes_with])) if v})
    if feels is not None and not (isinstance(feels, (tuple, list)) and len(feels) == 3 and feels[0] == "water" and all(type(v) in (int, float) and 0 <= v <= 65535 for v in feels[1:]) and feels[1] != feels[2]):
        raise ValueError(f'{name}: feels is ("water", what it gives in air, what it gives in water), like ("water", 2.6, 1.2), not {feels!r}')
    if pumps is not None and not (type(pumps) in (int, float) and 0 < pumps <= 1000):
        raise ValueError(f"{name}: pumps is how many ml of water it gives in a second, like 20, not {pumps!r}")
    record.update({k: v for k, v in (("own", own), ("address", address), ("feels", list(feels) if feels else None), ("pumps", pumps)) if v is not None})
    return Component(record["name"], record)


# ---------------------------------------------------------------- inside an @assembly


class _Undrawn:
    """A device without a shape, for wire() and plug() to name."""

    def __init__(self, called):
        self._nurb_called = called


class Said:
    """What an assembly said about its electronics, while it runs."""

    def __init__(self):
        self.devices, self.joins, self.programs, self.most, self.words, self.talks, self.tells, self.asks, self.waters, self.rooms, self.left_out, self.arms = {}, [], {}, {}, {}, {}, {}, {}, [], [], [], {}
        self.cords = []  # (its row, the solid drawn of it) for each cable of power_cable()
        self.own_board = None  # which wires own_board() took, and what it needs to lay the board out again
        self.nests = 0  # smaller assemblies with electronics of their own that use() placed


def _said(who):
    rec = _recorder(who)
    if rec.circuit is None:
        rec.circuit = Said()
    return rec, rec.circuit


def nest(rec, shape):
    """Remember a smaller assembly with electronics that use() placed, however it is moved after that."""
    if rec.circuit is None:
        rec.circuit = Said()
    rec.circuit.nests += 1
    shape._nurb_nest = rec.circuit.nests


def _word(value, what):
    if not isinstance(value, str) or not circuit.CALLED.fullmatch(value) or keyword.iskeyword(value):
        raise ValueError(f"{what} is one lowercase word, like \"pump\" or \"left_eye\", not {value!r}")
    return value


AXES = {"+X": (1, 0, 0), "-X": (-1, 0, 0), "+Y": (0, 1, 0), "-Y": (0, -1, 0), "+Z": (0, 0, 1), "-Z": (0, 0, -1)}
SIDES = ("above", "below", "left", "right", "in front", "behind")


def known(name, soldered=False, **size):
    """One of the bought parts nurb knows, as component() would return it: `known("air")`. Its page has the names:
    read_guide(topic="electronics-parts"). A load cell comes in sizes: known("load_cell", kg=1), and a board by its id
    in the size somebody measured. soldered=True is the same part with its holes in place of pins, as every design has it unless the person doesn't want to solder:
    read_guide(topic="soldering")."""
    from . import known_parts

    return known_parts.known(name, soldered, **size)


def chain(*boards, far=()):
    """Everything with the small 4-pin plug on one line, a cable from each to the next: chain(pico, air, screen).

    boards: what device() returned, in the order they lie in the case. The board with the program first: a CLUE, a Pico or another board, which
        takes the cable that ends in four single sockets, or a Pico and the screw board it sits in: chain(pico, screws, air).
    far: a list of those whose cable has to be 500 mm and not 300, like a sensor in a freezer: chain(pico, button, air, far=[air])
    The program finds the line by itself, and so do the ready pieces in it.
    """
    from . import known_parts

    return known_parts.chain(*boards, far=far)


def true_shape(kind, screen=()):
    """A part of its real size, with its holes and what stands on it: device(AIR, at * true_shape(AIR), called="air", front="+Z").

    It lies flat: the back of its board at z = 0 round the middle, the side with the printed names up (+Z), and its upper edge
    to the back (+Y). Its board, its chips and what looks out have their own colors. Turn it with the case. It needs a kind with a face, like all that known() returns.
    What is printed on it, its buttons and its gold edge show in every view by themselves, so never draw them.

    screen: what its screen shows, as flat shapes with their colors, a later one over an earlier one. In mm from the middle of the
        screen, x right and y up: true_shape(CLUE, screen=[(Pos(-6, 2) * Circle(4), "#ffffff"), (Text("21°", 8), "#8fd0ff")])."""
    from . import known_parts

    return known_parts.true_shape(kind, screen)


def device(kind, solid=None, *, called, front=None, top=None):
    """Put a bought thing with pins in the assembly. Returns the piece, to place and to give to wire().

    kind: what component() returned.
    solid: its shape, in the color of its face unless it has one. Leave it out for something nobody has to see, like a USB charger, or a board that mount_board() already holds.
    called: a short name for this one, like "soil". Code calls a switched motor by it.
    front: which way the side with its printed names looks, in the assembly as you return it: "-Y" for a board that stands
        with its screen towards the person, "+Z" for one that lies flat. With it the look inside the case shows the
        part's face and the way of its wires. Somewhere between two, take the nearer one.
    top: which way that side's upper edge points, "+Z" when you don't say, or "+Y" for one that lies flat.
    """
    _, said = _said("device()")
    if not isinstance(kind, Component):
        raise ValueError('device() needs what component() returned first, like device(CLUE, shape, called="clue")')
    if _word(called, "called") in said.devices:
        raise ValueError(f"two devices are called {called!r}. Give each a name of its own")
    for way, what in ((front, "front"), (top, "top")):
        if way is not None and way not in AXES:
            raise ValueError(f"device(): {what} is one of {', '.join(AXES)}, not {way!r}")
    if top is not None and (front is None or front[1] == top[1]):
        raise ValueError('device(): top goes with front and points another way, like front="-Y", top="+Z"')
    if solid is None:
        if front is not None:
            raise ValueError(f"device(): {called!r} has no shape, so nothing of it looks to the front")
        said.devices[called] = kind.record
        return _Undrawn(called)
    if (face := kind.record.get("face")) and color.coloring(color.settled(solid)) is None:
        # Somebody recognizes a green board and a cream pump, and nobody a gray block.
        solid = color.add_color(solid, part_face.BOARDS[face["color"]][0])
    out = making.made(solid, "bought", kind.name)
    out._nurb_called = called
    # How big it is from the front, for the picture of a thing nobody described: its two longest sides.
    long = sorted(solid.bounding_box().size, reverse=True)
    said.devices[called] = {**kind.record, "piece": None, "size": [round(v, 2) for v in long[:2]]}
    if front is not None:
        said.devices[called].update(front=list(AXES[front]), top=list(AXES[top or ("+Y" if front[1] == "Z" else "+Z")]))
    return out


def room(board, side, needs, why, *, at=None, wide=12.0):
    """Room a device needs beside it in the case, like for a plug and the bend of its cable. nurb measures what there
    really is after every build, says so in the look inside, and warns when it is less.

    board: what device() returned, with its `front`.
    side: "above", "below", "left" or "right" of it as somebody sees its front, "in front" or "behind".
    needs: how many mm. A straight USB plug and its bend take about 30.
    why: what for, as the person reads it: "For the USB plug and its bend".
    at: where along that side, in mm from the board's left top corner, x to the right and y down: one number along an
        edge, or (x, y) for in front and behind. The middle when left out.
    wide: how wide a strip has to be free, in mm.
    """
    rec, said = _said("room()")
    if rec.missing is not None:
        return
    called = getattr(board, "_nurb_called", None)
    if called not in said.devices:
        raise ValueError("room() needs what device() returned for the board")
    if "front" not in said.devices[called]:
        raise ValueError(f'room() can only tell what is {side} {called!r} when its device() says which way it looks, like front="-Y"')
    if side not in SIDES:
        raise ValueError(f"room(): side is one of {', '.join(SIDES)}, not {side!r}")
    flat = side in ("in front", "behind")
    numbers = [needs, wide, *(() if at is None else at if flat and isinstance(at, (tuple, list)) else (at,))]
    if not all(type(v) in (int, float) and math.isfinite(v) for v in numbers) or needs <= 0 or wide <= 0 or (at is not None and len(numbers) != (4 if flat else 3)):
        raise ValueError("room(): needs, wide and at are sizes in mm. at is one number along an edge, or (x, y) for in front and behind")
    if not isinstance(why, str) or not why.strip():
        raise ValueError('room() needs what it is for, like "For the USB plug and its bend"')
    said.rooms.append({"device": called, "side": side, "needs": needs, "why": " ".join(why.split()), "wide": wide, **({"at": numbers[2:]} if at is not None else {})})


def power_cable(power, board, pin="USB", *, via=(), floor=0.0, away=None, kind=None, at=None, out=None):
    """The cable that feeds the design, plugged in, as it really lies. Return it with the pieces. nurb draws the plug and the cable
    from the board's own port, over the places you name, down to the ground and a bit along it, never tighter than it bends.

    power, board: what device() returned for the charger and for the board, which has true_shape().
    pin: the board's pin that it goes into.
    via: places the middle of the cable goes through, in order, as (x, y, z) in the assembly: the opening, a channel, a clip.
        Give a clip's place too, because there the cable is held.
    floor: how high the table is that it comes down to.
    away: which way it goes on along the table, "+Y" to the back. By itself it goes on the way it left the case.
    kind: the plug, when the charger's component() doesn't say it: "usb-micro", "usb-c", "usb-b" or "barrel".
    at, out: only for a part nurb doesn't know, where its port opens and which way: at=(0, 12, 60), out="+Z".
    """
    from . import cords

    rec, said = _said("power_cable()")
    ends = [getattr(one, "_nurb_called", None) for one in (power, board)]
    if not all(one in said.devices for one in ends):
        raise ValueError("power_cable() needs what device() returned for the charger and for the board")
    record, feeds = said.devices[ends[1]], said.devices[ends[0]]
    if pin not in record["pins"]:
        raise ValueError(f"{record['name']} has no pin {pin!r}. It has {', '.join(record['pins'])}")
    kind = kind or next((it["end"] for it in (*feeds["pins"].values(), record["pins"][pin]) if it.get("end") in cords.PLUGS), "usb-micro")
    if kind not in cords.PLUGS:
        raise ValueError(f"power_cable(): kind is one of {', '.join(cords.PLUGS)}, not {kind!r}")
    for way, what in ((away, "away"), (out, "out")):
        if way is not None and way not in AXES:
            raise ValueError(f"power_cable(): {what} is one of {', '.join(AXES)}, not {way!r}")
    if away is not None and away[1] == "Z":
        raise ValueError('power_cable(): away goes along the table, like "+Y" to the back')
    if (at is None) != (out is None):
        raise ValueError('power_cable(): at and out go together, like at=(0, 12, 60), out="+Z"')
    places = [at] * (at is not None) + list(via)
    if not all(isinstance(one, (tuple, list)) and len(one) == 3 and all(type(v) in (int, float) and math.isfinite(v) for v in one) for one in places):
        raise ValueError("power_cable(): each place is (x, y, z) in mm")
    if at is not None:
        start, way = np.array(at, dtype=float), np.array(AXES[out], dtype=float)
        found = start, way, np.array(AXES["+Y" if out[1] == "Z" else "+Z"], dtype=float)
    elif (found := cords.port(board, record, pin)) is None:
        raise ValueError(f"nurb doesn't know where {pin!r} of the {record['name']} is on this shape. Take true_shape() for it, uncut, or say it: at=(x, y, z), out=\"+Z\"")
    r, stiff = cords.THICK[kind], sum(cords.PLUGS[kind][2:])
    pieces, tight, held = cords.laid(found[0], found[1], stiff, [np.array(one, dtype=float) for one in via], float(floor), r, None if away is None else np.array(AXES[away], dtype=float))
    points = cords.sampled(pieces)
    low = np.flatnonzero(points[:, 2] < floor + r + 0.1)
    row = {
        "from": ends[1], "pin": pin, "power": ends[0], "kind": kind, "r": r, "bend": min([cords.BEND, *(piece[-1] for piece in pieces if piece[0] == "arc")]), "weight": cords.WEIGHT[kind], "stiff": stiff, "floor": float(floor),
        "long": round(float(np.linalg.norm(np.diff(points, axis=0), axis=1).sum()), 1), "points": [[round(float(v), 3) for v in one] for one in points],
        "held": [[float(v) for v in one] for one in held], "lies": int(low[0]) if len(low) else None, **({"tight": tight} if tight else {}),
    }
    solid = obstacle(cords.drawn(pieces, found[1], found[2], kind, r), cords.NAMES[kind == "barrel"])
    said.cords.append((row, solid))
    return solid


def left_out(name, why):
    """Something of the list the person saw first that the design doesn't need after all. nurb tells them, with the reason.

    name: what it is called on that list: "Round magnets, 10 x 3 mm".
    why: the reason, in a sentence for them: "The box is heavy enough to stay where it is."
    Only for what really isn't needed. What holds, joins or feeds something belongs in the design.
    """
    _, said = _said("left_out()")
    if not all(isinstance(words, str) and words.strip() for words in (name, why)):
        raise ValueError('left_out() needs the name and a reason for the person, like left_out("Round magnets", "The box is heavy enough to stay where it is.")')
    said.left_out.append({"name": " ".join(name.split())[:60], "why": " ".join(why.split())[:200]})


def servo_arm(servo, piece, at, to, arm="two sides", over=False):
    """What a servo turns, and where it stands as it is drawn. Assemble makes the steps out of it: the servo turned to `at`
    first, then the arm from its bag, the piece, and the smallest screw.

    servo: what device() returned, with its `front`, and `top` the way its shaft points.
    piece: the printed piece it turns, as you return it.
    at: the angle the program gives servo.turn() for the piece as it is drawn, 0 to 180.
    to: the angle at the other end of its way.
    arm: which one of the bag: "two sides", "one side" or "cross". Its groove in the piece is 5.6 mm wide and 34 mm long for "two sides".
    over: True when the arm lies on the far side of the piece and holds it down, False when it is between servo and piece.
    """
    from .wiring_arm import ARMS

    rec, said = _said("servo_arm()")
    if rec.missing is not None:
        return
    called = getattr(servo, "_nurb_called", None)
    if "front" not in said.devices.get(called, {}):
        raise ValueError('servo_arm() needs what device() returned for the servo, with the way it looks and the way its shaft points: front="-Y", top="+Z"')
    if not all(type(v) in (int, float) and 0 <= v <= 180 for v in (at, to)) or at == to:
        raise ValueError("servo_arm(): at and to are two different angles from 0 to 180, the ones the program gives servo.turn()")
    if arm not in ARMS:
        raise ValueError(f"servo_arm(): arm is one of {', '.join(ARMS)}, not {arm!r}")
    said.arms[called] = {"at": at, "to": to, "kind": arm, **({"over": True} if over else {})}, piece


def _end(said, end):
    """((nest or None, called), pin) of one end of a wire."""
    if not isinstance(end, (tuple, list)) or len(end) != 2 or not isinstance(end[1], str):
        raise ValueError('each end of a wire is a piece and one of its pins, like (soil, "AOUT")')
    piece, pin = end
    called, nest, devices = getattr(piece, "_nurb_called", None), None, said.devices
    if called is None and (nest := getattr(piece, "_nurb_nest", None)) is not None:
        devices = piece._nurb_scene.circuit["devices"]
        called, _, pin = pin.partition(".")
        if called not in devices:
            raise ValueError(f"{piece.label} has no device called {called!r}. Name one of {', '.join(devices)} and its pin, like \"{next(iter(devices))}.{next(iter(devices[next(iter(devices))]['pins']))}\"")
    if called not in devices:
        raise ValueError(f"{getattr(piece, 'label', '') or 'this piece'!r} has no pins. A wire goes to what device() returned")
    pin = devices[called].get("once", {}).get(pin, pin)
    if pin not in devices[called]["pins"]:
        raise ValueError(f"{devices[called]['name']} has no pin {pin!r}. It has {', '.join(devices[called]['pins'])}")
    return (nest, called), pin


def _once(piece, pin):
    """What a pin is called now that had this name in an older nurb, or None."""
    _, said = _said("wire()")
    return said.devices.get(getattr(piece, "_nurb_called", None), {}).get("once", {}).get(pin)


def _join(who, kind, pairs, through, **more):
    rec, said = _said(who)
    if rec.missing is not None:
        return  # a dry run, where a smaller assembly is only a block
    if more.get("how") is not None and (not isinstance(more["how"], str) or not more["how"].strip()):
        raise ValueError(f'{who}: how is what the hands do, like how="under the screw"')
    if "signals" in more and more["signals"] and getattr(pairs[0][0][0], "_nurb_nest", None) is not None:
        # The record names pins without the device they are on, which is already in the pair.
        named = {p.partition(".")[2]: name for p, name in more["signals"].items()}
        if len(named) < len(more["signals"]):
            raise ValueError(f"{who}: two things in this smaller assembly have a pin of the same name. Write one plug() for each")
        more["signals"] = named
    if more.get("signals"):
        more["signals"] = {_end(said, (pairs[0][0][0], p))[1]: name for p, name in more["signals"].items()} if getattr(pairs[0][0][0], "_nurb_nest", None) is None else more["signals"]
    said.joins.append(({"kind": kind, **{k: v for k, v in more.items() if v is not None}}, [(_end(said, a), _end(said, b)) for a, b in pairs], through))


def wire(a, b, color, signal=None, how=None, through=None, solder=False):
    """One wire between two pins. Call these in the order the hands do them: Assemble keeps it.

    a, b: a piece and the name of its pin, like (soil, "AOUT"). For one inside a smaller assembly, (leg, "knee.SIG").
    color: the color of the wire, "red".
    signal: what the code calls it, "soil", when a board reads or sets it. A motor behind a switch() needs none.
    how: how it is held at the end, "under the screw".
    through: the printed piece it is pushed through first, as you return it.
    solder: True to solder two ends that don't hold each other by themselves, like the bare wires of a pump and of a battery
        holder. A wire to a "hole" is always soldered: read_guide(topic="soldering").
    """
    if not isinstance(color, str) or not color.strip():
        raise ValueError('wire() needs the color of the wire, like "red"')
    # A wire that belongs to the part has the color it has there, whatever an older nurb called it.
    color = next((new for piece, pin in (a, b) if isinstance(pin, str) and (new := _once(piece, pin)) and pin == color.strip()), color)
    _join("wire()", "wire", [(a, b)], through, color=color.strip(), signal=None if signal is None else _word(signal, "signal"), how=how, solder=True if solder else None)


def plug(a, b, pins, how=None, through=None, signals=None):
    """Several pins joined in one move of the hand: a plug, or a board on another board.

    pins: {pin of a: pin of b}. A USB plug brings its ground along: {"USB": "USB", "GND": "GND"}.
    signals: {pin of a: what the code calls it}, for a screen or another board that sits on the pins.
    """
    if not isinstance(pins, dict) or not pins:
        raise ValueError('plug() needs which pin meets which, like {"3V": "3V", "GND": "GND"}')
    if signals is not None and (not isinstance(signals, dict) or not signals or not signals.keys() <= pins.keys()):
        raise ValueError('plug(): signals names pins of the first piece that this plug joins, like {"DC": "screen_dc"}')
    _join("plug()", "plug", [((a, x), (b, y)) for x, y in pins.items()], through, how=how, signals={p: _word(name, "a signal") for p, name in signals.items()} if signals else None)


def own_board(pico, *parts, size):
    """A circuit board of the person's own that takes the place of the loose wires between a Pico and these parts. Returns the
    board, in its place under the Pico, to return with the other pieces. Only when somebody asks for one, or makes several.

    pico: what device() returned for a Pico, in its real size and in its place from over_board(), with its chips up:
        front="+Z", and `top` the way its USB plug looks.
    parts: what device() returned for everything that is wired to the Pico, because its pins sit in the board and no loose wire gets to them.
        known("soil"), known("servo") and known("driver_cable") plug in. The wires of anything else, with holes or bare ends, are soldered into holes of their own.
    size: (length, width) in mm. The Pico lies along the length with its USB plug at the end, so (60, 45) or more.
    Write every wire first, as without a board, and call this after them. nurb moves those between the Pico and these parts onto the board.
    A screw goes in each corner: mount_board(box, (60, 45), at=..., ports=False) makes the posts.
    The case leaves 1 mm or more round everything that goes in: 13 x 8.5 mm for the USB plug, 24 mm from the board up to the lid. nurb measures both.
    """
    if not boards_own.OPEN:
        raise ValueError(boards_own.NOT_YET)
    from .known_parts import USED, chips_up

    rec, said = _said("own_board()")
    size = boards_own.size_ok(size)
    if rec.missing is not None:
        from build123d import Box

        return making.made(Box(*size, boards_own.THICK), "bought", "Circuit board")
    names = [getattr(piece, "_nurb_called", None) for piece in (pico, *parts)]
    if any(name not in said.devices for name in names) or len(set(names)) < len(names):
        raise ValueError("own_board() takes what device() returned, each once: the Pico first, then every part that plugs into the board")
    if len(names) < 2:
        raise ValueError("own_board() needs at least one part that plugs into the board, after the Pico")
    if "board" in said.devices:
        raise ValueError('there is one own_board() in a design, and nurb calls it "board". Give the other device another name')
    hub, *names = names
    here = said.devices[hub]
    if here.get("runs") not in boards_own.footprints.MODULES or "front" not in here:
        raise ValueError(f"own_board() is for a Raspberry Pi Pico so far, with its shape, front= and top=. {here['name']} is none")
    if any(pin.get("end") == "hole" for pin in here["pins"].values()):
        raise ValueError(f'{hub!r} has no pins, because it is known(..., soldered=True). On a board of its own the Pico sits in sockets: take known("pico"), true_shape() too')
    moved = {name: _onto_board(said, hub, name) for name in names}
    if left := next((other for (one, pin), (other, _) in _joined(said) if one == (None, hub) and pin in USED and other[1] not in names), None):
        raise ValueError(f"{left[1]!r} is wired to the Pico and not in own_board(). The Pico's pins sit in the board, so no loose wire gets to them: put it on the board too")
    rows = [{"called": name, "title": _title(said, name), "pins": pins, **({"solder": True} if _solders_in(said, name, [p for p, _, to in pins if to]) else {})} for name, pins in moved.items()]
    solder = {row["called"] for row in rows if "solder" in row}
    laid = boards_own.lay(size, (hub, here["runs"]), rows)
    chips_up(pico, here)
    place = boards_own.under(pico, here["front"], here["top"])
    board = making.made(place * boards_own.solid(laid, hub, solder), "bought", f"Circuit board, {size[0]:g} × {size[1]:g} mm")
    board._nurb_called = "board"

    used = [p for p in USED if p in here["pins"]]
    top = [round(v, 6) for v in (place * _at((0, 1, 0))).position - place.position]
    here.update(face=part_face.clean(boards_own.pico_face()), top=top)
    pins, same = {p: dict(pad(end="socket", count=here["pins"][p].get("count", 1))) for p in used}, {p: [p] for p in used}
    for name, row in moved.items():
        for pin, label, to in row:
            mine = boards_own.pin_of(name, pin)
            pins[mine] = dict(pad(label=label, end="hole" if name in solder else "servo" if said.devices[name]["pins"][pin].get("end") == "servo" else "pin"))
            if to:
                same[to].append(mine)
    said.devices["board"] = {
        "name": board.label, "pins": pins, "same": [group for group in same.values() if len(group) > 1], "sources": [["Which pins are joined", "this design"]], "unsure": [],
        "piece": None, "size": list(size), "face": part_face.clean(boards_own.face(laid, hub, solder)), "front": list(here["front"]), "top": top,
    }
    said.own_board = {"module": hub, "size": list(size), "rows": rows, "wires": []}
    joins, plugs = [({"kind": "plug", "how": "All forty pins go into the two black rows"}, [(((None, hub), p), ((None, "board"), p)) for p in used], None)], {}
    for join, pairs, through in said.joins:
        name = next((n for n in names if all({a[0], b[0]} == {(None, n), (None, hub)} for a, b in pairs)), None)
        if name is None:
            joins.append((join, pairs, through))
            continue
        said.own_board["wires"] += [[[a[0][1], a[1]], [b[0][1], b[1]]] for a, b in pairs]
        ends = [next(end for end in pair if end[0] == (None, name)) for pair in pairs]
        onto = [(end, ((None, "board"), boards_own.pin_of(name, end[1]))) for end in ends]
        if said.devices[name]["pins"][ends[0][1]].get("end") == "socket" or name in solder:
            joins.append((join, onto, through))
            continue
        # One block goes on in one move, whatever its wires are.
        if name not in plugs:
            plugs[name] = {"kind": "plug", "signals": {}}, [], through
            joins.append(plugs[name])
        more, on, _ = plugs[name]
        on.extend(onto)
        more["signals"].update({ends[0][1]: join["signal"]} if "signal" in join else {end[1]: join["signals"][end[1]] for end in ends if end[1] in join.get("signals", {})})
    said.joins = joins
    return board


def over_board(size, standoff=6.0):
    """Where the Pico lies over a circuit board of its own, so nobody has to work it out: at * over_board((60, 45)) * true_shape(PICO).

    size, standoff and `at` are the ones mount_board() gets for the posts: `at` is the case's floor under the middle of the board.
    The length lies along x and the USB plug looks to -x, until `at` turns it: with at = Pos(0, 0, 3) * Rot(0, 0, -90) it looks to +Y."""
    from build123d import Pos, Rot

    if not boards_own.OPEN:
        raise ValueError(boards_own.NOT_YET)
    w, h = boards_own.size_ok(size)
    deep, long = boards_own.footprints.MODULES["raspberry_pi_pico"].size
    return Pos(boards_own.LEFT + long / 2 - w / 2, boards_own.BELOW + deep / 2 - h / 2, standoff + boards_own.THICK + boards_own.OVER) * Rot(0, 0, 90)


def _joined(said):
    """Each pair of ends that a wire or a plug joins, both ways round."""
    for _, pairs, _ in said.joins:
        for a, b in pairs:
            yield a, b
            yield b, a


def _solders_in(said, name, pins):
    """Whether its wires are soldered into holes of the board, because it has no plug that goes onto pins there."""
    return all(said.devices[name]["pins"][p].get("end") in ("hole", "bare", "pin") for p in pins)


def _onto_board(said, hub, name):
    """[[pin, the word printed beside it, the Pico's pin or None]] of the row this part goes on, in the order of its pins."""
    kind = said.devices[name]
    to = {}
    for mine, other in _joined(said):
        if mine[0] == (None, name) and other[0] == (None, hub) and to.setdefault(mine[1], other[1]) != other[1]:
            raise ValueError(f"{mine[1]} of {name!r} goes to two pins of the Pico. One is enough")
    if not to:
        raise ValueError(f"no wire goes from {name!r} to the Pico. Write every wire() first, and own_board() after them. On a board nothing hangs on a chain(): wire() each thing to the Pico, two may share GP4 and GP5")
    does = lambda p: said.devices[hub]["pins"][to[p]]["does"]  # noqa: E731
    order = sorted(to, key=lambda p: {"ground": 0, "supply": 1, "need": 1}.get(does(p), 2))
    if _solders_in(said, name, to) or kind["name"] in boards_own.footprints.CABLES:
        pass
    elif checked := boards_own.footprints.block(kind["name"]):
        order = [pad.pin for pad in checked.pads]
    else:
        raise ValueError(f"{name!r} ends in sockets or in a plug, and no solder goes there. Take it as known(..., soldered=True), with true_shape() too, or a cable whose ends are bare wires. For one of your own component() says where solder goes, with end=\"hole\" or end=\"bare\"")
    if lost := [p for p in to if p not in order]:
        raise ValueError(f"{lost[0]} of {name!r} is not on its plug")
    return [[p, _label(said, hub, name, p, to.get(p)), to.get(p)] for p in order]


def _behind(said, name, pin=None):
    """(thing, pin) that a cable leads to, or the thing itself."""
    kind = said.devices[name]
    if any(it["does"] != "pad" for it in kind["pins"].values()):
        return name, pin
    mine = {p for group in kind.get("same", ()) if pin is None or pin in group for p in group}
    return next(((other[0][1], other[1]) for one, other in _joined(said) if one[0] == (None, name) and one[1] in mine and other[0][0] is None and "runs" not in said.devices[other[0][1]]), (name, pin))


def _title(said, name):
    """What is printed beside a row: what the thing does for the person, so a driver is called after its motor."""
    thing, _ = _behind(said, name)
    switched = [((None, thing), p) for p, it in said.devices[thing]["pins"].items() if it["does"] == "switch"]
    thing = next((other[0][1] for one, other in _joined(said) if one in switched and other[0][0] is None), thing)
    words = thing.replace("_", " ")
    return words[:1].upper() + words[1:]


def _label(said, hub, name, pin, to):
    """GND, 5V, 3V3, or what the pin is called on the thing at the end of the cable."""
    it = said.devices[hub]["pins"].get(to, {})
    if it.get("does") == "ground":
        return "GND"
    if it.get("does") == "supply":
        return f"{it['volts']:g}V".replace("3.3V", "3V3")
    thing, far = _behind(said, name, pin)
    return (said.devices[thing]["pins"][far].get("label") or far).removeprefix("QT ")[:8]


def runs(board, program, most=None, says=None, numbers=None, tries=None, talks_to=None, called=None, tells=None, asks=None):
    """Say which program of the project runs on this board, by its name.

    most: how long what it switches may run: {"pump": (3, 7)} is 3 seconds at a time and 7 times in any 24 hours. nurb holds the
        program to it in a pretend week.
    says: a sentence for people for each state the program prints, like {"guarding": "The fox is watching the cookies."}.
        A number in it is one of the program's line: "It heard {barks} barks."
    numbers: what a number in that line is called, and its unit: {"temp_c": ("Freezer", "°C")}.
    tries: how somebody sees it work: ("Walk past in the dark.", "It glows.", "glowing").
    """
    rec, said = _said("runs()")
    if rec.missing is not None:
        return
    on = getattr(board, "_nurb_called", None)
    if on not in said.devices:
        raise ValueError("runs() needs what device() returned for the board")
    if "runs" not in said.devices[on]:
        raise ValueError(f"nurb can't put code on {said.devices[on]['name']}: its component() doesn't say which board it runs= as")
    said.programs[on] = _word(program, "the program's name")
    if most is not None:
        if not isinstance(most, dict) or not all(isinstance(two, (tuple, list)) and len(two) == 2 and all(type(v) in (int, float) and 0 < v <= 86400 for v in two) for two in most.values()):
            raise ValueError('runs(): most is the seconds at a time and the times in a day for each motor, like most={"pump": (3, 7)}')
        if lost := [motor for motor in most if motor not in said.devices]:
            raise ValueError(f"runs(): most names {lost[0]!r}, and no device() is called that")
        said.most[on] = {motor: list(two) for motor, two in most.items()}
    if talks_to is not None or called is not None or tells is not None or asks is not None:
        try:
            if asks is not None:
                if not talks_to and tells is None:
                    raise ValueError("asks is for a program that goes online. Say where to, with talks_to= or tells=")
                said.asks[on] = going_online.questions(asks)
            hosts = going_online.hosts(talks_to or ())
            if called is not None or tells is not None:
                said.tells[on] = going_online.sentences(called, tells)
                hosts = going_online.hosts(list(dict.fromkeys([*hosts, going_online.RELAY])))
            elif going_online.RELAY in hosts:
                raise ValueError(f"{going_online.RELAY} is for messages to a phone. Leave it out, and say which: called=\"the freezer alarm\", tells={{\"too_warm\": \"The freezer is getting warm.\"}}")
            said.talks[on] = hosts
        except ValueError as why:
            raise ValueError(f"runs(): {why}") from None
    if says is not None or numbers is not None or tries is not None:
        try:
            said.words[on] = own_words.kept(says or {}, numbers or {}, tries)
        except ValueError as why:
            raise ValueError(f"runs(): {why}") from None


def water(pump, holds, catches):
    """How much water a pump can move, and what catches all of it if it never stops.

    pump: what device() returned for the pump.
    holds: what it drinks from and how much goes in, in ml, like ("glass", 190).
    catches: where the water ends up, and how much that holds, like ("saucer", 260). Work both out from the design's sizes.
    """
    rec, said = _said("water()")
    if rec.missing is not None:
        return
    called = getattr(pump, "_nurb_called", None)
    if called not in said.devices:
        raise ValueError("water() needs what device() returned for the pump")
    row = {"pump": called}
    for key, given in (("holds", holds), ("catches", catches)):
        ok = isinstance(given, (tuple, list)) and len(given) == 2 and isinstance(given[0], str) and 0 < len(given[0].strip()) <= 40
        if not ok or type(given[1]) not in (int, float) or not 0 < given[1] < 1e6:
            raise ValueError(f'water(): {key} is a name and how many ml, like ("glass", 190), not {given!r}')
        row[key] = [given[0].strip(), round(float(given[1]), 1)]
    said.waters.append(row)


def settled(rec, returned, at):
    """The assembly's plain record, once it is known what it returned. `at` is {id(piece): its place}."""
    from . import cords

    said, cables = rec.circuit, []
    pieces = {}
    for solid in returned:
        if id(solid) in at and (called := getattr(solid, "_nurb_called", None)) is not None:
            if called in pieces:
                raise ValueError(f"{called!r} is returned twice. Call device() once for each, with a name of its own")
            pieces[called] = str(at[id(solid)])
    devices, joins, programs, prefix, most, words, talks, tells, waters, rooms, left = {}, [], {}, {}, dict(said.most), dict(said.words), dict(said.talks), dict(said.tells), [], [], []
    asks = dict(said.asks)

    def add(called, record):
        if called in devices:
            raise ValueError(f"two devices are called {called!r}, one of them in a smaller assembly. Give each a name of its own")
        devices[called] = record

    nests = [solid for solid in returned if id(solid) in at and getattr(solid, "_nurb_nest", None) is not None]
    names = [re.sub(r"\W", "_", solid.label.lower()) for solid in nests]
    own = [called for solid in nests for called in solid._nurb_scene.circuit["devices"]] + list(said.devices)
    for n, (solid, name) in enumerate(zip(nests, names)):
        # Four legs are four knees: leg_1_knee to leg_4_knee, or front_left_knee when each leg has a label of its own.
        same, twice = names.count(name) > 1, any(own.count(called) > 1 for called in solid._nurb_scene.circuit["devices"])
        before = f"{name}_{names[: n + 1].count(name)}_" if same else f"{name}_" if twice else ""
        where = f"{name} {names[: n + 1].count(name)}" if same else name
        prefix[solid._nurb_nest] = before
        inner, place = solid._nurb_scene.circuit, str(at[id(solid)])
        for called, record in inner["devices"].items():
            turned = {k: [round(v, 6) for v in (solid.location * _at(record[k])).position - solid.location.position] for k in ("front", "top") if k in record}
            add(before + called, {
                **record, **turned, **({"piece": f"{place}.{record['piece']}"} if "piece" in record else {}),
                **({"arm": {**record["arm"], "piece": f"{place}.{record['arm']['piece']}"}} if "arm" in record else {}),
                "inside": f"{where} {record['inside']}" if "inside" in record else where.replace("_", " "), "own_name": record.get("own_name", called),
            })
        for join in inner["joins"]:
            joins.append({
                **join, "pairs": [[[before + d, p] for d, p in pair] for pair in join["pairs"]],
                **({"signal": before + join["signal"]} if "signal" in join else {}),
                **({"signals": {p: before + name for p, name in join["signals"].items()}} if "signals" in join else {}),
                **({"cable": before + join["cable"]} if "cable" in join else {}),
                **({"through_piece": f"{place}.{join['through_piece']}"} if "through_piece" in join else {}),
            })
        programs.update({before + called: program for called, program in inner["programs"].items()})
        talks.update({before + board: list(row) for board, row in inner.get("talks", {}).items()})
        tells.update({before + board: row for board, row in inner.get("tells", {}).items()})
        asks.update({before + board: row for board, row in inner.get("asks", {}).items()})
        most.update({before + board: {before + motor: two for motor, two in row.items()} for board, row in inner.get("most", {}).items()})
        words.update({before + board: row for board, row in inner.get("words", {}).items()})
        waters += [{**row, "pump": before + row["pump"]} for row in inner.get("water", ())]
        rooms += [{**one, "device": before + one["device"]} for one in inner.get("rooms", ())]
        left += inner.get("left_out", ())
        cables += [cords.turned({**row, "from": before + row["from"], "power": before + row["power"]}, solid.location) for row in inner.get("cords", ())]
    for called, record in said.devices.items():
        if "piece" in record:
            if called not in pieces:
                raise ValueError(f"device {called!r} was not returned. Return what device() gave, after any Pos() and Rot()")
            record = {**record, "piece": pieces[called]}
        if called in said.arms:
            arm, on = said.arms[called]
            if id(on) not in at:
                raise ValueError(f"{getattr(on, 'label', '') or 'the piece'!r} in servo_arm() is not one of the pieces returned. Call it last, with the piece exactly as you return it")
            record = {**record, "arm": {**arm, "piece": str(at[id(on)])}}
        add(called, record)
    if any(solid is not None and (made := making.of(solid)) and re.search(r"\bAAA?\b.*\bbatter(y|ies)\b", made.name) and not re.search(r"holder|box|case", made.name, re.I) for solid in returned):
        devices = {called: {k: v for k, v in record.items() if k != "cells"} for called, record in devices.items()}  # it draws them itself
    for join, pairs, through in said.joins:
        for (nest, _), _ in [end for pair in pairs for end in pair]:
            if nest is not None and nest not in prefix:
                raise ValueError("a wire goes to a smaller assembly that was not returned. Return what use() gave, after any Pos() and Rot()")
        named = lambda end: [prefix.get(end[0][0], "") + end[0][1], end[1]]  # noqa: E731
        row = {**join, "pairs": [[named(a), named(b)] for a, b in pairs]}
        if through is not None:
            if id(through) not in at:
                raise ValueError(f"{getattr(through, 'label', '') or 'a piece'!r} in through= is not one of the pieces returned. Call wire() last, with the piece exactly as you return it")
            row.update(through=(getattr(through, "label", "") or "piece").replace("_", " "), through_piece=str(at[id(through)]))
        joins.append(row)
    programs.update(said.programs)
    if len(devices) > circuit.MOST_DEVICES or len(joins) > circuit.MOST_JOINS:
        raise ValueError(f"nurb checks up to {circuit.MOST_DEVICES} devices and {circuit.MOST_JOINS} wires in one design")
    waters += said.waters
    rooms += [boards_own.room_turned(one) if said.own_board and one["device"] == said.own_board["module"] else one for one in said.rooms]
    left += said.left_out
    for row, solid in said.cords:
        if not any(solid is one for one in returned):
            raise ValueError("the cable of power_cable() was not returned. Return it with the pieces, exactly as it came")
        cables.append(row)
    return {"devices": devices, "joins": joins, "programs": programs, **({"most": most} if most else {}), **({"words": words} if words else {}), **({"talks": talks} if talks else {}), **({"tells": tells} if tells else {}), **({"asks": asks} if asks else {}), **({"water": waters} if waters else {}), **({"rooms": rooms} if rooms else {}), **({"left_out": left} if left else {}), **({"cords": cables} if cables else {}), **({"own_board": said.own_board} if said.own_board else {})}


def _at(point):
    from build123d import Pos

    return Pos(*point)


def looks(scene):
    """What a person sees round the electronics: the names of what is only shown, and whether every printed piece still has nurb's own color."""
    printed = [solid for solid in (*scene.statics, *(hinge.solid for hinge in scene.hinges)) if getattr(solid, "_nurb_instances", ())]
    colored = any(one for solid in printed for one, *_ in color.placed_bodies(solid) or ())
    fed = {row["power"] for row in scene.circuit.get("cords", ())}
    cable = next((label for solid in (*scene.obstacles, *scene.statics) if not fed and not hasattr(solid, "_nurb_called") and batteries.CABLE.search(label := str(solid.label)[:60])), None)
    return {"shown": [str(solid.label)[:60] for solid in scene.obstacles][:20], "plain": bool(printed) and not colored, **({"cable": cable} if cable else {})}


def unseen(shape, hardware=()):
    """{name: count} of what is bought and drawn nowhere, for the list of what to get, with the single wires. A board that
    mount_board() holds is on the hardware's own list."""
    record = getattr(getattr(shape, "_nurb_scene", None), "circuit", None)
    names = [it["name"] for it in record["devices"].values() if "piece" not in it] if record else []
    held = {row["name"].lower(): row["count"] for row in hardware}
    out = {name: left for name in dict.fromkeys(names) if (left := names.count(name) - held.get(name.lower(), 0)) > 0}
    return {**circuit.sold_as(out), **(circuit.jumpers(record) if record else {})}
