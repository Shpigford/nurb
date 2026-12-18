"""Gears, the drive sweep and print-in-place: teeth that mesh, trains that turn, sets that print.

The meshing tests are analytic in the same sense as the hinge fixtures: a pair posed by
`mesh_angle` has exactly zero interference at every angle, and the same pair turned by
half a tooth has a lot. Nothing here is tuned to the tessellation.
"""

import math
import pathlib

import pytest
from build123d import Align, Box, Pos, Rot

from nurb import builder, checks
from nurb.gears import (
    center_distance,
    gear,
    mesh_angle,
    pitch_radius,
    planetary,
    rack,
    ring_gear,
)


def overlap(a, b):
    common = a & b
    return common.volume if common else 0.0


# --- the gears ------------------------------------------------------------------


@pytest.mark.parametrize("kw", [{}, {"helix": 20}, {"helix": 25, "herringbone": True}])
def test_a_gear_is_one_valid_solid_on_the_bed(kw):
    g = gear(17, 1.5, 8, bore=5, **kw)
    assert g.is_valid
    assert len(g.solids()) == 1
    bb = g.bounding_box()
    assert bb.min.Z == pytest.approx(0, abs=1e-6)
    assert bb.max.Z == pytest.approx(8, abs=1e-6)
    assert bb.max.X == pytest.approx(pitch_radius(17, 1.5) + 1.5, abs=0.01)


def test_a_ring_gear_is_valid_with_its_rim_outside_the_roots():
    r = ring_gear(42, 1.5, 6, rim=3)
    assert r.is_valid
    assert r.bounding_box().size.X == pytest.approx(2 * (pitch_radius(42, 1.5) + 1.25 * 1.5 + 3), abs=0.01)


@pytest.mark.parametrize("turn", [0, 4, 11, 16.4])
def test_a_pair_posed_by_mesh_angle_never_touches(turn):
    a, b = 11, 23
    d = center_distance(a, b, 1.5)
    driver = Rot(0, 0, turn) * gear(a, 1.5, 4)
    driven = Pos(d, 0, 0) * Rot(0, 0, mesh_angle(a, b, turn, 0)) * gear(b, 1.5, 4)
    assert overlap(driver, driven) == 0


def test_a_pair_half_a_tooth_out_of_step_collides():
    a, b = 11, 23
    driven = Pos(center_distance(a, b, 1.5), 0, 0) * Rot(0, 0, mesh_angle(a, b) + 180 / b) * gear(b, 1.5, 4)
    assert overlap(gear(a, 1.5, 4), driven) > 10


@pytest.mark.parametrize("turn", [0, 10, -15])
def test_a_rack_meshes_its_pinion_as_the_doctrine_places_it(turn):
    r = pitch_radius(12, 1.5)
    pinion = Rot(0, 0, 270 - 180 / 12 + turn) * gear(12, 1.5, 4)
    bar = Pos(math.radians(turn) * r, -r, 0) * rack(10, 1.5, 4)
    assert overlap(pinion, bar) == 0


def test_teeth_too_small_to_print_are_refused_with_the_floor():
    with pytest.raises(ValueError, match="0.8 or more"):
        gear(20, 0.5)


def test_a_bore_that_eats_the_teeth_is_refused():
    with pytest.raises(ValueError, match="less than 1mm under the teeth"):
        gear(10, 1.0, bore=8)


# --- planetary ------------------------------------------------------------------


def test_planetary_refuses_a_ring_the_planets_cannot_reach():
    with pytest.raises(ValueError, match="sun \\+ 2 x planet = 42"):
        planetary(12, 15, ring=40)


def test_planetary_refuses_uneven_spacing_and_names_counts_that_work():
    with pytest.raises(ValueError, match="These counts would: 2, 3, 6"):
        planetary(12, 15, count=4)


def test_planetary_refuses_planets_that_crowd_the_carrier():
    with pytest.raises(ValueError, match="crowd each other"):
        planetary(6, 21, count=3)


def test_planetary_ratio_is_one_plus_ring_over_sun():
    s = planetary(12, 15, count=3)
    assert s.ring == 42
    assert s.ratio == pytest.approx(4.5)
    assert s.carrier(90) == pytest.approx(20)


