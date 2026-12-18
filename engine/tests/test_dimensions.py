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
