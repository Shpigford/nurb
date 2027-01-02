"""The Instructions button: the order, the way each part goes on and what holds it, read
off a build. What a page says is tested here, and that it draws in test_document.py."""

import inspect
import re

import pytest

from nurb import builder, instructions, pieces
from nurb.holes import bill

PARTS = {
    # Inserts in the front and the back, so no one view shows them both.
    "floor": """
@part
def floor():
    body = Box(60, 60, 12)
    for y, turn in ((-30, -90), (30, 90)):
        body -= fasten(Pos(0, y, 0) * Rot(turn, 0, 0), "M3", "insert", insert_dia=4.0, insert_length=4)
    return body
""",
    # One screw into the floor, one into the roof, which goes on later.
    "wall": """
@part
def wall():
    body = Box(30, 4, 60)
    for z in (-24, 24):
        body -= fasten(Pos(0, -2, z) * Rot(-90, 0, 0), "M3", "countersink", depth=4, screw=8)
    return body
""",
    "shed": """
@assembly
def shed():
    return [use("floor"), Pos(0, -32, 24) * use("wall"), Pos(0, 0, 48) * use("floor"), Pos(0, 32, 24) * Rot(0, 0, 180) * use("wall")]
""",
    "jar": """
@part
def jar():
    neck, _ = thread(40, 13)
    return Pos(0, 0, 20) * Cylinder(25, 40) + Pos(0, 0, 40) * neck
""",
    "cap": """
@part
def cap():
    _, hole = thread(40, 13)
    return Pos(0, 0, 8) * Cylinder(26, 16) - hole
""",
    "screw_jar": """
@assembly
def screw_jar():
    return [use("jar"), Pos(0, 0, 40) * use("cap")]
""",
    "pot": """
@part
def pot():
    bead, _ = snap_ring(60, at=Plane((0, 0, 34)))
    return Pos(0, 0, 20) * Cylinder(30, 40) - Pos(0, 0, 23) * Cylinder(27, 40) + bead
""",
    "lid": """
@part
def lid():
    _, groove = snap_ring(60, at=Plane((0, 0, 34)), on_this_part=False)
    return Pos(0, 0, 37) * Cylinder(33, 14) - Pos(0, 0, 35) * Cylinder(30.2, 10) - groove
""",
    "snap_pot": """
@assembly
def snap_pot():
    return [use("pot"), use("lid")]
""",
    # The catch is on an arm beside the lid, so both rails and the arm say that it slides.
    "slide_box": """
@part
def slide_box(lid=False):
    blank = Pos(0, 0, 35) * Box(80, 80, 70) - Pos(0, 0, 37.4) * Box(64, 64, 70)
    base, slid = sliding_lid(blank, 8, 5)
    seat = Plane(origin=(42.9, -40.6, 65), x_dir=(0, 1, 0), z_dir=(0, 0, 1))
    arm, catch = snap_arm(36, 2.4, 5, depth=1.4, at=seat, often=True, release=True, taper=False, on_this_part=lid)
    grip = Pos(2.3, -44.6, 67.5) * Box(84.6, 8, 5) + Pos(0, -37.6, 67.5) * Box(48, 8, 5)
    return slid + grip + arm if lid else base - catch - Pos(0, -40, 65) * Rot(90, 0, 0) * Cylinder(14, 20)
""",
    "snap_slide": """
@assembly
def snap_slide():
    return [use("slide_box"), use("slide_box", lid=True)]
""",
    "case": """
@part
def case():
    return Pos(0, 0, 20) * Box(60, 80, 40) - Pos(0, -4, 20) * Box(52, 80, 32)
""",
    "drawer": """
@part
def drawer(deep=70.0):
    return Pos(0, 0, 5) * Box(50, deep, 10)
""",
    "bracket": """
@part
def bracket():
    return Box(30, 60, 6, align=(Align.CENTER, Align.CENTER, Align.MAX)) + Pos(0, 25, -60) * Box(30, 6, 114)
""",
    # The cup only stands on the desk: nothing goes up into it.
    "under": """
@assembly
def under():
    screws = [made(Pos(x, y, -6) * (Cylinder(2, 16, align=(Align.CENTER, Align.CENTER, Align.MIN)) + Cylinder(4, 3, align=(Align.CENTER, Align.CENTER, Align.MAX))), "bought", "4 × 16 mm wood screw") for x in (-80, 80) for y in (-20, 0)]
    return [Pos(-80, 0, 0) * use("bracket"), Pos(80, 0, 0) * use("bracket"), *screws, obstacle(Pos(0, 0, 9) * Box(300, 200, 18), "Desk top"), obstacle(Pos(0, 0, 60) * Cylinder(30, 80), "Cup")]
""",
    "tab": """
@part
def tab():
    return Box(40, 40, 6, align=(Align.CENTER, Align.CENTER, Align.MAX)) - wall_screw_hole(Pos(0, 0, -6), depth=6, into="wood", length=20)
""",
    "ceiling": """
@assembly
def ceiling():
    return [use("tab"), obstacle(Pos(0, 0, 9) * Box(300, 200, 18), "Cabinet bottom")]
""",
    # The player can only sit in the case once the drawer under it is in.
    "cabinet": """
@assembly
def cabinet():
    return [use("case"), Pos(0, 0, 5) * use("drawer"), obstacle(Pos(0, 0, 25) * Box(40, 60, 12), "music player"),
            obstacle(Pos(0, 50, 60) * Box(300, 10, 300), "the wall"), obstacle(Pos(0, -200, 0) * Box(5, 5, 5))]
""",
    "lengths": """
@assembly
def lengths():
    return [use("drawer"), Pos(60, 0, 0) * use("drawer", deep=30.0), Pos(120, 0, 0) * use("drawer", deep=70.0)]
""",
    "post": """
@part
def post():
    return Pos(0, 0, 10) * Cylinder(6, 20) - magnet(Pos(0, 0, 20) * Rot(180, 0, 0), "6x2")
""",
    "puck": """
@part
def puck():
    return Pos(0, 0, 2) * Cylinder(6, 4)
""",
    "stack": """
@assembly
def stack():
    return [use("post"), Pos(0, 0, 20) * use("puck"), Pos(0, 0, 24) * use("puck")]
""",
    "board": """
@part
def board():
    body = Pos(0, 0, 3) * Box(120, 60, 6)
    for x in (-50, 50):
        body -= wall_screw_hole(Pos(x, 0, 6) * Rot(180, 0, 0), depth=6)
    return body
""",
    "rack": """
@assembly
def rack():
    return [use("board"), Pos(-20, 0, 6) * use("stack"), Pos(20, 0, 6) * use("stack")]
""",
    "gearing": """
@assembly
def gearing():
    return [use("plate"), use("wheel"), Pos(40, 0, 0) * Rot(0, 0, 9) * use("wheel")]
""",
    "plate": """
@part
def plate():
    return Pos(20, 0, -3) * Box(90, 50, 6)
""",
    "wheel": """
@part
def wheel():
    return gear(teeth=20, module=2, thickness=6)
""",
    "pi_case": """
@part
def pi_case():
    return mount_board(Pos(0, 0, 15) * Box(100, 70, 30) - Pos(0, 0, 18) * Box(94, 64, 30), "pi4", at=(0, 0, 3))
""",
    "block": """
@part
def block():
    return Pos(0, 0, 5) * Box(20, 20, 10)
""",
    **{f"rail_{joint}": f"""
@part
def rail_{joint}():
    return split_for_bed(Box(500, 30, 12), joint="{joint}")
""" for joint in ("pins", "dovetail", "puzzle", "glue")},
    "tray": """
@part
def tray():
    return split_for_bed(Box(400, 400, 12))
""",
    "hook": """
@part
def hook():
    body = Pos(0, 0, 10) * Box(60, 60, 20) - keyhole(Pos(0, 0, 0)) - oring_groove(Pos(0, 0, 20) * Rot(180, 0, 0), 30)
    return body - magnet(Pos(22, 22, 20) * Rot(180, 0, 0), "6x2", method="embed") - bearing(Pos(-20, -20, 20) * Rot(180, 0, 0), "MR105")
""",
    # A pegged panel that one screw holds down, and what can go wrong round it.
    "base": """
@part
def base(hole=10.0):
    return Pos(0, 0, 5) * Box(60, 60, 10) - fasten(Pos(hole, 0, 10) * Rot(180, 0, 0), "M3", "insert", insert_dia=4.0, insert_length=4)
""",
    "top": """
@part
def top():
    return Pos(0, 0, 13) * Box(60, 60, 6) - fasten(Pos(10, 0, 16) * Rot(180, 0, 0), "M3", "counterbore", depth=6, screw=8)
""",
    "plug": """
@part
def plug():
    return Pos(10, 0, 18) * Cylinder(6, 4)
""",
    "capped": """
@assembly
def capped():
    return [use("base"), use("top"), use("plug")]
""",
    "slotted": """
@part
def slotted():
    return Pos(0, 0, 11.5) * Box(60, 60, 3) - Pos(0, 0, 11.5) * Box(50, 3.4, 10)
""",
    "clamp": """
@part
def clamp():
    return Pos(10, 0, 14.5) * Box(14, 14, 3) - fasten(Pos(10, 0, 16) * Rot(180, 0, 0), "M3", "countersink", depth=3, screw=10)
""",
    "holes": """
@assembly
def holes():
    return [use("base", hole=20.0), Pos(80, 0, 0) * use("base", hole=-20.0)]
""",
    "tag": """
@part
def tag(red=True):
    return add_color(Box(20, 20, 4), "#ff0000" if red else "#0000ff")
""",
    "tags": """
@assembly
def tags():
    return [use("tag"), Pos(30, 0, 0) * use("tag", red=False), Pos(60, 0, 0) * use("tag")]
""",
    "row": """
@assembly
def row(n=2):
    return [use("board")] + [Pos(-30 + 20 * i, 0, 6) * use("puck") for i in range(n)]
""",
    "rows": """
@assembly
def rows():
    return [use("row"), Pos(0, 100, 0) * use("row", n=4), Pos(0, 200, 0) * use("row")]
""",
    "single": """
@assembly
def single():
    return [use("block"), obstacle(Pos(0, 0, 30) * Box(5, 5, 5))]
""",
    "pair": """
@assembly
def pair():
    return [Pos(0, 0, -10) * use("block"), use("single")]
""",
    "cheek": """
@part
def cheek():
    return Pos(0, 0, 20) * Box(5, 40, 40) - Pos(0, 0, 20) * Rot(0, 90, 0) * Cylinder(4.2, 20)
""",
    "rod": """
@part
def rod():
    return Pos(0, 0, 20) * Rot(0, 90, 0) * Cylinder(4, 160)
""",
    "axle": """
@assembly
def axle():
    return [Pos(-60, 0, 0) * use("cheek"), Pos(60, 0, 0) * use("cheek"), use("rod")]
""",
    "vesa": """
@part
def vesa():
    body = Box(80, 80, 4)
    for x in (-30, 30):
        body -= fasten(Pos(x, 0, -2), "M3", "countersink", depth=4, screw=10)
    return body
""",
    "stand": """
@assembly
def stand():
    return [use("vesa"), obstacle(Pos(0, 0, 14) * Box(120, 90, 24), "your monitor")]
""",
    "holder": """
@part
def holder():
    body = Pos(0, 0, 30) * Box(50, 10, 60) + Pos(0, -20, 3) * Box(50, 40, 6)
    for x in (-15, 15):
        body -= keyhole(Pos(x, 5, 45) * Rot(90, 0, 0))
    return body
""",
    "hung": """
@assembly
def hung():
    return [use("holder"), Pos(0, -22, 6) * use("puck"), obstacle(Pos(0, 10, 30) * Box(40, 10, 40), "the wall")]
""",
    # Shown on the finished thing, inside it with the lid on, and held by a part on its own.
    "shown_on": """
@assembly
def shown_on():
    return [use("board"), Pos(0, 0, 6) * use("puck"), *(obstacle(Pos(x, 0, 8.5) * Box(4, 40, 5), "Record sleeve") for x in (-50, -40, 40, 50)), obstacle(Pos(0, 0, 15) * Box(5, 5, 10), "headphones")]
""",
    "tub": """
@part
def tub():
    return Pos(0, 0, 20) * Box(60, 60, 40) - Pos(0, 0, 22) * Box(54, 54, 40)
""",
    "shut_in": """
@assembly
def shut_in():
    return [use("tub"), obstacle(Pos(0, 0, 12) * Box(40, 40, 18), "Mac mini"), Pos(0, 0, 42) * Box(60, 60, 4), obstacle(Pos(0, 0, 50) * Box(5, 5, 10), "headphones")]
""",
    "phone_stand": """
@part
def phone_stand():
    phone = Pos(0, 0, 25) * Box(30, 8, 30)
    phone.label = "Phone"
    return show_with(Pos(0, 0, 5) * Box(60, 60, 10) - magnet(Pos(20, 20, 10) * Rot(180, 0, 0), "6x2"), phone)
""",
    "long_rail": """
@part
def long_rail():
    phone = Pos(0, 0, 25) * Box(30, 8, 30)
    phone.label = "Phone"
    return split_for_bed(show_with(Box(500, 30, 12), phone), joint="glue")
""",
    "corner": """
@part
def corner():
    return split_for_bed(Pos(200, 50, 0) * Box(400, 100, 12) + Pos(50, 200, 0) * Box(100, 400, 12), joint="glue")
""",
}


