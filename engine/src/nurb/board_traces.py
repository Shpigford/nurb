"""The traces of a circuit board of the person's own, found by itself on two layers, or an honest no.

Every trace is as wide as its current asks, and keeps 0.3 mm from all else. A row whose thing drinks a lot of current, like a
pump's, gets a ground pin of the Pico for itself, and a sensor that is measured gets the quiet one, so a pump's current
never runs over a sensor's ground.

It looks for the ways one after the other on a grid that every pin lies on. When one finds none, it goes first in the next round.
"""

import heapq
import math
from dataclasses import dataclass

import numpy as np

from . import canvas, footprints

GRID = footprints.GRID
SIGNAL, POWER, LOUD = 0.3, 0.5, 1.0  # mm wide
CARRIES = 2000  # mA through 1 mm of copper on the outside of a board, which carries 2400 before it gets 10 degrees warmer
APART = 0.3  # from one trace to the next
RIM = 0.5  # from the edge of the board
VIA, VIA_HOLE = 0.9, 0.4  # where a trace changes to the other side
CHANGE = 12  # what that costs, in steps. A loud trace never does: so small a hole carries too little
ROUNDS = 24
TOP, BOTTOM = 0, 1


class NoWay(ValueError):
    """No room for a trace: `part` and `pin` say whose."""

    def __init__(self, part, pin):
        super().__init__(f"no way for {pin} of {part}")
        self.part, self.pin = part, pin


@dataclass(frozen=True)
class Link:
    """One thing to join: a pin of a row and the hole of the Pico it goes to. Those with one `net` may touch."""

    net: str
    start: object  # own_board.Hole
    end: object
    width: float


@dataclass(frozen=True)
class Trace:
    net: str
    side: int
    points: tuple
    width: float


@dataclass(frozen=True)
class Via:
    net: str
    at: tuple


def links(laid, rows, loud, module):
    """What has to be joined, and how wide. `loud` are the rows that drink a lot of current."""
    mine = [hole for hole in laid.holes if hole.part == module]
    grounds = [hole for hole in mine if hole.pin == "GND" and not hole.quiet]
    quiet = next((hole for hole in mine if hole.quiet), None)
    measures = {row["called"] for row in rows if row["called"] not in loud and any(to in ("GP26", "GP27", "GP28") for _, _, to in row["pins"])}
    out, taken = [], {}
    # The loud ones choose first. When there are more rows than ground pins, only those that drink little share one.
    for row in sorted(rows, key=lambda row: row["called"] not in loud):
        for pin, _, to in row["pins"]:
            if to is None:
                continue
            start = next(hole for hole in laid.holes if (hole.part, hole.pin) == (row["called"], pin))
            wide = LOUD if row["called"] in loud else POWER
            if to != "GND":
                end = next(hole for hole in mine if hole.pin == to)
                supply = not to.startswith("GP")
                out.append(Link(to, start, end, wide if supply else SIGNAL))
                continue
            near = lambda hole: math.dist(hole.at, start.at)  # noqa: E731, B023
            if row["called"] in measures and quiet:
                end = quiet
            else:
                free = [hole for hole in grounds if hole not in taken] or [hole for hole in grounds if taken[hole] not in loud]
                if not free or row["called"] in loud and any(hole in taken for hole in free):
                    raise NoWay(row["called"], pin)
                end = min(free, key=near)
                taken[end] = row["called"]
            out.append(Link(f"GND {mine.index(end) + 1}", start, end, wide))
    widest = {}
    for link in out:
        widest[link.net] = max(widest.get(link.net, 0), link.width)
    return [Link(link.net, link.start, link.end, widest[link.net]) for link in out]


