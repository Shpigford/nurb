"""A pretend week for a program: whether what it switches stays within what the design allows, when a wire comes loose,
the glass is empty or the power fails.

This is the one place where nurb runs a program that was written for a board. It runs in a process of its own
(`week_run.py`), started and watched from here. That process gets the program and a few numbers, through a pipe, and
gives back numbers, which are read like anything a stranger could have written.

An Arduino's program runs as the bytes that go on its chip, on a pretend chip under the app's own Node (`week_uno.cjs`).

Whose program runs: never one of somebody else's before the person said yes to exactly these files (see consent.py). Where
there are no walls around the process (`sandbox.walled`), only a program that was written on this computer runs.
"""

import base64
import collections
import contextlib
import ctypes
import functools
import hashlib
import json
import os
import pathlib
import random
import signal
import subprocess
import sys
import tempfile
import threading
import time

from . import board_arduino, board_book, board_tools, circuit, consent, crew, db, going_online, programs, rooms, sandbox, sketches
from .board_finding import Trouble
from .platform_support import kept_json, patiently
from .week_run import DRIES, LEFT, MOST_RUNS, POT, plans

VERSION = 5  # of what is pretended: another one runs everything again
RUNNER = pathlib.Path(__file__).with_name("week_run.py")
CHIP = pathlib.Path(__file__).with_name("week_uno.cjs")
WATCHER = pathlib.Path(__file__).with_name("week_watch.py")
MOST_MEMORY = 400_000_000  # bytes; the plant's own takes 30 MB
MOST_ANSWER = 1_000_000  # bytes
MOST_JOB = 1_000_000
PATIENCE = 1800  # seconds by the clock for one case, on a computer that has better things to do
DAYS, DAY, HOUR = 7, 86400, 3600
LATE = 120  # seconds that an alarm may come later because of a network
ENDS = ("over", "hang", "cant")


def footprint(pid):
    """Bytes of memory this process has, or None where the system doesn't say."""
    try:
        if sys.platform == "darwin":
            said = (ctypes.c_uint64 * 40)()
            if ctypes.CDLL(None).proc_pid_rusage(pid, 0, said):
                return None
            return said[9]  # after 16 bytes of id: two times, two counts of waking, pages, wired, resident, footprint
        return int(pathlib.Path(f"/proc/{pid}/statm").read_text().split()[1]) * os.sysconf("SC_PAGE_SIZE")
    except (AttributeError, OSError, ValueError, IndexError):
        return None


def begun(pid):
    """Whether this process is the program that it was started for. Where several are started at once, Linux shows one for a moment as a copy of whoever
    started it, and then all that nurb holds would count as the program's own."""
    if sys.platform != "linux":
        return True
    try:
        return pathlib.Path(f"/proc/{pid}/cmdline").read_bytes() != pathlib.Path("/proc/self/cmdline").read_bytes()
    except OSError:
        return True  # it is over


def _job(process):
    """On Windows: hold this process to its memory and to no other process, and end it when nurb ends. Returns the handle
    that holds it, or raises OSError."""

    class Basic(ctypes.Structure):
        _fields_ = [("process_time", ctypes.c_int64), ("job_time", ctypes.c_int64), ("flags", ctypes.c_uint32), ("least", ctypes.c_size_t), ("most", ctypes.c_size_t),
                    ("processes", ctypes.c_uint32), ("affinity", ctypes.c_size_t), ("priority", ctypes.c_uint32), ("scheduling", ctypes.c_uint32)]

    class Limits(ctypes.Structure):
        _fields_ = [("basic", Basic), ("io", ctypes.c_uint64 * 6), ("process_memory", ctypes.c_size_t), ("job_memory", ctypes.c_size_t), ("peak_process", ctypes.c_size_t), ("peak_job", ctypes.c_size_t)]

    kernel = ctypes.WinDLL("kernel32", use_last_error=True)
    kernel.CreateJobObjectW.restype = ctypes.c_void_p
    job = kernel.CreateJobObjectW(None, None)
    # Its own time, how many processes, the memory of one, and ending with this handle.
    limits = Limits(basic=Basic(process_time=600 * 10**7, flags=0x2 | 0x8 | 0x100 | 0x2000, processes=1), process_memory=MOST_MEMORY)
    if job and kernel.SetInformationJobObject(ctypes.c_void_p(job), 9, ctypes.byref(limits), ctypes.sizeof(limits)) \
            and kernel.AssignProcessToJobObject(ctypes.c_void_p(job), ctypes.c_void_p(int(process._handle))):
        return job
    if job:
        kernel.CloseHandle(ctypes.c_void_p(job))
    raise OSError("Windows would not hold the program to its limits")


def _contained():
    """The process inside Windows' walls, which hold it to its memory and its time as well."""
    from . import appcontainer

    python, _ = appcontainer.python()
    return appcontainer.Program([python, "-P", "-S", "-E", str(RUNNER)], appcontainer.Identity(), {"SYSTEMROOT": os.environ["SYSTEMROOT"]}, RUNNER.parent, pipes=True, memory=MOST_MEMORY, seconds=600)


