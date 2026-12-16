"""The agent can look up decisions without importing another conversation into its own."""

import json

import pytest

from nurb import db, mcp_server


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect(tmp_path / "x.db")
    yield conn
    conn.close()


def call(conn, project, **args):
    return mcp_server.dispatch(conn, "read_project_chat", {"project_id": project, **args}, "http://localhost")


def read(conn, project, **args):
    result = call(conn, project, **args)
    assert not result.is_error, result.content[0].text
    return json.loads(result.content[0].text)


def test_lookup_respects_project_and_assembly_ownership(conn):
    project = db.create_project(conn, "bracket", folder=True)
    other = db.create_project(conn, "other", folder=True)
    db.create_part(conn, other, "pin", "")
    db.add_message(conn, other, "user", "private", {}, part="pin")
    db.add_message(conn, db.LIBRARY_CHAT, "user", "private", {})
    db.create_part(conn, project, "pin", "")
    db.create_part(conn, project, "hinge", 'use("pin")')
    db.create_part(conn, project, "door", 'use("hinge")')
    db.create_part(conn, project, "lock", "")
    db.add_message(conn, project, "user", "Original brief", {})
    db.add_message(conn, project, "user", "", {"files": ["private"]}, part="pin")
    db.add_message(conn, project, "user", "Clear the rail", {"files": ["private"]}, part="pin")
    db.add_message(conn, project, "assistant", "private", {"tool": "run_build"}, part="door")
    db.add_message(conn, project, "assistant", "Moved it up", {"scoped": True}, part="door")
    db.add_message(conn, project, "user", "Key size?", {"scoped": True}, part="lock")
    db.add_message(conn, project, "user", "Why so high?", {"scoped": True})

    for part in ("door", "hinge", "pin"):
        assert read(conn, project, part_name=part)["messages"] == [
            {"number": 3, "role": "user", "chat": "door", "content": "Clear the rail"},
            {"number": 5, "role": "assistant", "chat": "door", "content": "Moved it up"},
        ]
    result = read(conn, project)
    assert [m["chat"] for m in result["messages"]] == ["Earlier chats", "door", "door", "lock", "Project chat"]
    assert "private" not in json.dumps(result)
    assert call(conn, db.LIBRARY_CHAT).is_error
    assert call(conn, db.create_project(conn, "single")).is_error
    assert call(conn, other, part_name="door").is_error


def test_pages_keep_message_numbers_and_find_literal_text_inside_long_replies(conn):
    project = db.create_project(conn, "case", folder=True)
    db.create_part(conn, project, "lid", "")
    for _ in range(21):
        db.add_message(conn, project, "user", "0.3 mm", {}, part="lid")
    db.add_message(conn, project, "assistant", "0x3 mm", {}, part="lid")
    db.add_message(conn, project, "assistant", "a" * 3000 + "0.3 MM for fit" + "b" * 3000, {}, part="lid")
    filters = {"query": "0.3 mm", "part_name": "lid"}
    page = read(conn, project, **filters)
    assert [m["number"] for m in page["messages"]] == [*range(3, 22), 23]
    excerpt = page["messages"][-1]["content"]
    assert "0.3 MM for fit" in excerpt and len(excerpt) < 1700
    db.add_message(conn, project, "user", "0.3 mm", {}, part="lid")
    older = read(conn, project, before_message=page["next_before_message"], **filters)
    assert [m["number"] for m in older["messages"]] == [1, 2]
    assert "next_before_message" not in older
    assert read(conn, project, query="no match") == {"messages": []}
