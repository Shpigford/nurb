"""Wall mounts: keyholes, wall screw holes, French cleats and adhesive strips, with their rules."""

import pathlib

from build123d import Align, Box, Pos, Rot, Vector
import pytest

from nurb import builder, french_cleat, keyhole, strip_pad, strip_recess, wall_screw_hole
from nurb.builder import Hardware
from nurb.checks import run
from nurb.holes import HARDWARE, bill

PARTS = pathlib.Path(__file__).parents[1] / "examples" / "wall" / "parts"


def plate(thickness=8.0):
    return Box(80, 80, thickness, align=(Align.CENTER, Align.CENTER, Align.MIN))


def recorded(make):
    """The shape `make` returns, carrying the hardware it recorded, the way a build does."""
    token = HARDWARE.set([])
    try:
        shape = make()
        shape._nurb_hardware = Hardware(HARDWARE.get())
    finally:
        HARDWARE.reset(token)
    return shape


def test_a_keyhole_takes_the_head_in_its_entry_and_holds_it_behind_a_lip():
    part = plate() - keyhole(Pos(0, 0, 0), "#8")
    assert not part.is_inside(Vector(0, 0, 1))  # the entry, 9.2 across
    assert not part.is_inside(Vector(0, 9, 1))  # the slot up to where the screw rests
    assert part.is_inside(Vector(3.5, 9, 1))  # the lip either side of the slot
    assert not part.is_inside(Vector(3.5, 9, 3))  # the channel the head slides in, behind the lip
    assert part.is_inside(Vector(0, 9, 7.5))  # and plastic in front of it
    assert len(part.solids()) == 1


def test_a_keyhole_that_thins_only_at_its_top_end_is_found():
    # Full thickness over the entry, a step down over the top of the channel.
    stepped = recorded(lambda: plate() - Pos(0, 12, 6.5) * Box(80, 40, 2, align=(Align.CENTER, Align.MIN, Align.MIN)) - keyhole(Pos(0, 0, 0)))
    assert [f.rule for f in run(stepped, only=["keyhole"])] == ["keyhole"]


def test_a_keyhole_in_too_thin_a_part_is_found_and_a_thick_enough_one_is_not():
    thin = recorded(lambda: plate(6.0) - keyhole(Pos(0, 0, 0)))
    (found,) = [f for f in run(thin) if f.rule == "keyhole"]
    assert "7.2mm" in found.message
    assert not [f for f in run(recorded(lambda: plate(7.5) - keyhole(Pos(0, 0, 0)))) if f.rule == "keyhole"]


def test_keyholes_list_their_screws_and_say_how_far_apart():
    token = HARDWARE.set([])
    try:
        plate() - keyhole(Pos(-25, 0, 0), "4mm") - keyhole(Pos(25, 0, 0), "#8")
        row, plugs = bill(HARDWARE.get())
    finally:
        HARDWARE.reset(token)
    assert row["name"] == "#8 × 1-1/2 in (4 × 40 mm) wall screw" and row["count"] == plugs["count"] == 2
    assert row["note"] == "Screw them into the wall 50 mm apart and leave the heads 2.5 mm out of the wall"


def test_a_wall_screw_hole_is_countersunk_flush_and_runs_through():
    tab = Box(20, 20, 5, align=(Align.CENTER, Align.CENTER, Align.MIN))
    tab -= wall_screw_hole(Pos(0, 0, 5) * Rot(180, 0, 0), "#8", depth=5)
    assert not tab.is_inside(Vector(4.0, 0, 4.9))  # the cone's mouth, 8.6 across
    assert tab.is_inside(Vector(4.2, 0, 1))
    assert not tab.is_inside(Vector(0, 0, 0.5))


