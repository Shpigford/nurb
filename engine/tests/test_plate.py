"""A folder's print plate: its parts laid out in rows, split across plates when asked."""

import io
import json
import threading
import zipfile

import pytest
import trimesh

from nurb import builder, db, mcp_server

BASE = "http://127.0.0.1:7373"

TILE = """from nurb import *


@part
def tile(size=40.0):
    return Box(size, size, 3)
"""

SLAB = """from nurb import *


@part
def slab():
    return Box(300, 20, 3)
"""


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    yield conn
    conn.close()


def write(conn, project_id, name, source):
    result = mcp_server.dispatch(
        conn, "write_part_source", {"project_id": project_id, "part_name": name, "source": source}, BASE
    )
    assert result.is_error is False, result.content[0].text


@pytest.fixture
def client(conn):
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import serve

    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    return TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")]))


def a_folder(conn, bed=(100, 100, 100)):
    project_id = db.create_project(conn, "Tiles", folder=True)
    db.set_printer(conn, project_id, f"bed = [{bed[0]}, {bed[1]}, {bed[2]}]\n")
    write(conn, project_id, "tile", TILE)
    return project_id


def boxes(n, size=40):
    from build123d import Box

    return [(f"b{i}", Box(size, size, 3)) for i in range(n)]


def test_rows_wrap_at_the_width_and_split_at_the_depth():
    bed = (100, 100, 100)
    # Two 40mm boxes to a row on a 100mm bed, two rows deep: eight is two plates.
    (one,) = builder.plates(boxes(8), bed)
    assert sum(builder.on_plate(s, bed) for _, s in one) == 4
    split = builder.plates(boxes(8), bed, split=True)
    assert [len(p) for p in split] == [4, 4]
    assert all(builder.on_plate(s, bed) for plate in split for _, s in plate)


def test_a_plate_is_centred_on_the_origin():
    (plate,) = builder.plates(boxes(2), (100, 100, 100))
    lo = min(s.bounding_box().min.X for _, s in plate)
    hi = max(s.bounding_box().max.X for _, s in plate)
    assert round(lo + hi, 6) == 0


def test_the_plate_lists_the_folder_parts_once_each_by_default(conn, client):
    project_id = a_folder(conn)
    laid = client.get(f"/api/projects/{project_id}/plate").json()
    assert [(i["name"], i["count"], i["on"]) for i in laid["items"]] == [("tile", 1, True)]
    assert laid["bed"] == [100, 100] and laid["needed"] == 1
    [plate] = laid["plates"]
    assert plate["pieces"] == [{"name": "tile", "on": True}]
    glb = client.get(plate["glb_url"])
    assert glb.status_code == 200
    assert set(trimesh.load(io.BytesIO(glb.content), file_type="glb").geometry) == {"part"}


def test_too_many_hang_off_until_split_and_export_waits_for_the_choice(conn, client):
    project_id = a_folder(conn)
    part_id = db.parts_of(conn, project_id)[0]["id"]
    laid = client.post(f"/api/projects/{project_id}/plate", json={"parts": {part_id: {"count": 6}}}).json()
    [plate] = laid["plates"]
    assert [p["on"] for p in plate["pieces"]].count(False) == 2
    assert laid["needed"] == 2
    # What hangs off is drawn as a stand-in, never as the part.
    shown = trimesh.load(io.BytesIO(client.get(plate["glb_url"]).content), file_type="glb")
    assert set(shown.geometry) == {"part", "context"}
    refused = client.post(f"/api/projects/{project_id}/plate/export", json={"plate": 0})
    assert refused.status_code == 409 and "Split them" in refused.json()["error"]

    laid = client.post(f"/api/projects/{project_id}/plate", json={"split": True}).json()
    assert [len(p["pieces"]) for p in laid["plates"]] == [4, 2]
    second = client.post(f"/api/projects/{project_id}/plate/export", json={"plate": 1})
    assert second.status_code == 200
    assert second.headers["content-disposition"] == 'attachment; filename="tiles_plate_2.3mf"'
    assert second.headers["x-nurb-print-settings"].startswith("2 parts on this plate")
    model = zipfile.ZipFile(io.BytesIO(second.content)).read("3D/3dmodel.model").decode()
    assert model.count("<item ") == 2