@pytest.fixture
def folder(tmp_path):
    (tmp_path / "parts").mkdir()
    for name, source in PARTS.items():
        (tmp_path / "parts" / f"{name}.py").write_text("from nurb import *\n\n" + source)
    return tmp_path / "parts"


def glb_of(folder, name):
    shape, *_ = builder.build(folder / f"{name}.py")
    shape = pieces.apply(shape, (256.0, 256.0, 256.0))
    return builder.to_glb(shape), bill(builder.placed_hardware(shape))


@pytest.fixture
def told(folder, monkeypatch):
    """What each page of a part's instructions says, without drawing it."""
    monkeypatch.setattr(instructions, "page", lambda heading, text, pictures, footer, hardware=(), compact=False: (
        heading, text, [label for _, _, label in pictures], [(count, name) for _, count, name in hardware]))

    def pages(name):
        glb, hardware = glb_of(folder, name)
        return instructions.assembly_pages(glb, name.replace("_", " ").capitalize(), lambda n: n.replace("_", " ").capitalize(), hardware=hardware)

    return pages


def steps(pages):
    return [text for heading, text, *_ in pages if heading.isdigit()]


def test_a_build_says_which_part_each_screw_is_in_and_where(folder):
    found = instructions.hardware_pieces(glb_of(folder, "shed")[0])
    assert sorted((p["kind"], p["piece"]) for p in found) == [
        ("insert", "0"), ("insert", "0"), ("insert", "2"), ("insert", "2"), ("screw", "1"), ("screw", "1"), ("screw", "3"), ("screw", "3")]
    # Each mesh cut back out is the one its row describes: at its mouth, one M3 across.
    for piece in found:
        low, high = piece["mesh"][1].bounds
        assert (low - 3.5 <= piece["mouth"]).all() and (piece["mouth"] <= high + 3.5).all()
        assert max(high - low) <= 8.1


