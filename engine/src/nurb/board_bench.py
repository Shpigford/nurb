"""Testing one wire on the real board, as it goes in.

A test is picked by the number of the wire and one of the words here. nurb writes the lines that run, and
nobody else does: a limit on the computer can't stop code that already runs on a board. So each test ends
by itself on the board, also when the computer goes away, and leaves the pin off. A motor runs for one
second at most. A servo is held at one angle for half an hour at most, while a person puts its arm on.

What a reading means is a small table in plain code. Where it has no answer it says so (`means` gives None),
and then the readings go to the agent.
"""

import re

from . import sketches
from .board_book import CODE

MOST_MOTOR, MOST_READ, MOST_HOLD = 1.0, 10.0, 1800.0  # seconds
LEFT, RIGHT = 700, 2300  # millionths of a second for 0 and 180 degrees, as ready/servo turns it: the arm goes on for that program
THERE = "nurb-there"
FEED = "import microcontroller\ndef fed():\n try:\n  microcontroller.watchdog.feed()\n except Exception:\n  pass\n"


def _pin(pin):
    if not isinstance(pin, str) or not CODE.fullmatch(pin):
        raise ValueError(f"not a pin: {pin!r}")
    return pin


def _within(seconds, most):
    seconds = float(seconds)
    return min(max(seconds, 0.1), most) if seconds == seconds else 0.1


def feel(pin, seconds=2.0):
    """Lines that print the volts on a pin about 50 times a second."""
    return f"""{FEED}import analogio, board, time
a = analogio.AnalogIn({_pin(pin)})
try:
 end = time.monotonic() + {_within(seconds, MOST_READ)}
 while time.monotonic() < end:
  print('%.2f' % (a.value * a.reference_voltage / 65535))
  fed()
  time.sleep(0.02)
finally:
 a.deinit()
"""


def nudge(pin, seconds=0.5):
    """Lines that turn a motor on softly, and off."""
    return f"""{FEED}import board, pwmio, time
p = pwmio.PWMOut({_pin(pin)}, frequency=20000, duty_cycle=0)
try:
 for n in range(1, 11):
  p.duty_cycle = 65535 * n // 10
  fed()
  time.sleep({_within(seconds, MOST_MOTOR) / 10})
finally:
 p.duty_cycle = 0
 p.deinit()
"""


def _pulse(degrees):
    degrees = float(degrees)
    if not 0 <= degrees <= 180:
        raise ValueError(f"not an angle of a servo: {degrees}")
    return int((LEFT + (RIGHT - LEFT) * degrees / 180) * 65535 / 20000)


def turn(pin, at, to, seconds=MOST_HOLD):
    """Lines that turn a servo to `at` and hold it there. It comes from a little way toward `to`, so that somebody sees
    it turn also when it stood at `at` already, or from the middle when that is no way. They say THERE once it stands, and go on until somebody stops them."""
    at, to = float(at), float(to)
    way = max(-40.0, min(40.0, to - at if abs(to - at) >= 15 else 90 - at or 40))
    return f"""{FEED}import board, pwmio, time
p = pwmio.PWMOut({_pin(pin)}, frequency=50, duty_cycle=0)
def wait(seconds):
 end = time.monotonic() + seconds
 while time.monotonic() < end:
  fed()
  time.sleep(0.02)
try:
 p.duty_cycle = {_pulse(at + way)}
 wait(0.8)
 p.duty_cycle = {_pulse(at)}
 wait(0.6)
 print('{THERE}')
 wait({_within(seconds, MOST_HOLD)})
finally:
 p.duty_cycle = 0
 p.deinit()
"""


def magnetic(name):
    """Is it a switch that a magnet closes? Nobody can press one."""
    return bool(re.search(r"\bmagnet(ic)?\b|\breed\b", name, re.I))


def pressed(pin, seconds=5.0):
    """Lines that print 1 as soon as a button to ground is pressed, 0 when none was, and 2 when it was down already."""
    return f"""{FEED}import board, digitalio, time
b = digitalio.DigitalInOut({_pin(pin)})
b.switch_to_input(digitalio.Pull.UP)
try:
 time.sleep(0.05)
 up = b.value
 end = time.monotonic() + {_within(seconds, MOST_READ)}
 while up and b.value and time.monotonic() < end:
  fed()
  time.sleep(0.01)
 print(2 if not up else 0 if b.value else 1)
finally:
 b.deinit()
"""


