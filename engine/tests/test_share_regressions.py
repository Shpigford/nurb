"""Sharing preserves one build and everything needed to reopen it."""

import concurrent.futures
import io
import json
import sys
import threading
import xml.etree.ElementTree as ET
import zipfile

import pytest
import trimesh
from starlette.applications import Starlette
from starlette.testclient import TestClient

from nurb import db, engine_run, mcp_server, serve, share
from test_serve import home


@pytest.fixture
def library(home):
    conn = db.connect(check_same_thread=False)
    project = db.create_project(conn, "shared")
    yield conn, project
    conn.close()


def build(conn, project, name):
    row = next(row for row in db.parts_of(conn, project) if row["name"] == name)
    run_id, result = engine_run.run_build(conn, row["id"])
    assert result["error"] is None
    return row, conn.execute("SELECT * FROM build_runs WHERE id = ?", (run_id,)).fetchone()


@pytest.mark.parametrize("decorator,default", [("part", "WIDTH"), ("assembly", "10.0")])
def test_the_copy_reopens_at_the_shared_slider_values(library, decorator, default):
    conn, project = library
    db.create_part(conn, project, "system", "WIDTH = 10.0\n", kind="module")
    source = f"from nurb import *\nfrom system import WIDTH\n@{decorator}\ndef slab(width={default}):\n    return Box(width, 10, 2)\n"
    db.create_part(conn, project, "slab", source)
    row, run = build(conn, project, "slab")
    opened, _ = share.land(conn, share.bundle(conn, row, run, {"width": 30.123456789}))
    _, copied = build(conn, opened, "slab")
    assert json.loads(copied["stats"])["bbox"] == [30.12, 10, 2]
    assert json.loads(copied["params"])[0]["default"] == 30.123456789


def test_supporting_files_and_provisional_measurements_survive_the_copy(library):
    conn, project = library
    db.add_project_file(conn, project, "helpers/__init__.py", b"DEPTH = 12.0\n")
    db.add_project_file(conn, project, "assets/height.txt", b"2.0")
    db.set_measurement(conn, project, "width", 25, "eyeballed", provisional=True)
    db.create_part(conn, project, "slab", '''from nurb import *
from pathlib import Path
from helpers import DEPTH
@part
def slab():
    height = float((Path(__file__).parent.parent / "assets/height.txt").read_text())
    return Box(measured("width"), DEPTH, height)
''')
    row, run = build(conn, project, "slab")
    opened, _ = share.land(conn, share.bundle(conn, row, run, {}))
    _, copied = build(conn, opened, "slab")
    assert json.loads(copied["stats"])["bbox"] == [25, 12, 2]
    assert db.measurements_of(conn, opened)[0]["provisional"] == 1
    assert {r["path"]: r["content"] for r in db.project_files_of(conn, opened)} == {
        "helpers/__init__.py": b"DEPTH = 12.0\n", "assets/height.txt": b"2.0",
    }


def test_fit_tests_stay_behind_and_a_confirmed_clearance_arrives_as_a_guess(library):
    from nurb import fit_tests

    conn, project = library
    confirmed = "snug, fit table, started at 0.2 on bambu_x1c in petg" + fit_tests.PROVENANCE
    db.set_measurement(conn, project, "slot_fit", 0.4, confirmed)
    db.create_part(conn, project, "slab", 'from nurb import *\n@part\ndef slab():\n    return Box(10 + measured("slot_fit"), 10, 2)\n')
    db.create_part(conn, project, "slab_fit_test", 'from nurb import *\n@part\ndef slab_fit_test():\n    return Box(10 + measured("slot_fit"), 10, 1)\n')
    db.create_part(conn, project, "tray", 'from nurb import *\n@assembly\ndef tray():\n    return [use("slab"), use("slab_fit_test")]\n')

    row, run = build(conn, project, "slab_fit_test")
    with pytest.raises(ValueError, match="can't be shared"):
        share.bundle(conn, row, run, {})

    row, run = build(conn, project, "tray")
    with pytest.raises(ValueError, match="places slab_fit_test"):
        share.bundle(conn, row, run, {})

    row, run = build(conn, project, "slab")
    shared = share.bundle(conn, row, run, {})
    assert shared["measurements"] == [
        {"name": "slot_fit", "value": 0.4, "unit": "mm", "how": "snug, fit table", "provisional": True}
    ]

    # A link from before this still opens without the sharer's fit test in it.
    old = {**share.bundle(conn, *build(conn, project, "slab"), {})}
    old["measurements"] = [{"name": "slot_fit", "value": 0.4, "unit": "mm", "how": confirmed, "provisional": False}]
    opened, _ = share.land(conn, old)
    [m] = db.measurements_of(conn, opened)
    assert (m["how"], m["provisional"]) == ("snug, fit table", 1)
    # And one whose fit test named its nozzle.
    old["measurements"][0]["how"] = confirmed.replace(" in petg", " in petg with a 0.6mm nozzle")
    opened, _ = share.land(conn, old)
    assert db.measurements_of(conn, opened)[0]["how"] == "snug, fit table"
    with pytest.raises(share.ShareError, match="can't be shared"):
        share.land(conn, {**old, "name": "slab_fit_test"})


