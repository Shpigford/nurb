"""A part bigger than the bed prints as pieces that each fit it, pinned with filament."""

import io
import zipfile

import pytest
import trimesh
from build123d import Box, Pos

from nurb import engine_run, pieces

LONG = '''from nurb import *


@part
def rail(length=360.0):
    rail = Box(length, 60, 30) - Pos(0, 0, 8) * Box(length - 40, 30, 30)
    return split_for_bed(rail)
'''


def test_the_fewest_pieces_that_fit():
    assert pieces.counts((200, 200), (256, 256, 256)) == (1, 1)
    assert pieces.counts((360, 60), (256, 256, 256)) == (2, 1)
    assert pieces.counts((600, 300), (256, 256, 256)) == (3, 2)
    # As it lies, never turned: a download lays pieces out unturned, so on a 250 x 210
    # bed a 180 x 460 part is three pieces, not two that only fit sideways.
    assert pieces.counts((180, 460), (250, 210, 220)) == (1, 3)
    with pytest.raises(ValueError, match="more than 64 pieces"):
        pieces.counts((5000, 5000), (256, 256, 256))


def test_each_cut_gets_pins_where_the_wall_holds_them():
    rail = Box(360, 60, 30) - Pos(0, 0, 8) * Box(320, 30, 30)
    cut = pieces.cut(rail, (256, 256, 256))
    assert len(cut) == 2
    assert all(p.bounding_box().size.X <= 256 - 2 * pieces.MARGIN for p in cut)
    lost = rail.volume - sum(p.volume for p in cut)
    hole = 3.14159 * (pieces.PIN_HOLE / 2) ** 2 * 2 * pieces.PIN_DEPTH
    assert lost == pytest.approx(len(pieces._pin_spots(rail, "x", 0.0)) * hole, rel=0.02)
    assert len(pieces._pin_spots(rail, "x", 0.0)) >= 2
    # A wall too thin to hold a hole gets none.
    assert pieces._pin_spots(Box(360, 60, 3), "x", 0.0) == []


def test_a_part_too_big_for_the_bed_builds_as_tinted_pieces_and_exports_apart(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "rail.py").write_text(LONG)
    result = engine_run._build_in_process(tmp_path, "rail")
    assert result["error"] is None, result.get("traceback")
    assert result["stats"]["pieces"] == 2
    assert not [f for f in result["findings"] if f["severity"] == "fail"], result["findings"]
    scene = trimesh.load(io.BytesIO(result["glb_bytes"]), file_type="glb")
    assert sorted(scene.geometry) == ["piece-0-0", "piece-1-1"]

    exported = engine_run._export_in_process(tmp_path, "rail", "3mf")
    with zipfile.ZipFile(io.BytesIO(exported["bytes"])) as bundle:
        model = bundle.read("3D/3dmodel.model").decode()
    assert model.count("<object ") >= 2
    assert "2 parts laid out to print" in (exported["note"] or "")


def test_a_part_that_fits_stays_whole(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "rail.py").write_text(LONG.replace("length=360.0", "length=200.0"))
    result = engine_run._build_in_process(tmp_path, "rail")
    assert result["error"] is None and "pieces" not in result["stats"]


def test_a_part_with_colors_says_it_cannot_split_rather_than_losing_them(tmp_path):
    (tmp_path / "parts").mkdir()
    colored = LONG.replace("return split_for_bed(rail)", 'return split_for_bed(add_color(rail, "#d8ceb6"))')
    (tmp_path / "parts" / "rail.py").write_text(colored)
    result = engine_run._build_in_process(tmp_path, "rail")
    assert result["error"] and "cannot keep colors or lettering" in result["error"]