def test_every_screw_and_insert_is_on_the_step_that_uses_it(told):
    """A wall's upper screw is in the wall, but there is nothing to drive it into until the roof is on."""
    pages = told("shed")
    assert pages[1][2] == ["4x M3 x 8 mm flat-head screw", "4x M3 x 4 mm heat-set insert"]
    assert "soldering iron" in pages[1][1]
    _, text, labels, boxed = pages[2]
    assert text.startswith("Press 2 heat-set inserts into each Floor with a hot soldering iron, until they sit")
    assert labels == ["1 heat-set insert", "1 heat-set insert, from the other side"] and boxed == [(4, "M3 x 4 mm heat-set insert")]
    screws = [(count, text) for _, text, _, boxed in pages[3:] for count, name in boxed]
    assert sum(count for count, _ in screws) == 4
    assert all(f"with {count} screw" in text for count, text in screws)


@pytest.mark.parametrize("name, last", [
    ("screw_jar", "Screw the Cap into place."),
    ("snap_pot", "Push the Lid down until it clicks."),
    ("snap_slide", "Slide the Slide box B in from the side until it clicks."),
    ("stack", "Put the two Pucks on the Post."),
    ("gearing", "Put the two Wheels on the Plate."),
])
def test_a_step_says_what_holds_the_part(told, name, last):
    assert steps(told(name))[-1] == last


