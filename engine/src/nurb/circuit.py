"""What a design's electronics are, as plain data, and what plain code says about them.

The build worker hands over a record of the bought things, their pins and what is joined to
what (`electronics.py` writes it). Everything here runs outside the build, in the serve: a
stranger's design can't claim that its wiring passed, and a change to a program is checked
without building a shape. Standard library only, and nothing here runs anybody's code.

The record: {"devices": {called: {"name", "pins": {pin: {"does", ...}}, "sources", ...}},
"joins": [{"kind", "pairs": [[[called, pin], [called, pin]]], ...}], "programs": {called: name}}.
"""

import json
import math
import re

from . import batteries, battery_kinds, board_book, cords, footprints, going_online, moving, own_words, part_face, programs, quotes, robot_stand, sketches
from .board_book import CODE

FAIL, WARN = "fail", "warn"
ORDER = {FAIL: 0, WARN: 1}
DOES = ("supply", "need", "ground", "io", "out", "back", "switch", "bridge", "pad", "select")
OHMS = ("pulls_up", "pulls_down")
VOLTS, CURRENT = ("volts", "low", "high", "reads", "empty"), ("gives", "takes", "peak", "limit", "charges")  # in V and in mA
# How a pin is held. These take a single wire, and every other word is the kind of a plug, like "usb-c", which only fits its own kind.
# A "block" is several sockets in one housing, so it never goes onto pins that aren't neighbors.
LOOSE = ("pin", "socket", "block", "hole", "screw", "clamp", "bare")
END = re.compile(r"[a-z][a-z0-9-]{1,19}")
DIRECT = [{"pin", "socket"}, {"bare", "screw"}, {"bare", "clamp"}, {"pin", "screw"}]
JUMPER = [
    ({"pin"}, "Jumper wire, socket to socket"), ({"socket"}, "Jumper wire, pin to pin"),
    ({"pin", "clamp"}, "Jumper wire, socket to pin"), ({"socket", "screw"}, "Jumper wire, pin to pin"), ({"socket", "clamp"}, "Jumper wire, pin to pin"),
    ({"block", "pin"}, "Jumper wire, pin to socket"), *(({"block", other}, "Jumper wire, pin to pin") for other in ("block", "socket", "screw", "clamp")),
    ({"screw"}, "Jumper wire, pin to pin"), ({"clamp"}, "Jumper wire, pin to pin"), ({"screw", "clamp"}, "Jumper wire, pin to pin"),
]
# What can be soldered to each other. A socket or a clamp melts, and a plug has a socket of its own.
SOLDERS = {"hole", "bare", "pin"}
SOLDER, SHRINK, HOOKUP = "Solder, 0.8 mm, with a rosin core", "Heat-shrink tube, 3 mm", "Stranded hookup wire, 22 AWG"
THICK = 1.6  # mm, with what is round its strands
CARRIES = 3000  # mA that nurb lets through such a wire. It carries more in the open, and here it lies in a closed box beside others
CALLED = re.compile(r"[a-z][a-z0-9_]{0,59}")
SCHEME = re.compile(r"\s*[a-z][a-z0-9+.-]*:(?!\s)", re.I)
MOST_DEVICES, MOST_PINS, MOST_JOINS, MOST_ROOMS = 100, 2000, 1000, 50
SIDES = ("above", "below", "left", "right", "in front", "behind")
MOST_VOLTS = 30  # above this nurb doesn't help, and mains is far above it
SURVIVES = 60  # a part may take more than nurb lets a design give it
SLACK = 0.05  # V
# nurb's own numbers, where makers publish none.
UNSAID = 250  # mA kept free for a board whose own use nobody says
A_PIN = 10  # mA asked of a pin whose own limit nobody says: an LED, and nothing bigger
EFFICIENT = 0.85  # of the power that goes into a converter comes out
# All that pulls one I2C wire up, together. Against 700 ohms at 3.3 V a chip has to pull 4 to 5 mA to hold the wire down. By the
# bus's specification one for its faster mode carries 6 mA at 0.6 V, and everything under 0.3 of the supply, here 1 V, counts as low:
# https://www.nxp.com/docs/en/user-guide/UM10204.pdf, in the table of the SDA and SCL stages.
A_RAIL = 50  # mA asked of a board's own supply when nobody says what it gives
HOLDS_LOW = 8200  # ohms to ground that a Pico 2's fault can't beat, by its data sheet
FEWEST_OHMS, MOST_OHMS = 700, 20000
WARM = 0.5  # W a small regulator turns into heat for what is wired to it, when its maker gives no limit
STARTS = 5  # times its running current, for a motor whose start nobody measured


# ---------------------------------------------------------------- reading what the worker sent


