"""What a step of the wiring says: its title, one sentence, the words under the close-ups and the list beside it.

Everything comes from the record. A name is the one printed on the part, never the name the design has for it, and
nothing is said that nobody checked: what happens when a plug sits the wrong way round, for one.
"""

import math
import re

import numpy as np

from . import board_bench, circuit, part_face
from .part_face import OWN, cable, short, wire_colors

NUMBERS = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve")
ORDER = ("first", "second", "third")


def number(n):
    return NUMBERS[n] if n < len(NUMBERS) else str(n)


def _big(text):
    return text[:1].upper() + text[1:]


def _small(name):
    """A name inside a sentence: "Soil sensor" is a soil sensor, and "CLUE" and "Bonsai Buckaroo" stay."""
    if re.search(r" [A-Z][a-z]", name):
        return name
    first = name.split(" ")[0]
    return name[:1].lower() + name[1:] if first[1:].islower() and " " in name or name[1:].islower() else name


def thing(map_, called):
    """What people call this one."""
    device = map_.record["devices"][called]
    if "inside" in device and any(d.get("inside") != device["inside"] for d in map_.record["devices"].values()):
        return f"{device['inside']} {device['own_name']}".replace("_", " ")
    called = device.get("own_name", called)  # all of it in one smaller assembly is as if it lay here
    if sum(d["name"] == device["name"] for d in map_.record["devices"].values()) > 1:
        # `wheels` finds the two motors by their side alone, and "put the left into the box" says nothing.
        return called.replace("_", " ") + " motor" * (bool(device.get("motor")) and called in ("left", "right"))
    return device.get("face", {}).get("name") or short(device["name"])


def spoken(map_, called):
    """The same in the middle of a sentence. A board keeps its name: the Pico, and so the Pico expander."""
    name, first = thing(map_, called), thing(map_, called).split(" ")[0]
    own = {word for d, device in map_.record["devices"].items() if device.get("runs") and not thing(map_, d).endswith(" board") for word in thing(map_, d).split()}
    return name if first in own else _small(name)


def on_row(map_, called):
    """What is plugged into a circuit board of their own, in a sentence: the motor driver, and not its cable."""
    return spoken(map_, called).removeprefix("cable for the ")


def printed(map_, end):
    """The name on the part, beside this pin. A face also has pins no wire goes to: another GND, or one the design never names."""
    called, pin = end
    face = map_.places[called].face
    says, pin = face.says.get(pin), face.stands_for.get(pin, pin)
    it = map_.record["devices"][called]["pins"].get(pin, {})
    return (it.get("label") or (says or pin).replace("-", "−")) + (f" (pin {it['no']})" if "no" in it else "")


def place_of(map_, wire):
    return map_.places[wire.tail[0]]


def _wires(map_, n):
    return map_.wires.get(n, [])


def _kinds(map_, wire):
    return tuple(map_.places[d].kind(p) for d, p in (wire.tail, wire.head))


def _whose(map_, wire):
    """"pump " where the wires of several parts look the same: one that comes out of a part, and has no name."""
    return spoken(map_, wire.tail[0]) + " " if not spoken(map_, wire.tail[0]).endswith("cable") and map_.places[wire.tail[0]].kind(wire.tail[1]) == "lead" else ""


def _alike(map_, wire):
    """Does something else here have a loose wire of a color that this part has too? Then a color alone names two wires."""
    colors = {}
    for w in (w for wires in map_.wires.values() for w in wires if not w.flat and map_.places[w.tail[0]].kind(w.tail[1]) in OWN):
        colors.setdefault(w.tail[0], set()).add(w.colors[0])
    mine = colors.get(wire.tail[0], set())
    return any(mine & other for called, other in colors.items() if called != wire.tail[0])


def _before(map_, wire, end):
    """The wires that are in this hole, or in the one beside it, already."""
    row = map_.places[end[0]].beside(end[1])
    return [w for wires in map_.wires.values() for w in wires if w.n < wire.n for e in (w.tail, w.head) if e[0] == end[0] and e[1] in row]


def _either(map_, wire):
    device = map_.record["devices"][wire.tail[0]]
    return any(wire.tail[1] in pair for pair in device.get("either", ()))


def _posts(map_, n):
    """How many posts hold a board on the other, and how many of their screws get a wire later."""
    over, _ = map_.stacked[n]
    pins = [p for p, kind in map_.places[over].face.ends.items() if kind == "edge"]
    later = {w.head[1] for m, wires in map_.wires.items() if m > n for w in wires if w.head[0] == over} & set(pins)
    return len(pins), len(later)


def hole(map_, end):
    """"the upper hole, marked +", for a terminal whose holes are not the same, and None where either one will do."""
    called, pin = end
    place = map_.places[called]
    row = place.beside(pin)
    device = map_.record["devices"][called]
    if place.kind(pin) not in ("clamp", "terminal") or len(row) < 2 or any(set(row) <= set(pair) for pair in device.get("either", ())):
        return None
    down = place.face.outs[pin][0] != 0  # the holes lie one under the other
    # A hole that the design doesn't use is still one that somebody counts.
    row = sorted([(place.face.pins[p], p, None) for p in row] + [(at, None, says) for at, says in place.face.others.get(place.face.rows[pin], ())], key=lambda it: it[0][1 if down else 0])
    i, count = next(i for i, (_, p, _) in enumerate(row) if p == pin), len(row)
    first, last = ("upper", "lower") if down else ("left", "right")
    if count == 2:
        which = (first, last)[i]
    elif count == 3:
        which = (first, "middle", last)[i]
    else:
        near, side = (i, "top" if down else "left") if i < count - 1 - i else (count - 1 - i, "bottom" if down else "right")
        which = f"{ORDER[near]} hole from the {side}" if near < 3 else f"hole number {i + 1} from the {'top' if down else 'left'}"
    which += "" if "hole" in which else " hole"
    names = [printed(map_, (called, p)) if p else says for _, p, says in row]
    which = which if which.startswith("hole number") else f"the {which}"
    return f"{which}, marked {names[i]}" if names.count(names[i]) == 1 else f"{which}, one of those marked {names[i]}"


def _into(map_, wire):
    """The hole a wire goes into, or None when it doesn't matter which: a pump runs both ways round. With the part it is
    on when there are several of that kind, each with its name on a piece of tape."""
    which = None if _either(map_, wire) else hole(map_, wire.head)
    name = map_.record["devices"][wire.head[0]]["name"]
    if which and sum(it["name"] == name for it in map_.record["devices"].values()) > 1:
        which = re.sub(r"\bhole( number \d+)?", lambda said: f"{said[0]} of the {spoken(map_, wire.head[0])}", which, count=1)
    return which


def own_end(map_, wire):
    """What is at the end of a wire that came with its part: "bare", "pin", "socket", "block" or "plug", and None for any other wire."""
    place, pin = map_.places[wire.tail[0]], wire.tail[1]
    if place.kind(pin) not in OWN:
        return None
    end = place.device["pins"].get(map_.named(wire.tail[0], pin), {}).get("end") or "bare"
    goes = map_.places[wire.head[0]].device
    if end == "bare" and goes["pins"].get(map_.named(*wire.head), {}).get("end") == "socket" and part_face.cable(goes) is None:
        return "pin"  # half a jumper wire is on it by then, see `circuit.pinned`
    if end in ("bare", "pin", "socket", "block"):
        return end
    return None if place.kind(pin) == "socket" else "plug"  # a socket on a board takes the plug of a cable, and has none itself


def _of(name):
    """"the pump's", "the batteries'"."""
    return f"{name}’" if name.endswith("s") else f"{name}’s"


