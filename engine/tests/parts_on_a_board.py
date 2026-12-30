"""Tries one of nurb's ready program pieces against a pretend part, in ordinary Python and in CircuitPython's interpreter.

It isn't a test itself: test_ready_parts.py starts it with `<interpreter> parts_on_a_board.py <folder of the piece> <piece> <board>`.
Each part answers as its data sheet or its maker's own library says, also when it was just plugged in, and only at its own
number. So a wrong register, a forgotten wait or a loose plug shows here. It ends with "good", or with the error.
"""
import sys

FOLDER, PIECE, BOARD = sys.argv[1:4]
CLUE = BOARD.startswith("clue")


class Module:
    def __init__(self, name, **has):
        for key in has:
            setattr(self, key, has[key])
        sys.modules[name] = self


# ---------------------------------------------------------------- the clock

clock = [0.0]


def sleep(seconds):
    assert seconds >= 0
    clock[0] += seconds


Module("time", sleep=sleep, monotonic=lambda: clock[0])


# ---------------------------------------------------------------- pins

taken = set()


class Pin:
    def __init__(self, name):
        self.name, self.low = name, False


class Holds:
    def hold(self, *pins):
        for pin in pins:
            if pin.name in taken:
                raise ValueError(pin.name + " in use")
            taken.add(pin.name)


class DigitalInOut(Holds):
    made = {}

    def __init__(self, pin):
        self.hold(pin)
        self.pin, self.out, self.pull = pin, False, None
        self.made[pin.name] = self

    def switch_to_input(self, pull=None):
        self.pull, self.out = pull, False

    def switch_to_output(self, value=False):
        self.out, self.set = True, value

    def _get(self):
        if self.out:
            return self.set
        assert self.pull == "UP", "nothing holds this pin up"
        return not self.pin.low

    def _put(self, value):
        assert self.out, "an input can't be set"
        self.set = value

    value = property(_get, _put)


class PWMOut(Holds):
    made = {}

    def __init__(self, pin, *, duty_cycle=0, frequency=500, variable_frequency=False):
        self.hold(pin)
        self.duty_cycles, self.hertz, self.may = [duty_cycle], frequency, variable_frequency
        self.made[pin.name] = self

    def _duty(self, value):
        assert isinstance(value, int) and 0 <= value <= 65535, value
        self.duty_cycles.append(value)

    def _hertz(self, value):
        assert self.may and isinstance(value, int), "frequency can't change"
        self.hertz = value

    duty_cycle = property(lambda self: self.duty_cycles[-1], _duty)
    frequency = property(lambda self: self.hertz, _hertz)


# ---------------------------------------------------------------- the cable and what is on it


class Part:
    plugged = True

    def __init__(self):
        self.asked, self.at = b"", 0
        self.wake()

    def wake(self):
        """As it is when it has just got power."""

    def heard(self, said):
        """A part that only listens, like the screen."""

    def unplug(self):
        self.plugged = False

    def plug(self):
        self.plugged = True
        self.wake()


class Registers(Part):
    """Most parts: the first byte says where, the rest goes there, and an answer starts where the last one said."""
    size = 1

    def heard(self, said):
        self.where = said[0]
        for n, byte in enumerate(said[1:]):
            self.put(self.where + n, byte)

    def put(self, where, byte):
        self.held[where] = byte

    def answer(self, many):
        return bytes([self.get(self.where + n) for n in range(many)])

    def get(self, where):
        return self.held.get(where, 0)


cable = {}


class I2C(Holds):
    def __init__(self, scl, sda, *, frequency=100000, timeout=255):
        if not CLUE:
            assert (scl.name, sda.name) == ("GP5", "GP4"), "Invalid pins"
        if not any(part.plugged for part in cable.values()):
            raise RuntimeError("No pull up found on SDA or SCL; check your wiring")
        self.hold(scl, sda)
        self.locked = False

    def try_lock(self):
        got, self.locked = not self.locked, True
        return got

    def unlock(self):
        self.locked = False

    def _part(self, number):
        assert self.locked, "Function requires lock"
        if number not in cable or not cable[number].plugged:
            raise OSError(19)
        return cable[number]

    def writeto(self, number, buffer, *, start=0, end=None):
        assert isinstance(buffer, (bytes, bytearray)) and len(buffer)
        sleep(0.0002)
        self._part(number).heard(bytes(buffer))

    def writeto_then_readfrom(self, number, out, buffer, *, out_start=0, out_end=None, in_start=0, in_end=None):
        self.writeto(number, out)
        self.again = True
        self.readfrom_into(number, buffer)

    def readfrom_into(self, number, buffer, *, start=0, end=None):
        sleep(0.0002)
        self._part(number).in_one, self.again = getattr(self, "again", False), False
        said = self._part(number).answer(len(buffer))
        assert len(said) == len(buffer)
        for n in range(len(buffer)):
            buffer[n] = said[n]


