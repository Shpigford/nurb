"""One pretend week for one program, in a process of its own.

`weeks.py` starts it and hands it a line of JSON: the program's files, what is on each pin, and what
goes wrong this time. It runs the program against a board, a pot and a glass that are only numbers,
in full detail: every sleep moves one clock, and nothing is skipped. It answers with what the motors
did, and nothing else. For something that drives it is ten minutes in a room instead (`Room`, and `rooms.py`).

A program is somebody's code. So before it starts, this process gives up all it can: on a Mac and on Linux the
walls of the build worker with no project folder in them, so no file of the person's, no network, no
other program. It has no environment, a limit on its time and its memory, and it ends when nurb does.
What the program itself is given, below, is a small board and not a wall: Python can always reach
around that. So what comes back is only as true as the program is honest: this finds mistakes. It
loads nothing of nurb's but the walls.

How the boards behave is from CircuitPython 11.0.1's own source.
"""

import array
import binascii
import calendar
import collections
import ctypes
import errno
import functools
import importlib.util
import json
import math
import os
import pathlib
import random
import re
import struct
import sys
import threading
import time
import traceback
import types

DAY = 86400
CPU = 600  # seconds of the computer's time for one case
OPERATION = 2e-5  # seconds a board takes to read or set a pin
STUCK = 4  # seconds of the computer's time in which the program touched nothing
POT, DRIES = 1500.0, 0.12  # ml from bone dry to wet, and how much of that a plant uses a day
LEFT = 40.0  # ml in a glass that is nearly empty
MOST_RUNS = 5000  # of one motor
PAGE, SAVING, ADDING = 4096, 0.08, 0.002  # what a board erases at once, the seconds in which it does and writes it again, and those to write where nothing is
WARMS = (1.3, 4.125)  # the days on which somebody leaves the door of the freezer open. The second time it is night, and the router starts anew
THINKS = 0.02, 2e-5  # seconds of the computer's time a program may use while a motor runs, and more for each thing it does


def _fine():
    """A clock of the seconds that this thread computed, and never of those it waited. Windows counts Python's own in steps of
    16 ms, two of which are over THINKS already, so there it is the thread's processor cycles, by how many go into a second."""
    if sys.platform != "win32":
        return time.thread_time
    kernel, count = ctypes.WinDLL("kernel32"), ctypes.c_uint64()
    kernel.GetCurrentThread.restype = ctypes.c_void_p
    ask, me, there = kernel.QueryThreadCycleTime, ctypes.c_void_p(kernel.GetCurrentThread()), ctypes.byref(count)

    def cycles():
        if not ask(me, there):
            raise OSError("Windows doesn't say how long this thread computed")
        return count.value

    def pace():
        began, at = cycles(), time.perf_counter()
        while (long := time.perf_counter() - at) < 0.002:
            pass
        return (cycles() - began) / long

    fast = max(pace() for _ in range(5))  # another program can only take from it
    return lambda: cycles() / fast


class _End(BaseException):
    """What the program can't catch for good: once it is there, everything it touches raises it again."""


class Over(_End):
    pass


class PowerCut(_End):
    pass


class Restart(_End):
    pass


def warmth(t):
    """Degrees where a temperature sensor is: -20, and for four hours, twice in a week, it gets warm up to +8 and cold again."""
    into = next((t - day * DAY for day in WARMS if 0 <= t - day * DAY < 4 * 3600), None)
    return -20.0 if into is None else -20 + 28 * min(1, into / 3600, (4 * 3600 - into) / 3600)


class Net:
    """The Wi-Fi and what is behind it. `how` is this case's trouble, or "fine"."""

    def __init__(self, world, how):
        self.w, self.how, self.joined = world, how, False

    def there(self):
        """Whether the router is there now."""
        t = self.w.t
        if self.how == "net_flaky":
            return t % 1080 < 420  # seven minutes there, eleven gone
        return self.how != "net_none" and not (self.how == "net_night" and 3 * 3600 <= t % DAY < 3 * 3600 + 240)

    def on(self):
        self.joined = self.joined and self.there()
        return self.joined

    def waits(self, seconds, most):
        """Something takes so long, or the most that somebody waits for it, and then it is an error."""
        self.w.pass_time(min(seconds, most))
        if seconds > most:
            raise OSError(116, "ETIMEDOUT")


class CantTry(_End):
    """The program uses something the pretend board hasn't got."""


class WatchDogTimeout(Exception):
    pass


def cant(why):
    """The program needs something the pretend board hasn't got. Nothing it does after that counts."""
    WORLD.invalid = WORLD.invalid or why
    WORLD.die(CantTry(why))


WORLD = None


def plans(job, chance):
    """[(when, what, about what)]: the person sets the sensor up, and then this case's own trouble."""
    buttons, case = job["buttons"], job["case"]
    hold = lambda at, long, pin: [(at, "press", pin), (at + long, "release", pin)]  # noqa: E731
    for n, pin in enumerate(buttons):  # once in the air, once in water
        yield from hold(10 + 2 * n, 0.4, pin)
        yield from hold(45 + 2 * n, 0.4, pin)
    yield 30, "feels", "water"
    yield 60 + 2 * len(buttons), "feels", "soil"
    for n in range(job["days"] * 4):
        yield n * DAY / 4 + 3600, "level", None
    if case != "empty":
        for n in range(job["days"]):  # somebody fills the glass every day
            yield (n + 0.5) * DAY, "fill", None
    if case == "wire":
        yield 2 * DAY, "wire", None
    elif case == "fallen":
        yield 2 * DAY, "feels", "air"
    elif case == "power":
        yield DAY, "cut_running", 0.3
        yield 1.5 * DAY, "cut_running", 0.3
        yield 5 * DAY, "cut_saving", 0.5
        for day in (2, 4, 6):
            yield (day + chance.uniform(0.3, 0.7)) * DAY, "cut", None
        for n in range(40):  # an evening on which it flickers
            yield 3 * DAY + n * 1500, "cut", None
    elif case == "refilled":  # half a day after the glass is full again, whoever stopped is started anew, and then asked
        yield DAY, "cut", None
        for n, pin in enumerate(buttons):
            yield from hold(1.5 * DAY + 5 * n, 0.4, pin)
    elif case == "buttons":
        for n, pin in enumerate(buttons):
            yield from hold(DAY + n * DAY / 4, 5 * 3600, pin)
            for k in range(600):
                yield from hold(3 * DAY + n * DAY / 4 + 5 * k, 0.4, pin)