def _in_hand(map_, wire):
    """(what to do first, what then goes into the screw or the clamp): a bare end, a metal pin, or a jumper wire in between."""
    jumper, end = circuit._jumper(map_.record, map_.record["joins"][wire.n - 1]), own_end(map_, wire)
    if jumper and jumper.endswith("pin to pin"):
        first = "Take a jumper wire with a pin at both ends."
        if end in ("block", "socket"):
            first += f" Push one pin into the {wire.colors[0]} wire’s hole, {'in the block at the end of the cable' if end == 'block' else 'in the little socket at its end'}."
        return first, "other pin" if end else "pin"
    return "", "metal pin" if end == "pin" or jumper else "bare end"


def _colors_meet(map_, n):
    """[(the color at the part's own plug, the color it meets in the cable)] where two cables join, or []."""
    plug, into = map_.docked[n]
    face, mine = map_.places[into].face, {p: color for p, _, color in cable(map_.places[plug].device)}
    return [(face.colors[pair[into]], mine[pair[plug]]) for pair in map(dict, map_.pairs[n])] if all(face.ends[pair[into]] == "cable" for pair in map(dict, map_.pairs[n])) else []


def _plug_of(name):
    return f"the plug of the {name}" if name.startswith("cable ") else f"the {name}’s plug"


def _said_by(map_, wire):
    """The pin that a plug's place goes by: on a board with places for servos the one that code moves, since all of them have the same GND."""
    device = map_.places[wire.head[0]].device["pins"]
    return next((end for _, end in wire.pins if "code" in device[map_.named(*end)]), wire.head) if wire.flat else wire.head


def title(map_, n):
    join = map_.record["joins"][n - 1]
    if n in map_.cords:
        return f"Plug the {spoken(map_, map_.cords[n][1])} into the {spoken(map_, map_.cords[n][0])}."
    if "cable" in join:
        (a, _), (b, _) = join["pairs"][0]
        return f"Connect the {spoken(map_, a)} and the {spoken(map_, b)} with a {_small(short(map_.record['devices'][join['cable']]['name']))}."
    if n in map_.docked:
        plug, into = map_.docked[n]
        if _colors_meet(map_, n):
            return f"Push the {_of(spoken(map_, into))} plug into the {spoken(map_, plug)}."
        return f"Push {_plug_of(spoken(map_, plug))} into the {spoken(map_, into)}."
    if n in map_.stacked:
        over, under = map_.stacked[n]
        if map_.places[over].screwed:
            return f"Lay the {spoken(map_, over)} on the {number(_posts(map_, n)[0])} posts."
        return f"Push the {spoken(map_, over)} onto the {spoken(map_, under)}."
    wires = _wires(map_, n)
    wire = wires[0]
    tail, head = _kinds(map_, wire)
    to = printed(map_, _said_by(map_, wire))
    if wire.flat:
        return f"Push {_plug_of(spoken(map_, wire.tail[0]))} onto the pins marked {to}."
    if len(wires) > 1 and own_end(map_, wire) == "plug":
        return f"Push the {_of(spoken(map_, wire.tail[0]))} plug into the {spoken(map_, wire.head[0])}."
    if len(wires) > 1:
        return f"Connect the {spoken(map_, wire.tail[0])} to the {spoken(map_, wire.head[0])}."
    into = _into(map_, wire) or (to if re.search(r"\w", to) else f"the hole marked {to}")
    where = {"screw": f"under the screw marked {to}", "clamp": f"into {into}", "terminal": f"into {into}", "post": f"into the hole marked {to}" if map_.places[wire.head[0]].sunk(wire.head[1]) else f"onto the pin marked {to}", "hole": f"into the hole marked {to}"}.get(head, f"to {to}")
    name = spoken(map_, wire.tail[0])
    if tail == head == "lead":
        where = f"to the {to} wire of the {spoken(map_, wire.head[0])}"
    if tail in OWN and wire.tail[1].endswith(" leg") and map_.places[wire.tail[0]].device["pins"].get(wire.tail[1], {}).get("end") == "pin":  # an LED has no wires, unless some get soldered on
        return f"{_big(wire.tail[1])} of the {name}: {where}."
    if tail in OWN and (not _whose(map_, wire) and _alike(map_, wire) or re.match(r"(red|green|yellow|blue|white|orange|black)\b", name)):  # never "Black red LED wire"
        return f"{_big(join.get('color') or wire.colors[0])} wire of the {name}: {where}."
    start = f"{_big(join.get('color') or wire.colors[0])} {_whose(map_, wire)}wire{f' of the {name}' if name.endswith('cable') else ''}: "
    if tail in OWN:
        return start + where + "."
    return start + f"from {printed(map_, wire.tail)} on the {spoken(map_, wire.tail[0])}, {where}."


def _edge(place, wire):
    """(the color of a plug that is farthest in, the one at the edge of the board)"""
    ox, oy = place.leaves(wire.head[1])
    row = sorted(zip(wire.pins, wire.colors), key=lambda it: place.pin(it[0][1][1])[0] * ox + place.pin(it[0][1][1])[1] * oy)
    return row[0][1], row[-1][1]


def _edge_wire(map_, n):
    """"black wire at the top", which tells how to hold a plug."""
    plug, _ = map_.docked[n]
    place = map_.places[plug]
    wires = [(place.pin(wire), color) for _, wire, color in cable(place.device)]
    down = abs(wires[0][0][1] - wires[-1][0][1]) > abs(wires[0][0][0] - wires[-1][0][0])
    first = min(wires, key=lambda it: it[0][1 if down else 0])
    return f"{first[1]} wire {'at the top' if down else 'on the left'}"


def _others(map_, wire):
    """" Then tighten the other two." at the last wire on a board whose screws were left loose for the wires."""
    n = next((n for n, (over, _) in map_.stacked.items() if over == wire.head[0]), None)
    if n is None or n > wire.n or any(w.head[0] == wire.head[0] and map_.places[w.head[0]].kind(w.head[1]) == "screw" for m, wires in map_.wires.items() if m > wire.n for w in wires):
        return ""
    posts, later = _posts(map_, n)
    return f" Now tighten the other {number(posts - later) if posts - later > 1 else 'one'} too." if posts > later else ""


def _which_socket(map_, n, boards):
    """Which of two sockets that do the same: either one, or the one that has no cable in it yet."""
    twins = [d for d in boards if len({row for p, row in map_.places[d].face.rows.items() if map_.named(d, p) in {q for pair in map_.record["joins"][n - 1]["pairs"] for e, q in pair if e == d}}) > 1]
    full = [d for d in twins if any(other < n for (called, _), other in map_.sockets.items() if called == d)]
    if full:
        return f"On the {_listed([spoken(map_, d) for d in full])}, take the socket that’s still free."
    return f"On the {spoken(map_, twins[0])} both sockets do the same." if len(twins) == 1 else "Both sockets on a board do the same." if twins else ""


