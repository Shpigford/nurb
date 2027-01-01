"""The order somebody can really build it in, where taking the finished thing apart from the top down gives another one."""

import json

import pypdfium2
import pytest

from nurb import buildable, builder, cutlist, engine_run, instructions, places, sheets, step_moves

WOOD = '''from nurb import *

def cut(body, name):
    return made(body, "sheet", name, material="10 mm plywood")

def screw(x, y, z, turn=(0, 0, 0)):
    return made(Pos(x, y, z) * Rot(*turn) * (Pos(0, 0, -12) * Cylinder(1.5, 24) + Pos(0, 0, -1) * Cylinder(3, 2)), "bought", "M3 x 24 mm wood screw")

'''
# The shelf and the rail sit in pockets of both ends, which are one piece made twice.
SHELF = '''@assembly
def thing():
    shelf = Pos(0, 0, 20) * Box(204, 60, 10)
    rail = Pos(0, 30, 60) * Box(204, 10, 30)
    end = Box(10, 100, 100) - [Pos(x, y, z) * Box(5, wide, tall) for x in (-5, 5) for y, z, wide, tall in ((30, 10, 10.1, 30.1), (0, -30, 60.1, 10.1))]
    ends = [Pos(x, 0, 50) * end for x in (-105, 105)]
    return [cut(shelf, "Shelf"), cut(rail, "Rail"), *(cut(end, "End") for end in ends)]
'''
BOX = '''IN_USE = {"up": "+Z"}

@assembly
def thing():
    floor = cut(Pos(0, 0, 5) * Box(120, 100, 10), "Floor")
    walls = [cut(Pos(0, y, 35) * Box(120, 10, 50), "Long wall") for y in (-45, 45)] + [cut(Pos(x, 0, 35) * Box(10, 80, 50), "Short wall") for x in (-55, 55)]
    lid, lip = cut(Pos(0, 0, 65) * Box(120, 100, 10), "Lid"), cut(Pos(0, 0, 55) * Box(99, 79, 10), "Lid lip")
    glued(floor, *walls)
    glued(lid, lip)
    return [floor, *walls, lid, lip, obstacle(Pos(0, 0, 25) * Box(40, 40, 25), "Tea bags")]
'''
# The apron's screws go in from behind, where the panel lies on their heads, and the panel stands lower.
BEHIND = '''@assembly
def thing():
    post = Pos(0, 0, 50) * Box(60, 10, 100)
    apron = Pos(0, 10, 90) * Box(60, 10, 20)
    panel = Pos(0, 20, 50) * Box(60, 10, 100)
    floor = Pos(0, 10, -5) * Box(100, 80, 10)
    screws = [screw(x, 15, 90, (-90, 0, 0)) for x in (-20, 20)]
    for s in screws:
        post, apron = post - s, apron - s
    return [cut(floor, "Floor"), cut(post, "Post"), cut(apron, "Apron"), cut(panel, "Panel"), *screws]
'''
# Each side lies on the heads of the screws that hold the other.
CIRCLE = '''@assembly
def thing():
    riser = Box(200, 10, 100)
    front, back = Pos(0, -45, 0) * Box(12, 80, 100), Pos(0, 45, 0) * Box(12, 80, 100)
    to_back, to_front = [screw(0, -5, z, (90, 0, 0)) for z in (10, 30)], [screw(0, 5, z, (-90, 0, 0)) for z in (-10, -30)]
    for s in (*to_back, *to_front):
        riser, front, back = riser - s, front - s, back - s
    return [cut(riser, "Riser"), cut(front, "Front side"), cut(back, "Back side"), *to_back, *to_front]
'''
# A piece in a case without an opening.
SHUT = '''@assembly
def thing():
    return [made(Box(100, 100, 100) - Box(80, 80, 80), "bought", "Steel case"), cut(Pos(0, 0, -35) * Box(50, 50, 10), "Divider")]
'''


