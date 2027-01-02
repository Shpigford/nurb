"""Snap fits: sized from the strain rule, judged in the project's material, and refused or flagged where they break."""

import math
import pathlib

import numpy as np
import pytest
from build123d import Align, Box, Cylinder, Plane, Pos

from nurb import builder, checks, snap_arm, snap_ring
from nurb.registry import Rejected
from nurb.snaps import LEAD, SNAPS, _back, _bent, _judged, rows, said, strain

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


def test_the_strain_is_the_beam_sum_to_the_middle_of_the_hooks_top():
    """Held against a sum over thin slices of the same arm, and an even one against the textbook."""
    run = 1.35 / math.tan(math.radians(LEAD))
    reach = 24 - run - 0.25
    x = (np.arange(20000) + 0.5) * reach / 20000
    thick = 2 * (1 - x / 48)
    bend = (reach - x) / thick**3
    give = 1.35 / (np.sum(bend * (reach - x)) * reach / 20000)
    took, turn = _bent(24, 2, 1.35, True)
    assert took == pytest.approx(np.max(bend * thick / 2) * give, rel=1e-3)
    assert turn == pytest.approx(math.degrees(np.sum(bend) * reach / 20000 * give), rel=1e-3)
    assert _bent(24, 2, 1.35, False) == pytest.approx((1.5 * 1.35 * 2 / reach**2, math.degrees(1.5 * 1.35 / reach)))


def _pushes(length, thickness, depth, slope, friction, way):
    """The force along the way, without the plastic's stiffness, with the edge at the crest of a hook. way 1 closes, -1 opens.
    The edge pushes across the arm and along it, and the pull along it bends the arm too, at its distance from the arm's middle."""
    reach = length - depth / math.tan(math.radians(LEAD)) - 0.25
    x = (np.arange(300) + 0.5) * reach / 300
    thick = thickness * (1 - x / (2 * length))
    bend, step = (reach - x) / thick**3, reach / 300
    bend *= depth / (np.sum(bend * (reach - x)) * step)
    for _ in range(12):
        turn = np.cumsum(bend) * step
        along = math.tan(math.radians(slope) + way * turn[-1] + math.atan(friction))
        moment = (reach - x) - way * along * (thick / 2 + np.cumsum(turn) * step)
        across = depth / (np.sum(moment / thick**3 * (reach - x)) * step)
        bend = across * moment / thick**3
    return across * along


@pytest.mark.parametrize("length, thickness", [(16, 1.5), (20, 2), (24, 2), (30, 2), (40, 2), (60, 3)])
@pytest.mark.parametrize("friction", [0.10, 0.38])
def test_a_clip_that_pulls_open_holds_harder_than_it_closes(recorded, length, thickness, friction):
    snap_arm(length, thickness, opens="pull")
    depth = recorded[-1][0]["depth"]
    back = _back(_bent(length, thickness, depth, True)[1])
    closes = _pushes(length, thickness, depth, LEAD, friction, 1)
    assert 1.25 < _pushes(length, thickness, depth, back, friction, -1) / closes < 1.7
    # What a back like the front did, which is what `release=True` still draws.
    assert _pushes(length, thickness, depth, LEAD, friction, -1) / closes < 0.75


@pytest.mark.parametrize("material, opens, limit", [("pla", "never", 0.01), ("pla", "press", 0.006), ("pla", "pull", 0.006), ("petg", "press", 0.015)])
@pytest.mark.parametrize("taper", [True, False])
def test_the_depth_left_out_is_the_deepest_for_how_it_opens(recorded, material, opens, limit, taper):
    for length, thickness in ((20, 2.0), (24, 2.0), (30, 3.0)):
        arm, catch = snap_arm(length, thickness, material=material, opens=opens, taper=taper)
        spec = recorded[-1][0]
        assert 0.85 * limit < strain(spec) <= limit
        assert (spec["often"], spec["release"]) == (opens != "never", opens == "pull")
        assert arm.is_valid and len(arm.solids()) == 1
        hook = arm & Pos(length / 2, thickness, -5) * Box(60, 20, 20, align=Align.MIN)
        assert (hook & catch).volume == pytest.approx(hook.volume, rel=1e-3)


def test_a_hook_that_turns_too_far_to_hold_is_refused_for_a_pull(recorded):
    with pytest.raises(Rejected, match="press") as refused:
        snap_arm(30, 1, depth=5, material="petg", opens="pull")
    assert refused.value.param == "depth"
    deepest = float(str(refused.value).split("make it ")[1].split("mm")[0])
    snap_arm(30, 1, depth=deepest, material="petg", opens="pull")
    snap_arm(30, 1, depth=5, material="petg", opens="press")