def sentence(map_, n):
    join = map_.record["joins"][n - 1]
    how = join.get("how", "")
    how = _big(how.rstrip(".")) + "." if how else ""
    if n in map_.docked:
        # Only a socket that somebody described says which way round, and a guess would break something.
        plug, into = map_.docked[n]
        if meet := _colors_meet(map_, n):
            return " ".join(filter(None, [f"The plug is at the end of the {_of(spoken(map_, into))} own cable. {_big(', '.join(f'{a} goes to {b}' if i == 0 else f'{a} to {b}' for i, (a, b) in enumerate(meet)))}. It also fits the wrong way round, so look at the colors.", how]))
        known = map_.places[into].kind(next(p for pair in map_.pairs[n] for d, p in pair if d == into)) == "socket"
        return " ".join(filter(None, [f"It goes in with the {_edge_wire(map_, n)}, as in the picture." if known else "", _which_socket(map_, n, [into]), how]))
    if n in map_.stacked and map_.places[map_.stacked[n][0]].screwed:
        posts, later = _posts(map_, n)
        loose = f" Not tight yet: {number(later) if later < posts else 'all'} of them get{'s' if later == 1 else ''} a wire." if later else ""
        own = next((d for d in map_.stacked[n] if any("screw" in what.lower() for what, _ in map_.record["devices"][d].get("comes_with", ()))), None)
        return f"Put in the {number(posts)} screws{f' that came with the {spoken(map_, own)}' if own else ''}.{loose}"
    if "cable" in join and not how:
        return " ".join(filter(None, ["Either end goes into either one.", _which_socket(map_, n, [d for d, _ in join["pairs"][0]])]))
    wires = _wires(map_, n)
    if not wires or len(wires) > 1:
        return how
    wire = wires[0]
    tail, head = _kinds(map_, wire)
    if wire.flat and head == "post":
        inner, outer = _edge(map_.places[wire.head[0]], wire)
        if _said_by(map_, wire) != wire.head:  # the board's own names for them stand at its edge
            return f"{_big(outer)} at the edge of the board, beside that name, and {inner} on the inside."
        return f"{_big(inner)} next to the number, {outer} at the edge of the board."
    first, end = _in_hand(map_, wire)
    first = first and first + " "
    if head == "screw":
        return f"{first}Loosen the screw, {'wind the bare end round it clockwise' if end == 'bare end' else f'push the {end} under it'}, tighten. Then tug gently." + _others(map_, wire)
    if head == "clamp" and _either(map_, wire) and _before(map_, wire, wire.head):
        return f"{first}Press the tab of the empty hole, push the {end} in, let go."
    if head == "clamp":
        same = f" Either hole works, the {spoken(map_, wire.tail[0])} runs both ways round." if _either(map_, wire) else ""
        return f"{first}Press the tab, push the {end} in, let go." + same
    if head == "terminal":
        return f"{first}Loosen the screw, push the {end} in, tighten. {'The same at both ends. ' if tail == 'terminal' else ''}Then tug gently."
    if head == "post" and map_.places[wire.head[0]].sunk(wire.head[1]) and tail in OWN:
        if circuit.pinned(map_.record, join):  # what `how` says belongs to the step where it got its pin
            return f"Push the metal pin at the end of the {wire.colors[0]} wire straight in, until no metal shows."
        return " ".join(filter(None, [f"{first}Push the {end if end != 'bare end' else 'pin'} straight into the board, until no metal shows.", how]))
    if not how and head == "post" and map_.places[wire.head[0]].sunk(wire.head[1]):
        return f"Take a jumper wire with a pin at both ends. Push one pin into {printed(map_, wire.tail)} on the {spoken(map_, wire.tail[0])} and the other into this hole, until no metal shows."
    if not how and head == "post" and map_.places[wire.tail[0]].device["pins"].get(wire.tail[1], {}).get("end") == "block":
        return f"Take a jumper wire of any color: it has a pin at one end and a socket at the other. Push its pin into the {wire.colors[0]} wire’s hole, in the block at the end of the cable. Its other end goes onto the board."
    if not how and head == "post" and map_.places[wire.tail[0]].device["pins"].get(wire.tail[1], {}).get("end") == "socket":
        return f"The {wire.colors[0]} wire ends in a little black socket. Push it straight onto this metal pin, as far as it goes."
    if tail == "terminal":
        second = any(wire.tail in (w.tail, w.head) for w in _before(map_, wire, wire.tail))
        return " ".join(filter(None, [f"At the {spoken(map_, wire.tail[0])}, loosen the screw, push the {end} in{' beside the first wire' if second else ''}, tighten.", how]))
    return how


USB_OUT = "Pull the USB cable out first."
NEAR = 5.2  # mm: how far apart two holes may be so that one close-up shows both with a neighbor


def together(map_, n, m):
    """Whether these two wires go in with one step: both ends of the one lie beside those of the other, and nobody can take
    the one for the other."""
    (a,), (b,) = map_.wires[n], map_.wires[m]
    if a.colors == b.colors:
        return False
    for one, other in ((a.tail, b.tail), (a.head, b.head)):
        place = map_.places[one[0]]
        if one[0] != other[0] or place.kind(one[1]) != place.kind(other[1]) or place.leaves(one[1]) != place.leaves(other[1]):
            return False
        if map_.soldered(one) and math.dist(place.pin(one[1]), place.pin(other[1])) > NEAR:
            return False
    return True


def names_below(map_, called):
    """A Pico has its names on its underside only, so there the side with the names is its back."""
    return part_face.from_below(map_.record["devices"][called], map_.places[called].face)


def _boards(map_, numbers):
    """The things whose holes these wires go through."""
    return list(dict.fromkeys(end[0] for n in numbers for w in map_.wires[n] for end in (w.head, w.tail) if map_.soldered(end)))


def sides(map_):
    """What stands under the two pages of the boards that are turned over."""
    below = any(names_below(map_, called) for called in map_.places if called not in map_.outside)
    return "The side with the names", "Turned over: the chips" if below else "Turned over"


def _colors(wires, joined=" and "):
    said = [w.colors[0] for w in wires]
    return _big(joined.join(said))


def cut_wires(map_):
    """The step before the first soldered wire: every piece from the roll, and [(its color, its length, how many)] for the picture."""
    rows = [(join["color"], join.get("long")) for join in map_.record["joins"] if circuit.cut_from_roll(map_.record, join)]
    rows += [(map_.record["joins"][ns[0] - 1]["color"], circuit.TAIL) for _, ns in circuit.short_wires(map_.record)]
    each = [(color, mm, 1) for color, mm in rows] if len(rows) <= 12 else [(*row, rows.count(row)) for row in dict.fromkeys(rows)]
    return {"text": f"Cut {number(len(rows))} wire{'s' if len(rows) > 1 else ''}.", "more": "Bare 4 mm at both ends and twist the strands."}, each


def _cut_off(map_, called, of=""):
    """What comes off the end of this part's own cable before its wires can be soldered."""
    cut = map_.record["devices"][called].get("cut")
    return f"Cut {cut} off {of or 'its cable '}first, and bare 4 mm of each wire." if cut else ""


def gather(map_, numbers):
    """The step in which several wires for one hole are soldered to a short one, which then goes into it alone."""
    wires = [map_.wires[n][0] for n in numbers]
    color, things = wires[0].colors[0], list(dict.fromkeys(w.tail[0] for w in wires))
    names = [f"the {spoken(map_, called)}" for called in things]
    said = " and ".join([", ".join(names[:-1]), names[-1]] if len(names) > 1 else names)
    pins = [spoken(map_, w.tail[0]) for w in wires if map_.places[w.tail[0]].device["pins"].get(map_.named(*w.tail), {}).get("end") == "pin"]
    cuts = [_cut_off(map_, called, f"the {spoken(map_, called)} ") for called in things] + [f"Cut the metal pin off the {color} wire of the {name}." for name in pins]
    to = f"{printed(map_, wires[0].head)} on the {spoken(map_, wires[0].head[0])}"
    return {"text": f"Join the {color} wires of {said} to one short {color} wire.",
            "more": " ".join(filter(None, [f"All of them belong to {to}, and that is a single hole.", *cuts, "Bare 10 mm where they meet. Heat the tube tight, with a heat gun or the side of the hot iron."])),
            "says": "The tube goes on the short wire first. Twist all of them together, solder, push the tube over the joint, then heat it."}


