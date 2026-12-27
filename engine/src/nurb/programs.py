"""The programs a project keeps for its boards.

A program is somebody's code for a board on their desk, often a stranger's. nurb stores it,
hands it over and reads it, and never runs or imports it: it is not written into the folder a
part is built in, and everything here goes by its text alone. Standard library only.
"""

import ast
import contextlib
import re
import sys

NAME = re.compile(r"^[a-z][a-z0-9_]*\Z")
# A board holds a few hundred kilobytes in all.
LIMIT = 200_000
# The folder of an exported project they are in.
FOLDER = "code"
# Written by nurb from the wires, so nobody else writes it.
WIRING = "wiring"
WIRING_MARK = "# Written by nurb from the wires"
# With these a board is more to the computer than a drive and a line of text: it can type.
USB = {"usb_cdc", "usb_hid", "usb_host", "usb_midi"}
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

# What CircuitPython 11.0.1 has of the modules a computer's Python comes with, by its own source.
SMALLER = {
    "__future__", "array", "atexit", "binascii", "builtins", "codeop", "collections", "errno", "gc", "getpass", "hashlib", "hmac", "io",
    "ipaddress", "json", "locale", "math", "os", "platform", "random", "re", "select", "ssl", "struct", "sys", "time", "traceback", "warnings", "zlib",
}
# What a program can import besides the project's own. nurb puts no libraries on a board.
BUILT_IN = (TAKEN - sys.stdlib_module_names | SMALLER | {"_bleio", "audiodelays", "audiofreeverb", "audiospeed", "spitarget"}) - {"boot", "code", "lib", "machine", "main", "safemode", "settings"}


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

    `programs` is {name: source}. One that isn't written yet is left out."""
    try:
        calls = [n for n in ast.walk(ast.parse(source or "")) if isinstance(n, ast.Call)]
    except (SyntaxError, ValueError, RecursionError, MemoryError):
        return []
    waiting = [
        value.value
        for call in calls
        if (call.func.id if isinstance(call.func, ast.Name) else getattr(call.func, "attr", None)) == "runs"
        for value in [*call.args[1:2], *(k.value for k in call.keywords)]
        if isinstance(value, ast.Constant) and isinstance(value.value, str)
    ]
    found = []
    for name in waiting:
        if name in programs and name not in found:
            found.append(name)
            waiting.extend(imports(programs[name]))
    return found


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


def group(name, code):
    """The program and everything of the project's own it imports, which run on the board as one."""
    found = [name]
    for one in found:
        found += [other for other in imports(code[one]) if other in code and other not in found]
    return found


def _names_of_wiring(tree):
    """(the names this takes from wiring, whether it takes them all at once)."""
    called, names, every = set(), set(), False
    nodes = list(ast.walk(tree))
    for node in nodes:
        if isinstance(node, ast.Import):
            called |= {a.asname or a.name for a in node.names if a.name == WIRING}
        elif isinstance(node, ast.ImportFrom) and node.module == WIRING:
            every = every or any(a.name == "*" for a in node.names)
            names |= {a.name for a in node.names if a.name != "*"}
    for node in nodes:
        if isinstance(node, ast.Attribute) and isinstance(node.value, ast.Name) and node.value.id in called:
            names.add(node.attr)
    return {name for name in names if not name.startswith("__")}, every


