"""Putting a project's code on a CircuitPython board: stop, keep, copy, check, switch over, start.

`wire` is a `board_wire.Wire`, `drive` the folder of that board's own drive (see board_finding.py).
On the board:

    /nurb_1a2b3c4d/thirsty.py, watering.py, wiring.py    a folder for each version, named by its content
    /code.py                                             five lines that start that folder, the last to come

- So a copy that fails leaves the version before whole, and it runs on. nurb writes into no file of
  somebody else's, and believes no list on the board: a folder is nurb's when its name fits its content.
- The board is held in its raw REPL while nurb writes. Otherwise it starts again 0.75 s after each write.
- An old program may have left a watchdog on. In RESET mode nothing can switch that off on some
  chips, and it would restart the board during the copy. So the board itself keeps it fed until the
  copy is done, however slow the computer writes. It is only gone after it has bitten once.
- A computer says "written" long before a small drive has it, and reads its own memory back. So the
  board is asked what it has, before the switch and after it.
- It counts as running when the board says which version it runs.
"""

import contextlib
import errno
import hashlib
import json
import os
import pathlib
import re
import shutil
import time
import zlib

from .board_finding import Trouble, about

OURS = re.compile(r"[a-z][a-z0-9_]{0,59}\.(?:py|mpy|bmp)")
FOLDER = re.compile(r"nurb_[0-9a-f]{8}")
STARTER = "# Put here by nurb. The program is in the folder {0}.\nprint('nurb rev={1}')\nimport sys\nsys.path.insert(0, '/{0}')\nimport {2}\n"
IS_STARTER = re.compile(re.escape(STARTER).replace(r"\{0\}", "(nurb_[0-9a-f]{8})", 1).replace(r"\{0\}", "nurb_[0-9a-f]{8}").replace(r"\{1\}", "[0-9a-f]{8}").replace(r"\{2\}", "[a-z][a-z0-9_]{0,59}"))
EMPTY = b"# Put here by nurb.\n"
PART = "nurb.new"
# What a board runs by itself besides code.py. They go when nurb's code comes, after a copy is kept.
STARTS = ("code.txt", "boot.py", "boot.txt", "safemode.py", "safemode.txt")
MOST = 65536  # bytes of an answer, so a board can't fill the memory
SPARE = 16 * 1024
PATIENCE = 30  # seconds for a slow computer to hand over what it said it wrote
LONG_DOG = 60  # a watchdog slower than this isn't waited for

RAW = b"raw REPL; CTRL-B to exit\r\n>"
STOPPED = "The board stopped answering. Unplug it, plug it in again and try once more."
BY_BUTTON = "Press the small button on its back. When the light blinks yellow, press it once more. Then try again."


def closed():
    return Trouble("closed", "nurb may not open the board's drive. Allow it when your computer asks. On a Mac it's in System Settings, Privacy & Security, Files & Folders.")


def on_drive(wrong):
    """What a failed read or write on the board's drive means."""
    if wrong.errno == errno.EROFS or getattr(wrong, "winerror", None) == 19:
        return Trouble("read_only", f"The board has locked its drive, so nurb can't put code on it. {BY_BUTTON}")
    if wrong.errno == errno.ENOSPC:
        return Trouble("full", "The board's drive is full. Other files are on it.")
    if isinstance(wrong, PermissionError):
        return closed()
    return Trouble("gone", "The board went away during the copy. Plug it in again and try once more: nothing is broken.")


# ---------------------------------------------------------------- talking to the board


def _until(wire, words, seconds):
    """Read until one of `words` comes. Returns what was read, only the last of it if that is very much."""
    got, end = b"", time.monotonic() + seconds
    while time.monotonic() < end:
        got = (got + wire.read(0.05))[-MOST:]
        if any(w in got for w in words):
            break
    return got


def quiet(wire):
    """Stop the running program and hold the board in its raw REPL."""
    for _ in range(3):
        wire.write(b"\x03\x03\x02")  # the last one leaves a raw REPL that an earlier try left on
        got = _until(wire, [b"Press any key", b">>> "], 2)
        if b"Press any key" in got and b">>> " not in got:
            wire.write(b"\r")
            _until(wire, [b">>> "], 3)
        wire.write(b"\x01")
        if (got := _until(wire, [RAW], 2)).endswith(RAW):
            return
    raise Trouble("busy", f"The board doesn't answer. {BY_BUTTON}")


