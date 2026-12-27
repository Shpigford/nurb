"""The person's yes to somebody else's code on their board.

nurb never runs a program itself, but a board it is put on does, and a board can pretend to be a
keyboard. So a program that came with a shared or imported project goes on a board only after the
person approved the project and then said yes to exactly these files: every program it brings and
the wiring.py nurb writes for it. The yes is to their contents, by hash. A change to any of them,
here, by an agent or through sync, is asked about again. It is kept on this computer alone and
never synced, because it is about the board on this desk.
"""

import hashlib
import json
import os
import threading

from . import db, engine_run, programs
from .platform_support import patiently

_lock = threading.Lock()


def _file():
    return db.home() / "board-consent.json"


def _given():
    try:
        saved = json.loads(_file().read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return []  # a yes that can't be read is no yes
    return [one for one in saved if isinstance(one, str)] if isinstance(saved, list) else []


def _written():
    return db.home() / "written-here.json"


def wrote(source):
    """Somebody on this computer wrote this program, or their agent did. Kept here alone, by hash, and never synced."""
    with _lock:
        try:
            held = json.loads(_written().read_text(encoding="utf-8"))
        except (OSError, ValueError):
            held = []
        held = held if isinstance(held, list) else []
        said = hashlib.sha256(source.encode()).hexdigest()
        if said not in held:
            file = _written()
            file.parent.mkdir(parents=True, exist_ok=True)
            scratch = file.with_name(file.name + ".tmp")
            scratch.write_text(json.dumps([*held, said][-20000:]), encoding="utf-8")
            patiently(lambda: os.replace(scratch, file))


def written_here(source):
    try:
        held = json.loads(_written().read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return False
    return isinstance(held, list) and hashlib.sha256(source.encode()).hexdigest() in held


def bundle(conn, project_id, name, signals):
    """What goes on a board to run this program, and what has to be asked first.

    `signals` is what `circuit.told` says of the board. Returns {"files": {path: text}, "hash", "ask": why or None,
    "keyboard": whether it is one that acts as a keyboard or another USB device}."""
    rows = {row["name"]: row for row in db.programs_of(conn, project_id) if row["source"] is not None}
    code = {n: row["source"] for n, row in rows.items()}
    if name not in code:
        raise ValueError(f"this project has no program called {name}")
    group = programs.group(name, code)
    files = {f"{one}.py": code[one] for one in group} | {f"{programs.WIRING}.py": programs.wiring_py(signals)}
    said = hashlib.sha256(json.dumps([project_id, name, sorted(files.items())]).encode()).hexdigest()
    keyboard = any(row["rule"] == "acts_as_keyboard" for row in programs.check(name, code))
    ask = None
    if engine_run.needs_approval(conn, project_id):
        ask = "project"
    elif said not in _given():
        # One's own program needs no yes, unless the board would act as a keyboard: that is said out loud, always.
        ask = "keyboard" if keyboard else "code" if any(db.came_in(conn, rows[one]["id"]) for one in group) else None
    return {"files": files, "hash": said, "ask": ask, "keyboard": keyboard}


def give(conn, project_id, name, signals, shown):
    """The person said yes to the files whose hash is `shown`, the ones they looked at. No tool may call this."""
    now = bundle(conn, project_id, name, signals)
    if now["ask"] == "project":
        raise ValueError("Approve the project first.")
    if now["hash"] != shown:
        raise ValueError("The program changed while you were looking. Look at it again.")
    with _lock:
        given = _given()
        if shown not in given:
            file = _file()
            scratch = file.with_name(file.name + ".tmp")
            scratch.write_text(json.dumps([*given, shown]), encoding="utf-8")
            patiently(lambda: os.replace(scratch, file))
