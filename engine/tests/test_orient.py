"""stand() turns orientation into geometry, so every rule judges it unchanged.

The facet width is asserted against hand geometry: a square corner tilted 45 degrees
and sunk `facet * sin(90) / 2` deep cuts a flat exactly `facet` wide.
"""

from build123d import Align, Axis, Box, Pos
import pytest

from nurb import stand
from nurb.checks import Context, run


CORNER = (Align.MIN, Align.MIN, Align.MIN)


def bracket():
    """An L: vertical back, horizontal arm at the top. Flat, the arm's underside is a
    90 degree cantilever; stood on the outside of its elbow at 135 about Y, legs up,
    every face is at or under the limit and every region is grounded."""
    back = Box(4, 30, 40, align=CORNER)
    arm = Pos(4, 0, 36) * Box(26, 30, 4, align=CORNER)
    return back + arm


def bed_faces(shape):
    return [f for f in shape.faces() if abs(f.bounding_box().max.Z) < 1e-6]


def test_the_facet_is_exactly_as_wide_as_asked_on_a_square_corner():
    stood = stand(Box(10, 10, 40, align=CORNER), tilt=45, facet=2.0)
    flats = bed_faces(stood)
    assert len(flats) == 1
    assert flats[0].bounding_box().size.X == pytest.approx(2.0, abs=1e-6)
    assert flats[0].bounding_box().size.Y == pytest.approx(10.0, abs=1e-6)


def test_the_result_is_seated_on_the_bed_as_one_solid():
    stood = stand(bracket(), tilt=45, facet=2.0)
    assert len(stood.solids()) == 1
    assert stood.bounding_box().min.Z == pytest.approx(0.0, abs=1e-6)


def test_the_tilt_sign_picks_which_corner_goes_down():
    plus = stand(bracket(), tilt=45, facet=2.0)
    minus = stand(bracket(), tilt=-45, facet=2.0)
    # One stands on the back-bottom corner and leans forward, the other the reverse,
    # so their silhouettes swap which way is long.
    assert plus.bounding_box().size.X > plus.bounding_box().size.Z
    assert minus.bounding_box().size.Z > minus.bounding_box().size.X


def test_a_bracket_that_fails_flat_checks_clean_stood_on_its_elbow():
    """The whole point: the overhang finding is the prompt, stand() is the remedy."""
    flat = [f for f in run(bracket(), only={"overhang"})]
    assert flat and flat[0].value == pytest.approx(90.0)
    # The sign matters and is not guessable from "135": +135 stands this model on the
    # end of its arm, a taller chevron. The V, elbow down, is the negative roll.
    stood = stand(bracket(), tilt=-135, facet=2.0)
    assert run(stood, only={"overhang", "bed_bevel", "stability", "floating"}) == []


def test_standing_on_a_leg_end_leaves_the_other_tip_in_air():
    """The wrong corner: tent pose, elbow up. The tips' faces are all at 45 so the
    overhang rule is silent, and the floating rule is what catches it. Photographed
    before it was a rule: the part built, checked clean and could not print."""
    stood = stand(bracket(), tilt=45, facet=2.0)
    found = [f for f in run(stood, only={"floating"})]
    assert found and all(f.severity == "fail" for f in found)


def test_fins_grow_only_when_the_stance_earns_them():
    """Short on its facet, a part stands alone; past the leverage rule it sprouts a
    fin pad at each side, so its bed contact goes from one strip to three."""
    def strips(shape):
        return [f for f in shape.faces() if abs(f.bounding_box().max.Z) < 1e-6 and f.area >= 4]

    assert len(strips(stand(Box(4, 30, 40, align=CORNER), tilt=45))) == 1
    assert len(strips(stand(Box(4, 30, 80, align=CORNER), tilt=45))) == 3


def test_degenerate_tilts_are_refused():
    for tilt in (0, 90, 180):
        with pytest.raises(ValueError):
            stand(Box(10, 10, 10), tilt=tilt)
    with pytest.raises(ValueError):
        stand(Box(10, 10, 10), facet=0)
    with pytest.raises(ValueError, match="horizontal rotation axis"):
        stand(Box(10, 10, 10), axis=Axis.Z)


