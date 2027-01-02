"""The board book: what nurb knows of each kind of board it can put a program on.

What differs from chip to chip is CHIPS, by hand and with its reason. What differs from board to board is
board_data/boards.json: every board CircuitPython has, with its names, USB numbers, pins and the maker's file, taken from
the open projects' own sources by scripts/gather_boards.py. Everything that asks about a board asks BOARDS, and what
nurb doesn't know is left out of a record and never guessed. A record is flat, with its chip's fields in it:

    name, maker    what people call it
    tried          nurb's tests cover it. Any other only should work, and nurb says so
    chip           its row in CHIPS, where nurb has one
    flash          its memory in MB, where the chip comes with several
    install        how its own software gets on: "uf2", a file on its loader's drive, "esp", over the serial line, or "none", nurb doesn't know how
    carry          how a program gets on after that: "drive" or "serial"
    runs, sketch, loader   its numbers on USB, (vendor, product), with CircuitPython on it, with another program, and in its
                   loader. Several each, and two boards can have the same, so a number alone proves nothing
    loader_id, label, by_id, bytes   what the loader's drive says, its name, its name on Linux, and its size
    to_loader, to_safe     what a person does with its button
    buttons        what is printed beside the button to hold and the one to press, for an ESP32-S2 or S3. Only from a photo or the
                   maker's words: with a guess somebody presses the wrong one. None has it yet, and then they find them first
    pins           {what the board calls a pin: [the chip's own pin, its other names in code...]}
    measures       the chip's pins that read volts
    only_in        the chip's pins that can switch nothing and have no resistor inside, so a button there needs one of its own
    motor_ok       the chip's pins a motor's driver may hang on. A list of what is allowed: a pin nobody has read about isn't in it
    watchdog       the mode there is, "RAISE", "RESET" or "both". Without one, `modules` has no watchdog either
    held_down      its chip holds each pin at 0 V as it starts and CircuitPython doesn't change that, so a driver on the board itself stays off
    presses        the pins of buttons that are on the board for programs, where its own names don't say so
    on_it          the pins of what else is on it for programs, like a buzzer
    held_low       the pins that a resistor on the board holds at 0 V
    also           the boards that a design for this one runs on too
    modules        what its CircuitPython has built in, beside the language's own. `_bleio`, its Bluetooth, only where the chip itself has the radio
    why_not        why nurb puts nothing on it, for the person: nobody has written down yet what its chip survives, or how a program gets onto it
    python         the maker's file, with its size and hash. The only one nurb ever puts on. Missing where nurb doesn't know it

An id is CircuitPython's own name for the board. A design keeps it, so it is never taken away. Nothing is read until
somebody asks about a board, so nobody who only prints waits for it.
"""

import functools
import json
import math
import pathlib
import re
from collections.abc import Mapping

