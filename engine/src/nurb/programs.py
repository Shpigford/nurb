"""The programs a project keeps for its boards.

A program is somebody's code for a board on their desk, often a stranger's. nurb stores it,
hands it over and reads it, and never runs or imports it: it is not written into the folder a
part is built in, and everything here goes by its text alone. Standard library only.
"""

import ast
import re
import sys

NAME = re.compile(r"^[a-z][a-z0-9_]*\Z")
# A board holds a few hundred kilobytes in all.
LIMIT = 200_000
# The folder of an exported project they are in.
FOLDER = "code"
# Written by nurb from the wires, so nobody else writes it.
WIRING = "wiring"
# What a board starts by itself or reads its settings from, and what comes with its language.
# A program under one of these names would run in its place, or hide it from every other.
TAKEN = sys.stdlib_module_names | {
    "adafruit_bus_device", "adafruit_pixelbuf", "aesio", "alarm", "analogbufio", "analogio", "atexit", "audiobusio", "audiocore",
    "audiofilters", "audioio", "audiomixer", "audiomp3", "audiopwmio", "binascii", "bitbangio", "bitmapfilter", "bitmaptools",
    "bitops", "board", "boot", "busdisplay", "busio", "camera", "canio", "code", "countio", "cyw43", "digitalio", "displayio",
    "epaperdisplay", "espcamera", "espidf", "espnow", "espulp", "fontio", "fourwire", "framebufferio", "frequencyio", "gifio",
    "hashlib", "hostnetwork", "i2cdisplaybus", "i2ctarget", "imagecapture", "ipaddress", "is31fl3741", "jpegio", "keypad",
    "keypad_demux", "lib", "machine", "main", "max3421e", "mdns", "memorymap", "memorymonitor", "microcontroller", "micropython",
    "mipidsi", "msgpack", "neopixel_write", "nvm", "onewireio", "paralleldisplaybus", "picodvi", "ps2io", "pulseio", "pwmio",
    "qrio", "rainbowio", "rgbmatrix", "rotaryio", "rp2pio", "rtc", "safemode", "sdcardio", "sdioio", "settings", "sharpdisplay",
    "socketpool", "storage", "supervisor", "synthio", "terminalio", "tilepalettemapper", "touchio", "traceback", "ulab", "usb",
    "usb_cdc", "usb_hid", "usb_host", "usb_midi", "usb_video", "ustack", "vectorio", "warnings", "watchdog", "wifi", WIRING, "zlib",
}


def name_problem(name):
    """Why a program can't have this name, or None."""
    if not isinstance(name, str) or not NAME.match(name):
        return f"{name!r} can't be a program's name: start with a letter, then use lowercase letters, numbers and underscores"
    if name == WIRING:
        return "nurb writes wiring.py itself, from the wires in the design. Change the wires instead"
    if name in TAKEN:
        return f"{name} is a name the board uses itself, so call the program something else"
    return None


def parse(source):
    """The program's syntax tree. A ValueError says what is wrong and where. Nothing runs."""
    if len(source) > LIMIT:
        raise ValueError(f"it is {len(source)} characters long, and a program can have {LIMIT}")
    try:
        return ast.parse(source)
    except SyntaxError as exc:
        raise ValueError(f"line {exc.lineno}: {exc.msg}") from None
    except (RecursionError, MemoryError):
        raise ValueError("it is nested too deeply to read") from None


def needed(source, programs):
    """The programs a design puts on its boards with runs(board, "name"), and the ones those import, by name.

    `programs` is {name: source}. Returns (those it has, those it names and doesn't have)."""
    try:
        calls = [n for n in ast.walk(ast.parse(source or "")) if isinstance(n, ast.Call)]
    except (SyntaxError, ValueError, RecursionError, MemoryError):
        return [], []
    waiting = [
        value.value
        for call in calls
        if (call.func.id if isinstance(call.func, ast.Name) else getattr(call.func, "attr", None)) == "runs"
        for value in [*call.args[1:2], *(k.value for k in call.keywords)]
        if isinstance(value, ast.Constant) and isinstance(value.value, str)
    ]
    found, missing = [], []
    for name in waiting:
        if name not in programs:
            if name not in missing:
                missing.append(name)
        elif name not in found:
            found.append(name)
            waiting.extend(other for other in imports(programs[name]) if other in programs)
    return found, missing


def imports(source):
    """The top names a program imports, in order. None at all when it doesn't parse."""
    try:
        tree = parse(source)
    except ValueError:
        return []
    names = []
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            names += [a.name.split(".")[0] for a in node.names]
        elif isinstance(node, ast.ImportFrom):
            names += [node.module.split(".")[0]] if node.module else [a.name for a in node.names]
    return list(dict.fromkeys(names))
