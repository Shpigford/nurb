"""What tools and materials a person has: asked once, kept privately, and never read by a build."""

import json
import sys
import threading

import pytest
from starlette.applications import Starlette
from starlette.testclient import TestClient

from nurb import db, engine_run, mcp_server, owned, serve, share

CLIP = """from nurb import *


@part
def clip(width=20.0):
    return Box(width, 10, 10)
"""


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    conn = db.connect(check_same_thread=False)
    yield conn
    conn.close()


@pytest.fixture
def project(conn):
    return db.create_project(conn, "Stool")


def call(conn, tool, **args):
    result = mcp_server.dispatch(conn, tool, args, "")
    assert not result.is_error, result.content[0].text
    return json.loads(result.content[0].text)


def cards(conn, project):
    rows = conn.execute("SELECT id, payload FROM messages WHERE project_id = ? ORDER BY sequence_number", (project,)).fetchall()
    said = [(row["id"], json.loads(row["payload"] or "null") or {}) for row in rows]
    return [(card, payload["state"]) for card, payload in said if payload.get("type") == "tools"]


@pytest.mark.parametrize("text, tidy, mm", [
    ("1/8 in", "1/8 in", [3.175]),
    ('31-1/2"', "31-1/2 in", [800.1]),
    ("0,703 in", "0.703 in", [17.856]),
    ("18MM", "18 mm", [18]),
    ("4 x 8 ft", "4 × 8 ft", [1219.2, 2438.4]),
    ("4' x 96 in", "4 ft × 96 in", [1219.2, 2438.4]),
    ("300×500 mm", "300 × 500 mm", [300, 500]),
])
def test_a_size_reads_the_way_people_write_it(text, tidy, mm):
    assert owned.sizes(text) == (tidy, mm)
    assert owned.sizes(tidy) == (tidy, mm)


@pytest.mark.parametrize("text", ["24", "wide", "0 mm", "1/0 in", "1 x 2 x 3 in", "9000 ft", "in", "1.2.3 mm"])
def test_a_size_nurb_cannot_read_is_refused(text):
    with pytest.raises(ValueError):
        owned.sizes(text)


def test_the_card_shows_once_and_the_next_project_gets_the_answer(conn, project):
    assert call(conn, "ask_tools", project_id=project, they_said="")["asked"]
    assert call(conn, "ask_tools", project_id=project, they_said="")["asked"], "still waiting for the same card"
    [(card, state)] = cards(conn, project)
    assert state == "open"
    said = mcp_server.answer_tools(conn, project, card, "a1", ["Drill"], "router, my printer and band saw")
    assert said["say"] == "Besides my printer, I can use: Drill, Router, Band saw."
    assert mcp_server.answer_tools(conn, project, card, "a1", ["Drill"]) == said, "a lost reply can be repeated"
    with pytest.raises(LookupError):
        mcp_server.answer_tools(conn, project, card, "a2", ["Jigsaw"])
    later = db.create_project(conn, "Shelf")
    assert [row["name"] for row in call(conn, "ask_tools", project_id=later, they_said="")["tools"]] == ["Drill", "Router", "Band saw"]
    assert not cards(conn, later)


@pytest.mark.parametrize("skip, says", [(True, "I skipped the question about my tools."), (False, "I only have a 3D printer.")])
def test_nobody_is_asked_twice_whatever_they_said(conn, project, skip, says):
    call(conn, "ask_tools", project_id=project, they_said="")
    [(card, _)] = cards(conn, project)
    assert mcp_server.answer_tools(conn, project, card, "a1", skip=skip)["say"] == says
    again = call(conn, "ask_tools", project_id=db.create_project(conn, "Shelf"), they_said="")
    assert again["tools"] == [] and "Do not ask again" in again["note"]


def test_somebody_who_already_said_it_gets_no_card(conn, project):
    result = mcp_server.dispatch(conn, "ask_tools", {"project_id": project, "they_said": "I only have a printer"}, "")
    assert result.is_error and "save_tools" in result.content[0].text
    assert not cards(conn, project) and not owned.read()["asked"]
    call(conn, "save_tools", project_id=project, tools=[{"name": "Drill"}])
    assert call(conn, "ask_tools", project_id=project, they_said="I have a drill")["tools"] == [{"name": "Drill"}]


def test_a_material_alone_still_leaves_the_question_about_tools(conn, project):
    saved = call(conn, "save_tools", project_id=project, materials=[{"name": "3/4 in plywood"}])
    assert "call ask_tools now" in saved["note"]
    assert call(conn, "ask_tools", project_id=project, they_said="")["asked"] and len(cards(conn, project)) == 1


def test_other_words_instead_of_an_answer_let_the_agent_go_on(conn, project):
    call(conn, "ask_tools", project_id=project, they_said="")
    db.add_message(conn, project, "user", "Whatever you think is best", None)
    assert "Do not ask again" in call(conn, "ask_tools", project_id=project, they_said="Whatever you think is best")["note"]
    assert [state for _, state in cards(conn, project)] == ["dropped"]


