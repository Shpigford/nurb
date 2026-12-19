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
    ("stack", "Add 2 x Puck."),
    ("gearing", "Add 2 x Wheel."),
])
def test_a_step_says_what_holds_the_part(told, name, last):
    assert steps(told(name))[-1] == last


def test_a_part_comes_from_the_side_it_can_get_in_by(told):
    """A drawer slides into its case, and what the case holds is a step with a name. The wall
    behind is there from the start, and an obstacle nobody named is not mentioned."""
    pages = told("cabinet")
    assert steps(pages) == ["Put the Case on the wall.", "Add the Drawer from the side.", "Add the music player from the side."]
    assert pages[1][2] == ["Music player"]
    assert not any("obstacle" in text for _, text, *_ in pages)


def test_copies_that_came_out_different_are_told_apart(told):
    assert told("lengths")[0][2] == ["2 x Drawer A", "1 x Drawer B"]


def test_an_assembly_inside_one_is_built_first_and_once(told):
    pages = told("rack")
    assert pages[0][2] == ["1 x Board", "2 x Post", "4 x Puck"]
    assert steps(pages)[1:] == [
        "Build 2 x Stack first, all the same way. Start with the Post.",
        "Add 2 x Puck.",
        "Start with the Board. Screw it to the wall with 2 wall screws.",
        "Add 2 x Stack.",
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


def test_each_kind_of_hardware_has_its_own_words(told):
    pages = told("hook")
    assert pages[0][1] == "Print this first."
    assert "These go in while the part prints: 6 x 2 mm round magnet." in pages[1][1]
    ready, hang = steps(pages)
    assert "Press 1 bearing into the Hook until it stops." in ready and "Press 1 O-ring into the groove in the Hook." in ready
    assert hang == "Drive 1 wall screw into the wall. Leave the heads 2.5 mm out, and hang the Hook on it."


def test_every_kind_of_hardware_has_a_place():
    """A new kind with no words would be left out of the pages it is counted on."""
    listed = next(line for line in inspect.getsource(bill).splitlines() if "order = {" in line)
    kinds = set(re.findall(r'"(\w+)"', listed))
    embedded_only = {"weight", "nfc_tag"}
    assert kinds == set(instructions.JOINS) | set(instructions.READY) | set(instructions.FINISH) | embedded_only


def test_a_part_with_nothing_to_put_together_says_so(told):
    with pytest.raises(ValueError, match="nothing to put together"):
        told("block")
