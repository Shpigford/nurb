"""Dovetails, puzzle joints and the sliding lid: each socket takes its tongue with the clearance asked for, and the examples print clean."""

import pathlib

import pytest
from build123d import Align, Box, Pos

from nurb import dovetail, engine_run, pieces, puzzle, sliding_lid
from nurb.registry import Rejected

EXAMPLES = pathlib.Path(__file__).parents[1] / "examples" / "joints"
BASE = (Align.CENTER, Align.CENTER, Align.MIN)


def overlap(a, b):
    common = a & b
    return common.volume if common else 0.0


def open_box(width=60.0, length=120.0, height=30.0, wall=2.4):
    box = Box(width, length, height, align=BASE)
    return box - Pos(0, 0, wall) * Box(width - 2 * wall, length - 2 * wall, height, align=BASE)


@pytest.mark.parametrize("joint", [dovetail, puzzle])
def test_a_socket_takes_its_tongue_with_the_clearance_on_every_side(joint):
    tongue, socket = joint(clearance=0.2)
    assert overlap(tongue, socket) == pytest.approx(tongue.volume, rel=1e-6)
    # Half the clearance each side: the gap from the tongue to the socket's wall.
    wall = Box(60, 60, 60) - socket
    assert tongue.distance_to(wall) == pytest.approx(0.1, abs=1e-3)


@pytest.mark.parametrize("joint", [dovetail, puzzle])
def test_a_clearance_under_the_floor_is_refused(joint):
    with pytest.raises(Rejected, match="0.1mm or more"):
        joint(clearance=0.05)


def test_a_dovetail_flares_so_it_cannot_pull_out_sideways():
    tongue, _ = dovetail(width=8, depth=6)
    box = tongue.bounding_box()
    assert box.size.Y > 8 + 2 * 6 * 0.26  # 15 degrees each side


def test_a_sliding_lid_fits_its_track_and_leaves_the_box_one_piece():
    box, lid = sliding_lid(open_box(), 2.4)
    assert len(box.solids()) == 1
    assert overlap(box, lid) == 0
    assert box.distance_to(lid) == pytest.approx(0.15, abs=1e-3)
    # Flush with the rim, and reaching into the walls past the opening.
    assert lid.bounding_box().max.Z == pytest.approx(30)
    assert lid.bounding_box().size.X == pytest.approx(60 - 2 * 2.4 + 2 * 1.0)


def test_a_sliding_lid_under_the_moving_fit_is_refused():
    with pytest.raises(Rejected, match="0.3mm or more"):
        sliding_lid(open_box(), 2.4, clearance=0.2)


def test_walls_too_thin_for_the_track_are_refused_with_the_wall_that_works():
    with pytest.raises(Rejected, match="make them 2.15mm or more"):
        sliding_lid(open_box(wall=1.6), 1.6)
    sliding_lid(open_box(wall=2.15), 2.15)


def test_a_lid_too_thin_for_its_slope_is_refused():
    with pytest.raises(Rejected, match="3mm or more"):
        sliding_lid(open_box(), 2.4, thickness=2.0)


@pytest.mark.parametrize("joint", ["dovetail", "puzzle"])
def test_a_split_steps_its_cut_into_tongues_that_slide_together(joint):
    rail = Box(360, 60, 30) - Pos(0, 0, 8) * Box(320, 30, 30)
    left, right = pieces.cut(rail, (256, 256, 256), joint=joint)
    assert overlap(left, right) == 0
    # The left piece reaches past the cut into the right one's sockets.
    assert left.bounding_box().max.X > 5
    assert right.bounding_box().min.X == pytest.approx(0, abs=1e-6)
    # Nothing is lost but the snug gap around each tongue.
    lost = rail.volume - left.volume - right.volume
    assert 0 < lost < 0.01 * rail.volume
    assert left.distance_to(right) == pytest.approx(0, abs=1e-6)  # the flat faces still meet for glue
    # A tongue in the floor and one in each side wall.
    assert len(pieces._steps(rail, joint, [-180, 0, 180], [-30, 30], -16, 32, 0.2)) == 3


def test_every_piece_of_a_grid_gets_tongues_along_its_own_stretch_of_a_cut():
    plate = Box(400, 800, 4)
    cut = pieces.cut(plate, (256, 256, 256), joint="dovetail")
    assert len(cut) == 8
    steps = pieces._steps(plate, "dovetail", [-200, 0, 200], [-400, -200, 0, 200, 400], -3, 6, 0.2)
    spans = {(axis, at, span) for axis, at, span, _, _ in steps}
    # Four rows along the x cut and two columns along each of the three y cuts.
    assert len(spans) == 4 + 3 * 2
    assert sum(overlap(a, b) for i, a in enumerate(cut) for b in cut[i + 1 :]) == 0


def test_a_tongue_trimmed_by_a_slot_behind_the_cut_is_left_out_rather_than_printed_loose():
    plate = Box(400, 100, 4)
    for x in range(-196, 200, 8):
        plate -= Pos(x + 1.5, 0, 0) * Box(3, 80, 10)
    cut = pieces.cut(plate, (256, 256, 256), joint="puzzle")
    assert len(cut) == 2


def test_a_cut_face_too_narrow_for_a_tongue_stays_flat():
    strip = Box(360, 8, 10)
    left, right = pieces.cut(strip, (256, 256, 256), joint="dovetail")
    assert left.bounding_box().max.X == pytest.approx(0, abs=1e-6)
    assert left.volume + right.volume == pytest.approx(strip.volume)


def test_an_unknown_joint_is_refused():
    from nurb import split_for_bed

    with pytest.raises(ValueError, match="pins, dovetail, puzzle, glue"):
        split_for_bed(Box(1, 1, 1), joint="biscuit")


def test_the_examples_build_clean_and_name_the_joint():
    box = engine_run._build_in_process(EXAMPLES, "pencil_box")
    assert box["error"] is None, box.get("traceback")
    assert box["findings"] == []
    for joint in ("dovetail", "puzzle", "pins"):
        rail = engine_run._build_in_process(EXAMPLES, "long_rail", overrides={"joint": joint})
        assert rail["error"] is None, rail.get("traceback")
        assert rail["stats"]["pieces"] == 2
        assert rail["stats"]["joint"] == joint
        assert not [f for f in rail["findings"] if f["severity"] == "fail"], rail["findings"]
