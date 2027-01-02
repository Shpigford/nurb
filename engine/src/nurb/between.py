"""What two pieces of a finished design are to each other: which way one is in the other's, how far apart they are, and what stands in
front of a screw. It takes most of the time that the steps of a large design take.

`instructions.once` keeps these answers on disk, over an update of nurb too, for as long as this file and `zbuffer` stay as they are
(`kept_answers.code`). So everything an answer depends on is in these two or in what it is asked with, and nothing else of nurb's is used
here but `progress`, which only says how far it is.
"""

import concurrent.futures

import numpy as np

from . import _native, progress
from .zbuffer import depths

TOUCH = 1.0  # mm. Closer than this two pieces touch: a drawn screw has its clearance hole around it
GRID = 400  # pixels across the assembly, for seeing what is in the way
CATCHES = 0.3  # mm. What is this much behind another is in its way
DRIVER = 1.5, 100.0  # mm, half as thick as a small screwdriver, and how long it is with the hand that holds it
_closed = {}  # pieces as solids, for `closed`


def _span(meshes):
    # A wire that still has to be laid is in the middle of everything, and laying it takes seconds.
    bounds = np.array([mesh.bounds for _, mesh in meshes if not mesh.metadata.get("lies")] or [mesh.bounds for _, mesh in meshes])
    return bounds[:, 0].min(axis=0), bounds[:, 1].max(axis=0)


def _extent(there):
    """(first row, last row + 1, first column, last column + 1) of what is true."""
    rows, cols = np.flatnonzero(there.any(axis=1)), np.flatnonzero(there.any(axis=0))
    return (rows[0], rows[-1] + 1, cols[0], cols[-1] + 1) if len(rows) else (0, 0, 0, 0)


def _seen_along(meshes, axis, side, over, middle, scale):
    """(lowest, highest) in each pixel along an axis, with where that is, how much, and its two ends: what `_catch` compares."""
    meshes = [m for _, m in meshes]
    verts = np.concatenate([m.vertices for m in meshes]) - middle
    faces = np.concatenate([m.faces + at for m, at in zip(meshes, np.cumsum([0] + [len(m.vertices) for m in meshes]))])
    pts = np.stack([verts @ side, verts @ over], axis=1) * scale + GRID / 2
    bottom, top = (found.reshape(GRID, GRID) for found in depths(pts[faces, 0], pts[faces, 1], (verts @ axis)[faces], GRID, GRID))
    there = np.isfinite(top)
    a, b, c, d = where = _extent(there)
    cut = slice(max(a - 1, 0), b + 1), slice(max(c - 1, 0), d + 1)  # only where it is: hundreds of pieces have to fit in memory
    return bottom[cut].copy(), top[cut].copy(), where, max(int(there.sum()), 1), bottom.min(), top.max()


def _catch(p, q):
    """How much of the smaller outline catches when p moves along the axis both were seen along. Their outlines meet somewhere."""
    (bottom, _, (a, b, c, d), mine, *_), (_, top, (e, f, g, h), its, *_) = p, q
    # Only where both of them are, with a pixel of room for the test below.
    rows, cols = slice(max(a, e, 1) - 1, min(b, f) + 1), slice(max(c, g, 1) - 1, min(d, h) + 1)
    cut = lambda grid, r, c: grid[rows.start - max(r - 1, 0) : rows.stop - max(r - 1, 0), cols.start - max(c - 1, 0) : cols.stop - max(c - 1, 0)]  # noqa: E731
    hit = cut(bottom, a, c) < cut(top, e, g) - CATCHES
    core = hit[1:-1, 1:-1] & hit[:-2, 1:-1] & hit[2:, 1:-1] & hit[1:-1, :-2] & hit[1:-1, 2:]
    smaller = min(mine, its)
    return float(hit.sum()) / smaller if core.sum() > 0.003 * smaller else 0.0


def _met(blocks, axes):
    """`instructions._in_the_way` as rows of numbers: which way, p, q and how much. What isn't there is zero."""
    ids = list(blocks)
    low, high = _span([m for b in blocks.values() for m in b["meshes"]])
    scale = GRID / max(float(np.linalg.norm(high - low)), 1e-6)
    middle = (low + high) / 2
    out = []
    for n, axis in enumerate(axes):
        side = np.cross(axis, (1, 0, 0) if abs(axis[0]) < 0.9 else (0, 1, 0))
        side = side / np.linalg.norm(side)
        over = np.cross(axis, side)
        seen = {}
        for k, i in enumerate(ids, 1):
            progress.say("ordering", None, n * len(ids) + k, len(axes) * len(ids))
            seen[i] = _seen_along(blocks[i]["meshes"], axis, side, over, middle, scale)
        # Most pieces are nowhere near each other, seen from here.
        a, b, c, d = np.array([seen[i][2] for i in ids]).reshape(-1, 4).T
        low, high = (np.array([seen[i][end] for i in ids]) for end in (4, 5))
        near = (np.maximum(a[:, None], a) < np.minimum(b[:, None], b)) & (np.maximum(c[:, None], c) < np.minimum(d[:, None], d)) & (low[:, None] < high - CATCHES)
        np.fill_diagonal(near, False)
        up = [(p, q, share) for p, q in np.argwhere(near).tolist() if (share := _catch(seen[ids[p]], seen[ids[q]]))]
        out += [(2 * n, p, q, share) for p, q, share in up] + [(2 * n + 1, q, p, share) for p, q, share in up]
    return np.array(out, dtype=float).reshape(-1, 4)


