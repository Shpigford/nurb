"""A hand on what stands on a desk: the sums against answers worked out by hand, and nurb's own phone stand."""

import base64
import json
import math

import numpy as np
import pytest

from nurb import Box, Cylinder, Plane, Pos, Sphere, builder, job_runs, jobs, starters, touching
from nurb.checks import Context
from nurb.job_runs import Build

G = touching.G


def block(x, y, z):
    return Pos(0, 0, z / 2) * Box(x, y, z)


def played(solid, said, when="first"):
    plan = touching.plain(said.said)
    shape = touching.shape(Build(solid, Context(), {}), plan, False)
    cases = touching.cases(plan, when)
    return plan, shape, cases, touching.run(shape, plan, cases, False)


def test_a_plain_block_tips_at_its_weight_times_half_its_depth_over_its_height():
    _, shape, cases, ran = played(block(40, 60, 100), jobs.push(at=(-20, 0, 100), toward=(1, 0, 0)))
    for case, outcome in zip(cases, ran):
        grams = shape.grams[:, case["print"]].sum()
        assert outcome["goals"][0]["number"] == pytest.approx(grams / 1000 * G * 20 / 100, abs=0.002)
    assert shape.grams[:, 1].sum() == pytest.approx(40 * 60 * 100 * 1.24e-3, rel=1e-3)


def test_a_push_down_over_the_foot_never_tips_and_one_beside_it_does():
    assert played(block(40, 60, 100), jobs.push(at=(10, 0, 100), toward=(0, 0, -1)))[3][0]["goals"][0]["number"] == 99.0
    hull, low = touching.feet(np.array([(0, 0, 0), (40, 0, 0), (40, 60, 0), (0, 60, 0), (20, 30, 80)], float))
    # 200 g with its middle 20 mm behind the edge, pressed 30 mm in front of it
    least, out = touching.tips([200.0], np.array([(20, 30, 50)], float), hull, low, np.array([(70.0, 30, 60)]), np.array((0, 0, -1.0)))
    assert least[0] == pytest.approx(0.2 * G * 20 / 30)
    assert out[0].tolist() == [1, 0]


def test_what_slides_first():
    assert touching.slides([100.0, 200.0], np.array((1.0, 0, 0)), 0.3) == pytest.approx(0.3 * 0.3 * G)
    # Pressed down steeper than the friction allows, it stays however hard.
    assert touching.slides([300.0], np.array((0.1, 0, -0.995)), 0.3) == math.inf


LEAN = math.radians(65)
UP, INTO = np.array((math.cos(LEAN), 0, math.sin(LEAN))), np.array((math.sin(LEAN), 0, -math.cos(LEAN)))


def wide(*points):
    """Each place at both ends of something 60 mm wide."""
    return np.array([point + np.array((0, y, 0)) for point in points for y in (-30, 30)])


def test_what_leans_over_an_edge_is_held_by_its_lip_as_a_lever_says():
    # A phone of 170 g at 65 degrees: its foot on a floor against a lip, and its back on an edge 90 mm up. A finger is 143 mm up.
    places, ways = wide(0 * UP, 0 * UP, 90 * UP), np.repeat([(0, 0, 1.0), (1.0, 0, 0), -INTO], 2, axis=0)
    weight = 0.17 * G
    most = touching.held(places, ways, 170.0, 73.5 * UP, 143 * UP, INTO, 0.0)
    # It goes as soon as its foot lifts off the floor. Then only the lip pushes there, and about the edge the moments are:
    lip = weight * math.tan(LEAN)
    assert most == pytest.approx((weight * math.cos(LEAN) * (90 - 73.5) + lip * math.sin(LEAN) * 90) / (143 - 90), rel=1e-3)
    # Without a lip it slides away by itself on a slippery floor.
    assert touching.held(places[[0, 1, 4, 5]], ways[[0, 1, 4, 5]], 170.0, 73.5 * UP, 143 * UP, INTO, 0.05) == 0


def in_the_stand(stand, tall=147.0, wide=71.5, thick=8.0, angle=65.0, seat=0.0):
    """A phone in nurb's stand, off its largest leaning face."""
    lean = math.radians(angle)
    up, behind = np.array((math.cos(lean), 0, math.sin(lean))), np.array((math.sin(lean), 0, -math.cos(lean)))
    back = max((face for face in stand.faces() if abs(np.dot(tuple(face.normal_at()), -behind) - 1) < 1e-4), key=lambda face: face.area)
    at = np.array(tuple(back.center()))
    foot = at + up * ((seat - at[2]) / up[2])
    foot[1] = 0
    return Plane(origin=tuple(foot + up * tall / 2 - behind * thick / 2), x_dir=(0, 1, 0), z_dir=tuple(-behind)).location * Box(wide, tall, thick)


