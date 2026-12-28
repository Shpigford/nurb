"""Programs for the Arduino Uno and Nano, which are too small for Python: from the program's text to the bytes for the chip.

- What builds them comes from Arduino, or is the same built by nurb, and nurb knows each file by its hash (board_tools.py).
  nurb starts those programs itself, with the words Arduino's own tools use, so the same program comes out, to the last byte.
- `#include` can name any file, and what is wrong with a file is printed. So they run inside walls of their own (`sandbox.behind`): they
  read the kit, the system's libraries and the program, write into one folder, start only each other and reach no network.
  Where there are no such walls, only what was written on this computer is built without asking (`sandbox.walled("program")`).
- What comes back is the bytes, or the lines about the program itself, for whoever wrote it. Never a path of the person's.
"""

import contextlib
import dataclasses
import os
import pathlib
import re
import shutil
import struct
import subprocess
import sys
import tempfile
import threading

from . import board_tools, sandbox
from .board_finding import Trouble

OPEN = False  # nobody is offered these boards until a program can also be tried and put on one

# Pins as Arduino calls them, and the chip's own. From the ATmega328P's data sheet, and Arduino's for each board.
_DIGITAL = {f"D{n}": (f"PD{n}" if n < 8 else f"PB{n - 8}",) for n in range(14)}
_ANALOG = {f"A{n}": (f"PC{n}",) for n in range(6)}
_CHIP = {
    "chip": "atmega328p", "volts": 5.0, "flash_bytes": 32768, "memory_bytes": 2048, "lasting_bytes": 1024,
    "measures": tuple(f"PC{n}" for n in range(6)) + ("ADC6", "ADC7"),
    "only_in": ("ADC6", "ADC7"),  # they read volts and do nothing else
    # After a reset each pin is let go. Left out: 0 and 1 are the cable, and what runs before the program blinks 13.
    "motor_ok": tuple(f"PD{n}" for n in range(2, 8)) + tuple(f"PB{n}" for n in range(5)) + tuple(f"PC{n}" for n in range(6)),
    "install": "arduino", "carry": "serial", "maker": "Arduino", "language": "arduino",
    # What the board book asks of every board. CircuitPython runs on none of these, so they have none of its modules.
    "tried": False, "runs": (), "loader": (), "modules": frozenset(),
}
MARK = 128  # bytes
BOARDS = {
    # `room` is what the program that takes new ones leaves of the memory, without the last page of it: nurb writes there which version is on it (board_uno.py). `sketch` are Arduino's own numbers on USB. Copies have those of a USB chip.
    "arduino_uno": {**_CHIP, "name": "Arduino Uno", "pins": {**_DIGITAL, **_ANALOG}, "room": 32256 - MARK, "speed": 115200, "define": "AVR_UNO", "variant": "standard",
                    "sketch": ((0x2341, 0x0043), (0x2341, 0x0001), (0x2A03, 0x0043), (0x2341, 0x0243), (0x2341, 0x006A))},
    "arduino_nano": {**_CHIP, "name": "Arduino Nano", "pins": {**_DIGITAL, **_ANALOG, "A6": ("ADC6",), "A7": ("ADC7",)}, "room": 30720 - MARK, "speed": 115200, "define": "AVR_NANO", "variant": "eightanaloginputs",
                     "sketch": ()},
}
PARTS = frozenset({"uno", "nano"})  # what known() calls them
LIBRARIES = {"EEPROM.h": "EEPROM", "SPI.h": "SPI", "SoftwareSerial.h": "SoftwareSerial", "Wire.h": "Wire"}  # what Arduino's own part brings
PIN = re.compile(r"board\.(D([0-9]|1[0-3])|A[0-7])")  # as a design names one
NAME = re.compile(r"[a-z][a-z0-9_]{0,59}")
MOST = 200_000  # characters of a program
SECONDS = 60  # for one step. The whole takes one or two
SAYS = 5  # mistakes at a time: the first ones are the real ones
_COMMON = ("-mmcu=atmega328p", "-DF_CPU=16000000L", "-DARDUINO=10607", "-DARDUINO_ARCH_AVR")
_C = ("-c", "-g", "-Os", "-w", "-std=gnu11", "-ffunction-sections", "-fdata-sections", "-flto", "-fno-fat-lto-objects")
_CPP = ("-c", "-g", "-Os", "-w", "-std=gnu++11", "-fpermissive", "-fno-exceptions", "-ffunction-sections", "-fdata-sections", "-fno-threadsafe-statics", "-Wno-error=narrowing", "-flto")
_LINK = ("-w", "-Os", "-g", "-flto", "-fuse-linker-plugin", "-Wl,--gc-sections", "-mmcu=atmega328p")
_one_at_a_time = threading.Lock()