def _answer(wire, got, seconds):
    """What a run printed and its error: OK, what was printed, a mark, the error, a mark and a prompt, in this order, or it doesn't count."""
    end = time.monotonic() + seconds
    while time.monotonic() < end and len(got) < MOST and got[:2] == b"OK"[: len(got[:2])]:
        if got.count(b"\x04") >= 2 and got.endswith(b"\x04>"):
            said, wrong, _ = got[2:].split(b"\x04", 2)
            return tuple(t.decode(errors="replace").replace("\r\n", "\n") for t in (said, wrong))
        got += wire.read(0.05)
    raise Trouble("busy", STOPPED)


def ask(wire, code, seconds=5):
    """Run a few lines on the board, held by `quiet`. Returns (what they printed, the error)."""
    wire.write(code.encode() + b"\x04")
    return _answer(wire, b"", seconds)


WHO = """\
import board, microcontroller, supervisor, sys
d = microcontroller.watchdog
m = str(getattr(d, 'mode', None))
s = str(getattr(supervisor.runtime, 'safe_mode_reason', None))
print('nurb-who', board.board_id, ''.join('%02X' % b for b in microcontroller.cpu.uid), m.split('.')[-1], getattr(d, 'timeout', 0) or 0, s.split('.')[-1])
"""

HOLD = """\
import time, microcontroller
while True:
 try:
  microcontroller.watchdog.feed()
 except Exception:
  pass
 time.sleep(0.1)
"""

HAS = """\
import os
from binascii import crc32
def has(n):
 try:
  f = open('/' + n, 'rb')
 except OSError:
  print('nurb-has', n, -1, 0)
  return
 k = s = 0
 while True:
  b = f.read(512)
  if not b:
   break
  k = crc32(b, k)
  s += len(b)
 f.close()
 print('nurb-has', n, s, k & 0xffffffff)
for n in %s:
 has(n)
"""


def who(wire):
    """What the board says of itself: {board, uid, dog, safe}. `dog` is the seconds of a watchdog that can't be switched off, or None."""
    said, _ = ask(wire, WHO)
    found = re.search(r"^nurb-who (\S+) ([0-9A-F]+) (\w+) ([0-9.]+) (\w+)$", said, re.M)
    if not found:
        raise Trouble("busy", f"The board doesn't say what it is. {BY_BUTTON}")
    board, uid, mode, seconds, safe = found.groups()
    return {"board": board, "uid": uid, "dog": float(seconds) if mode == "RESET" else None, "safe": safe not in ("NONE", "None")}


@contextlib.contextmanager
def held(wire):
    """The board feeds its own watchdog while the computer writes."""
    wire.write(HOLD.encode() + b"\x04")
    if (got := _until(wire, [b"OK"], 3)) != b"OK":
        raise Trouble("busy", STOPPED)
    try:
        yield
    finally:
        wire.write(b"\x03")
        _answer(wire, got, 5)


def arrived(wire, want):
    """Wait until the board itself has every file: {name: bytes}, or None for one that has to be gone."""
    want = {n: (-1, 0) if data is None else (len(data), zlib.crc32(data)) for n, data in want.items()}
    end = time.monotonic() + PATIENCE
    while True:
        # A few at a time, so that a watchdog is fed in between.
        has = {}
        names = [n for n in want]
        for i in range(0, len(names), 8):
            said, wrong = ask(wire, "import microcontroller\ntry:\n microcontroller.watchdog.feed()\nexcept Exception:\n pass\n" + HAS % json.dumps(names[i:i + 8]), 20)
            if wrong:
                raise Trouble("damaged", "The board can't read its own files back. Try once more.")
            has.update({n: (int(s), int(k)) for n, s, k in re.findall(r"^nurb-has (\S+) (-?\d+) (\d+)$", said, re.M)})
        if has == want:
            return
        if time.monotonic() > end:
            raise Trouble("damaged", "The code didn't arrive whole, so the board isn't running it. Try once more.")
        time.sleep(0.3)


