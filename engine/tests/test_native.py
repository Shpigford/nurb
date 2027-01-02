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


@pytest.mark.parametrize("beside", [False, True])
def test_what_goes_wrong_in_it_is_an_ordinary_error(beside):
    """Also in a thread of its own. PyO3's own error for it is none that `except Exception` catches."""
    with pytest.raises(SystemError, match="on purpose") as wrong:
        _native.go_wrong(beside)
    assert isinstance(wrong.value, Exception)


def test_every_call_runs_where_that_is_caught():
    assert "py.detach(" not in (ENGINE / "native/src/lib.rs").read_text(encoding="utf-8"), "use border::free"


def test_every_source_of_it_is_named_so_that_uv_builds_it_again():
    """`uv run` looks at these files and at no others."""
    settings = tomllib.loads((ENGINE / "pyproject.toml").read_text(encoding="utf-8"))
    keys = [key["file"] for key in settings["tool"]["uv"]["cache-keys"]]
    native = ENGINE / "native"
    files = [f.relative_to(ENGINE).as_posix() for f in native.rglob("*") if f.suffix in (".rs", ".toml", ".lock") and f.name != "rustfmt.toml" and not f.is_relative_to(native / "target")]
    assert "native/src/lib.rs" in files
    assert not [f for f in files if not any(fnmatch.fnmatch(f, key.replace("**/", "")) for key in keys)]


SQUARE = np.array([[0, 0, 0], [9, 0, 0], [9, 9, 0], [0, 9, 0]], float), np.array([[0, 1, 2], [0, 2, 3]])


# From straight above, a pixel for a mm.
CAMERA = np.array([[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0]], float)


def scene(body=None, rough=None, which=(0,), shifts=((0, 0, 0),), start=0, camera=CAMERA, skin=None):
    shape = skin or _native.Skin(*SQUARE), body if body is None else np.array(body, np.int32), rough if rough is None else np.array(rough, np.uint8)
    return _native.Scene([shape], np.array(which, np.int32), np.array(shifts, float), np.full(len(shifts), start, np.int32), camera, False)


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
        for shift, where in (((0, 0, 0), CAMERA), ((bad, 0, 0), CAMERA), ((0, 0, 0), np.full((5, 3), bad))):
            scene = _native.Scene([(skin, None, None)], np.zeros(1, np.int32), np.array([shift], float), np.zeros(1, np.int32), where, True)
            scene.fill(near, first)
            scene.stroke(np.zeros(1, np.int16), near, 0.9, 1.0, 2.0, np.empty((20, 30), np.int16))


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
    color, tones, near = np.empty((3, 3, 4), np.uint8), np.zeros((1, 15), np.uint8), np.zeros((3, 3))
    for first, body, start in ((2, None, 0), (0, [1, 0], 0), (0, [-1, 0], 0), (0, None, 1), (0, None, -1), (0, [2**31 - 1, 0], 2**31 - 1)):
        with pytest.raises(IndexError):
            scene(body, start=start).paint(np.full((3, 3), first, np.int32), tones, color)
    for start in (1, -1):
        with pytest.raises(IndexError):
            scene(start=start, skin=_native.Skin(np.array([*SQUARE[0][:3], [0, 9, 9]]), SQUARE[1])).stroke(np.zeros(1, np.int16), near, 0.9, 1.0, 2.0, np.empty((3, 3), np.int16))
    for wrong in ({"body": [0]}, {"rough": [0]}, {"camera": CAMERA[:4]}, {"shifts": [[0, 0]]}, {"which": [0, 0]}):
        with pytest.raises(ValueError):
            scene(**wrong)
    for which in (1, -1):
        with pytest.raises(IndexError):
            scene(which=[which])
    with pytest.raises(IndexError):
        _native.draw_lines(np.full((3, 3), 1, np.int16), np.zeros((3, 3)), np.zeros((1, 3), np.uint8), 4, 3, color)


def test_corners_that_lie_on_each_other_are_one_and_edges_that_two_triangles_share_are_found():
    points, faces = SQUARE
    apart = points[faces].reshape(-1, 3)
    skin = _native.Skin(np.vstack([apart, [[5, 5, 5]]]), np.arange(6).reshape(-1, 3))
    assert np.frombuffer(skin.points).reshape(-1, 3).tolist() == points.tolist()


def stroked(points, faces):
    """How many pixels the edges of these take, seen from above."""
    near, out = np.full((12, 12), -np.inf), np.empty((12, 12), np.int16)
    scene(skin=_native.Skin(np.array(points, float), np.array(faces))).stroke(np.zeros(1, np.int16), near, 0.9, 1.0, 1.0, out)
    return int((out >= 0).sum())