def client_for(conn):
    lock = threading.Lock()
    server = mcp_server.make_server(conn, "http://localhost", lock=lock)
    _, routes, _ = serve._routes(conn, lock, server, "test", 1)
    return TestClient(Starlette(routes=routes), raise_server_exceptions=False)


def test_a_frozen_measurement_default_keeps_its_provisional_status(library):
    conn, project = library
    db.set_measurement(conn, project, "width", 10, "eyeballed", provisional=True)
    db.create_part(conn, project, "slab", 'from nurb import *\n@part\ndef slab(width=measured("width")):\n    return Box(width,10,2)\n')
    row, run = build(conn, project, "slab")
    opened, _ = share.land(conn, share.bundle(conn, row, run, {"width": 20.0}))
    assert db.measurements_of(conn, opened)[0]["provisional"] == 1
    _, copy = build(conn, opened, "slab")
    assert json.loads(copy["stats"])["bbox"][0] == 20


@pytest.mark.parametrize("files", [
    [{"path": "../escape", "content": "eA=="}],
    [{"path": "/escape", "content": "eA=="}],
    [{"path": "helpers/x.py", "content": "not base64"}],
    [{"path": "helpers", "content": "eA=="}, {"path": "helpers/x.py", "content": "eA=="}],
    [{"path": "helpers/x.py", "content": "eA=="}] * 2,
])
def test_bad_supporting_files_leave_no_partial_copy(library, files):
    conn, _ = library
    before = conn.execute("SELECT COUNT(*) FROM projects").fetchone()[0]
    with pytest.raises(share.ShareError):
        share.land(conn, {"format": 1, "name": "slab", "source": "", "files": files})
    assert conn.execute("SELECT COUNT(*) FROM projects").fetchone()[0] == before


@pytest.mark.parametrize("path", [
    "printer.toml", "measurements.toml", "helper.py", "parts/other.py", "parts/slab.md",
    "PRINTER.toml", "Measurements.TOML", "helper.PY", "PARTS/other.PY", "Parts/slab.MD",
])
def test_a_shared_link_cannot_plant_a_file_the_store_models(library, path):
    # import_folder keeps these in the project row and the parts, never as files, so a
    # link carrying one was made by hand: a planted printer.toml would drive every check
    # while the panel shows no printer.
    conn, _ = library
    before = conn.execute("SELECT COUNT(*) FROM projects").fetchone()[0]
    with pytest.raises(share.ShareError):
        share.land(conn, {"format": 1, "name": "slab", "source": "", "files": [{"path": path, "content": "eA=="}]})
    assert conn.execute("SELECT COUNT(*) FROM projects").fetchone()[0] == before


@pytest.mark.skipif(sys.platform == "win32", reason="Windows has no execute bit, so os.access reports every file runnable")
def test_nothing_from_a_link_comes_out_executable(library, tmp_path):
    import os
    from nurb import folder
    conn, _ = library
    script = {"path": "open me.command", "content": "IyEvYmluL3NoCg==", "executable": True}
    project, _ = share.land(conn, {"format": 1, "name": "slab", "source": "", "files": [script]})
    folder.checkout(conn, project, tmp_path / "exported")
    assert not os.access(tmp_path / "exported" / "open me.command", os.X_OK)


@pytest.mark.parametrize("whole_project", [False, True])
def test_deletion_waits_for_the_upload_token_and_takes_the_link_down(library, monkeypatch, whole_project):
    conn, project = library
    part = db.create_part(conn, project, "slab", "from nurb import *\n@part\ndef slab():\n    return Box(10,10,2)\n")
    build(conn, project, "slab")
    uploaded, release = threading.Event(), threading.Event()
    public = {}

    def upload(files, existing):
        public["Abcde12345"] = "secret"
        uploaded.set()
        assert release.wait(10)
        return {"id": "Abcde12345", "token": "secret"}

    def remove(row):
        assert public.pop(row["share_id"]) == row["token"]

    monkeypatch.setattr(share, "upload", upload)
    monkeypatch.setattr(share, "remove", remove)
    target = f"/api/projects/{project}" if whole_project else f"/api/parts/{part}"
    with client_for(conn) as client, concurrent.futures.ThreadPoolExecutor() as pool:
        sharing = pool.submit(client.post, f"/api/parts/{part}/share", json={"values": {}})
        try:
            assert uploaded.wait(20)
            deleting = pool.submit(client.delete, target)
            with pytest.raises(concurrent.futures.TimeoutError):
                deleting.result(timeout=0.2)
        finally:
            release.set()
        assert sharing.result(timeout=10).status_code == 200
        assert deleting.result(timeout=10).status_code == 200
    assert not public
    assert conn.execute("SELECT COUNT(*) FROM shares").fetchone()[0] == 0


