"""At which turns of a hinge two bodies could meet, for its whole travel at once.

While a body turns, each of its triangles stays as far from the hinge's line and as far along it as it is. So two triangles can
only ever meet when they share such a place, and then their angles say at which turns. What is left out here is proved to be
clear, so only the rest has to be cut with each other, which is slow: 275 of the 282 positions of a box's lid touched nothing.
"""

import numpy as np

# A triangle near the line, or a wide one, takes up much of the turn. What is left after one pass is split until it is this
# small against its distance from the line, or this many mm, and asked again.
PASSES = (None, (0.8, 8.0), (0.4, 3.0))
MOST = 20_000_000  # pairs of places in one pass. The passes before it have left out what they could
CELL = 20  # of GRID: 1 mm
SLACK = 1e-3  # mm, and degrees
GRID = 0.05  # mm, outward: a hinge has 0.3 mm of room, and round faces in many pieces become one place


def _split(triangles, share, small):
    """Triangles cut in two until each is small as seen along the line. Along it they may be as long as they are."""
    done = []
    while len(triangles):
        sides = np.linalg.norm(triangles[:, [1, 2, 0], :2] - triangles[:, :, :2], axis=2)
        long = sides.argmax(axis=1)
        rows = np.arange(len(triangles))
        far = np.linalg.norm(triangles[:, :, :2], axis=2).min(axis=1)
        big = sides[rows, long] > np.maximum(small, share * far)
        done.append(triangles[~big])
        rows, long = rows[big], long[big]
        a, b, c = (triangles[rows, (long + i) % 3] for i in range(3))
        middle = (a + b) / 2
        triangles = np.concatenate([np.stack([a, middle, c], axis=1), np.stack([middle, b, c], axis=1)])
    return np.concatenate(done) if done else triangles


class _Places:
    """Where a body's triangles are round the line: how far out and along, as reaches in eight directions, and from which angle to which."""

    def __init__(self, triangles):
        self.triangles = triangles
        x, y, z = triangles.transpose(2, 0, 1)
        out = np.hypot(x, y)
        middle = np.arctan2(y.sum(axis=1), x.sum(axis=1))[:, None]
        toward = x * np.cos(middle) + y * np.sin(middle)  # never more than the distance, anywhere on the triangle
        reaches = []
        for angle in np.radians(np.arange(-67.5, 91, 22.5)):
            c, s = max(np.cos(angle), 0), np.sin(angle)
            reaches += [np.floor((toward * c + z * s).min(axis=1) / GRID), np.ceil((out * c + z * s).max(axis=1) / GRID)]
        turned = np.degrees((np.arctan2(y, x) - middle + np.pi) % (2 * np.pi) - np.pi)
        middle = np.degrees(middle[:, 0])
        first, last = middle + turned.min(axis=1) - SLACK, middle + turned.max(axis=1) + SLACK
        round_it = (toward.min(axis=1) <= SLACK) | (last - first > 180)  # on the line, so at every angle
        first[round_it], last[round_it] = 0, 360
        # A round knuckle has many triangles at the same place, and they are asked about once.
        places, self.group = np.unique(np.array(reaches, dtype=np.int32), axis=1, return_inverse=True)
        self.low, self.high = places[::2], places[1::2]
        self.order = np.argsort(self.group, kind="stable")
        self.first, self.last = first[self.order], last[self.order]
        self.count = np.bincount(self.group, minlength=places.shape[1])
        self.start = np.cumsum(self.count) - self.count


def _each(counts):
    """For groups of these sizes: the group of each row, and its place in the group."""
    group = np.repeat(np.arange(len(counts)), counts)
    return group, np.arange(len(group)) - (np.cumsum(counts) - counts)[group]


def _cells(places):
    """Every cell of a grid that each place reaches into, by its distance (row 3) and its height along the line (row 7), in order."""
    low, high = places.low[[3, 7]] // CELL, places.high[[3, 7]] // CELL
    wide = high - low + 1
    place, k = _each(wide[0] * wide[1])
    out, up = low[0][place] + k // wide[1][place], low[1][place] + k % wide[1][place]
    cell = out.astype(np.int64) * 1_000_003 + up
    order = np.argsort(cell, kind="stable")
    return cell[order], place[order]


def _same_cell(a, b):
    """Pairs of places that share a cell, each once. None when they are too many to ask."""
    (cells, mine), (others, theirs) = _cells(a), _cells(b)
    first, last = np.searchsorted(others, cells, "left"), np.searchsorted(others, cells, "right")
    if (last - first).sum() > MOST:
        return None
    row, k = _each(last - first)
    one, other, cell = mine[row], theirs[first[row] + k], cells[row]
    # Two that share several count only in the lowest of them.
    out, up = (np.maximum(a.low[i][one], b.low[i][other]) // CELL for i in (3, 7))
    lowest = cell == out.astype(np.int64) * 1_000_003 + up
    return one[lowest], other[lowest]


def _pairs(a, b, low, high):
    """Each pair of triangles that could meet between these turns: which ones, and from when to when."""
    found = _same_cell(a, b)
    if found is None:
        return None
    one, other = found
    close = ((a.low[:, one] < b.high[:, other]) & (a.high[:, one] > b.low[:, other])).all(axis=0)
    one, other = one[close], other[close]
    pair, k = _each(a.count[one] * b.count[other])
    i = a.start[one][pair] + k // b.count[other][pair]
    j = b.start[other][pair] + k % b.count[other][pair]
    found = []
    for turn in range(-2, 3):
        begin, end = b.first[j] - a.last[i] + 360 * turn, b.last[j] - a.first[i] + 360 * turn
        inside = (end >= low) & (begin <= high)
        found.append((a.order[i[inside]], b.order[j[inside]], begin[inside], end[inside]))
    return [np.concatenate(one) for one in zip(*found)]


def meetings(moving, still, low, high):
    """The turns from `low` to `high` degrees at which triangles of the two could meet, as sorted stretches that don't overlap.
    The line is the third axis, and the triangles are where they stand at 0 degrees."""
    stretches = [(low, high)]
    for fine in PASSES:
        if fine:
            moving, still = _split(moving, *fine), _split(still, *fine)
        a, b = _Places(moving), _Places(still)
        found = _pairs(a, b, low, high)
        if found is None:
            break
        one, other, begin, end = found
        if not len(begin):
            return []
        order = np.argsort(begin)
        begin, end = begin[order], np.maximum.accumulate(end[order])
        new = np.concatenate([[True], begin[1:] > end[:-1]])
        last = np.concatenate([np.flatnonzero(new)[1:] - 1, [len(end) - 1]])
        stretches = list(zip(begin[new].tolist(), end[last].tolist()))
        if sum(min(y, high) - max(x, low) for x, y in stretches) < 0.05 * (high - low):
            break
        moving, still = moving[np.unique(one)], still[np.unique(other)]
    return stretches


class Clear:
    """Whether a turn is known to touch nothing. It is when it lies between two stretches that could, next to a turn that was
    looked at: from there nothing can have got in."""

    def __init__(self, stretches):
        self.ends = [edge for stretch in stretches for edge in stretch]
        self.known = {self._between(0.0)}

    def _between(self, turn):
        """Which room between two stretches this is, or None on one of them."""
        place = int(np.searchsorted(self.ends, turn))
        return None if place % 2 else place // 2

    def __call__(self, turn):
        return self._between(turn) in self.known - {None}

    def looked(self, turn):
        self.known.add(self._between(turn))