def test_a_line_is_where_two_triangles_meet_at_an_angle_or_one_turns_away():
    points, faces = SQUARE
    assert stroked(points, faces) == 0, "flat, so no crease"
    up = [*points[:3], [0, 9, 9]]
    assert stroked(up, faces) > 8
    assert stroked(points, [faces[0], faces[1][::-1]]) > 8, "one is seen and the other is not"
    assert stroked([*up, [5, 5, -5]], [*faces, [0, 2, 4]]) == 0, "a third triangle on the same edge makes it none of two"


def test_a_scene_is_the_same_to_the_last_bit_everywhere():
    """Edges that end exactly between two pixels, too: no processor's rounding decides where a line goes."""
    import hashlib

    at = np.arange(1, 1201)
    points = np.stack([at * step % 997 / 997 * 24 - 2 for step in (7919, 3571, 6007)], axis=1)
    skin = _native.Skin(points, np.arange(1200).reshape(-1, 3))
    view = np.array([[10, 10, 10], [5, 0, 1], [0.3, -5, 0], [0.1, 0.2, 0.9], [64, 48, 0]], float)
    both = _native.Scene([(skin, None, None)], np.zeros(2, np.int32), np.array([[0, 0, 0], [3, 4, 5.0]]), np.array([0, 1], np.int32), view, False)
    near, first, color, lines = np.empty((96, 128)), np.empty((96, 128), np.int32), np.empty((96, 128, 4), np.uint8), np.empty((96, 128), np.int16)
    both.fill(near, first)
    both.paint(first, np.arange(30, dtype=np.uint8).reshape(2, 15), color)
    both.stroke(np.array([0, 1], np.int16), near, 0.9, 0.05, 2.0, lines)
    assert (first >= 0).mean() > 0.5 and first.max() > 400 and {-1, 0, 1} == set(np.unique(lines))
    said = b"".join(one.astype(kind).tobytes() for one, kind in ((near, "<f8"), (first, "<i4"), (color, "u1"), (lines, "<i2")))
    assert hashlib.sha256(said).hexdigest() == "08d18768c7c1e541bf9d15c2c8b4790097ed3bf98894989bba0e45fb2351f0f3"


@pytest.mark.parametrize("channels", [3, 4])
def test_a_palette_gives_every_pixel_back(channels):
    rng = np.random.default_rng(channels)
    for h, w, many in ((1, 1, 1), (1, 900, 256), (70, 1, 3), (64, 90, 256), (0, 5, 1)):
        colors = np.unique(rng.integers(0, 256, (many, channels), dtype=np.uint8), axis=0)
        image = np.ascontiguousarray(colors[rng.integers(0, len(colors), (h, w))])
        found, numbers = (np.frombuffer(part, np.uint8) for part in _native.palette(image))
        found = found.reshape(-1, 4)
        assert len(found) <= len(colors) and (channels == 4 or (found[:, 3] == 255).all())
        assert (found[numbers.reshape(h, w)][..., :channels] == image).all()


def test_what_has_too_many_colors_has_no_palette():
    image = np.zeros((1, 257, 4), np.uint8)
    image[0, :, 0], image[0, 256, 1] = np.arange(257) % 256, 1
    colors, numbers = (np.frombuffer(part, np.uint8) for part in _native.palette(image))
    off = np.abs(colors.reshape(-1, 4)[numbers].astype(int) - image[0]).max(axis=1)
    assert len(colors) == 256 * 4 and (off > 0).sum() == 1 and off.max() == 1, "one color more than there is room for becomes the one beside it"
    assert _native.palette(np.random.default_rng(1).integers(0, 256, (60, 60, 4), dtype=np.uint8)) is None
    assert _native.palette(np.arange(9000 * 4, dtype=np.uint32).view(np.uint8)[: 9000 * 4].reshape(1, 9000, 4).copy()) is None
    for bad in (image[..., :2].copy(), image[0], image.astype(float), image[:, ::2]):
        with pytest.raises((ValueError, BufferError)):
            _native.palette(bad)


def test_see_through_things_lie_over_what_is_there():
    picture = np.array([[[200, 100, 50, 255], [200, 100, 50, 255], [0, 0, 0, 0], [9, 9, 9, 255]]], np.uint8)
    depth, near = np.zeros((1, 4)), np.array([[1.0, -1, 1, 1]])
    first, lines = np.array([[0, 0, 0, -1]], np.int32), np.array([[-1, -1, 0, -1]], np.int16)
    colors, shares = np.array([[100, 100, 100], [10, 20, 30.0]]), np.array([[0.5, 0.25], [0.8, 0.0]])
    call = lambda **other: _native.glaze(*({"picture": picture, "depth": depth, "near": near, "first": first, "lines": lines, "colors": colors, "shares": shares} | other).values())  # noqa: E731
    for wrong in ({"depth": depth[:, :3]}, {"near": near[:, :3].copy()}, {"colors": colors[:1]}, {"shares": shares[:, :1]}, {"picture": picture[..., :3].copy()}, {"lines": picture.view(np.int16)[..., 0].copy()[:, :2]}):
        with pytest.raises((ValueError, BufferError)):
            call(**wrong)
    call()
    assert picture.tolist() == [[[150, 100, 75, 255], [175, 100, 62, 255], [10, 20, 30, 204], [9, 9, 9, 255]]]
    under, over = np.full((1, 2, 4), 100, np.uint8), np.array([[[7, 8, 9, 255], [7, 8, 9, 0]]], np.uint8)
    assert list(_native.over(over, under)) == [7, 8, 9, 255, 100, 100, 100, 100]
    assert list(_native.flat(over, (1, 2, 3))) == [7, 8, 9, 1, 2, 3]
    with pytest.raises(ValueError):
        _native.over(over, under[:, :1].copy())