def test_all_shared_files_use_the_snapshot_even_when_source_changes(library, monkeypatch):
    conn, project = library
    source = "from nurb import *\n@part\ndef slab():\n    return Box(10,10,2)\n"
    part = db.create_part(conn, project, "slab", source)
    build(conn, project, "slab")
    original = engine_run.export_geometry
    captured = {}

    def export(*args, **kwargs):
        result = original(*args, **kwargs)
        if args[1] == "stl":
            db.add_revision(conn, part, source.replace("Box(10,", "Box(20,"))
        return result

    def upload(files, existing):
        captured.update(files)
        return {"id": "Abcde12345", "token": "secret"}

    monkeypatch.setattr(engine_run, "export_geometry", export)
    monkeypatch.setattr(share, "upload", upload)
    with client_for(conn) as client:
        response = client.post(f"/api/parts/{part}/share", json={"values": {}})
    assert response.status_code == 200, response.text
    snapshot = response.json()["share"]["snapshot"]
    assert snapshot == {"fixed": False, "size_mm": [10, 10, 2], "helpers": 0, "files": 0, "measurements": 0}
    _, edited = build(conn, project, "slab")
    assert json.loads(edited["stats"])["bbox"][0] == 20
    live = serve._share_of(conn, part, edited)
    assert not live["current"] and live["snapshot"] == snapshot
    stl = trimesh.load(io.BytesIO(captured["part.stl"]), file_type="stl")
    glb = trimesh.load(io.BytesIO(captured["part.glb"]), file_type="glb")
    xs = []
    with zipfile.ZipFile(io.BytesIO(captured["part.3mf"])) as archive:
        for name in archive.namelist():
            if name.endswith(".model"):
                model = ET.fromstring(archive.read(name))
                xs.extend(float(v.attrib["x"]) for v in model.iter() if v.tag.split("}")[-1] == "vertex")
    assert stl.extents[0] == pytest.approx(10)
    assert glb.extents[0] == pytest.approx(10)
    assert max(xs) - min(xs) == pytest.approx(10)
    copied, _ = share.land(conn, json.loads(captured["part.json"]))
    _, run = build(conn, copied, "slab")
    assert json.loads(run["stats"])["bbox"][0] == pytest.approx(10)


def test_sharing_one_part_leaves_out_a_siblings_mesh_and_unrelated_files(home):
    conn = db.connect()
    folder = db.create_project(conn, "Desk", folder=True)
    db.create_part(conn, folder, "lid", "from nurb import *\n\n@part\ndef lid(w=10.0):\n    return Box(w, w, w)\n")
    db.create_part(conn, folder, "holster",
                   'from nurb import *\n\n@part\ndef holster():\n    return load_mesh("meshes/paid_model.stl")\n')
    db.add_project_file(conn, folder, "meshes/paid_model.stl", b"x" * 1000)
    db.add_project_file(conn, folder, "notes/private.txt", b"not for the public")
    lid = next(r for r in db.parts_of(conn, folder) if r["name"] == "lid")
    bundle = share.bundle(conn, lid, {"params": "[]", "findings": "[]", "stats": "{}"}, {})
    assert [f["path"] for f in bundle["files"]] == []


def test_only_the_mesh_read_by_the_part_travels(home):
    conn = db.connect()
    folder = db.create_project(conn, "Desk", folder=True)
    db.create_part(conn, folder, "holster",
                   'from nurb import *\n\n@part\ndef holster():\n    return load_mesh("meshes/own.stl")\n')
    db.create_part(conn, folder, "shapes", 'SHELL = "meshes/shell.stl"\n', kind="module")
    for name in ("own", "shell", "other"):
        db.add_project_file(conn, folder, f"meshes/{name}.stl", b"x")
    db.add_project_file(conn, folder, "helpers/__init__.py", b"DEPTH = 12.0\n")
    holster = next(r for r in db.parts_of(conn, folder) if r["name"] == "holster")
    bundle = share.bundle(conn, holster, {"params": "[]", "findings": "[]", "stats": "{}"}, {})
    assert [f["path"] for f in bundle["files"]] == ["meshes/own.stl"]
    assert not bundle["modules"]


