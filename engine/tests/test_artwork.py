"""A logo or a drawing brought into a project: read as outlines, placed on a part, judged."""

import io
import json

import pytest
from build123d import Box, extrude
from PIL import Image, ImageDraw

from nurb import checks, drawings, db, engine_run, mcp_server
from nurb.text import lettering

BASE = "http://127.0.0.1:7373"

LOGO_SVG = b"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60">
  <rect width="100" height="60" fill="#ffffff"/>
  <path fill="#000" fill-rule="evenodd" d="M10 10 H50 V50 H10 Z M20 20 V40 H40 V20 Z"/>
  <circle cx="75" cy="30" r="15" fill="#e00"/>
  <circle cx="75" cy="30" r="5" fill="#fff"/>
  <path d="M5 55 L95 55" stroke="#000" stroke-width="3" fill="none"/>
</svg>"""


@pytest.mark.parametrize("path", [
    '<circle cx="50" cy="50" r="3" stroke-width="10"/>',  # a line wider than its ring
    '<path d="M10 10 H60 V10.3 H10 Z" stroke-width="1"/>',
    '<path d="M10 10 L50 10 L30 10 L30 60" stroke-width="1"/>',  # back over itself
    '<path d="M10 10 L50 10 L50 50 L10 50 L10 10.4" stroke-width="1"/>',  # its ends all but meet
    '<path d="M10 50 C 90 0 10 0 90 50" stroke-width="1"/>',
])
def test_a_stroke_the_kernel_cannot_offset_is_drawn(path):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="#000">{path}</svg>'
    drawing = drawings.drawing_of(svg.encode(), "svg")
    assert drawings._sketch(drawing, 50).area > 0


def test_an_outline_that_shrank_to_nothing_does_not_spoil_the_shape_beside_it():
    svg = b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 10 L50 10 L10 10 Z M20 20 h30 v30 h-30 z"/></svg>'
    assert drawings._sketch(drawings.drawing_of(svg, "svg"), 30).area == pytest.approx(900)


def ring_png(invert=False, line=0):
    """A ring with a dot in its middle and a square beside it, as a picture."""
    ink, paper = ("white", "black") if invert else ("black", "white")
    image = Image.new("RGB", (800, 500), paper)
    pen = ImageDraw.Draw(image)
    pen.ellipse((50, 50, 450, 450), fill=ink)
    pen.ellipse((150, 150, 350, 350), fill=paper)
    pen.ellipse((220, 220, 280, 280), fill=ink)
    pen.rectangle((500, 100, 750, 400), fill=ink)
    if line:
        pen.line((500, 450, 750, 450), fill=ink, width=line)
    out = io.BytesIO()
    image.save(out, "PNG")
    return out.getvalue()


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    yield conn
    conn.close()


def call(conn, name, args):
    return mcp_server.dispatch(conn, name, args, BASE)


def payload(result):
    assert result.is_error is False, result.content[0].text
    return json.loads(result.content[0].text)


def shapes(drawing):
    return sorted(len(holes) for holes in drawing.holes)


def test_an_svg_is_its_dark_shapes_and_lines_with_white_cutting_holes():
    """The white background is paper, the white dot cuts a hole in the red disc, and the
    stroked line becomes a band as wide as its stroke."""
    drawing = drawings.drawing_of(LOGO_SVG, "svg")
    assert shapes(drawing) == [0, 1, 1]
    # The line is 3 units of a 90-unit-wide drawing.
    assert drawing.thin == pytest.approx(3 / 90, abs=0.004)
    width, height = drawing.aspect
    assert width == pytest.approx(1.0) and height < 1


def test_a_picture_is_traced_with_holes_and_islands_either_way_round():
    """Dark on light and light on dark trace to the same shapes: a ring with a dot in
    its hole, and a square."""
    for picture in (ring_png(), ring_png(invert=True)):
        drawing = drawings.drawing_of(picture, "png")
        assert shapes(drawing) == [0, 0, 1]


def test_the_thinnest_line_is_measured_even_when_it_is_a_sliver_of_the_whole():
    bold = drawings.drawing_of(ring_png(), "png")
    lined = drawings.drawing_of(ring_png(line=4), "png")
    assert lined.thin < bold.thin / 4
    assert lined.thin < 0.01


def test_a_drawing_that_is_all_paper_says_so():
    blank = io.BytesIO()
    Image.new("RGB", (200, 200), "white").save(blank, "PNG")
    with pytest.raises(drawings.ArtworkError, match="no drawing"):
        drawings.drawing_of(blank.getvalue(), "png")
    with pytest.raises(drawings.ArtworkError, match="nothing to draw"):
        drawings.drawing_of(b'<svg xmlns="http://www.w3.org/2000/svg"><rect width="9" height="9" fill="#fff"/></svg>', "svg")


def test_the_outline_is_the_size_asked_for_and_extrudes_clean():
    drawing = drawings.drawing_of(ring_png(), "png")
    cutter = extrude(drawings._sketch(drawing, 60), 3)
    box = cutter.bounding_box()
    assert max(box.size.X, box.size.Y) == pytest.approx(60, abs=0.01)
    assert cutter.is_valid


def placed(tmp_path, size):
    (tmp_path / "parts").mkdir(exist_ok=True)
    (tmp_path / "artwork").mkdir(exist_ok=True)
    (tmp_path / "artwork" / "logo.svg").write_bytes(LOGO_SVG)
    source = tmp_path / "parts" / "badge.py"
    source.write_text(
        "from nurb import *\n"
        "def badge(size):\n"
        "    return add_artwork(Box(80, 50, 3), 'logo', size=size, color='#ff0000')\n"
    )
    namespace = {"__file__": str(source)}
    exec(compile(source.read_text(), str(source), "exec"), namespace)
    return namespace["badge"](size)


def test_artwork_on_a_face_is_its_own_body_and_judged_like_lettering(tmp_path):
    big = placed(tmp_path, 60)
    found = lettering(big)
    assert found is not None and found.letters is not None and found.color == "#ff0000"
    assert found.swap_mm == pytest.approx(3)
    assert not [f for f in checks.run(big) if f.rule == "text"]

    # At 8mm the 3-unit line is about 0.27mm, under what a printer lays down.
    small = placed(tmp_path, 8)
    warned = [f for f in checks.run(small) if f.rule == "text"]
    assert warned and "artwork" in warned[0].plain


def test_a_photo_attached_in_chat_becomes_artwork_a_part_builds_from(conn):
    project_id = db.create_project(conn, "badge")
    db.add_attachment(conn, project_id, "ring.png", "image/png", ring_png())
    kept = payload(call(conn, "import_artwork", {"project_id": project_id, "photo": "ring.png", "name": "logo"}))
    assert kept["name"] == "logo" and kept["shapes"] == 3
    assert 'add_artwork(body, "logo")' in kept["note"]
    assert payload(call(conn, "get_project", {"project_id": project_id}))["artwork"] == ["logo"]

    source = (
        "from nurb import *\n\n@part\ndef badge(size=40.0):\n"
        "    return add_artwork(Box(60, 40, 3), \"logo\", size=size)\n"
    )
    built = payload(call(conn, "write_part_source", {"project_id": project_id, "part_name": "badge", "source": source}))
    assert built["status"] == "ok", built


def test_new_artwork_rebuilds_the_parts_that_read_it_and_replaces_the_other_kind(conn, monkeypatch):
    project_id = db.create_project(conn, "badge")
    drawings.store(conn, project_id, ring_png(), "logo.png")
    db.create_part(conn, project_id, "badge", "from nurb import *\nadd_artwork(Box(9, 9, 2), 'logo')\n")
    queued = []
    monkeypatch.setattr(engine_run, "want_rebuild", lambda ids, project: queued.extend(ids))
    drawings.store(conn, project_id, LOGO_SVG, "logo.svg")
    assert len(queued) == 1
    assert [row["path"] for row in db.project_files_of(conn, project_id)] == ["artwork/logo.svg"]


def test_a_missing_name_says_which_artwork_the_project_has(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "artwork").mkdir()
    (tmp_path / "artwork" / "logo.svg").write_bytes(LOGO_SVG)
    source = tmp_path / "parts" / "badge.py"
    source.write_text("from nurb import *\ndef badge():\n    return artwork('cat')\n")
    namespace = {"__file__": str(source)}
    exec(compile(source.read_text(), str(source), "exec"), namespace)
    with pytest.raises(drawings.ArtworkError, match="It has: logo"):
        namespace["badge"]()


def test_a_sideways_phone_jpg_and_a_cmyk_jpg_come_in_upright_and_readable():
    """A portrait photo is stored landscape with an EXIF turn, which a PNG cannot
    carry, so it is turned before it is kept. A print shop's CMYK does not save as PNG."""
    bar = Image.new("RGB", (300, 100), "white")
    ImageDraw.Draw(bar).rectangle((20, 30, 280, 70), fill="black")
    turned = io.BytesIO()
    exif = Image.Exif()
    exif[0x0112] = 6
    bar.save(turned, "JPEG", exif=exif)
    _, kind, data, drawing = drawings.read(turned.getvalue(), "drawing.jpg")
    assert kind == "png"
    width, height = drawing.aspect
    assert height > width

    cmyk = io.BytesIO()
    bar.convert("CMYK").save(cmyk, "JPEG")
    assert drawings.read(cmyk.getvalue(), "logo.jpg")[3].loops


