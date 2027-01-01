"""Assemblies: the sweep must find the jam the printability rules cannot see.

The fixture geometry is chosen so the jam angle is analytic, not observed: a flap
hinged along the edge of a slab it lies flat against can rise and swing over its own
hinge, and the first material interference is at exactly 180 degrees, when its
trailing face crosses into the slab's quadrant. Downward it interferes immediately.
No tolerance in these tests was tuned to make them pass.
"""

import os
import pathlib

import pytest

from nurb import builder, checks

FLAP_ASM = '''from nurb import *


@assembly
def rig(open_deg=0.0, wall=True):
    slab = Pos(0, 15, -1) * Box(20, 30, 2)
    flap = Pos(0, 15, 1) * Box(20, 30, 2)
    flap = hinge(flap, Axis((0, 0, 0), (1, 0, 0)), through=(-90, 270), at=open_deg,
                 name="flap")
    if not wall:
        return (flap,)
    return slab, flap
'''

PLATE = '''from nurb import *


@part
def plate(width=10.0, draft=False):
    return Box(width, 10, 2)
'''

USE_ASM = '''from nurb import *


@assembly
def carrier(open_deg=0.0):
    base = Pos(0, 0, -5) * Box(40, 40, 2)
    arm = use("plate")
    arm = hinge(Pos(0, 10, 0) * arm, Axis((0, 5, 0), (1, 0, 0)), through=(0, 90),
                at=open_deg, name="arm")
    return base, arm
'''


@pytest.fixture
def project(tmp_path):
    (tmp_path / "parts").mkdir()
    return tmp_path


def write(project, name, text):
    path = project / "parts" / f"{name}.py"
    path.write_text(text)
    return path


def motion(shape):
    return [f for f in checks.run(shape) if f.rule == "motion"]


def test_an_assembly_builds_to_one_compound_the_existing_pipeline_can_carry(project):
    path = write(project, "rig", FLAP_ASM)
    shape, params, _ = builder.build(path)
    assert shape.volume > 0
    assert [p["name"] for p in params] == ["open_deg", "wall"]
    # The whole point of returning a Compound: to_glb and stats need no new code.
    assert builder.to_glb(shape)
    assert builder.stats(shape)["bbox"][0] == pytest.approx(20, abs=0.1)


def test_the_sweep_finds_the_analytic_jam_in_both_directions(project):
    path = write(project, "rig", FLAP_ASM)
    shape, _, _ = builder.build(path)
    found = motion(shape)
    assert len(found) == 2
    up = max(f.value for f in found)
    down = min(f.value for f in found)
    # Rising, the flap swings over the hinge and its trailing face crosses into the
    # slab's quadrant at exactly 180. Falling, it presses into the slab at once.
    assert up == pytest.approx(180.0, abs=0.2)
    assert down == pytest.approx(0.0, abs=0.2)
    for f in found:
        assert f.severity == checks.FAIL
        assert f.where is not None
        assert "flap" in f.message


def test_lying_flat_against_the_slab_is_tangent_and_tangent_is_clear(project):
    """Zero-volume contact is not a collision, the same way a fit is not a weld."""
    path = write(project, "rig", FLAP_ASM)
    shape, _, _ = builder.build(path)
    found = motion(shape)
    assert all("before it moves" not in f.message for f in found)


def test_without_the_wall_the_whole_range_is_clear(project):
    path = write(project, "rig", FLAP_ASM)
    shape, _, _ = builder.build(path, overrides={"wall": False})
    assert motion(shape) == []


def test_a_pose_already_inside_the_wall_is_its_own_finding(project):
    path = write(project, "rig", FLAP_ASM)
    shape, _, _ = builder.build(path, overrides={"open_deg": -30.0})
    found = motion(shape)
    assert len(found) == 1
    assert "before it moves" in found[0].message


def test_use_builds_a_sibling_part_and_the_scene_carries_it(project):
    write(project, "plate", PLATE)
    path = write(project, "carrier", USE_ASM)
    shape, _, _ = builder.build(path)
    scene = shape._nurb_scene
    assert [h.name for h in scene.hinges] == ["arm"]
    assert len(scene.statics) == 1
    # 0..90 with the base 5mm below the hinge: nothing in the way going up.
    assert motion(shape) == []


