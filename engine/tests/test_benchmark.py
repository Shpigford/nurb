"""Offline controls, including plausible wrong parts that still build."""
from io import BytesIO

from build123d import Box, Cylinder, Pos, export_step

from nurb.benchmark import grade, reference, score


def test_mounting_plate():
    plate = reference("plate")
    assert all(grade("plate", Pos(40, 20, 1) * plate).values())
    blind = plate + Pos(30, 0, 0.5) * Cylinder(2.5, 1)
    assert not all(grade("plate", blind).values())
    shifted = Box(80, 40, 4)
    for x in (-29, 31):
        shifted -= Pos(x, 0, 0) * Cylinder(2.5, 6)
    assert not all(grade("plate", shifted).values())


def test_bracket_preserves_everything_else():
    bracket = reference("bracket")
    assert all(grade("bracket", bracket).values())
    misses = grade("bracket", reference("riser") - Pos(0, 16, 28) * Box(80, 4, 8))
    assert misses["Hole centers at X = -26 and 26 mm. Expected −22 and 30 mm."] is False
    assert not all(grade("bracket", Pos(4, 0, 0) * bracket).values())
    assert not all(grade("bracket", bracket - Pos(0, 16, 24) * Box(2, 6, 2)).values())
    assert not all(grade("bracket", bracket + Pos(0, 0, 40) * Box(1, 1, 1)).values())


def test_tray_rebuilds_the_default_and_both_variants():
    assert all(grade("tray", reference("tray")).values())

    def export(part_id, values):
        data = BytesIO()
        export_step(reference("tray", values.get("count", 3)), data)
        return data.getvalue()

    parts = [{"id": "abc", "params": [{"name": "count", "default": 3}]}]
    assert all(score("tray", parts, export).values())
    fixed = export("abc", {})
    checks = score("tray", parts, lambda *_: fixed)
    assert list(checks.values()) == [True, True, False, False]
    parts[0]["params"][0]["default"] = 3.0
    assert not all(score("tray", parts, export).values())
    assert not all(score("tray", parts, lambda *_: None).values())
    assert not all(score("plate", [], export).values())
    assert not all(score("plate", parts * 2, export).values())


def test_grade_real_scratch_exports(tmp_path, monkeypatch):
    import json
    from pathlib import Path
    from test_serve import free_port, serving, post, state_of
    from nurb.benchmark import evaluate

    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    bracket = (Path(__file__).parents[2] / "desktop/benchmarks/parts/bracket.py").read_text(encoding="utf-8")
    tray = """from nurb import *
@part
def tray(count=3):
    body = Box(22 * count + 2, 34, 12)
    for i in range(count):
        body -= Pos(22 * i - 11 * (count - 1), 0, 2) * Box(20, 30, 12)
    return body
"""
    with serving(tmp_path, free_port()) as url:
        port = state_of(tmp_path)["port"]
        for name, source in [("bracket", bracket), ("tray", tray)]:
            project = json.loads(post(f"{url}/api/projects", {"name": name})[2])["id"]
            endpoint = f"{url}/api/projects/{project}/parts/{name}/source"
            post(endpoint, {"source": source})
            if name == "bracket":
                assert not all(evaluate(port, project, name).values())
                post(endpoint, {"source": source.replace("offset=0.0", "offset=4.0")})
            assert all(evaluate(port, project, name).values())


