"""Saved views: a camera view kept with a part under a name, by the agent or the person."""

import json
import threading

import pytest
from starlette.applications import Starlette
from starlette.testclient import TestClient

from nurb import db, mcp_server, serve

BASE = "http://127.0.0.1:7373"
CUBE = "from nurb import *\n\n\n@part\ndef cube(width=20.0):\n    return Box(width, width, width)\n"
LATCH = {"at": [0, -10, 0], "from": [1, -1, 0.8], "across": 40}


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    yield conn
    conn.close()


@pytest.fixture
def part(conn):
    project = db.create_project(conn, "cubes")
    return project, db.create_part(conn, project, "cube", CUBE)


def call(conn, tool, project, **args):
    return mcp_server.dispatch(conn, tool, {"project_id": project, "part_name": "cube", **args}, BASE)


def views(conn, project):
    return db.views_of(conn, db.parts_of(conn, project)[0]["id"])


def test_the_agent_saves_moves_and_removes_a_view(conn, part):
    project, _ = part
    assert not call(conn, "save_view", project, name="Latch", **LATCH).is_error
    assert not call(conn, "save_view", project, name=" Latch ", **{**LATCH, "across": 25}).is_error
    [view] = views(conn, project)
    assert (view["name"], view["at"], view["from"], view["across"], view["by"]) == ("Latch", [0, -10, 0], [1, -1, 0.8], 25, "agent")
    assert not call(conn, "delete_view", project, name="Latch").is_error
    assert views(conn, project) == []


def test_an_agent_keeps_three_views_and_a_person_can_add_more(conn, part):
    project, part_id = part
    for name in ("Latch", "Hinge", "Rim"):
        assert not call(conn, "save_view", project, name=name, **LATCH).is_error
    refused = call(conn, "save_view", project, name="Foot", **LATCH)
    assert refused.is_error and "3 views" in refused.content[0].text
    db.save_view(conn, part_id, "Mine", [0, 0, 0], [0, 0, 1], 60, "person")
    assert [v["name"] for v in views(conn, project)] == ["Latch", "Hinge", "Rim", "Mine"]


def test_an_agent_never_touches_a_view_the_person_saved(conn, part):
    project, part_id = part
    db.save_view(conn, part_id, "Latch", [0, 0, 0], [0, 0, 1], 60, "person")
    for tool, args in (("save_view", LATCH), ("delete_view", {})):
        assert call(conn, tool, project, name="Latch", **args).is_error
    [view] = views(conn, project)
    assert view["by"] == "person" and view["across"] == 60


@pytest.mark.parametrize("bad", [{"from": [0, 0, 0]}, {"across": 0}, {"at": [0, 0]}, {"name": " "}])
def test_a_view_that_shows_nothing_is_refused(conn, part, bad):
    project, _ = part
    assert call(conn, "save_view", project, **{"name": "Latch", **LATCH, **bad}).is_error
    assert views(conn, project) == []


def test_the_page_saves_reads_and_removes_a_view(conn, part):
    project, part_id = part
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")]))
    assert client.post(f"/api/parts/{part_id}/views", json={"name": "Back / left", **LATCH}).status_code == 200
    [shown] = client.get(f"/api/projects/{project}").json()["parts"][0]["views"]
    assert shown["name"] == "Back / left" and shown["by"] == "person"
    assert client.post(f"/api/parts/{part_id}/views", json={"name": "Half"}).status_code == 400
    assert client.delete(f"/api/parts/{part_id}/views/Back%20%2F%20left").status_code == 200
    assert client.get(f"/api/projects/{project}").json()["parts"][0]["views"] == []


def test_a_build_with_moving_bodies_asks_for_a_view_until_there_is_one(conn, part):
    project, _ = part

    def note():
        said = call(conn, "run_build", project)
        assert not said.is_error, said.content[0].text
        return json.loads(said.content[0].text).get("save_view_note")

    assert note() is None  # a cube has nothing to find
    source = CUBE.replace("return Box(width, width, width)", "return print_in_place(Box(width, width, 9), Pos(30, 0, 0) * Box(9, width, 9))")
    call(conn, "write_part_source", project, source=source)
    assert "call save_view" in note()
    call(conn, "save_view", project, name="Hinge", **LATCH)
    assert "Hinge" in note()
