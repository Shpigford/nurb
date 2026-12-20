"""Archiving a part hides it from active views, the plate, and MCP by default without deleting it."""

import json
import threading

import pytest
from starlette.applications import Starlette
from starlette.testclient import TestClient

from nurb import db, materialize, mcp_server, plate, serve, sync

SLAB = "from nurb import *\n\n@part\ndef slab(width=10.0):\n    return Box(width, 10, 2)\n"
CAP = "from nurb import *\n\n@part\ndef cap(width=10.0):\n    return Box(width, 10, 2)\n"
ASSEMBLY = 'from nurb import *\n\n@part\ndef kit():\n    return combine(use("slab"), Pos(0, 0, 2) * use("cap"))\n'


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    yield conn
    conn.close()


@pytest.fixture
def client(conn):
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    return TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")]))


def test_archive_and_unarchive_route_and_counts(conn, client):
    project_id = db.create_project(conn, "Bracket set", folder=True)
    slab_id = db.create_part(conn, project_id, "slab", SLAB)
    cap_id = db.create_part(conn, project_id, "cap", CAP)

    assert client.get("/api/projects").json()["projects"][0]["parts"] == 2
    assert serve.next_unbuilt(conn)[0] == cap_id

    res = client.post(f"/api/parts/{cap_id}/archive", json={"archived": True})
    assert res.status_code == 200
    assert res.json() == {"id": cap_id, "project_id": project_id, "archived": True}

    assert client.get("/api/projects").json()["projects"][0]["parts"] == 1
    assert serve.next_unbuilt(conn)[0] == slab_id

    for path in ("/api/parts", "/api/parts?view=cards"):
        all_parts = {p["id"]: p for p in client.get(path).json()["parts"]}
        assert all_parts[cap_id]["archived"] is True
        assert all_parts[slab_id]["archived"] is False

    project_parts = {p["id"]: p for p in client.get(f"/api/projects/{project_id}").json()["parts"]}
    assert project_parts[cap_id]["archived"] is True
    assert project_parts[slab_id]["archived"] is False

    res = client.post(f"/api/parts/{cap_id}/archive", json={"archived": False})
    assert res.status_code == 200
    assert res.json()["archived"] is False
    assert client.get("/api/projects").json()["projects"][0]["parts"] == 2


def test_archive_validation_and_modules(conn, client):
    project_id = db.create_project(conn, "Set", folder=True)
    part_id = db.create_part(conn, project_id, "slab", SLAB)
    mod_id = db.create_part(conn, project_id, "shared", "W = 10.0\n", kind="module")

    assert client.post(f"/api/parts/{part_id}/archive", json={"archived": "yes"}).status_code == 400
    assert client.post("/api/parts/missing/archive", json={"archived": True}).status_code == 404
    assert client.post(f"/api/parts/{mod_id}/archive", json={"archived": True}).status_code == 404


def test_plate_excludes_archived_and_restores_on_unarchive(conn):
    project_id = db.create_project(conn, "Set", folder=True)
    slab_id = db.create_part(conn, project_id, "slab", SLAB)
    cap_id = db.create_part(conn, project_id, "cap", CAP)
    plate.change(conn, project_id, parts={cap_id: {"count": 4, "on": True}})

    db.archive_part(conn, cap_id, True)
    _, rows, names = plate.items(conn, project_id)
    assert [r["id"] for r in rows] == [slab_id]
    assert names == ["slab"]

    db.archive_part(conn, cap_id, False)
    settings, rows, _ = plate.items(conn, project_id)
    assert {r["id"] for r in rows} == {slab_id, cap_id}
    assert settings["parts"][cap_id]["count"] == 4


def test_archived_part_stays_materialized_and_archived_assembly_frees_active_parts(conn, client, tmp_path):
    project_id = db.create_project(conn, "Kit", folder=True)
    slab_id = db.create_part(conn, project_id, "slab", SLAB)
    cap_id = db.create_part(conn, project_id, "cap", CAP)
    kit_id = db.create_part(conn, project_id, "kit", ASSEMBLY)

    # Archiving a sub-part keeps its file materialized so the assembly can still import it.
    db.archive_part(conn, cap_id, True)
    out = materialize.materialize(conn, project_id, into=tmp_path / "mat")
    assert (out / "parts" / "cap.py").is_file()

    # Archiving the assembly stops it from hiding its active sub-parts.
    db.archive_part(conn, cap_id, False)
    parts_before = {p["id"]: p for p in client.get(f"/api/projects/{project_id}").json()["parts"]}
    assert parts_before[slab_id]["assembly"] == "kit"

    db.archive_part(conn, kit_id, True)
    parts_after = {p["id"]: p for p in client.get(f"/api/projects/{project_id}").json()["parts"]}
    assert parts_after[slab_id]["assembly"] is None
    assert parts_after[cap_id]["assembly"] is None


