"""A design's positions are its own lines run again, without the kernel doing its work again: `recall`, `gaps` and
`assembly._Travel`. What they say has to be what a fresh run and the exact solids say."""

import importlib
import math

import manifold3d
import numpy as np
import pytest

from nurb import builder, checks, gaps, recall
from nurb.inplace import MOVING

assembly = importlib.import_module("nurb.assembly")

PLATE = "from nurb import *\n\n\n@part\ndef plate(wide=30.0):\n    return Box(wide, 20, 4) - Cylinder(3, 10)\n"


@pytest.fixture
def scene(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "plate.py").write_text(PLATE)

    def scene(body, **overrides):
        path = tmp_path / "parts" / "rig.py"
        path.write_text(f"from nurb import *\n\n\n@assembly\ndef rig(at=0.0):\n{body}")
        shape = builder.build(path, overrides=overrides or None)[0]
        return shape._nurb_scene, [f for f in checks.run(shape) if f.rule == "motion"]

    return scene


def real(scene, value):
    """That position, with the kernel doing all of it again."""
    memory = next(c.cell_contents for c in scene.drive.repose.__closure__ if isinstance(c.cell_contents, recall.Memory))
    memory.useless, before = True, memory.useless
    try:
        return scene.drive.repose(value)
    finally:
        memory.useless = before


def useless(scene):
    return next(c.cell_contents for c in scene.drive.repose.__closure__ if isinstance(c.cell_contents, recall.Memory)).useless


def alike(a, b):
    assert a.volume == pytest.approx(b.volume, rel=1e-9) and a.area == pytest.approx(b.area, rel=1e-9)
    assert np.allclose(tuple(a.center()), tuple(b.center()), atol=1e-6)
    assert sorted(len(s.faces()) for s in a.solids()) == sorted(len(s.faces()) for s in b.solids())


BODIES = {
    "moved": "    drive('at', through=(0, 30), step=10)\n    a = Box(10, 10, 10) - Cylinder(2, 20)\n    return use('plate'), Pos(0, 0, 20 + at) * a\n",
    "joined where it stands": "    drive('at', through=(0, 30), step=10)\n    a = Pos(0, 0, 20 + at) * Box(10, 10, 10) + Pos(4, 0, 27 + at) * Cylinder(2, 9)\n    return use('plate'), a\n",
    "rounded where it stands": "    drive('at', through=(0, 30), step=10)\n    a = Pos(0, 0, 20 + at) * Box(10, 10, 10)\n    a = fillet(a.edges().filter_by(Axis.Z), 2)\n    return use('plate'), a\n",
    "turned": "    drive('at', through=(0, 90), step=30)\n    a = Rot(0, 0, at) * (Pos(20, 0, 12) * Box(10, 4, 4) + Pos(24, 0, 12) * Cylinder(3, 4))\n    return use('plate'), a\n",
    "lined up by its edge": "    drive('at', through=(0, 30), step=10)\n    line = Polyline((3, 3), (12, 3), (12, 9), (3, 3))\n    a = extrude(Circle(5, align=Align.MIN) - Pos(5, 5) * Rectangle(2, 2) + make_face(line), 3) + Box(4, 4, 4, align=Align.MAX)\n    return use('plate'), Pos(0, 0, 10 + at) * a.clean()\n",
    "drawn from a sketch": "    drive('at', through=(0, 30), step=10)\n    line = Polyline((0, 0), (9, 0), (9, 5), (0, 8), (0, 0))\n    a = extrude(make_face(line), 3)\n    return use('plate'), Pos(0, 0, 10 + at) * (a - Pos(4, 2, 0) * Cylinder(1, 20))\n",
}


@pytest.mark.parametrize("body", BODIES.values(), ids=BODIES)
def test_what_only_moves_comes_back_as_the_same_shape_in_its_new_place(scene, body):
    it, found = scene(body)
    assert not found and not useless(it)
    for value in (10, 20, 30):
        for first, posed, fresh in zip(it.drive.rest, it.drive.repose(value), real(it, value)):
            assert recall.stands(first.wrapped)[0] == recall.stands(posed.wrapped)[0]
            alike(posed, fresh)
    track, = it.tracks
    assert track["pieces"] == [1] and "reshapes" not in track


SPRING = """    drive('at', through=(0, 8), step=2)
    coil = extrude(Pos(0, 0, 2) * (Circle(8) - Circle(6)), 20 - at)
    lid = Pos(0, 0, 24 - at) * Box(20, 20, 4)
    return use('plate'), made(coil, 'bought', 'Spring'), lid
"""