def test_lines_are_written_as_python_writes_them():
    rng = np.random.default_rng(7)
    numbers = np.concatenate([rng.normal(0, 400, 5000), rng.normal(0, 0.01, 996), [0, -0.0, 1e-9, -1234567.891]])
    what = "mlc" * 600
    said = _native.drawn_lines(what, numbers.copy()).replace("-0.000", "0.000").split()
    assert [word for word in said if not word.isalpha()] == [f"{v:.3f}".replace("-0.000", "0.000") for v in numbers]
    assert "".join(word for word in said if word.isalpha()) == what
    letter = "mlh", np.array([0.5, 1, 0, 0.25])
    assert _native.drawn_letters([letter, letter], [0, 10], 2) == "1.000 -2.000 m\n0.000 -0.500 l\nh\n11.000 -2.000 m\n10.000 -0.500 l\nh"
    for what, many in (("x", 2), ("m", 3), ("ml", 2), ("h", 1), ("é", 2)):
        with pytest.raises(ValueError):
            _native.drawn_lines(what, np.zeros(many))
    with pytest.raises(ValueError):
        _native.drawn_letters([letter], [], 1)
    assert _native.drawn_lines("m", np.array([np.nan, np.inf])) == "0.000 0.000 m"


def test_a_flat_shape_goes_under_what_is_there():
    picture = np.zeros((6, 8, 4), np.uint8)
    picture[2, 2], picture[2, 3] = (9, 9, 9, 255), (200, 0, 0, 51)
    _native.under(picture, np.array([[1, 1], [7, 1], [7, 5], [1, 5.0]]), (100, 100, 100))
    assert (picture[..., 3] > 0).sum() == 24 and picture[2, 2].tolist() == [9, 9, 9, 255] and picture[2, 3].tolist() == [120, 80, 80, 255] and picture[1, 1].tolist() == [100, 100, 100, 255]
    before = picture.copy()
    for outline in (np.zeros((0, 2)), np.full((3, 2), np.nan), np.array([[1e300, -1e300], [-1e300, 1e300], [1e300, 9]]), np.array([[-9, -9], [-3, -9], [-3, 99.0]])):
        _native.under(picture, outline, (1, 2, 3))
        assert (picture[before[..., 3] == 255] == before[before[..., 3] == 255]).all()
    with pytest.raises(ValueError):
        _native.under(picture, np.zeros((3, 3)), (1, 2, 3))


def test_depths_stay_in_their_own_picture():
    x, y, z = np.array([[0.0, 99, 0]]), np.array([[0.0, 0, 99]]), np.array([[1.0, 1, 1]])
    call = lambda picture, size=40, x=x, high=None: _native.depths(x, y, z, np.array([picture]), low := np.empty(size), np.empty(size) if high is None else high) or low  # noqa: E731
    low = call([4, 5, 10])
    assert np.isinf(low[:10]).all() and (low[10:30] == 1).all() and np.isinf(low[30:]).all()
    for picture in ([4, 5, 21], [4, 5, -1], [-4, 5, 0], [2**40, 2**40, 0], [41, 1, 0]):
        with pytest.raises(IndexError):
            call(picture)
    for more in ({"x": x[:, :2]}, {"x": np.repeat(x, 2, axis=0)}, {"high": np.empty(39)}):
        with pytest.raises(ValueError):
            call([4, 5, 0], **more)
    both = np.empty(40)
    with pytest.raises(ValueError):
        _native.depths(x, y, z, np.array([[4, 5, 0]]), both, both)
    for bad in (np.nan, np.inf, 1e300):
        assert len(call([4, 5, 0], x=np.array([[0.0, bad, 0]]))) == 40