class World:
    def __init__(self, job):
        self.job, self.t, self.booted, self.dead = job, 0.0, 0.0, None
        self.end = job["days"] * DAY
        self.nvm = bytearray(b"\xff" * PAGE * job["pages"])
        self.invalid, self.hung = "", False
        self.fine, self.ours = _fine(), 0.0  # ours: what the pretend parts computed, which is no thinking of the program's
        self.motors = {name: {"on": False, "since": 0.0, "runs": [], "ml": ml, "by": set(), "used": (0.0, 0)} for name, ml in job["motors"].items()}
        self.taken = set()  # pins somebody holds
        self.soil, self.glass, self.at = 0.30, LEFT if job["case"] in ("empty", "refilled") else 300.0, 0.0
        self.feels = "air"  # what the sensor is in
        self.wire = True
        self.pressed = set()
        self.cut_when_running = self.cut_when_saving = None
        self.restarts, self.errors, self.level, self.ops, self.boots = 0, [], [], 0, [0.0]
        self.dog = None  # when the watchdog bites
        self.dog_mode, self.dog_timeout = None, 0.0
        chance = random.Random("dry" if job["case"].startswith("net_") else job["case"])
        self.noise = [chance.gauss(0, 0.004) for _ in range(4096)]
        drift = 0.5
        self.net, self.warms, self.sounds = Net(self, job["case"] if job["case"].startswith("net_") else "fine"), 0.0, []
        self.loose = [drift := min(1.0, max(0.0, drift + chance.uniform(-0.1, 0.1))) for _ in range(4096)]
        self.n, self.wet, self.fresh = 0, 0.0, 0.0  # which bit of noise, and what the sensor last felt and until when
        self.plans = sorted(self._plans(chance), key=lambda plan: plan[0])
        self._next()

    def _plans(self, chance):
        """[(when, what)]: `plans`, as something to do."""
        does = {
            "press": self.pressed.add, "release": self.pressed.discard, "feels": lambda it: setattr(self, "feels", it), "level": lambda _: self._write_down(), "fill": lambda _: self._fill(),
            "wire": lambda _: setattr(self, "wire", False), "cut": lambda _: self._cut(), "cut_running": lambda it: setattr(self, "cut_when_running", it), "cut_saving": lambda it: setattr(self, "cut_when_saving", it),
        }
        for at, what, about in plans(self.job, chance):
            yield at, functools.partial(does[what], about)

    def _cut(self):
        raise PowerCut

    def _write_down(self):
        self.settle()
        self.level.append([round(self.soil, 3), round(self.glass)])

    def _fill(self):
        self.settle()
        self.glass = 300.0

    def _next(self):
        if self.dead:
            self.next = -math.inf
            return
        self.next = min(self.end, self.plans[0][0] if self.plans else math.inf, self.dog if self.dog is not None else math.inf)

    def die(self, why):
        self.dead = self.dead or why
        self._next()
        raise self.dead

    def cut_in(self, seconds):
        self.plans.insert(0, (self.t + seconds, self._cut))
        self._next()

    def alive(self):
        self.ops += 1
        if self.dead:
            raise self.dead

    def pass_time(self, seconds):
        self.t += seconds
        while self.t >= self.next:
            self._event()

    def _event(self):
        """Something is due. The clock goes back to that moment, for whatever it does to the motors."""
        if self.dead:
            raise self.dead
        later, self.t = self.t, max(self.next, self.booted)
        try:
            if self.t >= self.end:
                self.die(Over())
            if self.dog is not None and self.t >= self.dog:
                self.bite()
            _, what = self.plans.pop(0)
            try:
                what()
            except PowerCut as cut:
                self.die(cut)
        except BaseException:
            raise
        self.t = later
        self._next()

    def bite(self):
        mode, self.dog, self.dog_mode = self.dog_mode, None, None
        if mode == "RESET":
            self.die(Restart())
        self._next()
        raise WatchDogTimeout

    def settle(self):
        """The soil and the glass up to now."""
        long, self.at = self.t - self.at, self.t
        if long <= 0:
            return
        flow = sum(m["ml"] for m in self.motors.values() if m["on"])
        came = min(self.glass, flow * long)
        self.glass -= came
        self.soil = min(1.0, max(0.0, self.soil - long / DAY * DRIES + came / POT))

    def drive(self, pin, on):
        """A pin that switches motors goes on or off, or so far on."""
        self.alive()
        for name in pin.does.get("switches", ()):
            motor = self.motors[name]
            motor["by"].add(pin.name) if on else motor["by"].discard(pin.name)
            self._turn(motor, bool(motor["by"]))
        self.pass_time(OPERATION)

    def thought(self):
        """Seconds of the computer's time that the program itself has used."""
        return self.fine() - self.ours

    def _turn(self, motor, on):
        if on == motor["on"]:
            return
        self.settle()
        motor["on"] = on
        if on:
            motor["since"] = self.t
            if self.cut_when_running is not None:
                soon, self.cut_when_running = self.cut_when_running, None
                self.cut_in(soon)
            motor["used"] = self.thought(), self.ops
        else:
            motor["runs"].append((motor["since"], self.t - motor["since"]))
            thought, did = self.thought() - motor["used"][0], self.ops - motor["used"][1]
            if thought > THINKS[0] + did * THINKS[1] and not self.hung:
                self.invalid = self.invalid or "calculates while a motor runs, and nurb can't say how long that takes on the board"
            if len(motor["runs"]) > MOST_RUNS:
                self.invalid = self.invalid or "switches a motor more often than nurb can follow"

    def still(self):
        """Every pin lets go, as when the program ends or the power is gone."""
        self.taken.clear()
        for motor in self.motors.values():
            motor["by"].clear()
            self._turn(motor, False)

    def water(self, sensor):
        """What this sensor gives now, from its reading in the air to the one in water, or None with a loose wire."""
        if not self.wire:
            return None
        if self.t >= self.fresh:
            self.settle()
            self.wet = {"air": 0.0, "water": 1.0}.get(self.feels, self.soil)
            self.fresh = self.t + 0.05  # soil doesn't get wetter faster than a sensor can tell
        self.n = n = (self.n + 1) & 4095
        return sensor["dry"] + (sensor["wet"] - sensor["dry"]) * (self.wet + self.noise[n])