RADIO = ("nrf5", "esp32", "efr32", "mgm")  # the chips whose own Bluetooth CircuitPython can use. Elsewhere, also on a Pico W, its _bleio only talks to a second chip beside it
CODE = re.compile(r"board\.[A-Za-z_][A-Za-z0-9_]{0,30}")  # a pin in code. nurb writes it into files that run on a board, so nothing else
_ROOM = 128 * 1024 * 1024  # what the boot program in these chips says of its made-up drive
_DOUBLE = {  # what the loaders of these chips share
    "to_loader": "Press the reset button on the {} twice, quickly.",
    "to_safe": "Press the reset button on the {}. When its light blinks yellow, press it once more. Then try again.",
}
_BOOT = {
    "to_loader": "Unplug the {}. Hold its BOOT button down, plug it in again, then let go. On some boards it says BOOTSEL or B.",
    "to_safe": _DOUBLE["to_safe"],
}
_WHITE_BUTTON = {
    "to_loader": "Unplug the {}. Hold the white button on it down, plug it in again, then let go.",
    "to_safe": "Unplug the {} and plug it in again. Press its white button once, within a second. Then try again.",
}
_FOUR = ("GPIO26", "GPIO27", "GPIO28", "GPIO29")
_LEGS = tuple(f"GPIO{n}" for n in range(48))
_NOT_ON_SAMD21 = {("A", n) for n in (0, 1, 24, 25, 30, 31)}  # its crystal, USB and the debugger
CHIPS = {  # `measures` is from each chip's data sheet
    # The CLUE's
    "nrf52840": {
        "measures": ("P0_02", "P0_03", "P0_04", "P0_05", "P0_28", "P0_29", "P0_30", "P0_31"),
        "watchdog": "RAISE",  # RESET can never be switched off there
        "pages": 2,  # of its memory for programs, which is erased a page at a time
        # Each is a disconnected input after a reset. Not the crystal's, the radio plug's (NFC) and the reset's.
        "motor_ok": tuple(f"P{n // 32}_{n % 32:02d}" for n in range(48) if n not in (0, 1, 9, 10, 18)),
        **_DOUBLE,
    },
    # The Pico's. Its loader is part of the chip: it can't be too old, and nothing can break it.
    "rp2040": {
        "measures": _FOUR,
        "sketch": ((0x2E8A, 0x0005), (0x2E8A, 0x000A), (0x2E8A, 0xF00A)),  # with MicroPython, or a program made with the maker's tools or Arduino
        "loader": ((0x2E8A, 0x0003),), "loader_id": "RPI-RP2", "label": "RPI-RP2", "by_id": "RPI_RP2", "bytes": _ROOM,
        "watchdog": "RESET",  # it has no other mode, and stopping the program switches it off
        "dog_most": 8,  # seconds
        "pages": 1, "adds": True,  # where nothing was written since the page was erased, it writes without erasing
        "held_down": True,
        "loses": True,  # its loader gives no copy of the program that is on it
        "motor_ok": _LEGS,  # each is pulled down in a reset, by its data sheet
        **_BOOT,
    },
    # The Pico 2's. Its first edition, A2, has a fault the maker calls E9: a pin that is let go while it is between about 1.2
    # and 2.3 V stays there by itself, and only 8200 ohms to ground or less are sure to pull it down. It needs an input that
    # is switched on. CircuitPython switches it off with everything it lets go of, and a reset does too. So a motor's pin is
    # safe while a program drives it or has ended, and not when it makes an input of it: `sticks` has programs.py and the
    # pretend week look for that. nurb can't see which edition a board has.
    "rp2350": {
        "measures": _FOUR,
        "sketch": ((0x2E8A, 0x0009),),
        "loader": ((0x2E8A, 0x000F),), "loader_id": "RP2350", "label": "RP2350", "by_id": "RPI_RP2350", "bytes": _ROOM,
        "watchdog": "RESET", "dog_most": 8, "pages": 1, "adds": True, "loses": True, "sticks": True, "held_down": True, "motor_ok": _LEGS,
        **_BOOT,
    },
    # The small one of many Feathers, Trinkets and XIAOs. By its data sheet its pins do nothing after a reset. It has no watchdog in CircuitPython.
    "samd21": {
        "measures": tuple(f"P{p}" for p in ("A02", "A03", "A04", "A05", "A06", "A07", "A08", "A09", "A10", "A11", "B00", "B01", "B02", "B03", "B04", "B05", "B06", "B07", "B08", "B09")),
        "motor_ok": tuple(f"P{port}{n:02d}" for port in "AB" for n in range(32) if (port, n) not in _NOT_ON_SAMD21),
        **_DOUBLE,
    },
    # Its data sheet couldn't be read yet, so no motor hangs on it.
    "samd51": {
        "measures": tuple(f"PA{n:02d}" for n in range(2, 12)) + tuple(f"PB{n:02d}" for n in range(10)),
        "motor_ok": (), "watchdog": "RESET", "dog_most": 16, **_DOUBLE,
    },
    # The ESP32 kinds, each from chapters 2 and 3 of its data sheet (ESP32 v5.2, S2 v1.9, S3 v2.2, C3 v2.5, C6 v1.6) and CircuitPython's own list of
    # what measures. CircuitPython pulls a pin up when it lets go of it, so a motor's driver has to hold itself off: `rests_off`.
    # Left out of motor_ok: what decides how it starts, what talks or goes high while it does, USB, the debugger, and where its memory
    # sits, which depends on the module. Of what measures, the plain one can't use 0, 2, 4, 12 to 15 and 25 to 27 while Wi-Fi is on.
    "esp32": {
        "measures": tuple(f"GPIO{n}" for n in (*range(32, 40), 0, 2, 4, *range(12, 16), 25, 26, 27)), "only_in": tuple(f"GPIO{n}" for n in range(34, 40)),
        "motor_ok": tuple(f"GPIO{n}" for n in (4, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33)), "watchdog": "both", **_BOOT,
    },
    "esp32c3": {  # 18 goes high for a moment as it gets power
        "measures": tuple(f"GPIO{n}" for n in range(5)), "motor_ok": ("GPIO0", "GPIO1", "GPIO3", "GPIO10"), "watchdog": "both", **_BOOT,
    },
    "esp32c6": {
        "measures": tuple(f"GPIO{n}" for n in range(7)), "motor_ok": tuple(f"GPIO{n}" for n in (0, 1, 2, 3, *range(18, 24))), "watchdog": "both", **_BOOT,
    },
    "esp32s2": {
        "measures": tuple(f"GPIO{n}" for n in range(1, 21)), "motor_ok": tuple(f"GPIO{n}" for n in (*range(1, 17), 21, 38)), "watchdog": "both", **_BOOT,
    },
    "esp32s3": {  # 18, 19 and 20 go high for a moment as it gets power, by its data sheet
        "measures": tuple(f"GPIO{n}" for n in range(1, 21)), "motor_ok": tuple(f"GPIO{n}" for n in (1, 2, *range(4, 18), 21, 38)), "watchdog": "both", **_BOOT,
    },
}
CHIPS["rp2350b"] = {**CHIPS["rp2350"], "measures": tuple(f"GPIO{n}" for n in range(40, 48))}  # the same chip with more legs
# What the makers' files don't say, or say elsewhere.
MORE = {
    "clue_nrf52840_express": {
        "sketch": ((0x239A, 0x8071),),  # with a program from Arduino on it, as it leaves the factory
        "to_loader": "Press the small button on the back of the {} twice, quickly.",
        "to_safe": "Press the small button on the back of the {}. When the light blinks yellow, press it once more. Then try again.",
        "loader_file": {
            "version": (0, 11, 0),
            "url": "https://github.com/adafruit/Adafruit_nRF52_Bootloader/releases/download/0.11.0/update-clue_nrf52840_bootloader-0.11.0_nosd.uf2",
            "size": 77312,
            "sha256": "45e6b5b25b18588447f4dac1de3312371316cda47354274a667771f96141b174",
        },
        "loader_enough": (0, 6, 1),
        "loader_updates_itself": (0, 4, 0),
        "help": "https://learn.adafruit.com/adafruit-clue/update-bootloader",
        "held_low": ("P0", "P1", "P2"),  # resistors pull these to 0 V, so one with nothing on it reads 0
        "own_cable": True,  # sensors of its own hang on board.I2C()
    },
    # The same pins with a radio, and a design for the one runs on the other.
    "raspberry_pi_pico": {"also": ("raspberry_pi_pico_w",), **_WHITE_BUTTON},
    "raspberry_pi_pico_w": _WHITE_BUTTON,
    "raspberry_pi_pico2": {"also": ("raspberry_pi_pico2_w",), **_WHITE_BUTTON},
    "raspberry_pi_pico2_w": _WHITE_BUTTON,
    "cytron_motion_2350_pro": {"presses": ("GP20", "GP21"), "on_it": ("GP22", "GP23")},
}
_FILE = "https://downloads.circuitpython.org/bin/{0}/en_US/adafruit-circuitpython-{0}-en_US-{1}.{2}"
TRIED = ("clue_nrf52840_express", "raspberry_pi_pico", "raspberry_pi_pico_w", "raspberry_pi_pico2", "raspberry_pi_pico2_w")
NOT_YET = "nurb can't put a program on it yet."


