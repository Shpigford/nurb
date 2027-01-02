"""The bought parts nurb knows by name, so nobody has to look them up or copy them: `known("air")`.

Every number was read at the maker's, and stands there in the words quoted beside it. Every size, hole and plug is from the
maker's own board file, and what is in the bag and how each cable ends from the maker's own photo, December 2026. A design takes
them with `known(name, soldered=True)`, and without it only for somebody who doesn't want to solder. What an agent reads about
each is its page in topics/parts, and what a program does with it is in ready/ under the same name.

A design keeps the name, so a name that was here once stays, with the same pins.
"""

import functools
import json
import pathlib
import re

from . import battery_kinds, board_arduino, board_book, board_paint, board_press, circuit, footprints, going_online, moving, part_face, recall, thing_names
from .electronics import Component, _join, back, bridge, component, device, ground, io, need, out, pad, plug, supply, switch, wire

SHEET = "https://datasheets.raspberrypi.com/pico/pico-datasheet.pdf"
SHEET_2 = "https://datasheets.raspberrypi.com/pico/pico-2-datasheet.pdf"
SHEET_W = "https://datasheets.raspberrypi.com/picow/pico-w-datasheet.pdf"
SHEET_2_W = "https://datasheets.raspberrypi.com/picow/pico-2-w-datasheet.pdf"
DRIVER_PINS = "https://learn.adafruit.com/adafruit-mosfet-driver/pinouts"
PUMP_PAGE = "https://www.dfrobot.com/product-2321.html"
GUIDE = "https://learn.adafruit.com/adafruit-clue/pinouts"
CLUE_BOARD = "https://github.com/adafruit/Adafruit-CLUE-PCB"
BUCK_BOARD = "https://github.com/adafruit/Adafruit-Bonsai-Buckaroo-PCB"
BOARD_FILE = "the maker's own board file"
QWIIC = ("What every board with this plug runs on", "https://www.sparkfun.com/qwiic", "Boards must be 3.3V")
LEFT = ("GP0", "GP1", "GND", "GP2", "GP3", "GP4", "GP5", "GND", "GP6", "GP7", "GP8", "GP9", "GND", "GP10", "GP11", "GP12", "GP13", "GND", "GP14", "GP15")
RIGHT = ("VBUS", "VSYS", "GND", "EN", "3V3", "VREF", "GP28", "GND", "GP27", "GP26", "RUN", "GP22", "GND", "GP21", "GP20", "GP19", "GP18", "GND", "GP17", "GP16")
GP = tuple(p for p in (*LEFT, *RIGHT) if p.startswith("GP"))
USED = (*GP, "VSYS", "3V3", "GND")
# A Pico as it sits in the screw board, seen from above: its pins go down, and their names are on its other side.
FROM_ABOVE = {"name": "Pico", "size": [21, 51], "color": "green", "corner": 1, "pieces": [
    *({"piece": "pins", "names": [""] * 20, "pins": [p if p in USED else "" for p in side], "from": [x, 1.37], "to": [x, 49.63], "high": 1} for side, x in ((LEFT, 1.61), (RIGHT, 19.39))),
    {"piece": "usb", "at": [6.5, -1.3], "size": [8, 5.6], "side": "top"}, {"piece": "button", "at": [6.9, 11.6], "size": 3, "name": "BOOTSEL"}, {"piece": "chip", "at": [7, 21.5], "size": [7, 7]},
]}
COLORS = part_face.SMALL_PLUG
CABLE = tuple(COLORS)  # the small plug's four, in their order, on every board that has one


def chips_up(piece, record):
    """Turns the shape of a Pico over that sits in a board, its pins down: there its chips and its port look to the front. `true_shape()`
    can't know that. Only what goes on to join the two does."""
    if (paint := board_paint.of(piece)) is None or not paint.left:
        return
    shape = piece.location * paint.location.inverse() * true_shape(Component(record["name"], {**record, "face": part_face.clean(FROM_ABOVE)}))
    piece.wrapped, piece._nurb_color, piece._nurb_paint = shape.wrapped, shape._nurb_color, shape._nurb_paint


# ---------------------------------------------------------------- boards a program goes on


def _pico(name="Raspberry Pi Pico H, with its pins already on", kind="raspberry_pi_pico", sheet=SHEET, chip="RP2040"):
    return component(
        name,
        pins={
            "USB": need(5.0, low=1.8, high=5.5, end="usb-micro"), "USB GND": ground(end="usb-micro"), "VSYS": supply(5.0, gives=500, fed=["USB"], end="pin"),
            "3V3": supply(3.3, gives=300, fed=["USB"], converter=True, end="pin"), "GND": ground(end="pin", count=8),
            **{p: io(3.3, code=f"board.{p}", analog=p in ("GP26", "GP27", "GP28"), end="pin") for p in GP},
            "GP4": io(3.3, code="board.GP4", bus="i2c.sda", end="pin"), "GP5": io(3.3, code="board.GP5", bus="i2c.scl", end="pin"),
        },
        runs=kind,
        sources=[
            ("What 3V3 gives", sheet, f"3V3 is the main 3.3 V supply to {chip} and its I/O"),
            ("How much of it", sheet, f"it is recommended to keep the load on this pin {'under' if kind.endswith('_w') else 'less than'} 300 mA"),
            ("What it runs from", sheet, "VSYS is the main system input voltage, which can vary in the allowed range 1.8 V to 5.5 V"),
            ("The plug's 5 V", sheet, "VBUS is the micro-USB input voltage, connected to micro-USB port pin 1. This is nominally 5 V"),
        ],
        unsure=["How much VSYS may give. nurb plans with 500 mA"],
        face={"name": "Pico", "size": [21, 51], "color": "green", "corner": 1, "pieces": [
            # Seen from below: there its pins stick out, and there their names are printed. So left and right are the other way round.
            {"piece": "pins", "names": list(RIGHT), "pins": [p if p in USED else "" for p in RIGHT], "from": [1.61, 1.37], "to": [1.61, 49.63], "header": True},
            {"piece": "pins", "names": list(LEFT), "pins": [p if p in USED else "" for p in LEFT], "from": [19.39, 1.37], "to": [19.39, 49.63], "header": True},
            {"piece": "usb", "at": [6.5, -1.3], "size": [8, 1.6], "side": "top"},
        ]},
    )


def _pico_2():
    """The newer one, with the same pins in the same places."""
    return _pico("Raspberry Pi Pico 2 H, with its pins already on", "raspberry_pi_pico2", SHEET_2, "RP2350")


def _pico_w():
    """The one with Wi-Fi, and the same pins in the same places."""
    return _pico("Raspberry Pi Pico WH, with Wi-Fi and its pins already on (5544)", "raspberry_pi_pico_w", SHEET_W)


def _pico_2_w():
    return _pico("Raspberry Pi Pico 2 WH, with Wi-Fi and its pins already on (6315)", "raspberry_pi_pico2_w", SHEET_2_W, "RP2350")


def _arduino(name, kind, face, link, board_file, *, usb, end, printed, fuse, extra=(), count=2):
    """An Uno or a Nano: 5 V on every pin, where all else nurb knows by name takes 3.3 V."""
    sheet = "https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf"
    analog = {f"A{n}": n for n in range(8 if kind == "arduino_nano" else 6)}
    return component(
        name,
        pins={
            "USB": need(5.0, low=4.5, high=5.5, end=usb), "USB GND": ground(end=usb),
            "5V": supply(5.0, gives=400, fed=["USB"], end=end), "3V3": supply(3.3, gives=50, fed=["USB"], end=end, label=printed), "GND": ground(end=end, count=count),
            # Each reads as on from 0.6 of 5 V. The first two are the cable's.
            **{f"D{n}": io(5.0, gives=20, reads=3.0, code=f"board.D{n}", end=end, label=str(n) if kind == "arduino_uno" else None, busy="the cable to the computer" if n < 2 else None) for n in range(14)},
            **{pin: io(5.0, gives=None if n > 5 else 20, reads=3.0, code=f"board.{pin}", analog=True, bus={4: "i2c.sda", 5: "i2c.scl"}.get(n), end=end, busy="reading volts, and it can do nothing else" if n > 5 else None) for pin, n in analog.items()},
        },
        runs=kind,
        sources=[
            ("Its pins and what is printed there", link), ("How big it is, its holes and where its pins are", board_file),
            ("What a pin gives", sheet, "Although each I/O port can source more than the test conditions (20mA at VCC = 5V"), *extra,
        ],
        unsure=[fuse, "From how many volts its pins count a signal as on. Its data sheet says 0.6 of what the chip runs on, which is 3 V here", f"How much {printed} gives. nurb plans with 50 mA", "How far USB may be from 5 V. nurb plans with 4.5 to 5.5 V", "Whether theirs is one of the many copies. Most have the same pins in the same places"],
        face=face,
    )


def _uno():
    """Seen from above, its USB plug to the left, as its names are read."""
    row = lambda names, x, y, go: {"piece": "pins", "names": names, "pins": [f"D{p}" if p.isdigit() else "3V3" if p == "3.3V" else p if p in ("5V", "GND", *(f"A{n}" for n in range(6))) else "" for p in names],  # noqa: E731
                                   "from": [x, y], "to": [round(x + 2.54 * (len(names) - 1), 2), y], "header": True, "sunk": True, "names_go": go}
    return _arduino(
        "Arduino Uno R3, or a copy of it", "arduino_uno",
        {"name": "Uno", "size": [68.6, 53.3], "color": "blue", "corner": 1, "pieces": [
            row(["SCL", "SDA", "AREF", "GND", "13", "12", "11", "10", "9", "8"], 18.8, 2.54, "below"), row(["7", "6", "5", "4", "3", "2", "1", "0"], 45.72, 2.54, "below"),
            row(["", "IOREF", "RESET", "3.3V", "5V", "GND", "GND", "VIN"], 27.94, 50.8, "above"), row(["A0", "A1", "A2", "A3", "A4", "A5"], 50.8, 50.8, "above"),
            {"piece": "usb", "at": [-6.2, 9.2], "size": [16, 12], "side": "left"}, {"piece": "box", "at": [-1.8, 40.4], "size": [14, 9], "color": "black", "high": 11},
            {"piece": "chip", "at": [28.6, 33], "size": [35.5, 8]}, {"piece": "button", "at": [6.4, 3.9], "size": 4, "name": "RESET"}, {"piece": "word", "at": [46, 22], "says": "UNO", "high": 4},
            {"piece": "hole", "at": [[15.24, 2.54], [66.04, 17.78], [66.04, 45.72], [13.97, 50.8]], "across": 3.2},
        ]},
        "https://docs.arduino.cc/resources/datasheets/A000066-datasheet.pdf", "https://content.arduino.cc/assets/UNO-TH_Rev3e-reference.zip", usb="usb-b", end="socket", printed="3.3V", count=3,
        fuse="How much 5V gives. Its fuse lets 500 mA through for everything, and nurb plans with 400 mA",
        extra=[("It runs on the plug's 5 V", "https://docs.arduino.cc/resources/datasheets/A000066-datasheet.pdf", "Reference for digital logic V - connected to 5V")],
    )


def _nano():
    """Seen from above, its USB plug up. Its pins point down and its names are on this side."""
    left = ["D13", "3V3", "REF", "A0", "A1", "A2", "A3", "A4", "A5", "A6", "A7", "5V", "RST", "GND", "VIN"]
    right = ["D12", "D11", "D10", "D9", "D8", "D7", "D6", "D5", "D4", "D3", "D2", "GND", "RST", "RX0", "TX1"]
    pins = lambda names: [{"RX0": "D0", "TX1": "D1", "REF": "", "RST": "", "VIN": ""}.get(p, p) for p in names]  # noqa: E731
    return _arduino(
        "Arduino Nano, or a copy of it, with its pins already on", "arduino_nano",
        {"name": "Nano", "size": [17.8, 43.2], "color": "blue", "corner": 0.5, "pieces": [
            *({"piece": "pins", "names": names, "pins": pins(names), "from": [x, 3.81], "to": [x, 39.37], "high": 1} for names, x in ((left, 1.27), (right, 16.51))),
            {"piece": "usb", "at": [5.0, -1.4], "size": [7.8, 9], "side": "top"}, {"piece": "chip", "at": [5.4, 11.8], "size": [7, 7]}, {"piece": "button", "at": [6.9, 22.6], "size": 3.4, "name": "RST"},
            {"piece": "hole", "at": [[1.27, 1.27], [16.51, 1.27], [1.27, 41.91], [16.51, 41.91]], "across": 1.65},
        ]},
        "https://docs.arduino.cc/resources/datasheets/A000005-datasheet.pdf", "https://content.arduino.cc/assets/Nano-reference.zip", usb="usb-mini", end="pin", printed="3V3",
        fuse="How much 5V gives. Its fuse is for 500 mA, and nurb plans with 400 mA",
        extra=[("Its logic is 5 V", "https://docs.arduino.cc/resources/datasheets/A000005-datasheet.pdf", "supported by the chip with UART TTL (5V), I2C (TWI) and SPI.")],
    )


def _pico_on_batteries():
    """The same board, fed at VSYS by batteries and not by its USB plug."""
    kind = _pico()
    pins = {p: it for p, it in kind.record["pins"].items() if not p.startswith("USB")}
    pins["VSYS"] = need(low=1.8, high=5.5, end="pin")
    pins["3V3"] = supply(3.3, gives=300, fed=["VSYS"], converter=True, end="pin")
    record = {**kind.record, "pins": {p: dict(it) for p, it in pins.items()}}
    return Component(record["name"], record)