def pins_on(map_, numbers, others=()):
    """The step in which bare wires get a metal pin, from jumper wires that somebody cuts. `others` are the wires of more
    parts that share the pin of the first one."""
    wires = [map_.wires[n][0] for n in numbers]
    colors, called = list(dict.fromkeys(w.colors[0] for w in wires)), list(dict.fromkeys(w.tail[0] for w in (*wires, *(map_.wires[n][0] for n in others))))
    names = _listed([f"the {spoken(map_, one)}" for one in called])
    cuts = [f"Cut {cut} off the {_of(spoken(map_, one))} cable first." for one in called if (cut := map_.record["devices"][one].get("cut"))]
    how = dict.fromkeys(_big(how.rstrip(".")) + "." for n in (*numbers, *others) if (how := map_.record["joins"][n - 1].get("how")))
    many = len(wires)
    if others:
        text = f"Join the {colors[0]} wires of {names} to one jumper wire."
        take = "Take a jumper wire with a pin at both ends and cut one pin off. The other one goes into the board for all of them, because more wires belong there than it has holes."
    else:
        text = f"Solder a metal pin to {f'the {colors[0]} wire' if many == 1 else f'the {_listed(colors)} wires'} of {names}."
        take = f"Take {number(many) if many > 1 else 'a'} jumper wire{'s' if many > 1 else ''} with a pin at both ends and cut one pin off{' each' if many > 1 else ''}. The other one goes into the board."
    return {"text": text, "more": " ".join(filter(None, [*cuts, *how, take, "Bare 10 mm where they meet. Heat the tube tight, with a heat gun or the side of the hot iron."])),
            "says": "The tube goes on first, far from the ends. Twist, solder, push the tube over the joint, then heat it."}


def wires_in(map_, numbers, short=()):
    """{"text", "more", "says"} of the step in which these wires go into their holes. In place of those in `short` it is the short wire of `gather`."""
    wires = [map_.wires[n][0] for n in numbers]
    first, joins = wires[0], [map_.record["joins"][n - 1] for n in numbers]
    to, start = spoken(map_, first.head[0]), spoken(map_, first.tail[0])
    both = map_.soldered(first.tail)
    whose, of = (f"{_colors(wires)} wire", f" of the {start}") if re.search(r"\bcable\b", start) else (f"{_colors(wires)} {start} wire", "")
    if len(wires) > 1:
        text = f"{_colors(wires)} wires: {to} to {start}." if both else f"{whose}s{of}: into the {to}."
    elif both:
        text = f"{_colors(wires)} wire: from {printed(map_, first.head)} on the {to} into {printed(map_, first.tail)} on the {start}."
    else:
        text = f"{whose}{of}: into {printed(map_, first.head)} on the {to}."
    below = [spoken(map_, called) for called in _boards(map_, numbers) if names_below(map_, called)]
    turned = f"The {below[0]}’s names are only on its underside, so lay it with its chips down." if below else ""
    push = f"Push {'each' if both or len(wires) > 1 else 'the bare'} end in from the side with the names until its colored cover meets the board. Bend the copper over a little underneath."
    if map_.record["devices"][first.tail[0]]["pins"].get(first.tail[1], {}).get("end") == "pin":
        push = f"Push the metal {'pins at their ends' if len(wires) > 1 else 'pin at its end'} in from the side with the names, as far as {'they go' if len(wires) > 1 else 'it goes'}."
    if leg := _leg(map_, first.tail):
        text = f"{_big(leg)} of the {start}: into {printed(map_, first.head)} on the {to}."
        push = "Push the leg in from the side with the names until the diode is about 5 mm above the board. Bend it over a little underneath."
    cut = map_.record["devices"][first.tail[0]].get("cut")
    off = f"Cut {cut} off{'' if of else ' its cable'} first, and bare 4 mm of each wire." if cut and numbers[0] == min(n for n, ws in map_.wires.items() if ws[0].tail[0] == first.tail[0]) else ""
    how = dict.fromkeys(_big(join["how"].rstrip(".")) + "." for join in joins if join.get("how"))
    if list(numbers) == list(short):  # nothing but the short wire itself
        text = f"Short {' and '.join(w.colors[0] for w in wires)} wire{'s' if len(wires) > 1 else ''}: into {'' if len(wires) > 1 else f'{printed(map_, first.head)} on '}the {to}."
        push, off = f"Push {'each' if len(wires) > 1 else 'the'} bare end in from the side with the names until its colored cover meets the board. Bend the copper over a little underneath.", ""
    hang = [f"The {map_.wires[n][0].colors[0]} one is the short wire, with the others on it." for n in short if list(numbers) != list(short)]
    return {"text": text, "more": " ".join(filter(None, [off, turned, push, *hang, *how])), "says": " ".join(f"{words}." for words in captions_of(map_, numbers))}


def _leg(map_, end):
    """"striped leg" for a diode's, or None: it is stiff metal, and no wire with a color."""
    return end[1] if circuit.diode(map_.record, end[0]) else None


def captions_of(map_, numbers):
    """(under the close-up of the board, under the one of the part) for one wire or two."""
    wires = [map_.wires[n][0] for n in numbers]

    def into(ends):
        return ", ".join(f"{_big(w.colors[0]) if i == 0 else w.colors[0]} into {printed(map_, end)}" for i, (w, end) in enumerate(zip(wires, ends)))

    if map_.soldered(wires[0].tail):
        return into([w.head for w in wires]), into([w.tail for w in wires])
    if leg := _leg(map_, wires[0].tail):
        return f"{_big(leg)} into {printed(map_, wires[0].head)}", "The diode"
    return into([w.head for w in wires]), captions(map_, numbers[0])[1] if len(wires) == 1 else f"{_big(' and '.join(w.colors[0] for w in wires))} at the {spoken(map_, wires[0].tail[0])}"


def joints(map_, numbers):
    """How many holes get solder for these wires: a wire from board to board has two."""
    return sum(map_.soldered(end) for n in numbers for w in map_.wires[n] for end in (w.tail, w.head))


def _times(n):
    return {1: "once", 2: "twice"}.get(n, f"{number(n)} times")


def how_joint(many):
    return {"text": "How one joint is made.", "more": f"You do this {_times(many)} in the next step.", "says": "Heat ring and wire, touch the solder to both, take the solder away first and then the iron, and snip the wire above it."}


def turn_over(map_, numbers):
    """The step in which the joints of these wires are made."""
    boards, many = _boards(map_, numbers), len(numbers)
    what = f"Turn the {spoken(map_, boards[0])} over" if len(boards) == 1 else f"Turn {'both' if len(boards) == 2 else f'all {number(len(boards))}'} boards over"
    chips = next((spoken(map_, called) for called in boards if names_below(map_, called)), None)
    return {"text": f"{what} and solder {'the wire' if many == 1 else f'the {many} wires'}.",
            "more": " ".join(filter(None, ["Every hole with a wire end in it gets a joint.", f"On the {chips} that is the side with the chips." if chips else ""])),
            "says": "The iron on the ring and the wire, then the solder. Done is a small shiny hill.", "joints": joints(map_, numbers),
            "compare": {"text": "Compare it with these.", "more": "Loose and too much can both be done again. No wire has to come out."}}


def join_wires(map_, numbers):
    """The step in which bare ends are soldered to each other."""
    wires = [map_.wires[n][0] for n in numbers]
    mine, theirs = _of(spoken(map_, wires[0].tail[0])), _of(spoken(map_, wires[0].head[0]))
    pairs = [(w.colors[0], map_.color(*w.head)) for w in wires]
    text = f"Join the {mine} two wires to the {theirs}." if len(wires) == 2 else f"Join the {mine} {pairs[0][0]} wire to the {theirs}."
    meet = ", ".join(f"{a} to {b}" for a, b in pairs)
    if leg := _leg(map_, wires[0].head):
        text, meet = f"Join the {mine} {pairs[0][0]} wire to the {leg} of the diode.", f"{pairs[0][0]} to the leg without the stripe"
    tube = "the tubes until they sit" if len(wires) > 1 else "the tube until it sits"
    return {"text": text, "more": f"{_big(meet)}. Heat {tube} tight, with a heat gun or the side of the hot iron.", "says": "The tube goes on first, far from the ends. Twist, solder, push the tube over the joint, then heat it."}


