"""Less filament, the same part. Only the slicer's two weights can say it worked."""

import json
import re
import time
import zipfile

import pytest

from nurb import bending, db, engine_run, reduce, slicing, trials
from test_bending import STRIP
from test_plate import conn  # noqa: F401
from test_spec import SPEC, requested
from test_tools import call, payload

TRAY = """from nurb import *

@part
def tray(width=60.0, wall=4.0, floor=4.0):
    inner = width - 2 * wall
    body = Box(width, width, 20, align=(Align.CENTER, Align.CENTER, Align.MIN))
    body -= Pos(0, 0, floor) * Box(inner, inner, 40, align=(Align.CENTER, Align.CENTER, Align.MIN))
    return body - Pos(10, 0, 0) * Cylinder(2, 60)
"""


def weigh(monkeypatch, grams=None):
    """A slicer that weighs the actual file, at one fixed density unless told otherwise."""
    import trimesh

    calls = []

    def run(model, target, *kit, settings, timeout, **more):
        calls.append((kit, settings, trimesh.load_mesh(model).volume))
        assert timeout > 0
        return ((600, grams(len(calls), calls[-1][2]) if grams else calls[-1][2] / 1000), target)

    monkeypatch.setattr(slicing, "kit", lambda root, material: (("machine", "process", "filament", "exe"), None))
    monkeypatch.setattr(slicing, "run", run)
    monkeypatch.setattr(bending, "preset_digest", lambda kit: "same")
    return calls


@pytest.fixture
def tray(conn):  # noqa: F811
    project = db.create_project(conn, "Tray")
    part = db.create_part(conn, project, "tray", TRAY)
    engine_run.run_build(conn, part)
    return project, part


def ask(conn, project, name="tray", **changes):  # noqa: F811
    args = dict(project_id=project, part_name=name, limits={"wall": 1.6, "floor": 1.6}, can_change=["inside"], apply=True) | changes
    args["limits"] = [dict(name=key, to=value) for key, value in args["limits"].items()]
    return call(conn, "reduce_filament", args)


def stored(conn, part):  # noqa: F811
    row = engine_run._part_row(conn, part)
    runs = conn.execute("SELECT count(*) FROM build_runs").fetchone()[0]
    source = conn.execute("SELECT source FROM part_revisions WHERE id=?", (row["current_revision_id"],)).fetchone()[0]
    return row["current_revision_id"], source, runs, db.latest_run(conn, part)["glb"]


def test_twenty_percent_needs_two_matching_slices(conn, tray, monkeypatch):  # noqa: F811
    project, part = tray
    before = stored(conn, part)
    calls = weigh(monkeypatch)
    answer = payload(ask(conn, project, target_percent=20))
    assert answer["outcome"] == "applied"
    assert len({(kit, json.dumps(settings)) for kit, settings, _ in calls}) == 1
    light, heavy = answer["lighter"]["grams"], answer["original"]["grams"]
    assert light <= heavy * 0.8 and answer["saved_percent"] >= 20
    # 3.4 mm saves 13% by volume and 2.8 mm 27%. Stop there, short of the 1.6 mm allowed.
    assert answer["lighter"]["values"] == {"wall": 2.8, "floor": 2.8}
    after = stored(conn, part)
    assert "wall=2.8, floor=2.8" in after[1]
    note, parent = conn.execute("SELECT note, parent_id FROM part_revisions WHERE id=?", (after[0],)).fetchone()
    assert parent == before[0] and "less filament" in note
    back = payload(call(conn, "restore_revision", dict(project_id=project, part_name="tray", revision=1)))
    assert back["status"] == "ok" and stored(conn, part)[1] == TRAY


def test_a_shape_that_shrinks_without_weighing_less_is_not_a_saving(conn, tray, monkeypatch):  # noqa: F811
    project, part = tray
    before = stored(conn, part)
    weigh(monkeypatch, lambda call, volume: 30 if call == 1 else 24.01)
    answer = payload(ask(conn, project, target_percent=20))
    assert answer["outcome"] == "not_reached" and answer["saved_percent"] == 19.9
    weigh(monkeypatch, lambda call, volume: 30)
    assert payload(ask(conn, project))["outcome"] == "no_saving"
    assert stored(conn, part) == before


