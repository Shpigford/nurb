"""The step "Order your board" of Assemble, through the routes the page uses: from the first look to a board that's on its way."""

import inspect
import io
import json
import pathlib
import threading
import zipfile

import numpy as np
import pytest
from PIL import Image
from test_own_board import record

from nurb import answers, board_makers, board_page, board_read, db, engine_run, folder, footprints, own_board

DESIGN = pathlib.Path(__file__).parent / "wired" / "own_board"


def built_here(request, timeout):
    """A build without the worker, which is another process, where the switch is closed."""
    make = engine_run.OPS[request.get("op", "build")]
    return answers.checked(make(**{k: v for k, v in request.items() if k in inspect.signature(make).parameters}), [])


@pytest.fixture
def page(tmp_path, monkeypatch):
    """(what the routes answer, the library, the part)."""
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import serve

    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    monkeypatch.setattr("nurb.slicing.kit", lambda *a: (None, "no slicer found that can write these print settings"))
    monkeypatch.setattr(own_board, "OPEN", True)
    monkeypatch.setattr(engine_run, "_on_worker", built_here)
    monkeypatch.setattr(board_makers, "fresh", lambda today=None: True)
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    project, _ = folder.import_folder(conn, DESIGN)
    part = next(row for row in db.parts_of(conn, project) if row["name"] == "waterer")
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")]))
    yield client, conn, part
    conn.close()


def test_its_files_go_along_with_the_project(page):
    """A page about it says how to get the board made: its ZIP, the step that orders it, and the line on the list."""
    from nurb import packing, published

    _, conn, part = page
    engine_run.run_build(conn, part["id"])
    gathered = packing.gather(conn, part, db.latest_ok_run(conn, part["id"]))
    entry, data = next((entry, data) for entry, data in gathered.entries if entry["kind"] == "board")
    assert entry["path"] == "files/circuit-board.zip" and entry["note"].startswith("60 × 46 mm, 2 layers, 1.6 mm thick.")
    published.look("board", entry["path"], data)
    step = next(step for step in gathered.plan["steps"] if step["title"] == "Order your board")
    assert "Upload circuit-board.zip" in step["say"]
    assert next(row for row in gathered.buy if row["name"].startswith("Circuit board"))["note"].startswith("Ordered from a company")
    # Looking at what would go along saves nothing for the person.
    assert not conn.execute("SELECT 1 FROM own_boards").fetchone()


def test_from_the_first_look_to_the_mail_and_back(page):
    client, conn, part = page
    url = f"/api/parts/{part['id']}"
    steps = client.post(f"{url}/steps", json={}).json()["steps"]
    assert next(step for step in steps if step["heading"] == "1")["board"] is True and sum("board" in step for step in steps) == 1

    # The company sends only the bare board, so its sockets and pins are on the list, and the board itself in no shop.
    rows = {row["name"]: row for row in json.loads(db.latest_ok_run(conn, part["id"])["stats"])["making"]["rows"]}
    assert rows["Circuit board, 60 × 46 mm"]["board"] is True and rows[footprints.SOCKETS]["count"] == 2 and rows[footprints.PINS] == {"how": "bought", "name": footprints.PINS, "count": 1, "snap": [3, 3]}
    assert any(name.startswith("Solder,") for name in rows)
    now = client.post(f"{url}/own-board", json={}).json()
    assert (now["number"], now["saved"], now["ordered"], now["before"]) == (1, False, None, None)
    assert now["size"] == [60, 46] and now["words"] == ["Soil", "Pump", "Pico"] and now["rows"] == ["2 long rows", "2 groups of 3"] and now["missing"] == "Pump"
    assert [maker["name"] for maker in now["makers"]] == ["PCBWay", "JLCPCB", "OSH Park"]

    saved = client.post(f"{url}/own-board/save", json={})
    assert saved.status_code == 200 and now["file"] in saved.headers["content-disposition"]
    drills = zipfile.ZipFile(io.BytesIO(saved.content)).read("board.drl").decode()
    assert now["holes"] == len(board_read._drills(drills)) and now["corners"] == 4
    assert client.post(f"{url}/own-board", json={}).json()["saved"]

    # Another design is another board, and the file is of the one before.
    source = "\n".join(line for line in part["source"].split("\n") if "wire((cable" not in line)
    db.add_revision(conn, part["id"], source.replace("own_board(pico, soil, cable, size=BOARD)", "own_board(pico, soil, size=BOARD)").replace(', most={"pump": (2, 6)}', ""), note="Without the pump")
    then = client.post(f"{url}/own-board", json={}).json()
    assert (then["number"], then["saved"]) == (2, False)
    assert then["before"] == {"number": 1, "ordered": False, "file": now["file"], "said": "The pump goes in here", "now": "No place for the pump"}

    # Back to board 1, with everything that belongs to it.
    assert client.post(f"{url}/own-board/ordered", json={"number": 1, "maker": "", "back": True}).status_code == 200
    again = client.post(f"{url}/own-board", json={}).json()
    assert (again["number"], again["saved"], again["ordered"]) == (1, True, "")
    assert client.post(f"{url}/own-board/ordered", json={"number": 1, "maker": "OSH Park"}).status_code == 200
    assert client.post(f"{url}/own-board", json={}).json()["ordered"] == "OSH Park"
    assert client.post(f"{url}/own-board/ordered", json={"number": 7, "maker": ""}).status_code == 404
    said = [row["content"] for row in conn.execute("SELECT content FROM messages ORDER BY sequence_number")]
    assert "Saved the files of board 1." in said and "Ordered board 1 at OSH Park." in said and any(line.startswith("Went back to board 1") for line in said)

    size = lambda which, more="": Image.open(io.BytesIO(client.get(f"{again['pictures']}/{which}.png?w=300&h=230{more}").content)).size  # noqa: E731
    assert size("front") == size("back") == size("missing", "&color=purple") == (600, 460)
    assert client.get(f"{again['pictures']}/before.png").status_code == 404 and client.get(f"{again['pictures']}/other.png").status_code == 404




