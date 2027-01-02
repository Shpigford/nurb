"""Native desktop seams, including a real worker build in a Windows-safe home."""

import base64
import contextlib
import os
import sqlite3
import threading

import pytest
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.testclient import TestClient

from nurb import db, engine_run, mcp_server, folder, materialize, sandbox, serve, share, sync


@pytest.fixture
def library(tmp_path, monkeypatch):
    home = tmp_path / "CAD designs café"
    monkeypatch.setenv("NURB_HOME", str(home))
    connection = db.connect(check_same_thread=False)
    yield connection
    engine_run._stop_all()
    connection.close()


def test_native_worker_builds_and_exports_from_a_home_with_spaces_and_unicode(library):
    project = db.create_project(library, "Portable bracket")
    part = db.create_part(library, project, "bracket", "from nurb import *\n@part\ndef bracket(width=20.0):\n    return Box(width, 12, 3)\n")
    _, result = engine_run.run_build(library, part)
    assert result["error"] is None, result.get("traceback") or result["error"]
    assert result["glb_bytes"].startswith(b"glTF")
    assert mcp_server._render_of(library, db.latest_run(library, part)).startswith(b"\x89PNG\r\n\x1a\n")
    data, filename, _ = engine_run.export_geometry(engine_run.part_identity(library, part), "step")
    assert filename == "bracket.step"
    assert b"ISO-10303-21" in data


@pytest.mark.parametrize("relative", [r"..\outside.txt", "asset:stream", "assets/NUL.obj", "C:outside.txt", "assets/model."])
def test_portable_file_checks_apply_at_materialization_checkout_and_share_import(library, tmp_path, relative):
    project = db.create_project(library, "Unsafe paths")
    db.add_project_file(library, project, relative, b"should not be written")
    with pytest.raises(ValueError, match="project file path"):
        materialize.materialize(library, project, into=tmp_path / "materialized")
    with pytest.raises(ValueError, match="project file path"):
        folder.checkout(library, project, tmp_path / "exported")
    before = library.execute("SELECT COUNT(*) FROM projects").fetchone()[0]
    bundle = {"format": share.FORMAT, "name": "bracket", "source": "from nurb import *", "files": [{"path": relative, "content": base64.b64encode(b"bad").decode()}]}
    with pytest.raises(share.ShareError):
        share.land(library, bundle)
    assert library.execute("SELECT COUNT(*) FROM projects").fetchone()[0] == before


def test_windows_webview_origins_are_explicit_and_unrelated_origins_stay_blocked():
    host = "127.0.0.1:7373"
    for origin in ("http://tauri.localhost", "https://tauri.localhost"):
        assert origin in serve.DESKTOP_ORIGINS
        assert serve._may_write(origin, host)
    for origin in ("https://tauri.localhost.attacker.example", "https://attacker.example", "https://tauri.localhost:443"):
        assert origin not in serve.DESKTOP_ORIGINS
        assert not serve._may_write(origin, host)


def test_case_collisions_cannot_silently_replace_a_model_or_asset_on_windows(library, tmp_path):
    project = db.create_project(library, "Case collisions")
    db.create_part(library, project, "sizes", "WIDTH = 10", kind="module")
    db.add_project_file(library, project, "SIZES.py", b"WIDTH = 100")
    with pytest.raises(ValueError, match="differ only in case"):
        materialize.materialize(library, project, into=tmp_path / "materialized")
    with pytest.raises(ValueError, match="differ only in case"):
        folder.checkout(library, project, tmp_path / "exported")


def test_health_reports_the_same_isolation_the_worker_can_apply(library):
    _, routes, _ = serve._routes(library, threading.Lock(), None, "test-token", os.getpid())
    client = TestClient(Starlette(routes=[route for route in routes if getattr(route, "path", "") == "/health"]))
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["buildIsolation"] == sandbox.capabilities()


def test_shutdown_push_requires_a_token_and_flushes_without_importing_foreign_snapshots(library, tmp_path):
    synced = tmp_path / "synced"
    synced.mkdir()
    sync.set_folder(synced)
    project = db.create_project(library, "Last edit before closing")
    db.create_part(library, project, "bracket", "from nurb import *")
    foreign = synced / ("0" * 32 + sync.SUFFIX)
    foreign.write_bytes(b"an incomplete remote snapshot")
    snapshot = synced / (sync.settings()["device"] + sync.SUFFIX)
    _, routes, _ = serve._routes(library, threading.Lock(), None, "test-token", os.getpid())
    client = TestClient(Starlette(
        routes=[route for route in routes if getattr(route, "path", "") == "/api/sync/push"],
        middleware=[Middleware(serve.SameOrigin)],
    ))
    assert client.post("/api/sync/push").status_code == 401
    assert client.post("/api/sync/push", headers={"Authorization": "Bearer wrong"}).status_code == 401
    assert client.post("/api/sync/push", headers={"Authorization": "Bearer test-token", "Origin": "https://unrelated.example"}).status_code == 403
    assert not snapshot.exists()
    response = client.post("/api/sync/push", headers={"Authorization": "Bearer test-token", "Origin": "http://tauri.localhost"})
    assert response.status_code == 200
    assert response.json() == {"ok": True}
    with contextlib.closing(sqlite3.connect(snapshot)) as saved:
        assert saved.execute("SELECT name FROM projects WHERE id = ?", (project,)).fetchone()[0] == "Last edit before closing"
        assert saved.execute("SELECT name FROM parts WHERE project_id = ?", (project,)).fetchone()[0] == "bracket"
    assert foreign.read_bytes() == b"an incomplete remote snapshot"
    assert sync.status()["problems"] == []