def test_a_white_shape_with_a_dark_outline_keeps_its_outline():
    badge = b"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="40" fill="#fff" stroke="#000" stroke-width="6"/>
    </svg>"""
    assert shapes(drawings.drawing_of(badge, "svg")) == [1]


def test_text_and_artwork_together_name_the_one_that_is_too_thin(tmp_path):
    """Tiny text beside big artwork: the warning is about the text, at the text's size."""
    (tmp_path / "parts").mkdir()
    (tmp_path / "artwork").mkdir()
    (tmp_path / "artwork" / "logo.svg").write_bytes(LOGO_SVG)
    source = tmp_path / "parts" / "badge.py"
    source.write_text(
        "from nurb import *\n"
        "def badge():\n"
        "    body = Box(160, 50, 3)\n"
        "    left = (Plane.XY.offset(1.5) * Pos(-60, 0) * Rectangle(30, 30)).face()\n"
        "    right = (Plane.XY.offset(1.5) * Pos(20, 0) * Rectangle(100, 50)).face()\n"
        "    body = add_text(body, 'HI', left, size=2)\n"
        "    return add_artwork(body, 'logo', right, size=60)\n"
    )
    namespace = {"__file__": str(source)}
    exec(compile(source.read_text(), str(source), "exec"), namespace)
    warned = [f for f in checks.run(namespace["badge"]()) if f.rule == "text"]
    assert warned and warned[0].message.startswith("Standard at 2.0mm")