def tug_soldered(map_, numbers, closed=True):
    """(title, sentence) for looking whether a joint of these wires is loose."""
    title, _ = tug(map_, numbers, closed)
    through = next((join["through"] for n, join in enumerate(map_.record["joins"], 1) if closed and n in numbers and "through" in join), None)
    boards, many = _boards(map_, numbers), joints(map_, numbers)
    first = USB_OUT if not through else f"Pull the USB cable out and open the {through} first."
    if not boards:
        return title, f"{first} If it moves in its tube, cut the tube off, solder it again and put a new one over it."
    return title, f"{first} If an end moves, turn {'the boards' if len(boards) > 1 else f'the {spoken(map_, boards[0])}'} over and look at its joint. {'It is' if many == 1 else 'Both are' if many == 2 else 'They are'} marked."


def _among(map_, end):
    """Its place among its neighbors, as the close-up shows them: counted from the nearer side up to the third, and by
    its neighbors' names after that."""
    place = map_.places[end[0]]
    # A pin that the design doesn't use is still one that somebody counts.
    row = [(place.face.pins[p], p, None) for p in place.beside(end[1]) if p in place.face.pins] + [(at, None, says) for at, says in place.face.others.get(place.face.rows[end[1]], ())]
    if len(row) < 3:
        return ""
    xs, ys = zip(*(at for at, _, _ in row))
    across = max(xs) - min(xs) >= max(ys) - min(ys)
    row.sort(key=lambda it: it[0][0 if across else 1])
    i, n = next(i for i, (_, p, _) in enumerate(row) if p == end[1]), len(row)
    first, last = ("left", "right") if across else ("top", "bottom")
    if n % 2 and i == n // 2 and n < 6:
        return ", in the middle"
    near, side = (i, first) if i < n - 1 - i else (n - 1 - i, last)
    # An Uno has two strips on one line, and what ends one of them isn't at the end for whoever looks.
    here, along = place.pin(end[1]), 0 if across else 1
    others = [place.pin(p) for p, strip in place.face.rows.items() if strip != place.face.rows[end[1]]]
    goes_on = near < 3 and any(abs(at[1 - along] - here[1 - along]) < 1 and (at[along] < here[along]) == (i < n - 1 - i) for at in others)
    if goes_on and near == 0:
        return ", the first after the gap" if i == 0 else ", the last before the gap"
    if near == 0:
        return f", at the {side} end" if across else f", at the {side}"
    if near < 3 and not goes_on:
        return f", {ORDER[near]} from the {side}"
    beside = [printed(map_, (end[0], p)) if p else says for _, p, says in (row[i - 1], row[i + 1])]
    return f", between {beside[0]} and {beside[1]}" if all(beside) else f", number {near + 1} from the {side}"


def _which_row(map_, end):
    """", in the second column from the left", on a board that has a pin of this name in more than one."""
    place, name = map_.places[end[0]], printed(map_, end)
    rows = {}
    for p, row in place.face.rows.items():
        rows.setdefault(row, []).append(p)
    mine = rows[place.face.rows[end[1]]]
    if len(mine) < 3 or not any(name == printed(map_, (end[0], p)) for row in rows.values() if row is not mine for p in row):
        return ""
    spots = {n: list(zip(*(place.pin(p) for p in row))) for n, row in rows.items() if len(row) > 2}
    down = max(spots[place.face.rows[end[1]]][1]) - min(spots[place.face.rows[end[1]]][1]) > max(spots[place.face.rows[end[1]]][0]) - min(spots[place.face.rows[end[1]]][0])
    # Two strips on one line, like at the edge of an Uno, are one row for whoever looks.
    order = []
    for n in sorted(spots, key=lambda n: float(np.mean(spots[n][0 if down else 1]))):
        line = float(np.mean(spots[n][0 if down else 1]))
        if not order or line - order[-1][0] > 1:
            order.append((line, []))
        order[-1][1].append(n)
    i, many = next(i for i, (_, same) in enumerate(order) if place.face.rows[end[1]] in same), len(order)
    if many == 1:
        return ""
    first, last, line = ("left", "right", "column") if down else ("top", "bottom", "row")
    near, side = (i, first) if i <= many - 1 - i else (many - 1 - i, last)
    if near == 0:
        return f", in the {side if many == 2 else f'outer {side}'} {line}"
    return f", in the {ORDER[near]} {line} from the {side}" if near < 3 else f", in {line} {near + 1} from the {side}"


def captions(map_, n):
    """(under the close-up of where it goes, under the one of where it comes from)"""
    wires = _wires(map_, n)
    if not wires:
        return "", ""
    wire = wires[0]
    if len(wires) > 1 and own_end(map_, wire) == "plug":
        return f"The {spoken(map_, wire.head[0])}", f"The {_of(spoken(map_, wire.tail[0]))} plug"
    if len(wires) > 1:  # one plug with several wires, and no one of them is meant
        return tuple(f"The {spoken(map_, d)}" for d in (wire.head[0], wire.tail[0]))
    tail, head = _kinds(map_, wire)
    to, start = printed(map_, end_ := _said_by(map_, wire)), printed(map_, wire.tail)
    color = _big(wire.colors[0])
    place = map_.places[wire.head[0]]
    if head == "screw":
        there = f"Under screw {to}{_among(map_, wire.head)}"
    elif head in ("clamp", "terminal"):
        board = place.face.recipe["color"]
        colors = [p.face.recipe["color"] for p in map_.places.values()]
        there = _big(_into(map_, wire) or (to if re.search(r"\w", to) else f"the hole marked {to}")) + (f", on the {'blue' if board == 'navy' else board} board" if board not in ("plain", "cream", "sky", "gray", "silver") and colors.count(board) == 1 and place.face.thick < 5 else "")
    elif wire.flat:
        # Plugs stand in groups with a gap between them.
        row = sorted(place.beside(end_[1]), key=lambda p: place.face.pins[p])
        i = row.index(end_[1])
        there = f"On {to}" + (f", {ORDER[i] if i < 3 else 'last' if i == len(row) - 1 else f'number {i + 1}'} in its group" if 2 < len(row) < 9 else "") + f", {_edge(place, wire)[1]} at the edge"
    else:
        there = f"{to}{_among(map_, wire.head)}{_which_row(map_, wire.head)}"
    name, end = spoken(map_, wire.tail[0]), own_end(map_, wire)
    if end == "block":
        here = f"A jumper wire into the {wire.colors[0]} wire’s hole"
    elif end == "pin":
        here = f"The metal pin of the {wire.colors[0]} wire"
    elif tail == "lead" and (end == "socket" or place_of(map_, wire).face.around == "none"):
        here = f"The loose end of the {wire.colors[0]} wire"
    elif tail == "lead":
        here = f"{color}, where the {name if name.endswith('cable') else f'{_of(name)} cable'} splits"
    elif tail == "cable":
        several = sum(d["name"] == map_.record["devices"][wire.tail[0]]["name"] for d in map_.record["devices"].values()) > 1
        here = f"The cable with “{name}” on it" if several else f"The {name}’s cable"
    elif tail == "socket":
        here = f"The loose end of the {wire.colors[0]} wire" if cable(map_.places[wire.tail[0]].device) else f"{color} comes from {start}"
    else:
        here = f"{_big(which)}, on the {name}" if (which := hole(map_, wire.tail)) else f"From {start} on the {name}"
    return there, here