# ---------------------------------------------------------------- the drive


def revision(files):
    """Eight letters for this content."""
    h = hashlib.sha256()
    for name in sorted(files):
        h.update(f"{name}\0{len(files[name])}\0".encode() + files[name])
    return h.hexdigest()[:8]


def running(drive):
    """The version of nurb's that code.py starts, as (revision, whether its folder is still as nurb wrote it), or None."""
    try:
        text = (_read(pathlib.Path(drive) / "code.py") or b"").decode("utf-8", "replace").replace("\r\n", "\n")
    except PermissionError:
        raise closed() from None
    except OSError:
        return None
    if not (found := IS_STARTER.fullmatch(text)):
        return None
    try:
        return found[1][5:], _whole(pathlib.Path(drive) / found[1])
    except OSError:
        return found[1][5:], False


def _whole(folder):
    """Whether a folder of nurb's holds exactly what its name says."""
    if folder.is_symlink() or not folder.is_dir():
        return False
    inside = [p for p in folder.iterdir() if not p.name.startswith(".")]
    return all(p.is_file() and p.stat().st_size < 2_000_000 for p in inside) and f"nurb_{revision({p.name: p.read_bytes() for p in inside})}" == folder.name


def _read(path):
    try:
        return None if path.is_dir() else path.read_bytes()
    except FileNotFoundError:
        return None


def keep(drive, into, also=None):
    """Copy everything on the board that isn't nurb's into the new folder `into`, and compare it. `also` is one of
    nurb's folders that somebody changed. Returns the number of files."""
    drive, into, n = pathlib.Path(drive), pathlib.Path(into), 0

    def stop(wrong):
        raise wrong

    for folder, inside, names in os.walk(drive, onerror=stop):
        top = pathlib.Path(folder) == drive
        inside[:] = [d for d in inside if not d.startswith(".") and d != "System Volume Information" and not (top and FOLDER.fullmatch(d) and d != also)]
        for name in names:
            path = pathlib.Path(folder) / name
            if name.startswith(".") or path.is_symlink() or top and name in ("boot_out.txt", PART):
                continue
            to = into / path.relative_to(drive)
            to.parent.mkdir(parents=True, exist_ok=True)
            data = path.read_bytes()
            to.write_bytes(data)
            if len(data) != path.stat().st_size or to.read_bytes() != data:
                raise OSError(errno.EIO, "the copy differs")
            n += 1
    return n


def _flush(folder):
    if os.name == "nt":
        return  # Windows doesn't hold back what it writes on a removable drive
    with contextlib.suppress(OSError):
        fd = os.open(folder, os.O_RDONLY)
        try:
            os.fsync(fd)
        finally:
            os.close(fd)


def _tidy(drive, name):
    """A Mac writes a second file beside every file on such a drive. It would fill the board."""
    with contextlib.suppress(OSError):
        (drive / f"._{name}").unlink()


def _write(drive, name, data):
    with open(drive / name, "wb") as f:
        f.write(data)
        f.flush()
        os.fsync(f.fileno())
    _tidy(drive, name)


def _remove(drive, name):
    with contextlib.suppress(FileNotFoundError):
        (drive / name).unlink()
    _tidy(drive, name)


def empty(wire, drive):
    """Leave a program that does nothing, so that a watchdog bites once and nobody sets it again. For a board
    whose files are kept already."""
    drive = pathlib.Path(drive)
    with held(wire):
        for name in STARTS:
            _remove(drive, name)
        _write(drive, "code.py", EMPTY)
        _flush(drive)
    arrived(wire, {**dict.fromkeys(STARTS), "code.py": EMPTY})


# ---------------------------------------------------------------- all of it