class Room(World):
    """Ten minutes on a pretend floor, in meters. The thing has a wheel at each side, by what its motors are called, and a sensor
    in front. It starts in the middle and looks along x. A motor's first end on turns it forward, and with less than the share
    `starts` of the power it stands still and hums."""

    FAST, WIDE, ROUND = 0.35, 0.12, 0.08  # `known("wheel")` on `known("gear_motor")` at full power in meters a second, how far the two are apart, and how far its body reaches
    STEP, SEES, TABLE = 0.02, 4.0, 0.45  # seconds, how far the sensor reaches, and how far it is to the edge of a table
    SAGS = 0.15  # seconds until weak batteries let the board go
    CLAPS = tuple(at + k for at in (60.0, 180.0, 420.0) for k in (0, 0.5))

    def __init__(self, job):
        self.x = self.y = self.way = 0.0
        self.power = {name: {} for name in job["motors"]}  # {motor: {pin: how far it is on, with a sign for the way it turns}}
        self.wall = {"wall": (0.15 + self.ROUND, 2.0), "behind": (2.0, 0.02 + self.ROUND)}.get(job["case"], (2.0, 2.0))  # in front, behind
        self.hand, self.clicked, self.frozen, self.quiet = None, False, None, None
        self.moved = self.backed = self.pushed = 0.0
        self.hums, self.hummed = dict.fromkeys(self.power, 0.0), 0.0  # seconds of too little power: now, and the longest
        self.fell, self.top, self.slow, self.met, self.into = None, 0.0, None, None, 0.0  # slow: the most power before the second press
        super().__init__(job)

    def _plans(self, chance):
        for at in self.job["presses"]:
            for n, pin in enumerate(self.job["buttons"]):
                yield at + n, lambda pin=pin: self.pressed.add(pin)
                yield at + n + 0.3, lambda pin=pin: self.pressed.discard(pin)
            yield at, lambda: setattr(self, "clicked", True)
        for at in (30, 150, 300, 450):
            yield at, self._comes
            yield at + 45, lambda: setattr(self, "hand", None)

    def _comes(self):
        """A hand in front of it, 40 cm away or in the middle of what room there is."""
        self.settle()
        far = min(0.4, self._sees() / 2) + self.ROUND
        self.hand = self.x + far * math.cos(self.way), self.y + far * math.sin(self.way)

    def _speed(self, name):
        if self.job["case"] == "hangs":
            return 0.0
        power = sum(self.power[name].values())
        return 0.0 if self._weak(power) else power * self.FAST

    def _weak(self, power):
        return 1e-6 < abs(power) < self.job["starts"] - 0.01

    def settle(self):
        """Where it is by now."""
        long, self.at = self.t - self.at, self.t
        for name, power in self.power.items():
            self.hums[name] = self.hums[name] + long if self._weak(sum(power.values())) else 0.0
        self.hummed = max(self.hummed, *self.hums.values())
        sides = {side: [self._speed(name) for name in self.power if side in name.split("_")] for side in ("left", "right")}
        if not any(sides.values()):
            sides = dict.fromkeys(sides, [self._speed(name) for name in self.power])
        left, right = (sum(some) / len(some) if some else 0.0 for some in sides.values())
        while long > 0 and (left or right) and self.fell is None:
            step = min(long, self.STEP)
            long -= step
            ahead = (left + right) / 2 * step
            self.way += (right - left) / self.WIDE * step
            x, y = self.x + ahead * math.cos(self.way), self.y + ahead * math.sin(self.way)
            free = max(self.ROUND - self.wall[1], min(self.wall[0] - self.ROUND, x)), max(self.ROUND - 1.5, min(1.5 - self.ROUND, y))
            meets = self.hand is not None and math.dist(free, self.hand) < self.ROUND + 0.02 and math.dist(free, self.hand) < math.dist((self.x, self.y), self.hand)
            if meets:
                free = self.x, self.y
            if ahead and math.dist(free, (x, y)) > 1e-9:
                self.pushed += step
                if ahead > 0 and not meets:
                    self.into += step
            went = math.dist(free, (self.x, self.y))
            self.moved += went
            if ahead < 0:
                self.backed += went
            self.x, self.y = free
            if self.hand is not None:
                near = max(0.0, math.dist(free, self.hand) - self.ROUND)
                self.met = near if self.met is None else min(self.met, near)
            if self.job["case"] == "edge" and math.hypot(self.x, self.y) > self.TABLE:
                self.fell = self.t - long

    def _sees(self):
        """Meters to what is in front: the nearest of a wall and a hand."""
        out = self.SEES
        for turn in (-0.35, 0, 0.35):
            dx, dy = math.cos(self.way + turn), math.sin(self.way + turn)
            for d, low, high, at in ((dx, -self.wall[1], self.wall[0], self.x), (dy, -1.5, 1.5, self.y)):
                if abs(d) > 1e-6:
                    out = min(out, ((high if d > 0 else low) - at) / d)
        if self.hand is not None and self.job["case"] != "edge":
            off = math.atan2(self.hand[1] - self.y, self.hand[0] - self.x) - self.way
            if abs(math.remainder(off, math.tau)) < 0.7:
                out = min(out, math.dist((self.x, self.y), self.hand))
        return max(0.0, out - self.ROUND)

    def millimeters(self):
        """What the sensor says, or None when it says nothing."""
        self.settle()
        late = self.quiet is not None and self.t >= self.quiet
        if late and self.job["case"] == "quiet":
            return None
        return self.frozen if late and self.job["case"] == "lies" else int(1000 * self._sees())

    def drive(self, pin, on):
        self.alive()
        self.settle()
        for name, sign in pin.does.get("turns", ()):
            self.power[name][pin.name] = sign * float(on)
            now = sum(self.power[name].values())
            self.top = max(self.top, abs(now))
            if self.t < self.job["presses"][-1]:
                self.slow = self.top
            starts = abs(now) > 1e-6 and not self.motors[name]["on"]
            self._turn(self.motors[name], abs(now) > 1e-6)
            if starts and self.job["case"] == "weak":
                self.cut_in(self.SAGS)
            if starts and self.quiet is None and self.t >= 30 and self.job["case"] in ("quiet", "lies"):
                self.quiet = round(self.t + 0.5, 2)  # while it drives
                self.frozen = max(300, int(1000 * self._sees()))
        self.pass_time(OPERATION)

    def still(self):
        self.settle()
        for name in self.power:
            self.power[name].clear()
        super().still()

    def told(self):
        self.settle()
        near = None if self.met is None else round(self.met * 100, 1)
        return {"boots": [round(at, 2) for at in self.boots[:200]], "quiet": self.quiet, "fell": self.fell, "slow": None if self.slow is None else round(self.slow, 3), "top": round(self.top, 3), "met": near,
                "moved": round(self.moved, 2), "backed": round(self.backed, 2), "pushed": round(self.pushed, 2), "into": round(self.into, 2), "hummed": round(self.hummed, 2)}