def _too_new(tree, source):
    """[(line, what)] that a computer reads and a board can't, because its Python is a smaller one. Each was refused by
    CircuitPython 11.0.1's own interpreter."""
    lines, found = source.encode().split(b"\n"), []
    for n in ast.walk(tree):
        what = None
        if isinstance(n, (ast.Tuple, ast.List, ast.Set)) and not isinstance(getattr(n, "ctx", None), ast.Store) and any(isinstance(e, ast.Starred) for e in n.elts):
            what = "* inside a tuple, list or set"
        elif isinstance(n, ast.Dict) and None in n.keys:
            what = "** inside a dictionary"
        elif isinstance(n, ast.Match):
            what = "match"
        elif isinstance(n, ast.TryStar):
            what = "except*"
        elif isinstance(n, ast.TypeAlias):
            what = "type statement"
        elif getattr(n, "type_params", None):
            what = "[T] after a name"
        elif isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.Lambda)) and n.args.posonlyargs:
            what = "/ in a function's parameters"
        elif isinstance(n, (ast.With, ast.AsyncWith)) and (last := n.items[-1].optional_vars) is not None:
            # The tree doesn't keep the parentheses, so look at what follows the last name.
            rest = b"\n".join([lines[last.end_lineno - 1][last.end_col_offset:], *lines[last.end_lineno:last.end_lineno + 2]])
            if rest.lstrip(b", \t\r\n").startswith(b")"):
                what = "parentheses around what with opens"
        if what:
            found.append((n.lineno, what))
    return sorted(found)


def _dog_waits(tree):
    """The longest time a program gives a watchdog, in seconds, as far as its text says it: `microcontroller.watchdog.timeout = 8`,
    or the same through a name for it."""
    dog = lambda n: getattr(n, "attr", None) == "watchdog"  # noqa: E731
    names = {t.id for n in ast.walk(tree) if isinstance(n, ast.Assign) and dog(n.value) for t in n.targets if isinstance(t, ast.Name)}
    names |= {a.asname or a.name for n in ast.walk(tree) if isinstance(n, ast.ImportFrom) and n.module == "microcontroller" for a in n.names if a.name == "watchdog"}
    return max((
        n.value.value for n in ast.walk(tree)
        if isinstance(n, ast.Assign) and isinstance(n.value, ast.Constant) and type(n.value.value) in (int, float)
        and any(isinstance(t, ast.Attribute) and t.attr == "timeout" and (dog(t.value) or getattr(t.value, "id", None) in names) for t in n.targets)
    ), default=0)


def check(name, code, signals=None, board=None):
    """What is wrong with a program, by its text alone: no shape is built and nothing runs. It finds mistakes, and is
    no wall against somebody who hides something: that wall is the person's yes (see consent.py).

    `code` is {name: source}, all of the project's. `signals` is {signal: pin} as the wires of the board it
    runs on say it, and None while no design runs it on one: then there is nothing to hold it against. `board` is
    the kind of that board, as `runs` says it: boards differ in what their watchdog can do."""
    from .board_finding import BOARDS, called

    can = BOARDS.get(board, {}).get("watchdog")
    found, used, every, own = [], set(), False, set()

    def say(severity, rule, plain):
        found.append({"rule": rule, "severity": severity, "plain": plain, "where": []})

    whole = True
    for one in group(name, code):
        try:
            tree = parse(code[one])
        except ValueError as exc:
            say("fail", "code_broken", f"{one}.py can't run: {exc}.")
            whole = False
            continue
        for line, what in _too_new(tree, code[one]):
            say("fail", "code_broken", f"{one}.py can't run: line {line}: a board's Python has no {what}.")
        names, all_of_them = _names_of_wiring(tree)
        used, every = used | names, every or all_of_them
        brings = {name.split(".")[0] for name in imports(code[one])}
        for lacks in sorted(brings - BUILT_IN - set(code)):
            say("fail", "not_on_board", f"{one}.py imports {lacks}. That isn't built into a board, nurb puts no libraries on one, and the project has no program called that.")
        if brings & USB:
            say("fail", "acts_as_keyboard", f"{one}.py lets the board act as a keyboard or another USB device. That needs the person's yes.")
        if brings & {"storage", "supervisor"}:
            say("warn", "touches_drive", f"{one}.py can lock or restart the board.")
        modes = {n.attr for n in ast.walk(tree) if isinstance(n, ast.Attribute) and "WatchDogMode" in {getattr(n.value, "id", None), getattr(n.value, "attr", None)}}
        if can == "RAISE" and "RESET" in modes:
            say("fail", "watchdog_reset", f"{one}.py uses a watchdog that can't be switched off on a {called(board)}. Use RAISE.")
        if can == "RESET" and "RAISE" in modes:
            say("fail", "watchdog_raise", f"{one}.py uses the watchdog mode RAISE, and a {called(board)} doesn't have it, so the program would stop there. Use RESET.")
        if can == "RESET" and _dog_waits(tree) > 8:
            say("fail", "watchdog_long", f"{one}.py sets a watchdog to more than 8 seconds, and a {called(board)} takes 8 at most.")
        own |= {
            n.attr for n in ast.walk(tree)
            if isinstance(n, ast.Attribute) and isinstance(n.value, ast.Name) and n.value.id == "board" and re.fullmatch(r"(P|D|A|GP|IO)\d+", n.attr)
        }
    if signals is None:
        return found
    pins = {signal.upper(): pin for signal, pin in signals.items()}
    for pin in sorted(own):
        say("warn", "pin_in_code", f"The program names {pin} itself. Take it from wiring, so the wires and the program can't differ.")
    for missing in sorted(used - set(pins)):
        say("fail", "not_wired", f"The program uses {missing.lower()}, and nothing is wired as that.")
    if every:
        say("warn", "all_of_wiring", "The program takes everything from wiring at once, so nurb can't see which wires it uses. Use import wiring.")
    elif whole:
        for spare in sorted(set(pins) - used):
            say("warn", "unused_wire", f"{spare.capitalize()} is wired, and the program never uses it.")
    return found


