"""bearing() and pin(): press-fit pockets and pin holes, the steel recorded, and the wall a bearing needs."""

import pathlib

from build123d import Align, Box, Cylinder, Pos, Rot, Vector
import pytest

from nurb import bearing, builder, pin
from nurb.bearings import wall_findings
from nurb.checks import run
from nurb.holes import HARDWARE, bill

PARTS = pathlib.Path(__file__).parents[1] / "examples" / "bearings" / "parts"
BASE = (Align.CENTER, Align.CENTER, Align.MIN)
TOP = Pos(0, 0, 10) * Rot(180, 0, 0)


def block(size=40, height=10):
    return Box(size, size, height, align=BASE)


def recorded(make):
    token = HARDWARE.set([])
    try:
        shape = make()
        return shape, list(HARDWARE.get())
    finally:
        HARDWARE.reset(token)


def test_a_608_pocket_is_a_tenth_over_the_race_and_the_shaft_hole_clears_the_inner_race():
    part = block() - bearing(TOP, "608", through=3)
    assert not part.is_inside(Vector(11.04, 0, 9))  # 22.1 across
    assert part.is_inside(Vector(11.1, 0, 9))
    assert not part.is_inside(Vector(0, 0, 2.9))  # 7.2 deep
    assert part.is_inside(Vector(9, 0, 2.5))  # the shoulder the outer race sits on
    assert not part.is_inside(Vector(7.4, 0, 0.5))  # relief 15 across, out the bottom
    from_bed = block() - bearing((0, 0, 0), "608", through=3)
    assert from_bed.is_inside(Vector(0, 9, 7.5))  # the first bridge layer runs across x only
    assert not from_bed.is_inside(Vector(9, 0, 7.5))
    with pytest.raises(ValueError, match="2mm or more"):
        bearing((0, 0, 0), "608", through=1)


def test_a_linear_bearing_is_snug_and_one_lying_down_gets_a_roof():
    part = block(60, 30) - bearing(Pos(-30, 0, 15) * Rot(0, 90, 0), "LM8UU")
    assert not part.is_inside(Vector(-20, 7.55, 15))  # 15.2 across
    assert part.is_inside(Vector(-20, 7.7, 15))
    assert part.is_inside(Vector(-20, 0, 15 + 7.6 + 0.2))  # 15.2 is under 16, so no roof


def test_a_sideways_pocket_past_16mm_gets_a_low_roof():
    # A 6001 is 28 across: the roof peaks 0.15r over the crown, not 0.41r.
    part = block(60, 40) - bearing(Pos(-30, 0, 20) * Rot(0, 90, 0), "6001")
    r = 28.1 / 2
    assert not part.is_inside(Vector(-27, 0, 20 + r * 1.1))
    assert part.is_inside(Vector(-27, 0, 20 + r * 1.2))
    assert part.is_inside(Vector(-5, 0, 15))  # 24.2 long


def test_sizes_are_read_off_the_box_and_unknown_ones_name_what_exists():
    _, placed = recorded(lambda: block() - bearing(TOP, "608-2RS") - bearing(Pos(15, 15, 0), "lm8uu"))
    assert [spec["size"] for spec, _ in placed] == ["608", "LM8UU"]
    with pytest.raises(ValueError, match="608"):
        bearing(TOP, "6082")


def test_a_press_pin_grips_and_a_moving_one_turns():
    part = block() - pin(Pos(-10, 0, 0), 3, 20, depth=8) - pin(Pos(10, 0, 0), 3, 20, fit="moving", depth=8)
    assert not part.is_inside(Vector(-10 + 1.54, 0, 4))  # 3.1 across
    assert part.is_inside(Vector(-10 + 1.6, 0, 4))
    assert not part.is_inside(Vector(10 + 1.64, 0, 4))  # 3.3 across
    assert part.is_inside(Vector(-10, 0, 8.2))  # blind, 8 deep


