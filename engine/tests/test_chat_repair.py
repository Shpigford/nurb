"""Chats that nurb 1.34 to 1.43.1 split in two, and the ones that only look like it."""

import hashlib
import json

import pytest

from nurb import chat_repair, db

SLAB = "from nurb import *\n\n@part\ndef slab(width=20.0):\n    return Box(width, 20, 4)\n"
SET = 'from nurb import *\n\n@assembly\ndef clicker():\n    return use("badge"), use("star")\n'


@pytest.fixture
def conn(tmp_path):
    conn = db.connect(tmp_path / "nurb.db")
    yield conn
    conn.close()


def say(conn, project, role, content, part=None, scoped=False, agent="codex", **extra):
    payload = {"agent": agent, **extra, **({"scoped": True} if scoped else {})}
    return db.add_message(conn, project, role, content, payload, part=part)


def damaged(conn, whole=True):
    """What 1.43.1 left: the question went with its part, and the agent's later words did not."""
    project = db.create_project(conn, "New part")
    db.create_part(conn, project, "badge", SLAB.replace("slab", "badge"))
    say(conn, project, "user", "a clicker")
    say(conn, project, "assistant", "I'll sketch it.")
    db.create_part(conn, project, "star", SLAB.replace("slab", "star"))
    db.add_message(conn, project, "assistant", "Five points.", {"tool": "write_part_source", "summary": "x"}, part="star")
    if whole:
        db.create_part(conn, project, "clicker", SET)
    lost = [say(conn, project, "assistant", words, scoped=True) for words in ("Thicker now.", "Made both.")]
    db.add_message(conn, project, "event", None, {"tool": "look", "scoped": False})
    return project, lost


def rows(conn, table="messages"):
    return [tuple(row) for row in conn.execute(f"SELECT * FROM {table} ORDER BY 1")]


def everything(conn):
    return hashlib.sha256("\n".join(conn.iterdump()).encode()).hexdigest()


def filed(conn, ids):
    return [conn.execute("SELECT part FROM messages WHERE id = ?", (key,)).fetchone()[0] for key in ids]


def part_id(conn, project, name):
    return next(row["id"] for row in db.parts_of(conn, project) if row["name"] == name)


def test_a_reply_goes_back_to_its_question_and_can_be_put_back(conn):
    project, lost = damaged(conn)
    before, numbers = rows(conn), db.message_numbers(conn, project)
    others = {table: rows(conn, table) for table in ("projects", "parts", "part_revisions", "deleted", "changes", "syncing")}
    assert chat_repair.repair(conn) == 2
    assert filed(conn, lost) == ["badge", "badge"]
    assert db.message_numbers(conn, project) == numbers
    # Only those two rows, and only where they are filed and the mark. No stamp says a person worked here.
    was = {row[0]: row for row in before}
    changed = [row for row in rows(conn) if row != was[row[0]]]
    assert {row[0] for row in changed} == set(lost)
    names = [column[1] for column in conn.execute("PRAGMA table_info(messages)")]
    for row in changed:
        assert {names[i] for i, value in enumerate(row) if value != was[row[0]][i]} == {"part", "payload"}
    assert {table: rows(conn, table) for table in others} == others

    once = everything(conn)
    assert chat_repair.repair(conn) == 0
    assert everything(conn) == once

    assert chat_repair.undo(conn) == 2
    assert filed(conn, lost) == [None, None]
    assert chat_repair.repair(conn) == 0, "taken back stays taken back"
    assert [{**json.loads(row["payload"]), chat_repair.MARK: None} for row in conn.execute("SELECT payload FROM messages WHERE part IS NULL AND content IS NOT NULL")] == [
        {"agent": "codex", "scoped": True, chat_repair.MARK: None}] * 2


def test_the_old_session_is_offered_only_while_nothing_newer_was_said(conn):
    project, _ = damaged(conn)
    ids = {name: part_id(conn, project, name) for name in ("badge", "star", "clicker")}
    assert chat_repair.old_conversations(conn) == []
    chat_repair.repair(conn)
    lost = [{"project": project, "agent": "codex", "chat": ids["clicker"], "chats": sorted(ids.values())}]
    assert chat_repair.old_conversations(conn) == lost
    chat_repair.undo(conn)
    assert chat_repair.old_conversations(conn) == []
    assert chat_repair.old_conversations(conn, chat_repair.UNDONE) == lost


