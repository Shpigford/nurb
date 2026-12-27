"""A size that was typed and not saved is on the screen of whoever typed it, and nowhere else."""

import io
import json
import threading
import time

import pytest
import trimesh

from nurb import db, engine_run, mcp_server, serve, typed
from test_plate import client, conn  # noqa: F401  (fixtures)
from test_shared_sizes import put, trays  # noqa: F401  (fixtures)
from test_typed_size import part  # noqa: F401  (fixtures)

SIGN = """from nurb import *


@part
def sign(width=60.0, holes=2, bold=False, text="Hi"):
    if len(text) > 5 or holes > 4 or width > 80:
        reject("Too much for this sign.")
    return Box(width, 20, 4 + holes + bold)
"""


@pytest.fixture
def sign(conn):  # noqa: F811
    project = db.create_project(conn, "Sign")
    part = db.create_part(conn, project, "sign", SIGN)
    engine_run.run_build(conn, part)
    return project, part


def look(client, part, values, *names):  # noqa: F811
    """What the page does while somebody types: it shows the size, and says that it was typed."""
    assert client.post(f"/api/parts/{part}/params", json={"values": values, "typed": list(names)}).status_code == 200


def entry(client, project, part):  # noqa: F811
    return next(p for p in client.get(f"/api/projects/{project}").json()["parts"] if p["id"] == part)


def leave(client, part):  # noqa: F811
    return client.post(f"/api/parts/{part}/params/let-go", json={}).json()["let_go"]


def test_a_refused_shared_size_goes_when_the_part_is_left(conn, client, trays):  # noqa: F811
    project, ids = trays
    spoon = ids["spoon_tray"]
    look(client, spoon, {"height": 90}, "height")
    assert put(client, spoon, "height", 60, 90)["why"] == "check"
    assert entry(client, project, spoon)["not_saved"] == ["height"]
    assert leave(client, spoon)
    now = entry(client, project, spoon)
    assert now["overrides"] == {} and "not_saved" not in now and round(now["build"]["stats"]["bbox"][2]) == 60
    assert not leave(client, spoon)


@pytest.mark.parametrize("name, was, value", [("width", 60, 90), ("holes", 2, 9), ("text", "Hi", "Much too long")])
def test_so_does_a_size_or_a_choice_of_its_own(conn, client, sign, name, was, value):  # noqa: F811
    project, part = sign
    look(client, part, {name: value}, name)
    assert put(client, part, name, was, value)["why"] == "check"
    assert entry(client, project, part)["not_saved"] == [name]
    assert leave(client, part) and entry(client, project, part)["overrides"] == {}


def test_on_a_saved_size_it_goes_back_to_that_one(conn, client, sign):  # noqa: F811
    project, part = sign
    client.post(f"/api/parts/{part}/variants", json={"name": "Long", "values": {"width": 75}})
    long = entry(client, project, part)["variants"][0]["values"]
    look(client, part, {**long, "width": 95}, "width")
    assert put(client, part, "width", 75, 95, variant="Long")["why"] == "check"
    assert entry(client, project, part)["not_saved"] == ["width"]
    assert leave(client, part) and entry(client, project, part)["overrides"] == long


def test_saving_another_size_does_not_make_it_look_saved(conn, client, sign):  # noqa: F811
    project, part = sign
    look(client, part, {"width": 90}, "width")
    put(client, part, "width", 60, 90)
    assert "change" in put(client, part, "holes", 2, 3, trying={"width": 90}, typed=["width", "holes"])
    now = entry(client, project, part)
    assert now["overrides"] == {"width": 90.0} and now["not_saved"] == ["width"]
    assert leave(client, part)
    assert entry(client, project, part)["overrides"] == {} and "holes=3" in entry(client, project, part)["source"]


def test_what_was_left_in_the_settings_panel_stays(conn, client, sign):  # noqa: F811
    project, part = sign
    look(client, part, {"holes": 3})
    assert not leave(client, part)
    look(client, part, {"holes": 3, "width": 90}, "width")
    assert leave(client, part)
    assert entry(client, project, part)["overrides"] == {"holes": 3}


def test_a_saved_size_stays_when_the_part_is_left(conn, client, sign):  # noqa: F811
    project, part = sign
    look(client, part, {"width": 70}, "width")
    put(client, part, "width", 60, 70)
    assert not leave(client, part)
    assert "width=70.0" in entry(client, project, part)["source"]


def test_a_restart_takes_it_back_before_anybody_opens_the_part(conn, client, sign, monkeypatch):  # noqa: F811
    project, part = sign
    look(client, part, {"width": 90}, "width")
    assert typed.left_over(conn) == [part]
    # The background builder, for the one thing it does first.
    wake, stop = threading.Event(), threading.Event()
    path = conn.execute("PRAGMA database_list").fetchone()["file"]
    connect = db.connect
    monkeypatch.setattr(db, "connect", lambda: connect(path))
    worker = threading.Thread(target=serve.build_unbuilt, args=(wake, stop), daemon=True)
    worker.start()
    until = time.monotonic() + 60
    while typed.left_over(conn) and time.monotonic() < until:
        time.sleep(0.1)
    stop.set()
    wake.set()
    worker.join(30)
    assert entry(client, project, part)["overrides"] == {}


def test_an_agent_is_told_about_a_file_with_a_size_that_is_not_saved(conn, sign, client, tmp_path, monkeypatch):  # noqa: F811
    project, part = sign
    look(client, part, {"width": 70})
    monkeypatch.setattr(mcp_server, "_lent_action", lambda lent, name: lambda *a: ("sign", "stl", b"x", None) if name == "export_part"
                        else {"kind": "slice", "seconds": 1, "spoken": "", "grams": 1, "weight": "", "settings": []})
    args = {"project_id": project, "part_name": "sign", "format": "stl", "folder": str(tmp_path)}
    said = json.loads(mcp_server.export_part(conn, args, "", {}).work().content[0].text)
    assert "width 70" in said["not_saved"]
    assert "width" in json.loads(mcp_server.slice_part(conn, args, "", {}).work().content[0].text)["not_saved"]
    look(client, part, {})
    assert "not_saved" not in json.loads(mcp_server.export_part(conn, args, "", {}).work().content[0].text)


def test_the_plate_never_has_it(conn, client, trays):  # noqa: F811
    project, ids = trays
    look(client, ids["spoon_tray"], {"height": 90}, "height")
    laid = client.get(f"/api/projects/{project}/plate").json()
    shown = trimesh.load(io.BytesIO(client.get(laid["plates"][0]["glb_url"]).content), file_type="glb").to_geometry()
    assert round(shown.extents[2]) == 60