OLD = """
import math
from nurb import *

@part
def stand(t=5.0):
    lean = math.radians(65)
    foot, run, rise = 17, 90 * math.cos(lean), 90 * math.sin(lean)
    back = foot + run + rise * 0.4
    frame = Polygon((foot, t), (back, t), (foot + run, t + rise), align=None)
    frame -= offset(frame, -t)
    side = Rectangle(back, t, align=Align.MIN) + Rectangle(t, t + 10, align=Align.MIN) + frame
    return Pos(-back / 2, 35, 0) * extrude(Plane.XZ * side, 70)
"""


def told(solid, phone):
    plan, shape, cases, ran = played(solid, jobs.touch(phone, grams=(170, 240)))
    assert touching.worth(plan, shape) == {"state": "run"}
    assert touching.known(shape, plan) is None
    return touching.judge(plan, cases, ran), ran


def test_the_old_phone_stand_tips(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "stand.py").write_text(OLD)
    old = builder.build(tmp_path / "parts" / "stand.py")[0]
    said, ran = told(old, in_the_stand(old, seat=5.0))
    assert said["holds"] is False and said["search"]
    assert {"scroll"} <= {one["goal"] for one in said["first"]["wrong"]}
    assert any("backward" in one["why"] for one in said["first"]["wrong"])


def test_the_phone_stand_people_start_from_holds_a_tap_and_a_scroll():
    stand = builder.build(starters.path("phone_stand"))[0]
    said, ran = told(stand, in_the_stand(stand, seat=30.0))
    assert said["first"]["wrong"] == []
    for name in ("tap", "scroll", "stays_in"):
        assert all(goal["ok"] for one in ran for goal in one["goals"] if goal["name"] == name), name


def test_what_only_stands_on_a_plate_tips_out_by_itself():
    thing = Pos(0, 0, 5 + 75) * Box(60, 20, 150)
    plan, shape, cases, ran = played(block(200, 200, 5), jobs.touch(thing, grams=170))
    by_hand = 0.17 * G * 10 / (150 * (1 - touching.EDGE))
    for case, outcome in zip(cases, ran):
        goal = next(goal for goal in outcome["goals"] if goal["name"] == "stays_in")
        assert goal["ok"] is False
        if case["grip"]:  # on a slippery plate a tap at its corner turns it round before that
            assert goal["number"] == pytest.approx(by_hand, abs=0.002)
    assert touching.judge(plan, cases, ran)["holds"] is False


def test_it_refuses_what_it_cant_be_honest_about():
    thing = Pos(0, 0, 105) * Box(60, 20, 150)  # 25 mm over the plate
    plan, shape, _, _ = played(block(200, 200, 5), jobs.touch(thing, grams=170))
    assert touching.worth(plan, shape)["state"] == "cant"
    with pytest.raises(ValueError, match="flat side"):
        touching.plain(jobs.touch(Sphere(30), grams=100).said)


def test_a_plain_block_takes_the_knock_that_it_does_by_hand():
    """Its weight has to get up over its edge, sqrt(2 m g rise I) / height."""
    _, shape, cases, ran = played(block(40, 60, 100), jobs.knocked())
    grams, rise = 40 * 60 * 100 * 1.24e-3, math.hypot(20, 50) - 50
    about = grams * ((40**2 + 100**2) / 12 + 20**2 + 50**2)
    by_hand = math.sqrt(2 * grams * G * 1000 * rise * about) / 85 / 1000
    assert [one["goals"][0]["number"] for one, case in zip(ran, cases) if case["print"]][0] == pytest.approx(by_hand, rel=0.01)


def test_a_wider_foot_takes_a_harder_knock_and_only_a_comparison_is_said():
    thin, wide = (Pos(0, 0, 50) * Cylinder(30, 100) - Pos(0, 0, 53) * Cylinder(28, 100) + Pos(0, 0, 1.5) * Cylinder(foot, 3) for foot in (30, 45))
    plan, shape, cases, first = played(thin, jobs.knocked(holding=Pos(0, 0, 78) * Cylinder(20, 145), grams=(0, 90)))
    assert touching.worth(plan, shape) == {"state": "run"}
    chosen = played(wide, jobs.knocked(holding=Pos(0, 0, 78) * Cylinder(20, 145), grams=(0, 90)))[3]
    said = touching.judge(plan, cases, first, chosen)
    assert said["may_say"] == "compare" and "worked" not in said["first"]
    assert "N" not in json.dumps(said["first"]).split()  # no strength is told
    low, high = said["chosen"]["times"]
    assert 1.5 < low <= high < 3
    plan, shape, _, _ = played(block(100, 100, 60), jobs.knocked())
    assert touching.worth(plan, shape) == {"state": "safe"}


