"""Runs nurb's tag and finder programs against each other on several pretend boards, in ordinary Python and in CircuitPython's interpreter.

It isn't a test itself: test_ready_nearby.py starts it with `<interpreter> nearby_on_a_board.py <folder of the ready pieces> <case>`.
The air between them loses a part of what is sent. Its radio has the limits that CircuitPython 11.0.1's own source has for an nRF52840 and an
ESP32: one thing at a time, messages of 31 bytes, and a list that waits for ever when it is asked while the radio still listens.
"""
import sys

READY, CASE = sys.argv[1:3]
real = dict(sys.modules)


class Module:
    def __init__(self, **has):
        for key in has:
            setattr(self, key, has[key])


class Chance:
    """The same each time, in both languages."""
    now = 12345

    def under(self, part):
        self.now = (self.now * 1103515245 + 12345) % 2147483648
        return self.now / 2147483648 < part


chance, LOST = Chance(), 0.5 if CASE == "noisy" else 0.1


class BluetoothError(Exception):
    pass


class Entry:
    def __init__(self, data):
        self.advertisement_bytes = data


class Results:
    def __init__(self, prefixes, room):
        assert prefixes[0] == len(prefixes) - 1
        self.wanted, self.room, self.done, self.held = prefixes[1:], room, False, []

    def __iter__(self):
        return self

    def __next__(self):
        assert self.done, "the program would wait here until somebody speaks"
        if not self.held:
            raise StopIteration
        return Entry(self.held.pop(0))


class Radio:
    enabled = False

    def __init__(self, board):
        self.board, self.results, self.since, self.says, self.sent = board, None, 0, None, []

    def start_scan(self, prefixes=b"", *, buffer_size=512, extended=False, timeout=None, interval=0.1, window=0.1, minimum_rssi=-80, active=True):
        if self.board.deaf:
            raise BluetoothError("Unknown system firmware error")
        assert self.enabled and isinstance(prefixes, bytes) and window <= interval
        if self.results is not None:
            raise BluetoothError("Scan already in progress. Stop with stop_scan.")
        if self.says:
            raise BluetoothError("busy")
        self.results, self.since = Results(prefixes, buffer_size), self.board.clock
        return self.results

    def stop_scan(self):
        if self.results is None:
            return
        for other in boards:
            if other is not self.board and other.on:
                for data in other.radio.between(self.since, self.board.clock):
                    size = 19 + len(data)
                    if data[1:1 + len(self.results.wanted)] == self.results.wanted and size <= self.results.room and not chance.under(LOST):
                        self.results.room -= size
                        self.results.held.append(data)
        self.results.done, self.results = True, None

    def start_advertising(self, data, *, scan_response=None, connectable=True, anonymous=False, timeout=0, interval=0.1, tx_power=0, directed_to=None):
        assert 0.02 < interval <= 10.24 and len(data) <= 31 and data[0] == len(data) - 1 and not connectable
        if self.says:
            raise BluetoothError("Already advertising.")
        assert self.results is None, "one thing at a time"
        self.says = bytes(data), self.board.clock, int(interval * 1000)

    def stop_advertising(self):
        if self.says:
            self.sent = self.sent[-20:] + [self.says + (self.board.clock,)]
        self.says = None

    def between(self, since, until):
        """What was in the air in that time."""
        out = []
        for data, began, every, ended in self.sent + ([self.says + (self.board.clock,)] if self.says else []):
            at = began
            while at < ended:
                if since <= at < until:
                    out.append(data)
                at += every
        return out