# What a program can do with a module, in the words of the person who is asked about it. The first ones matter most.
CAN = (
    ({"usb_hid"}, "Type and click on this computer, as if it were a keyboard and a mouse"),
    ({"usb_cdc", "usb_midi", "usb_host", "usb_video"}, "Talk to this computer through the cable"),
    ({"wifi", "socketpool", "ssl", "cyw43", "hostnetwork", "mdns", "adafruit_requests", "adafruit_connection_manager"}, "Go online over Wi-Fi"),
    ({"espnow"}, "Send radio messages to other boards"),
    ({"_bleio", "adafruit_ble"}, "Talk over Bluetooth"),
    ({"camera", "espcamera", "imagecapture"}, "Take pictures"),
    ({"audiobusio"}, "Listen to its microphone or play sounds"),
    ({"audioio", "audiopwmio", "synthio"}, "Play sounds"),
    ({"displayio", "vectorio", "terminalio", "framebufferio"}, "Draw on its screen"),
    ({"storage", "supervisor"}, "Lock its drive, so putting other code on takes a press on the board"),
)
HIDES = {"exec", "eval", "__import__"}


def can(code, devices):
    """What these programs can do on a board, as short lines for the question before a stranger's code goes on. It is read
    from their text, so it finds what they say and not what somebody hides, and a program that could hide something says so."""
    brings, hides = set(), False
    for source in code.values():
        brings |= set(imports(source))
        with contextlib.suppress(ValueError):
            hides = hides or any(isinstance(n, ast.Call) and getattr(n.func, "id", None) in HIDES for n in ast.walk(parse(source)))
    said = [words for modules, words in CAN if brings & modules]
    name = lambda d: re.split(r"[,(]", d["name"])[0].strip()  # noqa: E731
    small = lambda n: n if n[:2].isupper() else n[:1].lower() + n[1:]  # noqa: E731
    for d in devices:
        does = {pin["does"] for pin in d["pins"]}
        if not d.get("runs") and "back" in does:
            said.append(f"Turn the {small(name(d))} on and off")
        elif not d.get("runs") and "out" in does:
            said.append(f"Read the {small(name(d))}")
    if hides:
        said.insert(0, "Do things that nurb can’t see by reading it")
    return said


def wiring_py(signals):
    """The file nurb puts beside a board's programs, so that none of them has to name a pin."""
    from . import circuit

    for signal, pin in signals.items():
        if not circuit.CALLED.fullmatch(signal) or not circuit.CODE.fullmatch(pin):
            raise ValueError(f"not a pin: {signal!r} {pin!r}")
    pins = "".join(f"{signal.upper()} = {pin}\n" for signal, pin in sorted(signals.items()))
    return f"{WIRING_MARK} in the design. A change here is lost.\nimport board\n\n{pins}"