def _clue():
    return component(
        "Adafruit CLUE (4500)",
        pins={
            "USB": need(5.0, low=4.35, high=5.5, end="usb-micro"), "USB GND": ground(end="usb-micro"), "BAT": need(low=3.0, high=6.0, end="ph2"), "BAT GND": ground(end="ph2"),
            "QT 3V": supply(3.3, gives=250, fed=["USB", "BAT"], end="qt"), "QT GND": ground(end="qt"),
            "QT SDA": io(3.3, code="board.SDA", bus="i2c.sda", pulls_up=4700, pulls_to="QT 3V", end="qt"), "QT SCL": io(3.3, code="board.SCL", bus="i2c.scl", pulls_up=4700, pulls_to="QT 3V", end="qt"),
            "0": io(3.3, code="board.P0", analog=True, at=(4.4, 7), end="screw"),
            "1": io(3.3, code="board.P1", analog=True, at=(14.3, 7), end="screw"),
            "2": io(3.3, code="board.P2", analog=True, at=(25.9, 7), end="screw"),
            "3V": supply(3.3, gives=250, fed=["USB"], at=(37.4, 7), end="screw"),
            "GND": ground(at=(47.4, 7), end="screw"),
        },
        one_of=[("USB", "BAT")],
        runs="clue_nrf52840_express",
        sources=[("Pins and what they are called in code. Power from 3 to 6 V", GUIDE, "Power the CLUE from any 3V-6V power source"), ("Its regulator gives 3.3 V", "https://www.diodes.com/assets/Datasheets/AP2112.pdf", "fixed output voltage of 1.2V, 1.8V, 2.5V, 2.6V, or 3.3V"), ("Where the pins sit, the regulator, the resistors that hold pins 0 to 2 at 0 V", CLUE_BOARD), ("4700 ohms on QT SDA and QT SCL", BOARD_FILE)],
        unsure=["What the 3V pad may give. The regulator does 600 mA for the board and the wires together, and gets hot before that, so nurb plans with 250 mA", "How much the board itself draws. nurb keeps 250 mA free for it", "How far USB may be from 5 V. nurb plans with 4.35 to 5.5 V"],
        face={
            "name": "CLUE",
            "size": [51.4, 42], "color": "black", "corner": 2.6,
            "pieces": [
                {"piece": "edge", "names": ["0", "1", "2", "3V", "GND"], "x": [4.1, 14.1, 25.6, 37.2, 47.3], "y": 35, "across": 4, "deep": 5},
                {"piece": "screen", "at": [9.4, 4.2], "size": [29.4, 26.6], "ribbon": "left"},
                {"piece": "button", "at": [5.6, 21], "name": "A"},
                {"piece": "button", "at": [45.6, 21], "name": "B"},
                {"piece": "light", "at": [[18.9, 1.9], [32.3, 1.9]]},
                {"piece": "chip", "at": [23.6, 0.8], "size": [4, 2.4]},
                {"piece": "word", "says": "CLUE", "at": [45.3, 6.6], "high": 3},
                # On its back, at the upper edge
                {"piece": "plug", "at": [31.3, -2.9], "size": [6, 3.4], "names": list(CABLE), "printed": False},
                {"piece": "plug", "at": [2.9, -2.9], "size": [7, 3.4], "names": ["BAT", "BAT GND"], "printed": False},
            ],
        },
    )


# ---------------------------------------------------------------- what joins them


def _screws():
    names = lambda side: [p if p in USED else "" for p in side]  # noqa: E731
    printed = {"3V3": "3V", "VSYS": "VS", "VBUS": "VB", "VREF": "Vr", "RUN": "R", "GP26": "A0", "GP27": "A1", "GP28": "A2", **{f"GP{n}": str(n) for n in range(23)}}
    rows = lambda side, x: [  # noqa: E731
        {"piece": "terminal", "at": [x, 0.4 + 25.9 * half], "size": [6.8, 25.4], "wires_from": "left" if x < 20 else "right", "kind": "screw", "color": "green", "names_on": True,
         "names": [printed.get(p, p) for p in side[10 * half:10 * half + 10]], "pins": [f"{p} screw" if p else "" for p in names(side)[10 * half:10 * half + 10]]} for half in (0, 1)]
    return component(
        "Screw board for a Pico, Adafruit Terminal PiCowbell (5907)",
        pins={
            **{p: pad(end="socket", count=8 if p == "GND" else 1) for p in USED},
            **{f"{p} screw": pad(end="screw", label=printed.get(p, p), count=8 if p == "GND" else 1) for p in USED},
            **{p: pad(end="qt") for p in CABLE},
        },
        same=[*((p, f"{p} screw") for p in USED if p not in ("GND", "3V3", "GP4", "GP5")), ("GND", "GND screw", "QT GND"), ("3V3", "3V3 screw", "QT 3V"), ("GP4", "GP4 screw", "QT SDA"), ("GP5", "GP5 screw", "QT SCL")],
        sources=[("A screw for each pin, sockets already on it, and the small plug", "https://www.adafruit.com/product/5907", "Provides 3V, GND, IO4 (SDA), and IO5 (SCL)")],
        face={"name": "Screw board", "size": [43.2, 52.1], "color": "black", "corner": 1, "pieces": [
            *rows(LEFT, 4.4), *rows(RIGHT, 32),
            *({"piece": "pins", "names": [""] * 20, "pins": names(side), "from": [x, 1.9], "to": [x, 50.2], "header": True} for side, x in ((LEFT, 12.7), (RIGHT, 30.5))),
            {"piece": "plug", "at": [18.6, 0], "size": [6, 5], "names": list(CABLE[::-1]), "printed": False},
            {"piece": "hole", "at": [[2.5, 2.5], [40.7, 2.5], [2.5, 49.5], [40.7, 49.5]], "across": 2.5},
        ]},
    )


def _expander():
    """A Pico in the middle, and each of its pins twice beside it: "GP5 a" right of it, for what is pushed on, and "GP5 b" left of it, for wires."""
    own = {"b": {("L", 7): "GND by GP5", ("R", 12): "GND by GP22"}}  # one wire goes on one pin, so the two for wires to ground have names of their own
    rows = [("R", 9.5, "b", "left"), ("L", 27.26, "b", "right"), ("L", 42.86, "", "left"), ("R", 60.64, "", "right"), ("R", 76.24, "a", "left"), ("L", 94.0, "a", "right")]
    names = {"L": LEFT, "R": RIGHT}
    # Each set of pins has the four holes of a Pico round its middle, 47 x 11.4 mm apart: the drawing shows them and gives no size.
    holes = [[round(x + dx, 2), y] for x in (18.38, 51.75, 85.12) for dx in (-5.7, 5.7) for y in (6.0, 53.0)]
    return component(
        "Pico expander, Waveshare Pico-Dual-Expander (19343)",
        pins={
            **{p: pad(end="socket", count=8 if p == "GND" else 1) for p in dict.fromkeys((*LEFT, *RIGHT))},
            **{f"{p} a": pad(end="pin", count=8 if p == "GND" else 1, label=p) for p in dict.fromkeys((*LEFT, *RIGHT))},
            **{f"{p} b": pad(end="pin", count=6 if p == "GND" else 1, label=p) for p in dict.fromkeys((*LEFT, *RIGHT))},
            "GND by GP5": pad(end="pin", label="GND"), "GND by GP22": pad(end="pin", label="GND"),
        },
        same=[(p, f"{p} a", f"{p} b", *(("GND by GP5", "GND by GP22") if p == "GND" else ())) for p in dict.fromkeys((*LEFT, *RIGHT))],
        sources=[
            ("Sockets for a Pico in the middle, and the same pins twice beside it", "https://www.waveshare.com/pico-dual-expander.htm", "Two sets of 2x20 male header, allows connecting more Raspberry Pi Pico expansion modules"),
            ("How big it is, and where its pins are", "https://www.waveshare.com/img/devkit/accBoard/Pico-Dual-Expander/Pico-Dual-Expander-details-size.jpg"),
        ],
        unsure=["How high its sockets and pins stand. nurb plans with 8.5 mm, as such rows usually are", "Its screw holes to the last tenth: they are read off the drawing, at the places of a Pico's own"],
        face={"name": "Pico expander", "size": [103.5, 59.0], "color": "black", "corner": 2, "pieces": [
            *({"piece": "pins", "names": list(names[side]), "pins": [own.get(row, {}).get((side, n), f"{p} {row}".strip()) for n, p in enumerate(names[side])], "from": [x, 5.37], "to": [x, 53.63], "header": True, "names_go": go} for side, x, row, go in rows),
            {"piece": "word", "says": "USB", "at": [51.75, 6], "high": 2.2}, {"piece": "word", "says": "MCU", "at": [51.75, 30], "high": 2.6},
            {"piece": "word", "says": "Pico-Dual-Expander", "at": [18.4, 29.5], "high": 2.4, "turned": True},
            {"piece": "hole", "at": holes, "across": 2.1},
        ]},
    )


def _breadboard():
    """With a Pico over its middle, its USB port at row 1. Then two holes of each row are left beside it: a and b, i and j."""
    down = lambda n: round(4.47 + 2.54 * n, 2)  # noqa: E731
    pins = lambda side: [f"{p} row" if p in USED else "" for p in side]  # noqa: E731
    columns = [("a", 13.66, LEFT), ("b", 16.2, LEFT), ("i", 38.8, RIGHT), ("j", 41.34, RIGHT)]
    return component(
        "Breadboard with 400 holes, Adafruit half size (64)",
        pins={**{p: pad(end="socket", count=8 if p == "GND" else 1) for p in USED}, **{f"{p} row": pad(end="socket", count=16 if p == "GND" else 2) for p in USED}},
        same=[(p, f"{p} row") for p in USED],
        sources=[("How big it is, and that nothing is soldered", "https://www.adafruit.com/product/64", "Dimensions: 82.6mm x 55mm"), ("The five holes beside each other in a half row are one piece of metal", "seen on every breadboard")],
        face={"name": "Breadboard", "size": [55, 82.6], "color": "white", "corner": 1, "thick": 9.3, "pieces": [
            *({"piece": "pins", "names": [f"{letter}{n}" for n in range(1, 21)], "pins": pins(side), "from": [x, down(0)], "to": [x, down(19)], "quiet": True} for letter, x, side in columns),
            *({"piece": "pins", "names": [""] * 20, "pins": [p if p in USED else "" for p in side], "from": [x, down(0)], "to": [x, down(19)], "quiet": True} for x, side in ((18.61, LEFT), (36.39, RIGHT))),
            *({"piece": "pins", "names": [""] * 10, "from": [x, down(20)], "to": [x, down(29)], "quiet": True} for x in (13.66, 16.2, 18.74, 21.28, 23.82, 31.18, 33.72, 36.26, 38.8, 41.34)),
            *({"piece": "word", "at": [x, down(n - 1) + 0.6], "says": str(n), "high": 1.6} for n in (1, 5, 10, 15, 20, 25, 30) for x in (10.6, 44.4)),
            *({"piece": "word", "at": [x, 2.4], "says": letter, "high": 1.6} for letter, x, _ in columns),
        ]},
    )


def _breadboard_alone():
    """The same one with nothing on it, for an Uno: every half row is a name, and its five holes are the places for wires."""
    down = lambda n: round(4.47 + 2.54 * n, 2)  # noqa: E731
    halves = {"left": [("a", 13.66), ("b", 16.2), ("c", 18.74), ("d", 21.28), ("e", 23.82)], "right": [("f", 31.18), ("g", 33.72), ("h", 36.26), ("i", 38.8), ("j", 41.34)]}
    return component(
        "Breadboard with 400 holes, Adafruit half size (64)",
        pins={f"{n} {side}": pad(end="socket", count=5) for side in halves for n in range(1, 31)},
        sources=_breadboard().record["sources"],
        face={"name": "Breadboard", "size": [55, 82.6], "color": "white", "corner": 1, "thick": 9.3, "pieces": [
            *({"piece": "pins", "names": [f"{letter}{n}" for n in range(1, 31)], "pins": [f"{n} {side}" for n in range(1, 31)], "from": [x, down(0)], "to": [x, down(29)], "quiet": True} for side, columns in halves.items() for letter, x in columns),
            *({"piece": "word", "at": [x, down(n - 1) + 0.6], "says": str(n), "high": 1.6} for n in (1, 5, 10, 15, 20, 25, 30) for x in (10.6, 44.4)),
            *({"piece": "word", "at": [x, 2.4], "says": letter, "high": 1.6} for columns in halves.values() for letter, x in columns),
        ]},
    )


def _cable(mm=300):
    return component(
        f"Small 4-pin cable, Qwiic or STEMMA QT, {mm} mm ({ {300: 'Adafruit 5384', 500: 'SparkFun PRT-17257'}[mm]})",
        pins={f"{COLORS[p]} {n}": pad(end="qt") for n in (1, 2) for p in CABLE},
        same=[(f"{COLORS[p]} 1", f"{COLORS[p]} 2") for p in CABLE],
        sources=[("The same four wires at both ends", "https://www.sparkfun.com/qwiic", "All cables must follow the same color scheme")],
    )


def _cable_to_sockets():
    return component(
        "Cable with four sockets, SparkFun Qwiic CAB-17261",
        pins={**{f"{c} plug": pad(end="qt") for c in COLORS.values()}, **{c: pad(end="socket") for c in COLORS.values()}},
        same=[(f"{c} plug", c) for c in COLORS.values()],
        sources=[("A plug at one end, four single sockets at the other, 150 mm", "https://www.sparkfun.com/flexible-qwiic-cable-female-jumper-4-pin.html", "female Qwiic JST connector on one end and female connectors on the other")],
    )


def _cable_to_pins():
    return component(
        "Cable with four pins, SparkFun Qwiic PRT-17912",
        pins={**{f"{c} plug": pad(end="qt") for c in COLORS.values()}, **{c: pad(end="pin") for c in COLORS.values()}},
        same=[(f"{c} plug", c) for c in COLORS.values()],
        sources=[("A plug at one end, four single pins at the other, 150 mm", "https://www.sparkfun.com/flexible-qwiic-cable-breadboard-jumper-4-pin.html", "female Qwiic JST connector on one end and a breadboard hookup pigtail on the other")],
    )


def _charger():
    return component(
        "USB charger, 2.4 A or more, and a micro USB data cable", pins={"USB": supply(5.0, gives=2400, end="usb-micro"), "GND": ground(end="usb-micro")}, sources=[("5 V, 2.4 A or more", "printed on the charger")],
    )


def _batteries():
    link = "https://www.adafruit.com/product/4779"
    return component(
        "Holder for 3 AA batteries with a switch and a small plug (4779)",
        pins={"red": supply(4.5, gives=1000, end="ph2"), "black": ground(end="ph2")},
        sources=[("What three batteries give", link, "the output will range from 4.5V with new batteries to 3.3V at the end of life")],
        unsure=["How much red may give. Three good AA batteries give 1000 mA, and nurb plans with that"],
        face={"name": "Batteries", "size": [48.3, 77.6], "color": "black", "corner": 3, "thick": 18, "pieces": [
            {"piece": "lead", "names": ["red", "black"], "at": [41, 0], "side": "top", "around": "none"}, {"piece": "word", "at": [24, 52], "says": "3 AA", "high": 6},
            # Its switch is in the narrow side, and only the words for it are on this one. The lid under the line slides off.
            {"piece": "word", "at": [6, 4.4], "says": "ON", "high": 2.4}, {"piece": "word", "at": [21, 4.4], "says": "OFF", "high": 2.4}, {"piece": "line", "from": [0, 20.5], "to": [48.3, 20.5]}, {"piece": "word", "at": [24, 27], "says": "OPEN", "high": 3}]},
        cells=("AA battery", 3, "Slide the holder's lid off, the way its arrow points."),
    )


