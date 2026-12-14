"""Drag chains: every joint turns clear from straight to its stop and no further, the examples print clean, and the chain runs without a jam."""

import pathlib

import pytest
from build123d import Axis

from nurb import bend_chain, builder, checks, drag_chain
from nurb.registry import Rejected

PARTS = pathlib.Path(__file__).parents[1] / "examples" / "chains" / "parts"


def build(name, **overrides):
    return builder.build(PARTS / f"{name}.py", overrides=overrides or None)[0]


def overlap(a, b):
    common = a & b
    return common.volume if common else 0.0


@pytest.mark.parametrize("width, height, bend_radius", [(12.0, 10.0, 40.0), (20.0, 15.0, 60.0), (8.0, 6.0, 20.0), (12.0, 14.0, 26.0)])
def test_a_joint_turns_clear_to_its_stop_and_stops_there(width, height, bend_radius):
    chain = drag_chain(3, width, height, bend_radius)
    info = chain._nurb_drag_chain
    first, second = chain.solids()[1:3]
    pivot = Axis((info.pitch, 0, info.height / 2), (0, -1, 0))
    for k in range(11):
        angle = info.bend_most * k / 10
        assert first.distance_to(second.rotate(pivot, angle)) >= 0.3 - 1e-3, f"rubs at {angle:.1f} degrees"
    # Past the stop the links meet, and they cannot sag below straight.
    assert first.distance_to(second.rotate(pivot, info.bend_most + 3)) < 0.3 - 0.05
    assert overlap(first, second.rotate(pivot, info.bend_most + 10)) > 0
    assert overlap(first, second.rotate(pivot, -8)) > 0


def test_the_bend_radius_sets_the_stop():
    """Chord geometry: a link of `pitch` on a circle of `bend_radius` turns 2 asin(p / 2R)."""
    loose = drag_chain(3, bend_radius=80)._nurb_drag_chain
    tight = drag_chain(3, bend_radius=30)._nurb_drag_chain
    assert tight.bend_most > loose.bend_most
    assert loose.bend_most == pytest.approx(28.65 / 2, abs=0.2)


@pytest.mark.parametrize("mount", ["screws", "multiconnect"])
def test_the_example_chain_prints_clean(mount):
    assert checks.run(build("cable_chain", mount=mount)) == []


def test_links_past_a_row_start_an_even_row_beside_it():
    chain = drag_chain(12, row_length=200)
    info = chain._nurb_drag_chain
    assert info.row_links == 6
    rows = {round(s.center().Y) for s in chain.solids()[1:-1]}
    assert len(rows) == 2


def test_the_fit_test_steps_the_gap_and_its_labels_are_lettering():
    shape = build("cable_chain_fit_test")
    assert len(shape.solids()) == 5 * 4
    assert checks.run(shape) == []


def test_the_chain_runs_its_whole_travel_without_a_jam():
    shape = build("cable_chain_running", travel=60.0)
    assert checks.run(shape) == []


def test_bend_chain_rolls_a_u_turn_at_the_bend_radius():
    chain = drag_chain(10, bend_radius=40)
    info = chain._nurb_drag_chain
    for travel in (0.0, info.travel / 2, info.travel):
        posed = bend_chain(chain, travel)
        end = posed[-1].bounding_box()
        # The moving end rides on top, the loop's diameter above the fixed end.
        assert end.min.Z == pytest.approx(2 * 40, abs=info.height)
        for a, b in zip(posed, posed[1:]):
            assert overlap(a, b) < 1e-3
    start = bend_chain(chain, 0)[-1].center().X
    assert bend_chain(chain, info.travel)[-1].center().X - start == pytest.approx(info.travel, abs=1.0)


def test_a_turn_past_the_stop_is_a_jam_the_sweep_names(monkeypatch):
    """Made in fewer joints than the stop allows, the U-turn forces links into each other."""
    from nurb import chains

    turned = chains.DragChain.turn_joints.fget
    monkeypatch.setattr(chains.DragChain, "turn_joints", property(lambda s: turned(s) - 2))
    found = checks.run(build("cable_chain_running", travel=0.0))
    assert any(f.rule == "motion" and f.severity == checks.FAIL for f in found)


def test_it_refuses_what_cannot_turn():
    with pytest.raises(Rejected, match="wall"):
        drag_chain(3, wall=1.2)
    with pytest.raises(Rejected, match="45 degrees"):
        drag_chain(3, bend_radius=20)
    with pytest.raises(Rejected, match="pitch"):
        drag_chain(3, pitch=8)
    with pytest.raises(ValueError, match="gap"):
        drag_chain(3, gap=0.2)


def test_a_chain_checks_one_link_and_both_mounts(monkeypatch):
    chain = drag_chain(12)
    checked = []
    monkeypatch.setitem(checks.RULES, "mesh", lambda body, ctx: checked.append(body) or [])
    assert checks.run(chain, only={"mesh"}) == []
    assert len(checked) == 3
    assert len(chain.solids()) == 14
