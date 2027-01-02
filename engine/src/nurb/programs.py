"""The programs a project keeps for its boards.

A program is somebody's code for a board on their desk, often a stranger's. nurb stores it,
hands it over and reads it, and never runs or imports it: it is not written into the folder a
part is built in, and everything here goes by its text alone. Standard library only.
"""

import ast
import contextlib
import keyword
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
# What a program needs a network for, and the names a password goes by. "key", "token" and "ssid" alone are ordinary words.
NEARBY = "nearby"  # nurb's ready piece for boards that talk to each other over Bluetooth
NETWORK = {"wifi", "socketpool", "adafruit_requests", "adafruit_minimqtt", "adafruit_esp32spi", "adafruit_connection_manager", "network", "espnow"}
SECRET = re.compile(r"passw(or)?d|passphrase|(?<![a-z])(psk|pwd)(?![a-z])|secret|(api|aio)_?key|(auth|access)_?token", re.I)
NO_WIFI = "nurb can't do Wi-Fi yet, so a program can't have a password or use a network"
TAKEN = sys.stdlib_module_names | {
    "nurb_list", "nurb_private",  # nurb puts these beside a program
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
# What a program can import besides the project's own and CircuitPython's drivers (board_drivers.py).
BUILT_IN = (TAKEN - sys.stdlib_module_names | SMALLER | {"_bleio", "audiodelays", "audiofreeverb", "audiospeed", "spitarget"}) - {"boot", "code", "lib", "nurb_list", "nurb_private", "machine", "main", "safemode", "settings"}


def name_problem(name):
    """Why a program can't have this name, or None."""
    if not isinstance(name, str) or not NAME.match(name):
        return f"{name!r} can't be a program's name: start with a letter, then use lowercase letters, numbers and underscores"
    if name == WIRING:
        return "nurb writes wiring.py itself, from the wires in the design. Change the wires instead"
    if keyword.iskeyword(name):
        return f"{name} is a word of Python itself, so no other program could import it. Call it {name}_program, or by what it does, like watering"
    if name in TAKEN:
        return f"{name} is a name the board uses itself. Call it {name}_program, or by what it does, like watering"
    return None


def file_name(name, source):
    """What a program is called as a file."""
    from . import sketches

    return f"{name}.ino" if sketches.is_one(source) else f"{name}.py"


def broken(source):
    """Why this text can't be a program in either language, or None."""
    from . import sketches

    if sketches.is_one(source):
        return sketches.problem(source)
    try:
        parse(source)
    except ValueError as exc:
        return str(exc)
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


class Unsure(ValueError):
    """A name is worked out while it runs, so nobody can tell from the text whether it is this one."""

    def __init__(self, line):
        super().__init__(line)
        self.line = line


def _write_over(source, spans):
    """The source with each (node, text) written over. The tree counts in bytes, and lines as Python does."""
    lines = re.split(rb"(?<=\n)|(?<=\r)(?!\n)", source.encode())
    starts = [0]
    for line in lines:
        starts.append(starts[-1] + len(line))
    out = source.encode()
    at = lambda line, col: starts[line - 1] + col  # noqa: E731
    for node, text in sorted(spans, key=lambda s: (s[0].lineno, s[0].col_offset), reverse=True):
        out = out[: at(node.lineno, node.col_offset)] + text.encode() + out[at(node.end_lineno, node.end_col_offset) :]
    return out.decode()


def _runs(tree):
    """Each runs(board, name) in a design, as the node that names the program."""
    for call in (n for n in ast.walk(tree) if isinstance(n, ast.Call)):
        if (call.func.id if isinstance(call.func, ast.Name) else getattr(call.func, "attr", None)) == "runs":
            yield from [*call.args[1:2], *(k.value for k in call.keywords if k.arg in ("program", None))]


def run_by(source, name):
    """Does this design put the program on a board? Raises Unsure where it works the name out."""
    if "runs" not in (source or ""):
        return False
    return bool(_named(ast.parse(source), name))


def _named(tree, name):
    nodes = []
    for node in _runs(tree):
        if not (isinstance(node, ast.Constant) and isinstance(node.value, str)):
            raise Unsure(node.lineno)
        if node.value == name:
            nodes.append(node)
    return nodes


def imported_by(source, name):
    """Does this program import that one? Raises Unsure where it works the name out."""
    from . import sketches

    return not sketches.is_one(source) and bool(_imported(ast.parse(source), name))


def _imported(tree, name):
    """[(node, how it reads with a new name)] for every import of the program."""
    found = []
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                if alias.name == name:
                    # What follows in the program still says the old word, so it keeps it.
                    found.append((alias, lambda new, alias=alias: f"{new} as {alias.asname or alias.name}"))
        elif isinstance(node, ast.ImportFrom) and node.module == name and not node.level:
            found.append((node, lambda new, node=node: "from " + new + " import " + ", ".join(a.name + (f" as {a.asname}" if a.asname else "") for a in node.names)))
        elif isinstance(node, ast.Call) and getattr(node.func, "id", getattr(node.func, "attr", None)) in ("__import__", "import_module"):
            if not (node.args and isinstance(node.args[0], ast.Constant)) or node.args[0].value == name:
                raise Unsure(node.lineno)
    return found


def with_new_name(source, old, new, design):
    """A design or a program that says the new name wherever it said the old one, going by its structure."""
    if design:
        return _write_over(source, [(node, f'"{new}"') for node in _named(ast.parse(source), old)]) if "runs" in source else source
    return _write_over(source, [(node, say(new)) for node, say in _imported(ast.parse(source), old)])


def set_apart(name, row_id):
    """What a program is called while another one has its name: the same on every computer, since it comes from the row alone."""
    return f"{name}_{row_id[:8]}"


def twins(name, names):
    """The other versions of this program that another computer made under the same name."""
    return sorted(n for n in names if re.fullmatch(rf"{re.escape(name)}_[0-9a-f]{{8}}", n))


def _only_looks(tree):
    """Whether all it wants from `supervisor` is to know if a computer is there, as what drives has to. Any other way to write it counts as more."""
    said = ast.unparse(tree)
    for fine, left in ((r"from supervisor import runtime$", ""), (r"^(\s*import (?:.*, )?)supervisor(?=,|$)", r"\1"), (r"\b(supervisor\.)?runtime\.(usb|serial)_connected\b", "")):
        said = re.sub(fine, left, said, flags=re.M)
    return not re.search(r"\b(supervisor|runtime)\b", said)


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


def _text(node):
    """Is this a text written out in the program, also in pieces? An empty one is none."""
    if isinstance(node, ast.Constant):
        return isinstance(node.value, (str, bytes)) and bool(node.value)
    if isinstance(node, ast.BinOp):
        return _text(node.left) or _text(node.right)
    if isinstance(node, ast.JoinedStr):
        return bool(node.values) and all(isinstance(v, ast.Constant) for v in node.values)
    return False


def no_password():
    """What to do instead of writing one out, or that nurb can't do Wi-Fi yet."""
    from . import going_online

    return "A program only says its name, like nurb_private.KEY, and the person types it in a window of the app as the code goes on the board" if going_online.OPEN else NO_WIFI


def password_in(source):
    """The line where a program has a password written out, or None. It never says what stands there."""
    from . import sketches

    if sketches.is_one(source):
        return sketches.password_in(source)
    try:
        nodes = list(ast.walk(parse(source)))
    except ValueError:
        return None
    named = lambda n: SECRET.search(getattr(n, "id", None) or getattr(n, "attr", None) or (n.value if isinstance(n, ast.Constant) and isinstance(n.value, str) else ""))  # noqa: E731
    lines = []
    for node in nodes:
        pairs = []
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, (ast.Tuple, ast.List)) and isinstance(node.value, (ast.Tuple, ast.List)):
                    pairs += zip(target.elts, node.value.elts)
                else:
                    pairs.append((target.slice if isinstance(target, ast.Subscript) else target, node.value))
        elif isinstance(node, (ast.AnnAssign, ast.NamedExpr)) and node.value is not None:
            pairs.append((node.target, node.value))
        elif isinstance(node, ast.Dict):
            pairs += [(key, value) for key, value in zip(node.keys, node.values) if key is not None]
        elif isinstance(node, ast.arguments):
            args = [*node.posonlyargs, *node.args]
            pairs += [(ast.Name(a.arg), d) for a, d in zip(args[len(args) - len(node.defaults):], node.defaults)]
            pairs += [(ast.Name(a.arg), d) for a, d in zip(node.kwonlyargs, node.kw_defaults) if d is not None]
        elif isinstance(node, ast.Call):
            pairs += [(ast.Name(k.arg), k.value) for k in node.keywords if k.arg]
            if ast.unparse(node.func).endswith(("radio.connect", "radio.start_ap")) and len(node.args) > 1:
                pairs.append((ast.Name("password"), node.args[1]))
        lines += [value.lineno for name, value in pairs if named(name) and _text(value)]
    return min(lines, default=None)


