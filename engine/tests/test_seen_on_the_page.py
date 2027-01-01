"""In Assemble's pictures nothing disappears into the page: black parts on the dark one, white parts on the light one."""

import numpy as np
import pytest
import trimesh

from nurb import instructions, raster, seat


def block(color, size=(40, 30, 4), at=(0, 0, 0), how="bought"):
    mesh = trimesh.creation.box(size)
    mesh.metadata.update({"how": how} if how else {})
    mesh.apply_translation(at)
    return f"color-{color}-0", mesh


def on_page(picture, dark):
    """How far each pixel is from the page it lies on, 0 to 255."""
    page = np.array(raster.PAGE[dark], dtype=float)
    much = picture[..., 3:4] / 255
    return np.abs(picture[..., :3] * much + page * (1 - much) - page).max(axis=2)


def step(*meshes):
    return {"pictures": [(instructions._scene(list(meshes)), instructions.CORNERS[0], "")], "hardware": []}


@pytest.mark.parametrize("color, dark", [("16191D", True), ("0E0E10", True), ("202428", True), ("FFFFFF", False), ("F4F1EA", False)])
def test_a_part_in_the_pages_color_is_seen(color, dark):
    far = on_page(instructions.picture(step(block(color)), 0, 240, 180, dark), dark)
    assert (far > 80).sum() > 150, "its outline"
    if dark:
        plain = raster.frame(raster.Shot([block(color)]), instructions.CORNERS[0], 240, 180, shadow=None)
        assert (on_page(plain, dark) > 80).sum() == 0, "which it had not before"


def test_a_black_board_in_its_case_is_no_empty_frame():
    case = [block("F2B632", (60, 50, 2), (0, 0, -3))]
    board = [block("16191D", (40, 30, 2))]
    eye = seat.Eye(case, np.array([0.0, 0.0, 1.0]))
    eye.spots.append(board)
    light, dark = (seat.Spot(eye, case, board).drawn(300, 330, dark=look) for look in (False, True))
    black = (light[..., :3].max(axis=2) < 50) & (light[..., 3] == 255)
    assert black.sum() > 2000 and np.quantile(on_page(dark, True)[black], 0.05) > 15, "its face is lighter than the page, not only its edge"


def test_a_black_case_gets_an_outline_too():
    far = instructions.picture(step(block("111214", how=None)), 0, 240, 180, True).astype(int)
    assert ((far[..., 2] > 140) & (far[..., 3] > 200)).sum() > 100, "light gray, where a print has red edges"


def test_every_other_color_and_every_other_picture_stays():
    for color in ("F0421F", "1D3A8A", "0E6A3E", "8B1A22"):
        shot = raster.Shot([block(color)])
        assert (raster.frame(shot, None, 160, 120, page=raster.PAGE[True]) == raster.frame(shot, None, 160, 120)).all()
    black = raster.frame(raster.Shot([block("16191D")]), None, 160, 120, shadow=None)
    seen = black[black[..., 3] > 200][:, :3].max(axis=1)
    edge = 0x1D + (255 - 0x1D) * raster.EDGE_LIFT
    assert (seen < 60).mean() > 0.8 and seen.max() <= edge, "without a page only its edges are lighter"