@pytest.fixture
def desk(tmp_path, monkeypatch):
    monkeypatch.setattr(own_board, "OPEN", True)
    monkeypatch.setattr(board_page.board_orders, "state", lambda *a: {"number": 1, "before": None})
    return lambda which, one, **more: board_page.picture(None, {"id": "x"}, one, "Thirsty plant", which, 600, **more)


def test_something_missing_shows_the_same_board_without_its_last_place(desk):
    one = record(size=(60, 46))
    front, missing = desk("front", one), desk("missing", one)
    other = np.argwhere((front != missing).any(axis=2))
    assert front.shape == missing.shape == (460, 600, 4) and len(other) > 500
    laid = own_board.made(one).laid
    # Its word is gone, and the one beside it stands where it stood.
    at = lambda frame: (slice(8, 45), slice(int(frame[0] * 10) + 4, int((frame[0] + frame[2]) * 10) - 4))  # noqa: E731
    soil, pump = laid.frames
    assert (front[at(pump)] != missing[at(pump)]).any() and not (front[at(soil)] != missing[at(soil)]).any()


def test_a_board_without_a_way_says_what_would_do(desk, monkeypatch):
    monkeypatch.setattr(own_board, "made", lambda one: (_ for _ in ()).throw(own_board.Refused("no", "There’s no way left for the pump.", (65, 46), "Pump")) if one["own_board"]["size"] == [60, 46] else real(one))
    one = record(size=(60, 46))
    assert board_page.told(None, {"id": "x"}, one, "Thirsty plant") == {"size": [60, 46], "refused": {"why": "There’s no way left for the pump.", "size": [65, 46], "part": "Pump"}}
    assert desk("front", one).shape[1] == 600
    with pytest.raises(LookupError):
        desk("back", one)


real = own_board.made


def test_after_the_mail_somebody_solders_and_plugs_in(monkeypatch):
    from nurb import wiring_steps

    monkeypatch.setattr(own_board, "OPEN", True)
    table = wiring_steps.Table(record(size=(60, 46)))
    steps = table.before({})
    said = [step["text"] for step in steps]
    assert said[:6] == [
        "Order your board.", "Push the Pico into its sockets, then set it on the board.", "Turn it over and solder the two long rows.", "Put in the six pins and solder them.",
        "Push the plug of the cable for the motor driver into the motor driver.", "Plug in the soil sensor and the motor driver."]
    assert [step.get("joints") for step in steps[:4]] == [None, None, 40, 6] and steps[1]["arrived"]
    assert "Is red not in the middle of the plug of the soil sensor? Stop" in steps[5]["more"]
    assert said.index("Plug in USB and let the sensor feel.") > 5, "nothing gets power before it is plugged in"
    # The list says the colors as they lie beside each other on the board.
    soil, pump = (next(group for group in table.rows() if group["title"] == title) for title in ("Soil sensor, at Soil", "Motor driver, at Pump"))
    assert [(row["name"], row["to"]) for row in soil["rows"]] == [("Black", "GND"), ("Red", "3V3"), ("Blue", "AOUT")]
    assert [(row["name"], row["to"]) for row in pump["rows"]] == [("Black", "GND"), ("Red", "5V"), ("White", "SIG")]
    # Every picture has the board in its company's color.
    for step in steps[1:4] + steps[5:6]:
        shot = step["pictures"][0][0]
        for size in ((670, 640), (360, 420), (720, 380)):
            green, purple = shot.pixels(*size), shot.painted("purple", "Thirsty plant", 2).pixels(*size)
            assert green.shape == (2 * size[1], 2 * size[0], 4) and (green != purple).any()


