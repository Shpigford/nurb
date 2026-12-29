"""Where somebody is in the steps of a design. One place for each design, the same on this computer and on their phone:
whoever moved last is right.

A step has a name of its own here, because its number moves when a step comes before it. A phone that had no signal says
later where it is and how long ago it went there, by its own clock, so two clocks that differ do no harm.
"""

import hashlib
import json
import re
import time

from . import db

# What a phone or a page may say about a place, and what each is.
SAYS = {"step": str, "n": int, "of": int, "end": str, "computer": bool}

SENT = {}  # part id -> its place as it was last told to the pages
WAITING = set()  # the projects in which somebody is at the step for the code, and it isn't on yet


def ids(steps):
    """A name for each step that stays while others come and go before it. A wire is known by its number, because "mine is
    blue" changes its words, and the step for the code by what it is."""
    out, seen = [], {}
    for step in steps:
        name = next((key for key in ("code", "board", "arrived") if step.get(key)), None)
        name = name or (f"wire-{step['wire']}" if step.get("wire") is not None else re.sub(r"\W+", "-", step["heading"].lower()) if not step["heading"].isdigit() else hashlib.sha256(step["text"].encode()).hexdigest()[:12])
        seen[name] = seen.get(name, 0) + 1
        out.append(name if seen[name] == 1 else f"{name}-{seen[name]}")
    return out


def _now():
    return int(time.time() * 1000)


def _told(row):
    return {**json.loads(row["says"]), "moved": row["moved"], **({"coded": True} if row["coded"] else {})}


def _at_the_code(says):
    return bool(re.fullmatch(r"code(-\d+)?", says["step"]))


def begin(conn):
    """What a serve that has just started has to know."""
    WAITING.clear()
    WAITING.update(row["project_id"] for row in conn.execute("SELECT q.says, p.project_id FROM places q JOIN parts p ON p.id = q.part_id WHERE q.coded = 0") if _at_the_code(json.loads(row["says"])))


def _tell(conn, part_id, project_id):
    SENT[part_id] = now = of(conn, part_id)
    db.changed("place", part_id, project_id)
    return now


def of(conn, part_id):
    """{"step", "n", "of", "end", "computer", "moved", "coded"}, each where it says something, or None for a design nobody began.
    `n` is the number people read, which the first pages don't have. `end` is "first" or "last". `coded`: the code went on
    the board while somebody waited at that step."""
    row = conn.execute("SELECT * FROM places WHERE part_id = ?", (part_id,)).fetchone()
    return row and _told(row)


def carried(conn, part_id, steps):
    """The place among these steps. Alike pieces that were a step each can be one step after an update of nurb, and that says
    how many it `was`. Whoever was at one of those goes on there, by the number they had, and not at the start."""
    place, names = of(conn, part_id), ids(steps)
    counted = [(name, step) for name, step in zip(names, steps) if step["heading"].isdigit()]
    if not place or place["step"] in names or "n" not in place or place.get("of") == len(counted) or place.get("of") != sum(step.get("was", 1) for _, step in counted):
        return place
    left = place["n"]
    for name, step in counted:
        left -= step.get("was", 1)
        if left <= 0:
            return move(conn, part_id, {"step": name, "n": int(step["heading"]), "of": len(counted)})[0]


def begun(place):
    """Somebody is in the middle of it."""
    return bool(place) and "end" not in place


def move(conn, part_id, says, ago=0):
    """(the place now, whether it moved). Somebody who went there before the last move is told where that was instead."""
    then, was = _now() - max(0, ago), conn.execute("SELECT * FROM places WHERE part_id = ?", (part_id,)).fetchone()
    if was and (ago > 0 and then < was["moved"] or json.loads(was["says"]) == says):
        return _told(was), False
    if was is None and says.get("end") == "first":
        return None, False  # looking at the first page begins nothing
    moved = max(then, was["moved"] + 1) if was else then
    conn.execute(
        "INSERT INTO places (part_id, says, moved, coded) VALUES (?, ?, ?, 0) ON CONFLICT (part_id) DO UPDATE SET says = excluded.says, moved = excluded.moved, coded = 0",
        (part_id, json.dumps(says), moved),
    )
    project = conn.execute("SELECT project_id FROM parts WHERE id = ?", (part_id,)).fetchone()[0]
    (WAITING.add if _at_the_code(says) else WAITING.discard)(project)
    now = _tell(conn, part_id, project)
    if begun(was and _told(was)) != begun(now):
        db.changed("part", part_id, project)  # the library shows what somebody is building
    return now, True


def coded(conn, project_id):
    """The code runs on the board of this project. Whoever waits for that at the bench hears of it."""
    WAITING.discard(project_id)
    for row in conn.execute("SELECT q.* FROM places q JOIN parts p ON p.id = q.part_id WHERE p.project_id = ? AND q.coded = 0", (project_id,)).fetchall():
        if _at_the_code(json.loads(row["says"])):
            conn.execute("UPDATE places SET coded = 1, moved = moved + 1 WHERE part_id = ?", (row["part_id"],))
            _tell(conn, row["part_id"], project_id)


def on_it(board):
    """Whether what a board says means that this project's code is on it and needs nobody any more."""
    return bool(board) and board["state"] in ("running", "starting") and not any(board.get(key) for key in ("blocked", "ask", "last")) and not (board.get("connects") and board.get("online") != "yes")
