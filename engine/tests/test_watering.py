"""Water that stays and water that runs through, against what a book or a sum by hand says."""

import base64
import json
import math

import numpy as np
import pytest

from nurb import Box, Cone, Cylinder, Plane, Polygon, Pos, Sphere, extrude, _native, job_runs, jobs, watering
from nurb.checks import Context
from nurb.job_runs import Build


def played(solid, said):
    plan = watering.plain(said.said)
    shape = watering.shape(Build(solid, Context(), {}), plan, False)
    cases = watering.cases(plan, "first")
    return plan, shape, cases, watering.run(shape, plan, cases, False, show=True)


def told(solid, said):
    plan, shape, cases, ran = played(solid, said)
    assert watering.worth(plan, shape) == {"state": "run"}
    assert watering.known(shape, plan) is None
    return watering.judge(plan, cases, ran)


def tray(long=100.0, wide=60.0, deep=10.0, wall=2.0):
    return Pos(0, 0, (deep + wall) / 2) * Box(long, wide, deep + wall) - Pos(0, 0, wall + deep / 2 + 1) * Box(long - 2 * wall, wide - 2 * wall, deep + 2)


def test_a_plate_keeps_a_puddle_at_the_most_and_a_tray_what_fits_in_it():
    # Level, as deep as a puddle gets. Nobody knows how deep that is, so nurb doesn't say that it drains.
    plate = told(Box(100, 60, 3), jobs.water(jobs.drains(), ml=30))
    assert plate["holds"] is None and plate["first"]["ml"] == [0.0, pytest.approx(100 * 60 * 1.5 / 1000, rel=0.02)]
    plan, shape, cases, ran = played(tray(), jobs.water(jobs.drains()))
    level = next(one for one, case in zip(ran, cases) if case["tilt"] == [0, 0])
    assert level["goals"][0]["number"] == pytest.approx(96 * 56 * 10 / 1000, rel=0.02)
    # A table that is 1 degree off along the long side lets out half of what lies over the lower end.
    off = next(one for one, case in zip(ran, cases) if case["tilt"] == [1, 0])
    assert off["goals"][0]["number"] == pytest.approx((96 * 56 * 10 - 96 * math.tan(math.radians(1)) * 96 / 2 * 56) / 1000, rel=0.02)


def test_a_bowl_cut_from_a_ball_holds_what_a_book_says():
    bowl = Pos(0, 0, 15) * Cylinder(45, 30) - Pos(0, 0, 60) * Sphere(50)
    said = told(bowl, jobs.water(jobs.keeps(40)))
    exact = math.pi * 20**2 * (3 * 50 - 20) / 3 / 1000
    assert said["holds"] is True
    assert said["first"]["ml"][1] == pytest.approx(exact, rel=0.02)
    assert told(bowl, jobs.water(jobs.keeps(60)))["holds"] is False


def test_small_holes_hold_water_back_and_large_ones_dont():
    def dish(hole):
        out = tray()
        for x in (-30, 0, 30):
            out -= Pos(x, 0, 0) * Cylinder(hole / 2, 20)
        return out

    small, large = (told(dish(hole), jobs.water(jobs.drains(), ml=30)) for hole in (2.0, 16.0))
    assert small["first"]["ml"][1] > 20
    assert large["first"]["ml"][1] < small["first"]["ml"][1] / 2
    hole = {"d": 3.0, "long": 1.0}
    assert watering.holds(hole, 1.0) == pytest.approx(4 * 0.0728 / (998 * 9.80665 * 0.003) * 1000)
    assert watering.holds({**hole, "long": 1e9}, 1.0) == pytest.approx(watering.holds(hole, 1.0) / 2)


def test_a_sloping_floor_drains_through_a_gap_and_a_level_one_isnt_sure():
    def dish(fall):
        floor = extrude(Plane.YZ * Polygon((-40, 0), (40, 0), (40, 3 + fall), (-40, 3), align=None), 50, both=True)
        walls = Pos(0, 0, 10) * (Box(100, 80, 20) - Box(94, 74, 30))
        return floor + walls - Pos(0, -40, 3 + 20) * Box(30, 20, 40)

    assert told(dish(6), jobs.water(jobs.drains(), ml=30))["holds"] is True
    assert told(dish(0), jobs.water(jobs.drains(), ml=30))["holds"] is not True