def test_only_the_reviewed_transitive_sources_leave_the_library(library, monkeypatch):
    import base64
    from email.parser import BytesParser
    from types import SimpleNamespace
    from nurb import publication

    conn, project = library
    secret = "private_probe_7483"
    db.create_part(conn, project, "private", f"note = '{secret}'", kind="module")
    db.add_project_file(conn, project, "kit/depth.py", f"note = '{secret}'".encode())
    db.add_project_file(conn, project, "kit/unrelated.py", f"note = '{secret}'".encode())
    db.add_project_file(conn, project, "kit/__init__.py", b"from .common import depth\n")
    db.add_project_file(conn, project, "kit/common.py", b"depth = 16\n")
    db.create_part(conn, project, "sizes", "from kit import depth\n", kind="module")
    part = db.create_part(conn, project, "rail", """from nurb import *
from sizes import depth
# import private
@part
def rail(width=40.0):
    return Box(width, depth, 4) - Cylinder(2, 8)
""")
    row, run = build(conn, project, "rail")
    expected = share.bundle(conn, row, run, {})
    monkeypatch.setenv("NURB_PREVIEW_HOST", "test-host")
    monkeypatch.setenv("NURB_PREVIEW_SAMPLE", publication.fingerprint(publication.payload(expected)))
    captured = {}

    def preview(command, **kw):
        captured["preview"] = kw["input"]
        return b"[73.2, 16, 4]"

    def upload(method, url, body, headers):
        captured["public"] = body
        envelope = ("Content-Type: " + headers["Content-Type"] + "\r\n\r\n").encode()
        parts = BytesParser().parsebytes(envelope + body).get_payload()
        captured["metadata"] = next(p.get_payload(decode=True) for p in parts if p.get_filename() == "part.json")
        return {"id": "Abcde12345", "token": "secret"}

    monkeypatch.setattr(publication, "subprocess", SimpleNamespace(check_output=preview))
    monkeypatch.setattr(share, "_request", upload)
    path = f"/api/parts/{part}/share"
    with client_for(conn) as client:
        review = client.post(path + "/review", json={}).json()
        assert review["preview"] and review["helpers"] == ["sizes"]
        assert sorted(review["files"]) == ["kit/__init__.py", "kit/common.py"]
        assert not captured
        checked = {"digest": review["digest"]}
        for values in ({"draft": True}, {"width": "73"}, {"width": 1e9}):
            assert client.post(path + "/review", json={**checked, "preview": values}).status_code == 409
        assert not captured
        response = client.post(path + "/review", json={**checked, "preview": {"width": 73.2}})
        assert response.json() == {"size": [73.2, 16, 4]}
        assert json.loads(captured["preview"])["values"] == {"width": 73.2}
        response = client.post(path, json=checked)
        assert response.status_code == 200, response.text
        for data in captured.values():
            assert secret.encode() not in data and b"unrelated.py" not in data
        for bundle in (json.loads(captured["preview"])["bundle"], json.loads(captured["metadata"])):
            assert [m["name"] for m in bundle["modules"]] == ["sizes"]
            for f in bundle["files"]:
                assert secret.encode() not in base64.b64decode(f["content"])
        captured.clear()
        db.set_project_file(conn, project, "kit/common.py", b"depth = 18\n")
        assert client.post(path, json=checked).status_code == 409
        assert not captured


@pytest.mark.parametrize("missing", ["import unavailable", "from kit import missing", 'load_mesh("meshes/missing.stl")', 'use("absent")'])
def test_missing_dependency_is_named_even_on_an_unseen_branch(library, missing):
    conn, project = library
    db.add_project_file(conn, project, "kit/__init__.py", b"depth = 16\n")
    db.create_part(conn, project, "rail", f"""from nurb import *
@part
def rail(width=40.0):
    if width > 50:
        {missing}
    return Box(width, 16, 4)
""")
    row, run = build(conn, project, "rail")
    with pytest.raises(ValueError, match=r"unavailable|kit.missing|missing.stl|absent"):
        share.bundle(conn, row, run, {})


