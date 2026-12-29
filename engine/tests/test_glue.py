"""glued(): the glue is on the list, the step says what it goes between, and the pieces really touch."""

import re

import pytest

from nurb import checks, engine_run, instructions

BOX = """from nurb import *

@assembly
def box(ply=12.0, gap=0.0, glue=GLUE):
    def side(name, solid):
        return made(solid, "sheet", name, material="1/2 in plywood")
    bottom = side("Bottom", Pos(0, 0, ply / 2) * Box(200, 120, ply))
    front, back = (side("Side", Pos(0, y, 50 + gap) * Box(200, ply, 100)) for y in (-60 - ply / 2, 60 + ply / 2))
    left, right = (side("End", Pos(x, 0, 50) * Box(ply, 120 + 2 * ply, 100)) for x in (-100 - ply / 2, 100 + ply / 2))
    EXTRA
    return [bottom, front, back, left, right, *more]
"""
ALL = "more = []\n    glued(bottom, front, back, left, right, glue=glue)"


def build(tmp_path, extra=ALL, glue=None, source=BOX, **values):
    parts = tmp_path / "parts"
    parts.mkdir(exist_ok=True)
    (parts / "box.py").write_text(source.replace("GLUE", repr(glue)).replace("EXTRA", extra))
    return engine_run._build_in_process(tmp_path, "box", values, defer_render=True)


def steps(found):
    return instructions.assembly_plan(found["glb_bytes"], "Box", lambda name: name, found["stats"].get("hardware") or ())


def words(found):
    return [step["text"] for step in steps(found) if step["heading"].isdigit()]


def bought(found):
    return [(row["name"], row["count"]) for row in found["stats"]["making"]["rows"] if row["how"] == "bought"]


def test_the_list_has_the_glue_and_each_step_says_what_it_joins(tmp_path):
    found = build(tmp_path)
    assert found["error"] is None and not [f for f in found["findings"] if f["rule"] in ("glue", "panel_loose")]
    assert bought(found) == [("Wood glue", 0)]
    print(words(found))
    plan = steps(found)
    assert {"name": "Wood glue", "count": 0} in plan[0]["needs"]["things"]
    for step in plan:
        assert ("Wood glue" in step["uses"]) == ("Glue " in step["text"])


@pytest.mark.parametrize("glue, extra, said", [
    ("waterproof wood glue", ALL, [("Waterproof wood glue", 0)]),
    (None, ALL.replace("[]", "[made(Pos(0, 0, 50) * Box(100, 40, 40), 'ordered', 'Block', material='steel')]").replace("glued(bottom", "glued(*more, bottom"), [("Glue", 0)]),
])
def test_the_glue_is_named_when_it_matters(tmp_path, glue, extra, said):
    found = build(tmp_path, extra, glue)
    assert bought(found) == said
    print(words(found))
    assert any("with waterproof wood glue." in text for text in words(found)) == bool(glue)


def test_a_piece_that_touches_nothing_is_said(tmp_path):
    extra = "more = [side('Shelf', Pos(0, 0, 200) * Box(80, 80, ply))]\n    glued(bottom, front, back, left, right, *more)"
    found = build(tmp_path, extra)
    [one] = [f for f in found["findings"] if f["rule"] == "glue"]
    assert one["severity"] == checks.FAIL and "Shelf" in one["message"] and "touch" in one["message"]
    assert not any(re.match("Glue .*shelf", text) for text in words(found))


def test_an_edge_is_not_enough_for_glue(tmp_path):
    extra = "more = [side('Lip', Pos(0, -60 - ply - 10, 105) * Box(100, 20, 10))]\n    glued(more[0], front)"
    [one] = [f for f in build(tmp_path, extra)["findings"] if f["rule"] == "glue"]
    assert "Lip" in one["message"] and "only an edge" in one["message"]


def test_a_hole_somewhere_else_is_no_reason_to_call_an_edge_a_joint(tmp_path):
    extra = "more = [side('Lip', Pos(0, -60 - ply - 10, 105) * Box(100, 20, 10))]\n    front = side('Side', front - Pos(60, 0, 30) * Rot(90, 0, 0) * Cylinder(4, 400))\n    glued(more[0], front)"
    assert [f for f in build(tmp_path, extra)["findings"] if f["rule"] == "glue"]


