"""Hinges: every kind prints clean on the checks, and swings through its range without touching."""

import pathlib

import pytest
from build123d import Align, Axis, Box, Pos

from nurb import add_hinge, builder, checks, living_hinge, print_in_place
from nurb.registry import Rejected

PARTS = pathlib.Path(__file__).parents[1] / "examples" / "hinges" / "parts"
BASE = (Align.CENTER, Align.CENTER, Align.MIN)


def plates(length=40.0, thickness=3.0, leaf=20.0):
    fixed = Pos(0, -leaf / 2, 0) * Box(length, leaf, thickness, align=BASE)
    moving = Pos(0, leaf / 2, 0) * Box(length, leaf, thickness, align=BASE)
    return fixed, moving


def bodies(path, **overrides):
    shape, _, _ = builder.build(PARTS / path, overrides=overrides or None)
    return shape


def overlap(a, b):
    common = a & b
    return common.volume if common else 0.0


def clear_through(fixed, moving, axis, angles, gap=0.3):
    """The closest the two bodies come at each angle, which must never be under the gap."""
    for angle in angles:
        near = fixed.distance_to(moving.rotate(axis, angle))
        assert near >= gap - 1e-3, f"{near:.3f}mm apart at {angle} degrees"


@pytest.mark.parametrize("kind", ["in_place", "pin", "snap"])
def test_every_kind_prints_clean_and_folds_flat(kind):
    fixed, moving = add_hinge(*plates(), Axis((0, 0, 5), (1, 0, 0)), 40, 10, 5, kind=kind)
    assert checks.run(print_in_place(fixed, moving)) == []
    clear_through(fixed, moving, Axis((0, 0, 5), (1, 0, 0)), range(0, 181, 10))


def test_identical_knuckles_share_their_sweep_within_one_hinge(monkeypatch):
    from nurb import hinges

    offsets = []
    offset = hinges.offset

    def record(outline, gap):
        offsets.append(gap)
        return offset(outline, gap)

    monkeypatch.setattr(hinges, "offset", record)
    hinges._ROOMS.clear()
    add_hinge(*plates(), Axis((0, 0, 5), (1, 0, 0)), 40, 10, 5)
    assert len(offsets) == 2  # one clearance profile per swing direction


def test_positive_angles_lift_the_moving_body_whichever_side_it_is_on():
    """Mirrored, the moving body is on -Y and lifts turning the other way about the same axis."""
    moving, fixed = plates()
    fixed, moving = add_hinge(fixed, moving, Axis((0, 0, 4), (1, 0, 0)), 40, 8, 5)
    assert checks.run(print_in_place(fixed, moving)) == []
    clear_through(fixed, moving, Axis((0, 0, 4), (-1, 0, 0)), range(0, 181, 10))


@pytest.mark.parametrize("diameter, length", [(6.0, 15.0), (8.0, 40.0), (12.0, 70.0)])
def test_it_prints_clean_at_every_knuckle_count(diameter, length):
    built = 0
    for knuckles in range(3, 12):
        try:
            fixed, moving = add_hinge(
                *plates(length, diameter / 2 - 0.5), Axis((0, 0, diameter / 2), (1, 0, 0)), length, diameter, knuckles
            )
        except Rejected:
            continue
        assert checks.run(print_in_place(fixed, moving)) == [], knuckles
        built += 1
    assert built >= 1


def test_the_hinged_box_closes_its_lid_onto_the_rim():
    """The lid prints hanging behind the box and swings 270 degrees onto the rim, touching and not overlapping."""
    shape = bodies("hinged_box.py")
    assert checks.run(shape) == []
    box, lid = sorted(shape.solids(), key=lambda s: s.volume, reverse=True)
    size, wall, r = 25.4, 1.6, 3.0
    axis = Axis((0, size / 2 + r - wall + 0.1, size + r - wall + 0.4 + wall), (1, 0, 0))
    clear_through(box, lid, axis, range(0, 241, 10))
    closed = lid.rotate(axis, 270)
    assert overlap(box, closed) < 1e-6
    assert box.distance_to(closed) < 1e-3


def test_the_clamshell_folds_rim_onto_rim():
    shape = bodies("clamshell.py")
    assert checks.run(shape) == []
    base, lid = sorted(shape.solids(), key=lambda s: s.center().Y)
    axis = Axis((0, 0, 12), (1, 0, 0))
    clear_through(base, lid, axis, range(0, 151, 10))
    closed = lid.rotate(axis, 180)
    assert overlap(base, closed) < 1e-6


@pytest.mark.parametrize("kind", ["in_place", "pin", "snap"])
def test_the_door_hinge_example_prints_clean(kind):
    for screw in ("M3", "M4"):
        assert checks.run(bodies("door_hinge.py", screw=screw, kind=kind)) == []


def test_the_door_hinge_refuses_an_m4_countersink_in_a_thin_leaf():
    with pytest.raises(Rejected, match="M4 countersink"):
        bodies("door_hinge.py", diameter=6.0, screw="M4")


def test_a_living_hinge_warns_in_pla_and_petg_and_is_quiet_in_pp():
    tray = bodies("folding_tray.py")
    assert [f.rule for f in checks.run(tray)] == ["living_hinge"]
    assert checks.run(tray, checks.Context(material="pp")) == []
    assert "860 flexes" in checks.run(tray, checks.Context(material="petg"))[0].message


