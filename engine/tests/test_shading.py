"""Who looks into the bulb of a lamp, against lines drawn by hand."""

import base64
import math

import numpy as np
import pytest

from nurb import Align, Box, Cylinder, Pos, Rot, jobs, lamp_bulb, shading
from nurb.checks import Context
from nurb.holes import HARDWARE
from nurb.job_runs import Build
from nurb.lamps import BULBS

LOW = (Align.CENTER, Align.CENTER, Align.MIN)


def hanging(below, across=160.0, bulb="A19", turn=False):
    """A round tube open below, whose edge is `below` mm under the lowest point of the bulb that hangs in it."""
    held = HARDWARE.set([])
    try:
        length = BULBS[bulb]["length"]
        tube = Cylinder(across / 2 + 1, below + length + 5, align=LOW) - Pos(0, 0, -1) * Cylinder(across / 2, below + length + 3, align=LOW)
        at = Pos(0, 0, below + length) * Rot(180, 0, 0)
        lamp_bulb(Rot(180, 0, 0) * at if turn else at, bulb)
        solid = Rot(180, 0, 0) * tube if turn else tube
        solid._nurb_hardware = type("Held", (), {"items": list(HARDWARE.get()), "placed": True})()
        return solid
    finally:
        HARDWARE.reset(held)


def told(solid, said, when="first"):
    plan = shading.plain(said.said)
    shape = shading.shape(Build(solid, Context(), {}), plan, False)
    assert shading.worth(plan, shape) == {"state": "run"} and shading.known(shape, plan) is None
    cases = shading.cases(plan, when)
    ran = shading.run(shape, plan, cases, False, show=True)
    return shading.judge(plan, cases, ran), ran


def deep_enough(across, steep, r=30.15, short=1.0):
    """How far a round edge has to reach below the ball of a bulb so that nobody below `steep` degrees sees it: a line that grazes both."""
    a = math.radians(steep)
    gone = (1 - short) * BULBS["A19"]["length"]
    return across / 2 * math.tan(a) + r / math.cos(a) - r - gone


@pytest.mark.parametrize("steep", shading.GLARE)
def test_a_round_edge_hides_the_bulb_from_where_a_line_by_hand_says(steep):
    # The longer bulb hangs lower, so it is the one that shows first.
    by_hand = deep_enough(160, steep)
    long = [(n, case) for n, case in enumerate(shading.cases({}, "first")) if case["glare"] == steep and case["short"] == 1]
    (n, _), = long
    _, above = told(hanging(by_hand - 5), jobs.hides_bulb(high=900))
    _, below = told(hanging(by_hand + 2), jobs.hides_bulb(high=900))
    assert not above[n]["goals"][0]["ok"] and below[n]["goals"][0]["ok"]


def test_a_deep_shade_hides_it_a_shallow_one_doesnt_and_between_them_it_goes_by_the_bulb():
    job = jobs.hides_bulb(high=700)
    assert told(hanging(70), job)[0]["holds"] is True
    shallow = told(hanging(-20), job)[0]
    assert shallow["holds"] is False and shallow["search"] is True
    assert "under the lower edge" in shallow["first"]["wrong"][0]["why"]
    between = told(hanging((deep_enough(160, 15) + deep_enough(160, 30)) / 2), job)[0]
    assert between["holds"] is None and "clear bulb" in between["first"]["unsure"][0]["only"]


def test_an_opening_shows_the_bulb_and_the_place_of_it_is_said():
    lamp = hanging(70)
    held, lamp = lamp._nurb_hardware, lamp - Pos(81, 0, 70 + 30) * Box(20, 40, 40)
    lamp._nurb_hardware = held
    said = told(lamp, jobs.hides_bulb(high=300))[0]
    assert said["holds"] is False
    wrong = said["first"]["wrong"][0]
    assert "through an opening" in wrong["why"]
    assert wrong["at"][0] > 70 and abs(wrong["at"][1]) <= 20.1 and 79 <= wrong["at"][2] <= 121


def test_somebody_who_stands_looks_into_a_shade_that_is_open_above():
    lamp = hanging(60, turn=True)  # a lamp on a tall foot on the table, 60 mm deep above its bulb
    said = lambda *people: told(lamp, jobs.hides_bulb(high=400, people=people))[0]  # noqa: E731
    assert said("sitting")["holds"] is True
    standing = said("standing")
    assert standing["holds"] is False and "over the upper edge" in standing["first"]["wrong"][0]["why"]


def test_a_shade_drawn_the_way_it_prints_is_the_same_lamp():
    job = lambda **more: jobs.hides_bulb(high=700, **more)  # noqa: E731
    used, ran = told(hanging(0), job())
    printed, turned = told(hanging(0, turn=True), job(upside_down=True))
    assert [one["goals"][0]["number"] for one in turned] == pytest.approx([one["goals"][0]["number"] for one in ran], abs=1)
    assert printed["first"]["wrong"][0]["at"][2] == pytest.approx(-used["first"]["wrong"][0]["at"][2], abs=0.5)


def test_light_gets_to_the_eye_or_stays_at_the_shade():
    for below, out in ((-20, True), (70, False)):
        _, ran = told(hanging(below), jobs.hides_bulb(high=700))
        way = ran[-1]["show"]["ways"]
        rows = np.frombuffer(base64.b64decode(way["rows"]), "<f4").reshape(way["count"], len(way["things"]), 7)
        ends, eye = rows[-1, 2:, :3], rows[-1, 0, :3]
        there = np.linalg.norm(ends - eye, axis=1) < 1
        assert way["timeless"] and there.any() == out
        assert (np.hypot(*ends[~there, :2].T) < 82).all()


def test_a_lamp_without_a_bulb_is_not_guessed_at():
    plan = shading.plain(jobs.hides_bulb().said)
    said = shading.worth(plan, shading.shape(Build(Cylinder(50, 80), Context(), {}), plan, False))
    assert said["state"] == "cant" and "lamp_bulb" in said["why"]
    for wrong in ({"over": "bed"}, {"people": "lying"}, {"people": ()}, {"high": -1}):
        with pytest.raises(ValueError):
            jobs.hides_bulb(**wrong)
