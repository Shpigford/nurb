"""Which side of a thing lies against the wall, read off its shape.

A holder for a wall panel is often drawn with its back to the usual side of the pictures, so a grid of them showed slots and no
holder. `in_use` asks this for every design that doesn't say it itself, and looks from the other side then. When nothing is sure it
is None, and the design is seen as always."""

import numpy as np

SIDES = ((0, 1), (0, -1), (1, 1), (1, -1))  # the four a wall can be on: an axis and which end of it
TALL = 15.0  # mm: what is lower lies there and hangs on nothing
GRIP = 14.0  # mm: what holds on to a hook or a rail of the wall is no deeper than this in the back
HELD, PLATE = 0.01, 0.6  # of that side: less grips by chance, and the plate it is in fills at least so much
BACK, FRONT = 0.7, 0.65  # a flat back fills this much of its side, and what stands out in front of it reaches over at most that much
STANDS = 100.0  # mm: what is deeper than this, and as large in front as behind, stands by itself, and what looks like a slot is a dial or a key
LOW = 0.4  # of how deep it is: what is lower than that lies there, and a flat side says nothing
SPOTS = 120  # places that are asked what they look at


def way(side):
    return np.eye(3)[side[0]] * side[1]


def back_of(own, screws=()):
    """The side, as (axis, sign), or None. `own` are the triangles of the thing as it stands, `screws` the ways its wall screws go in.

    Those say it best. Then what grips something behind it: a slot that is wider inside than at its mouth, or hooks for a pegboard.
    Then a flat back with something smaller in front of it. A box and an open shell are as large in front, so nothing is sure."""
    ways = {next((side for side in SIDES if np.dot(one, way(side)) > 0.99), None) for one in screws}
    if len(ways) == 1 and (side := ways.pop()):
        return side
    across = np.cross(own[:, 1] - own[:, 0], own[:, 2] - own[:, 0]) / 2
    areas = np.linalg.norm(across, axis=1)
    own, across, areas = own[areas > 1e-9], across[areas > 1e-9], areas[areas > 1e-9]
    corners = own.reshape(-1, 3)
    if not len(own) or np.ptp(corners[:, 2]) < TALL:
        return None
    span, backs, grips = np.maximum(np.ptp(corners, axis=0), 1e-6), [], []
    for side in SIDES:
        whole, toward = span.prod() / span[side[0]], side[1] * across[:, side[0]]
        out = side[1] * own[..., side[0]]
        deep = out.max() - out
        ends = deep.min(axis=1), deep.max(axis=1)  # of each triangle
        flat = toward[(toward > 0.99 * areas) & (ends[0] < 0.3)].sum() / whole
        smaller = np.delete(np.ptp(corners[deep.ravel() > span[side[0]] / 2], axis=0), side[0]).prod() <= FRONT * whole
        if smaller and flat >= BACK and span[2] >= LOW * span[side[0]]:
            backs.append(side)
        if not smaller and span[side[0]] > STANDS:
            continue
        share, down = _grip(own, side, toward, areas, ends, whole, flat)
        if share >= HELD:
            grips.append((share, down, side))
    grips.sort(reverse=True)
    if grips and (len(grips) == 1 or grips[0][0] >= 2 * grips[1][0]):
        return grips[0][2]
    # A pocket in front can look like a slot. Only what goes over a rail is open below.
    if len(below := [(share, side) for share, down, side in grips if down and 2 * share > grips[0][0]]) == 1 and below[0][0] >= 0.9 * grips[0][0]:
        return below[0][1]
    return backs[0] if len(backs) == 1 and not grips else None


def _grip(own, side, toward, areas, ends, whole, flat):
    """(how much of this side holds on to something behind it, whether that is open below)."""
    away, (first, last) = way(side), ends
    lips = (toward < -0.3 * areas) & (first < GRIP)
    floors = (toward > 0.9 * areas) & (first < 2 * GRIP) & (last > 0.5)
    if -toward[lips].sum() < HELD * whole or toward[floors].sum() < HELD * whole:
        return 0, False
    near = own[first < 2 * GRIP]
    top = last.max() + (side[1] * own[..., side[0]]).min()
    at = _spread(own[floors], toward[floors])
    seen = at[np.isinf(far(at, side[0], side[1], near))]
    if flat + len(seen) / SPOTS * toward[floors].sum() / whole < PLATE:
        return 0, False
    at = _spread(own[lips], -toward[lips])
    gap = far(at, side[0], -side[1], near)
    # What it looks at goes on past the lip and is seen from the wall: a pocket has no such mouth.
    held = (gap < GRIP) & (np.abs((top - at @ away + np.where(gap < GRIP, gap, 0))[:, None] - (top - seen @ away)) < 0.5).any(axis=1)
    return held.mean() * -toward[lips].sum() / whole, own[lips][..., 2].min() < own[..., 2].min() + 0.5


def far(points, axis, sign, triangles, least=0.2, hair=0.0):
    """How far it is from each point to the next triangle along that axis, or inf. What is nearer than `least` is what the point lies on, and
    a triangle reaches a `hair` past its edges, for points that were turned."""
    flat, along, across = np.delete(triangles, axis, axis=2), triangles[..., axis], np.delete(points, axis, axis=1)
    low, high, order = flat.min(axis=1) - hair, flat.max(axis=1) + hair, np.argsort(across[:, 0])
    # Every pair of a triangle and a point in its box: of the points in a row those between its two ends, and then the other way.
    first, last = (np.searchsorted(across[order, 0], ends[:, 0], side) for ends, side in ((low, "left"), (high, "right")))
    many = last - first
    near = np.repeat(np.arange(len(many)), many)
    at = order[np.arange(len(near)) + np.repeat(first - np.cumsum(many) + many, many)]
    held = (low[near, 1] <= across[at, 1]) & (high[near, 1] >= across[at, 1])
    near, at = near[held], at[held]
    (x, y), ((ax, ay), (bx, by), (cx, cy)) = across[at].T, (flat[near, k].T for k in range(3))
    turn = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
    with np.errstate(divide="ignore", invalid="ignore"):  # one seen from its edge
        b, c = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / turn, ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / turn
        long = sign * ((1 - b - c) * along[near, 0] + b * along[near, 1] + c * along[near, 2] - points[at, axis])
        hit = (b >= -hair) & (c >= -hair) & (b + c <= 1 + hair) & (long > least)
    out = np.full(len(points), np.inf)
    np.minimum.at(out, at[hit], long[hit])
    return out


def _spread(triangles, sizes):
    """Places all over these triangles, the same ones every time, as `facing.shown` has them."""
    upto, n = np.cumsum(sizes), np.arange(SPOTS)
    corner = triangles[np.minimum(np.searchsorted(upto, (n + 0.5) / SPOTS * upto[-1]), len(triangles) - 1)]
    u, v = (n * 0.618034) % 1, (n * 0.754878) % 1
    u, v = np.where(u + v > 1, 1 - u, u), np.where(u + v > 1, 1 - v, v)
    return corner[:, 0] + u[:, None] * (corner[:, 1] - corner[:, 0]) + v[:, None] * (corner[:, 2] - corner[:, 0])
