"""Runs a board's program in CircuitPython's own interpreter, against pretend hardware and a fast clock.

It isn't a test and isn't run by Python: test_plants_in_circuitpython.py starts it with
`micropython on_a_board.py <folder of the program> <the job as JSON> <file with the board's memory>`.
Unlike week_run.py, which asks whether a program does something harmful in a week, this asks whether CircuitPython
can run it at all. So it has only the names, the arguments and the limits that CircuitPython 11.0.1 has.
"""
import json
import sys

FOLDER, JOB, KEPT = sys.argv[1], json.loads(open(sys.argv[2]).read()), sys.argv[3]
CLUE = JOB["board"] == "clue_nrf52840_express"
PAGE = 4096


class End(BaseException):
    pass


# The clock is a whole number of microseconds, because this interpreter counts as coarsely as a board does.
clock, up, last = [0], int(JOB.get("up", 0)) * 1000000, int(JOB["seconds"] * 1000000)
runs, saves, dog = [], [], {"mode": None, "timeout": None, "fed": 0}
gained = [0.0]


def later(us):
    clock[0] += us
    if clock[0] > last:
        raise End("over")
    if dog["mode"] and clock[0] - dog["fed"] > dog["timeout"] * 1000000:
        if dog["mode"] == "RESET":
            raise End("watchdog")
        dog["mode"] = None
        raise WatchDogTimeout()


def feels():
    """From 0, in the air, to 1, in water. None with a loose wire."""
    now = None
    for at, what in JOB["feels"]:
        if clock[0] >= at * 1000000:
            now = what
    return now if now is None or now in (0, 1) else min(1, now + gained[0])


def pressed(name):
    return any(name in names and at * 1000000 <= clock[0] < (at + long) * 1000000 for at, long, names in JOB["presses"])


class Module:
    def __init__(self, name, **has):
        for key in has:
            setattr(self, key, has[key])
        sys.modules[name] = self


# ---------------------------------------------------------------- pins

CLUE_NAMES = {"BUTTON_A": "P5", "BUTTON_B": "P11", "D0": "P0", "D1": "P1", "D2": "P2", "A2": "P0", "A3": "P1", "A4": "P2"}
taken = set()


class Pin:
    def __init__(self, name):
        self.name = name
        self.number = int(name[2 if name[0] == "G" else 1:])


class Holds:
    def hold(self, *pins):
        for pin in pins:
            if not isinstance(pin, Pin):
                raise TypeError("not a pin: %r" % (pin,))
            if pin.name in taken:
                raise ValueError(pin.name + " in use")
        self.pins = pins
        taken.update([pin.name for pin in pins])

    def deinit(self):
        for pin in self.pins:
            taken.discard(pin.name)
        self.pins = ()


class PWMOut(Holds):
    def __init__(self, pin, *, duty_cycle=0, frequency=500, variable_frequency=False):
        self.hold(pin)
        self.duty, self.since = 0, 0
        self.duty_cycle = duty_cycle

    def _set(self, duty):
        if not isinstance(duty, int):
            raise TypeError("can't convert to int")
        if not 0 <= duty <= 65535:
            raise ValueError("duty_cycle must be 0-65535")
        if duty and not self.duty:
            self.since = clock[0]
        if self.duty and not duty:
            runs.append([self.since / 1000000, (clock[0] - self.since) / 1000000])
            gained[0] += (clock[0] - self.since) / 1000000 * JOB.get("wetter", 0.0)
        self.duty = duty

    duty_cycle = property(lambda self: self.duty, _set)


class AnalogIn(Holds):
    reference_voltage = 3.3

    def __init__(self, pin):
        if pin.name not in (("P0", "P1", "P2", "P3", "P4", "P10", "P12", "P16") if CLUE else ("GP26", "GP27", "GP28")):
            raise ValueError("Invalid pin")
        self.hold(pin)

    @property
    def value(self):
        later(20)
        wet = feels()
        air, water = JOB.get("volts", (2.4, 1.1))       # dry soil gives more
        return 300 if wet is None else int((air + (water - air) * wet) / 3.3 * 65535)


class DigitalInOut(Holds):
    def __init__(self, pin):
        self.hold(pin)
        self.pin, self.pull = pin, None

    def switch_to_input(self, pull=None):
        self.pull = pull

    @property
    def value(self):
        later(20)
        if self.pull != "UP":
            raise ValueError("a button without a pull-up floats")
        return not pressed(self.pin.name)


# ---------------------------------------------------------------- the Pico's sensor and screen


