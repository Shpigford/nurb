"""Both cases, explicitly.

The naive version of this test classifies concave edges as convex, so agreeing with
a box proves nothing on its own. Every shape here has a hand-counted answer.
"""

from build123d import Box, Pos

from nurb.checks import concave_edges, edge_faces, is_convex


def test_box_has_no_concave_edges():
    box = Box(10, 10, 10)
    assert len(box.edges()) == 12
    assert concave_edges(box) == []


def test_notched_box_has_exactly_one_concave_edge():
    """An L in section: the inner corner is concave, the other 11 are not."""
    shape = Box(10, 10, 10) - Pos(3, 0, 3) * Box(4, 20, 4)
    concave = concave_edges(shape)
    assert len(concave) == 1, [e.center() for e in concave]
    assert concave[0].length == 10  # runs the full width of the notch


def test_slot_has_two_concave_edges():
    """A blind slot in the top face: two inner corners along its length."""
    shape = Box(20, 20, 10) - Pos(0, 0, 4) * Box(6, 30, 4)
    concave = concave_edges(shape)
    assert len(concave) == 2, [e.center() for e in concave]
    assert all(round(e.length, 6) == 20 for e in concave)


def test_every_edge_is_classified_one_way_or_the_other():
    shape = Box(10, 10, 10) - Pos(3, 0, 3) * Box(4, 20, 4)
    shared = {e: f for e, f in edge_faces(shape).items() if len(f) == 2}
    verdicts = [is_convex(e, *f) for e, f in shared.items()]
    assert len(verdicts) == len(shared)
    assert verdicts.count(False) == 1


def test_planar_hole_rims_and_pocket_edges_are_independent_of_face_order():
    from build123d import Rot
    from nurb.checks import shared_spans

    plate = Box(30, 20, 6) - Pos(-7, 0, 0) * Box(5, 5, 10) - Pos(7, 0, 3) * Box(5, 5, 4)
    for shape in (plate, Rot(30, 55, 10) * plate):
        with shared_spans():
            pairs = edge_faces(shape)
            expected = {e for e, faces in pairs.items() if not is_convex(e, *reversed(faces))}
            # Four vertical corners in each cut, plus the blind pocket's floor.
            assert len(expected) == 12
            assert set(concave_edges(shape)) == expected