def test_infeasible_target_names_the_limit(conn, tray, monkeypatch):  # noqa: F811
    project, part = tray
    before = stored(conn, part)
    weigh(monkeypatch)
    answer = payload(ask(conn, project, target_percent=95))
    assert answer["outcome"] == "not_reached" and answer["saved_percent"] < 95
    assert "Nothing changed" in answer["next"]
    assert stored(conn, part) == before


@pytest.mark.parametrize(("change", "said"), [
    (dict(can_change=[]), "inside would move by 2.4 mm"),
    (dict(limits={"width": 40}), "outside width would change from 60 to 40 mm"),
])
def test_protected_sides_stop_the_search(conn, tray, monkeypatch, change, said):  # noqa: F811
    project, part = tray
    before = stored(conn, part)
    weigh(monkeypatch)
    answer = payload(ask(conn, project, **({"limits": {"wall": 1.6}} | change)))
    assert answer["outcome"] == "blocked" and said in answer["reason"]
    assert stored(conn, part) == before


def test_no_slicer_no_number(conn, tray):  # noqa: F811
    project, part = tray
    before = stored(conn, part)
    answer = payload(ask(conn, project, target_percent=20))
    assert answer["outcome"] == "unverified" and "no slicer found" in answer["reason"]
    assert {"saved_percent", "original", "lighter"}.isdisjoint(answer)
    assert stored(conn, part) == before


@pytest.mark.parametrize("second", [lambda: None, lambda: float("1.2.3"), lambda: open("/gone")])
def test_slicer_fails_on_the_second_file(conn, tray, monkeypatch, second):  # noqa: F811
    project, part = tray
    before = stored(conn, part)
    weigh(monkeypatch, lambda call, volume: 30 if call == 1 else second())
    answer = payload(ask(conn, project))
    assert answer["outcome"] == "unverified" and "saved_percent" not in answer
    assert stored(conn, part) == before


def test_question_saves_nothing(conn, tray, monkeypatch):  # noqa: F811
    project, part = tray
    before = stored(conn, part)
    weigh(monkeypatch)
    answer = payload(ask(conn, project, apply=False))
    assert answer["outcome"] == "reduced" and answer["lighter"]["values"] == {"wall": 1.6, "floor": 1.6}
    assert any("Strength" in line for line in answer["not_checked"])
    assert stored(conn, part) == before


def test_requirements_and_measured_sizes_hold(conn, tray, monkeypatch):  # noqa: F811
    project, part = tray
    weigh(monkeypatch)
    plan = dict(SPEC, part_name="tray", project_id=project, params=[
        dict(name="wall", kind="float", default=4.0, description="Wall.")],
        dimensions=[dict(name="wall", value_mm=4.0, how="calipers", source="measured", provisional=False)], acceptance=[requested(target=60)])
    failed = call(conn, "pin_spec", plan)
    assert not failed.is_error, failed.content[0].text
    refused = ask(conn, project)
    assert refused.is_error and "wall was measured" in refused.content[0].text
    # The pinned width holds even when the person lets the outside move.
    answer = payload(ask(conn, project, limits={"width": 40}, can_change=["inside", "outside"]))
    assert answer["outcome"] == "blocked" and "requested 60" in answer["reason"]


def test_a_new_print_finding_is_a_regression(conn, tray, monkeypatch):  # noqa: F811
    project, part = tray
    weigh(monkeypatch)
    answer = payload(ask(conn, project, limits={"wall": 0.3}))
    assert answer["blocked_by"][0]["values"] == {"wall": 0.3}
    assert answer["lighter"]["values"]["wall"] > 0.3


def test_an_edit_during_the_search_wins(conn, tray, monkeypatch):  # noqa: F811
    project, part = tray

    def edited(call_number, volume):
        if call_number == 1:
            db.add_revision(conn, part, TRAY + "\n# theirs\n")
        return volume / 1000

    weigh(monkeypatch, edited)
    refused = ask(conn, project)
    assert refused.is_error and "changed during the check" in refused.content[0].text
    assert stored(conn, part)[1].endswith("# theirs\n")


BEAM = STRIP.replace("def strip(grams=500)", "def beam(grams=500, turn=0)").replace(
    "Box(120, 20, 5)", "(Box(120, 5, 20) if turn else Box(120, 20, 5))")