@pytest.mark.parametrize("turn", [0, 13])
def test_planetary_poses_keep_every_planet_in_mesh(turn):
    s = planetary(12, 15, count=3)
    sun, planets, _, ring = s.poses(turn)
    sun_g, ring_g, planet_g = sun * gear(12, 1.5, 3), ring * ring_gear(42, 1.5, 3), gear(15, 1.5, 3)
    for p in planets:
        assert overlap(sun_g, p * planet_g) == 0
        assert overlap(ring_g, p * planet_g) == 0


# --- drive ----------------------------------------------------------------------

SUN = """from nurb import *


@part
def sun(teeth=12):
    return gear(teeth, 1.5, 3)
"""

PLANET = """from nurb import *


@part
def planet(teeth=15):
    return gear(teeth, 1.5, 3)
"""

RING = """from nurb import *


@part
def ring(teeth=42):
    return ring_gear(teeth, 1.5, 3)
"""

GEARBOX = """from nurb import *


@assembly
def gearbox(turn=0.0, skew=0.0, frozen=False):
    drive("turn", through=(0, 30), step=2)
    stage = planetary(12, 15, count=3)
    sun, planets, carrier, ring = stage.poses(turn)
    if frozen:
        # The planets orbit but never spin, so their teeth have to strike the ring.
        planets = [p * Rot(0, 0, -mesh_angle(12, 15, turn, stage.carrier(turn) + 120 * i))
                   * Rot(0, 0, mesh_angle(12, 15, 0, stage.carrier(turn) + 120 * i))
                   for i, p in enumerate(planets)]
    parts = [sun * use("sun"), ring * Rot(0, 0, skew) * use("ring")]
    return parts + [p * use("planet") for p in planets]
"""


@pytest.fixture
def gearbox(tmp_path):
    parts = tmp_path / "parts"
    parts.mkdir()
    for name, text in (("sun", SUN), ("planet", PLANET), ("ring", RING), ("gearbox", GEARBOX)):
        (parts / f"{name}.py").write_text(text)
    return parts / "gearbox.py"


def motion(path, **overrides):
    shape, params, _ = builder.build(path, overrides=overrides or None)
    return [f for f in checks.run(shape) if f.rule == "motion"], params


def test_a_planetary_set_in_mesh_sweeps_clean_and_its_slider_spans_the_drive(gearbox):
    found, params = motion(gearbox)
    assert found == []
    turn = next(p for p in params if p["name"] == "turn")
    assert (turn["min"], turn["max"]) == (0.0, 30.0)
    assert "min" not in next(p for p in params if p["name"] == "skew")


def test_a_ring_out_of_step_collides_before_anything_moves(gearbox):
    found, _ = motion(gearbox, skew=3.0)
    assert len(found) == 1
    assert "ring and planet collide before anything moves" in found[0].message


def test_planets_that_orbit_without_spinning_jam_and_the_sweep_says_where(gearbox):
    found, _ = motion(gearbox, frozen=True)
    assert len(found) == 1
    jam = found[0]
    assert "jams at turn =" in jam.message
    assert 0 < jam.value < 30
    assert "planet" in jam.message


def test_drive_must_name_a_parameter(tmp_path):
    (tmp_path / "parts").mkdir()
    path = tmp_path / "parts" / "bad.py"
    path.write_text(
        "from nurb import *\n\n\n@assembly\ndef bad(turn=0.0):\n"
        "    drive('angle', through=(0, 90))\n    return Box(1, 1, 1)\n"
    )
    with pytest.raises(ValueError, match="names no parameter of this assembly \\(it has: turn\\)"):
        builder.build(path)


def test_an_assembly_that_returns_different_solids_along_its_drive_is_refused(tmp_path):
    (tmp_path / "parts").mkdir()
    path = tmp_path / "parts" / "shifty.py"
    path.write_text(
        "from nurb import *\n\n\n@assembly\ndef shifty(turn=0.0):\n"
        "    drive('turn', through=(0, 10), step=5)\n"
        "    out = [Box(1, 1, 1), Pos(5, 0, 0) * Box(1, 1, 1)]\n"
        "    return out if turn < 3 else out[:1]\n"
    )
    shape, _, _ = builder.build(path)
    with pytest.raises(ValueError, match="return the same solids, in the same order"):
        checks.run(shape)


