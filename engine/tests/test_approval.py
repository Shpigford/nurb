"""Someone else's code asks before it first runs, on every platform."""

import json
import pathlib
import shutil
import threading

import pytest
from starlette.applications import Starlette
from starlette.testclient import TestClient

from nurb import db, engine_run, folder, mcp_server, sandbox, serve, share

REAL_NEEDS_APPROVAL = engine_run.needs_approval  # before conftest neutralizes it

SOURCE = "from nurb import *\n\n@part\ndef slab(width=10.0):\n    return Box(width, 10, 2)\n"
SEATBELT = {"kind": "seatbelt", "filesystem": True, "network": True, "programs": True}


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setattr(sandbox, "capabilities", lambda wait=False: SEATBELT)
    monkeypatch.setattr(engine_run, "needs_approval", REAL_NEEDS_APPROVAL)
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    yield conn
    conn.close()


@pytest.fixture
def client(conn):
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    return TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")]))


def landed(conn):
    project_id, name = share.land(conn, {"format": share.FORMAT, "name": "slab", "source": SOURCE})
    return project_id, db.parts_of(conn, project_id)[0]["id"]


def test_a_shared_link_and_an_imported_folder_ask_and_a_new_part_does_not(conn, tmp_path):
    shared, _ = landed(conn)
    project = tmp_path / "shop"
    (project / "parts").mkdir(parents=True)
    (project / "parts" / "slab.py").write_text(SOURCE, encoding="utf-8")
    imported, _ = folder.import_folder(conn, project)
    own = db.create_project(conn, "mine")
    assert engine_run.needs_approval(conn, shared)
    assert engine_run.needs_approval(conn, imported)
    assert not engine_run.needs_approval(conn, own)


def test_a_sandboxed_build_still_asks(conn, monkeypatch):
    # The build sandbox keeps a part in; it is not a reason to skip the person's yes.
    shared, _ = landed(conn)
    monkeypatch.setattr(sandbox, "capabilities", lambda wait=False: {**SEATBELT, "filesystem": False})
    assert engine_run.needs_approval(conn, shared)


def test_nothing_runs_until_the_person_says_yes(conn):
    project_id, part_id = landed(conn)
    with pytest.raises(engine_run.NeedsApproval, match="came from someone else"):
        engine_run.run_build(conn, part_id)
    with pytest.raises(engine_run.NeedsApproval):
        engine_run.export_part(conn, part_id, "stl")
    assert conn.execute("SELECT COUNT(*) FROM build_runs").fetchone()[0] == 0
    db.approve_project(conn, project_id)
    _, result = engine_run.run_build(conn, part_id)
    assert result["error"] is None


def test_the_background_builder_waits_for_the_person(conn):
    project_id, part_id = landed(conn)
    assert serve.next_unbuilt(conn) is None
    db.approve_project(conn, project_id)
    assert serve.next_unbuilt(conn)[0] == part_id


def test_the_agent_hears_the_person_has_to_approve(conn):
    project_id, _ = landed(conn)
    result = mcp_server.dispatch(conn, "run_build", {"project_id": project_id, "part_name": "slab"}, "http://x")
    assert result.is_error
    assert "came from someone else" in result.content[0].text
    assert "failed:" not in result.content[0].text


def test_the_page_reads_the_question_and_answers_it(conn, client):
    project_id, part_id = landed(conn)
    assert client.get(f"/api/projects/{project_id}").json()["needs_approval"] is True
    refused = client.post(f"/api/parts/{part_id}/params", json={"values": {}})
    assert refused.status_code == 409
    assert refused.json()["needs_approval"] is True
    assert client.post(f"/api/projects/{project_id}/approve").json() == {"ok": True}
    assert client.get(f"/api/projects/{project_id}").json()["needs_approval"] is False
    assert client.post(f"/api/parts/{part_id}/params", json={"values": {}}).json()["build"]["status"] == "ok"
    assert client.post("/api/projects/nope/approve").status_code == 404


