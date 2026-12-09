"""Snap fits: sized from the strain rule, judged in the project's material, and refused or flagged where they break."""

import pathlib

import pytest
from build123d import Align, Box, Cylinder, Plane, Pos

from nurb import builder, checks, snap_arm, snap_ring
from nurb.registry import Rejected
from nurb.snaps import SNAPS, rows, strain

PARTS = pathlib.Path(__file__).parents[1] / "examples" / "snaps" / "parts"
BASE = (Align.MAX, Align.CENTER, Align.MIN)


@pytest.fixture
def recorded():
    """The snaps made in the test, as a build collects them."""
    token = SNAPS.set([])
    yield SNAPS.get()
    SNAPS.reset(token)


def clip(at=Plane.XY, **kwargs):
    """A block with one arm growing off its face at x=0, carrying what a build would."""
    arm, catch = snap_arm(30, at=at, **kwargs)
    part = Box(10, 20, 6, align=BASE) + arm
    part._nurb_snaps = list(SNAPS.get())
    return part, catch


def found(part, material=None, rule=None):
    return [f for f in checks.run(part, checks.Context(material=material)) if rule is None or f.rule == rule]


@pytest.mark.parametrize("material, often, limit", [("pla", False, 0.01), ("pla", True, 0.006), ("petg", False, 0.025)])
@pytest.mark.parametrize("taper", [True, False])
def test_the_depth_left_out_is_the_deepest_the_strain_allows(recorded, material, often, limit, taper):
    snap_arm(60, thickness=6.0, material=material, often=often, taper=taper)
    spec = recorded[-1][0]
    assert limit - 0.0005 < strain(spec) <= limit
    snap_ring(60, material=material, often=often)
    assert limit - 0.001 < strain(recorded[-1][0]) <= limit


def test_a_hook_too_long_for_its_arm_is_held_to_the_half_it_may_take(recorded):
    arm, _ = snap_arm(30, material="petg")
    assert recorded[-1][0]["depth"] < 30 * 0.025 * 1.09 * 30 / 2
    assert len(arm.solids()) == 1


def test_a_tapered_arm_takes_the_same_catch_for_less_strain(recorded):
    snap_arm(30, depth=2.0)
    snap_arm(30, depth=2.0, taper=False)
    tapered, straight = (strain(spec) for spec, _ in recorded)
    assert tapered == pytest.approx(straight * 0.67 / 1.09)


def test_the_arm_is_one_piece_and_its_hook_sits_inside_the_catch_with_room(recorded):
    arm, catch = snap_arm(30, release=True)
    assert len(arm.solids()) == 1 and arm.is_valid
    # What stands proud of the arm's 2mm front face.
    hook = arm & Pos(10, 2, -5) * Box(30, 20, 20, align=(Align.MIN, Align.MIN, Align.MIN))
    assert (hook & catch).volume == pytest.approx(hook.volume, rel=1e-3)
    # The window's ledge stands clear of the hook's back face in the engaged position.
    assert catch.bounding_box().min.X < hook.bounding_box().min.X - 0.49


def test_an_arm_within_its_limit_is_clean_and_one_past_it_fails(recorded):
    part, _ = clip()
    assert found(part) == []
    SNAPS.get().clear()
    part, _ = clip(depth=6.0)
    [over] = found(part, rule="snap_strain")
    assert over.severity == checks.FAIL
    assert "4.9mm deep" in over.message


def test_a_catch_that_opens_often_warns_between_its_limit_and_the_one_time_limit(recorded):
    part, _ = clip(depth=4.0, often=True)
    [over] = found(part, rule="snap_strain")
    assert over.severity == checks.WARN


def test_the_strain_is_judged_in_the_project_material_not_the_one_asked_for(recorded):
    part, _ = clip(material="petg")
    assert found(part, material="petg") == []
    assert [f.severity for f in found(part, material="pla", rule="snap_strain")] == [checks.FAIL]


def test_an_arm_standing_up_bends_across_its_layers(recorded):
    lying, _ = clip()
    assert found(lying, rule="snap_layers") == []
    SNAPS.get().clear()
    # On its side, bending up and down: the strands still run along the arm.
    flat, _ = clip(at=Plane.XZ)
    assert found(flat, rule="snap_layers") == []
    SNAPS.get().clear()
    standing = Plane((0, 0, 6), x_dir=(0, 0, 1), z_dir=(0, 1, 0))
    arm, _ = snap_arm(30, at=standing)
    part = Box(20, 20, 6, align=(Align.CENTER, Align.CENTER, Align.MIN)) + arm
    part._nurb_snaps = list(SNAPS.get())
    [peels] = found(part, rule="snap_layers")
    assert peels.value == pytest.approx(90.0)