def _batteries_with_wires():
    link = "https://www.adafruit.com/product/771"
    return component(
        "Holder for 3 AA batteries, waterproof, with a switch and bare wires (771)",
        pins={"red": supply(4.5, gives=1000, end="bare"), "black": ground(end="bare")},
        sources=[("What three batteries give", link, "Use with any alkaline or rechargeable batteries for about 4.5V output")],
        unsure=["How much red may give. Three good AA batteries give 1000 mA, and nurb plans with that"],
        face={"name": "Batteries", "size": [63, 77], "color": "black", "corner": 4, "thick": 20, "pieces": [
            {"piece": "lead", "names": ["red", "black"], "at": [44, 0], "side": "top", "around": "none"}, {"piece": "word", "at": [31, 42], "says": "3 AA", "high": 6},
            {"piece": "round", "at": [17, 6], "across": 5, "kind": "plain", "color": "gray"}, {"piece": "word", "at": [17, 13], "says": "ON OFF", "high": 2}]},
        cells=("AA battery", 3, "Open the holder's four small screws."),
    )


# {mAh: (Adafruit's number, [width, length, thickness] at the most its maker's sheet allows, mA out of it, mA into it, its volts when it
# switches itself off, its sheet, what the sheet says of the current)}. The shop's sizes are smaller, and a real one can be as big as this.
LITHIUM = {
    150: (1317, [20.3, 26.1, 4.3], 150, 150, 3.0, "1317/C1515_-_Li-Polymer_402025_150mAh_3.7V_with_PCM.pdf", "discharge current 1 C5A"),
    500: (1578, [30.1, 36.0, 5.1], 500, 500, 3.0, "1578/Datasheet.pdf", "discharge current 1 C5A"),
    1200: (258, [35.3, 62.3, 5.3], 1200, 500, 3.0, "258/C101-_Li-Polymer_503562_1200mAh_3.7V_with_PCM_APPROVED_8.18.pdf", "discharge current 1 C5A"),
    2500: (328, [50.5, 62.5, 8.1], 1500, 1200, 2.8, "328/LP785060+2500mAh+3.7V+20190510.pdf", "Discharging Current 1500mA"),
}


def _lithium(mah=500):
    number, (w, h, thick), out, into, empty, sheet, said = LITHIUM[mah]
    link = f"https://www.adafruit.com/product/{number}"
    return component(
        f"Lithium battery, {mah} mAh, with a plug ({number})",
        pins={"red": supply(4.2, empty=empty, gives=out, end="ph2"), "black": ground(end="ph2")},
        sources=[
            ("From full on", link, "The output ranges from 4.2V when completely charged to 3.7V"), ("When its protection switches it off", link, f"the battery will cut out when completely dead at {'~' if mah == 2500 else ''}{empty:.1f}V"),
            ("How fast it may be charged", link, f"to recharge them and at a rate of {into}mA or less"), ("How much it gives, and how big it is", f"https://cdn-shop.adafruit.com/product-files/{sheet}", said),
            ("Its plug", link, "Polarity matches all Adafruit LiPoly/LiIon chargers and boards"),
        ],
        unsure=[] if mah == 2500 else [f"How many mA red may give, in so many words: its sheet says 1 C, which is {out} mA here"],
        face={"name": "Battery", "size": [w, h], "color": "silver", "corner": 1, "thick": thick, "pieces": [
            {"piece": "box", "at": [0.2, 0.2], "size": [round(w - 0.4, 1), 3.2], "color": "orange", "high": 0.01},
            {"piece": "lead", "names": ["black", "red"], "at": [round(w / 2, 1), 0], "side": "top", "around": "none"},
            {"piece": "word", "at": [round(w / 2, 1), round(h / 2, 1)], "says": f"{mah} mAh", "high": 3.2}, {"piece": "word", "at": [round(w / 2, 1), round(h / 2 + 6, 1)], "says": "3.7 V", "high": 3.2}]},
        battery={"kind": "lithium", "mah": mah, "charge": into, "protected": True, "plug": "Adafruit"},
    )


def lithium_page(*said):
    """The shop's page of the size these words name, like "1200 mAh" or its number, 258. Without one it is the size known("lithium") has."""
    words = " ".join(said)
    mah = next((mah for mah, (number, *_) in LITHIUM.items() if re.search(rf"\b{mah} ?mAh\b|\b{number}\b", words.replace(",", ""), re.I)), 500)
    return f"https://www.adafruit.com/product/{LITHIUM[mah][0]}"


def _diode():
    """What lets the current of batteries out and none of a USB cable's in: the circuit Raspberry Pi draws for a Pico."""
    shop = "https://www.sparkfun.com/products/10926"
    return component(
        "Schottky diode, like a 1N5819 (SparkFun COM-10926)",
        pins={"plain leg": need(high=40, end="bare"), "striped leg": supply(4.2, gives=1000, fed=["plain leg"], end="bare")},
        sources=[
            ("What it may carry", shop, "This 1A 40V Schottky diode is ideal for use with motor drivers"),
            ("The stripe is where the current comes out", "https://www.onsemi.com/pdf/datasheet/1n5817-d.pdf", "Polarity: Cathode Indicated by Polarity Band"),
            ("The way into a Pico beside USB", SHEET, "The simplest way to safely add a second power source to Pico is to feed it into VSYS via another Schottky diode"),
        ],
        unsure=["How much is left at its striped leg. It takes about 0.3 V, and nurb counts on 4.2 V behind three AA batteries"],
        face={"name": "Diode", "size": [5.2, 2.7], "color": "black", "corner": 0.4, "thick": 2.7, "pieces": [
            {"piece": "lead", "names": ["plain leg"], "at": [5.2, 1.35], "side": "right", "around": "none"}, {"piece": "lead", "names": ["striped leg"], "at": [0, 1.35], "side": "left", "around": "none"},
            {"piece": "box", "at": [1.4, 0], "size": [0.8, 2.7], "color": "silver"}]},
    )


# ---------------------------------------------------------------- parts on the cable


def _on_cable(name, size, holes, pieces, *, draws, ohms, address, sources, unsure=(), color="red", corner=1.0, called=None, plugs=None, peak=None):
    """A board with the small plug at both sides, so the next one goes on it."""
    w, h = size
    plugs = plugs or [([w - 4.8, h / 2 - 3], [4.8, 6]), ([0, h / 2 - 3], [4.8, 6])]
    return component(
        name,
        pins={
            "QT 3V": need(3.3, takes=draws, end="qt", count=2, **({"peak": peak} if peak else {})), "QT GND": ground(end="qt", count=2),
            "QT SDA": io(3.3, bus="i2c.sda", pulls_up=ohms, pulls_to="QT 3V", end="qt", count=2), "QT SCL": io(3.3, bus="i2c.scl", pulls_up=ohms, pulls_to="QT 3V", end="qt", count=2),
        },
        address=address, sources=[*sources, (f"{ohms} ohms on QT SDA and QT SCL", BOARD_FILE)], unsure=unsure,
        face={"name": called, "size": list(size), "color": color, "corner": corner, "pieces": [
            {"piece": "hole", "at": [list(p) for p in holes[0]], "across": holes[1]},
            *({"piece": "plug", "at": at, "size": big, "names": list(_order(at, big, size)), "printed": False} for at, big in plugs), *pieces]},
    )


def _order(at, big, size):
    """Which wire is where in a small plug, from the left or the top. In the makers' board files the black one is at the
    top of a plug at the left edge, and each other edge is that one turned."""
    (x, y), (across, down), (w, h) = at, big, size
    if across > down:
        return CABLE if y > h / 2 else CABLE[::-1]
    return CABLE if x < w / 2 else CABLE[::-1]


def _corners(w, h, across):
    return [(x, y) for y in (2.54, round(h - 2.54, 2)) for x in (2.54, round(w - 2.54, 2))], across


def _air():
    link = "https://www.adafruit.com/product/4566"
    return _on_cable(
        "Temperature and humidity sensor, Adafruit AHT20 (4566)", (25.4, 17.8), _corners(25.4, 17.8, 2.5), [{"piece": "chip", "at": [11.2, 7.4], "size": [3, 3]}],
        draws=5, ohms=10000, address=0x38, color="black", corner=2.5, called="Temperature sensor",
        sources=[("What it runs on, and where it still works", link, "Use with 3.3V or 5V power/logic I2C address 0x38 Operational Temperature range: -40 to 85 °C")],
        unsure=["How much it draws on QT 3V. nurb plans with 5 mA"],
    )


def _clock():
    guide = "https://learn.adafruit.com/adafruit-pcf8523-real-time-clock/overview"
    return _on_cable(
        "Clock, Adafruit PCF8523 (5189), and its coin battery, CR1220", (25.4, 17.8), _corners(25.4, 17.8, 2.5), [{"piece": "chip", "at": [11.6, 7.8], "size": [3.9, 5]}],
        draws=5, ohms=10000, address=0x68, color="black", corner=2.5, called="Clock",
        sources=[("What it runs on", guide, "it can run from 3.3V or 5V power & logic"), ("How well it keeps the time", guide, "It may lose or gain up to 2 seconds a day")],
        unsure=["How much it draws on QT 3V. nurb plans with 5 mA"],
    )


def _co2():
    return _on_cable(
        "CO2 sensor, Adafruit SCD-41 (5190)", (25.5, 22.8), _corners(25.5, 22.8, 2.5), [{"piece": "box", "at": [7.7, 5.5], "size": [10.1, 10.1], "color": "silver", "high": 6.1}],
        draws=17, peak=200, ohms=10000, address=0x62, color="black", corner=2.5, called="CO2 sensor",
        sources=[("What it runs on", "https://learn.adafruit.com/adafruit-scd-40-and-scd-41/overview", "This sensor can run from 3.3 to 5V"),
                 ("What it draws for a moment, which its supply has to give", "https://learn.adafruit.com/adafruit-scd-40-and-scd-41/pinouts", "can also supply ~200mA peak"), ("What it draws", "https://www.adafruit.com/product/5190", "17 mA (meas. rate = 5 s)")],
    )


def _button():
    return _on_cable(
        "Button with a light, SparkFun Qwiic Button (BOB-15932)", (25.4, 25.4), ([(2.54, 2.54), (22.86, 2.54)], 3.3),
        [{"piece": "box", "at": [6.7, 1.6], "size": [12, 12], "color": "white", "high": 4.5}, {"piece": "round", "at": [12.7, 7.6], "across": 7, "kind": "plain", "color": "red"}, {"piece": "chip", "at": [8.4, 16.4], "size": [8.6, 4]}],
        draws=30, ohms=2200, address=0x6F, called="Button", sources=[QWIIC, ("It can be plugged in and used", "https://www.sparkfun.com/sparkfun-qwiic-button-red-led.html", "no soldering is required")],
        unsure=["How much it draws on QT 3V with its light on. nurb plans with 30 mA"],
    )


def _lights():
    return _on_cable(
        "Stick with ten colored lights, SparkFun Qwiic LED Stick (COM-18354)", (91.4, 25.4), ([(x, y) for x in (2.54, 22.86, 68.58, 88.9) for y in (2.54, 22.86)], 3.3),
        [{"piece": "box", "at": [round(25.5 + 6.1 * n, 1), 10.2], "size": [5, 5], "color": "white", "high": 1.6} for n in range(10)],
        draws=110, ohms=4700, address=0x23, called="Lights", plugs=[([13.5, 0], [6, 4.8]), ([13.5, 20.6], [6, 4.8])],
        sources=[QWIIC, ("Only with all ten at full brightness it needs a supply of its own, and nurb's program stays far under that", "https://www.sparkfun.com/sparkfun-qwiic-led-stick-apa102c.html", "If you expect your LED chain to draw more than 600mA of current")],
        unsure=["How much it draws on QT 3V. nurb's program keeps it under 110 mA"],
    )


def _motion():
    return _on_cable(
        "Motion sensor, SparkFun Qwiic PIR 170uA (SEN-17374)", (25.4, 25.4), ([(2.54, 2.54), (22.86, 2.54)], 3.3),
        [{"piece": "round", "at": [12.7, 6.4], "across": 11, "kind": "lens", "color": "black"}, {"piece": "chip", "at": [8.4, 16.4], "size": [8.6, 4]}],
        draws=10, ohms=2200, address=0x12, called="Motion sensor",
        sources=[QWIIC, ("How far it sees", "https://www.sparkfun.com/sparkfun-qwiic-pir-170ua-ekmc4607112k.html", "5m detection distance with 90° x 90° detection area")],
        unsure=["How much it draws on QT 3V. nurb plans with 10 mA"],
    )


def _distance():
    link = "https://www.sparkfun.com/sparkfun-ultrasonic-distance-sensor-tct40-qwiic.html"
    kind = _on_cable(
        "Distance sensor, SparkFun Ultrasonic TCT40 Qwiic (SEN-24805)", (44.5, 21.5), ([(2.54, 19), (41.91, 19)], 3),
        [{"piece": "round", "at": [10.2, 8.8], "across": 16, "kind": "mesh"}, {"piece": "round", "at": [34.3, 8.8], "across": 16, "kind": "mesh"}],
        draws=20, ohms=4700, address=0x2F, called="Distance sensor", plugs=[([9.7, 17], [6, 4.5]), ([28.8, 17], [6, 4.5])],
        sources=[("What it runs on, and how far it reaches", link, "Operating Voltage 3.3V Detecting Angle: 80 degrees Sensor range: 2cm to 400cm")],
        unsure=["How much it draws on QT 3V. nurb plans with 20 mA"],
    )
    # Its plugs are on its back, so from the front they are the other way round.
    face = {**kind.record["face"], "pieces": [{**piece, "names": piece["names"][::-1]} if piece["piece"] == "plug" else piece for piece in kind.record["face"]["pieces"]]}
    return Component(kind.name, {**kind.record, "face": face})