def test_one_kind_of_card_at_a_time(conn, project):
    size = {"project_id": project, "name": "rail_width", "measure": "Across it.", "why": "It slides on.", "unit": "mm", "guess_mm": 25}
    call(conn, "ask_measurement", **size)
    assert mcp_server.dispatch(conn, "ask_tools", {"project_id": project, "they_said": ""}, "").is_error
    assert not owned.read()["asked"], "nobody saw a card yet"
    mcp_server.answer_ask(conn, project, mcp_server._asks(conn, project)[0][0], "a1")
    call(conn, "ask_tools", project_id=project, they_said="")
    assert mcp_server.dispatch(conn, "ask_measurement", {**size, "name": "lip"}, "").is_error


def test_nothing_else_is_not_a_tool(conn, project):
    call(conn, "ask_tools", project_id=project, they_said="")
    assert mcp_server.answer_tools(conn, project, cards(conn, project)[0][0], "a1", ["Drill"], "Nothing else")["say"].endswith("use: Drill.")


def test_words_in_the_chat_answer_the_card_too(conn, project):
    call(conn, "ask_tools", project_id=project, they_said="")
    call(conn, "save_tools", project_id=project)
    assert [state for _, state in cards(conn, project)] == ["dropped"]
    assert owned.read()["asked"] and not owned.read()["tools"]


def test_the_card_goes_when_the_person_said_something_and_the_part_was_written(conn, project):
    call(conn, "ask_tools", project_id=project, they_said="")
    call(conn, "write_part_source", project_id=project, part_name="clip", source=CLIP)
    assert [state for _, state in cards(conn, project)] == ["open"]
    db.add_message(conn, project, "user", "Just print it", None)
    call(conn, "write_part_source", project_id=project, part_name="clip", source=CLIP + "\n")
    assert [state for _, state in cards(conn, project)] == ["dropped"]


def test_what_is_said_later_adds_to_the_list(conn, project):
    call(conn, "save_tools", project_id=project, tools=[{"name": "table saw", "blade": "1/8 in"}], materials=[{"name": "3/4 in plywood", "sheet": "4x8 ft"}])
    said = call(conn, "save_tools", project_id=project, tools=[{"name": "Table Saw", "takes": "24 in"}, {"name": "Jigsaw"}], materials=[{"name": "3/4 in Plywood", "thickness": "0.703 in"}])
    assert said["tools"] == [{"name": "Table saw", "blade": "1/8 in", "takes": "24 in", "blade_mm": 3.175, "takes_mm": 609.6}, {"name": "Jigsaw"}]
    [sheet] = said["materials"]
    assert (sheet["thickness_mm"], sheet["sheet_mm"]) == (17.856, [1219.2, 2438.4]) and sheet["measured"]
    assert [row["name"] for row in call(conn, "save_tools", project_id=project, remove=["table saw"])["tools"]] == ["Jigsaw"]


def test_a_bad_row_saves_nothing(conn, project):
    for bad in ({"name": "Table saw", "blade": "10 in"}, {"name": "3D printer"}, {"name": " "}, {"name": "Saw", "takes": "big"}):
        result = mcp_server.dispatch(conn, "save_tools", {"project_id": project, "tools": [{"name": "Drill"}, bad]}, "")
        assert result.is_error
    assert owned.read() == {"tools": [], "materials": [], "asked": False, "units": None}


@pytest.mark.parametrize("text", ["{ not json", "[]", '{"tools": [{"name": "Saw", "blade": "wide"}]}'])
def test_a_damaged_list_is_not_written_over_and_asks_nobody(conn, project, text):
    file = owned._file()
    file.parent.mkdir(parents=True, exist_ok=True)
    file.write_text(text)
    assert call(conn, "ask_tools", project_id=project, they_said="")["tools"] == [] and not cards(conn, project)
    assert mcp_server.dispatch(conn, "save_tools", {"project_id": project, "tools": [{"name": "Drill"}]}, "").is_error
    assert file.read_text() == text


