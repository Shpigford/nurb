"""oring_groove(): grooves cut to the gland tables, the ring picked and recorded, and the rule
on how a groove prints."""

import pathlib

from build123d import Align, Axis, Box, Cylinder, Pos, Rot, Vector
import pytest

from nurb import builder, oring_groove
from nurb.checks import run
from nurb.holes import HARDWARE, bill
from nurb.orings import AS568, gland, normal, parse, pick

PARTS = pathlib.Path(__file__).parents[1] / "examples" / "seals" / "parts"
SEATED = (Align.CENTER, Align.CENTER, Align.MIN)


def recorded(make):
    token = HARDWARE.set([])
    try:
        shape = make()
        placed = list(HARDWARE.get())
    finally:
        HARDWARE.reset(token)
    # What builder.build does with the record, so the checks can read it.
    shape._nurb_hardware = builder.Hardware(placed)
    return shape, placed


def test_the_table_is_the_standard_in_millimetres():
    assert AS568["030"] == (41.0, 1.78)
    assert AS568["133"] == (45.69, 2.62)
    assert AS568["229"] == (59.92, 3.53)
    assert AS568["395"] == (658.88, 5.33)
    assert gland(2.62, "face") == (1.96, 3.53)
    assert gland(2.62, "piston") == (2.08, 3.62)


def test_sizes_are_written_one_way_and_refused_with_what_to_write():
    assert normal("as568-030") == normal("030") == normal("-030") == "AS568-030"
    assert normal("20 x 2 mm") == normal("20×2") == "20x2"
    assert parse("20x2") == (None, 20.0, 2.0)
    with pytest.raises(ValueError, match='"AS568-030"'):
        normal("M3")


def test_a_face_groove_has_the_tables_depth_and_width_and_opens_on_the_face():
    plate = Cylinder(35, 6, align=SEATED)
    shape, placed = recorded(lambda: plate - oring_groove(Pos(0, 0, 6) * Rot(180, 0, 0), 40))
    spec = placed[0][0]
    assert spec["size"] == "AS568-129"  # 39.34 inside, stretched 1.7% onto the 40mm wall
    assert not shape.is_inside(Vector(21, 0, 5.9))  # open at the face
    assert not shape.is_inside(Vector(21, 0, 4.1))  # 1.96 deep
    assert shape.is_inside(Vector(21, 0, 3.9))
    assert shape.is_inside(Vector(19.9, 0, 5))  # the inside wall at 40
    assert not shape.is_inside(Vector(23.4, 0, 5))  # 3.53 wide
    assert shape.is_inside(Vector(23.6, 0, 5))


def test_a_piston_groove_is_cut_around_the_plug_with_a_sloped_roof():
    plug = Cylinder(24.8, 10, align=SEATED)
    shape, placed = recorded(lambda: plug - oring_groove(Pos(0, 0, 5), 50, seal="piston"))
    # Floor at 50 - 2 * 2.08, 3.62 wide at the floor, centred on z=5.
    assert shape.is_inside(Vector(22.85, 0, 5))
    assert not shape.is_inside(Vector(22.98, 0, 5))
    assert shape.is_inside(Vector(23.5, 0, 3.1))  # the lower wall is square
    assert not shape.is_inside(Vector(23.5, 0, 7.2))  # the upper wall slopes out and up
    assert shape.is_inside(Vector(23.0, 0, 7.3))
    assert placed[0][0]["size"] == "AS568-133"
    assert not [f for f in run(shape) if f.rule in ("overhang", "oring")]


def test_a_bore_groove_is_cut_into_the_wall():
    tube = Cylinder(30, 10, align=SEATED) - Cylinder(20.2, 10, align=SEATED)
    shape, placed = recorded(lambda: tube - oring_groove(Pos(0, 0, 5), 40, seal="bore"))
    spec = placed[0][0]
    assert spec["floor"] == pytest.approx(40 + 2 * spec["depth"])
    assert not shape.is_inside(Vector(spec["floor"] / 2 - 0.05, 0, 5))
    assert shape.is_inside(Vector(spec["floor"] / 2 + 0.05, 0, 5))
    assert not [f for f in run(shape) if f.rule == "overhang"]


def test_a_ring_that_does_not_fit_is_refused_with_one_that_does():
    with pytest.raises(ValueError, match="AS568-129 fits"):
        oring_groove((0, 0, 0), 40, size="AS568-125")
    with pytest.raises(ValueError, match="19.1mm"):
        pick("face", 20)
    with pytest.raises(ValueError, match="no seal"):
        oring_groove((0, 0, 0), 40, seal="gasket")


def test_a_metric_ring_takes_the_tables_proportions():
    _, placed = recorded(lambda: Cylinder(35, 6, align=SEATED) - oring_groove(Pos(0, 0, 6) * Rot(180, 0, 0), 30.5, size="30x3"))
    spec = placed[0][0]
    assert spec["size"] == "30x3"
    assert spec["depth"] == pytest.approx(2.24, abs=0.01)  # three quarters of the cord, as the face rows are
    rows = bill(placed)
    assert [(r["name"], r["count"]) for r in rows] == [("30 × 3 mm O-ring", 1)]


