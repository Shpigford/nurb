"""Putting a project's code on a CircuitPython board: stop, keep, copy, check, switch over, start.

`wire` is a `board_wire.Wire`. `on` is where the files go: a `board_drive.Drive` with the folder of that board's own drive
(see board_finding.py), or `board_serial.Files` for a board that has none. The steps are the same, and are here. On the board:

    /nurb_1a2b3c4d/thirsty.py, watering.py, wiring.py    a folder for each version, named by its content
    /nurb_lib_5e6f7a8b/adafruit_bme280/...               the drivers it needs, when it needs any, also named by content
    /code.py                                             a few lines that start that folder, the last to come

- So a copy that fails leaves the version before whole, and it runs on. nurb writes into no file that
  is there already, and believes no list on the board: a folder is nurb's when its name fits its content.
- The board is held in its raw REPL while nurb writes. Otherwise it starts again 0.75 s after each write.
- An old program may have left a watchdog on. In RESET mode nothing can switch that off on some
  chips, and it would restart the board during the copy. So the board itself keeps it fed until the
  copy is done, however slow the computer writes. It is only gone after it has bitten once, and then
  the board waits in safe mode, where it runs nothing until it is reset once more.
- A computer says "written" long before a small drive has it, and reads its own memory back. So the
  board is asked what it has, before the switch and after it. It moves its own memory to the flash first.
- It counts as running when the board says which version it runs.
- What a person typed for a program, like the password of their Wi-Fi, is in a file of its own, `nurb_private.py`. No
  other program ever starts beside it: before it is written, replaced or removed, `code.py` starts nothing, and it stays so
  until the whole new version is there. A copy that is cut off then leaves a board that does nothing.
"""

import ast
import contextlib
import errno
import hashlib
import itertools
import json
import pathlib
import re
import time
import zlib

from . import board_drivers, board_kept, programs
from .board_drive import full, on_drive
from .board_finding import Trouble, by_hand, fits

OURS = re.compile(r"[a-z][a-z0-9_]{0,59}\.(?:py|mpy|bmp)")
FOLDER = re.compile(r"nurb_(?:lib_)?([0-9a-f]{8})[b-z]?")  # with a letter when somebody changed the first one
# After a reset it waits a moment, in which nurb can stop it: nurb restarts a board at the end of a copy, and a program
# that waters or feeds at its start would do that twice.
STARTER = "# Put here by nurb. The program is in the folder {0}.\nimport supervisor\nimport sys\nimport time\nif supervisor.runtime.run_reason is supervisor.RunReason.STARTUP:\n    time.sleep(3)\nprint('nurb rev={1}')\nsys.path.insert(0, '/{0}')\n{3}import {2}\n"
LIB = "sys.path.insert(1, '/{}')\n"
IS_STARTER = re.compile(re.escape(STARTER).replace(r"\{0\}", "(nurb_[0-9a-f]{8}[b-z]?)", 1).replace(r"\{0\}", "nurb_[0-9a-f]{8}[b-z]?").replace(r"\{1\}", "[0-9a-f]{8}").replace(r"\{2\}", "[a-z][a-z0-9_]{0,59}").replace(r"\{3\}", f"(?:{re.escape(LIB).replace(r'\{\}', 'nurb_lib_[0-9a-f]{8}[b-z]?')})?"))
PART = "nurb.new"
PRIVATE, PRIVATE_PART = "nurb_private.py", "nurb_private.new"
KEEP = object()  # for `put`: the private words that are on the board belong to this very program, so they stay
NOTHING = b"# Put here by nurb, which wasn't done. This starts nothing.\n"
TIME, STARTS_IN = "nurb_time.txt", 6  # seconds until the program reads it: the last check, the restart and its pause
# What a board runs by itself besides code.py. They go when nurb's code comes, after a copy is kept.
HELLO = re.compile(rb"""print\((["'])Hello World!\1\)""")  # the program a new CircuitPython brings
STARTS = ("code.txt", "boot.py", "boot.txt", "safemode.py", "safemode.txt")
# And what it falls back to when code.py is missing (main.c in CircuitPython), which it is for a moment while it gets replaced. Beside
# private words they go first of all.
FALLS_BACK = ("main.txt", "main.py", *(f"{name}.{a}.{b}" for name in ("code", "main") for a in ("txt", "py") for b in ("txt", "py")))
MOST = 65536  # bytes of an answer, so a board can't fill the memory
SPARE = 16 * 1024
PATIENCE = 30  # seconds for a slow computer to hand over what it said it wrote
LONG_DOG = 60  # for a watchdog slower than this, unplugging the board is quicker
REPLUG = "Unplug the board and plug it in again."

