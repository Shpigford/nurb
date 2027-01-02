"""What holds it: a thing that can get out or tip is said once with all of its sides, and each has a twin that stays put."""

import pytest
from build123d import Box, Pos, Vector

from nurb import checks, engine_run, held

HEAD = """from nurb import *

def board(at=(0, 0, 40)):
    return made(Pos(*at) * Box(51.4, 1.6, 42), "bought", "Adafruit CLUE (4500)")

def slot(high, deep=2.2, long=52):
    \"\"\"A block with a slot for the board, open at the top, that reaches `high` mm up from the board's lower edge.\"\"\"
    return Pos(0, 0, 14 + high / 2) * Box(60, 14, 10 + high) - Pos(0, 0, 19 + high / 2) * Box(long, deep, high + 0.001)
"""
LID = "Pos(0, 0, 61.2) * Box(60, 14, 2)"
CASES = {
    # The two the check was made for: a pocket much deeper than the board, and a short slot with a rail behind it.
    "deep pocket": ("return board(), slot(42, deep=12)", {"forward", "back", "up"}),
    "short slot": ("return board(), slot(7) + Pos(0, 4, 40) * Box(60, 6, 44)", {"forward", "up"}),
    "slot without a lid": ("return board(), slot(42)", {"up"}),
    "slot with a lid": (f"return board(), slot(42), {LID}", None),
    "a lid drawn open": (f"return board(), slot(42), hinge({LID}, Axis((0, 7, 60), (1, 0, 0)), through=(-110, 0), at=-110)", None),
    "screwed to a post": ("return board((0, 0, 40)), Pos(0, 5.8, 40) * Box(10, 10, 10), made(Pos(0, 0, 40) * Rot(90, 0, 0) * Cylinder(1, 14), 'bought', 'M2 x 14 mm screw')", None),
    "taped to a wall": ("return board(), Pos(0, 5.8, 40) * Box(60, 8, 60), made(Pos(0, 1.3, 40) * Box(40, 1, 20), 'bought', 'Double-sided tape')", None),
    "a magnet pressed in": ("return made(Pos(0, 0, 8.5) * Cylinder(5, 3), 'bought', 'Round magnet, 10 x 3 mm'), Pos(0, 0, 5) * Box(20, 20, 10) - Pos(0, 0, 8.5) * Cylinder(5.05, 3.001)", None),
    "a magnet dropped in": ("return made(Pos(0, 0, 8.5) * Cylinder(5, 3), 'bought', 'Round magnet, 10 x 3 mm'), Pos(0, 0, 5) * Box(20, 20, 10) - Pos(0, 0, 8.5) * Cylinder(5.3, 3.001)", {"up"}),
    "said to lie there": ("return rests(board(), 'You take it out to read it.'), slot(42)", None),
    "a pump in a glass beside it": ("return made(Pos(100, 0, 20) * Cylinder(12, 30), 'bought', 'Small water pump'), Pos(0, 0, 20) * Box(40, 40, 40), obstacle(Pos(100, 0, 40) * (Cylinder(35, 80) - Pos(0, 0, 3) * Cylinder(32, 80)), 'Your glass')", None),
}


def told(tmp_path, source):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "thing.py").write_text(source, encoding="utf-8")
    found = engine_run._build_in_process(tmp_path, "thing", {})
    assert found["error"] is None, found["traceback"]
    return [f["message"] for f in found["findings"] if f["rule"] == "held"]


def test_the_last_of_many_things_is_looked_at_too():
    """Only the first forty were, and nobody heard of the others."""
    space = {}
    exec("""from nurb import *

@assembly
def thing():
    at = [(60 * (n % 7), 60 * (n // 7)) for n in range(45)]
    plate = Pos(180, 180, 5) * Box(460, 460, 10)
    for n, (x, y) in enumerate(at):
        plate -= Pos(x, y, 8.5) * Cylinder(5.3 if n == 44 else 5.05, 3.001)
    return plate, *[made(Pos(x, y, 8.5) * Cylinder(5, 3), 'bought', 'Round magnet, 10 x 3 mm') for x, y in at]
""", space)
    [loose] = held.look(space["thing"]())
    assert loose["where"][:2] == (120.0, 360.0) and loose["open"] == ["up"]