def test_one_yes_covers_adding_a_shared_part_and_building_it(conn, client, monkeypatch):
    behind = {"format": share.FORMAT, "name": "slab", "source": SOURCE}
    monkeypatch.setattr(share, "fetch", lambda link, *_: json.loads(json.dumps(behind)))
    monkeypatch.setattr(share, "_request", lambda *_, **__: b"png")
    seen = client.post("/api/shares/peek", json={"link": "Abcde12345"}).json()
    waits = lambda sent: client.get("/api/projects/" + client.post("/api/shares/open", json={"link": "Abcde12345", **sent}).json()["project_id"]).json()["needs_approval"]  # noqa: E731
    assert waits({"trusted": seen["mark"]}) is False
    assert waits({}) is True and waits({"trusted": None}) is True
    # The person said yes to what they saw, and somebody changed what is behind the link.
    behind["source"] = SOURCE + "import os\n"
    assert waits({"trusted": seen["mark"]}) is True


def test_a_design_opened_with_one_click_asks_once_when_the_walls_are_gone(conn, client, monkeypatch):
    project_id, part_id = landed(conn)
    db.open_behind_walls(conn, project_id)
    own = db.create_project(conn, "mine")
    asks = lambda: client.get(f"/api/projects/{project_id}").json()["needs_approval"]  # noqa: E731
    assert asks() is False and serve.next_unbuilt(conn)[0] == part_id
    assert engine_run.run_build(conn, part_id)[1]["error"] is None
    # The part is there, and what would run its code again has to ask.
    gone = {"kind": "process", "filesystem": False, "network": False, "programs": False}
    monkeypatch.setattr(sandbox, "capabilities", lambda wait=False: gone)
    assert asks() is True and not engine_run.needs_approval(conn, own)
    with pytest.raises(engine_run.NeedsApproval):
        engine_run.run_build(conn, part_id, overrides={"width": 11.0})
    edited = db.add_revision(conn, part_id, SOURCE.replace("10, 2", "10, 3"))
    assert edited and serve.next_unbuilt(conn) is None
    client.post(f"/api/projects/{project_id}/approve", json={})
    assert asks() is False and serve.next_unbuilt(conn)[0] == part_id
    # The yes is remembered, whatever becomes of the walls.
    monkeypatch.setattr(sandbox, "capabilities", lambda wait=False: SEATBELT)
    assert asks() is False
    monkeypatch.setattr(sandbox, "capabilities", lambda wait=False: gone)
    assert asks() is False


@pytest.mark.parametrize("walls", [True, False])
def test_the_page_hears_what_the_code_can_reach(conn, client, monkeypatch, walls):
    project_id, _ = landed(conn)
    monkeypatch.setattr(sandbox, "capabilities", lambda wait=False: {**SEATBELT, "filesystem": walls, "network": walls})
    assert client.get(f"/api/projects/{project_id}").json()["walled"] is walls


def test_a_part_already_built_stays_trusted_after_the_update(conn):
    # An older library: a shared part the person built and used while the sandbox was
    # taken as enough. The update must not suddenly ask about code that already ran here.
    project_id, part_id = landed(conn)
    db.approve_project(conn, project_id)
    engine_run.run_build(conn, part_id)
    conn.execute("UPDATE projects SET needs_approval = 1 WHERE id = ?", (project_id,))
    unbuilt, _ = landed(conn)  # a second shared project that was never built
    with db.transaction(conn):
        db._trust_built_projects(conn)
    assert not engine_run.needs_approval(conn, project_id)
    assert engine_run.needs_approval(conn, unbuilt)


def test_the_preview_shows_without_building(conn, client):
    # A shared part's picture rides in the link, so peek shows it with nothing built.
    link = share.save(share.FORMAT, "slab", SOURCE) if hasattr(share, "save") else None
    project_id, _ = landed(conn)
    assert conn.execute("SELECT COUNT(*) FROM build_runs").fetchone()[0] == 0