RAW = b"raw REPL; CTRL-B to exit\r\n>"
STOPPED = "The board stopped answering. Unplug it, plug it in again and try once more."


# ---------------------------------------------------------------- talking to the board


def _until(wire, words, seconds):
    """Read until one of `words` comes. Returns what was read, only the last of it if that is very much."""
    got, end = b"", time.monotonic() + seconds
    while time.monotonic() < end:
        got = (got + wire.read(0.05))[-MOST:]
        if any(w in got for w in words):
            break
    return got


def quiet(wire, board=None):
    """Stop the running program and hold the board in its raw REPL. A program may catch the first stop, so they come one by one."""
    for _ in range(5):
        wire.write(b"\x03")
        got = _until(wire, [b"Press any key", b">>> "], 0.6)
        if b">>> " not in got:
            wire.write(b"\r" if b"Press any key" in got else b"\x03")
            _until(wire, [b">>> "], 1)
        wire.write(b"\x02")  # leaves a raw REPL that an earlier try left on
        _until(wire, [b">>> "], 0.6)
        wire.write(b"\x01")
        if _until(wire, [RAW], 1).endswith(RAW):
            return
    raise Trouble("busy", f"The board doesn't answer. {by_hand(board, 'to_safe')}")


def _answer(wire, got, seconds):
    """What a run printed, its error, and what came after: OK, what was printed, a mark, the error, a mark and a prompt, in this order, or it doesn't count."""
    end = time.monotonic() + seconds
    while len(got) < MOST and got[:2] == b"OK"[: len(got[:2])]:
        if (at := got.find(b"\x04>")) >= 0 and got.count(b"\x04", 0, at + 1) == 2:
            said, wrong = got[2:at].split(b"\x04")
            return said.decode(errors="replace").replace("\r\n", "\n"), wrong.decode(errors="replace").replace("\r\n", "\n"), got[at + 2 :]
        if time.monotonic() > end:
            break
        got += wire.read(0.05)
    raise Trouble("busy", STOPPED)


_asked = itertools.count(1)


def ask(wire, code, seconds=5):
    """Run a few lines on the board, held by `quiet`. Returns (what they printed, the error). Each has a number of its
    own, so a late answer to an earlier one isn't taken for this one's."""
    mark, got = f"nurb-{next(_asked)}\n", b""
    wire.write(f"print({mark.strip()!r})\n{code}".encode() + b"\x04")
    for _ in range(3):
        said, wrong, got = _answer(wire, got, seconds)
        if said.startswith(mark):
            return said[len(mark) :], wrong
        if wrong and not said:
            break  # they didn't arrive whole, so not even the first one ran
    raise Trouble("busy", STOPPED)


WHO = """\
import board, microcontroller, os, supervisor
d = microcontroller.watchdog
try:
 d.mode = None
except Exception:
 pass
m = str(getattr(d, 'mode', None))
s = str(getattr(supervisor.runtime, 'safe_mode_reason', None))
n = os.statvfs('/')
print('nurb-who', board.board_id, ''.join('%02X' % b for b in microcontroller.cpu.uid), m.split('.')[-1], getattr(d, 'timeout', 0) or 0, s.split('.')[-1], n[1] * n[2])
"""

HOLD = """\
import time, microcontroller
print('nurb-held')
while True:
 try:
  microcontroller.watchdog.feed()
 except Exception:
  pass
 time.sleep(0.1)
"""

HAS = """\
import microcontroller, os
from binascii import crc32
def fed():
 try:
  microcontroller.watchdog.feed()
 except Exception:
  pass
os.sync()
def has(n):
 fed()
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
  fed()
  k = crc32(b, k)
  s += len(b)
 f.close()
 print('nurb-has', n, s, k & 0xffffffff)
for n in %s:
 has(n)
"""