def test_an_exact_hit_counts(conn, tray, monkeypatch):  # noqa: F811
    project, _ = tray
    weigh(monkeypatch, lambda n, volume: 30 if n == 1 else 24)
    answer = payload(ask(conn, project, target_percent=20))
    assert answer["outcome"] == "applied" and answer["saved_percent"] == 20


def test_presets_saved_between_the_two_slices_compare_nothing(conn, tray, monkeypatch):  # noqa: F811
    project, part = tray
    before = stored(conn, part)
    calls = weigh(monkeypatch, lambda n, volume: 30 / n)
    monkeypatch.setattr(bending, "preset_digest", lambda kit: len(calls) > 1)
    answer = payload(ask(conn, project, target_percent=20))
    assert answer["outcome"] == "unverified" and "presets changed" in answer["reason"], answer
    assert "saved_percent" not in answer and stored(conn, part) == before


@pytest.mark.parametrize(("limits", "region"), [
    ({"core": 5}, "Box(core, core, 18)"),
    ({"slide": 45}, "Pos(slide, 0, 0) * Box(core, core, 18)"),
    # A bigger region saves filament when it asks for less than the rest gets.
    ({"core": 59}, "Box(core, core, 18)"),
    ({"core": 80}, "Box(core, core, 80)"),
    ({"slide": 5}, "Pos(slide, 0, 0) * Box(core, core, 18)"),
])
def test_less_reinforcement_is_not_a_lighter_part(conn, monkeypatch, limits, region):  # noqa: F811
    project = db.create_project(conn, "Block")
    part = db.create_part(conn, project, "block", """from nurb import *

@part
def block(core=40.0, slide=0.0):
    body = Box(60, 60, 20)
    print_settings(region=REGION, infill=80, walls=6)
    return body
""".replace("REGION", region))
    engine_run.run_build(conn, part)
    before = stored(conn, part)
    monkeypatch.setattr(slicing, "kit", lambda root, material: (("machine", "process", "filament", "exe"), None))
    monkeypatch.setattr(bending, "preset_digest", lambda kit: "same")
    monkeypatch.setattr(slicing, "run", lambda model, target, *kit, **more: ((600, 30), target))
    answer = payload(ask(conn, project, "block", limits=limits, can_change=[]))
    assert answer["outcome"] == "blocked" and "its own walls or infill" in answer["reason"], answer
    assert stored(conn, part) == before


@pytest.fixture
def beam(conn, tmp_path, monkeypatch):  # noqa: F811
    """Made-up stiffness for the two directions of the one studied strip. Not a physical claim."""
    process, machine = tmp_path / "process.json", tmp_path / "machine.json"
    process.write_text('{"layer_height":"0.2"}')
    machine.write_text("{}")
    kit = (machine, process, machine, None)

    def run(model, target, *kit, settings, timeout, colors=None, **more):
        edge = upright(model)
        return (600, 10 if edge else 15), target

    monkeypatch.setattr(slicing, "kit", lambda root, material: (kit, None))
    monkeypatch.setattr(slicing, "run", run)
    monkeypatch.setattr(bending, "_REVIEWED_MPA", {(bending.preset_digest(kit), "flat"): 2500, (bending.preset_digest(kit), "edge"): 2000})
    project = db.create_project(conn, "Beam", 'profile="bambu_a1"\nmaterial="pla"\nnozzle="0.4"')
    part = db.create_part(conn, project, "beam", BEAM)
    engine_run.run_build(conn, part)
    return project, part


def upright(model):
    with zipfile.ZipFile(model) as held:
        mesh = next(held.read(name).decode() for name in held.namelist() if name.endswith(".model"))
    heights = [float(z) for z in re.findall(r'<vertex [^>]*z="([^"]+)"', mesh)]
    return max(heights) - min(heights) > 10


@pytest.mark.parametrize(("limit", "status"), [(4, "blocked"), (4.8, "applied"), (3, "blocked"), (None, "blocked")])
def test_lighter_but_too_flexible_is_discarded(conn, beam, limit, status):  # noqa: F811
    project, part = beam
    before = stored(conn, part)
    extra = {} if limit is None else {"max_flex_mm": limit}
    answer = payload(ask(conn, project, "beam", limits={"turn": 1}, can_change=["outside", "inside"], **extra))
    assert answer["outcome"] == status, answer
    if status == "applied":
        assert answer["lighter"]["grams"] == 10
    else:
        assert "flex" in answer["reason"]
        assert stored(conn, part) == before


