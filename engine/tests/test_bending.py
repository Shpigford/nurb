"""Numerical and synthetic gate tests. No physical claims."""

from contextlib import closing

import pytest

from evaluate_bending import score
from nurb import bending, db, engine_run, serve
from nurb.bending import tip_mm
from test_tools import call, payload

STRIP = """from nurb import *

@part
def strip(grams=500):
    print_settings(walls=3, infill=100)
    return check_bending(Box(120, 20, 5), grams=grams, support="clamped_20mm",
                         load="static_tip", safety_critical=False)
"""


@pytest.mark.parametrize("grams", [250, 500])
def test_tip_against_closed_form(grams):
    expected = (grams / 1000 * 9.80665) * 100**3 / (3 * 2000 * (20 * 5**3 / 12))
    assert abs(tip_mm(grams, 2000) / expected - 1) < 0.0001


def test_orientation_invalidates_both_readers_before_rebuild(tmp_path):
    with closing(db.connect(tmp_path / "library.db")) as conn:
        pid = db.create_project(conn, "strip", 'material="pla"')
        part = db.create_part(conn, pid, "strip", STRIP)
        args = dict(project_id=pid, part_name="strip")

        def latest():
            row = engine_run._part_row(conn, part)
            web = serve._part_build(conn, pid, row, db.latest_run(conn, part))
            mcp = payload(call(conn, "read_findings", args))
            assert web["stats"].get("bending") == mcp["stats"].get("bending")
            return web["stats"].get("bending")

        engine_run.run_build(conn, part)
        assert latest()["setup"]["orientation"] == "flat"
        db.edit_card(conn, part, lambda _: "```toml\n[part]\nup = [0, 1, 0]\n```")
        assert latest() is None
        engine_run.run_build(conn, part)
        assert "directions differ" in latest()["message"]
        db.add_revision(conn, part, STRIP.replace("120, 20, 5", "120, 5, 20"), card_md="")
        engine_run.run_build(conn, part, overrides={"grams": 250})
        edge = latest()
        assert edge["setup"]["orientation"] == "edge"
        assert edge["setup"]["grams"] == 250
        assert set(edge) == {"message", "setup"}
        db.set_printer(conn, pid, 'material="petg"')
        assert latest() is None


@pytest.mark.parametrize(("old", "new", "reason"), [
    ("clamped_20mm", "pinned", "clamp"),
    ("static_tip", "moving", "steady"),
    ("grams=grams", "grams=300", "250 g and 500 g"),
    ("False", "True", "safety"),
    ("walls=3", "walls=4", "walls"),
    ("infill=100", "infill=50", "infill"),
    ("Box(120, 20, 5)", "Box(120, 20, 5) - Cylinder(2, 10)", "solid"),
])
def test_refused_without_rating_or_print_failure(tmp_path, old, new, reason):
    (tmp_path / "parts").mkdir()
    (tmp_path / "printer.toml").write_text('material="pla"')
    (tmp_path / "parts/strip.py").write_text(STRIP.replace(old, new))
    result = engine_run._build_in_process(tmp_path, "strip", defer_render=True)
    assert result["error"] is None
    report = result["stats"]["bending"]
    assert set(report) == {"message"} and reason in report["message"]
    assert all(f["rule"] != "bending" for f in result["findings"])


@pytest.mark.parametrize("field", ["use", "support", "load", "weight"])
def test_unknown_conditions_ask_for_the_missing_detail(field):
    args = [500, "clamped_20mm", "static_tip", False]
    args[["weight", "support", "load", "use"].index(field)] = None
    report = bending.report(None, None, args)
    assert report["question"] == field
    assert report["message"].endswith("?")
    assert "setup" not in report and "deflection_mm" not in report


def synthetic():
    calibration, holdout = [], []
    for direction, mm in (("flat", 3), ("edge", 4)):
        for stage, rows, weights, count in (("train", calibration, [500], 5), ("test", holdout, [250, 500], 10)):
            for grams in weights:
                rows.extend(dict(id=f"{direction}-{stage}-{grams}-{i}", setup="synthetic",
                                 orientation=direction, outcome="measured", grams=grams, mm=mm * grams / 500) for i in range(count))
    return calibration, holdout


def test_frozen_groups_no_pooling_or_reuse():
    train, test = synthetic()
    assert score(train, test)["passed"]
    test[0]["mm"] = 1.9
    assert score(train, test)["passed"]
    test[1]["mm"] = 1.9
    assert not score(train, test)["passed"]
    test[1]["mm"] = 1.5
    test[0]["mm"] = 2
    assert not score(train, test)["passed"]
    with pytest.raises(ValueError):
        score(train, test[:-1])
    test[0]["id"] = train[0]["id"]
    with pytest.raises(ValueError):
        score(train, test)


def test_inclusive_edges_of_physical_gate():
    train, test = synthetic()
    test[0]["mm"] = 1.95
    test[1]["mm"] = 1.80
    test[2]["mm"] = 1.20
    result = score(train, test)
    assert result["passed"] and result["groups"][0]["misses"] == 1
    test[0]["mm"] = 1.96
    assert not score(train, test)["passed"]


@pytest.mark.parametrize("group", [0, 1])
@pytest.mark.parametrize("outcome", ["slip", "fracture", None])
def test_invalid_specimens_fail_the_study(group, outcome):
    data = synthetic()
    data[group][0]["outcome"] = outcome
    with pytest.raises(ValueError):
        score(*data)


def test_shared_strip_uses_current_presets(tmp_path, monkeypatch):
    from nurb import slicing

    process = tmp_path / "process.json"
    process.write_text('{"layer_height":"0.2"}')
    machine = tmp_path / "machine.json"
    machine.write_text('{}')
    kit = (machine, process, machine, None)
    monkeypatch.setattr(slicing, "kit", lambda root, material: (kit, None))
    monkeypatch.setattr(bending, "_REVIEWED_MPA", {(bending.preset_digest(kit), "flat"): 2500})
    with closing(db.connect(tmp_path / "library.db")) as conn:
        pid = db.create_project(conn, "test", 'profile="bambu_a1"\nmaterial="pla"\nnozzle="0.4"')
        db.create_part(conn, pid, "system", STRIP.replace("@part", ""), kind="module")
        source = "from nurb import *\nimport system\n@part\ndef beam():\n    return system.strip()"
        part = db.create_part(conn, pid, "beam", source)
        engine_run.run_build(conn, part)

        def read():
            args = dict(project_id=pid, part_name="beam")
            return payload(call(conn, "read_findings", args))["stats"]["bending"]

        report = read()
        assert report["deflection_mm"] == pytest.approx([2.51044, 3.76566], abs=0.0001)
        assert "clamp" in report["message"] and "Shorten" in report["message"]
        process.write_text('{"layer_height":"0.2","infill_pattern":"changed"}')
        assert "deflection_mm" not in read()
        process.write_text('{"layer_height":"0.3"}')
        assert "deflection_mm" not in read()