def test_a_part_comes_from_the_side_it_can_get_in_by(told):
    """A drawer slides into its case. The wall behind is there from the start, and what the finished
    case holds goes in last."""
    pages = told("cabinet")
    assert steps(pages) == ["Put the Case on the wall.", "Add the Drawer from the side.", "Put the Music player in its place."]
    assert not any("obstacle" in text or "Music player" in labels for _, text, labels, _ in pages)


def test_copies_that_came_out_different_are_told_apart(told):
    assert told("lengths")[0][2] == ["2 x Drawer A", "1 x Drawer B"]


def test_an_assembly_inside_one_is_built_first_and_once(told):
    pages = told("rack")
    assert pages[0][2] == ["1 x Board", "2 x Post", "4 x Puck"]
    assert steps(pages)[1:] == [
        "Build the two Stacks first, both the same way. Start with the Post.",
        "Put the two Pucks on the Post.",
        "Start with the Board. Hold it against the wall, level and as high as you want it, and mark the 2 holes. In wood, drill each one with a 7/64 in bit. In drywall, brick or concrete, drill for a wall plug the way its package says, and push it in. Behind drywall, only a stud holds something heavy. Then screw it to the wall with 2 wall screws.",
        "Put the two Stacks on the Board.",
    ]


def test_a_board_goes_in_after_its_inserts_and_before_its_screws(told):
    said = steps(told("pi_case"))
    assert [text.split()[0] for text in said] == ["Press", "Set", "Fasten"]
    assert said[1:] == ["Set 1 Raspberry Pi 4 Model B in the Pi case.", "Fasten the board with 4 screws."]