@functools.cache
def _read():
    read = json.loads((pathlib.Path(__file__).with_name("board_data") / "boards.json").read_text(encoding="utf-8"))
    now, modules = read["circuitpython"], read["modules"]
    return {kind: _record(kind, it, now, modules) for kind, it in read["boards"].items()}


def _record(kind, it, now, modules):
    out = {
        "sketch": (), "loader": (), "measures": (), "maker": None, **CHIPS.get(it["chip"], {}), **{key: it[key] for key in ("name", "maker", "chip", "flash", "install", "carry", "pins") if key in it},
        "tried": kind in TRIED, "runs": tuple(map(tuple, it["usb"])), "modules": frozenset(m for n, m in enumerate(modules) if int(it["has"], 16) >> n & 1 and (m != "_bleio" or it["chip"].startswith(RADIO))), **MORE.get(kind, {}),
    }
    if "loader" in it:
        usb, out["loader_id"], label = it["loader"]
        out.update(loader=(tuple(usb),), **({"label": label} if label else {}))
    if "sha256" in it:
        url = _FILE.format(kind, now, "uf2" if it["install"] == "uf2" else "bin")
        out["python"] = {"version": tuple(map(int, now.split("."))), "url": url, "size": it["size"], "sha256": it["sha256"]}
    if it["chip"] not in CHIPS or it["carry"] != "drive" and it["install"] != "esp":
        out["why_not"] = NOT_YET
    return out


def _more():
    """The boards that take programs in Arduino's language, once they are open."""
    from . import board_arduino

    return board_arduino.BOARDS if board_arduino.OPEN else {}


class _Book(Mapping):
    """{id: record}, read when somebody first asks."""

    def __getitem__(self, kind):
        return more[kind] if kind in (more := _more()) else _read()[kind]

    def __iter__(self):
        return iter([*_read(), *_more()])

    def __len__(self):
        return len(_read()) + len(_more())


