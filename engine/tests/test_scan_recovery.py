"""Synthetic scans with a known opening, pose and missing regions."""

import json

import numpy as np
import pytest
import trimesh
from build123d import Box, Cylinder, Pos

from nurb import builder, db, mcp_server, recovery, scan, scan_recovery, share


def plate(blind=True, x=13, y=-7, noise=0.03):
    shape = Box(60, 36, 6) - Pos(x, y, 5 if blind else 0) * Cylinder(4, 10)
    mesh = builder.to_mesh(shape, 0.05, angular=0.35)
    mesh.merge_vertices(merge_tex=True, merge_norm=True)
    mesh.vertices += np.random.default_rng(33).normal(0, noise, mesh.vertices.shape)
    return mesh


def moved(mesh):
    mesh.apply_transform(trimesh.transformations.rotation_matrix(1.79, [1, -2, 3]))
    mesh.apply_translation([57, -82, 2])
    return mesh


@pytest.mark.parametrize("blind", [True, False])
def test_rotated_noisy_plate(tmp_path, blind):
    mesh = plate(blind)
    path = tmp_path / "plate.stl"
    mesh.export(path)
    original = recovery.recover(path, "mm", capture=True)
    moved(mesh).export(path)
    result = recovery.recover(path, "mm", capture=True)

    def defaults(reply):
        return next(line for line in reply["source"].splitlines() if line.startswith("def plate("))

    assert defaults(original) == defaults(result)
    assert original["record_measurement"]["value_mm"] == result["record_measurement"]["value_mm"]
    assert result["record_measurement"]["value_mm"] == pytest.approx(8, abs=0.08)
    assert result["comparison"]["max_mm"] < 0.15
    assert result["comparison"]["coverage"]["wall"] > 0.95
    assert ("floor" in result["comparison"]["coverage"]) == blind
    fit = result["record_measurement"]
    assert fit["provisional"]
    (tmp_path / "measurements.toml").write_text(
        f'[{fit["name"]}]\nvalue = 8.0\nunit = "mm"\nhow = "scan"\nprovisional = true\n')
    file = tmp_path / "plate.py"
    file.write_text(result["source"])
    edited = builder.build(file, {"hole_adjustment": 1.0})[0]
    assert list(edited.bounding_box().size) == pytest.approx([60, 36, 6], abs=0.08)
    wall, = [f for f in edited.faces() if f.radius]
    assert wall.radius == pytest.approx(4.5)
    assert list(wall.bounding_box().center()) == pytest.approx([13, -7 if blind else 7, 1.5 if blind else 0], abs=0.08)


def test_mirror_cannot_match_original_pocket():
    # A blind hole distinguishes the top. Flipping a through plate is a real rotation.
    target = np.array([13, -7]), 4, 1, 3

    def align(mesh):
        origin, axes, size = frame = scan_recovery._planes(mesh, *scan_recovery._frame(mesh))
        assert np.linalg.det(axes) == pytest.approx(1)
        opening = scan_recovery._opening((mesh.triangles - origin) @ axes, size)
        return scan_recovery.align(mesh, frame, opening, target)

    align(moved(plate()))
    reflected = plate()
    reflected.apply_transform(np.diag([-1, 1, 1, 1]))
    with pytest.raises(recovery.Unsupported, match="mirrored"):
        align(moved(reflected))


@pytest.mark.parametrize("hidden", ["wall", "floor", "back", "partial"])
def test_hidden_fit_surfaces_do_not_become_measurements(tmp_path, hidden):
    mesh = plate(noise=0)
    x, y, z = mesh.triangles_center.T
    missing = {"wall": (z > 0) & (z < 3), "floor": z == 0, "back": y == 18,
               "partial": (z > 0) & (z < 3) & (x > 16)}[hidden]
    assert missing.any()
    mesh.update_faces(~missing)
    moved(mesh).export(tmp_path / "scan.stl")
    with pytest.raises(recovery.Unsupported):
        recovery.recover(tmp_path / "scan.stl", "mm", capture=True)


@pytest.mark.parametrize("blind, x, y", [(False, 0.1, -7), (True, 13, 0.1)])
def test_ambiguous_pose_refused(tmp_path, blind, x, y):
    plate(x=x, y=y, blind=blind).export(tmp_path / "scan.stl")
    with pytest.raises(recovery.Unsupported, match="orientation"):
        recovery.recover(tmp_path / "scan.stl", "mm", capture=True)


def test_only_confirmed_scale_and_one_reference(tmp_path):
    path = tmp_path / "small.stl"
    moved(plate()).apply_scale(0.001).export(path)
    result = recovery.recover(path, capture=True)
    assert "source" not in result and "record_measurement" not in result
    assert "longest edge" in result["ask_measurement"]["measure"]
    result = recovery.recover(path, reference_mm=60)
    assert result["unit_source"] == "reference"
    assert "width=60.0," in result["source"]
    assert result["record_measurement"]["value_mm"] == pytest.approx(8, abs=0.08)
    with pytest.raises(recovery.Unsupported):
        recovery.recover(path, "mm", reference_mm=60)