@pytest.mark.parametrize("piece", [
    "made(Pos(0, 0, 12 + 20) * Box(80, 0.3, 40), 'cutter', 'Divider', material='white card')",  # thinner than half a mm, on its edge
    "side('Leg', Pos(0, 0, 12 + 20) * Cylinder(10, 40))",
])
def test_thin_and_round_pieces_stand_on_a_real_joint(tmp_path, piece):
    found = build(tmp_path, f"more = [{piece}]\n    glued(more[0], bottom)")
    assert not [f for f in found["findings"] if f["rule"] == "glue"] and any(re.fullmatch(r"Glue the .+ to the bottom\.", text) for text in words(found))


def test_a_felt_foot_or_vinyl_holds_no_panel(tmp_path):
    extra = """more = [made(Pos(0, 0, -1.5) * Cylinder(8, 3), "bought", "Felt pad for wood floors"), made(Pos(0, -72.1, 50) * Box(60, 0.2, 20), "cutter", "Name", material="white vinyl")]
    glued(bottom, more[0])
    glued(front, more[1])"""
    found = build(tmp_path, extra)
    [loose] = [f for f in found["findings"] if f["rule"] == "panel_loose"]
    assert "Side" in loose["message"] and bought(found)[-1] == ("Glue", 0)


@pytest.mark.parametrize("open", [0, 30])
def test_a_hinged_piece_may_be_glued_before_it_is_hung(tmp_path, open):
    extra = f"""more = [side("Lip", Pos(0, -30, 106 + 12) * Box(100, 20, ply))]
    lid = side("Lid", Pos(0, 0, 106) * Box(200, 144, ply))
    if {open} == 0:
        glued(lid, more[0])
    else:
        glued(lid, front)
    more.append(hinge(lid, Axis((0, 72, 106), (1, 0, 0)), (-90, 0), at=-{open}))"""
    assert build(tmp_path, extra)["error"] is None


def test_the_glue_is_called_what_the_design_calls_it(tmp_path):
    found = build(tmp_path, glue="Titebond III")
    assert bought(found) == [("Titebond III", 0)] and any(text.endswith("with Titebond III.") for text in words(found))


def test_a_tray_that_is_done_is_glued_by_its_own_step_alone(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "tray.py").write_text("""from nurb import *

@assembly
def tray(glue="card glue"):
    net = made(Pos(0, 0, 0.15) * Box(60, 60, 0.3), "cutter", "Net", material="white card")
    block = made(Pos(0, 0, 10.3) * Box(40, 40, 20), "sheet", "Block", material="pine")
    glued(net)
    glued(net, block, glue=glue)
    return [net, block]
""")
    source = """from nurb import *

@assembly
def box():
    base = made(Pos(0, 0, -6) * Box(300, 100, 12), "sheet", "Base", material="1/2 in plywood")
    one, two = Pos(-80, 0, 0) * use("tray"), Pos(80, 0, 0) * use("tray", glue="hot glue")
    glued(base, one, two)
    return [base, one, two]
"""
    said = words(build(tmp_path, source=source))
    assert sum("tabs" in text for text in said) == 2, said
    assert any("with hot glue" in text for text in said) and any("with card glue" in text for text in said), said


def test_screws_and_dowels_go_with_glue(tmp_path):
    extra = """dowels = [made(Pos(x, -60, 6) * Rot(90, 0, 0) * Cylinder(3, 20), "bought", "6 mm wood dowel") for x in (-50, 50)]
    bottom, front = (side(n, p - dowels[0] - dowels[1]) for n, p in (("Bottom", bottom), ("Side", front)))
    glued(bottom, front, *dowels)
    more = dowels"""
    found = build(tmp_path, extra)
    print(words(found), found["error"])
    assert bought(found) == [("6 mm wood dowel", 2), ("Wood glue", 0)]
    assert any("Glue the wood dowels in place." in text for text in words(found))


def test_a_folded_card_piece_can_be_glued_to_itself(tmp_path):
    source = """from nurb import *

@part
def box():
    return card()

def card():
    net = made(Pos(0, 0, 0.15) * Box(100, 60, 0.3), "cutter", "Gift box", material="white card")
    glued(net)
    return net
"""
    found = build(tmp_path, source=source)
    assert found["error"] is None and bought(found) == [("Glue", 0)]