def test_a_part_left_off_or_set_to_none_is_not_on_the_plate(conn, client):
    project_id = a_folder(conn)
    write(conn, project_id, "lid", TILE.replace("tile", "lid"))
    tile, lid = sorted(db.parts_of(conn, project_id), key=lambda r: r["name"] != "tile")
    laid = client.post(f"/api/projects/{project_id}/plate", json={"parts": {lid["id"]: {"on": False}, tile["id"]: {"count": 2}}}).json()
    assert [p["name"] for p in laid["plates"][0]["pieces"]] == ["tile", "tile"]
    # Left off keeps its count for when it goes back on.
    assert {i["name"]: (i["count"], i["on"]) for i in laid["items"]} == {"tile": (2, True), "lid": (1, False)}
    laid = client.post(f"/api/projects/{project_id}/plate", json={"parts": {tile["id"]: {"count": 0}}}).json()
    assert laid["plates"] == []
    assert client.post(f"/api/projects/{project_id}/plate/export", json={"plate": 0}).status_code == 409


def test_a_part_bigger_than_the_bed_stays_off_and_says_so(conn, client):
    project_id = a_folder(conn)
    write(conn, project_id, "slab", SLAB)
    laid = client.get(f"/api/projects/{project_id}/plate").json()
    assert {i["name"]: i["too_big"] for i in laid["items"]} == {"tile": False, "slab": True}
    assert [p["name"] for p in laid["plates"][0]["pieces"]] == ["tile"]


def test_a_plate_survives_a_rename_of_its_part(conn, client):
    project_id = a_folder(conn)
    part_id = db.parts_of(conn, project_id)[0]["id"]
    client.post(f"/api/projects/{project_id}/plate", json={"parts": {part_id: {"count": 3}}})
    db.rename_part(conn, part_id, "square")
    [item] = client.get(f"/api/projects/{project_id}/plate").json()["items"]
    assert (item["name"], item["count"]) == ("square", 3)


def test_a_bad_count_is_refused_with_a_sentence(conn, client):
    project_id = a_folder(conn)
    part_id = db.parts_of(conn, project_id)[0]["id"]
    refused = client.post(f"/api/projects/{project_id}/plate", json={"parts": {part_id: {"count": -1}}})
    assert refused.status_code == 400 and "whole number" in refused.json()["error"]
    assert json.loads(conn.execute("SELECT plate FROM projects WHERE id = ?", (project_id,)).fetchone()[0] or "{}") == {}


def test_editing_one_part_rebuilds_only_that_part_for_the_plate(tmp_path, monkeypatch):
    from nurb import engine_run

    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "tile.py").write_text(TILE)
    (tmp_path / "parts" / "lid.py").write_text(TILE.replace("tile", "lid"))
    built = []
    solid = engine_run._solid
    monkeypatch.setattr(engine_run, "_solid", lambda root, name, *rest: built.append(name) or solid(root, name, *rest))
    monkeypatch.setattr(engine_run, "_plate_shapes", {})
    items, names = [("tile", 1), ("lid", 1)], ["tile", "lid"]
    engine_run._plate_in_process(tmp_path, items, names)
    engine_run._plate_in_process(tmp_path, [("tile", 3), ("lid", 1)], names)
    assert built == ["tile", "lid"]
    (tmp_path / "parts" / "lid.py").write_text(TILE.replace("tile", "lid").replace("40.0", "30.0"))
    engine_run._plate_in_process(tmp_path, items, names)
    assert built == ["tile", "lid", "lid"]


def test_the_plate_lists_parts_in_the_order_people_read_numbers(conn, client):
    project_id = a_folder(conn)
    write(conn, project_id, "bin_100", TILE.replace("tile", "bin_100"))
    write(conn, project_id, "bin_30", TILE.replace("tile", "bin_30"))
    items = client.get(f"/api/projects/{project_id}/plate").json()["items"]
    assert [i["name"] for i in items] == ["bin_30", "bin_100", "tile"]