@pytest.mark.parametrize("part", ["clicker", "star", None])
def test_a_newer_question_keeps_the_newer_session(conn, part):
    project, lost = damaged(conn)
    say(conn, project, "user", "wider", part=part, scoped=True)
    assert chat_repair.repair(conn) == 2
    assert filed(conn, lost) == ["badge", "badge"]
    assert chat_repair.old_conversations(conn) == []


def test_a_question_about_another_part_takes_nothing_away(conn):
    project, _ = damaged(conn)
    db.create_part(conn, project, "stand", SLAB.replace("slab", "stand"))
    say(conn, project, "user", "a stand", part="stand", scoped=True)
    chat_repair.repair(conn)
    assert [lost["chat"] for lost in chat_repair.old_conversations(conn)] == [part_id(conn, project, "clicker")]


def test_names_changed_since_are_followed_and_a_deleted_part_is_left_alone(conn):
    project, lost = damaged(conn, whole=False)
    conn.execute("UPDATE projects SET name = 'Desk toys' WHERE id = ?", (project,))
    db.rename_part(conn, part_id(conn, project, "badge"), "shield")
    assert chat_repair.repair(conn) == 2
    assert filed(conn, lost) == ["shield", "shield"]

    other, lost = damaged(conn)
    conn.execute("DELETE FROM parts WHERE id = ?", (part_id(conn, other, "badge"),))
    before = everything(conn)
    assert chat_repair.repair(conn) == 0
    assert everything(conn) == before and filed(conn, lost) == [None, None]


def test_what_is_not_sure_is_left_alone(conn):
    # A question to the project, answered there, after a chat that was never split.
    plain = db.create_project(conn, "Shelf", folder=True)
    db.create_part(conn, plain, "slab", SLAB)
    say(conn, plain, "user", "from before chats were apart", part="slab")
    say(conn, plain, "user", "same color everywhere", scoped=True)
    say(conn, plain, "assistant", "Done.", scoped=True)
    # A different agent than the one that was asked, and nurb's own unsigned line.
    project, _ = damaged(conn)
    conn.execute("UPDATE messages SET payload = json_set(payload, '$.agent', 'claude') WHERE role = 'user' AND project_id = ?", (project,))
    db.add_message(conn, plain, "assistant", "Saved shared settings.", {"scoped": True})
    # Two messages in one place, after two computers merged.
    merged, _ = damaged(conn)
    conn.execute("UPDATE messages SET sequence_number = 5 WHERE project_id = ? AND sequence_number > 5", (merged,))
    # An assembly that took in a part of a project: its replies were never misplaced.
    taken = db.create_project(conn, "Toy", folder=True)
    db.create_part(conn, taken, "badge", SLAB.replace("slab", "badge"))
    say(conn, taken, "user", "with a star", part="badge", scoped=True)
    db.create_part(conn, taken, "clicker", SET)
    say(conn, taken, "assistant", "Made it.", part="badge", scoped=True)
    before = everything(conn)
    assert chat_repair.repair(conn) == 0
    assert everything(conn) == before
    assert chat_repair.old_conversations(conn) == []


def test_a_healthy_library_is_not_written_to(tmp_path):
    path = tmp_path / "nurb.db"
    conn = db.connect(path)
    alone = db.create_project(conn, "New part")
    db.create_part(conn, alone, "slab", SLAB)
    say(conn, alone, "user", "a slab")
    say(conn, alone, "assistant", "Made it.")
    conn.execute("PRAGMA wal_checkpoint(TRUNCATE)")
    before = path.read_bytes()
    assert chat_repair.repair(conn) == 0
    assert chat_repair.old_conversations(conn) == []
    assert path.read_bytes() == before
    assert (tmp_path / "nurb.db-wal").stat().st_size == 0
    conn.close()
