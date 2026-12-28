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
    # A build process that has just ended may still be clearing its own folder in .tmp away.
    shutil.copytree(home, tmp_path / "home", ignore=shutil.ignore_patterns(".tmp"))
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("NURB_ELECTRONICS", "1")
    table = Table(tmp_path)
    monkeypatch.setattr(board_finding, "boards", table.look)
    monkeypatch.setattr(board_wire, "Wire", lambda device: table.board.wire())
    desks, real = [], board_link.Desk
    monkeypatch.setattr(board_link, "Desk", lambda *given, **more: desks.append(real(*given, **more)) or desks[-1])
    conn = db.connect(check_same_thread=False)
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if "/board" in getattr(r, "path", "") or "/code/" in getattr(r, "path", "")]))
    client.table, client.at, client.conn, client.project = table, f"/api/projects/{project}/board", conn, project
    yield client
    # As the serve does when it ends. Left alone, it goes on watching through every test after this one, in their folders.
    for desk in desks:
        desk.close()
    assert not any(thread.name == "nurb-boards" for thread in threading.enumerate())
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
    assert {p.name for p in put.iterdir()} == {"thirsty.py", "memory.py", "watering.py", "wiring.py"}
    # One letter of a helper changes, and the yes is gone.
    row = next(r for r in db.programs_of(page.conn, page.project) if r["name"] == "watering")
    db.add_revision(page.conn, row["id"], row["source"] + "\n# more\n")
    assert until(page, "newer_here")["ask"] == "code"
    assert page.post(f"{page.at}/load", json={}).json()["why"] == "ask"
    monkeypatch.setattr(engine_run, "needs_approval", lambda conn, project: True)
    assert page.get(page.at).json()["board"]["ask"] == "project"


def test_the_page_hears_what_the_code_can_do_what_was_there_and_what_the_board_tells(page):
    now = until(page, "ready")
    assert now["theirs"] is True and now["board"] == "CLUE"
    said = page.get(page.at).json()
    assert said["asks"]["hash"] == now["hash"] and "Turn the submersible pump on and off" in said["asks"]["can"]
    assert [one["name"] for one in said["asks"]["code"]] == ["thirsty", "memory", "watering"], "nurb's own file is no question"
    x, y = said["picture"]["plug"]
    assert 0 < x < said["picture"]["size"][0] and 0 < y < said["picture"]["size"][1] and said["picture"]["screen"]
    assert page.get(said["picture"]["url"]).content[:4] == b"\x89PNG"
    page.post(f"{page.at}/yes", json={"hash": now["hash"]})
    page.table.board.speaks = b"nurb soil=2.20 state=thirsty each=2.0 drinks=0 drank=0.0\r\n"
    page.post(f"{page.at}/load", json={})
    now = until(page, "running")
    assert page.get(page.at).json()["asks"] is None
    page.table.board.out += b"nurb soil=2.20 state=drinking each=2.0 drinks=1 drank=2.0\r\n"
    end = time.monotonic() + 5
    while not (story := page.get(page.at).json()["board"]["story"])["drinks"]:
        assert time.monotonic() < end
        time.sleep(0.05)
    assert [it["is"] for it in story["happened"]] == ["woke", "drink"] and story["name"] == "soil"
    chat = [dict(row) for row in page.conn.execute("SELECT * FROM messages WHERE project_id=? AND content LIKE 'First drink%'", (page.project,))]
    assert len(chat) == 1 and chat[0]["part"] == "thirsty_plant" and "agent" not in json.loads(chat[0]["payload"])
    # A board that talks nonsense makes no second first drink.
    for n in (0, 1, 0, 1):
        page.table.board.out += f"nurb soil=2.20 state=drinking drinks={n} drank=2.0\r\n".encode()
    time.sleep(1)
    assert page.conn.execute("SELECT COUNT(*) FROM messages WHERE content LIKE 'First drink%'").fetchone()[0] == 1
    # Less water: the board still has the other number, and nurb says which.
    row = next(r for r in db.programs_of(page.conn, page.project) if r["name"] == "watering")
    db.add_revision(page.conn, row["id"], row["source"].replace("PULSE = 2.0", "PULSE = 1.0"))
    assert until(page, "newer_here")["changes"] == [[2.0, 1.0]]


def test_a_change_to_the_code_can_be_taken_back_once_and_only_while_it_is_the_last(page):
    ask = lambda **sent: json.loads(mcp_server.dispatch(page.conn, "edit_code", {"project_id": page.project, "name": "watering", **sent}, "http://x").content[0].text)  # noqa: E731
    rows = lambda: [serve._message(page.conn, r)["payload"] for r in page.conn.execute("SELECT * FROM messages WHERE project_id=? AND payload LIKE '%code_change%' ORDER BY sequence_number", (page.project,))]  # noqa: E731
    source = lambda: next(r for r in db.programs_of(page.conn, page.project) if r["name"] == "watering")["source"]  # noqa: E731
    before = source()
    ask(old_string="PULSE = 2.0", new_string="PULSE = 1.0", note="Less water.", was="Seconds per drink was 2")
    ask(old_string="SOAK = 10 * 60", new_string="SOAK = 20 * 60")
    first, = rows()
    assert first["was"] == "Seconds per drink was 2" and first["undo"] is False, "another change came after it"
    undo = lambda row: page.post(f"/api/projects/{page.project}/code/{row['program_id']}/undo", json={"revision": row["revision"]})  # noqa: E731
    assert undo(first).status_code == 409 and "SOAK = 20" in source()
    ask(old_string="MAX_DAY = 6", new_string="MAX_DAY = 4", was="Drinks a day was 6")
    last = rows()[-1]
    assert last["undo"] is True and undo(last).status_code == 200
    assert "MAX_DAY = 6" in source() and "SOAK = 20" in source() and source() != before
    assert [row["undo"] for row in rows()] == [False, False] and undo(last).status_code == 409


def test_its_wires_are_tested_one_by_one(page):
    tests = page.get(page.at).json()["tests"]
    assert {n: (it["test"], it["pin"]) for n, it in tests.items()} == {"4": ("feel", "board.P1"), "6": ("nudge", "board.P2")}
    page.table.board.volts = lambda: 0.0
    assert "loose" in page.post(f"{page.at}/test", json={"wire": 4}).json()["says"]
    assert page.post(f"{page.at}/test", json={"wire": 6}).json()["says"] == "Did you hear it?"
    assert page.table.board.motor_ran == pytest.approx(0.5) and page.table.board.motor == 0
    ran = page.table.board.motor_ran
    assert page.post(f"{page.at}/test", json={"wire": 6, "test": "feel"}).json()["why"] == "changed" and page.table.board.motor_ran == ran, "a sensor was meant"
    for bad in ({}, {"wire": "4"}, {"wire": True}, {"wire": 4, "step": "x"}, {"wire": 4, "moving": "import os"}):
        assert page.post(f"{page.at}/test", json=bad).status_code == 400
    assert page.post(f"{page.at}/test", json={"wire": 1}).json()["why"] == "no_test"
    assert page.post(f"{page.at}/rest", json={}).status_code == 200


def test_nobody_sees_any_of_it_yet(page, monkeypatch, tmp_path):
    monkeypatch.delenv("NURB_ELECTRONICS")
    page.table.board = Board(fill(tmp_path / "other"))
    assert page.get(page.at + "/picture.png").status_code == 404
    for path in ("", "/load", "/update", "/yes", "/test", "/rest"):
        sent = {"hash": "x", "wire": 4}
        assert (page.post(page.at + path, json=sent) if path else page.get(page.at)).status_code == 404