def clean(record):
    """The record with nothing in it but what one holds. Raises ValueError for anything else: part code may
    have written it."""

    def need(ok):
        if not ok:
            raise ValueError("the build worker sent wiring nurb can't read")

    def text(value, most=300):
        need(isinstance(value, str) and 0 < len(value) <= most)
        return value

    def texts(value, most=50):
        need(isinstance(value, (list, tuple)) and len(value) <= most)
        return [text(one) for one in value]

    def called(value):
        need(isinstance(value, str) and CALLED.fullmatch(value))
        return value

    def pair(value):
        need(isinstance(value, (list, tuple)) and len(value) == 2)
        return value

    def number(value, most):
        need(type(value) in (int, float) and math.isfinite(value) and 0 <= value <= most)
        return value

    def linked(rows, quoted=False):
        need(isinstance(rows, list) and len(rows) <= 50 and all(isinstance(row, (list, tuple)) and len(row) in ((2, 3, 4) if quoted else (2,)) for row in rows))
        rows = [[text(what), text(link, 1000), *(text(q, quotes.MOST) for q in quote[:1]), *(int(number(page, 9999)) for page in quote[1:])] for what, link, *quote in rows]
        need(all(link_ok(row[1]) for row in rows))
        return rows

    def pin(it):
        need(isinstance(it, dict) and it.get("does") in DOES)
        out = {"does": it["does"]}
        out.update({k: number(it[k], SURVIVES if k == "high" else MOST_VOLTS if k in VOLTS else 1e6) for k in (*VOLTS, *CURRENT) if k in it})
        out.update({k: text(it[k]) for k in ("by", "bus", "code", "busy", "label", "no", "pulls_to", "other", "plug") if k in it})
        out.update({k: number(it[k], 1e7) for k in OHMS if k in it})
        if "end" in it:
            need(isinstance(it["end"], str) and END.fullmatch(it["end"]))
            out["end"] = it["end"]
        if "watts" in it:
            out["watts"] = number(it["watts"], 100)
        if "count" in it:
            need(type(it["count"]) is int and 0 < it["count"] <= 100)
            out["count"] = it["count"]
        need("code" not in out or CODE.fullmatch(out["code"]))
        need("volts" in out or out["does"] not in ("supply", "io", "out"))
        if "fed" in it:
            out["fed"] = texts(it["fed"])
        out.update({k: True for k in ("analog", "converter", "optional", "parallel", "rests_off") if it.get(k) is True})
        if "at" in it:
            need(isinstance(it["at"], (list, tuple)) and len(it["at"]) == 2 and all(type(v) in (int, float) and math.isfinite(v) for v in it["at"]))
            out["at"] = list(it["at"])
        return out

    def way(value):
        need(isinstance(value, (list, tuple)) and len(value) == 3 and all(type(v) in (int, float) and math.isfinite(v) for v in value) and 0.99 < math.hypot(*value) < 1.01)
        return list(value)

    def arm(it):
        from .wiring_arm import ARMS

        need(isinstance(it, dict) and isinstance(it.get("kind"), str) and it["kind"] in ARMS)
        return {"at": number(it.get("at"), 180), "to": number(it.get("to"), 180), "kind": it["kind"], "piece": text(it.get("piece")), **({"over": True} if it.get("over") is True else {})}

    def room(it):
        need(isinstance(it, dict) and it.get("device") in devices and "front" in devices[it["device"]] and it.get("side") in SIDES)
        at = it.get("at", [])
        need(isinstance(at, (list, tuple)) and len(at) in (0, 2 if it["side"] in ("in front", "behind") else 1) and all(type(v) in (int, float) and abs(v) <= 1e4 for v in at))
        return {"device": it["device"], "side": it["side"], "needs": number(it.get("needs"), 1e4), "wide": number(it.get("wide"), 1e4), "why": text(it.get("why")), **({"at": list(at)} if at else {})}

    need(isinstance(record, dict) and all(isinstance(record.get(k), kind) for k, kind in (("devices", dict), ("joins", list), ("programs", dict))))
    need(len(record["devices"]) <= MOST_DEVICES and len(record["joins"]) <= MOST_JOINS)
    devices = {}
    for name, it in record["devices"].items():
        need(isinstance(it, dict) and isinstance(it.get("pins"), dict))
        pins = {text(p, 60): pin(one) for p, one in it["pins"].items()}
        sources = it.get("sources")
        need(sources)
        sources, proven = linked(sources, quoted=True), linked(it.get("proven", []))
        groups = {k: [texts(g) for g in it[k]] for k in ("same", "one_of", "either") if isinstance(it.get(k), list) and len(it[k]) <= 200}
        need(all(one and all(p in pins for p in one) for g in groups.values() for one in g))
        need(all(p in pins for one in pins.values() for p in (*one.get("fed", ()), *(one[k] for k in ("by", "pulls_to", "other") if k in one))))
        need(all(p != one.get("other") and "by" in one and pins.get(one.get("other"), {}).get("other") == p for p, one in pins.items() if one["does"] == "bridge"))
        devices[called(name)] = {
            "name": text(it.get("name")), "pins": pins, "sources": sources, "unsure": texts(it.get("unsure", [])), **groups,
            **({"runs": text(it["runs"])} if it.get("runs") else {}),
            **({"piece": text(it["piece"])} if "piece" in it else {}),
            **({"face": part_face.clean(it["face"])} if "face" in it else {}),
            **({"size": [number(v, 1e5) for v in it["size"][:2]]} if isinstance(it.get("size"), (list, tuple)) and len(it["size"]) == 2 else {}),
            **{k: text(it[k], 60) for k in ("inside", "own_name") if k in it},
            **{k: way(it[k]) for k in ("front", "top") if "front" in it and k in it},
            **({"proven": proven} if proven else {}),
            **({"arm": arm(it["arm"])} if "arm" in it and "front" in it and "piece" in it else {}),
            **({"comes_with": [[text(what, 60), number(many, 999)] for what, many in map(pair, it["comes_with"])]} if isinstance(it.get("comes_with"), list) and len(it["comes_with"]) <= 20 else {}),
            **({"own": number(it["own"], 1e6)} if "own" in it else {}),
            **({"cells": [text(it["cells"][0], 60), int(number(it["cells"][1], 16)), text(it["cells"][2])]} if isinstance(it.get("cells"), (list, tuple)) and len(it["cells"]) == 3 else {}),
            **({"battery": battery_kinds.clean(it["battery"])} if "battery" in it else {}),
            **({"pumps": number(it["pumps"], 1000)} if "pumps" in it else {}),
            **({"cut": text(it["cut"], 60)} if "cut" in it else {}),
            **({"feels": ["water", number(it["feels"][1], 65535), number(it["feels"][2], 65535)]} if "feels" in it and need(isinstance(it["feels"], (list, tuple)) and len(it["feels"]) == 3) is None else {}),
            **({"address": number(it["address"], 127)} if type(it.get("address")) is int else {}),
            **{k: True for k in ("motor", "diode", "always", "isolated", "like") if it.get(k) is True},
        }
    need(sum(len(d["pins"]) for d in devices.values()) <= MOST_PINS)

    def end(it):
        need(isinstance(it, (list, tuple)) and len(it) == 2 and all(isinstance(v, str) for v in it) and it[0] in devices and it[1] in devices[it[0]]["pins"])
        return list(it)

    def names_of(said, pairs):
        need(isinstance(said, dict) and {p for p in said} <= {a[1] for a, _ in pairs})
        return {p: called(name) for p, name in said.items()}

    joins, joined = [], 0
    for it in record["joins"]:
        need(isinstance(it, dict) and it.get("kind") in ("wire", "plug") and isinstance(it.get("pairs"), list) and it["pairs"])
        joined += len(it["pairs"])
        need(joined <= MOST_PINS and all(isinstance(pair, (list, tuple)) and len(pair) == 2 for pair in it["pairs"]))
        joins.append({
            "kind": it["kind"], "pairs": [[end(a), end(b)] for a, b in it["pairs"]],
            **{k: text(it[k]) for k in ("color", "how", "through", "through_piece") if it.get(k)},
            **({"signal": called(it["signal"])} if it.get("signal") else {}),
            **({"signals": names_of(it["signals"], it["pairs"])} if it.get("signals") else {}),
            **({"solder": True} if it.get("solder") is True else {}),
            **({"cable": it["cable"]} if it.get("cable") else {}),  # what is bought to join them, with a plug at both ends
        })
    need(all(join.get("cable", next(iter(devices), None)) in devices for join in joins))
    joins.sort(key=lambda join: battery_kinds.plugs_in(devices, join))  # wherever the design has it: nothing else is joined while a battery is in
    programs = {name: called(code) for name, code in record["programs"].items()}
    need(all(name in devices for name in programs))
    most = record.get("most", {})
    need(isinstance(most, dict) and all(board in programs and isinstance(row, dict) for board, row in most.items()))
    need(all(motor in devices and isinstance(two, (list, tuple)) and len(two) == 2 for row in most.values() for motor, two in row.items()))
    most = {board: {motor: [number(two[0], 86400), number(two[1], 86400)] for motor, two in row.items()} for board, row in most.items()}
    words = record.get("words", {})
    need(isinstance(words, dict) and all(board in programs and isinstance(row, dict) for board, row in words.items()))
    words = {board: own_words.kept(row.get("says", {}), row.get("numbers", {}), row.get("tries")) for board, row in words.items()}
    talks = record.get("talks", {})
    need(isinstance(talks, dict) and all(board in programs for board in talks))
    talks = {board: going_online.hosts(row) for board, row in talks.items()}
    tells = record.get("tells", {})
    need(isinstance(tells, dict) and all(board in talks and isinstance(row, dict) and isinstance(row.get("says"), list) for board, row in tells.items()))
    need(all(isinstance(pair, (list, tuple)) and len(pair) == 2 and isinstance(pair[0], str) for row in tells.values() for pair in row["says"]))
    tells = {board: going_online.sentences(row.get("called"), dict(row["says"])) for board, row in tells.items()}
    asks = record.get("asks", {})
    need(isinstance(asks, dict) and all(board in talks for board in asks))
    asks = {board: going_online.questions(row) for board, row in asks.items()}
    waters = record.get("water", [])
    need(isinstance(waters, list) and len(waters) <= MOST_DEVICES and all(isinstance(row, dict) and isinstance(row.get("pump"), str) and row["pump"] in devices for row in waters))
    waters = [{"pump": row["pump"], **{k: [text(what, 40), number(ml, 1e6)] for k in ("holds", "catches") for what, ml in [pair(row.get(k))]}} for row in waters]
    rooms = record.get("rooms", [])
    need(isinstance(rooms, list) and len(rooms) <= MOST_ROOMS)
    left = record.get("left_out", [])
    need(isinstance(left, list) and len(left) <= 20 and all(isinstance(one, dict) for one in left))
    left = [{"name": text(one.get("name"), 60), "why": text(one.get("why"))} for one in left]
    cables = record.get("cords", [])
    need(isinstance(cables, list) and len(cables) <= 20)
    cables = [cords.clean(row, need, devices) for row in cables]
    own = record.get("own_board")
    if own is not None:
        from . import own_board

        need(isinstance(own, dict) and own.get("module") in devices and devices[own["module"]].get("runs") in own_board.footprints.MODULES and "board" in devices)
        need(isinstance(own.get("rows"), list) and 0 < len(own["rows"]) <= 40 and isinstance(own.get("wires"), list) and len(own["wires"]) <= MOST_PINS)
        rows = [{"called": called(row.get("called")), "title": text(row.get("title"), 60), "pins": [[text(p, 60), text(label, 60), to if to is None else text(to, 60)] for p, label, to in row["pins"]], **({"solder": True} if row.get("solder") is True else {})} for row in own["rows"]]
        need(all(row["called"] in devices and row["pins"] for row in rows))
        wires = [[end(a), end(b)] for a, b in map(pair, own["wires"])]
        own_board.lay(own.get("size"), (own["module"], devices[own["module"]]["runs"]), rows)  # raises when it can't be
        own = {"own_board": {"module": own["module"], "size": [number(v, 1000) for v in own["size"]], "rows": rows, "wires": wires}}
    looks = record.get("looks", {})
    need(isinstance(looks, dict) and isinstance(looks.get("shown", []), list) and len(looks.get("shown", [])) <= 20)
    looks = {"looks": {"shown": [text(name, 60) for name in looks.get("shown", [])], "plain": looks.get("plain") is True, **({"cable": text(looks["cable"], 60)} if looks.get("cable") else {})}} if looks else {}
    return {"devices": devices, "joins": joins, "programs": programs, **looks, **({"most": most} if most else {}), **({"words": words} if words else {}), **({"talks": talks} if talks else {}), **({"tells": tells} if tells else {}), **({"asks": asks} if asks else {}), **({"water": waters} if waters else {}), **({"rooms": [room(one) for one in rooms]} if rooms else {}), **({"left_out": left} if left else {}), **({"cords": cables} if cables else {}), **(own or {}), **({"stand": robot_stand.clean(record["stand"], need, number)} if "stand" in record else {})}


def link_ok(link):
    """A web address, or plain words like "printed on the charger". Never another kind of link."""
    return link.startswith(("https://", "http://")) or not SCHEME.match(link)


# ---------------------------------------------------------------- the checks


class _Together:
    """Things that are joined, however many steps apart."""

    def __init__(self):
        self.up = {}

    def top(self, x):
        self.up.setdefault(x, x)
        while self.up[x] != x:
            self.up[x] = x = self.up[self.up[x]]
        return x

    def join(self, a, b):
        self.up[self.top(a)] = self.top(b)


class _Wired:
    """The record with its joins followed: which pins are one piece of metal."""

    people = False  # who reads the findings: somebody who has the parts in front of them, or an agent

    def __init__(self, record):
        self.devices, self.joins = record["devices"], record["joins"]
        self.record = record
        self.pins = {(d, p): it for d, kind in self.devices.items() for p, it in kind["pins"].items()}
        metal, ends = _Together(), set()
        for d, kind in self.devices.items():
            # The grounds of one thing are one, unless its maker keeps them apart.
            grounds = [] if kind.get("isolated") else [[p for p, it in kind["pins"].items() if it["does"] == "ground"]]
            for group in (*kind.get("same", ()), *grounds):
                for p in group[1:]:
                    metal.join((d, p), (d, group[0]))
        for join in self.joins:
            for a, b in join["pairs"]:
                ends |= {tuple(a), tuple(b)}
                metal.join(tuple(a), tuple(b))
        held = {}
        for x in self.pins:
            held.setdefault(metal.top(x), []).append(x)
        # Only what somebody joined: a pin with nothing on it can't be wrong.
        self.nets = [tuple(net) for net in held.values() if any(x in ends for x in net)]
        self.net_of = {x: net for net in self.nets for x in net}
        names = [kind["name"] for kind in self.devices.values()]
        self.twice = {name for name in names if names.count(name) > 1}

    def of_device(self, d, *does):
        return [(d, p) for p, it in self.devices[d]["pins"].items() if it["does"] in does]

    def on(self, x, *does):
        """The pins on the same metal as x that do one of these."""
        return [y for y in self.net_of.get(x, ()) if self.pins[y]["does"] in does]

    def volts(self, x):
        """What a pin gives at most. The end of a bridge gives what its driver runs from."""
        it = self.pins[x]
        if it["does"] == "bridge":
            return max((self.pins[s]["volts"] for p in it.get("fed", ()) for s in self.on((x[0], p), "supply")), default=0)
        return it.get("volts") or 0

    def turned_by(self, x):
        """The pins of a board that say what a driver's output does. It can be the board's own driver, with no wire between."""
        by = (x[0], self.pins[x].get("by"))
        return [y for y in dict.fromkeys((by, *self.net_of.get(by, ()))) if self.pins.get(y, {}).get("code")]

    def grounds(self, d):
        return {self.net_of[x] for x in self.of_device(d, "ground") if x in self.net_of}

    def pulled(self, x):
        """The volts that resistors pull this signal up to here, or None when none do. On an I2C wire something always
        does: a chip on a board of its own brings the resistors along, and unless it says otherwise they go to what feeds it, the
        lowest when that is several: a servo board has another rail for its servos."""
        it = self.pins[x]
        fed = lambda rail: max((self.pins[s]["volts"] for s in self.on(rail, "supply")), default=0)  # noqa: E731
        if "pulls_to" in it:
            return fed((x[0], it["pulls_to"]))
        if "pulls_up" in it:
            return it["volts"]
        if str(it.get("bus")).startswith("i2c.") and "code" not in it:
            return min(filter(None, map(fed, self.of_device(x[0], "need"))), default=0)
        return None

    def share(self, a, b):
        return a == b or bool(self.grounds(a) & self.grounds(b))

    def motor(self, x):
        return bool(self.devices[x[0]].get("motor"))

    def proven(self, d):
        """Does the maker of its driver sell this motor for it?"""
        drivers = {s[0] for b in self.of_device(d, "back") for s in self.on(b, "switch")}
        return any(name == self.devices[d]["name"] for s in drivers for name, _ in self.devices[s].get("proven", ()))

    def name(self, d):
        name = self.devices[d]["name"]
        return f"{name} ({d.replace('_', ' ')})" if name in self.twice else name

    def pin(self, x):
        return f"pin {x[1]} of {self.name(x[0])}"


class _Said(_Wired):
    """The same with the names people use: "the pump", "SDA on the Pico"."""

    people = True

    def name(self, d):
        from .wiring_words import spoken

        return f"the {spoken(self, d)}"

    def pin(self, x):
        name = self.pins[x].get("label") or x[1]
        return f"{name if re.search('[A-Za-z]', name) else f'pin {name}'} on {self.name(x[0])}"


