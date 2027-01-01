"""Does it stand: only what surely tips over is said, and each design that does has a twin that doesn't."""

import pytest

from nurb import engine_run, standing

LAMP = """from nurb import *

@assembly
def desk_lamp(foot=44.0):
    base = Pos(0, 0, 5) * Cylinder(foot / 2, 10)
    pole = made(Pos(0, 0, 177.5) * Cylinder(6, 335), "ordered", "Pole", material="aluminum")
    shade = made(Pos(0, 0, 330) * (Cylinder(70, 40) - Pos(0, 0, -5) * Cylinder(66, 40)), "ordered", "Shade", material="steel")
    table = obstacle(Pos(0, 0, -10) * Box(600, 400, 20), "Your table")
    return [table, base, pole, shade]
"""

ARM = """from nurb import *

@assembly
def arm_lamp(foot=120.0, out=0.0):
    base = Pos(0, 0, 10) * Box(foot, foot, 20)
    pole = made(Pos(0, 0, 120) * Box(12, 12, 200), "ordered", "Pole", material="aluminum")
    arm = made(Pos(0, 12.5, 214) * Box(12, 12, 12) + Pos(0, 12.5, 325) * Box(10, 10, 220) + Pos(0, 12.5, 440) * Box(50, 12, 30), "ordered", "Arm", material="steel")
    return [base, pole, hinge(arm, Axis((0, 12.5, 214), (0, 1, 0)), through=(0, 90), at=0, name="arm", step=15)]
"""

DRAWER = """from nurb import *

@assembly
def cabinet(open=0.0, deep=200.0):
    drive("open", through=(0, 180), step=20)
    t = 12
    def cut(name, solid):
        return made(solid, "sheet", name, material="12 mm plywood")
    case = [cut("Side", Pos(x, 0, 150) * Box(t, deep, 300)) for x in (-150, 150)]
    case += [cut("Top", Pos(0, 0, 306) * Box(312, deep, t)), cut("Bottom", Pos(0, 0, 100) * Box(288, deep, t))]
    drawer = made(Pos(0, -open, 200) * Box(286, deep - 4, 150), "bought", "Steel drawer")
    return [*case, drawer]
"""

BOOKEND = """from nurb import *

@part
def bookend(foot=12.0, height=180.0):
    return Pos(0, 0, height / 2) * Box(6, 100, height) + Pos(foot / 2, 0, 2) * Box(foot, 100, 4)
"""


def told(tmp_path, source, name, others=(), **values):
    parts = tmp_path / "parts"
    parts.mkdir(exist_ok=True)
    for other, text in others:
        (parts / f"{other}.py").write_text(text, encoding="utf-8")
    (parts / f"{name}.py").write_text(source, encoding="utf-8")
    found = engine_run._build_in_process(tmp_path, name, values, defer_render=True)
    assert found["error"] is None, found["traceback"]
    return [f["message"] for f in found["findings"] if f["rule"] == "standing"]


def test_a_heavy_shade_on_a_small_foot(tmp_path):
    [said] = told(tmp_path, LAMP, "desk_lamp")
    assert said.startswith("A light push at the top tips it over. A wider foot, the") and not any(c.isdigit() for c in said), "no number for the person"
    assert told(tmp_path, LAMP, "desk_lamp", foot=220.0) == []


def test_a_narrow_bookend(tmp_path):
    assert len(told(tmp_path, BOOKEND, "bookend")) == 1
    assert told(tmp_path, BOOKEND, "bookend", foot=90.0) == []


def test_an_arm_all_the_way_out(tmp_path):
    [said] = told(tmp_path, ARM, "arm_lamp")
    assert said.startswith("With the arm moved all the way, it tips over toward the right")
    assert told(tmp_path, ARM, "arm_lamp", foot=420.0) == []


def test_a_drawer_pulled_open(tmp_path):
    [said] = told(tmp_path, DRAWER, "cabinet")
    assert said.startswith("With the steel drawer moved all the way, it tips over toward the front")
    assert told(tmp_path, DRAWER.replace("Steel drawer", "Drawer"), "cabinet") == [], "nobody knows what this drawer weighs"


@pytest.mark.parametrize("change", [
    ('"Your table"', '"Your wall"'),  # it hangs there
    ("[table, base", '[table, obstacle(Pos(0, 32.5, 200) * Box(300, 20, 400), "Row of books"), base'),  # it leans on that
    ('Pos(0, 0, -10) * Box(600, 400, 20)', "Pos(0, 0, -40) * Box(600, 400, 20)"),  # it hovers, so nobody knows how it stands
    ("[table, base", '[table, made(Pos(0, 0, 0.5) * Box(20, 20, 1), "bought", "Double-sided tape, 20 mm piece"), base'),
])
def test_nothing_is_said_when_it_is_not_clear_how_it_stands(tmp_path, change):
    assert told(tmp_path, LAMP.replace(*change), "desk_lamp") == []