class Mistake(ValueError):
    """The program can't be built. `says` is [(line or None, what is wrong)], for whoever wrote it."""

    def __init__(self, says):
        self.says = says
        super().__init__("; ".join(f"line {line}: {what}" if line else what for line, what in says))


@dataclasses.dataclass(frozen=True)
class Built:
    image: bytes  # what goes into the chip's memory, from its start
    room: int  # how much of that there is
    memory: int  # what the program keeps for itself from the start, of the chip's 2048 bytes
    where: dict = dataclasses.field(default_factory=dict)  # for a pretend week: where the clock and delay() are in it


def wiring_h(signals):
    """The file nurb puts beside a program, so that it never has to name a pin. `signals` is {signal: "board.D9"}, as circuit.told says it."""
    lines = []
    for signal, pin in sorted(signals.items()):
        if not NAME.fullmatch(signal) or not PIN.fullmatch(pin):
            raise ValueError(f"not a pin: {signal!r} {pin!r}")
        lines.append(f"const uint8_t {signal.upper()}_PIN = {pin.removeprefix('board.').removeprefix('D')};\n")
    return "// Written by nurb from the wires in the design. A change here is lost.\n#pragma once\n#include <Arduino.h>\n\n" + "".join(lines)


# The compiler may dissolve delay() into the one place that calls it. With a second one it stays whole, and a pretend week can skip it.
KEEPS = "\n__attribute__((used)) void nurb_keeps(unsigned long ms) { delay(ms); }\n"


def build(board, name, source, signals, folder, ours, week=False):
    """A program for one of BOARDS, as Built. `week` is for a pretend week and never for a board. `folder` is where nurb keeps what it fetched, `ours` whether the program was written
    on this computer by the person or their agent. Raises Mistake for one that can't be built."""
    known = BOARDS[board]
    if not NAME.fullmatch(name) or len(source) > MOST:
        raise ValueError(f"not a program nurb can build: {name[:60]!r}")
    if not ours and not sandbox.walled("program"):
        raise PermissionError("somebody else's program is built here only after the person said yes")
    kit, core = board_tools.kit("avr-gcc", folder), board_tools.kit("arduino-core", folder)
    wanted = [LIBRARIES[one] for one in dict.fromkeys(re.findall(r'^[ \t]*#[ \t]*include[ \t]*[<"]([\w.]+)[>"]', source, re.M)) if one in LIBRARIES]
    kept = pathlib.Path(folder) / f"{core.name}-{board}"
    kept.mkdir(parents=True, exist_ok=True)
    work = pathlib.Path(tempfile.mkdtemp(prefix=".build-", dir=kept))
    try:
        run = _Steps(kit, core, known, work)
        with _one_at_a_time:
            ready = _core(run, kept)
        # Arduino's tools put the same lines in front. The program's own lines keep their numbers.
        (work / "wiring.h").write_text(wiring_h(signals), encoding="utf-8", newline="\n")
        (work / f"{name}.cpp").write_text(f'#include <Arduino.h>\nvoid setup();\nvoid loop();\n#line 1 "{name}.ino"\n{source}\n{KEEPS if week else ""}', encoding="utf-8", newline="\n")
        where = [f"-I{core / 'libraries' / one / 'src'}" for one in wanted]
        made = [run.compile(work / f"{name}.cpp", where, name)]
        for one in wanted:
            src = core / "libraries" / one / "src"
            made += [run.compile(path, where, name) for path in sorted(src.rglob("*")) if path.suffix in (".c", ".cpp")]
        elf, text = work / "program.elf", work / "program.hex"
        run("avr-gcc", *_LINK, "-o", elf, *made, ready, "-lm", program=name)
        run("avr-objcopy", "-O", "ihex", "-R", ".eeprom", elf, text)
        image, sizes = _image(text.read_text("ascii")), run("avr-size", "-A", elf)
        places = _places(elf.read_bytes()) if week else {}
    finally:
        shutil.rmtree(work, ignore_errors=True)
    memory = sum(int(n) for n in re.findall(r"^\.(?:data|bss|noinit)\s+(\d+)", sizes, re.M))
    says = []
    if len(image) > known["room"]:
        says.append((None, f"the program takes {len(image)} bytes, and an {known['name']} has room for {known['room']}"))
    if memory > known["memory_bytes"]:
        says.append((None, f"the program keeps {memory} bytes in memory, and an {known['name']} has {known['memory_bytes']}. Text for Serial.print can stay out of it: F(\"...\")"))
    if says:
        raise Mistake(says)
    return Built(image, known["room"], memory, places)


