"""A fit test cut from the part it tests: the part's own surface, and never the whole part."""

import io
import zipfile

import pytest
import trimesh

from nurb import db, engine_run, mcp_server, shared

RAIL = '''from nurb import *


@part
def rail(length=360.0, slot=measured("puck_fit")):
    rail = Box(length, 60, 30) - Pos(0, 0, 8) * Box(length - 40, slot, 30)
    return split_for_bed(show_with(rail, Pos(0, 80, 0) * Box(20, 20, 20)))
'''

TEST = '''from nurb import *


@part
def rail_fit_test():
    return cut_from("rail", Pos(0, 0, 5) * Box(20, 70, 20))
'''


def _project(tmp_path, parts):
    (tmp_path / "parts").mkdir()
    (tmp_path / "measurements.toml").write_text('[puck_fit]\nvalue = 30.0\nhow = "fit table"\n')
    for name, source in parts.items():
        (tmp_path / "parts" / f"{name}.py").write_text(source)


def test_a_fit_test_cut_from_a_split_part_exports_only_the_cut_piece(tmp_path):
    """The 0.x failure: a strip that borrowed its part's geometry exported as the part."""
    _project(tmp_path, {"rail": RAIL, "rail_fit_test": TEST})
    whole = engine_run._build_in_process(tmp_path, "rail")
    assert whole["stats"]["pieces"] == 2, whole.get("traceback")
    built = engine_run._build_in_process(tmp_path, "rail_fit_test")
    assert built["error"] is None, built.get("traceback")
    assert "pieces" not in built["stats"]

    stl = engine_run._export_in_process(tmp_path, "rail_fit_test", "stl")
    mesh = trimesh.load(io.BytesIO(stl["bytes"]), file_type="stl")
    # The box holds 20 x 60 x 20 of rail, and the 30 wide slot runs through all of it.
    assert mesh.volume == pytest.approx(20 * (60 - 30) * 20, rel=0.01)
    assert mesh.bounding_box.extents[0] == pytest.approx(20, abs=0.01)

    three = engine_run._export_in_process(tmp_path, "rail_fit_test", "3mf")
    with zipfile.ZipFile(io.BytesIO(three["bytes"])) as bundle:
        model = bundle.read("3D/3dmodel.model").decode()
    assert model.count("<object ") == 1
    assert "laid out" not in (three["note"] or "")


def test_the_test_follows_the_part_when_it_changes(tmp_path):
    _project(tmp_path, {"rail": RAIL, "rail_fit_test": TEST})
    before = engine_run._build_in_process(tmp_path, "rail_fit_test")["stats"]["volume"]
    (tmp_path / "measurements.toml").write_text('[puck_fit]\nvalue = 34.0\nhow = "fit table"\n')
    after = engine_run._build_in_process(tmp_path, "rail_fit_test")["stats"]["volume"]
    assert before - after == pytest.approx(20 * 4 * 20, rel=0.01)


def test_only_a_fit_test_may_cut_from_a_part(tmp_path):
    _project(tmp_path, {"rail": RAIL, "rail_copy": TEST.replace("rail_fit_test", "rail_copy")})
    result = engine_run._build_in_process(tmp_path, "rail_copy")
    assert "cut_from() is for fit tests" in result["error"]


def test_a_region_that_misses_the_part_says_where_the_part_is(tmp_path):
    _project(tmp_path, {"rail": RAIL, "rail_fit_test": TEST.replace("Pos(0, 0, 5)", "Pos(0, 500, 5)")})
    result = engine_run._build_in_process(tmp_path, "rail_fit_test")
    assert "does not overlap rail" in result["error"]
    assert "Y -30.0 to 30.0" in result["error"]


def test_the_library_knows_what_a_fit_test_cuts_from_without_building():
    assert shared.cut(TEST) == ("rail",)
    assert shared.placed(TEST) == ()
    # A fit test is a slice of its part, so the part is not tucked inside it.
    assert shared.owners({"rail": RAIL, "rail_fit_test": TEST}) == {}