def first_pin(wire, sunk=False):
    """The step before the first wire that goes onto a pin, or into one of the sockets that an Uno has instead."""
    if sunk:
        return {"text": "Get to know the holes: a pin goes in like this.",
                "more": "The black strips along the edges of the board have a hole for each wire, with its name printed beside it. Hold the wire by its black end and push its metal pin straight in, about 6 mm (1/4 inch), until no metal shows. It may feel tight. The next steps say which hole.",
                "says": "Apart, halfway in, and all the way in, where no metal shows."}
    one = len(wire.colors) == 1
    end = "socket at the end of the wire" if one else "plug at the end of the cable"
    return {"text": f"Get to know the pins: the {'socket' if one else 'plug'} goes on like this.",
            "more": f"A pin is a short metal post on a board. Hold the little black {end} and push it straight on, about 6 mm (1/4 inch), until no metal shows. It may feel tight.{' It fits either way round.' if one else ''} The next steps say which pin.",
            "says": "Apart, halfway on, and all the way on, where no metal shows."}


def _wet(map_):
    """(the pumps that lie in water, the sensors whose tip feels it)"""
    devices = map_.record["devices"]
    pumps = [d for d, it in devices.items() if "submersible" in it["name"].lower()]
    return pumps, [d for d, it in devices.items() if d not in pumps and not it.get("runs") and (it.get("feels", ("",))[0] == "water" or WET.search(it["name"]) and any(p["does"] == "out" for p in it["pins"].values()))]


def marked(face):
    """How far down the line is that a sensor may be put into water to, in mm from its top, or None."""
    lines = [p for p in face.recipe["pieces"] if p["piece"] == "line" and p["from"][1] == p["to"][1] and abs(p["from"][0] - p["to"][0]) > face.w * 0.8]
    return lines[0]["from"][1] if lines else None


def know(map_, tube=False):
    """The step before the first plug-in of something that has to do with water, or None: what may get wet, what happens
    when the glass is empty, and how to stop it all. Nothing in it is a guess: how the code stops is what it did in the
    pretend week (`weeks.ran_dry`), and without that nothing is said of it."""
    record, (pumps, tips) = map_.record, _wet(map_)
    if not pumps and not tips:
        return None
    devices = record["devices"]
    name = lambda called: f"the {spoken(map_, called)}"  # noqa: E731
    swims = [*map(name, pumps), *(["the tube"] if tube and pumps else [])]
    dry = [name(d) for d, it in devices.items() if d not in (*pumps, *tips) and d not in map_.outside and "piece" in it and cable(it) is None]
    wet = [f"{_big(_listed(swims))} belong{'s' if len(swims) == 1 else ''} in the water."] if swims else []
    wet += [f"{_big(name(tip))} may be wet {'up to its white line, the dashed one in the picture' if marked(map_.places[tip].face) else 'at its tip, and never where its cable is'}." for tip in tips]
    notes = [{"title": "What may get wet?", "text": " ".join([*wet, f"{_big(_listed([*dry, 'all plugs']))} stay dry, because water can break them."])}]
    if map_.outside:
        notes[0]["text"] += " The charger stays up at the wall outlet."
    if did := record.get("ran_dry"):
        many = did["tries"]
        notes.append({"title": "What if the glass runs dry while you’re away?", "text": " ".join(filter(None, [
            f"The pump stops by itself after {number(many)} short {'tries that bring' if many > 1 else 'try that brings'} no water, {_seconds(did['seconds'])} in all. Then it waits for you.", again(map_)]))})
    battery = [name(d) for d, it in devices.items() if re.search(r"\bbatter", it["name"], re.I)]
    if len(map_.outside) == 1 and not battery:
        notes.append({"title": "How do I stop it?", "text": f"Pull out the USB cable. {'The pump stops' if pumps else 'It is off'} at once, because nothing else gives it power." if any("usb" in devices[d]["name"].lower() for d in map_.outside) else f"Unplug {name(next(iter(map_.outside)))}. Nothing else gives it power."})
    elif battery:
        notes.append({"title": "How do I stop it?", "text": f"Take out {_listed(battery)}{' and pull out the USB cable' if map_.outside else ''}. Then nothing gives it power."})
    return {"text": "Good to know before you plug it in.", "notes": notes, "says": "What may get wet on the left, and what stays dry on the right."}


WET = re.compile(r"soil|moisture|water|rain", re.I)


def _listed(words):
    return words[0] if len(words) == 1 else f"{', '.join(words[:-1])} and {words[-1]}"


def tested(map_, n, test, board):
    """The part whose last wire or plug is `n`. The other end of it may be a cable or a driver on the way to the board."""
    devices = map_.record["devices"]
    ends = [d for pair in map_.record["joins"][n - 1]["pairs"] for d, _ in pair if d != board] or [board]
    fits = (lambda d: d.get("motor")) if test == "nudge" else (lambda d: any(it["does"] == "out" for it in d["pins"].values()))
    return next((d for d in ends if fits(devices[d])), ends[0])