@pytest.mark.parametrize("limit", [4, None])
def test_the_weight_it_holds_is_not_a_size_to_shrink(conn, beam, limit):  # noqa: F811
    project, part = beam
    before = stored(conn, part)
    extra = {} if limit is None else {"max_flex_mm": limit}
    answer = payload(ask(conn, project, "beam", limits={"grams": 250, "turn": 1}, can_change=["outside", "inside"], **extra))
    assert answer["outcome"] == "blocked" and "weight" in answer["reason"], answer
    assert stored(conn, part) == before


def test_a_limit_that_is_not_a_number_is_refused(conn, beam):  # noqa: F811
    project, part = beam
    before = stored(conn, part)
    answer = ask(conn, project, "beam", limits={"turn": 1}, can_change=["outside", "inside"], max_flex_mm=float("nan"))
    assert "ordinary numbers" in answer.content[0].text
    assert stored(conn, part) == before


def test_an_edit_after_the_load_does_not_hide_it(conn, beam):  # noqa: F811
    project, _ = beam
    source = BEAM.replace("return check_bending(", "held = check_bending(") + "    return held - Pos(50, 0, 0) * Cylinder(1, 50)\n"
    assert source.count("held") == 2
    part = db.create_part(conn, project, "drilled", source.replace("def beam", "def drilled"))
    engine_run.run_build(conn, part)
    assert db.latest_run(conn, part)["glb"]
    answer = payload(ask(conn, project, "drilled", limits={"turn": 1}, can_change=["outside", "inside"]))
    assert answer["outcome"] == "unverified" and "flexes" in answer["reason"], answer


def test_untested_flex_changes_nothing(conn, beam, monkeypatch):  # noqa: F811
    project, part = beam
    before = stored(conn, part)
    monkeypatch.setattr(bending, "_REVIEWED_MPA", {})
    answer = payload(ask(conn, project, "beam", limits={"turn": 1}, can_change=["outside", "inside"], max_flex_mm=9))
    assert answer["outcome"] == "unverified" and "flexes" in answer["reason"]
    assert stored(conn, part) == before


BRACKET = """from nurb import *

@part
def thing(foot=8.0):
    body = Box(40, 40, foot, align=(Align.CENTER, Align.MIN, Align.MIN)) + Box(40, 6, 60, align=(Align.CENTER, Align.MIN, Align.MIN))
    for x in (-12, 12):
        body -= Pos(x, 3, foot + 35) * Rot(90, 0, 0) * Cylinder(2.2, 30)
        {more}
    return {done}
"""
FLAT = """from nurb import *

@part
def thing(foot=8.0, width=40.0):
    return {}
"""
MIN = "align=(Align.CENTER, Align.CENTER, Align.MIN)"