# --- print in place ---------------------------------------------------------------

CARTRIDGE = """from nurb import *


@part
def cartridge(gap=0.3, lift=0.0, crowd=0.0):
    d = center_distance(12, 12, 1.5)
    a = gear(12, 1.5, 3, backlash=gap * 3)
    b = Pos(d - crowd, 0, lift) * Rot(0, 0, mesh_angle(12, 12)) * gear(12, 1.5, 3, backlash=gap * 3)
    return print_in_place(a, b, gap=gap)
"""


@pytest.fixture
def cartridge(tmp_path):
    (tmp_path / "parts").mkdir()
    path = tmp_path / "parts" / "cartridge.py"
    path.write_text(CARTRIDGE)
    return path


def in_place(path, **overrides):
    shape, _, _ = builder.build(path, overrides=overrides or None)
    return checks.run(shape)


def test_a_print_in_place_pair_at_its_gap_checks_clean(cartridge):
    assert in_place(cartridge) == []


def test_a_body_off_the_bed_is_named(cartridge):
    (found,) = in_place(cartridge, lift=0.4)
    assert found.rule == "in_place"
    assert "body 2 starts 0.40mm above the bed" in found.message


def test_bodies_closer_than_the_gap_are_named_with_the_distance(cartridge):
    (found,) = in_place(cartridge, crowd=0.15)
    assert found.rule == "in_place"
    assert "bodies 1 and 2 are" in found.message
    assert found.value < 0.3


def test_bodies_that_overlap_are_named(cartridge):
    (found,) = in_place(cartridge, crowd=1.0)
    assert "bodies 1 and 2 overlap" in found.message


def test_print_in_place_refuses_a_gap_that_prints_fused():
    from nurb import print_in_place

    with pytest.raises(ValueError, match="0.3mm or more"):
        print_in_place(gear(12), Pos(30, 0, 0) * gear(12), gap=0.2)


def test_print_in_place_refuses_one_body():
    from nurb import print_in_place

    with pytest.raises(ValueError, match="two or more bodies"):
        print_in_place(gear(12))


# --- the example gearbox ------------------------------------------------------------

GEARBOX_PARTS = pathlib.Path(__file__).parents[1] / "examples" / "gearbox" / "parts"


@pytest.mark.parametrize("name", ["sun", "planet", "ring", "carrier", "cartridge", "gearbox"])
def test_every_part_of_the_example_gearbox_checks_clean(name):
    """Herringbone teeth, a ring, pins in bores, a print-in-place set and a drive."""
    shape, _, _ = builder.build(GEARBOX_PARTS / f"{name}.py")
    assert checks.run(shape) == []


def test_the_example_cartridge_is_five_bodies_that_export_as_one_print():
    shape, _, _ = builder.build(GEARBOX_PARTS / "cartridge.py")
    assert len(shape.solids()) == 5
    assert builder.to_glb(shape)


def test_teeth_are_left_to_gear_and_everything_else_is_still_judged():
    """The tooth exemption covers the faces gear() made, not a thin wall joined to them."""
    path = GEARBOX_PARTS.parent / "parts" / "sun.py"
    shape, _, _ = builder.build(path)
    assert shape._nurb_teeth
    fin = Pos(0, 0, 6) * Box(0.4, 10, 4, align=(Align.CENTER, Align.MIN, Align.MIN))
    finned = shape + fin
    finned._nurb_teeth = shape._nurb_teeth
    assert any(f.rule == "min_wall" for f in checks.run(finned))


# --- regressions from review --------------------------------------------------------


