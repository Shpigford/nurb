"""Bending against answers that are in every book on beams and plates, and against the same part in finer cells."""

import hashlib
import math

import manifold3d
import numpy as np
import pytest

from nurb import _native, under_load
from nurb.under_load import SOLID, STIFF, THIN, Held, Load, Part

Cube, Cylinder = manifold3d.Manifold.cube, manifold3d.Manifold.cylinder


def part(shape, **options):
    mesh = shape.to_mesh64()
    return Part(np.asarray(mesh.vert_properties)[:, :3], np.asarray(mesh.tri_verts), **{"skin": SOLID, "layers": 1.0} | options)


def off(got, want):
    return abs(got / want - 1)


@pytest.fixture
def plain(monkeypatch):
    """Plastic that gets no thinner when it is pulled, as the formulas for thin beams have it."""
    monkeypatch.setattr(under_load, "THIN", 0.0)
    return STIFF / 2


@pytest.mark.parametrize("cells", [12, 80, 350])
@pytest.mark.parametrize("shift", [(0.5, 0.5, 0.5), (0.9, 0.2, 0.35)])
def test_a_clamped_strip_sags_as_the_formula_says(plain, cells, shift):
    strip = part(Cube((100, 20, 5)), cells=cells, shift=shift)
    bent = strip.bend([Held(strip.way[:, 0] < -0.5, firm=100)], [[Load(strip.way[:, 0] > 0.5, (0, 0, -5))]])
    want = 5 * 100**3 / (3 * STIFF * 20 * 5**3 / 12) + 5 * 100 / (5 / 6 * plain * 100)
    assert off(bent.sag(0, strip.way[:, 0] > 0.5, (0, 0, -1)), want) < 0.005
    np.testing.assert_allclose(bent.back[0], (0, 0, 5), atol=0.01)


def test_a_strip_on_two_supports():
    strip = part(Cube((130, 10, 4)))
    x, _, z = strip.at.T
    under, over = strip.way[:, 2] < -0.5, strip.way[:, 2] > 0.5
    ends = under & ((x < 6) | (x > 124))
    held = [Held(ends, (0, 0, 1), pushes=True), Held(ends & (x < 6), (1, 0, 0), firm=0.01), Held(ends, (0, 1, 0), firm=0.01)]
    middle = over & (abs(x - 65) < 3)
    bent = strip.bend(held, [[Load(middle, (0, 0, -20))]])
    # The ends lift where they reach past the edge they rest on, so the free length is from edge to edge.
    free = 124 - 6
    want = 20 * free**3 / (48 * STIFF * 10 * 4**3 / 12)
    assert off(bent.sag(0, middle, (0, 0, -1)), want) < 0.03
    assert off(bent.back[0][2], 20) < 1e-6


@pytest.mark.parametrize("cells,near", [(150, 0.15), (900, 0.05)])
def test_a_hole_in_a_pulled_plate_is_pulled_three_times_as_hard(plain, cells, near):
    plate = part(Cube((80, 40, 4)) - Cylinder(10, 5, 5, 128).translate((40, 20, -3)), cells=cells, step=0.7)
    bent = plate.bend([Held(plate.at[:, 0] < 0.01)], [[Load(plate.at[:, 0] > 79.99, (160, 0, 0))]])
    place, pull = bent.weakest(0)
    assert off(pull, 3.24) < near
    assert abs(plate.at[place][0] - 40) < 2 and off(abs(plate.at[place][1] - 20), 5) < 0.1


def test_a_curved_bar_is_pulled_most_on_its_inside(plain):
    middle, tall, deep = 20.0, 6.0, 10.0
    inner, outer = middle - tall / 2, middle + tall / 2
    bow = (Cylinder(deep, outer, outer, 128) - Cylinder(deep + 2, inner, inner, 128).translate((0, 0, -1))) - Cube((100, 60, 40)).translate((-50, -60, -10))
    bow = part(bow, cells=900)
    x, y, _ = bow.at.T
    left, right = (y < 0.01) & (x < 0), (y < 0.01) & (x > 0)
    bent = bow.bend([Held(left)], [[Load(right, (30, 0, 0))]])
    # Clamped at one end, and the force at the other has its full arm at the top, where the bar turns round.
    neutral = tall / math.log(outer / inner)
    top = (abs(x) < 2) & (np.hypot(x, y) < inner + 0.1)
    want = 30 * middle * (neutral - inner) / (deep * tall * (middle - neutral) * inner) + 30 / (deep * tall)
    assert off(bent.pull[0][top].max(), want) < 0.04