def test_depths_are_the_same_to_the_last_bit_everywhere():
    """What is measured with them is kept and compared between computers, so every processor has to say the same."""
    import hashlib

    at = np.arange(1, 1801)
    x, y, z = ((at * step % 9973 / 9973 * 140 - 10).reshape(-1, 3) for step in (7919, 3571, 6007))
    low, high = np.empty(90 * 120), np.empty(90 * 120)
    _native.depths(x, y, z, np.tile([90, 120, 0], (len(x), 1)), low, high)
    assert np.isfinite(low).mean() > 0.9
    assert hashlib.sha256(low.astype("<f8").tobytes() + high.astype("<f8").tobytes()).hexdigest() == "b9e51f55e47135f19f32bfd9babc6b15eb01c998201117ba1211333dfcfb5871"


CUBE = np.array([[x, y, z] for x in (0, 9) for y in (0, 9) for z in (0, 9)], float), np.array([[0, 1, 3], [0, 3, 2], [4, 6, 7], [4, 7, 5], [0, 4, 5], [0, 5, 1], [2, 3, 7], [2, 7, 6], [0, 2, 6], [0, 6, 4], [1, 5, 7], [1, 7, 3]], np.uint32)


@pytest.mark.parametrize("points,faces", [
    (CUBE[0], CUBE[1] + np.uint32(1)), (CUBE[0], CUBE[1].astype(np.int64)), (CUBE[0], CUBE[1][:, :2]), (CUBE[0][:, :2], CUBE[1]), (CUBE[0] * np.nan, CUBE[1]), (CUBE[0] + np.inf, CUBE[1]), (CUBE[0] * 1e12, CUBE[1]),
])
def test_a_solid_of_something_else_is_refused(points, faces):
    with pytest.raises((ValueError, TypeError, IndexError, BufferError)):
        _native.Solid(points, faces)


def test_a_question_about_a_piece_that_is_not_there_is_refused():
    solid = _native.Solid(*CUBE)
    right = dict(solids=[solid, solid], asks=np.array([[0, 1, 1, 0]]), frames=np.eye(3)[None], low=np.zeros((1, 2, 3)), high=np.full((1, 2, 3), 9.0), most=np.ones((2, 2)), volumes=np.full(2, 729.0), off=(0.0, 0.0, 0.0), rules=(0.05, 24, 4, 8.0))
    assert _native.blocked(**right) == b"\x01"
    wrong = [dict(asks=np.array([row])) for row in ([2, 1, 1, 0], [0, -1, 1, 0], [0, 1, 2, 0], [0, 1, 1, 1])]
    wrong += [dict(solids=[solid]), dict(asks=np.zeros((1, 3), np.int64)), dict(low=np.zeros((1, 1, 3))), dict(high=np.zeros((2, 2, 3))), dict(most=np.zeros((2, 2))), dict(most=np.full((2, 2), np.nan)), dict(volumes=np.ones(3))]
    wrong += [dict(frames=np.full((1, 3, 3), np.nan)), dict(off=(np.nan, 0.0, 0.0)), dict(rules=(0.05, 0, 4, 8.0)), dict(rules=(0.05, 24, 1, 8.0)), dict(rules=(0.05, 24, 4, np.inf))]
    for one in wrong:
        with pytest.raises((ValueError, IndexError, TypeError)):
            _native.blocked(**{**right, **one})


def test_a_distance_of_a_piece_that_is_not_there_or_nowhere_is_refused():
    solid, here = _native.Solid(*CUBE), np.eye(4)[None, :3]
    away = here + [[0, 0, 0, 12.0], [0, 0, 0, 0], [0, 0, 0, 0]]
    far = lambda solids=(solid, solid), asks=((0, 1),), at=away, within=5.0, **more: np.frombuffer(_native.distances(list(solids), np.array(asks), at, within, more.get("close", 0.0), more.get("touch", 0.0)))  # noqa: E731
    assert far().tolist() == [3.0] and far(within=2.0).tolist() == [2.0] and far(at=here).tolist() == [0.0] and far(asks=np.zeros((0, 2), np.int64), at=np.zeros((0, 3, 4))).tolist() == []
    assert far(close=4.0, touch=0.1).tolist() == [0.1]
    nothing = _native.Solid(np.zeros((0, 3)), np.zeros((0, 3), np.uint32))
    assert far(solids=(solid, nothing)).tolist() == [5.0]
    for wrong in (dict(asks=[(0, 2)]), dict(asks=[(-1, 0)]), dict(asks=[(0, 1), (0, 1)]), dict(at=np.eye(4)[None]), dict(at=away * np.nan), dict(within=np.nan), dict(solids=[])):
        with pytest.raises((ValueError, IndexError, TypeError)):
            far(**wrong)


