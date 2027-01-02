"""Things that roll, fall and stack, against answers that are in every book. Rapier gives a wrong one without an error when its settings
are wrong: 80 of 80 marbles became 3 by the seams between triangles, and a rod rolled a quarter of its way because lengths were in meters."""

import itertools
import math

import numpy as np
import pytest

from nurb import _native, job_runs, jobs, playing

UP = (0.0, 0.0, 0.0, 1.0)
ACROSS = (math.sqrt(0.5), 0.0, 0.0, math.sqrt(0.5))  # a rod lying along y
NONE = np.zeros((0, 3)), np.zeros((0, 3), np.uint32)
BIG = [-1e4] * 3, [1e4] * 3


def slope(degrees, along=60, across=8, long=600.0, wide=60.0):
    """A strip that falls along x, in uneven triangles like those of a real design."""
    rng, tilt, points = np.random.default_rng(1), math.tan(math.radians(degrees)), []
    for n in range(along + 1):
        for y in np.linspace(-wide / 2, wide / 2, across + 1):
            x = n * long / along + (rng.uniform(-0.3, 0.3) * long / along if 0 < n < along else 0)
            points.append((x, y, -x * tilt))
    at = lambda n, j: n * (across + 1) + j  # noqa: E731
    faces = [face for n in range(along) for j in range(across) for face in ((at(n, j), at(n + 1, j), at(n, j + 1)), (at(n, j + 1), at(n + 1, j), at(n + 1, j + 1)))]
    return _native.Stage(np.array(points), np.array(faces, np.uint32), [], None, *BIG)


def box(low, high):
    points = np.array(list(itertools.product(*zip(low, high))), float)
    return points, np.array([(0, 1, 3), (0, 3, 2), (4, 6, 7), (4, 7, 5), (0, 4, 5), (0, 5, 1), (2, 3, 7), (2, 7, 6), (0, 2, 6), (0, 6, 4), (1, 5, 7), (1, 7, 3)], np.uint32)


def let(stage, parts, at, turned=UP, speed=(0.0, 0.0, 0.0), down=(0.0, 0.0, -9.81), grip=0.3, bounce=0.0, rolling=0.0, stiff=0.0, grams=10.0, seconds=0.5, step=playing.STEP, film=0.0):
    """One thing, or several at several places. What `Stage.run` says."""
    many = at if isinstance(at, list) else [at]
    starts = [(tuple(map(float, one)), turned, speed, 0.0) for one in many]
    return stage.run([(parts, grams)] * len(many), [], (starts, down, (grip, grip), bounce, rolling, stiff, 1.0), (step, seconds, 4, film, None, None))


def ball(r):
    return [("ball", [r], [], (0.0, 0.0, 0.0), UP)]


def rod(r, long):
    return [("cylinder", [r, long / 2], [], (0.0, 0.0, 0.0), UP)]


@pytest.mark.parametrize("parts,turned,height,part,off", [
    (ball(8), UP, 8, 5 / 7, 0.02), (ball(3), UP, 3, 5 / 7, 0.03), (rod(7.25, 50), ACROSS, 7.25, 2 / 3, 0.05), (rod(3, 40), ACROSS, 3, 2 / 3, 0.06), (rod(11, 2), ACROSS, 11, 2 / 3, 0.03),
])
def test_what_is_round_rolls_down_a_slope_as_far_as_a_book_says(parts, turned, height, part, off):
    tilt = math.radians(6)
    ends = let(slope(6), parts, (40, 0, -40 * math.tan(tilt) + height / math.cos(tilt) + 0.01), turned, grip=0.6)[0]
    assert (ends[0][0][0] - 40) / math.cos(tilt) == pytest.approx(0.5 * part * 9810 * math.sin(tilt) * 0.25, rel=off)