def test_a_net_is_folded_in_its_step_and_the_last_picture_shows_it_folded(tmp_path):
    source = """from nurb import *

@assembly
def box():
    nets = []
    for n, name in enumerate(("Lid", "Base")):
        net = made(Pos(0, 80 * n, 0.15) * Box(100, 60, 0.3), "cutter", name, material="white card")
        glued(net, glue="tape")
        nets.append(net)
    return [*nets, obstacle(Pos(200, 0, 30) * Box(30, 30, 60), "Folded box"), obstacle(Pos(300, 0, 30) * Box(30, 30, 60), "A gift")]
"""
    found = build(tmp_path, source=source)
    assert found["error"] is None
    assert sum("Fold it and glue its tabs with tape." in text for text in words(found)) == 2, words(found)
    (done,) = [step for step in steps(found) if step["heading"] == "Done"]
    low, high = instructions._span(done["pictures"][0][0].meshes)
    assert (round(float(low[0])), round(float(high[0]))) == (185, 215)


@pytest.mark.parametrize("extra, said", [
    ("more = []\n    glued(bottom)", "at least two pieces"),
    ("more = []\n    glued([bottom, front])", "the pieces themselves"),
    ("more = []\n    glued(bottom, front)\n    front = Pos(0, 1, 0) * front", "exactly as you return them"),
    ("more = []\n    glued(bottom, front, glue=3)", "the name to ask for"),
])
def test_a_wrong_call_is_refused_with_the_fix(tmp_path, extra, said):
    assert said in build(tmp_path, extra)["error"]


PRINTS = """from nurb import *

@assembly
def box(gap=0.0):
    a, b = use("tile"), Pos(0, 0, 10 + gap) * use("tile")
    glued(a, b, glue="super glue")
    return [a, b]
"""


def test_two_prints_are_glued_in_their_step_and_stay_a_print(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "tile.py").write_text("from nurb import *\n\n@part\ndef tile():\n    return Box(20, 20, 10)\n")
    found = build(tmp_path, source=PRINTS)
    assert found["error"] is None and "making" not in found["stats"]
    assert any("super glue" in text for text in words(found)), words(found)
    assert {"name": "Super glue", "count": 0} in engine_run._print_in_process(tmp_path, "box")["beside"]
    assert "touch" in next(f["message"] for f in build(tmp_path, source=PRINTS, gap=1.0)["findings"] if f["rule"] == "glue")


def test_a_smaller_assembly_is_glued_on_as_one(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "drawer.py").write_text("""from nurb import *

@assembly
def drawer():
    base = made(Pos(0, 0, 6) * Box(100, 80, 12), "sheet", "Drawer base", material="1/2 in plywood")
    back = made(Pos(0, 46, 40) * Box(100, 12, 80), "sheet", "Drawer back", material="1/2 in plywood")
    glued(base, back)
    return [base, back]
""")
    source = """from nurb import *

@assembly
def box():
    drawer = use("drawer")
    face = made(Pos(0, -46, 40) * Box(140, 12, 80), "sheet", "Face", material="1/2 in plywood")
    foot = made(Pos(0, 0, -6) * Box(60, 60, 12), "sheet", "Foot", material="1/2 in plywood")
    glued(drawer, face, foot)
    return [drawer, face, foot]
"""
    found = build(tmp_path, source=source)
    print(words(found), found["error"], found["findings"])
    assert not [f for f in found["findings"] if f["rule"] == "glue"]
    assert sum(text.startswith("Glue ") or "Glue it" in text for text in words(found)) == 3