BOARDS = _Book()


def names(kind):
    """{every name a pin has in code, without "board.": what the board calls it}."""
    return {name: pin for pin, (_, *others) in BOARDS[kind]["pins"].items() for name in (pin, *others)}


def measures(kind):
    """The pins that read volts, as the board calls them."""
    known = BOARDS[kind]
    return [pin for pin, (its, *_) in known["pins"].items() if its in known["measures"]]


# A name that says what the board itself does with a pin. As it starts, its loader may switch such a pin too.
OWN = (
    (r"L|(\w+_)?LEDS?(_\w+)?|NEOPIXEL\w*|DOTSTAR\w*|APA102\w*|RGB\w*", "a light on the board"), (r"BUTTON\w*|BTN\w*|BOOT\w*|\w+_BUTTON", "a button on the board"),
    (r"(TFT|DISPLAY|LCD|OLED|EPD|MATRIX|MTX)_\w+", "its screen"), (r"(SD|SDCARD|SDIO)_\w+", "its card slot"), (r"SPEAKER\w*|BUZZER\w*|AMP_\w+", "its speaker"),
    (r"(MICROPHONE|MIC|PDM)_\w+", "its microphone"), (r"BATTERY\w*|VOLTAGE_MONITOR|VBAT\w*|VBUS_SENSE|SMPS_MODE", "watching its power"),
    (r"(ACCELEROMETER|IMU|GYRO|PROXIMITY)\w*", "its own sensor"), (r"(ESP|WIFI|CYW|FLASH|QSPI|CAM|CAMERA|USB_HOST|RFM|LORA|TOUCH)_\w+", "something on the board"),
)


def busy(kind, pin):
    """What the board itself does with a pin, for the person, or None."""
    return next((what for name in (pin, *BOARDS[kind]["pins"][pin][1:]) for named, what in OWN if re.fullmatch(named, name)), None)


def motor_pins(kind):
    """The pins a motor's driver may hang on, as the board calls them: allowed for its chip, and of no use to the board itself."""
    known = BOARDS[kind]
    return [pin for pin, (its, *_) in known["pins"].items() if its in known.get("motor_ok", ()) and not busy(kind, pin)]


def lacks(kind):
    """The modules that CircuitPython has on other boards and not on this one."""
    return frozenset().union(*(known["modules"] for known in BOARDS.values())) - BOARDS[kind]["modules"] if kind in BOARDS else frozenset()


def by_line(kind):
    """Whether nurb puts CircuitPython on this kind over its serial line (board_esp.py)."""
    known = BOARDS.get(kind, {})
    return known.get("install") == "esp" and known["carry"] == "serial" and "python" in known


# What people call a board that its own name doesn't say.
ALSO = {"sunton_esp32_2432S028": "2432S028R ESP32-2432S028R cheap yellow display CYD 2.8 inch touch screen"}


def find(asked_for):
    """[id] of up to five boards that somebody can mean by these words, the likeliest first: by name, maker and id. A word few boards have says the most."""
    asked, rank = words(asked_for), []
    every = [(kind, words(known["name"]), words(f"{known['name']} {known['maker'] or ''} {kind} {ALSO.get(kind, '')}")) for kind, known in BOARDS.items()]
    says = {}
    for word in asked:
        fits = [kind for kind, _, its in every if any(one == word or len(word) > 3 and one.startswith(word) for one in its)]
        for kind in fits:
            says[kind] = says.get(kind, 0) + math.log(1 + len(every) / len(fits))
    for n, (kind, name, _) in enumerate(every):
        if kind in says:
            rank.append((-says[kind], len(name - asked), n, kind))
    return [kind for *_, kind in sorted(rank)[:5]]


@functools.lru_cache(maxsize=1000)
def named(name):
    """The id of the one board whose whole name this is, with or without its maker's, or None: "XIAO ESP32C3" is one, and "XIAO" or a case for it isn't."""
    makers = set().union(*(words(known["maker"] or "") for known in BOARDS.values()))  # not each board says who makes it
    asked = words(name) - makers
    those = [kind for kind, known in BOARDS.items() if asked and words(known["name"]) - makers == asked]
    return those[0] if len(those) == 1 else None


def words(text):
    text = re.sub(r"\b(esp32|rp|nrf)[ _-]+(?=[a-z]?\d)", r"\1", text.lower().replace("_", " "))  # "ESP32-S3" and "esp32 s3" are one word
    return set(re.findall(r"[a-z]+(?=\d+\b)|[a-z0-9]+", text)) - {"the", "a", "an", "with", "board", "my", "small", "little", "from", "industries", "llc", "inc"}
