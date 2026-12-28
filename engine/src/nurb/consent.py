"""The person's yes to somebody else's code on their board.

nurb never runs a program itself, but a board it is put on does, and a board can pretend to be a
keyboard. So a program that came with a shared or imported project goes on a board only after the
person approved the project and then said yes to exactly these files: every program it brings and
the wiring file nurb writes for it. For an Arduino it is one to the libraries and to the bytes that come out of all that, too. The yes is to their contents, by hash. What the person's own agent
makes here out of files they said yes to needs no other one: the press that puts it on the board is
enough. What another import or a sync brings was never said yes to, and neither is what an agent
makes out of that. An agent brings an old version back only to one that had a yes. It is kept on this
computer alone and never synced, because it is about the board on this desk.
"""

import contextlib
import hashlib
import json
import os
import threading

from . import board_drivers, board_tools, db, engine_run, programs, sketches
from .platform_support import patiently

_lock = threading.Lock()


def _file():
    return db.home() / "board-consent.json"


WHICH = "Two computers wrote a program called {}. Say in the chat which one counts first."


def _given():
    try:
        saved = json.loads(_file().read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return []  # a yes that can't be read is no yes
    return [one for one in saved if isinstance(one, str)] if isinstance(saved, list) else []


def _add(marks):
    with _lock:
        given = _given()
        if new := [one for one in dict.fromkeys(marks) if one not in given]:
            file = _file()
            scratch = file.with_name(file.name + ".tmp")
            scratch.write_text(json.dumps([*given, *new]), encoding="utf-8")
            patiently(lambda: os.replace(scratch, file))


def _mark(*what):
    return hashlib.sha256(json.dumps(what).encode()).hexdigest()


def _file_mark(project_id, name, source):
    return _mark("file", project_id, name, source)


def _design_mark(conn, project_id):
    """The sources the wires come from. nurb writes wiring.py out of them, so nobody ever edits that file itself."""
    return _mark("design", project_id, sorted((row["name"], row["source"] or "") for row in db.parts_of(conn, project_id)))


@contextlib.contextmanager
def from_here(conn, project_id):
    """Around a change by the person's own agent on this computer: what it makes out of files that had a yes has one too.
    Hold the library meanwhile, so that no sync lands in between and passes for the agent's."""
    given = set(_given())
    sources = lambda: {row["name"]: row["source"] for row in db.programs_of(conn, project_id)}  # noqa: E731
    before = {n: source for n, source in sources().items() if _file_mark(project_id, n, source) in given} if given else {}
    wires = bool(given) and _design_mark(conn, project_id) in given
    yield
    after = sources() if before else {}
    marks = [_file_mark(project_id, n, after[n]) for n, source in before.items() if after.get(n) not in (None, source)]
    _add([*marks, *([_design_mark(conn, project_id)] if wires else [])])


def _made_with():
    """What turns an Arduino program into the bytes for the chip. The same text, wires and board with the same of these are the
    same bytes on every computer, so a yes to all of them is one to what runs."""
    return [board_tools.KITS[one]["version"] for one in ("avr-gcc", "arduino-core")]


def bundle(conn, project_id, name, signals, board=None):
    """What goes on a board to run this program, and what has to be asked first.

    `signals` is what `circuit.told` says of the board, and `board` its kind. Returns {"files": {path: text}, "drivers": [the ones of
    CircuitPython's that the programs import, by name], "libraries": [the ones of Arduino's], "hash", "ask": why or None,
    "keyboard": whether it is one that acts as a keyboard or another USB device}."""
    rows = {row["name"]: row for row in db.programs_of(conn, project_id) if row["source"] is not None}
    code = {n: row["source"] for n, row in rows.items()}
    if name not in code:
        raise ValueError(f"this project has no program called {name}")
    group = programs.group(name, code)
    wiring, wires = programs.wiring_file(signals, code[name], board)
    files = {programs.file_name(one, code[one]): code[one] for one in group} | {wiring: wires}
    arduino = sketches.is_one(code[name])
    libraries = sketches.libraries(code[name]) if arduino else []
    # A name can only mean the one driver that nurb knows by hash, so the yes to the names is one to what goes on.
    brings = [one for source in (code[n] for n in group) for one in programs.imports(source) if one not in code]
    drivers = [one for one in dict.fromkeys(brings) if one in board_drivers.all_of_them()]
    said = hashlib.sha256(json.dumps([project_id, name, sorted(files.items()), *([drivers] if drivers else []), *([[board, libraries, _made_with()]] if arduino else [])]).encode()).hexdigest()
    keyboard = any(row["rule"] == "acts_as_keyboard" for row in programs.check(name, code))
    given = set(_given())

    def unseen():
        """Whether something in there is somebody else's and never had a yes, nor came from what had one."""
        if not any(db.came_in(conn, rows[one]["id"]) for one in group):
            return False
        if any(db.came_in(conn, rows[one]["id"]) and _file_mark(project_id, one, code[one]) not in given for one in group):
            return True
        return _file_mark(project_id, programs.WIRING, wires) not in given and _design_mark(conn, project_id) not in given

    ask = None
    if engine_run.needs_approval(conn, project_id):
        ask = "project"
    elif any(programs.twins(one, code) for one in group):
        ask = "which"
    elif said not in given:
        # One's own program needs no yes, unless the board would act as a keyboard: that is said out loud, always.
        ask = "keyboard" if keyboard else "code" if unseen() else None
    return {"files": files, "drivers": drivers, "libraries": libraries, "hash": said, "ask": ask, "keyboard": keyboard}


def give(conn, project_id, name, signals, shown, board=None):
    """The person said yes to the files whose hash is `shown`, the ones they looked at. No tool may call this."""
    now = bundle(conn, project_id, name, signals, board)
    if now["ask"] == "project":
        raise ValueError("Approve the project first.")
    if now["ask"] == "which":
        raise ValueError(WHICH.format(name))
    if now["hash"] != shown:
        raise ValueError("The program changed while you were looking. Look at it again.")
    from . import circuit

    # A design that arrived and isn't built yet has wires nobody has seen.
    built = not any(told.get("stale") for told in circuit.of_project(conn, project_id))
    _add([shown, *([_design_mark(conn, project_id)] if built else []), *(_file_mark(project_id, path.rpartition(".")[0], text) for path, text in now["files"].items())])