def test_the_two_halves_of_a_cleat_wedge_together_on_their_bevels():
    wall, hung = french_cleat(120, "wall"), french_cleat(120, "part")
    # The part side dropped onto the wall side meets it face to face and goes no further.
    assert (Pos(0, 0, 16) * hung & wall).volume == pytest.approx(0, abs=1e-6)
    assert (Pos(0, 0, 15.5) * hung & wall).volume > 100
    # The wall side's high edge is away from the wall; the part side's low edge is at it.
    assert wall.is_inside(Vector(0, 7.5, 23)) and not wall.is_inside(Vector(0, 0.5, 23))
    assert hung.is_inside(Vector(0, 0.5, 1)) and not hung.is_inside(Vector(0, 7.5, 1))


def test_the_wall_side_of_a_cleat_records_its_screws():
    token = HARDWARE.set([])
    try:
        french_cleat(120, "wall", screws=3)
        french_cleat(120, "part")
        row, plugs = bill(HARDWARE.get())
    finally:
        HARDWARE.reset(token)
    assert (row["kind"], row["count"], row.get("note")) == ("wall_screw", 3, None)


def test_a_strip_recess_is_shallow_and_leaves_the_tab_free():
    part = plate() - strip_recess(Pos(0, -40, 0), "medium")
    assert not part.is_inside(Vector(0, -15, 0.3)) and part.is_inside(Vector(0, -15, 0.7))
    assert part.is_inside(Vector(0, 17, 0.3))  # 56mm of sticky strip, the tab below the edge
    with pytest.raises(ValueError, match="never touches the wall"):
        strip_recess(Pos(0, 0, 0), depth=2.0)


def test_a_strip_whose_tab_is_under_the_part_is_found_and_one_at_the_edge_is_not():
    edge = recorded(lambda: plate() - strip_recess(Pos(0, -40, 0)) + strip_pad(Pos(25, -40, 0), "small"))
    assert not [f for f in run(edge) if f.rule == "strip_tab"]
    inside = recorded(lambda: plate() - strip_recess(Pos(0, -20, 0)))
    assert [f.rule for f in run(inside, only=["strip_tab"])] == ["strip_tab"]


def test_strips_are_named_by_size_or_as_measured():
    token = HARDWARE.set([])
    try:
        strip_pad(Pos(0, 0, 0), "large")
        strip_recess(Pos(0, 0, 0), "18 x 60")
        rows = bill(HARDWARE.get())
    finally:
        HARDWARE.reset(token)
    assert [r["name"] for r in rows] == ["60 × 18 mm adhesive strip", "Large adhesive strip (Command size)"]


def test_sizes_are_refused_with_what_to_write():
    with pytest.raises(ValueError, match='"#8"'):
        keyhole((0, 0, 0), "M4")
    with pytest.raises(ValueError, match='"medium"'):
        strip_pad((0, 0, 0), "huge")
    with pytest.raises(ValueError, match='"part" or "wall"'):
        french_cleat(100, "floor")
    with pytest.raises(ValueError, match="room for 3 screws"):
        french_cleat(100, "wall", screws=3)


@pytest.mark.parametrize("mount", ["Keyholes", "Adhesive strips", "French cleat"])
def test_the_wall_plate_prints_clean_on_every_mount(mount):
    shape, _, _ = builder.build(PARTS / "wall_plate.py", overrides={"mount": mount})
    assert shape.bounding_box().min.Z == pytest.approx(0, abs=1e-6)
    assert [str(f) for f in run(shape)] == []


def test_the_wall_cleat_prints_clean_and_lists_its_screws():
    shape, _, _ = builder.build(PARTS / "wall_cleat.py")
    assert [str(f) for f in run(shape)] == []
    assert [r["name"] for r in bill(builder.placed_hardware(shape))] == ["#8 × 1-1/2 in (4 × 40 mm) wall screw", "Wall plug for a #8 (4 mm) screw"]


