"""What was said in the library chat about a part, kept with the part.

A part started in the library has its own chat, and that chat would open empty: the
request and the answer were said somewhere else. So each library turn that makes or
changes a part is copied into that part's chat, as it is said. A copy's id is made from
the row it copies, so nothing is ever copied twice.
"""

import json
import uuid

from . import db

# The calls that make a library turn about a part.
TOOLS = ("create_project", "sketch_part", "show_things_needed", "write_part_source", "edit_part_source")


def _payload(row):
    return json.loads(row["payload"] or "{}") or {}


def _asked(conn):
    """What the person last said in the library, which is the turn that is running."""
    return conn.execute(
        "SELECT * FROM messages WHERE project_id = ? AND role = 'user' ORDER BY sequence_number DESC LIMIT 1",
        (db.LIBRARY_CHAT,),
    ).fetchone()


def _id(*names):
    return uuid.uuid5(uuid.NAMESPACE_URL, ":".join(("nurb:library", *names))).hex


def _row(conn, message_id):
    return conn.execute("SELECT * FROM messages WHERE id = ?", (message_id,)).fetchone()


def _copy(conn, asked, request_id, project_id, part, at=None):
    """Everything said since `asked`, less what this chat already has."""
    for row in conn.execute(
        "SELECT * FROM messages WHERE project_id = ? AND sequence_number >= ? AND role IN ('user', 'assistant')"
        " AND content IS NOT NULL ORDER BY sequence_number",
        (db.LIBRARY_CHAT, asked["sequence_number"]),
    ).fetchall():
        copy = request_id if row["id"] == asked["id"] else _id(row["id"], request_id)
        if _row(conn, copy):
            continue
        said = {key: value for key, value in _payload(row).items() if key != "kept_in"}
        if part:
            # In a project a turn names its chat, or it reads as the project's own.
            said["scoped"] = True
        db.add_message(conn, project_id, row["role"], row["content"], {**said, "from_library": row["id"]},
                       part=part, message_id=copy, at=at)


def keep(conn, project_id, part_name=None, at=None):
    """The running library turn is about this part, so its chat gets what was said. `at` is
    when the call began, for a part that call made: its request comes before its first version.
    A new part's own container has a draft from then on, the way it has when the person
    describes the part in it."""
    asked, project = _asked(conn), db.get_project(conn, project_id)
    if asked is None or project is None:
        return
    part = None
    if project["folder"]:
        part = conn.execute(
            "SELECT id, name FROM parts WHERE project_id = ? AND name = ? AND kind = 'part'", (project_id, part_name)
        ).fetchone()
        if part is None:
            return
    elif part_name:
        # A second part is on its way in, and until it lands this chat is the first one's.
        written = [row["name"] for row in conn.execute(
            "SELECT name FROM parts WHERE project_id = ? AND kind = 'part' AND current_revision_id IS NOT NULL",
            (project_id,),
        )]
        if written and part_name not in written:
            return
    name = part["name"] if part else None
    said = _payload(asked)
    kept = said.get("kept_in") or []
    # A second part turns the container into a folder and gives its chat a name, so what
    # was kept is found by where it is now.
    if any((row := _row(conn, key)) and (row["project_id"], row["part"]) == (project_id, name) for key in kept):
        return
    request_id = _id(asked["id"], project_id, part["id"] if part else "")
    with db.transaction(conn):
        if not project["folder"] and not conn.execute(
            "SELECT 1 FROM parts WHERE project_id = ? AND kind = 'part'", (project_id,)
        ).fetchone():
            db.create_draft_part(conn, project_id, db.draft_title(asked["content"]))
        _copy(conn, asked, request_id, project_id, name, at)
        conn.execute(
            "UPDATE messages SET payload = ? WHERE id = ?",
            (json.dumps({**said, "kept_in": [*kept, request_id]}), asked["id"]),
        )


def follow(conn):
    """The library's agent said something more, so the parts this turn is about get it too."""
    asked = _asked(conn)
    for request_id in (_payload(asked).get("kept_in") or []) if asked else []:
        if row := _row(conn, request_id):
            _copy(conn, asked, request_id, row["project_id"], row["part"])


def told(conn, project_id, part, before):
    """What the agent of this chat should hear about the library, or None when the library
    never spoke of it: `said` is what was added since the person last wrote here, which this
    agent did not see, and `turn` the library's newest message about it, which its agent may
    still be on."""
    rows = conn.execute(
        "SELECT role, content, payload FROM messages WHERE project_id = ? AND part IS ? AND sequence_number < ?"
        " AND role IN ('user', 'assistant') AND content IS NOT NULL ORDER BY sequence_number DESC",
        (project_id, part, before),
    )
    said, turn, unheard = [], None, True
    for row in rows:
        source = _payload(row).get("from_library")
        if source is None:
            unheard = unheard and row["role"] != "user"
        else:
            if unheard and len(said) < 40:
                said.append({"role": row["role"], "content": row["content"][:2000]})
            if row["role"] == "user" and turn is None:
                turn = source
        if turn and not unheard:
            break
    # The walk goes back in time, so the first request it meets is the newest.
    return {"turn": turn, "said": said[::-1]} if turn else None