BADGE = (
    "from nurb import *\n\n@part\ndef badge(logo: Artwork = \"ring\", size=30.0):\n"
    "    return add_artwork(Box(60, 40, 3), logo, size=size)\n"
)


def test_an_artwork_parameter_is_a_picker_and_swapping_it_builds_the_other_drawing(conn):
    project_id = db.create_project(conn, "badge")
    drawings.store(conn, project_id, ring_png(), "ring.png")
    drawings.store(conn, project_id, LOGO_SVG, "mark.svg")
    part_id = db.create_part(conn, project_id, "badge", BADGE)
    _, first = engine_run.run_build(conn, part_id)
    assert first["error"] is None, first["error"]
    row = next(p for p in first["params"] if p["name"] == "logo")
    assert row["kind"] == "artwork" and row["value"] == "ring"
    _, swapped = engine_run.run_build(conn, part_id, overrides={"logo": "mark"})
    assert swapped["error"] is None, swapped["error"]
    assert swapped["glb_bytes"] != first["glb_bytes"]
    _, missing = engine_run.run_build(conn, part_id, overrides={"logo": "nope"})
    assert "no artwork called 'nope'" in missing["error"] and "mark, ring" in missing["error"]


def test_a_panel_value_must_be_an_artwork_name():
    from nurb import edit

    rows = [{"name": "logo", "kind": "artwork"}]
    assert edit.typed_values(rows, {"logo": "mark"}, "badge") == {"logo": "mark"}
    with pytest.raises(ValueError, match="logo or drawing"):
        edit.typed_values(rows, {"logo": "../secrets"}, "badge")


def test_replacing_artwork_rebuilds_a_part_that_names_it_as_a_parameter_default(conn, monkeypatch):
    project_id = db.create_project(conn, "badge")
    drawings.store(conn, project_id, ring_png(), "ring.png")
    db.create_part(conn, project_id, "badge", BADGE)
    queued = []
    monkeypatch.setattr(engine_run, "want_rebuild", lambda ids, project: queued.extend(ids))
    drawings.store(conn, project_id, LOGO_SVG, "ring.svg")
    assert len(queued) == 1
