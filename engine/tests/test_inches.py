"""Whose inches: the person's own words in the project, and never the name of a thing. And a rounded inch builds nothing."""

import pytest

from nurb import inches


@pytest.mark.parametrize("said, unit", [
    (["a box 4 inches wide"], "in"), (['a tray, 6" x 4"'], "in"), (["about 8 in wide"], "in"), (["a hook half an inch thick"], "in"), (["a shelf 3 feet long"], "in"),
    (["a box 10 cm wide"], "mm"), (["90 mm wide"], "mm"), (["make it blue"], None), (["put it in 3 boxes"], None), (["make 2 in white and 5 in black"], None),
    # Names of things.
    (['a case for a 1.3" OLED'], None), (["a stand for my 27 inch monitor"], None), (["with M3 x 10 mm screws"], None), (["a bracket for a 2x4"], None), (["four 6 mm round magnets"], None),
    (["my TV is 55 inches"], None), (['a sign that says "Bin 4"'], None),
    (["a case 90 mm wide for a 1.3 inch display"], "mm"), (["a box 4 inches wide, closed with 6 mm magnets and M3 screws"], "in"),
    # The first one settles it, and later only asking does.
    (["a box 4 inches wide", "make the lid 3 mm thick"], "in"), (["a box 100 mm wide", "and 2 inches tall"], "mm"),
    (["a box 4 inches wide", "in mm please"], "mm"), (["a box 10 cm wide", "use inches"], "in"), (["a box 4 inches wide", "mm instead of inches"], "mm"), (["10 cm wide", "Inches please."], "in"),
    (["a box 4 inches wide", "how much is that in mm?"], "in"), (["a box 4 inches wide", "the drawing is in mm"], "in"), (["a box 4 inches wide", "use metric screws"], "in"),
])
def test_the_persons_own_words_decide(said, unit):
    assert inches.written_in(said) == unit


@pytest.mark.parametrize("mm, said", [(101.6, "4"), (100, "3-15/16"), (120, "4.724"), (0.3, "0.012"), (0.4, "0.016"), (3, "0.118"), (6.35, "1/4"), (19.05, "3/4"), (0.1, "0.0039"), (725.5, "28-9/16")])
def test_an_inch_is_never_far_from_the_size(mm, said):
    assert inches.number(mm) == said
    whole, _, part = said.rpartition("-")
    over, _, under = part.partition("/")
    assert (int(whole or 0) + float(over) / float(under or 1)) * 25.4 == pytest.approx(mm, rel=0.005, abs=0.013)


@pytest.mark.parametrize("text, said", [
    ("Less than 1.2mm of plastic here.", "Less than 0.047 in of plastic here."),
    ("It needs 13 x 8.5 mm of room.", "It needs 0.512 x 0.335 in of room."),
    ("300 x 200 x 101.6mm does not fit", "11-13/16 x 7-7/8 x 4 in does not fit"),
    ("Push it in, about 6 mm (1/4 inch), until it stops.", "Push it in, about 1/4 inch, until it stops."),
    ("An M3 × 10 mm screw goes 5 mm deep.", "An M3 × 10 mm screw goes 0.197 in deep."),
    ("The 0.4 mm nozzle can't draw it.", "The 0.4 mm nozzle can't draw it."),
    ("Pause the print at 12.4 mm.", "Pause the print at 12.4 mm."),
    ("6 × 3 mm round magnet", "6 × 3 mm round magnet"),
    ("#8 × 1-1/4 in (4 × 30 mm) wall screw", "#8 × 1-1/4 in (4 × 30 mm) wall screw"),
])
def test_a_sentence_in_inches(text, said):
    assert inches.say(text) == said and inches.say(text, "mm") == text


def test_only_sentences_change_and_never_a_name_or_a_number():
    row = {"plain": "a 5 mm gap", "name": "Cable, 200 mm", "source": "# 5 mm", "size_mm": [5.0], "uses": ["Wire, red, 30 cm", "Object 82 × 22 × 22 mm"], "title": "40 mm fan"}
    assert inches.told(row, "in") == {**row, "plain": "a 0.197 in gap", "uses": ["Wire, red, 12 in", "Object 3.228 × 0.866 × 0.866 in"]}
    assert inches.told(row, None) is row
