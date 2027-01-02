"""What sticks in its guide: the sum against the rule in every book, and whole shapes against the same rule."""

import json

import numpy as np
import pytest

from nurb import Align, Box, Pos, job_runs, jobs, sliding
from nurb.checks import Context
from nurb.job_runs import Build

LOW = (Align.CENTER, Align.MIN, Align.MIN)


def drawer(deep=70.0, grip=70.0, wide=160.0, high=40.0):
    body = Box(wide, deep, high, align=LOW) - Pos(0, 2, 2) * Box(wide - 4, deep - 4, high, align=LOW)
    return body + Pos(0, 0, 20) * Box(2 * grip, 12, 3, align=(Align.CENTER, Align.MAX, Align.MIN))


def case(play=0.4, inside=110.0, wide=160.0, high=40.0):
    return Pos(0, 0, -play - 3) * (
        Box(wide + 2 * play + 6, inside + 3, high + 2 * play + 6, align=LOW) - Pos(0, -1, 3) * Box(wide + 2 * play, inside + 1, high + 2 * play, align=LOW))


def handle(grip):
    return Pos(0, 0, 20) * Box(2 * grip, 12, 3, align=(Align.CENTER, Align.MAX, Align.MIN))


def looked(deep=70.0, grip=70.0, play=0.4, to=50.0):
    plan = sliding.plain(jobs.slides(drawer(deep, grip), along=(0, -1, 0), to=to, by=handle(grip), inside=case(play)).said)
    return plan, sliding.shape(Build(Box(1, 1, 1), Context(), {}), plan, False)


def test_known():
    assert sliding.known(None, None) is None


@pytest.mark.parametrize("beside", [30.0, 50.0, 65.0])
def test_a_drawer_sticks_from_its_length_over_twice_how_far_beside_it_is_pulled(beside):
    _, shape = looked()
    along = np.array((0, -1.0, 0))
    at = np.array((beside, -6.0, shape.middle[2]))  # as high as its middle, so it only turns to the side
    rule = 70 / (2 * beside)
    assert sliding.stuck(shape, along, 0.0, at, rule * 0.97) is None
    on = sliding.stuck(shape, along, 0.0, at, rule * 1.03)
    assert sorted({round(float(y)) for y in on[:, 1]}) == [0, 70]


def test_how_much_play_it_has_hardly_matters():
    at = np.array((60.0, -6.0, 13.0))
    far = [sliding.opens(looked(play=play)[1], np.array((0, -1.0, 0)), 60.0, at, 0.38, 12)[0] for play in (0.2, 0.8)]
    assert far[0] == pytest.approx(far[1], abs=1.5)
    assert far[0] == pytest.approx(70 - 2 * 0.38 * 60, abs=1.5)


def test_pulled_near_its_middle_it_is_far_on_the_safe_side_and_at_its_end_not():
    assert sliding.worth(*looked(deep=110.0, grip=12.0, to=60.0))["state"] == "safe"
    plan, shape = looked()
    assert sliding.worth(plan, shape)["state"] == "run"
    cases = sliding.cases(plan, "first")
    said = sliding.judge(plan, cases, sliding.run(shape, plan, cases, False))
    assert said["holds"] is None and said["search"]  # it sticks when it is rough and not when it is smooth
    assert said["first"]["unsure"][0]["why"].startswith("pulled at its")
    stuck = sliding.run(shape, plan, [case for case in cases if case["grip"] == sliding.GRIP[1]][:1], False, show=True)[0]
    front, back = stuck["show"]["ways"]["marks"]
    assert front[1] == pytest.approx(0, abs=0.5) and back[1] == pytest.approx(70 - stuck["goals"][0]["number"], abs=1)


def test_it_says_what_it_needs():
    plan = sliding.plain(jobs.slides("drawer", along=(0, -1, 0), to=50).said)
    assert "no piece called 'drawer'" in sliding.worth(plan, sliding.shape(Build(Box(1, 1, 1), Context(), {}), plan, False))["why"]
    far = jobs.slides(drawer(), along=(0, -1, 0), to=50, inside=Pos(0, 300, 0) * case())
    plan = sliding.plain(far.said)
    assert "isn't guided" in sliding.worth(plan, sliding.shape(Build(Box(1, 1, 1), Context(), {}), plan, False))["why"]


def test_a_drawer_goes_through_the_worker_by_its_name(tmp_path):
    (tmp_path / "parts").mkdir()
    low = "align=(Align.CENTER, Align.MIN, Align.MIN)"
    for name, text in {
        "tray": f"@part\ndef tray(deep=70.0):\n    return Box(160, deep, 40, {low}) - Pos(0, 2, 2) * Box(156, deep - 4, 40, {low})",
        "shell": f"@part\ndef shell():\n    return Pos(0, 0, -3.4) * (Box(166.8, 113, 46.8, {low}) - Pos(0, -1, 3) * Box(160.8, 111, 40.8, {low}))",
        "chest": """@assembly
def chest(deep=70.0):
    return [use("tray", deep=deep), use("shell")]


@job(chest, vary=dict(deep=(60, 108)))
def opens(p):
    \"\"\"The drawer has to open without sticking, also when I pull at one side.\"\"\"
    return slides("tray", along=(0, -1, 0), to=45)""",
    }.items():
        (tmp_path / "parts" / f"{name}.py").write_text(f"from nurb import *\nfrom nurb.jobs import *\n\n\n{text}\n", encoding="utf-8")
    short, long = (job_runs.run_in_process(str(tmp_path), "chest", overrides=sizes, check=True)["jobs"][0] for sizes in (None, {"deep": 108.0}))
    assert short["state"] == "ran", short
    json.dumps(short)
    first = sliding.judge(short["plan"], sliding.cases(short["plan"], "first"), short["outcomes"])
    assert first["holds"] is None and 15 < first["first"]["mm"][0] < 30
    assert long["state"] == "safe" or sliding.judge(long["plan"], sliding.cases(long["plan"], "first"), long["outcomes"])["holds"] is True
