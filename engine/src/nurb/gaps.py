"""How two rigid shapes are to each other, wherever one of them is moved to.

Each shape is a `Body` for as long as it lives: its closed mesh, the tree over its triangles that the compiled part measures with, its
box, its corners. A move goes into the question, so nothing of a shape is ever built again.
"""

import functools

import numpy as np

from . import _native


class Body:
    """A shape's closed mesh, where it was modeled."""

    def __init__(self, mesh):
        self.mesh = mesh
        self.empty = mesh.is_empty()
        if not self.empty:
            low, high = np.reshape(mesh.bounding_box(), (2, 3))
            self.middle, self.half = (low + high) / 2, (high - low) / 2
            self.size = mesh.num_tri()

    @functools.cached_property
    def corners(self):
        """The points that decide how much room it takes, however it is turned."""
        return np.zeros((0, 3)) if self.empty else np.asarray(self.mesh.hull().to_mesh().vert_properties, dtype=float)[:, :3]

    @functools.cached_property
    def tree(self):
        """It for the compiled part."""
        from .shadows import native

        return native(self.mesh)


_SIDES = np.array([[x, y, z] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)])


def turned(origin, axis, degrees):
    """A turn about a line in space, 4 x 4."""
    axis = np.asarray(axis, dtype=float)
    x, y, z = axis / np.linalg.norm(axis)
    c, s, out = np.cos(np.radians(degrees)), np.sin(np.radians(degrees)), np.eye(4)
    out[:3, :3] = c * np.eye(3) + s * np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]]) + (1 - c) * np.outer([x, y, z], [x, y, z])
    out[:3, 3] = origin - out[:3, :3] @ origin
    return out


def on_the_way(start, end):
    """The one even motion from `start` to `end`, both 3 x 4, as a function of 0 to 1: a turn, a slide or a screw."""
    turn = end[:, :3] @ start[:, :3].T
    shift = end[:, 3] - turn @ start[:, 3]
    axis = np.array([turn[2, 1] - turn[1, 2], turn[0, 2] - turn[2, 0], turn[1, 0] - turn[0, 1]]) / 2
    angle = np.degrees(np.arctan2(np.linalg.norm(axis), (np.trace(turn) - 1) / 2))
    if angle < 1e-6 or np.linalg.norm(axis) < 1e-9:  # a half turn in one step says nothing about the way it went
        return lambda part: np.column_stack([start[:, :3], start[:, 3] + part * (end[:, 3] - start[:, 3])])
    axis = axis / np.linalg.norm(axis)
    along = axis * (shift @ axis)
    middle = np.linalg.lstsq(np.eye(3) - turn, shift - along, rcond=None)[0]

    def at(part):
        move = turned(middle, axis, angle * part)
        return np.column_stack([move[:3, :3] @ start[:, :3], move[:3, :3] @ start[:, 3] + move[:3, 3] + along * part])

    return at


def moved_by(body, start, end):
    """At most as far apart as any point of it is at these two places."""
    box = body.middle + body.half * _SIDES
    return np.sqrt((((box @ (end - start)[:, :3].T) + (end - start)[:, 3]) ** 2).sum(axis=1).max())


def drift(body, start, end):
    """At most as far as any point of it goes on the way from `start` to `end`."""
    far = moved_by(body, start, end)
    half = np.arccos(np.clip((np.trace(end[:, :3] @ start[:, :3].T) - 1) / 2, -1, 1)) / 2
    return far * (half / np.sin(half) if half > 1e-6 else 1)  # round a circle it is further than straight across


def seen_from(a, b):
    """Where `b` is, seen from `a`, both 4 x 4."""
    turn = a[:3, :3].T
    out = np.empty((3, 4))
    out[:, :3], out[:, 3] = turn @ b[:3, :3], turn @ (b[:3, 3] - a[:3, 3])
    return out


def box_gap(a, b, place):
    """A distance these two have at least, by their boxes."""
    middle = place[:, :3] @ b.middle + place[:, 3] - a.middle
    wide = np.abs(place[:, :3])
    one = np.abs(middle) - a.half - wide @ b.half
    other = np.abs(place[:, :3].T @ middle) - b.half - wide.T @ a.half
    return max(np.linalg.norm(np.maximum(one, 0)), np.linalg.norm(np.maximum(other, 0)))


def _ordered(a, b, place):
    """The larger one first: it stays where it is, and the smaller one is moved."""
    if a.size >= b.size:
        return a, b, place
    turn = place[:, :3].T
    return b, a, np.column_stack([turn, -turn @ place[:, 3]])


def measured(a, b, place, within):
    """The distance of the two, or `within` when it is more. 0 when they overlap, also for one inside the other."""
    return float(distances([(a, b, place)], within)[0])


def distances(rows, within, close=0.0, touch=0.0):
    """The same for many (a, b, place), by several cores. Between `touch` and `close` it only says `touch`, which they have at least: in a gear
    thousands of triangles are close, and which two are the closest takes longest."""
    solids, asks, at = {}, [], []
    for a, b, place in (_ordered(*row) for row in rows):
        asks.append([solids.setdefault(id(one), (len(solids), one.tree))[0] for one in (a, b)])
        at.append(place[:3])
    if not rows:
        return np.zeros(0)
    return np.frombuffer(_native.distances([tree for _, tree in solids.values()], np.array(asks, dtype=np.int64), np.array(at, dtype=np.float64), float(within), float(close), float(touch)))


def shared(a, b, place):
    """The volume the two share."""
    a, b, place = _ordered(a, b, place)
    return (a.mesh ^ b.mesh.transform(place)).volume()
