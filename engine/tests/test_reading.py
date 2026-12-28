"""Words that stand on their head or are mirrored once the thing is together, and all the times nurb can't know."""

import sys

import pytest

from nurb import builder, built_parts, checks

FRONT = '''
from nurb import *

@part
def front(turned=0.0):
    plate = Box(60, 40, 3)
    return add_text(plate, "TOMORROW", plate.faces().sort_by(Axis.Z)[0], size=6.0, style={style!r}, rotation=turned)
'''
# Printed face down, then stood up with +Y at the top.
STOOD = '''
from nurb import *

@assembly
def sign():
    front = Pos(0, 0, 20) * Rot(90, 0, 0) * use("front"{turned})
    {more}
    return [front, {also}]
'''
DESK = 'desk = obstacle(Pos(0, 0, -10) * Box(300, 200, 20), "Your desk")'


def words(tmp_path, front=None, sign=None, style="engraved", turned="", more=DESK, also="desk", card=None):
    parts = tmp_path / "parts"
    parts.mkdir(exist_ok=True)
    (parts / "front.py").write_text(front or FRONT.format(style=style))
    (parts / "sign.py").write_text(sign or STOOD.format(turned=turned, more=more, also=also))
    shape = builder.build(parts / "sign.py")[0]
    ctx = checks.Context(accepted=card or {})
    return [f for f in checks.run(shape, ctx, only=("words_turned",))]


@pytest.mark.parametrize("style", ["engraved", "flush"])
def test_letters_on_the_underside_stand_on_their_head_once_it_is_stood_up(tmp_path, style):
    (found,) = words(tmp_path, style=style)
    assert found.severity == checks.WARN
    assert "'TOMORROW' on front stands on its head" in found.message and "rotation=180" in found.message
    assert found.said == "“TOMORROW” on the front stands on its head in the finished thing. Ask for it to be turned round"


def test_the_fix_it_names_is_one(tmp_path):
    assert words(tmp_path, turned=", turned=180.0") == []


@pytest.mark.parametrize(
    "more, also",
    [
        ("", ""),  # nothing says which way is up
        ('case = obstacle(Pos(0, 0, -10) * Box(300, 200, 20), "Your phone")', "case"),
        ('wall = obstacle(Pos(0, 0, -10) * Box(300, 200, 20), "Your wall")', "wall"),  # drawn lying on it
    ],
)
def test_without_an_up_it_says_nothing(tmp_path, more, also):
    assert words(tmp_path, more=more, also=also) == []


def test_a_wall_behind_it_says_which_way_is_up(tmp_path):
    assert len(words(tmp_path, more='wall = obstacle(Pos(0, 10, 20) * Box(300, 5, 300), "The wall")', also="wall")) == 1


def test_a_screen_that_stands_says_it_too(tmp_path):
    screen = '''
    import nurb.electronics as el
    kind = el.known("screen")
    screen = el.device(kind, Pos(0, 30, 20) * Rot(90, 0, 0) * el.true_shape(kind), called="screen", front="-Y"{top})'''
    assert len(words(tmp_path, more=screen.format(top="").strip(), also="screen")) == 1
    assert words(tmp_path, more=screen.format(top=', top="-Z"').strip(), also="screen") == []


def test_lying_flat_or_leaning_far_back_it_says_nothing(tmp_path):
    flat = STOOD.replace("Rot(90, 0, 0)", "Rot(180, 0, 0)").format(turned="", more=DESK, also="desk")
    assert words(tmp_path, sign=flat) == []
    leaning = STOOD.replace("Rot(90, 0, 0)", "Rot(75, 0, 0)").format(turned="", more=DESK, also="desk")
    assert len(words(tmp_path, sign=leaning)) == 1


def test_what_turns_and_what_is_written_all_round_is_left_alone(tmp_path):
    hung = 'front = hinge(front, Axis((0, 0, 0), (1, 0, 0)), through=(0, 5), name="flap")\n    ' + DESK.replace("-10", "-40")
    assert words(tmp_path, more=hung) == []
    dial = '''
from nurb import *

@part
def front():
    plate = Box(60, 60, 3)
    for n in range(4):
        spot = (Pos(0, 0, -1.5) * Rot(0, 180, 0) * Rot(0, 0, 90 * n) * Pos(0, 20, 0) * Rectangle(30, 10)).face()
        plate = add_text(plate, "NEXT", spot, size=5.0, style="engraved", rotation=90.0 * n)
    return plate
'''
    assert words(tmp_path, front=dial) == []


def test_words_that_read_the_same_on_their_head_are_fine(tmp_path):
    assert words(tmp_path, front=FRONT.format(style="engraved").replace("TOMORROW", "SOS")) == []


MIRRORED = '''
from nurb import *

@part
def front():
    plate = Pos(40, 0, 0) * Box(60, 40, 3)
    half = add_text(plate, "LEFT", plate.faces().sort_by(Axis.Z)[0], size=8.0, style="engraved", rotation=180.0)
    return half + mirror(half, about=Plane.YZ) + Box(30, 40, 3)
'''


def test_the_mirrored_copy_is_found_on_a_part_joined_afterwards(tmp_path):
    (found,) = words(tmp_path, front=MIRRORED)
    assert "'LEFT' on front is mirrored" in found.message and "call add_text() on the result" in found.message
    assert found.where[0] < 0, "the good half is on the other side"


def test_a_mirrored_o_is_an_o(tmp_path):
    assert words(tmp_path, front=MIRRORED.replace('"LEFT"', '"OXO"')) == []


def test_a_part_by_itself_says_nothing(tmp_path):
    file = tmp_path / "front.py"
    file.write_text(MIRRORED)
    assert not [f for f in checks.run(builder.build(file)[0]) if f.rule == "words_turned"]


def test_a_smaller_assembly_is_read_where_it_was_put(tmp_path):
    parts = tmp_path / "parts"
    parts.mkdir()
    (parts / "inner.py").write_text('from nurb import *\n\n@assembly\ndef inner():\n    return [Pos(0, 5, 0) * use("front")]\n')
    outer = STOOD.replace('use("front"{turned})', 'use("inner")').format(more=DESK, also="desk")
    assert len(words(tmp_path, sign=outer)) == 1


def test_the_card_can_say_it_is_meant(tmp_path):
    assert words(tmp_path, card={"words_turned": 1}) == []


def test_it_is_still_known_when_the_part_comes_from_the_disk(tmp_path, monkeypatch):
    monkeypatch.setattr(built_parts, "folder", str(tmp_path / "kept"))
    assert len(words(tmp_path)) == 1
    held = sys.modules["nurb.assembly"]._built
    built_parts.keep(held)
    assert list((tmp_path / "kept").iterdir())
    held.clear()
    assert len(words(tmp_path)) == 1
