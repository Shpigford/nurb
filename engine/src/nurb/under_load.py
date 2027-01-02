"""How a part bends when something holds it and something else pulls on it, where its plastic is pulled most, and whether a thin leg bows out.

Only for comparing designs: nothing here may become a load rating, and no number of it is told to a person. How stiff a print really is differs
by more than this knows, but the same plastic in two shapes cancels out of "bends half as much".

The sums are in the compiled part (`native/src/bend.rs`): the part is cut into cells exactly at its surface, and solved without rounds of
guessing. N, mm and N/mm2, in the part's own coordinates.
"""

import math
import os
from typing import NamedTuple

import numpy as np

from . import _native

STIFF = 2300.0  # PLA along its layers. It cancels out of every comparison.
THIN = 0.35
SOLID = None  # printed without a filling
SKIN = (0.9, 0.9, 0.1)  # a usual print: two walls and four layers, and 15 % infill that is a tenth as stiff
FIRM = STIFF / 0.5  # N/mm for each mm2: what a wall or a screw gives in is as if half a mm of plastic lay between
ROUND = 1.0  # mm. At a sharp inner corner the pull at one point has no end, its mean over this much surface has one
CLEAR = 3.0  # mm round a support or a load, where the pull says more about how it was pressed on than about the part
CELLS = 350


class Held(NamedTuple):
    """Places of the surface that are held, as numbers or a yes or no for each. `way` None holds them still, otherwise only along it. With `pushes` they rest on
    something that lies against `way`: it pushes along it and never pulls."""

    places: np.ndarray
    way: tuple | None = None
    pushes: bool = False
    firm: float = 1.0


class Load(NamedTuple):
    places: np.ndarray
    force: tuple


class Bent(NamedTuple):
    moves: np.ndarray  # (loads, places, 3)
    pull: np.ndarray  # (loads, places): how hard the plastic is pulled apart, as a mean over `ROUND`
    counts: np.ndarray  # (loads, places): whether that says something about the part, see `CLEAR`
    back: np.ndarray  # (loads, 3): what the supports push back with
    bows: list | None  # for each load, how many times it takes until something bows out
    drawn: tuple | None  # of the corners that were asked for: (loads, corners, 3) how far they move, (loads, corners) how hard it is pulled there

    def sag(self, load, places, way):
        """How far these places move along `way` under one of the loads."""
        along = _along(self.moves[load, places], np.asarray(way, float)[None])
        return math.fsum(along.ravel().tolist()) / len(along)

    def weakest(self, load):
        """The place that is pulled most, and how hard."""
        n = int(np.argmax(np.where(self.counts[load], self.pull[load], -1.0)))
        return n, float(self.pull[load, n])


def _numbered(places):
    """Places as numbers, also when they come as a yes or no for each."""
    places = np.asarray(places)
    return np.flatnonzero(places) if places.dtype == bool else places


def _array(values, kind=np.float64):
    return np.ascontiguousarray(values, kind)


def _numbers(raw, *shape):
    return np.frombuffer(raw, np.float64).reshape(shape)