def test_a_hinged_solid_that_is_not_returned_is_an_error_not_a_silence(project):
    path = write(
        project,
        "broken",
        FLAP_ASM.replace("return slab, flap", "return (slab,)"),
    )
    with pytest.raises(Exception, match="not.*returned|returned.*not"):
        builder.build(path)


def test_printability_rules_stay_off_assemblies(project):
    """An assembled scene would fail overhang and min_wall for reasons that mean
    nothing: each part already answered those alone."""
    path = write(project, "rig", FLAP_ASM)
    shape, _, _ = builder.build(path)
    assert {f.rule for f in checks.run(shape)} <= {"motion", "not_printed"}


def test_an_assembly_says_when_a_part_it_prints_needs_support(project):
    """The assembly is what the person looks at, and its parts are what they print,
    so a wheel standing on its rim cannot hide behind a clean motion sweep. Said once
    per part, with no spot, since the part's own frame is not where it sits here."""
    write(project, "wheel", "from nurb import *\n\n@part\ndef wheel():\n    return Rot(0, 90, 0) * Cylinder(20, 10)\n")
    write(project, "block", "from nurb import *\n\n@part\ndef block():\n    return Box(10, 10, 10)\n")
    path = write(project, "caster", 'from nurb import *\n\n@assembly\ndef caster():\n    return [use("wheel"), Pos(0, 0, 30) * use("block"), Pos(0, 0, 60) * use("wheel")]\n')
    shape, _, _ = builder.build(path)
    found = checks.run(shape)
    assert sorted(f.rule for f in found) == ["orientation", "overhang", "stability"]
    assert all(f.said.startswith("wheel: ") and f.where is None for f in found)


def built_siblings(monkeypatch):
    """The names of the siblings that really build from here on."""
    seen, real = [], builder.build

    def spy(path, *args, **kwargs):
        seen.append(pathlib.Path(path).stem)
        return real(path, *args, **kwargs)

    monkeypatch.setattr(builder, "build", spy)
    return seen


def test_a_sibling_rebuilds_for_what_the_files_say_and_not_for_when(project, tmp_path, monkeypatch):
    """A build writes the folder out again every time, so a cache on file times never
    hits, and one that misses a file that feeds geometry serves the old solid in silence."""
    from nurb.assembly import _built

    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    shared = project / "system.py"
    shared.write_text("WIDE = 10.0\n")
    plate = "from system import WIDE\n" + PLATE.replace("width=10.0", "width=WIDE")
    write(project, "plate", plate)
    path = write(project, "carrier", USE_ASM)
    _built.clear()
    seen = built_siblings(monkeypatch)

    def rebuilds():
        seen.clear()
        shape = builder.build(path, overrides={"open_deg": 10.0})[0]
        return "plate" in seen, round(shape._nurb_scene.instances[0].solid.bounding_box().size.X, 3)

    assert rebuilds() == (True, 10.0)
    for name, text in (("system.py", shared.read_text()), ("parts/plate.py", plate), ("parts/carrier.py", USE_ASM)):
        (project / name).unlink()
        (project / name).write_text(text)
    assert rebuilds() == (False, 10.0)
    before = shared.stat().st_mtime_ns
    shared.write_text("WIDE = 12.0\n")
    # Windows can give two writes the same time when nothing happens between them, and these
    # are the same length. A person's save never comes that soon after a build has read the file.
    os.utime(shared, ns=(before + 10**9,) * 2)
    assert rebuilds() == (True, 12.0)
    # Going back to what it said before is that piece again, and never the newer one.
    shared.write_text("WIDE = 10.0\n")
    os.utime(shared, ns=(before + 2 * 10**9,) * 2)
    assert rebuilds() == (False, 10.0)
    shared.write_text("WIDE = 12.0\n")
    os.utime(shared, ns=(before + 3 * 10**9,) * 2)
    assert rebuilds() == (False, 12.0)
    hardware = tmp_path / "config" / "nurb" / "hardware.toml"
    hardware.parent.mkdir(parents=True)
    hardware.write_text("hardware = []\n")
    assert rebuilds() == (True, 12.0)
    assert rebuilds() == (False, 12.0)