@pytest.mark.parametrize("joint, word", [("pins", "filament"), ("dovetail", "tongues"), ("puzzle", "tabs"), ("glue", "glue")])
def test_a_part_cut_for_the_bed_says_how_its_pieces_join(told, joint, word):
    pages = told(f"rail_{joint}")
    assert pages[0][2] == ["Piece 1", "Piece 2", "Piece 3"] and "glue" in pages[0][1]
    first, *rest = steps(pages)
    assert first == "Start with Piece 1."
    assert [text.split(".")[0] for text in rest] == ["Add Piece 2", "Add Piece 3"] and all(word in text for text in rest)


def test_a_part_cut_both_ways_is_built_in_rows(told):
    """Pins point along both cuts, so no corner piece could go on alone."""
    assert [text.split(". Put")[0] for text in steps(told("tray"))] == [
        "Build Row 1 first. Start with Piece 1.", "Add Piece 2", "Build Row 2 first. Start with Piece 3.", "Add Piece 4", "Start with Row 1.", "Add Row 2"]


def test_nothing_is_moved_through_plastic(told):
    """The wall round a long rod is a small share of it, and the rod still cannot cross it."""
    assert steps(told("axle")) == ["Lay out the two Cheeks.", "Put the Rod in the Cheeks from the side."]


def test_a_rod_goes_in_along_its_own_length(folder):
    leaves, things = instructions._leaves(glb_of(folder, "axle")[0])
    instructions._called(leaves.values(), str, "axle")
    last = instructions._order(instructions._blocks(leaves, things, str), [], [])[-1]
    assert [abs(way[0]).round(2) for way in last["ways"].values()] == [1.0]


