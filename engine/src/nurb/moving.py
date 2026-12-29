"""Things that drive: a motor that turns both ways hangs between the two ends of a `bridge()`, and here is what is checked of it.

A bridge joins each of its two ends to plus or to ground, as a pin of its own says. One end on plus and the other on ground
turns the motor one way, and the other way round it turns back. So both wires of a motor go to the same bridge, and neither
end ever meets plus, ground or another end: whichever way it is switched, one of the two would be a short circuit.

Its program turns them only through nurb's ready piece `wheels`, exactly as nurb wrote it: that one waits for a press, rests, stands
still on the cable and does its first run slowly. `check` finds mistakes, and is no wall against somebody who hides something.

OPEN is the one switch for all of it. While it is closed nurb has no such word and knows none of PARTS.
"""

import ast
import hashlib

from . import board_book

OPEN = True  # before anybody built one. The first try is on a stand, and nurb says that it was only tried on a pretend floor

PARTS = frozenset({"robot_board", "gear_motor", "wheel", "batteries_4"})
NOT_YET = "nurb can't help with something that drives yet"
PIECE, READY = "wheels", frozenset({"wheels", "look"})
# The piece as nurb has ever written it. A project keeps the one it began with, so a hash is never taken away.
PIECES = frozenset({
    "d775051731307c2f7b9df9c2278b7be1e969f0001c2730fba7deb61c0fce5f08",
})

HEAD = "head"  # the servo that `look` turns. That piece stops the wheels first and lets go before they turn again, so the two never draw at once
LOOKS = frozenset({
    "e5cc42b3cc0310faa701974fa6e5c32a403b09cfd5c64c6eff21ba5f31a77d9b",
})


def ends(w, d):
    """[(one end, the other)] of each bridge of a device, the one it names first in front."""
    out, seen = [], set()
    for x in w.of_device(d, "bridge"):
        if x not in seen:
            other = (d, w.pins[x]["other"])
            seen |= {x, other}
            out.append((x, other))
    return out


def moves(w):
    """Whether anything in the design can drive: then a supply that is too weak for the worst moment stops the board on the way."""
    return any(it["does"] == "bridge" for it in w.pins.values())


def hung(w, x):
    """The motors between this end and the other one of its bridge."""
    other = (x[0], w.pins[x]["other"])
    there = {y[0] for y in w.net_of.get(other, ())}
    return [d for d in dict.fromkeys(y[0] for y in w.on(x, "need", "back")) if d in there]


def letters(w, x):
    """What the program calls this end of a motor: left_a and left_b, in the order of the names on the board."""
    return next("ab"[pair.index(x)] for pair in ends(w, x[0]) if x in pair)


def joined(w, net, say):
    """What may not be on one piece of metal with the end of a bridge."""
    mine = [x for x in net if w.pins[x]["does"] == "bridge"]
    if not mine:
        return
    x = mine[0]
    if len(mine) > 1:
        say("fail", "short", f"{w.pin(x)} and {w.pin(mine[1])} are joined. When one is on plus and the other on ground, that is a short circuit. A motor goes between the two.", *mine)
    for y in net:
        does = w.pins[y]["does"]
        if does in ("supply", "ground", "switch"):
            say("fail", "short", f"{w.pin(x)} is joined straight to {w.pin(y)}. It changes between plus and ground, so that is a short circuit. A motor goes between it and {w.pins[x]['other']}.", x, y)
        elif does in ("io", "out"):
            say("fail", "signal_short", f"{w.pin(y)} is a signal, and it is joined straight to {w.pin(x)}, which carries a motor's current.", y, x)
    for d in dict.fromkeys(y[0] for y in net if w.pins[y]["does"] in ("need", "back")):
        others = [y for y in w.of_device(d, "need", "back") if y not in net and y in w.net_of]
        if others and not any((x[0], w.pins[x]["other"]) in w.net_of[y] for y in others):
            say("fail", "half_bridge", f"One wire of {w.name(d)} goes to {w.pin(x)}, and the other one doesn't go to {w.pins[x]['other']} beside it. Only between those two it can turn both ways, and stop.", x, *others)


def carries(w, d, say, starts):
    """{end: (running, at its worst, what it carries)} in mA for each bridge of a device that has a motor on it."""
    out = {}
    for a, b in ends(w, d):
        motors = hung(w, a)
        if not motors:
            continue
        needs = [y for m in motors for y in w.of_device(m, "need")]
        run, rush = sum(w.pins[y].get("takes", 0) for y in needs), sum(map(starts, needs))
        limit = w.pins[a].get("limit")
        moment = max(limit or 0, w.pins[a].get("peak", 0))
        out[a] = out[b] = run, rush, limit
        if limit is None:
            say("fail", "current_unknown", f"Nobody says how much current {w.pin(a)} carries. Take a driver that says it.", a)
        elif run > limit:
            say("fail", "too_much_current", f"{w.pin(a)} carries {limit:g} mA at most, and {run:g} mA goes through it.", a, *needs)
        elif rush > moment:
            say("fail", "too_much_current", f"{w.pin(a)} carries {moment:g} mA for a moment, and {rush:g} mA goes through it when the motor is stuck.", a, *needs)
    return out


def press(kind):
    """The button on a board of this kind that wakes what drives, by its pin: the first of those that it has for programs."""
    return next(iter(board_book.BOARDS.get(kind, {}).get("presses", ())), None)


def is_piece(name, source):
    return OPEN and name == PIECE and hashlib.sha256(source.encode()).hexdigest() in PIECES


def side(name):
    """{"left"} or {"right"} by a motor's name, and nothing or both when it doesn't say it."""
    return {"left", "right"} & set(name.split("_"))


