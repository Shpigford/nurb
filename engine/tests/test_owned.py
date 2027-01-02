"""What tools and materials a person has: asked once, kept privately, and never read by a build."""

import json
import re
import sys
import threading

import pytest
from starlette.applications import Starlette
from starlette.testclient import TestClient

from nurb import checks, cnc, cutter, db, engine_run, inches, laser, mcp_server, ordered, owned, sandbox, serve, share, sheets, workshop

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
    assert said["say"] == "Besides my printer, I can use: Drill, Router, Band saw.", "typing 'my printer' says there is one"
    assert mcp_server.answer_tools(conn, project, card, "a1", ["Drill"]) == said, "a lost reply can be repeated"
    with pytest.raises(LookupError):
        mcp_server.answer_tools(conn, project, card, "a2", ["Jigsaw"])
    later = db.create_project(conn, "Shelf")
    assert [row["name"] for row in call(conn, "ask_tools", project_id=later, they_said="")["tools"]] == ["Drill", "Router", "Band saw"]
    assert not cards(conn, later)


@pytest.mark.parametrize("skip, says", [(True, "I skipped the question about my tools."), (False, "I don't have a 3D printer or other tools.")])
def test_nobody_is_asked_twice_whatever_they_said(conn, project, skip, says):
    call(conn, "ask_tools", project_id=project, they_said="")
    [(card, _)] = cards(conn, project)
    assert mcp_server.answer_tools(conn, project, card, "a1", skip=skip)["say"] == says
    again = call(conn, "ask_tools", project_id=db.create_project(conn, "Shelf"), they_said="")
    assert again["tools"] == [] and "Do not ask" in again["note"]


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
    assert mcp_server.answer_tools(conn, project, cards(conn, project)[0][0], "a1", ["Drill"], "Nothing else")["say"].startswith("I can use: Drill. ")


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
    assert owned.read() == {"tools": [], "materials": [], "asked": False, "dismissed": False, "printer": None, "units": None, "shown_in": None, "router": None}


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
        assert row["payload"]["state"] == "open" and row["payload"]["offered"][:2] == ["3D printer", "Drill"]
        url = f"/api/projects/{project}/asks/{row['id']}"
        assert page.post(url, json={"id": "a1", "tools": [1]}).status_code == 400
        assert page.post(url, json={"id": "a1", "tools": ["Drill"], "other": ""}).json()["say"].startswith("I can use: Drill.")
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


@pytest.mark.skipif(not sandbox.walled(), reason="no walls on this system")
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


@pytest.mark.skipif(not sandbox.walled(), reason="no walls on this system")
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
    assert "zebra" not in said.lower() and re.search("not permitted|permission denied", said.lower())


def test_the_size_a_sheet_is_sold_as_is_not_a_measured_one():
    assert owned.only_sold_as({"name": "1/8 in plywood", "thickness": "1/8 in"})
    assert owned.only_sold_as({"name": "3 mm acrylic", "thickness": "3 mm"})
    assert not owned.only_sold_as({"name": "3 mm acrylic", "thickness": "2.8 mm"})
    assert not owned.only_sold_as({"name": "Birch plywood", "thickness": "3 mm"})
    assert not owned.only_sold_as({"name": "1/8 in plywood"})


def test_every_model_on_the_list_is_the_one_make_uses(conn):
    """Picking a model saves its name alone, so Make has to read the same model and size back out of that name."""
    readers = {"Laser cutter": laser.machine_of, "Cricut": cutter.machine_of, "CNC machine": cnc.machine_of}
    seen = 0
    for tool in owned.common():
        for model in tool.get("models", ()):
            if model["name"] == owned.ORIGIN:
                continue  # it is only there to be found, and has a tile of its own
            [row] = owned.shown({**owned.read(), "tools": [{"name": model["name"]}]})["tools"]
            assert row == {"name": model["name"], "is": tool["name"], "model": model["name"], "reach": model["reach"], "sure": model["sure"]}
            found = readers[tool["name"]]({"tools": [{"name": model["name"]}]})
            assert found["guess"] is not model["sure"]
            for said in model["reach"].values():
                # What the box shows can be typed back in, and is what the machine reaches to 1/8 in.
                assert all(-1 < has - says < 3.2 for has, says in zip(found.get("area") or found["mat"], owned.sizes(said)[1], strict=True)), (model["name"], said)
            seen += 1
    assert seen == 56 + sum(1 + len(m.get("also", ())) for module in (laser, cutter) for m in module.known()["machines"])


