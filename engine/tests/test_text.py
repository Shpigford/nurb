"""Text on parts: the bundled fonts, the three styles, and what carries the letters
through to the viewer, the checks and the 3MF."""

import io
import locale
import pathlib
import zipfile

import pytest
from build123d import Axis, Box, Edge, Pos, Rectangle, Rot, Text

from nurb import builder, checks, edit
from nurb.registry import part
from nurb.text import FONTS, KINDS, add_text, font_file, lettering

TAG = pathlib.Path(__file__).parents[1] / "src" / "nurb" / "starter_parts" / "name_tag.py"


def plate():
    return Box(93, 34, 2)


def thinner(path, em=200):
    """How much of a font's ink lies in strokes thinner than a width, as a function of that width per em.

    A disc of diameter d fits anywhere in a stroke d wide or wider, so the ink no disc
    of radius r can reach (what an opening by that disc takes away) is the ink in strokes
    under 2r. A font's stroke is the width where that reaches 5% of A-Z, a-z and 0-9. Taking
    5% rather than the very thinnest lets a pointed tip or a sharp corner go, and keeps
    a script's hairlines, which run the length of every letter.
    """
    import numpy as np
    from PIL import Image, ImageDraw, ImageFont
    from scipy import ndimage

    chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
    font = ImageFont.truetype(str(path), em)
    cell = int(em * 1.6)
    image = Image.new("L", (cell * 8, cell * 8), 0)
    draw = ImageDraw.Draw(image)
    for i, c in enumerate(chars):
        draw.text(((i % 8) * cell + em // 4, (i // 8) * cell + em // 4), c, font=font, fill=255)
    ink = np.asarray(image) > 127
    depth = ndimage.distance_transform_edt(ink)

    def kept(r):
        return np.count_nonzero((ndimage.distance_transform_edt(depth < r) < r) & ink)

    # A disc a pixel across reaches all but the antialiased rim; that is the whole.
    whole = kept(1.0)
    return lambda width: 1 - kept(width * em / 2) / whole


@pytest.mark.parametrize("font", list(FONTS))
def test_stroke_table_is_what_each_font_draws(font):
    """The text rule's sizes come from this table, so it is measured, not remembered."""
    share, stroke = thinner(font_file(font)), FONTS[font].stroke
    assert share(stroke - 0.004) < 0.05 <= share(stroke + 0.004)


@pytest.mark.parametrize("font", list(FONTS))
def test_every_font_ships_with_its_license_and_a_kind(font):
    face = FONTS[font]
    assert face.kind in KINDS
    license = font_file(font).with_name(face.file.split("-")[0] + "-OFL.txt")
    assert "SIL OPEN FONT LICENSE" in license.read_text(encoding="utf-8").upper()


def test_the_guide_names_every_font():
    """The topic is how an agent learns which font fits a request."""
    topic = (pathlib.Path(__file__).parents[1] / "src" / "nurb" / "topics" / "text-and-artwork.md").read_text(encoding="utf-8")
    assert [f for f in FONTS if f not in topic] == []


# Pairs that touch in one font or another: kerned diagonals, round letters set tight,
# and a script's joins, which touch on every letter.
SAMPLE = "AVAWAY Tya LT VY SS ee rn fifl Biscuit 2026"


@pytest.mark.parametrize("font", list(FONTS))
def test_every_font_builds_touching_letters_as_one_closed_solid(font):
    """Each font was swept over every pair of letters and of digits before it shipped;
    this is the sample that keeps a change to the merge from breaking one quietly."""
    shape = add_text(Box(600, 30, 3), SAMPLE, font=font, size=10)
    assert shape.is_valid and len(shape.solids()) == 1
    assert builder._welded(shape).is_watertight


def test_a_character_the_font_cannot_draw_is_refused():
    with pytest.raises(ValueError, match="Standard has no ✓ to draw"):
        add_text(plate(), "ok ✓")


def test_a_japanese_name_is_pointed_at_the_font_that_draws_it():
    with pytest.raises(ValueError, match="M PLUS 1p has them"):
        add_text(plate(), "さくら")
    shape = add_text(plate(), "さくら 東京", font="M PLUS 1p")
    assert shape.is_valid and len(shape.solids()) == 1 and builder._welded(shape).is_watertight


@pytest.mark.parametrize("style", ["raised", "engraved", "flush"])
def test_every_style_is_one_valid_solid_that_fits_the_face(style):
    shape = add_text(plate(), "PLA Silk", style=style)
    assert shape.is_valid and len(shape.solids()) == 1
    lettered = lettering(shape)
    # Fit to the face inside the 2mm margin: the 34mm side is what limits "PLA Silk".
    assert 20 < lettered.smallest < 30
    if style == "engraved":
        assert lettered.letters is None
        assert shape.volume < plate().volume
    else:
        # The dot on the i is a solid of its own and stays with the letters.
        assert len(lettered.letters.solids()) == 8
        assert lettered.base.volume + lettered.letters.volume == pytest.approx(shape.volume, rel=1e-6)


def test_engraved_letters_with_a_color_get_a_floor_in_it():
    """The cut is the one a plain engraving makes; the color goes under it, not in it."""
    plain = add_text(plate(), "AB", style="engraved", size=12)
    shape = add_text(plate(), "AB", style="engraved", size=12, color="#F2F2EF")
    lettered = lettering(shape)
    assert shape.is_valid and len(shape.solids()) == 1
    assert shape.volume == pytest.approx(plain.volume)
    assert lettered.color == "#f2f2ef"
    floor = lettered.letters.bounding_box()
    assert (floor.min.Z, floor.max.Z) == pytest.approx((-0.2, 0.4))
    assert lettered.base.volume + lettered.letters.volume == pytest.approx(shape.volume, rel=1e-6)
    assert builder.by_filament([shape])[1] == [None, "#f2f2ef"]
    assert all(builder._welded(b).is_watertight for b in (lettered.base, lettered.letters))


def test_engraved_color_survives_joining_the_labelled_piece(tmp_path):
    path = tmp_path / "joined.py"
    path.write_text(
        "from nurb import *\n@part\ndef joined():\n"
        '    tag = add_text(Box(40, 20, 3), "AB", style="engraved", color="#f2f2ef")\n'
        "    return tag + Pos(30, 0, 0) * Box(20, 20, 3)\n"
    )
    shape, _, _ = builder.build(path)
    assert builder.by_filament([shape])[1] == [None, "#f2f2ef"]


def test_letters_cut_clean_through_have_no_floor_to_color():
    shape = add_text(plate(), "AB", style="engraved", size=12, depth=5, color="#f2f2ef")
    assert shape.is_valid and lettering(shape).letters is None
    assert builder.by_filament([shape])[1] is None


def test_text_builds_the_same_shape_every_time():
    """The doctrine kept text off parts because a system font differs by machine. A
    bundled font is the same file everywhere, so two builds must agree exactly."""
    a = add_text(plate(), "nurb 2026")
    b = add_text(plate(), "nurb 2026")
    assert (round(a.volume, 6), len(a.faces())) == (round(b.volume, 6), len(b.faces()))


def test_empty_text_leaves_the_part_alone():
    body = plate()
    assert add_text(body, "  ") is body


def test_text_on_a_side_face_reads_left_to_right():
    body = Box(60, 20, 30)
    front = body.faces().sort_by(Axis.Y)[0]
    shape = add_text(body, "FRONT", front)
    letters = lettering(shape).letters.bounding_box()
    assert letters.max.Y <= -10 + 1e-6 and letters.min.Y == pytest.approx(-10.6, abs=1e-3)
    assert letters.size.X > letters.size.Z  # laid along the face, not up it


def test_on_the_underside_the_letters_have_their_top_towards_minus_y():
    """The front of a case that is printed face down is stood up with +Y at the top, and then they stand on their head without rotation=180."""
    bottom = plate().faces().sort_by(Axis.Z)[0]
    # An L has more of itself at its foot.
    lean = lambda **how: (cut := plate() - add_text(plate(), "L", bottom, size=10, style="engraved", **how)).center().Y - cut.bounding_box().center().Y  # noqa: E731
    assert lean() > 0.5 and lean(rotation=180) < -0.5


def test_raised_text_on_top_knows_where_a_filament_swap_goes():
    assert lettering(add_text(plate(), "AB")).swap_mm == 2.0
    assert lettering(add_text(plate(), "AB", style="flush")).swap_mm is None


def test_the_checks_judge_the_part_without_its_text_and_the_text_on_its_own():
    """Glyph flanks are hundreds of small faces and a 0.6mm relief is not a wall."""
    assert checks.run(add_text(plate(), "PLA Silk")) == []
    small = checks.run(add_text(plate(), "PLA Silk", size=4.0))
    assert [f.rule for f in small] == ["text"]
    assert "size 7.2mm or more" in small[0].message
    assert small[0].plain.startswith("the Standard letters are too small")


def test_raised_text_on_the_bed_face_fails_and_flush_there_does_not():
    bottom = plate().faces().sort_by(Axis.Z)[0]
    found = checks.run(add_text(plate(), "PLA Silk", bottom), only=["text"])
    assert [(f.rule, f.severity) for f in found] == [("text", checks.FAIL)]
    assert "turned over" in found[0].said
    assert checks.run(add_text(plate(), "PLA Silk", bottom, style="flush"), only=["text"]) == []
    assert checks.run(add_text(plate(), "PLA Silk"), only=["text"]) == []


@pytest.mark.parametrize("later", [None, "raised", "flush"])
def test_engraving_keeps_the_thin_floor_visible_to_structural_checks(later):
    shape, _, _ = builder.build(
        TAG, overrides={"thickness": 1.5, "letter_depth": 1.2, "style": "engraved"}
    )
    if later:
        face = (Pos(-26, 0, 1.5) * Rectangle(6, 10)).face()
        shape = add_text(shape, "I", face, size=8, style=later)
    findings = checks.run(shape, only=["min_wall"])
    assert len(findings) == 1 and findings[0].rule == "min_wall"
    assert findings[0].value == pytest.approx(0.3, abs=0.01)


def test_printer_fit_includes_raised_lettering():
    shape = add_text(Box(256, 256, 255.8), "AB", size=10)
    findings = checks.run(shape, only=["build_volume"])
    assert len(findings) == 1 and findings[0].rule == "build_volume"


def test_the_viewer_gets_the_letters_as_their_own_node():
    import trimesh

    glb = builder.to_glb(add_text(plate(), "AB", style="flush"))
    scene = trimesh.load(io.BytesIO(glb), file_type="glb")
    assert sorted(scene.geometry) == ["part", "text"]


def test_the_3mf_puts_the_letters_on_filament_two_in_one_object(tmp_path):
    shape = add_text(plate(), "AB")
    target = tmp_path / "tag.3mf"
    builder.write_3mf(builder.by_filament([shape])[0], target)
    config = zipfile.ZipFile(target).read("Metadata/model_settings.config").decode()
    assert config.count("<part ") == 2
    assert '<metadata key="name" value="text"/>\n      <metadata key="extruder" value="2"/>' in config
    # A part without text is written exactly as before, with no settings file.
    builder.write_3mf(builder.by_filament([plate()])[0], target)
    assert "Metadata/model_settings.config" not in zipfile.ZipFile(target).namelist()


def test_a_3mf_leaves_the_language_of_the_process_alone(tmp_path):
    before = locale.setlocale(locale.LC_ALL)
    builder.write_3mf(builder.by_filament([plate()])[0], tmp_path / "plate.3mf")
    assert locale.setlocale(locale.LC_ALL) == before


def test_a_literal_annotation_is_a_choice_and_a_plain_string_is_text():
    from typing import Literal

    @part
    def tag(text="Hi", style: Literal["raised", "flush"] = "raised", bad: Literal["a"] = "b", n=2):
        return Box(1, 1, 1)

    rows = {r["name"]: r for r in builder.describe(tag._nurb, tag._nurb.params)}
    assert "font" not in rows["style"]
    assert rows["text"]["kind"] == "str"
    assert rows["style"] == {**rows["style"], "kind": "choice", "options": ["raised", "flush"]}
    # A default outside its own options would be a picker with nothing picked.
    assert rows["bad"]["kind"] == "str"
    assert rows["n"]["kind"] == "int"


@pytest.mark.parametrize(
    "overrides,said",
    [
        ({}, []),
        ({"style": "flush", "text": "PLA Silk"}, []),
        # Stardos Stencil's hairline serifs need bigger letters than a 20mm tag has room
        # for; Saira's even strokes print at that size.
        ({"style": "engraved", "font": "Stencil"}, ["text"]),
        ({"font": "Saira Stencil One"}, []),
        ({"font": "Pacifico"}, []),
        ({"text": ""}, []),
        # A long name on a 60mm tag fits at 6mm, under what prints cleanly: the panel says so.
        ({"style": "flush", "text": "Sir Reginald"}, ["text"]),
    ],
)
def test_the_name_tag_example_builds_in_every_style(overrides, said):
    shape, params, _ = builder.build(TAG, overrides=overrides or None)
    assert len(shape.solids()) == 1 and shape.is_valid
    assert [f.rule for f in checks.run(shape)] == said
    assert [p["kind"] for p in params][:3] == ["str", "choice", "choice"]


def test_a_font_parameter_is_a_picker_over_every_font():
    from nurb import Font

    @part
    def tag(font: Font = "Pacifico", other: Font = "Arial"):
        return Box(1, 1, 1)

    rows = {r["name"]: r for r in builder.describe(tag._nurb, tag._nurb.params)}
    assert rows["font"]["kind"] == "choice" and rows["font"]["options"] == list(FONTS) and rows["font"]["font"]
    # A default nurb does not ship can be a font installed on this computer, so it is a picker too.
    assert rows["other"]["kind"] == "choice" and rows["other"]["font"]


def test_typing_a_name_and_saving_it_rewrites_the_source():
    source = TAG.read_text(encoding="utf-8")
    out, written, skipped = edit.apply_to_source(source, {"text": "Mochi", "style": "flush"})
    assert written == ["style", "text"] and skipped == []
    assert 'text="Mochi"' in out and 'style: Literal["raised", "engraved", "flush"] = "flush"' in out


def test_moving_a_part_after_its_text_drops_the_text_rather_than_lying():
    """build123d copies attributes onto a moved shape. A part stood up after add_text
    must be judged, drawn and exported standing up, so the stale letters go."""
    from build123d import Pos, Rot

    body = Box(60, 20, 3) + Pos(25, 0, 8) * Box(10, 20, 14)
    flipped = Rot(180, 0, 0) * add_text(body, "Hi", size=6)
    assert lettering(flipped) is None
    assert checks.judged(flipped) is flipped
    assert {f.rule for f in checks.run(flipped)} >= {"floating"}


@pytest.mark.parametrize("placement", ["move", "locate", "position"])
def test_in_place_placement_drops_stale_viewer_and_filament_geometry(placement):
    import trimesh

    shape = add_text(Box(40, 20, 3), "AB", size=10)
    if placement == "position":
        shape.position = (100, 0, 0)
    else:
        getattr(shape, placement)(Pos(100, 0, 0) * Rot(90, 0, 0))
    assert lettering(shape) is None
    scene = trimesh.load(io.BytesIO(builder.to_glb(shape)), file_type="glb")
    box = shape.bounding_box()
    assert scene.bounds[0] == pytest.approx(tuple(box.min), abs=1e-5)
    assert scene.bounds[1] == pytest.approx(tuple(box.max), abs=1e-5)
    assert builder.by_filament([shape]) == ([shape], None)


def test_copying_or_leaving_placement_unchanged_preserves_lettering():
    import copy
    import trimesh

    shape = add_text(plate(), "AB", style="flush")
    for kept in (shape, copy.copy(shape)):
        kept.move(Pos(0, 0, 0))
        assert lettering(kept) is not None
        scene = trimesh.load(io.BytesIO(builder.to_glb(kept)), file_type="glb")
        assert set(scene.geometry) == {"part", "text"}


def test_a_plate_of_lettered_parts_keeps_each_ones_letters_where_it_was_laid():
    from build123d import Pos

    from nurb.text import moved

    tag = add_text(plate(), "AB")
    tag.label = "tag"
    a, b = moved(tag, Pos(-60, 0, 0)), moved(tag, Pos(60, 0, 0))
    entries, colors = builder.by_filament([a, b])
    assert colors == [None, "#ffffff"]
    assert [e[0][2] for e in entries] == ["tag", "tag"]
    for entry, x in zip(entries, (-60, 60)):
        (_, base, _), (_, letters, _) = entry
        assert base.bounding_box().center().X == pytest.approx(x, abs=1e-6)
        assert letters.bounding_box().center().X == pytest.approx(x, abs=2)


def test_the_mesh_rule_still_reads_the_letters():
    """The export is the whole part, so the rule that guards it sees the glyphs."""
    assert "mesh" in checks.WHOLE


@pytest.mark.parametrize("font,pair", [("Standard", "VY"), ("Standard", "SS"), ("Heavy", "vy"), ("Stencil", "VV"), ("Stencil", "HH")])
def test_kerned_letters_that_touch_still_export_closed(font, pair):
    """Glyphs that touch at a point crack the mesh the slicer gets; they are merged first."""
    shape = add_text(Box(40, 20, 3), pair, font=font, size=14)
    assert shape.is_valid and builder._welded(shape).is_watertight


LABELLED_STEPS = '''
from nurb import *


@part
def steps(corner=False):
    strip = Pos(20, 0, 1) * Box(60, 20, 2)
    for i, c in enumerate([0.1, 0.2, 0.3]):
        strip = strip + add_text(Pos(i * 20, 0, 3) * Box(16, 16, 6), f"{c:g}")
    if corner:
        block = Box(20, 20, 20) - Pos(6, 0, 6) * Box(10, 30, 10)
        inner = [e for e in block.edges() if abs(e.center().X - 1) < 1e-6 and abs(e.center().Z - 1) < 1e-6]
        strip = strip + Pos(60, 0, 10) * chamfer(inner, 1)
    return strip
'''


@pytest.mark.parametrize("corner, inside_corners", [(False, 0), (True, 1)])
def test_labelling_pieces_before_joining_them_keeps_the_letters_out_of_the_checks(tmp_path, corner, inside_corners):
    """Each step of a fit test is labelled, then the steps are joined into one strip.
    The join is a new shape, which dropped the letters, and five labelled steps then
    raised 359 inside-corner warnings off the glyphs. A real inside corner still counts."""
    path = tmp_path / "steps.py"
    path.write_text(LABELLED_STEPS)
    shape, _, _ = builder.build(path, overrides={"corner": corner})
    found = lettering(shape)
    assert found is not None and found.letters is not None
    assert [f.rule for f in checks.run(shape) if f.rule == "concave_cosmetic"] == ["concave_cosmetic"] * inside_corners


def test_the_pieces_of_a_letter_come_out_in_one_order_however_the_kernel_lists_them():
    import build123d

    from nurb.text import _outlines

    sketch = build123d.Text("i;:%", 20)

    class Listed:
        def __init__(self, faces):
            self.faces = lambda: faces

    def out(faces):
        return [[tuple(v) for v in f.vertices()] for f in _outlines(Listed(faces), 20).faces()]

    faces = list(sketch.faces())
    assert out(faces) == out(faces[::-1])