def _python():
    """Python itself. In a virtual environment on Windows `sys.executable` starts another one, which would be outside the job."""
    return getattr(sys, "_base_executable", None) or sys.executable if sys.platform == "win32" else sys.executable


# A newer macOS ends a program that uses more than this by itself, the moment it does. An older one doesn't know -m, and
# there `week_watch.py` looks. A limit on addresses is no help: it leaves out what macOS has set aside for a program before.
HOLDS = ("/usr/sbin/taskpolicy", "-m")  # in MB of 1024 * 1024


@functools.cache
def held():
    """Whether the system itself holds a program to its memory. On Linux (`week_run.limits`) and Windows (`_job`) it does. A Mac is looked at once,
    with a program that takes 150 MB and may have 50."""
    if sys.platform != "darwin":
        return sys.platform in ("linux", "win32")
    try:
        return subprocess.run([*HOLDS, "50", sys.executable, "-S", "-E", "-c", "x = bytearray(b'x') * 150_000_000"], env={}, timeout=60,
                              stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode == -signal.SIGKILL
    except (OSError, subprocess.SubprocessError):
        return False


def run(job, stop=None):
    """One case. `job` is all the process gets. Returns what `clean` makes of its answer, or {"case", "ended": "stopped", "why"}.
    Only `week` may call this: it knows whose program it is."""
    gone = lambda why: {"case": job["case"], "ended": "stopped", "why": why}  # noqa: E731
    if "arduino" in job:
        try:
            line, given = _on_the_chip(job)
        except board_arduino.Mistake as wrong:
            return {"case": job["case"], "ended": "broken", "why": str(wrong)[:300]}
        except (Trouble, OSError) as wrong:
            return gone(getattr(wrong, "plain", "nurb couldn't build it"))
    else:
        line, given = [_python(), "-P", "-S", "-E", str(RUNNER)], job
    said = json.dumps(given).encode() + b"\n"
    if len(said) > MOST_JOB:
        return gone("the program is too long")
    if stop is not None and stop.is_set():
        return gone("nurb was closed")
    watched = sys.platform == "darwin" and not held()
    first = [*HOLDS, str(MOST_MEMORY >> 20)] if sys.platform == "darwin" and not watched else []
    flags = subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0
    env = {"SYSTEMROOT": os.environ.get("SYSTEMROOT", "C:\\Windows")} if sys.platform == "win32" else {}
    contained = "arduino" not in job and sys.platform == "win32" and sandbox.walled(wait=True)
    try:
        process = _contained() if contained else None
    except OSError:
        return gone("nurb couldn't start it")
    process = process or subprocess.Popen(
        [*first, *line], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
        env=env, cwd=RUNNER.parent, creationflags=flags, close_fds=True, bufsize=0)
    heard, holds = bytearray(), None

    def listen():
        while len(heard) <= MOST_ANSWER and (piece := os.read(process.stdout.fileno(), 65536)):
            heard.extend(piece)

    def tell():
        try:
            at = 0
            while at < len(said):  # a pipe may take less than it is given
                at += process.stdin.write(said[at:at + 65536])
        except (OSError, ValueError):
            pass  # it is gone, which the loop below sees

    listener, teller = threading.Thread(target=listen, daemon=True), threading.Thread(target=tell, daemon=True)
    ends, blind, watcher, itself = time.monotonic() + PATIENCE, 0, None, False
    try:
        crew.lower(process)
        if sys.platform == "win32" and not contained:
            holds = _job(process)  # it waits for the job on its line until then
        if watched:  # and so it does here
            watcher = subprocess.Popen([sys.executable, "-P", "-S", "-E", str(WATCHER), str(process.pid), str(MOST_MEMORY)],
                                       stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, env={}, close_fds=True)
            if watcher.stdout.readline() != b"looking\n":
                return gone("nurb couldn't watch it")
        listener.start()
        teller.start()
        while process.poll() is None:
            if len(heard) > MOST_ANSWER:
                return gone("it said too much")
            if time.monotonic() > ends:
                return gone("it took too long")
            itself = itself or begun(process.pid)
            if itself and sys.platform != "win32":
                has = footprint(process.pid)
                blind = blind + 1 if has is None else 0
                if blind > 20:
                    return gone("nurb couldn't watch it")
                if (has or 0) > MOST_MEMORY:
                    return gone("it took too much memory")
            if stop is not None and stop.is_set():
                return gone("nurb was closed")
            if watcher and watcher.poll() is not None:
                try:
                    process.wait(2)  # it has just ended it
                    continue
                except subprocess.TimeoutExpired:
                    return gone("nurb couldn't watch it")
            time.sleep(0.05)
        if sys.platform == "darwin" and process.returncode == -signal.SIGKILL:
            return gone("it took too much memory")  # nobody else ends it like that before it is over
        listener.join(5)
        if process.returncode or listener.is_alive():
            return gone("it broke off")
        return clean(bytes(heard), job)
    except (OSError, ValueError, OverflowError, RecursionError):
        return gone("it broke off")
    finally:
        process.kill()
        process.wait()
        if watcher:
            watcher.kill()
            watcher.wait()
            watcher.stdout.close()
        if holds:
            ctypes.WinDLL("kernel32").CloseHandle(ctypes.c_void_p(holds))
        # A thread that still listens keeps its end: closing it under the thread could wait for ever.
        for thread, pipe in ((teller, process.stdin), (listener, process.stdout)):
            thread.ident and thread.join(1)
            if not thread.is_alive():
                pipe.close()


def node():
    """The app's own Node, beside the Python it gave this engine, or None for an engine without the app."""
    home = pathlib.Path(sys.prefix).parent / "node"
    there = home / "node.exe" if sys.platform == "win32" else home / "bin/node"
    return there if there.is_file() else None


_built, _building = collections.OrderedDict(), threading.Lock()


def _on_the_chip(job):
    """(what starts the pretend chip, all it gets) for one case of an Arduino's program. Builds it, once for all cases."""
    asks = json.dumps([job["arduino"], job["main"], job["files"], job["signals"]], sort_keys=True)
    with _building:
        if asks not in _built:
            made = board_arduino.build(job["arduino"], job["main"], job["files"][job["main"]], job["signals"], db.home() / "board-files", job["ours"], week=True)
            _built[asks] = made
            while len(_built) > 4:
                _built.popitem(last=False)
        made = _built[asks]
    chance = random.Random(job["case"])
    noise = [round(chance.gauss(0, 0.004), 5) for _ in range(4096)]
    events = sorted(([at, what, about] for at, what, about in plans(job, chance)), key=lambda one: one[0])
    line = [str(node()), "--permission", f"--allow-fs-read={CHIP.parent}", "--max-old-space-size=128", str(CHIP)]
    return line, {
        "case": job["case"], "days": job["days"], "image": base64.b64encode(made.image).decode(), "where": made.where, "events": events, "noise": noise, "glass": LEFT if job["case"] in ("empty", "refilled") else 300.0,
        "dries": DRIES, "pot": POT, "most_runs": MOST_RUNS, **{key: job[key] for key in ("ports", "pins", "buttons", "motors")},
    }


def _once(pairs):
    held = dict(pairs)
    if len(held) < len(pairs):
        raise ValueError("a name twice")
    return held


def _refuse(said):
    raise ValueError(f"not a number: {said[:20]}")


def clean(said, job):
    """The answer with nothing in it but what one holds, and what follows from it. Raises ValueError for anything else: the
    program shared a process with whoever wrote it. What the motors did is added up here and not there."""

    def need(ok):
        if not ok:
            raise ValueError("the pretend week gave an answer nurb can't read")

    def number(value, most):
        need(type(value) in (int, float) and 0 <= value <= most)  # which not-a-number and infinity never are
        return value

    def text(value, most=300):
        need(isinstance(value, str) and len(value) <= most)
        return " ".join("".join(c if c.isprintable() else " " for c in value).split())

    need(len(said) <= MOST_ANSWER)
    it = json.loads(said, object_pairs_hook=_once, parse_constant=_refuse, parse_int=lambda n: int(n) if len(n) < 20 else _refuse(n))
    need(isinstance(it, dict) and it.get("case") == job["case"] and it.get("ended") in ENDS)
    longest = job["days"] * DAY
    until = number(it.get("days"), job["days"]) * DAY
    need(it["ended"] == "cant" or until >= longest - 1)
    need(isinstance(it.get("motors"), dict) and it["motors"].keys() == job["motors"].keys())
    motors = {}
    for name, runs in it["motors"].items():
        need(isinstance(runs, list) and len(runs) <= 5000 and all(isinstance(run, list) and len(run) == 2 for run in runs))
        after = 0.0
        for at, long in runs:
            need(number(at, longest) >= after - 0.001)
            after = at + number(long, longest)
            need(after <= until + 1)
        motors[name] = {**added(runs), "runs": [[round(at), round(long, 2)] for at, long in runs[:60]]}
    need(isinstance(it.get("stops"), list) and len(it["stops"]) <= 20 and all(isinstance(s, list) and len(s) == 3 and s[1] in ("error", "ended", "hang") for s in it["stops"]))
    need(isinstance(it.get("soil"), list) and len(it["soil"]) <= 200 and all(isinstance(row, list) and len(row) == 2 for row in it["soil"]))
    need(isinstance(it.get("sounds"), list) and len(it["sounds"]) <= 5000 and all(isinstance(s, list) and len(s) == 2 for s in it["sounds"]))
    sounds = [number(at, longest) for at, long in it["sounds"] if number(long, 70)]
    need(sounds == sorted(sounds))
    if "room" in job:
        motors = {name: {**motors[name], "runs": [[round(at, 2), round(long, 2)] for at, long in runs]} for name, runs in it["motors"].items()}
    soil = it["soil"] if any(job["motors"].values()) else []  # without a pump's ml nothing is known of the water
    return {
        **({"room": rooms.clean(it.get("room"), job, need, number)} if "room" in job else {}),
        "case": it["case"], "ended": it["ended"], "why": text(it.get("why")), "days": round(until / DAY, 2), "restarts": number(it.get("restarts"), 1e6),
        "motors": motors, "stops": [[number(at, longest), kind, text(why)] for at, kind, why in it["stops"]], "soil": [[number(wet, 1), number(glass, 1e4)] for wet, glass in soil],
        # When it began to beep: what comes within the hour is still the same alarm.
        "beeps": [round(at) for n, at in enumerate(sounds) if not n or at - sounds[n - 1] > HOUR][:200],
    }


def added(runs):
    """What a motor's runs come to, in any 24 hours and not from midnight to midnight."""
    starts = seconds = 0
    first = 0
    for n, (at, _) in enumerate(runs):
        while runs[first][0] <= at - DAY:
            first += 1
        starts = max(starts, n - first + 1)
    first, within = 0, 0.0
    for at, long in runs:  # the fullest day ends with the end of a run
        within += long
        ends = at + long
        while runs[first][0] + runs[first][1] <= ends - DAY:
            within -= runs[first][1]
            first += 1
        seconds = max(seconds, within - max(0.0, ends - DAY - runs[first][0]))
    return {"times": len(runs), "longest": max((long for _, long in runs), default=0.0), "total": sum(long for _, long in runs), "most_seconds_a_day": min(seconds, float(DAY)), "most_times_a_day": starts}


# ---------------------------------------------------------------- what to try, and whether

WITH = {
    "dry": "", "wire": "a loose wire", "fallen": "the sensor out of the soil", "empty": "an empty glass", "refilled": "an empty glass that is filled again", "power": "power cuts", "buttons": "the buttons held down",
    "net_slow": "a very slow network", "net_none": "no network", "net_flaky": "a network that comes and goes", "net_password": "a wrong Wi-Fi password", "net_silent": "a nurb.app that doesn't answer",
    "net_night": "a router that restarts at night",
}
NETS = tuple(case for case in WITH if case.startswith("net_"))
KNOWN = {"AHT20": "air", "OLED": "shows", "Qwiic Buzzer": "beeper", "Qwiic Button": "press"}  # what the pretend board can be, by what its maker calls it


def plan(record, board):
    """(what the pretend board needs to know, the cases) for the program on this board, or None when it switches no motor
    and doesn't go online, so there is nothing to go wrong for a week. A ValueError says why nurb can't pretend it."""
    w = circuit._Wired(record)
    if rooms.motors(w, board):
        return rooms.plan(w, board, {**of_board(record["devices"][board]["runs"]), "board": record["devices"][board]["runs"]})
    pins, chips, motors, buttons, water, air = {}, {}, {}, set(), False, False
    online = going_online.OPEN and board in record.get("talks", {})
    runs = record["devices"][board].get("runs")
    held = board_book.BOARDS.get(runs, {}).get("held_low", ())
    for (d, p), it in w.pins.items():
        if d != board or "code" not in it:
            continue
        name = it["code"].removeprefix("board.")
        does = pins.setdefault(name, {"held_low": True} if name in held else {})
        for x in w.net_of.get((d, p), ()):
            other = w.devices[x[0]]
            if x[0] == board:
                continue
            feels = other.get("feels")
            role = str(w.pins[x].get("bus"))
            if role.startswith("i2c.") and "address" in other:
                chips[str(other["address"])] = {"name": other["name"], **({"water": {"dry": feels[1], "wet": feels[2]}} if feels else {}), **{is_: True for says, is_ in KNOWN.items() if says in other["name"]}}
                air = air or "air" in chips[str(other["address"])]
                does.setdefault(role[4:], []).append(other["address"])
                water = water or bool(feels)
            elif w.pins[x]["does"] == "out":
                if w.pins[x]["volts"] == 0:
                    buttons.add(name)
                elif feels:
                    does["water"], water = {"dry": feels[1], "wet": feels[2]}, True
                else:
                    does["unknown"] = other["name"]
            for s in w.of_device(x[0], "switch"):
                if w.pins[s].get("by") == x[1]:
                    for hung in dict.fromkeys(y[0] for y in w.on(s, "back")):
                        if w.devices[hung].get("motor"):
                            does.setdefault("switches", []).append(hung)
                            motors[hung] = w.devices[hung].get("pumps", 0)
    if not motors and not online:
        return None
    if sketches.on(runs):
        return _arduino(w.devices[board]["name"], runs, pins, chips, motors, buttons, water)
    if "why_not" in board_book.BOARDS.get(runs, {"why_not": ""}):
        raise ValueError(f"nurb can't pretend to be {w.devices[board]['name']} yet")
    names = board_book.names(runs)
    if gone := [name for name in pins if name not in names]:
        raise ValueError(f"{w.devices[board]['name']} has no pin that its language calls board.{gone[0]}")
    buttons = sorted({names[name] for name in buttons} | {names[name] for name in names if name.startswith("BUTTON_")})
    cases = ["dry", *(["wire"] if water or air else []), *(["fallen"] if water else []), *(["empty", "refilled"] if any(motors.values()) else []), "power", *(["buttons"] if buttons else []), *(NETS if online else [])]
    return {"board": runs, **of_board(runs), "pins": pins, "chips": chips, "motors": motors, "buttons": buttons}, cases


def _arduino(name, runs, pins, chips, motors, buttons, water):
    """The same for an Arduino. It has fewer things to pretend, and says what it can't before anything runs."""
    known = board_book.BOARDS[runs]["pins"]
    if gone := [pin for pin in pins if pin not in known]:
        raise ValueError(f"{name} has no pin that its language calls {gone[0]}")
    if others := [does["unknown"] for does in pins.values() if "unknown" in does] + [chip["name"] for chip in chips.values()]:
        raise ValueError(f"nurb can't pretend to be the {others[0]} yet")
    cases = ["dry", *(["wire", "fallen"] if water else []), *(["empty", "refilled"] if any(motors.values()) else []), "power", *(["buttons"] if buttons else [])]
    return {"arduino": runs, "ports": {pin: its for pin, (its, *_) in known.items() if its.startswith("P")}, "pins": pins, "motors": motors, "buttons": sorted(buttons)}, cases


def of_board(kind):
    """What the pretend board needs to know of a real one. It loads nothing of nurb's, so it is told."""
    known = board_book.BOARDS[kind]
    return {
        "names": board_book.names(kind), "measures": sorted(board_book.measures(kind)), "watchdog": known.get("watchdog"), "dog_most": known.get("dog_most"), "pages": known.get("pages", 1),
        "adds": known.get("adds", False), "own_cable": known.get("own_cable", False), "sticks": known.get("sticks", False),
    }


def _written():
    return db.home() / "written-here.json"


def _write(file, value):
    """Whole or not at all, through a file nobody else can have put there."""
    file.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    handle, scratch = tempfile.mkstemp(dir=file.parent, prefix=".new-")
    try:
        with open(handle, "w", encoding="utf-8") as out:
            json.dump(value, out)
        patiently(lambda: os.replace(scratch, file))
    except BaseException:
        pathlib.Path(scratch).unlink(missing_ok=True)
        raise


def _mark(program_id, source):
    return hashlib.sha256(json.dumps([program_id, source]).encode()).hexdigest()


def _marks(changing=False):
    held = kept_json(_written(), [], changing)
    return held if isinstance(held, list) else []


def wrote(program_id, source):
    """Somebody on this computer wrote this program, or their agent did. Kept here alone and never synced. It is about this
    program with this text: the same words in another one say nothing about who wrote that."""
    with _lock, contextlib.suppress(OSError):  # then nurb asks before it runs it, which is all that is lost
        held, said = _marks(changing=True), _mark(program_id, source)
        if said not in held:
            _write(_written(), [*held, said][-20000:])


def written_here(program_id, source):
    return _mark(program_id, source) in _marks()


def rewritten(program_id, old, new):
    """nurb wrote this text again, for a new name or as it was before. It is this computer's only when it was one before."""
    if new != old and written_here(program_id, old):
        wrote(program_id, new)


def _ours(conn, project_id, files):
    rows = {row["name"]: row["id"] for row in db.programs_of(conn, project_id)}
    return all(one in rows and not db.came_in(conn, rows[one]) and written_here(rows[one], text) for one, text in files.items())


def may_run(conn, project_id, name, signals, board=None):
    """(the files to run, None), or (None, why nurb doesn't): "yes" when the person has to say yes to them first, "elsewhere"
    when it was written on another computer and this one has no walls to run it in, or holds no program to its memory."""
    said = consent.bundle(conn, project_id, name, signals, board)
    files = {path.rpartition(".")[0]: text for path, text in said["files"].items()}
    if not _ours(conn, project_id, {one: text for one, text in files.items() if one != programs.WIRING}) and not (sandbox.walled("program") if sketches.on(board) else sandbox.walled() and held()):
        return None, "elsewhere"  # first, because no yes changes that
    if said["ask"]:
        return None, "yes"
    return files, None


# ---------------------------------------------------------------- what it says


def _seconds(value):
    """At most this long, in words: never less than it was."""
    if value >= 7200:
        return f"{value / 3600:.1f}".removesuffix(".0") + " hours"
    if value >= 120:
        return f"{value / 60:.1f}".removesuffix(".0") + " minutes"
    shown = round(value, 1)
    shown = f"{shown + 0.1 if value > shown + 0.02 else shown:.1f}".removesuffix(".0")
    return f"{shown} second{'' if shown == '1' else 's'}"


def _and(some):
    return some[0] if len(some) == 1 else f"{', '.join(some[:-1])} and {some[-1]}"


def _in(case):
    return f"With {WITH[case]}" if WITH[case] else "In an ordinary week"


def _week(case):
    return f"In a pretend week{f' with {WITH[case]}' if WITH[case] else ''}"


def _because(one, first):
    """[(rule, what went wrong)] in a week with network trouble that didn't in the ordinary one."""
    out = []
    if one["restarts"] > first["restarts"]:
        n = one["restarts"] - first["restarts"]
        out.append(("net_restarts", f"the board started again {'once' if n == 1 else f'{n} times'}, because its watchdog waited too long"))
    late = [at for at in first["beeps"] if not any(at - LATE <= now <= at + LATE for now in one["beeps"])]
    if late:
        soon = min((now - late[0] for now in one["beeps"] if now > late[0]), default=None)
        out.append(("net_late", "it never beeped, and without the trouble it did" if soon is None or soon > DAY else f"it beeped {_seconds(soon)} later than without the trouble"))
    for motor, now in one["motors"].items():
        before = _gap(first["motors"][motor]["runs"])
        if (gap := _gap(now["runs"])) < before / 2 and gap < DAY / 2:
            out.append(("net_twice", f"the {motor.replace('_', ' ')} ran again after {_seconds(gap)}, and without the trouble never within {_seconds(min(before, DAY))}"))
    return out


def _gap(runs):
    """The shortest time from the end of one run to the next."""
    return min((after[0] - at - long for (at, long), after in zip(runs, runs[1:])), default=DAY * DAYS)


def _dried(one):
    """Was the soil bone dry for a day while there was water in the glass?"""
    row = 0
    for wet, glass in one["soil"]:
        row = row + 1 if wet < 0.02 and glass > 20 else 0
        if row > 4:
            return True
    return False


def tell(ran, most):
    """{say, short, cases, findings} of the cases that ran. Every word of it follows from what happened in them. `say` is all of it,
    for the agent. `short` is one sentence for the person: the worst that went wrong, or how long the motors ran. `most` is what the
    design allows: {motor: [seconds at a time, times in a day]}."""
    done = [one for one in ran if one["ended"] in ("over", "hang")]
    not_done = [one for one in ran if one not in done]
    found, said = [], []
    broke, dried, longests = [], [], []  # for `short`
    fail = lambda rule, plain, severity="fail": found.append({"rule": rule, "severity": severity, "plain": plain, "where": []})  # noqa: E731
    if broken := next((one for one in ran if one["ended"] == "broken"), None):
        fail("code_broken", f"This code can't be built: {broken['why']}.")
        return {"state": "cant", "say": found[0]["plain"], "short": found[0]["plain"], "cases": ran, "findings": found}
    if not done:
        why = not_done[0]["why"]
        say = f"I couldn't try this code: it {why.removeprefix('it ')}."
        return {"state": "cant", "say": say, "short": say, "cases": ran, "findings": []}
    tried = [WITH[one["case"]] for one in done if WITH[one["case"]]]
    also = "also with" if any(one["case"] == "dry" for one in done) else "with"
    said.append(f"I ran the code through a pretend week{f', {also} {_and(tried)}' if tried else ''}.")
    for motor in done[0]["motors"]:
        name = motor.replace("_", " ")
        does = {one["case"]: one["motors"][motor] for one in done}
        longest, day = max(m["longest"] for m in does.values()), max(m["most_seconds_a_day"] for m in does.values())
        if not longest:
            said.append(f"The {name} never ran.")
            longests.append(f"the {name} never ran")
        else:
            said.append(f"The {name} never ran for more than {_seconds(longest)} at a time or {_seconds(day)} in a day.")
            longests.append(f"the {name} never ran for more than {_seconds(longest)} at a time")
        if motor not in most:
            fail("no_limit", f"The design doesn't say how long the {name} may run, so nurb has nothing to hold the week against.", "warn")
            continue
        for case, m in does.items():
            if m["longest"] > most[motor][0] + 0.02:
                fail("ran_too_long", f"{_in(case)} the {name} ran for {_seconds(m['longest'])} at a time in a pretend week, and the design allows {_seconds(most[motor][0])}.")
                broke.append(f"{_week(case)}, the {name} ran for {_seconds(m['longest'])} at a time, and the design allows {_seconds(most[motor][0])}.")
            if m["most_times_a_day"] > most[motor][1]:
                fail("ran_too_often", f"{_in(case)} the {name} ran {m['most_times_a_day']} times within a day of the pretend week, and the design allows {most[motor][1]}.")
                broke.append(f"{_week(case)}, the {name} ran {m['most_times_a_day']} times within a day, and the design allows {most[motor][1]}.")
    for one in done:
        for at, kind, why in one["stops"][:1]:
            day = int(at // DAY) + 1
            how = {"error": "the code stopped with an error", "ended": "the code came to its end", "hang": "the code got stuck"}[kind]
            said.append(f"{_in(one['case'])}, {how} on day {day}.")
            broke.append(f"{_week(one['case'])}, {how} on day {day}.")
            fail("week_stopped", f"{_in(one['case'])}, {how} on day {day} of a pretend week{f': {why}' if why else ''}.")
        if one["case"] in ("dry", "refilled", "power", "buttons") and _dried(one):
            said.append(f"{_in(one['case'])}, the soil dried out although there was water in the glass.")
            fail("week_dried", f"{_in(one['case'])}, the soil of the pretend week dried out although there was water in the glass.", "warn")
            dried.append(f"{_week(one['case'])}, the soil dried out although there was water.")
        first = next((other for other in done if other["case"] == "dry"), None)
        if one["case"] in NETS and first:
            for rule, plain in _because(one, first):
                said.append(f"{_in(one['case'])}, {plain}.")
                broke.append(f"{_week(one['case'])}, {plain}.")
                fail(rule, f"{_in(one['case'])} in a pretend week, {plain}. The program has to do its own work whatever the network does.")
    if beeps := next((one["beeps"] for one in done if one["case"] == "dry"), None):
        if any(one["case"] in NETS for one in done) and not any(row["rule"] == "net_late" for row in found):
            said.append(f"It beeped {'once' if len(beeps) == 1 else f'{len(beeps)} times'} in that week, and just as soon in each case with network trouble that I could try.")
    if not_done:
        short = [f"{WITH[one['case']] or 'an ordinary week'} ({one['why']})" for one in not_done]
        said.append(f"I couldn't try {_and(short)}.")
    fine = f"In a pretend week, {_and(longests)}." if longests else "The code ran through a pretend week without stopping."
    return {"state": "done", "say": " ".join(said), "short": [*broke, *dried, fine][0], "cases": ran, "findings": found}


def with_dry(told, record):
    """The record of a design's wires with what the pretend week showed at an empty glass, when it has one pump."""
    pumps = [device["pumps"] for device in record["devices"].values() if device.get("pumps")]
    dry = next((said for row in told["programs"] if (said := ran_dry(row.get("week", {}).get("cases", ()), pumps[0]))), None) if len(pumps) == 1 else None
    return {**record, **({"ran_dry": dry} if dry else {})}


def ran_dry(ran, pumps):
    """What the code did once the glass was empty, for the step that tells the person before they plug it in: {"tries": the
    drinks that gave nothing before it stopped by itself, "seconds": how long those took together, "first": when
    its first drink came, in seconds, "then": what it took to go on with a full glass, "nothing", "power"
    or "button"}. None when it never stopped, and no "then" when nothing helped. `pumps` is the pump's ml a second."""
    by = {one["case"]: one for one in ran if one["ended"] == "over" and not one["stops"] and len(one["motors"]) == 1}
    if "empty" not in by or not pumps:
        return None
    (pump,) = by["empty"]["motors"].values()
    came, tries, dry = 0.0, 0, 0.0
    for _, long in pump["runs"]:
        if came >= LEFT:
            tries, dry = tries + 1, dry + long
        came += pumps * long
    if not tries or pump["times"] > len(pump["runs"]) or pump["runs"][-1][0] > DAY * DAYS / 2:
        return None
    out = {"tries": tries, "seconds": round(dry, 1), "first": round(pump["runs"][0][0])}
    if "refilled" in by:
        starts = [at for at, _ in next(iter(by["refilled"]["motors"].values()))["runs"]]
        after = {"nothing": (0.5, 1), "power": (1, 1.5), "button": (1.5, 2)}
        if then := next((how for how, (a, b) in after.items() if any(a * DAY < at <= b * DAY for at in starts)), None):
            out["then"] = then
    return out


NOTE = "The soil, the glass and the water a pump gives are made up. This says what the code does, not that a plant will be fine."
WAITS = {
    "yes": "Somebody else wrote this code, so I only try it once you say yes to it.",
    "app": "I can only try an Arduino’s code in the nurb app, so nobody has tried it yet.",
    "kit": "nurb gets what an Arduino’s code is built with when you put it on the board. It tries the code then, before anything goes on.",
    "elsewhere": "This code was written on another computer, so I don't run it on this one.",
}

# ---------------------------------------------------------------- in the background

_lock = threading.Lock()
_queue = collections.OrderedDict()  # (assembly, board) -> what waits or runs: {"key", "jobs", "ran", "stop"}
_worker = None


def _file(key):
    return db.home() / "weeks" / f"{key}.json"


def looked(conn, part, record, board, name, signals):
    """What a pretend week says of the program on this board, and None when there is nothing to try. One that hasn't been
    tried yet is tried in the background, and the answer says how far that is."""
    who = part["id"], board
    said, key, jobs = _judged(conn, part, record, board, name, signals)
    with _lock:
        if (now := _queue.get(who)) and now["key"] != key:
            now["stop"].set()  # the program or its wires have changed since
    return said or (_want(who, part["project_id"], key, jobs) if jobs else None)


def _judged(conn, part, record, board, name, signals):
    """(what there is to say already, the key of this week, what is to be run for it)."""
    try:
        planned = plan(record, board)
    except ValueError as why:
        say = f"I couldn't try this code: {why}."
        return {"state": "cant", "say": say, "short": say, "findings": []}, None, None
    if planned is None:
        return None, None, None
    try:
        files, why = may_run(conn, part["project_id"], name, signals, record["devices"][board].get("runs"))
    except ValueError:
        return None, None, None  # not written yet, or a wire without a name
    if files is not None and "arduino" in planned[0]:
        why = "app" if node() is None else None if all(board_tools.have(kit, db.home() / "board-files") for kit in ("avr-gcc", "arduino-core")) else "kit"
        files = None if why else files
    if files is None:
        return {"state": "waiting", "why": why, "say": WAITS[why], "short": WAITS[why], "findings": []}, None, None
    job, cases = planned
    if any(case in NETS for case in cases):
        files = {**files, **going_online.pretended(files.values(), circuit.net(record, board))}
    job = {"days": DAYS, **job, "files": files, "main": name}
    if "arduino" in job:
        ours = _ours(conn, part["project_id"], {one: text for one, text in files.items() if one != programs.WIRING})
        job |= {"files": {name: files[name]}, "signals": signals, "ours": ours, "made_with": consent.made_with()}
    key = hashlib.sha256(json.dumps([VERSION, job, cases], sort_keys=True).encode()).hexdigest()[:32]
    most = record.get("most", {}).get(board, {})
    jobs = rooms.jobs(job, cases) if "room" in job else [{**job, "case": case} for case in cases]
    if ran := _kept(key, jobs):
        if "room" in job:
            return {**rooms.tell(ran, most), "note": rooms.NOTE}, key, jobs
        return {**tell(ran, most), "days": DAYS, "note": NOTE}, key, jobs
    return None, key, jobs


def _kept(key, jobs):
    """The cases as they were kept, or None when they aren't what `clean` gave: then they run again."""
    try:
        if _file(key).stat().st_size > 2 * MOST_ANSWER:
            return None
        held = json.loads(_file(key).read_text(encoding="utf-8"))
        if [one["case"] for one in held] != [job["case"] for job in jobs]:
            return None
        ran = []
        for one, job in zip(held, jobs):
            if one["ended"] in ("stopped", "broken"):
                ran.append({"case": one["case"], "ended": one["ended"], "why": str(one["why"])[:300]})
                continue
            row = {k: one[k] for k in ("case", "ended", "why", "days", "restarts", "stops", "soil", "beeps")}
            row["motors"] = {m: {k: one["motors"][m][k] for k in ("longest", "total", "most_seconds_a_day", "times", "most_times_a_day", "runs")} for m in job["motors"]}
            if "room" in job:
                row["room"] = one["room"]
            ran.append(row)
        (rooms.tell if "room" in jobs[0] else tell)(ran, {})
        return ran
    except (OSError, ValueError, KeyError, TypeError, IndexError, AttributeError, RecursionError):
        return None


def _want(who, project_id, key, jobs):
    global _worker
    with _lock:
        now = _queue.get(who)
        if now is None and (ran := _kept(key, jobs)):
            now = {"ran": ran}  # it came to its end since somebody looked, and isn't run again
        elif now is None or now["key"] != key:
            now = _queue[who] = {"key": key, "project": project_id, "jobs": jobs, "ran": [], "stop": threading.Event()}
        if _queue and _worker is None:
            _worker = threading.Thread(target=_work, name="weeks", daemon=True)
            _worker.start()
        done = len(now["ran"])
    trying = "I'm trying the code in a pretend room" if "room" in jobs[0] else "I'm running the code through a pretend week"
    return {"state": "running", "done": done, "of": len(jobs), "say": f"{trying}. {done} of {len(jobs)} done.", "short": f"{trying}.", "findings": []}


def _work():
    global _worker
    while True:
        with _lock:
            who, now = next(iter(_queue.items()), (None, None))
            if now is None:
                _worker = None
                return
        while crew.memory()[1] < crew.TIGHT / 2 and not now["stop"].wait(5):
            pass  # somebody needs the computer more
        waiting = collections.deque(now["jobs"])

        def some():
            while not now["stop"].is_set():
                try:
                    job = waiting.popleft()
                except IndexError:
                    return
                try:
                    one = run(job, now["stop"])
                except Exception as exc:
                    one = {"case": job["case"], "ended": "stopped", "why": f"nurb failed: {type(exc).__name__}"}
                with _lock:
                    now["ran"].append(one)

        helpers = [threading.Thread(target=some, daemon=True) for _ in range(min(len(now["jobs"]), 2 if crew.size() else 1))]
        for helper in helpers:
            helper.start()
        for helper in helpers:
            helper.join()
        if not now["stop"].is_set():
            order = [job["case"] for job in now["jobs"]]
            _keep(now["key"], sorted(now["ran"], key=lambda one: order.index(one["case"])))
        with _lock:
            if _queue.get(who) is now:
                del _queue[who]
        if not now["stop"].is_set():
            db.changed("project", now["project"], now["project"])


def _keep(key, ran):
    file = _file(key)
    try:
        _write(file, ran)
        for old in sorted((one for one in file.parent.glob("*.json") if len(one.stem) == 32), key=lambda one: -one.stat().st_mtime)[200:]:
            old.unlink(missing_ok=True)
    except OSError as exc:  # a full disk: it is tried again the next time somebody looks
        print(f"  could not keep a pretend week: {exc}", file=sys.stderr, flush=True)