def test_a_hollow_under_a_roof_is_not_guessed_at():
    hollow = Box(60, 60, 40) - Box(50, 70, 30)
    plan, shape, _, _ = played(hollow, jobs.water(jobs.drains()))
    assert watering.worth(plan, shape)["state"] == "cant"


def funnel(spout):
    outer = Pos(0, 0, 45) * Cone(spout / 2 + 2, 47, 50) + Pos(0, 0, 10) * Cylinder(spout / 2 + 2, 22)
    return outer - Pos(0, 0, 45.01) * Cone(spout / 2, 45, 50) - Pos(0, 0, 10) * Cylinder(spout / 2, 60)


def test_a_funnel_gives_as_much_as_falls_out_of_it():
    plan, shape, cases, ran = played(funnel(8.0), jobs.water(jobs.runs_through()))
    for case, one in zip(cases, ran):
        by_hand = case["loss"] * math.pi * 0.004**2 * math.sqrt(2 * 9.80665 * 0.071) * 60_000
        assert one["goals"][0]["number"] == pytest.approx(by_hand, rel=0.05)
    assert told(funnel(4.0), jobs.water(jobs.runs_through()))["holds"] is False
    assert told(funnel(16.0), jobs.water(jobs.runs_through()))["holds"] is True


def test_the_compiled_part_fills_hollows_and_refuses_what_isnt_a_map():
    ground = np.zeros((5, 5))
    ground[1:4, 1:4] = 9
    ground[2, 2] = 1
    ground[2, 3] = 4
    level = np.empty(25)
    _native.water_levels(ground, np.zeros((5, 5)), level)
    assert level.reshape(5, 5)[2, 2] == 4
    ground[2, 2] = np.nan
    holds = np.zeros((5, 5))
    holds[2, 2] = 2.5
    _native.water_levels(ground, holds, level)
    assert level.reshape(5, 5)[2, 3] == 4  # lower over the rim than through the hole
    with pytest.raises(ValueError):
        _native.water_levels(ground, np.zeros((5, 4)), level)
    with pytest.raises(ValueError):
        _native.water_levels(ground, np.full((5, 5), np.nan), level)


def test_the_water_is_drawn_into_its_walls_and_over_a_hole_that_holds_it_back():
    dish = tray() - Cylinder(1.0, 20)
    _, shape, cases, ran = played(dish, jobs.water(jobs.drains(), ml=30))
    shown = ran[next(n for n, case in enumerate(cases) if case["tilt"] == [0, 0] and case["skin"] == 1.0)]["show"]["level"]
    level, deep = np.frombuffer(base64.b64decode(shown["rows"]), np.float32).reshape(2, shown["tall"], shown["wide"])
    y, x = (round(-shown["corner"][k] / shown["side"]) for k in (1, 0))
    stands = 30_000 / (96 * 56)  # all that was poured, and not as much as would fit
    assert level[y, x] == pytest.approx(2 + stands, abs=0.15) and deep[y, x] == pytest.approx(stands, abs=0.15)
    wide = np.isfinite(level).any(0).sum() * shown["side"]
    assert 96 < wide < 100 + shown["side"]


DISH = """
from nurb import *
from nurb.jobs import *


@part
def dish(hole=3.0):
    low = (Align.CENTER, Align.CENTER, Align.MIN)
    body = Box(100, 60, 15, align=low) - Pos(0, 0, 3) * Box(94, 54, 20, align=low)
    for x in (-25, 25):
        body -= Pos(x, 0, 0) * Cylinder(hole / 2, 20)
    return body


@job(dish, vary=dict(hole=(2, 40)))
def drains_off(p):
    \"\"\"The soap shouldn't lie in water.\"\"\"
    return water(drains(), ml=30, soapy=True)
"""


def test_a_design_with_such_a_job_goes_through_the_worker(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "dish.py").write_text(DISH, encoding="utf-8")
    small, large = (job_runs.run_in_process(str(tmp_path), "dish", overrides=sizes, check=True)["jobs"][0] for sizes in (None, {"hole": 36.0}))
    assert small["state"] == large["state"] == "ran", small
    json.dumps(small)
    said = watering.judge(small["plan"], watering.cases(small["plan"], "first"), small["outcomes"], large["outcomes"])
    assert said["first"]["holds"] is False and said["first"]["wrong"][0]["why"] == "water stays here"
    assert said["chosen"]["ml"][1] < said["first"]["ml"][0]