def volts(said):
    """The readings `feel` printed."""
    return [float(v) for v in re.findall(r"^(\d{1,2}\.\d\d)$", said, re.M)]


def means(readings, top=3.3, held_low=False):
    """What readings of a sensor say about its wire: {"why", "says"}, or None when plain code can't tell.

    `top` is what the board's own supply gives. `held_low` is True for a pin the board pulls to 0 V, so that one
    with nothing on it reads 0. Anywhere else a loose pin reads anything at all."""
    if not readings:
        return {"why": "nothing", "says": "The board gave no reading."}
    low, high = min(readings), max(readings)
    if high < 0.1:
        return {"why": "zero", "says": "I read 0 V. The signal wire is loose, or the sensor has no power." if held_low else "I read 0 V. The signal wire touches ground, or the sensor has no power."}
    if low > top - 0.1:
        return {"why": "plus", "says": "The signal wire touches plus."}
    if high - low > 0.5:
        return {"why": "jumps", "says": "The reading jumps, so a wire is almost loose. Move them one at a time."}
    return None


def changed(before, after):
    """Whether a sensor feels something: its readings before and after a person dipped it, warmed it or covered it."""
    middle = lambda v: sorted(v)[len(v) // 2]  # noqa: E731
    a, b = middle(before), middle(after)
    if abs(a - b) >= 0.3:
        return {"why": "works", "says": f"{a:.1f} V before and {b:.1f} V now. The sensor works."}
    return {"why": "same", "says": f"It stays at {b:.1f} V. The sensor doesn't work with this board, or it's another kind."}


def jumped(rounds):
    """Which wire is loose, from the readings while the person moved one wire after the other: {wire: readings}.
    None when none of them jumped more than the others."""
    spread = {wire: max(v) - min(v) for wire, v in rounds.items() if v}
    worst = max(spread, key=spread.get, default=None)
    others = [s for wire, s in spread.items() if wire != worst]
    return worst if worst is not None and spread[worst] > 0.3 and spread[worst] > 2 * max(others, default=0) else None


def _last_of(record, d):
    """The number of the last wire or plug of this thing."""
    return max(n for n, join in enumerate(record["joins"], 1) if any(end[0] == d for pair in join["pairs"] for end in pair))


MOVES = re.compile(r"\b(pump|motor|fan|servo|relay|solenoid|valve|heat\w*|kettle|stove|iron)\b", re.I)
SHOWS = re.compile(r"\b(lights?|leds?|lamps?|bulbs?|buzzer|beeper|speaker)\b", re.I)


def drives(record):
    """Whether something in this design can do harm when what it waits for never comes right: a pump, a motor, a heater.
    Which part its program asks before it runs that thing nobody can read off a program, so it counts for all of them.
    What a driver switches counts too, unless its name says that it only shines or sounds."""
    from .circuit import _Wired

    wired, devices = _Wired(record), record["devices"]
    if any(kind.get("motor") or MOVES.search(kind["name"]) and not {"switch"} & (does := {pin["does"] for pin in kind["pins"].values()}) and does != {"pad"} for kind in devices.values()):
        return True
    switched = {d for s, pin in wired.pins.items() if pin["does"] == "switch" for d, _ in wired.net_of.get(s, ()) if d != s[0]}
    return any(not SHOWS.search(devices[d]["name"]) and not all(pin["does"] == "pad" for pin in devices[d]["pins"].values()) for d in switched)


def joins_of(record, d):
    """The numbers of every wire and plug of a thing, and of the wires of a cable that is plugged into it: the steps that put it in."""
    ends = [{end[0] for pair in join["pairs"] for end in pair} for join in record["joins"]]
    return [n for n, both in enumerate(ends, 1) if both & _with_cables(record, d, ends)]


def _with_cables(record, d, ends):
    """This thing and the cables plugged into it. A cable has one plug: a board that only passes pins on takes several."""
    plugs = [both for join, both in zip(record["joins"], ends) if join["kind"] == "plug"]
    passes = lambda e: all(it["does"] == "pad" for it in record["devices"][e]["pins"].values())  # noqa: E731
    return {d, *(e for both in plugs if d in both for e in both if passes(e) and sum(e in one for one in plugs) == 1)}


def _wires_of(record, d):
    """The numbers of a thing's wires, also of those at the other end of a cable that only passes them on."""
    ends = [{end[0] for pair in join["pairs"] for end in pair} for join in record["joins"]]
    mine = _with_cables(record, d, ends)
    return [n for n, (join, both) in enumerate(zip(record["joins"], ends), 1) if both & mine and join["kind"] == "wire"] or [_last_of(record, d)]


def turns(record):
    """The servos that have to stand at an angle while their arm goes on: {n: {"device", "pin", "test", "servo", "at", "to", "says", "wires"}}.
    `wires` are the numbers of those to look at when it doesn't turn: its own, and those of the cable it is plugged into.

    They are no `tests`: those run on the way, and an agent may ask for them. This one only turns when a person presses,
    because only they can see that nothing is on its shaft."""
    from .circuit import _Wired

    wired, out = _Wired(record), {}
    for x, it in wired.pins.items():
        if x[0] not in record["programs"] or not CODE.fullmatch(it.get("code") or ""):
            continue
        for d in {y[0] for y in wired.on(x, "io") if y[0] != x[0]}:
            if arm := record["devices"][d].get("arm"):
                out[_last_of(record, d)] = {"device": x[0], "pin": it["code"], "test": "turn", "servo": d, "at": arm["at"], "to": arm["to"], "says": f"nurb turns {record['devices'][d]['name']}.", "wires": _wires_of(record, d)}
    return out


def tests(record):
    """What can be tested, by the number of the wire that makes it possible: {n: {"device", "pin", "test", "says"}}.

    `record` is the design's circuit as circuit.py keeps it. A thing can be tested when its last wire is in."""
    from .circuit import _Wired

    wired, out = _Wired(record), {}
    pins, devices = wired.pins, record["devices"]
    if any(sketches.on(devices[d].get("runs")) for d in record["programs"]):
        return {}  # an Arduino takes no single lines

    last_of = lambda d: _last_of(record, d)  # noqa: E731
    for x, it in pins.items():
        if x[0] not in record["programs"] or not CODE.fullmatch(it.get("code") or "") or x not in wired.net_of:
            continue
        drives = [s for s, one in pins.items() if one["does"] == "switch" and (s[0], one.get("by")) in wired.net_of[x]]
        for y in wired.on(x, "out"):
            name = devices[y[0]]["name"]
            if pins[y].get("analog") and it.get("analog"):
                out[last_of(y[0])] = {"device": x[0], "pin": it["code"], "test": "feel", "says": f"nurb reads {name}."}
            elif pins[y].get("volts") == 0 and not drives:  # reading a button puts a little voltage on its pin, enough to turn a motor driver on
                out[last_of(y[0])] = {"device": x[0], "pin": it["code"], "test": "pressed", "says": f"Hold the magnet beside {name} now." if magnetic(name) else f"Press {name} now.", "magnetic": magnetic(name), "wired": any(record["joins"][n - 1]["kind"] == "wire" for n in joins_of(record, y[0]))}
        for s in drives:
            for d in {y[0] for y in wired.on(s, "back") if devices[y[0]].get("motor")}:
                out[last_of(d)] = {"device": x[0], "pin": it["code"], "test": "nudge", "says": f"{devices[d]['name']} runs for half a second. Listen for it."}
    return out


def suspects(record, n, why):
    """The numbers of the wires to look at after a test at wire `n` said `why`, the likeliest first, or []."""
    it = tests(record).get(n)
    if it is None or why in ("works", "same", "nothing"):
        return []
    # What the test is about hangs on wire n and isn't the board or the driver between.
    ends = {end[0] for pair in record["joins"][n - 1]["pairs"] for end in pair}
    pins = {(d, p): one["does"] for d, kind in record["devices"].items() for p, one in kind["pins"].items()}
    thing = next((d for d in sorted(ends) if d != it["device"] and any(does in ("out", "back") for (e, _), does in pins.items() if e == d)), None)
    mine = [(k, join) for k, join in enumerate(record["joins"], 1) if any(end[0] == thing for pair in join["pairs"] for end in pair)]
    signal = [k for k, join in mine if any(pins[tuple(end)] == "out" for pair in join["pairs"] for end in pair)]
    return signal if why == "plus" else signal + [k for k, _ in mine if k not in signal]