@pytest.mark.parametrize(("source", "can_change", "outcome"), [
    (BRACKET.format(more="", done="body"), ["inside"], "blocked"),
    (BRACKET.format(more="body -= Pos(x, 5, foot + 35) * Rot(90, 0, 0) * Cone(4.4, 2.2, 2.2)", done="body"), ["inside"], "blocked"),
    (BRACKET.format(more="", done="chamfer(body.edges().filter_by(GeomType.CIRCLE), 0.5)"), ["inside"], "blocked"),
    # A blind hole that moves, one that gets deeper, and a thin floor under a pocket.
    (FLAT.format("Box(40, 40, 20) - Pos(0, 0, foot) * Box(30, 50, 20) - Pos(17.5, foot, 8) * Cylinder(1, 5)"), ["inside"], "blocked"),
    (FLAT.format(f"Box(40, 40, 10, {MIN}) - Pos(0, 0, foot) * Cylinder(3, 20, {MIN})"), ["inside"], "blocked"),
    (FLAT.format(f"Box(40, 40, 20, {MIN}) - Pos(0, 0, foot) * Box(30, 30, 20, {MIN})"), [], "blocked"),
    (FLAT.format(f"Box(40, 40, 20, {MIN}) - Pos(0, 0, foot) * Box(30, 30, 20, {MIN})"), ["inside"], "applied"),
    # Sloped walls, then a cup whose drain hole stays put.
    (FLAT.format(f"Cone(20, 24, 40, {MIN}) - Pos(0, 0, 3) * Cone(20 - foot, 24 - foot, 40, {MIN})"), [], "blocked"),
    (FLAT.format(f"Cylinder(24, 40, {MIN}) - Pos(0, 0, 3) * Cylinder(24 - foot, 40, {MIN}) - Cylinder(2, 10)"), ["inside"], "applied"),
    # The same overall size with its corners cut off, or its top narrowed, is another outside.
    (FLAT.format("chamfer(Box(40, 40, 20).edges().filter_by(Axis.Z), 10 - foot)"), [], "blocked"),
    (FLAT.format("Cone(20, foot, 20)"), ["inside"], "blocked"),
    # A thinner plate keeps its holes, and a smaller shell keeps its pocket.
    (FLAT.format("Box(40, 40, foot) - Pos(8, 8, 0) * Cylinder(2, 50) - Pos(-8, 5, 0) * Cylinder(2, 50)"), ["outside"], "applied"),
    (FLAT.format(f"Box(30 + foot, 30 + foot, 10 + foot, {MIN}) - Pos(0, 0, foot) * Box(30, 30, 20, {MIN})"), ["outside"], "applied"),
])
def test_holes_and_the_inside_hold(conn, monkeypatch, source, can_change, outcome):  # noqa: F811
    project = db.create_project(conn, "Thing")
    part = db.create_part(conn, project, "thing", source)
    engine_run.run_build(conn, part)
    before = stored(conn, part)
    weigh(monkeypatch)
    answer = payload(ask(conn, project, "thing", limits={"foot": 4}, can_change=can_change))
    assert answer["outcome"] == outcome, answer
    if outcome == "blocked":
        assert any(word in answer["reason"] for word in ("hole", "inside", "outside")), answer
        assert stored(conn, part) == before


def test_a_wall_already_too_thin_stays(conn, monkeypatch):  # noqa: F811
    project = db.create_project(conn, "Thin")
    part = db.create_part(conn, project, "tray", TRAY.replace("wall=4.0", "wall=0.8"))
    engine_run.run_build(conn, part)
    weigh(monkeypatch)
    answer = payload(ask(conn, project, limits={"wall": 0.5}))
    assert answer["outcome"] == "blocked" and "too thin" in answer["reason"], answer


def test_no_time_to_build_the_saved_part_saves_nothing(conn, tray, monkeypatch):  # noqa: F811
    project, part = tray
    before = stored(conn, part)
    weigh(monkeypatch)
    asked = dict(limits=[dict(name="wall", to=1.6)], can_change=["inside"], apply=True)
    checked = trials.check

    def slow(*args, deadline, **more):
        checked(*args, deadline=deadline, **more)
        monkeypatch.setattr(reduce.time, "monotonic", lambda: deadline - 1)

    monkeypatch.setattr(trials, "check", slow)
    with pytest.raises(trials.Refused, match="nothing changed"):
        reduce.reduce(conn, engine_run._part_row(conn, part), asked, time.monotonic() + 100)
    monkeypatch.undo()
    assert stored(conn, part) == before


@pytest.mark.parametrize(("limits", "said"), [
    ({"infill": 10}, "different print settings"),
    ({"wall": 0.3}, "too thin"),
    ({"count": 1}, "number of pieces"),
])
def test_an_assembly_is_held_piece_by_piece(conn, monkeypatch, limits, said):  # noqa: F811
    project = db.create_project(conn, "Pair")
    db.create_part(conn, project, "tub", TRAY.replace("def tray(", "def tub(infill=80.0, ").replace(
        "    return", "    print_settings(infill=infill, walls=6)\n    return"))
    part = db.create_part(conn, project, "pair", """from nurb import *

@assembly
def pair(infill=80.0, wall=4.0, count=2):
    return [Pos(70 * n, 0, 0) * use("tub", infill=infill, wall=wall) for n in range(count)]
""")
    engine_run.run_build(conn, part)
    assert db.latest_run(conn, part)["glb"], db.latest_run(conn, part)["error"]
    monkeypatch.setattr(slicing, "kit", lambda root, material: (("machine", "process", "filament", "exe"), None))
    monkeypatch.setattr(bending, "preset_digest", lambda kit: "same")
    monkeypatch.setattr(slicing, "run", lambda model, target, *kit, **more: ((600, 30), target))
    answer = payload(ask(conn, project, "pair", limits=limits, can_change=["outside", "inside"]))
    assert said in answer["blocked_by"][0]["reason"], answer