def test_a_move_of_something_that_is_no_move_is_refused():
    solid, here = _native.Solid(*CUBE), np.eye(4)[None, :3]
    go = lambda stands=(solid,), at=here - [[0, 0, 0, 20.0], [0, 0, 0, 0], [0, 0, 0, 0]], moves=((1.0, 0, 0, 50), (0, 1.0, 0, 50)), whole=False: np.frombuffer(solid.slides(list(stands), at, np.array(moves, float), whole)).tolist()  # noqa: E731
    assert go() == [pytest.approx(11), 50] and go(whole=True) == [0, 50] and go(stands=()) == [50, 50] and go(at=here) == [0, 0] and go(moves=np.zeros((0, 4))) == []
    # From several places, each has its own moves. What was in the way a moment ago, maybe of other solids, never answers for somebody else.
    apart = here - [[0, 0, 0, 20.0], [0, 0, 0, 0], [0, 0, 0, 0]]
    for whole in (True, False, True):
        assert go(at=np.concatenate([apart, here + [[0, 0, 0, 20.0], [0, 0, 0, 0], [0, 0, 0, 0]]]), moves=((1, 0, 0, 50), (-1, 0, 0, 50)), whole=whole) == [0 if whole else pytest.approx(11), pytest.approx(11) if not whole else 0]
        assert go(at=np.concatenate([apart, apart]), moves=((1, 0, 0, 5), (-1, 0, 0, 50)), whole=whole) == [5, 50]
    assert np.frombuffer(solid.gaps([solid], here + [[0, 0, 0, 12.0], [0, 0, 0, 0], [0, 0, 0, 0]], 5.0)).tolist() == [3.0]
    assert solid.pushed(solid, (4.5, 4.5, 4.5), np.array([[1, 0, 0, 0, 1, 0, 0, 0, 1, 8.5, 0.0, 0.0]]), 8)[0][3][0] == pytest.approx(9, abs=0.1)
    for wrong in (dict(at=np.eye(4)[None]), dict(at=np.repeat(here, 3, axis=0)), dict(at=here[:0]), dict(moves=((1, 0, 0),)), dict(moves=((np.nan, 0, 0, 5),)), dict(stands=(None,))):
        with pytest.raises((ValueError, TypeError)):
            go(**wrong)
    for wrong in (lambda: _native.Solid.shrunk(*CUBE, -1.0), lambda: _native.Solid.shrunk(*CUBE, np.nan), lambda: _native.Solid.shrunk(CUBE[0][:3], CUBE[1], 0.1), lambda: solid.pushed(solid, (0.0, 0.0, 0.0), np.zeros((1, 11)), 8), lambda: solid.gaps([solid], here * np.nan, 1.0)):
        with pytest.raises((ValueError, TypeError, IndexError)):
            wrong()
    assert np.frombuffer(_native.Solid.shrunk(*CUBE, 1.0).depths(np.array([[4.5, 4.5, 4.5], [4.5, 4.5, 0.5]]))) == pytest.approx([3.5, -0.5], abs=1e-2)


def test_how_much_two_shapes_share_is_what_a_cut_leaves():
    """Also where they only touch, lie flat on each other, or are one and the same."""
    import manifold3d

    from nurb import shadows

    random, solid = np.random.default_rng(4), manifold3d.Manifold
    plate = solid.cube((30, 30, 8), True) - solid.cylinder(20, 5.05, 5.05, 96, True)
    some = [solid.cube((8, 6, 4), True), solid.cylinder(5, 5, 5, 64, True), solid.sphere(5, 32), plate, solid.cube((14, 14, 14), True) - solid.cube((10, 10, 10), True)]
    for n in range(300):
        a, b = (some[k].translate(tuple(map(float, random.integers(-4, 5, 3)))) for k in random.integers(0, len(some), 2))
        turn = np.linalg.qr(random.normal(size=(3, 3)))[0] if n % 2 else np.eye(3)
        at = np.ascontiguousarray(np.column_stack([turn * np.sign(np.linalg.det(turn)), random.uniform(-3, 3, 3) * (n % 2)])[None])
        cut = (a.transform(at[0]) ^ b).volume()
        one, other = shadows.native(a), shadows.native(b)
        assert np.frombuffer(one.shares([other], at))[0] == pytest.approx(cut, abs=1e-3)
        for most in (cut - 0.01, cut + 0.01):
            if most > 0:
                assert np.frombuffer(one.stops([other], [], at, 1, most), np.int64)[0] == (cut <= most)
        # What is taken off again is as good as never there.
        assert np.frombuffer(one.stops([other], [other], at, 1, 0.01), np.int64)[0] == 1


def test_a_try_ends_where_it_meets_something():
    from nurb import shadows

    import manifold3d

    cube = manifold3d.Manifold.cube((10, 10, 10), True)
    at = np.tile(np.eye(4)[:3], (2, 5, 1, 1))
    at[0, :, 0, 3], at[1, :, 0, 3] = range(5), range(0, -5, -1)
    one, wall = shadows.native(cube), shadows.native(cube.translate((12, 0, 0)))
    ask = lambda at, steps, most=0.4: np.frombuffer(one.stops([wall], [], at, steps, most), np.int64).tolist()  # noqa: E731
    assert ask(at.reshape(-1, 3, 4), 5) == [3, 5] and ask(at.reshape(-1, 3, 4)[:0], 5) == []
    for wrong, steps in ((at.reshape(-1, 3, 4), 3), (at.reshape(-1, 3, 4), 0), (at, 5), (np.full((5, 3, 4), np.nan), 5), (np.zeros((5, 4, 3)), 5)):
        with pytest.raises(ValueError):
            ask(wrong, steps)
    with pytest.raises(ValueError):
        one.shares([wall], at.reshape(-1, 3, 4))