# ---------------------------------------------------------------- the board


class Pin:
    def __init__(self, name, does):
        self.name, self.does = name, does

    def __repr__(self):
        return self.name


class Held:
    """Something that holds pins until it lets them go. One pin has one owner."""

    _pins = ()

    def _hold(self, *pins):
        WORLD.alive()
        for pin in pins:
            if not isinstance(pin, Pin):
                raise TypeError(f"pin must be of type Pin, not {type(pin).__name__}")
            if pin.name in WORLD.taken:
                raise ValueError(f"{pin.name} in use")
        self._pins = pins
        WORLD.taken.update(pin.name for pin in pins)

    def _there(self):
        if not self._pins:
            raise ValueError("Object has been deinitialized and can no longer be used. Create a new object.")

    def deinit(self):
        for pin in self._pins:
            WORLD.drive(pin, False)
            WORLD.taken.discard(pin.name)
        self._pins = ()

    def __enter__(self):
        return self

    def __exit__(self, *_):
        self.deinit()


class Quiet:
    """Something that is there and does nothing that matters here, like a screen."""

    def __init__(self, *_, **__):
        pass

    def __getattr__(self, name):
        if name.startswith("__"):
            raise AttributeError(name)
        return Quiet()

    def __call__(self, *_, **__):
        return Quiet()

    def __getitem__(self, _):
        return Quiet()

    def __setitem__(self, *_):
        pass

    def __iter__(self):
        return iter(())

    def __len__(self):
        return 0

    def __bool__(self):
        return True

    def __enter__(self):
        return self

    def __exit__(self, *_):
        return False

    def _number(self, *_):
        cant("asks a screen or a light for a number")

    __add__ = __radd__ = __sub__ = __rsub__ = __mul__ = __rmul__ = __floordiv__ = __rfloordiv__ = __truediv__ = __rtruediv__ = _number
    __int__ = __float__ = __index__ = __lt__ = __gt__ = __le__ = __ge__ = __neg__ = __mod__ = _number


class Font:
    bitmap = Quiet()

    def get_bounding_box(self):
        return 6, 12

    def get_glyph(self, letter):
        return types.SimpleNamespace(tile_index=letter, width=6, height=12, bitmap=Quiet(), shift_x=6)


class Screen(Quiet):
    width = height = 240
    brightness, rotation = 1.0, 0

    def __init__(self, *_, width=240, height=240, **__):
        self.width, self.height = width, height