def test_an_arm_says_how_it_opens_in_one_way(recorded):
    with pytest.raises(ValueError, match="pull"):
        snap_arm(30, opens="often")
    with pytest.raises(ValueError, match="Leave often"):
        snap_arm(30, opens="pull", release=True)


@pytest.mark.parametrize(
    "said_so, depth, volume",
    [(dict(depth=4.0), 4.0, 385.714), (dict(often=True), 2.9, 342.975), (dict(often=True, release=True), 2.9, 386.675), (dict(depth=2.0, taper=False, release=True), 2.0, 422.144)],
)
def test_an_arm_from_before_1_62_is_drawn_and_judged_as_it_was(recorded, said_so, depth, volume):
    """Somebody may have printed one half of it. The numbers are 1.61's own."""
    part, _ = clip(**said_so)
    arm, _ = snap_arm(30, **said_so)
    assert recorded[-1][0]["depth"] == pytest.approx(depth)
    assert arm.volume == pytest.approx(volume, abs=0.001)
    assert found(part) == []


def test_the_agent_hears_what_an_old_arm_really_strains_and_the_person_does_not(recorded):
    part, _ = clip()
    [line] = said(part, "pla")
    assert "2.37%" in line and "1.00%" in line and "opens=" in line
    SNAPS.get().clear()
    part, _ = clip(opens="never")
    assert said(part, "pla") == []


@pytest.mark.parametrize("material, often, limit", [("pla", False, 0.01), ("pla", True, 0.006), ("petg", False, 0.025)])
@pytest.mark.parametrize("taper", [True, False])
def test_the_depth_left_out_is_the_deepest_the_strain_allows(recorded, material, often, limit, taper):
    snap_arm(60, thickness=6.0, material=material, often=often, taper=taper)
    spec = recorded[-1][0]
    assert limit - 0.0005 < _judged(spec) <= limit
    snap_ring(60, material=material, often=often)
    assert limit - 0.001 < strain(recorded[-1][0]) <= limit


def test_a_hook_too_long_for_its_arm_is_held_to_the_half_it_may_take(recorded):
    arm, _ = snap_arm(30, material="petg")
    assert recorded[-1][0]["depth"] < 30 * 0.025 * 1.09 * 30 / 2
    assert len(arm.solids()) == 1


def test_a_tapered_arm_takes_the_same_catch_for_less_strain(recorded):
    snap_arm(30, depth=2.0)
    snap_arm(30, depth=2.0, taper=False)
    tapered, straight = (_judged(spec) for spec, _ in recorded)
    assert tapered == pytest.approx(straight * 0.67 / 1.09)


def test_the_arm_is_one_piece_and_its_hook_sits_inside_the_catch_with_room(recorded):
    arm, catch = snap_arm(30, release=True)
    assert len(arm.solids()) == 1 and arm.is_valid
    # What stands proud of the arm's 2mm front face.
    hook = arm & Pos(10, 2, -5) * Box(30, 20, 20, align=(Align.MIN, Align.MIN, Align.MIN))
    assert (hook & catch).volume == pytest.approx(hook.volume, rel=1e-3)
    # The window's ledge stands clear of the hook's back face in the engaged position.
    assert catch.bounding_box().min.X < hook.bounding_box().min.X - 0.49


def test_an_old_clip_that_will_hardly_hold_says_so_to_a_person(recorded):
    """More than twice what the plastic takes once. Below that only the agent hears of it, and of a plastic nurb doesn't know too."""
    part, _ = clip()  # 2.37 % in PLA
    [cracks] = found(part)
    assert (cracks.rule, cracks.severity) == ("snap_cracks", checks.WARN)
    assert cracks.said == "This clip will probably crack when it bends. Ask for a longer or thinner one."
    assert "2.37%" in cracks.message and "opens=" in cracks.message
    assert found(part, material="petg") == [] and found(part, material="tpu") == []
    [row] = rows(part, "pla")
    assert row["strain"] == pytest.approx(0.0237, abs=1e-4) and row["old"]


def test_an_arm_within_its_limit_is_clean_and_one_past_it_fails(recorded):
    part, _ = clip(opens="never")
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
    part, _ = clip(material="petg", opens="never")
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
        "    arm, _ = snap_arm(30, opens=\"never\")\n"
        "    return Rot(0, -90, 0) * (Box(10, 20, 6, align=(Align.MAX, Align.CENTER, Align.MIN)) + arm)\n"
    )
    result = engine_run._build_in_process(tmp_path, "upright")
    # Turned twice it would lie flat again and pass.
    assert [f["rule"] for f in result["findings"] if f["rule"].startswith("snap")] == ["snap_layers"]