@pytest.mark.parametrize("sun,planet,count", [(12, 9, 3), (9, 6, 3), (6, 9, 3), (8, 8, 2)])
def test_small_rings_stay_clear_of_their_planets(sun, planet, count):
    """Under about 34 teeth a ring's tip ran inside its base circle and struck the planets."""
    s = planetary(sun, planet, count=count)
    ring_g, planet_g = ring_gear(s.ring, 1.5, 3), gear(planet, 1.5, 3)
    for turn in (0, 5.1, 11.9):
        _, planets, _, ring = s.poses(turn)
        assert all(overlap(ring * ring_g, p * planet_g) < 0.01 for p in planets)


def _assembly(tmp_path, parts, body):
    (tmp_path / "parts").mkdir()
    for name, text in parts.items():
        (tmp_path / "parts" / f"{name}.py").write_text(text)
    path = tmp_path / "parts" / "rig.py"
    path.write_text("from nurb import *\n\n\n" + body)
    return path


def test_a_pair_that_starts_moving_late_in_the_range_is_still_swept(tmp_path):
    """Lost motion: the block only moves once the pusher has taken up 20mm of slack."""
    box = "from nurb import *\n\n\n@part\ndef {n}():\n    return {g}\n"
    parts = {
        "wall": box.format(n="wall", g="Pos(40, 0, 0) * Box(5, 20, 20, align=(Align.MIN, Align.CENTER, Align.MIN))"),
        "block": box.format(n="block", g="Box(10, 10, 10, align=(Align.MIN, Align.CENTER, Align.MIN))"),
    }
    path = _assembly(
        tmp_path,
        parts,
        "@assembly\ndef rig(x=0.0):\n    drive('x', through=(0, 60), step=2)\n"
        "    return use('wall'), Pos(max(0.0, x - 20), 0, 0) * use('block')\n",
    )
    found, _ = motion(path)
    assert len(found) == 1
    assert found[0].value == pytest.approx(50, abs=0.2)


def test_still_solids_made_inside_the_assembly_are_not_moving_parts(tmp_path):
    """A shaft sunk in a wall, both made inline, never collide just for being rebuilt."""
    path = _assembly(
        tmp_path,
        {},
        "@assembly\ndef rig(turn=0.0):\n    drive('turn', through=(0, 30), step=3)\n"
        "    g = Rot(0, 0, turn) * gear(12, bore=5.4)\n"
        "    wall = obstacle(Pos(0, 0, -5) * Box(60, 60, 10), 'the wall')\n"
        "    shaft = Pos(0, 0, -4) * Cylinder(2.5, 20, align=(Align.CENTER, Align.CENTER, Align.MIN))\n"
        "    return g, wall, shaft\n",
    )
    found, _ = motion(path)
    assert found == []


def test_a_print_in_place_set_too_long_for_the_bed_is_judged_whole():
    from nurb import print_in_place

    links = [Pos(i * 31, 0, 0) * Box(30, 10, 5, align=(Align.MIN, Align.CENTER, Align.MIN)) for i in range(12)]
    found = checks.run(print_in_place(*links))
    assert [f.rule for f in found] == ["build_volume"]


def test_a_print_in_place_set_turned_over_is_judged_as_it_now_stands():
    from nurb import print_in_place

    tall = Box(10, 10, 10, align=(Align.CENTER, Align.CENTER, Align.MIN))
    short = Pos(20, 0, 0) * Box(10, 10, 4, align=(Align.CENTER, Align.CENTER, Align.MIN))
    flipped = Rot(180, 0, 0) * print_in_place(tall, short)
    found = checks.run(flipped, only={"in_place"})
    assert any("starts 6.00mm above the bed" in f.message for f in found)


def test_linked_members_follow_the_same_drive_sample(gearbox):
    import numpy as np

    from nurb.assembly import _matrix

    shape, _, _ = builder.build(gearbox)
    checks.run(shape)
    scene = shape._nurb_scene
    track, = scene.tracks
    assert len(track["pieces"]) >= 3
    posed = scene.drive.repose(14)
    for index, moves in zip(track["pieces"], track["matrices"]):
        delta = np.array(moves[track["positions"].index(14)]).reshape(3, 4)
        assert np.allclose(delta @ _matrix(scene.statics[index]), _matrix(posed[index])[:3])
