"""Known dimensions, unknown units, missing detail and the kept download."""

import json

import pytest
import trimesh
from build123d import Axis, Box, Cylinder, Pos, export_step, fillet

from nurb import builder, db, features, load_mesh, mcp_server, recovery, scan
from nurb.registry import Rejected

BORE_TOLERANCE = 0.05  # mm on the diameter of a 6 mm faceted bore


def bracket(diameter=6, spacing=36):
    plate = Box(60, 36, 5)
    plate = fillet(plate.edges().filter_by(Axis.Z), 4)
    for x in (-18, -18 + spacing):
        for y in (-10, 10):
            plate -= Pos(x, y) * Cylinder(diameter / 2, 9)
    return Pos(5, 7, 2.5) * plate


def write(tmp_path, shape, suffix, scale=1):
    path = tmp_path / ("input" + suffix)
    if suffix == ".step":
        export_step(shape, path)
    else:
        mesh = builder.to_mesh(shape, 0.05, angular=0.4)
        mesh.apply_scale(scale)
        mesh.export(path)
    return path


def build(tmp_path, result, **values):
    path = tmp_path / "bracket.py"
    path.write_text(result["source"])
    return builder.build(path, values)[0]


def test_step_grid_preserves_outline_and_anchor(tmp_path):
    path = write(tmp_path, bracket(), ".step")
    result = recovery.recover(path)
    assert result["trial"] == {"hole_diameter": pytest.approx(5.4)}
    assert result["comparison"]["original_to_part"] == result["comparison"]["part_to_original"] == 0
    for values, expected in [({"hole_diameter": 8}, bracket(8)), ({"spacing_x": 33}, bracket(spacing=33))]:
        actual = build(tmp_path, result, **values)
        assert actual.cut(expected).volume == pytest.approx(0)
        assert expected.cut(actual).volume == pytest.approx(0)
    for bad in ({"spacing_x": 60}, {"hole_diameter": 16}, {"spacing_x": 6}):
        with pytest.raises(Rejected):
            build(tmp_path, result, **bad)


def test_plain_plate_keeps_precise_step_origin(tmp_path):
    plate = Pos(9.9999995, 0, 0) * Box(65, 42, 2)
    result = recovery.recover(write(tmp_path, plate, ".step"))
    assert result["trial"] == {"thickness": pytest.approx(1.8)}
    resized = build(tmp_path, result, thickness=3)
    assert resized.bounding_box().center().X == pytest.approx(9.9999995, abs=1e-9)
    assert list(resized.bounding_box().size) == pytest.approx([65, 42, 3])


def test_different_step_bores_are_independent(tmp_path):
    plate = Box(45, 20, 3) - Pos(-10, 0) * Cylinder(2, 5) - Pos(8, 0) * Cylinder(4, 5)
    result = recovery.recover(write(tmp_path, plate, ".step"))
    actual = build(tmp_path, result, hole_diameter=5)
    assert sorted(f["diameter"] for f in features.catalogue(actual) if f["kind"] == "hole") == [5, 8]


@pytest.mark.parametrize("unit, scale", [("mm", 1), ("in", 1/25.4)])
def test_faceted_bores_and_units(tmp_path, unit, scale):
    path = write(tmp_path, bracket(), ".stl", scale)
    with pytest.raises(recovery.Unsupported, match="units"):
        recovery.recover(path)
    result = recovery.recover(path, unit)
    assert result["units"] == unit
    errors = result["comparison"]
    assert 0 < errors["original_to_part"] <= 0.05
    assert 0 < errors["part_to_original"] <= 0.05
    part = build(tmp_path, result, spacing_y=17)
    holes = [f for f in features.catalogue(part) if f["kind"] == "hole"]
    assert len(holes) == 4
    assert sorted(f["center"][1] for f in holes) == pytest.approx([-3, -3, 14, 14], abs=1e-4)
    assert all(abs(f["diameter"] - 6) <= BORE_TOLERANCE for f in holes)