def test_mcp_omits_archived_by_default_and_reads_by_name(conn):
    project_id = db.create_project(conn, "Set", folder=True)
    db.create_part(conn, project_id, "slab", SLAB)
    cap_id = db.create_part(conn, project_id, "cap", CAP)
    db.archive_part(conn, cap_id, True)

    listed = json.loads(mcp_server.dispatch(conn, "list_projects", {}, "http://x").content[0].text)
    assert listed["projects"][0]["parts"] == 1

    proj = json.loads(mcp_server.dispatch(conn, "get_project", {"project_id": project_id}, "http://x").content[0].text)
    assert [p["name"] for p in proj["parts"]] == ["slab"]
    assert proj["archived_parts"] == ["cap"]

    single = json.loads(
        mcp_server.dispatch(conn, "get_project", {"project_id": project_id, "part_name": "cap"}, "http://x").content[0].text
    )
    assert len(single["parts"]) == 1
    assert single["parts"][0]["name"] == "cap"
    assert single["parts"][0]["archived"] is True
    assert "def cap" in single["parts"][0]["source"]
    assert "archived_parts" not in single

    # Mutating tools refuse to silently write/edit/restore an archived part.
    w = mcp_server.dispatch(conn, "write_part_source", {"project_id": project_id, "part_name": "cap", "source": CAP}, "http://x")
    assert w.is_error and "archived" in w.content[0].text
    e = mcp_server.dispatch(
        conn,
        "edit_part_source",
        {"project_id": project_id, "part_name": "cap", "old_string": "Box(", "new_string": "Box("},
        "http://x",
    )
    assert e.is_error and "archived" in e.content[0].text
    r = mcp_server.dispatch(conn, "restore_revision", {"project_id": project_id, "part_name": "cap", "revision": 1}, "http://x")
    assert r.is_error and "archived" in r.content[0].text


def test_rename_and_move_collision_with_archived_says_so(conn):
    p1 = db.create_project(conn, "One", folder=True)
    p2 = db.create_project(conn, "Two", folder=True)
    slab_id = db.create_part(conn, p1, "slab", SLAB)
    cap_id = db.create_part(conn, p1, "cap", CAP)
    other_cap_id = db.create_part(conn, p2, "cap", CAP)
    db.archive_part(conn, cap_id, True)

    with pytest.raises(ValueError, match="archived part called cap"):
        db.rename_part(conn, slab_id, "cap")
    with pytest.raises(ValueError, match="archived part called cap"):
        db.move_part(conn, other_cap_id, p1)


def test_archived_draft_is_not_adopted(conn):
    project_id = db.create_project(conn, "Set", folder=True)
    draft_id, _ = db.create_draft_part(conn, project_id, title="old idea")
    assert db.draft_of(conn, project_id)["id"] == draft_id
    db.archive_part(conn, draft_id, True)
    assert db.draft_of(conn, project_id) is None


def test_archive_syncs_between_libraries(tmp_path, monkeypatch):
    shared_folder = tmp_path / "synced"
    shared_folder.mkdir()
    a_home, b_home = tmp_path / "a", tmp_path / "b"
    a_home.mkdir()
    b_home.mkdir()
    first = db.connect(a_home / "nurb.db")
    second = db.connect(b_home / "nurb.db")
    try:
        monkeypatch.setenv("NURB_HOME", str(a_home))
        sync.set_folder(shared_folder)
        project_id = db.create_project(first, "Set", folder=True)
        part_id = db.create_part(first, project_id, "slab", SLAB)
        sync.sync(first)

        monkeypatch.setenv("NURB_HOME", str(b_home))
        sync.set_folder(shared_folder)
        sync.sync(second)
        assert second.execute("SELECT archived FROM parts WHERE id = ?", (part_id,)).fetchone()["archived"] == 0

        monkeypatch.setenv("NURB_HOME", str(a_home))
        db.archive_part(first, part_id, True)
        sync.sync(first)

        monkeypatch.setenv("NURB_HOME", str(b_home))
        sync.sync(second)
        assert second.execute("SELECT archived FROM parts WHERE id = ?", (part_id,)).fetchone()["archived"] == 1
    finally:
        first.close()
        second.close()


def test_a_library_card_says_whether_the_part_failed_a_check(conn, client):
    project_id = db.create_project(conn, "Set", folder=True)
    ids = {name: db.create_part(conn, project_id, name, SLAB.replace("slab", name)) for name in ("fails", "warns")}
    found = {
        "fails": [{"rule": "overhang", "severity": "fail", "message": "droops"}],
        "warns": [{"rule": "orientation", "severity": "warn", "message": "on its side"}],
    }
    for name, part_id in ids.items():
        revision = conn.execute("SELECT current_revision_id FROM parts WHERE id = ?", (part_id,)).fetchone()[0]
        conn.execute(
            "INSERT INTO build_runs (id, revision_id, status, findings, stats, started_at, finished_at)"
            " VALUES (?, ?, 'ok', ?, '{}', ?, ?)",
            (db.new_id(), revision, json.dumps(found[name]), db.now(), db.now()),
        )
    conn.commit()
    cards = {p["id"]: p for p in client.get("/api/parts?view=cards").json()["parts"]}
    assert cards[ids["fails"]]["build"]["passed"] is False
    assert cards[ids["warns"]]["build"]["passed"] is True