@pytest.mark.parametrize("name", CASES)
def test_each_side_that_is_open_is_said_at_once(name):
    from nurb import builder  # noqa: F401

    body, open_ = CASES[name]
    space = {}
    exec(HEAD + "\n@assembly\ndef thing():\n    " + body.replace("\n", "\n    "), space)
    found = held.look(space["thing"]())
    assert ({way for one in found for way in one["open"]} or None) == open_, found


def test_a_board_in_a_short_slot_tips_at_its_top(tmp_path):
    said = told(tmp_path, HEAD + "\n@assembly\ndef thing():\n    return board(), slot(7) + Pos(0, 4, 40) * Box(60, 6, 44)\n")
    assert said == ["Nothing holds the Adafruit CLUE in front and above: its top can tip 3 mm forward"], said
    assert checks.label("held") == "not held"


STAND = """from nurb import *

@part
def thing(lean=20.0, lip=8.0, high=100.0):
    back = Pos(0, 6, 0) * Rot(-lean, 0, 0) * Pos(0, 2, high / 2) * Box(70, 4, high)
    foot = Pos(0, 20, 2) * Box(70, 90, 4)
    front = Pos(0, -9, 4 + lip / 2) * Box(70, 4, lip)
    phone = Pos(0, 6, 0) * Rot(-lean, 0, 0) * Pos(0, -4.2, 79) * Box(72, 8, 147)
    phone.label = "iPhone 16"
    return show_with(back + foot + front, phone)
"""


def test_a_phone_may_be_lifted_out_and_must_not_fall_out(tmp_path):
    assert told(tmp_path, STAND) == []


def test_a_phone_with_a_back_that_is_too_low_falls(tmp_path):
    said = told(tmp_path, STAND.replace("high=100.0", "high=25.0"))
    assert len(said) == 1 and said[0].startswith("The iPhone 16 can fall by itself: it tips over backward"), said


BOX = """from nurb import *
from nurb.electronics import *

@part
def {name}(what="clue"):
    body = {body}
    return hold_board(body, known(what), Pos(0, 0, 0), {how})
"""


@pytest.mark.parametrize("what", ["clue", "pico", "co2"])
def test_a_ready_made_seat_holds_the_board(tmp_path, what):
    """The first two have no holes for screws and need the lid, and the third is screwed down."""
    (tmp_path / "parts").mkdir()
    for name, body, how in (
        ("box", "Pos(0, 0, -1) * Box(80, 80, 22) - Pos(0, 0, 1) * Box(74, 74, 22)", 'wall="behind"'),
        ("lid", "Pos(0, 0, 11.5) * Box(80, 80, 3)", 'wall="front", closes=True'),
    ):
        (tmp_path / "parts" / f"{name}.py").write_text(BOX.format(name=name, body=body, how=how), encoding="utf-8")
    for closed in (True, False):
        lid = f', use("lid", what="{what}")' if closed else ""
        (tmp_path / "parts" / "thing.py").write_text(
            f'from nurb import *\nfrom nurb.electronics import *\n\n@assembly\ndef thing():\n    kind = known("{what}")\n    return use("box", what="{what}"), device(kind, true_shape(kind), called="it", front="+Z"){lid}\n', encoding="utf-8")
        found = engine_run._build_in_process(tmp_path, "thing", {})
        assert found["error"] is None, found["error"]
        said = {f["rule"] for f in found["findings"]}
        assert "pieces_overlap" not in said and ("held" in said) == (not closed and what != "co2"), found["findings"]


def test_nobody_hears_that_a_board_in_the_plastic_was_checked():
    from nurb import mcp_server

    space = {}
    exec(HEAD + "\n@assembly\ndef thing():\n    return board(), Pos(0, 0, 40) * Box(60, 14, 60)\n", space)
    loose, names = held.findings(space["thing"]())
    assert loose == [] and names == {"unsure": ["Adafruit CLUE"]}
    assert "can't tell whether Adafruit CLUE would stay" in mcp_server._stays(names) and mcp_server._stays({}) is None


def test_a_case_much_larger_than_its_board_is_said():
    space = {}
    exec(HEAD + "\n@assembly\ndef small():\n    return board(), Pos(0, 0, 40) * (Box(60, 16, 60) - Box(54, 2, 50))\n\n@assembly\ndef large():\n    return board(), Pos(0, 0, 40) * (Box(140, 90, 90) - Box(134, 84, 84))\n", space)
    assert held.roomy(space["small"]()) < 1 < held.ROOMY < held.roomy(space["large"]())


