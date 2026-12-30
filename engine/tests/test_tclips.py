"""T-clips for SKÅDIS: seats that meet the board's slots, and a clip that goes in, turns and holds."""

import math
import pathlib

import pytest
from build123d import Align, Box, Pos, Rot

from nurb import Mesh, builder, checks, instructions, skadis_clip, skadis_clip_seats
from nurb.pegboards import PEGBOARDS, findings
from nurb.registry import Rejected
from nurb.tclips import _LAID, FLAT, TIGHT, _clip, _hole, _slot

PARTS = pathlib.Path(__file__).parents[1] / "examples" / "pegboard" / "parts"
BASE = (Align.CENTER, Align.MIN, Align.MIN)


@pytest.fixture
def recorded():
    token = PEGBOARDS.set([])
    yield PEGBOARDS.get()
    PEGBOARDS.reset(token)


def said(part):
    part._nurb_pegboards = list(PEGBOARDS.get())
    return [f.message for f in findings(part)]


def overlap(a, b):
    both = a & b
    return both.volume if both else 0.0


@pytest.mark.parametrize("kind", ["standard", "flush"])
@pytest.mark.parametrize("thickness", [5.23, 4.82], ids=["painted", "raw"])
def test_a_clip_goes_in_turns_and_clamps(kind, thickness):
    seat = Pos(0, 0, -2.7) * Box(40, 40, 5.4) - _hole()
    board = Pos(0, 0, thickness / 2) * Box(60, 60, thickness) - _slot(5, 15, -1, thickness + 1)
    clip = _LAID.inverse() * _clip(kind, thickness)
    for depth in (0, 1, 3, 6, 9, 12, 16):
        assert overlap(Pos(0, 0, -depth) * Rot(0, 0, 90) * clip, seat + board) < 1e-3
    # Pressed in by what it clamps, it turns a quarter and no further, and only the one way.
    pressed = lambda angle: overlap(Pos(0, 0, TIGHT + 0.001) * Rot(0, 0, angle) * clip, board)  # noqa: E731
    assert max(pressed(a) for a in (90, 110, 130, 150, 170, 180)) < 1e-3
    assert pressed(75) > 1 and pressed(195) > 1
    # Turned, its bar is TIGHT into the back of the board on both sides of the slot, and nothing else touches.
    held = Rot(0, 0, 180) * clip
    assert overlap(held, seat) < 1e-3
    assert 3 < overlap(held, board) / TIGHT < 45
    bitten = (held & board).bounding_box()
    assert bitten.min.Z == pytest.approx(thickness - TIGHT) and bitten.size.X > 14


@pytest.mark.parametrize("wide, tall, seats, many", [(120, 70, "two", 2), (90, 60, "two", 2), (240, 90, "stable", 4), (40, 120, "two", 2)])
def test_seats_sit_on_the_boards_slots(recorded, wide, tall, seats, many):
    skadis_clip_seats(Box(wide, 4, tall, align=BASE), (0, 0, tall / 2), seats=seats)
    spec = recorded[-1]
    assert len(spec["active"]) == many
    u0, v0 = spec["active"][0]
    for u, v in spec["available"]:
        column = round((u - u0) / 20)
        assert u - u0 == pytest.approx(column * 20)
        assert (v - v0 - 20 * (column % 2)) % 40 == pytest.approx(0, abs=1e-6)
        assert abs(u) + FLAT <= wide / 2 + 1e-3 and abs(v) + FLAT <= tall / 2 + 1e-3
    assert all(math.dist(p, q) > 28.2 for p in spec["active"] for q in spec["active"] if p != q)


def test_a_shelf_in_the_way_moves_the_seats_or_refuses(recorded):
    back = Box(120, 4, 90, align=BASE)
    shelf = Pos(0, 0, 40) * Box(120, 60, 4, align=BASE)
    skadis_clip_seats(back + shelf, (0, 0, 20), seats="all")
    assert all(abs(v + 20 - 42) > 14 for _, v in recorded[-1]["available"])
    with pytest.raises(Rejected, match="in front"):
        skadis_clip_seats(Box(120, 30, 90, align=BASE), (0, 0, 45))


def test_what_goes_wrong_afterwards_is_said(recorded):
    back = Box(160, 4, 60, align=BASE)
    at = (0, 0, 30)
    good = skadis_clip_seats(back, at)
    assert said(good) == []
    assert any("in front of" in one for one in said(good + Pos(0, 4, 25) * Box(160, 40, 4, align=BASE)))
    twice = skadis_clip_seats(good, at, shift=(7, 0))
    assert any("off the board's grid by up to 7.0mm" in one for one in said(twice))
    assert any("hit each other" in one for one in said(twice))


def test_one_seat_swings(recorded):
    assert any("swing" in one for one in said(skadis_clip_seats(Box(32, 4, 32, align=BASE), (0, 0, 16))))


def test_a_clip_that_stands_is_told_to_lie_down(recorded):
    clip = skadis_clip()
    assert said(clip) == []
    assert any("Lay it" in one for one in said(Rot(90, 0, 0) * clip))


def test_seats_go_in_a_downloaded_mesh_the_same_way(recorded):
    solid = skadis_clip_seats(Box(120, 4, 70, align=BASE), (0, 0, 35))
    mesh = skadis_clip_seats(Mesh(Box(120, 4, 70, align=BASE)), (0, 0, 35))
    assert mesh.pegboards[-1]["active"] == recorded[0]["active"] and mesh.volume == pytest.approx(solid.volume, rel=0.01)


@pytest.mark.parametrize("stands", [Rot(0, 0, 0), Rot(90, 0, 0)], ids=["standing", "on its back"])
def test_seats_print_without_supports(recorded, stands):
    part = stands * skadis_clip_seats(Box(120, 3, 70, align=BASE), (0, 0, 35))
    assert [f.rule for f in checks.run(part, checks.Context()) if f.rule in ("overhang", "floating", "hole_ceiling")] == []


@pytest.mark.parametrize("name", ["tool_holder", "tool_holder_clip", "tool_holder_clip_fit_test"])
def test_the_examples_check_clean(name):
    shape, _, _ = builder.build(PARTS / f"{name}.py")
    assert checks.run(shape, checks.Context()) == []


def test_the_clips_are_counted_and_have_their_step():
    shape, _, _ = builder.build(PARTS / "tool_holder_on_board.py")
    assert [pathlib.Path(one.path).stem for one in shape._nurb_scene.instances] == ["tool_holder", "tool_holder_clip", "tool_holder_clip"]
    plan = instructions.assembly_plan(builder.to_glb(shape), "Tool holder", lambda name: name.replace("_", " ").capitalize())
    assert [step["text"] for step in plan if step["heading"].isdigit()] == [
        "Hold the Tool holder against the SKÅDIS pegboard, each round seat over a slot.",
        "Push the two Tool holder clips through the round seats and the board, then turn each one clockwise until it stops.",
    ]
