"""The border of nurb's compiled part: whatever comes in, it answers or it says no. It never reads beside an array and never ends the process."""

import fnmatch
import pathlib
import tomllib

import numpy as np
import pytest

from nurb import _native

ENGINE = pathlib.Path(__file__).parents[1]


@pytest.mark.parametrize("image", [
    np.zeros((4, 4, 3), np.uint8), np.zeros((4, 4), np.uint8), np.zeros(16, np.uint8), np.zeros((4, 4, 4, 4), np.uint8), b"1234", np.uint8(1),
    np.zeros((4, 4, 4)), np.zeros((4, 4, 4), np.int8), np.zeros((4, 4, 4), ">u2"), np.zeros((4, 8, 4), np.uint8)[:, ::2], np.zeros((4, 4, 4), np.uint8, order="F"),
    np.zeros((4, 4, 4), np.uint8)[::-1], np.array([[[None] * 4]]), None, 5,
])
def test_a_picture_of_another_kind_is_refused(image):
    with pytest.raises((ValueError, TypeError, BufferError)):
        _native.halve(image)


@pytest.mark.parametrize("h,w", [(0, 0), (0, 4), (4, 0), (1, 1), (1, 9), (9, 1), (3, 5), (2, 2)])
def test_half_of_an_odd_or_empty_picture(h, w):
    image = np.full((h, w, 4), 7, np.uint8)
    assert _native.halve(image) == bytes([7]) * ((h // 2) * (w // 2) * 4)


def test_half_a_picture_is_the_mean_by_how_opaque_each_pixel_is():
    image = np.random.default_rng(3).choice(np.array([0, 1, 85, 128, 254, 255], np.uint8), (200, 300, 4))
    four = image.reshape(100, 2, 150, 2, 4).swapaxes(1, 2).reshape(100, 150, 4, 4).astype(float)
    alpha = four[..., 3].mean(axis=2)
    color = (four[..., :3] * (four[..., 3:] / 255)).mean(axis=2) / np.where(alpha > 0, alpha / 255, 1)[..., None]
    assert (np.frombuffer(_native.halve(image), np.uint8).reshape(100, 150, 4) == np.rint(np.dstack([color, alpha]))).all()


def test_every_source_of_it_is_named_so_that_uv_builds_it_again():
    """`uv run` looks at these files and at no others."""
    settings = tomllib.loads((ENGINE / "pyproject.toml").read_text(encoding="utf-8"))
    keys = [key["file"] for key in settings["tool"]["uv"]["cache-keys"]]
    native = ENGINE / "native"
    files = [f.relative_to(ENGINE).as_posix() for f in native.rglob("*") if f.suffix in (".rs", ".toml", ".lock") and f.name != "rustfmt.toml" and not f.is_relative_to(native / "target")]
    assert "native/src/lib.rs" in files
    assert not [f for f in files if not any(fnmatch.fnmatch(f, key.replace("**/", "")) for key in keys)]


SQUARE = np.array([[0, 0, 0], [9, 0, 0], [9, 9, 0], [0, 9, 0]], float), np.array([[0, 1, 2], [0, 2, 3]])


@pytest.mark.parametrize("points,faces", [
    (SQUARE[0], [[0, 1, 4]]), (SQUARE[0], [[0, 1, -1]]), (SQUARE[0], [[0, 1, 2**40]]), (SQUARE[0][:0], [[0, 0, 0]]),
    (SQUARE[0][:, :2], [[0, 1, 2]]), (SQUARE[0], [[0, 1]]), (SQUARE[0].astype(np.float32), [[0, 1, 2]]),
])
def test_triangles_on_corners_that_are_not_there_are_refused(points, faces):
    faces = np.array(faces)
    with pytest.raises((IndexError, ValueError, BufferError)):
        _native.Skin(points, faces)
    if points.shape[1:] == (3,) and points.dtype == float and faces.shape[1] == 3:
        with pytest.raises(IndexError):
            _native.fill(points[:, :2].copy(), points[:, 2].copy(), faces, np.ones(1, np.uint8), np.empty((9, 9)), np.empty((9, 9), np.int32))


def test_numbers_that_are_none_and_places_far_away_draw_nothing_and_end():
    for bad in (np.nan, np.inf, -np.inf, 1e300):
        points = np.array([[0, 0, 0], [bad, 0, 0], [0, bad, bad]])
        skin = _native.Skin(points, np.array([[0, 1, 2]]))
        near, first = np.empty((20, 30)), np.empty((20, 30), np.int32)
        skin.fill(np.frombuffer(skin.points).reshape(-1, 3)[:, :2].copy(), np.zeros(len(skin.points) // 24), np.ones(1, np.uint8), near, first)
        lines = np.empty((20, 30), np.int16)
        _native.stroke(np.array([[0, 0, 0, bad, bad, bad]]), np.zeros(1, np.int16), near, 1.0, 2.0, lines)
        assert lines.shape == (20, 30)


def test_nothing_is_written_beside_or_over_an_answer():
    points, near = SQUARE[0][:, :2].copy(), np.zeros(4)
    call = lambda depth, first: _native.fill(points, near, SQUARE[1], np.ones(2, np.uint8), depth, first)  # noqa: E731
    both = np.zeros((9, 9))
    fixed = np.empty((9, 9))
    fixed.flags.writeable = False
    for depth, first in (
        (np.empty((9, 9)), np.empty((9, 8), np.int32)), (np.empty((9, 9)), np.empty((9, 9), np.int64)), (fixed, np.empty((9, 9), np.int32)),
        (np.empty((9, 18))[:, ::2], np.empty((9, 9), np.int32)), (both[:, :4], np.empty((9, 4), np.int32)),
        (both[:4], both.view(np.int32)[:4, :9]),
    ):
        with pytest.raises((ValueError, BufferError)):
            call(depth, first)


def test_a_picture_that_names_a_triangle_a_body_or_a_line_that_is_not_there_is_refused():
    skin = _native.Skin(*SQUARE)
    color, points, tones = np.empty((3, 3, 4), np.uint8), np.zeros((4, 2)), np.zeros((1, 15), np.uint8)
    for first, body in ((2, None), (0, [1, 0]), (0, [-1, 0])):
        with pytest.raises(IndexError):
            skin.paint(np.full((3, 3), first, np.int32), points, tones, color, None if body is None else np.array(body, np.int32))
    for body, flat in (([0], points), ([0, 0], points[:3])):
        with pytest.raises(ValueError):
            skin.paint(np.zeros((3, 3), np.int32), flat, tones, color, np.array(body, np.int32))
    with pytest.raises(IndexError):
        _native.draw_lines(np.full((3, 3), 1, np.int16), np.zeros((3, 3)), np.zeros((1, 3), np.uint8), 4, 3, color)
    with pytest.raises(ValueError):
        skin.edges(np.ones(1, np.uint8), 0.9)


def test_corners_that_lie_on_each_other_are_one_and_edges_that_two_triangles_share_are_found():
    points, faces = SQUARE
    apart = points[faces].reshape(-1, 3)
    skin = _native.Skin(np.vstack([apart, [[5, 5, 5]]]), np.arange(6).reshape(-1, 3))
    assert np.frombuffer(skin.points).reshape(-1, 3).tolist() == points.tolist()
    ends, owner = skin.edges(np.array([1, 0], np.uint8), 0.9)
    assert sorted(np.frombuffer(ends, np.int32).tolist()) == [0, 2] and np.frombuffer(owner, np.int32).tolist() == [0]
    # Flat, so no crease, and a third triangle on the same edge makes it none of two.
    assert not skin.edges(np.ones(2, np.uint8), 0.9)[0]
    three = _native.Skin(np.vstack([points, [[5, 5, 5]]]), np.vstack([faces, [[0, 2, 4]]]))
    assert not three.edges(np.array([1, 0, 0], np.uint8), 0.9)[0]


@pytest.mark.parametrize("size", [(1, 1), (1, 9000), (700, 1), (3, 7), (64, 90)])
@pytest.mark.parametrize("channels", [3, 4])
def test_a_png_of_few_colors_shows_every_pixel(size, channels):
    """Another reader than nurb's own opens it. Noise, flat areas, slanted edges and a repeated row are what its search meets."""
    import io

    from PIL import Image

    h, w = size
    rng = np.random.default_rng(h * w + channels)
    colors = rng.integers(0, 256, (256, channels), dtype=np.uint8)
    y, x = np.mgrid[:h, :w]
    for numbers in (rng.integers(0, 256, size), np.zeros(size, int), (x > y) * 3 + (x == y), (x * 7919 % 251), rng.geometric(0.5, size).clip(0, 255)):
        image = np.ascontiguousarray(colors[numbers])
        made = _native.png_of_few_colors(image)
        with Image.open(io.BytesIO(made)) as seen:
            assert (np.asarray(seen.convert("RGBA" if channels == 4 else "RGB")) == image).all()
        assert made == _native.png_of_few_colors(image)


def test_a_picture_with_more_colors_gets_no_palette_and_one_without_pixels_is_refused():
    many = np.arange(257, dtype=np.uint16).view(np.uint8).reshape(1, 257, 2)
    assert _native.png_of_few_colors(np.ascontiguousarray(np.dstack([many, many[..., :1]]))) is None
    for bad in (np.zeros((0, 4, 4), np.uint8), np.zeros((4, 0, 3), np.uint8), np.zeros((4, 4, 2), np.uint8), np.zeros((4, 4), np.uint8), np.zeros((4, 4, 4))):
        with pytest.raises((ValueError, BufferError)):
            _native.png_of_few_colors(bad)