def _daylight():
    link = "https://www.adafruit.com/product/4162"
    return _on_cable(
        "Light sensor, Adafruit VEML7700 (4162)", (25.4, 17.8), _corners(25.4, 17.8, 2.5), [{"piece": "chip", "at": [9.3, 1], "size": [6.8, 3]}],
        draws=5, ohms=4700, address=0x10, color="black", corner=2.5, called="Light sensor",
        sources=[("What it runs on", link, "We put this sensor on a breakout board with a 3.3V regulator and logic level shifter so you can use it with 3.3V or 5V")],
        unsure=["How much it draws on QT 3V. nurb plans with 5 mA"],
    )


def _knob():
    link = "https://www.adafruit.com/product/5880"
    return _on_cable(
        "Turning knob, Adafruit I2C QT Rotary Encoder with encoder (5880)", (25.4, 25.4), _corners(25.4, 25.4, 2.5), [{"piece": "round", "at": [12.7, 12.7], "across": 6, "kind": "plain", "color": "gray"}],
        draws=30, ohms=10000, address=0x36, color="black", corner=2.5, called="Knob",
        sources=[QWIIC, ("What it runs on", link, "Power with 3 to 5V DC and then use 3 or 5V logic I2C data")],
        unsure=["How much it draws on QT 3V. nurb plans with 30 mA"],
    )


def _screen():
    link = "https://www.adafruit.com/product/326"
    return _on_cable(
        'Small screen, Adafruit 0.96" 128x64 OLED (326)', (29.2, 31.8), _corners(29.2, 31.8, 2.5), [{"piece": "screen", "at": [2.1, 5.6], "size": [25, 19], "ribbon": "bottom"}],
        draws=40, ohms=10000, address=0x3D, color="blue", corner=2.5, called="Small screen", plugs=[([0, 12.2], [1.7, 6]), ([27.5, 12.2], [1.7, 6])],
        sources=[QWIIC, ("What it runs on", link, "easier than ever to connect directly to your 3V or 5V microcontroller without needing any kind of level shifter"), ("What it draws", link, "They tend to draw ~20mA or so in practice")],
        unsure=["How much it draws on QT 3V with every dot lit. nurb plans with 40 mA"],
    )


def _beeper():
    link = "https://docs.sparkfun.com/SparkFun_Qwiic_Buzzer/hardware_overview/"
    return _on_cable(
        "Buzzer, SparkFun Qwiic Buzzer (BOB-24474)", (25.4, 25.4), _corners(25.4, 25.4, 3.3), [{"piece": "round", "at": [12.7, 10.2], "across": 9, "kind": "plain", "color": "gray"}, {"piece": "chip", "at": [8.4, 17], "size": [8.6, 4]}],
        draws=100, ohms=2200, address=0x34, called="Buzzer",
        sources=[("What it runs on", link, "The recommended input voltage is 3.3V"), ("What it draws when it is loud", link, "At full volume, it allows the full current of about ~95mA")],
        unsure=["How much its chip draws on QT 3V beside the 95 mA. nurb plans with 5 mA"],
    )


def _shaking():
    link = "https://www.adafruit.com/product/2809"
    return _on_cable(
        "Shake and tilt sensor, Adafruit LIS3DH (2809)", (17.8, 25.4), _corners(17.8, 25.4, 2.5), [{"piece": "chip", "at": [7.4, 11.2], "size": [3, 3]}],
        draws=5, ohms=10000, address=0x18, color="black", corner=2.5, called="Shake sensor", plugs=[([5.9, 0], [6, 4.8]), ([5.9, 20.6], [6, 4.8])],
        sources=[("What it runs on", link, "allow you to use it with either 3.3V or 5V systems")],
        unsure=["How much it draws on QT 3V. nurb plans with 5 mA"],
    )


def _scale():
    kind = _on_cable(
        "Scale board, Adafruit NAU7802 (4538)", (25.4, 22.9), _corners(25.4, 22.9, 2.5), [
            {"piece": "terminal", "at": [5, 0], "size": [15.4, 6.6], "wires_from": "top", "names": ["B+", "B-", "A+", "A-", "E-", "E+"], "pins": ["", "", "A+", "A-", "E-", "E+"], "kind": "screw", "color": "green"},
            {"piece": "chip", "at": [8, 11], "size": [9.5, 4]}],
        draws=20, ohms=10000, address=0x2A, color="black", corner=2.5, called="Scale board",
        sources=[QWIIC, ("Its screws are on it already", "https://www.adafruit.com/product/4538", "We updated this breakout to have the terminal block pre-soldered")],
        unsure=["How much it draws on QT 3V with a load cell. nurb plans with 20 mA"],
    )
    pins = {**kind.record["pins"], **{p: dict(pad(end="clamp")) for p in ("E+", "E-", "A-", "A+")}}
    return Component(kind.name, {**kind.record, "pins": pins})


def _load_cell(kg=5):
    number = {1: 4540, 5: 4541, 10: 4542, 20: 4543}[kg]
    return component(
        f"Load cell, 4 wires, {kg} kg ({number})",
        pins={c: pad(end="bare") for c in ("red", "black", "white", "green")},
        sources=[("Four wires, for a board like the scale's", f"https://www.adafruit.com/product/{number}", "A strain gauge is a type of electronic sensor used to measure force or strain")],
        face={"name": "Load cell", "size": [75, 12.7], "color": "silver", "corner": 0.5, "thick": 12.7, "pieces": [
            {"piece": "lead", "names": ["red", "black", "white", "green"], "at": [0, 6.3], "side": "left", "around": "none"}, {"piece": "word", "at": [37, 8], "says": f"{kg} kg", "high": 4}]},
    )


# ---------------------------------------------------------------- parts with wires of their own


def _once(names, kind):
    """A part whose pins had other names in an older nurb: {the old one: the one on the part}. A design keeps the old one."""
    return Component(kind.name, {**kind.record, "once": names})


def _door():
    link = "https://www.sparkfun.com/magnetic-door-switch-set.html"
    return component(
        "Magnetic door switch, SparkFun (COM-13247)",
        pins={"A": out(0, end="bare", label="either white wire"), "B": ground(end="bare", label="the other white wire")},
        either=[("A", "B")], comes_with=[("magnet", 1), ("screw", 4)],
        sources=[("When it closes", link, "When the magnet pieces come within 20mm of each other, they complete the circuit")],
        face={"name": "Door switch", "size": [34, 14], "color": "white", "corner": 1.5, "thick": 6.5, "pieces": [
            {"piece": "lead", "names": ["A", "B"], "at": [0, 7], "side": "left", "around": "white"}, {"piece": "word", "at": [18, 8.4], "says": "Door switch", "high": 2.6}], "guessed": ["how wide each half is"]},
    )


def _microphone():
    """It has the small plug and speaks another language than the others on it, so it never goes on their cable."""
    link = "https://learn.adafruit.com/adafruit-pdm-microphone-breakout/pinouts"
    return component(
        "Microphone, Adafruit PDM Mic with the small plug (4346)",
        pins={"VDD": need(3.3, takes=0.6, end="qt"), "GND": ground(end="qt"), "DAT": io(3.3, end="qt"), "CLK": io(3.3, end="qt")},
        sources=[("What it runs on", link, "The chip supports 1.8-3.3V"), ("What it draws", "https://www.adafruit.com/product/4346", "Current draw: 0.6mA"), ("Its two signals", link, "PDM clock in, 1 - 3 MHz square wave required"),
                 ("Its size, its holes and where the plug is", "https://github.com/adafruit/Adafruit_CAD_Parts/tree/main/4346%20PDM%20Mic%20Breakout")],
        face={"name": "Microphone", "size": [14, 14], "color": "black", "corner": 2.5, "pieces": [
            {"piece": "hole", "at": [[2.54, 2.54], [11.43, 2.54]], "across": 2.5}, {"piece": "chip", "at": [5.7, 3.9], "size": [2.7, 3.7]},
            {"piece": "plug", "at": [4, 8.6], "size": [6, 5], "names": ["GND", "VDD", "DAT", "CLK"], "printed": False}]},
    )


def _servo():
    """It has a cable of its own, 19 cm long, with a black plug at its end, and no socket anywhere."""
    link = "https://www.adafruit.com/product/169"
    return _once({"yellow": "orange"}, component(
        "Micro servo, TowerPro SG92R (169)",
        pins={"brown": ground(end="servo"), "red": need(4.8, low=3.0, high=6.0, takes=220, peak=700, end="servo"), "orange": io(3.3, high=6.0, end="servo")},
        comes_with=[("servo arm", 3), ("small screw", 3)],
        sources=[("What it runs on", link, "Voltage : 4.8V nominal (3V to 6V DC)"), ("Which wire is the signal", link, "we suggest connecting the orange control wire to pin 9 or 10")],
        unsure=["How much it draws on red. nurb plans with 220 mA, and 700 mA for the moment it starts", "What orange needs. Its makers and many projects drive it with 3.3 V"],
        # Its maker gives the body. Its ears and where its shaft sits are what every servo of this size has.
        face={"name": "Servo", "size": [32.3, 29], "color": "blue", "thick": 11.8, "guessed": ["its ears and its shaft"], "outline": [
            [4.7, 6.3], [4.7, 4], [8.2, 4], [8.2, 0], [13, 0], [13, 4], [16.5, 4], [16.5, 6.3], [27.6, 6.3], [27.6, 10.6], [32.3, 10.6], [32.3, 13.1], [27.6, 13.1], [27.6, 29], [4.7, 29], [4.7, 13.1], [0, 13.1], [0, 10.6], [4.7, 10.6]], "pieces": [
            {"piece": "cable", "names": ["brown", "red", "orange"], "colors": ["brown", "red", "orange"], "at": [4.7, 25], "side": "left"}, {"piece": "word", "at": [16.2, 20], "says": "Servo", "high": 3.4}]},
    ))


def _servo_cable():
    return component(
        "Servo adapter cable, to three single pins, Adafruit 5515",
        pins={**{f"{c} plug": pad(end="servo") for c in ("black", "red", "white")}, **{c: pad(end="pin") for c in ("black", "red", "white")}},
        same=[(f"{c} plug", c) for c in ("black", "red", "white")],
        sources=[("The servo goes into one end, and the other has three single pins, 170 mm", "https://www.adafruit.com/product/5515", "three separated jumper wire ends that plug into a breadboard")],
    )


def _driver():
    return component(
        "Motor driver, Adafruit MOSFET Driver (5648)",
        pins={"VIN": need(low=3.0, high=30, end="ph3"), "GND": ground(end="ph3"), "SIG": io(3.3, high=20, reads=2.5, end="ph3"), "OUT+": pad(end="clamp"), "OUT-": switch(1500, by="SIG", peak=3000, end="clamp", rests_off=True)},
        same=[("VIN", "OUT+")], diode=True,
        sources=[("What it carries", "https://www.adafruit.com/product/5648", "1.5 Amps continuous draw, 3 Amp peak"), ("What it runs on", DRIVER_PINS, "It is rated for 3V to 30V"), ("What it takes as on", DRIVER_PINS, "The signal can be between 2.5V and 20V"), ("It keeps itself off: R2, 10 kΩ from the signal to ground", "https://github.com/adafruit/Adafruit-MOSFET-Driver-STEMMA-PCB")],
        unsure=["SIG takes what the board gives, here 3.3 V"],
        face={"name": "Motor driver", "size": [25.4, 17.7], "color": "black", "corner": 2.5, "pieces": [
            {"piece": "plug", "at": [-0.2, 3.9], "size": [6.5, 10.2], "names": ["In", "V+", "GND"], "pins": ["SIG", "VIN", "GND"], "printed": False},
            {"piece": "terminal", "at": [12.2, 4.9], "size": [12.6, 8.3], "wires_from": "right", "names": ["-", "+"], "pins": ["OUT-", "OUT+"], "kind": "spring", "color": "white"},
            {"piece": "chip", "at": [8.6, 1.4], "size": [2.8, 1.6]},
        ]},
    )

def _driver_cable():
    return component(
        "Cable for the motor driver, JST PH 3-pin to female sockets (3894)",
        pins={**{f"{c} plug": pad(end="ph3") for c in ("red", "black", "white")}, **{c: pad(end="socket") for c in ("red", "black", "white")}},
        same=[(f"{c} plug", c) for c in ("red", "black", "white")],
        sources=[("A plug on one end, three sockets on the other, 200 mm", "https://www.adafruit.com/product/3894", "This cable will let you turn a JST PH 3-pin cable port into 3 individual wires")],
    )

def _fan():
    link = "https://www.adafruit.com/product/3368"
    return component(
        "Small 5 V fan, 30 mm (3368)",
        pins={"red": need(5.0, low=4.5, high=5.5, takes=200, end="block"), "black": back(end="block")},
        motor=True, comes_with=[("screw", 4), ("nut", 4)],
        sources=[("What it runs on and draws", link, "Operating voltage: 5V Current: 0.2 A")],
        unsure=["How far red may be from 5 V. nurb plans with 4.5 to 5.5 V", "How much it draws as it starts. The driver carries far more"],
        face={"name": "Fan", "size": [30, 30], "color": "black", "corner": 2, "thick": 8, "pieces": [
            {"piece": "lead", "names": ["red", "black"], "at": [0, 26], "side": "left", "around": "none", "housing": "red"}, {"piece": "round", "at": [15, 15], "across": 26, "kind": "plain", "color": "gray"}]},
    )


def _motor():
    return _once({"black": "blue"}, component(
        "Small DC motor, 130 size (711)",
        pins={"red": need(low=4.5, high=9.0, takes=250, peak=500, end="bare"), "blue": back(end="bare")},
        motor=True, either=[("red", "blue")],
        sources=[("What it runs on", "https://www.adafruit.com/product/711", "from 4.5 to 9VDC instead of 1.5-4.5V"), ("What it draws, turning and blocked", "https://www.adafruit.com/product/711", "Loaded Current: 250 mA max"), ("Blocked", "https://www.adafruit.com/product/711", "Stall Current: 500mA max")],
        face={"name": "Motor", "size": [27.5, 20], "color": "silver", "corner": 2, "thick": 15, "pieces": [
            {"piece": "lead", "names": ["red", "blue"], "at": [0, 10], "side": "left", "around": "none"}, {"piece": "word", "at": [15, 11.2], "says": "Motor", "high": 3.2}]},
    ))