def filmed(shown):
    rows = np.frombuffer(base64.b64decode(shown["rows"]), np.float32).reshape(shown["count"], -1, 7)
    return rows, shown["things"]


def test_what_tips_is_recorded_turning_about_the_edge_of_its_foot():
    solid = block(40, 60, 100)
    plan = touching.plain(jobs.push(at=(-20, 0, 100), toward=(1, 0, 0)).said)
    shape = touching.shape(Build(solid, Context(), {}), plan, False)
    shown = touching.run(shape, plan, touching.cases(plan, "first")[:1], False, show=True)[0]["show"]["ways"]
    rows, things = filmed(shown)
    assert [one["called"] for one in things] == ["finger"] and shown["pieces"] == [0]
    last = rows[-1, 1].astype(float)
    turn = 2 * math.degrees(math.atan2(np.linalg.norm(last[3:6]), last[6]))
    assert turn == pytest.approx(90, abs=0.5)  # it lies on its side
    assert last[4] > 0  # over to +x
    for row in rows[:, 1].astype(float):  # the edge never leaves its place
        edge = touching._turn(np.array([(20.0, 0, 0)]), np.array((0, 1.0, 0)), 2 * math.atan2(row[4], row[6]))[0] + row[:3]
        assert np.allclose(edge, (20, 0, 0), atol=1e-2)


STOOD = """
from nurb import *
from nurb.jobs import *


@part
def block(deep=30.0):
    return Pos(0, 0, 50) * Box(deep, 60, 100)


@job(block, vary=dict(deep=(25, 90)))
def stays(p):
    \"\"\"It may not fall over when I push it near its top.\"\"\"
    return push(at=(-p.deep / 2, 0, 95), toward=(1, 0, 0))
"""


def test_a_design_with_such_a_job_goes_through_the_worker(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "block.py").write_text(STOOD, encoding="utf-8")
    first, wider = (job_runs.run_in_process(str(tmp_path), "block", overrides=sizes, check=True)["jobs"][0] for sizes in (None, {"deep": 60.0}))
    assert first["state"] == wider["state"] == "ran", first
    json.dumps(first)
    said = touching.judge(first["plan"], touching.cases(first["plan"], "first"), first["outcomes"], wider["outcomes"])
    assert first["outcomes"][0]["goals"][0]["number"] < wider["outcomes"][0]["goals"][0]["number"]
    assert said["chosen"]["times"][0] > 3


def test_the_pieces_of_an_assembly_count_together(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "foot.py").write_text("from nurb import *\n\n@part\ndef foot():\n    return Pos(0, 0, 5) * Box(80, 60, 10)\n", encoding="utf-8")
    (tmp_path / "parts" / "post.py").write_text("from nurb import *\n\n@part\ndef post():\n    return Pos(0, 0, 60) * Box(10, 60, 100)\n", encoding="utf-8")
    (tmp_path / "parts" / "both.py").write_text("from nurb import *\n\n@assembly\ndef both():\n    return [use('foot'), use('post')]\n", encoding="utf-8")
    both = builder.build(tmp_path / "parts" / "both.py")[0]
    _, shape, cases, ran = played(both, jobs.push(at=(-5, 0, 110), toward=(1, 0, 0)))
    solid = (80 * 60 * 10 + 10 * 60 * 100) * 1.24e-6
    heavy = next(one for one, case in zip(ran, cases) if case["print"])
    assert heavy["goals"][0]["number"] == pytest.approx(solid * G * 40 / 110, rel=0.01)
    assert shape.pieces == [0, 1]


@pytest.mark.parametrize("back_height", [70.0, 90.0, 115.0])
def test_the_finger_is_on_the_screen_however_short_the_back_is(back_height):
    stand = builder.build(starters.path("phone_stand"), {"back_height": back_height})[0]
    _, shape, _, _ = played(stand, jobs.touch(in_the_stand(stand, seat=30.0), grams=170))
    assert shape.into == pytest.approx(INTO, abs=1e-3)


@pytest.mark.parametrize("turned", [1, -1])
def test_a_screen_that_stands_straight_is_away_from_what_holds_it(turned):
    holder = block(80, 80, 5) + Pos(turned * 6, 0, 45) * Box(4, 80, 90) + Pos(turned * -6, 0, 10) * Box(4, 80, 20)
    _, shape, _, _ = played(holder, jobs.touch(Pos(0, 0, 80) * Box(8, 70, 150), grams=170))
    assert shape.into == pytest.approx((turned, 0, 0), abs=1e-3)