def put(wire, drive, files, entry, board, backup, reopen, say=lambda words: None, hear=lambda data: None):
    """Put {name: bytes} on the board and start `entry`.

    `board` is the kind the design is for, `backup` a folder that doesn't exist yet, `reopen(wire, seconds)` waits
    until the board has restarted and gives its new wire, and `hear` gets what the new program says. Returns
    (the wire, the revision, how many files of the person's were kept in `backup`)."""
    drive = pathlib.Path(drive)
    if f"{entry}.py" not in files or any(not OURS.fullmatch(n) for n in files):
        raise ValueError(f"not files for a board: {sorted(files)}")
    rev = revision(files)
    folder, starter = f"nurb_{rev}", STARTER.format(f"nurb_{rev}", rev, entry).encode()
    try:
        says = about(drive)
    except PermissionError:
        raise closed() from None
    if says is None or says["mode"] != "python":
        raise Trouble("gone", "The board's drive isn't there. Plug it in again and try once more.")
    say("Stopping what runs now")
    quiet(wire)
    kept = 0
    whole = True  # what the board starts by itself is complete, so it may
    try:
        it = who(wire)
        if says["uid"] != it["uid"] or says["board"] != it["board"]:
            raise Trouble("two_boards", "nurb isn't sure that this drive belongs to this board, so it wrote nothing. Unplug the other board and try again.")
        if it["board"] != board:
            raise Trouble("other_board", "This is another board than the one in the design.")
        with held(wire):
            code = _read(drive / "code.py")
            others = [n for n in STARTS if _read(drive / n) is not None]
            theirs = bool(others) or code not in (None, EMPTY) and running(drive) is None
            changed = {n for n, d in files.items() if (was := _read(drive / folder / n)) is not None and was != d}
            if theirs or changed:
                say("Keeping a copy of what is on the board")
                kept = keep(drive, backup, folder if changed else None)
            if shutil.disk_usage(drive).free < sum(map(len, files.values())) + SPARE:
                raise Trouble("full", "The board's drive is full. Other files are on it.")
            say("Copying the code")
            (drive / folder).mkdir(exist_ok=True)
            _tidy(drive, folder)
            for name in sorted(files):
                if _read(drive / folder / name) != files[name]:
                    _write(drive / folder, name, files[name])
            _write(drive, PART, starter)
            _flush(drive / folder)
            _flush(drive)
        say("Checking that it arrived")
        arrived(wire, {**{f"{folder}/{n}": d for n, d in files.items()}, PART: starter})
        whole = False
        with held(wire):
            os.replace(drive / PART, drive / "code.py")
            _tidy(drive, "code.py")
            for name in others:
                _remove(drive, name)
            _flush(drive)
        arrived(wire, {"code.py": starter, PART: None, **dict.fromkeys(others)})
        whole = True
        with contextlib.suppress(OSError), held(wire):  # the new version is in place, so what goes wrong here doesn't matter
            for path in _older(drive, folder):
                shutil.rmtree(path)
                _tidy(drive, path.name)
            _flush(drive)
    except (OSError, Trouble) as wrong:
        trouble = on_drive(wrong) if isinstance(wrong, OSError) else wrong
        if whole:
            with contextlib.suppress(Trouble):
                quiet(wire)
                _run(wire)
        raise trouble from None
    say("Starting")
    hard = it["safe"] or any(n != "code.txt" for n in others)
    return start(wire, rev, it["dog"], hard, reopen, hear), rev, kept


def _older(drive, but):
    """nurb's folders of other versions, when they are still as nurb wrote them. One that somebody changed stays."""
    return [p for p in drive.iterdir() if FOLDER.fullmatch(p.name) and p.name != but and _whole(p)]


def _run(wire):
    wire.write(b"\x02")
    if b">>> " not in _until(wire, [b">>> "], 3):
        raise Trouble("busy", STOPPED)
    wire.write(b"\x04")


def start(wire, rev, dog, hard, reopen, hear=lambda data: None):
    """Start the board anew and wait until it says that it runs this version."""
    if dog is not None and dog <= LONG_DOG:
        # Nobody feeds it now. It bites once, and is gone with that.
        wire = reopen(wire, dog + 10)
        quiet(wire)
    elif hard:
        wire.write(b"import microcontroller\nmicrocontroller.reset()\n\x04")
        wire = reopen(wire, 10)
        quiet(wire)
    _run(wire)
    got, end = b"", time.monotonic() + 15
    while time.monotonic() < end:
        new = wire.read(0.1)
        hear(new)
        got = (got + new)[-MOST:]
        if f"nurb rev={rev}\r\n".encode() in got:
            return wire
    raise Trouble("not_running", "The code is on the board, and it didn't start. Press the board's small button once.")