@pytest.fixture
def steps(tmp_path):
    """[(what it says, what goes on, why nurb has no way in)] of each step."""
    def of(design):
        (tmp_path / "parts").mkdir()
        path = tmp_path / "parts" / "thing.py"
        path.write_text(WOOD + design)
        plan = instructions.assembly_plan(builder.to_glb(builder.build(path)[0]), "Thing", str.capitalize, source=path.read_text())
        ids = places.ids(plan)
        told = json.loads(json.dumps(step_moves.told(plan, ids)[0]))["steps"]
        return [(step["text"], step["uses"], told[i].get("still")) for i, step in zip(ids, plan) if step["heading"].isdigit()]

    return of


def test_the_rail_goes_in_before_the_second_of_two_ends_with_one_name(steps):
    found = steps(SHELF)
    order = [name for _, uses, _ in found for name in uses]
    assert order.index("End") < order.index("Rail") < len(order) - 1 - order[::-1].index("End")
    assert not any(still == "blocked" for *_, still in found)
    assert "one end" in found[0][0] and "the other end" in found[-1][0]


def test_a_lid_is_glued_by_itself_and_goes_on_last_after_what_is_in_the_box(steps):
    texts = [text for text, *_ in steps(BOX)]
    assert texts[0].startswith("Build the lid first.") and "Glue" in texts[1]
    assert "Tea bags" in texts[-2] and texts[-1].startswith("Put the lid in its place") and "Nothing here is glued" in texts[-1]
    assert not any("lid" in text.lower() for text in texts[2:-1])


def test_what_lies_on_a_screw_goes_on_after_it(steps):
    uses = [names for _, names, _ in steps(BEHIND)]
    assert next(n for n, names in enumerate(uses) if "M3 x 24 mm wood screw" in names) < next(n for n, names in enumerate(uses) if "Panel" in names)


@pytest.mark.parametrize("design, told", [(CIRCLE, True), (BEHIND, False), (SHELF, False)])
def test_screws_that_no_order_can_reach_are_told(tmp_path, design, told):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "thing.py").write_text(WOOD + design)
    found = [f["message"] for f in engine_run._build_in_process(tmp_path, "thing", defer_render=True)["findings"] if f["rule"] == "screw_reach"]
    assert bool(found) == told and all("Front side" in one and "Back side" in one for one in found)


@pytest.mark.parametrize("design, last", [
    (CIRCLE, "You can’t get a screwdriver to the screws: the front side covers their heads."), (SHUT, "The divider can’t get in here: the steel case is in the way."), (BEHIND, None), (SHELF, None), (BOX, None),
])
def test_a_step_that_cant_be_done_says_so_there_and_no_other_does(tmp_path, monkeypatch, design, last):
    monkeypatch.setattr(buildable, "LONG", 60)  # s. A busy computer takes longer than a build waits
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "thing.py").write_text(WOOD + design)
    found = engine_run._build_in_process(tmp_path, "thing", defer_render=True)
    plan = [step for step in instructions.assembly_plan(found["glb_bytes"], "Thing", str.capitalize, findings=found["findings"]) if step["heading"].isdigit()]
    assert [step.get("wrong") for step in plan] == [None] * (len(plan) - 1) + [last]
    assert last is None or "turn or tilt" not in plan[-1]["text"]


def test_the_cut_list_warns_at_the_piece_it_is_about(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "thing.py").write_text(WOOD + CIRCLE)
    found = engine_run._build_in_process(tmp_path, "thing", defer_render=True)
    plan = sheets.made(found["stats"], found["findings"], found["glb_bytes"], {"units": "mm"})
    at, about = cutlist._warned(plan, {"A": 1, "B": 1, "C": 1}, True)
    assert about == {"B", "C"} and any("cover each other’s screws" in text for text in at["B"]) and not at.keys() - {"B"}
    with pypdfium2.PdfDocument(cutlist.pdf(plan, "Thing")) as pdf:  # which reads its own sizes back, and a warning can have sizes too
        assert "cover each other’s screws" in " ".join(" ".join(page.get_textpage().get_text_bounded() for page in pdf).split())