class I2C(Holds):
    def __init__(self, scl, sda, *, frequency=100000, timeout=255):
        if sda.number % 2 or scl.number % 2 != 1 or sda.number // 2 % 2 != scl.number // 2 % 2:
            raise ValueError("Invalid pins")
        if feels() is None:
            raise RuntimeError("No pull up found on SDA or SCL; check your wiring")
        self.hold(scl, sda)
        self.locked, self.asked = False, None

    def try_lock(self):
        got, self.locked = not self.locked, True
        return got

    def unlock(self):
        self.locked = False

    def there(self, address):
        if not self.locked:
            raise RuntimeError("Function requires lock")
        later(300)
        if address != 0x36 or feels() is None:
            raise OSError(19)

    def writeto(self, address, buffer, *, start=0, end=sys.maxsize):
        self.there(address)
        self.asked = bytes(buffer), clock[0]

    def readfrom_into(self, address, buffer, *, start=0, end=sys.maxsize):
        self.there(address)
        what, at = self.asked
        ready = what == b"\x0f\x10" and clock[0] - at >= 5000
        said = int(330 + 680 * feels()) if ready else 65535
        buffer[0], buffer[1] = said >> 8, said & 255


class SPI(Holds):
    def __init__(self, clock, MOSI=None, MISO=None, half_duplex=False):
        if clock.number % 4 != 2 or MOSI.number % 4 != 3 or clock.number // 8 % 2 != MOSI.number // 8 % 2:
            raise ValueError("Invalid pins")
        self.hold(clock, MOSI)


class FourWire(Holds):
    def __init__(self, spi_bus, *, command=None, chip_select=None, reset=None, baudrate=24000000, polarity=0, phase=0):
        if not isinstance(spi_bus, SPI):
            raise TypeError("spi_bus")
        self.hold(command, chip_select, reset)


class Screen:
    group, rotation = None, 90

    def _show(self, group):
        if not isinstance(group, Group):
            raise TypeError("root_group must be a Group")
        self.group = group
        shown[0] += 1

    root_group = property(lambda self: self.group, _show)


class BusDisplay(Screen, Holds):
    def __init__(self, display_bus, init_sequence, *, width, height, colstart=0, rowstart=0, rotation=0, backlight_pin=None):
        at = 0
        while at < len(init_sequence):
            waits, many = init_sequence[at + 1] & 128, init_sequence[at + 1] & 127
            at += 2 + many + (1 if waits else 0)
        if at != len(init_sequence) or not isinstance(display_bus, FourWire):
            raise ValueError("Init sequence is malformed")
        self.hold(backlight_pin)


# ---------------------------------------------------------------- what is drawn

shown = [0]


class Palette:
    def __init__(self, color_count, *, dither=False):
        self.colors = [0] * color_count

    def __setitem__(self, index, value):
        if not isinstance(value, int) or not 0 <= value <= 0xFFFFFF:
            raise ValueError("color must be between 0x000000 and 0xffffff")
        self.colors[index] = value


class Group:
    def __init__(self, *, scale=1, x=0, y=0):
        if not (isinstance(scale, int) and isinstance(x, int) and isinstance(y, int)):
            raise TypeError("can't convert float to int")
        self.items, self.inside = [], False

    def append(self, layer):
        if not isinstance(layer, (Group, TileGrid, Shape)):
            raise ValueError("Layer must be a Group or TileGrid subclass")
        if layer.inside:
            raise ValueError("Layer already in a group")
        layer.inside = True
        self.items.append(layer)


class TileGrid:
    def __init__(self, bitmap, *, pixel_shader, width=1, height=1, tile_width=None, tile_height=None, default_tile=0, x=0, y=0):
        if bitmap is not FONT.bitmap or not isinstance(pixel_shader, Palette):
            raise TypeError("unsupported bitmap or pixel_shader")
        self.pixel_shader, self.tiles, self.inside = pixel_shader, width * height, False

    def __setitem__(self, index, tile):
        if not 0 <= index < self.tiles or not 0 <= tile < 256:
            raise ValueError("Tile index out of bounds")


class Shape:
    def _made(self, pixel_shader, *numbers):
        if not isinstance(pixel_shader, Palette) or not all(isinstance(n, int) for n in numbers):
            raise TypeError("a shape takes a palette and whole numbers")
        self.inside = False


class Circle(Shape):
    def __init__(self, *, pixel_shader, radius, x, y, color_index=0):
        self._made(pixel_shader, radius, x, y)


class Rectangle(Shape):
    def __init__(self, *, pixel_shader, width, height, x, y, color_index=0):
        self._made(pixel_shader, width, height, x, y)


class Glyph:
    def __init__(self, tile):
        self.tile_index = tile


class FONT:
    bitmap = object()

    @staticmethod
    def get_bounding_box():
        return (6, 14)

    @staticmethod
    def get_glyph(codepoint):
        return Glyph(codepoint - 32) if 32 <= codepoint < 127 else None