def test_a_step_is_a_sentence_with_what_the_build_knows(tmp_path):
    """Which pieces it stands between, and what its screws go through. A screw goes in along itself, however near its side is to the edge."""
    source = """from nurb import *

@assembly
def rack():
    def cut(name, solid, holes=()):
        for hole in holes:
            solid -= hole
        return made(solid, "sheet", name, material="3/4 in plywood")
    def screw(x, y, z):
        turn = Rot(0, -90 if x > 0 else 90, 0)
        return Pos(x, y, z) * turn * (Pos(0, 0, 25) * Cylinder(2, 50) + Pos(0, 0, 1) * Cylinder(4, 2)), Pos(x, y, z) * turn * Pos(0, 0, 25) * Cylinder(2.3, 50.2)
    drives = [screw(x, y, z) for x in (-118, 118) for y in (-40, 40) for z in (105, 125)]
    holes = [hole for _, hole in drives]
    sides = [cut("Side", Pos(x, 0, 70) * Box(18, 120, 140), holes) for x in (-109, 109)]
    rails = [cut("Rail", Pos(0, y, 115) * Box(200, 18, 50), holes) for y in (-40, 40)]
    strip = cut("Front strip", Pos(0, -69, 20) * Box(236, 18, 40))
    glued(*sides, *rails, strip)
    return [*sides, *rails, strip, *(made(one, "bought", "#8 × 2 in wood screw") for one, _ in drives)]
"""
    found = build(tmp_path, source=source.replace("def rack", "def box"))
    assert found["error"] is None
    said = words(found)
    assert "Glue and screw the two rails (B) between the sides with 8 wood screws, 4 on each side. They go through the sides into the rails." in said
    # Its ends are level with both sides, and it lies in front of them.
    assert "Glue the front strip (A) to the sides." in said


def test_a_plural_is_one_that_people_use():
    assert [instructions._plural(one) for one in ("step stool foot", "Shelf", "rail", "box", "caster with brake", "steel bar, 308 mm")] == ["step stool feet", "Shelves", "rails", "boxes", "casters with brake", "steel bars, 308 mm"]


def test_a_piece_called_the_stag_has_one_article():
    assert [instructions._the(one) for one in ("The stag", "lid", "Piece 2")] == ["the stag", "the lid", "Piece 2"]


def test_a_screw_goes_in_along_itself_however_near_its_side_is_to_an_edge(tmp_path):
    """The way out across it is shorter than the way out along it, and nobody can put a screw in sideways."""
    source = """from nurb import *

@assembly
def box():
    side, rail = Pos(-109, 0, 70) * Box(18, 60, 140), Pos(0, 0, 115) * Box(200, 18, 50)
    screws = [Pos(-118, 0, z) * Rot(0, 90, 0) * (Pos(0, 0, 25) * Cylinder(2, 50) + Pos(0, 0, 1) * Cylinder(4, 2)) for z in (105, 134)]
    for screw in screws:
        side, rail = side - screw, rail - screw
    return [made(side, "sheet", "Side", material="3/4 in plywood"), made(rail, "sheet", "Rail", material="3/4 in plywood"), *(made(one, "bought", "#8 × 2 in wood screw") for one in screws)]
"""
    leaves, _ = instructions._leaves(build(tmp_path, source=source)["glb_bytes"])
    instructions._called(leaves.values(), str, "Box")
    assert [item["way"].round(3).tolist() for item in instructions._in_reach(leaves).values()] == [[1, 0, 0]] * 2


def test_a_screw_in_a_box_that_leans_goes_in_along_itself_too(tmp_path):
    """Leaned back by 15 degrees, a straight line beside the screw has its head at one end as well, and a screwdriver can't come along that."""
    source = """from nurb import *

@assembly
def box():
    lean = Rot(15, 0, 0)
    case, back = Box(66, 40, 60) - Pos(0, 2, 0) * Box(60, 40, 54), Pos(0, 21, 0) * Box(66, 2, 60)
    screws = [Pos(x, 22, 28.5) * Rot(-90, 0, 0) * (Pos(0, 0, 0.9) * Cylinder(2.3, 1.8) + Pos(0, 0, -3) * Cylinder(1.25, 6)) for x in (-27, 27)]
    return [made(lean * case, "sheet", "Case", material="Card"), made(lean * back, "sheet", "Back", material="Card"), *(made(lean * one, "bought", "M2.5 screw") for one in screws)]
"""
    leaves, _ = instructions._leaves(build(tmp_path, source=source)["glb_bytes"])
    instructions._called(leaves.values(), str, "Box")
    assert [item["way"].round(3).tolist() for item in instructions._in_reach(leaves).values()] == [[0, -0.966, -0.259]] * 2


def test_a_name_of_two_words_keeps_its_capitals_in_a_sentence(tmp_path):
    named = BOX.replace('"Bottom"', '"Earl Grey floor"').replace('"End"', '"Leg A"')
    said = " ".join(words(build(tmp_path, source=named)))
    assert "the Earl Grey floor" in said and "earl Grey" not in said
    assert "leg A" in said, said  # a letter is no name
