"""Programs for the Arduino Uno and Nano, by their text alone: what is wrong with one, and what it can do.

The project keeps them like its other programs (programs.py), and nurb runs none of them either. They are written in Arduino's
own language, because these boards are too small for Python. The board of a design decides which language it takes, and the text
says which one it is: no program can be read as both. So nothing about it is stored, and a program that travels stays what it is.

What building one finds belongs to board_arduino.py. This only finds what is wrong however well it builds.
"""

import re

from . import board_arduino

LIMIT = board_arduino.MOST
SPEED = 115200  # how fast it talks through the cable. nurb listens at this and at no other
WIRING = "wiring.h"
WIRING_MARK = "// Written by nurb from the wires"
LONGEST = 1000  # ms that a program may do nothing else while a motor runs
# What a program may include: Arduino's own part, and what comes with the chip's language.
HEADERS = {
    WIRING, "Arduino.h", *board_arduino.LIBRARIES, "avr/eeprom.h", "avr/interrupt.h", "avr/io.h", "avr/pgmspace.h", "avr/power.h", "avr/sleep.h", "avr/wdt.h", "util/atomic.h", "util/crc16.h", "util/delay.h",
    "ctype.h", "inttypes.h", "limits.h", "math.h", "stdbool.h", "stddef.h", "stdint.h", "stdio.h", "stdlib.h", "string.h",
}
NETWORK = re.compile(r"wifi|ethernet|esp8266|esp32|esp_?now|mqtt|pubsubclient|httpclient|gsm|sim800|blynk|thingspeak", re.I)
_TOKENS = re.compile(r'(?P<raw>R"(?P<mark>[^\s()\\]{0,16})\(.*?\)(?P=mark)")|(?P<text>"(?:\\.|[^"\\\n])*")|(?P<char>\'(?:\\.|[^\'\\\n])*\')|(?P<note>//(?:\\\r?\n|[^\n])*|/\*.*?\*/)', re.S)
_INCLUDE = re.compile(r"^[ \t]*#[ \t]*include\b[ \t]*(.*?)[ \t\r]*$", re.M)
_CPP = re.compile(r"^[ \t]*#[ \t]*(include|define)\b|\bvoid\s+\w+\s*\(", re.M)
_PIN = re.compile(r"\b[A-Z][A-Z0-9_]*_PIN\b")
_RUNS_FREE = re.compile(r"\basm\b|\b__asm__\b|\b(?:PORT|DDR|PIN)[BCD]\b|\b_SFR_\w+|\b_MMIO_\w+|\breinterpret_cast\b|##|\(\s*\*\s*\(|\*\s*\(\s*(?:volatile\s+)?(?:uint8_t|byte|char|unsigned)\b[^)]*\*\s*\)")


def is_one(source):
    """Is this text an Arduino program? While these boards are closed there is none, and everything goes on as it did."""
    if not board_arduino.OPEN or not _CPP.search(source or ""):
        return False
    import ast

    try:
        ast.parse(source)
    except (SyntaxError, ValueError, RecursionError, MemoryError):
        return True
    return False  # for Python "#include" is a comment


def on(board):
    """Does this kind of board take these programs and no others?"""
    return board_arduino.OPEN and board in board_arduino.BOARDS


def _bare(source, texts=False):
    """The program without its comments, and without what stands in quotes unless `texts`, line by line as it was."""
    blank = lambda s: re.sub(r"[^\n]", " ", s)  # noqa: E731
    quoted = lambda s: s if texts else s[0] + blank(s[1:-1]) + s[-1]  # noqa: E731
    return _TOKENS.sub(lambda m: blank(m[0]) if m["note"] or m["raw"] and not texts else quoted(m[0]), source)


def _line(source, at):
    return source.count("\n", 0, at) + 1