def _core(run, kept):
    """Arduino's own part of each program, built once for each board and kit."""
    ready = kept / f"core-{run.kit.name.rpartition('-')[2]}.a"
    if not ready.is_file():
        made = [run.compile(path, [], None) for path in sorted((run.core / "cores/arduino").iterdir()) if path.suffix in (".c", ".cpp", ".S")]
        run("avr-gcc-ar", "rcs", run.work / "core.a", *made)
        os.replace(run.work / "core.a", ready)
    return ready


class _Steps:
    def __init__(self, kit, core, known, work):
        self.kit, self.core, self.work, self.n = kit, core, work, 0
        self.common = [*_COMMON, f"-DARDUINO_{known['define']}", f"-I{core / 'cores/arduino'}", f"-I{core / 'variants' / known['variant']}"]

    def compile(self, path, where, program):
        self.n += 1
        out = self.work / f"{self.n}-{path.name}.o"
        how = {".c": ("avr-gcc", *_C), ".cpp": ("avr-g++", *_CPP), ".S": ("avr-gcc", "-c", "-g", "-x", "assembler-with-cpp", "-flto")}[path.suffix]
        self(*how, *self.common, *where, path, "-o", out, program=program)
        return out

    def __call__(self, program_of_the_kit, *words, program=None):
        """Run one of the kit's programs and return what it says. `program` is whose mistake it can be, by name."""
        suffix = ".exe" if sys.platform == "win32" else ""
        line = [str(self.kit / "bin" / f"{program_of_the_kit}{suffix}"), *map(str, words)]
        env = {"TMPDIR": str(self.work), "TEMP": str(self.work), "TMP": str(self.work), "LC_ALL": "C", "PATH": str(self.kit / "bin")}
        if sys.platform == "win32":
            env["SYSTEMROOT"] = os.environ.get("SYSTEMROOT", "C:\\Windows")
        if sandbox.walled("program"):
            line = sandbox.behind(line, self.kit, read=[self.core, self.work.parent], write=self.work)
        try:
            with tempfile.TemporaryFile() as heard:  # a file, because a pipe can stay open in a child that is left over
                process = subprocess.Popen(line, cwd=self.work, env=env, stdin=subprocess.DEVNULL, stdout=heard, stderr=subprocess.STDOUT, start_new_session=sys.platform != "win32", creationflags=subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0)
                try:
                    code = process.wait(SECONDS)
                except subprocess.TimeoutExpired:
                    _end(process)
                    raise Mistake([(None, "building it took too long")]) from None
                heard.seek(0)
                said = heard.read(1_000_000).decode("utf-8", "replace")
        except OSError:
            raise Trouble("no_tool", "This computer didn't let nurb run what it needs for this board.") from None
        if code:
            if program is None or code == sandbox.NOT_STARTED:
                raise Trouble("no_tool", "nurb couldn't get ready what it needs for this board. Try again.")
            raise Mistake(_mistakes(said, program))
        return said