BOTH = {
    "frame": (
        "block, pocket, _ = snap_frame(K)\n    return Pos(0, 0, -14.8) * Box(75, 80, 38) + block - pocket",
        "return Rot(180, 0, 0) * snap_frame(K)[2]", "Rot(180, 0, 0) * ",
    ),
    "slide": (
        "return Rot(90, 0, 0) * (Pos(0, 8, -1) * Box(66, 66, 24) - slide_in(K, way='up')[0])",
        "return slide_in(K, way='up')[1]", "",
    ),
    "cover": (
        "body = Pos(0, 0, -11) * Box(80, 70, 40) - Pos(0, 0, -13) * Box(74, 64, 40)\n    return Rot(180, 0, 0) * hold_board(snap_opening(body, 62, 52, Pos(0, 0, -31) * Rot(180, 0, 0)), K, Pos(0, 0, 0), wall='front')",
        "return Rot(180, 0, 0) * hold_board(snap_cover(62, 52), K, Pos(0, 0, -31) * Rot(180, 0, 0), wall='behind', closes=True)", "Pos(0, 0, -31) * ",
    ),
}


@pytest.mark.parametrize("way", BOTH)
def test_both_sides_of_a_holder_print_and_keep_a_clue_in(tmp_path, way):
    body, closes, place = BOTH[way]
    head = "from nurb import *\nfrom nurb.electronics import *\n\nK = known('clue')\n\n"
    (tmp_path / "parts").mkdir()
    turn = {"cover": "Rot(180, 0, 0) * ", "slide": "Rot(-90, 0, 0) * "}.get(way, "")
    for name, text in {
        "body": f"@part\ndef body():\n    {body}\n", "closes": f"@part\ndef closes():\n    {closes}\n",
        "whole": f"@assembly\ndef whole():\n    return {turn}use('body'), device(K, true_shape(K), called='it', front='+Z'), {place}use('closes')\n",
        "open": f"@assembly\ndef open():\n    return {turn}use('body'), device(K, true_shape(K), called='it', front='+Z')\n",
    }.items():
        (tmp_path / "parts" / f"{name}.py").write_text(head + text, encoding="utf-8")
    found = {name: engine_run._build_in_process(tmp_path, name, {}) for name in ("body", "closes", "whole", "open")}
    assert all(one["error"] is None for one in found.values()), [one["error"] for one in found.values()]
    assert not [f for name in ("body", "closes", "whole") for f in found[name]["findings"]]
    assert found["whole"]["stats"]["held"] == {"stays": ["Adafruit CLUE"]}
    assert [f["rule"] for f in found["open"]["findings"]] == ["held"]


@pytest.mark.parametrize("way", BOTH)
def test_the_two_sides_of_a_holder_never_share_any_plastic(way):
    """A frame's skirt once ran into the posts that carry the board, so it never went all the way in."""
    body, closes, place = BOTH[way]
    space = {}
    exec("from nurb import *\nfrom nurb.electronics import *\nK = known('clue')\n" + f"def body():\n    {body}\n\ndef closes():\n    return {place}({closes.removeprefix('return ')})\n", space)
    turn = {"cover": "Rot(180, 0, 0)", "slide": "Rot(-90, 0, 0)"}.get(way, "Pos(0, 0, 0)")
    both = eval(f"({turn} * body()) & closes()", space)
    assert (getattr(both, "volume", 0) or 0) < 0.02


def test_a_frame_goes_into_a_body_from_1_53_1():
    """Its posts had square corners, which the frame of that version ran into. A new frame is enough."""
    from nurb import Pos, seats
    from nurb.electronics import known, snap_frame

    for name in ("clue", "screen"):
        board, (_, _, frame) = seats._Board(known(name), "a test"), snap_frame(known(name))
        half = seats.POST / 2
        for x, y in seats._spots(board.w, board.h, [seats._wider(box, 0.5) for box, _ in board.after]):
            post = board.block((x - half, x + half, y - half, y + half), -8, 0)
            for high in (0, 2, 4):
                assert (getattr(post & (Pos(0, 0, high) * frame), "volume", 0) or 0) < 0.001, (name, x, y, high)
        assert len(frame.solids()) == 1


