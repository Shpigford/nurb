import io
import json
import pathlib
import threading
import zipfile

import pytest
import trimesh
from starlette.applications import Starlette
from starlette.testclient import TestClient

from nurb import db, engine_run, machines, mcp_server, project_export, serve, slicing, variants, workshop

TILE = """from nurb import *

@part
def tile(size=40.0):
    return Box(size, size, 3)
"""

# Workshop printers are named by machine id, filled in by the fixture.
IDS = {}
ADVANCED = {"brim": "none", "seam": "back", "wall_generator": "arachne", "supports": True, "support_regions": "critical"}


def test_advanced_choices():
    assert project_export.advanced_settings({}) == {}
    assert project_export.advanced_settings(dict.fromkeys(project_export.ADVANCED, "preset")) == {}
    assert project_export.advanced_settings(ADVANCED) == {
        "brim_type": "no_brim", "seam_position": "back", "wall_generator": "arachne", "support_critical_regions_only": "1",
    }
    for brim, key in (("both", "outer_and_inner"), ("outer", "outer_only"), ("inner", "inner_only")):
        assert project_export.advanced_settings({"brim": brim, "support_regions": "all"}) == {
            "brim_type": key, "support_critical_regions_only": "0",
        }


def test_no_brim_overrides_automatic_brim_and_refuses_a_dropped_setting(monkeypatch):
    tuned = {"brim_type": "outer_only", "brim_width": "5"}
    finish = {"settings": tuned, "kit": [], "colors": []}
    result = {"finish": finish, "bytes": b"", "filename": "part.3mf"}
    monkeypatch.setattr(engine_run, "_on_worker", lambda *args: result)
    output = io.BytesIO()
    with zipfile.ZipFile(output, "w") as archive:
        archive.writestr("Metadata/project_settings.config", '{"brim_type": "outer_only"}')
    monkeypatch.setattr(engine_run, "_with_settings", lambda *args, **kwargs: (output.getvalue(), ""))
    with pytest.raises(ValueError, match="did not keep"):
        project_export.render({"items": ["part"], "settings": {"brim": "none"}})
    assert tuned == {"brim_type": "no_brim"}


