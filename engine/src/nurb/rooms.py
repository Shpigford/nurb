"""A pretend room for a program that drives something: ten minutes on a floor, with a wall, a hand, and what goes wrong.

`weeks.py` runs each case as it does a week's (`week_run.Room` is the room), and here is what is tried, what counts as wrong and
how it is said. Every word of it follows from what the motors did. What it can't know: which way round the motors were put in. It
takes the first end of each as forward, as after somebody has answered that question.
"""

from . import board_book, moving

LONGEST, REST = 3.0, 1.0  # seconds a motor may turn, and rest after that. A stuck one gets hot, and nothing on the thing notices
LETS = 1.0  # seconds a program has to notice that its sensor went silent
STARTS = 0.45  # of the power there is. With less a motor may only hum, so `wheels` never gives less
HUMS = 0.5  # seconds of that which a soft start may take
SECONDS = 600
CLAPS = (60.0, 180.0, 420.0)  # when somebody claps twice, as `week_run.Room` has it
HEARS = 3.0  # seconds after a clap in which it has to go
PRESSES = {"weak": [10, 200, 400], "first": [10, 100]}
WHEELS = "wheels"  # nurb's own piece that turns them. With new code its first run is slow and ends by itself, and the next press is for full speed
FLOOR = {
    "open": "", "wall": "a wall in front of it", "behind": "a wall behind it", "hangs": "wheels that are stuck", "quiet": "a sensor that goes silent", "lies": "a sensor that always says the same",
    "weak": "weak batteries", "edge": "the edge of a table", "cable": "the USB cable still in", "first": "code it hasn't run yet",
}
PARTS = {"TCT40": "distance", "OLED": "shows", "Qwiic Buzzer": "beeper", "Qwiic Button": "press"}  # what the pretend board can be here, by what its maker calls it
NOTE = "The room, the wheels and the batteries are made up. This says what the code does, not that the thing is safe. Its first try is on a stand, and then on the floor."


def motors(w, board):
    """{motor: [(the board's pin that turns it one way), (the other way)]} for what the program on this board drives."""
    out = {}
    for d in w.devices:
        for a, b in moving.ends(w, d):
            both = [next((w.pins[y]["code"].removeprefix("board.") for y in w.turned_by(x) if y[0] == board), None) for x in (a, b)]
            if all(both):
                out.update({motor: both for motor in moving.hung(w, a) if w.devices[motor].get("motor")})
    return out


def plan(w, board, kind):
    """(what the pretend board needs to know, the cases). A ValueError says why nurb can't pretend it."""
    drives, runs = motors(w, board), kind["board"]
    if any(it["does"] == "switch" and w.on(s, "back") for s, it in w.pins.items()):
        raise ValueError("nurb can't try something that drives and switches another thing too")
    pins, chips, buttons = {}, {}, set()
    for (d, p), it in w.pins.items():
        if d != board or "code" not in it:
            continue
        does = pins.setdefault(it["code"].removeprefix("board."), {})
        for x in w.net_of.get((d, p), ()):
            other, role = w.devices[x[0]], str(w.pins[x].get("bus"))
            if x[0] == board:
                continue
            if role.startswith("i2c.") and "address" in other:
                chips[str(other["address"])] = {"name": other["name"], **{is_: True for says, is_ in PARTS.items() if says in other["name"]}}
                does.setdefault(role[4:], []).append(other["address"])
            elif w.pins[x]["does"] == "out":
                if w.pins[x]["volts"] == 0:
                    buttons.add(it["code"].removeprefix("board."))
                else:
                    does["unknown"] = other["name"]
    for motor, both in drives.items():
        for pin, sign in zip(both, (1, -1)):
            pins.setdefault(pin, {}).setdefault("turns", []).append([motor, sign])
    names = board_book.names(runs)
    if gone := [name for name in pins if name not in names]:
        raise ValueError(f"{w.devices[board]['name']} has no pin that its language calls board.{gone[0]}")
    buttons |= {name for name in names if name.startswith("BUTTON_")} | set(board_book.BOARDS[runs].get("presses", ()))
    hears = any("microphone" in device["name"].lower() and any((d, p) in w.net_of for p in device["pins"]) for d, device in w.devices.items())
    senses = any("distance" in chip for chip in chips.values())
    cases = [case for case in FLOOR if case != "first" and (senses or case not in ("quiet", "lies"))]
    return {**kind, "room": True, "days": SECONDS / 86400, "pins": pins, "chips": chips, "motors": dict.fromkeys(drives, 0), "buttons": sorted({names[name] for name in buttons}), "presses": [10], "starts": STARTS, "senses": senses, "hears": hears}, cases


