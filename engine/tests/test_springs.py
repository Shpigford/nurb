"""Springs: laid out from their travel, one piece once joined, judged in the project's material."""

import math
import pathlib

import pytest
from build123d import Align, Box, Cylinder, Plane, Pos

from nurb import builder, centering_spring, checks, leaf_spring, serpentine_spring, spiral_spring
from nurb.registry import Rejected
from nurb.springs import GAP, SPRINGS, rows

PARTS = pathlib.Path(__file__).parents[1] / "examples" / "springs" / "parts"
BASE = (Align.CENTER, Align.CENTER, Align.MIN)


@pytest.fixture
def recorded():
    """The springs made in the test, as a build collects them."""
    token = SPRINGS.set([])
    yield SPRINGS.get()
    SPRINGS.reset(token)


def carried(part):
    part._nurb_springs = list(SPRINGS.get())
    SPRINGS.get().clear()
    return part


def found(part, material=None, rule=None):
    return [f for f in checks.run(part, checks.Context(material=material)) if rule is None or f.rule == rule]


def spun(make, *args, **kwargs):
    """A spiral or centering spring with its hub and ring, as a part uses it."""
    outer, inner = args[0], args[1]
    ring = Cylinder(outer / 2 + 3, 5, align=BASE) - Cylinder(outer / 2, 5, align=BASE)
    return Cylinder(inner / 2, 5, align=BASE) + ring + make(*args, **kwargs)


def test_a_serpentine_joins_the_two_bodies_at_its_ends_and_nothing_else(recorded):
    spring = serpentine_spring(30, 16, 4)
    assert len(spring.solids()) == 1 and spring.is_valid
    box = spring.bounding_box()
    assert box.min.X == pytest.approx(-0.5) and box.max.X == pytest.approx(30.5)
    assert box.size.Y == pytest.approx(16) and box.size.Z == pytest.approx(5)
    spec = recorded[-1][0]
    # Pushed home, every gap still keeps GAP open.
    gap = 29.0 / (spec["count"] + 1) - 1.2
    assert gap - 4 / (spec["count"] + 1) >= GAP - 1e-9


def test_a_longer_serpentine_folds_more_and_strains_less(recorded):
    serpentine_spring(20, 16, 3)
    serpentine_spring(40, 16, 3)
    short, long = (spec for spec, _ in recorded)
    assert long["count"] > short["count"] and long["strain"] < short["strain"]


def test_a_leaf_strains_like_a_snap_arm_of_the_same_beam(recorded):
    leaf = leaf_spring(30, 3, thickness=1.6)
    assert len(leaf.solids()) == 1
    assert recorded[-1][0]["strain"] == pytest.approx(3 * 1.6 / (1.09 * 30**2))


def test_a_spiral_winds_once_whole_and_strains_by_its_turn_over_its_length(recorded):
    part = spun(spiral_spring, 40, 10, 180)
    assert len(part.solids()) == 1 and part.is_valid
    spec = recorded[-1][0]
    assert spec["count"] >= 2
    spiral_spring(40, 10, 360)
    assert recorded[-1][0]["strain"] == pytest.approx(2 * spec["strain"], rel=0.2)


def test_centering_arms_are_whole_once_joined_and_never_cross(recorded):
    arms = centering_spring(46, 16, 1.5, arms=3)
    assert len(arms.solids()) == 3
    part = spun(centering_spring, 46, 16, 1.5)
    assert len(part.solids()) == 1 and part.is_valid
    for a, b in [(0, 1), (1, 2), (0, 2)]:
        assert arms.solids()[a].distance_to(arms.solids()[b]) >= 1.5 + 0.3 - 1e-6


def test_a_spring_within_its_limit_is_clean_and_one_past_it_fails(recorded):
    part = carried(Box(10, 30, 5, align=(Align.MAX, Align.CENTER, Align.MIN)) + serpentine_spring(30, 16, 2))
    assert found(part, rule="spring_strain") == []
    stiff = carried(Box(10, 30, 5, align=(Align.MAX, Align.CENTER, Align.MIN)) + serpentine_spring(14, 11, 3, thickness=2.0))
    [over] = found(stiff, rule="spring_strain")
    assert over.severity == checks.FAIL and "longer or wider" in over.message


def test_the_strain_is_judged_in_the_project_material(recorded):
    part = carried(Box(10, 30, 5, align=(Align.MAX, Align.CENTER, Align.MIN)) + leaf_spring(20, 2))
    took = part._nurb_springs[0][0]["strain"]
    assert 0.006 < took < 0.015
    assert [f.severity for f in found(part, material="pla", rule="spring_strain")] == [checks.WARN]
    assert found(part, material="petg", rule="spring_strain") == []


def test_a_spring_standing_up_bends_across_its_layers(recorded):
    standing = Plane((0, 0, 0), x_dir=(1, 0, 0), z_dir=(0, -1, 0))
    part = carried(Box(10, 5, 30, align=(Align.MAX, Align.MIN, Align.MIN)) + leaf_spring(30, 1, at=standing))
    [splits] = found(part, rule="spring_layers")
    assert splits.value == pytest.approx(90.0)


@pytest.mark.parametrize(
    "make, args, param",
    [
        (serpentine_spring, (5, 16, 3), "length"),
        (serpentine_spring, (30, 4, 2), "width"),
        (leaf_spring, (10, 2), "length"),
        (serpentine_spring, (30, 16, 2, 0.4), "thickness"),
        (spiral_spring, (14, 10, 180), "outer"),
        (centering_spring, (24, 16, 2), "outer"),
    ],
)
def test_it_refuses_a_spring_that_cannot_work(recorded, make, args, param):
    with pytest.raises(Rejected) as refused:
        make(*args)
    assert refused.value.param == param


def test_the_examples_print_clean_and_carry_one_spring_each():
    kinds = {}
    for path in sorted(PARTS.glob("*.py")):
        shape, _, _ = builder.build(path)
        assert len(shape.solids()) == 1, path.stem
        assert checks.run(shape) == [], path.stem
        kinds[path.stem] = [spec["kind"] for spec, _ in shape._nurb_springs]
    assert kinds == {
        "card_holder": ["leaf"],
        "centering_mount": ["centering"],
        "push_button": ["serpentine"],
        "return_knob": ["spiral"],
    }


def test_the_rail_rows_say_how_hard_each_spring_works():
    shape, _, _ = builder.build(PARTS / "return_knob.py")
    [row] = rows(shape, "petg")
    assert row["kind"] == "spiral" and row["travel"] == 180 and row["often"]
    assert row["strain"] <= row["limit"] == pytest.approx(0.015)
    assert row["material"] == "PETG" and not row["stand_in"]


def test_the_engine_reports_springs_on_a_part_that_turns_itself(tmp_path):
    """The engine applies the part's own move to its springs exactly once, and puts them in the stats."""
    from nurb import engine_run

    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "upright.py").write_text(
        "from nurb import *\n\n\n@part\ndef upright():\n"
        "    leaf = leaf_spring(30, 1)\n"
        "    return Rot(90, 0, 0) * (Box(10, 20, 6, align=(Align.MAX, Align.CENTER, Align.MIN)) + leaf)\n"
    )
    result = engine_run._build_in_process(tmp_path, "upright")
    assert [f["rule"] for f in result["findings"] if f["rule"].startswith("spring")] == ["spring_layers"]
    [row] = result["stats"]["springs"]
    assert row["kind"] == "leaf" and math.isclose(row["travel"], 1)
