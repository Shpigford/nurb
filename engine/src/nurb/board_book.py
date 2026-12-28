"""The board book: what nurb knows of each kind of board it can put a program on.

What differs from chip to chip is CHIPS, by hand and with its reason. What differs from board to board is
board_data/boards.json: names, USB numbers, pins and the maker's file, taken from CircuitPython's own source by
scripts/gather_boards.py. So a new board is a line of data. Everything that asks about a board asks BOARDS, and what
nurb doesn't know is left out of a record and never guessed. A record is flat, with its chip's fields in it:

    name, maker    what people call it
    chip           its row in CHIPS
    install        how its own software gets on: "uf2", a file on its loader's drive
    carry          how a program gets on after that: "drive"
    runs, sketch, loader   its numbers on USB, (vendor, product), with CircuitPython on it, with another program, and in its
                   loader. Several each, and two boards can have the same, so a number alone proves nothing
    loader_id, label, by_id, bytes   what the loader's drive says, its name, its name on Linux, and its size
    to_loader, to_safe     what a person does with its button
    pins           {what the board calls a pin: [the chip's own pin, its other names in code...]}
    measures       the chip's pins that read volts
    held_low       the pins that a resistor on the board holds at 0 V
    also           the boards that a design for this one runs on too
    why_not        why nurb puts nothing on it, for the person
    python         the maker's file, with its size and hash. The only one nurb ever puts on

An id is CircuitPython's own name for the board. A design keeps it, so it is never taken away. Nothing is read until
somebody asks about a board, so nobody who only prints waits for it.
"""

import functools
import json
import pathlib
import re
from collections.abc import Mapping

CODE = re.compile(r"board\.[A-Za-z_][A-Za-z0-9_]{0,30}")  # a pin in code. nurb writes it into files that run on a board, so nothing else
_ROOM = 128 * 1024 * 1024  # what the boot program in these chips says of its made-up drive
_WHITE_BUTTON = {
    "to_loader": "Unplug the {}. Hold the white button on it down, plug it in again, then let go.",
    "to_safe": "Unplug the {} and plug it in again. Press its white button once, within a second. Then try again.",
}
_FOUR = ("GPIO26", "GPIO27", "GPIO28", "GPIO29")
CHIPS = {  # `measures` is from each chip's data sheet
    # The CLUE's
    "nrf52840": {
        "install": "uf2", "carry": "drive",
        "measures": ("P0_02", "P0_03", "P0_04", "P0_05", "P0_28", "P0_29", "P0_30", "P0_31"),
        "watchdog": "RAISE",  # RESET can never be switched off there
        "pages": 2,  # of its memory for programs, which is erased a page at a time
        "to_loader": "Press the small button on the back of the {} twice, quickly.",
        "to_safe": "Press the small button on the back of the {}. When the light blinks yellow, press it once more. Then try again.",
    },
    # The Pico's. Its loader is part of the chip: it can't be too old, and nothing can break it.
    "rp2040": {
        "install": "uf2", "carry": "drive", "measures": _FOUR,
        "sketch": ((0x2E8A, 0x0005), (0x2E8A, 0x000A), (0x2E8A, 0xF00A)),  # with MicroPython, or a program made with the maker's tools or Arduino
        "loader": ((0x2E8A, 0x0003),), "loader_id": "RPI-RP2", "label": "RPI-RP2", "by_id": "RPI_RP2", "bytes": _ROOM,
        "watchdog": "RESET",  # it has no other mode, and stopping the program switches it off
        "dog_most": 8,  # seconds
        "pages": 1, "adds": True,  # where nothing was written since the page was erased, it writes without erasing
        "loses": True,  # its loader gives no copy of the program that is on it
        **_WHITE_BUTTON,
    },
    # The Pico 2's. Its first edition, A2, has a fault the maker calls E9: a pin that is let go while it is between about 1.2
    # and 2.3 V stays there by itself, and only 8200 ohms to ground or less are sure to pull it down. It needs an input that
    # is switched on. CircuitPython switches it off with everything it lets go of, and a reset does too. So a motor's pin is
    # safe while a program drives it or has ended, and not when it makes an input of it: `sticks` has programs.py and the
    # pretend week look for that. nurb can't see which edition a board has.
    "rp2350": {
        "install": "uf2", "carry": "drive", "measures": _FOUR,
        "sketch": ((0x2E8A, 0x0009),),
        "loader": ((0x2E8A, 0x000F),), "loader_id": "RP2350", "label": "RP2350", "by_id": "RPI_RP2350", "bytes": _ROOM,
        "watchdog": "RESET", "dog_most": 8, "pages": 1, "adds": True, "loses": True, "sticks": True,
        **_WHITE_BUTTON,
    },
}
# What the makers' files don't say, or say elsewhere.
MORE = {
    "clue_nrf52840_express": {
        "sketch": ((0x239A, 0x8071),),  # with a program from Arduino on it, as it leaves the factory
        "loader": ((0x239A, 0x0071),),
        "loader_id": "nRF52840-CLUE-revA",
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
    "raspberry_pi_pico": {"also": ("raspberry_pi_pico_w",)},
    "raspberry_pi_pico2": {"also": ("raspberry_pi_pico2_w",)},
}
_FILE = "https://downloads.circuitpython.org/bin/{0}/en_US/adafruit-circuitpython-{0}-en_US-{1}.uf2"


@functools.cache
def _read():
    read = json.loads((pathlib.Path(__file__).with_name("board_data") / "boards.json").read_text(encoding="utf-8"))
    now = read["circuitpython"]
    return {
        kind: {
            "sketch": (), "loader": (), **CHIPS[it["chip"]], **{key: it[key] for key in ("name", "maker", "chip", "pins")}, "runs": tuple(map(tuple, it["usb"])),
            "python": {"version": tuple(map(int, now.split("."))), "url": _FILE.format(kind, now), "size": it["size"], "sha256": it["sha256"]},
            **MORE.get(kind, {}),
        }
        for kind, it in read["boards"].items()
    }


class _Book(Mapping):
    """{id: record}, read when somebody first asks."""

    def __getitem__(self, kind):
        return _read()[kind]

    def __iter__(self):
        return iter(_read())

    def __len__(self):
        return len(_read())


BOARDS = _Book()


def names(kind):
    """{every name a pin has in code, without "board.": what the board calls it}."""
    return {name: pin for pin, (_, *others) in BOARDS[kind]["pins"].items() for name in (pin, *others)}


def measures(kind):
    """The pins that read volts, as the board calls them."""
    known = BOARDS[kind]
    return [pin for pin, (its, *_) in known["pins"].items() if its in known["measures"]]