@pytest.mark.parametrize("grip", [0.15, 0.3])
def test_a_block_slides_as_its_friction_lets_it(grip):
    tilt = math.radians(25)
    lies = (0.0, math.sin(tilt / 2), 0.0, math.cos(tilt / 2))
    ends = let(slope(25), [("box", [10, 7, 4], [], (0.0, 0.0, 0.0), UP)], (40, 0, -40 * math.tan(tilt) + 4 / math.cos(tilt) + 0.01), lies, grip=grip, seconds=0.3)[0]
    assert (ends[0][0][0] - 40) / math.cos(tilt) == pytest.approx(0.5 * 9810 * (math.sin(tilt) - grip * math.cos(tilt)) * 0.09, rel=0.04)


def test_a_standing_rod_tips_where_its_weight_leaves_its_foot():
    """A battery, 14.5 mm wide and 50 mm tall, goes over at 16.2 degrees. Rapier's round foot has four corners, which takes off a degree and a half."""
    flat, goes = slope(0), math.degrees(math.atan(14.5 / 50))
    for which in (0, 20, 45):
        for more, falls in ((-2.5, False), (1, True)):
            tilt, way = math.radians(goes + more), math.radians(which)
            down = (9.81 * math.sin(tilt) * math.cos(way), 9.81 * math.sin(tilt) * math.sin(way), -9.81 * math.cos(tilt))
            high = let(flat, rod(7.25, 50), (300, 0, 25.02), down=down, grip=1.5, seconds=1.5)[0][0][0][2]
            assert (high < 24) == falls, (which, more)


def test_a_round_foot_stands_on_the_table():
    """On Rapier's own endless plane it goes over by itself."""
    point = np.array([[9e3, 0, 0], [9e3, 1, 0], [9e3, 0, 1]], float), np.array([[0, 1, 2]], np.uint32)
    stage = _native.Stage(*point, [], 0.0, *BIG)
    for r, long in ((7.25, 50), (4, 60), (11.6, 2.3), (30, 90)):
        end = let(stage, rod(r, long), (0, 0, long / 2 + 0.05), grip=0.3, seconds=2)[0][0]
        assert end[0][2] == pytest.approx(long / 2, abs=0.05) and end[1] == playing.STILL


def test_what_falls_any_way_round_ends_on_a_side_and_never_hangs_in_the_air():
    flat, rng = slope(0, wide=300), np.random.default_rng(3)
    for r, long in ((7.25, 50.5), (11.6, 2.3), (1.5, 20)):
        for _ in range(12):
            way = rng.normal(size=4)
            end = let(flat, rod(r, long), (300, 0, 40), tuple((way / np.linalg.norm(way)).tolist()), bounce=0.3, rolling=0.01, seconds=4)[0][0]
            assert end[1] == playing.STILL
            assert min(abs(end[0][2] - r), abs(end[0][2] - long / 2)) < 0.15, (r, long, end[0])


def test_a_marble_comes_back_as_high_as_its_bounce_lets_it():
    film = np.frombuffer(let(slope(0), ball(8), (300, 0, 108), bounce=0.5, film=500, seconds=0.5)[4], np.float32).reshape(-1, 7)
    low = (film[:, 2] < 8.6).argmax()
    assert film[low:, 2].max() - 8 == pytest.approx(25, abs=1.5)


