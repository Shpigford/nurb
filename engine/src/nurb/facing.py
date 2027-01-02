"""The side a picture is taken from, when what stands around a thing would hide it.

A light on a wall whose design faces backward showed a bare wall, on the page and in every picture. So nurb looks at how
much of the thing the usual side shows, and goes round to where it can be seen. Nothing else moves the camera: a lamp in
front of a wall, a shelf in a corner and a part with nothing around it are seen as always.

The page and a shared link do the same with the same numbers, in `packages/ui/src/viewer/facing.ts`: change both
together."""

import numpy as np

RAYS = 120  # places on the thing that are asked whether they can be seen
HIDDEN = 0.35  # the share of them that has to show, or nurb looks from somewhere else
BETTER = 0.25  # and only when that much more shows there
EVEN = 0.1  # sides that show about the same: the first one counts
NEAR = 0.5  # mm: what a face lies on doesn't hide it


def ends_of(points):
    """[the lowest of each column, the highest]. One column after the other, which takes numpy a tenth of the time of all at once."""
    points = np.asarray(points)
    return np.array([[column.min() for column in points.T], [column.max() for column in points.T]])


def sides(view):
    """This side, then the other three at the same height: mirrored, from right behind, and that mirrored."""
    x, y, z = (float(v) for v in view)
    return [np.array(v) for v in ((x, y, z), (-x, y, z), (-x, -y, z), (x, -y, z))]


def shown(own, others, view):
    """How much of the thing can be seen from there, from 0 to 1. Both are triangles, as (n, 3, 3)."""
    from .back import far

    view = np.asarray(view, dtype=float) / np.linalg.norm(view)
    toward = np.cross(own[:, 1] - own[:, 0], own[:, 2] - own[:, 0]) @ view
    faces, sizes = own[toward > 0], np.cumsum(toward[toward > 0])
    if not len(faces) or sizes[-1] <= 0 or not len(others):
        return 1.0
    n = np.arange(RAYS)
    corner = faces[np.minimum(np.searchsorted(sizes, (n + 0.5) / RAYS * sizes[-1]), len(faces) - 1)]
    # Spread over each face, the same places every time.
    u, v = (n * 0.618034) % 1, (n * 0.754878) % 1
    u, v = np.where(u + v > 1, 1 - u, u), np.where(u + v > 1, 1 - v, v)
    at = corner[:, 0] + u[:, None] * (corner[:, 1] - corner[:, 0]) + v[:, None] * (corner[:, 2] - corner[:, 0])
    # Only what reaches into the way of any of them.
    others = others[(others @ view).max(axis=1) > (at @ view).min() + NEAR]
    if not len(others):
        return 1.0
    # Turned so that the eye is straight up, where only triangles over a point can hide it.
    right = np.cross(np.eye(3)[np.argmin(np.abs(view))], view)
    right /= np.linalg.norm(right)
    turned = np.stack([right, np.cross(view, right), view], axis=1)
    return float(np.isinf(far(at @ turned, 2, 1, others @ turned, NEAR, 1e-9)).mean())


def seen(own, others, view):
    """(the side to look from, how much of the thing shows there)."""
    first = shown(own, others, view)
    if first >= HIDDEN:
        return np.asarray(view, dtype=float), first
    ways = sides(view)
    shares = [first, *(shown(own, others, way) for way in ways[1:])]
    if max(shares) < first + BETTER:
        return ways[0], first
    return next((way, share) for way, share in zip(ways, shares) if share >= max(shares) - EVEN)


def of(glb_bytes, view):
    """`seen` for a finished build, with everything around it that isn't see-through."""
    from .raster import Unrenderable, _split

    try:
        mesh, ghost = _split(glb_bytes, True)
    except Unrenderable:  # a design with nothing in it hides behind nothing
        return np.asarray(view, dtype=float), 1.0
    around = np.zeros(len(mesh.corners), dtype=bool) if mesh.around is None else mesh.around
    others = mesh.triangles[around] if ghost is None else np.concatenate([mesh.triangles[around], ghost.triangles])
    if around.all() or not len(others):
        return np.asarray(view, dtype=float), 1.0
    return seen(mesh.triangles[~around], others, view)