def test_a_reused_sibling_follows_the_printer(project, tmp_path, monkeypatch):
    """A vent's web is as thin as the nozzle allows, and the nozzle can live in Settings
    or belong to the plate being laid out, neither of which is a file in the project."""
    from nurb.grille import PLATE_WALL

    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    write(project, "plate", "from nurb import *\n\n\n@part\ndef plate():\n    return Box(60, 60, 2) - grille(50, 50, 4)\n")
    path = write(project, "carrier", USE_ASM)

    def volume():
        return builder.build(path)[0]._nurb_scene.instances[0].solid.volume

    thin = volume()
    token = PLATE_WALL.set(3.0)
    try:
        thick = volume()
    finally:
        PLATE_WALL.reset(token)
    assert thick > thin and volume() == pytest.approx(thin)
    config = tmp_path / "config" / "nurb" / "config.toml"
    config.parent.mkdir(parents=True)
    config.write_text("min_wall = 3.0\n")
    assert volume() == pytest.approx(thick)


def test_a_reused_sibling_still_says_what_it_measured(project):
    """A fit that rests on a sibling's measurement goes stale by name, reused or not."""
    from nurb import measurements

    (project / "measurements.toml").write_text('[slot]\nvalue = 10.0\nunit = "mm"\nhow = "calipers"\n')
    write(project, "plate", PLATE.replace("Box(width, 10, 2)", 'Box(measured("slot"), 10, 2)'))
    path = write(project, "carrier", USE_ASM)
    for _ in range(2):
        used = set()
        token = measurements.READ.set(used)
        try:
            builder.build(path)
        finally:
            measurements.READ.reset(token)
        assert used == {"slot"}


def test_an_assembly_glb_keeps_each_piece_as_its_own_nodes(project):
    """The viewer opens a clicked piece and pulls pieces apart by these names."""
    import io

    import trimesh

    path = write(project, "rig", FLAP_ASM)
    shape, _, _ = builder.build(path)
    glb = builder.to_glb(shape)
    scene = trimesh.load(io.BytesIO(glb), file_type="glb")
    names = set(scene.geometry)
    # Neither solid came from use(), so each is a piece with no part to open.
    assert names == {"part@@0", "part@@1"}
    # A plain part stays one anonymous blob; nothing downstream should start
    # depending on node names existing for everything.
    write(project, "plate", PLATE)
    solid, _, _ = builder.build(project / "parts" / "plate.py")
    plain = trimesh.load(io.BytesIO(builder.to_glb(solid)), file_type="glb")
    assert len(plain.geometry) == 1


def test_solids_whose_boxes_are_apart_never_reach_a_kernel_boolean():
    """The AABB reject is what keeps a clean full-circle sweep affordable: most
    poses of a real rotor are nowhere near most of the scene (#127)."""
    from build123d import Box, Pos

    from nurb.assembly import _hits

    booleans = []

    class Spy:
        def __init__(self, solid):
            self._solid = solid

        def bounding_box(self):
            return self._solid.bounding_box()

        def __and__(self, other):
            booleans.append(other)
            return self._solid & other

    near, far = Pos(1, 0, 0) * Box(2, 2, 2), Pos(100, 0, 0) * Box(2, 2, 2)
    vol, where = _hits(Spy(Box(2, 2, 2)), [far, near])
    assert booleans == [near]  # far was rejected on boxes alone
    assert vol == pytest.approx(1 * 2 * 2, rel=1e-6)


def test_a_stop_that_turns_true_interrupts_the_sweep_between_poses(project):
    """A build aborts a sweep when a rebuild is queued, then drain retries
    it after the queued geometry lands (#127)."""
    from nurb.assembly import Interrupted

    path = write(project, "rig", FLAP_ASM)
    shape, _, _ = builder.build(path)
    with pytest.raises(Interrupted):
        checks.run(shape, stop=lambda: True)
    # A stop that stays false changes nothing.
    assert [f.rule for f in checks.run(shape, stop=lambda: False) if f.rule != "not_printed"] == ["motion"] * 2