def test_the_list_names_the_ring_after_the_screws():
    shape, _, _ = builder.build(PARTS / "sealed_cap.py")
    rows = bill(builder.placed_hardware(shape))
    assert [(r["kind"], r["name"], r["count"]) for r in rows] == [
        ("screw", "M3 × 10 mm socket-head screw", 4),
        ("oring", "AS568-129 O-ring, 39.34 × 2.62 mm", 1),
    ]


@pytest.mark.parametrize("name", ["canister", "canister_lid", "sealed_cap"])
def test_the_examples_print_clean(name):
    shape, _, _ = builder.build(PARTS / f"{name}.py")
    assert run(shape) == []


def test_a_groove_on_its_side_warns_that_layers_cross_the_seal():
    plug = Cylinder(24.8, 10, align=SEATED)
    shape, _ = recorded(lambda: plug - oring_groove(Pos(0, 0, 5), 50, seal="piston"))
    turned = shape.rotate(Axis.X, 90)
    said = [f for f in run(turned) if f.rule == "oring"]
    assert len(said) == 1 and "layer lines cross the seal" in said[0].message


def test_a_face_groove_opening_down_warns_that_its_floor_is_bridged():
    plate = Cylinder(35, 6, align=SEATED)
    shape, _ = recorded(lambda: plate - oring_groove(Pos(0, 0, 0), 40))
    said = [f for f in run(shape) if f.rule == "oring"]
    assert len(said) == 1 and "bridged on air" in said[0].message


def test_a_thin_cord_warns_and_a_thick_one_does_not():
    plate = Box(60, 60, 6, align=SEATED)
    thin, _ = recorded(lambda: plate - oring_groove(Pos(0, 0, 6) * Rot(180, 0, 0), 41.5, size="AS568-030"))
    thick, _ = recorded(lambda: plate - oring_groove(Pos(0, 0, 6) * Rot(180, 0, 0), 40))
    assert ["1.78mm cord" in f.message for f in run(thin) if f.rule == "oring"] == [True]
    assert [f for f in run(thick) if f.rule == "oring"] == []


def test_a_saved_ring_that_fits_is_used_before_one_to_buy():
    from nurb import workshop

    (saved,) = workshop.save_hardware({"kind": "oring", "size": "39 x 2.5"})
    assert saved["name"] == "39 × 2.5 mm O-ring"
    _, placed = recorded(lambda: Cylinder(35, 6, align=SEATED) - oring_groove(Pos(0, 0, 6) * Rot(180, 0, 0), 40))
    assert placed[0][0]["size"] == "39x2.5"
    # One that does not fit this diameter leaves the pick to the table.
    _, placed = recorded(lambda: Cylinder(35, 6, align=SEATED) - oring_groove(Pos(0, 0, 6) * Rot(180, 0, 0), 30.5))
    assert placed[0][0]["size"].startswith("AS568-")
    with pytest.raises(ValueError, match="O-ring size"):
        workshop.save_hardware({"kind": "oring", "size": "M3"})


def test_the_guide_prints_the_same_table():
    from importlib.resources import files

    from nurb.orings import GLANDS

    text = files("nurb").joinpath("topics").joinpath("o-rings.md").read_text(encoding="utf-8")
    for cord, rows in GLANDS.items():
        (fd, fw), (rd, rw) = rows["face"], rows["radial"]
        face, radial = (f"{round((cord - depth) / cord * 100)}%" for depth in (fd, rd))
        line = f"| {cord:g} | {fd:.2f} | {fw:.2f} | {face} | {rd:.2f} | {rw:.2f} | {radial} |"
        assert line in text, line


def test_a_radial_groove_stops_just_past_the_seal_so_a_flange_beside_it_is_untouched():
    cutter = oring_groove(Pos(0, 0, 5), 50, seal="piston")
    box = cutter.bounding_box()
    assert box.max.X < 25 + 0.6  # half a millimetre past the bore
    assert box.max.Z < 5 + 3.62 / 2 + 2.08 + 0.5 + 0.01


def test_an_unreadable_hardware_file_leaves_the_pick_to_the_table(tmp_path, monkeypatch):
    from nurb import checks

    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path))
    (tmp_path / "nurb").mkdir()
    (tmp_path / "nurb" / "hardware.toml").write_text("hardware = [{kind =")
    assert checks.global_file().parent == tmp_path / "nurb"
    _, placed = recorded(lambda: Cylinder(35, 6, align=SEATED) - oring_groove(Pos(0, 0, 6) * Rot(180, 0, 0), 40))
    assert placed[0][0]["size"] == "AS568-129"


def test_when_no_cord_fits_the_refusal_names_none():
    with pytest.raises(ValueError, match=r"no AS568 O-ring fits a bore seal at 16mm"):
        pick("bore", 16.0)