def _pump():
    return component(
        "Submersible pump with a meter of tube, DFRobot FIT0800",
        pins={"red": need(low=3.0, high=6.0, takes=370, end="bare"), "black": back(end="bare")},
        motor=True, pumps=25, either=[("red", "black")],
        sources=[("What it runs on", PUMP_PAGE, "Power Supply Voltage: DC 3-6V"), ("How much water it gives", PUMP_PAGE, "Flow: 80-100L/H"), ("What it draws", PUMP_PAGE, "Current: 150~370mA")],
        unsure=["How much it draws as it starts. The driver carries eight times what it draws while it runs, for a moment"],
        face={"name": "Pump", "size": [44, 23.5], "color": "cream", "corner": 2.4, "thick": 23.5, "pieces": [
            {"piece": "lead", "names": ["red", "black"], "at": [0, 11.8], "side": "left"}, {"piece": "word", "at": [20, 13], "says": "Pump", "high": 3.6}], "guessed": ["its size"]},
    )

def _pump_3v():
    return component(
        "Submersible pump, 3 V (4546)",
        pins={"red": need(3.0, takes=100, end="bare"), "black": back(end="bare")},
        motor=True, pumps=20, either=[("red", "black")],
        sources=[("3 V and 100 mA", "https://www.adafruit.com/product/4546", "powered with 3V and draws 100mA")],
        unsure=["How much it draws as it starts. The code starts it softly", "How much water it gives. The pretend week takes 20 ml a second"],
        face={
            "name": "Pump",
            "size": [46, 23.5], "color": "cream", "corner": 2.4, "thick": 23.5,
            "pieces": [
                {"piece": "box", "at": [35, -9], "size": [8, 13], "color": "cream", "corner": 1.2, "high": 0.1},
                {"piece": "lead", "names": ["red", "black"], "at": [0, 11.8], "side": "left"},
                {"piece": "line", "from": [3.2, 0.3], "to": [3.2, 23.2], "thick": 0.2},
                {"piece": "line", "from": [32.2, 0.3], "to": [32.2, 23.2], "thick": 0.2},
                {"piece": "line", "from": [41.7, 0.3], "to": [41.7, 23.2], "thick": 0.2},
                {"piece": "word", "at": [17.5, 13], "says": "3 V pump", "high": 3.4},
            ],
        },
    )

def _buckaroo():
    return component(
        "Adafruit Bonsai Buckaroo (4534)",
        pins={
            "0": pad(at=(4.4, 20.2), end="pin"), "1": pad(at=(14.4, 20.2), end="pin"), "2": io(3.3, at=(25.9, 20.2), end="pin"),
            "3V": need(3.3, low=3.0, high=3.6, at=(37.4, 20.2), end="pin"), "GND": ground(at=(47.4, 20.2), end="pin"),
            "MOTOR+": pad(at=(43.4, 10), end="clamp", label="3V MOTOR"), "MOTOR-": switch(200, by="2", at=(43.4, 6), end="clamp", label="3V MOTOR", rests_off=True),
        },
        diode=True,
        same=[("3V", "MOTOR+")],
        proven=[("Submersible pump, 3 V (4546)", "https://www.adafruit.com/product/4534")],
        comes_with=[("screw", 5)],
        sources=[("The pump is switched by pin 2 through a BSS138, with a diode and a resistor that keeps it off", BUCK_BOARD), ("A BSS138 carries 200 mA", "https://www.diodes.com/assets/Datasheets/BSS138.pdf", "Continuous ID 200 mA"), ("Its five screws are in the package", "https://learn.adafruit.com/adafruit-bonsai-buckaroo/pinouts", "The Bonsai Buckaroo ships with screws for attaching to your micro:bit or CLUE")],
        unsure=["How far 3V may be from 3.3 V. nurb plans with 3.0 to 3.6 V"],
        face={
            "name": "Bonsai Buckaroo",
            "size": [51.4, 25.4], "color": "green", "corner": 2.6,
            "pieces": [
                {"piece": "posts", "names": ["0", "1", "2", "3V", "GND"], "x": [4.1, 14.1, 25.6, 37.2, 47.3], "y": 5.2},
                {"piece": "box", "at": [1.4, 13.4], "size": [7.9, 7.9], "color": "gray"},
                {"piece": "word", "says": "SPEAKER", "at": [6, 24], "high": 1.8},
                {"piece": "clips", "names": ["3V", "PIN #1", "GND"], "x": [17.6, 23.9, 30.3]},
                {"piece": "chip", "at": [11.2, 13.6], "size": [1.6, 2.8]},
                {"piece": "chip", "at": [32.6, 12.9], "size": [2.8, 1.6]},
                {"piece": "small", "at": [[14.4, 12.9], [36.4, 17.6]]},
                {"piece": "terminal", "at": [38.7, 13.2], "size": [11.9, 8.3], "kind": "spring", "color": "orange", "wires": 2, "wires_from": "right", "pins": ["MOTOR+", "MOTOR-"]},
                {"piece": "word", "says": "3V MOTOR", "at": [44.2, 24], "high": 1.8},
                {"piece": "word", "says": "Bonsai Buckaroo", "at": [24.1, 15.6], "high": 1.8},
            ],
        },
    )

def _soil():
    return component(
        "Capacitive soil sensor with its cable, DFRobot SEN0193",
        pins={"VCC": need(3.3, low=3.3, high=5.5, takes=5, end="block"), "GND": ground(end="block"), "AOUT": out(3.0, analog=True, end="block")},
        feels=("water", 2.6, 1.2),
        sources=[("3.3 to 5.5 V, 5 mA, gives 0 to 3.0 V. Said of DFRobot's version", "https://wiki.dfrobot.com/sen0193/", "Operating Voltage 3.3 ~ 5.5 VDC Output Voltage 0 ~ 3.0VDC Operating Current 5mA")],
        unsure=["Whether this copy works at 3.3 V", "What it gives in air and in water. The code learns it, and the pretend week takes 2.6 and 1.2 V"],
        face={
            "name": "Soil sensor",
            "size": [23, 98], "color": "black", "outline": [[0, 0], [23, 0], [23, 90], [11.5, 98], [0, 90]],
            "pieces": [
                {"piece": "box", "at": [2.6, 33], "size": [17.8, 55], "color": "black", "corner": 1, "high": 0.1},
                {"piece": "plug", "at": [5.2, -1.2], "size": [12.6, 7.4], "wires": 3, "names": ["GND", "VCC", "AOUT"]},
                {"piece": "chip", "at": [8, 13], "size": [4.4, 3.6]},
                {"piece": "small", "at": [[15.6, 13.7], [15.6, 16.5], [9.2, 21]]},
                {"piece": "line", "from": [0, 30.5], "to": [23, 30.5]},
                {"piece": "word", "at": [12.4, 60], "says": "Capacitive Soil Moisture Sensor", "high": 2.6, "turned": True},
            ],
        },
    )


# ---------------------------------------------------------------- what drives, behind moving.OPEN


def _robot_board():
    """The board and the driver of four motors in one, so nobody wires a driver. There are two versions of it, and every
    number is the lower one of the two, because a shop doesn't say which it sends."""
    old, new = "https://www.electrokit.com/upload/quick/5f/62/6a8c_MOTION-2350-PRO-Datasheet.pdf", "https://www.farnell.com/datasheets/4726021.pdf"
    fed = ["VIN", "USB"]
    pairs = {1: (8, 9), 2: (10, 11), 3: (12, 13), 4: (14, 15)}
    row = (18, 19, 26, 27, 28, 29)
    motor = lambda n, end, by, other: bridge(3000, by=f"GP{by}", other=f"M{n}{other}", fed=fed, peak=5000, end="screw")  # noqa: E731
    return component(
        "Robot board, Cytron MOTION 2350 Pro (Adafruit 6080)",
        pins={
            "VIN": need(low=3.6, high=16, end="screw", label="+"), "VIN GND": ground(end="screw", label="−"),
            "USB": need(5.0, low=3.6, high=16, end="usb-c"), "USB GND": ground(end="usb-c"),
            **{f"M{n}{end}": motor(n, end, by, other) for n, both in pairs.items() for end, by, other in zip("AB", both, "BA")},
            **{f"GP{by}": io(3.3, code=f"board.GP{by}", busy=f"its own driver, at M{n}{end}", end="inside") for n, both in pairs.items() for end, by in zip("AB", both)},
            **{f"GP{n}": io(3.3, code=f"board.GP{n}", end="servo") for n in range(8)}, "5V": supply(5.0, gives=2000, fed=fed, end="servo", count=8), "SERVO GND": ground(end="servo", label="GND", count=8),
            "QT 3V": supply(3.3, gives=200, fed=fed, converter=True, end="qt"), "QT GND": ground(end="qt"),
            "QT SDA": io(3.3, code="board.GP16", bus="i2c.sda", end="qt"), "QT SCL": io(3.3, code="board.GP17", bus="i2c.scl", end="qt"),
            **{f"GP{n}": io(3.3, code=f"board.GP{n}", analog=n > 25, end="pin") for n in row}, "3V3": supply(3.3, gives=200, fed=fed, converter=True, end="pin", count=8), "GND": ground(end="pin", count=8),
        },
        one_of=[("VIN", "USB")], same=[("QT 3V", "3V3")], diode=True, runs="cytron_motion_2350_pro",
        sources=[
            ("What it runs from", old, "Terminal for external 3.6V - 16V DC power input."), ("What each motor may draw", old, "Continuous - 3 A Peak (< 5 seconds) - 5 A"),
            ("All servos together", old, "Total +5V Output Current (Servo Ports) VIN < 5.8V - 3 A VIN > 5.8V - 2 A"), ("Its servos' 5 V", old, "It will step down the VIN voltage to 5V."),
            ("3V3 and the small plugs together", old, "Total +3V3 Output Current (GPIO Breakout & Grove Ports) - 200 mA"), ("Its pins", old, "High Level 2.6 3.3 V"),
            ("Which pin turns which motor", "https://circuitpython.org/board/cytron_motion_2350_pro/"),
            ("The older version stops nothing when a motor draws too much", old, "The motor driver do not have overcurrent protection"),
            ("The newer one does, and carries more", new, "The motor driver is integrated with overcurrent and overtemperature features."),
            ("How to tell them apart", new, "The REV 2.0 board has ‘REV 2.0' silkscreen label just below the 'MOTION 2350 PRO' logo."),
            ("Its small white buttons turn the motors, whatever the program does", new, "The motor will run at full speed."),
            ("The USB cable may go in while the batteries are on. That is its maker's word", new, "Although it’s perfectly safe to do so"),
        ],
        unsure=[
            "Which of its two versions somebody gets. nurb plans with the weaker one",
            "Whether a resistor holds its motors still while no program runs. Its chip holds those pins at 0 V as it starts",
            "How much the board itself draws. nurb keeps 250 mA free for it",
            "How it keeps the USB cable's power out of the batteries. Its maker calls both together safe, and no circuit drawing of it was found",
        ],
        face={"name": "Robot board", "size": [95.2, 57.2], "color": "purple", "corner": 3, "pieces": [
            {"piece": "pins", "names": [f"GP{n}" for n in range(8)], "from": [17, 8.4], "to": [34.8, 8.4], "header": True, "names_go": "above"},
            {"piece": "pins", "names": ["5V"] * 8, "from": [17, 10.94], "to": [34.8, 10.94], "header": True, "printed": False},
            {"piece": "pins", "names": ["GND"] * 8, "pins": ["SERVO GND"] * 8, "from": [17, 13.48], "to": [34.8, 13.48], "header": True, "printed": False},
            {"piece": "word", "at": [15.4, 11.6], "says": "SERVO", "high": 1.6, "turned": True},
            {"piece": "pins", "names": ["GND"] * 8, "from": [17, 43.6], "to": [34.8, 43.6], "header": True, "printed": False},
            {"piece": "pins", "names": ["3V3"] * 8, "from": [17, 46.14], "to": [34.8, 46.14], "header": True, "printed": False},
            {"piece": "pins", "names": ["GP16", "GP17", *(f"GP{n}" for n in row)], "pins": ["", "", *(f"GP{n}" for n in row)], "from": [17, 48.68], "to": [34.8, 48.68], "header": True, "names_go": "below"},
            {"piece": "word", "at": [15.4, 46.8], "says": "GPIO", "high": 1.6, "turned": True},
            {"piece": "terminal", "at": [60.6, 0.2], "size": [20, 7.8], "wires_from": "top", "names": ["M1B", "M1A", "M2B", "M2A"], "kind": "screw", "color": "black"},
            {"piece": "terminal", "at": [60.6, 49.2], "size": [20, 7.8], "wires_from": "bottom", "names": ["M3A", "M3B", "M4A", "M4B"], "kind": "screw", "color": "black"},
            {"piece": "terminal", "at": [87.1, 7.5], "size": [8.1, 10.1], "wires_from": "right", "names": ["−", "+"], "pins": ["VIN GND", "VIN"], "kind": "screw", "color": "green"},
            {"piece": "usb", "at": [88.5, 26.1], "size": [8.6, 8.9], "side": "right"},
            {"piece": "plug", "at": [0.8, 37.1], "size": [3.6, 6.6], "names": ["QT SCL", "QT SDA", "QT 3V", "QT GND"], "printed": False},
            {"piece": "box", "at": [0.8, 29.1], "size": [3.6, 6.6], "color": "white", "high": 3}, {"piece": "box", "at": [9.6, 29.1], "size": [3.6, 6.6], "color": "white", "high": 3},
            {"piece": "box", "at": [0, 13], "size": [14.5, 13], "color": "silver", "high": 14}, {"piece": "box", "at": [85.5, 40.5], "size": [9.7, 8.5], "color": "white", "high": 4, "name": "ON"},
            *({"piece": "button", "at": at, "size": 3, "name": name} for name, at in {"BOOT": [22.7, 19], "RST": [30.7, 19], "GP20": [3.4, 47.6], "GP21": [3.4, 53.6]}.items()),
            *({"piece": "button", "at": [x, y], "size": 2.6} for y in (4.4, 53) for x in (40.8, 46, 51.3, 56.4)),
            {"piece": "hole", "at": [[11.6, 4.6], [83.6, 4.6], [11.6, 52.6], [83.6, 52.6]], "across": 4.8},
            {"piece": "word", "at": [31, 30], "says": "MOTION 2350 PRO", "high": 2.2},
        ]},
    )