def _asks_for_wifi(tree, brings):
    """Does it use a network, or read a password from the board's own settings?"""
    return bool(brings & NETWORK) or any(
        isinstance(n, ast.Call) and getattr(n.func, "attr", getattr(n.func, "id", None)) == "getenv" and n.args
        and isinstance(n.args[0], ast.Constant) and isinstance(n.args[0].value, str) and (SECRET.search(n.args[0].value) or "WIFI" in n.args[0].value.upper())
        for n in ast.walk(tree)
    )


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


def _pulls_down(tree):
    """The first line that asks the chip itself to hold a pin at 0 V, or None. A matrix of keys does it with one of its two ways
    round, and a touch pad with nothing said."""
    lines = []
    for n in ast.walk(tree):
        if isinstance(n, ast.Attribute) and n.attr == "DOWN" and "Pull" in {getattr(n.value, "id", None), getattr(n.value, "attr", None)}:
            lines.append(n.lineno)
        if isinstance(n, ast.Call):
            called, says = getattr(n.func, "attr", getattr(n.func, "id", None)), {k.arg: getattr(k.value, "value", None) for k in n.keywords}
            pressed = says.get("value_when_pressed", getattr(n.args[1], "value", None) if len(n.args) > 1 else None)
            if called == "Keys" and pressed is True and says.get("pull") is not False or called == "KeyMatrix" and says.get("columns_to_anodes") is False or called == "TouchIn":
                lines.append(n.lineno)
    return min(lines, default=None)