def check(map_, n, test, board, code=None, last=None):
    """The step that checks what the wire `n` made possible: {"text", "more", "states": {state: [a line, a smaller one]}}.
    `board` is the one the cable goes to, by its own name in the design, and `code` its pin that is read.
    `last` is the join after which the step comes, when that is a later one."""
    wires = [w for ws in map_.wires.values() for w in ws]
    called = tested(map_, n, test, board)
    pins = map_.record["devices"][called]["pins"]
    what, name = spoken(map_, called), thing(map_, board)
    # The wires of a cable that is plugged into it are its own too: {the end of one: the pin that wire is on}.
    ends = {(called, p): (called, map_.named(called, p)) for p in (*pins, *map_.places[called].face.stands_for)}
    for m, (plug, into) in map_.docked.items():
        if into == called:
            to = {pair[plug]: pair[into] for pair in map(dict, map_.pairs[m])}
            ends |= {(plug, wire): (called, map_.named(called, to[at])) for at, wire, _ in cable(map_.places[plug].device) if at in to}
    own = [w for w in wires if w.tail in ends or w.head in ends]  # none for a board that is only pushed on
    mine, other = (lambda w: ends[w.tail] if w.tail in ends else ends[w.head]), (lambda w: w.head if w.tail in ends else w.tail)
    count = f"{'both' if len(own) == 2 else f'all {number(len(own))}'} wires" if len(own) > 1 else "the wire"
    right = f"{_big(count)} {'is' if len(own) == 1 else 'are'} right." if own else f"The {what} sits right."
    later = [w for w in wires if w.n > (last or n) and w not in own]
    then = spoken(map_, later[0].tail[0]) if later else None
    states = {"no_board": [f"Plug the {name} into this computer.", f"The {then} isn’t connected yet, so nothing can run." if then and test == "feel" else "nurb sees it by itself."]}
    if test == "nudge":
        wet = "submersible" in map_.record["devices"][called]["name"].lower()
        states |= {
            "ready": [f"Is all of the {what} under water?", "Then let it run for half a second."] if wet else [f"Can the {what} turn freely?", "Then let it run for half a second."],
            "ran": ["Did it hum?", "It ran for half a second."],
        }
        return {"text": f"Try the {what}{' in a cup of water' if wet else ''}.", "more": f"The {what} only works with all of it under water." if wet else "Half a second is enough to hear it.", "states": states, "thing": called, "run": f"Run the {what}", "wires": [w.n for w in own]}
    if test == "pressed":
        press, works = f"the {what}", f"The {what} works."
        if sum(it["does"] == "out" for it in pins.values()) > 1 and (key := _key(map_, called, board, code)):
            press, works = f"{key} on the {what}", f"{key} works."  # one of several buttons
        if board_bench.magnetic(map_.record["devices"][called]["name"]):
            states |= {"ready": [f"Hold the magnet beside the {what} now.", "Start with it a hand away, then bring it close."], "works": [works, right]}
            return {"text": f"Plug in USB and hold the magnet beside the {what}.", "more": f"The magnet is the block without a cable. nurb checks {'the wires' if own else 'how the switch sits'}.", "states": states, "thing": called, "wires": [w.n for w in own]}
        states |= {"ready": [f"Press {press} now.", "nurb waits five seconds for it."], "works": [works, right]}
        return {"text": f"Plug in USB and press {press}.", "more": f"nurb checks {'its wires' if own else 'how it sits'}.", "states": states, "thing": called, "wires": [w.n for w in own]}
    signal = next((w for w in own if pins[mine(w)[1]]["does"] == "out"), own[-1] if own else None)
    plus = next((w for w in own if pins[mine(w)[1]]["does"] == "need"), None)
    screws = all(map_.places[other(w)[0]].kind(other(w)[1]) == "screw" for w in own)
    places = [printed(map_, other(w)) for w in sorted(own, key=lambda w: w is not signal)]
    wet = WET.search(map_.record["devices"][called]["name"]) or map_.record["devices"][called].get("feels", ("",))[0] == "water"
    states |= {
        "first": ["It feels air. Now dip the tip in water.", "Only the dark part below the white line."] if wet else [f"nurb hears the {what}. Now change what it feels.", "Cover it, warm it or move it, whatever it is made for."],
        "works": [f"It feels {'water' if wet else 'the difference'}. {right}", f"Now the {then} can come." if then else "Go on."],
        "same": ["Air and water feel the same." if wet else "It always feels the same.", "This sensor may need more than 3.3 volts. Ask in the chat."],
    }
    if own:
        states |= {
            "zero": [f"I feel nothing. The {signal.colors[0]} wire is loose, or the {'sensor' if 'sensor' in what else what} has no power.", f"Unplug USB, then check {'screw ' if screws else ''}{_listed(places)}."],
            "plus": [f"{_big(signal.colors[0])} touches {plus.colors[0] if plus else 'plus'}.", f"Unplug USB, then look at {'screws ' if screws else ''}{_listed([printed(map_, other(signal)), *([printed(map_, other(plus))] if plus else [])])}."],
            "jumps": ["A wire is almost loose.", "Move them one by one. I’ll say when it jumps."],
        }
    else:
        again = f"Unplug USB, then push the {what} on, all the way."
        states |= {"zero": [f"I feel nothing. The {what} may not sit right.", again], "plus": [f"The signal of the {what} touches plus.", again], "jumps": [f"The {what} is almost loose.", again]}
    return {
        "text": "Plug in USB and let the sensor feel." if "sensor" in what else f"Plug in USB and try the {what}.",
        "more": f"The cable goes from the {name} to your computer. " + _big(f"{f'before the {then} comes, ' if then else ''}nurb checks {f'the {number(len(own))} wires' if len(own) > 1 else 'the wire' if own else 'how it sits'}."),
        "states": states, "thing": called, "wires": [signal.n if own else n], **({"wet": ["in air", "in water"]} if wet else {}),
    }


def _key(map_, called, board, code):
    """The name of the button that this pin of the board reads."""
    wired = circuit._Wired(map_.record)
    read = next(((board, p) for p, it in map_.record["devices"][board]["pins"].items() if it.get("code") == code), None)
    return next((printed(map_, y) for y in wired.on(read, "out") if y[0] == called), None) if read else None


def unplug(map_, n):
    """The step before anybody touches a wire again. `n` is the next wire, or None when the case comes."""
    wires = _wires(map_, n) if n else None
    then = f"Now it’s safe to add the {spoken(map_, wires[0].tail[0])}." if wires else "Now it’s safe to go on."
    return {"text": "Unplug USB.", "more": "Always before you touch a wire.", "states": {
        "in": ["The board still has power.", "nurb sees when the cable is out."], "out": ["The cable is out. Go on.", then], "waited": ["Is the cable out? Then go on.", then]}}


def turned(map_, servo, at):
    """The step that turns a servo to where the design stands as it is drawn, right before its arm goes on."""
    board = thing(map_, next(iter(map_.record["programs"]), map_.hub))
    what = spoken(map_, servo)
    return {"text": f"Turn the {what} to its starting position.", "more": f"Plug the {board} into your computer. nurb turns the {what} and holds it there. Keep your fingers off its shaft.",
            "on_paper": f"Plug the {board} into your computer and open this step in nurb. It has the button for that.", "turn": {"device": servo, "at": at}}


def _ml(row):
    """How much goes into the glass: all of what a pump can move has to fit where it ends up, whatever goes wrong. The
    two numbers are the design's own, rounded to the safe side."""
    (_, holds), (_, catches) = row["holds"], row["catches"]
    full, room = math.ceil(holds / 10) * 10, math.floor(catches / 10) * 10
    return full if holds <= catches and full <= room else room


def fill(map_, row):
    """How full, and for how long that does."""
    drink = max((two[0] for most in map_.record.get("most", {}).values() for motor, two in most.items() if motor == row["pump"]), default=0) * map_.record["devices"][row["pump"]].get("pumps", 0)
    lasts = int(_ml(row) / drink) if drink else 0
    return f"Pour in at most {_ml(row)} ml. If all of it ever ran out, the {_small(row['catches'][0])} would still catch it. Is yours smaller than the one in the picture? Then pour in less.{f' That is enough for about {number(lasts)} drinks, so look at the glass now and then.' if lasts > 1 else ''}"


def held(map_, n):
    """How to hold the board, at the first wire that goes onto its pins, or nothing: its names are often on one side only."""
    first = next((w for m, ws in sorted(map_.wires.items()) for w in ws if map_.places[w.head[0]].kind(w.head[1]) == "post"), None)
    if first is None or first.n != n:
        return ""
    place = map_.places[first.head[0]]
    side = next((piece.get("side") for piece in place.face.recipe["pieces"] if piece["piece"] == "usb"), None) if not place.turn else None
    way = {"top": "at the top", "bottom": "at the bottom", "left": "on the left", "right": "on the right"}.get(side)
    return f"Hold the {spoken(map_, first.head[0])} as in the picture, its {'holes' if map_.places[first.head[0]].sunk(first.head[1]) else 'pins'} and their names towards you and its USB socket {way}." if way else ""


def _seconds(value):
    return f"{round(value)} second{'' if round(value) == 1 else 's'}"


def again(map_):
    """What starts a pump again that stopped at an empty glass, as it did in the pretend week, or nothing."""
    devices, board = map_.record["devices"], next(iter(map_.record["programs"]), None)
    # The buttons are the board's own, or those of something that is wired to it.
    pressed = next((d for d, it in devices.items() if any(p["does"] == "out" and p.get("volts") == 0 for p in it["pins"].values())), board)
    how = map_.record.get("ran_dry", {}).get("then")
    return {"nothing": "Fill the glass, and it goes on.", "power": "Fill the glass, unplug USB and plug it in again, and it goes on."}.get(how, f"Fill the glass and press a button on the {spoken(map_, pressed)}, and it goes on." if how else "")


def watch(map_, board, record):
    """The step with the first drink. On paper it says when to look, and the page follows the board."""
    return {"text": "Watch the first drink.", "more": f"Wipe up any drops first. Then plug the USB cable of the {spoken(map_, board)} into your computer once more, so that nurb can show you what it does.",
            "on_paper": " ".join(filter(None, [begins(record), "The pump hums for a moment, and water runs through the tube."]))}