def test_a_bar_twists():
    bar = part(Cube((100, 8, 8)))
    _, y, z = (bar.at - (0, 4, 4)).T
    end = np.flatnonzero(bar.way[:, 0] > 0.5)
    turn = (bar.area[end] * (y[end] ** 2 + z[end] ** 2)).sum()
    loads = [Load(end[[n]], tuple(500 * bar.area[end[n]] / turn * np.array((0, -z[end[n]], y[end[n]])))) for n in range(len(end))]
    bent = bar.bend([Held(bar.way[:, 0] < -0.5)], [loads])
    moves = bent.moves[0, end]
    angle = (bar.area[end] * (y[end] * moves[:, 2] - z[end] * moves[:, 1])).sum() / turn
    assert off(angle, 500 * 100 / (STIFF / (2 + 2 * THIN) * 0.1406 * 8**4)) < 0.03


@pytest.mark.parametrize("shift", [(0.5, 0.5, 0.5), (0.1, 0.7, 0.3), (0.95, 0.05, 0.6)])
def test_a_column_bows_out_when_it_is_pushed_and_not_when_it_is_pulled(plain, shift):
    column = part(Cube((8, 4, 100)), cells=100, shift=shift)
    top = column.way[:, 2] > 0.5
    bent = column.bend([Held(column.way[:, 2] < -0.5, firm=100)], [[Load(top, (0, 0, -1))], [Load(top, (0, 0, 1))]], bows=True)
    assert off(bent.bows[0], math.pi**2 * STIFF * 8 * 4**3 / 12 / 4 / 100**2) < 0.01
    assert bent.bows[1] > 1000 * bent.bows[0]


def test_a_thin_wall_bows_out_between_its_edges():
    wide, thick = 60.0, 1.5
    wall = part(Cube((wide, wide, thick)))
    edge, ends = (abs(wall.way[:, :2]) > 0.5).any(1), wall.way[:, 0]
    middle = (abs(wall.at[:, :2] - wide / 2) < 3).all(1)
    held = [Held(edge, (0, 0, 1)), Held(middle, (1, 0, 0)), Held(middle, (0, 1, 0))]
    bent = wall.bend(held, [[Load(ends > 0.5, (-1, 0, 0)), Load(ends < -0.5, (1, 0, 0))]], bows=True)
    assert off(bent.bows[0], 4 * math.pi**2 * STIFF * thick**3 / 12 / (1 - THIN**2) / wide) < 0.03


@pytest.mark.parametrize("skin", [(1.0, 1.0, 0.05), (1.7, 0.8, 0.1), (0.9, 1.0, 0.25)])
def test_a_skin_round_a_soft_filling(plain, skin):
    side, top, share = skin
    strip = part(Cube((100, 20, 10)), skin=skin)
    bent = strip.bend([Held(strip.way[:, 0] < -0.5, firm=100)], [[Load(strip.way[:, 0] > 0.5, (0, 0, -5))]])
    inner = (20 - 2 * side) * (10 - 2 * top) ** 3 / 12
    want = 5 * 100**3 / 3 / STIFF / (20 * 10**3 / 12 - inner * (1 - share))
    # A soft filling is sheared a little too, which the formula leaves out.
    assert -0.01 < bent.sag(0, strip.way[:, 0] > 0.5, (0, 0, -1)) / want - 1 < 0.05
    filling = (100 - 2 * side) * (20 - 2 * side) * (10 - 2 * top)
    assert off(20_000 - strip.plastic(density=0), filling) < 0.02


@pytest.mark.parametrize("cells", [40, 130, 290, 470])
def test_there_is_never_more_filling_than_there_is_shape(cells):
    """Sides that lean, edges and round ones, with a filling that is next to nothing. Anything taken out twice would leave it with less than none."""
    leans = Cube((90, 14, 9)).rotate((17, 31, 8)) + Cylinder(50, 9, 4, 40).rotate((40, 10, 0)).translate((40, 10, -20))
    sags = []
    for skin in (SOLID, (0.8, 0.6, 1e-3)):
        made = part(leans, skin=skin, cells=cells)
        x = made.at[:, 0]
        end = x > x.max() - 6
        sags.append(made.bend([Held(x < x.min() + 6)], [[Load(end, (0, 0, -5))]]).sag(0, end, (0, 0, -1)))
    assert 1.2 < sags[1] / sags[0] < 8


