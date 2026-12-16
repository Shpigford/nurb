"""Offline candidate controls, without shipping the pilot in the engine wheel."""

from io import BytesIO
from itertools import combinations
import json
from math import pi, sqrt
from pathlib import Path

from build123d import (
    BuildLine, Circle, Cylinder, Line, Plane, Pos, Rot, ThreePointArc, export_step, sweep,
)
import pytest

PILOT = Path(__file__).parents[2] / "desktop/benchmarks/parts/calibration"


@pytest.fixture
def pilot(monkeypatch):
    monkeypatch.syspath_prepend(str(PILOT))
    import grade_pilot

    return grade_pilot


def step(shape):
    data = BytesIO()
    export_step(shape, data)
    return data.getvalue()


def test_pilot_has_no_overlap_with_public_challenges(pilot):
    catalog = json.loads((PILOT.parent / "catalog.json").read_text())
    cases = json.loads((PILOT / "cases.json").read_text())
    assert len(cases) == len(pilot.CASES) == 10
    assert {c["id"] for c in cases} == set(pilot.CASES)
    for suite in catalog["sets"].values():
        assert not set(suite["parts"]).intersection(pilot.CASES)


@pytest.mark.parametrize("name", [c["id"] for c in json.loads((PILOT / "cases.json").read_text())])
def test_exact_solids_pass_and_plausible_wrong_parts_fail(name, pilot):
    reference, defaults, variations = pilot.CASES[name]
    initial = reference()
    assembly = isinstance(initial, dict)
    solids = initial if assembly else {name: initial}
    params = [{"name": k, "default": v} for k, v in defaults.items()]
    parts = [{"id": part, "name": part, "params": params} for part in solids]
    for a, b in combinations(solids.values(), 2):
        overlap = a & b
        assert not overlap or overlap.volume < 0.001
    exports = {part: step(shape) for part, shape in solids.items()}

    def export(part, values):
        return step(reference(**values)) if values else exports[part]

    checks = pilot.score(name, parts, export)
    assert checks and all(checks.values()), checks
    # A rigid shift keeps the volume and every feature but breaks placement.
    for shape in solids.values():
        assert not pilot.matches(Pos(0.2, 0, 0) * shape, shape, name)
    if assembly:
        assert not all(pilot.score(name, parts[:-1], export).values())
        assert not all(pilot.score(name, parts, lambda *_: next(iter(exports.values()))).values())
    if variations:
        fixed = pilot.score(name, parts, lambda *_: exports[name])
        assert list(fixed.values()).count(False) == len(variations)


def test_duct_can_be_built_as_a_single_sweep(pilot):
    # An independent construction catches coincident surface errors in STEP comparison.
    with BuildLine() as path:
        Line((0, 0, 0), (18, 0, 0))
        ThreePointArc((18, 0, 0), (18 + 26 / sqrt(2), 0, 26 - 26 / sqrt(2)), (44, 0, 26))
        Line((44, 0, 26), (44, 0, 42))
        ThreePointArc((44, 0, 42), (44, 22 - 22 / sqrt(2), 42 + 22 / sqrt(2)), (44, 22, 64))
        Line((44, 22, 64), (44, 42, 64))
    tube = sweep(Plane.YZ * (Circle(10) - Circle(8)), path.line)
    cuff = Cylinder(13, 8) - Cylinder(9, 10) - (Cylinder(14, 2) - Cylinder(12, 4))
    tube += Pos(4, 0, 0) * Rot(0, 90, 0) * cuff
    tube += Pos(44, 38, 64) * Rot(90, 0, 0) * cuff
    length = 54 + 24 * pi
    expected = pi * (36 * length + 2 * (69 * 8 - 25 * 2))
    assert tube.volume == pytest.approx(expected)
    parts = [{"name": "tube", "id": "tube", "params": []}]
    assert all(pilot.score("duct", parts, lambda *_: step(tube)).values())
    # Same volume, area and bounding box, but the outlet groove is 1 mm off.
    rebuilt = tube + Pos(44, 38, 64) * Rot(90, 0, 0) * (Cylinder(13, 2) - Cylinder(12, 4))
    shifted = rebuilt - Pos(44, 37, 64) * Rot(90, 0, 0) * (Cylinder(14, 2) - Cylinder(12, 4))
    assert shifted.volume == pytest.approx(expected)
    assert not all(pilot.score("duct", parts, lambda *_: step(shifted)).values())
    blocked = tube + Pos(44, 0, 34) * Cylinder(9, 1)
    assert not all(pilot.score("duct", parts, lambda *_: step(blocked)).values())