def _end(process):
    """It and what it started."""
    with contextlib.suppress(OSError):
        if sys.platform == "win32":
            subprocess.run(["taskkill", "/T", "/F", "/PID", str(process.pid)], capture_output=True, creationflags=subprocess.CREATE_NO_WINDOW)
        else:
            os.killpg(process.pid, 9)
    process.kill()
    process.wait()


def _mistakes(said, program):
    """[(line, what)] out of what the kit's programs print, about this program alone."""
    found = [(int(line), what) for line, what in re.findall(rf"^{re.escape(program)}\.ino:(\d+):(?:\d+:)? (?:fatal )?error: (.+)$", said, re.M)]
    found += [(None, f"nothing here is called {what}") for what in dict.fromkeys(re.findall(r"undefined reference to [`'‘](.+?)['’]", said))]
    if not found and re.search(r"overflowed by \d+ bytes|will not fit in region", said):
        found = [(None, "the program is too big for this board")]
    # A path is the person's folder, and says nothing about the program.
    clean = [(line, re.sub(r"(?:[A-Za-z]:)?[\\/][^\s'\"‘’]*[\\/]", "", "".join(c if c.isprintable() else " " for c in what))[:300]) for line, what in dict.fromkeys(found)]
    return clean[:SAYS] or [(None, "it can't be built, and nothing says which line is wrong")]


def _places(elf):
    """{what a pretend week looks for: its address}, out of the table of names in the built program."""
    at, many = struct.unpack_from("<I", elf, 32)[0], struct.unpack_from("<H", elf, 48)[0]
    parts, found = [struct.unpack_from("<10I", elf, at + 40 * n) for n in range(many)], {}
    for part in parts:
        if part[1] != 2:
            continue
        words = parts[part[6]][4]
        for n in range(part[5] // 16):
            word, value, size = struct.unpack_from("<3I", elf, part[4] + 16 * n)
            found[elf[words + word:elf.index(b"\0", words + word)].decode("ascii", "replace")] = value, size
    memory = lambda name: found[name][0] - 0x800000 if name in found else None  # noqa: E731
    isr = found.get("__vector_16", (0, 0))
    return {
        "delay": found.get("delay", (None,))[0], "millis": memory("timer0_millis"), "overflows": memory("timer0_overflow_count"), "fract": memory("timer0_fract"),
        "ticks": [isr[0], sum(isr)], "bottom": next(memory(name) for name in ("_end", "__bss_end", "_edata") if name in found),
    }


def _image(text):
    """The bytes of an Intel HEX file from address 0, with 0xFF where it says nothing."""
    out, base = bytearray(), 0
    for line in text.split():
        raw = bytes.fromhex(line[1:])
        if line[0] != ":" or sum(raw) & 0xFF or len(raw) != raw[0] + 5:
            raise ValueError("not an Intel HEX file")
        at, kind, data = raw[1] << 8 | raw[2], raw[3], raw[4:-1]
        if kind == 2:
            base = int.from_bytes(data, "big") << 4
        elif kind == 4:
            base = int.from_bytes(data, "big") << 16
        elif kind == 0:
            if (end := base + at + len(data)) > 1 << 20:
                raise ValueError("not a file for this chip")
            out.extend(b"\xff" * (end - len(out)))
            out[base + at:end] = data
    return bytes(out)