def test_no_holder_hides_the_lid_and_the_switch_of_the_batteries():
    from nurb.electronics import known, snap_frame

    with pytest.raises(ValueError, match="snap_cover"):
        snap_frame(known("batteries"))
    assert len(snap_frame(known("pico_on_batteries"))) == 3, "that one is a Pico"


def test_what_springs_in_a_holder_stays_within_what_pla_takes():
    """Now and then for an ordinary frame, cover or stopper, and again and again for one that says so."""
    from nurb import seats, snaps

    assert max(seats.BOW_STRAIN, seats.ARM_STRAIN) < snaps.strain_limit("pla")[0]
    assert seats.bow_strain(*seats.OFTEN) < snaps.strain_limit("pla", often=True)[0]
    # A bump with no length is the beam of the textbooks: 12 x depth x thickness / length².
    assert seats.bow_strain(1, 0) == pytest.approx(12 * (seats.HOOK - seats.SLACK) / seats.BOW_LONG**2)


def test_a_cover_opened_often_fits_the_same_opening():
    from nurb import seats

    plain, often = seats.snap_cover(40, 50), seats.snap_cover(40, 50, often=True)
    room, _ = seats._snapped(41, 51, 3.0)
    for cover in (plain, often):
        assert len(cover.solids()) == 1 and (getattr(cover - room, "volume", 0) or 0) < 0.001
        cover._nurb_seat_hooks = {("bow", 8.0), ("bow", 3.0)}
    told = lambda one: [(row["long"], row["thick"]) for row in seats.springs(one)]  # noqa: E731
    assert told(plain) == [(28.0, 1.0)] * 2 and told(often) == [(28.0, 0.9)] * 2


@pytest.mark.parametrize("down", [False, True])
def test_an_opening_with_square_corners_takes_its_cover(down):
    from nurb import seats

    body = Pos(0, 0, -17) * Box(90, 110, 34) - Pos(0, 0, -17) * Box(85, 105, 28)
    hair, square = (seats.snap_opening(body, 56, 76, Pos(0, 0, 0), corner=corner, down=down) for corner in (0.05, 0))
    assert square.is_valid and len(square.solids()) == 1 and square.volume == pytest.approx(hair.volume, abs=30)
    if not down:
        assert not square.is_inside(Vector(27.95, 37.95, -9.5)), "the corner itself is open"
    assert (getattr(square & seats.snap_cover(56, 76, corner=0), "volume", 0) or 0) < 0.001


@pytest.mark.parametrize("corner", [-1, 28])
def test_a_corner_that_cant_be_is_refused(corner):
    from nurb import seats
    from nurb.registry import Rejected

    for make in (lambda: seats.snap_opening(Box(90, 110, 34), 56, 76, Pos(0, 0, 17), corner=corner), lambda: seats.snap_cover(56, 76, corner=corner)):
        with pytest.raises(Rejected, match="0, for square corners") as refused:
            make()
        assert refused.value.param == "corner"


def test_the_example_of_the_guide_is_a_whole_gadget(tmp_path):
    """The figure with a CLUE on its head: it prints, holds its board, and its cable gets in and out low at the back."""
    import json
    import re

    from nurb import circuit, cords, guide, inside

    code = re.search(r"```python\n(.*?)```", guide.topic_text("holding"), re.S)[1]
    first, parts, whole = code[: code.index("@part")], code[code.index("@part") : code.index("# In the assembly")], code[code.index("# In the assembly") :]
    head = "from nurb import *\nfrom nurb.electronics import *\n" + first
    (tmp_path / "parts").mkdir()
    for name, text in zip(("figure", "frame"), parts.split("@part")[1:]):
        (tmp_path / "parts" / f"{name}.py").write_text(head + "@part" + text, encoding="utf-8")
    body = "".join(f"    {line}\n" for line in whole.splitlines()[1:])
    (tmp_path / "parts" / "gadget.py").write_text(
        f"{head}@assembly\ndef gadget():\n    charger = device(known('charger'), called='charger')\n{body}    plug(charger, clue, {{'USB': 'USB', 'GND': 'USB GND'}})\n"
        "    return figure, clue, frame, cable, obstacle(Pos(0, 0, -5) * Box(300, 300, 10), 'Your desk')\n", encoding="utf-8")
    for name in ("figure", "frame", "gadget"):
        found = engine_run._build_in_process(tmp_path, name, {})
        assert found["error"] is None and found["findings"] == [], (name, found["error"], found["findings"])
    record = circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))
    assert found["stats"]["held"] == {"stays": ["Adafruit CLUE"]} and cords.blocked(record, found["glb_bytes"]) == [] and inside.ports(record, found["glb_bytes"]) == [{"device": "clue", "open": True}]


