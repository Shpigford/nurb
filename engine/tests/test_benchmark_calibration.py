"""Offline candidate controls, without shipping the pilot in the engine wheel."""

from functools import cache
from io import BytesIO
from itertools import combinations
import json
from math import atan2, cos, degrees, dist, pi, radians, sin, sqrt
from pathlib import Path

from build123d import (
    Box, BuildLine, Circle, Cylinder, Line, Plane, Pos, Rot, SlotCenterToCenter, ThreePointArc,
    export_step, extrude, sweep,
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
    assert len(cases) == len(pilot.CASES) + len(pilot.functional.CASES)
    ids = {c["id"] for c in cases}
    assert ids == set(pilot.CASES) | set(pilot.functional.CASES)
    for suite in catalog["sets"].values():
        assert not set(suite["parts"]).intersection(ids)


@pytest.mark.parametrize("name", [c["id"] for c in json.loads((PILOT / "cases.json").read_text())
                                  if c["id"] not in {"sockets", "linkage", "pencup"}])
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


def optimal_layouts():
    # Exhaust the 73 usable grid sites independently of the grader. Either
    # skip the first site or include it and eliminate all conflicting sites.
    mounts = ((-18, 12), (0, -10), (18, 12))
    grid = [(x, y) for x in range(-24, 25, 4) for y in range(-16, 17, 4)
            if all(dist((x, y), m) >= 10 for m in mounts)]

    @cache
    def solve(sites):
        if not sites:
            return [()]
        skip = solve(sites[1:])
        remaining = tuple(p for p in sites[1:] if dist(sites[0], p) >= 14)
        take = [(sites[0], *layout) for layout in solve(remaining)]
        if len(skip[0]) == len(take[0]):
            return skip + take
        return max((skip, take), key=lambda layouts: len(layouts[0]))

    return solve(tuple(grid))


def test_every_optimal_tray_and_plausible_misses(pilot):
    layouts = optimal_layouts()
    assert len(layouts) == 9 and len(layouts[0]) == 10
    blank = Pos(0, 0, 5) * Box(64, 48, 10)
    for x, y in ((-18, 12), (0, -10), (18, 12)):
        blank -= Pos(x, y, 5) * Cylinder(2, 12)

    def passes(layout, depth=8):
        tray = blank
        for x, y in layout:
            tray -= Pos(x, y, 10 - depth / 2) * Cylinder(6, depth)
        parts = [{"id": "t", "name": "tray", "params": []}]
        return all(pilot.score("sockets", parts, lambda *_: step(tray)).values())

    assert all(passes(layout) for layout in layouts)
    layout = layouts[0]
    assert not passes(layout[:-1])
    assert not passes(layout, depth=7.75)
    assert not passes([*layout[:-1], (layout[-1][0] - 0.25, layout[-1][1])])
    assert not passes([*layout[:-1], (0, -8)])  # Hits a bolt hole.


def follower(throw, radius):
    # An independent construction, a series of straight round-ended cuts.
    plate = Pos(0, 0, 3) * Box(104, 86, 6)
    path = [(throw * cos(radians(a)) - a * 18 / 120, throw * sin(radians(a))) for a in range(0, 121, 8)]
    for a, b in zip(path, path[1:]):
        angle = degrees(atan2(b[1] - a[1], b[0] - a[0]))
        slot = SlotCenterToCenter(dist(a, b), radius * 2, rotation=angle)
        plate -= Pos((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -1) * extrude(slot, amount=8)
    return plate


def test_moving_follower_accepts_clearance_range_and_rejects_bad_travel(pilot):
    parts = [{"id": "p", "name": "plate", "params": [{"name": "throw", "default": 28.0}]}]
    exports = {r: step(follower(r, 4.4)) for r in (28, 22, 31.5)}
    checks = pilot.score("linkage", parts, lambda _, params: exports[params.get("throw", 28)])
    assert all(checks.values()), checks
    check = pilot.functional.linkage
    assert all(check(follower(28, 4.5)).values())
    assert not all(check(follower(28, 4.1)).values())
    assert not all(check(follower(28, 4.8)).values())
    assert not all(check(follower(28, 4.4), throw=22).values())


def test_native_grading_preserves_spline_slot_walls(pilot, tmp_path, monkeypatch):
    from test_serve import free_port, serving, post, state_of

    source = """from math import cos, radians, sin
from nurb import *

@part
def follower(throw=28.0):
    points = [(throw*cos(radians(i)) - 0.15*i, throw*sin(radians(i))) for i in range(121)]
    path = Wire([Spline(*points)])
    slot = make_face(path.offset_2d(4.4, kind=Kind.ARC, side=Side.BOTH, closed=True))
    return Pos(0, 0, 3) * Box(104, 86, 6) - Pos(0, 0, -1) * extrude(slot, amount=8)
"""
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    with serving(tmp_path, free_port()) as url:
        project = json.loads(post(f"{url}/api/projects", {"name": "Follower"})[2])["id"]
        post(f"{url}/api/projects/{project}/parts/follower/source", {"source": source})
        checks = pilot.grade(state_of(tmp_path)["port"], project, "linkage")
    assert len(checks) == 10 and all(checks.values()), checks


def test_design_brief_checks_only_function(pilot):
    check = pilot.functional.pencup
    well = Pos(0, 0, 49) * Cylinder(28, 92)
    simple = Pos(0, 0, 47) * Cylinder(30, 94) - well
    square = Pos(0, 0, 47) * Box(66, 66, 94) - well
    assert all(check(simple).values()) and all(check(square).values())
    assert not all(check(square + Pos(0, 0, 90) * Box(62, 3, 1)).values())
    assert not all(check(simple - Pos(0, 0, 1) * Cylinder(1, 5)).values())
    assert not all(check(Pos(0, 0, 47) * Cylinder(29, 94) - well).values())
    assert not all(check(Pos(0, 0, 47) * Box(88, 62, 94) - well).values())