def problem(source):
    """Why this can't be a program, whatever board it is for, or None."""
    if len(source) > LIMIT:
        return f"it is {len(source)} characters long, and a program can have {LIMIT}"
    bare = _bare(source)
    if "/*" in bare:
        return f"line {_line(bare, bare.index('/*'))}: a comment starts here and never ends"
    if '"' in (rest := re.sub(r'"[^"\n]*"', "", bare)):
        return f"line {_line(rest, rest.index(chr(34)))}: a text starts here and never ends"
    open_ = []
    for n, c in enumerate(bare):
        if c in "({[":
            open_.append((c, n))
        elif c in ")}]":
            if not open_ or "({["[")}]".index(c)] != open_[-1][0]:
                return f"line {_line(bare, n)}: this {c} closes nothing"
            open_.pop()
    if open_:
        return f"line {_line(bare, open_[-1][1])}: this {open_[-1][0]} is never closed"
    if lost := [name for name in ("setup", "loop") if not re.search(rf"\bvoid\s+{name}\s*\(\s*(?:void)?\s*\)\s*\{{", bare)]:
        return f"it has no void {lost[0]}()"
    return None


def includes(source):
    """[(line, what it includes)]. What isn't written out plainly comes as it stands."""
    bare = _bare(source, texts=True)
    out = []
    for m in _INCLUDE.finditer(bare):
        plain = re.fullmatch(r'<([^<>"]+)>|"([^<>"]+)"', m[1])
        out.append((_line(bare, m.start()), (plain[1] or plain[2]).strip() if plain else m[1]))
    return out


def libraries(source):
    """The small libraries of Arduino's own that a program takes along, by name."""
    return sorted({board_arduino.LIBRARIES[one] for _, one in includes(source) if one in board_arduino.LIBRARIES})


def password_in(source):
    """The line where a password is written out, or None. It never says what stands there."""
    from .programs import SECRET

    bare = _bare(source, texts=True)
    for m in re.finditer(r'(\w+)\s*(?:\[[^\]\n]*\])?\s*(?:=|\{|\(|[ \t])\s*(?:\w+\s*\(\s*|\{\s*)?"(?:\\.|[^"\\\n])+"', bare):
        if SECRET.search(m[1]):
            return _line(bare, m.start())
    # WiFi.begin(name, "the password")
    if m := re.search(r'\bbegin\s*\([^;"]*(?:"[^"\n]*")?[^;"]*,\s*"[^"\n]+"', bare):
        return _line(bare, m.start())
    return None


def _number(said, known):
    """The plain number that stands there, or that this name is given once and for all. None for anything that is worked out."""
    return int(said.rstrip("uUlL")) if re.fullmatch(r"\d+[uUlL]*", said) else known.get(said)


def _constants(bare):
    """{name: number} of what the program calls a plain number once and for all."""
    said = re.findall(r"\bconst(?:expr)?\b[^;=()\n]*?\b(\w+)\s*=\s*(\d+)[uUlL]*\s*;", bare) + re.findall(r"^[ \t]*#[ \t]*define[ \t]+(\w+)[ \t]+(\d+)[uUlL]*[ \t\r]*$", bare, re.M)
    return {name: int(number) for name, number in said}


def _waits(bare, motors):
    """[(line, motor)] where the program stands still for more than LONGEST while it has a motor on: from what switches it on to
    what switches it off, in the order of the text."""
    known, found, on_ = _constants(bare), [], {}
    pins = {f"{name.upper()}_PIN": name for name in motors}
    for m in re.finditer(r"^\}|\b(digitalWrite|analogWrite|delay)\s*\(((?:[^()]|\([^()]*\))*)\)", bare, re.M):
        if not m[1]:  # a function ends, and the text doesn't say what comes after it
            on_ = {}
            continue
        args = [one.strip() for one in m[2].split(",")]
        if m[1] == "delay":
            long = _number(args[0], known)
            if on_ and (long is None or long > LONGEST):
                found.append((_line(bare, m.start()), next(iter(on_))))
        elif len(args) == 2 and args[0] in pins:
            if args[1] in ("LOW", "0", "false"):
                on_.pop(pins[args[0]], None)
            else:
                on_[pins[args[0]]] = True
    return found