# ---------------------------------------------------------------- the chip


class Memory:
    """As ports/nordic and ports/raspberrypi save: a page is erased and written whole, except that the Pico only adds where
    nothing was written since. The power can go in the middle of it."""

    def __init__(self):
        try:
            with open(KEPT, "rb") as f:
                self.held = bytearray(f.read())
        except OSError:
            self.held = bytearray(b"\xff" * (PAGE * 2 if CLUE else PAGE))

    def __len__(self):
        return len(self.held)

    def __getitem__(self, at):
        return bytearray(self.held[at]) if isinstance(at, slice) else self.held[at]

    def __setitem__(self, at, said):
        if not isinstance(at, slice):
            at, said = slice(at, at + 1), bytes([said])
        if not isinstance(said, (bytes, bytearray)):
            raise NotImplementedError("array/bytes required on right side")
        start, stop = at.start or 0, min(len(self.held) if at.stop is None else at.stop, len(self.held))
        if stop - start != len(said):
            raise ValueError("Slice and value different lengths.")
        adds = not CLUE and self.held[start:stop] == b"\xff" * len(said)
        later(2000 if adds else 85000)
        saves.append("added" if adds else "erased")
        cut = JOB.get("cut")
        whole = cut is None or cut[0] != len(saves)
        after = bytearray(self.held)
        after[start:stop] = said
        if not whole:
            # As far as it came: of what is added, or of the page that was erased first. Pages are written from the front.
            page = start // PAGE * PAGE
            till = start + int(len(said) * cut[1])
            blank = stop if adds else page + PAGE
            after[till:blank] = b"\xff" * (blank - till)
        self.held = after
        if not whole:
            raise End("power")


class WatchDogTimeout(Exception):
    pass


class Dog:
    def _timeout(self, seconds):
        if seconds <= 0 or not CLUE and seconds > 8:
            raise ValueError("timeout duration exceeded the maximum supported value")
        dog["timeout"] = seconds

    def _mode(self, mode):
        if mode == "RAISE" and not CLUE:
            raise NotImplementedError("RAISE mode is not implemented")
        if dog["timeout"] is None:
            raise ValueError("WatchDogTimer.timeout must be greater than 0")
        dog["mode"], dog["fed"] = mode, clock[0]

    timeout = property(lambda self: dog["timeout"], _timeout)
    mode = property(lambda self: dog["mode"], _mode)

    def feed(self):
        if dog["mode"] is None:
            raise ValueError("WatchDogTimer is not currently running")
        dog["fed"] = clock[0]


def reset():
    raise End("reset")


def sleep(seconds):
    if seconds < 0:
        raise ValueError("sleep length must be non-negative")
    later(int(seconds * 1000000))


def monotonic():
    """Milliseconds in a number that has 22 bits for them, so after days it moves in steps."""
    later(20)
    now, lost = (up + clock[0]) // 1000, 0
    while now >> lost >= 1 << 22:
        lost += 1
    return (now >> lost << lost) / 1000


class Names:
    pass


memory = Memory()
Module("time", sleep=sleep, monotonic=monotonic)
board = {"P%d" % n: Pin("P%d" % n) for n in range(21)} if CLUE else {"GP%d" % n: Pin("GP%d" % n) for n in range(29)}
if CLUE:
    board.update({name: board[CLUE_NAMES[name]] for name in CLUE_NAMES})
    board["DISPLAY"] = Screen()
Module("analogio", AnalogIn=AnalogIn)
Module("board", board_id=JOB["board"], **board)
pull, mode = Names(), Names()
pull.UP, pull.DOWN, mode.RAISE, mode.RESET = "UP", "DOWN", "RAISE", "RESET"
Module("digitalio", DigitalInOut=DigitalInOut, Pull=pull)
Module("pwmio", PWMOut=PWMOut)
Module("busio", I2C=I2C, SPI=SPI)
Module("fourwire", FourWire=FourWire)
Module("busdisplay", BusDisplay=BusDisplay)
Module("displayio", Palette=Palette, Group=Group, TileGrid=TileGrid, release_displays=lambda: None)
Module("vectorio", Circle=Circle, Rectangle=Rectangle)
Module("terminalio", FONT=FONT)
Module("watchdog", WatchDogMode=mode, WatchDogTimeout=WatchDogTimeout)
Module("microcontroller", nvm=memory, watchdog=Dog(), reset=reset)

sys.path.insert(0, FOLDER)
try:
    __import__(JOB["entry"])
    ended = "came to its end"
except End as end:
    ended = end.args[0]
with open(KEPT, "wb") as f:
    f.write(memory.held)
print(json.dumps({"ended": ended, "at": clock[0] // 1000000, "runs": runs, "saves": saves, "screens": shown[0]}))