def test_a_cap_over_a_screw_waits_for_the_screw(told):
    assert steps(told("capped"))[-2:] == ["Screw the Top to the Base with 1 screw. It goes through the Top into the Base.", "Put the Plug on the Top."]


def test_a_screw_passes_through_a_slot_however_long(folder):
    """Its straight walls have no corner anywhere near the screw."""
    screw = next(i for i in instructions.hardware_pieces(glb_of(folder, "clamp")[0]) if i["kind"] == "screw")
    slotted, _ = instructions._leaves(glb_of(folder, "slotted")[0])
    block, _ = instructions._leaves(glb_of(folder, "block")[0])
    assert instructions._through(screw, slotted[""]["meshes"])
    assert not instructions._through(screw, instructions._moved(block[""]["meshes"], (24, 0, 5)))


def test_a_screw_into_a_bought_thing_waits_for_it(told):
    assert steps(told("stand"))[-1].endswith("with 2 screws.") and "monitor" in steps(told("stand"))[-1]


@pytest.mark.parametrize("name", ["shown_on", "phone_stand"])
def test_what_is_only_shown_goes_on_last_and_is_nothing_to_get(folder, told, name):
    *made, last, done = told(name)
    assert re.fullmatch(r"Put the .+ in (its place|their places)\.", last[1]) and done[1].startswith("Compare")
    said = repr(made)
    assert not re.search("sleeve|headphones|phone(?! stand)", said, re.I), said
    glb, hardware = glb_of(folder, name)
    plan = instructions.assembly_plan(glb, name, str, hardware)
    assert not re.search("sleeve|phone(?!_stand)", repr([plan[0]["needs"], [step["uses"] for step in plan]]), re.I)


def test_what_a_later_part_shuts_in_is_still_a_step(folder, told):
    """The lid goes on over it, so somebody who hears nothing of it has to take the lid off again."""
    said = steps(told("shut_in"))
    assert [("Mac mini" in text, "Headphones" in text) for text in said] == [(False, False), (True, False), (False, False), (False, True)]
    assert told("shut_in")[1][2] == ["Mac mini"]
    glb, hardware = glb_of(folder, "shut_in")
    assert [thing["name"] for thing in instructions.assembly_plan(glb, "Box", str, hardware)[0]["needs"]["things"]] == ["Mac mini", "Piece"]  # the lid is drawn in the assembly, so nothing prints it


def test_a_thing_hung_on_screws_is_built_before_it_meets_the_wall(told):
    pages = told("hung")
    assert [text.split(".")[0] for text in steps(pages)] == ["Start with the Holder", "Put the Puck in the Holder", "The heads sit 6 mm (0"]
    assert not any("The wall" in labels for _, _, labels, _ in pages)


def test_what_hangs_under_something_says_so_and_how_far_apart_it_goes(told):
    assert steps(told("under"))[-1].startswith("The two brackets go 160 mm (6.3 in) apart, from middle to middle. Hold each bracket under the desk top and fasten it there with 4 wood screws.")
    assert steps(told("ceiling"))[-1] == "Hold the Ceiling under the cabinet bottom and mark the hole. Drill it with a 7/64 in bit, less than 14 mm deep. Then fasten it there with 1 wall screw."


def test_prints_that_differ_at_all_are_told_apart(told):
    """A hole on the other side, or only the color."""
    assert told("holes")[0][2] == ["1 x Base A", "1 x Base B"]
    assert told("tags")[0][2] == ["2 x Tag A", "1 x Tag B"]


def test_two_parts_with_one_title_are_told_apart(folder, monkeypatch):
    monkeypatch.setattr(instructions, "page", lambda heading, text, pictures, *_, **__: [label for _, _, label in pictures])
    glb, hardware = glb_of(folder, "cabinet")
    assert instructions.assembly_pages(glb, "Cabinet", lambda name: "Box", hardware=hardware)[0] == ["1 x Box A", "1 x Box B"]


