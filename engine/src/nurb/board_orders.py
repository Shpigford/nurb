"""Which circuit boards somebody has a file of, and which one they ordered: "board 1", "board 2".

A board can't be changed any more once it is on its way, and the design can. So each file that is saved has a number, which is
printed on the board, stands in the name of the file and in the design's history. Whether two boards are the same is said by
their finished files without the name on them: a new title or a change to the box gives no new board.
"""

import hashlib

from . import board_files, db, own_board


def mark(record):
    return hashlib.sha256(board_files.packed(board_files.write(own_board.made(record), "", 0))).hexdigest()[:32]


def _all(conn, part_id):
    return conn.execute("SELECT * FROM own_boards WHERE part_id = ? ORDER BY number, saved_at", (part_id,)).fetchall()


def state(conn, part_id, record):
    """Where somebody is with the board of this design:

    number: the one it has, or gets with the next file.
    saved: whether there is a file of exactly this board.
    before: the newest other one there is a file of, when this one has none yet. `ordered` when it is on its way.
    ordered: the company this very board was ordered at, or None.
    """
    rows, mine = _all(conn, part_id), mark(record)
    here = next((row for row in rows if row["mark"] == mine), None)
    ordered = [row for row in rows if row["ordered_at"]]
    before = None if here or not rows else max(ordered or rows, key=lambda row: row["ordered_at"] or row["saved_at"])
    return {
        "number": here["number"] if here else max((row["number"] for row in rows), default=0) + 1, "mark": mine, "saved": here is not None,
        "before": before and {"id": before["id"], "number": before["number"], "ordered": bool(before["ordered_at"])}, "ordered": here["maker"] if here and here["ordered_at"] else None,
    }


def save(conn, part_id, revision_id, record, project):
    """(the name of the ZIP, the ZIP). Raises what `board_files.saved` raises, and then nothing is kept."""
    now = state(conn, part_id, record)
    data = board_files.saved(record, project, now["number"])
    # Made of the part and the board, so two computers that both save this one have one row.
    conn.execute(
        "INSERT INTO own_boards (id, part_id, number, mark, revision_id, file, name, saved_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
        " ON CONFLICT (id) DO UPDATE SET file = excluded.file, name = excluded.name, saved_at = excluded.saved_at",
        (f"{part_id}-{now['mark']}", part_id, now["number"], now["mark"], revision_id, data, name := board_files.called(project, now["number"]), db.now()),
    )
    return name, data


def ordered(conn, part_id, number, maker):
    """This one is on its way. LookupError without a file of it."""
    done = conn.execute("UPDATE own_boards SET ordered_at = ?, maker = ? WHERE part_id = ? AND number = ?", (db.now(), maker, part_id, number))
    if not done.rowcount:
        raise LookupError(f"there is no file of board {number}")


def by_revision(conn, part_id):
    """{revision: "Board 1, ordered"} for the rows of History."""
    return {row["revision_id"]: f"Board {row['number']}" + (", ordered" if row["ordered_at"] else "") for row in _all(conn, part_id)}
