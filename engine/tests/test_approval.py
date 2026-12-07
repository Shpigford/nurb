"""Someone else's code asks before it first runs, wherever no sandbox walls in the build."""

import pathlib
import shutil
import threading

import pytest
from starlette.applications import Starlette
from starlette.testclient import TestClient

from nurb import db, engine_run, folder, mcp_server, sandbox, serve, share

SOURCE = "from nurb import *\n\n@part\ndef slab(width=10.0):\n    return Box(width, 10, 2)\n"
UNCONFINED = {"kind": "process", "filesystem": False, "network": False, "programs": False}
ASKS = engine_run.asks  # the real one, before conftest silences it
SEATBELT = {"kind": "seatbelt", "filesystem": True, "network": True, "programs": True}


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setattr(sandbox, "capabilities", lambda: UNCONFINED)
    monkeypatch.setattr(engine_run, "asks", ASKS)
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


def test_a_sandboxed_build_never_asks(conn, monkeypatch):
    shared, _ = landed(conn)
    monkeypatch.setattr(sandbox, "capabilities", lambda: SEATBELT)
    assert not engine_run.needs_approval(conn, shared)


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