def _and(names):
    names = list(dict.fromkeys(names))
    return names[0] if len(names) == 1 else f"{', '.join(names[:-1])} and {names[-1]}"


# What stands behind most of the others comes first. The rest keep their order.
CAUSES = ("short", "signal_short", "two_supplies", "always_on", "motor_on_pin", "no_power", "no_ground")
FOR_CODE = ("name_it", "same_name")  # only a word is missing in the source, and every part and wire is right


def problems(record):
    """What is wrong with the wires for the person, before anything is bought or printed: only what won't work or breaks
    something, in the shape of the findings about the shape, and one line for each cause. The agent gets all of it from `brief`."""
    from .wiring_words import _listed

    w, rows = _Said(record), {}
    found = [f for f in check(record, _Said)["findings"] if f["severity"] == FAIL and f["rule"] not in FOR_CODE]
    dead = set()
    for f in sorted(found, key=lambda f: CAUSES.index(f["rule"]) if f["rule"] in CAUSES else len(CAUSES)):
        ends, parts = set(f["where"]), list(dict.fromkeys(end.partition(".")[0] for end in f["where"]))
        if row := rows.get(f["rule"]):
            row["also"] += [d for d in parts if d not in row["parts"] and d not in row["also"]][:1]  # the first is the one it is about
        # A thing without power has nothing to go back to ground, and two faults at one pin are most often one.
        elif not any(ends & other["ends"] for other in rows.values()) and not (f["rule"] == "no_ground" and dead & set(parts)):
            rows[f["rule"]] = {"said": f["plain"], "ends": ends, "parts": parts, "also": []}
        if f["rule"] == "no_power":
            dead |= set(parts)
    return [
        {"rule": rule, "label": "wiring", "severity": FAIL, "where": None, "face": None,
         "message": row["said"] + (f" The same goes for {_listed([w.name(d) for d in row['also']])}." if row["also"] else "")}
        for rule, row in rows.items()
    ]


def check(record, names=_Wired, solders=True):
    """{findings, budget, signals}: every rule about the wires themselves. `solders` is False when the person doesn't want that."""
    w = names(record)
    found = []

    def say(level, rule, plain, *where):
        if w.people:
            plain = re.sub(r"(?<=\. )the ", "The ", plain)
        found.append({"rule": rule, "severity": level, "plain": plain if plain.startswith("nurb ") else plain[0].upper() + plain[1:], "where": [f"{d}.{p}" for d, p in dict.fromkeys(where)]})

    for net in w.nets:
        _joined(w, net, say)
        _shared(w, net, say)
        _heard(w, net, say)
        moving.joined(w, net, say)
    _held(w, say, solders)
    _powered(w, say)
    budget = _current(w, say)
    _thin(w, budget, say)
    signals = _signals(w, record["programs"], say)
    moving.named(w, signals, say)
    if moving.moves(w) and "stand" not in record and any("piece" in device for device in w.devices.values() if device.get("motor")):
        say(FAIL, "no_stand", robot_stand.NONE if robot_stand.wheels(record) else "The design doesn't show a wheel on each side, so nurb can't make the stand for its first try. Put each wheel in with device() and called=\"left_wheel\" and \"right_wheel\".")
    if record.get("stand", {}).get("swapped"):
        say(FAIL, "left_right", robot_stand.SWAPPED)
    if len(record["programs"]) > 1:
        say(FAIL, "one_board_each", f"This design runs a program on {len(record['programs'])} boards, and Assemble leads through one. Give each board an @assembly of its own in this project, with its own case: read_guide(topic=\"electronics-radio\").")
    for d in record["programs"]:
        _on_board(w, d, budget, say)
    if "own_board" in record:
        from . import own_board

        try:
            own_board.made(record)
        except own_board.Refused as no:
            # An agent reads how to change it, and a person only what it means.
            size = f"{no.size[0]:g} × {no.size[1]:g} mm" if no.size else None
            plain = (f"This needs a larger board, {size}." if size else "This keeps its wires, because a board can't carry them all.") if w.people else f"{str(no)[0].upper()}{str(no)[1:]}."
            say(FAIL, "no_board", plain)
    for one in record.get("rooms", ()):
        # `mm` is what nurb measured itself, on the shape the build gave (inside.measured).
        if "mm" in one and one["mm"] < one["needs"] - 0.05:
            say(WARN, "no_room", f"{_room_said(one['mm'])} mm {one['side']} {_side_of(one['side'])}{w.name(one['device'])}, and it needs {one['needs']:g} mm: {one['why'][0].lower() + one['why'][1:]}")
    found.sort(key=lambda f: ORDER[f["severity"]])
    return {"findings": found, "budget": budget, "signals": signals}


def _on_board(w, d, budget, say):
    """What a board with a program can take on its pins, by its chip."""
    kind = w.devices[d].get("runs")
    if "why_not" in (known := board_book.BOARDS.get(kind, {"why_not": ""})):
        say(FAIL, "other_board", f"nurb can't put a program on {'this board' if kind is None else w.name(d)} yet. It can on a Pico, a CLUE and many other boards, also with an ESP32.")
        return
    names, good = board_book.names(kind), board_book.motor_pins(kind)
    tried = known["tried"] and not w.devices[d].get("like")
    coded = {x: names.get(it["code"].removeprefix("board.")) for x, it in w.pins.items() if x[0] == d and "code" in it and x in w.net_of}
    for x, pin in coded.items():
        if pin is None:
            say(FAIL, "no_such_pin", f"{w.name(d)} has no pin that its language calls {w.pins[x]['code']}.", x)
        for y in w.on(x, "out"):
            if known.get("sticks") and w.pins[y].get("pulls_down", 0) > HOLDS_LOW:
                say(FAIL, "weak_low", f"{w.pin(y)} is held at 0 V by {w.pins[y]['pulls_down']:g} ohms, and some {known['name']}s need {HOLDS_LOW} or less to see that. Put a resistor of {HOLDS_LOW} ohms from that wire to GND, or take another part.", x, y)
    for s, it in w.pins.items():
        motor = next((x for x in w.on(s, "back", "need") if w.motor(x)), None) if it["does"] in ("switch", "bridge") else None
        by = next((x for x in w.turned_by(s) if x[0] == d and names.get(w.pins[x]["code"].removeprefix("board."))), None) if motor else None
        if by is None:
            continue
        built_in = by[0] == s[0]  # its maker joined the two, so nobody else uses that pin
        coded.setdefault(by, names[w.pins[by]["code"].removeprefix("board.")])
        if coded[by] not in good or w.pins[by].get("busy") and not built_in:
            why = board_book.busy(kind, coded[by]) or w.pins[by].get("busy")
            say(FAIL, "motor_pin", f"{w.pin(by)} is no pin for {w.name(motor[0])}: {f'the board uses it for {why}' if why else 'nobody can say that it stays off while the board starts'}. {f'Take one of {_and(good[:6])}.' if good else 'nurb knows no pin of this board for a motor yet. Take a Pico.'}", by, s)
        elif not tried and not it.get("rests_off") and not (built_in and known.get("held_down")):
            say(FAIL, "not_held_off", f"While no program runs, nothing holds {w.pin(by)} at 0 V, and {w.name(motor[0])} could start. Take a driver that keeps itself off, with a resistor from its signal to ground.", by, s)
    for x in w.of_device(d, "supply"):
        # What a regulator on a board gives beside the board itself, nobody knows before its maker says it.
        if w.pins[x].get("fed") and "gives" not in w.pins[x] and (asked := budget.get(f"{d}.{x[1]}", {}).get("draws", 0)) > A_RAIL:
            say(FAIL, "supply_unknown", f"Nobody says how much {w.pin(x)} gives, so nurb counts on {A_RAIL} mA, and {asked:g} mA is asked of it. Give what needs more a supply of its own.", x)


def _room_said(mm):
    """Rounded down from 10 mm on, so nobody is promised room that isn't there."""
    return f"{round(mm, 1) if mm < 9.95 else int(mm + 0.05):g}"


def _side_of(side):
    return "of " if side in ("left", "right", "in front") else ""


def _joined(w, net, say):
    """What may not be on one piece of metal."""
    pins = w.pins
    of = lambda *does: [x for x in net if pins[x]["does"] in does]  # noqa: E731
    supplies, grounds, switches, backs, needs, outs, ios = (of(does) for does in ("supply", "ground", "switch", "back", "need", "out", "io"))
    talks = outs + ios
    if supplies and grounds:
        say(FAIL, "short", f"{w.pin(supplies[0])} is joined straight to {w.pin(grounds[0])}. That is a short circuit.", supplies[0], grounds[0])
        return
    if supplies and switches:
        say(FAIL, "short", f"{w.pin(switches[0])} is joined straight to {w.pin(supplies[0])}. Switched on, that is a short circuit. The motor or lamp goes between them.", switches[0], supplies[0])
    if switches and grounds:
        say(FAIL, "always_on", f"{w.pin(switches[0])} is joined to ground, so it switches nothing{' and ' + _and(w.name(x[0]) for x in backs) + ' can never be switched off' if backs else ''}.", switches[0], *backs, grounds[0])
    elif grounds:
        for x in backs:
            if w.motor(x) and not w.devices[x[0]].get("always") and not any(w.on(y, "bridge") for y in w.of_device(x[0], "need")):
                say(FAIL, "always_on", f"{w.name(x[0])} goes straight to ground, so nothing can switch it off. Put a motor driver in its way back.", x, grounds[0])
    # Two pins of one board at one voltage are one supply.
    if len({(x[0], pins[x]["volts"]) for x in supplies}) > 1 and not all(pins[x].get("parallel") for x in supplies):
        say(FAIL, "two_supplies", f"{_and(w.pin(x) for x in supplies)} are joined. Two supplies push against each other. Use one of them.", *supplies)
    if talks and (supplies or grounds):
        other = (supplies or grounds)[0]
        say(FAIL, "signal_short", f"{w.pin(talks[0])} is a signal, and it is joined straight to {w.pin(other)}.", talks[0], other)
    gives = (*supplies, *of("bridge"), *talks)
    top = max(map(w.volts, gives), default=0)
    pulled = {x: volts for x in talks if (volts := w.pulled(x)) is not None}
    for x in ios:
        most = pins[x].get("high")
        hot = [y for y, volts in pulled.items() if y[0] != x[0] and most is not None and volts > most + SLACK >= top]
        if hot:
            how = "through the resistors that pull its wire up" if {"pulls_up", "pulls_to"} & pins[hot[0]].keys() else "and nobody says where the resistors on its wire go, which is nearly always to that"
            say(FAIL, "too_many_volts", f"{w.pin(x)} takes {most:g} V at most. {w.name(hot[0][0])} runs on {pulled[hot[0]]:g} V here, {how}. Feed it from {most:g} V, or take one that is made for both.", x, hot[0])
    for x in (*needs, *ios):
        most, normal = pins[x].get("high"), pins[x].get("volts")
        if most is not None and top > most + SLACK:
            say(FAIL, "too_many_volts", f"{w.pin(x)} takes {most:g} V at most and gets {top:g} V from {w.pin(next(y for y in gives if w.volts(y) == top))}. That can break it.", x)
        elif most is None and normal and top > normal * 1.2:
            say(WARN, "too_many_volts", f"{w.pin(x)} is made for {normal:g} V and gets {top:g} V.", x)
    for x in needs:
        if top and pins[x].get("low") and top < pins[x]["low"] - SLACK:
            say(FAIL, "too_few_volts", f"{w.pin(x)} needs at least {pins[x]['low']:g} V and gets {top:g} V.", x)
    if len(outs) > 1:
        say(FAIL, "two_outputs", f"{w.pin(outs[0])} and {w.pin(outs[1])} both drive the same wire. Give each its own.", *outs)
    for x in ios:
        if pins[x].get("busy"):
            say(WARN, "busy_pin", f"{w.pin(x)} is already used for {pins[x]['busy']}. Take another pin.", x)
    if any(pins[x].get("analog") for x in outs):
        # The pin that code reads has to measure. One that only passes the wire on doesn't.
        for x in [x for x in ios if pins[x].get("code")] or ios:
            if not pins[x].get("analog"):
                say(FAIL, "not_analog", f"{w.pin(x)} can't measure a voltage, and {w.pin(outs[0])} gives one. Use an analog pin.", x)

    on_bus = [x for x in talks if pins[x].get("bus")]
    roles = {pins[x]["bus"] for x in on_bus}
    serial = {"uart.tx", "uart.rx"}  # the one bus where each end goes to the other kind
    if len(on_bus) > 1 and (roles != serial if roles & serial else len(roles) > 1):
        say(FAIL, "crossed_bus", f"{_and(w.pin(x) for x in on_bus)} are joined, and they don't belong together{'' if w.people else f': {_and(sorted(roles))}'}.", *on_bus)
    if roles == {"i2c.sda"}:
        seen = {}
        for x in on_bus:
            address = w.devices[x[0]].get("address")
            if address is not None and seen.setdefault(address, x)[0] != x[0]:
                say(FAIL, "same_address", f"{w.name(seen[address][0])} and {w.name(x[0])} answer to the same address{', and a board can only tell them apart by it' if w.people else f', {address:#04x}'}. Give one another address, or its own bus.", seen[address], x)
    coded = [x for x in ios if pins[x].get("code")]
    if not roles and len({x[0] for x in coded}) > 1:
        say(WARN, "two_boards", f"{_and(w.pin(x) for x in coded)} can both drive this wire. Only one of them may.", *coded)