def _lets_go(tree):
    """The first line that lets go of a pin while it is an output, or None: OPEN_DRAIN, or an input made of one that was an output."""
    calls = [(ast.unparse(n.func.value), n.func.attr, n.lineno) for n in ast.walk(tree) if isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute)]
    out = {pin for pin, does, _ in calls if does == "switch_to_output"}
    return min([line for pin, does, line in calls if does == "switch_to_input" and pin in out] + [n.lineno for n in ast.walk(tree) if isinstance(n, ast.Attribute) and n.attr == "OPEN_DRAIN"], default=None)


TWO_VERSIONS = "Two computers wrote a program called {}, so it goes on no board until the person says which one counts. The other is called {} for now."


def check(name, code, signals=None, board=None, talks_to=(), moves=False, tells=None, asks=None, motors=()):
    """What is wrong with a program, by its text alone: no shape is built and nothing runs. It finds mistakes, and is
    no wall against somebody who hides something: that wall is the person's yes (see consent.py).

    `code` is {name: source}, all of the project's. `signals` is {signal: pin} as the wires of the board it
    runs on say it, and None while no design runs it on one: then there is nothing to hold it against. `board` is
    the kind of that board, as `runs` says it: boards differ in what their watchdog can do. `talks_to` are the addresses the
    design names, `tells` the sentences it has for a phone, `asks` its questions for private words, `moves` whether anything in it moves or gets hot, and `motors` the signals that switch a motor (circuit.net)."""
    from . import board_book, board_drivers, going_online, moving, sketches
    from .board_finding import called

    kind, absent = board_book.BOARDS.get(board, {}), board_book.lacks(board)
    can, most = kind.get("watchdog"), kind.get("dog_most")
    found, used, every, own = [], set(), False, set()

    def say(severity, rule, plain):
        found.append({"rule": rule, "severity": severity, "plain": plain, "where": []})

    if sketches.on(board) or sketches.is_one(code[name]):
        if others := twins(name, code):
            say("fail", "two_versions", TWO_VERSIONS.format(name, others[0]))
        if sketches.on(board) and not sketches.is_one(code[name]):
            say("fail", "other_language", f"{name} is no Arduino program, and an {called(board)} runs nothing else. Write it in Arduino's language, with void setup() and void loop(): read_guide(topic=\"electronics-arduino\").")
        elif board is not None and not sketches.on(board):
            say("fail", "other_language", f"{name} is an Arduino program, and nurb puts CircuitPython on a {called(board)}. Write it in Python.")
        elif signals and moving.drives(signals):
            # What stops wheels in time is a ready piece in Python, and these boards can't have it.
            say("fail", "not_for_wheels", f"nurb lets no {called(board)} drive anything. Take a board that runs CircuitPython, like a Pico.")
        else:
            for row in sketches.check(name, code[name], signals, board, motors):
                say(*row)
        return found
    whole, trees = True, []
    for one in group(name, code):
        if others := twins(one, code):
            say("fail", "two_versions", TWO_VERSIONS.format(one, others[0]))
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
        drivers = board_drivers.needed(sorted(brings - set(code)), board)
        piece = going_online.OPEN and going_online.is_piece(one, code[one])
        for lacks in sorted(brings - BUILT_IN - NETWORK - set(code) - set(drivers) - {going_online.PRIVATE, going_online.LIST, *([] if going_online.OPEN else [going_online.PIECE])}):
            say("fail", "not_on_board", f"{one}.py imports {lacks}. That isn't built into a board, CircuitPython has no driver called that, and the project has no program called that.")
        for lacks in sorted(board_drivers.uses(drivers) & absent - set(drivers)):
            say("fail", "not_on_board", f"{one}.py imports a driver that needs {lacks}, and the CircuitPython of a {called(board)} has no {lacks}. Do it without.")
        # A driver can type or go online for the program, so it counts as if the program did.
        brings |= set(drivers) | board_drivers.uses(drivers) | board_drivers.uses(drivers, at_times=True) & USB
        if "_bleio" in brings & absent:
            say("fail", "no_radio", f"{one}.py uses Bluetooth, and the CircuitPython of a {called(board)} can't. Take a board that can: read_guide(topic=\"electronics-radio\").")
            brings.discard("_bleio")
        if moves and any(isinstance(n, ast.Attribute) and n.attr in ("heard", "others") and getattr(n.value, "id", None) == NEARBY for n in ast.walk(tree)):
            say("fail", "motor_listens", f"{one}.py listens to other boards, and this design has something that moves or gets hot. Anybody close by can send such words, so they may not decide about that. It can only say something: {NEARBY}.say(...).")
        for lacks in sorted((brings & BUILT_IN & absent) - NETWORK - set(code) - set(drivers) - board_drivers.uses(drivers)) if not piece else ():
            say("fail", "not_on_board", f"{one}.py imports {lacks}, and the CircuitPython of a {called(board)} has no {lacks}. Do it without.")
        if brings & USB:
            say("fail", "acts_as_keyboard", f"{one}.py lets the board act as a keyboard or another USB device. That needs the person's yes.")
        if line := password_in(code[one]):
            say("fail", "no_wifi", f"Line {line} of {one}.py has a password in it. {no_password()}.")
        elif not going_online.OPEN and (_asks_for_wifi(tree, brings) or brings & {going_online.PIECE, going_online.PRIVATE} - set(code)):
            say("fail", "no_wifi", f"{one}.py asks for Wi-Fi. {NO_WIFI}.")
        elif going_online.OPEN and not piece:
            network = brings & (NETWORK | {"ssl", "mdns"}) or ({"os.getenv"} if _asks_for_wifi(tree, set()) else set())
            for rule, plain in going_online.check(one, tree, brings, network, talks_to, moves, tells, asks):
                say("fail", rule, plain)
            trees.append(tree)
        if piece and "wifi" in absent:
            say("fail", "no_radio", f"A {called(board)} has no Wi-Fi. Take a board that has it, like a Pico W.")
        if "storage" in brings or "supervisor" in brings and not _only_looks(tree):
            say("warn", "touches_drive", f"{one}.py can lock or restart the board.")
        modes = {n.attr for n in ast.walk(tree) if isinstance(n, ast.Attribute) and "WatchDogMode" in {getattr(n.value, "id", None), getattr(n.value, "attr", None)}}
        if can == "RAISE" and "RESET" in modes:
            say("fail", "watchdog_reset", f"{one}.py uses a watchdog that can't be switched off on a {called(board)}. Use RAISE.")
        if can == "RESET" and "RAISE" in modes:
            say("fail", "watchdog_raise", f"{one}.py uses the watchdog mode RAISE, and a {called(board)} doesn't have it, so the program would stop there. Use RESET.")
        if most and _dog_waits(tree) > most:
            say("fail", "watchdog_long", f"{one}.py sets a watchdog to more than {most} seconds, and a {called(board)} takes {most} at most.")
        if kind.get("sticks") and (line := _pulls_down(tree)):
            say("fail", "pull_down", f"Line {line} of {one}.py has the {called(board)} hold a pin at 0 V by itself, and some of them can't: the pin stays up. Wire a button between its pin and GND and use Pull.UP.")
        if kind.get("sticks") and (line := _lets_go(tree)):
            say("fail", "lets_go", f"Line {line} of {one}.py lets go of a pin that was an output. On some {called(board)}s it can stay on then, and a motor with it. Set it to False and leave it an output.")
        own |= {
            n.attr for n in ast.walk(tree)
            if not moving.is_piece(one, code[one]) and isinstance(n, ast.Attribute) and isinstance(n.value, ast.Name) and n.value.id == "board" and re.fullmatch(r"(P|D|A|GP|IO)\d+", n.attr)
        }
    for rule, plain in going_online.unsaid(trees, tells) if tells and trees and whole else ():
        say("warn", rule, plain)
    if signals is None:
        return found
    pins = {signal.upper(): pin for signal, pin in signals.items()}
    used |= moving.check({one: code[one] for one in group(name, code)}, signals, say) if whole else set()
    # A button on the board itself has no wire, so nothing else can name it.
    for pin in sorted(own - {*kind.get("presses", ()), *kind.get("on_it", ())}):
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
ONLINE = "Go online over Wi-Fi"
CAN = (
    ({"usb_hid"}, "Type and click on this computer, as if it were a keyboard and a mouse"),
    ({"usb_cdc", "usb_midi", "usb_host", "usb_video"}, "Talk to this computer through the cable"),
    ({"wifi", "socketpool", "ssl", "cyw43", "hostnetwork", "mdns", "adafruit_requests", "adafruit_connection_manager"}, ONLINE),
    ({"espnow"}, "Send radio messages to other boards"),
    ({"_bleio", "adafruit_ble"}, "Talk over Bluetooth"),
    ({"camera", "espcamera", "imagecapture"}, "Take pictures"),
    ({"audiobusio"}, "Listen to its microphone or play sounds"),
    ({"audioio", "audiopwmio", "synthio"}, "Play sounds"),
    ({"displayio", "vectorio", "terminalio", "framebufferio"}, "Draw on its screen"),
    ({"storage", "supervisor"}, "Lock its drive, so putting other code on takes a press on the board"),
)
HIDES = {"exec", "eval", "__import__"}


