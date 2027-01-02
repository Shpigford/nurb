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