@pytest.fixture
def project(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    # The long-lived build worker inherits the workshop at spawn. Isolate these printers.
    worker = engine_run._EngineWorker()
    monkeypatch.setattr(engine_run, "_WORKER", worker)
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    pid = db.create_project(conn, "Tiles", folder=True)
    workshop.add_workshop_printer("bambu_x1c")
    workshop.add_workshop_printer("bambu_h2c")
    IDS.update({m["profile"]: m["id"] for m in machines.listed()})
    for name, size in (("tile", 40), ("long_tile", 300)):
        result = mcp_server.dispatch(conn, "write_part_source", {
            "project_id": pid, "part_name": name, "source": TILE.replace("tile", name).replace("40.0", str(float(size))),
        }, "http://localhost")
        assert not result.is_error, result.content
    rows = {row["name"]: row for row in db.parts_of(conn, pid)}
    db.add_revision(conn, rows["tile"]["id"], TILE, variants.save("", "Small", {"size": 16.0}))
    picks = {r["name"]: {"id": r["id"], "revision": r["current_revision_id"]} for r in db.parts_of(conn, pid)}
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    with TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")])) as client:
        yield conn, client, pid, f"/api/projects/{pid}/export", picks
    worker._stop()
    conn.close()


def test_variants_and_stale_selections(project):
    conn, client, pid, url, picks = project
    data = {"format": "stl", "parts": [{**picks["tile"], "variant": "Small"}]}
    result = client.post(url, json=data)
    assert result.status_code == 200, result.text[:300] if result.status_code != 200 else ""
    assert list(trimesh.load(io.BytesIO(result.content), file_type="stl").extents) == [16, 16, 3]
    data["parts"][0]["variant"] = "Gone"
    assert client.post(url, json=data).status_code == 409
    data["parts"] = [picks["tile"]]
    data["format"] = "step"
    assert b"ISO-10303" in client.post(url, json=data).content
    data["format"] = "3mf"
    with zipfile.ZipFile(io.BytesIO(client.post(url, json=data).content)) as archive:
        assert "Metadata/project_settings.config" not in archive.namelist()
    db.add_revision(conn, picks["tile"]["id"], TILE.replace("40", "50"))
    assert client.post(url, json=data).status_code == 409


def test_proposal_and_machine_limits(project):
    conn, client, pid, url, picks = project
    def call(**args):
        return mcp_server.dispatch(conn, "propose_export", {"project_id": pid, **args}, "http://localhost")

    choices = json.loads(call().content[0].text)
    assert choices["printers"][IDS["bambu_x1c"]]["name"] == "X1C"
    assert not client.get("/api/export-presets?profile=bambu_x1c&nozzle=0.4").json()["available"]
    assert choices["default_dimensions_mm"]["long_tile"] == [300, 300, 3]
    assert choices["default_dimensions_mm"]["tile"] is None
    settings = {"printer": IDS["bambu_x1c"], "material": "pla", "nozzle": "0.4", "walls": 5, "infill": 22, "layer": 0.16, **ADVANCED}
    data = {"format": "3mf", "settings": settings, "parts": [picks["long_tile"]]}
    assert call(settings={**settings, "walls": 45}, summary="Heavy").is_error
    assert call(settings=settings, summary="Heavy", overrides=[{"part": "gone", "settings": {}}]).is_error
    override = {"printer": IDS["bambu_h2c"], "seam": "random"}
    assert not call(settings=settings, summary="Heavy", overrides=[{"part": "long_tile", "settings": override}]).is_error
    assert client.get(url).json()["proposal"]["overrides"]["long_tile"] == override
    assert "build volume" in client.post(url, json=data).text
    data["parts"].append(picks["tile"])
    assert "long_tile" in client.post(url, json=data).text
    assert db.get_project(conn, pid)["printer_toml"] is None


def test_slicer_writes_requested_settings(project, monkeypatch):
    monkeypatch.setattr(slicing, "APPLICATIONS", pathlib.Path("/Applications"))
    conn, client, pid, url, picks = project
    if not slicing.app(printer="Bambu Lab X1 Carbon", nozzle="0.4"):
        pytest.skip("Needs Bambu Studio or OrcaSlicer")
    settings = {"printer": IDS["bambu_x1c"], "material": "pla", "nozzle": "0.4", "walls": 5, "infill": 22, "layer": 0.16, **ADVANCED}
    estimate = client.post(url, json={"format": "3mf", "settings": settings, "parts": [picks["tile"]], "estimate": True})
    assert estimate.status_code == 200, estimate.text
    assert estimate.json()["seconds"] > 0 and estimate.json()["grams"] > 0
    for parts in ([picks["tile"]], [picks["tile"], {**picks["tile"], "variant": "Small"}]):
        result = client.post(url, json={"format": "3mf", "settings": settings, "parts": parts})
        assert result.status_code == 200, result.text[:300] if result.status_code != 200 else ""
        with zipfile.ZipFile(io.BytesIO(result.content)) as archive:
            config = json.loads(archive.read("Metadata/project_settings.config"))
            changed = config["different_settings_to_system"][0].split(";")
            assert {"wall_loops", "sparse_infill_density", "layer_height"} <= set(changed)
            for key, value in project_export.advanced_settings(settings).items():
                assert key in changed
                assert config[key] == value
            assert config["wall_loops"] == "5"
            assert config["sparse_infill_density"] == "22%"
            assert config["layer_height"] == "0.16"
    assert db.get_project(conn, pid)["printer_toml"] is None


def test_inline_settings_change_no_project_state(project):
    conn, client, pid, url, _ = project
    def count():
        return conn.execute("SELECT count(*) FROM messages WHERE project_id = ?", (pid,)).fetchone()[0]

    before = count()
    settings = {"printer": IDS["bambu_x1c"], "nozzle": "0.4", "material": "petg", "walls": 4, **ADVANCED}
    plan = {"summary": "PETG and four walls", "settings": settings,
            "overrides": [{"part": "long_tile", "settings": {"printer": IDS["bambu_h2c"]}}]}
    reply = client.post(url + "/check", json=plan)
    assert reply.status_code == 200
    assert reply.json()["settings"] == settings
    assert reply.json()["overrides"] == {"long_tile": {"printer": IDS["bambu_h2c"]}}
    for bad in ({"brim": "glue"}, {"seam": []}, {"wall_generator": "random"}, {"support_regions": True},
                {"supports": False}, {"walls": 0}, {"printer": "missing"}, {"layer": 1}, {"nozzle": "7"}, {"path": "file"}):
        assert client.post(url + "/check", json={**plan, "settings": {**settings, **bad}}).status_code == 400
    assert client.post(url + "/check", json={}).status_code == 400
    assert count() == before
    assert db.get_project(conn, pid)["printer_toml"] is None
    assert client.get(url).json()["proposal"] is None
