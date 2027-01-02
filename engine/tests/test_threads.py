"""Printed threads: the pair screws together with its clearance, prints clean, and refuses what strips."""

import math
import pathlib

import pytest
from build123d import Align, Axis, Box, Cylinder, GeomType, Pos, Rot

from nurb import builder, checks, thread, thread_depth, thread_pitch, walls
from nurb.gears import TEETH, Teeth
from nurb.registry import Rejected

PARTS = pathlib.Path(__file__).parents[1] / "examples" / "threads" / "parts"
BASE = (Align.CENTER, Align.CENTER, Align.MIN)


def built(name):
    shape, _, _ = builder.build(PARTS / f"{name}.py")
    return shape


def marked(make):
    """Run `make` the way a build does, so the thread's faces ride to the checks."""
    token = TEETH.set(set())
    try:
        shape = make()
        shape._nurb_teeth = Teeth(TEETH.get())
        return shape
    finally:
        TEETH.reset(token)


@pytest.mark.parametrize("diameter, length", [(8.0, 12.0), (30.0, 12.4)])
def test_the_pair_screws_together_with_the_clearance_all_round(diameter, length):
    rod, threaded = thread(diameter, length)
    nut = Cylinder(diameter / 2 + 4, length, align=BASE) - threaded
    common = rod & nut
    assert common is None or common.volume < 1e-3
    # Engaged: the nut's ridges reach inside the rod's crests, so it cannot slide off.
    assert (nut & Cylinder(diameter / 2, length, align=BASE)).volume > 1
    # The flanks stand apart by half the clearance across a 45 degree face.
    assert rod.distance_to(nut) == pytest.approx(0.4 / 2 / math.sqrt(2), abs=0.02)


def test_every_example_prints_clean():
    for name in ("thread_plug", "thread_fit_test", "jar", "jar_lid"):
        assert checks.run(built(name), checks.from_card(PARTS / f"{name}.py")) == [], name


def test_the_lid_screws_down_onto_the_jar_shoulder():
    jar, lid = built("jar"), built("jar_lid")
    body = 70.0 - 16.0
    # The lid's mouth is its top as printed; turned over, it lands on the jar's shoulder.
    on = Pos(0, 0, body + lid.bounding_box().max.Z) * Rot(180, 0, 0) * lid
    assert on.bounding_box().min.Z == pytest.approx(body, abs=1e-3)
    # A turn short of seated, so the rim is off the shoulder and only the threads are near.
    # A distance, because an intersection between helical sweeps can come back empty when they collide.
    lifted = Pos(0, 0, thread_pitch(60)) * on
    assert jar.distance_to(lifted) == pytest.approx(0.4 / 2 / math.sqrt(2), abs=0.02)


def test_each_ridge_starts_square_at_full_height():
    """The ridge ends are the profile itself, not a ridge thinned to nothing by the end face."""
    rod, threaded = thread(10, 12)
    pitch = thread_pitch(10)
    h = thread_depth(pitch)
    for piece in (rod, threaded):
        caps = [f for f in piece.faces() if f.geom_type == GeomType.PLANE and abs(f.normal_at().Z) < 0.2]
        assert len(caps) == 2
        # Crest and root flats a fifth of the pitch each, h deep and sunk 0.1mm into the wall.
        full = (0.2 * pitch + 0.2 * pitch + 2 * h) / 2 * h
        assert all(c.area > 0.9 * full for c in caps)


def test_a_thread_trimmed_to_length_feathers_into_a_sliver():
    """Why `thread` takes a length: cut through a ridge, and its first turn thins to nothing."""
    rod = marked(lambda: Cylinder(9, 4, align=BASE) + Pos(0, 0, 4) * thread(10, 16)[0])
    assert checks.run(rod, only=["sliver"]) == []
    trimmed = marked(lambda: rod & Box(30, 30, 11.3, align=BASE))
    assert [f.rule for f in checks.run(trimmed, only=["sliver"])] == ["sliver"]


@pytest.mark.parametrize(
    "kwargs, param",
    [
        (dict(diameter=6, length=12), "diameter"),
        (dict(diameter=10, length=12, pitch=1.25), "pitch"),
        (dict(diameter=10, length=12, clearance=0.2), "clearance"),
        (dict(diameter=10, length=12, clearance=0.7), "clearance"),
        (dict(diameter=10, length=6), "length"),
        (dict(diameter=10, length=40, pitch=7), "pitch"),
    ],
)
def test_what_strips_or_binds_is_refused_with_the_number_that_works(kwargs, param):
    with pytest.raises(Rejected) as refused:
        thread(**kwargs)
    assert refused.value.param == param


@pytest.mark.parametrize(
    "args, kwargs",
    [
        ((8, 6.4), {}),
        ((10, 4.9), dict(pitch=1.5)),
        ((10, 30), dict(pitch=5)),
        ((10, 6.4), dict(clearance=0.3)),
        ((10, 6.4), dict(clearance=0.6)),
        ((26.28, 13), dict(pitch=2.2087)),
    ],
)
def test_the_edges_of_each_limit_build(args, kwargs):
    """A boolean the kernel drops still returns a shape, so each half is checked whole."""
    rod, cutter = thread(*args, **kwargs)
    for half in (rod, cutter):
        assert half.is_valid
        assert len(half.solids()) == 1


def test_the_pitch_is_coarse_and_grows_with_the_diameter():
    assert [thread_pitch(d) for d in (8, 20, 30, 40, 90)] == [2.0, 2.0, 3.0, 4.0, 4.0]


def test_the_jar_pitch_starts_its_inside_ridge_at_the_mouth():
    """At a 4mm pitch the first inside turn starts at the mouth, not a whole pitch further in."""
    _, threaded = thread(60, 16)
    caps = [f for f in threaded.faces() if f.geom_type == GeomType.PLANE and abs(f.normal_at().Z) < 0.2]
    assert min(c.bounding_box().min.Z for c in caps) < 1


def test_the_fit_test_still_builds_when_the_tightest_step_fit(tmp_path):
    import shutil

    shutil.copytree(PARTS.parent, tmp_path / "threads")
    book = tmp_path / "threads" / "measurements.toml"
    book.write_text(book.read_text().replace("value = 0.4", "value = 0.3"))
    shape, _, _ = builder.build(tmp_path / "threads" / "parts" / "thread_fit_test.py")
    assert shape.is_valid


def test_a_probe_never_starts_in_the_hole_of_a_ring():
    """A ring's centre and its inner grid points can be in the hole, where a probe measures across it."""
    for hole, count in ((4.2, 0), (2.0, 4)):
        ring = (Cylinder(8, 12, align=BASE) - Cylinder(hole, 12, align=BASE)).faces().sort_by(Axis.Z)[-1]
        probes, _ = walls.probes([ring])
        assert len(probes) == count
        assert all(math.hypot(x, y) >= hole for x, y, _ in probes)