def test_renaming_the_part_rewires_the_fit_test(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect()
    project = db.create_project(conn, "rail")
    rail = db.create_part(conn, project, "rail", RAIL)
    test = db.create_part(conn, project, "rail_fit_test", TEST)
    db.rename_part(conn, rail, "track")
    source = next(row["source"] for row in db.parts_of(conn, project) if row["id"] == test)
    assert 'cut_from("track",' in source


def test_the_fit_test_reads_the_measurements_of_the_part_it_cuts(tmp_path, monkeypatch):
    """How the app knows which provisional fits a print of the test can confirm."""
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect()
    project = db.create_project(conn, "rail")
    db.create_part(conn, project, "rail", RAIL)
    test = db.create_part(conn, project, "rail_fit_test", TEST)
    reads = mcp_server._measurement_uses(db.parts_of(conn, project))
    assert reads[test] == ["puck_fit"]


def test_a_fit_test_that_names_its_measurements_confirms_only_those(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect()
    project = db.create_project(conn, "rail")
    db.create_part(conn, project, "rail", RAIL.replace('length=360.0', 'length=measured("rail_length")'))
    test = db.create_part(conn, project, "rail_fit_test", TEST.replace("    return", '    measured("puck_fit")\n    return'))
    reads = mcp_server._measurement_uses(db.parts_of(conn, project))
    assert reads[test] == ["puck_fit"]


def test_a_fit_test_cuts_from_its_part_in_its_own_file(tmp_path):
    _project(tmp_path, {
        "rail": RAIL,
        "rail_fit_test": TEST.replace("cut_from(", "helpers.cut(").replace("from nurb import *", "from nurb import *\nimport helpers"),
        "other_fit_test": TEST.replace("rail_fit_test", "other_fit_test").replace('"rail"', '"rail_fit_test"'),
    })
    (tmp_path / "helpers.py").write_text("from nurb import cut_from\n\ndef cut(*args):\n    return cut_from(*args)\n")
    assert "in the fit test's own file" in engine_run._build_in_process(tmp_path, "rail_fit_test")["error"]
    assert "not from another fit test" in engine_run._build_in_process(tmp_path, "other_fit_test")["error"]


def test_a_new_build_of_the_part_queues_its_built_fit_test(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect()
    project = db.create_project(conn, "rail")
    db.set_measurement(conn, project, "puck_fit", 30.0, "fit table", provisional=True)
    rail = db.create_part(conn, project, "rail", RAIL.replace("360.0", "200.0"))
    test = db.create_part(conn, project, "rail_fit_test", TEST)
    while engine_run.take_rebuild():
        pass
    engine_run.run_build(conn, rail)
    assert engine_run.take_rebuild() is None  # the test never built: the unbuilt pass has it
    engine_run.run_build(conn, test)
    db.add_revision(conn, rail, RAIL.replace("360.0", "180.0"), note="shorter")
    engine_run.run_build(conn, rail)
    assert engine_run.take_rebuild() == test
    # The same source built again means a shared file or a measurement changed under it.
    engine_run.run_build(conn, rail)
    assert engine_run.take_rebuild() == test
    engine_run.run_build(conn, rail, overrides={"length": 150.0})  # a slider drag is not the part
    assert engine_run.take_rebuild() is None


def test_a_part_saved_twice_in_one_tick_of_the_clock_is_another_part(tmp_path):
    import os

    _project(tmp_path, {"rail": RAIL})
    path, said = tmp_path / "parts" / "rail.py", []
    for source in (RAIL, RAIL.replace("360.0", "300.0")):
        path.write_text(source)
        os.utime(path, (1, 1))
        said.append(engine_run._part_key(tmp_path, path, None))
    assert said[0] != said[1]


def test_the_plate_lays_a_fit_test_out_again_when_its_part_changes(tmp_path):
    _project(tmp_path, {"rail": RAIL, "rail_fit_test": TEST, "other": "from nurb import *\n"})

    def says():
        return engine_run._part_key(tmp_path, tmp_path / "parts" / "rail_fit_test.py", None)

    before = says()
    (tmp_path / "parts" / "other.py").write_text("from nurb import *\n# edited\n")
    assert says() == before
    (tmp_path / "parts" / "rail.py").write_text(RAIL.replace("360.0", "300.0"))
    assert says() != before
