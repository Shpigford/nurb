"""A changed measurement: every part that reads it is built again, one line says so, and Undo brings it all back."""

import contextlib
import json

import pytest

from nurb import db, engine_run, follow, found, mcp_server

READS = "from nurb import *\n@part\ndef {}():\n    return Box(measured('pitch') * {}, 10, 10)\n"


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    monkeypatch.setattr(engine_run, "_REBUILD", [])
    with contextlib.closing(db.connect()) as conn:
        yield conn


def lines(conn, project):
    rows = conn.execute("SELECT * FROM messages WHERE project_id = ? ORDER BY sequence_number", (project,)).fetchall()
    return [(row, follow.told(conn, row, said)) for row in rows if (said := json.loads(row["payload"] or "{}")).get("type") == follow.KIND]


def test_all_parts_follow_and_come_back(conn):
    project = db.create_project(conn, "Wall", folder=True)
    say = lambda value: mcp_server.record_measurement(conn, {"project_id": project, "name": "pitch", "value_mm": value, "how": "calipers", "provisional": False}, "")  # noqa: E731
    say(20)
    ids = {name: db.create_part(conn, project, name, READS.format(name, n)) for n, name in enumerate(("holder_pliers", "shelf"), 1)}
    ids["other"] = db.create_part(conn, project, "other", "from nurb import *\n@part\ndef other():\n    return Box(5, 5, 5)\n")
    first = {name: engine_run.run_build(conn, id_)[0] for name, id_ in ids.items()}
    assert not lines(conn, project), "a first value changes nothing"

    say(25)
    engine_run.want_warm(ids["shelf"])
    (row, told), = lines(conn, project)
    assert (told["from"], told["to"], told["count"], told["done"], told["undo"]) == (20, 25, 2, 0, True)
    order = []
    while part := engine_run.take_rebuild():
        order.append(part)
        engine_run.run_build(conn, part)
    assert order == [ids["shelf"], ids["holder_pliers"]], "the open one first, and not the one that doesn't read it"
    size = lambda name: json.loads(db.latest_run(conn, ids[name])["stats"])["bbox"][0]  # noqa: E731
    assert (size("shelf"), size("holder_pliers")) == (50, 25)
    (_, told), = lines(conn, project)
    assert (told["done"], told["seconds"], told["problems"]) == (2, 0, [])

    follow.undo(conn, project, row["id"])
    with pytest.raises(ValueError, match="changed again"):
        follow.undo(conn, project, row["id"])
    before = engine_run._build_project
    engine_run._build_project = None  # what was built at that value is there already
    try:
        while part := engine_run.take_rebuild():
            engine_run.run_build(conn, part)
    finally:
        engine_run._build_project = before
    assert (size("shelf"), size("holder_pliers")) == (40, 20) and first["other"] == db.latest_run(conn, ids["other"])["id"]
    (_, told), = lines(conn, project)
    assert told["undone"] and not told["undo"]


def test_a_part_that_no_longer_builds_is_named(conn):
    project = db.create_project(conn, "Wall", folder=True)
    db.set_measurement(conn, project, "pitch", 20, "calipers")
    part = db.create_part(conn, project, "holder_pliers", "from nurb import *\n@part\ndef holder_pliers():\n    if measured('pitch') > 22:\n        raise ValueError('too wide')\n    return Box(9, 9, 9)\n")
    engine_run.run_build(conn, part)
    mcp_server.record_measurement(conn, {"project_id": project, "name": "pitch", "value_mm": 25, "how": "calipers", "provisional": False}, "")
    engine_run.run_build(conn, engine_run.take_rebuild())
    (_, told), = lines(conn, project)
    assert len(told["problems"]) == 1


def test_a_first_size_needs_no_line(conn):
    project = db.create_project(conn, "Wall", folder=True)
    part = db.create_part(conn, project, "shelf", READS.format("shelf", 1))
    engine_run.run_build(conn, part)
    mcp_server.record_measurement(conn, {"project_id": project, "name": "pitch", "value_mm": 25, "how": "calipers", "provisional": False}, "")
    assert engine_run.take_rebuild() == part and not lines(conn, project), "it failed without the size, so it is built now"