def jobs(job, cases):
    """The job of each case. All but the first run are as after it, when nothing is slow any more."""
    if WHEELS in job["files"]:
        cases = [*cases, "first"]
    new = {**job["files"], "wiring": job["files"].get("wiring", "") + 'NEW = b"new!"\n'}
    return [{**job, "case": case, "presses": PRESSES.get(case, job["presses"]), **({"files": new} if case == "first" else {})} for case in cases]


def clean(said, job, need, number):
    """What the room says beside the motors, with nothing in it but what one holds."""
    need(isinstance(said, dict) and isinstance(said.get("boots"), list) and 0 < len(said["boots"]) <= 200)
    boots = [number(at, SECONDS + 60) for at in said["boots"]]
    need(boots[0] == 0 and boots == sorted(boots))
    maybe = lambda key, most: None if said.get(key) is None else number(said[key], most)  # noqa: E731
    return {"boots": boots, "presses": job["presses"], "senses": job["senses"], "hears": job["hears"], "quiet": maybe("quiet", SECONDS + 60), "fell": maybe("fell", SECONDS), "slow": maybe("slow", 1), "met": maybe("met", 1000),
            **{key: number(said.get(key), 1e4) for key in ("top", "moved", "backed", "pushed", "into", "hummed")}}


# ---------------------------------------------------------------- what it says


def hardest(runs):
    """The longest a motor turned without a real rest, in seconds: pauses shorter than that don't count as one."""
    most, began, ended = 0.0, None, -9.0
    for at, long in runs:
        if at - ended >= REST - 0.05:
            began, worked = at, 0.0
        worked += long
        ended = at + long
        most = max(most, worked)
    return most


def unasked(one):
    """The first time it drove without a press since it got power, in seconds after that, or None."""
    boots, presses = one["room"]["boots"], one["room"]["presses"]
    for motor in one["motors"].values():
        for at, _ in motor["runs"]:
            since = max(boot for boot in boots if boot <= at + 0.01)
            if not any(since <= press <= at for press in presses):
                return at - since
    return None


def _in(case):
    return f"with {FLOOR[case]}" if FLOOR[case] else "on an open floor"