def test_a_wall_screw_has_a_length_and_its_plug_only_where_there_is_no_wood():
    """The list said "#8 (4 mm) wall screw", and somebody with a concrete wall came home from the shop without plugs."""
    row = lambda **how: [(r["name"], r["count"]) for r in bill(builder.placed_hardware(recorded(lambda: plate(8) - [wall_screw_hole(Pos(x, 0, 8) * Rot(180, 0, 0), depth=8, **how) for x in (-20, 20)])))]  # noqa: E731
    assert row() == [("#8 × 1-1/2 in (4 × 40 mm) wall screw", 2), ("Wall plug for a #8 (4 mm) screw", 2)]
    assert row(into="wood", length=20) == [("#8 × 3/4 in (4 × 20 mm) wall screw", 2)]
    with pytest.raises(ValueError, match="16mm or longer"):
        row(into="wood", length=10)


def test_a_screw_left_behind_by_its_moved_hole_is_said():
    """The hole is where it belongs, and the screw in the pictures and the steps isn't."""
    spots = [Pos(x, 20, 8) * Rot(180, 0, 0) for x in (-25, 25)]
    moved = recorded(lambda: plate() - [at * wall_screw_hole((0, 0, 0)) for at in spots])
    (found,) = run(moved, only=["hole_moved"])
    assert found.message.startswith("2 recorded fasteners sit") and "wall_screw_hole(Pos(x, y, z)" in found.message
    assert run(recorded(lambda: plate() - [wall_screw_hole(at) for at in spots]), only=["hole_moved"]) == []
    off = recorded(lambda: plate() - Pos(0, 20, 0) * wall_screw_hole(Pos(90, 0, 8) * Rot(180, 0, 0)))
    assert [f.rule for f in run(off, only=["hole_moved"])] == ["hole_moved"]


def test_a_cabinet_gets_no_plugs_by_a_guess():
    """Four screws up into a wooden cabinet were told to take wall plugs, by a design that never said what they go into."""
    from nurb import instructions

    screw = {"kind": "wall_screw", "seat": "countersink", "name": "#8 × 1-1/2 in (4 × 40 mm) wall screw", "length": 40.0, "depth": 10.0, "into": None}
    for over in (True, False):
        said = instructions._holes_for([screw, screw], over=over)
        assert "In wood, drill each one with a" in said and "In drywall, brick or concrete, drill for a wall plug" in said and ("shorter" in said) == over
    assert "In wood" not in instructions._holes_for([{**screw, "into": "wall"}]) and "plug" not in instructions._holes_for([{**screw, "into": "wood"}])


def test_two_keyholes_say_where_their_screws_go(tmp_path):
    from nurb import instructions

    (tmp_path / "hook.py").write_text('''from nurb import *

@part
def hook():
    body = Pos(0, 0, 6) * Box(120, 60, 12)
    for x in (-40, 40):
        body -= keyhole(Pos(x, 0, 0), into="wood")
    return body
''')
    plan = instructions.assembly_plan(builder.to_glb(builder.build(tmp_path / "hook.py")[0]), "Hook", str)
    (step,) = [one["text"] for one in plan if one["heading"].isdigit()]
    assert step.startswith("The heads sit 21 mm (0.8 in) below its top edge. Mark the 2 spots, 80 mm (3.1 in) apart and level with each other.")


def test_keyholes_at_different_heights_are_not_called_level(tmp_path):
    """Seven planters in a honeycomb said to put their screws in one row."""
    from nurb import instructions

    (tmp_path / "wall.py").write_text('''from nurb import *

@part
def wall():
    body = Pos(0, 0, 6) * Box(160, 160, 12)
    for x, y in ((-50, 0), (0, -40), (50, 30)):
        body -= keyhole(Pos(x, y, 0), into="wood")
    return body
''')
    plan = instructions.assembly_plan(builder.to_glb(builder.build(tmp_path / "wall.py")[0]), "Wall", str)
    (step,) = [one["text"] for one in plan if one["heading"].isdigit()]
    assert "level with" not in step and step.startswith("The highest head sits ")
    assert "Begin with the lowest one. Seen from the front, the others are, from left to right: 50 mm (2.0 in) to the left and 40 mm (1.6 in) up; 50 mm (2.0 in) to the right and 70 mm (2.8 in) up." in step