THREADED_ASM = '''from nurb import *


@assembly
def pair(gap=0.0):
    # Two plates stood on edge and pushed into each other, the way a screw sits in its
    # nut: a fit check, nothing like how either one prints.
    a = Pos(0, 0, 10) * Rot(90, 0, 0) * use("plate")
    b = Pos(gap, 0, 10) * Rot(0, 90, 0) * use("plate", width=20.0)
    return a, b, obstacle(Pos(0, 0, -50) * Box(100, 100, 10), "the desk")
'''


def test_an_assembly_prints_as_its_parts_laid_flat_and_apart(project):
    write(project, "plate", PLATE)
    shape, _, _ = builder.build(write(project, "pair", THREADED_ASM))
    plate = builder.print_set(shape)
    # The desk is context, never printed; each plate keeps its own overrides.
    assert [s.label for s in plate] == ["plate", "plate"]
    sizes = sorted(round(s.bounding_box().size.X) for s in plate)
    assert sizes == [10, 20]
    boxes = [s.bounding_box() for s in plate]
    # Back in the orientation each was modelled to print in, sitting on the bed...
    assert all(round(b.min.Z, 6) == 0 and round(b.size.Z, 6) == 2 for b in boxes)
    # ...and side by side, where the assembly had them through each other.
    assert boxes[0].max.X < boxes[1].min.X or boxes[1].max.X < boxes[0].min.X


def test_an_assembly_prints_only_the_parts_it_returns(project):
    # A sibling placed as context and a copy built only to read its size are not the
    # assembly's parts, so neither reaches the plate.
    write(project, "hook", "from nurb import *\n\n@part\ndef hook(w=10.0):\n    return Box(w, 10, 10)\n")
    write(project, "wall", "from nurb import *\n\n@part\ndef wall(w=50.0):\n    return Box(w, 5, 40)\n")
    rig = write(
        project,
        "rig",
        "from nurb import *\n\n@assembly\ndef rig(gap=1.0):\n"
        "    w = obstacle(use(\"wall\"))\n"
        "    probe = use(\"hook\", w=99.0)  # read for its size, never placed\n"
        "    h = Pos(0, 5 + gap, 0) * use(\"hook\")\n"
        "    return w, h\n",
    )
    shape, _, _ = builder.build(rig)
    assert [s.label for s in builder.print_set(shape)] == ["hook"]


def test_one_use_placed_three_times_prints_three_times(project):
    # A shelf built once and placed in three bays is three shelves to print.
    write(project, "plate", PLATE)
    rack = write(
        project,
        "rack",
        "from nurb import *\n\n@assembly\ndef rack(gap=1.0):\n"
        "    shelf = use(\"plate\")\n"
        "    return [Pos(0, 0, z) * shelf for z in (0, 20, 40)]\n",
    )
    shape, _, _ = builder.build(rack)
    plate = builder.print_set(shape)
    assert [s.label for s in plate] == ["plate"] * 3
    xs = sorted(round(s.bounding_box().min.X, 3) for s in plate)
    assert len(set(xs)) == 3  # laid apart, not stacked on one spot


def test_a_part_prints_as_itself(project):
    shape, _, _ = builder.build(write(project, "plate", PLATE))
    assert builder.print_set(shape) == [shape]


def test_a_print_set_wraps_onto_a_new_row_at_the_bed_edge(project):
    write(project, "plate", PLATE)
    shape, _, _ = builder.build(write(project, "pair", THREADED_ASM))
    a, b = (s.bounding_box() for s in builder.print_set(shape, bed=(25, 25, 25)))
    assert a.max.Y < b.min.Y  # 10 + 5 gap + 20 is past 25, so the second starts a row


def test_a_print_set_deeper_than_the_bed_counts_what_hangs_off(project):
    write(project, "plate", PLATE)
    shape, _, _ = builder.build(write(project, "pair", THREADED_ASM))
    # Two rows of 10, 5 apart: 25 deep, so they fit 25 exactly and the second hangs off 20.
    assert builder.off_plate(builder.print_set(shape, bed=(25, 25, 25)), (25, 25, 25)) == 0
    assert builder.off_plate(builder.print_set(shape, bed=(25, 20, 25)), (25, 20, 25)) == 1