def test_unavailable_file_can_only_be_shared_as_a_reviewed_fixed_copy(library, monkeypatch):
    conn, project = library
    part = db.create_part(conn, project, "rail", """from nurb import *
@part
def rail(width=40.0):
    if width > 50:
        return load_mesh("meshes/unavailable.stl")
    return Box(width, 16, 4)
""")
    build(conn, project, "rail")
    path = f"/api/parts/{part}/share"
    outgoing = {}

    def upload(files, existing):
        outgoing.update(files)
        return {"id": "Abcde12345", "token": "secret"}

    monkeypatch.setattr(share, "upload", upload)
    with client_for(conn) as client:
        review = client.post(path + "/review", json={"offer_fixed": True}).json()
        assert "unavailable.stl" in review["fixed"] and not review["preview"]
        assert client.post(path, json={}).status_code == 409
        checked = {"digest": review["digest"]}
        assert client.post(path + "/review", json={**checked, "preview": {"width": 60}}).status_code == 409
        assert not outgoing
        response = client.post(path, json=checked)
        assert response.status_code == 200, response.text
        assert response.json()["share"]["snapshot"]["fixed"]
    assert b"unavailable.stl" not in outgoing["part.json"]
    bundle = json.loads(outgoing["part.json"])
    assert bundle["fixed"] is True
    monkeypatch.setattr(share, "_request", lambda *args, raw=False, **_: outgoing["part.png"] if raw else bundle)
    assert share.peek("Abcde12345")["fixed"]
    copied, _ = share.land(conn, bundle)
    row, run = build(conn, copied, "rail")
    assert serve._part_entry(conn, copied, row)["fixed_copy"]
    with client_for(conn) as client:
        again = f"/api/parts/{row['id']}/share"
        review = client.post(again + "/review", json={"offer_fixed": True}).json()
        assert "fixed-size copy" in review["fixed"]
        assert client.post(again, json={"digest": review["digest"]}).json()["share"]["snapshot"]["fixed"]
        assert json.loads(outgoing["part.json"])["fixed"]
    assert json.loads(run["stats"])["bbox"] == [40, 16, 4]


@pytest.mark.parametrize("code", [
    "import math",
    "catalogue.open('private.stl')",
    "def load_mesh(label): return label\nload_mesh('private.stl')",
])
def test_ambiguous_assets_are_not_published(library, code):
    conn, project = library
    db.create_part(conn, project, "math", "PRIVATE = True", kind="module")
    db.add_project_file(conn, project, "private.stl", b"private")
    db.create_part(conn, project, "rail", code)
    row = next(r for r in db.parts_of(conn, project) if r["name"] == "rail")
    with pytest.raises(share.Incomplete):
        share.bundle(conn, row, {"params": "[]", "stats": "{}", "findings": "[]"}, {})


RACK = """from nurb import *

PLACED = ["shelf", "knob"]


def device(which):
    return [measured(f"{which}_" + side) for side in ("width", "height")]


def put(name, x):
    return Pos(x, 0, 0) * use(name)


@assembly
def rack(computer="mac_studio"):
    wide, high = device(computer)
    file = "meshes/" + "logo" + ".stl"
    out = [use("front", wide=wide, high=high), Pos(0, 0, 60) * Box(*load_mesh(file).bounding_box().size)]
    return out + [put(name, 300 + 100 * n) for n, name in enumerate(PLACED)]
"""


def test_names_put_together_at_work_bring_what_they_can_mean_and_nothing_else(library):
    conn, project = library
    for name, value in (("mac_studio_width", 197), ("mac_studio_height", 95), ("mini_pc_width", 60), ("kitchen_drawer_width", 401)):
        db.set_measurement(conn, project, name, value, "calipers")
    mesh = trimesh.creation.box((10, 10, 10)).export(file_type="stl")
    for path in ("meshes/logo.stl", "meshes/face.stl"):
        db.add_project_file(conn, project, path, mesh)
    db.create_part(conn, project, "front", "from nurb import *\n@part\ndef front(wide=10.0, high=10.0):\n    return Box(wide, 4, high)\n")
    for name in ("shelf", "knob", "private"):
        db.create_part(conn, project, name, f"from nurb import *\n@part\ndef {name}():\n    return Box(20, 20, 5)\n")
    db.create_part(conn, project, "rack", RACK)
    row, run = build(conn, project, "rack")
    bundle = share.bundle(conn, row, run, {})
    assert {one["name"] for one in bundle["parts"]} == {"front", "shelf", "knob"} and [one["path"] for one in bundle["files"]] == ["meshes/logo.stl"]
    # What the code doesn't name stays at home, also when it would fit the name.
    assert {one["name"] for one in bundle["measurements"]} == {"mac_studio_width", "mac_studio_height"}
    copied, _ = share.land(conn, bundle)
    _, again = build(conn, copied, "rack")
    assert json.loads(again["stats"])["bbox"] == json.loads(run["stats"])["bbox"]