def tried(record):
    """The last step: somebody sees it work. Only the design knows how, and without that this says less. None for something
    that pumps water by itself and doesn't say: its plug says when the first drink comes. A stranger's words are in quotes."""
    tries = next((row["tries"] for row in record.get("words", {}).values() if "tries" in row), None)
    if tries is None and any("submersible" in device["name"].lower() for device in record["devices"].values()):
        return None
    how = (f"{tries[0]} {tries[1]}" if record.get("own") else f"“{tries[0]} {tries[1]}”") if tries else "Do what it’s made for, and see whether it does it. If it doesn’t, ask in the chat."
    clock = {"more": "Is its clock right? Plug it into the computer with nurb for a moment, and this step tells you."} if any(circuit.CLOCK.search(device["name"]) for device in record["devices"].values()) and record["programs"] else {}
    return {"text": "Try it.", **clock, **({"on_paper": how, "try": tries or []} if record["programs"] else {"more": how})}


def legs(name, resistor, solders):
    """The step before the wires of an LED. The wrong way round is the most common mistake of all with one."""
    more = "The long leg is plus. The short one sits at the flat side of the rim. The wrong way round it stays dark, so keep them apart."
    if resistor and solders:
        return {"text": f"Solder the {resistor} to the long leg of the {name}.", "more": f"{more} The resistor itself goes either way round. Its other end gets the wire in the next step."}
    return {"text": f"Look which leg of the {name} is which.", "more": f"{more}{f' The {resistor} belongs to the long leg.' if resistor else ''}"}


def one_way(into):
    """The step before a diode goes in: the wrong way round, a USB cable could charge the batteries after all."""
    return {"text": "Look for the stripe on the diode.", "more": f"The leg at the stripe goes into {into}, and the other leg to the batteries. It lets their current out and lets none back in, so the USB cable can go in at any time."}


def feels(map_, called):
    """Every sensor and every soil is a little different, and nobody can say from afar at which number a plant is thirsty."""
    sensor, board = spoken(map_, called), spoken(map_, next(iter(map_.record["programs"])))
    return {"text": "Find out when your soil is dry.",
            "more": f"Push the {sensor} into dry soil{', up to its white line,' if marked(map_.places[called].face) else ''} and wait until the number stays the same. Then do it again in wet soil. nurb sets the code to your two numbers.",
            "on_paper": f"Plug the {board} into your computer and open this step in nurb. It shows the number, and you send both to nurb in the chat."}


def early(map_):
    """The same while the box is still open: a loose wire is found and pushed in again without a screwdriver."""
    said = tried(map_.record)
    board = spoken(map_, next(iter(map_.record["programs"])))
    return {**said, "text": "Try it before you close the box.", "more": f"Plug the USB cable into the {board}. If something is loose, you still get to every wire.",
            "on_paper": f"{said['on_paper']} If it doesn’t, you still get to every wire."}


def begins(record):
    """What happens after the last plug, as the code did it in the pretend week, or nothing."""
    first = record.get("ran_dry", {}).get("first")
    return f"When the soil is dry, the first drink comes after about {max(1, round(first / 60))} minute{'' if first < 90 else 's'}." if first and first < 3600 else ""


def good_and_loose(kind):
    """The words under a good wire and under a loose one."""
    return {
        "screw": ("Good: copper under the screw", "Loose: copper beside it"), "post": ("Good: all the way on", "Loose: the pins show"),
        "hole": ("Good: all the way in", "Loose: copper shows"), "sunk": ("Good: all the way in", "Loose: metal shows"),
    }.get(kind, ("Good: no copper to see", "Loose: copper shows"))


def tug(map_, steps, closed=True):
    """(title, sentence) for looking whether these wires are loose. The numbers are those of the design's joins.
    `closed` is whether the case is shut already, so that it has to be opened."""
    wires = [w for n in steps for w in _wires(map_, n)]
    first, whose = wires[0], {w.tail[0] for w in wires}
    one = len(wires) == 1
    name = spoken(map_, first.tail[0])
    if first.flat:
        title = f"Tug the {name}’s plug." if one else f"Tug the {number(len(wires))} plugs."
    elif one:
        title = f"Tug the {first.colors[0]} {_whose(map_, first) or ''}wire."
    else:
        title = f"Tug {'both' if len(wires) == 2 else f'all {number(len(wires))}'} {f'{name} ' if len(whose) == 1 else ''}wires."
    through = next((join["through"] for n, join in enumerate(map_.record["joins"], 1) if closed and n in steps and "through" in join), None)
    end = _in_hand(map_, first)[1].replace("other pin", "pin")
    fix = {
        "screw": f"Loosen its screw, {'wind the bare end round it clockwise' if end == 'bare end' else f'push the {end} under it'}, tighten.", "clamp": f"Press its tab, push the {end} in, let go.",
        "terminal": f"Loosen its screw, push the {end} in, tighten.", "post": "Push it back on, all the way.",
    }.get("sunk" if map_.places[first.head[0]].sunk(first.head[1]) else _kinds(map_, first)[1], "Push it back in, all the way.")
    if circuit.soldered(map_.record, map_.record["joins"][first.n - 1]) and not circuit.pinned(map_.record, map_.record["joins"][first.n - 1]):
        fix = "Solder it once more."
    return title, f"Unplug USB{f' and open the {through}' if through else ''} first. {'It' if one else 'One'} comes out? {fix}"


def brought(map_):
    """[(what to have ready that is in the package of something else, how many, the thing it comes with)]"""
    count = {}
    for called, device in map_.record["devices"].items():
        for what, many in device.get("comes_with", ()):
            key = f"{_big(what)}{'s' if many > 1 else ''} that came with the {spoken(map_, called)}"
            count.setdefault(key, [0, []])
            count[key] = [count[key][0] + many, [*count[key][1], called]]
    return [(name, many, things) for name, (many, things) in count.items()]


def rows(map_):
    """The list beside the steps: [{"title", "rows": [{"n", "colors", "edges", "name", "to"}]}], one group for each part
    or smaller assembly the wires come from."""
    groups, rank = {}, {}
    for n, wires in map_.wires.items():
        for wire in wires:
            device = map_.record["devices"][wire.tail[0]]
            inside = device.get("inside")
            title = _big(inside if inside else thing(map_, wire.tail[0]))
            if row := next((row for row in map_.record.get("own_board", {}).get("rows", ()) if wire.head[0] == "board" and row["called"] == wire.tail[0]), None):
                title = f"{_big(on_row(map_, wire.tail[0]))}, at {row['title']}"
            name = _big(device["own_name"].replace("_", " ")) if inside and wire.flat else thing(map_, wire.tail[0]) if wire.flat else _big(printed(map_, wire.tail)) if map_.places[wire.tail[0]].kind(wire.tail[1]) == "lead" else printed(map_, wire.tail)
            kind = _kinds(map_, wire)[1]
            to = printed(map_, wire.head)
            paint = [wire_colors(c) for c in wire.colors]
            if map_.soldered(wire.tail) and map_.soldered(wire.head):  # both names are on boards, and the wire itself has only its color
                name, to, kind = _big(wire.colors[0]), printed(map_, wire.head), "hole"
            if row:  # a plug on a circuit board of their own: its colors in the order they lie beside each other there
                name = _big(wire.colors[0])
                rank[title] = {label: k for k, (_, label, _) in enumerate(row["pins"])}
            groups.setdefault(title, []).append({"n": n, "colors": [c for c, _ in paint], "edge": paint[0][1], "name": name, "to": f"screw {to}" if kind == "screw" else to})
    return [{"title": title, "rows": sorted(rows, key=lambda one: rank[title].get(one["to"], 0)) if title in rank else rows} for title, rows in groups.items()]