def test_a_smaller_part_keeps_a_region_that_did_not_move(conn, monkeypatch):  # noqa: F811
    project = db.create_project(conn, "Plate")
    part = db.create_part(conn, project, "thing", """from nurb import *

@part
def thing(width=60.0):
    print_settings(region=Box(20, 20, 8), infill=80, walls=6)
    return Box(width, 40, 10)
""")
    engine_run.run_build(conn, part)
    monkeypatch.setattr(slicing, "kit", lambda root, material: (("machine", "process", "filament", "exe"), None))
    monkeypatch.setattr(bending, "preset_digest", lambda kit: "same")
    grams = iter([30, 20, 20])
    monkeypatch.setattr(slicing, "run", lambda model, target, *kit, **more: ((600, next(grams)), target))
    answer = payload(ask(conn, project, "thing", limits={"width": 50}, can_change=["outside"]))
    assert answer["outcome"] == "applied", answer


def test_less_of_a_color_is_not_a_lighter_part(conn, monkeypatch):  # noqa: F811
    project = db.create_project(conn, "Patch")
    part = db.create_part(conn, project, "thing", """from nurb import *

@part
def thing(patch=10.0):
    return add_color(Box(60, 30, 12), "#ff0000", Box(60, 20, patch))
""")
    engine_run.run_build(conn, part)
    assert db.latest_run(conn, part)["glb"], db.latest_run(conn, part)["error"]
    monkeypatch.setattr(slicing, "kit", lambda root, material: (("machine", "process", "filament", "exe"), None))
    monkeypatch.setattr(bending, "preset_digest", lambda kit: "same")
    monkeypatch.setattr(slicing, "run", lambda model, target, *kit, **more: ((600, 30), target))
    answer = payload(ask(conn, project, "thing", limits={"patch": 6}, can_change=[]))
    assert answer["outcome"] == "blocked" and "colors" in answer["reason"], answer


def test_prusaslicer_prices_pieces_but_not_stronger_regions(tmp_path, monkeypatch):
    from build123d import Box, Pos

    from nurb import builder

    (tmp_path / "printer.toml").write_text('profile = "prusa_mk4s"\n')
    monkeypatch.setattr(slicing, "prusaslicer", lambda preferred=None: "exe")
    monkeypatch.setattr(slicing, "prusa_presets", lambda *a, **k: [("preset", {})])
    monkeypatch.setattr(slicing, "prusa_run", lambda *a, **k: ((600, 12), None))
    price, _ = slicing.pricer(tmp_path)
    pieces, stronger = tmp_path / "pieces.3mf", tmp_path / "stronger.3mf"
    builder.write_3mf([Box(10, 10, 10), Pos(20, 0, 0) * Box(10, 10, 10)], pieces, None, [])
    region = Box(5, 5, 5)
    region._nurb_modifier = {"wall_loops": "6"}
    builder.write_3mf([[(1, Box(10, 10, 10), "block"), (1, region, "6 walls")]], stronger, None, [])
    assert price(pieces, tmp_path / "a.gcode", {}) == (600, 12)
    with pytest.raises(slicing.Unavailable, match="stronger regions"):
        price(stronger, tmp_path / "b.gcode", {})


@pytest.mark.parametrize("installed_slicer", [{"printer": "Bambu Lab A1", "nozzle": "0.4"}], indirect=True)
def test_a_real_slicer_confirms_the_saving(installed_slicer, conn, tray):  # noqa: F811
    project, part = tray
    db.set_printer(conn, project, 'profile = "bambu_a1"')
    engine_run.run_build(conn, part)
    answer = payload(ask(conn, project, target_percent=20))
    assert answer["outcome"] == "applied", answer
    assert answer["lighter"]["grams"] <= answer["original"]["grams"] * 0.8
    print(json.dumps({k: answer[k] for k in ("original", "lighter", "saved_percent", "sliced_with")}))
