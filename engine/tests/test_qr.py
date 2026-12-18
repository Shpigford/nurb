"""QR codes: the encoder reads back in a real scanner, and so does the printed part."""

import io
import pathlib

import numpy as np
import pytest
import trimesh
import zxingcpp
from build123d import Box

from nurb import add_text, builder, checks, raster
from nurb.qr import ECC_LEVELS, add_qr, capacity, encode, outlines
from nurb.registry import Rejected
from nurb.text import lettering

SIGN = pathlib.Path(__file__).parents[1] / "examples" / "tags" / "parts" / "qr_sign.py"
LONG = "https://makerworld.com/en/models/476280-customizable-parametric-qr-code-generator?from=search#profileId-123"


def scan(pixels):
    """What a phone's scanner (ZXing, the one Android ships) reads in the picture, or None."""
    found = zxingcpp.read_barcodes(pixels)
    return found[0].text if found else None


def grid_image(grid):
    dark = np.pad(np.array(grid, dtype=np.uint8), 4)
    return (255 - dark * 255).astype(np.uint8).repeat(4, 0).repeat(4, 1)


@pytest.mark.parametrize("ecc", ECC_LEVELS)
@pytest.mark.parametrize("length", [1, 40, 300, 1200])
def test_every_level_and_size_scans_back_to_its_text(ecc, length):
    text = ("Wi-Fi é:/;" * 200)[:length]
    if len(text.encode()) > capacity(ecc):
        pytest.skip("more than this level holds")
    grid = encode(text, ecc)
    assert scan(grid_image(grid)) == text


def test_text_too_long_for_any_code_is_refused_with_the_limit_and_the_way_out():
    with pytest.raises(ValueError, match=r"more than a QR code holds .* 1273; shorten the text or use error_correction 'L'"):
        encode("x" * 2000, "H")
    with pytest.raises(ValueError, match="shorten the text$"):
        encode("x" * 3000, "L")
    with pytest.raises(ValueError, match="error_correction is one of"):
        encode("x", "X")


def test_squares_touching_at_a_corner_are_pulled_apart_not_joined_at_a_point():
    checker = [[(r + c) % 2 == 0 for c in range(3)] for r in range(3)]
    shapes = outlines(checker)
    assert len(shapes) == 5 and all(not holes for _, holes in shapes)
    points = [p for outer, _ in shapes for p in outer]
    assert len(points) == len(set(points)) == 20
    # A ring keeps its hole.
    ring = [[True, True, True], [True, False, True], [True, True, True]]
    assert [len(holes) for _, holes in outlines(ring)] == [1]


@pytest.mark.parametrize("style", ["raised", "engraved", "flush"])
def test_the_built_part_scans_from_its_top_view(style):
    shape, _, _ = builder.build(SIGN, overrides={"style": style})
    assert len(shape.solids()) == 1 and shape.is_valid
    assert lettering(shape).color == "#000000"
    glb = builder.to_glb(shape)
    assert sorted(trimesh.load(io.BytesIO(glb), file_type="glb").geometry) == ["color-000000-1", "color-f4f4f2-0"]
    picture = raster.frame(glb, view="top", width=800, height=800, ghost=False)
    assert scan(np.ascontiguousarray(picture[:, :, :3])) == "https://nurb.app"


def test_an_engraved_code_in_one_color_does_not_scan_from_straight_above():
    # Why the topic steers to two colors: without one the pockets are the part's color.
    shape = add_qr(Box(50, 50, 3), "https://nurb.app", style="engraved", color=None)
    picture = raster.frame(builder.to_glb(shape), view="top", width=800, height=800, ghost=False)
    assert scan(np.ascontiguousarray(picture[:, :, :3])) is None


def test_the_sign_builds_clean_in_every_style():
    for style in ("raised", "engraved", "flush"):
        shape, _, _ = builder.build(SIGN, overrides={"style": style})
        assert shape.is_valid and [f.rule for f in checks.run(shape)] == []


def test_squares_thinner_than_the_printer_draws_are_refused_with_what_to_change():
    with pytest.raises(Rejected, match=r"each square is 0\.\d\dmm, thinner than the 1\.00mm .* at least \d+mm across, shorten the text, or set error correction to L \(\d+ squares\)"):
        add_qr(Box(30, 30, 3), LONG, error_correction="Q")
    # Already at the lowest level, there is no level to offer.
    with pytest.raises(Rejected, match=r"across, or shorten the text$"):
        add_qr(Box(30, 30, 3), LONG, error_correction="L")
    # The same text on a plate big enough prints.
    assert lettering(add_qr(Box(80, 80, 3), LONG, error_correction="Q")).stroke >= 1.0


def test_a_size_without_its_clear_border_is_refused_and_one_with_it_fits():
    with pytest.raises(Rejected, match=r"needs 4 squares of clear border.* fits one 29\.\d+mm across at most"):
        add_qr(Box(40, 40, 3), "hi", size=35)
    shape = add_qr(Box(40, 40, 3), "hi", size=25)
    assert lettering(shape).letters.bounding_box().size.X == pytest.approx(25, abs=0.1)


def test_empty_text_leaves_the_part_alone():
    plate = Box(40, 40, 3)
    assert add_qr(plate, "") is plate


def test_a_label_beside_the_code_shares_its_color_and_another_color_is_refused():
    from build123d import Plane, Pos, Rectangle

    plate = Box(40, 55, 3)
    code = (Plane.XY.offset(1.5) * Pos(0, 7.5) * Rectangle(40, 40)).face()
    label = (Plane.XY.offset(1.5) * Pos(0, -20) * Rectangle(36, 10)).face()
    shape = add_text(add_qr(plate, "hi", code), "Wi-Fi", label, color="#000000")
    assert lettering(shape).color == "#000000" and shape.is_valid
    with pytest.raises(ValueError, match="print in one color"):
        add_text(add_qr(plate, "hi", code), "Wi-Fi", label, color="#ffffff")


def test_the_text_check_names_the_qr_code_when_a_card_asks_for_wider_lines():
    shape = add_qr(Box(40, 40, 3), "https://nurb.app")
    assert checks.run(shape, only=["text"]) == []
    found = checks.run(shape, checks.Context(min_wall=2.5), only=["text"])
    assert len(found) == 1 and "the QR code's squares are too small" in found[0].plain