# ---------------------------------------------------------------- screens


class Palette:
    def __init__(self, many):
        self.held = [0] * many

    def __setitem__(self, n, value):
        assert 0 <= value <= 0xFFFFFF
        self.held[n] = value


class Group:
    def __init__(self, *, scale=1, x=0, y=0):
        assert isinstance(scale, int) and isinstance(x, int) and isinstance(y, int) and scale >= 1
        self.scale, self.x, self.y, self.items = scale, x, y, []

    def append(self, item):
        self.items.append(item)


class TileGrid:
    def __init__(self, bitmap, *, pixel_shader, width=1, height=1, tile_width=None, tile_height=None, default_tile=0, x=0, y=0):
        self.tiles = [0] * (width * height)

    def __setitem__(self, n, tile):
        self.tiles[n] = tile


class Glyph:
    def __init__(self, tile):
        self.tile_index = tile


class FONT:
    bitmap = object()

    @staticmethod
    def get_bounding_box():
        return (6, 14)

    @staticmethod
    def get_glyph(code):
        return Glyph(code - 32) if 32 <= code < 127 else None


class Display:
    root_group, rotation = None, 90

    def __init__(self, width, height):
        self.width, self.height = width, height

    def reads(self):
        """What stands on it, line by line, and that nothing hangs over its edge."""
        lines = []
        for group in self.root_group.items:
            tiles = group.items[0].tiles
            assert 0 <= group.x and group.x + 6 * len(tiles) * group.scale <= self.width, "too wide"
            assert 0 <= group.y and group.y + 14 * group.scale <= self.height, "too tall"
            lines.append(("".join(chr(32 + tile) for tile in tiles), group.scale))
        return lines


class I2CDisplayBus:
    def deinit(self):
        pass

    def __init__(self, i2c, *, device_address, reset=None):
        assert i2c.try_lock()
        try:
            i2c._part(device_address)
        except OSError:
            raise ValueError("Unable to find I2C Display at 3d")
        finally:
            i2c.unlock()


class BusDisplay(Display):
    made = []

    def __init__(self, bus, start, *, width, height, color_depth, grayscale, pixels_in_byte_share_row, set_column_command, set_row_command,
                 data_as_commands, single_byte_bounds):
        assert isinstance(bus, I2CDisplayBus)
        at, orders = 0, []
        while at < len(start):
            orders.append((start[at], bytes(start[at + 2:at + 2 + (start[at + 1] & 127)])))
            at += 2 + (start[at + 1] & 127)
        assert at == len(start), "Init sequence is malformed"
        assert (0x8D, b"\x14") in orders and orders[-1][0] == 0xAF and (0x20, b"\x00") in orders
        assert (set_column_command, set_row_command, color_depth, pixels_in_byte_share_row) == (0x21, 0x22, 1, False)
        Display.__init__(self, width, height)
        self.made.append(self)


# ---------------------------------------------------------------- the board

pull = Module("_pull", UP="UP", DOWN="DOWN")
names = {"P%d" % n: Pin("P%d" % n) for n in range(21)} if CLUE else {"GP%d" % n: Pin("GP%d" % n) for n in range(29)}
on_board = dict(names)
wired = {"SCL": "P19", "SDA": "P20", "DOOR": "P1", "SERVO": "P0", "FAN": "P2"} if CLUE else {"SCL": "GP5", "SDA": "GP4", "DOOR": "GP14", "SERVO": "GP16", "FAN": "GP15", "MIC_DATA": "GP20", "MIC_CLOCK": "GP21"}
if PIECE in ("wheels", "look"):
    wired = {"LEFT_A": "GP8", "LEFT_B": "GP9", "RIGHT_A": "GP10", "RIGHT_B": "GP11", "HEAD": "GP0"}
if CLUE:
    on_board.update({"SCL": names["P19"], "SDA": names["P20"], "BUTTON_A": names["P5"], "BUTTON_B": names["P11"]})
    on_board.update({name: Pin(name) for name in ("SPEAKER", "WHITE_LEDS", "MICROPHONE_CLOCK", "MICROPHONE_DATA")})
    on_board.update(DISPLAY=Display(240, 240))
only = []


def its_own():
    """Every board nurb knows has one, a Pico too: on GP5 and GP4."""
    if not only:
        only.append(I2C(names["P19" if CLUE else "GP5"], names["P20" if CLUE else "GP4"]))
    return only[0]


on_board["I2C"] = its_own


