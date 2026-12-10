"""A cable channel's lid on its base, asserted for every piece rather than read.

A lid whose hooks miss their pockets builds, checks clean and falls off the wall, and
one whose hooks press on the wall when seated holds for a week and then lets go as
the fingers creep. So the lid is put where it sits and moved, and the solids say what
touches: nothing when seated, the walls' tops when pushed down, the hooks when pulled.
"""

import pathlib

import pytest
from build123d import Pos

from nurb import builder, cable_channel, checks
from nurb.registry import Rejected
from nurb.snaps import SNAPS, strain, strain_limit

EXAMPLE = pathlib.Path(__file__).parents[1] / "examples" / "channels" / "parts" / "cable_channel_piece.py"
PIECES = ["straight", "corner", "tee", "cross", "wye", "bend", (0, 270), (0, 135)]
MOUNTS = ["adhesive", "screws", "openGrid"]
TOUCH = 1e-3  # mm3: less than this is two faces meeting, not plastic in plastic


@pytest.fixture
def recorded():
    token = SNAPS.set([])
    yield SNAPS.get()
    SNAPS.reset(token)


def overlap(base, lid, lift):
    return (base & (Pos(0, 0, lift) * lid)).volume


@pytest.mark.parametrize("mount", MOUNTS)
@pytest.mark.parametrize("piece", PIECES)
def test_the_seated_lid_rests_on_the_walls_and_presses_on_nothing(piece, mount):
    base, lid = cable_channel(piece, mount=mount)
    assert overlap(base, lid, 0) < TOUCH
    # Pushed any further down it is in the walls: it sits on their tops, not on its hooks.
    assert overlap(base, lid, -0.05) > TOUCH


@pytest.mark.parametrize("piece", PIECES)
def test_the_hooks_hold_the_lid_down(piece):
    base, lid = cable_channel(piece)
    # A little lift is free, so the engaged fingers rest unbent; then the hooks meet their pockets.
    assert overlap(base, lid, 0.05) < TOUCH
    assert overlap(base, lid, 0.5) > TOUCH
    # And they stay caught well past that: only the fingers bending lets the lid off.
    assert overlap(base, lid, 2.0) > TOUCH


@pytest.mark.parametrize("piece", PIECES)
def test_every_finger_bends_within_what_pla_takes_opening_often(recorded, piece):
    cable_channel(piece)
    assert len(recorded) >= 2
    limit, _ = strain_limit("pla", often=True)
    for spec, _ in recorded:
        assert strain(spec) <= limit


def test_a_piece_too_short_for_two_catches_is_refused():
    with pytest.raises(Rejected, match="no room for the lid's catches"):
        cable_channel("straight", length=40)


def test_a_grid_mount_refuses_a_channel_too_narrow_for_its_slot():
    with pytest.raises(Rejected, match="Multiconnect slot needs the channel"):
        cable_channel("straight", width=18, mount="openGrid")


@pytest.mark.parametrize("piece", ["Straight", "Corner", "Tee", "Cross", "Wye", "Bend"])
def test_the_example_prints_clean_with_its_fingers_flat_on_the_bed(piece):
    shape = builder.build(EXAMPLE, {"piece": piece})[0]
    assert checks.run(shape, checks.Context()) == []
    assert shape._nurb_channels[0]["catches"] == len(shape._nurb_snaps)


def test_the_refusal_for_a_short_piece_names_a_length_that_builds():
    with pytest.raises(Rejected) as refused:
        cable_channel("cross", length=80)
    need = float(refused.value.args[0].split("make it ")[1].split("mm")[0])
    assert len(cable_channel("cross", length=need)) == 2


def test_no_grid_slot_opens_onto_an_arm_running_down_the_wall():
    from nurb.pegboards import PEGBOARDS

    token = PEGBOARDS.set([])
    try:
        cable_channel("cross", mount="openGrid")
        slots = PEGBOARDS.get()[0]["active"]
    finally:
        PEGBOARDS.reset(token)
    # The cross's down arm is 26mm wide at the middle; a 20.3mm slot there would run into it.
    assert slots and all(abs(u) > 13 + 10.15 for u, _ in slots)


@pytest.mark.parametrize("piece, angle", [("bend", 165), ("wye", 120)])
def test_a_grid_piece_without_a_clear_level_run_is_refused_with_a_way_out(piece, angle):
    with pytest.raises(Rejected, match="screws"):
        cable_channel(piece, angle=angle, mount="openGrid")