def test_a_thing_on_a_hinge_swings_balances_and_is_held_back():
    beam = (*box((-100, -10, -2), (100, 10, 0)), 5.0, (0.0, 0.0, 0.0), (0.0, 1.0, 0.0), (-0.2, 0.2))
    stage = _native.Stage(*NONE, [beam], None, *BIG)
    block = [("box", [4, 4, 4], [], (0.0, 0.0, 0.0), UP)]
    for other, goes in ((48, 1), (52, -1)):  # the same weight 50 mm out on one side
        assert math.copysign(1, let(stage, block, [(50, 0, 4.02), (-other, 0, 4.02)], grip=0.8, seconds=0.8)[2][0]) == goes
    flap = (*box((0, -5, -5), (50, 5, 5)), 10.0, (0.0, 0.0, 0.0), (0.0, 1.0, 0.0), (-0.01, 1.5))
    stage = _native.Stage(*NONE, [flap], None, *BIG)
    for arm, falls in ((20, True), (30, False)):  # its weight sits 25 mm out
        assert (let(stage, ball(1), (5000, 0, 0), stiff=arm)[2][0] > 0.2) == falls
    # A ball without bounce hangs on to a pendulum: what turned before turns after.
    bar, grams, ball_grams = box((-5, -5, -100), (5, 5, 0)), 12.4, 5.0
    stage = _native.Stage(*NONE, [(*bar, grams, (0.0, 0.0, 0.0), (0.0, 1.0, 0.0), (-3.0, 3.0))], None, *BIG)
    film = np.frombuffer(let(stage, ball(8), (-14, 0, -80), speed=(500.0, 0.0, 0.0), down=(0.0, 0.0, 0.0), grip=0, grams=ball_grams, seconds=0.05, film=1000)[4], np.float32).reshape(-1, 2, 7)
    angle = 2 * np.arctan2(film[:, 1, 4], film[:, 1, 6])
    inertia = grams * (100**2 + 10**2) / 12 + grams * 50**2
    assert abs(angle[30] - angle[22]) / 0.008 == pytest.approx(ball_grams * 500 * 80 / (inertia + ball_grams * 80**2), rel=0.03)


@pytest.mark.parametrize("heavy", [1.5, 15, 45])
def test_a_heavy_ball_rests_on_a_light_flap_and_never_sinks_into_it(heavy):
    """Rapier's contacts are springs that go by the weight of the lighter one. Over 30 times as heavy is refused (`playing.worth`)."""
    flap = (*box((0, -15, -2), (60, 15, 0)), 1.5, (0.0, 0.0, 0.0), (0.0, 1.0, 0.0), (-1.5, 0.0))
    ends = let(_native.Stage(*NONE, [flap], None, *BIG), ball(8), (45, 0, 8.2), grams=heavy, rolling=0.02, seconds=1)
    assert ends[0][0][0][2] == pytest.approx(8, abs=0.3) and abs(ends[2][0]) < 0.02


# ---------------------------------------------------------------- the kind


def planned(build, *goes_in, **said):
    plan = playing.plain(jobs.play(*goes_in, **said).said)
    return playing.shape(job_runs.Build(build, None, {}), plan, False), plan


@pytest.fixture(scope="module")
def cup():
    from build123d import Box, Cylinder, Pos

    return Pos(0, 0, 15) * Box(50, 50, 30) - Pos(0, 0, 18) * Cylinder(19, 30)


def inside():
    from build123d import Cylinder, Pos

    return Pos(0, 0, 16) * Cylinder(19, 25)


def test_a_marble_over_a_cup_ends_in_it_and_one_beside_it_does_not(cup):
    marble = jobs.ball(16)
    for x, holds in ((0, True), (40, False)):
        stage, plan = planned(cup, jobs.let_go(marble, at=(x, 0, 60)), must=jobs.settles_in(marble, inside()))
        assert playing.worth(plan, stage) == {"state": "run"} and playing.known(stage, plan) is None
        cases = playing.cases(plan, "first")
        said = playing.judge(plan, cases, playing.run(stage, plan, cases, False))
        assert said["holds"] is holds and said["first"]["worked"] == (12 if holds else 0)
        assert holds or "left the design" in said["first"]["wrong"][0]["why"]


def test_any_number_of_cores_gives_the_same_answer(cup):
    marble = jobs.ball(16)
    stage, plan = planned(cup, jobs.let_go([marble] * 3, at=(5, 0, 60), spread=(12, 12, 2), every=0.2), must=jobs.settles_in(marble, inside()))
    cases = playing.cases(plan, "first")
    assert playing.run(stage, plan, cases, False, hands=1, show=True) == playing.run(stage, plan, cases, False, hands=4, show=True)