class PDMIn(Holds):
    sound = 20

    def __init__(self, clock_pin, data_pin, *, sample_rate, bit_depth):
        assert (sample_rate, bit_depth) == (16000, 16)
        self.hold(clock_pin, data_pin)

    sleeps, busy, loose = 0, 0, False

    def record(self, into, many):
        if self.busy:                               # an interrupt came in between, and the Pico gives what it has
            self.busy -= 1
            many = 40
        for n in range(many):
            up = 0 if self.loose else 9000 if n < self.sleeps else self.sound   # nonsense until it is awake
            into[n] = 32768 + (up if n % 2 else -up)
        sleep(many / 16000)
        return many


def release_displays():
    """Also the screen a board has of its own, which stays dark until its reset button is pressed."""
    if CLUE:
        board.DISPLAY.released = True


class Runtime:
    display = None


board = Module("board", board_id=BOARD, **on_board)
Module("wiring", **dict((name, names[pin]) for name, pin in wired.items()))
Module("digitalio", DigitalInOut=DigitalInOut, Pull=pull)
Module("pwmio", PWMOut=PWMOut)
Module("busio", I2C=I2C)
Module("audiobusio", PDMIn=PDMIn)
Module("displayio", Palette=Palette, Group=Group, TileGrid=TileGrid, release_displays=release_displays)
Module("terminalio", FONT=FONT)
Module("supervisor", runtime=Runtime)
Module("busdisplay", BusDisplay=BusDisplay)
Module("i2cdisplaybus", I2CDisplayBus=I2CDisplayBus)
sys.path.insert(0, FOLDER)
sys.path.insert(1, FOLDER + "/../shared")
sys.path.insert(2, FOLDER + "/../wheels")


def near(got, want, off):
    assert got is not None and abs(got - want) <= off, (got, want)


# ---------------------------------------------------------------- the parts, each with what it should do


class Air(Part):
    """AHT20. It needs one order after it got power, and 80 ms for each reading."""
    warm, damp, spoiled = 21.5, 40.0, False

    def wake(self):
        self.state, self.said = 0x00, b""

    def heard(self, said):
        if said == b"\x71":
            self.said = bytes([self.state])
        elif said == b"\xbe\x08\x00":
            self.state = 0x18
        elif said == b"\xac\x33\x00":
            assert self.state == 0x18, "it isn't ready"
            h, t = int(self.damp / 100 * 1048576), int((self.warm + 50) / 200 * 1048576)
            six = bytes([self.state, h >> 12, h >> 4 & 255, (h & 15) << 4 | t >> 16, t >> 8 & 255, t & 255])
            self.said, self.at = six + bytes([self.crc(six) ^ self.spoiled]), clock[0]
        else:
            raise AssertionError(said)

    @staticmethod
    def crc(said):
        crc = 0xFF
        for byte in said:
            crc ^= byte
            for _ in range(8):
                crc = (crc << 1 ^ 0x31 if crc & 0x80 else crc << 1) & 0xFF
        return crc

    def answer(self, many):
        return self.said[:many] if len(self.said) == 1 or clock[0] - self.at >= 0.08 else bytes([0x98]) + self.said[1:many]


def try_air():
    sensor = cable[0x38] = Air()
    import air
    for warm, damp in ((21.5, 40), (-18.2, 71), (35, 5)):
        sensor.warm, sensor.damp = warm, damp
        got = air.read()
        near(got[0], warm, 0.05), near(got[1], damp, 0.05)
    sensor.spoiled = True
    assert air.read() is None
    sensor.spoiled = False
    sensor.unplug()
    assert air.read() is None
    sensor.plug()
    near(air.read()[0], 35, 0.05)
    near(air.fahrenheit(100), 212, 0.01)


