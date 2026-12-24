"""Fonts installed on this computer: found by family, drawn in their boldest upright face,
judged before use, and replaced by Standard, with a warning, where they are missing."""

import pytest
from build123d import Box, Text
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTCollection, TTFont

from nurb import checks, edit, installed_fonts
from nurb.text import FONTS, _outlines, add_text, font_file, lettering


@pytest.fixture
def fonts_here(tmp_path, monkeypatch):
    """An empty fonts folder standing in for this computer's, and a fresh cache."""
    folder = tmp_path / "Fonts"
    folder.mkdir()
    monkeypatch.setattr(installed_fonts, "font_dirs", lambda: [folder])
    monkeypatch.setattr(installed_fonts, "cache_dir", lambda root=None: tmp_path / "cache")
    installed_fonts.installed.cache_clear()
    yield folder
    installed_fonts.installed.cache_clear()


def overlapping(family):
    """A font whose every letter is one outline that crosses back over itself, the way
    variable fonts like DM Sans draw an "e": filled even-odd, the crossing is a hole."""
    fb = FontBuilder(1000, isTTF=True)
    letters = installed_fonts.LETTERS
    names = [".notdef", "glyph"]
    fb.setupGlyphOrder(names)
    fb.setupCharacterMap({ord(c): "glyph" for c in letters})
    pen = TTGlyphPen(None)
    pen.moveTo((0, 0))
    for point in ((0, 500), (400, 500), (400, 100), (100, 100), (100, 600), (500, 600), (500, 0)):
        pen.lineTo(point)
    pen.closePath()
    glyph = pen.glyph()
    fb.setupGlyf({".notdef": TTGlyphPen(None).glyph(), "glyph": glyph})
    fb.setupHorizontalMetrics({".notdef": (500, 0), "glyph": (700, 50)})
    fb.setupHorizontalHeader(ascent=800, descent=-200)
    fb.setupNameTable({"familyName": family, "styleName": "Bold"})
    fb.setupOS2(usWeightClass=700)
    fb.setupPost()
    return fb.font


def test_a_collection_draws_the_face_it_was_chosen_for(fonts_here):
    """OCCT draws the first face of a .ttc whatever it is asked for, so the chosen face is copied out."""
    collection = TTCollection()
    collection.fonts = [TTFont(font_file("Pacifico")), TTFont(font_file("Standard"))]
    collection.save(str(fonts_here / "Both.ttc"))

    found = installed_fonts.installed()
    assert found["Liberation Sans"].index == 1
    assert "Pacifico" not in found  # a family nurb ships under the same name keeps its shipped file
    copy = TTFont(installed_fonts.prepared("Liberation Sans"))
    assert copy["name"].getBestFamilyName() == "Liberation Sans"


def test_a_copied_face_is_kept_to_its_own_worker(fonts_here, tmp_path, monkeypatch):
    """A project draws with a face written and read in its own folder, so a file left under
    the same name in the shared cache is never the one drawn from."""
    (fonts_here / "Liberation.ttf").write_bytes(font_file("Standard").read_bytes())
    mine = tmp_path / "mine"
    monkeypatch.setattr(installed_fonts, "private", mine)
    made = installed_fonts.prepared("Liberation Sans")
    assert made.parent == mine
    shared = installed_fonts.cache_dir()
    shared.mkdir(parents=True, exist_ok=True)
    (shared / made.name).write_bytes(b"not a font")
    again = installed_fonts.prepared("Liberation Sans")
    assert again == made
    assert TTFont(str(again))["name"].getBestFamilyName() == "Liberation Sans"


def test_an_installed_font_draws_and_is_judged_like_a_shipped_one(fonts_here):
    (fonts_here / "Liberation.ttf").write_bytes(font_file("Standard").read_bytes())
    plain = add_text(Box(93, 34, 2), "PLA Silk", font="Standard")
    mine = add_text(Box(93, 34, 2), "PLA Silk", font="Liberation Sans")

    assert mine.volume == pytest.approx(plain.volume, rel=1e-3)
    lettered = lettering(mine)
    assert (lettered.font, lettered.typed, lettered.missing) == ("Liberation Sans", True, None)
    # Measured, not looked up, and on the thin side of the table's exact figure.
    assert FONTS["Standard"].stroke * 0.85 < lettered.stroke / lettered.smallest <= FONTS["Standard"].stroke
    assert checks.run(add_text(Box(93, 34, 2), "PLA Silk", font="Liberation Sans", size=4.0), only=["text"])[0].plain.startswith(
        "the Liberation Sans letters are too small"
    )


def test_a_stroke_that_crosses_itself_stays_solid(fonts_here):
    path = fonts_here / "Overlap.ttf"
    overlapping("Overlap").save(str(path))
    flat = _outlines(Text("A", 10, font="Overlap", font_path=str(path)), 10)
    # Filled even-odd, the crossing was a hole and the letter drew 18.8mm2.
    assert flat.area == pytest.approx(29.0, rel=0.01)
    assert "error" not in installed_fonts.judged("Overlap")
    assert add_text(Box(93, 34, 2), "AB", font="Overlap").is_valid


def test_a_font_this_computer_lacks_draws_in_standard_and_says_so(fonts_here):
    shape = add_text(Box(93, 34, 2), "PLA Silk", font="Futura Made Up")
    assert shape.volume == pytest.approx(add_text(Box(93, 34, 2), "PLA Silk").volume, rel=1e-6)
    lettered = lettering(shape)
    assert (lettered.font, lettered.missing) == ("Standard", "Futura Made Up")
    (found,) = checks.run(shape, only=["text"])
    assert found.plain.startswith("Futura Made Up isn't installed on this computer, so the letters are drawn in Standard")


def test_a_font_choice_takes_an_installed_name():
    rows = [{"name": "font", "kind": "choice", "options": list(FONTS), "font": True}]
    assert edit.typed_values(rows, {"font": "Futura"}, "tag") == {"font": "Futura"}
    with pytest.raises(ValueError):
        edit.typed_values([{**rows[0], "font": False}], {"font": "Futura"}, "tag")