def test_what_blocks_that_line_up_share_is_the_cells_they_share():
    """Faces in one plane, edges on edges and corners on corners: rounding must not say there which one is in front."""
    import manifold3d

    from nurb import shadows

    random = np.random.default_rng(1)

    def blocks():
        solid, cells = manifold3d.Manifold(), np.zeros((12, 12, 12), bool)
        for _ in range(random.integers(1, 7)):
            low = random.integers(0, 9, 3)
            high = np.minimum(low + random.integers(1, 9, 3), 12)
            block, there = manifold3d.Manifold.cube(tuple(map(float, high - low))).translate(tuple(map(float, low))), tuple(map(slice, low, high))
            more = solid.is_empty() or random.random() < 0.7
            solid, cells[there] = solid + block if more else solid - block, more
        return solid, cells

    looked = 0
    for _ in range(600):
        (a, its), (b, others) = blocks(), blocks()
        if all(solid.volume() == pytest.approx(cells.sum(), abs=1e-3) and not solid.is_empty() for solid, cells in ((a, its), (b, others))):
            looked += 1
            shared = np.frombuffer(shadows.native(a).shares([shadows.native(b)], np.eye(4)[None, :3]))[0]
            assert shared == pytest.approx((its & others).sum(), abs=1e-3)
    assert looked > 500