def test_the_line_is_not_in_the_chat_of_a_part_that_is_gone(conn):
    project = db.create_project(conn, "Wall", folder=True)
    db.set_measurement(conn, project, "pitch", 20, "calipers")
    engine_run.run_build(conn, db.create_part(conn, project, "shelf", READS.format("shelf", 1)))
    for value, asked_in in ((21, "shelf"), (22, "new_part_123456")):
        db.add_message(conn, project, "user", "It's wider", {"scoped": True}, part=asked_in)
        mcp_server.record_measurement(conn, {"project_id": project, "name": "pitch", "value_mm": value, "how": "calipers", "provisional": False}, "")
    assert [row["part"] for row, _ in lines(conn, project)] == ["shelf", None]


def test_the_answers_on_cards_have_the_same_line(conn):
    project = db.create_project(conn, "Wall", folder=True)
    for name in ("pitch", "width", "lip"):
        db.set_measurement(conn, project, name, 20, "a guess", provisional=True)
    part = db.create_part(conn, project, "shelf", "from nurb import *\n@part\ndef shelf():\n    return Box(measured('pitch'), measured('width'), measured('lip'))\n")
    engine_run.run_build(conn, part)
    changes = lambda: [(told["name"], told["from"], told["to"], told["count"], told["undo"]) for _, told in lines(conn, project)]

    size = {"name": "width", "label": "Width", "measure": "Across", "found": [{"value_mm": 34, "from": "maker", "link": "https://maker.example/a", "quote": "34 mm"}]}
    product = found.kept({"name": "Digital calipers", "about": "", "link": "https://maker.example/a", "from": "maker", "sizes": [size]})
    card = mcp_server._record(conn, project, "ask_found", "", "", {"type": "found", "state": "open", "picked": 0, "products": [product]})
    cards = [mcp_server._record(conn, project, "ask_measurement", None, "", {"type": "ask", "ask": {"name": name, "measure": "Across", "why": "", "unit": "mm", "guess_mm": 20, "state": "open"}}) for name in ("pitch", "lip")]
    conn.execute("UPDATE messages SET part = 'shelf' WHERE project_id = ?", (project,))
    db.add_message(conn, project, "user", "Another one", {"scoped": True}, part="lid")
    found.answer(conn, project, card, "a", 0)
    assert changes() == [("width", 20, 34, 1, True)] and engine_run.take_rebuild() == part

    mcp_server.answer_ask(conn, project, cards[0], "b", "25", "mm", "calipers")
    assert len(changes()) == 1 and not engine_run.take_rebuild(), "the last card starts it"
    mcp_server.answer_ask(conn, project, cards[1], "c")  # the guess stays what it was
    assert changes()[1:] == [("pitch", 20, 25, 1, True)] and engine_run.take_rebuild() == part

    assert {row["part"] for row, _ in lines(conn, project)} == {"shelf"}, "in the chat with the card, not in the one that asked last"

    follow.undo(conn, project, lines(conn, project)[1][0]["id"])
    now = {row["name"]: (row["value"], row["provisional"]) for row in db.measurements_of(conn, project)}
    assert now == {"pitch": (20, 1), "width": (34, 0), "lip": (20, 1)}


def test_a_shared_file_has_the_same_line(conn):
    project = db.create_project(conn, "Wall", folder=True)
    db.create_part(conn, project, "system", "PITCH = 20.0\n", kind="module")
    part = db.create_part(conn, project, "shelf", "from nurb import *\nfrom system import PITCH\n@part\ndef shelf():\n    return Box(PITCH, 10, 10)\n")
    engine_run.run_build(conn, part)
    mcp_server.write_shared_source(conn, {"project_id": project, "name": "system", "source": "PITCH = 25.0\n"}, "")
    row = conn.execute("SELECT * FROM messages WHERE json_extract(payload, '$.shared_revisions') IS NOT NULL").fetchone()
    told = follow.told(conn, row, json.loads(row["payload"]))
    assert (told["count"], told["done"], told["undo"]) == (1, 1, True)
    follow.undo(conn, project, row["id"])
    assert not follow.told(conn, row, json.loads(row["payload"]))["undo"]
    assert json.loads(db.latest_run(conn, part)["stats"])["bbox"][0] == 20