class Clock(Registers):
    """PCF8523. It runs by itself, on its battery too, and says with the highest bit of the seconds that it stood still."""
    started, stood, empty = 0.0, True, False

    def wake(self):
        self.held = getattr(self, "held", {0: 0, 2: 0xE0})
        if self.held[2] & 0xE0 or self.empty:       # its battery isn't used until somebody says so
            self.stood = True

    def put(self, where, byte):
        self.held[where] = byte
        if where == 3:
            self.stood, self.started = bool(byte & 0x80), clock[0]

    def get(self, where):
        number = lambda n, mask: (self.held.get(n, 0) & mask) // 16 * 10 + (self.held.get(n, 0) & 15)
        if where == 2:
            return self.held[2] | (4 if self.empty else 0)
        if not 3 <= where <= 9 or 3 not in self.held:
            return 0x80 if where == 3 else self.held.get(where, 0)
        seconds = number(3, 0x7F) + number(4, 0x7F) * 60 + number(5, 0x3F) * 3600 + int(clock[0] - self.started)
        days, rest = seconds // 86400, seconds % 86400
        day, month, year = number(6, 0x3F) + days, number(8, 0x1F), number(9, 0xFF)
        while day > (long := 29 if month == 2 and year % 4 == 0 else (31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31)[month - 1]):
            day, month, year = day - long, month % 12 + 1, year + month // 12
        said = {3: rest % 60, 4: rest // 60 % 60, 5: rest // 3600, 6: day, 7: (number(7, 7) + days) % 7, 8: month, 9: year}[where]
        return said // 10 << 4 | said % 10 | (0x80 if where == 3 and self.stood else 0)


def try_clock():
    memory = Module("microcontroller", nvm=bytearray(b"\xff" * 64))
    it = cable[0x68] = Clock()
    import clock as piece
    piece._told = lambda: None
    assert piece.now() is None and piece.due(0) is False    # nobody told it the time
    piece._told = lambda: bytes((26, 12, 27, 15, 30, 0))
    assert piece.now() == (2026, 12, 27, 15, 30, 0) and piece.battery() is True
    assert piece.weekday() == 6 == it.held[7]                # a Sunday
    assert it.held[2] == 0
    assert piece.due(12) is False                            # noon was past when it was set
    assert piece.due(15, 30) is True and piece.due(15, 30) is False
    sleep(20 * 3600)                                         # 11:30 the next day
    assert piece.due(12) is False
    it.unplug()
    assert piece.now() is None and piece.due(12) is False and piece.battery() is None
    sleep(3600)
    it.plug()                                                # half an hour late, after a power cut
    assert piece.now()[:4] == (2026, 12, 28, 12)
    assert piece.due(12) is True and piece.due(12) is False and piece.due(12, which=1) is True
    sleep(3600)
    assert piece.due(12, late=30, which=2) is False
    assert piece.due(23, 50, which=3) is False               # yesterday's was before it was set at all, and 14 hours are too late
    it.empty = True
    it.unplug()
    it.plug()
    assert piece.now() is None and piece.battery() is False  # it stood still, so it says nothing and never a wrong time
    it.empty = False
    piece._told = lambda: bytes((27, 3, 1, 0, 5, 0))
    assert piece.now() == (2027, 3, 1, 0, 5, 0) and piece.due(23, 50, which=3) is False
    assert [piece._day(*day) for day in ((2000, 1, 1), (2026, 12, 31), (2027, 1, 1), (2028, 2, 29), (2028, 3, 1))] == [0, 9861, 9862, 10286, 10287]


class Air2(Part):
    """SCD-41. It measures only after it was told to, has something new every 5 seconds, and takes no other order meanwhile."""
    ppm, warm, damp, spoiled = 650, 21.0, 45.0, False

    def wake(self):
        self.began, self.said = None, b""

    def heard(self, said):
        new = self.began is not None and clock[0] - self.began >= 5
        if said == b"\x21\xb1":
            if self.began is not None:
                raise OSError(5)
            self.began = clock[0]
        elif said == b"\xe4\xb8":
            self.said = self.words(0x8006 if new else 0x8000)
        elif said == b"\xec\x05":
            if not new:
                raise OSError(5)
            self.began = clock[0]
            self.said = self.words(self.ppm, int((self.warm + 45) / 175 * 65535), int(self.damp / 100 * 65535))
        else:
            raise AssertionError(said)

    def words(self, *numbers):
        out = b""
        for number in numbers:
            two = bytes([number >> 8, number & 255])
            out += two + bytes([Air.crc(two) ^ self.spoiled])
        return out

    def answer(self, many):
        assert many == len(self.said)
        return self.said


def try_co2():
    it = cable[0x62] = Air2()
    import co2
    assert co2.read() is None                   # its first seconds
    sleep(5.1)
    got = co2.read()
    assert got[0] == 650
    near(got[1], 21, 0.01), near(got[2], 45, 0.01)
    it.ppm = 1400
    assert co2.read()[0] == 650                 # nothing new yet
    sleep(5.1)
    assert co2.read()[0] == 1400
    it.spoiled, it.ppm = True, 9
    sleep(5.1)
    assert co2.read()[0] == 1400
    it.spoiled = False
    it.unplug()
    assert co2.read() is None
    it.plug()                                   # it forgot that it should measure
    assert co2.read() is None
    sleep(5.1)
    assert co2.read()[0] == 9


class Button(Registers):
    def wake(self):
        self.held = {0: 0x5D}

    def press(self):
        self.held[3] = 0b101

    def let_go(self):
        self.held[3] = self.held[3] & 1 | 2


def try_button():
    it = cable[0x6F] = Button()
    import button
    assert button.pressed() is False and button.held() is False
    it.press()
    assert button.held() is True
    it.let_go()
    assert button.pressed() is True and button.pressed() is False
    button.glow(300)
    assert [it.held[n] for n in (0x19, 0x1A, 0x1B, 0x1C, 0x1D, 0x1E)] == [255, 1, 0, 0, 0, 0]
    it.unplug()
    assert button.pressed() is None and button.held() is None
    button.glow(3)


class Stick(Part):
    first = 0       # the number of its first light: 0 since June 2021, 1 before

    def wake(self):
        self.bright, self.colors, self.worst = 31, [(0, 0, 0)] * 10, 0

    def heard(self, said):
        if said[0] == 0x77:
            self.bright = said[1]
        elif said[0] == 0x72:
            self.colors = [tuple(said[1:4])] * 10
        elif said[0] == 0x71:
            self.colors = [tuple(said[2:5]) if n == said[1] - self.first else c for n, c in enumerate(self.colors)]
        elif said[0] in (0x73, 0x74, 0x75):     # one color of some lights: how many, from which on, and the values
            at = said[0] - 0x73
            for n in range(said[1]):
                now = list(self.colors[said[2] + n])
                now[at] = said[3 + n]
                self.colors[said[2] + n] = tuple(now)
        elif said == b"\x78":
            self.colors = [(0, 0, 0)] * 10
        else:
            raise AssertionError(said)
        # 20 mA for each of the three colors in each light, at full brightness
        self.worst = max(self.worst, sum(sum(c) for c in self.colors) / 255 * 20 * self.bright / 31)


def try_lights():
    it = cable[0x23] = Stick()
    import lights
    lights.color(255, 120, 20)
    assert it.colors == [(255, 120, 20)] * 10
    lights.color(255, 255, 255)
    assert it.worst < 101, it.worst
    lights.color(10, 0, 0, 0.2)
    assert it.bright == 1
    for it.first in (0, 1):
        lights.color(10, 0, 0, 0.2)
        lights.one(3, 0, 255, 0), lights.one(10, 0, 0, 9)
        assert it.colors[2] == (0, 255, 0) and it.colors[3] == (10, 0, 0) and it.colors[9] == (0, 0, 9), (it.first, it.colors)
    lights.off()
    assert it.colors == [(0, 0, 0)] * 10
    it.unplug()
    lights.color(1, 1, 1), lights.one(1, 1, 1, 1), lights.off()
    it.plug()
    lights.color(255, 255, 255)
    assert it.worst < 101, "a stick that was unplugged comes back too bright"


class Motion(Registers):
    def wake(self):
        self.held = {0: 0x72}


def try_motion():
    it = cable[0x12] = Motion()
    import motion
    it.held[3] = 0b1011
    assert motion.seen() is False               # it sees things that aren't there while it warms up
    sleep(31)
    it.held[3] = 0
    assert motion.seen() is False
    it.held[3] = 0b0110                         # came and went while nobody asked: its firmware forgets "came" as it says "went"
    assert motion.seen() is True and motion.seen() is False
    it.held[3] = 1
    assert motion.seen() is True and motion.seen() is True
    it.unplug()
    assert motion.seen() is None
    it.plug()
    it.held[3] = 1
    assert motion.seen() is False               # warming up again
    sleep(31)
    assert motion.seen() is True


class Distance(Part):
    mm = [500]

    def heard(self, said):
        assert said == b"\x01"
        self.at = clock[0]

    def answer(self, many):
        assert clock[0] - self.at >= 0.024, "the sound isn't back yet"
        now, self.mm = self.mm[0], self.mm[1:] + self.mm[:1]
        return bytes([now >> 8, now & 255])


def try_distance():
    it = cable[0x2F] = Distance()
    import distance
    near(distance.cm(), 50, 0.01)
    it.mm = [500, 4090, 510]
    near(distance.cm(), 51, 0.01)               # one wrong echo doesn't count
    it.mm = [0]
    assert distance.cm() == 400
    it.unplug()
    assert distance.cm() is None


class Daylight(Registers):
    """VEML7700. Two bytes to a register, the low one first, and it sleeps until somebody wakes it."""
    lux = 120

    def wake(self):
        self.setting, self.at = 1, 0

    def heard(self, said):
        self.where = said[0]
        if len(said) == 3:
            assert said[0] == 0
            self.setting, self.at = said[2] << 8 | said[1], clock[0]

    def answer(self, many):
        assert self.in_one, "its data sheet shows no stop between the question and the answer"
        if self.where == 0:
            now = self.setting
        else:
            assert self.setting == 0
            now = min(65535, int(self.lux / 0.0672)) if clock[0] - self.at > 0.1 else 0
        return bytes([now & 255, now >> 8])


def try_daylight():
    it = cable[0x10] = Daylight()
    import daylight
    near(daylight.lux(), 120, 0.1)
    it.lux = 0.5
    near(daylight.lux(), 0.5, 0.07)
    it.lux = 90000
    near(daylight.lux(), 4404, 1)
    it.unplug()
    assert daylight.lux() is None
    it.plug()
    it.lux = 7
    near(daylight.lux(), 7, 0.1)


class Knob(Part):
    """The encoder's chip: two bytes say what, then it wants 8 ms."""
    turned, down = 0, False

    def wake(self):
        self.pulled = False

    def heard(self, said):
        self.what, self.at = said[:2], clock[0]
        if len(said) == 6:
            assert said[2:] == b"\x01\x00\x00\x00" and said[1] in (3, 5, 11)
            self.pulled = said[1] == 5

    def answer(self, many):
        assert many == 4 and clock[0] - self.at >= 0.008
        if self.what == b"\x11\x30":
            count = -self.turned & 0xFFFFFFFF
            return bytes([count >> 24, count >> 16 & 255, count >> 8 & 255, count & 255])
        assert self.what == b"\x01\x04" and self.pulled
        return bytes([0 if self.down else 1, 0, 0, 0])


def try_knob():
    it = cable[0x36] = Knob()
    import knob
    assert knob.clicks() == 0
    it.turned = 7
    assert knob.clicks() == 7
    it.turned = -3
    assert knob.clicks() == -3
    assert knob.pressed() is False
    it.down = True
    assert knob.pressed() is True and knob.pressed() is False
    it.down = False
    assert knob.pressed() is False
    it.unplug()
    assert knob.clicks() is None and knob.pressed() is None
    it.plug()
    assert knob.pressed() is False


def try_screen():
    it = cable[0x3D] = Part()
    it.unplug()
    import screen
    assert screen.show("Hi") is False
    it.plug()
    assert screen.show("21.5 C") is True
    [display] = BusDisplay.made
    assert display.reads() == [("21.5 C", 3)]
    screen.show("Freezer", "-18 C")
    assert display.reads() == [("Freezer", 2), ("-18 C", 2)]
    screen.show("a", "b", "c", "A line of 21 letters.")
    assert [text for text, _ in display.reads()] == ["a", "b", "c", "A line of 21 letters."]
    screen.show()
    assert display.reads() == []
    if CLUE:
        assert not getattr(board.DISPLAY, "released", False), "the CLUE's own screen went dark"
    it.unplug()
    assert screen.show("Hi") is False, "it says it shows words on a screen that isn't there"
    it.plug()
    assert screen.show("Hi") is True and len(BusDisplay.made) == 2, "the screen stays dark after its plug was loose"
    assert BusDisplay.made[-1].reads()[0][0] == "Hi"


class Buzzer(Registers):
    def wake(self):
        self.held, self.played = {}, []

    def put(self, where, byte):
        self.held[where] = byte
        if (where, byte) == (8, 1):
            h = self.held
            self.played.append((h[3] << 8 | h[4], h[6] << 8 | h[7], h[5]))


def try_beeper():
    it = cable[0x34] = Buzzer()
    import beeper
    before = clock[0]
    assert beeper.beep() is True
    near(clock[0] - before, 0.2, 0.01)
    beeper.tune((880, 0.1), (0, 0.5), (1320, 0.3))
    assert it.played == [(2730, 200, 4), (880, 100, 4), (1320, 300, 4)]
    it.unplug()
    assert beeper.beep() is False


class Shaking(Registers):
    """LIS3DH. It sleeps until it is told how often to look, and answers to more than one byte only with the highest bit."""
    by, seen = 0, 0

    def wake(self):
        self.held = {0x20: 0x07, 0x0F: 0x33}

    def answer(self, many):
        if many == 1:
            return bytes([self.held.get(self.where, 0)])
        assert self.where == 0x28 | 0x80 and many == 6 and self.held[0x20] == 0x57 and self.held[0x23] == 0x88
        self.seen += 1
        out = b""
        for rest, moves in ((0, 1), (-200, 0), (1000, 0)):
            v = int((rest + moves * (self.by if self.seen % 2 else -self.by)) * 16) & 0xFFFF
            out += bytes([v & 255, v >> 8])
        return out


def try_shaking():
    it = cable[0x18] = Shaking()
    import shaking
    before = clock[0]
    near(shaking.strength(1), 0, 0.1)
    near(clock[0] - before, 1.1, 0.1)
    it.by = 80
    near(shaking.strength(), 80, 1)
    it.unplug()
    assert shaking.strength() is None
    it.plug()
    near(shaking.strength(0.5), 80, 1)


class Scale(Registers):
    """NAU7802. A new reading ten times a second, in 24 bits with a sign."""
    grams = 0

    def wake(self):
        self.held, self.at = {0: 0}, 0

    slow, fails = 0.7, False

    def put(self, where, byte):
        self.held[where] = byte
        if (where, byte) == (0, 0x01):
            self.held, self.zero = {0: 0}, 0
        if where == 2 and byte & 4:
            self.zero = clock[0] + self.slow

    def answer(self, many):
        on = self.held[0]
        if self.where == 2:
            return bytes([4 if clock[0] < self.zero else 8 if self.fails else 0])
        if self.where == 0:
            return bytes([on | (0x20 if on & 0x10 and clock[0] - self.at >= 0.1 else 0)])
        assert self.where == 0x12 and many == 3 and on == 0x96
        assert clock[0] >= self.zero, "it still looks for its zero"
        assert (self.held[1], self.held[0x15], self.held[0x1C]) == (0x2F, 0x30, 0x80)
        self.at = clock[0]
        count = int(-41000 + self.grams * 420) & 0xFFFFFF
        return bytes([count >> 16, count >> 8 & 255, count & 255])


def try_scale():
    it = cable[0x2A] = Scale()
    import scale
    assert scale.grams() is None
    assert scale.empty() is True
    it.grams = 200
    number = scale.teach(200)
    near(number, 420, 0.1)
    it.grams = 512
    near(scale.grams(), 512, 0.5)
    it.unplug()
    assert scale.grams() is None
    it.plug()
    near(scale.grams(), 512, 0.5)
    scale.per_gram(840)
    near(scale.grams(), 256, 0.5)


def try_microphone():
    PDMIn.sleeps = 160
    import microphone
    PDMIn.sound = 1040
    near(microphone.loud(), 94, 0.1)
    PDMIn.sound = 104
    near(microphone.loud(), 74, 0.1)
    PDMIn.busy = 3
    near(microphone.loud(), 74, 0.1)
    PDMIn.loose = True
    assert microphone.loud() is None


def try_door():
    import door
    assert door.closed() is False
    names[wired["DOOR"]].low = True
    assert door.closed() is True


def try_servo():
    import servo
    out = PWMOut.made[wired["SERVO"]]
    assert out.hertz == 50 and out.duty_cycle == 0
    us = lambda: out.duty_cycle / 65535 * 20000
    servo.turn(90)
    near(us(), 1500, 1)
    servo.turn(180, 1)
    near(us(), 2300, 1)
    servo.turn(-20)
    near(us(), 700, 1)
    moves = [d / 65535 * 20000 for d in out.duty_cycles if d]
    assert max(abs(a - b) for a, b in zip(moves[1:], moves[2:])) < 60, "it jumps"
    servo.rest()
    assert out.duty_cycle == 0


class Dog:
    mode, timeout, fed = None, 0, 0

    def feed(self):
        self.fed = clock[0]


def on_wheels(new=None):
    """(the piece, its watchdog, what runs on the cable, a press of its button, how each side turns)."""
    Runtime.usb_connected = False
    dog = Dog()
    memory = Module("microcontroller", nvm=bytearray(b"\xff" * 64), watchdog=dog)
    Module("watchdog", WatchDogMode=Module("_modes", RESET="RESET"))
    if new:
        sys.modules["wiring"].NEW = new
    import wheels

    def press():
        for low in (False, True, False):
            names["GP20"].low = low
            sleep(0.05)
            wheels.awake()

    def turns():
        full = lambda end: PWMOut.made[wired[end]].duty_cycle / 65535
        for side in ("LEFT", "RIGHT"):
            assert not (full(side + "_A") and full(side + "_B")), "both ends of a motor are on"
        return [round(full(side + "_A") - full(side + "_B"), 2) for side in ("LEFT", "RIGHT")]

    return wheels, dog, memory, press, turns


def try_wheels():
    wheels, dog, memory, press, turns = on_wheels(b"abcd")
    assert wheels.go(1, 1, 1) is False and turns() == [0, 0] and dog.mode is None    # nobody pressed
    press()
    assert wheels.awake() and wheels.first_run()
    began = clock[0]
    assert wheels.go(1, 1, 1) is True and turns() == [0.7, 0.7] and dog.mode == "RESET" and dog.timeout == 1
    assert wheels.go(1, 1, 5) is False and turns() == [0, 0] and dog.mode is None     # it rests by itself
    assert 1.85 < clock[0] - began < 2.0
    assert wheels.go(1, 1) is False
    sleep(1.2)
    assert wheels.go(-1, 0.5, 0.5) and turns() == [-0.7, 0.7]
    press()                                                 # stops it, and the first run is still to come
    assert turns() == [0, 0] and not wheels.awake()
    sleep(30)
    press()
    assert wheels.first_run() and wheels.go(1, 1, 0.5)
    ran, most = clock[0], []
    while wheels.awake():
        if wheels.go(1, -1):
            most.append(turns()[0])
        sleep(0.05)
    assert set(most) == {0.7}
    assert 18 < clock[0] - ran < 21 and turns() == [0, 0] and memory.nvm[-20:-16] == b"abcd"
    assert wheels.go(1, 1) is False
    press()                                                 # now at full speed
    sleep(1.2)
    assert not wheels.first_run() and wheels.go(9, 1, 1) and turns() == [0.9, 0.9]
    assert wheels.go(0.1, 0.1, 0.35) and 0.7 < turns()[0] < 0.75, "less would only hum"
    names["GP20"].low = True                                # held down is one press
    sleep(0.05)
    assert wheels.go(1, 1) is False
    sleep(1)
    assert wheels.awake() is False
    names["GP20"].low = False
    sleep(0.05)
    wheels.awake()
    press()
    sleep(1.2)
    assert wheels.go(1, 1, 0.5)
    Runtime.usb_connected = True
    assert wheels.go(1, 1) is False and turns() == [0, 0]
    Runtime.usb_connected = False
    assert wheels.go(1, 1) is False                         # the cable came out: nothing starts by itself
    press()
    # Short pieces without a rest between count as one.
    sleep(1.2)
    long = 0
    while wheels.go(1, 1, 0.3):
        long += 0.3
        wheels.stop()
        sleep(0.2)
    assert 1.5 < long < 2.1


def try_look():
    wheels, dog, memory, press, turns = on_wheels()
    import look
    out = PWMOut.made["GP0"]
    assert not wheels.first_run() and look.to(90) is False and out.duty_cycle == 0
    press()
    assert wheels.go(1, 1, 0.5) and look.to(90) is True and turns() == [0, 0] and dog.mode is None
    assert look._at == 90 and out.duty_cycle == 0, "it lets go by itself, before the wheels can turn"
    assert look.to(0) and look._at == 30 and out.duty_cycle == 0
    Runtime.usb_connected = True
    assert look.to(90) is False and out.duty_cycle == 0


def try_fan():
    import fan
    out = DigitalInOut.made[wired["FAN"]]
    assert out.value is False and fan.runs() is False
    fan.on()
    assert out.value is True and fan.runs() is True
    fan.off()
    assert out.value is False


class Warm(Part):
    def heard(self, said):
        assert said == b"\x24\x00"
        self.at = clock[0]

    def answer(self, many):
        assert clock[0] - self.at >= 0.015
        return bytes([0x66, 0x66, 0, 0x80, 0x00, 0])


class Sees(Registers):
    def wake(self):
        self.held = {0x94: 0x34, 0x95: 0x12, 0x9C: 77}


class Moves(Shaking):
    def wake(self):
        self.held = {}

    def answer(self, many):
        assert self.where == 0x28 and many == 6 and self.held[0x10] == 0x40 and self.held[0x12] == 0x44
        self.seen += 1
        v = int((self.by if self.seen % 2 else -self.by) / 0.061) & 0xFFFF
        return bytes([v & 255, v >> 8, 0, 0, 0, 0x40])


def try_clue_own():
    cable[0x44], cable[0x39], cable[0x6A] = Warm(), Sees(), Moves()
    import clue_own as clue
    warm, damp = clue.air()
    near(warm, 25, 0.1), near(damp, 50, 0.1)
    assert cable[0x39].held[0x80] == 7
    assert clue.light() == 0x1234 and clue.near() == 77
    near(clue.shaking(), 0, 0.1)
    cable[0x6A].by = 50
    near(clue.shaking(), 50, 1)
    near(clue.loud(), 20, 1)
    clue.show("Get up!", "Walk a bit")
    assert [text for text, _ in board.DISPLAY.reads()] == ["Get up!", "Walk a bit"]
    assert not clue.a() and not clue.b()
    names["P5"].low = True
    assert clue.a() and not clue.b()
    clue.upside_down()
    assert clue.b() and not clue.a() and board.DISPLAY.rotation == 270, "the left button is on the right now"
    clue.beep(1000, 0.1)
    voice = PWMOut.made["SPEAKER"]
    assert voice.duty_cycles[-2:] == [32768, 0] and voice.frequency == 1000
    clue.lamp(True)
    assert DigitalInOut.made["WHITE_LEDS"].value is True


globals()["try_" + PIECE]()
print("good")