def test_the_list_names_bearings_pins_rods_and_a_screw_doing_a_pins_job():
    def make():
        part = block(80)
        part -= bearing(TOP, "608")
        part -= bearing(Pos(25, 25, 10) * Rot(180, 0, 0), "688")
        part -= pin(Pos(-25, 25, 0), 3, 20, depth=8)
        part -= pin(Pos(-25, -25, 0), 3, 20, fit="moving", depth=8, record=False)
        part -= pin(Pos(25, -25, 0), 8, 300, depth=6)
        part -= pin(Pos(-30, 0, 0), "M3", 25, fit="moving")
        return part

    _, placed = recorded(make)
    assert [(r["name"], r["count"]) for r in bill(placed)] == [
        ("M3 × 25 mm socket-head screw", 1),
        ("608 ball bearing (8 × 22 × 7 mm)", 1),
        ("688 ball bearing (8 × 16 × 5 mm)", 1),
        ("3 × 20 mm dowel pin", 1),
        ("8 mm smooth rod, 300 mm long", 1),
    ]
    with pytest.raises(ValueError, match="diameter in mm"):
        pin(TOP, "M7", 10)
    with pytest.raises(ValueError, match="moving"):
        pin(TOP, 3, 10, fit="loose")


def test_a_thin_ring_around_a_bearing_warns():
    shape, placed = recorded(lambda: Cylinder(12, 10, align=BASE) - bearing(TOP, "608"))
    (found,) = wall_findings(shape, placed)
    assert found.rule == "bearing_wall" and "26.1mm" in found.message


def test_a_bearing_with_two_millimetres_of_wall_is_quiet():
    shape, placed = recorded(lambda: Cylinder(13.2, 10, align=BASE) - bearing(TOP, "608"))
    assert wall_findings(shape, placed) == []


def test_a_bearing_lying_down_is_judged_on_its_wall_not_its_roof():
    at = Pos(-30, 0, 9.5) * Rot(0, 90, 0)
    shape, placed = recorded(lambda: Box(60, 21.5, 19, align=BASE) - bearing(at, "LM8UU"))  # 3mm each side
    assert wall_findings(shape, placed) == []
    shape, placed = recorded(lambda: Box(60, 17.5, 19, align=BASE) - bearing(at, "LM8UU"))  # 1mm each side
    assert [f.rule for f in wall_findings(shape, placed)] == ["bearing_wall"]


def test_a_bearing_and_a_pin_are_saved_by_their_numbers(tmp_path, monkeypatch):
    from nurb import workshop

    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path))
    workshop.save_hardware({"kind": "bearing", "size": "608zz"})
    saved = workshop.save_hardware({"kind": "pin", "size": "3", "length": 20})
    assert [(h["kind"], h["size"], h.get("length"), h["name"]) for h in saved] == [
        ("bearing", "608", None, "608 ball bearing (8 × 22 × 7 mm)"),
        ("pin", "3", 20.0, "3 × 20 mm dowel pin"),
    ]
    with pytest.raises(ValueError, match="diameter and length"):
        workshop.save_hardware({"kind": "pin", "size": "3"})


def test_the_bearing_block_holds_each_bearing_it_offers_and_checks_clean():
    for size in ("608", "625", "688", "6001"):
        shape, _, _ = builder.build(PARTS / "bearing_block.py", overrides={"bearing_size": size}, draft=True)
        found = run(shape)
        assert not [f for f in found if f.severity == "fail"], found
        assert not [f for f in found if f.rule == "bearing_wall"]
        rows = bill(builder.placed_hardware(shape))
        assert [r["kind"] for r in rows] == ["screw", "bearing"] and rows[1]["size"] == size
    for overrides, draft in (({"wall": 2.0}, True), ({"wall": 2.0}, False), (None, False)):
        shape = builder.build(PARTS / "bearing_block.py", overrides=overrides, draft=draft)[0]
        assert [f for f in run(shape) if f.rule == "bearing_wall"] == []


def test_the_pivot_arm_lists_its_axle_and_peg():
    for axle, name in (("Screw", "M4 × 20 mm socket-head screw"), ("Dowel pin", "4 × 20 mm dowel pin")):
        shape, _, _ = builder.build(PARTS / "pivot_arm.py", overrides={"axle": axle})
        names = [r["name"] for r in bill(builder.placed_hardware(shape))]
        assert name in names and "3 × 13 mm dowel pin" in names
        assert not [f for f in run(shape) if f.severity == "fail"]


def test_a_skinny_printed_pin_points_at_a_steel_one():
    peg = Box(30, 30, 3, align=BASE) + Pos(0, 0, 3) * Cylinder(1.5, 12, align=BASE)
    (found,) = [f for f in run(peg) if f.rule == "pin"]
    assert "pin(at, 3, length)" in found.message and "steel dowel pin" in found.message