def test_the_boxes_that_reach_into_each_other_are_all_found_in_order():
    random = np.random.default_rng(5)
    for many, few in ((400, 30), (30, 400), (1, 1), (0, 5), (5, 0), (300, 300)):
        # Whole numbers, so that many of them only touch.
        (low, size), (others, its) = ((random.integers(0, 20, (n, 3)).astype(float), random.integers(0, 6, (n, 3))) for n in (many, few))
        others[: few // 3, 2] = -np.inf
        found = np.frombuffer(_native.reaching(low, low + size, others, others + its), np.int64).reshape(-1, 2)
        there = ((low[:, None] < others + its) & (low[:, None] + size[:, None] > others)).all(axis=2)
        assert found.tolist() == np.argwhere(there).tolist()
    good = np.zeros((4, 3))
    for wrong in (np.zeros((4, 2)), np.zeros((3, 3)), np.full((4, 3), np.nan), np.zeros((4, 3), np.float32), np.zeros(12)):
        for asked in ((good, wrong, good, good), (good, good, wrong, good)):
            with pytest.raises((ValueError, BufferError)):
                _native.reaching(*asked)


def test_the_turns_at_which_two_could_meet_are_those_of_every_pair():
    random = np.random.default_rng(6)

    def some(n):
        low, first = random.integers(0, 12, (n, 8)).astype(float), random.uniform(-400, 400, n)
        return low, low + random.integers(0, 9, (n, 8)), np.stack([first, first + random.uniform(0, 30, n)], axis=1)

    for many in (0, 1, 40, 300):
        a, b = some(many), some(80)
        stretches, one, other = _native.turns(a, b, -90.0, 100.0)
        hits = [(i, j, begin, end) for i, j in np.argwhere(((a[0][:, None] < b[1]) & (a[1][:, None] > b[0])).all(axis=2)) for turn in range(-2, 3)
                if (end := b[2][j, 1] - a[2][i, 0] + 360 * turn) >= -90 and (begin := b[2][j, 0] - a[2][i, 1] + 360 * turn) <= 100]
        wanted = []
        for _, _, begin, end in sorted(hits, key=lambda hit: hit[2]):
            if wanted and begin <= wanted[-1][1]:
                wanted[-1][1] = max(wanted[-1][1], end)
            else:
                wanted.append([begin, end])
        assert [list(stretch) for stretch in stretches] == wanted
        assert np.flatnonzero(np.frombuffer(one, bool)).tolist() == sorted({i for i, *_ in hits}) and np.flatnonzero(np.frombuffer(other, bool)).tolist() == sorted({j for _, j, *_ in hits})
    low, high, angles = some(4)
    for wrong in ((low[:, :7], high, angles), (low, high[:3], angles), (low, high, angles[:3]), (low, high, np.full((4, 2), np.nan))):
        with pytest.raises(ValueError):
            _native.turns(wrong, some(3), 0.0, 90.0)
    with pytest.raises(ValueError):
        _native.turns(some(3), some(3), float("nan"), 90.0)


def test_a_surface_that_does_not_close_is_no_solid():
    points, faces = CUBE
    assert np.frombuffer(_native.Solid.closed(points, faces).depths(np.array([[4.5, 4.5, 4.5]])))[0] == pytest.approx(4.5)
    flat = np.array([[0, 0, 1], [2, 2, 2]], np.uint32)
    assert _native.Solid.closed(points, np.vstack([faces, flat])) is not None  # what has no area closes nothing and opens nothing
    for open_ in (faces[1:], faces[:0], flat, np.vstack([faces, faces[:1]]), np.vstack([faces[:, ::-1][:1], faces[1:]])):
        assert _native.Solid.closed(points, open_) is None
    with pytest.raises((ValueError, IndexError)):
        _native.Solid.closed(points[:3], faces)


def test_solids_put_together_answer_as_each_of_them_does():
    import manifold3d

    from nurb import shadows

    random = np.random.default_rng(2)
    some = [shadows.native(manifold3d.Manifold.sphere(random.uniform(1, 3), 24).translate(tuple(random.uniform(-12, 12, 3)))) for _ in range(9)]
    points = random.uniform(-14, 14, (3000, 3))
    for many in (0, 1, 2, 9):
        whole = np.frombuffer(_native.Solid.joined(some[:many]).depths(points))
        each = np.array([np.frombuffer(one.depths(points)) for one in some[:many]]).reshape(many, len(points))
        outside = (each < 0).all(axis=0)
        assert whole[outside] == pytest.approx(each[:, outside].max(axis=0) if many else whole[outside]) and ((whole > 0) == ~outside).all()


def cells(points=CUBE[0], faces=CUBE[1], low=(-0.5, -0.5, -0.5), size=5.0, many=(2, 2, 2), plastic=(2000.0, 0.9, 0.3), loose=None):
    return _native.Cells(points, faces, low, size, many, plastic, loose)


@pytest.mark.parametrize("wrong", [
    {"faces": CUBE[1][1:]}, {"faces": CUBE[1] + 99}, {"points": CUBE[0] * np.nan}, {"points": CUBE[0][:, :2]}, {"low": (0.0, np.nan, 0.0)}, {"size": 0.0}, {"size": np.inf},
    {"many": (0, 2, 2)}, {"many": (2**40, 2**40, 2)}, {"many": (1000, 1000, 1000)}, {"plastic": (0.0, 1.0, 0.3)}, {"plastic": (2000.0, 0.0, 0.3)}, {"plastic": (2000.0, 1.0, 0.5)},
    {"plastic": (np.nan, 1.0, 0.3)}, {"loose": (0.0, 1.0, 0.1)}, {"loose": (1.0, 1.0, np.nan)},
])
def test_cells_of_nothing_are_refused(wrong):
    with pytest.raises((ValueError, IndexError, OverflowError)):
        cells(**wrong)


def test_a_load_or_a_support_that_is_nowhere_is_refused():
    made, here = cells(), np.array([[4.5, 4.5, 0.0]])
    way, one, on, which, no = np.array([[0.0, 0.0, 1.0]]), np.ones(1), np.ones(1, np.uint8), np.zeros(1, np.int64), np.zeros((0, 3))
    three = (np.repeat(here, 3, 0), np.eye(3), np.ones(3), np.ones(3, np.uint8))
    for springs, pulls, ask in (
        ((here * 99, way, one, on), (here, way, which), here),
        ((here * np.nan, way, one, on), (here, way, which), here),
        ((here, way[:, :2], one, on), (here, way, which), here),
        ((here, way, np.ones(2), on), (here, way, which), here),
        ((here, way, -one, on), (here, way, which), here),
        ((here, way, one, on), (here, way, which + 1), here),
        ((here, way, one, on), (here, way, which - 1), here),
        ((here, way, one, on), (here, np.vstack([way, way]), which), here),
        ((here, way, one, on), (here, way, which), here * 99),
        (three, (here, way, which), here),  # held at one point, it turns
        ((no, no, one[:0], on[:0]), (here, way, which), here),
    ):
        with pytest.raises((ValueError, IndexError)):
            made.bend(springs, pulls, 1, ask, 1, False)
    assert made.size[3] == pytest.approx(9**3)


def test_places_on_a_surface_cover_all_of_it():
    points, faces = CUBE
    at, area, ways = (np.frombuffer(one) for one in _native.spots(points, faces, 1.0))
    at, ways = at.reshape(-1, 3), ways.reshape(-1, 3)
    side = np.ptp(points[:, 0])
    assert area.sum() == pytest.approx(6 * side**2) and len(at) == len(area) == len(ways)
    assert (np.abs((at - points.min(0)) / side - 0.5).max(1) == pytest.approx(0.5)) and np.abs(ways).max(1) == pytest.approx(1)
    same = np.frombuffer(_native.round_about(at, area, ways, np.column_stack([np.ones(len(at)), at[:, 0]]), 1.0)).reshape(-1, 2)
    assert same[:, 0] == pytest.approx(1) and np.abs(same[:, 1] - at[:, 0]).max() < 1
    for wrong in (0.0, np.nan, -1.0):
        with pytest.raises(ValueError):
            _native.spots(points, faces, wrong)
        with pytest.raises(ValueError):
            _native.round_about(at, area, ways, area[:, None], wrong)
    with pytest.raises(ValueError):
        _native.round_about(at, area[1:], ways, area[:, None], 1.0)


STAGE = np.array([[0, 0, 0], [99, 0, 0], [0, 99, 0]], float), np.array([[0, 1, 2]], np.uint32)
CORNERS = [0.0, 0.0, 0.0], [99.0, 99.0, 1.0]
STILL = (0.0, 0.0, 0.0, 1.0)
BALL = [([("ball", [5.0], [], (0.0, 0.0, 0.0), STILL)], 10.0)]
PLACE = [[(0.0, 0.0, 1.0, 9.0)]]
CASE = [((9.0, 9.0, 20.0), STILL, (0.0, 0.0, 0.0), 0.0)], (0.0, 0.0, -9.81), (0.3, 0.3), 0.3, 0.01, 0.1, 1.0
RULES = 0.0005, 0.1, 4, 0.0, None, None


def swap(row, at, value):
    return (*row[:at], value, *row[at + 1:])


@pytest.mark.parametrize("points,faces,pieces,table,low", [
    (STAGE[0], np.array([[0, 1, 3]], np.uint32), [], 0.0, CORNERS[0]), (STAGE[0], STAGE[1].astype(np.int64), [], 0.0, CORNERS[0]), (STAGE[0] * np.nan, STAGE[1], [], 0.0, CORNERS[0]),
    (*STAGE, [], float("nan"), CORNERS[0]), (*STAGE, [], 0.0, [0.0, 0.0, float("inf")]),
    (*STAGE, [(*STAGE, 1.0, (0.0, 0.0, 0.0), (0.0, 0.0, 0.0), (0.0, 1.0))], 0.0, CORNERS[0]), (*STAGE, [(*STAGE, 0.0, (0.0, 0.0, 0.0), (0.0, 1.0, 0.0), (0.0, 1.0))], 0.0, CORNERS[0]),
    (*STAGE, [(*STAGE, 1.0, (0.0, 0.0, 0.0), (0.0, 1.0, 0.0), (1.0, 0.0))], 0.0, CORNERS[0]),
])
def test_a_stage_that_cannot_be_is_refused(points, faces, pieces, table, low):
    with pytest.raises((IndexError, ValueError, BufferError)):
        _native.Stage(points, faces, pieces, table, low, CORNERS[1])


@pytest.mark.parametrize("things,places,case,rules", [
    ([], PLACE, CASE, RULES), (BALL * 61, PLACE, CASE, RULES), ([([("ball", [-1.0], [], (0.0, 0.0, 0.0), STILL)], 10.0)], PLACE, CASE, RULES), ([([("ball", [1.0, 2.0], [], (0.0, 0.0, 0.0), STILL)], 10.0)], PLACE, CASE, RULES),
    ([([("egg", [1.0], [], (0.0, 0.0, 0.0), STILL)], 10.0)], PLACE, CASE, RULES), ([([("hull", [], [(0.0, 0.0, 0.0)], (0.0, 0.0, 0.0), STILL)], 10.0)], PLACE, CASE, RULES), ([(BALL[0][0], 0.0)], PLACE, CASE, RULES), ([([], 1.0)], PLACE, CASE, RULES),
    (BALL, [[]], CASE, RULES), (BALL, [[(float("nan"), 0.0, 0.0, 0.0)]], CASE, RULES), (BALL, PLACE, swap(CASE, 0, []), RULES), (BALL, PLACE, swap(CASE, 1, (0.0, 0.0, float("inf"))), RULES), (BALL, PLACE, swap(CASE, 6, 0.0), RULES),
    (BALL, PLACE, CASE, swap(RULES, 0, 0.0)), (BALL, PLACE, CASE, swap(RULES, 1, 1e9)), (BALL, PLACE, CASE, swap(RULES, 2, 0)), (BALL, PLACE, CASE, swap(RULES, 3, 1e9)), (BALL, PLACE, CASE, swap(RULES, 4, 1)), (BALL, PLACE, CASE, swap(RULES, 5, (0, 1.0, 1.0))),
])
def test_things_places_and_rules_that_cannot_be_are_refused(things, places, case, rules):
    stage = _native.Stage(*STAGE, [], 0.0, *CORNERS)
    with pytest.raises((IndexError, ValueError)):
        stage.run(things, places, case, rules)
    assert len(stage.run(BALL, PLACE, CASE, RULES)[0]) == 1