class _Grid:
    def __init__(self, laid):
        self.laid = laid
        # Every pin is on it, so it begins at the first one and not at the corner of the board.
        x, y = laid.holes[0].at
        self.x0, self.y0 = x - math.floor(x / GRID) * GRID, y - math.floor(y / GRID) * GRID
        w, h = laid.size
        self.nx, self.ny = int((w - self.x0) / GRID) + 1, int((h - self.y0) / GRID) + 1
        self.xs, self.ys = self.x0 + np.arange(self.nx) * GRID, self.y0 + np.arange(self.ny) * GRID

    def cell(self, at):
        return round((at[0] - self.x0) / GRID), round((at[1] - self.y0) / GRID)

    def at(self, cell):
        return round(self.x0 + cell[0] * GRID, 4), round(self.y0 + cell[1] * GRID, 4)

    def near(self, a, b, r):
        """The part of the grid closer than r to the line from a to b: (where it is, a mask)."""
        i0, i1 = (max(0, int((min(a[0], b[0]) - r - self.x0) / GRID))), min(self.nx, int((max(a[0], b[0]) + r - self.x0) / GRID) + 2)
        j0, j1 = (max(0, int((min(a[1], b[1]) - r - self.y0) / GRID))), min(self.ny, int((max(a[1], b[1]) + r - self.y0) / GRID) + 2)
        x, y = self.xs[i0:i1, None], self.ys[None, j0:j1]
        dx, dy = b[0] - a[0], b[1] - a[1]
        long = dx * dx + dy * dy
        t = np.clip(((x - a[0]) * dx + (y - a[1]) * dy) / long, 0, 1) if long else 0
        return (slice(i0, i1), slice(j0, j1)), (x - a[0] - t * dx) ** 2 + (y - a[1] - t * dy) ** 2 < (r - 1e-6) ** 2

    def shut(self, net, width, traces, vias, joined):
        """[top, bottom]: where the middle of a trace of this width can't be. `joined` says which net a hole is on."""
        w, h = self.laid.size
        out = np.zeros((2, self.nx, self.ny), bool)
        rim = RIM + width / 2 - 1e-6
        out[:, (self.xs < rim) | (self.xs > w - rim)] = True
        out[:, :, (self.ys < rim) | (self.ys > h - rim)] = True

        def stamp(a, b, r, sides=(TOP, BOTTOM)):
            where, mask = self.near(a, b, r)
            for side in sides:
                out[side][where] |= mask

        for at in self.laid.screws:
            stamp(at, at, 3.2 + width / 2)  # its head is metal
        for x, y, a, b in self.laid.no_copper:
            out[:, (self.xs > x - width / 2) & (self.xs < x + a + width / 2), :] |= (self.ys > y - width / 2) & (self.ys < y + b + width / 2)
        for hole in self.laid.holes:
            if joined.get(hole) != net:
                stamp(hole.at, hole.at, footprints.RING / 2 + APART + width / 2)
        for via in vias:
            if via.net != net:
                stamp(via.at, via.at, VIA / 2 + APART + width / 2)
        for trace in traces:
            if trace.net != net:
                for a, b in zip(trace.points, trace.points[1:]):
                    stamp(a, b, trace.width / 2 + APART + width / 2, (trace.side,))
        return out


def route(laid, wanted):
    """(traces, vias) that join all of these. Raises NoWay for the one that finds no room in any round."""
    grid = _Grid(laid)
    joined = {hole: link.net for link in wanted for hole in (link.start, link.end)}
    order = sorted(wanted, key=lambda link: (-link.width, math.dist(link.start.at, link.end.at)))
    seen = set()
    for _ in range(ROUNDS):
        traces, vias = [], []
        for link in order:
            if (found := _way(grid, link, traces, vias, joined)) is None:
                break
            traces += found[0]
            vias += found[1]
        else:
            return traces, vias
        order = [link, *(one for one in order if one is not link)]
        if (key := tuple(id(one) for one in order)) in seen:
            break
        seen.add(key)
    raise NoWay(link.start.part, link.start.pin)


STEPS = [(dx, dy, math.hypot(dx, dy)) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy]


