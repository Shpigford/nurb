"""What a person reads when a part does not build. The kernel's words stay with the agent."""

import pytest

from nurb import db, engine_run, failures, materialize, serve
from nurb.platform_support import HeldOpen


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db")
    yield conn
    conn.close()


SHRINKS = """from nurb import *


@part
def lid(width=40.0, wall=3.0):
    if wall < 1:
        from nanocct.gp import gp_Dir2d
        gp_Dir2d(0.0, 0.0)
    return Box(width, 10, wall)
"""


def built(tmp_path, body):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "a.py").write_text(f"from nurb import *\n\n\n@part\ndef a(size=10.0):\n    {body}\n")
    result = engine_run._build_in_process(tmp_path, "a", defer_render=True)
    return failures.said(result.get("traceback") or result["error"])


@pytest.mark.parametrize(
    "body,expected",
    [
        ("from nanocct.gp import gp_Dir2d; gp_Dir2d(0.0, 0.0)", "shrank to nothing"),
        # Only the last line of this one's advice used to show: "The design rules have both cases in full."
        ("b = Box(size, 10, 2); return chamfer(b.edges(), 1.5)", "A beveled edge doesn't fit"),
        ("b = Box(size, 10, 2); return fillet(b.edges(), 5)", "A rounded edge doesn't fit"),
        ("return Box(0, 10, 10)", failures.UNKNOWN),
        ("return Line((0, 0), (0, 0))", "shrank to nothing"),
        ("return offset(Box(10, 10, 10), -8)", "A wall can't be made this thick here"),
        ("return offset(Box(10, 10, 10), 0)", "set to zero"),
        ("return offset(Rectangle(5, 5), -5)", "An outline can't be offset this far"),
        ("return offset(Polyline((0, 0), (10, 0), (10, 4, 1), (0, 4, 0)), 1)", "An outline can't be offset this far"),
        ("return Cylinder(2, 4).faces().filter_by(GeomType.CYLINDER)[0].offset(-2)", "A wall can't be made this thick here"),
        ("return Bx(size)", failures.MISTAKE),
        ("import math; return math.sqrt(-1)", failures.MISTAKE),
        ("import nonexistent_cad_pkg", failures.MISTAKE),
        ("pass", failures.MISTAKE),
        # The part's own words are already about the part.
        ("raise ValueError('The lid needs 2 mm of wall.')", "The lid needs 2 mm of wall."),
        ("reject('wall: make it 2 mm or more', param='size')", "wall: make it 2 mm or more"),
        ("reject('Choose two different points for the hinge.', param='size')", "Choose two different points"),
        ("raise ValueError('Unable to offset the logo past the edge.')", "Unable to offset the logo"),
    ],
)
def test_a_failure_is_said_about_the_part(tmp_path, body, expected):
    said = built(tmp_path, body)
    assert expected in said
    for leak in ("OCP", "Standard_", "gp_", "TopoDS", "Error", "\n"):
        assert leak not in said


def test_a_build_with_no_traceback_is_still_a_sentence():
    assert "too long" in failures.said("build exceeded the 240 second deadline; simplify the part and try again")
    assert "crashed" in failures.said("the CAD engine stopped during the build (exit code -11)")
    assert "rounded edge" in failures.said("the CAD engine stopped during the build (exit code -11) in three_d.fillet, on line 5 of box.py. The kernel can't")
    assert "Your computer stopped" in failures.said("the CAD engine stopped during the build (exit code -9)")
    assert failures.said(None) == failures.SILENT


def test_a_slider_that_breaks_a_build_is_named_and_can_be_undone(conn):
    project = db.create_project(conn, "box")
    part_id = db.create_part(conn, project, "lid", SHRINKS)

    def page():
        part = conn.execute("SELECT * FROM parts WHERE id = ?", (part_id,)).fetchone()
        return serve._part_build(conn, project, part, db.latest_run(conn, part_id))

    engine_run.run_build(conn, part_id, overrides={"width": 50.0})
    assert page()["undo"] is None and page()["error"] is None

    page_box = page()["stats"]["bbox"]
    run_id, _ = engine_run.run_build(conn, part_id, overrides={"width": 50.0, "wall": 0.5})
    broken = page()
    assert "shrank to nothing" in broken["error"]
    assert broken["undo"] == {
        "values": {"width": 50.0},
        "changed": [{"name": "wall", "from": 3.0, "to": 0.5}],
        "bbox": page_box,
    }
    # The agent still reads the kernel's own words, and the line they came from.
    stored = conn.execute("SELECT error FROM build_runs WHERE id = ?", (run_id,)).fetchone()["error"]
    assert "gp_Dir2d() - input vector has zero norm" in stored and "lid.py" in stored

    # A new revision that fails is not a slider's fault, so there is nothing to put back.
    db.add_revision(conn, part_id, SHRINKS.replace("wall < 1", "True"))
    engine_run.run_build(conn, part_id)
    assert page()["status"] == "error" and page()["undo"] is None


@pytest.mark.parametrize("trouble, said", [(HeldOpen(13, "in use"), failures.HELD), (OSError(28, "No space left on device"), failures.FAULT)])
def test_a_project_that_cannot_be_written_out_is_never_called_a_mistake_in_the_design(conn, monkeypatch, trouble, said):
    part = db.create_part(conn, db.create_project(conn, "p"), "a", "from nurb import *\n\n@part\ndef a():\n    return Box(9, 9, 9)\n")

    def refused(*_, **__):
        raise trouble

    monkeypatch.setattr(materialize, "_write_out", refused)
    _, result = engine_run.run_build(conn, part)
    assert result["glb_bytes"] is None
    assert failures.said(db.latest_run(conn, part)["error"]) == said
    with pytest.raises(ValueError) as no:
        engine_run.export_geometry(engine_run.part_identity(conn, part), "stl")
    assert str(no.value) == said