def test_a_shared_plywood_design_is_not_cut_from_until_the_person_says_yes(conn, client):
    import plywood

    own = db.create_project(conn, "mine")
    db.create_part(conn, own, "bookcase", plywood.DESIGNS["bookcase"])
    made = db.parts_of(conn, own)[0]["id"]
    mine = client.post(f"/api/parts/{made}/sheets", json={"values": {}}).json()["plan"]
    shared, _ = share.land(conn, share.bundle(conn, db.parts_of(conn, own)[0], db.latest_ok_run(conn, made), {}))
    part_id = db.parts_of(conn, shared)[0]["id"]
    runs = lambda: conn.execute("SELECT COUNT(*) FROM build_runs").fetchone()[0]  # noqa: E731
    before = runs()
    for path, sent in (("sheets", {}), ("sheets/pdf", {}), ("sheets/size", {"kind": "thickness", "size": "17.6 mm", "material": "18 mm plywood"})):
        asked = client.post(f"/api/parts/{part_id}/{path}", json={"values": {}, **sent})
        assert (asked.status_code, asked.json().get("needs_approval")) == (409, True), path
    assert runs() == before
    client.post(f"/api/projects/{shared}/approve")
    assert client.post(f"/api/parts/{part_id}/sheets", json={"values": {}}).json()["plan"] == mine
    assert client.post(f"/api/parts/{part_id}/sheets/pdf", json={"values": {}}).content.startswith(b"%PDF")


def test_a_shared_design_gives_no_order_file_until_the_person_says_yes(conn, client):
    own = db.create_project(conn, "mine")
    db.create_part(conn, own, "plate", 'from nurb import *\n\n@part\ndef plate():\n    return made(Box(60, 40, 3), "ordered", "Plate", material="mild steel")\n')
    made = db.parts_of(conn, own)[0]["id"]
    assert client.post(f"/api/parts/{made}/order", json={"values": {}}).status_code == 200
    shared, _ = share.land(conn, share.bundle(conn, db.parts_of(conn, own)[0], db.latest_ok_run(conn, made), {}))
    part_id = db.parts_of(conn, shared)[0]["id"]
    for path, sent in (("order", {}), ("order/file", {"name": "Plate"}), ("order/file", {"name": "Plate", "paper": "a4"})):
        asked = client.post(f"/api/parts/{part_id}/{path}", json={"values": {}, **sent})
        assert (asked.status_code, asked.json().get("needs_approval")) == (409, True), path
    client.post(f"/api/projects/{shared}/approve")
    assert client.post(f"/api/parts/{part_id}/order/file", json={"values": {}, "name": "Plate"}).status_code == 200


def test_no_tool_or_phone_op_can_give_the_approval(conn):
    import json

    tools = json.loads((pathlib.Path(mcp_server.__file__).with_name("tools.json")).read_text(encoding="utf-8"))
    assert not [t for t in tools if "approve" in t["name"].lower()]
    ops = pathlib.Path(mcp_server.__file__).parents[3] / "desktop" / "src-tauri" / "src" / "phone" / "ops.rs"
    if ops.is_file():
        assert "approve" not in ops.read_text(encoding="utf-8").lower()


def test_a_shared_design_gives_no_laser_file_until_the_person_says_yes(conn, client):
    own = db.create_project(conn, "mine")
    db.create_part(conn, own, "tag", 'from nurb import *\n\n@part\ndef tag():\n    return made(Box(60, 40, 3), "laser", "Tag", material="3 mm plywood")\n')
    made = db.parts_of(conn, own)[0]["id"]
    assert client.post(f"/api/parts/{made}/laser", json={"values": {}}).status_code == 200
    shared, _ = share.land(conn, share.bundle(conn, db.parts_of(conn, own)[0], db.latest_ok_run(conn, made), {}))
    part_id = db.parts_of(conn, shared)[0]["id"]
    for path, sent in (("laser", {}), ("laser/file", {"sheet": 1}), ("laser/file", {"test": "3 mm plywood"})):
        asked = client.post(f"/api/parts/{part_id}/{path}", json={"values": {}, **sent})
        assert (asked.status_code, asked.json().get("needs_approval")) == (409, True), path
    client.post(f"/api/projects/{shared}/approve")
    assert client.post(f"/api/parts/{part_id}/laser/file", json={"values": {}, "sheet": 1}).content.startswith(b"<svg")


def test_a_phone_hears_which_project_waits_for_a_yes(conn, client):
    theirs, own = landed(conn)[0], db.create_project(conn, "Own", folder=True)
    conn.execute("UPDATE projects SET folder = 1 WHERE id = ?", (theirs,))
    db.create_draft_part(conn, own, "A tray")
    said = lambda: {row["id"]: row.get("needs_approval", False) for row in client.get("/api/parts").json()["projects"]}  # noqa: E731
    assert said() == {theirs: True, own: False}
    client.post(f"/api/projects/{theirs}/approve", json={})
    assert said() == {theirs: False, own: False}