def _gear_motor():
    """It is seen from the front, where its shaft looks out. Its small board at the back is longer than the motor: see NOT_THERE."""
    link, data = "https://www.adafruit.com/product/4639", "https://cdn-shop.adafruit.com/product-files/4639/n20+motors_C15011+6V.pdf"
    return component(
        "Small metal gear motor for a wheel, 6 V, 1:100 (4639)",
        pins={"red": need(low=4.5, high=6.0, takes=150, peak=350, end="bare"), "white": back(end="bare"), **{color: pad(end="bare") for color in ("black", "yellow", "green", "blue")}},
        motor=True, either=[("red", "white")],
        sources=[("What it runs on, and by which wires", link, "Provide 4.5 to 6V DC (nominal) to the white and red wires"), ("What it draws when it is stuck, at most", data, "马达两端电压必须保持稳定 12.0V） ≤（0.35）A"), ("From how many volts on it turns, with nothing on it, at the latest", data, "NO load 无负载 ≤（3.0）V"), ("What it draws while it pulls, at most", data, "Load Torque 1000 g.cm 20rpm±12% ≤（150）mA"),
                 ("What the shop measured", link, "draws about 100mA (200mA when stalled)"), ("Its size, its two holes and where its shaft is", data),
                 ("How long it may be held still with the power on", data, "The motor will be burnt out after the motor shaft was locked")],
        unsure=["Which way it turns. Its data sheet is the one of its slower brother, 1:298, which has the same motor inside"],
        face={"name": "Gear motor", "size": [12.2, 17.5], "color": "silver", "corner": 1, "thick": 31, "pieces": [
            {"piece": "round", "at": [6.1, 5], "across": 3, "kind": "plain", "color": "white"},
            {"piece": "lead", "names": ["red", "black", "yellow", "green", "blue", "white"], "at": [6.1, 17.5], "side": "bottom", "around": "none"}], "guessed": ["the order of its wires"]},
    )


def _wheel():
    """It has no wires. It is here for its size and its place on the list."""
    link = "https://www.adafruit.com/product/4205"
    kind = component(
        "Wheel for a small gear motor, 65 mm (4205)", pins={"-": pad()}, sources=[("How it goes on", link, "DC/N20 geared motor hub: 2.8mm diameter")],
        unsure=["How wide it is. One shop says 14 mm, and its maker says nothing", "How far it goes onto the shaft. Leave 2 mm between it and the body"],
        face={"name": "Wheel", "size": [65, 65], "color": "black", "corner": 32.4, "thick": 14, "pieces": [{"piece": "round", "at": [32.5, 32.5], "across": 50, "kind": "plain", "color": "white"}]},
    )
    return Component(kind.name, {**kind.record, "pins": {}})


def _batteries_4():
    """What its cells and its wires carry is known, and what its contacts and its switch do nobody says. So nurb plans with far less."""
    link, cells = "https://www.pololu.com/product/1159", "https://www.kronium.cz/uploads/BK-3MCCE.pdf"
    return component(
        "Holder for 4 AA batteries with a lid and a switch, Pololu 1159",
        pins={"red": supply(5.2, gives=1000, end="bare"), "black": ground(end="bare")},
        sources=[("What four rechargeable ones give", "https://www.adafruit.com/product/830", "4.8V DC for rechargeables (5.2V when fully charged, 4.4V when discharged)"), ("Its wires", link, "This battery holder features two 6″, 24-gauge leads"),
                 ("Good rechargeable ones, like Panasonic's eneloop, were measured by their maker with up to 6000 mA", cells, "Dischaerge : 400,1000,2000,4000,6000mA"),
                 ("Even thinner leads, of 26 gauge, carry 4.1 A on a holder, says Takachi, who makes such holders too", "https://www.takachi-el.co.jp/assets/attachments/images/aa_battey_holder_2022-2024.pdf", "26AWGは4.1A、24AWGは")],
        unsure=["How much its contacts and its switch carry. Its maker doesn't say it. Another one, Keystone, names 1 A for the contacts of its AA holders, and nurb found no lower number, so it plans with 1000 mA, a quarter of what the cells and the wires do"],
        face={"name": "Batteries", "size": [65, 71], "color": "black", "corner": 3, "thick": 20, "pieces": [
            {"piece": "lead", "names": ["red", "black"], "at": [8, 0], "side": "top", "around": "none"}, {"piece": "word", "at": [32, 38], "says": "4 AA", "high": 6},
            {"piece": "box", "at": [47.5, 2.2], "size": [7, 3.6], "color": "gray", "high": 0.4}, {"piece": "word", "at": [51, 9.4], "says": "OFF ON", "high": 2.2}]},
        cells=("Rechargeable AA battery (NiMH)", 4, "Slide the holder's lid off."),
    )


KNOWN = {name[1:]: make for name, make in list(globals().items()) if name.startswith("_") and getattr(make, "__module__", None) == __name__ and name not in ("_on_cable", "_corners", "_order", "_once", "_arduino")}


# A page that sells each, looked at by hand. nurb reads what it costs there when somebody looks at a list (costs.py), and keeps no price itself.
PAGES = {
    **{name: f"https://www.adafruit.com/product/{number}" for name, number in {
        "pico": 5525, "pico_2": 6328, "pico_w": 5544, "pico_2_w": 6315, "pico_on_batteries": 5525, "pico_bare": 4864, "pico_2_bare": 6006, "pico_w_bare": 5526, "pico_2_w_bare": 6087, "pico_on_batteries_bare": 4864,
        "screws": 5907, "breadboard": 64, "breadboard_alone": 64, "cable": 5384, "air": 4566, "clock": 5189, "co2": 5190, "daylight": 4162, "knob": 5880, "screen": 326, "shaking": 2809, "scale": 4538, "load_cell": 4541,
        "microphone": 4346, "servo": 169, "servo_cable": 5515, "driver": 5648, "driver_cable": 3894, "fan": 3368, "pump_3v": 4546, "buckaroo": 4534, "batteries": 4779, "lithium": 1578, "batteries_with_wires": 771, "robot_board": 6080,
        "gear_motor": 4639, "wheel": 4205,
    }.items()},
    **{name: f"https://www.sparkfun.com/{page}.html" for name, page in {
        "cable_to_sockets": "flexible-qwiic-cable-female-jumper-4-pin", "cable_to_pins": "flexible-qwiic-cable-breadboard-jumper-4-pin", "button": "sparkfun-qwiic-button-red-led", "lights": "sparkfun-qwiic-led-stick-apa102c",
        "motion": "sparkfun-qwiic-pir-170ua-ekmc4607112k", "distance": "sparkfun-ultrasonic-distance-sensor-tct40-qwiic", "beeper": "sparkfun-qwiic-buzzer", "door": "magnetic-door-switch-set", "diode": "schottky-diode",
    }.items()},
    "expander": "https://www.waveshare.com/pico-dual-expander.htm", "pump": "https://www.dfrobot.com/product-2321.html", "soil": "https://www.dfrobot.com/product-1385.html", "batteries_4": "https://www.pololu.com/product/1159",
}


def names():
    """The parts nurb knows now: KNOWN without what is still closed."""
    return [name for name in KNOWN if (moving.OPEN or name not in moving.PARTS) and (board_arduino.OPEN or name not in board_arduino.PARTS) and (battery_kinds.OPEN or name not in battery_kinds.PARTS)]


# What a shop has a part under, like 4566, SEN-17374 or SEN0193. The 100 of "1:100", "100 nF" or "100 ohm" is none: a value has its unit behind it.
VALUE = r"(?i:[pnuµμm]?f|[km]?(?:ohms?|Ω|ω|Ω)|[kmr]|[mk]?v|volts?|m?ah?|m?w|watts?|[km]?hz|k?g|lm|lumens?|rpm|[cm]?m|inch(?:es)?|pieces|pcs|pack|pins?|leds?|degrees?|°|%|[x×])(?![A-Za-z])"
NUMBER = rf"(?:(?<![\w.,:×/-])|(?<=SEN)|(?<=FIT)|(?<=[A-Z]{{3}}-))\d{{3,}}\b(?![.,:/×]?\d)(?!\s?-?{VALUE})"


def shop_numbers(text):
    return set(re.findall(NUMBER, text))


def values(text):
    """{("220", "ohm")} of a text, for two things that only differ by it."""
    return {(number, unit.lower()) for number, unit in re.findall(rf"(\d+(?:\.\d+)?)\s?-?({VALUE})", text, re.I)}


@functools.lru_cache(maxsize=2)
def _numbers(open_now):
    return {number: name for name in names() for number in re.findall(NUMBER, _made(name).record["name"])}


def by_number():
    """{the number a shop has it under: its name here}: 24474 is the beeper."""
    return _numbers(moving.OPEN)


SAID = re.compile(r"(?:\b(?:Adafruit|SparkFun|Pololu|DFRobot|Waveshare)\s#?|\b[A-Z]{3}-|\b(?:SEN|FIT|DFR))(\d{3,})\b")  # after whoever sells it, or the way they write it
MEANT_FOR = re.compile(r"\b(?:for|with|from|fits|of)\b[^,;]*$", re.I)
EVERY = {"adafruit", "sparkfun", "small", "with", "and", "its", "for", "board", "qwiic", "stemma", "breakout", "module"}


def _told(text):
    """The numbers that stand there as a shop's, and not in what the thing is for."""
    return {found[1] for found in SAID.finditer(text) if found[1] in shop_numbers(text) and not MEANT_FOR.search(text[: found.start()])}


def _akin(name, part):
    words = lambda text: {word.removesuffix("s") for word in re.findall(r"[a-z]{3,}", text.lower())} - EVERY  # noqa: E731
    return bool(words(thing_names.head(name)) & words(_made(part).record["name"].split(" and its ")[0]))


def numbered(name, note=""):
    """Which part this is by the number a shop has it under, or None. A bare number counts only for a thing of the same kind:
    "Motion sensor" with "SEN-17374" below it is that sensor, and a "Resistor, 711" no motor."""
    here = by_number()
    for number in re.findall(NUMBER, f"{name} {note}"):
        if (part := here.get(number)) and (number in _told(name) or _akin(name, part)):
            return part
    return None


def misread(part, name, note=""):
    """Whether `part` was only read into a list by a number that is none of a shop's, as it was before `numbered`."""
    if part not in names() or part == numbered(name, note) or _akin(name, part):
        return False
    bare = lambda text: set(re.findall(r"\d{3,}", text))  # noqa: E731
    return bool(bare(f"{name} {note}") & bare(_made(part).record["name"])) and not _told(f"{name}, {note}") & by_number().keys()


@functools.lru_cache(maxsize=2)
def _whole_names(open_now):
    return {_made(name).record["name"].casefold(): name for name in reversed(names())} | {WITHOUT_PINS[name].casefold(): f"{name}_bare" for name in reversed(names()) if name in WITHOUT_PINS}


def called(name):
    """The part that a design's list calls by this whole name, or by a shop's number in it, or None."""
    return _whole_names(moving.OPEN).get(name.casefold()) or numbered(name)


# mm, by a number or a word in its name: the cables that don't say their length there, and the one a servo has of its own.
LONG = {"17261": 150, "17912": 150, "5515": 170, "SG92R": 190}


# These are described by hand, with their power, their size and their holes.
BY_HAND = {"clue_nrf52840_express": "clue", "raspberry_pi_pico": "pico", "raspberry_pi_pico_w": "pico_w", "raspberry_pi_pico2": "pico_2", "raspberry_pi_pico2_w": "pico_2_w", "arduino_uno": "uno", "arduino_nano": "nano"}
# A Pico without its pins, for wires that are soldered into its holes, and what it is called in a shop.
WITHOUT_PINS = {
    "pico": "Raspberry Pi Pico, without pins (4864)", "pico_2": "Raspberry Pi Pico 2, without pins (6006)", "pico_w": "Raspberry Pi Pico W, with Wi-Fi and without pins (5526)",
    "pico_2_w": "Raspberry Pi Pico 2 W, with Wi-Fi and without pins (6087)", "pico_on_batteries": "Raspberry Pi Pico, without pins (4864)",
}
BARE = {f"{name}_bare" for name in WITHOUT_PINS}
# The holes at the edge of a board with the small plug: (the first and the last one, in mm from the left upper corner of its
# face, what is printed at each). Read with what each is joined to from the makers' board files, December 28, 2026: the
# repositories are HOLES_FROM. A screen has them too, and stays on its plug, because wires in front of it keep it from its window.
HOLES = {
    "air": ((8.89, 15.24), (16.51, 15.24), "VIN GND SCL SDA"), "clock": ((7.62, 15.24), (17.78, 15.24), "VIN GND SCL SDA SQW"),
    "co2": ((7.62, 20.32), (17.78, 20.32), "VIN 3Vo GND SCL SDA"), "daylight": ((7.62, 15.24), (17.78, 15.24), "VIN 3Vo GND SCL SDA"),
    "shaking": ((15.24, 6.35), (15.24, 19.05), "INT SDA SCL GND 3Vo VIN"), "scale": ((6.35, 20.32), (19.05, 20.32), "VIN AV GND SCL SDA DRDY"),
    "knob": ((6.35, 22.86), (19.05, 22.86), "INT SDA SCL GND 3Vo VIN"), "motion": ((7.62, 24.13), (15.24, 24.13), "GND 3V3 SDA SCL"),
    "button": ((7.62, 24.13), (15.24, 24.13), "GND 3V3 SDA SCL"), "beeper": ((8.89, 24.13), (16.51, 24.13), "GND 3V3 SDA SCL"), "lights": ((1.27, 6.35), (1.27, 13.97), "GND 3V3 SDA SCL"),
}
HOLES_FROM = {
    "air": "adafruit/Adafruit-AHT20-PCB", "clock": "adafruit/Adafruit-PCF8523-RTC-Breakout-PCB", "co2": "adafruit/Adafruit-SCD-4x-PCB", "daylight": "adafruit/Adafruit-VEML7700-PCB",
    "shaking": "adafruit/Adafruit-LIS3DH-Breakout-PCB", "scale": "adafruit/Adafruit-NAU7802-PCB", "knob": "adafruit/Adafruit-I2C-QT-Rotary-Encoder-PCB", "motion": "sparkfun/Qwiic_PIR",
    "button": "sparkfun/Qwiic_Button", "beeper": "sparkfun/SparkFun_Qwiic_Buzzer", "lights": "sparkfun/SparkFun_Qwiic_LED_Stick",
}
ON_LINE = {"VIN": "QT 3V", "3V3": "QT 3V", "GND": "QT GND", "SDA": "QT SDA", "SCL": "QT SCL"}  # what each hole is one piece of metal with
# What sits at the end of a part's own cable and has to come off before its wires are soldered.
CUT = {"soil": "the black block", "fan": "the little plug", "driver_cable": "the three black sockets", "cable_to_sockets": "the four black sockets"}
RADIO = {"pico_w": "pico", "pico_2_w": "pico_2"}  # while nothing may go online, the one with a radio is only another Pico