def test_a_shaper_origin_is_a_tool_of_its_own_with_a_bit_and_no_area(conn):
    """Also one that an older nurb saved as a CNC machine, beside a real one, and one somebody only typed."""
    saved = [{"name": "Shapeoko 4 XL"}, {"name": "Shaper Origin", "bit": "8 mm", "room": "0.2 mm"}]
    owned._file().parent.mkdir(parents=True, exist_ok=True)
    owned._file().write_text(json.dumps({"tools": saved, "materials": [], "asked": True}), encoding="utf-8")
    cnc_row, origin = owned.shown(owned.read())["tools"]
    assert cnc_row["is"] == "CNC machine" and origin == {**saved[1], "is": "Shaper Origin"}
    assert "2440" not in json.dumps([owned.shown(owned.read())["tools"], owned.for_agent(owned.read()), owned.common()])
    assert owned.arrange(["Shaper Origin"])["tools"] == [saved[1]] and cnc.machine_of(owned.read())["origin"]
    tile = next(tool for tool in owned.common() if tool["name"] == "Shaper Origin")
    assert tile["usual_bit"] == {"in": "1/4 in", "mm": "6.35 mm"} and "models" not in tile and "takes" not in tile
    for typed in ("shaper", "Origin", "my Shaper Origin", "shaper-origin"):
        assert [row["name"] for row in owned.arrange([], f"sander, {typed}")["tools"]] == ["Sander", "Shaper Origin"]


def test_the_setup_saves_what_was_ticked_and_asks_nobody_again(conn, project):
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    with TestClient(Starlette(routes=routes)) as page:
        assert page.get("/api/tools").json()["asked"] is False
        assert page.post("/api/tools", json={"kind": "setup", "tools": [1]}).status_code == 400
        assert page.post("/api/tools", json={"kind": "setup", "tools": [{"name": "Laser cutter", "takes": "big"}]}).status_code == 400
        assert owned.read()["tools"] == []
        have = page.post("/api/tools", json={"kind": "setup", "tools": ["Drill", {"name": "xTool P2"}, {"name": "CNC machine", "takes": "600 x 400 mm"}], "other": "heat press and drill"}).json()
        assert [row["name"] for row in have["tools"]] == ["Drill", "xTool P2", "CNC machine", "Heat press"] and have["asked"]
        assert [row.get("takes") for row in have["tools"]] == [None, None, "600 × 400 mm", None]
    said = call(conn, "ask_tools", project_id=project, they_said="")["tools"]
    assert said[1] == {"name": "xTool P2", "takes_mm": [600.0, 305.0], "takes_from": "what its maker publishes"}
    assert said[2] == {"name": "CNC machine", "takes": "600 × 400 mm", "takes_mm": [600, 400]}
    assert not cards(conn, project)


@pytest.mark.parametrize("sent, asks", [({"kind": "setup", "tools": [], "other": ""}, False), ({"kind": "dismiss"}, True)])
def test_the_setup_goes_quiet_without_a_list(conn, project, sent, asks):
    """Only a printer is an answer. Closing it isn't, so a job that needs more may still ask, once."""
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    with TestClient(Starlette(routes=routes)) as page:
        have = page.post("/api/tools", json=sent).json()
        assert (have["asked"], have["dismissed"]) == (not asks, asks) and have["tools"] == []
    call(conn, "ask_tools", project_id=project, they_said="")
    assert bool(cards(conn, project)) is asks


def test_a_name_that_fits_several_models_is_none_of_them(conn):
    """"Shapeoko 4" comes in three sizes, so the list asks which one instead of showing one."""
    [row] = owned.shown({**owned.read(), "tools": [{"name": "Shapeoko 4"}]})["tools"]
    assert row == {"name": "Shapeoko 4", "is": "CNC machine"}


