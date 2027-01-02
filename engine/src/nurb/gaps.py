"""How two rigid shapes are to each other, wherever one of them is moved to.

Each shape is a `Body` for as long as it lives: its closed mesh with the search tree that manifold keeps in it, its box,
its corners. A move goes into the question, so nothing of the larger shape is ever built again.

To measure a distance costs several times what an overlap costs, because every two triangles that are close have to be
measured, and in a gear those are thousands. So a distance is the last thing asked for:

- A copy that is a hundredth of a mm thicker all round and still meets nothing proves that the two don't even touch.
- A short ray out of one that hits the other proves that they are close.
"""

import functools

import numpy as np

from .inplace import MOVING

SHARPEST = 4.0  # times further out than its sides, at the most, that a corner of a thicker copy may go
RAYS = 400  # tries to show that two are close, before they are measured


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
    def _surface(self):
        """(corners, triangles, the way each corner goes when every side moves out by 1, or None where a corner can't)."""
        mesh = self.mesh.to_mesh()
        points, faces = np.asarray(mesh.vert_properties, dtype=float)[:, :3], np.asarray(mesh.tri_verts, dtype=np.int64)
        corner = points[faces]
        flat = np.cross(corner[:, 1] - corner[:, 0], corner[:, 2] - corner[:, 0])
        long = np.linalg.norm(flat, axis=1)
        flat = np.divide(flat, long[:, None], out=np.zeros_like(flat), where=long[:, None] > 1e-12)
        out = np.zeros_like(points)
        for k in range(3):
            np.add.at(out, faces[:, k], flat)
        long = np.linalg.norm(out, axis=1, keepdims=True)
        out = np.divide(out, long, out=np.zeros_like(out), where=long > 1e-9)
        least = np.ones(len(points))
        for k in range(3):
            np.minimum.at(least, faces[:, k], np.einsum("ij,ij->i", flat, out[faces[:, k]]))
        # Mostly the middle of its sides will do. The tip of a tooth has to be worked out.
        sharp = np.flatnonzero(least < 0.7)
        out /= np.maximum(least, 0.7)[:, None]
        order = np.argsort(faces.ravel(), kind="stable")
        first = np.searchsorted(faces.ravel()[order], np.arange(len(points) + 1))
        for n in sharp:
            out[n] = _outward(flat[order[first[n] : first[n + 1]] // 3])
        return points, faces, out if np.linalg.norm(out, axis=1).max() <= SHARPEST else None

    @functools.cached_property
    def _grown(self):
        return {}

    def grown(self, by):
        """It with every side moved out by `by`, or None when a corner is too sharp for that."""
        import manifold3d

        points, faces, out = self._surface
        if out is None:
            return None
        if by not in self._grown:
            self._grown[by] = manifold3d.Manifold(manifold3d.Mesh(vert_properties=(points + out * by).astype(np.float32), tri_verts=faces.astype(np.uint32)))
        return None if self._grown[by].is_empty() else self._grown[by]

    @functools.cached_property
    def rays(self):
        """Points of the surface, and how far out from them is close, in an order that jumps about."""
        mesh = self.mesh.to_mesh()
        corner = np.asarray(mesh.vert_properties, dtype=float)[:, :3][np.asarray(mesh.tri_verts)]
        flat = np.cross(corner[:, 1] - corner[:, 0], corner[:, 2] - corner[:, 0])
        long = np.linalg.norm(flat, axis=1, keepdims=True)
        corner, flat = corner[long[:, 0] > 1e-12], (flat / np.maximum(long, 1e-300))[long[:, 0] > 1e-12] * MOVING * 0.99
        starts = np.vstack([corner.mean(axis=1), corner[:, 0]])
        return np.stack([starts, starts + np.vstack([flat, flat])], axis=1)[np.random.default_rng(0).permutation(len(starts))]


_SIDES = np.array([[x, y, z] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)])


def _outward(flat):
    """The shortest way that is out by at least 1 for each of these sides, or a very long one where there is none."""
    from scipy.optimize import nnls

    held = np.vstack([flat.T, np.ones(len(flat))])
    share, off = nnls(held, [0, 0, 0, 1.0])
    left = held @ share - [0, 0, 0, 1.0]
    return -left[:3] / left[3] if off > 1e-6 and left[3] < -1e-9 else np.full(3, np.inf)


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
    a, b, place = _ordered(a, b, place)
    return a.mesh.min_gap(b.mesh.transform(place), within)


def shared(a, b, place):
    """The volume the two share."""
    a, b, place = _ordered(a, b, place)
    return (a.mesh ^ b.mesh.transform(place)).volume()


def clear_by(a, b, place, by):
    """Whether they are sure to be more than `by` apart. No means that nobody knows yet."""
    a, b, place = _ordered(a, b, place)
    thick = b.grown(by)
    return thick is not None and (a.mesh ^ thick.transform(place)).is_empty()


def close(a, b, place, tried=None):
    """Whether they are less than a moving pair needs apart, for two that don't meet. `tried` is a list of one's own for these two: the
    ray that hit last time mostly hits again."""
    a, b, place = _ordered(a, b, place)
    rays = b.rays
    if tried:
        for n in tried:
            if a.mesh.ray_cast(*(rays[n] @ place[:, :3].T + place[:, 3]).tolist()):
                return True
    ends = rays.reshape(-1, 3) @ place[:, :3].T + place[:, 3]
    near = (np.abs(ends - a.middle) <= a.half).all(axis=1).reshape(-1, 2).any(axis=1)
    some = np.flatnonzero(near)[:RAYS]
    for n, (start, end) in zip(some.tolist(), ends.reshape(-1, 2, 3)[some].tolist()):
        if a.mesh.ray_cast(start, end):
            if tried is not None:
                tried[:] = [n, *tried[:3]]
            return True
    return a.mesh.min_gap(b.mesh.transform(place), MOVING) < MOVING