# A deep case like the plant's helper: far from the opening to the walls, and a board on its head that looks out of the front.
CASE = """from nurb import *
from nurb.electronics import *

CLUE, PUMP_BOARD = known("clue"), known("buckaroo")
AT = Pos(0, 9, 75) * Rot(90, 0, 0) * Rot(0, 0, 180)
AT_2 = Pos(0, 15, 96) * Rot(90, 0, 0) * Rot(0, 0, 180)
BACK = Pos(0, 40, 56) * Rot(-90, 0, 0) * Rot(0, 0, 180)

def hollow(wide=90, high=112):
    return Pos(0, 20, 56) * Box(wide, 40, high) - Pos(0, 22.4, 56) * Box(wide - 4.8, 40, high - 4.8)

@part
def case():
    body = hold_board(hollow(), CLUE, AT, wall="front", clear=[AT_2 * true_shape(PUMP_BOARD)])
    return Rot(90, 0, 0) * snap_opening(body, 56, 92, BACK, cable=(CLUE, AT))

@part
def cover():
    return Rot(180, 0, 0) * hold_board(snap_cover(56, 92, cable=(CLUE, AT), at=BACK), CLUE, BACK.inverse() * AT, wall="behind", closes=True)

@assembly
def gadget():
    charger = device(known("charger"), called="charger")
    clue = device(CLUE, AT * true_shape(CLUE), called="clue", front="-Y", top="-Z")
    plug(charger, clue, {"USB": "USB", "GND": "USB GND"})
    return Rot(-90, 0, 0) * use("case"), clue, BACK * Rot(180, 0, 0) * use("cover"), power_cable(charger, clue, away="+Y", via=[(0, 64, 4.4)]), obstacle(Pos(0, 0, -5) * Box(300, 300, 10), "Your desk")
"""


def test_a_cover_finds_the_walls_and_lets_the_cable_out_below_it(tmp_path):
    import json

    from nurb import circuit, cords

    (tmp_path / "parts").mkdir()
    for name in ("case", "cover", "gadget"):
        head, *blocks = CASE.split("\n@")
        (tmp_path / "parts" / f"{name}.py").write_text(head + "\n@" + next(one for one in blocks if f"def {name}(" in one), encoding="utf-8")
    found = {name: engine_run._build_in_process(tmp_path, name, {}) for name in ("case", "cover", "gadget")}
    assert [one["error"] for one in found.values()] == [None] * 3
    assert [f for one in found.values() for f in one["findings"] if f["rule"] != "dead_space"] == [], "it prints without supports, and nothing collides"
    assert found["gadget"]["stats"]["held"] == {"stays": ["Adafruit CLUE"]}
    record = circuit.clean(json.loads(json.dumps(found["gadget"]["stats"]["_circuit"])))
    assert cords.blocked(record, found["gadget"]["glb_bytes"]) == []


def test_a_seat_keeps_clear_of_the_board_behind_it():
    space = {}
    exec(CASE.split("\n@part")[0], space)
    other = space["AT_2"] * space["true_shape"](space["PUMP_BOARD"])
    seat = lambda **more: space["hold_board"](space["hollow"](), space["CLUE"], space["AT"], wall="front", **more)  # noqa: E731
    assert (seat() & other).volume > 1 and not (seat(clear=[other]) & other)


def test_an_opening_that_is_too_big_says_how_much_there_is():
    space = {}
    exec(CASE.split("\n@part")[0], space)
    with pytest.raises(ValueError, match="which is 60 x 112 mm.*Take 48 x 84 mm with corner=3, here and in snap_cover"):
        space["snap_opening"](space["hollow"](wide=60), 56, 92, space["BACK"])
    round_ = space["Pos"](0, 0, -20) * space["extrude"](space["RectangleRounded"](100, 70, 14), 20)
    with pytest.raises(ValueError, match="Take 88 x 58 mm with corner=[4-9], here"):  # its corners are rounder than the cover's
        space["snap_opening"](round_, 88, 58, space["Pos"](0, 0, 0))