class Board:
    """One program on a board of its own: what comes before its loop runs once, and then the loop one round at a time."""

    def __init__(self, program, uid, at=0):
        self.program, self.uid, self.clock, self.on, self.deaf = program, uid, at, True, False
        self.nvm, self.turned, self.press, self.shows, self.light, self.lines = bytearray(b"\xff" * 4096), 0, False, None, None, []
        self.start()

    def start(self):
        self.radio, self.booted = Radio(self), self.clock
        light = self.light = Module(value=None)

        def sleep(seconds):
            self.clock += int(seconds * 1000)

        def pressed():
            was, self.press = self.press, False
            return was

        def show(*lines):
            assert all([len(line) <= 21 for line in lines])
            self.shows = lines
            return True

        light.switch_to_output = lambda value=False: setattr(light, "value", value)
        self.modules = {
            "time": Module(sleep=sleep, monotonic_ns=lambda: (self.clock - self.booted) * 1000000), "_bleio": Module(adapter=self.radio, BluetoothError=BluetoothError),
            "microcontroller": Module(cpu=Module(uid=self.uid), nvm=self.nvm), "digitalio": Module(DigitalInOut=lambda pin: light), "wiring": Module(LIGHT="light"),
            "knob": Module(clicks=lambda: self.turned, pressed=pressed), "screen": Module(show=show),
        }
        names = self.names = {"__name__": self.program, "print": lambda *words: self.lines.append(" ".join([str(word) for word in words]))}
        self.swap()
        nearby = type(sys)("nearby") if sys.implementation.name == "cpython" else Module()
        whole = {"__name__": "nearby"}
        exec(read("nearby"), whole)
        for name in ("own_name", "join", "say", "heard", "others", "step"):
            setattr(nearby, name, whole[name])
        self.modules["nearby"] = sys.modules["nearby"] = nearby
        before, loop = read(self.program).split("\nwhile True:\n")
        exec(before, names)
        self.loop = compile("\n".join([line[4:] for line in loop.split("\n")]), self.program, "exec")

    def swap(self):
        for name in self.modules:
            sys.modules[name] = self.modules[name]

    def round(self):
        self.swap()
        was = self.clock
        exec(self.loop, self.names)
        assert was < self.clock <= was + 100, "a round takes too long"


def read(name):
    with open(READY + "/" + name + "/" + name + ".py") as f:
        return f.read()


def run(seconds):
    """Whoever is furthest behind goes next. Gives back which lights were on in that time."""
    end, lit = max([board.clock for board in boards]) + int(seconds * 1000), []
    while True:
        here = [board for board in boards if board.on]
        board = min(here, key=lambda one: one.clock)
        if board.clock >= end:
            return lit
        board.round()
        if board.light.value and board not in lit:
            lit.append(board)


def tag(n):
    return Board("tag", bytes((7, 7, 7, 1, 2, n)), at=n * 137 % 1000)


boards = []


def finds():
    box, one, two = Board("finder", b"box000"), tag(1), tag(2)
    boards.extend([box, one, two])
    assert run(1) == []
    assert run(8) == [] and "tags=2" in box.lines[-1] or run(4) == [] and "tags=2" in box.lines[-1], box.lines
    for turns in (0, 1, 1, 1):
        box.turned += turns
        box.press = True
        lit = run(5)
        number = int(box.shows[0])
        which = [b for b in (one, two) if bytes(box.nvm[2 + 6 * (number - 1):8 + 6 * (number - 1)]).decode() == "".join(["%02x" % x for x in b.uid[-3:]])]
        assert lit == which and box.shows[1] == "blinks", (lit, which, box.shows)
        box.press = True                        # and off again
        run(3)
        assert run(5) == [] and box.shows[1] == "press me", box.shows
    box.press = True
    run(40)
    assert run(5) == [], "it ends by itself"


def noisy():
    finds()


def many():
    box = Board("finder", b"box000")
    some = [tag(n) for n in range(1, 31)]
    boards.extend([box] + some)
    run(15)
    assert box.nvm[1] == 30, box.nvm[1]
    box.turned, box.press = 11, True
    lit = run(6)
    assert len(lit) == 1 and box.shows == ("12", "blinks"), (len(lit), box.shows)


def silent_tag():
    box, one = Board("finder", b"box000"), tag(1)
    boards.extend([box, one])
    run(8)
    one.on = False                              # its battery is empty
    run(8)
    box.press = True
    run(10)
    assert box.shows == ("1", "no answer"), box.shows
    assert "state=no_answer" in run(10) or "no_answer" in box.lines[-1], box.lines[-1]


def box_off():
    box, one = Board("finder", b"box000"), tag(1)
    boards.extend([box, one])
    run(8)
    box.press = True
    assert run(5) == [one]
    box.on = False                              # somebody pulls its plug while the light blinks
    run(8)
    one.light.value = False
    assert run(20) == [] and "no_box" in one.lines[-1], one.lines
    box.on, box.clock = True, one.clock
    box.start()                                 # and its number is still there
    run(12)
    assert box.nvm[1] == 1 and "tags=1" in box.lines[-1]
    box.press = True
    assert run(5) == [one]


def radio_trouble():
    box, one = Board("finder", b"box000"), tag(1)
    boards.extend([box, one])
    run(8)
    one.deaf = True
    run(10)
    one.deaf = False
    run(3)
    box.press = True
    assert run(6) == [one]


def other_group():
    box, one = Board("finder", b"box000"), tag(1)
    boards.extend([box, one])
    one.names["nearby"].join("neighbors", "t010201")
    run(10)
    assert box.nvm[1] == 255, "somebody else's tag is none of ours"


globals()[CASE]()
print("good")
