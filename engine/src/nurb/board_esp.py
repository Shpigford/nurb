"""CircuitPython onto an ESP32 over its serial line, with the tool `espflash` (board_tools.py).

Every such chip has a small program in it that can't be erased and takes new software over the line. So a cable that comes
out in the middle breaks nothing for good: the board doesn't start until somebody does it again.

- The chip and the size of its memory have to be the ones of the board that is meant.
- A chip can be locked by whoever sold it, and writing on a locked one can end it for good. The newer kinds say so. Of the
  plain ESP32 the tool says "None" without having asked. So what is in the memory has to look like a program that this chip
  can start, or like nothing at all. A locked one's is scrambled, or signed.
- All of the memory is kept first. It can hold a Wi-Fi password.
- It is read and written in pieces, so somebody sees how far it is. The chip starts no program that isn't whole.
"""

import hashlib
import re
import time

from . import board_kept, board_tools
from .board_finding import BOARDS, Trouble

START = {"esp32": 0x1000, "esp32s2": 0x1000}  # where a chip looks for its first program. The others begin at 0
TABLE = 0x8000
READ, WRITE = 1 << 20, 1 << 19  # bytes at once
FAST, SLOW = 460800, 115200
BUTTONS = "Hold the button marked BOOT on the {}. Press the one marked EN or RST once, then let go of both."
WORKING = "Putting CircuitPython on it"


def install(kind, port, backup, files, say=lambda words, press=None, done=None: None, seconds=180, before=None, ends="hard-reset", run=board_tools.run):
    """Put today's CircuitPython on the board of this kind. `port()` gives the name of the port that somebody said yes to, and
    raises when its cable is out. It is asked before each time the tool runs. `before` is how the tool
    brings the board over, when not in its usual way, and `ends` how it starts the new software. Returns how many files were kept in `backup`."""
    known, name = BOARDS[kind], BOARDS[kind]["name"]
    say("Getting CircuitPython", done=0.0)
    python = board_tools.fetch(known["python"], files, "CircuitPython")
    bauds = [FAST, SLOW]

    def tool(command, *words, after="no-reset", most=300):
        """What the tool said, or None when it didn't work. A line that is too fast for its cable is tried slower."""
        while True:
            worked, said = run("espflash", [command, "--port", port(), *(["--before", before] if before else []), "--non-interactive", "--baud", str(bauds[0]), "--after", after, *map(str, words)], files, most)
            if worked:
                return said
            port()  # one whose cable came out is never tried again
            if len(bauds) == 1:
                return None
            bauds.pop(0)

    def need(said):
        if said is None:
            raise Trouble("not_updated", f"The {name} stopped answering. Unplug it, plug it in again and try once more: nothing is broken.")
        return said

    say(f"Getting the {name} ready", done=0.02)
    end = time.monotonic() + seconds
    while (said := tool("board-info", most=60)) is None:
        if time.monotonic() > end:
            raise Trouble("no_loader", f"The {name} didn't get ready for the update. Unplug it, plug it in again and try once more.")
        say(f"Waiting for the {name}", BUTTONS.format(name))
        bauds[:] = [FAST, SLOW]
        time.sleep(1)
    size = _fits(said, known, name)

    backup.mkdir(parents=True, exist_ok=True, mode=0o700)
    board_kept.close(backup)
    program, piece = backup / "program.bin", backup / "piece.bin"
    try:
        with open(program, "wb") as f:
            for at in range(0, size, READ):
                say("Keeping a copy of what is on the board", done=0.05 + 0.55 * at / size)
                piece.unlink(missing_ok=True)
                need(tool("read-flash", at, min(READ, size - at), piece))
                data = piece.read_bytes()
                if len(data) != min(READ, size - at):
                    raise Trouble("not_updated", "nurb couldn't copy what is on the board, so it changed nothing. Try once more.")
                f.write(data)
    except BaseException:
        program.unlink(missing_ok=True)  # half a copy is none
        raise
    finally:
        piece.unlink(missing_ok=True)
    old = program.read_bytes()
    if not old.strip(b"\xff"):
        program.unlink()
    elif not _starts(old, known["chip"]):
        raise Trouble("locked_chip", f"nurb can't read what is on this {name}. It may be locked by whoever sold it, and then an update could break it for good. So nurb changed nothing.")
    elif board_kept.holds_words(old):
        program.unlink()
    board_kept.close(backup)

    new = backup / "new.bin"
    try:
        for at in range(0, len(python), WRITE):
            say(WORKING, done=0.6 + 0.35 * at / len(python))
            new.write_bytes(python[at:at + WRITE])
            if tool("write-bin", hex(at), new) is None:
                raise Trouble("not_updated", f"The update stopped halfway, so the {name} doesn't start now. Nothing is broken: unplug it, plug it in again and try once more.")
    finally:
        new.unlink(missing_ok=True)
    say(WORKING, done=0.95)
    if hashlib.md5(python).hexdigest() not in need(tool("checksum-md5", 0, len(python), after=ends)):
        raise Trouble("not_updated", f"The update didn't arrive whole on the {name}. Try once more.")
    return int(program.exists())


def _fits(said, known, name):
    """The size of the memory in bytes, when the chip and what it says of its locks are right for this board."""
    chip, memory = re.search(r"^Chip type:\s+(\S+)", said, re.M), re.search(r"^Flash size:\s+(\d+)MB", said, re.M)
    if not chip or not memory:
        raise Trouble("not_updated", f"nurb couldn't read which chip the {name} has, so it changed nothing. Try once more.")
    if chip[1] != known["chip"] or int(memory[1]) < known["flash"]:
        raise Trouble("other_board", f"This isn't the {name} of the design: it has another chip or less memory. So nurb changed nothing.")
    if "Security features: None" not in said and not ("Secure Boot: Disabled" in said and "Flash Encryption: Disabled" in said):
        raise Trouble("locked_chip", f"This {name} is locked by whoever sold it, so nurb can't put anything on it. nurb changed nothing.")
    return int(memory[1]) << 20


def _starts(data, chip):
    """Whether this memory holds something that an unlocked chip starts: a program where it looks for one, and a table of what
    lies where. Either can be blank, as an update leaves it that was cut off. What a locked chip has there is never blank."""
    start = START.get(chip, 0)
    before, first = data[:start], data[start:TABLE]
    signed = any(first[at:at + 4] == b"\xe7\x02\0\0" for at in range(0, len(first), 4096))
    program = first[:1] == b"\xe9" or first[:16] == b"\xff" * 16
    return len(set(before)) <= 1 and program and data[TABLE:TABLE + 2] in (b"\xaa\x50", b"\xff\xff") and not signed