def by_hand(kind):
    """The name here of a board nurb describes by hand, or None."""
    name = BY_HAND.get(kind)
    return name if going_online.OPEN else RADIO.get(name, name)


def known(name, soldered=False, **size):
    if name in BARE:  # how a list calls it
        name, soldered = name.removesuffix("_bare"), True
    if soldered:
        return _soldered(by_hand(name) or name)
    name = by_hand(name) or name
    if name not in (here := names()) and name in board_book.BOARDS:
        return _of_the_book(name, **size)
    if name not in here:
        near = [f'known("{kind}")' for kind in board_book.find(str(name))]
        raise ValueError(f"nurb doesn't know a part called {name!r}. {f'Did you mean the board {circuit._and(near)}? ' if near else ''}It knows {', '.join(sorted(here))}. Describe any other with component()")
    try:
        return _made(name, **size)
    except (KeyError, TypeError):
        raise ValueError(f"known({name!r}) doesn't come in that size. A load cell has kg=1, 5, 10 or 20, the small cable mm=300 or 500, a lithium battery mah=150, 500, 1200 or 2500, and the others have none") from None


@functools.lru_cache(maxsize=None)
def _made(name, **size):
    return KNOWN[name](**size)


@functools.lru_cache(maxsize=None)
def _soldered(name):
    """The same part for somebody who solders: a Pico without its pins, a sensor with the holes at its edge, a cable without
    the block at its end. Its program and its plugs stay what they are."""
    if name in WITHOUT_PINS and name in names():
        record = _made(name).record
        pads = footprints.MODULES[record["runs"]]
        wide, high = pads.size
        # A footprint is seen from above, and the names are below: left and right change places.
        columns = {}
        for one in pads.pads:
            columns.setdefault(round(wide - one.at[0], 2), []).append((round(high - one.at[1], 2), one))
        rows = []
        for x, column in sorted(columns.items()):
            column.sort(key=lambda it: it[0])
            named = [one.name for _, one in column]
            rows.append({"piece": "pins", "names": named, "pins": [one.pin if one.pin in USED and not one.quiet else "" for _, one in column], "from": [x, column[0][0]], "to": [x, column[-1][0]]})
        pins = {p: {**it, "end": "hole"} if it.get("end") == "pin" else dict(it) for p, it in record["pins"].items()}
        pins["GND"]["count"] = sum(row["pins"].count("GND") for row in rows)
        face = {**record["face"], "pieces": [*rows, *(piece for piece in record["face"]["pieces"] if piece["piece"] != "pins")]}
        return Component(WITHOUT_PINS[name], {**record, "name": WITHOUT_PINS[name], "pins": pins, "face": face, "sources": [*record["sources"], *([what, link] for what, link in pads.sources[:1])]})
    if name in HOLES:
        kind = _made(name)
        start, end, printed = HOLES[name]
        holes = printed.split()
        pins = {**kind.record["pins"], **{p: dict(pad(end="hole")) for p in holes if p in ON_LINE}}
        face = {**kind.record["face"], "pieces": [*kind.record["face"]["pieces"], {"piece": "pins", "names": holes, "pins": [p if p in ON_LINE else "" for p in holes], "from": list(start), "to": list(end)}]}
        source = ["Its holes, and what each is joined to, from its maker's own board file", f"https://github.com/{HOLES_FROM[name]}"]
        return Component(kind.name, {**kind.record, "pins": pins, "face": face, "same": [*kind.record.get("same", ()), *([ON_LINE[p], p] for p in holes if p in ON_LINE)], "sources": [*kind.record["sources"], source],
                                     "unsure": [*kind.record["unsure"], *(["How its hole for 3.3 V is marked. It is the one beside GND"] if "3V3" in holes else [])]})
    if name in CUT:
        kind = _made(name)
        pins = {p: {**it, "end": "bare"} if it["end"] in ("block", "socket") else dict(it) for p, it in kind.record["pins"].items()}
        return Component(kind.name, {**kind.record, "pins": pins, "cut": CUT[name]})
    if name in names() and any(it.get("end") == "bare" for it in _made(name).record["pins"].values()):
        return _made(name)  # its wires are bare already
    raise ValueError(f"nurb knows no holes for solder on {name!r}. With soldered=True there are {', '.join(sorted([*(one for one in WITHOUT_PINS if one in names()), *HOLES, *CUT]))}, and every part whose wires are bare already. Leave the others on their plugs")


@functools.lru_cache(maxsize=1)
def _shapes():
    return json.loads((pathlib.Path(__file__).with_name("board_data") / "shapes.json").read_text(encoding="utf-8"))


def _of_the_book(kind, size=None):
    """A board that nobody described by hand: its pins and their names are certain, and what isn't known is `unsure` and
    never guessed. For the most common ones scripts/shape_boards.py read the shape from their maker's file. `size` is what
    the person measured, (width, length) in mm, so a case can be made for the others, and it wins over nurb's shape."""
    known = board_book.BOARDS[kind]
    if known["chip"] not in board_book.CHIPS:
        raise ValueError(f"nurb knows the pins of the {known['name']}, and not what its chip survives. Look that up in the chip's data sheet and describe the board with component()")
    if size is not None and not (isinstance(size, (tuple, list)) and len(size) == 2 and all(type(v) in (int, float) and 5 <= v <= 300 for v in size)):
        raise ValueError(f'known("{kind}"): size is how wide and how long the board is in mm, as the person measured it, like size=(23, 51)')
    shape = None if size else _shapes().get(kind)
    reads, line = board_book.measures(kind), _line(kind)
    pins = {
        "USB": need(5.0, low=4.5, high=5.5), "USB GND": ground(), "3V": supply(3.3, fed=["USB"]), "GND": ground(),
        **{pin: io(3.3, code=f"board.{pin}", analog=pin in reads, busy=board_book.busy(kind, pin), bus=line.get(pin)) for pin in known["pins"]},
    }
    takes = battery_kinds.at(kind, "BAT") if battery_kinds.OPEN else None
    if plug := takes and takes.get("plug"):
        pins |= {"BAT": need(low=takes["low"], high=takes["high"], end=takes["end"]), "BAT GND": ground(end=takes["end"]), "3V": supply(3.3, gives=250, fed=["USB", "BAT"])}
    unsure = [
        "How much its 3V pin gives for a long time. Its maker says 500 mA for a moment for the board and the wires together, and nurb plans with 250 mA for the wires" if plug else "How much its 3V pin gives, and what is printed there: 3V, 3V3 or 3.3V. nurb counts on 50 mA",
        "That its pins work with 3.3 V, as is usual with its chip, and its plug with 5 V, from 4.5 to 5.5 V",
        *([] if shape else ["What is printed at each pin. It is mostly what code calls it, and sometimes only the number"]),
        "Whether its pins are already on, or have to be soldered",
    ]
    if plug:
        unsure.append(f"From how many volts at BAT it still gives 3.3 V. nurb plans with {takes['low']:g} V, which is that and the little its regulator takes")
    if size:
        unsure.append("How high its parts stand. nurb plans with 3.2 mm over the board")
    if shape and shape.get("behind"):
        unsure.append(BEHIND)
    unsure += shape.get("open", []) if shape else []
    if button := [pin for pin, (its, *_) in known["pins"].items() if its in known.get("only_in", ())]:
        unsure.append(f"Nothing, but {circuit._and(button)} can only listen, and a button there needs a resistor of its own")
    sources = [("Its pins and what code calls them", f"https://circuitpython.org/board/{kind}/")]
    if shape:
        sources.append(("Its size, holes and parts, from its maker's own board file", shape["from"]))
    if plug:
        sources += [tuple(one) for one in takes["sources"]]
    if plug and shape:
        # Its white block is the battery's socket. Seen from above with USB to the left, minus is left of plus: each one's own board file.
        shape = {**shape, "pieces": [{"piece": "plug", "at": it["at"], "size": it["size"], "names": ["BAT GND", "BAT"], "printed": False, "high": it["high"]} if it["piece"] == "box" and it.get("color") == "cream" else it for it in shape["pieces"]]}
    face = {"face": {"name": part_face.short(known["name"]), **{k: v for k, v in shape.items() if k not in ("from", "behind", "open")}}} if shape else {}
    out = component(known["name"], pins, sources=sources, runs=kind, unsure=unsure, **({"one_of": [("USB", "BAT")]} if plug else {}), **face)
    return Component(out.name, {**out.record, **({"size": [float(v) for v in size]} if size else {})})


BEHIND = "Exactly how far the small parts on its back stand out. It is about 1 mm, so leave 1.5 mm free behind it"


def _line(kind):
    """{pin: its part in I2C}: the two that the board itself calls SDA and SCL."""
    names = board_book.names(kind)
    return {names[name]: f"i2c.{name.lower()}" for name in ("SDA", "SCL") if name in names}


def board_page(words):
    """What an agent reads of the boards that somebody can mean by these words, or None: read_guide(topic="electronics-parts/feather rp2040")."""
    found = [words] if words in board_book.BOARDS else board_book.find(words)
    if not found:
        return None
    kind, known = found[0], board_book.BOARDS[found[0]]
    if name := by_hand(kind):
        return f"## {known['name']}\n\nThis is `known(\"{name}\")`: read_guide(topic=\"electronics-parts/{RADIO.get(name, name)}\")."
    others = "".join(f"\n- `{one}`: {board_book.BOARDS[one]['name']}" for one in found[1:])
    others = f"\n\nOther boards with such a name, each with its page under that id. When you can't tell which one they have, ask what is printed on it:{others}" if others else ""
    if known["chip"] not in board_book.CHIPS:
        return f"## {known['name']}\n\nnurb can't put a program on it, and doesn't know what its pins survive. Take a Pico.{others}"
    names, line = board_book.names(kind), _line(kind)
    said = lambda pins: ", ".join(f"`{pin}`" for pin in pins) or "none"  # noqa: E731
    also = [f"`{pin}` is also {circuit._and(more)}" for pin in known["pins"] if (more := [name for name, its in names.items() if its == pin and name != pin and not board_book.busy(kind, pin)])]
    used = [f"`{pin}`, {what}" for pin in known["pins"] if (what := board_book.busy(kind, pin))]
    lacking = [one for one in ("analogio", "pwmio", "busio", "displayio", "keypad", "rtc", "audiopwmio", "watchdog") if one not in known["modules"]]
    rows = [
        f"## {known['name']}",
        f'`known("{kind}")`, for somebody who has one. To buy, a Pico is the better choice, because nurb knows its power, its size and its holes.' + ("" if known["tried"] else f" The {known['name']} should work. nurb hasn't tried this one yet, so say that to the person once."),
        f"- **No program goes on it yet:** {known['why_not']} Take another board." if "why_not" in known else "- nurb puts CircuitPython on it together with the code." if known["install"] == "uf2" and "python" in known else "- nurb puts CircuitPython on it together with the code. The first time, the person holds its BOOT button and presses RST: Assemble shows how, and sees when it worked. After that new code only needs the cable." if board_press.by_press(kind) else "- nurb puts CircuitPython on it together with the code. It shows up as no drive, so Assemble first asks the person to pull its cable out and push it in again. Then nurb knows which port it is." if board_book.by_line(kind) else "- **It needs CircuitPython first,** and nurb can't put it on this one yet. Its maker's website says how. Tell them that before they buy anything.",
        *(["- **It has Bluetooth,** which a Pico hasn't, so it is one to buy for boards that talk to each other: read_guide(topic=\"electronics-radio\")."] if "_bleio" in known["modules"] and ("python" in known or known["tried"]) and "why_not" not in known else []),
        f"- Its pins, as `code` calls them: {said(known['pins'])}. {'; '.join(also)}{'.' if also else ''} What is printed can be only the number.",
        f"- They read volts: {said(board_book.measures(kind))}.",
        f"- The board uses these itself, so leave them free: {'; '.join(used) or 'none that nurb knows of'}.",
        f"- **A motor's driver** may hang on {said(board_book.motor_pins(kind))}, and only one that keeps itself off, like `known(\"driver\")`." if board_book.motor_pins(kind) else "- **No motor on this board:** nurb doesn't know which pins stay off while it starts.",
        f"- `chain(board, air)` works, on {said(line)} and `3V`." if len(line) == 2 else "- It has no pins called SDA and SCL, so `chain()` doesn't take it.",
        "- `3V` gives an amount nobody has read up, so nurb counts on 50 mA: a few sensors, no lights and no motor. `USB` and `USB GND` go to `known(\"charger\")`, which has a micro USB cable. With another port, like USB-C, write a charger of your own with component() and put that cable on the list.",
        f"- Its CircuitPython has no {circuit._and(lacking)}." if lacking else "- Its CircuitPython has all the usual modules.",
        f'- **Its shape is known,** so ask nothing for a case. When a case is all they want, there is nothing to buy: leave show_things_needed out, and make it in this same turn, read_guide(topic="electronics-case") first. `BOARD = known("{kind}")`, then `true_shape(BOARD)`. {measures(kind)} Leave the USB port open and 12 mm in front of it.' + (f" {BEHIND}." if _shapes()[kind].get("behind") else "") + (f" **What isn't known, and the person has to hear it with the finished case:** {'. '.join(_shapes()[kind]['open'])}." if "open" in _shapes()[kind] else " Its pins may stick out behind it, up to 9 mm, when somebody soldered them on: ask whether they did.") if kind in _shapes() else
        f'- **For a case ask them one thing,** how wide and how long the board is in mm, and at which edge its USB port sits: `BOARD = known("{kind}", size=(23, 51))`, then `true_shape(BOARD)`; turn it so that edge looks out. Hold it in slots at its edges, because nobody knows its holes. Leave the port open and 12 mm over it.',
    ]
    return rows[0] + "\n\n" + rows[1] + "\n\n" + "\n".join(rows[2:]) + others