def test_a_living_hinge_is_one_piece_joined_only_by_its_strip():
    a, b = plates(thickness=2.0)
    part = living_hinge(a, b, Axis((0, 0, 0), (1, 0, 0)), 40, span=3.0, thickness=0.5)
    assert len(part.solids()) == 1
    assert part.volume == pytest.approx(a.volume + b.volume - 2 * 40 * 1.5 * 2.0 + 40 * 3.0 * 0.5, rel=1e-6)


def test_it_refuses_what_cannot_print():
    fixed, moving = plates()
    flat = Axis((0, 0, 4), (1, 0, 0))
    with pytest.raises(Rejected, match="3 or more"):
        add_hinge(fixed, moving, flat, 40, knuckles=2)
    with pytest.raises(Rejected, match="6mm or more"):
        add_hinge(fixed, moving, flat, 40, diameter=5)
    with pytest.raises(Rejected, match="lies flat"):
        add_hinge(fixed, moving, Axis((0, 0, 20), (0, 0, 1)), 40)
    with pytest.raises(Rejected, match="raise it"):
        add_hinge(fixed, moving, Axis((0, 0, 2), (1, 0, 0)), 40)
    with pytest.raises(Rejected, match="does not reach"):
        add_hinge(fixed, Pos(0, 30, 0) * moving, flat, 40)
    with pytest.raises(Rejected, match="narrower than"):
        add_hinge(fixed, moving, Axis((0, 0, 5), (1, 0, 0)), 40, 10, kind="snap", opening=6)


def test_the_length_a_refusal_names_builds():
    fixed, moving = plates()
    flat = Axis((0, 0, 4), (1, 0, 0))
    with pytest.raises(Rejected) as refused:
        add_hinge(fixed, moving, flat, 10, knuckles=5)
    named = float(str(refused.value).split("make it ")[1].split("mm")[0])
    fixed, moving = add_hinge(*plates(named), flat, named, knuckles=3)
    assert checks.run(print_in_place(fixed, moving)) == []


def test_a_living_hinge_still_shows_a_thin_wall_elsewhere():
    """min_wall names only the thinnest spot, which is always the strip, so the rest is measured without it."""
    a, b = plates(60, 3.0, 20.0)
    a = a + Pos(0, -25, 0) * Box(10, 10, 0.6, align=BASE)
    part = living_hinge(a, b, Axis((0, 0, 0), (1, 0, 0)), 60, thickness=0.5)
    assert sorted(f.rule for f in checks.run(part)) == ["living_hinge", "min_wall"]


@pytest.mark.parametrize("rod, diameter", [(1.6, 4.0), (4.4, 6.0)])
def test_the_diameter_a_pin_refusal_names_builds(rod, diameter):
    """Both name a size that leaves exactly 1.2mm of wall, which used to be refused again."""
    fixed, moving = plates()
    with pytest.raises(Rejected) as refused:
        add_hinge(fixed, moving, Axis((0, 0, 4), (1, 0, 0)), 40, diameter, 3, kind="pin", rod=rod)
    named = float(str(refused.value).split("make the hinge ")[1].split("mm")[0])
    add_hinge(*plates(thickness=named / 2 - 0.5), Axis((0, 0, named / 2), (1, 0, 0)), 40, named, 3, kind="pin", rod=rod)


def lid_and_base(thickness=3.0, height=5.0, back=0.0, **over):
    """Two plates with a hinge. Thick plates under a high axis hold it on a leaning support,
    longer the further `back` they stand."""
    fixed, moving = plates(thickness=thickness)
    return add_hinge(Pos(0, -back, 0) * fixed, Pos(0, back, 0) * moving, Axis((0, 0, height), (1, 0, 0)), 40, over.pop("diameter", 10), 5, **over)


def test_a_stored_hinge_builds_the_same_part_as_a_fresh_one():
    from nurb import hinges

    def judged():
        whole = print_in_place(*lid_and_base())
        # The kernel's own sums end a few bits apart from one run to the next.
        glb = builder.glb_with_mesh(whole, 0.1, up=(0, 0, 1))[0]
        return round(whole.volume, 6), len(whole.edges()), glb, [f.said for f in checks.run(whole)]

    hinges._ROOMS.clear()
    fresh = judged()
    swept = len(hinges._ROOMS)
    assert judged() == fresh
    assert len(hinges._ROOMS) == swept  # and the second one swept nothing


def test_hinges_that_differ_never_share_a_clearance():
    from nurb import hinges

    variants = [
        dict(),
        dict(height=6.0),
        dict(thickness=12, height=14),
        dict(thickness=12, height=14, back=0.5),  # the same circle at the same height, on a longer support
        dict(diameter=9),
        dict(gap=0.4),
        dict(through=(0, 120)),
    ]
    hinges._ROOMS.clear()
    stored = []
    for i, asked in enumerate(variants, 1):
        stored.append([b.volume for b in lid_and_base(**asked)])
        assert len(hinges._ROOMS) == 2 * i, asked  # one sweep per side, and never another hinge's
    for asked, volumes in zip(variants, stored):
        hinges._ROOMS.clear()
        assert [b.volume for b in lid_and_base(**asked)] == pytest.approx(volumes, abs=1e-9)


def test_the_hinge_store_is_bounded(monkeypatch):
    from nurb import hinges

    monkeypatch.setattr(hinges, "ROOM_LIMIT", 2)
    hinges._ROOMS.clear()
    for height in (5.0, 5.5, 6.0):
        lid_and_base(height=height)
    assert len(hinges._ROOMS) == 2