def _shared(w, net, say):
    """One pin of a board for two things."""
    pins = w.pins
    coded = [x for x in net if pins[x].get("code")]
    ios = [x for x in net if pins[x]["does"] == "io" and x not in coded]
    outs, talk = [x for x in net if pins[x]["does"] == "out"], [x for x in ios if pins[x].get("bus")]
    plain = [x for x in ios if not pins[x].get("bus")]
    # The ones that make something move, which nothing else may do by the way.
    moves = [x for x in plain if any(it["does"] == "switch" and it.get("by") == x[1] for it in w.devices[x[0]]["pins"].values())]
    if not coded or len({x[0] for x in (*outs, *ios)}) < 2 or not plain:
        return
    pin, who = w.pin(coded[0]), lambda some: _and(w.name(x[0]) for x in some)
    if outs or talk:
        say(FAIL, "pin_twice", f"{pin} already belongs to {who(outs or talk)}, which would work {who(plain)} too. Give each a pin of its own.", *(outs or talk), *plain)
    elif moves and len(moves) < len(plain):
        say(FAIL, "pin_twice", f"{pin} switches {who(moves)}, and {who([x for x in plain if x not in moves])} hangs on it too. Give each a pin of its own.", *plain)
    else:
        say(WARN, "pin_twice", f"{pin} goes to {who(plain)}, so they always get the same signal.", *plain)


def _heard(w, net, say):
    """Is a signal strong enough to be read, and does something pull an I2C wire up?"""
    pins = w.pins
    ends = [x for x in net if pins[x]["does"] in ("out", "io")]
    if len(ends) > 1 and any(str(pins[x].get("bus")).startswith("i2c.") for x in ends):
        ohms = [pins[x]["pulls_up"] for x in ends if "pulls_up" in pins[x]]
        together = 1 / sum(1 / o for o in ohms) if ohms else None
        if together is None:
            say(WARN, "no_pull_up", f"Nobody says what pulls the wire between {_and(w.pin(x) for x in ends)} up. I2C needs a resistor for that, and most ready-made boards have one. Look it up, and say it with pulls_up.", *ends)
        elif together < FEWEST_OHMS:
            say(WARN, "pulls_too_hard", f"{len(ohms)} things pull the wire at {w.pin(ends[0])} up at once, with {together:.0f} ohms together. Some chips can't pull it down any more. Use fewer on one bus.", *ends)
        elif together > MOST_OHMS:
            say(WARN, "pulls_too_little", f"The wire at {w.pin(ends[0])} is pulled up with {together:.0f} ohms, which is too little to be fast. 2000 to 10000 is usual.", *ends)
        return
    for x in ends:
        # A sensor's voltage goes all the way down on purpose, and a button only joins to ground.
        drives = [y for y in ends if y[0] != x[0] and pins[y]["volts"] and (pins[y].get("code") or pins[y]["does"] == "out" and not pins[y].get("analog"))]
        weakest = min(drives, key=lambda y: pins[y]["volts"], default=None)
        if weakest and pins[weakest]["volts"] < pins[x].get("reads", 0):
            say(FAIL, "too_weak", f"{w.pin(weakest)} gives {pins[weakest]['volts']:g} V, and {w.pin(x)} needs {pins[x]['reads']:g} V to notice it.", weakest, x)


def pinned(record, join):
    """Whether a bare wire gets a metal pin first, because the socket of a board like the Uno holds no loose copper: half a
    jumper wire is soldered to it."""
    if join["kind"] != "wire":
        return False
    ends = {record["devices"][d]["pins"][p].get("end"): record["devices"][d] for d, p in join["pairs"][0]}
    return set(ends) == {"bare", "socket"} and part_face.cable(ends["socket"]) is None


def _wire_for(one, other):
    """What to buy so that a single wire joins two pins held like this: "" for nothing, None when no wire does."""
    ends = {one, other}
    if ends == {"bare", "socket"}:
        return "Jumper wire, pin to pin"  # `pinned`
    if "hole" in ends and ends & {"socket", "block"}:
        return "Jumper wire, pin to pin"  # one pin is soldered into the hole
    return "" if ends in DIRECT or "hole" in ends and ends <= set(LOOSE) else next((name for held, name in JUMPER if held == ends), None)


def soldered(record, join):
    """Whether this one takes a soldering iron: the design says so, an end is a bare hole, or a bare wire needs a pin."""
    return join.get("solder") or pinned(record, join) or any(record["devices"][d]["pins"][p].get("end") == "hole" for pair in join["pairs"] for d, p in pair)


def cut_from_roll(record, join):
    """Whether a soldered wire is a piece of hookup wire, because neither end brings a wire of its own."""
    if join["kind"] != "wire" or not soldered(record, join):
        return False
    ends = [(record["devices"][d], p) for d, p in join["pairs"][0]]
    if any(device["pins"][p].get("end") in ("socket", "block") for device, p in ends):
        return False
    return not any(device["pins"][p].get("end") == "bare" or part_face.of(device).ends.get(p) in part_face.OWN for device, p in ends)


def spliced(record, join):
    """Whether its joint lies in the open and needs a tube over it: no end of it is in a board's hole."""
    return pinned(record, join) or bool(join.get("solder")) and join["kind"] == "wire" and any(record["devices"][d]["pins"][p].get("end") != "hole" for d, p in join["pairs"][0])


TAIL, AT_MOST = 50.0, 4  # mm of the short wire that goes from a hole to a joint of several wires, and how many of them one tube holds


def shared(record):
    """[(the hole, [the numbers of the joins that share it])]: more wires than a board has holes for that pin. They are
    soldered to one short wire, and that one goes into the hole. The first of them is the one whose step puts it in.
    The sockets of an Uno are such holes for wires that get a pin, and it has one for 5 V."""
    if "own_board" in record:
        return []
    at = {}
    for n, join in enumerate(record["joins"], 1):
        for d, p in join["pairs"][0] if join["kind"] == "wire" else ():
            if (end := record["devices"][d]["pins"][p].get("end")) == "hole" or end == "socket" and pinned(record, join):
                at.setdefault((d, p), []).append(n)
    room = lambda end: record["devices"][end[0]]["pins"][end[1]].get("count", 1)  # noqa: E731
    return [(end, [ns[0], *ns[room(end):]]) for end, ns in at.items() if len(ns) > room(end)]


def short_wires(record):
    """Those of `shared` whose short wire comes from the roll. In a socket it is the jumper wire with its pin."""
    return [(end, ns) for end, ns in shared(record) if record["devices"][end[0]]["pins"][end[1]].get("end") == "hole"]


SAID_OHMS = re.compile(r"(\d+(?:\.\d+)?)\s*(k|m)?\s*(?:ohms?\b|Ω|Ω)", re.I)
STRIPES = ("black", "brown", "red", "orange", "yellow", "green", "blue", "violet", "gray", "white")


def stripes(name):
    """The three digits a resistor wears as colors, 330 as (3, 3, 1), or none when its name doesn't say its ohms."""
    if not (found := SAID_OHMS.search(name)):
        return ()
    ohms = float(found[1]) * {"k": 1e3, "m": 1e6}.get((found[2] or "").lower(), 1)
    if not 10 <= ohms < 1e8:
        return ()
    zeros = len(str(int(ohms))) - 2
    return (*map(int, f"{round(ohms / 10 ** zeros):02d}"), zeros)


def led(record, called):
    """(its leg to plus, its leg to ground, the resistor it needs or None) of a single LED with two legs, and None for
    anything else, like one that comes with its wires on."""
    kind = record["devices"][called]
    legs = {p: pin for p, pin in kind["pins"].items() if pin.get("end") in ("bare", "pin", "hole")}
    if not re.search(r"\bLED\b", kind["name"], re.I) or re.search(r"\b(strip|ring|stick|board|matrix|display|leads|wires|prewired|pre-wired|cable)\b", kind["name"], re.I) or len(kind["pins"]) != 2 or len(legs) != 2:
        return None
    minus = next((p for p, pin in legs.items() if pin["does"] in ("back", "ground")), None)
    plus = next((p for p in legs if p != minus), None)
    ohms = SAID_OHMS.search(kind["name"])
    return (plus, minus, f"{ohms[1]}{(' ' + ohms[2]) if ohms[2] else ''} ohm resistor" if ohms else None) if minus else None


def diode(record, called):
    """(the leg power goes into, the one at the stripe, where it comes out) of a diode, or None."""
    kind = record["devices"][called]
    if not re.search(r"\bdiode\b", kind["name"], re.I) or re.search(r"\b(light|laser|photo)", kind["name"], re.I) or len(kind["pins"]) != 2:
        return None
    ends = {pin["does"]: p for p, pin in kind["pins"].items()}
    return (ends["need"], ends["supply"]) if ends.keys() == {"need", "supply"} else None