class Part:
    """A part as a closed surface of triangles, printed with `up` away from the bed. `skin` is how thick its walls and its top and bottom are, and how
    stiff the filling is as a share of solid plastic, or SOLID. `layers` is how stiff it is across its layers. ValueError says that the surface doesn't
    close."""

    def __init__(self, points, faces, *, up=(0, 0, 1), skin=SKIN, layers=0.85, cells=CELLS, step=ROUND, shift=(0.5, 0.5, 0.5)):
        self.turn = _upright(up)
        # Two faces of the kernel each have their own corner where they meet, and they differ by a hair.
        points, same = np.unique(np.round(np.asarray(points, float), 3), axis=0, return_inverse=True)
        points, faces = _array(_along(points, self.turn)), _array(same.ravel()[np.asarray(faces)], np.uint32)
        at, area, way = _native.spots(points, faces, float(step))
        self._at, self.area, self._way = _numbers(at, -1, 3), _numbers(area, -1), _numbers(way, -1, 3)
        self.at, self.way = _along(self._at, self.turn.T), _along(self._way, self.turn.T)
        corners = points[faces]
        volume = float(np.einsum("ij,ij->i", corners[:, 0], np.cross(corners[:, 1], corners[:, 2])).sum() / 6)
        self.cell = _cell(volume, float(self.area.sum()), cells)
        low, high = points.min(0), points.max(0)
        many = np.maximum(1, np.ceil((high - low) / self.cell + 1e-3)).astype(int)
        # Where the grid lies may not matter: the last check tries another one.
        low = low - (many * self.cell - (high - low)) * np.asarray(shift, float)
        self.cells = _native.Cells(points, faces, tuple(low.tolist()), self.cell, tuple(many.tolist()), (STIFF, layers, THIN), skin)

    def plastic(self, density=0.15):
        """mm3 of plastic in it, when its filling is this dense."""
        _, _, _, whole, filling = self.cells.size
        return whole - filling * (1 - density)

    def bend(self, held, loads, *, weak=0.6, bows=False, hands=0, draw=None):
        """`loads` are lists of `Load`: each list is one case, and they are as good as free after the first. `weak` is how much the plastic takes across
        its layers, as a share of along them. `draw` is (corners, ways): any places on the surface and how it looks there, to draw it bent.
        ValueError says that nothing holds the part."""
        at, ways, firm, pushes, of = [], [], [], [], []
        for one in held:
            places = _numbered(one.places)
            for way in np.eye(3) if one.way is None else [_along(_unit(one.way), self.turn)]:
                at.append(places)
                ways.append(np.broadcast_to(way, (len(places), 3)))
                firm.append(self.area[places] * FIRM * one.firm)
                pushes.append(np.full(len(places), one.pushes, np.uint8))
        if not at or not sum(map(len, at)):
            raise ValueError("nothing holds the part, or not in every direction")
        at, ways, firm, pushes = np.concatenate(at), np.concatenate(ways), np.concatenate(firm), np.concatenate(pushes)
        on, forces = [], []
        for n, case in enumerate(loads):
            for load in case:
                places = _numbered(load.places)
                if not len(places):
                    raise ValueError("a load lies nowhere on the part")
                share = self.area[places] / math.fsum(self.area[places].tolist())
                on.append(places)
                forces.append(share[:, None] * _along(np.asarray(load.force, float), self.turn))
                of.append(np.full(len(places), n, np.int64))
        on, forces, of = np.concatenate(on), np.concatenate(forces), np.concatenate(of)
        hands = hands or min(8, os.cpu_count() or 1)
        springs = _array(self._at[at]), _array(ways), _array(firm), _array(pushes, np.uint8)
        own, corners = len(self._at), _along(np.asarray(draw[0], float), self.turn) if draw else np.zeros((0, 3))
        ask = _array(np.concatenate([self._at, corners]))
        moves, pulls, push, out, _ = self.cells.bend(springs, (_array(self._at[on]), _array(forces), _array(of, np.int64)), len(loads), ask, hands, bows)
        moves, pulls = _numbers(moves, len(loads), -1, 3), _numbers(pulls, len(loads), -1, 6)
        moves, pulls, drawn = moves[:, :own], pulls[:, :own], moves[:, own:]
        push = np.frombuffer(push, np.uint8).reshape(len(loads), -1)
        back, pull, counts, shades = [], [], [], []
        for n in range(len(loads)):
            give = np.einsum("ij,ij->i", moves[n, at], ways)
            back.append(-(give * firm * push[n]) @ ways)
            tension = _native.tensions(_array(pulls[n]), weak)
            tension = _numbers(tension, -1, 1)
            pull.append(_numbers(_native.round_about(_array(self._at), _array(self.area), _array(self._way), _array(tension), ROUND), -1))
            if draw:
                shades.append(self._shades(corners, _along(np.asarray(draw[1], float), self.turn), tension))
            touched = np.concatenate([at[push[n] > 0], on[of == n]])
            counts.append(~self._near(touched))
        return Bent(_along(moves, self.turn.T), np.array(pull), np.array(counts), _along(np.array(back), self.turn.T), out if bows else None, (_along(drawn, self.turn.T), np.array(shades)) if draw else None)

    def _shades(self, corners, ways, tension):
        """What the places round each corner say, which has none of its own."""
        every = np.concatenate([self._at, corners]), np.concatenate([self.area, np.full(len(corners), 1e-9)]), np.concatenate([self._way, ways])
        values = np.concatenate([tension, np.zeros((len(corners), 1))])
        return _numbers(_native.round_about(*map(_array, every), _array(values), 1.5 * ROUND), -1)[len(self._at) :]

    def _near(self, places):
        """Which places are within `CLEAR` of these."""
        box = np.floor(self._at / CLEAR).astype(np.int64)
        box -= box.min(0) - 1
        wide = box.max(0) + 2
        near = np.zeros(wide, bool)
        out = np.zeros(len(box), bool)
        near[tuple(box[places].T)] = True
        for x in (-1, 0, 1):
            for y in (-1, 0, 1):
                for z in (-1, 0, 1):
                    out |= near[tuple((box + (x, y, z)).T)]
        return out


def _along(points, rows):
    """Points turned by these rows. Written out, because a matrix product adds in another order on another computer."""
    return np.stack([points[..., 0] * row[0] + points[..., 1] * row[1] + points[..., 2] * row[2] for row in rows], -1)


def _unit(way):
    way = np.asarray(way, float)
    return way / math.sqrt(float(way @ way))


def _upright(up):
    """The turn that lays the layers flat: its rows are three directions of the part, the last one `up`."""
    up = _unit(up)
    if up[2] > 1 - 1e-9:
        return np.eye(3)
    side = np.zeros(3)
    side[int(np.argmin(np.abs(up)))] = 1.0
    first = _unit(np.cross(side, up))
    return np.array([first, np.cross(up, first), up])


def _cell(volume, area, cells):
    """How large cells are when a part like this has about so many."""
    low, high = 1e-3, 1e4
    for _ in range(60):
        size = math.sqrt(low * high)
        if volume / size**3 + 0.35 * area / size**2 > cells:
            low = size
        else:
            high = size
    return round(size, 3)