def test_fractional_pitch_survives_stl_quantization(tmp_path):
    plate = Box(54, 24, 5)
    for x in (-16, -16 / 3, 16 / 3, 16):
        plate -= Pos(x, 0) * Cylinder(3, 8)
    result = recovery.recover(write(tmp_path, plate, ".stl"), "mm")
    adjusted = build(tmp_path, result, spacing_x=10)
    centers = sorted(f["center"][0] for f in features.catalogue(adjusted) if f["kind"] == "hole")
    assert centers == pytest.approx([-16, -6, 4, 14])


@pytest.mark.parametrize("suffix", [".step", ".stl"])
def test_filled_slot_is_rejected_in_both_directions(tmp_path, suffix):
    full = Box(60, 36, 5)
    slot = Box(10, 4, 10) + Pos(-5, 0) * Cylinder(2, 10) + Pos(5, 0) * Cylinder(2, 10)
    cut = full - slot
    for original, wrong in [(cut, full), (full, cut)]:
        path = write(tmp_path, original, suffix)
        mesh = scan.load(path, "mm")[0]
        with pytest.raises(recovery.Unsupported):
            recovery._compare(mesh, wrong)
    with pytest.raises(recovery.Unsupported):
        recovery.recover(write(tmp_path, cut, suffix), "mm")


def test_unseen_pocket_and_unequal_corners_do_not_disappear(tmp_path):
    plate = Box(60, 36, 5)
    for shape in (plate - Pos(10, 0, -2) * Box(6, 3, 2), fillet(plate.edges().filter_by(Axis.Z)[:1], 3)):
        for suffix in (".step", ".stl"):
            with pytest.raises(recovery.Unsupported):
                recovery.recover(write(tmp_path, shape, suffix), "mm")


def test_vertex_only_fit_cannot_hide_coarse_facets():
    import numpy as np

    theta = np.arange(16) * np.pi / 8
    with pytest.raises(recovery.Unsupported, match="0.05"):
        recovery._bore(10 * np.column_stack((np.cos(theta), np.sin(theta))))


def test_original_and_project_scope_through_mcp(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "library.db")
    project = db.create_project(conn, "Downloads")
    other = db.create_project(conn, "Other")

    def call(name, owner=project, **args):
        return mcp_server.dispatch(conn, name, dict(project_id=owner, **args), "http://localhost")

    try:
        leaf = trimesh.creation.icosphere(subdivisions=2)
        leaf.apply_scale([15, 6, 2])
        data = leaf.export(file_type="stl")
        mesh = "meshes/leaf.stl"
        db.add_project_file(conn, project, mesh, data)
        phone = "meshes/phone.stl"
        db.add_project_file(conn, project, phone, b"nurb scan units=mm".ljust(80) + data[80:])
        assert call("recover_part", mesh=phone, units="in").is_error
        assert call("recover_part", other, mesh=mesh).is_error
        assert call("recover_part", mesh="/tmp/input.stl").is_error
        unknown = json.loads(call("recover_part", mesh=mesh).content[0].text)
        assert "units" in unknown["reason"] and "fallback" not in unknown
        failed = json.loads(call("recover_part", mesh=mesh, units="mm").content[0].text)
        assert "source" not in failed and "two levels" in failed["reason"]
        assert failed["fallback"] == "load_mesh('meshes/leaf.stl', units='mm')"
        assert db.project_file(conn, project, mesh)["content"] == data
        assert not db.parts_of(conn, project)
        original = tmp_path / mesh
        original.parent.mkdir()
        original.write_bytes(data)
        assert load_mesh(original, units="mm").volume == pytest.approx(leaf.volume)

        path = write(tmp_path, bracket(), ".step")
        kept = "meshes/plate.step"
        db.add_project_file(conn, project, kept, path.read_bytes())
        assert "recover_part" in scan.describe(path, kept)[0]
        assert call("recover_part", mesh=kept, units="in").is_error
        result = json.loads(call("recover_part", mesh=kept).content[0].text)
        assert not db.parts_of(conn, project)
        saved = call("write_part_source", part_name="plate", source=result["source"])
        assert json.loads(saved.content[0].text)["status"] == "ok"
        assert db.project_file(conn, project, kept)["content"] == path.read_bytes()
    finally:
        conn.close()
