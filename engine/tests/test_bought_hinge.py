"""A hinge from a shop that opens in Move: drawn as two leaves, bought, put on and named as one thing."""

import pytest

from nurb import engine_run, instructions

LEAF = """from nurb import *

PLY = dict(how="sheet", material="3/4 in plywood")

def screws(x, z):
    return [Pos(x, 11, z + d) * Rot(90, 0, 0) * Cylinder(1.5, 16) for d in (-25, 25)]

def fastened(leaf, panel, x, z):
    mine = screws(x, z)
    for one in mine:
        leaf, panel = leaf - one, panel - one
    return leaf, panel, [made(one, "bought", "#6 × 5/8 in wood screw") for one in mine]
"""
DOOR = """
@assembly
def door():
    panel, moving = Pos(100.5, 0, 150) * Box(200, 18, 300), []
    for z in HINGES:
        leaf, panel, mine = fastened(Pos(18.3, 10, z) * Box(28, 2, 76), panel, 18, z)
        moving += [made(leaf, "bought", "Moving leaf, comes with the hinge"), *mine]
    return [made(panel, name="Door", **PLY), *moving]
"""
CABINET = """
@assembly
def cabinet(turn=0.0):
    post, fixed = Pos(-50.5, 0, 150) * Box(100, 18, 300), []
    for z in HINGES:
        still = Pos(-17, 10, z) * Box(28, 2, 76) + Pos(0, 12.5, z) * Cylinder(3, 76)
        still, post, mine = fastened(still, post, -18, z)
        fixed += [made(still, "bought", "3 in hinge"), *mine]
    wing = hinge(use("door"), Axis((0, 12.5, 0), (0, 0, 1)), through=(0, 90), at=turn, name="Door")
    return [made(post, name="Post", **PLY), *fixed, wing]
"""


@pytest.mark.parametrize("hinges, buy, through", [("(50, 250)", 2, "the hinges"), ("(150,)", 1, "the hinge")])
def test_it_is_one_thing_to_buy_and_to_put_on(tmp_path, hinges, buy, through):
    (tmp_path / "parts").mkdir()
    for name, source in (("door", DOOR), ("cabinet", CABINET)):
        (tmp_path / "parts" / f"{name}.py").write_text((LEAF + source).replace("HINGES", hinges))
    found = engine_run._build_in_process(tmp_path, "cabinet", {}, defer_render=True)
    assert found["error"] is None and not [one for one in found["findings"] if one["rule"] in ("motion", "pieces_overlap")], found["findings"]
    assert {row["name"]: row["count"] for row in found["stats"]["making"]["rows"]}["3 in hinge"] == buy
    plan = instructions.assembly_plan(found["glb_bytes"], "Cabinet", lambda name: name, found["stats"].get("hardware") or ())
    said = " ".join(step["text"] for step in plan)
    assert "leaf" not in said.lower() and "leaves" not in said, said
    assert f"They go through {through} into the post." in said, said


FLAP = """from nurb import *

PLY = dict(how="sheet", material="3/4 in plywood")

def leaf_and_screws(leaf, panel, x, y):
    mine = [Pos(x + d, y, 13) * Cylinder(1.5, 16) for d in (-25, 25)]
    for one in mine:
        leaf, panel = leaf - one, panel - one
    return leaf, panel, [made(one, "bought", "#6 × 5/8 in wood screw") for one in mine]
"""
TOP = """
@assembly
def top():
    panel, moving = Pos(0, 110.5, 9) * Box(400, 200, 18), []
    for x in (-150, 150):
        leaf, panel, mine = leaf_and_screws(Pos(x, 18.5, 19) * Box(76, 28, 2), panel, x, 18)
        moving += [made(leaf, "bought", "Moving leaf, comes with the hinge"), *mine]
    lips = [made(Pos(x, 110, -9) * Box(18, 100, 18), name="Lip", **PLY) for x in (-100, 100)]
    screws = [made(Pos(x, 110, -5) * Cylinder(1.5, 26), "bought", "#8 × 1 in wood screw") for x in (-100, 100)]
    top = panel - screws[0] - screws[1]
    return [made(top, name="Top", **PLY), *(made(lip - one, name="Lip", **PLY) for lip, one in zip(lips, screws)), *screws, *moving]
"""
BENCH = """
@assembly
def bench(lift=0.0):
    ledge, fixed = Pos(0, -40.5, 9) * Box(400, 60, 18), []
    for x in (-150, 150):
        still = Pos(x, -17, 19) * Box(76, 28, 2) + Pos(x, 0, 21.5) * Rot(0, 90, 0) * Cylinder(3, 76)
        still, ledge, mine = leaf_and_screws(still, ledge, x, -18)
        fixed += [made(still, "bought", "3 in hinge"), *mine]
    flap = hinge(use("top"), Axis((0, 0, 21.5), (1, 0, 0)), through=(0, 90), at=lift, name="Top")
    return [made(ledge, name="Ledge", **PLY), *fixed, flap]
"""


def test_no_screw_of_a_hinge_goes_in_before_the_hinge(tmp_path):
    (tmp_path / "parts").mkdir()
    for name, source in (("top", TOP), ("bench", BENCH)):
        (tmp_path / "parts" / f"{name}.py").write_text(FLAP + source)
    found = engine_run._build_in_process(tmp_path, "bench", {}, defer_render=True)
    assert found["error"] is None, found["error"]
    plan = [step for step in instructions.assembly_plan(found["glb_bytes"], "Bench", lambda name: name.capitalize(), found["stats"].get("hardware") or ()) if step["heading"].isdigit()]
    said = [step["text"] for step in plan]
    on = next(n for n, step in enumerate(plan) if "3 in hinge" in step["uses"])
    assert not any("#6 × 5/8 in wood screw" in step["uses"] for step in plan[:on]), said
    assert sum("through the hinges into" in text for text in said) == 1, said
