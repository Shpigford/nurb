"""Things that drive: a motor that turns both ways hangs between the two ends of a `bridge()`, and here is what is checked of it.

A bridge joins each of its two ends to plus or to ground, as a pin of its own says. One end on plus and the other on ground
turns the motor one way, and the other way round it turns back. So both wires of a motor go to the same bridge, and neither
end ever meets plus, ground or another end: whichever way it is switched, one of the two would be a short circuit.

OPEN is the one switch for all of it. While it is closed nurb has no such word and knows none of PARTS.
"""

OPEN = False  # until the first try of such a thing is safe: on a stand, still while the cable is in, and stopped by itself

PARTS = frozenset({"robot_board", "gear_motor", "wheel", "batteries_4"})
NOT_YET = "nurb can't help with something that drives yet"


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