def test_a_place_in_the_wall_is_found_before_anything_counts(cup):
    from build123d import Box, Pos

    marble = jobs.ball(16)
    for place in (Pos(22, 0, 10) * Box(4, 4, 4), Pos(0, 0, 100) * Box(20, 20, 20)):
        stage, plan = planned(cup, jobs.let_go(marble, at=(0, 0, 60)), must=jobs.settles_in(marble, place))
        assert "doesn't stay in it" in playing.known(stage, plan)
    stage, plan = planned(cup, jobs.let_go(marble, at=(0, 0, 60)), must=jobs.settles_in(marble, Pos(0, 0, 50) * Box(40, 40, 90)))
    assert playing.worth(plan, stage)["state"] == "cant"


def test_something_far_too_heavy_for_a_piece_on_a_hinge_is_refused():
    from types import SimpleNamespace

    from build123d import Axis, Box, Pos

    flap = Pos(30, 0, 0) * Box(60, 30, 1)  # 2 g
    scene = SimpleNamespace(statics=[Pos(0, 0, -20) * Box(60, 30, 5)], hinges=[SimpleNamespace(solid=flap, axis=Axis.Y, lo=-30, hi=0, at=0, name="flap")])
    for grams, state in ((5, "run"), (300, "cant")):
        thing = jobs.ball(16, grams=grams)
        plan = playing.plain(jobs.play(jobs.let_go(thing, at=(40, 0, 30)), must=jobs.swings("flap", 5)).said)
        assert playing.worth(plan, playing.shape(job_runs.Build(SimpleNamespace(_nurb_scene=scene), None, {}), plan, False))["state"] == state


def test_it_stops_when_it_is_told_to(cup):
    marble = jobs.ball(16)
    stage, plan = planned(cup, jobs.let_go(marble, at=(0, 0, 60)), must=jobs.settles_in(marble, inside()))
    for hands in (1, 3):
        assert playing.run(stage, plan, playing.cases(plan, "last"), False, lambda: True, hands) is None


def test_every_third_of_what_nobody_knows_has_to_hold():
    """A slide that only fails on a slippery print works nine times in ten, and isn't good."""
    plan = {"goals": [{"goal": "settles_in"}]}
    cases = playing.cases(plan, "last")
    outcome = lambda ok: {"goals": [{"ok": ok, "off": 0, "why": "x", "at": [0, 0, 0]}]}  # noqa: E731
    assert playing.judge(plan, cases, [outcome(True)] * 200)["holds"] is True
    assert playing.judge(plan, cases, [outcome(case["grip"] > 0.02) for case in cases])["holds"] is False
    assert playing.judge(plan, cases, [outcome(n > 2) for n in range(200)])["holds"] is True
    assert playing.judge(plan, cases, [outcome(None if n < 9 else True) for n in range(200)])["holds"] is None


def test_what_cannot_be_said_honestly_is_refused_in_a_sentence(cup):
    from build123d import Box, Pos

    marble = jobs.ball(16)
    for wrong, says in (
        (lambda: jobs.play(must=jobs.settles_in(inside())), "what goes in"),
        (lambda: jobs.play(jobs.let_go(marble, at=(0, 0, 60)), must=[]), "what has to happen"),
        (lambda: playing.plain(jobs.play(jobs.let_go(marble, at=(0, 0, 60)), must=jobs.settles_in(jobs.ball(16), inside())).said), "never goes in"),
        (lambda: jobs.settles_in(marble, cup), "hollow"),
        (lambda: playing.plain(jobs.play(jobs.let_go(jobs.disc(10, 1), at=(0, 0, 60)), must=jobs.settles_in(Box(9, 9, 9))).said), "thinner"),
        (lambda: playing.plain(jobs.play(jobs.pour([marble] * 61, Pos(0, 0, 90) * Box(40, 40, 40)), must=jobs.settles_in(inside())).said), "1 to 60"),
        (lambda: jobs.ball(16, of="cheese"), "one of"),
    ):
        with pytest.raises(ValueError, match=says):
            wrong()
    with pytest.raises(TypeError):
        jobs.play(jobs.let_go(marble, at=(0, 0, 60)), must=jobs.settles_in(inside()), friction=0.3)