def pairs(signals):
    """{motor: (the pin that turns it one way, the other way)} by the names that a program has for them, each with its side in it."""
    return {name[:-2]: (pin, signals[f"{name[:-2]}_b"]) for name, pin in signals.items() if name.endswith("_a") and f"{name[:-2]}_b" in signals and len(side(name)) == 1}


def drives(signals):
    """Whether the program with these names turns wheels: a motor on each side. Two buttons can be called a and b too."""
    return OPEN and {min(side(name)) for name in pairs(signals)} == {"left", "right"}


def hangs(w, d):
    """[[the end of a bridge, the motor's wire on it]] of what this board turns: moved to the other end, that motor turns the other way."""
    return sorted([".".join(x), ".".join(y)] for x, it in w.pins.items() if it["does"] == "bridge" and any(z[0] == d for z in w.turned_by(x)) for y in w.on(x, "need", "back"))


def named(w, signals, say):
    """What `wheels` has to know by name: which side a motor is on, and the button."""
    for d, names in signals.items():
        motors = {m for x, it in w.pins.items() if it["does"] == "bridge" and any(y[0] == d for y in w.turned_by(x)) for m in hung(w, x)}
        if not motors:
            continue
        loose = {y[0] for x, it in w.pins.items() if it["does"] == "bridge" and any(y[0] == d for y in w.turned_by(x)) for y in w.on(x, "need", "back")} - motors  # said already
        by = {w.pins[y]["code"] for x, it in w.pins.items() if it["does"] == "bridge" for y in w.turned_by(x) if y[0] == d and "code" in w.pins[y]}
        turned = {name[:-2] for name, pin in names.items() if name.endswith("_a") and pin in by and names.get(f"{name[:-2]}_b") in by}
        sided = sorted(min(side(name)) for name in turned if len(side(name)) == 1)
        if not loose and len(sided) == len(turned) and sided != ["left", "right"]:
            say("fail", "two_wheels", f"What nurb helps with has one motor on the left and one on the right, and {w.name(d)} turns {len(sided)}. Motors on one side can share a bridge: give its two wires the names left_a and left_b.")
        for name in sorted(turned):
            if len(side(name)) != 1:
                at = [(m, p) for m in sorted(motors) if m == name for p in w.devices[m]["pins"]]
                if sided == ["left", "right"]:
                    say("fail", "third_motor", f"{name.replace('_', ' ').capitalize()} is one motor more than nurb helps with yet. What works today is one for the left wheel and one for the right, and servos. Take it out, and let a wheel turn what it was for.", *at)
                else:
                    say("fail", "no_side", f"{name.replace('_', ' ').capitalize()} turns both ways, and its name doesn't say on which side it is. Call it by its side, like left and right.", *at)
        for name in sorted(set(pairs(names)) - turned):
            say("fail", "wheels_name", f"{name.replace('_', ' ').capitalize()} has the name of a motor, and it is none, so the wheels would take its pins. Give its wires names that don't end in a and b.")
        if "button" not in names and press(w.devices[d].get("runs")) is None:
            say("fail", "no_button", f"What drives stands still until somebody presses its button, and {w.name(d)} has none. Wire one with signal=\"button\".")


def check(code, signals, say):
    """What is wrong with how a program drives, by its text. `code` is {name: source} of all that runs. Returns the names from wiring that `wheels` uses."""
    if not drives(signals):
        return set()
    ends = {f"{name}_{end}".upper() for name in pairs(signals) for end in "ab"}
    if PIECE not in code:
        say("fail", "not_through_wheels", 'Only nurb\'s ready piece turns wheels, because it knows when to stand still. Take it with save_code(name="wheels", source="ready"), and call wheels.go(left, right).')
    elif not is_piece(PIECE, code[PIECE]):
        say("fail", "not_through_wheels", "wheels.py isn't the one nurb wrote, so nobody knows whether it still stops. Take it again with save_code(name=\"wheels\", source=\"ready\").")
    if HEAD in signals:
        ends.add("HEAD")
        if "look" in code and hashlib.sha256(code["look"].encode()).hexdigest() not in LOOKS:
            say("fail", "not_through_look", "look.py isn't the one nurb wrote, so nobody knows whether the head still lets go before the wheels turn. Take it again with save_code(name=\"look\", source=\"ready\").")
    for name, source in code.items():
        if name in READY:
            continue
        tree = ast.parse(source)
        for n in ast.walk(tree):
            word = n.attr if isinstance(n, ast.Attribute) else n.value if isinstance(n, ast.Constant) and isinstance(n.value, str) else n.name if isinstance(n, ast.alias) else ""
            if word in ends:
                say("fail", "not_through_wheels", f"Line {n.lineno} of {name}.py takes the pin {word} itself. " + ("Only look.to(degrees) turns the head, because it lets go before the wheels turn." if word == "HEAD" else "Only wheels.go(left, right) turns the wheels."))
                break
            if isinstance(n, ast.Attribute) and isinstance(n.value, ast.Name) and n.value.id == PIECE and (n.attr.startswith("_") or not isinstance(n.ctx, ast.Load)):
                say("fail", "not_through_wheels", f"Line {n.lineno} of {name}.py changes how the wheels work. It may only call go, stop, sleep, awake and first_run.")
                break
            if isinstance(n, ast.Attribute) and n.attr == "watchdog" or isinstance(n, ast.alias) and n.name == "watchdog":
                say("fail", "not_through_wheels", f"Line {n.lineno} of {name}.py uses the watchdog, and wheels needs it for itself.")
                break
    return ends | ({"BUTTON"} & {name.upper() for name in signals})


def new(files):
    """The line in wiring.py by which the wheels know that this code hasn't run yet: four bytes that differ with it. `files` is {path: text}."""
    return f"NEW = {hashlib.sha256(repr(sorted(files.items())).encode()).digest()[:4]!r}\n"
