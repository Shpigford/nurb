"""The first try of something that drives: on a stand, with a short test of nurb's own, before any other code gets onto its board.

Which way round a motor's two wires went in nobody knows before it has turned once, and neither whether left and right are
swapped. So the test turns one wheel after the other at each press of the button, and the person says what they saw. That
changes only the names in `wiring.py`, so nobody moves a wire. What they said is kept for this very board and these very
wires, on this computer alone: another board or other wires, and the test comes first again.

The test turns the wheels through the ready piece `wheels`, so it keeps what every program that drives keeps.
"""

import json
import os
import pathlib
import threading

from . import board_copy, db, moving, programs
from .platform_support import patiently

NAME = "nurb_test"
READY = pathlib.Path(__file__).parent / "ready"
HEAD = "head"
_lock = threading.Lock()

TEST = '''"""nurb's own test, for the stand: each press of the button turns the left wheel, then the right one, and then the head looks to both sides."""
import time

import wheels
{brings}

def wait(seconds):
    until = time.monotonic() + seconds
    while wheels.awake() and time.monotonic() < until:
        time.sleep(0.01)


while True:
    if wheels.awake():
        wait(0.5)
        wheels.go({first})
        wheels.stop()
        wait(1.3)
        wheels.go({second})
        wheels.stop()
        wait(1)
{head}        wheels.sleep()
    time.sleep(0.01)
'''
LOOKS = "        look.to(90)\n        look.to(50)\n        wait(0.4)\n        look.to(130)\n        wait(0.4)\n        look.to(90)\n        look.rest()\n"


def motors(signals):
    """What the two motors are called, the left one first."""
    return sorted(moving.pairs(signals), key=lambda name: "right" in name.split("_"))


def wires(kind, signals, hangs):
    """The board, the motors' pins, the button's, and which wire of a motor is where (`moving.hangs`): as long as these stay, what somebody saw stays true."""
    return [kind, *([name, *moving.pairs(signals)[name]] for name in motors(signals)), signals.get("button"), hangs]


# ---------------------------------------------------------------- what they said


def _file():
    return db.home() / "first-moves.json"


def _all():
    try:
        held = json.loads(patiently(lambda: _file().read_text(encoding="utf-8")))
        return held if isinstance(held, dict) else {}
    except (OSError, ValueError):
        return {}


def _key(project, device):
    return f"{project} {device}"


def _sound(it, names):
    """What of a file that anybody could have changed is an answer: {the motor that was driven: [the wheel that turned, whether forward]}."""
    seen = it.get("seen") if isinstance(it, dict) else None
    if not isinstance(it, dict) or not isinstance(it.get("board"), str) or not isinstance(seen, dict):
        return None
    fine = all(k in names and isinstance(v, list) and len(v) == 2 and v[0] in names and isinstance(v[1], bool) for k, v in seen.items())
    return {"board": it["board"], "seen": seen} if fine and len({v[0] for v in seen.values()}) == len(seen) else None


def held(project, device, kind, signals, hangs):
    """{"board": its number, "seen"} for these wires, or None before the test was on a board."""
    it = _all().get(_key(project, device))
    return _sound(it, motors(signals)) if isinstance(it, dict) and it.get("wires") == wires(kind, signals, hangs) else None


def _keep(project, device, it):
    with _lock:
        every = {**_all(), _key(project, device): it}
        scratch = _file().with_name("first-moves.json.tmp")
        scratch.write_text(json.dumps(every), encoding="utf-8")
        patiently(lambda: os.replace(scratch, _file()))


def began(project, device, kind, signals, hangs, uid):
    """The test is on this board now, so what they see from here on counts."""
    _keep(project, device, {"wires": wires(kind, signals, hangs), "board": uid, "seen": {}})


def saw(project, device, kind, signals, hangs, turn, wheel, forward):
    """As the test drove the motor `turn`, the person saw this wheel turn, forward or not. Raises ValueError with what is wrong."""
    names, it = motors(signals), held(project, device, kind, signals, hangs)
    if it is None:
        raise ValueError("Put the test on the robot first.")
    if turn not in names or wheel not in names or not isinstance(forward, bool):
        raise ValueError("Say which wheel turned, and whether it went forward.")
    seen = {k: v for k, v in it["seen"].items() if names.index(k) < names.index(turn)}  # going back asks again from there
    if any(wheel == before for before, _ in seen.values()):
        raise ValueError(f"The {wheel.replace('_', ' ')} wheel has turned already. Press the button again and watch from the start.")
    _keep(project, device, {"wires": wires(kind, signals, hangs), "board": it["board"], "seen": {**seen, turn: [wheel, forward]}})


def passed(it, signals):
    return it is not None and len(it["seen"]) == len(motors(signals))


def turned(it, signals):
    """The signals under the names that fit what the person saw: `left_a` is the pin on which the left wheel goes forward."""
    if not passed(it, signals):
        return signals
    out, pairs = dict(signals), moving.pairs(signals)
    for motor, (wheel, forward) in it["seen"].items():
        ahead, back = pairs[motor] if forward else pairs[motor][::-1]
        out[f"{wheel}_a"], out[f"{wheel}_b"] = ahead, back
    return out


# ---------------------------------------------------------------- the test


def test(program):
    """What `board_link.wants` gives, with nurb's own test in place of the project's program. It goes by the wires as the design has them."""
    signals, looks = program["wired"], HEAD in program["wired"]
    left, right = motors(signals)
    # With the least power that `wheels` ever gives: a wheel that somebody saw turn here turns at every speed.
    source = TEST.format(brings="import look\n" if looks else "", first="0.01, 0, 1", second="0, 0.01, 1", head=LOOKS if looks else "")
    files = {f"{NAME}.py": source, **{f"{one}.py": (READY / one / f"{one}.py").read_text(encoding="utf-8") for one in (moving.PIECE, *(["look"] if looks else []))}}
    files[f"{programs.WIRING}.py"] = programs.wiring_py({name: pin for name, pin in signals.items() if name in (HEAD, "button", f"{left}_a", f"{left}_b", f"{right}_a", f"{right}_b")})
    files = {path: text.encode() for path, text in files.items()}
    return {**program, "name": NAME, "files": files, "drivers": [], "rev": board_copy.revision(files), "private": None}


def told(program):
    """What the page needs for the steps of the first try: the motors in the order the test turns them, what the person saw, and whether that is all."""
    it = program["first"]
    return {
        "turns": [{"motor": name, **({"wheel": it["seen"][name][0], "forward": it["seen"][name][1]} if it and name in it["seen"] else {})} for name in motors(program["wired"])],
        "head": HEAD in program["wired"], "passed": passed(it, program["wired"]),
    }