def test_the_setup_opened_again_keeps_what_nurb_knows(conn):
    owned.add([{"name": "Table saw", "blade": "1/8 in"}, {"name": "CNC machine", "bit": "1/4 in", "takes": "20 x 20 in"}, {"name": "Drill"}, {"name": "Sander"}])
    have = owned.arrange(["Table saw", {"name": "Shapeoko 4 XL", "was": "CNC machine"}, "Sander"], "heat gun")
    assert have["tools"] == [{"name": "Table saw", "blade": "1/8 in"}, {"name": "Shapeoko 4 XL", "bit": "1/4 in"}, {"name": "Sander"}, {"name": "Heat gun"}]
    assert owned.arrange([{"name": "CNC machine", "was": "Shapeoko 4 XL", "takes": "30 x 30 in"}])["tools"] == [{"name": "CNC machine", "bit": "1/4 in", "takes": "30 × 30 in"}]
    assert owned.arrange([])["tools"] == []


def test_a_maker_4_keeps_its_name_and_cuts_like_a_maker(conn):
    [row] = owned.shown({**owned.read(), "tools": [{"name": "Cricut Maker 4"}]})["tools"]
    assert row["model"] == "Cricut Maker 4" and row["reach"] == {"in": "12 × 12 in", "mm": "305 × 305 mm"}
    assert cutter.machine_of({"tools": [row]})["model"]["name"] == "Cricut Maker"


def test_a_printer_shows_its_size_with_the_tools(conn):
    workshop.add_workshop_printer("bambu_x1c")
    assert owned.shown(owned.read())["printers"] == [{"name": "X1C", "reach": {"in": "10 × 10 × 10 in", "mm": "256 × 256 × 256 mm"}}]


def test_a_known_model_beats_a_plain_row(conn):
    for plain, model, module, area in (("CNC machine", "Shapeoko 4 XL", cnc, (812, 406)), ("Laser cutter", "xTool P2", laser, (600, 305))):
        assert module.machine_of({"tools": [{"name": plain}, {"name": model}]})["area"] == area


def test_the_room_a_piece_has_is_never_rounded_past_the_limit():
    assert laser._area_said([298, 298], "in") == "11-5/8 × 11-5/8 in"


def test_the_card_takes_a_model_and_a_size(conn, project):
    call(conn, "ask_tools", project_id=project, they_said="")
    said = mcp_server.answer_tools(conn, project, cards(conn, project)[0][0], "a1", ["3D printer", "Drill", {"name": "Shapeoko 4 XL"}, {"name": "Cricut Maker", "takes": "12 x 24 in"}])
    assert said["say"] == "Besides my printer, I can use: Drill, Shapeoko 4 XL, Cricut Maker."
    assert cnc.machine_of(owned.read())["area"] == (812, 406) and cutter.machine_of(owned.read())["said"] == "12 × 24 in"


@pytest.mark.parametrize("tools, other, has, says", [
    (["3D printer"], "", True, "I only have a 3D printer."),
    (["3D printer", "Drill"], "", True, "Besides my printer, I can use: Drill."),
    (["Drill"], "", False, "I can use: Drill. I don't have a 3D printer."),
    (["Drill"], "no 3d printer", False, "I can use: Drill. I don't have a 3D printer."),
])
def test_a_printer_is_a_tool_to_tick_when_none_is_saved(conn, project, tools, other, has, says):
    call(conn, "ask_tools", project_id=project, they_said="")
    assert mcp_server.answer_tools(conn, project, cards(conn, project)[0][0], "a1", tools, other)["say"] == says
    assert owned.read()["printer"] is has
    later = call(conn, "ask_tools", project_id=project, they_said="")
    assert later["has_3d_printer"] is has and ("print nothing" in later["note"]) is not has