def test_a_shape_that_gives_way_is_another_shape_at_each_position_and_nobody_has_to_say_so(scene):
    it, found = scene(SPRING)
    assert not found and not useless(it)
    for value in (2, 8):
        posed = it.drive.repose(value)
        assert recall.stands(posed[1].wrapped)[0] != recall.stands(it.drive.rest[1].wrapped)[0]
        for a, b in zip(posed, real(it, value)):
            alike(a, b)
    track, = it.tracks
    assert track["pieces"] == [2] and track["reshapes"]
    assert any("not the same shape" in words for words in it.still)
    # It is checked as it is there: pressed by less than the lid comes down, it is in the way.
    _, found = scene(SPRING.replace("20 - at)", "20 - at / 2)"))
    assert [f.severity for f in found] == [checks.FAIL] and "Spring" in found[0].message or "solid 2" in found[0].message


def test_an_arc_that_bulges_between_two_corners_that_stay_is_another_shape():
    from build123d import Line, ThreePointArc, extrude, make_face

    from nurb.motion import shift

    def bow(high):
        return extrude(make_face([ThreePointArc((0, 0), (10, high), (20, 0)), Line((20, 0), (0, 0))]), 4)

    assert shift(bow(3), bow(3)) is not None and shift(bow(3), bow(5)) is None


def test_a_design_that_looks_for_its_own_edges_can_do_that(scene):
    """Comparing the corners of one shape is safe, and build123d does it whenever a sketch is rounded."""
    it, found = scene(
        "    drive('at', through=(0, 20), step=10)\n    a = fillet(Rectangle(20, 10).vertices().group_by(Axis.Y)[0], 3)\n    b = extrude(a, 3)\n"
        "    b = b - Pos(0, 0, 1) * Box(4, 4, 9) - Pos(6, 0, 1) * Box(4, 4, 9)\n    return use('plate'), Pos(0, 0, 10 + at) * b\n")
    assert not found and not useless(it)
    for a, b in zip(it.drive.repose(20), real(it, 20)):
        alike(a, b)


def test_two_of_a_kind_stay_two(scene):
    it, _ = scene("    drive('at', through=(0, 20), step=10)\n    a, b = Box(5, 5, 5), Box(5, 5, 5)\n    assert a != b and len({a, b}) == 2\n    return use('plate'), Pos(0, 0, 10 + at) * a, Pos(0, 0, 40 + at) * b\n")
    it.drive.repose(20)
    assert not useless(it)


def test_a_design_that_compares_an_edge_before_and_after_a_cut_is_run_for_real(scene):
    it, found = scene(
        "    drive('at', through=(0, 20), step=10)\n    a = Pos(0, 0, 20 + at) * Box(10, 10, 10)\n    b = a + Pos(0, 0, 27 + at) * Cylinder(3, 4)\n"
        "    b = fillet([e for e in b.edges() if e not in a.edges() and e.geom_type == GeomType.CIRCLE and e.center().Z > 28 + at], 0.5)\n"
        "    return use('plate'), b\n")
    assert not found and useless(it)
    for a, b in zip(it.drive.repose(20), real(it, 20)):
        alike(a, b)


CAUGHT = """    drive('at', through=(0, 20), step=10)
    a = Pos(0, 0, 20) * Box(20, 20, 10)
    edges = a.edges().filter_by(Axis.Z)
    b = a - Pos(0, 0, 20) * Cylinder(2 + at / 100, 30)
    {}
    return use('plate'), b
"""


@pytest.mark.parametrize("body", [
    "try:\n        b = b.fillet(2 + at / 100, edges)\n    except Exception:\n        pass",
    "try:\n        b = b.fillet(2 + at / 100, edges)\n    except:\n        pass",
    "b = b.offset_3d([a.faces().sort_by(Axis.Z)[-1]], -1 - at / 100)",
], ids=["except Exception", "bare except", "an opening of the shape before"])
def test_a_design_that_catches_everything_or_names_an_older_face_still_gets_its_real_shape(scene, body):
    it, _ = scene(CAUGHT.format(body))
    for a, b in zip(it.drive.repose(10), real(it, 10)):
        alike(a, b)


def test_a_hinged_piece_whose_mesh_does_not_close_is_still_checked():
    from build123d import Axis, Box, Compound, Pos, Rectangle

    door = Compound([(Pos(0, 20, 0) * Box(20, 30, 2)).solid(), (Pos(0, 20, 1.5) * Rectangle(5, 5)).face()])
    wall = Pos(0, 0, 20) * Box(30, 2, 20)
    door.label, wall.label = "door", "wall"
    assert assembly._Meshes().pieces(door)[0][0].empty
    found = assembly.sweep(assembly.Scene(hinges=[assembly.Hinge(door, Axis((0, 0, 0), (1, 0, 0)), 0, 90, 0, "door", 3)], obstacles=[wall]))
    assert found and "door jams against wall" in found[0].message


def test_a_position_that_fails_fails_with_its_own_words(scene):
    it, _ = scene("    drive('at', through=(0, 4), step=2)\n    if at > 100:\n        raise ValueError('too far')\n    return use('plate'), Pos(0, 0, 20 + at) * Box(5, 5, 5)\n")
    with pytest.raises(ValueError, match="too far"):
        it.drive.repose(101)




