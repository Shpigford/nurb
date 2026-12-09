"""The starters New part offers: finished parts that build clean, and open as a part of the person's own."""

import threading

import pytest

from nurb import builder, checks, db, engine_run, serve, starters


@pytest.mark.parametrize("name", list(starters.STARTERS))
def test_every_starter_builds_and_reports_clean(name):
    shape = builder.build(starters.path(name))[0]
    assert checks.run(shape, checks.from_card(starters.path(name))) == []


@pytest.mark.parametrize("name", list(starters.STARTERS))
def test_every_starter_has_both_pictures(name):
    for dark in (False, True):
        assert starters.picture(name, dark=dark).startswith(b"\x89PNG")


def test_every_starter_file_is_listed():
    assert sorted(starters.STARTERS) == sorted(p.stem for p in starters.FOLDER.glob("*.py"))


def test_a_starter_fills_the_new_part_and_a_second_one_gets_its_own_name(tmp_path, monkeypatch):
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect(check_same_thread=False)
    project_id = db.create_project(conn, "folder", folder=True)
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=routes))

    listed = client.get("/api/starters").json()["starters"]
    assert [s["name"] for s in listed] == list(starters.STARTERS)
    assert client.get(listed[0]["picture_url"]).headers["content-type"] == "image/png"

    url = f"/api/projects/{project_id}/starters"
    assert client.post(url, json={"name": "name_tag"}).json() == {"part": "name_tag"}
    assert client.post(url, json={"name": "name_tag"}).json() == {"part": "name_tag_2"}
    assert client.post(url, json={"name": "nope"}).status_code == 400

    parts = {p["name"]: p for p in client.get(f"/api/projects/{project_id}").json()["parts"]}
    assert parts["name_tag"]["title"] == "Name keychain"
    assert parts["name_tag"]["build"]["status"] == "ok"
    # The person picked it, so nothing in the conversation says the agent did.
    assert client.get(f"/api/projects/{project_id}").json()["messages"] == []
    while engine_run.take_rebuild():
        pass


def test_a_starter_fills_a_waiting_draft_in_place(tmp_path, monkeypatch):
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect(check_same_thread=False)
    project_id = db.create_project(conn, "new part")
    draft, _ = db.create_draft_part(conn, project_id)
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=routes))

    assert client.post(f"/api/projects/{project_id}/starters", json={"name": "phone_stand"}).json() == {"part": "phone_stand"}
    project = client.get(f"/api/projects/{project_id}").json()
    assert [(p["id"], p["name"], p["title"]) for p in project["parts"]] == [(draft, "phone_stand", "Phone stand")]
    assert not [m for m in project["messages"] if m["role"] == "assistant"]
    while engine_run.take_rebuild():
        pass