def test_an_opening_in_a_front_prints_face_down(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "front.py").write_text(
        "from nurb import *\n\n@part\ndef front():\n    body = Pos(0, 0, 15) * Box(80, 70, 30) - Pos(0, 0, 17.5) * Box(75, 65, 30)\n    return snap_opening(body, 53, 35, Rot(180, 0, 0), down=True)\n", encoding="utf-8")
    found = engine_run._build_in_process(tmp_path, "front", {})
    assert found["error"] is None and found["findings"] == []
    (tmp_path / "parts" / "front.py").write_text("from nurb import *\n\n@part\ndef front():\n    return true_shape(known('clue'))\n", encoding="utf-8")
    assert "from nurb.electronics import *" in engine_run._build_in_process(tmp_path, "front", {})["traceback"]


def test_four_screws_hold_a_board_with_twelve_holes():
    from build123d import Box, Pos

    from nurb import seats
    from nurb.electronics import hold_board, known

    assert len(seats._corners(seats._Board(known("expander"), ""))) == 4
    assert hold_board(Pos(0, 0, -11) * Box(120, 80, 4), known("expander"), Pos(0, 0, 0)).is_valid


def test_a_wall_on_the_other_side_of_the_board_is_said():
    from build123d import Box, Pos

    from nurb.electronics import hold_board, known

    with pytest.raises(ValueError, match="on the other side, so take wall='front'"):
        hold_board(Pos(0, 0, 12) * Box(80, 80, 3), known("pico"), Pos(0, 0, 0), wall="behind")
    with pytest.raises(ValueError, match="Check at"):
        hold_board(Pos(300, 0, 12) * Box(80, 80, 3), known("pico"), Pos(0, 0, 0), wall="behind")


def test_screws_stay_in_their_posts_under_a_lid_that_snaps_in(tmp_path):
    """They once hung in the air over the box, as far up as the opening is."""
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "box.py").write_text("""from nurb import *
from nurb.electronics import *

@part
def box():
    body = Pos(0, 0, 12.5) * Box(72, 80, 25) - Pos(0, 0, 15) * Box(67, 75, 25)
    return snap_opening(hold_board(body, known("adafruit_feather_rp2040"), Pos(-4, 17, 6.4), wall="behind"), 57, 65, Pos(0, 0, 25))
""", encoding="utf-8")
    found = engine_run._build_in_process(tmp_path, "box", {})
    assert found["error"] is None, found["traceback"]
    assert "hole_moved" not in {f["rule"] for f in found["findings"]}


def test_a_battery_with_a_plug_in_its_name_is_held_like_any_other(monkeypatch):
    """Plugs and cables are left alone by their names, and a loose battery once went with them."""
    from nurb import battery_kinds

    monkeypatch.setattr(battery_kinds, "OPEN", True)
    space = {}
    exec("""from nurb import *
from nurb.electronics import *

CELL = component("Lithium battery with a plug", pins={"red": supply(4.2, gives=500), "black": ground()}, sources=[("test", "test")], battery={"kind": "lithium", "charge": 500, "protected": True})

@assembly
def thing():
    return device(CELL, Pos(0, 0, 2.5) * Box(29, 36, 5), called="cell"), Pos(0, 0, 3) * Box(40, 50, 10) - Pos(0, 0, 8) * Box(29.6, 36.6, 16)
""", space)
    [loose] = held.look(space["thing"]())
    assert loose["open"] == ["up"]


def test_screws_stay_in_their_posts_under_a_lid_that_snaps_in(tmp_path):
    """They once hung in the air over the box, as far up as the opening is."""
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "box.py").write_text("""from nurb import *
from nurb.electronics import *

@part
def box():
    body = Pos(0, 0, 12.5) * Box(72, 80, 25) - Pos(0, 0, 15) * Box(67, 75, 25)
    return snap_opening(hold_board(body, known("adafruit_feather_rp2040"), Pos(-4, 17, 6.4), wall="behind"), 57, 65, Pos(0, 0, 25))
""", encoding="utf-8")
    found = engine_run._build_in_process(tmp_path, "box", {})
    assert found["error"] is None, found["traceback"]
    assert "hole_moved" not in {f["rule"] for f in found["findings"]}