def test_a_thin_rib_between_two_steps_is_found():
    """An arm 80 mm long goes 8 mm past in one step of 6 degrees, and the rib is 1 mm thick."""
    from build123d import Axis, Box, Pos, Rot

    arm = Pos(0, 50, 0) * Box(10, 60, 1.0)
    rib = Rot(45, 0, 0) * Pos(0, 75, 0) * Box(20, 10, 0.4)
    arm.label, rib.label = "the arm", "the rib"
    scene = assembly.Scene(hinges=[assembly.Hinge(arm, Axis((0, 0, 0), (1, 0, 0)), 0, 90, 0, "the arm", 6)], obstacles=[rib])
    assert all(t % 6 == 0 for t in range(0, 91, 6)) and 45 % 6  # no step stops at the rib
    finding = assembly.sweep(scene)[0]
    assert finding.severity == checks.FAIL and "the arm jams against the rib" in finding.message
    assert finding.value == pytest.approx(45 - math.degrees(0.7 / 75), abs=0.4)


def test_a_thin_post_between_two_steps_of_a_slide_is_found(scene):
    _, found = scene(
        "    drive('at', through=(0, 60), step=20)\n    block = Pos(at, 0, 0) * Box(2, 2, 2)\n    block.label = 'the block'\n"
        "    post = Pos(30, 0, 0) * Box(0.5, 2, 2)\n    post.label = 'the post'\n    return block, post\n")
    assert [f.severity for f in found] == [checks.FAIL]
    assert found[0].value == pytest.approx(30 - 1.25, abs=0.1)


# --- two bodies -------------------------------------------------------------------


def places(rng, many, far):
    for _ in range(many):
        axis = rng.normal(size=3)
        yield gaps.turned(np.zeros(3), axis, rng.uniform(0, 360))[:3] + np.column_stack([np.zeros((3, 3)), rng.uniform(-far, far, 3)])


def test_the_quick_answers_are_the_ones_a_measurement_gives():
    from build123d import Box, Cylinder, Pos, Rot

    from nurb.gears import gear

    meshes, rng = assembly._Meshes(), np.random.default_rng(1)
    solids = [gear(12, 1.5, 6.0, helix=20, herringbone=True), Box(20, 12, 8) - Pos(0, 0, 2) * Box(16, 8, 8), Rot(20, 0, 0) * Cylinder(4, 20)]
    bodies = [meshes.pieces(s)[0][0] for s in solids]
    near = 0
    bodies += [gaps.Body(manifold3d.Manifold.sphere(7, 64))]
    for a in bodies:
        for b in bodies:
            for place in places(rng, 25, 16):
                exact = a.mesh.min_gap(b.mesh.transform(place), 3)
                share = (a.mesh ^ b.mesh.transform(place)).volume()
                assert exact == 3 or gaps.box_gap(a, b, place) <= exact + 1e-6
                assert gaps.measured(a, b, place, 3) == pytest.approx(exact, abs=1e-4)
                [quick] = gaps.distances([(a, b, place)], 3, close=MOVING, touch=0.01)
                assert quick == (0.01 if 0.01 < exact < MOVING else pytest.approx(exact, abs=1e-4))
                near += 0 < exact < MOVING
                assert (share > 1e-6) <= (exact == 0)
    assert near > 5


def test_one_wholly_inside_another_is_not_taken_for_clear():
    big, small = (gaps.Body(manifold3d.Manifold.cube((s, s, s), True)) for s in (20, 2))
    at = np.eye(4)[:3]
    assert gaps.measured(big, small, at, 5) == 0 and gaps.shared(big, small, at) == pytest.approx(8)
    hollow = gaps.Body(big.mesh - manifold3d.Manifold.cube((10, 10, 10), True))
    assert gaps.measured(hollow, small, at, 5) == pytest.approx(4)


def test_the_way_between_two_places_is_the_turn_that_leads_there():
    start, end = gaps.turned(np.zeros(3), (0, 1, 1), 20), gaps.turned(np.array([5.0, 0, 3]), (0, 0, 1), 80)
    half = gaps.turned(np.array([5.0, 0, 3]), (0, 0, 1), 40)
    way = gaps.on_the_way(start[:3], (end @ start)[:3])
    assert np.allclose(way(0), start[:3]) and np.allclose(way(1), (end @ start)[:3]) and np.allclose(way(0.5), (half @ start)[:3])
    slide = np.eye(4)[:3] + np.array([[0, 0, 0, 7.0], [0, 0, 0, 0], [0, 0, 0, 0]])
    assert np.allclose(gaps.on_the_way(np.eye(4)[:3], slide)(0.25)[:, 3], (1.75, 0, 0))