def test_no_answer_never_counts_as_no_printer(conn, project):
    owned.dismiss()
    call(conn, "ask_tools", project_id=project, they_said="")
    mcp_server.answer_tools(conn, project, cards(conn, project)[0][0], "a1", skip=True)
    assert owned.read()["printer"] is None
    assert call(conn, "ask_tools", project_id=project, they_said="")["has_3d_printer"] == "not known"


def test_a_saved_printer_is_not_asked_about(conn, project):
    workshop.add_workshop_printer("bambu_x1c")
    call(conn, "ask_tools", project_id=project, they_said="")
    [(card, _)] = cards(conn, project)
    payload = json.loads(conn.execute("SELECT payload FROM messages WHERE id = ?", (card,)).fetchone()["payload"])
    assert payload["offered"][0] == "Drill" and payload["printers"] == ["X1C"]
    assert mcp_server.answer_tools(conn, project, card, "a1", ["Drill"])["say"] == "Besides my printer, I can use: Drill."
    assert owned.read()["printer"] is None and call(conn, "ask_tools", project_id=project, they_said="")["has_3d_printer"] is True


def test_every_printer_to_pick_can_be_added(conn):
    assert len(owned.printer()["models"]) == len(checks.shipped_profiles())
    workshop.add_workshop_printer(owned.printer()["models"][0]["name"])


def test_the_list_says_whether_there_is_a_printer(conn, project, monkeypatch):
    owned.add(tools=[{"name": "Table saw"}])
    look = lambda: call(conn, "ask_tools", project_id=project, they_said="", only_look=True)  # noqa: E731
    assert look()["printers"] == [] and look()["has_3d_printer"] == "not known"
    monkeypatch.setattr(mcp_server.machines, "read", lambda: {"a": {"name": "P1S"}})
    assert look()["printers"] == ["P1S"] and look()["has_3d_printer"] is True


def _page(conn, sent):
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    with TestClient(Starlette(routes=routes)) as page:
        assert page.post("/api/tools", json=sent).status_code == 200


def _card(*answer, **more):
    def answered(conn, project):
        call(conn, "ask_tools", project_id=project, they_said="")
        mcp_server.answer_tools(conn, project, cards(conn, project)[0][0], "a1", *answer, **more)

    return answered


def _saved(**said):
    return lambda conn, project: call(conn, "save_tools", project_id=project, **said)


DRILL = [{"name": "Drill"}]


@pytest.mark.parametrize("told, has", [
    pytest.param(_card(["Drill"]), False, id="card, unticked"),
    pytest.param(lambda conn, project: _page(conn, {"kind": "setup", "tools": ["Drill"], "other": ""}), False, id="setup, unticked"),
    pytest.param(_card(["3D printer", "Drill"]), True, id="card, ticked without a model"),
    pytest.param(lambda conn, project: _page(conn, {"kind": "setup", "tools": ["3D printer", "Drill"], "other": ""}), True, id="setup, ticked without a model"),
    pytest.param(_card(skip=True), "not known", id="skipped"),
    pytest.param(lambda conn, project: _page(conn, {"kind": "dismiss"}), "not known", id="Not now"),
    pytest.param(_saved(tools=DRILL), "not known", id="a tool saved in the chat"),
    pytest.param(lambda conn, project: _page(conn, {"kind": "tools", "name": None, "row": {"name": "Drill"}}), "not known", id="a tool added in Settings"),
    pytest.param(_saved(tools=DRILL, printer=False), False, id="said they have none"),
    pytest.param(_saved(tools=DRILL, printer=True), True, id="said they have one"),
    pytest.param(_saved(), True, id="said they only have a printer"),
])
def test_only_an_answer_makes_it_no_printer(conn, project, told, has):
    told(conn, project)
    for said in (call(conn, "ask_tools", project_id=project, they_said="", only_look=True), call(conn, "save_tools", project_id=project, tools=DRILL)):
        assert said["has_3d_printer"] == has and said["printers"] == (["3D printer"] if has is True else [])
        assert ("print nothing" in said["note"]) is (has is False)
        assert ("Never take that for a no" in said["note"]) is (has == "not known")