@pytest.mark.parametrize("fmt", ["3mf", "stl"])
def test_a_bare_export_says_when_parts_hang_off_the_plate(project, fmt):
    from nurb import engine_run

    write(project, "plate", PLATE)
    write(project, "pair", THREADED_ASM)
    (project / "printer.toml").write_text("bed = [25, 20, 25]\n")
    note = engine_run._export_in_process(project, "pair", fmt)["note"]
    assert "2 parts laid out to print, 1 is past the edge of the 25 x 20mm plate, so it needs a second plate" in note
    (project / "printer.toml").write_text("bed = [25, 25, 25]\n")
    assert "past the edge" not in engine_run._export_in_process(project, "pair", fmt)["note"]


def test_a_print_set_3mf_keeps_one_named_object_per_part(project, tmp_path):
    import re
    import zipfile

    write(project, "plate", PLATE)
    shape, _, _ = builder.build(write(project, "pair", THREADED_ASM))
    target = tmp_path / "pair.3mf"
    builder.write_3mf(builder.print_set(shape), target)
    model = zipfile.ZipFile(target).read("3D/3dmodel.model").decode()
    assert re.findall(r'<object [^>]*name="([^"]*)"', model) == ["plate", "plate"]
    assert model.count("<item ") == 2


def test_placed_parts_are_read_from_the_source():
    from nurb import shared

    source = 'def one(m):\n    return use("arm", mirror=m)\n\ndef f():\n    return one(0), one(1), use("knob-cap"), use(name)\n'
    assert shared.placed(source) == ("arm", "knob_cap")
    assert shared.placed("def broken(:") == ()
    # Nested assemblies resolve to the outermost one, and a loop does not hang.
    sources = {"vise": 'use("jaw_set")', "jaw_set": 'use("jaw")', "jaw": "", "a": 'use("b")', "b": 'use("a")'}
    owners = shared.owners(sources)
    assert owners["jaw_set"] == "vise" and owners["jaw"] == "vise"
    assert set(owners) == {"jaw_set", "jaw"}


COLORED = '''from nurb import *


@part
def drive(draft=False):
    body = add_color(Box(20, 20, 6), "#d8c8a0")
    return add_color(body, "#222222", Pos(0, 0, 3) * Box(6, 6, 2))
'''

COLORED_ASM = '''from nurb import *


@assembly
def stand(lift=0.0):
    plain = Pos(0, 40, 0) * use("plate")
    return Pos(5, 0, 10 + lift) * use("drive").rotate(Axis.Z, 30), plain
'''


def test_an_assembly_glb_names_only_the_parts_use_placed(project):
    """A label set by hand names no part, so a click on that piece opens nothing."""
    import io

    import trimesh

    write(project, "plate", PLATE)
    path = write(
        project,
        "shelf",
        '''from nurb import *


@assembly
def shelf():
    stand = Pos(0, 0, 10) * Box(10, 10, 10)
    stand.label = "stand"
    return Pos(0, 40, 0) * use("plate"), stand
''',
    )
    shape, _, _ = builder.build(path)
    scene = trimesh.load(io.BytesIO(builder.to_glb(shape)), file_type="glb")
    assert set(scene.geometry) == {"part@plate@0", "part@@1"}


def test_an_assembly_glb_keeps_the_colors_of_the_parts_it_moved(project):
    """A placed part is the same part somewhere else, so it shows in its own colors."""
    import io

    import trimesh

    write(project, "plate", PLATE)
    write(project, "drive", COLORED)
    path = write(project, "stand", COLORED_ASM)
    shape, _, _ = builder.build(path)
    scene = trimesh.load(io.BytesIO(builder.to_glb(shape)), file_type="glb")
    names = set(scene.geometry)
    assert names == {"color-d8c8a0-0@drive@0", "color-222222-0@drive@0", "part@plate@1"}
    # The colored bodies sit where the moved part sits, not where it was modelled.
    knob = scene.geometry["color-222222-0@drive@0"].bounds
    assert knob[0][2] == pytest.approx(12.0, abs=0.01)
    assert knob[1][2] == pytest.approx(14.0, abs=0.01)
    assert (knob[0][:2] + knob[1][:2]) / 2 == pytest.approx((5.0, 0.0), abs=0.01)


