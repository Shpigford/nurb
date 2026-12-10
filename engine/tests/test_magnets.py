"""magnet(): a press-fit pocket or an embedded cavity, the magnet recorded, and where to pause."""

import io

from build123d import Align, Box, Pos, Rot, Vector
import pytest
import trimesh

from nurb import builder, magnet
from nurb.checks import run
from nurb.holes import HARDWARE, bill


def block():
    return Box(40, 20, 10, align=(Align.CENTER, Align.CENTER, Align.MIN))


def test_a_press_fit_pocket_opens_on_the_face_a_little_wider_than_the_magnet():
    part = block() - magnet(Pos(0, 0, 10) * Rot(180, 0, 0), "6x3")
    assert not part.is_inside(Vector(3.05, 0, 9.9))  # 6.2 across, open at the top
    assert part.is_inside(Vector(3.15, 0, 9))
    assert not part.is_inside(Vector(0, 0, 6.9))  # 3.2 deep
    assert part.is_inside(Vector(0, 0, 6.7))


def test_an_embedded_magnet_is_a_closed_cavity_under_the_face():
    part = block() - magnet(Pos(0, 0, 10) * Rot(180, 0, 0), "6x3", method="embed")
    assert part.is_inside(Vector(0, 0, 9.7))  # the 0.6 cover
    assert not part.is_inside(Vector(0, 0, 8))
    assert part.is_inside(Vector(0, 0, 6))  # 3.2 deep under the cover ends at 6.2
    assert len(part.solids()) == 1


def test_a_block_magnet_is_long_along_the_pocket_x():
    part = block() - magnet(Pos(0, 0, 0), "10x5x2")
    assert not part.is_inside(Vector(4.9, 0, 1))
    assert part.is_inside(Vector(0, 2.8, 1))


def test_sizes_and_methods_are_refused_with_what_to_write():
    with pytest.raises(ValueError, match='"6x3"'):
        magnet((0, 0, 0), "M3")
    with pytest.raises(ValueError, match="press"):
        magnet((0, 0, 0), "6x3", method="glue")
    with pytest.raises(ValueError, match="straight up or down"):
        magnet(Pos(20, 0, 5) * Rot(0, -90, 0), "6x3", method="embed")


def test_the_list_names_the_magnet_and_says_where_to_pause():
    token = HARDWARE.set([])
    try:
        part = block()
        part -= magnet(Pos(-10, 0, 10) * Rot(180, 0, 0), "6×3mm", method="embed")
        part -= magnet(Pos(10, 0, 10) * Rot(180, 0, 0), "6x3", method="embed")
        part -= magnet(Pos(0, 5, 0), "10x5x2", method="embed")
        part -= magnet(Pos(0, -5, 10) * Rot(180, 0, 0), "8x2")
        rows = bill(HARDWARE.get(), bed=0.0)
    finally:
        HARDWARE.reset(token)
    assert [(r["name"], r["count"], r.get("note")) for r in rows] == [
        # From the bed up: the cavity closes at 0.6 cover + 2.2 deep.
        ("10 × 5 × 2 mm block magnet", 1, "Pause the print at 2.8 mm and drop it in"),
        ("6 × 3 mm round magnet", 2, "Pause the print at 9.4 mm and drop them in"),
        ("8 × 2 mm round magnet", 1, None),
    ]


def test_a_built_part_draws_its_magnets_and_its_thin_cover_is_not_a_thin_wall(tmp_path):
    parts = tmp_path / "parts"
    parts.mkdir()
    (parts / "lid.py").write_text(
        "from nurb import *\n\n@part\ndef lid(draft=False):\n"
        "    body = Box(30, 20, 8, align=(Align.CENTER, Align.CENTER, Align.MIN))\n"
        "    for x in (-8, 8):\n"
        "        body -= magnet(Pos(x, 0, 0), '6x2', method='embed')\n"
        "    return body\n"
    )
    shape, *_ = builder.build(parts / "lid.py")
    scene = trimesh.load(io.BytesIO(builder.to_glb(shape)), file_type="glb")
    assert "hardware-steel" in scene.geometry
    assert not [f for f in run(shape) if f.rule == "min_wall"]


def test_a_magnet_is_saved_by_its_size(tmp_path, monkeypatch):
    from nurb import workshop

    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path))
    (saved,) = workshop.save_hardware({"kind": "magnet", "size": "6 x 3", "length": 9})
    assert saved == {"kind": "magnet", "size": "6x3", "name": "6 × 3 mm round magnet", "count": 0}
    with pytest.raises(ValueError, match="no magnet size"):
        workshop.save_hardware({"kind": "magnet", "size": "M3"})