@pytest.mark.parametrize("tilt", [30, 45, 60])
def test_fins_on_a_chunky_part_join_it(tilt):
    """Issue #298: a cube's lean face ends at its outer corner, at or below mid-height,
    so fins fitted to the middle of the part missed it and came back as loose pieces."""
    stood = stand(Box(40, 40, 40), tilt=tilt)
    assert stood.bounding_box().size.Z > 40
    assert len(stood.solids()) == 1
    assert stood.volume > stand(Box(40, 40, 40), tilt=tilt, fins=False).volume


def advice(shape):
    return [f for f in run(shape) if f.rule == "orientation"]


def test_a_part_one_turn_from_printing_clean_is_told_which_turn():
    """The wheel on its rim needs support all round; on its side it needs none. The
    finding names the rotation, and that rotation does clear every support finding."""
    from build123d import Cylinder, Rot

    wheel = Rot(0, 90, 0) * Cylinder(20, 10)
    (found,) = advice(wheel)
    assert found.said == "needs support standing like this. Printed on its side, it needs none"
    assert "part.rotate(Axis.Y, 90)" in found.message
    turned = wheel.rotate(Axis.Y, 90)
    assert not [f for f in run(turned) if f.severity == "fail" or f.rule == "orientation"]


def test_a_cap_on_a_stem_is_told_to_print_upside_down():
    from build123d import Cylinder

    mushroom = Pos(0, 0, 10) * Cylinder(5, 20) + Pos(0, 0, 25) * Cylinder(20, 10)
    (found,) = advice(mushroom)
    assert "upside down" in found.said and "Axis.X, 180" in found.message


def test_a_part_that_prints_as_modelled_gets_no_advice():
    assert advice(Box(20, 20, 10)) == []
    assert advice(stand(bracket(), tilt=135, axis=Axis.Y)) == []


def test_no_advice_when_no_side_does_better():
    """A ball needs support whichever way it lies, so turning it is not advice."""
    from build123d import Sphere

    assert advice(Pos(0, 0, 10) * Sphere(10)) == []


def test_a_support_finding_points_at_the_orientation_topic():
    from build123d import Cylinder, Rot

    from nurb import guide

    found = [{"rule": f.rule} for f in run(Rot(0, 90, 0) * Cylinder(20, 10))]
    assert 'read_guide(topic="print-orientation") for overhang and orientation' in guide.for_findings(found)


@pytest.mark.parametrize("tilt", [45, -45])
def test_only_the_finished_part_counts_toward_a_requested_size(tilt):
    from build123d import Rot
    from nurb import builder, probe, requirements

    printed = stand(Box(4, 30, 80), tilt=tilt)
    stats = builder.stats(printed)
    assert stats["bbox"][1] == 33.8
    warning, = run(printed, only={"sliver"})
    assert "Break off the fins" in warning.said
    assert any("after removing fins and pads" in line for line in probe.report("plate", printed, Context(), [warning]))
    clean = stand(Box(4, 30, 80), tilt=tilt, fins=False)
    assert builder.stats(clean)["bbox"] == stats["finished_bbox"]
    assert "finished_bbox" not in builder.stats(clean)
    assert not run(clean, Context(bed=(60, 32, 60)), only={"build_volume"})
    assert requirements.measure(stand(Box(4, 35, 80), tilt=tilt))["y"] == pytest.approx(35)
    assert stats["finished_bbox"][1] == 30
    assert run(printed, Context(bed=(60, 32, 60)), only={"build_volume"})
    plan = {"items": [{"criterion": "width", "predicate": {"metric": "y", "target": 30, "tolerance": 0.1}}]}
    assert requirements.evaluate(plan, requirements.measure(printed), [])[0]["status"] == "pass"
    assert requirements.measure(Pos(4, 3, 0) * Rot(0, 0, 90) * printed)["x"] == pytest.approx(30)
    # A permanent thin rib is not a breakaway support.
    ribbed = Box(4, 30, 80) + Pos(0, 15, 0) * Box(1, 6, 40)
    assert requirements.measure(ribbed)["y"] == pytest.approx(33)
    edited = printed + Box(8, 46, 6)
    assert "finished_bbox" not in builder.stats(edited)
    assert requirements.measure(edited)["y"] == pytest.approx(46)