def chain(*boards, far=()):
    if len(boards) < 2:
        raise ValueError("chain() needs the board with the program first, and at least one thing with the small plug: chain(pico, air)")
    first, second = (_pins(piece) for piece in boards[:2])
    if "GP4" in first and ("GP4 screw" in second or "GP4 row" in second):
        from .electronics import _said

        _, said = _said("chain()")
        how = "Its USB port goes over the small white socket, and all forty pins into the two black rows" if "GP4 screw" in second else "Its USB port looks out at row 1, and its pins go into the columns c and h"
        plug(boards[0], boards[1], {p: p for p in USED if p in first}, how=how)
        chips_up(boards[0], said.devices[boards[0]._nurb_called])
        said.devices[boards[0]._nurb_called]["face"] = part_face.clean(FROM_ABOVE)
        boards = boards[1:]
    for n, (a, b) in enumerate(zip(boards, boards[1:]), 1):
        called = f"cable_{n}"
        if n == 1 and "QT SDA" not in (pins := _pins(a)):
            if "GP4 row" in pins:
                cable = device(known("cable_to_pins"), called=called)
                for color, pin, signal in (("red", "3V3", None), ("black", "GND", None), ("blue", "GP4", "sda"), ("yellow", "GP5", "scl")):
                    wire((cable, color), (a, f"{pin} row"), color, signal=signal)
                plug(cable, b, {f"{COLORS[p]} plug": p for p in CABLE})
                continue
            bus = {it.get("bus"): pin for pin, it in pins.items()}
            if not {"i2c.sda", "i2c.scl"} <= set(bus):
                raise ValueError("chain(): this board has no pins that nurb knows as SDA and SCL. Take a Pico, or join each wire with wire()")
            holes = pins[bus["i2c.sda"]].get("end") == "hole"
            line = (("red", "3V3" if "3V3" in pins else "3V", None, ("VIN", "3V3")), ("black", "GND", None, ("GND",)), ("blue", bus["i2c.sda"], "sda", ("SDA",)), ("yellow", bus["i2c.scl"], "scl", ("SCL",)))
            there = {color: next((p for p in names if _pins(b).get(p, {}).get("end") == "hole"), None) for color, _, _, names in line}
            if holes and all(there.values()):  # from hole to hole, with nothing in between
                for color, pin, signal, _ in line:
                    wire((a, pin), (b, there[color]), color, signal=signal)
                continue
            cable = device(known("cable_to_sockets", soldered=holes), called=called)
            for color, pin, signal, _ in line:
                wire((cable, color), (a, pin), color, signal=signal)
            plug(cable, b, {f"{COLORS[p]} plug": p for p in CABLE})
            continue
        # The cable is only bought and plugged in at both ends, so what it joins is the two boards.
        device(known("cable", mm=500) if any(b is one for one in far) else known("cable"), called=called)
        _join("chain()", "plug", [((a, p), (b, p)) for p in CABLE], None, cable=called, signals={"QT SDA": "sda", "QT SCL": "scl"} if n == 1 else None)


def _pins(piece):
    from .electronics import _said

    _, said = _said("chain()")
    return said.devices.get(getattr(piece, "_nurb_called", None), {}).get("pins", {})


# How far each kind of piece stands out of its board, in mm, and what a part has that differs.
TALL = {"box": 3.0, "round": 8.0, "plug": 3.0, "terminal": 10.0, "screen": 1.6, "usb": 2.7, "shield": 3.3}
OTHER = {"Batteries": {"round": 0}, "Button": {"round": 9.4}, "Motion sensor": {"round": 10.9}, "Distance sensor": {"round": 12.0}, "Buzzer": {"round": 4.5}, "Screw board": {"pins": 8.5}, "Pico expander": {"pins": 8.5}, "Knob": {"round": 20.0}, "Fan": {"round": 0}, "Gear motor": {"round": 10.0}, "Wheel": {"round": 0}, "Robot board": {"pins": 8.5, "usb": 3.3}, "Lights": {"box": 1.6}, "Uno": {"usb": 10.9}}


# What a body seen from the front has only at its back: the rest of that spot is free, from this height over its back on.
NOT_THERE = {"Gear motor": ([0, 10], [12.2, 7.5], 8.0)}
# Where the wires of a part really are when they don't come out of the side its picture shows: on its back, here on the picture.
BACK_LEADS = {"Gear motor": (6.1, 14.0)}


TIN = 2.0  # mm: how far solder points and the snipped wires stand out


def standing(recipe, w, h):
    """What stands out of a board: the piece, its (left, right, top, bottom) on the face, and how far out."""
    tall = {**TALL, **OTHER.get(recipe.get("name"), {})}
    for it in recipe["pieces"]:
        high = it.get("high", tall.get(it["piece"], 0)) if it["piece"] in ("box", "plug") else 2 * it["middle"] if "middle" in it else tall.get(it["piece"], 0)
        if not high or it["piece"] == "plug" and it["at"][1] + it["size"][1] < 1:
            continue  # nothing there, or a plug on the back, whose face only shows it over the edge for its wires
        if it["piece"] == "round":
            (x, y), r = it["at"], it["across"] / 2
            yield it, (x - r, x + r, y - r, y + r), high
            continue
        if it["piece"] == "pins":
            (x, y), (x1, y1) = it["from"], it["to"]
            x, y, across, down = min(x, x1) - 1.27, min(y, y1) - 1.27, abs(x1 - x) + 2.54, abs(y1 - y) + 2.54
        else:
            (x, y), (across, down) = it["at"], it["size"]
        x0, x1, y0, y1 = max(0, x), min(w, x + across), max(0, y), min(h, y + down)
        if x1 - x0 >= 0.2 and y1 - y0 >= 0.2:
            yield it, (x0, x1, y0, y1), high


def measures(name):
    """Where everything is on `true_shape(known(name))`, in words, so nobody builds a part only to measure it. None without a face."""
    record = known(name).record
    if "face" not in record:
        return None
    face, recipe = part_face.of(record), record["face"]
    w, h, thick = face.w, face.h, face.thick
    num = lambda v: f"{round(v, 1) + 0:g}"  # noqa: E731
    spot = lambda x, y: f"({num(x - w / 2)}, {num(face.h / 2 - y)})"  # noqa: E731
    said, top, below = [], thick, part_face.from_below(record, face)
    for it in recipe["pieces"]:
        if it["piece"] == "hole":
            said.append(f"holes of {num(it['across'])} at {', '.join(spot(*p) for p in it['at'])}")
    for it, (x0, x1, y0, y1), high in standing(recipe, w, h):
        if it["piece"] == "usb" and below:
            said.append(f"usb at {spot((x0 + x1) / 2, (y0 + y1) / 2)}, {num(x1 - x0)} wide, below the board from Z 0 to -2.7 and 1.3 out over its edge, the middle of its opening at Z -1.35")
            h, top = h + 1.3, top + 2.7
            continue
        top = max(top, thick + high)
        big = f"{num(x1 - x0)} across" if it["piece"] == "round" else f"{num(x1 - x0)} x {num(y1 - y0)}"
        said.append(f"{it['piece']} at {spot((x0 + x1) / 2, (y0 + y1) / 2)}, {big}, up to Z {num(thick + high)}" + (f", the middle of its opening at Z {num(thick + it['middle'])}" if "middle" in it else ""))
    if glass := board_paint.lit(recipe):
        x, y, across, down = glass
        said.append(f"what `screen=` draws has its 0, 0 at {spot(x + across / 2, y + down / 2)} and {num(across)} x {num(down)} mm of room")
    return f"`true_shape(known(\"{name}\"))`, in mm from its middle, its back at Z 0: {num(w)} x {num(h)} x {num(top)}, the board itself {num(thick)}" + "".join(f"; {one}" for one in said) + "."


@functools.lru_cache(maxsize=2)
def _with_a_shape(open_):
    """{what a part is called on a list: its name for known()} of those whose shape nurb has. A design cuts its own bore into a wheel."""
    return {kind.name: name for name in reversed(names()) if name != "wheel" and "face" in (kind := known(name)).record}


BOARD_NAMES = {"clue": r"\bCLUE\b", "pico": r"\bRaspberry Pi Pico\b|^(your |the )?pico( 2)?( w)?$", "uno": r"\bArduino Uno\b", "nano": r"\bArduino Nano\b"}
NO_BOARD = re.compile(r"\b(case|stand|holder|cable|plug|screws?|mount|cover|lid|screen|face)\b", re.I)


def drawn_by_hand(shape):
    """[(what the design calls it, its name for known())] of what a design draws itself although nurb has its true shape."""
    scene, out = getattr(shape, "_nurb_scene", None), []
    have = _with_a_shape((moving.OPEN, board_arduino.OPEN))
    for solid in [*(hinge.solid for hinge in scene.hinges), *scene.statics, *scene.obstacles] if scene else getattr(shape, "_nurb_shown", None) or ():
        if board_paint.of(solid) is not None or hasattr(solid, "_nurb_instances"):
            continue
        label = str(getattr(solid, "label", "") or "")
        if (called := getattr(solid, "_nurb_called", None)) and scene and scene.circuit and called in scene.circuit["devices"]:
            record = scene.circuit["devices"][called]
            runs = record.get("runs", "")
            name = have.get(record["name"]) or by_hand(runs) or (runs if runs in _shapes() else None)
        else:
            name = None if NO_BOARD.search(label) else next((name for name, said in BOARD_NAMES.items() if re.search(said, label, re.I)), None)
        if name:
            out.append((called or label, name))
    return out


def by_hand_note(found):
    """What an agent reads about them, or None. The names came from the build worker, so only those nurb knows count."""
    found = [(str(called)[:60], name) for called, name in found or () if name in KNOWN or name in board_book.BOARDS]
    if not found:
        return None
    return (
        "nurb has the true shape of " + circuit._and([f"{called} (known(\"{name}\"))" for called, name in found]) + ", and this design draws its own, so the person doesn't see the real thing. Put the real one in its place: "
        f"PART = known(\"{found[0][1]}\"), and at * true_shape(PART) as the shape in device() or show_with(). Its names, buttons and plugs are on it then. "
        "What its screen shows goes in with screen=[(Pos(-6, 2) * Circle(4), \"#ffffff\")]. Its back is at Z 0 and its middle at 0, 0, so check that it still sits where the old one did."
    )


def true_shape(kind, screen=()):
    if screen or not isinstance(kind, Component):
        return _true_shape(kind, screen)
    return recall.once(("true shape", kind.name, json.dumps(kind.record, sort_keys=True)), lambda: _true_shape(kind, screen))


def _true_shape(kind, screen):
    from build123d import Box, Cylinder, Polyline, Pos, RectangleRounded, extrude, make_face

    from .color import add_color, put_together

    recipe = kind.record.get("face") if isinstance(kind, Component) else None
    if screen and (not recipe or board_paint.lit(recipe) is None):
        raise ValueError("true_shape(): screen goes with a part that has one, like known(\"clue\") or known(\"screen\")")
    if not recipe and isinstance(kind, Component) and "runs" in kind.record:
        if "size" not in kind.record:
            raise ValueError(f'nurb doesn\'t know how big the {kind.name} is. Ask the person for its width and length in mm, and say known("{kind.record["runs"]}", size=(23, 51))')
        w, h = kind.record["size"]
        parts = Pos(0, 0, 3.2) * Box(w - 3, h - 3, 3.2)
        return add_color(add_color(Pos(0, 0, 0.8) * Box(w, h, 1.6) + parts, "#2f6f4f"), "#3a424c", parts)
    if not recipe:
        raise ValueError("true_shape() needs a part with a face, like known(\"air\")")
    face = part_face.of(kind.record)
    w, h, thick = face.w, face.h, face.thick
    at = lambda x, y, z=0.0: Pos(x - w / 2, h / 2 - y, z)  # noqa: E731
    if "outline" in recipe:
        line = [(x - w / 2, h / 2 - y) for x, y in recipe["outline"]]
        solid = extrude(make_face(Polyline(*line, close=True)), thick)
    else:
        solid = extrude(RectangleRounded(w, h, min(max(recipe.get("corner", 0.5), 0.1), min(w, h) / 2 - 0.1)), thick)
    gone = [at(x, y) * Cylinder(piece["across"] / 2, 3 * thick) for piece in recipe["pieces"] if piece["piece"] == "hole" for x, y in piece["at"]]
    if recipe.get("name") in NOT_THERE:
        (x, y), (across, down), low = NOT_THERE[recipe["name"]]
        gone.append(at(x + across / 2, y + down / 2, low + thick / 2) * Box(across, down, thick))
    if gone:
        solid -= gone
    # The port of a Pico is on the side with its chips, and that is below while its pins look up.
    below = part_face.from_below(kind.record, face)
    away = [n for n, it in enumerate(recipe["pieces"], 1) if it["piece"] == "usb" and below]
    stands = []
    for it, (x0, x1, y0, y1), high in standing(recipe, w, h):
        if any(it is recipe["pieces"][n - 1] for n in away):
            continue
        middle = at((x0 + x1) / 2, (y0 + y1) / 2, thick + high / 2)
        if it["piece"] == "round":
            body, color = middle * Cylinder(it["across"] / 2, high), {"lens": "#1a1d21", "mesh": "#c9ced4"}.get(it.get("kind"), part_face.BODIES[it.get("color", "black")])
        else:
            body = middle * Box(x1 - x0, y1 - y0, high)
            color = {"screen": "#0b0d10", "pins": "#15181c", "usb": "#c2c8cf", "plug": "#f1efe8", "terminal": part_face.TERMINALS.get(it.get("color", "green"))}.get(it["piece"]) or part_face.BODIES[it.get("color", "black")]
        stands.append((color, body))
    # What the solder needs on the side without the names: its points stand 2 mm out there, so nothing else may.
    holes = any(pin.get("end") == "hole" for pin in kind.record["pins"].values())
    for it in recipe["pieces"]:
        if holes and it["piece"] == "pins" and not it.get("header"):
            (x0, y0), (x1, y1) = it["from"], it["to"]
            points = at((x0 + x1) / 2, (y0 + y1) / 2, -TIN / 2) * Box(abs(x1 - x0) + 2, abs(y1 - y0) + 2, TIN)
            stands.append(("#c6ced8", points))
        elif it["piece"] == "usb" and below:
            port = at(w / 2, 2.8 - 1.3, -1.35) * Box(8, 5.6, 2.7)
            stands.append(("#c2c8cf", port))
    return board_paint.put(put_together(solid, part_face.BOARDS[recipe["color"]][0], stands), recipe, away, board_paint.on_screen(screen))