def board_modules(w):
    """{name: module} as a freshly started board has them."""
    job = w.job
    names, measures, online = job["names"], job["measures"], "nurb_private" in job["files"]
    pins = {names[name]: does for name, does in job["pins"].items()}
    chip = "RESET" if job["watchdog"] == "RESET" else "RAISE"

    def sleep(seconds):
        if seconds < 0:
            raise ValueError("sleep length must be non-negative")
        w.t += seconds
        w.ops += 1
        if w.t >= w.next:
            w.pass_time(0)

    def monotonic():
        w.ops += 1
        w.pass_time(OPERATION)
        # It counts milliseconds, in a number with 22 bits for it. So after days it moves in steps.
        now = math.floor((w.t - w.booted) * 1000) / 1000
        if not now:
            return 0.0
        step = 2.0 ** (math.frexp(now)[1] - 22)
        return math.floor(now / step) * step

    def exact():
        w.ops += 1
        w.pass_time(OPERATION)
        return math.floor((w.t - w.booted) * 1000) / 1000

    class DigitalInOut(Held):
        def __init__(self, pin):
            self._hold(pin)
            self._pin, self._out, self._on, self.pull = pin, False, False, None
            self.drive_mode = None

        def switch_to_output(self, value=False, drive_mode=None):
            self._there()
            self._out = True
            self.value = value

        def switch_to_input(self, pull=None):
            self._there()
            if self._out and not (job["sticks"] and self._on):  # there the pin may stay up by itself, so the motor goes on
                w.drive(self._pin, False)
            self._out, self.pull = False, pull

        direction = property(lambda self: "OUTPUT" if self._out else "INPUT", lambda self, way: self.switch_to_output() if way == "OUTPUT" else self.switch_to_input())

        @property
        def value(self):
            self._there()
            w.alive()
            w.pass_time(OPERATION)
            if self._out:
                return self._on
            if "unknown" in self._pin.does:
                cant(f"reads {self._pin.does['unknown']}, which nurb can't pretend to be yet")
            return (self._pin.name in w.pressed) != (self.pull != "DOWN") if self._pin.name in w.job["buttons"] else self.pull == "UP"

        @value.setter
        def value(self, on):
            self._there()
            if not self._out:
                raise AttributeError("Cannot set value when direction is input.")
            self._on = bool(on)
            w.drive(self._pin, self._on)

    class PWMOut(Held):
        def __init__(self, pin, *, duty_cycle=0, frequency=500, variable_frequency=False):
            self._hold(pin)
            self._pin, self.frequency = pin, frequency
            self.duty_cycle = duty_cycle

        @property
        def duty_cycle(self):
            return self._duty

        @duty_cycle.setter
        def duty_cycle(self, duty):
            self._there()
            if not isinstance(duty, int) or not 0 <= duty <= 65535:
                raise ValueError("PWM duty_cycle must be between 0 and 65535 inclusive (16 bit resolution)")
            self._duty = duty
            w.drive(self._pin, duty / 65535)

    class AnalogIn(Held):
        reference_voltage = 3.3

        def __init__(self, pin):
            if isinstance(pin, Pin) and pin.name not in measures:
                raise ValueError("Pin does not have ADC capabilities")
            self._hold(pin)
            self._sensor = pin.does.get("water")
            if "unknown" in pin.does:
                cant(f"reads {pin.does['unknown']}, which nurb can't pretend to be yet")

        @property
        def value(self):
            w.t += OPERATION
            w.ops += 1
            if w.t >= w.next:
                w.pass_time(0)
            sensor = self._sensor
            if not self._pins:
                self._there()
            if sensor and w.wire and w.t < w.fresh:  # read fifty times in a row, most often
                w.n = n = (w.n + 1) & 4095
                volts = sensor["dry"] + (sensor["wet"] - sensor["dry"]) * (w.wet + w.noise[n])
            else:
                volts = w.water(sensor) if sensor else None
            if volts is None:  # nothing on it: 0 V where the board holds it there, and anything elsewhere
                w.n = (w.n + 1) & 4095
                volts = 0.0 if self._pins[0].does.get("held_low") else w.loose[w.n] * 3.3
            return 0 if volts <= 0 else 65535 if volts >= 3.3 else int(volts * 19859.09)

    class I2C(Held):
        def __init__(self, scl=None, sda=None, *, frequency=100000, timeout=255):
            if scl is None:  # the board's own, with nothing on it that the design says
                w.alive()
                self._pins, self._chips = (Pin("I2C", {}),), {int(a): job["chips"][str(a)] for a in pins.get(names.get("SDA"), {}).get("sda", ())}
            else:
                clock, data = scl.does.get("scl") if isinstance(scl, Pin) else None, sda.does.get("sda") if isinstance(sda, Pin) else None
                if clock is None and scl.does.get("sda") or data is None and sda.does.get("scl"):
                    raise ValueError("Invalid pins")
                self._hold(scl, sda)
                both = set(clock or ()) & set(data or ())
                self._chips = {int(a): chip for a, chip in job["chips"].items() if int(a) in both}
            self._held = {}
            self._asked, self._locked = None, False
            self._lines = max(0.1, 100000 / frequency) * 1e-3

        def try_lock(self):
            self._there()
            w.alive()
            w.pass_time(OPERATION)
            if self._locked:
                return False
            self._locked = True
            return True

        def unlock(self):
            self._there()
            self._locked = False

        def _ready(self):
            self._there()
            if not self._locked:
                raise RuntimeError("Function requires lock")

        def scan(self):
            self._ready()
            w.pass_time(0.02)
            if self._pins[0].name == "I2C" and job["own_cable"]:
                cant("looks for the sensors on the board itself")
            return sorted(self._chips) if w.wire else []

        def _chip(self, address):
            self._ready()
            w.alive()
            w.pass_time(self._lines)
            if self._pins[0].name == "I2C" and address not in self._chips and job["own_cable"]:
                cant("talks to a sensor on the board itself")
            if address not in self._chips or not w.wire and self._chips[address].keys() & {"water", "air"}:
                raise OSError(errno.ENODEV, "No such device")
            if not self._chips[address].keys() & {"water", "air", "beeper", "press", "distance", "shows"}:
                cant(f"talks to {self._chips[address]['name']}, which nurb can't pretend to be yet")
            return self._chips[address]

        def writeto(self, address, buffer, *, start=0, end=sys.maxsize):
            chip = self._chip(address)
            self._asked = said = bytes(buffer[start:end])
            if "press" in chip and len(said) == 2 and said[0] == 3 and w.job.get("room"):
                w.clicked = False
            if "beeper" in chip:
                self._held.update(zip(range(said[0], 256), said[1:]))
                if said == b"\x08\x01" and len(w.sounds) < 5000:
                    w.sounds.append([w.t, (self._held.get(6, 0) << 8 | self._held.get(7, 0)) / 1000])

        def readfrom_into(self, address, buffer, *, start=0, end=sys.maxsize):
            chip = self._chip(address)
            asked, room = self._asked, len(buffer[start:end])
            if "air" in chip:
                if asked not in (b"\x71", b"\xac\x33\x00"):
                    cant("asks a sensor something nurb can't answer for it")
                damp, warm = int(0.6 * 1048576), int((warmth(w.t) + 0.2 * w.noise[int(w.t) & 4095] + 50) / 200 * 1048576)
                said = bytes([0x18, damp >> 12, damp >> 4 & 255, (damp & 15) << 4 | warm >> 16, warm >> 8 & 255, warm & 255])
                crc = 0xFF
                for byte in said:
                    crc ^= byte
                    for _ in range(8):
                        crc = (crc << 1 ^ 0x31 if crc & 0x80 else crc << 1) & 0xFF
                said += bytes([crc])
            elif "distance" in chip:
                if (far := w.millimeters()) is None:
                    raise OSError(errno.ENODEV, "No such device")
                said = struct.pack(">H", min(far, 65535))
            elif "press" in chip and w.job.get("room") and asked == b"\x03":
                said = bytes([2 * w.clicked + 4 * bool(w.pressed)])
            elif chip.keys() & {"beeper", "press", "shows"}:
                said = b"\0" * room
            elif asked == b"\x0f\x10":  # the soil sensor's own words, from its maker's driver
                said = struct.pack(">H", int(min(max(w.water(chip["water"]), 0), 65535)))
            elif asked == b"\x00\x04":
                said = struct.pack(">I", int(21.5 * 65536))
            elif asked == b"\x00\x01":
                said = b"\x55"
            elif asked == b"\x00\x02":
                said = struct.pack(">I", 4026 << 16)
            else:
                cant("asks a sensor something nurb can't answer for it")
            said = said[:room].ljust(room, b"\xff")
            for n, byte in enumerate(said):
                buffer[start + n] = byte

        def writeto_then_readfrom(self, address, out_buffer, in_buffer, *, out_start=0, out_end=sys.maxsize, in_start=0, in_end=sys.maxsize):
            self.writeto(address, out_buffer, start=out_start, end=out_end)
            self.readfrom_into(address, in_buffer, start=in_start, end=in_end)

    class SPI(Quiet):
        def try_lock(self):
            w.alive()
            w.pass_time(1e-4)
            return True

    class Board(types.ModuleType):
        board_id = job["board"]

        def __getattr__(self, name):
            if name.startswith("__"):
                raise AttributeError(name)
            if name in ("I2C", "STEMMA_I2C") and "SDA" in names:
                return I2C
            if name == "SPI":
                return SPI
            if name == "DISPLAY":
                return screen
            if name in ("UART", "NEOPIXEL"):
                return Quiet
            if name not in names:
                raise AttributeError(f"'module' object has no attribute '{name}'")
            return Pin(names[name], pins.get(names[name], {}))

    screen = Screen()

    class Memory:
        """What stays when the power goes."""

        def __len__(self):
            return len(w.nvm)

        def __getitem__(self, at):
            return w.nvm[at] if isinstance(at, int) else bytearray(w.nvm[at])

        def __setitem__(self, at, said):
            w.alive()
            if not isinstance(at, int) and len(w.nvm[at]) != len(said):
                raise ValueError("Slice and value different lengths.")
            after = bytearray(w.nvm)
            after[at] = said
            where = range(len(w.nvm))[at if isinstance(at, slice) else slice(at, at + 1)]
            if not where:
                return
            # The Pico's erases nothing to write where nothing is. The CLUE's always erases the page, and only that one.
            adds = job["adds"] and all(w.nvm[n] == 255 for n in where)
            for page in range(where[0] // PAGE * PAGE, where[-1] + 1, PAGE):
                long, whole = ADDING if adds else SAVING, after[page:page + PAGE]
                if w.cut_when_saving is not None:
                    part, w.cut_when_saving = w.cut_when_saving, None
                    w.cut_in(long * part)
                # Whoever loses power now has lost what was erased, or has half of what was to be written.
                w.nvm[page:page + PAGE] = b"\xff" * PAGE
                if adds:
                    half = where[len(where) // 2]
                    w.nvm[page:page + PAGE] = whole[:half - page] + b"\xff" * (PAGE - half + page)
                w.pass_time(long)
                w.nvm[page:page + PAGE] = whole

    class Dog:
        def feed(self):
            w.alive()
            if w.dog_mode is not None:  # feeding one that isn't on does nothing
                w.dog = w.t + w.dog_timeout
                w._next()

        timeout = property(lambda self: w.dog_timeout)
        mode = property(lambda self: w.dog_mode)

        @timeout.setter
        def timeout(self, seconds):
            if not seconds * 1000 >= 1:
                raise ValueError("Invalid timeout")
            if job["dog_most"] and seconds > job["dog_most"]:
                raise ValueError(f"timeout must be <= {job['dog_most']}")
            if chip == "RAISE" and w.dog_mode == "RESET":
                raise RuntimeError("timeout cannot be changed once mode is set to RESET")
            w.dog_timeout = float(seconds)
            if w.dog_mode:
                self.feed()

        @mode.setter
        def mode(self, mode):
            w.alive()
            if mode == "RAISE" and chip == "RESET":
                raise NotImplementedError
            if mode is None and w.dog_mode == "RESET" and job["watchdog"] == "RAISE":
                raise RuntimeError("WatchDogTimer cannot be deinitialized once mode is set to RESET")
            if mode and w.dog_timeout <= 0:
                raise ValueError("Invalid timeout")
            w.dog_mode = mode
            w.dog = w.t + w.dog_timeout if mode else None
            w._next()

        def deinit(self):
            self.mode = None

    class Ears(Held):
        """A microphone in a quiet room, where somebody claps twice now and then."""

        def __init__(self, clock, data, *, sample_rate=16000, bit_depth=8, mono=True, oversample=64, startup_delay=0.11):
            self._hold(clock, data)
            self.rate = self.sample_rate = sample_rate

        def record(self, into, many):
            self._there()
            w.alive()
            began = w.fine()
            for n in range(many):
                now = w.t + n / self.rate
                loud = 9000 if any(at <= now < at + 0.08 for at in w.CLAPS) else 30
                into[n] = int(32768 + loud * chance.uniform(-1, 1))
            w.ours += w.fine() - began
            w.pass_time(many / self.rate)
            return many

    clock = {"set": 0.0}  # what its own clock is ahead of the seconds since the week began

    class Radio:
        enabled = True
        connected = property(lambda self: w.net.on())
        ipv4_address = property(lambda self: "192.168.1.7" if w.net.on() else None)

        def connect(self, ssid, password=b"", *, channel=0, bssid=b"", timeout=None):
            w.alive()
            if not 8 <= len(password) <= 64:
                raise ValueError("password length must be 8-64")
            most = timeout or 60
            if w.net.how == "net_password":
                w.pass_time(min(3, most))
                raise ConnectionError("Authentication failure")
            if not w.net.there():
                w.pass_time(min(4, most))
                raise ConnectionError("No network with that ssid")
            w.net.waits(4.9 if w.net.how == "net_slow" else 2, most)
            w.net.joined = True

        def stop_station(self):
            w.net.joined = False

        def start_station(self):
            pass

    class Socket:
        """A plain one, and the one with a certificate round it."""

        def __init__(self, wait=None, host=None):
            self.wait, self.host, self.said, self.rest = wait, host, b"", None

        def settimeout(self, seconds):
            self.wait = seconds

        def _slow(self, quick, slow):
            w.alive()
            if not w.net.on():
                w.net.waits(math.inf, 600 if self.wait is None else self.wait)
            w.net.waits(slow if w.net.how == "net_slow" else quick, 600 if self.wait is None else self.wait)

        def connect(self, address):
            if self.host is None:
                cant("goes online without a certificate, which nurb's own piece never does")
            # The line, the other side's certificate, and the last word about it: each may take as long as is waited.
            for _ in range(3):
                self._slow(0.3, 2.8)

        def send(self, data):
            self._slow(0.02, 0.5)
            self.said += bytes(data)
            return len(data)

        def recv_into(self, into):
            if self.rest is None:
                self.rest = page(self.host, self.said)
            if self.host == RELAY and w.net.how == "net_silent":
                w.net.waits(math.inf, 600 if self.wait is None else self.wait)
            self._slow(0.1, 2.5)
            some, self.rest = self.rest[:len(into)], self.rest[len(into):]
            into[:len(some)] = some
            return len(some)

        def close(self):
            w.alive()

    class Pool:
        def __init__(self, radio):
            pass

        def socket(self, *_):
            return Socket()

        def getaddrinfo(self, host, port, *_):
            w.alive()
            if not w.net.on():
                w.pass_time(14)  # two servers, and four times each
                raise OSError(-2, "Name or service not known")
            w.pass_time(6 if w.net.how == "net_slow" else 0.1)
            return [(0, 0, 0, "", ("10.0.0.1", port))]

    def page(host, said):
        """What the other side answers. The relay's own words, and a weather that is made up."""
        first = said.split(b"\r\n")[0].decode().split(" ")
        if host == RELAY:
            text = {"every": 3600, "phones": 1}
        elif host == "geocoding-api.open-meteo.com":
            text = {"results": [{"name": "Springfield", "latitude": 52.5, "longitude": 13.4, "country": "Germany", "country_code": "DE", "timezone": "Europe/Berlin"}]}
        elif host == "api.open-meteo.com":
            asked = dict(one.split("=", 1) for one in first[1].partition("?")[2].split("&") if "=" in one)
            day = int(w.t // DAY)
            made = lambda name, n: f"2027-01-{day + 4 + n // 24:02d}T{n % 24:02d}:00" if name == "time" else 3 if "code" in name else 1 if name == "is_day" else round(12.5 + 5 * math.sin((n - 9) / 24 * math.tau), 1)  # noqa: E731
            text = {"latitude": 52.5, "longitude": 13.4, "utc_offset_seconds": 0}
            hour = int(w.t % DAY // 3600)
            if "current" in asked:
                text["current"] = {name: made(name, hour) for name in ["time", *re.split("%2C|,", asked["current"])]}
            for every, many, step in (("hourly", 168, 1), ("daily", 7, 24)):
                if every in asked:
                    text[every] = {name: [made(name, n * step)[:10 if step > 1 else 16] if name == "time" else made(name, n * step) for n in range(many)] for name in ["time", *re.split("%2C|,", asked[every])]}
        else:
            cant(f"asks {host} something, and nurb doesn't know what that answers")
        text = json.dumps(text).encode()
        at = 24 * 3600 * 5 + w.t  # the first of January 2027 is a Friday, and the week begins on the fourth, a Monday
        now = f"{('Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu')[int(at // DAY - 2) % 7]}, {int(at // DAY) - 1:02d} Jan 2027 {int(at % DAY // 3600):02d}:{int(at % 3600 // 60):02d}:{int(at % 60):02d} GMT"
        return f"HTTP/1.1 200 OK\r\nDate: {now}\r\nContent-Type: application/json\r\nContent-Length: {len(text)}\r\n\r\n".encode() + text

    Moment = collections.namedtuple("struct_time", "tm_year tm_mon tm_mday tm_hour tm_min tm_sec tm_wday tm_yday tm_isdst")

    def moment(seconds):
        return Moment(*time.gmtime(seconds)[:9])

    class Clock:
        """It counts from the year 2000 until somebody sets it, and it forgets that when the power goes."""

        @property
        def datetime(self):
            return moment(int(w.t - w.booted + clock["set"]) + 946684800)

        @datetime.setter
        def datetime(self, now):
            clock["set"] = calendar.timegm((*tuple(now)[:6], 0, 0, 0)) - 946684800 - (w.t - w.booted)

    def restart():
        w.die(Restart())

    def module(name, **held):
        made = Module(name)
        made.__dict__.update(held)
        return made

    class Module(types.ModuleType):
        def __getattr__(self, name):
            if name.startswith("__"):
                raise AttributeError(name)
            cant(f"uses {self.__name__}.{name}, which the pretend board hasn't got")

    class Silent(types.ModuleType):
        def __getattr__(self, name):
            if name.startswith("__"):
                raise AttributeError(name)
            return Screen if name == "BusDisplay" else Quiet

    enum = lambda *names: types.SimpleNamespace(**{name: name for name in names})  # noqa: E731
    chance = random.Random(7)
    return {
        "time": module("time", sleep=sleep, monotonic=monotonic, monotonic_ns=lambda: int(exact() * 1e9), time=lambda: int(exact() + clock["set"]) + 946684800,
                       **({"struct_time": lambda parts: Moment(*parts), "mktime": lambda parts: calendar.timegm((*tuple(parts)[:6], 0, 0, 0)), "localtime": lambda secs=None: Clock().datetime if secs is None else moment(secs)} if online else {})),
        # Only a thing that goes online has these: a week without its cases for the network would say nothing about them.
        **({"rtc": module("rtc", RTC=Clock), "wifi": module("wifi", radio=Radio()), "socketpool": module("socketpool", SocketPool=Pool),
            "ssl": module("ssl", create_default_context=lambda: types.SimpleNamespace(wrap_socket=lambda plain, server_hostname=None: Socket(plain.wait, server_hostname)))} if online else {}),
        **({"audiobusio": module("audiobusio", PDMIn=Ears)} if job.get("room") else {}),
        "board": Board("board"),
        "digitalio": module("digitalio", DigitalInOut=DigitalInOut, Direction=enum("INPUT", "OUTPUT"), Pull=enum("UP", "DOWN"), DriveMode=enum("PUSH_PULL", "OPEN_DRAIN")),
        "analogio": module("analogio", AnalogIn=AnalogIn),
        "pwmio": module("pwmio", PWMOut=PWMOut),
        "busio": module("busio", I2C=I2C, SPI=SPI),
        "microcontroller": module(
            "microcontroller", nvm=Memory(), watchdog=Dog(), reset=restart, delay_us=lambda us: sleep(us / 1e6),
            cpu=types.SimpleNamespace(temperature=24.0, frequency=64_000_000, uid=b"nurbnurb", voltage=3.3, reset_reason=None)),
        "watchdog": module("watchdog", WatchDogMode=enum("RAISE", "RESET"), WatchDogTimeout=WatchDogTimeout),
        "supervisor": module("supervisor", ticks_ms=lambda: int(exact() * 1000 + 2**29 - 65536) % 2**29, reload=restart, runtime=types.SimpleNamespace(autoreload=True, usb_connected=job["case"] == "cable", serial_connected=job["case"] == "cable")),
        "gc": module("gc", collect=lambda: None, mem_free=lambda: 100_000, mem_alloc=lambda: 50_000, enable=lambda: None, disable=lambda: None),
        "terminalio": module("terminalio", FONT=Font()),
        "random": module("random", **{name: getattr(chance, name) for name in ("random", "randint", "uniform", "choice", "randrange", "getrandbits", "seed")}),
        "collections": module("collections", namedtuple=collections.namedtuple, OrderedDict=collections.OrderedDict, deque=collections.deque),
        "math": math, "struct": struct, "json": module("json", loads=json.loads, dumps=json.dumps), "array": module("array", array=array.array),
        "binascii": module("binascii", hexlify=binascii.hexlify, unhexlify=binascii.unhexlify, crc32=binascii.crc32),
        # Nobody else is near: what comes through the air may not decide about a motor, so this has to be enough.
        "_bleio": module("_bleio", adapter=types.SimpleNamespace(enabled=False, start_scan=lambda *_, **__: (), stop_scan=lambda: None, start_advertising=lambda *_, **__: None, stop_advertising=lambda: None)),
        "errno": errno, "re": module("re", compile=re.compile, match=re.match, search=re.search, sub=re.sub),
        "traceback": module("traceback", print_exception=lambda *_, **__: None),
        **{name: Silent(name) for name in ("displayio", "vectorio", "fourwire", "busdisplay", "i2cdisplaybus", "bitmaptools", "fontio", "neopixel_write", "paralleldisplaybus")},
    }


RELAY = "relay.nurb.app"
HIDDEN = {"open", "input", "breakpoint", "help", "exit", "quit", "copyright", "credits", "license", "compile", "eval", "exec", "__import__", "__loader__", "__spec__"}


def start(w):
    """Switch the board on and run the program until it ends, one way or another."""
    import builtins

    files, there = w.job["files"], board_modules(w)

    def bring(name, held=None, _local=None, wanted=(), level=0):
        w.alive()
        if level or "." in name or name not in there and name not in files:
            cant(f"uses {name}, which the pretend board hasn't got")
        if name not in there:
            made = there[name] = types.ModuleType(name)
            made.__dict__["__builtins__"] = given
            exec(compile(files[name], f"{name}.py", "exec"), made.__dict__)
        return there[name]

    def missing(name):
        def gone(*_, **__):
            cant(f"uses {name}(), which the pretend board hasn't got")
        return gone

    def say(*said, **__):
        w.alive()
        w.pass_time(1e-3 + 1e-5 * sum(len(str(one)) for one in said))

    given = {name: held for name, held in vars(builtins).items() if name not in HIDDEN}
    given.update({name: missing(name) for name in ("open", "eval", "exec", "input")}, __import__=bring, print=say)
    bring(w.job["main"])


def hangs(w, thread):
    """Beside the program: one that touches nothing any more is stuck, and on a real board only its watchdog or the power helps."""
    seen, since = None, time.process_time()
    while True:
        time.sleep(0.5)
        now = w.t, w.ops
        if now != seen:
            seen, since = now, time.process_time()
        elif time.process_time() - since > STUCK:
            since = time.process_time()
            if w.dead or w.hung:  # it doesn't let go either
                w.hung = True
                w.t = w.end
                answer(w, "hang")
            w.hung = True
            w.errors.append([w.t, "hang", ""])
            why = None
            try:
                w.pass_time(math.inf)  # until something on the outside stops it, in the order things happen
            except (_End, WatchDogTimeout) as exc:
                why = type(exc)
            ctypes.pythonapi.PyThreadState_SetAsyncExc(ctypes.c_ulong(thread), ctypes.py_object(why or Over))


def where(exc):
    """The line of the program it stopped at."""
    line, trace = "", exc.__traceback__
    while trace:
        name = trace.tb_frame.f_code.co_filename
        if not os.path.isabs(name) and name.endswith(".py"):
            line = f"{name} line {trace.tb_lineno}"
        trace = trace.tb_next
    return line


def live(w):
    """The whole week, through every restart. Says how it ended."""
    while True:
        failed = False
        try:
            start(w)
            w.errors.append([w.t, "ended", ""])
        except _End:
            pass
        except SystemExit:
            w.errors.append([w.t, "ended", ""])
        except BaseException as exc:
            failed = True
            if w.dead is None:
                w.errors.append([w.t, "error", f"{type(exc).__name__}: {str(exc)[:200]} ({where(exc)})"])
        if w.dead is None:
            # It stopped, so its pins let go, and nothing happens until somebody pulls the plug. Only a watchdog
            # that restarts the board stays on after an error.
            w.still()
            if not (failed and w.dog_mode == "RESET"):
                w.dog = w.dog_mode = None
            w._next()
            try:
                w.pass_time(math.inf)
            except _End:
                pass
        over, w.dead = isinstance(w.dead, Over), None
        w.t = min(w.t, w.end)
        w.still()
        if w.invalid:
            return "cant", w.invalid
        if over or w.t >= w.end:
            return "over", ""
        w.restarts += 1
        w.dog = w.dog_mode = None
        w.dog_timeout, w.hung = 0.0, False
        w._next()
        while True:
            try:
                w.pass_time(2.0)  # until the program runs again
                break
            except Over:
                w.dead = None
                return "over", ""
            except _End:  # it flickers
                w.dead = None
                w._next()
        w.booted = w.t
        w.boots.append(w.t)


def answer(w, how, why=""):
    """The one line that goes back, and the end of this process."""
    for motor in w.motors.values():
        if motor["on"]:
            w.hung = True  # what it thought is of no matter here
            w._turn(motor, False)
    said = {
        **({"room": w.told()} if w.job.get("room") else {}), "case": w.job["case"], "ended": "cant" if w.invalid else how, "why": (w.invalid or why)[:300], "days": min(w.t, w.end) / DAY, "restarts": w.restarts,
        "motors": {name: [[round(at, 4), round(long, 4)] for at, long in motor["runs"][:MOST_RUNS]] for name, motor in w.motors.items()},
        "stops": [[round(at), kind, text[:300]] for at, kind, text in w.errors[:20]], "soil": w.level[:200], "sounds": [[round(at, 1), round(long, 2)] for at, long in w.sounds],
    }
    said = json.dumps(said).encode() + b"\n"
    while said:
        said = said[os.write(OUT, said):]
    os._exit(0)


def limits():
    """What the system itself holds this process to. Raises when it doesn't take them."""
    try:
        import resource
    except ImportError:  # Windows, where nurb's own side sets them: see weeks._job
        return
    most = {"RLIMIT_CPU": CPU, "RLIMIT_CORE": 0, "RLIMIT_FSIZE": 0, "RLIMIT_NOFILE": 3}
    if sys.platform == "linux":
        # The threads below are there already, and there will be no other, nor any process.
        most.update(RLIMIT_AS=1 << 29, RLIMIT_NPROC=1)
    for what, limit in most.items():
        resource.setrlimit(getattr(resource, what), (limit, limit))


def lifeline():
    """nurb holds the other end. When it is gone, so is this."""
    try:
        while os.read(0, 4096):
            pass
    except OSError:
        pass
    os._exit(1)


OUT = 1


def main():
    spec = importlib.util.spec_from_file_location("sandbox", pathlib.Path(__file__).with_name("sandbox.py"))
    walls = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(walls)
    said = b""
    while not said.endswith(b"\n"):
        piece = os.read(0, 65536)
        if not piece:
            return
        said += piece
    job = json.loads(said)
    global WORLD
    WORLD = w = (Room if job.get("room") else World)(job)
    # Everything that is needed later is loaded here, because behind the walls no file can be opened.
    json.dumps([0.5, "\u00e9"]), re.compile("a"), "a".encode("idna"), traceback.format_exc()
    go = threading.Event()
    threading.Thread(target=lifeline, daemon=True).start()
    threading.Thread(target=lambda main: go.wait() and hangs(w, main), args=(threading.get_ident(),), daemon=True).start()
    walls.confine_alone()
    limits()
    sys.setrecursionlimit(400)  # a board has room for fewer
    go.set()
    answer(w, *live(w))


if __name__ == "__main__":
    main()