def test_smaller_assemblies_that_differ_are_each_built(told):
    said = [text.split(" Hold")[0] for text in steps(told("rows"))]
    assert said[:4] == ["Build 2 x Row A first, both the same way. Start with the Board.", "Put the two Pucks on the Board.", "Build Row B first. Start with the Board.", "Put the four Pucks on the Board."]


def test_one_part_keeps_its_name_inside_an_assembly_or_a_row(told):
    assert not any("Single" in text for text in steps(told("pair")))
    said = steps(told("corner"))
    assert said[-1].startswith("Add Piece 3.") and not any("Row 2" in text for text in said)


@pytest.mark.parametrize("name", ["stand", "hung", "rack"])
def test_one_part_and_the_thing_it_holds_draw(folder, name):
    """The pages themselves: a step with no picture cannot be drawn."""
    glb, hardware = glb_of(folder, name)
    pages = instructions.assembly_pages(glb, name, str, hardware=hardware)
    assert len(pages) > 2 and all(drawn.size for drawn in pages)


def test_each_kind_of_hardware_has_its_own_words(told):
    pages = told("hook")
    assert pages[0][1] == "Print this first."
    assert "These go in while the part prints: 6 x 2 mm round magnet." in pages[1][1]
    ready, hang = steps(pages)
    assert "Press 1 bearing into the Hook until it stops." in ready and "Press 1 O-ring into the groove in the Hook." in ready
    assert hang == "The head sits 21 mm (0.8 in) below its top edge. Mark the spot. In wood, drill it with a 7/64 in bit. In drywall, brick or concrete, drill for a wall plug the way its package says, and push it in. Behind drywall, only a stud holds something heavy. Drive 1 wall screw into the wall. Leave the heads 2.5 mm out, and hang the Hook on it, with the narrow end of the slot up."


def test_every_kind_of_hardware_has_a_place():
    """A new kind with no words would be left out of the pages it is counted on."""
    listed = next(line for line in inspect.getsource(bill).splitlines() if "order = {" in line)
    kinds = set(re.findall(r'"(\w+)"', listed))
    embedded_only = {"weight", "nfc_tag", "wall_plug"}  # and what goes into the wall is in the words of its screw
    assert kinds == set(instructions.JOINS) | set(instructions.READY) | set(instructions.FINISH) | embedded_only


def test_a_part_with_nothing_to_put_together_says_so(told):
    with pytest.raises(ValueError, match="nothing to put together"):
        told("block")


def test_a_panel_goes_on_the_wall_before_shelves_hang_in_front_of_its_screws(tmp_path):
    """A tool wall was to be screwed to the wall last, when its shelves already covered the screws."""
    parts = tmp_path / "parts"
    parts.mkdir()
    (parts / "panel.py").write_text("""from nurb import *

@part
def panel():
    body = Box(200, 12, 200)
    for x in (-60, 60):
        body -= wall_screw_hole(Pos(x, -6, 0) * Rot(-90, 0, 0))
    return body
""")
    (parts / "shelf.py").write_text("""from nurb import *

@part
def shelf(high=40.0):
    return Box(180, 60, high)
""")
    (parts / "rack.py").write_text("""from nurb import *

@assembly
def rack(z=0.0):
    return [use("panel"), Pos(0, -36, z) * use("shelf"), obstacle(Pos(0, 56, 0) * Box(400, 100, 400), "Wall")]
""")
    told = lambda z: [page["text"] for page in instructions.assembly_plan(builder.to_glb(builder.build(parts / "rack.py", {"z": z})[0]), "Rack", str.capitalize) if page["heading"].isdigit()]  # noqa: E731
    covered, free = told(0.0), told(-70.0)
    assert covered[1].startswith("Hold the Panel against the wall") and covered[2] == "Put the Shelf against the Panel."
    assert free[1] == "Put the Shelf against the Panel." and free[2].startswith("Hold the Rack against the wall"), "nothing covers them, so it goes up when it is done"
