"""At which turns of a hinge two bodies could meet, for its whole travel at once.

While a body turns, each of its triangles stays as far from the hinge's line and as far along it as it is. So two triangles can
only ever meet when they share such a place, and then their angles say at which turns. What is left out here is proved to be
clear, so only the rest has to be cut with each other, which is slow: 275 of the 282 positions of a box's lid touched nothing.
"""

import numpy as np

from . import _native

# A triangle near the line, or a wide one, takes up much of the turn. What is left after one pass is split until it is this
# small against its distance from the line, or this many mm, and asked again.
PASSES = (None, (0.8, 8.0), (0.4, 3.0))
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


def _places(triangles):
    """Where a body's triangles are round the line: how far out and along, as reaches in eight directions, from and to, and from which angle to which."""
    x, y, z = triangles.transpose(2, 0, 1)
    out = np.hypot(x, y)
    middle = np.arctan2(y.sum(axis=1), x.sum(axis=1))[:, None]
    toward = x * np.cos(middle) + y * np.sin(middle)  # never more than the distance, anywhere on the triangle
    low, high = np.empty((2, len(triangles), 8))
    for k, angle in enumerate(np.radians(np.arange(-67.5, 91, 22.5))):
        c, s = max(np.cos(angle), 0), np.sin(angle)
        low[:, k], high[:, k] = np.floor((toward * c + z * s).min(axis=1) / GRID), np.ceil((out * c + z * s).max(axis=1) / GRID)
    turned = np.degrees((np.arctan2(y, x) - middle + np.pi) % (2 * np.pi) - np.pi)
    middle = np.degrees(middle[:, 0])
    angles = np.stack([middle + turned.min(axis=1) - SLACK, middle + turned.max(axis=1) + SLACK], axis=1)
    angles[(toward.min(axis=1) <= SLACK) | (angles[:, 1] - angles[:, 0] > 180)] = 0, 360  # on the line, so at every angle
    return low, high, angles


def meetings(moving, still, low, high):
    """The turns from `low` to `high` degrees at which triangles of the two could meet, as sorted stretches that don't overlap.
    The line is the third axis, and the triangles are where they stand at 0 degrees."""
    stretches = [(low, high)]
    for fine in PASSES:
        if fine:
            moving, still = _split(moving, *fine), _split(still, *fine)
        stretches, one, other = _native.turns(_places(moving), _places(still), low, high)
        if not stretches:
            return []
        if sum(min(y, high) - max(x, low) for x, y in stretches) < 0.05 * (high - low):
            break
        moving, still = moving[np.frombuffer(one, dtype=bool)], still[np.frombuffer(other, dtype=bool)]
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