def test_a_ring_lying_on_its_side_bends_across_its_layers(recorded):
    def jar(at):
        bead, _ = snap_ring(40, at=at)
        part = at * Cylinder(20, 10, align=(Align.CENTER, Align.CENTER, Align.MIN)) + bead
        part._nurb_snaps = list(SNAPS.get())
        SNAPS.get().clear()
        return part

    assert found(jar(Plane.XY), rule="snap_layers") == []
    assert len(found(jar(Plane((0, 0, 20), z_dir=(1, 0, 0))), rule="snap_layers")) == 1


def test_a_ring_too_proud_for_its_diameter_fails(recorded):
    bead, _ = snap_ring(60, depth=1.2)
    part = Cylinder(30, 10, align=(Align.CENTER, Align.CENTER, Align.MIN)) + bead
    part._nurb_snaps = list(SNAPS.get())
    [over] = found(part, rule="snap_strain")
    assert "fingers" in over.message


@pytest.mark.parametrize(
    "kwargs, param",
    [
        (dict(length=30, width=4.0), "width"),
        (dict(length=15, thickness=2.0), "length"),
        (dict(length=20, depth=6.0), "length"),
    ],
)
def test_it_refuses_an_arm_that_cannot_work(recorded, kwargs, param):
    with pytest.raises(Rejected) as refused:
        snap_arm(**kwargs)
    assert refused.value.param == param


def test_the_examples_print_clean_and_the_catch_only_parts_carry_no_snaps():
    carried = {}
    for path in sorted(PARTS.glob("*.py")):
        shape, _, _ = builder.build(path)
        assert len(shape.solids()) == 1, path.stem
        assert checks.run(shape) == [], path.stem
        carried[path.stem] = len(getattr(shape, "_nurb_snaps", None) or [])
    assert carried == {"buckle_socket": 0, "buckle_tongue": 2, "jar": 1, "jar_lid": 0}


def test_the_rail_rows_say_how_hard_each_snap_works():
    shape, _, _ = builder.build(PARTS / "buckle_tongue.py")
    [first, _] = rows(shape, "pla")
    assert first["kind"] == "arm" and first["often"] and not first["release"]
    assert first["strain"] <= first["limit"] == 0.006
    [unknown, _] = rows(shape, "tpu")
    assert unknown["stand_in"] and unknown["material"] == "TPU"



def test_a_part_cut_for_the_bed_still_judges_its_snaps(tmp_path):
    """The engine's own path: a part over the bed is cut, and its over-strained arm still fails."""
    from nurb import engine_run

    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "long_clip.py").write_text(
        "from nurb import *\n\n\n@part\ndef long_clip():\n"
        "    arm, _ = snap_arm(60, 3.0, depth=16.0, taper=False)\n"
        "    return split_for_bed(Box(400, 20, 6, align=(Align.MAX, Align.CENTER, Align.MIN)) + arm)\n"
    )
    result = engine_run._build_in_process(tmp_path, "long_clip")
    assert result["stats"].get("pieces", 0) >= 2
    assert [f["rule"] for f in result["findings"] if f["rule"].startswith("snap")] == ["snap_strain"]
    assert result["stats"]["snaps"][0]["strain"] > result["stats"]["snaps"][0]["limit"]


def test_a_catch_only_call_records_nothing(recorded):
    snap_arm(30, on_this_part=False)
    snap_ring(60, on_this_part=False)
    assert recorded == []


def test_a_part_that_turns_itself_is_judged_once_turned(tmp_path):
    """The engine applies the part's own move to its snaps exactly once."""
    from nurb import engine_run

    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "upright.py").write_text(
        "from nurb import *\n\n\n@part\ndef upright():\n"
        "    arm, _ = snap_arm(30)\n"
        "    return Rot(0, -90, 0) * (Box(10, 20, 6, align=(Align.MAX, Align.CENTER, Align.MIN)) + arm)\n"
    )
    result = engine_run._build_in_process(tmp_path, "upright")
    # Turned twice it would lie flat again and pass.
    assert [f["rule"] for f in result["findings"] if f["rule"].startswith("snap")] == ["snap_layers"]