def resistors(record):
    """{name: count} of the resistors that sit on the legs of LEDs: named with the LED alone, nobody saw that it is a thing to get."""
    out = {}
    for called in record["devices"]:
        if (one := led(record, called)) and one[2]:
            name = f"{one[2]} for the {short(record, called)}" + (f", {', '.join(STRIPES[n] for n in digits)} and gold" if (digits := stripes(one[2])) else "")
            out[name] = out.get(name, 0) + 1
    return out


def short(record, called):
    """"red LED" for "Red LED, 5 mm, with a 330 ohm resistor"."""
    name = re.split(r",| with ", record["devices"][called]["name"])[0].strip()
    return name[:1].lower() + name[1:] if name[1:2].islower() else name


def supplies(record):
    """{name: count} of what soldering uses up: the wire by its color and how much of it, the solder, and the tube over a joint in the open."""
    from . import own_board

    joins = [join for join in record["joins"] if soldered(record, join)]
    long = {}
    for join in joins:
        if cut_from_roll(record, join):
            long.setdefault(join["color"], []).append(join.get("long"))
    for _, ns in short_wires(record):
        long.setdefault(record["joins"][ns[0] - 1]["color"], []).append(TAIL)
    out = {f"{HOOKUP}, {color}" + ("" if None in mm else f", {math.ceil(sum(mm) / 50) * 5} cm"): 1 for color, mm in long.items()}
    own = footprints.bought(own_board.pins(record)) if "own_board" in record else {}
    return {**out, **own, **resistors(record), **batteries.bought(record), **({SOLDER: 1} if joins or own else {}), **({SHRINK: 1} if shared(record) or any(spliced(record, join) for join in joins) else {})}


CHARGER = re.compile(r"(.*\bcharger\b.*?),? and an? (.+?) (?:data )?cable", re.I)


def sold_as(names):
    """{name: count} with a charger and its cable as the two things they are: many own one of them, in a drawer of its own."""
    out = {}
    for name, many in names.items():
        both = CHARGER.fullmatch(name)
        for one in (both[1], f"{both[2][:1].upper()}{both[2][1:]} cable that also carries data") if both else (name,):
            out[one] = out.get(one, 0) + many
    return out


def rows_to_buy(record):
    """The same as rows of the shopping list. The strip of pins says what is snapped off it, so a page can count it for five too."""
    from . import own_board

    snap = own_board.pins(record) if "own_board" in record else []
    return [{"how": "bought", "name": name, "count": count, **({"snap": snap} if name == footprints.PINS else {})} for name, count in supplies(record).items()]


def _thin(w, budget, say):
    """Does the wire from the roll carry what goes through it?"""
    for join in w.joins:
        if cut_from_roll(w.record, join):
            a, b = (tuple(end) for end in join["pairs"][0])
            most = max((budget.get(f"{d}.{p}", {}).get("draws", 0) for d, p in w.net_of[a]), default=0)
            if most > CARRIES:
                say(FAIL, "thin_wire", f"{most:g} mA goes through the wire from {w.pin(a)} to {w.pin(b)}, and hookup wire of 22 AWG carries {CARRIES} in a closed box. Give what needs that much a supply of its own.", a, b)


def _held(w, say, solders=True):
    """Can hands join these without a tool nobody mentioned, and is there room?"""
    taken, bare, spliced_ = {}, {}, []
    for join in w.joins:
        for a, b in join["pairs"]:
            a, b = tuple(a), tuple(b)
            for x in (a, b):
                taken[x] = taken.get(x, 0) + 1
            one, other = w.pins[a].get("end"), w.pins[b].get("end")
            if pinned(w.record, join):
                spliced_.append((a, b))
            elif join.get("solder"):
                if one and other and not {one, other} <= SOLDERS:
                    say(FAIL, "wont_fit", f"{w.pin(a)} and {w.pin(b)} can't be soldered to each other{'' if w.people else f': one is {one} and the other {other}, and only a hole, a bare end and a pin take solder'}.", a, b)
                elif "hole" not in (one, other):
                    spliced_.append((a, b))
            if "hole" in (one, other):
                x = a if one == "hole" else b
                bare.setdefault(x[0], x)
            elif one is None or other is None or join.get("solder") or pinned(w.record, join):
                continue
            elif join["kind"] == "plug" and not ({one, other} in [*DIRECT, {"block", "pin"}] or one == other and one not in LOOSE):
                say(FAIL, "wont_fit", f"{w.pin(a)} and {w.pin(b)} don't plug into each other{'' if w.people else f': one is {one} and the other {other}'}.", a, b)
            elif join["kind"] == "wire" and _wire_for(one, other) is None:
                say(FAIL, "wont_fit", f"No single wire goes from {w.pin(a)} to {w.pin(b)}. " + ("It takes a cable or a clamp that fits both." if w.people else f"One is {one} and the other {other}. Take the cable or the clamp that does, as a thing of its own."), a, b)
    for a, b in () if solders else spliced_[:1]:
        say(WARN, "needs_soldering", f"{w.pin(a)} and {w.pin(b)} are soldered together, and you said no to soldering. A clamp or a plug joins them too.", a, b)
    for x in () if solders else bare.values():
        say(WARN, "needs_soldering", f"{w.name(x[0])} has bare holes, so it has to be soldered, and you said no to that. There is one with its pins already on, or another that plugs in.", x)
    for d in sorted({x[0] for join in w.joins if join["kind"] == "wire" for pair in join["pairs"] for x in map(tuple, pair)}):
        ends = [p for x, p in taken if x == d and w.pins[x, p].get("end", "hole") in ("hole", "bare")]
        if ends and "face" in w.record["devices"][d] and (near := _apart(w.record["devices"][d], ends)) and near[0] < THICK:
            say(WARN, "too_close", f"The pins of {w.name(d)} sit {near[0]:.2g} mm apart, and a hookup wire is about {THICK:g} mm thick, so it would touch the pin beside it. Take a finished board that has this module on it, with holes for the wires.", (d, near[1]))
    joints = {end: len(ns) for end, ns in shared(w.record)}
    for x, wires in taken.items():
        if joints.get(x, AT_MOST + 1) <= AT_MOST:
            continue
        if x in joints:
            say(FAIL, "pin_full", f"{joints[x]} wires would meet at {w.pin(x)}, and one joint holds {AT_MOST}. Lead some of them through another part that has the same on it.", x)
        elif "end" in w.pins[x] and wires > (room := w.pins[x].get("count", 1) * (2 if w.pins[x]["end"] == "screw" else 1)):
            say(FAIL, "pin_full", f"{wires} wires go to {w.pin(x)}, and there is room for {room}. Use another pin with the same on it.", x)


def _apart(device, ends):
    """(mm to the nearest other pin, that end) for the one of these with the least room, by the part's picture."""
    pins = part_face.of(device).pins
    return min(((math.dist(pins[p], at), p) for p in ends if p in pins for other, at in pins.items() if other != p and at != pins[p]), default=None)


def jumpers(record):
    """{name: count} of the single wires to buy, as the pins they go between ask for, and what soldering uses up."""
    out, hung = {}, {n for _, ns in shared(record) for n in ns[1:]}
    for n, join in enumerate(record["joins"], 1):
        if (name := _jumper(record, join)) and not (n in hung and pinned(record, join)):  # they share one pin
            out[name] = out.get(name, 0) + 1
    return {**out, **supplies(record)}


def _jumper(record, join):
    if join["kind"] != "wire" or join.get("solder") and not pinned(record, join):
        return None
    ends = [record["devices"][d]["pins"][p].get("end") for d, p in join["pairs"][0]]
    return None if None in ends else _wire_for(*ends)


def _has_pins(record, join):
    """Whether an end already is a metal pin, like on a sensor from a kit. A jumper wire goes onto that, and nobody solders to it."""
    return any(record["devices"][d]["pins"][p].get("end") == "pin" for d, p in join["pairs"][0])


def _drives(w, join):
    """Whether a wire turns something on, like the one to a pump's driver. The other signals bring in what a sensor reads."""
    ends = [tuple(end) for pair in join["pairs"] for end in pair]
    return any(it["does"] == "switch" and any((s[0], it.get("by")) in w.net_of.get(x, ()) for x in ends) for s, it in w.pins.items())


def _powered(w, say):
    """Every rail gets power, has its way back to what feeds it, and shares a ground with what it talks to."""
    for cell, pin in batteries.charged(w):
        say(FAIL, "battery_charged", f"{w.pin(cell)[:1].upper()}{w.pin(cell)[1:]} goes to {w.pin(pin)}. With the USB cable in, that can charge the batteries, and ordinary ones may never be charged: they can leak, burst or burn. {'Solder a diode between the two, its stripe toward VSYS. It lets no current back into the batteries.' if pin[1] == 'VSYS' else 'Feed this board from a USB charger or a power bank, or take one that nurb knows batteries for, a Pico or a CLUE.'}", cell, pin)
    battery_kinds.check(w, say)
    lost = set()

    def source(x):
        """What really gives this power: a diode only passes it on, and has no ground of its own."""
        ends = diode(w.record, x[0])
        return next(iter(w.on((x[0], ends[0]), "supply")), x) if ends else x

    for d, kind in w.devices.items():
        needs, backs = w.of_device(d, "need"), w.of_device(d, "back")
        if kind.get("motor") and (loose := [
            x for x in (*needs, *backs) if w.on(x, "out", "io") and not w.on(x, "bridge", *(("supply",) if x in needs else ("ground", "switch")))]):
            pin = w.on(loose[0], "out", "io")[0]
            say(FAIL, "motor_on_pin", f"{w.name(d)} hangs straight on {w.pin(pin)}. A pin can't drive a motor. Put a motor driver between them.", loose[0], pin)
            continue
        # A pin gives a little too, enough for an LED.
        feeds = {x: got for x in needs if (got := w.on(x, "supply", "bridge") or w.on(x, "out", "io"))}
        choice = kind.get("one_of", ())
        either = {p for group in choice for p in group}
        missing = [x for x in needs if x not in feeds and x[1] not in either and not w.pins[x].get("optional")]
        missing += [(d, group[0]) for group in choice if not any((d, p) in feeds for p in group)]
        if missing:
            say(FAIL, "no_power", f"{_and(w.pin(x) for x in missing)} gets no power." if feeds else f"{w.name(d)} gets no power.", *missing)
        if loose := [x for x in backs if not w.on(x, "ground", "switch", "bridge", "out", "io")]:
            say(FAIL, "no_ground", f"{w.name(d)} has no way back to ground.", *loose)
            lost.add(d)
            continue
        if diode(w.record, d):
            continue
        # Its current goes back by its own ground, or by whatever its other lead is on.
        ways = [d] if w.of_device(d, "ground") else [y[0] for x in backs for y in w.on(x, "ground", "switch", "bridge", "out", "io")]
        for x, got in feeds.items():
            if (ways or not backs) and not any(w.share(way, s[0]) for way in ways or [d] for s in map(source, got)):
                say(FAIL, "no_ground", f"{w.name(d)} gets its power from {w.name(source(got[0])[0])}, and nothing leads back to that one's ground.", x, *w.of_device(d, "ground", "back"))
                lost.add(d)
                break
    for net in w.nets:
        talks = list(dict.fromkeys(d for d, p in net if w.pins[d, p]["does"] in ("out", "io") and w.of_device(d, "ground")))
        for d in talks[1:]:
            if not w.share(d, talks[0]) and not {d, talks[0]} & lost:
                say(FAIL, "no_ground", f"{w.name(talks[0])} and {w.name(d)} share a signal wire, and their grounds aren't joined. Join them, or the signal can't be read.",
                    *w.of_device(talks[0], "ground"), *w.of_device(d, "ground"))
                lost.add(d)