def poses(path, overrides=None):
    shape, _, _ = builder.build(path, overrides=overrides)
    checks.run(shape)
    return {t.get("param") for t in shape._nurb_scene.tracks}


def test_a_hinge_names_the_parameter_that_only_sets_its_angle(project):
    write(project, "plate", PLATE)
    path = write(project, "carrier", USE_ASM)
    assert poses(path) == {"open_deg"}
    # At the far end of the travel the only way left to try is back.
    assert poses(path, {"open_deg": 90.0}) == {"open_deg"}
    assert poses(write(project, "rig", FLAP_ASM)) == {"open_deg"}


def test_only_a_parameter_that_can_reach_the_angle_is_tried(project):
    """Each try runs the whole assembly again, which on a big one is seconds. A size that
    happens to say the same number as the angle is not worth one."""
    path = write(project, "carrier", '''from nurb import *

RUNS = []


@assembly
def carrier(turns=0, gap=0.0, slide=0.0, wide=True):
    RUNS.append((turns, gap, slide))
    steps = [turns * 10]
    if wide:
        steps.append(slide)
    where = {}
    where["deg"] = sum(steps)
    for i in (gap, 0.0):
        lift = i
    for i in (1,):
        flap = Pos(20, 0, 10 + lift) * Box(20, 10, 2)
        flap = hinge(flap, axis=Axis.Y, through=(0, 90), at=where["deg"] * i, name="flap", step=30)
    return Box(10, 10, 2), flap
''')
    shape, _, _ = builder.build(path)
    assert {"turns", "slide"} <= shape._nurb_scene.steers and "gap" not in shape._nurb_scene.steers
    runs = shape._nurb_scene.again.__closure__
    checks.run(shape)
    tried = next(c.cell_contents for c in runs if callable(c.cell_contents) and hasattr(c.cell_contents, "__globals__") and "RUNS" in c.cell_contents.__globals__).__globals__["RUNS"]
    assert all(gap == 0.0 for _, gap, _ in tried) and len(tried) > 1


@pytest.mark.parametrize("more", [
    "base = Pos(0, 0, -5) * Box(40, 40 + open_deg / 10, 2)",  # it is a size too
    "base = Pos(0, 0, -5 - open_deg / 10) * Box(40, 40, 2)",  # it moves something no hinge holds
])
def test_a_parameter_that_does_more_than_swing_stays_a_size(project, more):
    write(project, "plate", PLATE)
    path = write(project, "carrier", USE_ASM.replace("base = Pos(0, 0, -5) * Box(40, 40, 2)", more))
    assert poses(path) == {None}


def test_the_page_is_told_which_parameters_only_drive_a_motion(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    from nurb import db, engine_run, serve

    source = """from nurb import *


@assembly
def slide(at=0.0, gap={gap}):
    drive("at", through=(0, 20), step=5)
    return Box(10, 10, 10), Pos(12 + gap + at, 0, 0) * Box(10{grows}, 10, 10)
"""
    conn = db.connect()
    project_id = db.create_project(conn, "motions")
    for name, grows in (("slide", ""), ("grow", " + at / 10")):
        part_id = db.create_part(conn, project_id, name, source.replace("def slide", f"def {name}").format(gap=1.0, grows=grows))
        engine_run.run_build(conn, part_id)
        row = next(r for r in db.parts_of(conn, project_id) if r["id"] == part_id)
        said = {p["name"]: p.get("pose", False) for p in serve._part_entry(conn, project_id, row)["params"]}
        assert said == {"at": name == "slide", "gap": False}
    conn.close()


def test_the_oldest_assembly_keeps_the_parts_a_newer_one_places_too():
    """Their conversation is filed with them, and somebody may be in it."""
    from nurb import shared

    row = lambda name, source, at: {"name": name, "source": source, "kind": "part", "archived": 0, "created_at": at}
    whole = "@assembly\ndef {}():\n    return [use('leg')]\n"
    rows = [row("a_new_stand", whole.format("a_new_stand"), "3"), row("leg", "", "1"), row("stand", whole.format("stand"), "2")]
    assert shared.owners_of(rows) == {"leg": "stand"}