def test_settings_changes_one_row(conn, project):
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    with TestClient(Starlette(routes=routes)) as page:
        def send(**body):
            return page.post("/api/tools", json=body)

        assert [tool["name"] for tool in page.get("/api/tools").json()["common"]][:2] == ["Drill", "Hand saw"]
        send(kind="tools", row={"name": "Table saw", "blade": "1/8 in"})
        assert send(kind="tools", row={"name": "table saw"}).status_code == 400
        assert send(kind="tools", name="Table saw", row={"name": "Big saw", "blade": "", "takes": "24 in"}).json()["tools"] == [{"name": "Big saw", "takes": "24 in"}]
        assert send(kind="tools", name="Big saw", row=None).json()["tools"] == []
        assert send(kind="tools", name="Big saw", row=None).status_code == 400
        assert send(kind="nails", row={"name": "x"}).status_code == 400
        assert not owned.read()["asked"], "looking at Settings is not an answer"

        call(conn, "ask_tools", project_id=project, they_said="")
        [row] = page.get(f"/api/projects/{project}").json()["messages"]
        assert row["payload"]["state"] == "open" and row["payload"]["offered"][0] == "Drill"
        url = f"/api/projects/{project}/asks/{row['id']}"
        assert page.post(url, json={"id": "a1", "tools": [1]}).status_code == 400
        assert page.post(url, json={"id": "a1", "tools": ["Drill"], "other": ""}).json()["say"].endswith("Drill.")
        assert page.post(url, json={"id": "a2", "tools": []}).status_code == 409


def test_the_list_stays_out_of_what_every_job_reads_builds_and_shares(conn, project, monkeypatch):
    call(conn, "write_part_source", project_id=project, part_name="clip", source=CLIP)
    before = db.latest_ok_run(conn, conn.execute("SELECT id FROM parts").fetchone()["id"])["id"]
    rebuilt = []
    monkeypatch.setattr(engine_run, "want_rebuild", lambda *a, **k: rebuilt.append(a))
    owned.add([{"name": "Oscillating zebra saw"}], [{"name": "Zebrawood"}])
    owned.change("tools", "Oscillating zebra saw", {"name": "Zebra saw"})
    assert "zebra" not in json.dumps(call(conn, "get_project", project_id=project)).lower()
    [part] = db.parts_of(conn, project)
    sent = share.bundle(conn, part, db.latest_ok_run(conn, part["id"]), {})
    assert "zebra" not in repr(sent).lower()
    assert not rebuilt and db.latest_ok_run(conn, conn.execute("SELECT id FROM parts").fetchone()["id"])["id"] == before


@pytest.mark.skipif(sys.platform != "darwin", reason="only macOS closes files to a build")
def test_a_part_cannot_read_the_list_and_still_builds(conn, project):
    owned.add([{"name": "Zebra saw"}])
    assert call(conn, "write_part_source", project_id=project, part_name="clip", source=CLIP)["status"] == "ok"
    peek = CLIP.replace("    return Box", f"    open({str(owned._file())!r}).read()\n    return Box")
    said = mcp_server.dispatch(conn, "write_part_source", {"project_id": project, "part_name": "clip", "source": peek}, "").content[0].text
    assert "zebra" not in said.lower() and "error" in said


def test_cut_lists_can_be_shown_in_the_other_unit(conn):
    owned.add(tools=[{"name": "Table saw", "blade": "1/8 in"}])
    assert owned.set_units("mm")["units"] == "mm" and owned.read()["units"] == "mm"
    assert owned.set_units(None)["units"] is None
    with pytest.raises(ValueError, match="inches or mm"):
        owned.set_units("ft")


@pytest.mark.skipif(sys.platform != "darwin", reason="only macOS closes files to a build")
def test_a_settings_folder_kept_elsewhere_is_closed_too(conn, project, tmp_path):
    """macOS judges the real path, and people keep their settings folder in a dotfiles one."""
    folder = owned._file().parent
    kept = tmp_path / "dotfiles"
    folder.rename(kept) if folder.exists() else kept.mkdir()
    folder.parent.mkdir(parents=True, exist_ok=True)
    folder.symlink_to(kept)
    owned.add([{"name": "Zebra saw"}])
    peek = CLIP.replace("    return Box", f"    raise ValueError(open({str(owned._file())!r}).read())\n    return Box")
    said = mcp_server.dispatch(conn, "write_part_source", {"project_id": project, "part_name": "clip", "source": peek}, "").content[0].text
    assert "zebra" not in said.lower() and "not permitted" in said.lower()


def test_the_size_a_sheet_is_sold_as_is_not_a_measured_one():
    assert owned.only_sold_as({"name": "1/8 in plywood", "thickness": "1/8 in"})
    assert owned.only_sold_as({"name": "3 mm acrylic", "thickness": "3 mm"})
    assert not owned.only_sold_as({"name": "3 mm acrylic", "thickness": "2.8 mm"})
    assert not owned.only_sold_as({"name": "Birch plywood", "thickness": "3 mm"})
    assert not owned.only_sold_as({"name": "1/8 in plywood"})


def test_the_list_says_whether_there_is_a_printer(conn, project, monkeypatch):
    owned.add(tools=[{"name": "Table saw"}])
    look = lambda: call(conn, "ask_tools", project_id=project, they_said="", only_look=True)  # noqa: E731
    assert look()["printers"] == []
    monkeypatch.setattr(mcp_server.machines, "read", lambda: {"a": {"name": "P1S"}})
    assert look()["printers"] == ["P1S"]
