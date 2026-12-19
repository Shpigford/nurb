"""The stepped counterbore cutter, probed where each step is supposed to be.

The rule-facing cases live in test_rules.py; these pin the cutter's own geometry: the
two bridge steps really are perpendicular slots, the shaft runs the whole way, and the
mouth leads past its own origin so a flush seat still cuts. Then hole(), the table as
cutters.
"""

import re

from build123d import Align, Box, Pos, Rot
import pytest

from nurb import counterbore, hole
from nurb.checks import run
from nurb.guide import DOCTRINE
from nurb.holes import FASTENERS


def plate_with(cutter):
    plate = Box(30, 30, 10, align=(Align.CENTER, Align.CENTER, Align.MIN))
    return (plate - cutter).solids()[0]


def test_the_steps_are_perpendicular_slots():
    """M3-ish: 3.4 hole, 6.2 pocket 3 deep, so step one spans y only and step two x
    only. Probed at 2.9mm out, inside the pocket circle but outside both slot widths."""
    solid = plate_with(counterbore(hole_dia=3.4, head_dia=6.2, head_depth=3, depth=12))

    def void(x, y, z):
        return not solid.is_inside((x, y, z))

    assert void(0, 0, 1) and void(0, 0, 5) and void(0, 0, 9), "the shaft runs the whole way"
    assert void(2.9, 0, 1) and void(0, 2.9, 1), "the head pocket is 6.2 wide"
    assert void(2.9, 0, 3.5) and not void(0, 2.9, 3.5), "step one is a slot across x"
    assert void(0, 2.9, 4.5) and not void(2.9, 0, 4.5), "step two is the same slot across y"
    assert not void(2.9, 0, 5.5) and not void(0, 2.9, 5.5), "above the steps, only the shaft"


def test_the_mouth_leads_past_its_origin():
    """Seated flush on a bottom face, the cut must not depend on a coplanar boolean."""
    assert counterbore(3.4, 6.2, 3, 12).bounding_box().min.Z == pytest.approx(-1.0)


def test_a_generous_depth_is_harmless():
    """The doctrine's way to cut a through hole: ask for more than the part."""
    solid = plate_with(counterbore(3.4, 6.2, 3, 40))
    assert not solid.is_inside((0, 0, 9.9))
    assert solid.volume > 0


def test_a_head_no_wider_than_the_hole_is_refused():
    with pytest.raises(ValueError, match="wider than its hole"):
        counterbore(hole_dia=5, head_dia=4, head_depth=2, depth=10)


def test_a_depth_the_pocket_and_steps_swallow_is_refused():
    with pytest.raises(ValueError, match="leaves no hole"):
        counterbore(hole_dia=3, head_dia=6, head_depth=3, depth=4)


def test_dimensions_must_be_positive():
    with pytest.raises(ValueError, match="positive"):
        counterbore(hole_dia=3, head_dia=6, head_depth=0, depth=10)


# --- hole(): the ISO table as cutters ---------------------------------------

SEATED = (Align.CENTER, Align.CENTER, Align.MIN)


def block_with(cutter):
    return Box(40, 40, 20, align=SEATED) - cutter


@pytest.mark.parametrize("kind", ["clearance", "counterbore", "nut"])
@pytest.mark.parametrize("size", list(FASTENERS))
def test_every_kind_cuts_a_part_the_rules_pass(size, kind):
    """From the bed side, the way these kinds are used: no finding, one solid."""
    solid = block_with(hole(size, 25, kind=kind))
    assert len(solid.solids()) == 1
    assert run(solid) == []


@pytest.mark.parametrize("size", list(FASTENERS))
@pytest.mark.parametrize("kind", ["countersink", "insert"])
def test_a_countersunk_mouth_on_a_top_face_passes(size, kind):
    solid = block_with(Pos(0, 0, 20) * Rot(180, 0, 0) * hole(size, 25 if kind == "countersink" else 12, kind=kind))
    assert run(solid) == []


