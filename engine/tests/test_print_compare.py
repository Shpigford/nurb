"""An exported part is the reference even when the sliders or the design change."""

import base64
import io

import numpy as np
import pytest
from PIL import Image

from nurb import db, engine_run, print_compare, raster
from test_fit_history import SETUP, library  # noqa: F401
from test_scan_recovery import moved, plate
from test_tools import call, payload

SOURCE = """from nurb import *
@part
def lip(width=18.0):
    return Box(width, 10, 2)
"""


@pytest.mark.parametrize("fmt", ["stl", "3mf"])
def test_print_after_resize(library, fmt):
    conn, client = library
    project = db.create_project(conn, "lid", SETUP)
    part = db.create_part(conn, project, "lip", SOURCE)
    engine_run.run_build(conn, part)
    url = f"/api/parts/{part}"
    assert client.get(f"/api/projects/{project}").json()["parts"][0]["can_compare_print"]
    assert client.get(url + "/prints").json() == {"downloads": []}
    res = client.post(url + "/export", json={"format": fmt, "values": {"width": 20}})
    assert res.status_code == 200
    db.add_revision(conn, part, SOURCE.replace("18.0", "24.0"))
    db.set_printer(conn, project, SETUP.replace("petg", "pla"))
    engine_run.run_build(conn, part)
    args = dict(part_name="lip", project_id=project)
    item, = payload(call(conn, "compare_print", args))["downloads"]
    assert item["changed"] and item["revision"] == 1 and item["machine"][1] == "petg"
    assert item["overrides"] == {"width": 20}
    choice = dict(export_id=item["id"])
    measured = dict(**choice, axis="X", measured_mm=20.4)
    answer = client.post(url + "/prints", json=measured).json()
    assert answer == payload(call(conn, "compare_print", {**args, **measured}))
    assert answer["result"] == dict(design_mm=20, measured_mm=20.4, difference_mm=0.4,
                                    feature="X", correction_mm=-0.4, material="extra")
    assert client.post(url + "/prints", json=dict(measured, measured_mm=-1)).status_code == 400
    assert client.post(url + "/prints", json=dict(measured, export_id="wrong")).status_code == 400
    db.add_attachment(conn, project, "lip.jpg", "image/jpeg", b"unscaled")
    photo = dict(**args, **choice, photo="lip.jpg")
    response = payload(call(conn, "compare_print", photo))
    assert response.keys() == {"photo_sha256", "download", "message"}
    assert not any(c.isdigit() for c in response["message"])
    assert call(conn, "compare_print", {**photo, **measured}).is_error
    side_by_side = client.post(url + "/prints", json=dict(**choice, photo_sha256=response["photo_sha256"])).json()
    assert side_by_side["message"] == response["message"] and side_by_side["reference_png"].startswith("iVBOR")
    preview = Image.open(io.BytesIO(base64.b64decode(side_by_side["reference_png"])))
    assert preview.width >= 2 * 294
    assert not np.all(np.asarray(preview.convert("RGB")) == raster.SHADOW, axis=-1).any()
    assert client.post(url + "/prints", json=dict(measured, measured_mm=50)).status_code == 400
    assert not conn.execute("SELECT * FROM fit_observations").fetchall()
    assert not db.measurements_of(conn, project)
    assert client.post(url + "/confirm-fit", json=choice).status_code == 409


def test_bad_scan_offers_a_retry():
    result = print_compare.compare_scan(b"", "stl", b"junk", ".stl", "mm")
    assert result["unseen"] and "Check the file" in result["message"]


def test_scan_hole_and_missing_surface():
    design = plate(noise=0).export(file_type="stl")
    mesh = plate(noise=0)

    relative = mesh.vertices[:, :2] - [13, -7]
    wall = np.linalg.norm(relative, axis=1) < 5
    mesh.vertices[wall, :2] += relative[wall] * 0.05
    result = print_compare.compare_scan(design, "stl", moved(mesh).export(file_type="stl"), ".stl", "mm")
    hole, = result["differences"]
    assert hole["feature"] == "hole diameter" and hole["material"] == "missing"
    assert hole["correction_mm"] == -0.4
    assert result["evidence"]["coverage"]["wall"] > 0.95
    mesh = plate(noise=0)
    mesh.update_faces(mesh.face_normals[:, 0] < 0.99)
    result = print_compare.compare_scan(design, "stl", mesh.export(file_type="stl"), ".stl", "mm")
    assert result["unseen"] and "differences" not in result


def test_bed_spacing_is_not_an_outside_span(library):
    from test_pieces import LONG

    conn, client = library
    pid = db.create_project(conn, "rails", SETUP)
    part = db.create_part(conn, pid, "rail", LONG)
    url = f"/api/parts/{part}"
    assert client.post(url + "/export", json={"format": "stl"}).status_code == 200
    assert client.get(url + "/prints").json()["downloads"] == []


def test_local_downloads_follow_the_printed_machine_and_expire(library, monkeypatch):
    from nurb import machines

    conn, client = library
    pid = db.create_project(conn, "lid")
    part_id = db.create_part(conn, pid, "lip", SOURCE)
    part = db.parts_of(conn, pid)[0]
    owned = {"abc": dict(profile="bambu_a1", nozzle="0.4", name="Workshop")}
    monkeypatch.setattr(machines, "read", lambda: owned)
    for i in range(11):
        record = print_compare.snapshot(conn, part, "stl", {"width": i + 18})
        print_compare.remember(conn, part_id, record, b"geometry")
    items = print_compare.downloads(conn, part)
    assert len(items) == 10 and items[-1]["overrides"] == {"width": 19}
    assert items[0]["printer_name"] == "Workshop"
    record = print_compare.snapshot(conn, part, "stl", {})
    print_compare.remember(conn, part_id, record, b"geometry")
    assert not print_compare.downloads(conn, part)[0]["changed"]
    owned["abc"]["nozzle"] = "0.6"
    assert print_compare.downloads(conn, part)[0]["changed"]
    conn.execute("DELETE FROM parts WHERE id=?", (part_id,))
    assert not conn.execute("SELECT * FROM print_exports").fetchall()