def test_standard_suite_independent_volumes_and_step_round_trips():
    import json
    from math import acos, pi
    from pathlib import Path
    from pytest import approx
    from nurb.benchmark_shapes import VARIANTS

    cases = json.loads((Path(__file__).parents[2] / "desktop/benchmarks/parts/cases.json").read_text(encoding="utf-8"))
    bracket = 80 * 36 * 4 - 2 * pi * 9 * 4
    volumes = {
        "plate": 80 * 40 * 4 - 2 * pi * 2.5**2 * 4,
        "bracket": bracket + 80 * 4 * 20,
        "tray": 68 * 34 * 12 - 3 * 20 * 30 * 10,
        "spacer": pi * (8**2 - 3**2) * 12,
        "counterbore": 50 * 30 * 8 - pi * (2.5**2 * 5 + 5**2 * 3),
        "slot": (70 * 24 - 34 * 8 - pi * 16) * 5,
        "socket": pi * 225 * 18 - (pi * 25 - 25 * acos(3 / 5) + 12) * 14,
        "riser": bracket + 80 * 4 * 28,
        "saddle": (48 * 18 - pi * 12**2 / 2) * 30,
        "pocket": 50 * 32 * 12 - 46 * 28 * 10,
        "flange": pi * (16**2 * 3 + 10**2 * 13 - 6**2 * 16),
        "drain": pi * (32**2 - 9 * 3**2) * 4,
        "rail": 68 * 20 * 4 + 4 * pi * 16 * 12,
        "cap": pi * (14.25**2 * 18 - 12.25**2 * 15),
        "mount": bracket + 80 * 4 * 20 - 2 * pi * 4 * 4,
    }
    assert len(cases) == len(volumes) == 15
    assert [c["id"] for c in cases[:3]] == ["plate", "bracket", "tray"]
    for case in cases:
        name = case["id"]
        assert reference(name).volume == approx(volumes[name])
        key, default, *_ = VARIANTS.get(name, ("", None))
        part = {"id": name, "params": [{"name": key, "default": default}]}

        def export(part_id, values):
            data = BytesIO()
            export_step(reference(part_id, values.get(key, default)), data)
            return data.getvalue()

        checks = score(name, [part], export)
        assert all(checks.values()), (name, checks)
        if key:
            fixed = export(name, {})
            assert not all(score(name, [part], lambda *_: fixed).values())
        else:
            assert not all(grade(name, Box(10, 10, 10)).values())


def test_wrong_side_and_placement_are_detected_even_at_the_correct_volume():
    from build123d import Rot

    for case in ("counterbore", "flange", "cap", "saddle", "socket"):
        assert not all(grade(case, Rot(180, 0, 0) * reference(case)).values())
    for case in ("riser", "pocket", "mount"):
        assert not all(grade(case, Pos(0.5, 0, 0) * reference(case)).values())


def test_advanced_solid_volumes_variants_and_step_round_trips():
    import json
    from math import pi, sqrt
    from pathlib import Path

    from build123d import Rot
    from pytest import approx
    from nurb.benchmark_shapes import VARIANTS

    cases = json.loads((Path(__file__).parents[2] / "desktop/benchmarks/parts/advanced.json").read_text(encoding="utf-8"))
    assert [c["id"] for c in cases] == ["enclosure", "clevis", "elbow"]

    def volume(case, value):
        if case == "enclosure":
            outside = ((value + 6) * 44 - (4 - pi) * 25) * 18
            cavity = ((value + 2) * 40 - (4 - pi) * 9) * 16
            return outside - cavity + 4 * pi * (9 - 1.2**2) * 6 - 10 * 7 * 2
        if case == "clevis":
            base = (64 * 40 - 2 * pi * 9) * 6
            ears = 16 * (24 * 26 + 72 * pi - 16 * pi)
            recesses = 3 * pi * (49 - 16) + 4 * (sqrt(3) / 2 * 13**2 - 16 * pi)
            return base + ears - recesses
        return 44 * pi * (34 + 16 * pi) + 10 * pi * (225 - 144)

    for case in cases:
        name = case["id"]
        key, default, *others = VARIANTS.get(name, ("", None))
        parts = [{"id": name, "params": [{"name": key, "default": default}]}]
        builds = []

        def export(part_id, values):
            builds.append(values)
            value = values.get(key, default)
            shape = reference(part_id, value)
            assert shape.volume == approx(volume(part_id, value))
            data = BytesIO()
            export_step(shape, data)
            return data.getvalue()

        checks = score(name, parts, export)
        assert all(checks.values()), (name, checks)
        assert builds == [{}] + [{key: v} for v in others]
        solid = reference(name)
        assert not all(grade(name, Pos(0.1, 0, 0) * solid).values())
        # Same volume, but port on the back, recesses swapped, or outlet on the left.
        assert not all(grade(name, Rot(0, 0, 180) * solid).values())
        if key:
            fixed = export(name, {})
            assert not all(score(name, parts, lambda *_: fixed).values())