def test_the_first_list_has_the_board_and_what_goes_on_it_by_themselves(monkeypatch):
    from nurb import needed

    said = [("Your circuit board", "Bare, ordered with one file"), ("2 rows of 20 sockets", "The Pico plugs in here"), ("1 strip of 40 pins", "You snap off 2 pieces of 3"), ("Raspberry Pi Pico H", "With its pins already on")]
    things = [{"name": name, "note": note, "where": "get"} for name, note in said]
    monkeypatch.setattr(own_board, "OPEN", True)
    assert [(group["title"], [one["name"] for _, one in group["things"]]) for group in needed.groups(things)] == [
        ("For the board", ["Your circuit board", "2 rows of 20 sockets", "1 strip of 40 pins"]), ("What plugs in", ["Raspberry Pi Pico H"])]
    for thing in things[:3]:
        assert len({needed.picture(thing), needed.picture(thing, dark=True)}) == 2 and needed._drawing(thing)
    # What the design takes then is the same thing, by its name in a shop.
    for name in (footprints.SOCKETS, footprints.PINS, "Circuit board, 60 × 46 mm"):
        assert needed.Named(name).what
    monkeypatch.setattr(own_board, "OPEN", False)
    assert [group["title"] for group in needed.groups(things)] == ["What it takes"]


def test_history_says_which_revision_was_ordered(page):
    client, conn, part = page
    url = f"/api/parts/{part['id']}"
    client.post(f"{url}/own-board/save", json={})
    assert [row.get("board") for row in client.get(f"{url}/revisions").json()["revisions"]] == ["Board 1"]
    client.post(f"{url}/own-board/ordered", json={"number": 1, "maker": "PCBWay"})
    assert [row.get("board") for row in client.get(f"{url}/revisions").json()["revisions"]] == ["Board 1, ordered"]


def test_it_is_offered_once_to_somebody_who_makes_several(page, monkeypatch):
    from nurb import board_offer, mcp_server

    client, conn, part = page
    loose = part["source"].replace("board = own_board(pico, soil, cable, size=BOARD)", "").replace("lid, pico, board, driver", "lid, pico, driver")
    db.add_revision(conn, part["id"], loose, note="With loose wires")
    client.post(f"/api/parts/{part['id']}/own-board", json={})
    five = lambda count: mcp_server._text_of(mcp_server.set_plate(conn, {"project_id": part["project_id"], "parts": [{"part_name": "waterer", "count": count}]}, ""))  # noqa: E731
    steps = lambda: [step["id"] for one in client.get(f"/api/projects/{part['project_id']}").json()["parts"] if one["name"] == "waterer" for step in one["next_steps"]]  # noqa: E731
    assert "offer_a_board" not in five(1)
    db.add_message(conn, part["project_id"], "user", "No soldering, please.", {}, part="waterer")
    assert "offer_a_board" not in five(5)
    db.add_message(conn, part["project_id"], "user", "Soldering is fine after all.", {}, part="waterer")
    said = five(5)
    assert "about $43 for the boards" in said and "46 joints" in said and "each of the 2 things" in said
    assert steps() == ["own_board", "keep_wires"]
    db.add_message(conn, part["project_id"], "user", board_offer.KEEP, {}, part="waterer")
    assert "own_board" not in steps() and "offer_a_board" not in five(6), "after an answer it never comes again"


def test_the_guide_has_it():
    from nurb import guide

    assert "own-board" in guide.topics() and "own_board(pico, soil, cable, size=BOARD)" in guide.topic_text("own-board")


def test_on_paper_it_is_drawn_for_black_ink(monkeypatch):
    from nurb import instructions, wiring_steps

    monkeypatch.setattr(own_board, "OPEN", True)
    steps = [step for step in wiring_steps.Table(record(size=(60, 46))).before({}) if hasattr(step["pictures"][0][0], "painted")]
    assert len(steps) == 5 and "60 × 46 mm, 2 layers, 51 holes and 1.6 mm thick" in steps[0]["on_paper"]
    assert steps[-1]["on_paper"] == "Soil: black on GND, red on 3V3 and blue on AOUT. Pump: black on GND, red on 5V and white on SIG."
    [first, *_] = instructions.drawn([{**step, "heading": str(n), "hardware": []} for n, step in enumerate(steps, 1)], "Thirsty plant", 2)
    page = np.asarray(first.convert("RGB") if hasattr(first, "convert") else Image.fromarray(first).convert("RGB")).reshape(-1, 3).astype(int)
    assert (page.max(axis=1) - page.min(axis=1)).max() < 40, "no green board that eats the ink"