def hook(arm=8.0, tip=8.0, **options):
    """An arm on a plate that is screwed to a wall at x = 0, with z up."""
    side = manifold3d.CrossSection([[(0, 0), (6, 0), (6, 30), (56, 30 + arm - tip), (56, 30 + arm), (6, 30 + arm), (6, 90), (0, 90)]])
    made = part(side.extrude(22).rotate((90, 0, 0)).translate((0, 22, 0)), **options)
    x, y, z = made.at.T
    screws = (x > 5.99) & (np.hypot(y - 11, z - 10) < 5) | (x > 5.99) & (np.hypot(y - 11, z - 78) < 5)
    held = [Held(screws), Held(x < 0.01, (1, 0, 0), pushes=True)]
    bag = (made.way[:, 2] > 0.5) & (abs(x - 45) < 7)
    return made, held, bag, [Load(bag, (0, 0, -80))]


def test_a_hook_settles_in_finer_cells_and_wherever_they_lie():
    def sag(**options):
        made, held, bag, load = hook(**options)
        bent = made.bend(held, [load])
        np.testing.assert_allclose(bent.back[0], (0, 0, 80), atol=1e-6)  # the wall only pushes, and all of it is in balance
        return bent.sag(0, bag, (0, 0, -1))

    # Its corners are sharp, so what is missing in large cells is always the last of the bend right at the wall.
    finest, fine = sag(cells=3000), sag(cells=1400)
    assert off(fine, finest) < 0.02
    assert -0.09 < sag() / finest - 1 < 0
    assert -0.09 < sag(shift=(0.1, 0.8, 0.4)) / finest - 1 < 0


@pytest.mark.parametrize("options", [{}, {"skin": SOLID}, {"skin": (1.3, 1.0, 0.25)}, {"skin": (0.85, 0.8, 0.03)}, {"layers": 0.6}, {"up": (1, 0, 0)}, {"up": (0, 1, 0)}])
def test_which_hook_bends_less_stays_true_for_any_print(options):
    """The same plastic, thick at the wall and thin at the tip."""
    options = {"skin": under_load.SKIN, "layers": 0.85} | options
    sags = []
    for arm, tip in ((8.0, 8.0), (11.5, 4.5)):
        made, held, bag, load = hook(arm, tip, **options)
        sags.append(made.bend(held, [load]).sag(0, bag, (0, 0, -1)))
    assert 0.65 < sags[1] / sags[0] < 0.72


def test_the_way_it_is_printed_changes_nothing_in_plastic_without_layers():
    def sag(up):
        made, held, bag, load = hook(up=up)
        return made.bend(held, [load]).sag(0, bag, (0, 0, -1))

    assert off(sag((1, 0, 0)), sag((0, 0, 1))) < 0.01
    assert off(sag((1, 2, 3)), sag((0, 0, 1))) < 0.03


def test_it_is_pulled_harder_across_its_layers():
    column = Cube((8, 8, 60))
    pulls = []
    for up in ((0, 0, 1), (1, 0, 0)):
        made = part(column, up=up)
        bent = made.bend([Held(made.at[:, 2] < 0.01)], [[Load(made.at[:, 2] > 59.99, (0, 0, 64))]], weak=0.5)
        middle = abs(made.at[:, 2] - 30) < 5
        pulls.append(bent.pull[0][middle].mean())
    assert off(pulls[0], 2) < 0.01 and off(pulls[1], 1) < 0.01


def test_what_nothing_holds_is_refused():
    made, held, _, load = hook()
    with pytest.raises(ValueError, match="nothing holds"):
        made.bend([], [load])
    with pytest.raises(ValueError, match="nothing holds"):
        made.bend(held[1:], [load])  # a wall alone lets it slide down


def test_every_computer_and_any_number_of_cores_say_the_same():
    made, held, _, load = hook(skin=under_load.SKIN)
    said = [made.bend(held, [load], bows=True, hands=hands) for hands in (1, 2, 7)]
    marks = {hashlib.sha256(one.moves.tobytes() + one.pull.tobytes() + np.array(one.bows).tobytes()).hexdigest()[:16] for one in said}
    assert marks == {"763cf5b7a6d0beb3"}


def test_tension_is_the_largest_pull_or_what_opens_the_layers():
    table = np.random.default_rng(1).normal(size=(300, 6))
    full = np.array([[[x, xy, xz], [xy, y, yz], [xz, yz, z]] for x, y, z, xy, yz, xz in table])
    along = np.linalg.eigvalsh(full)[:, 2]
    across = np.sqrt(np.maximum(table[:, 2], 0) ** 2 + table[:, 4] ** 2 + table[:, 5] ** 2) / 0.6
    got = np.frombuffer(_native.tensions(table, 0.6))
    np.testing.assert_allclose(got, np.maximum(np.maximum(along, across), 0), atol=1e-9)