def test_the_clearance_hole_is_the_medium_column():
    solid = block_with(hole("M3", 25))
    assert not solid.is_inside((1.65, 0, 10)), "3.4 across"
    assert solid.is_inside((1.75, 0, 10))


def test_a_nut_pocket_takes_the_nut_across_its_flats():
    """The trap: a hexagon drawn with its corners at the 6.1 column is 5.3 across its
    flats and an M3 nut, 5.5 across them, never goes in. The pocket is 5.7."""
    solid = block_with(hole("M3", 25, kind="nut")).solids()[0]
    assert not solid.is_inside((2.8, 0, 1)), "5.5 flats plus slack clear the nut"
    assert solid.is_inside((2.9, 0, 1)), "and no more"
    assert not solid.is_inside((0, 3.2, 1)), "the corners reach past the nut's 6.1"
    assert solid.is_inside((0, 0, 3.0)) is False, "the shaft runs on up"
    assert solid.is_inside((2.0, 0, 6.0)), "above the steps, only the shaft"


def test_an_insert_pocket_defaults_and_takes_the_bag_size():
    assert block_with(hole("M3", 6, kind="insert")).is_inside((2.05, 0, 3))
    assert not block_with(hole("M3", 6, kind="insert")).is_inside((1.95, 0, 3))
    wide = block_with(hole("M3", 6, kind="insert", insert_dia=4.6))
    assert not wide.is_inside((2.25, 0, 3))
    assert wide.is_inside((0, 0, 7)), "blind: it stops at depth"


def test_an_insert_pocket_has_room_at_its_mouth_for_the_plastic_pushed_up():
    """The M3 insert is 4.6 across, so a hot one shoves plastic up past 2.3 out. The cone
    starts 0.5 past that and is back to the hole before it costs the insert its grip."""
    solid = block_with(hole("M3", 6.7, kind="insert"))
    assert not solid.is_inside((2.7, 0, 0.05)), "room outside the insert, below the face"
    assert solid.is_inside((2.9, 0, 0.05)), "and no wider"
    assert solid.is_inside((2.4, 0, 0.5)), "45 degrees, so it prints either way up"
    assert solid.is_inside((2.05, 0, 0.9)), "the hole below it is untouched"


def test_a_size_is_read_loosely():
    assert hole("m3", 10).volume == pytest.approx(hole("M3", 10).volume)


def test_an_unknown_size_is_refused_with_the_sizes_it_knows():
    with pytest.raises(ValueError, match=r"no size 'M3\.5'.*M2, M2\.5, M3"):
        hole("M3.5", 10)


def test_a_thread_is_refused():
    with pytest.raises(ValueError, match="never models a thread"):
        hole("M3", 10, kind="thread")


def test_an_unknown_kind_is_refused_with_the_kinds():
    with pytest.raises(ValueError, match="Pick one of: clearance, counterbore"):
        hole("M3", 10, kind="slot")


def test_a_nut_pocket_needs_room_above_it():
    with pytest.raises(ValueError, match="leaves no hole above the M3 nut"):
        hole("M3", 4, kind="nut")


def test_insert_dia_only_sizes_an_insert():
    with pytest.raises(ValueError, match="insert_dia"):
        hole("M3", 10, kind="clearance", insert_dia=4)


def test_the_doctrine_prints_the_table_hole_reads():
    """The doctrine shows the numbers for the wall around a hole; they must be these."""
    doctrine = DOCTRINE.read_text(encoding="utf-8")
    for size, t in FASTENERS.items():
        row = re.search(rf"^\| {re.escape(size)} \|(.*)\|$", doctrine, re.M)
        assert row, size
        cells = [float(c) for c in row.group(1).split("|")]
        assert cells[1:] == [
            t["clearance"], t["head_dia"], t["head_height"], t["flat_head_dia"],
            t["nut_flats"], t["nut_corners"], t["nut_height"],
        ], size