def _way(grid, link, traces, vias, joined):
    shut = grid.shut(link.net, link.width, traces, vias, joined)
    wide = grid.shut(link.net, VIA, traces, vias, joined).any(axis=0)  # a hole needs its room on both sides, away from every pin too
    for hole in grid.laid.holes:
        where, mask = grid.near(hole.at, hole.at, footprints.RING / 2 + VIA / 2 + APART)
        wide[where] |= mask
    for word in grid.laid.words:  # nor through a letter
        half = canvas.wide(word.says, word.size) / 2
        a, b = ((word.at[0], word.at[1] + s * half) if word.turned else (word.at[0] + s * half, word.at[1]) for s in (-1, 1))
        where, mask = grid.near(a, b, word.size / 2 + VIA_HOLE / 2)
        wide[where] |= mask
    # Any copper of the same net will do as an end.
    ends = {(*grid.cell(link.end.at), side) for side in (TOP, BOTTOM)}
    for trace in traces:
        if trace.net == link.net:
            for a, b in zip(trace.points, trace.points[1:]):
                (i, j), (k, m) = grid.cell(a), grid.cell(b)
                n = max(abs(k - i), abs(m - j))
                ends |= {(i + (k - i) * t // n, j + (m - j) * t // n, trace.side) for t in range(n + 1)}
    low, high = (min(e[0] for e in ends), min(e[1] for e in ends)), (max(e[0] for e in ends), max(e[1] for e in ends))

    def left(i, j):
        dx, dy = max(low[0] - i, 0, i - high[0]), max(low[1] - j, 0, j - high[1])
        return max(dx, dy) + 0.41421 * min(dx, dy)

    i, j = grid.cell(link.start.at)
    best = {(i, j, side): 0.0 for side in (TOP, BOTTOM)}
    came, todo, done = {}, [(left(i, j), 0.0, (i, j, side), (0, 0)) for side in (TOP, BOTTOM)], set()
    nx, ny = grid.nx, grid.ny
    while todo:
        _, cost, here, way = heapq.heappop(todo)
        if here in done:
            continue
        done.add(here)
        if here in ends:
            return _drawn(grid, link, here, came)
        i, j, side = here
        for dx, dy, far in STEPS:
            x, y = i + dx, j + dy
            if 0 <= x < nx and 0 <= y < ny and not shut[side, x, y]:
                # A corner costs a little, and a sharp one more, so a trace runs straight where it can.
                there, on = (x, y, side), cost + far + (0 if way in ((dx, dy), (0, 0)) else 0.5 if way[0] * dx + way[1] * dy > 0 else 3)
                if on < best.get(there, math.inf):
                    best[there], came[there] = on, here
                    heapq.heappush(todo, (on + left(x, y), on, there, (dx, dy)))
        if not wide[i, j] and link.width < LOUD:
            there, on = (i, j, 1 - side), cost + CHANGE
            if on < best.get(there, math.inf):
                best[there], came[there] = on, here
                heapq.heappush(todo, (on + left(i, j), on, there, (0, 0)))
    return None


def _drawn(grid, link, last, came):
    path = [last]
    while path[-1] in came:
        path.append(came[path[-1]])
    path.reverse()
    traces, vias, part = [], [], [path[0]]
    for a, b in zip(path, path[1:]):
        if a[2] == b[2]:
            part.append(b)
            continue
        vias.append(Via(link.net, grid.at(a)))
        traces.append(part)
        part = [b]
    traces.append(part)
    out = []
    for part in traces:
        if len(part) < 2:
            continue
        corners = [part[0], *(b for a, b, c in zip(part, part[1:], part[2:]) if (b[0] - a[0], b[1] - a[1]) != (c[0] - b[0], c[1] - b[1])), part[-1]]
        out.append(Trace(link.net, part[0][2], tuple(grid.at(one) for one in corners), link.width))
    return out, vias
