"""The check pass remembers exact bounding boxes, and that changes nothing but the time.

An exact box makes OCCT sample every curved face, and the rules ask for the same one
again and again: the whole part's bed about ten times a pass, every face about five.
These tests pin both halves of the claim: each shape is measured once per pass, and
every finding and every inspect line is what it was without the memo.
"""

import contextlib
import pathlib

import pytest
from build123d import Axis, Box, Cylinder, GeomType, Pos, Rot, Torus, fillet

from nurb import checks, engine_run, probe
from nurb.checks import Context

EXAMPLES = pathlib.Path(__file__).parents[1] / "examples"


def puffy():
    """Rounded letters on a plate: many curved faces, which is where exact boxes cost."""
    plate = Box(60, 20, 3)
    bumps = [Pos(x, 0, 1.5) * Cylinder(3, 2) for x in range(-24, 25, 8)]
    raised = bumps[0]
    for bump in bumps[1:]:
        raised = raised + bump
    raised = fillet(raised.edges().group_by(Axis.Z)[-1], 0.8)
    return plate + raised


@contextlib.contextmanager
def measured(monkeypatch):
    """Every exact box computed inside the block, as (shape, count) pairs."""
    seen = []
    original = checks._measure_box

    def counting(shape):
        for row in seen:
            if row[0].wrapped.IsSame(shape.wrapped):
                row[1] += 1
                break
        else:
            seen.append([shape, 1])
        return original(shape)

    monkeypatch.setattr(checks, "_measure_box", counting)
    yield seen


def without_memo(monkeypatch):
    monkeypatch.setattr(checks, "shared_spans", contextlib.nullcontext)


def test_a_check_pass_measures_the_whole_part_once(monkeypatch):
    shape = puffy()
    with measured(monkeypatch) as seen:
        checks.run(shape, Context())
    whole = [count for held, count in seen if held.wrapped.IsSame(shape.wrapped)]
    assert whole == [1]


def test_a_check_pass_measures_each_face_at_most_once(monkeypatch):
    shape = puffy()
    with measured(monkeypatch) as seen:
        checks.run(shape, Context())
    assert seen, "the rules measured nothing, so this test measured nothing"
    assert max(count for _, count in seen) == 1


def test_rules_and_inspection_share_face_areas_only_within_a_pass(monkeypatch):
    shape = Box(10, 20, 30)
    remembered = checks._remembered
    seen = []

    def remember(face, key, measure):
        return remembered(face, key, (lambda: seen.append(face) or measure()) if key == ("mass",) else measure)

    monkeypatch.setattr(checks, "_remembered", remember)
    for count in (6, 12):
        with checks.shared_spans():
            checks.run(shape, only=["sliver", "min_wall"])
            probe.faces(shape, Context())
        assert len(seen) == count


@pytest.mark.parametrize(
    "ctx",
    [Context(), Context(up=(0, 0, -1)), Context(up=(1.0, 0.0, 1.0))],
    ids=["up", "flipped", "diagonal"],
)
def test_the_memo_changes_no_finding(monkeypatch, ctx):
    """The diagonal case takes the rotated branch of `_span`, which is memoized too."""
    shape = puffy()
    remembered = checks.run(shape, ctx)
    without_memo(monkeypatch)
    assert checks.run(shape, ctx) == remembered


@pytest.mark.parametrize(
    "project,name",
    [("notch", "shelf_gridfinity"), ("notch", "holder_pliers"), ("feet", "desk_tray")],
)
def test_a_real_build_reports_the_same_with_and_without_the_memo(monkeypatch, project, name):
    """The whole worker path: findings, the faces they are pinned to, and inspect."""
    root = EXAMPLES / project

    def report():
        result = engine_run._build_in_process(str(root), name)
        assert result["error"] is None
        return result["findings"], result["inspect"]

    remembered = report()
    without_memo(monkeypatch)
    assert report() == remembered


def test_nothing_is_remembered_between_passes():
    shape = puffy()
    checks.run(shape, Context())
    assert checks._SPANS.get() is None


def test_a_moved_copy_is_its_own_shape_inside_one_pass():
    """Same geometry, different place: the memo keys on placement, not on the solid."""
    box = Box(10, 10, 10)
    up = Axis.Z.direction
    with checks.shared_spans():
        low = checks._span(box, up)
        high = checks._span(Pos(0, 0, 5) * box, up)
    assert low == pytest.approx((-5, 5))
    assert high == pytest.approx((0, 10))



@pytest.mark.parametrize("make", [
    lambda: Torus(9, 2) - Pos(4, 0, 0) * Box(9, 30, 2.5),
    lambda: Torus(9, 3) & Box(12, 12, 9),
    lambda: Torus(5, 2),
    lambda: fillet(Cylinder(8, 6).edges(), 2),
], ids=["cut", "middle", "whole", "rounded rim"])
@pytest.mark.parametrize("turn", [Pos(0, 0, 0), Rot(90, 0, 0), Rot(20, 35, 11), Rot(200, 77, 140)])
def test_the_box_of_a_ring_is_the_one_the_kernel_looks_for(make, turn):
    shape = Pos(3, -7, 2) * turn * make()
    rings = [f for f in shape.faces() if f.geom_type == GeomType.TORUS]
    assert rings
    for face in (*rings, shape):
        ours, kernels = checks._box(face), face.bounding_box()
        assert [*ours.min, *ours.max] == pytest.approx([*kernels.min, *kernels.max], abs=1e-5)


def test_triangles_from_before_change_no_box():
    """The kernel measures an edge by its triangles when it has some, and adds how far off those may be."""
    shape = Box(60, 200, 20) - Cylinder(20, 30)
    rim = shape.faces().sort_by(Axis.Z)[-1].inner_wires()[0]
    shape.mesh(5, 1)
    assert checks._box(rim).size.X == pytest.approx(40, abs=1e-5)