def test_having_no_printer_leaves_the_question_about_tools_open(conn, project):
    saved = call(conn, "save_tools", project_id=project, printer=False)
    looked = call(conn, "ask_tools", project_id=project, they_said="", only_look=True)
    for said in (saved, looked):
        assert "print nothing" in said["note"] and "call ask_tools now" in said["note"]
    call(conn, "ask_tools", project_id=project, they_said="")
    assert len(cards(conn, project)) == 1


@pytest.mark.parametrize("tools, says", [(["Drill"], "I can use: Drill."), ([], "I have no other tools to name.")])
def test_a_card_that_never_named_a_printer_takes_none_for_granted(conn, project, tools, says):
    call(conn, "ask_tools", project_id=project, they_said="")
    [(card, _)] = cards(conn, project)
    conn.execute("UPDATE messages SET payload = json_remove(payload, '$.offered[0]') WHERE id = ?", (card,))
    assert mcp_server.answer_tools(conn, project, card, "a1", tools)["say"] == says
    assert owned.read()["printer"] is None


CRICUT, LASER, CNC = {"name": "Cricut Maker 4"}, {"name": "xTool P2"}, {"name": "Shapeoko 4 XL"}


@pytest.mark.parametrize("shown_in, also, settings, material, unit", [
    pytest.param("in", [], None, "red vinyl", "in", id="the setup showed inches"),
    pytest.param("mm", [], None, "red vinyl", "mm", id="the setup showed mm"),
    pytest.param("in", [], "mm", "red vinyl", "mm", id="Settings wins over the setup"),
    pytest.param("mm", [], "in", "red vinyl", "in", id="Settings wins the other way"),
    pytest.param("in", [{"name": "Table saw", "blade": "3 mm"}], None, "red vinyl", "mm", id="a size they wrote wins"),
    pytest.param("in", [], None, "3 mm birch plywood", "mm", id="what the design is made of wins"),
    pytest.param(None, [], None, "red vinyl", "mm", id="a list from before the setup"),
])
@pytest.mark.parametrize("tool", [CRICUT, LASER, CNC], ids=lambda tool: tool["name"])
def test_make_says_sizes_in_the_unit_the_setup_showed(conn, tool, shown_in, also, settings, material, unit):
    _page(conn, {"kind": "setup", "tools": [tool, *also], "other": "", **({"shown_in": shown_in} if shown_in else {})})
    if settings:
        owned.set_units(settings)
    have = owned.read()
    module = {"Cricut Maker 4": cutter, "xTool P2": laser, "Shapeoko 4 XL": cnc}[tool["name"]]
    assert module.stocks_of([{"material": material}], have)[0] == unit
    # The setup opens again in the unit Make uses, unless only the one design says another. With nothing said it takes the page's.
    if shown_in and material == "red vinyl":
        assert owned.shown(have)["unit"] == unit


@pytest.mark.parametrize("tell", ["setup", "card", "Settings"])
def test_every_place_to_pick_a_model_keeps_the_unit(conn, project, tell):
    if tell == "card":
        call(conn, "ask_tools", project_id=project, they_said="")
        _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
        with TestClient(Starlette(routes=routes)) as page:
            sent = {"id": "a1", "tools": [LASER], "other": "", "shown_in": "in"}
            url = f"/api/projects/{project}/asks/{cards(conn, project)[0][0]}"
            assert page.post(url, json={**sent, "shown_in": "ft"}).status_code == 400
            assert page.post(url, json=sent).status_code == 200
    else:
        _page(conn, {"kind": "setup", "tools": [LASER], "other": "", "shown_in": "in"} if tell == "setup" else {"kind": "tools", "name": None, "row": LASER, "shown_in": "in"})
    assert sheets.unit_of(owned.read()) == "in"


def test_the_setups_unit_says_nothing_without_a_list(conn):
    """Somebody who only prints, or never answered, sees what they always saw."""
    _page(conn, {"kind": "setup", "tools": ["3D printer"], "other": "", "shown_in": "in"})
    assert sheets.unit_of(owned.read()) == "mm" and owned.shown(owned.read())["unit"] is None
    assert ordered.unit_of([{"size": [228.6, 114.3]}], ["brass"], owned.read()) == "in", "an ordered part that is even in inches still is"


