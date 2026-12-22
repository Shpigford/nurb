import json

import pytest

from nurb import db, engine_run, mcp_server, serve

PLATE = """from nurb import *

@part
def plate(hole_diameter=12.0, other=3.0):
    body = Box(64, 32, 6)
    for x in (-16, 16):
        body -= Pos(x, 0, 0) * Cylinder(hole_diameter / 2, 10)
    return body - Cylinder(radius=other, height=10)
"""


def test_hole_controls_shared_with_workbench_and_agent(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect(tmp_path / "test.db")
    try:
        pid = db.create_project(conn, "mount")
        args = dict(project_id=pid, part_name="plate", source=PLATE)
        result = mcp_server.dispatch(conn, "write_part_source", args, "http://localhost")
        assert not result.is_error, result.content[0].text
        controls = json.loads(result.content[0].text)["stats"]["hole_controls"]
        [part] = serve._project(conn, pid)["parts"]
        assert part["build"]["stats"]["hole_controls"] == controls
        assert sorted((c["param"], c["center"][0], c["diameter"]) for c in controls) == [
            ("hole_diameter", -16, 12), ("hole_diameter", 16, 12), ("other", 0, 6)
        ]
        assert all(c["axis"] == 2 and c["depth"] == 6 for c in controls)
    finally:
        conn.close()


@pytest.mark.parametrize("source,overrides", [
    (PLATE, {"other": 6.0}),
    (PLATE.replace("    body =", "    match (12,):\n        case (hole_diameter,): pass\n    body ="), {}),
    (PLATE.replace("radius=other", "radius=6"), {}),
    (PLATE.replace("radius=other", "radius=other + 3"), {}),
    (PLATE.replace("    body =", "    hole_diameter = 12.0\n    body =").replace("radius=other", "radius=6"), {}),
])
def test_no_link_on_ambiguous_or_opaque_cut(tmp_path, source, overrides):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts/plate.py").write_text(source)
    result = engine_run._build_in_process(tmp_path, "plate", overrides=overrides, defer_render=True)
    assert not result["error"]
    assert len([f for f in result["stats"]["_features"] if f["kind"] == "hole"]) == 3
    assert "hole_controls" not in result["stats"]


@pytest.mark.parametrize("expression,expected", [
    ("Pos(offset, 0, 0) * Box(20, 30, 4)", []),
    ("Box(40, 40, 3) - Pos(offset, 0, 0) * Box(20, 30, 4)", [(-13, 1), (7, 1)]),
    ("Box(40, 40, 3) - Pos(offset, 0, 0) * Box(wall, 30, 4)", []),
    ("Box(wall, 30, 4)", [(-1, -0.5), (1, 0.5)]),
    ("Box(20, 30, 4) - Box(20 - 2 * wall, 10, 6)", [(-8, 1), (8, -1)]),
    ("Box(wall, wall, 4)", []),
    ("Pos(offset, 0, 0) * Box(offset + 23, 30, 4)", []),
    ("Rot(0, 0, 90) * Box(wall, 30, 4)", []),
])
def test_direct_planes(tmp_path, expression, expected):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts/plate.py").write_text(
        f"from nurb import *\n@part\ndef plate(offset=-3.0, wall=2.0):\n    return {expression}\n")
    result = engine_run._build_in_process(tmp_path, "plate", defer_render=True)
    assert not result["error"]
    controls = result["stats"].get("face_controls", [])
    assert [(c["center"][0], c["travel"]) for c in controls] == expected
    assert all(c["axis"] == 0 and c["position"] == (c["param"] == "offset") for c in controls)

def test_a_wall_all_round_a_tray_is_every_inside_wall(tmp_path):
    (tmp_path / "parts").mkdir()

    def walls(floor="0, 0, 2"):
        (tmp_path / "parts/tray.py").write_text(
            "from nurb import *\n@part\ndef tray(width=40.0, depth=30.0, wall=2.0):\n"
            f"    return Box(width, depth, 10) - Pos({floor}) * Box(width - 2 * wall, depth - 2 * wall, 10)\n")
        found = engine_run._build_in_process(tmp_path, "tray", defer_render=True)["stats"].get("face_controls", [])
        return [(c["param"], c["axis"], c["center"][c["axis"]], c["travel"]) for c in found]

    assert walls() == [("wall", 0, -18, 1), ("wall", 0, 18, -1), ("wall", 1, -13, 1), ("wall", 1, 13, -1)]
    assert walls("0, 0, wall") == []  # it lifts the floor too, and nothing here checked that


def test_expression_default_only_reveals_the_slider(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts/plate.py").write_text(PLATE.replace("hole_diameter=12.0", "hole_diameter=2 * 6.0"))
    result = engine_run._build_in_process(tmp_path, "plate", defer_render=True)
    controls = result["stats"]["hole_controls"]
    assert {c["param"]: c["editable"] for c in controls} == {"hole_diameter": False, "other": True}


def test_replaced_box_has_no_plane_handles(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts/plate.py").write_text("""from nurb import *
original = Box
Box = lambda x, y, z: original(2, y, z)

@part
def plate(wall=2.0):
    return Box(wall, 30, 4)
""")
    result = engine_run._build_in_process(tmp_path, "plate", defer_render=True)
    assert not result["error"]
    assert "face_controls" not in result["stats"]


def test_pinned_bore_suppresses_both_handles_even_before_rebuild(tmp_path, monkeypatch):
    from test_spec import SPEC, call, new_project, payload, requested

    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect(tmp_path / "test.db")
    try:
        pid = new_project(conn)
        address = dict(project_id=pid, part_name="plate")
        payload(call(conn, "write_part_source", dict(address, source=PLATE)))
        payload(call(conn, "set_label", dict(address, point=[-10, 0, 0], name="left", role="hole")))
        part, = serve._project(conn, pid)["parts"]
        role = part["labels"][0]["role_id"]
        pin = requested(id="bore", metric="bore_diameter", roles=[role], target=12, locked=True)
        payload(call(conn, "pin_spec", dict(SPEC, **address, acceptance=[pin])))
        part, = serve._project(conn, pid)["parts"]
        controls = part["build"]["stats"]["hole_controls"]
        assert [h["param"] for h in controls if h["editable"]] == ["other"]
        assert payload(call(conn, "read_findings", address))["stats"]["hole_controls"] == controls
    finally:
        conn.close()