def closed(meshes):
    """These as one solid for the compiled part, or None when they don't close. Each piece is held against many others, so it is kept."""
    import trimesh

    key = tuple((hash(m.vertices), hash(m.faces)) for _, m in meshes)
    if key not in _closed:
        whole = trimesh.util.concatenate([trimesh.Trimesh(m.vertices, m.faces, process=False) for _, m in meshes])
        whole.merge_vertices(digits_vertex=3)
        points, faces = np.asarray(whole.vertices, dtype=np.float32), np.asarray(whole.faces, dtype=np.uint32)
        if len(_closed) > 1000:
            _closed.clear()
        _closed[key] = _native.Solid.closed(points.astype(np.float64), faces) if len(faces) else None
    return _closed[key]


def ready(some):
    """Makes `closed` of all of these side by side: most of that is work of the compiled part, which waits for nobody."""
    if len(some) > 1:
        with concurrent.futures.ThreadPoolExecutor(4) as pool:
            list(pool.map(closed, sorted(some, key=lambda meshes: -sum(len(m.faces) for _, m in meshes))))


def apart(one, others, within):
    """How far this solid is from each of these, or `within` when it is more. 0 when they meet."""
    at = np.repeat(np.eye(4)[None, :3], len(others), axis=0)
    return np.frombuffer(_native.distances([one, *others], np.array([(0, n + 1) for n in range(len(others))], dtype=np.int64).reshape(-1, 2), at, float(within), 0.0, 0.0))


def _gap(one, other):
    (alow, ahigh), (blow, bhigh) = _span(one), _span(other)
    if (alow > bhigh + TOUCH * 2).any() or (blow > ahigh + TOUCH * 2).any():
        return TOUCH * 2
    a, b = closed(one), closed(other)
    return 0.0 if a is None or b is None else float(apart(a, [b], TOUCH * 2)[0])


def _stands_before(way, mouth, meshes, head, near=None):
    """Does any of these stand over a screw that goes in at `mouth`, this way? In the way of a screwdriver, or of all of `head`, its own meshes. With
    `near`, only what is this close to it in mm."""
    out, (thin, long) = -way, DRIVER
    long = near or long
    if head:
        off = np.concatenate([mesh.vertices for _, mesh in head]) - mouth
        thin = float(np.linalg.norm(off - np.outer(off @ out, out), axis=1).max())
    side = np.cross(out, (0, 0, 1) if abs(out[2]) < 0.9 else (1, 0, 0))
    side = side / np.linalg.norm(side)
    over, turns = np.cross(out, side), np.arange(8) * np.pi / 4
    # Lines along the screwdriver, seen from its end: a triangle is in the way when one of them goes through it.
    lines = np.vstack([[0, 0], thin * np.stack([np.cos(turns), np.sin(turns)], axis=1)])
    for _, mesh in meshes:
        tri = np.asarray(mesh.triangles) - mouth
        flat, far = np.stack([tri @ side, tri @ over], axis=2), tri @ out
        near = (far.max(axis=1) > 0.5) & (far.min(axis=1) < long) & (flat.min(axis=1) < thin).all(axis=1) & (flat.max(axis=1) > -thin).all(axis=1)
        for (a, b, c), depth in zip(flat[near], far[near]):
            (bx, by), (cx, cy), (x, y) = b - a, c - a, (lines - a).T
            whole = bx * cy - by * cx
            if abs(whole) < 1e-9:
                continue
            v, w = (x * cy - y * cx) / whole, (y * bx - x * by) / whole
            at = depth[0] + v * (depth[1] - depth[0]) + w * (depth[2] - depth[0])
            if ((v >= 0) & (w >= 0) & (v + w <= 1) & (at > 0.5) & (at < long)).any():
                return True
    return False


def _volume(meshes):
    """What it takes up, and the middle of that."""
    each = [(abs(float(mesh.volume)), mesh.center_mass) for _, mesh in meshes]
    whole = sum(volume for volume, _ in each)
    return (whole, sum(volume * np.array(middle) for volume, middle in each) / whole) if whole > 1e-6 else (0.0, np.mean(_span(meshes), axis=0))