def _current(w, say):
    """{pin: {draws, peak, gives}} in mA for all that gives or switches current, with what is wrong about it said."""
    pins, known, busy, budget, drives = w.pins, {}, set(), {}, moving.moves(w)

    def own(x):
        """What a thing with a brain draws for itself, on each of the rails it can run from."""
        kind = w.devices[x[0]]
        mine = kind.get("own", UNSAID if kind.get("runs") else 0)
        fed = [y for y in w.of_device(x[0], "need") if w.on(y, "supply")]
        return mine if mine and (x in fed[:1] or any(x[1] in group for group in kind.get("one_of", ()))) else 0

    def starts(x):
        """What a need asks for at the start. A motor nobody measured is counted high, unless its maker sells it for this driver."""
        it, kind = pins[x], w.devices[x[0]]
        if "peak" in it or not kind.get("motor") or w.proven(x[0]):
            return max(it.get("takes", 0), it.get("peak", 0))
        return it.get("takes", 0) * STARTS

    # Whose servo `look` turns: never while the wheels do.
    looks = {x[0] for join in w.joins for pair in join["pairs"] for x in map(tuple, pair) if moving.HEAD in (join.get("signal"), *(join.get("signals") or {}).values()) and not w.devices[x[0]].get("runs")} if drives else set()
    through = {d: moving.carries(w, d, say, starts) for d in w.devices}

    def load(net):
        """(running, all of it starting at once without what drives and looks, the stuck wheels, the head), asked of whatever
        feeds this metal. Each thing behind it once."""
        if net in known:
            return known[net]
        if net in busy:
            loop = [x for x in net if pins[x]["does"] == "supply"]
            say(FAIL, "power_loop", f"The power of {w.pin(loop[0])} goes round in a circle: it feeds itself.", *loop)
            return 0, 0, 0, 0
        busy.add(net)
        run = rush = wheels = head = 0
        comes = min((pins[s]["volts"] for s in net if pins[s]["does"] == "supply"), default=0)
        least = min((pins[s].get("empty", pins[s]["volts"]) for s in net if pins[s]["does"] == "supply"), default=0)
        behind = {}
        for x in net:
            if pins[x]["does"] != "need":
                continue
            run, rush = run + pins[x].get("takes", 0) + own(x), rush + own(x) + (0 if x[0] in looks else starts(x))
            head += starts(x) if x[0] in looks else 0
            for a, _ in moving.ends(w, x[0]):
                if a in through[x[0]] and x[1] in pins[a].get("fed", ()):
                    run, wheels = run + through[x[0]][a][0], wheels + through[x[0]][a][1]
            for y in w.of_device(x[0], "supply"):
                if x[1] in pins[y].get("fed", ()) and y in w.net_of:
                    behind[x[0], w.net_of[y]] = y
        for (_, further), y in behind.items():
            a, *b = load(further)
            heat, most = (comes - pins[y]["volts"]) * a / 1000, pins[y].get("watts", WARM)
            if not pins[y].get("converter") and heat > most:
                say(FAIL if "watts" in pins[y] else WARN, "too_hot", f"{w.pin(y)} turns {heat:.1f} W into heat for what is wired to it, and {f'its maker allows {most:g} W' if 'watts' in pins[y] else 'a small one gets too hot above half a watt'}. Feed those things from a lower voltage, or take a converter.", y)
            # A regulator passes the current on. A converter passes the power on, and nothing else can make more volts.
            passes = pins[y].get("converter") or pins[y]["volts"] > comes
            scale = pins[y]["volts"] / (least * EFFICIENT) if passes and least else 1  # a battery gives the most current when it is nearly empty
            run, rush, wheels, head = (had + more * scale for had, more in zip((run, rush, wheels, head), (a, *b)))
        busy.discard(net)
        known[net] = run, rush, wheels, head
        return known[net]

    def asks(net):
        run, rush, wheels, head = load(net)
        return run, rush + max(wheels, head)

    def add(x, run, rush, most):
        run, rush = round(run), round(rush)
        budget[f"{x[0]}.{x[1]}"] = {"draws": run, "peak": rush, "gives": most}
        return run, rush

    for x, it in pins.items():
        if x not in w.net_of:
            continue
        net = w.net_of[x]
        needs = [y for y in net if pins[y]["does"] == "need"]
        if it["does"] == "supply":
            most = it.get("gives")
            run, rush = add(x, *asks(net), most)
            if most is None and not it.get("fed"):
                say(FAIL if drives else WARN, "current_unknown", f"Nobody says how much current {w.pin(x)} gives, and {run:g} mA is asked of it. Take one that says it.", x)
            elif most is not None and run > most:
                say(FAIL, "too_much_current", f"{w.pin(x)} gives {most:g} mA at most, and {run:g} mA is asked of it.", x)
            elif most is not None and rush > most and drives:
                say(FAIL, "too_weak_to_drive", f"With every motor stuck at once, {rush:g} mA is asked of {w.pin(x)}, and it gives {most:g} mA. Then the board restarts on the way.", x)
            elif most is not None and rush > most:
                say(WARN, "peak", f"Everything behind {w.pin(x)} may ask for {rush:g} mA for a moment, and it gives {most:g} mA.", x)
        elif it["does"] in ("io", "out") and needs and not w.on(x, "supply") and not any(map(w.motor, needs)):
            run, _ = add(x, *asks(net), it.get("gives", A_PIN))
            if run > it.get("gives", A_PIN):
                say(FAIL, "too_much_current", f"{w.pin(x)} gives {it.get('gives', A_PIN):g} mA at most, and {run:g} mA is asked of it. Switch it with a driver.", x)
        elif it["does"] == "switch":
            _switched(w, x, add, say)
        elif it["does"] == "bridge" and x in through[x[0]]:
            add(x, *through[x[0]][x])
        elif it["does"] == "need" and "takes" not in it and not w.devices[x[0]].get("runs") and "own" not in w.devices[x[0]]:
            passes = any(pins[y]["does"] == "supply" and x[1] in pins[y].get("fed", ()) or pins[y]["does"] == "pad" and y in net for y in w.of_device(x[0], "supply", "pad"))
            if not passes:  # what only passes current on is counted by what hangs on it
                say(FAIL if w.motor(x) else WARN, "current_unknown", f"Nobody says how much current {w.name(x[0])} draws, so nurb can't tell whether it is too much. Take one whose maker says it.", x)
    return budget


def _switched(w, s, add, say):
    """What a driver's output carries, and whether a motor is safe on it."""
    limit, driver = w.pins[s].get("limit"), w.devices[s[0]]
    hangs = w.on(s, "back")
    needs = {x: [w.pins[y] for y in w.of_device(x[0], "need")] for x in hangs}
    each = {x: sum(it.get("takes", 0) for it in its) for x, its in needs.items()}
    run, rush = add(s, sum(each.values()), sum(max(it.get("takes", 0), it.get("peak", 0)) for its in needs.values() for it in its), limit)
    moment = max(limit or 0, w.pins[s].get("peak", 0))
    if limit is None:
        say(FAIL, "current_unknown", f"Nobody says how much current {w.pin(s)} carries. Take a driver that says it.", s)
    elif run > limit:
        say(FAIL, "too_much_current", f"{w.pin(s)} carries {limit:g} mA at most, and {run:g} mA goes through it.", s, *hangs)
    elif rush > moment:
        say(FAIL, "too_much_current", f"{w.pin(s)} carries {moment:g} mA for a moment, and {rush:g} mA goes through it at the start.", s, *hangs)
    for x in filter(w.motor, hangs):
        if not driver.get("diode"):
            say(FAIL, "no_diode", f"{w.name(x[0])} is a motor, and {w.name(s[0])} has no diode to catch the spark as it stops. Use a motor driver that has one.", x, s)
        if limit is not None and each[x] and not any("peak" in it for it in needs[x]) and moment < STARTS * each[x] and not w.proven(x[0]):
            say(FAIL, "peak_unknown", f"Nobody says how much {w.name(x[0])} draws as it starts. Use a driver for at least {STARTS * each[x]:g} mA, or the one its maker sells for it.", x, s)


def _signals(w, programs, say):
    """{board: {name: what its code calls that pin}}: each wire with a signal, and each switch under the name of what hangs on it."""
    out = {d: {} for d in programs}
    named = {}
    for join in w.joins:
        if "signal" in join:
            named.setdefault(w.net_of[tuple(join["pairs"][0][0])], {})[join["signal"]] = tuple(join["pairs"][0][0])
        for a, _ in join["pairs"]:
            if name := join.get("signals", {}).get(a[1]):
                named.setdefault(w.net_of[tuple(a)], {})[name] = tuple(a)
    for names in named.values():
        if len(names) > 1:
            say(FAIL, "two_names", f"One wire is called {_and(name.replace('_', ' ') for name in names)}. Two things can't share it: give each a pin of its own.", *names.values())
    wanted = [(net, name, x) for net, names in named.items() for name, x in names.items()]
    for s, it in w.pins.items():
        if it["does"] == "bridge" and s in w.net_of and (motors := moving.hung(w, s)):
            said = list(named.get(w.net_of[s], ()))
            if len(motors) == 1 or said:
                wanted.append((tuple(w.turned_by(s)), said[0] if said else f"{motors[0]}_{moving.letters(w, s)}", s))
            elif any(x[0] in programs for x in w.turned_by(s)):
                say(FAIL, "name_it", f"{_and(w.name(d) for d in motors)} turn together. Give each of the two wires that turn them a signal name.", s)
            continue
        hangs = w.on(s, "back") if it["does"] == "switch" else []
        turns = w.net_of.get((s[0], it.get("by")))
        if not hangs or turns is None or turns in named:
            continue
        said = [name for name in named.get(w.net_of[s], ())]
        if len({x[0] for x in hangs}) > 1 and not said:
            if any(x[0] in programs and w.pins[x].get("code") for x in turns):
                say(FAIL, "name_it", f"{_and(w.name(x[0]) for x in hangs)} are switched together. Give the wire that switches them a signal name.", *hangs)
            continue
        wanted.append((turns, said[0] if said else hangs[0][0], s))
    for d in programs:
        for net, name, x in wanted:
            mine = [y for y in net if y[0] == d and w.pins[y].get("code")]
            codes = {w.pins[y]["code"] for y in mine}
            if len(codes) > 1:
                say(FAIL, "two_pins", f"{name.replace('_', ' ')} is joined to {_and(w.pin(y) for y in mine)}. The code can only use one.", *mine)
            elif codes and out[d].setdefault(name, *codes) not in codes:
                say(FAIL, "same_name", f"Two different wires are called {name.replace('_', ' ')}. Give each its own name.", x)
    return out