def test_phone_recovery_and_private_fit_through_mcp(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "library.db")
    pid = db.create_project(conn, "Parts")

    def call(tool, **args):
        result = mcp_server.dispatch(conn, tool, dict(project_id=pid, **args), "http://localhost")
        assert not result.is_error, result.content[0].text
        return json.loads(result.content[0].text)

    try:
        path = tmp_path / "private.stl"
        data = scan.PHONE_HEADER.encode().ljust(80) + moved(plate()).export(file_type="stl")[80:]
        path.write_bytes(data)
        kept = "meshes/private.stl"
        db.add_project_file(conn, pid, kept, data)
        assert "scan=true" in scan.describe(path, kept)[0]
        result = call("recover_part", mesh=kept)
        assert result["unit_source"] == "file" and not db.parts_of(conn, pid)
        assert not db.measurements_of(conn, pid)
        call("record_measurement", **result["record_measurement"])
        saved = call("write_part_source", part_name="plate", source=result["source"])
        assert saved["status"] == "ok"
        assert saved["unmeasured"][0]["name"] == result["record_measurement"]["name"]
        part, = db.parts_of(conn, pid)
        public = share.bundle(conn, part, db.latest_run(conn, part["id"]), {})
        assert not public["files"] and "private.stl" not in json.dumps(public)
        measurement, = public["measurements"]
        assert measurement["provisional"]
        assert db.project_file(conn, pid, kept)["content"] == data
    finally:
        conn.close()


def test_overlapping_scans_do_not_replace_a_missing_half_floor(tmp_path):
    mesh = plate(noise=0)
    x, _, z = mesh.triangles_center.T
    mesh.faces = np.vstack([mesh.faces[z != 0], np.tile(mesh.faces[(z == 0) & (x > 13)], (2, 1))])
    mesh.export(tmp_path / "scan.stl")
    with pytest.raises(recovery.Unsupported, match="floor"):
        recovery.recover(tmp_path / "scan.stl", "mm", capture=True)


def test_only_confirmed_card_calibrates_an_attachment(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "library.db")
    pid = db.create_project(conn, "Parts")
    kept = "meshes/scan.stl"
    db.add_project_file(conn, pid, kept, plate().export(file_type="stl"))

    def call(tool, **args):
        result = mcp_server.dispatch(conn, tool, dict(project_id=pid, **args), "http://localhost")
        assert not result.is_error, result.content[0].text
        return json.loads(result.content[0].text)

    try:
        for value, how in [(None, None), ("62", "camera"), ("60", "calipers")]:
            reply = call("recover_part", mesh=kept, scan=True)
            assert "source" not in reply and "fallback" not in reply
            call("ask_measurement", **reply["ask_measurement"])
            ask_id, _, _ = mcp_server._open_asks(conn, pid)[0]
            mcp_server.answer_ask(conn, pid, ask_id, f"answer_{how}", size=value, how=how)
        result = call("recover_part", mesh=kept, scan=True)
        assert "width=60.0," in result["source"]
        assert result["unit_source"] == "reference"
    finally:
        conn.close()


def test_two_large_triangles_cannot_hide_a_capped_hole(tmp_path):
    mesh = plate(blind=False, noise=0)
    bottom = trimesh.creation.box([60, 36, 6])
    triangles = np.vstack((mesh.triangles[mesh.triangles_center[:, 2] > -3],
                           bottom.triangles[bottom.triangles_center[:, 2] == -3]))
    capped = trimesh.Trimesh(triangles.reshape(-1, 3), np.arange(len(triangles) * 3).reshape(-1, 3))
    capped.export(tmp_path / "scan.stl")
    with pytest.raises(recovery.Unsupported, match="opening"):
        recovery.recover(tmp_path / "scan.stl", "mm", capture=True)


def test_scale_correction_does_not_reuse_previous_bore(tmp_path):
    path = tmp_path / "plate.stl"
    plate().export(path)
    before, after = [recovery.recover(path, reference_mm=width)["record_measurement"] for width in (60, 90)]
    assert before["name"] != after["name"]
    assert after["value_mm"] == pytest.approx(before["value_mm"] * 1.5, abs=0.02)


def test_declared_glb_scale_cannot_be_overridden(tmp_path):
    path = tmp_path / "scan.glb"
    moved(plate()).apply_scale(0.001).export(path)
    result = recovery.recover(path, capture=True)
    assert result["unit_source"] == "file"
    assert result["record_measurement"]["value_mm"] == pytest.approx(8, abs=0.08)
    with pytest.raises(recovery.Unsupported, match="declares"):
        recovery.recover(path, "mm", capture=True)