READS = """\
import microcontroller
try:
 microcontroller.watchdog.feed()
except Exception:
 pass
try:
 with open('/%s') as f:
  compile(f.read(), %r, 'exec')
except MemoryError:
 pass
"""


LACKS = """\
import os, sys
def there(n):
 for p in ('/', '/lib/'):
  for e in ('', '.py', '.mpy'):
   try:
    os.stat(p + n + e)
    return True
   except OSError:
    pass
 was = sys.path[:]
 sys.path[:] = ['.frozen']
 try:
  __import__(n)
  return True
 except ImportError:
  return False
 finally:
  sys.path[:] = was
for n in %s:
 if not there(n):
  print('nurb-lacks', n)
"""


def importable(wire, files, drivers=()):
    """Whether the board has what the programs import, besides what comes with them. Only what is built into it is loaded to find out: a library
    somebody put on it counts by its name, and none of its lines run."""
    own = {n.rpartition(".")[0] for n in files} | {*drivers}
    for name in sorted(n for n in files if n.endswith(".py")):
        names = [n for n in programs.imports(files[name].decode("utf-8", "replace")) if n not in own and re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*", n)]
        names += sorted(board_drivers.uses([one for one in drivers if one in board_drivers.all_of_them()]) - own - {*names})
        said, wrong = ask(wire, LACKS % json.dumps(names), 10)
        if wrong:
            raise Trouble("busy", STOPPED)
        if lacks := re.findall(r"^nurb-lacks (\w+)$", said, re.M):
            raise Trouble("not_there", f"{name.removesuffix('.py').capitalize()} needs {lacks[0]}, which isn't on the board, so what ran before runs on.")


def readable(wire, folder, files):
    """Whether the board can read each program. Its Python knows less than a computer's, so only the board can say.
    Nothing runs. A file too big to be read at once is left to the start."""
    for name in sorted(n for n in files if n.endswith(".py")):
        _, wrong = ask(wire, READS % (f"{folder}/{name}", name), 20)
        if wrong and "Error" in wrong:
            at = re.findall(rf'File "{re.escape(name)}", line (\d+)', wrong)
            said = "".join(c for c in wrong.strip().splitlines()[-1] if c.isprintable())[:200]
            raise Trouble("code_broken", f"The board can't read {f'line {at[-1]} of ' if at else ''}{name.removesuffix('.py')}, so what ran before runs on. It says: {said}")


def who(wire, board=None):
    """What the board says of itself: {board, uid, dog, safe, size}. `size` is of its storage. A watchdog that can be switched off is
    off after this, and `dog` is the seconds of a watchdog that can't be switched off, or None."""
    said, _ = ask(wire, WHO)
    found = re.search(r"^nurb-who (\S+) ([0-9A-F]+) (\w+) ([0-9.]+) (\w+) (\d+)$", said, re.M)
    if not found:
        raise Trouble("busy", f"The board doesn't say what it is. {by_hand(board, 'to_safe')}")
    board, uid, mode, seconds, safe, size = found.groups()
    return {"board": board, "uid": uid, "dog": float(seconds) if mode == "RESET" else None, "safe": safe not in ("NONE", "None"), "size": int(size)}


@contextlib.contextmanager
def held(wire):
    """The board feeds its own watchdog while the computer writes."""
    wire.write(HOLD.encode() + b"\x04")
    if (got := _until(wire, [b"nurb-held\r\n"], 3)) != b"OKnurb-held\r\n":
        raise Trouble("busy", STOPPED)
    try:
        yield
    finally:
        wire.write(b"\x03")
        _answer(wire, got, 5)


def begin(wire, code, word, seconds=5):
    """Start lines that go on by themselves, and come back as soon as they say `word`. `quiet` ends them. Returns the error of
    lines that ended before that, and otherwise nothing."""
    wire.write(code.encode() + b"\x04")
    got = _until(wire, [f"{word}\r\n".encode(), b"\x04>"], seconds)
    if f"{word}\r\n".encode() in got:
        return ""
    if not got.endswith(b"\x04>"):
        raise Trouble("busy", STOPPED)
    return got.split(b"\x04")[1].decode(errors="replace") or "ended"


def arrived(wire, want):
    """Wait until the board itself has every file: {name: bytes}, or None for one that has to be gone."""
    want = {n: (-1, 0) if data is None else (len(data), zlib.crc32(data)) for n, data in want.items()}
    end = time.monotonic() + PATIENCE
    while True:
        has = {}
        names = [n for n in want]
        for i in range(0, len(names), 8):
            said, wrong = ask(wire, HAS % json.dumps(names[i:i + 8]), 20)
            if wrong:
                raise Trouble("damaged", "The board can't read its own files back. Try once more.")
            has.update({n: (int(s), int(k)) for n, s, k in re.findall(r"^nurb-has (\S+) (-?\d+) (\d+)$", said, re.M)})
        if has == want:
            return
        if time.monotonic() > end:
            raise Trouble("damaged", "The code didn't arrive whole, so the board isn't running it. Try once more.")
        time.sleep(0.3)


# ---------------------------------------------------------------- what is on it


def revision(files):
    """Eight letters for this content."""
    h = hashlib.sha256()
    for name in sorted(files):
        h.update(f"{name}\0{len(files[name])}\0".encode() + files[name])
    return h.hexdigest()[:8]


def running(on):
    """The version of nurb's that code.py starts, as (revision, whether its folder is still as nurb wrote it), or None."""
    try:
        text = (on.read("code.py") or b"").decode("utf-8", "replace").replace("\r\n", "\n")
    except PermissionError as wrong:
        raise on_drive(wrong) from None
    except OSError:
        return None
    if not (found := IS_STARTER.fullmatch(text)):
        return None
    try:
        return found[1][5:13], _whole(on, found[1])
    except OSError:
        return found[1][5:13], False


def somebodys(on):
    """Whether a program is on the board that isn't nurb's: not nothing, and not the line a new CircuitPython brings."""
    for name in ("code.py", *STARTS, "main.py"):
        try:
            text = (on.read(name) or b"").strip()
        except OSError:
            continue
        if text and text != NOTHING.strip() and HELLO.fullmatch(text) is None:
            return True
    return False


def worth_a_word(kept):
    """Whether there is something of the person's in this copy, and not only what a new CircuitPython brings or nurb wrote itself."""
    for path in pathlib.Path(kept).rglob("*"):
        if path.is_file() and path.parts[-2:] != ("sd", "placeholder.txt"):
            text = path.read_bytes().strip()
            if text and HELLO.fullmatch(text) is None and not _is_starter(path.read_bytes()):
                return True
    return False


def numbers_changed(on, rev, files):
    """The numbers with a name at the top of the programs that differ between the version on the board and these files,
    as [[on the board, here]]. Both are read and none is run."""
    try:
        old = _inside(on, f"nurb_{rev}")
    except OSError:
        return []

    def numbers(data):
        try:
            tree = programs.parse(data.decode("utf-8", "replace"))
        except ValueError:
            return {}
        return {n.targets[0].id: n.value.value for n in tree.body if isinstance(n, ast.Assign) and isinstance(n.targets[0], ast.Name) and isinstance(n.value, ast.Constant) and type(n.value.value) in (int, float) and abs(n.value.value) < 1e15}

    out = []
    for name in sorted(files):
        if old and name in old and name.endswith(".py") and old[name] != files[name]:
            was, now = numbers(old[name]), numbers(files[name])
            out += [[was[k], now[k]] for k in was if k in now and was[k] != now[k]]
    return out


def _inside(on, folder, deep=3):
    """{path: content} of a folder and the ones in it, or None when there is more in it than a program and its drivers could be."""
    out = {}
    for name, size in on.list(folder).items():
        if size is None:
            if not deep or (more := _inside(on, f"{folder}/{name}", deep - 1)) is None:
                return None
            out |= {f"{name}/{path}": data for path, data in more.items()}
        elif size > 2_000_000:
            return None
        else:
            out[name] = on.read(f"{folder}/{name}")
    return out


def _whole(on, folder):
    """Whether a folder of nurb's holds exactly what its name says."""
    return (inside := _inside(on, folder)) is not None and revision(inside) == FOLDER.fullmatch(folder)[1]


def _place(on, called, files):
    """(the folder these go into, which is `called` or has a letter more, whether it is there already): the one that has it, or a new one. One that somebody
    changed is left alone, and so nothing is ever written over a program that runs."""
    there = on.list()
    for letter in ("", *"bcdefghijklmnopqrstuvwxyz"):
        folder = f"{called}{letter}"
        if folder not in there:
            return folder, False
        if there[folder] is not None:
            continue
        inside = _inside(on, folder)
        if inside == files:
            return folder, True
        # What an earlier copy left when it was cut off: the beginnings of the same files, and nothing else.
        if inside is not None and all(n in files and files[n].startswith(d) for n, d in inside.items()):
            on.drop(folder)
            return folder, False
    raise full()


def keep(on, into):
    """Copy everything on the board into the new folder `into`, and compare it. nurb's own folders are left out while
    they are as nurb wrote them. Returns the number of files."""
    into = pathlib.Path(into)
    into.mkdir(parents=True, exist_ok=True, mode=0o700)
    n = _keep(on, "", into)
    board_kept.close(into)
    return n


def _keep(on, folder, into):
    n = 0
    for name, size in on.list(folder).items():
        path = f"{folder}/{name}" if folder else name
        if size is None:
            if not (name.startswith(".") or name == "System Volume Information" or FOLDER.fullmatch(path) and _whole(on, path)):
                n += _keep(on, path, into)
        elif path not in ("boot_out.txt", PRIVATE, PRIVATE_PART):  # nurb keeps nobody's password
            to = into / path
            to.parent.mkdir(parents=True, exist_ok=True)
            data = on.read(path) or b""
            to.write_bytes(data)
            if len(data) != size or to.read_bytes() != data:
                raise OSError(errno.EIO, "the copy differs")
            n += 1
    return n


# ---------------------------------------------------------------- all of it


def _write_all(on, folder, files, say):
    made = {""}
    on.make(folder)
    whole, sent = sum(map(len, files.values())) or 1, 0
    for path in sorted(files):
        for up in reversed(pathlib.PurePosixPath(path).parents[:-1]):
            if str(up) not in made:
                on.make(f"{folder}/{up}")
                made.add(str(up))
        say(sent / whole)
        on.write(f"{folder}/{path}", files[path])
        sent += len(files[path])
    on.settle(folder)


def put(wire, on, files, entry, board, uid, backup, reopen, say=lambda words, press=None, done=None: None, hear=lambda data: None, drivers=None, private=None, last=lambda: None, placed=lambda: None):
    """Put {name: bytes} on the board and start `entry`. `drivers` is the same for the drivers it needs, with their folders.

    `board` is the kind the design is for, `uid` the number of the very board that is meant, `backup` a folder that doesn't exist yet, `reopen(wire, seconds)` waits
    until the board has restarted and gives its new wire, and `hear` gets what the new program says. `private` is what `nurb_private.py` holds, KEEP for the one that is there, or None for a program
    without one, and then one that is there goes. `last` looks once more whether all of it is still what the person said yes to, and raises
    a Trouble when it isn't: nothing private is on the board before that. `placed` is called once it is. Returns
    (the wire, the revision, how many files of the person's were kept in `backup`)."""
    if f"{entry}.py" not in files or any(not OURS.fullmatch(n) for n in files):
        raise ValueError(f"not files for a board: {sorted(files)}")
    rev, emptied = revision(files), False
    says = on.says()
    kind = says["board"] if says else board
    say("Stopping what runs now", done=0.0)
    quiet(wire, kind)
    kept = 0
    try:
        it = _same(wire, says, kind, uid)
        if not fits(board, it["board"]):
            raise Trouble("other_board", "This is another board than the one in the design.")
        with _writing(wire, on):
            code, part, words = on.read("code.py"), on.read(PART), private_on(on)
            if private is KEEP and on.read(PRIVATE) is None:
                raise Trouble("private", "The password isn't on the board any more. Type it once more.")
            others = [n for n in (*STARTS, *(FALLS_BACK if private or words else ())) if on.read(n) is not None]
            theirs = [d for d in (code, part) if d is not None and not _is_starter(d)]
            if theirs or others:
                say("Keeping a copy of what is on the board", done=0.05)
                kept = keep(on, backup)
            folder, there = _place(on, f"nurb_{rev}", files)
            lib, lib_there = _place(on, f"nurb_lib_{revision(drivers)}", drivers) if drivers else (None, True)
            starter = STARTER.format(folder, rev, entry, LIB.format(lib) if lib else "").encode()
            new = [*([] if lib_there else drivers.values()), *([] if there else files.values())]
            if new and on.free() < sum(map(len, new)) + SPARE:
                raise full()
            if not lib_there:
                _write_all(on, lib, drivers, lambda part: say("Copying the drivers", done=0.1 + 0.3 * part))
            if not there:
                _write_all(on, folder, files, lambda part: say("Copying the code", done=0.4 + 0.2 * part))
            on.write(PART, starter)
            on.settle()
        say("Checking that it arrived", done=0.6)
        arrived(wire, {**{f"{folder}/{n}": d for n, d in files.items()}, **{f"{lib}/{n}": d for n, d in (drivers or {}).items()}, PART: starter})
        readable(wire, folder, files)
        importable(wire, files, {n.split("/")[0].rpartition(".")[0] or n.split("/")[0] for n in drivers or {}} | ({PRIVATE.removesuffix(".py")} if private is not None else set()))
        say("Checking that it arrived", done=0.8)
        if private is not KEEP and (private or words):
            last()  # a no here leaves the version before running
            with _writing(wire, on):
                _empty(on, others)
            arrived(wire, {"code.py": NOTHING, PRIVATE: None, PRIVATE_PART: None, **dict.fromkeys(others)})
            emptied = True
            last()
            with _writing(wire, on):
                if private:
                    on.write(PRIVATE_PART, private)
                    on.rename(PRIVATE_PART, PRIVATE)
                on.write(PART, starter)
                on.settle()
            arrived(wire, {PRIVATE: private, PART: starter})
            if private:
                placed()
        else:
            last()
            if falls := [n for n in others if n in FALLS_BACK]:
                with _writing(wire, on):
                    for name in falls:
                        on.remove(name)
                    on.settle()
                arrived(wire, dict.fromkeys(falls))
        emptied = False  # from here on nurb can't say what a copy that is cut off leaves
        # Whatever code.py names from here on may run: the version before is whole, and where there are private words it starts nothing.
        with _writing(wire, on):
            if "clock.py" in files:  # the clock on the cable takes its time from here, once
                on.write(TIME, time.strftime("%Y %m %d %H %M %S\n", time.localtime(time.time() + STARTS_IN)).encode())
            on.rename(PART, "code.py")
            for name in others:
                on.remove(name)
            on.settle()
        arrived(wire, {"code.py": starter, PART: None, **dict.fromkeys(others)})
        with contextlib.suppress(OSError, Trouble), _writing(wire, on):  # the new version is in place, so what goes wrong here doesn't matter
            for old in _older(on, (folder, lib)):
                on.drop(old)
            on.settle()
    except (OSError, Trouble) as wrong:
        trouble = on_drive(wrong, kind) if isinstance(wrong, OSError) else wrong
        with contextlib.suppress(Trouble):
            quiet(wire)
            run(wire)
        raise (Trouble(trouble.why, f"{trouble.plain} Until then the board does nothing.") if emptied else trouble) from None
    say("Starting", done=0.95)
    hard = it["safe"] or any(n.startswith(("boot", "safemode")) for n in others)
    return start(wire, rev, it["dog"], hard, reopen, say, hear), rev, kept


def _same(wire, says, kind, uid):
    """What `who` says, when the line and the drive, which `says` it is, are both of the board with this number."""
    it = who(wire, kind)
    # The number could be on a copy of the board's files, on another drive. Its size couldn't.
    if says and (says["uid"] != it["uid"] or says["board"] != it["board"] or abs(says["size"] - it["size"]) > it["size"] // 50):
        raise Trouble("two_boards", "nurb isn't sure that this drive belongs to this board, so it wrote nothing. Unplug other boards and drives, then try again.")
    if it["uid"] != uid:
        raise Trouble("swapped", "Another board was plugged in meanwhile, so nurb wrote nothing. Try again with the board you mean.")
    return it


def take_off(wire, on, uid, backup):
    """Take the private words off the board with this number, and leave it starting nothing: its program can't do without them.
    What somebody added that a board starts by itself goes too, after a copy into the new folder `backup`."""
    says = on.says()
    quiet(wire)
    try:
        _same(wire, says, None, uid)
        with _writing(wire, on):
            others = [n for n in (*STARTS, *FALLS_BACK) if on.read(n) is not None]
            if others or (code := on.read("code.py")) is not None and not _is_starter(code):
                keep(on, backup)
            _empty(on, others)
        arrived(wire, {"code.py": NOTHING, PRIVATE: None, PRIVATE_PART: None, **dict.fromkeys(others)})
    except OSError as wrong:
        raise on_drive(wrong) from None
    finally:
        with contextlib.suppress(Trouble):
            run(wire)


def private_on(on):
    """Whether somebody's private words are on the board."""
    return any(on.read(name) is not None for name in (PRIVATE, PRIVATE_PART))


def reword(wire, on, rev, change):
    """Change the private words beside the version `rev` of nurb's, which is on the board already: `change(words)` gives the new ones."""
    try:
        if (has := running(on)) is None or has != (rev, True) or (words := on.read(PRIVATE)) is None:
            raise Trouble("changed", "Something else is on the board now. Put the code on it again.")
        new = change(words)
        with _writing(wire, on):
            on.write(PRIVATE_PART, new)
            on.rename(PRIVATE_PART, PRIVATE)
            on.settle()
        arrived(wire, {PRIVATE: new, PRIVATE_PART: None})
    except OSError as wrong:
        raise on_drive(wrong) from None


def _empty(on, others):
    """`code.py` starts nothing, and what is private and whatever else a board starts by itself is gone."""
    for name in (n for n in others if n in FALLS_BACK):
        on.remove(name)
    on.settle()
    on.write(PART, NOTHING)
    on.rename(PART, "code.py")
    for name in (*others, PRIVATE, PRIVATE_PART):
        on.remove(name)
    on.settle()


def _writing(wire, on):
    """While the computer writes on a drive, the board is held. Over the line the board writes itself."""
    return contextlib.nullcontext() if on.alone else held(wire)


def _is_starter(data):
    return data == NOTHING or IS_STARTER.fullmatch(data.decode("utf-8", "replace").replace("\r\n", "\n")) is not None


def _older(on, but):
    """nurb's folders of other versions, when they are still as nurb wrote them. One that somebody changed stays."""
    return [name for name, size in on.list().items() if size is None and FOLDER.fullmatch(name) and name not in but and _whole(on, name)]


def run(wire):
    """Out of the raw REPL, and start code.py."""
    wire.write(b"\x02")
    if b">>> " not in _until(wire, [b">>> "], 3):
        raise Trouble("busy", STOPPED)
    wire.write(b"\x04")


def bite(wire, dog, reopen, say):
    """Get rid of a watchdog that can't be switched off: nobody feeds it, so it bites once. After that the board
    waits in safe mode. One that is very slow goes when the board loses its power."""
    if dog <= LONG_DOG:
        return reopen(wire, dog + 10)
    say("Waiting for the board", REPLUG)
    return reopen(wire, 180)


HEARS = 1.0  # seconds nurb goes on listening to code that has just started


def start(wire, rev, dog, hard, reopen, say=lambda words, press=None, done=None: None, hear=lambda data: None):
    """Start the board anew and wait until it says that it runs this version."""
    if dog is not None:
        wire = bite(wire, dog, reopen, say)
        quiet(wire)
        hard = who(wire)["safe"]
    if hard:
        wire.write(b"import microcontroller\nmicrocontroller.reset()\n\x04")
        wire = reopen(wire, 10)
        quiet(wire)
    run(wire)
    got, end = b"", time.monotonic() + 15
    while time.monotonic() < end:
        new = wire.read(0.1)
        hear(new)
        got = (got + new)[-MOST:]
        if f"nurb rev={rev}\r\n".encode() in got:
            # One that fails does it at once, most often.
            end = time.monotonic() + HEARS
            while time.monotonic() < end:
                hear(wire.read(0.1))
            return wire
    raise Trouble("not_running", "The code is on the board, and it didn't start. Unplug the board and plug it in again.")