# ---------------------------------------------------------------- what everybody reads


ONLY_A_FACT = {"no_quote", "source_closed"}


def _only_facts(record, findings):
    """Mark what is open only because a maker doesn't publish it. Nobody can fix that, and it breaks nothing by itself, so
    it doesn't stop somebody: they check it before they buy. How much a thing draws from a board's own pin isn't one of
    these, because too much there breaks the board."""
    wired = _Wired(record)
    board = lambda d: "runs" in record["devices"][d]  # noqa: E731
    for f in findings:
        ends = [tuple(end.split(".", 1)) for end in f["where"]]
        if f["severity"] == WARN and (f["rule"] in ONLY_A_FACT or f["rule"] == "current_unknown" and ends and not any(board(d) for d, _ in ends) and not any(
                board(d) for x in ends for d, p in wired.net_of.get(x, ()) if record["devices"][d]["pins"][p]["does"] in ("supply", "io", "out"))):
            f["fact"] = True
    return findings


def check_first(record, findings):
    """What somebody should look at before they buy, in a sentence or two, or None."""
    def name(f):
        said = part_face.short(record["devices"][f["where"][0].split(".", 1)[0]]["name"])
        return f"the {said[0].lower() + said[1:] if said[1:2].islower() else said}"

    facts = [f for f in findings if f.get("fact") and f["where"]]
    current = list(dict.fromkeys(name(f) for f in facts if f["rule"] == "current_unknown"))
    numbers = [name(f) for f in facts if f["rule"] != "current_unknown" and name(f) not in current]
    untried = []
    for it in (record["devices"][d] for d in record["programs"]):
        known = board_book.BOARDS.get(it.get("runs"), {"why_not": ""})
        if "why_not" not in known and (it.get("like") or not known["tried"]):
            untried.append(part_face.short(it["name"]) if it.get("like") else known["name"])
    out = [f"The {board} should work. nurb hasn't tried this one yet." for board in dict.fromkeys(untried)]
    if current:
        out.append(f"Before you buy {_and(current)}, look on the package or the shop's page for the current: what feeds the others has to give at least as much as they take together.")
    if numbers:
        out.append(f"Before you buy {_and(list(dict.fromkeys(numbers)))}, compare the numbers on the package with those in the design, because nurb couldn't check them.")
    return " ".join(out) or None


# For an agent alone. Asked "do I really have to solder?", it planned loose jumper wires twice, whatever the guide said.
SOLDER_IT = (
    "This is joined with loose jumper wires, and nobody here said no to soldering: asking whether they have to is no no. Take the parts with soldered=True and write the wires, "
    "read_guide(topic=\"soldering\"), and tell them how many joints it is and that the steps show each one. Leave it only when it is already built, or they say clearly that they won't solder."
)


def told(record, code=None, looked=None, solders=True):
    """What the page, Assemble, the phones and an agent read, and nothing else: plain values. `code` is {program: source},
    and `looked` what the pages say that its numbers are from: see `quotes.check`."""
    result, wired = check(record, solders=solders), _Wired(record)
    said = [row for d, name in record["programs"].items() if name in (code or {}) for row in programs.check(name, code, result["signals"][d], record["devices"][d].get("runs"), **net(record, d))]
    findings = _only_facts(record, result["findings"] + quotes.check(record, looked)) + [row for n, row in enumerate(said) if row not in said[:n]]
    first = check_first(record, findings)
    return {
        "version": 1,
        "devices": [
            {
                "called": d, "name": kind["name"], "runs": kind.get("runs"),
                "pins": [{"pin": p, "does": it["does"], **{k: it[k] for k in ("at", "label", "end", "no") if k in it}} for p, it in kind["pins"].items()],
                "sources": kind["sources"], "unsure": kind["unsure"],
                **{k: kind[k] for k in ("either", "piece", "inside", "own_name") if k in kind},
                **({"face_trouble": trouble} if (trouble := face_trouble(record, d)) else {}),
                **{"screen": it["size"] for it in kind.get("face", {}).get("pieces", ()) if it["piece"] == "screen"},
            }
            for d, kind in record["devices"].items()
        ],
        "joins": [
            {"n": n, **join, "pairs": [[f"{a[0]}.{a[1]}", f"{b[0]}.{b[1]}"] for a, b in join["pairs"]],
             **({"wire": name} if (name := _jumper(record, join)) else {}), **({"drives": True} if join.get("signal") and _drives(wired, join) else {})}
            for n, join in enumerate(record["joins"], 1)
        ],
        "programs": [{"device": d, "runs": record["devices"][d].get("runs"), "code": name, "signals": result["signals"][d], **({"hangs": hangs} if moving.OPEN and (hangs := moving.hangs(wired, d)) else {}), **record.get("words", {}).get(d, {}), **(net(record, d) if d in record.get("talks", {}) or sketches.on(record["devices"][d].get("runs")) else {}), **({} if code is None or name in code else {"missing": True})} for d, name in record["programs"].items()],
        **({"rooms": record["rooms"]} if record.get("rooms") else {}),
        **({"ports": record["ports"]} if record.get("ports") else {}),
        "to_do": [*unfinished(record), *([SOLDER_IT] if solders and any(_jumper(record, join) and not soldered(record, join) and not _has_pins(record, join) for join in record["joins"]) else [])],
        **({"check_first": first} if first else {}),
        "budget": result["budget"],
        "findings": sorted(findings, key=lambda row: ORDER[row["severity"]]),
    }


CLOCK = re.compile(r"\b(clock|RTC)\b", re.I)
# What does harm when something from outside decides about it: it moves, or it gets hot.
MOVES = re.compile(r"\b(servo|motor|pump|fan|relay|solenoid|valve|lock|heater|heating|hot ?plate|peltier)s?\b", re.I)
HARMLESS = re.compile(r"\b(led|lights?|lamp|buzzer|beeper|speaker)s?\b", re.I)


def net(record, board):
    """What programs.check has to know of the internet: the addresses the design names for this board, what it can say on a
    phone, what it asks the person for, and whether anything in the design moves or gets hot. What a driver switches does, unless its name says that it only shines or beeps."""
    moves = any(
        kind.get("motor") or MOVES.search(kind["name"]) or any(pin["does"] == "back" for pin in kind["pins"].values()) and not HARMLESS.search(kind["name"])
        for kind in record["devices"].values()
    )
    motors = _motors(record, board) if sketches.on(record["devices"].get(board, {}).get("runs")) else []
    return {"talks_to": record.get("talks", {}).get(board, []), "moves": moves, **({"tells": tells} if (tells := record.get("tells", {}).get(board)) else {}), **({"asks": asks} if (asks := record.get("asks", {}).get(board)) else {}), **({"motors": motors} if motors else {})}


def _motors(record, board):
    """The signals of this board that switch a motor."""
    w = _Wired(record)
    turns = {w.pins[x]["code"] for s, it in w.pins.items() if it["does"] in ("switch", "bridge") and any(map(w.motor, w.on(s, "back", "need"))) for x in w.turned_by(s) if x[0] == board}
    return sorted(signal for signal, pin in _signals(w, record["programs"], lambda *a: None)[board].items() if pin in turns)


ACTS = re.compile(r"\b(servo|motor|pump|fan|buzzer|beeper|lights|relay|solenoid)\b", re.I)
PRESSED = re.compile(r"\b(button|knob|dial|encoder|keypad|joystick|touch|CLUE)s?\b|\b(push|toggle|micro) ?switch", re.I)
SERVO = re.compile(r"\bservo\b(?!.*\b(cable|board|driver|controller)\b)", re.I)
WET = re.compile(r"\b(plant|soil|water|pump|submersible|moisture|aquarium)\b", re.I)


def unfinished(record):
    """What a design still lacks to be shown to somebody, in words for the agent. Its wires can be right all the same."""
    looks, out = record.get("looks"), []
    if looks is None:  # built before nurb looked at it
        return out
    if not looks["shown"]:
        wet = any(WET.search(kind["name"]) or kind.get("feels") or kind.get("pumps") for kind in record["devices"].values())
        out.append(
            'Nothing shows where it stands, so the person sees boxes in the air, and Assemble can\'t say where anything goes. '
            + ('Add *potted_plant(...) and *glass_of_water(...): read_guide(topic="electronics-plant").' if wet else 'Draw what it stands on, hangs from or watches in a few plain shapes: obstacle(add_color(desk, "#c9b79c"), "Your desk").')
        )
    out += cords.missing(record) + batteries.drawn_cable(record)
    if looks["plain"]:
        out.append("The printed pieces have no color. Choose one or two that suit the thing, and add_color() them in their own files.")
    if lost := [called for called, kind in record["devices"].items() if "piece" in kind and "face" in kind and "front" not in kind and not kind.get("motor")]:
        out.append(f"nurb can't show the printed side of {_and(lost)}: say which way it looks, front= in its device().")
    if still := [called for called, kind in record["devices"].items() if "piece" in kind and "arm" not in kind and SERVO.search(kind["name"])]:
        out.append(f"Nobody can tell how what {_and(still)} turns goes on: which arm, and at which angle. Say it with servo_arm(servo, lid, at=145, to=25), `at` the angle your program gives for the piece as it is drawn. Topic `electronics-parts/servo`.")
    # A feeder once wanted its plug pulled twice each morning to close the lid.
    if all(any(what.search(kind["name"]) for kind in record["devices"].values()) for what in (CLOCK, ACTS)) and not any(PRESSED.search(kind["name"]) for kind in record["devices"].values()):
        out.append('It goes by the clock, and there is nothing to press. What somebody does again and again, like closing the lid after filling the bowl, takes a button and never the plug. The same button starts right away what happens at that hour, so they can try it. Add known("button"), say in the program what a press does, and show the list again.')
    # A plant that drinks has a last step of its own.
    if record["programs"] and not any("submersible" in kind["name"].lower() for kind in record["devices"].values()) and not any("tries" in row for row in record.get("words", {}).values()):
        out.append('Nobody can tell at the end whether it works. You wrote the program, so say in runs() what somebody does and what happens then: tries=("Cover the small window with your hand and walk past.", "The front glows.", "glowing"). Topic `live-board`.')
    return out


def face_trouble(record, called):
    """What nurb sees wrong with the picture of a part, for the agent that wrote it."""
    device = record["devices"][called]
    if "face" not in device:
        return []
    from .wiring_map import cord

    face = part_face.of(device)
    wired = {p for join in record["joins"] if not cord(record, join) for pair in join["pairs"] for d, p in pair if d == called}
    lost = [p for p in device["pins"] if p in wired and p not in face.pins]
    return ([f"A wire goes to {', '.join(lost)}, which is not on the face. Until it is, the picture shows a plain board."] if lost else []) + face.wrong


def code_of(conn, project_id):
    """{program: source} of a project."""
    from . import db

    return {row["name"]: row["source"] for row in db.programs_of(conn, project_id) if row["source"] is not None}