def test_what_they_write_in_the_chat_wins_over_the_setup():
    have = {"tools": [CRICUT], "materials": [], "shown_in": "in"}
    assert sheets.unit_of(inches.having(have, ["make it 80 mm wide"])) == "mm" and sheets.unit_of(inches.having(have, ["make it red"])) == "in"
    assert ordered.unit_of([{"size": [228.6, 114.3]}], ["brass"], {**have, "shown_in": "mm"}) == "mm"


def test_there_is_one_list_of_models(conn):
    """Every name a page offers is one Make reads, and `models_of` is where they all come from."""
    for tool, module in (("Laser cutter", laser), ("Cricut", cutter), ("CNC machine", cnc)):
        names = owned.models_of(tool)
        assert {m["name"] for m in module.known()["machines"]} <= set(names) and len(names) == len(set(names))
        assert all(module.machine_of({"tools": [{"name": name}]})["model"] for name in names)
    assert {"Glowforge Pro", "xTool P2S"} <= set(owned.models_of("Laser cutter")) and {"Cricut Maker 4", "Cricut Joy 2"} <= set(owned.models_of("Cricut"))
    assert owned.models_of("Drill") == []


def test_the_library_chat_reads_the_list_and_keeps_a_tool_without_a_project(conn, project):
    empty = call(conn, "ask_tools", they_said="")
    assert empty["tools"] == [] and "no card to ask with" in empty["note"]
    assert not owned.read()["asked"], "looking there leaves the one question for a design that needs it"
    saved = call(conn, "save_tools", tools=[{"name": "xTool P2"}])
    assert saved["tools"][0]["takes_mm"] == [600.0, 305.0] and owned.read()["tools"] == [{"name": "xTool P2"}]
    for said in ({}, {"only_look": True}, {"project_id": db.LIBRARY_CHAT}):
        assert [row["name"] for row in call(conn, "ask_tools", they_said="", **said)["tools"]] == ["xTool P2"]
    assert conn.execute("SELECT COUNT(*) FROM messages").fetchone()[0] == 0
    assert mcp_server.dispatch(conn, "ask_tools", {"project_id": "gone", "they_said": ""}, "").is_error


def test_the_library_chat_never_gets_a_card(conn, project):
    for said in ({}, {"project_id": db.LIBRARY_CHAT}):
        call(conn, "ask_tools", they_said="I have a drill", **said)
    call(conn, "save_tools", materials=[{"name": "3/4 in plywood"}])
    assert conn.execute("SELECT COUNT(*) FROM messages").fetchone()[0] == 0 and not owned.read()["asked"]
    call(conn, "ask_tools", project_id=project, they_said="")
    assert len(cards(conn, project)) == 1


@pytest.mark.parametrize("said, profile", [
    ("Bambu Lab A1", "bambu_a1"), ("my Ender 3", "creality_ender_3"), ("Ender-3 S1 Pro", "creality_ender_3_s1"), ("Prusa MK4", "prusa_mk4s"), ("P1S with AMS", "bambu_p1s"),
    ("Table saw", None), ("xTool S1", None), ("Prusa", None),
])
def test_a_printer_is_known_by_what_people_call_it(said, profile):
    assert workshop.printer_called(said) == profile


def test_a_printer_named_in_the_chat_is_taken_over_and_never_a_tool(conn, project):
    """One was kept as a tool called "Bambu Lab A1", another refused as creality_ender_3, and Print said "No printer chosen"."""
    call(conn, "save_tools", project_id=project, printer=True, tools=[{"name": "Bambu Lab A1"}, {"name": "Drill"}])
    assert workshop.workshop_printers() == ["bambu_a1"] and [row["name"] for row in owned.read()["tools"]] == ["Drill"]
    assert owned.has_printer(owned.read())
    workshop.remove_workshop_printer("bambu_a1")
    call(conn, "set_printer", project_id=project, profile="Ender 3")
    assert workshop.workshop_printers() == ["creality_ender_3"]