def check(name, source, signals=None, board=None, motors=()):
    """[(severity, rule, sentence)] about one program. `signals` are the names of its wires, None while no design runs it,
    `board` the kind it runs on, and `motors` the signals that switch one."""
    known = board_arduino.BOARDS.get(board, {})
    called, out = known.get("name", "Arduino Uno"), []
    say = lambda *row: out.append(row)  # noqa: E731
    if why := problem(source):
        return [("fail", "code_broken", f"{name} can't run: {why}.")]
    bare = _bare(source)
    if line := password_in(source):
        say("fail", "no_wifi", f"Line {line} of {name} has a password in it. An {called} has no Wi-Fi and needs none. Leave it out.")
    brings = includes(source)
    for line, one in brings:
        if NETWORK.search(one):
            say("fail", "no_wifi", f"Line {line} of {name} includes {one}, and an {called} has no Wi-Fi. Tell the person that in one sentence, with what would do it. Never make something smaller of their wish without a word.")
        elif one not in HEADERS:
            say("fail", "not_on_board", f"Line {line} of {name} includes {one}, and nurb doesn't have that. It has {', '.join(sorted(board_arduino.LIBRARIES))}, and what comes with the language. Do it without, or take a Pico, for which nurb has some 400 drivers.")
    for m in re.finditer(r"\bSerial\s*\.\s*begin\s*\(\s*([^),]*)", bare):
        if _number(m[1].strip(), _constants(bare)) != SPEED:
            say("fail", "other_speed", f"Line {_line(bare, m.start())} of {name} talks at another speed than nurb listens. Use Serial.begin({SPEED}).")
    if board == "arduino_nano" and re.search(r"\bwdt_enable\s*\(", bare):
        say("fail", "watchdog_loop", f"{name} uses a watchdog. Many Nanos never get out of its restart, and then take no new program either. Do it without.")
    for line, motor in _waits(bare, motors):
        say("fail", "waits_with_motor", f"Line {line} of {name} waits while the {motor.replace('_', ' ')} is on. Until that is over nothing can stop it, no button and no limit. Remember when it started, and compare with millis() in each loop().")
    if signals is None:
        return out
    pins = {f"{signal.upper()}_PIN" for signal in signals}
    own = set(re.findall(r"\b(?:const|constexpr|int|byte|uint8_t)\s+(\w+_PIN)\s*=", bare)) | set(re.findall(r"^[ \t]*#[ \t]*define[ \t]+(\w+_PIN)\b", bare, re.M))
    used = set(_PIN.findall(bare)) - own
    for one in sorted(own & pins):
        say("fail", "pin_twice", f"{name} says itself which pin {one} is, and {WIRING} says it too. Take it out.")
    direct = re.findall(r"\b(?:pinMode|digitalWrite|digitalRead|analogWrite|analogRead|tone|noTone|pulseIn)\s*\(\s*(\d+|A\d)\b", bare)
    for pin in sorted(set(direct) | {one for one in own if one not in pins}):
        say("warn", "pin_in_code", f"The program names {pin} itself. Take it from {WIRING}, so the wires and the program can't differ.")
    if used & pins and WIRING not in [one for _, one in brings]:
        say("fail", "not_wired", f'{name} uses {sorted(used & pins)[0]} without #include "{WIRING}", where nurb writes it.')
    for one in sorted(used - pins):
        say("fail", "not_wired", f"The program uses {one}, and nothing is wired as {one.removesuffix('_PIN').lower()}.")
    for one in sorted(pins - used - own):
        say("warn", "unused_wire", f"{one.removesuffix('_PIN').capitalize().replace('_', ' ')} is wired, and the program never uses it.")
    return out


def hides(source):
    """Does it do things that can't be read off its text: the chip's own switches by hand, or words put together?"""
    bare = _bare(source)
    return bool(_RUNS_FREE.search(bare)) or any(one not in HEADERS for _, one in includes(source))


def can(source):
    """What it can do beside its wires, in the words of the person who is asked about it. Its board has no radio, and can't be a keyboard."""
    out = []
    if {"EEPROM.h", "avr/eeprom.h"} & {one for _, one in includes(source)}:
        out.append("Remember something when the power is off")
    if re.search(r"\bSerial\b", _bare(source)):
        out.append("Send lines of text to this computer through the cable")
    return out