def test_a_piece_of_another_design_stands_only_on_the_printer(tmp_path):
    whole = "from nurb import *\n\n@assembly\ndef shelf_of_books():\n    return [use('bookend')]\n"
    assert told(tmp_path, BOOKEND, "bookend", [("shelf_of_books", whole)]) == []


def test_the_name_has_to_say_that_it_stands():
    stands = lambda name: bool(standing.STANDS.search(name)) and not standing.HELD.search(name)  # noqa: E731
    assert all(map(stands, ("desk lamp", "plant stand", "bookend", "phone stand")))
    assert not any(map(stands, ("wall lamp", "lamp shade", "table leg", "lamp base", "under desk stand", "tool holder", "coat hook")))


def test_a_board_taped_into_its_box_beside_a_glass(tmp_path, monkeypatch):
    """Tape inside holds nothing to the table, a cable lies where it likes, and what stands beside a glass stands."""
    source = """from nurb import *

@assembly
def waterer(high=260.0):
    box = Pos(0, 0, high / 2) * (Box(26, 60, high) - Box(20, 54, high - 6))
    tape = made(Pos(-9.5, 0, high - 60) * Box(1, 20, 20), "bought", "Double-sided tape, 20 mm piece")
    cells = made(Pos(-4, 0, high - 60) * Box(10, 50, 60), "ordered", "Cells", material="steel")
    cable = made(Pos(80, 0, 40) * Box(2, 2, 30), "bought", "Sensor cable, 200 mm")
    glass = obstacle(Pos(120, 0, 50) * Cylinder(35, 100), "A drinking glass")
    return [glass, box, tape, cells, cable]
"""
    [said] = told(tmp_path, source, "waterer")
    assert said.startswith("A light push")
    assert told(tmp_path, source.replace("Pos(-9.5, 0, high - 60) * Box(1, 20, 20)", "Pos(0, 0, 0.5) * Box(20, 40, 1)"), "waterer") == [], "taped down"
    monkeypatch.setattr(standing, "look", lambda *_: 1 / 0)
    assert told(tmp_path, source, "waterer") == [], "and an estimate that fails keeps nobody from the build"


CREATURE = """from nurb import *
from nurb.electronics import *

@assembly
def desk_figure(turned=False, deep=30.0, drawn=0):
    kind = known("clue")
    at = Pos(0, 0, 60) * Rot(90, 0, 0) * Rot(0, 0, 180 if turned else 0)
    body = Pos(0, 0, 45) * Box(70, deep, 90) - Pos(0, 0, 47) * Box(64, deep - 6, 90)
    clue = device(kind, at * true_shape(kind), called="clue", front="-Y", top="-Z" if turned else "+Z")
    charger = device(known("charger"), called="charger")
    plug(charger, clue, {"USB": "USB", "GND": "USB GND"})
    cable = []
    if drawn:  # out of the top and down the back, through a clip half way down when it is 2
        cable = [power_cable(charger, clue, via=[(0, 65, 105), (0, 65, 15)])]
    if drawn == 2:
        body += Pos(0, 50, 45) * Box(10, 40, 8) - Pos(0, 65, 45) * Cylinder(2.1, 20)
    return [body, clue, *cable, obstacle(Pos(0, 0, -5) * Box(200, 200, 10), "Your desk")]
"""


def test_a_cable_out_of_its_top_tips_a_small_thing_over(tmp_path):
    said = told(tmp_path, CREATURE, "desk_figure")
    assert len(said) == 1 and said[0].startswith("With the cable plugged in, it tips over ") and "The cable leaves 91 mm up, and the foot is only 30 mm deep" in said[0], said
    assert told(tmp_path, CREATURE, "desk_figure", turned=True) == [], "it leaves at the foot"
    assert told(tmp_path, CREATURE, "desk_figure", deep=160.0) == [], "and a wide foot holds it"
    assert len(told(tmp_path, CREATURE, "desk_figure", drawn=1, deep=75.0)) == 1, "a cable that only hangs down behind it is held by nothing there"
    assert told(tmp_path, CREATURE, "desk_figure", drawn=2, deep=75.0) == [], "and a clip lower down takes its pull"


def test_a_stand_that_shows_a_scanned_thing_is_looked_at_too():
    """The scan is triangles and no solid, and nurb gave up on the whole question."""
    import trimesh
    from build123d import Box

    from nurb.assembly import show_with
    from nurb.objects import Scan

    thing = trimesh.creation.box((70, 8, 150))
    thing.apply_translation((0, 0, 85))
    assert standing.findings(show_with(Box(100, 80, 20), Scan("phone", thing)), "phone_stand", None, "pla") == []
