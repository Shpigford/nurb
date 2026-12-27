"""The plant from its project folder to a pretend board, only through what the page can ask."""

import json
import pathlib
import shutil
import threading
import time

import pytest
from pretend_board import Board, fill
from test_board_link import Table

from nurb import board_finding, board_link, board_wire, db, engine_run, folder, mcp_server, serve

PLANT = pathlib.Path(__file__).parents[1] / "examples" / "electronics" / "plant"


@pytest.fixture(scope="module")
def built(tmp_path_factory):
    """A library with the plant in it, built once."""
    home = tmp_path_factory.mktemp("plant") / "home"
    with pytest.MonkeyPatch.context() as patch:
        patch.setenv("NURB_HOME", str(home))
        patch.setattr(engine_run, "needs_approval", lambda conn, project: False)
        conn = db.connect()
        project, _ = folder.import_folder(conn, PLANT)
        said = json.loads(mcp_server.dispatch(conn, "run_build", {"project_id": project, "part_name": "thirsty_plant"}, "http://x").content[0].text)
        assert said["passed"], said
        conn.close()
    return home, project


@pytest.fixture
def page(tmp_path, monkeypatch, built):
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    home, project = built
    shutil.copytree(home, tmp_path / "home")
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("NURB_ELECTRONICS", "1")
    table = Table(tmp_path)
    monkeypatch.setattr(board_finding, "boards", table.look)
    monkeypatch.setattr(board_wire, "Wire", lambda device: table.board.wire())
    conn = db.connect(check_same_thread=False)
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if "/board" in getattr(r, "path", "")]))
    client.table, client.at, client.conn, client.project = table, f"/api/projects/{project}/board", conn, project
    yield client
    for thread in threading.enumerate():
        if thread.name == "nurb-boards":
            monkeypatch.setattr(board_link, "LEASE", 0)
            thread.join(5)
    conn.close()


def until(page, state):
    end = time.monotonic() + 10
    while (now := page.get(page.at).json()["board"])["state"] != state:
        assert time.monotonic() < end, now
        time.sleep(0.05)
    return now


def test_the_plant_goes_on_the_board_and_is_heard(page, monkeypatch):
    now = until(page, "ready")
    # Imported from a folder, so it is somebody else's code until the person has said yes to exactly these files.
    assert now["ask"] == "code" and page.post(f"{page.at}/load", json={}).json()["why"] == "ask"
    assert (page.table.board.folder / "code.py").read_text() == "print('mine')"
    assert page.post(f"{page.at}/yes", json={"hash": "0" * 64}).status_code == 409
    assert page.post(f"{page.at}/yes", json={"hash": now["hash"]}).status_code == 200
    done = page.post(f"{page.at}/load", json={}).json()
    assert done["stopped"] is None and pathlib.Path(done["copy"]).is_dir()
    now = until(page, "running")
    assert now["values"]["soil"] == "1.42" and "ask" not in now
    put = next(p for p in page.table.board.folder.iterdir() if p.name.startswith("nurb_"))
    assert {p.name for p in put.iterdir()} == {"thirsty.py", "watering.py", "wiring.py"}
    # One letter of a helper changes, and the yes is gone.
    row = next(r for r in db.programs_of(page.conn, page.project) if r["name"] == "watering")
    db.add_revision(page.conn, row["id"], row["source"] + "\n# more\n")
    assert until(page, "newer_here")["ask"] == "code"
    assert page.post(f"{page.at}/load", json={}).json()["why"] == "ask"
    monkeypatch.setattr(engine_run, "needs_approval", lambda conn, project: True)
    assert page.get(page.at).json()["board"]["ask"] == "project"


def test_its_wires_are_tested_one_by_one(page):
    tests = page.get(page.at).json()["tests"]
    assert {n: (it["test"], it["pin"]) for n, it in tests.items()} == {"4": ("feel", "board.P1"), "6": ("nudge", "board.P2")}
    page.table.board.volts = lambda: 0.0
    assert "loose" in page.post(f"{page.at}/test", json={"wire": 4}).json()["says"]
    assert page.post(f"{page.at}/test", json={"wire": 6}).json()["says"] == "Did you hear it?"
    assert page.table.board.motor_ran == pytest.approx(0.5) and page.table.board.motor == 0
    for bad in ({}, {"wire": "4"}, {"wire": True}, {"wire": 4, "step": "x"}, {"wire": 4, "moving": "import os"}):
        assert page.post(f"{page.at}/test", json=bad).status_code == 400
    assert page.post(f"{page.at}/test", json={"wire": 1}).json()["why"] == "no_test"
    assert page.post(f"{page.at}/rest", json={}).status_code == 200


def test_nobody_sees_any_of_it_yet(page, monkeypatch, tmp_path):
    monkeypatch.delenv("NURB_ELECTRONICS")
    page.table.board = Board(fill(tmp_path / "other"))
    for path in ("", "/load", "/update", "/yes", "/test", "/rest"):
        sent = {"hash": "x", "wire": 4}
        assert (page.post(page.at + path, json=sent) if path else page.get(page.at)).status_code == 404