def test_lettering_beside_an_embedded_magnet_is_not_a_thin_wall():
    from nurb import add_text
    from nurb.builder import Hardware

    token = HARDWARE.set([])
    try:
        body = Box(40, 20, 8, align=(Align.CENTER, Align.CENTER, Align.MIN))
        body = body - magnet(Pos(0, 0, 8) * Rot(180, 0, 0), "6x3", method="embed")
        body = add_text(body, "HI", size=6, depth=0.6)
        body._nurb_hardware = Hardware(HARDWARE.get())
    finally:
        HARDWARE.reset(token)
    assert not [f for f in run(body) if f.rule == "min_wall"]


SPLIT = """from nurb import *

@part
def bar(draft=False):
    body = Box(400, 20, 8, align=(Align.CENTER, Align.CENTER, Align.MIN))
    body += Pos(100, 0, -10) * Box(20, 20, 10, align=(Align.CENTER, Align.CENTER, Align.MIN))
    body -= magnet(Pos(-100, 0, 8) * Rot(180, 0, 0), "6x2", method="embed")
    return split_for_bed(body)
"""

TILTED = """from nurb import *

@part
def tilted(draft=False):
    body = Box(30, 20, 8, align=(Align.CENTER, Align.CENTER, Align.MIN))
    body -= magnet(Pos(0, 0, 8) * Rot(180, 0, 0), "6x2", method="embed")
    return Rot(0, 90, 0) * body
"""


def test_a_piece_cut_for_the_bed_pauses_from_its_own_bottom(tmp_path):
    from nurb import engine_run

    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "bar.py").write_text(SPLIT)
    built = engine_run._build_in_process(tmp_path, "bar")
    # The foot under the other half drops the whole part to -10, but this piece starts at 0.
    assert built["stats"]["hardware"][0]["note"] == "Pause the print at 7.4 mm and drop it in"
    assert not [f for f in built["findings"] if f["rule"] == "min_wall"]


def test_a_magnet_turned_on_its_side_after_the_cut_says_it_cannot_be_dropped_in(tmp_path):
    from nurb import engine_run

    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "tilted.py").write_text(TILTED)
    built = engine_run._build_in_process(tmp_path, "tilted")
    assert built["stats"]["hardware"][0]["note"].startswith("Lies on its side")


def test_an_nfc_tag_is_a_closed_cavity_under_a_thicker_cover():
    from nurb import nfc_tag

    part = block() - nfc_tag(Pos(0, 0, 10) * Rot(180, 0, 0), "25x1")
    assert part.is_inside(Vector(0, 0, 9.1))  # the 1.0 cover
    assert not part.is_inside(Vector(0, 0, 8.5))  # 1.2 deep under it
    assert part.is_inside(Vector(0, 0, 7.7))
    assert len(part.solids()) == 1


def test_an_nfc_tag_is_listed_with_where_to_pause_and_warns_beside_metal():
    from nurb import nfc_tag
    from nurb.magnets import tag_findings

    placed = []
    token = HARDWARE.set(placed)
    try:
        part = block() - nfc_tag(Pos(0, 0, 10) * Rot(180, 0, 0), "25x1")
        clear = list(placed)
        part = part - magnet(Pos(15, 0, 0), "6x3")
    finally:
        HARDWARE.reset(token)
    rows = bill(clear, bed=0.0)
    assert rows[0]["name"] == "25 × 1 mm round NFC tag"
    assert rows[0]["note"] == "Pause the print at 9 mm and drop it in"
    assert tag_findings(clear) == []
    found = tag_findings(placed)
    assert [f.rule for f in found] == ["nfc_metal"]
    assert "6 × 3 mm round magnet" in found[0].said


def test_metal_well_away_from_an_nfc_tag_is_fine():
    from nurb import nfc_tag
    from nurb.magnets import tag_findings

    placed = []
    token = HARDWARE.set(placed)
    try:
        nfc_tag(Pos(0, 0, 10) * Rot(180, 0, 0), "25x1")
        magnet(Pos(30, 0, 0), "6x3")
    finally:
        HARDWARE.reset(token)
    assert tag_findings(placed) == []


def test_a_built_part_with_a_tag_beside_a_magnet_reports_it(tmp_path):
    parts = tmp_path / "parts"
    parts.mkdir()
    (parts / "tagged.py").write_text(
        "from nurb import *\n\n@part\ndef tagged(draft=False):\n"
        "    body = Box(60, 40, 10, align=(Align.CENTER, Align.CENTER, Align.MIN))\n"
        "    body -= nfc_tag(Pos(0, 0, 10) * Rot(180, 0, 0), '25x1')\n"
        "    return body - magnet(Pos(17.5, 0, 0), '6x3')\n"
    )
    shape, *_ = builder.build(parts / "tagged.py")
    found = [f for f in run(shape) if f.rule == "nfc_metal"]
    assert len(found) == 1
    assert not [f for f in run(shape) if f.rule == "min_wall"]