def can(code, devices, talks_to=()):
    """What these programs can do on a board, as short lines for the question before a stranger's code goes on. It is read
    from their text, so it finds what they say and not what somebody hides, and a program that could hide something says so."""
    from . import board_drivers, going_online, sketches

    brings, hides, arduino = set(), False, []
    for source in code.values():
        if sketches.is_one(source):
            hides = hides or sketches.hides(source)
            arduino += sketches.can(source)
            continue
        brings |= set(imports(source))
        with contextlib.suppress(ValueError):
            hides = hides or any(isinstance(n, ast.Call) and getattr(n.func, "id", None) in HIDES for n in ast.walk(parse(source)))
    drivers = board_drivers.needed(sorted(brings - set(code)))
    brings |= set(drivers) | board_drivers.uses(drivers) | board_drivers.uses(drivers, at_times=True) & USB
    said = [words for modules, words in CAN if brings & modules] + arduino
    if talks_to:
        said = [f"Go online, to {' and '.join(going_online.said(talks_to))}" if words == ONLINE else words for words in said]
    name = lambda d: re.split(r"[,(]", d["name"])[0].strip()  # noqa: E731
    small = lambda n: n if n[:2].isupper() else n[:1].lower() + n[1:]  # noqa: E731
    for d in devices:
        does = {pin["does"] for pin in d["pins"]}
        if not d.get("runs") and "back" in does:
            said.append(f"Turn the {small(name(d))} on and off")
        elif not d.get("runs") and "out" in does:
            said.append(f"Read the {small(name(d))}")
    if drivers := [name for name in drivers if name not in BUILT_IN]:
        said.append(f"Use {len(drivers)} of CircuitPython’s own drivers: {', '.join(drivers)}" if len(drivers) > 1 else f"Use one of CircuitPython’s own drivers: {drivers[0]}")
    if hides:
        said.insert(0, "Do things that nurb can’t see by reading it")
    return said


def wiring_file(signals, source, board=None):
    """(its name, its text): the file nurb puts beside this program, in the language of its board."""
    from . import board_arduino, sketches

    if sketches.on(board) or board is None and sketches.is_one(source):
        # A pin the board doesn't have is a failure in the design, which is said there. It is no reason to say nothing else.
        return sketches.WIRING, board_arduino.wiring_h({signal: pin for signal, pin in signals.items() if board_arduino.PIN.fullmatch(pin)})
    return f"{WIRING}.py", wiring_py(signals)


def wiring_py(signals):
    """The file nurb puts beside a board's programs, so that none of them has to name a pin."""
    from . import circuit

    for signal, pin in signals.items():
        if not circuit.CALLED.fullmatch(signal) or not circuit.CODE.fullmatch(pin):
            raise ValueError(f"not a pin: {signal!r} {pin!r}")
    pins = "".join(f"{signal.upper()} = {pin}\n" for signal, pin in sorted(signals.items()))
    return f"{WIRING_MARK} in the design. A change here is lost.\nimport board\n\n{pins}"
