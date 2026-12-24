"""Chats that nurb 1.34 to 1.43.1 split in two, put back together.

The agent's second part turned a part on its own into a project while the turn went on
without a chat id. What the agent said after that was filed in the project's chat, and the
app kept its session under the id from before, so the part's chat had neither the answer
nor the memory. Both are still there.

A reply moves only when there is one place it can belong, and it carries a mark that says
so. The mark is the record to undo it by, and what makes a second run find nothing. No
library without such a reply is written to.
"""

import json
import sys

from . import db, shared

MARK = "moved_from_project_chat"
UNDONE = "undone"


def _payload(row):
    """The row's payload, or None when writing it back would change more than the mark."""
    try:
        payload = json.loads(row["payload"])
    except (TypeError, ValueError):
        return None
    return payload if isinstance(payload, dict) and json.dumps(payload) == row["payload"] else None


def _projects(conn, mark=None):
    return [
        row[0]
        for row in conn.execute(
            "SELECT DISTINCT m.project_id FROM messages m JOIN projects p ON p.id = m.project_id AND p.folder = 1"
            f" WHERE m.role = 'assistant' AND json_valid(m.payload) AND json_extract(m.payload, '$.{MARK}') IS"
            + (" ?" if mark else " NULL AND m.part IS NULL AND json_extract(m.payload, '$.scoped') = 1"),
            (mark,) if mark else (),
        ).fetchall()
    ]


def _turns(conn, project_id):
    """The project's messages as [question, [what came after it]], without the library's copies."""
    turns = [[None, []]]
    for row in conn.execute(
        "SELECT * FROM messages WHERE project_id = ? ORDER BY sequence_number, created_at", (project_id,)
    ):
        payload = _payload(row)
        if payload and payload.get("from_library"):
            continue
        if row["role"] == "user":
            turns.append([(row, payload), []])
        else:
            turns[-1][1].append((row, payload))
    return turns


def misplaced(conn, project_id):
    """[(row, payload, the part it belongs to)] for the replies that are sure to be in the wrong chat."""
    parts = {row["name"] for row in db.parts_of(conn, project_id) if row["kind"] == "part"}
    for asked, answers in _turns(conn, project_id):
        if asked is None:
            continue
        question, sent = asked
        # In a project every question says so. Only the one that made it a project does not,
        # and nothing said in the project can come before that one.
        if sent is None or sent.get("scoped"):
            return []
        found = [
            (row, payload, question["part"])
            for row, payload in answers
            if row["role"] == "assistant" and row["part"] is None and row["content"]
            and payload and payload.get("scoped") and not payload.get("tool") and MARK not in payload
            and payload.get("agent") and payload["agent"] == sent.get("agent")
        ]
        if found:
            # Two computers that merged can hold two messages at one place, and then who answered whom is a guess.
            at = [question["sequence_number"], *(row["sequence_number"] for row, _ in answers)]
            return found if question["part"] in parts and len(set(at)) == len(at) else []
    return []


def _write(conn, rows):
    """[(id, part, payload)], without the stamps a person's own edit gets: no project counts as worked on, and none
    that another computer deleted comes back. Each computer repairs its own copy."""
    conn.execute("INSERT INTO syncing VALUES (?)", (db.now(),))
    for key, part, payload in rows:
        conn.execute("UPDATE messages SET part = ?, payload = ? WHERE id = ?", (part, json.dumps(payload), key))
    conn.execute("DELETE FROM syncing")


def repair(conn):
    """Move every misplaced reply to its question's part. Returns how many moved."""
    if not _projects(conn):
        return 0
    with db.transaction(conn):
        found = [reply for project_id in _projects(conn) for reply in misplaced(conn, project_id)]
        if found:
            _write(conn, [(row["id"], part, {**payload, MARK: True}) for row, payload, part in found])
    return len(found)


def undo(conn):
    """Put every moved reply back, marked so the next start leaves it there. Returns how many."""
    with db.transaction(conn):
        moved = [
            (row, payload)
            for row in conn.execute(
                f"SELECT * FROM messages WHERE json_valid(payload) AND json_extract(payload, '$.{MARK}') IS 1"
            ).fetchall()
            if (payload := _payload(row))
        ]
        if moved:
            _write(conn, [(row["id"], None, {**payload, MARK: UNDONE}) for row, payload in moved])
    return len(moved)


def old_conversations(conn, mark=True):
    """The chats whose agent lost its session to this, for the app that keeps the sessions:
    [{project, agent, chat, chats}], where `chats` are all the ids it was ever filed under.
    Not once the person has written there again, or in the project's own chat, since either
    may have a newer conversation. With `UNDONE`, the ones whose repair was taken back."""
    lost = []
    for project_id in _projects(conn, mark):
        parts = {row["name"]: row for row in db.parts_of(conn, project_id) if row["kind"] == "part"}
        owner = shared.owners({name: row["source"] for name, row in parts.items() if not row["archived"]})
        turns = _turns(conn, project_id)
        for at, (asked, answers) in enumerate(turns):
            moved = [payload for _, payload in answers if payload and payload.get(MARK) == mark]
            if not asked or not moved or asked[0]["part"] not in parts:
                continue
            whole = owner.get(asked[0]["part"], asked[0]["part"])
            chats = {name for name in parts if owner.get(name, name) == whole}
            later = {question[0]["part"] for question, _ in turns[at + 1:]}
            if None not in later and not later & chats:
                lost.append({"project": project_id, "agent": moved[0]["agent"], "chat": parts[whole]["id"],
                             "chats": sorted(parts[name]["id"] for name in chats)})
    return lost


if __name__ == "__main__":
    if sys.argv[1:] != ["undo"]:
        sys.exit("usage: python -m nurb.chat_repair undo  (with nurb closed)")
    print(f"{undo(db.connect())} replies put back in their project's chat")