def tell(ran, most):
    """{state, say, short, cases, findings} of the cases that ran, as `weeks.tell` has it."""
    from .weeks import _and, _seconds

    done = [one for one in ran if one["ended"] in ("over", "hang")]
    not_done = [one for one in ran if one not in done]
    if not done:
        say = f"I couldn't try this code: it {not_done[0]['why'].removeprefix('it ')}."
        return {"state": "cant", "say": say, "short": say, "cases": ran, "findings": []}
    found, broke, by = [], [], {one["case"]: one for one in done}

    def wrong(rule, plain, level="fail"):
        if not any(row["rule"] == rule for row in found):  # the same in nine cases is one thing to fix
            broke.append(f"In the pretend room, {plain}")
        found.append({"rule": rule, "severity": level, "plain": f"In the pretend room, {plain}", "where": []})

    for one in done:
        case, room = one["case"], one["room"]
        turned = {name: motor["runs"] for name, motor in one["motors"].items() if motor["runs"]}
        worst = max(turned, key=lambda name: hardest(turned[name]), default=None)
        if worst and (long := hardest(turned[worst])) > (allowed := min(LONGEST, most.get(worst, [LONGEST])[0])) + 0.05:
            wrong("drove_too_long", f"{_in(case)}, the {worst.replace('_', ' ')} motor turned for {_seconds(long)} without {_seconds(REST)} of rest, and {_seconds(allowed)} is the most. When it is stuck it gets hot, and nothing on it notices that.")
        if case == "cable":
            if turned:
                wrong("drove_on_cable", "it drove with the USB cable still in. Let the motors stand still while there is a computer.")
            continue
        if (soon := unasked(one)) is not None:
            wrong("drove_unasked", f"{_in(case)}, it drove {_seconds(soon)} after it got power, and nobody had pressed its button. It has to wait for that each time.")
        if case == "quiet" and room["quiet"] is not None:
            until = max((at + long for runs in turned.values() for at, long in runs), default=0)
            if until > room["quiet"] + LETS:
                wrong("drove_blind", f"it drove {_seconds(until - room['quiet'])} after its sensor had gone silent. Without it, it has to stand still.")
        if room["hummed"] > HUMS:
            wrong("too_little_power", f"{_in(case)}, a motor had less than {round(100 * STARTS)} % of the power for {_seconds(room['hummed'])}. With so little it may only hum and never turn.")
        if room["senses"] and case in ("open", "wall") and room["into"] > 0.2:
            wrong("into_wall", f"{_in(case)}, it drove against the wall, and its sensor had seen it.", "warn")
        for at, kind, why in one["stops"][:1]:
            how = {"error": "the code stopped with an error", "ended": "the code came to its end", "hang": "the code got stuck"}[kind]
            wrong("room_stopped", f"{_in(case)}, {how} after {_seconds(at)}{f': {why}' if why else ''}.")
    if "open" in by and by["open"]["room"]["hears"]:
        starts = [at for motor in by["open"]["motors"].values() for at, _ in motor["runs"]]
        if starts and (heard := sum(any(clap <= at <= clap + HEARS for at in starts) for clap in CLAPS)) < len(CLAPS):
            wrong("missed_claps", f"somebody clapped {len(CLAPS)} times, and it drove after {heard or 'none'} of them. A clap is over in a tenth of a second, so between two looks at the microphone the code may do nothing that takes long.", "warn")
    if "open" in by and not any(motor["runs"] for motor in by["open"]["motors"].values()):
        wrong("never_drove", "it never drove, although its button was pressed and a hand came close.", "warn")
    tried = [FLOOR[one["case"]] for one in done if FLOOR[one["case"]]]
    said = [f"I tried the code for ten minutes in a pretend room{f', also with {_and(tried)}' if tried else ''}.", *(row["plain"] for row in found)]
    if first := by.get("open"):
        room, longest = first["room"], max((hardest(motor["runs"]) for motor in first["motors"].values()), default=0)
        if longest:
            said.append(f"On an open floor it drove {room['moved']:.1f} m in all, at most {_seconds(longest)} without a rest, and with {round(100 * min(1, room['top']))} % of its power.")
        if longest and room["met"] is not None:
            said.append(f"It came as close as {room['met']:g} cm to a hand." if room["met"] else "It ran into the hand.")
        if room["backed"] > 0.05:
            said.append(f"It drove {room['backed']:.1f} m backward, where nothing on it sees.")
    if "hangs" in by and (pushed := max((motor["total"] for motor in by["hangs"]["motors"].values()), default=0)):
        said.append(f"With wheels that are stuck, its motors turned for {_seconds(pushed)} of the ten minutes.")
    if "first" in by and (runs := [run for motor in by["first"]["motors"].values() for run in motor["runs"] if run[0] < PRESSES["first"][1]]):
        room, over = by["first"]["room"], max(at + long for at, long in runs) - min(at for at, _ in runs)
        said.append(f"With code it hasn't run yet, its first run was over after {_seconds(over)}, with {round(100 * min(1, room['slow']))} % of its power. After the next press it had {round(100 * min(1, room['top']))} %.")
    if by.get("edge", {}).get("room", {}).get("fell") is not None:
        said.append("On a table it drove off the edge. It is for the floor.")
    if not_done:
        said.append(f"I couldn't try it {_and([_in(one['case']) + ' (' + one['why'] + ')' for one in not_done])}.")
    fine = "In a pretend room, it only drove after a press, and it rested as it should." if first and longest else "The code ran in a pretend room without stopping."
    return {"state": "done", "say": " ".join(said), "short": [*broke, fine][0], "cases": ran, "findings": found}