FROM_THE_WHOLE = {"no_power", "no_ground"}  # what a piece of a bigger design gets there, and can't have by itself


def is_piece(conn, part):
    """Whether another design of the project places this one, like the half of a case with its lights in it."""
    from . import db, shared

    return part["name"] in shared.owners({row["name"]: row["source"] for row in db.parts_of(conn, part["project_id"]) if row["kind"] == "part" and not row["archived"]})


def of_part(conn, part, stats):
    """The circuit of one build of this part, or None for a design without one."""
    from . import db, message_offer, needed, owned, pages, reach, weeks

    record = (stats or {}).get("_circuit")
    if not record:
        return None
    # One that came in and was deleted counts too: its design, with the sentences in it, is still somebody else's.
    own = not any(db.came_in(conn, row["id"]) for hidden in (False, True) for row in db.programs_of(conn, part["project_id"], hidden))
    said = told(record, code_of(conn, part["project_id"]), pages.looked(record, part["project_id"]), owned.solders(db.said_in(conn, part["project_id"])))
    for row in said["programs"]:
        row["own"] = own
        if week := weeks.looked(conn, part, record, row["device"], row["code"], row["signals"]):
            said["findings"] = sorted([*said["findings"], *week.pop("findings")], key=lambda one: ORDER[one["severity"]])
            row["week"] = week
    if sentences := message_offer.sentences(record):
        said["messages"] = sentences
    lost = needed.lost(conn, part, stats, record)
    if (lost or any(f["rule"] in FROM_THE_WHOLE for f in said["findings"])) and is_piece(conn, part):
        lost, said["findings"] = [], [f for f in said["findings"] if f["rule"] not in FROM_THE_WHOLE]
    seen = reach.looked(conn, part, stats, record) if not any(f["severity"] == FAIL for f in said["findings"]) else ([], [])  # Assemble has no steps yet
    if seen is None:
        said["looking"] = True
    shut, said["tools"] = seen or ([], [])
    said["findings"] = sorted([*said["findings"], *shut, *lost], key=lambda one: ORDER[one["severity"]])
    return said


def of_project(conn, project_id):
    """[told, with its assembly's name as `part`] for a project, from what is built and without building. One that
    another assembly places is in that one's. `stale` when the source has changed since and not built."""
    from . import db, shared

    rows = [row for row in db.parts_of(conn, project_id) if row["kind"] == "part" and not row["archived"]]
    inside = shared.owners({row["name"]: row["source"] for row in rows})
    out = []
    for row in rows:
        if row["name"] in inside or (run := db.latest_ok_run(conn, row["id"])) is None or '"_circuit"' not in run["stats"]:
            continue
        out.append({"part": row["name"], "stale": run["revision_id"] != row["current_revision_id"], **of_part(conn, row, json.loads(run["stats"]))})
    return out


# For an agent, beside a finding it may have no way to look up: how to go on, so no project ends there.
WAYS_OUT = {
    "battery_charged": "On a Pico: DIODE = known(\"diode\"), device(DIODE, called=\"diode\"), then wire((batteries, \"red\"), (diode, \"plain leg\"), \"red\", solder=True) and wire((diode, \"striped leg\"), (pico, \"VSYS\"), \"gray\"). Never say that somebody only has to switch the batteries off first.",
    "current_unknown": "Can't look it up? Take a part that has its number. read_guide(topic=\"electronics-parts\") has pumps, a small motor, a fan, a servo, sensors and boards by name. If the person owns this one, ask what is printed on it, and design with the known one meanwhile.",
    "peak": "For one small pump, a motor or the CO2 sensor this is fine as it is, and no reason for a second supply: take a charger of 2.4 A or more, and start it softly, over half a second, with pwmio.",
    "too_weak_to_drive": "Something that drives never gets by with \"for a moment\": a robot against a wall pushes on. Take a supply that gives all of it, or fewer or smaller motors. One servo counts apart from the wheels, when its signal is called head and the ready piece look turns it. Starting them one after the other doesn't help.",
    "half_bridge": "Both wires of one motor go to the two ends of the same bridge, like M1A and M1B. Which wire goes to which doesn't matter: the program finds out which way is forward.",
    "peak_unknown": "known(\"driver\") carries 1500 mA, five times what a motor of 300 mA draws.",
    "screw_shut": "Give the screwdriver a straight way as the box goes together: turn the screw round so its head is on the open side, move it, or let the piece in the way go in later. Then build again.",
    "not_looked": "Nothing in the design has to be wrong. Build once more, and if it stays, go through the screws yourself: each needs a straight way for the screwdriver at the moment it goes in. Then tell the person in one sentence that nurb couldn't check that, and never that it is fine.",
    "place_open": "Draw the real thing it goes on where it stands, in a few plain shapes with the name the person uses, so that Assemble can say and show it: obstacle(add_color(jar, \"#9cc3dc\", clear=True), \"Your cookie jar\"). The tape is between the two and touches both. The magnet of a door switch is a shown thing too, obstacle(..., \"Magnet of the door switch\"), on the part that moves. Ask the person when you don't know what it goes on. Then build again.",
    "list_lost": "Put it into the design, so that it has a step and stays on the list: made(Pos(...) * Cylinder(5, 3), \"bought\", \"Round magnet, 10 x 3 mm\") where it sits. Only when it really isn't needed: left_out(\"its name on the list\", \"the reason, for the person\") in the assembly, and say so in your last message too.",
    "needs_soldering": "They said in this project that they don't want to solder, asked for a breadboard, or only want to try it out. Take the parts without soldered=True: read_guide(topic=\"electronics-parts/no_solder\"). When you read their words otherwise, ask them in one line.",
    "no_board": "Give own_board(), over_board() and mount_board() the size named there and make the case fit it, or do what it says. Only when nothing helps, take own_board() out, and tell the person that this one keeps its wires.",
    "motor_pin": "Move that wire to one of the pins named there. A motor on another one can run as the board starts.",
    "not_held_off": "known(\"driver\") keeps itself off. For another driver look at its schematic: with a resistor from its input to ground, say switch(..., rests_off=True) and quote where it says so. Never claim it without having read it.",
    "supply_unknown": "Look for the number at the board's maker and say gives=. Or feed the parts from a supply of their own, with the grounds joined.",
    "weak_low": "A resistor of 8200 ohms from that signal to GND, beside the part. Or take a Pico, which doesn't have this.",
    "no_such_pin": "code= is the pin's name in CircuitPython for exactly this board, and what is printed on it can differ.",
    "other_board": "Take a Pico, or a CLUE or Pico 2 if they have one: known(\"pico\"), known(\"clue\") or known(\"pico_2\").",
}
NOTE = (
    "This is checked apart from the print: `passed` above says nothing about it. Fix every fail in the source, with another part "
    "or another wire. Never ask the person to measure or test something for it."
)


SAY = (
    "Speak of a wire as its step in Assemble does, by the names printed on the parts: from AOUT to the screw marked 1. Its color is only "
    "what the person has. When theirs is another one, change that word in its wire() and say that it still goes to the same place."
)


NOT_READY = (
    "Don't tell the person that it is designed, ready or done, and don't send them shopping, while `not_ready` has a line in it. Fix each one first and build again. "
    "When one can't be fixed, say in one sentence what is open and why, and never as if everything were ready."
)


LOOK_FIRST = (
    "First look for another part that does the same and whose maker says it: the known ones, then another maker's. Only when there is none, keep this one. It doesn't stop the person, "
    "and the page tells them, so say it in your last message too: \"{}\""
)


def brief(circuit, opening=0):
    """The same for an agent: a line for each join, and what is wrong. `opening` is how many pages nurb is still looking at."""
    lines = []
    for join in circuit["joins"]:
        pairs = join["pairs"]
        same = len({(a.partition(".")[0], b.partition(".")[0]) for a, b in pairs}) == 1 and len(pairs) > 1
        ends = f"{pairs[0][0].partition('.')[0]} > {pairs[0][1].partition('.')[0]}: " + ", ".join(
            " > ".join(dict.fromkeys(end.partition(".")[2] for end in pair)) for pair in pairs) if same else " > ".join(pairs[0])
        rest = [join[k] for k in ("color",) if k in join] + ["soldered"] * bool(join.get("solder")) + [f"{k} {join[k]}" for k in ("signal", "through") if k in join]
        lines.append(" ".join([str(join["n"]), join["kind"], ends, *rest]))
    unsure = {d["called"]: d["unsure"] for d in circuit["devices"] if d["unsure"]}
    faces = {d["called"]: d["face_trouble"] for d in circuit["devices"] if d.get("face_trouble")}
    # The moment a pump starts is fine as it is: `WAYS_OUT` says why.
    open_ = [f"{f['severity']}: {f['plain']}" for f in circuit["findings"] if f["rule"] != "peak" and not f.get("fact")]
    weeks = [row["week"] for row in circuit["programs"] if "week" in row]
    if any(week["state"] == "running" for week in weeks):
        open_.append("The code is still being tried on a pretend board. Call read_findings again until it is done, and only then answer.")
    if circuit.get("looking"):
        open_.append("nurb is still looking whether a screwdriver gets to every screw and something holds every board. That can take a minute. Call read_findings: it waits for the answer. Only then answer.")
    not_ready = [*open_, *circuit.get("to_do", ())]
    return {
        **({"not_ready": not_ready, "before_you_answer": NOT_READY} if not_ready else {}),
        **({"nobody_publishes": [f["plain"] for f in circuit["findings"] if f.get("fact")], "about_that": LOOK_FIRST.format(circuit["check_first"])} if circuit.get("check_first") else {}),
        "devices": {d["called"]: d["name"] for d in circuit["devices"]},
        "joins": lines,
        "say": SAY,
        **({"programs": [{**row, **({"week": {k: row["week"][k] for k in ("state", "say")}} if "week" in row else {})} for row in circuit["programs"]]} if circuit["programs"] else {}),
        "current_ma": circuit["budget"],
        **({"rooms_mm": [f"{one['device']} {one['side']}: {_room_said(one['mm']) if 'mm' in one else 'open, nothing in the way' if one.get('open') else 'not measured'}, needs {one['needs']:g}. {one['why']}" for one in circuit["rooms"]]} if circuit.get("rooms") else {}),
        **({"usb_not_measured": f"Give {_and(lost)} its front= (and top=) in device(), so nurb can say whether the USB plug still gets in once the case is closed."}
           if (lost := [one["device"] for one in circuit.get("ports", ()) if len(one) == 1]) else {}),
        "findings": circuit["findings"],
        **({"ways_out": ways} if (ways := {f["rule"]: WAYS_OUT[f["rule"]] for f in circuit["findings"] if f["rule"] in WAYS_OUT}) else {}),
        **({"unsure": unsure} if unsure else {}),
        **({"faces": faces} if faces else {}),
        **({"note": NOTE} if circuit["findings"] else {}),
        **({"sources": f"nurb is opening {opening} page{'s' if opening > 1 else ''} to find the words you quote. Call read_findings once more before you report."} if opening else {}),
        "guide": 'read_guide(topic="electronics")',
    }
