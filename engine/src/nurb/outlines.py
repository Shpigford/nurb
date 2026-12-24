"""Flat outlines as closed loops of lines and round arcs, in mm: what a file for a cutting machine is made of.

A loop is the one `panels.py` reads off a solid: [[u, v]] corners, each with the arc it turns through on
the way to the next, [u, v, center u, center v, radius, way], where way is 1 for left and -1 for right. A
whole circle is a hole, [u, v, radius]. Plain Python and numpy, so the serve can use it without the kernel.
"""

import math

# How far an arc may lie from the free curve it stands in for, in mm. A laser's own cut is less exact.
FIT = 0.005


def arcs(at, along, start=0.0, end=1.0, fit=FIT, depth=0):
    """A free curve as arcs that run on from one another without a corner. `at` and `along` give its point
    and its direction at a place from 0 to 1. Without the last point, which is where the next edge starts."""
    p, q = at(start), at(end)
    pair = _biarc(p, along(start), q, along(end)) if depth >= 2 else None
    if pair and _off(pair, q, [at(start + (end - start) * k / 8) for k in range(1, 8)]) <= fit:
        return pair
    if depth > 12 or (depth >= 2 and math.dist(p, q) < fit):
        return [list(p)]
    middle = (start + end) / 2
    return arcs(at, along, start, middle, fit, depth + 1) + arcs(at, along, middle, end, fit, depth + 1)


def _biarc(p, t, q, s):
    """Two arcs from p, leaving along t, to q, arriving along s."""
    vx, vy = q[0] - p[0], q[1] - p[1]
    far = vx * vx + vy * vy
    if far < 1e-18:
        return None
    a = 2 * (1 - t[0] * s[0] - t[1] * s[1])
    b = vx * (t[0] + s[0]) + vy * (t[1] + s[1])
    if a < 1e-9:
        if b < 1e-9:
            return None
        d = far / (2 * b)
    else:
        d = (-b + math.sqrt(b * b + a * far)) / a
    m = ((p[0] + q[0] + d * (t[0] - s[0])) / 2, (p[1] + q[1] + d * (t[1] - s[1])) / 2)
    return [_arc(p, t, m), _arc(m, None, q, s)]


def _arc(p, t, q, s=None):
    """The arc from p to q that leaves along t, or arrives along s. A line when it hardly bends."""
    (x, y), (nx, ny), (ox, oy) = (p, (-t[1], t[0]), q) if t else (q, (-s[1], s[0]), p)
    across = nx * (ox - x) + ny * (oy - y)
    far = (ox - x) ** 2 + (oy - y) ** 2
    if abs(across) < 1e-7 * max(1.0, math.sqrt(far)) or far / (2 * abs(across)) > 1e5:
        return [p[0], p[1]]
    r = far / (2 * across)
    return [p[0], p[1], x + nx * r, y + ny * r, abs(r), 1 if r > 0 else -1]


def _off(pair, q, points):
    """How far the furthest of these points is from the arcs."""
    ends = [pair[1][:2], q]
    worst = 0.0
    for x, y in points:
        near = math.inf
        for c, after in zip(pair, ends):
            if len(c) == 2:
                near = min(near, _to_line((x, y), c, after))
            else:
                begin, sweep = turn(c, after)
                on = (math.atan2(y - c[3], x - c[2]) - begin) * c[5] % (2 * math.pi)
                near = min(near, abs(math.hypot(x - c[2], y - c[3]) - c[4]) if on <= sweep else min(math.dist((x, y), c[:2]), math.dist((x, y), after[:2])))
        worst = max(worst, near)
    return worst


def _to_line(p, a, b):
    ux, uy = b[0] - a[0], b[1] - a[1]
    t = max(0.0, min(1.0, ((p[0] - a[0]) * ux + (p[1] - a[1]) * uy) / max(ux * ux + uy * uy, 1e-18)))
    return math.dist(p, (a[0] + ux * t, a[1] + uy * t))


def turn(c, after):
    """(the angle an arc starts at, how far it turns), from its corner and the next one."""
    start = math.atan2(c[1] - c[3], c[0] - c[2])
    return start, (math.atan2(after[1] - c[3], after[0] - c[2]) - start) * c[5] % (2 * math.pi) or 2 * math.pi


def area(loop):
    """What a loop encloses, exactly: more than 0 when it runs to the left."""
    total = 0.0
    for n, c in enumerate(loop):
        after = loop[(n + 1) % len(loop)]
        total += (c[0] * after[1] - after[0] * c[1]) / 2
        if len(c) > 2:
            _, sweep = turn(c, after)
            total += c[5] * c[4] ** 2 * (sweep - math.sin(sweep)) / 2
    return total


def length(loop):
    total = 0.0
    for n, c in enumerate(loop):
        after = loop[(n + 1) % len(loop)]
        total += turn(c, after)[1] * c[4] if len(c) > 2 else math.dist(c[:2], after[:2])
    return total


def circle(loop):
    """[u, v, radius] when a loop is one circle in halves."""
    if len(loop) == 2 and all(len(c) > 2 for c in loop) and math.dist(loop[0][2:4], loop[1][2:4]) < 1e-3 and abs(math.dist(loop[0][:2], loop[1][:2]) - 2 * loop[0][4]) < 1e-3:
        return list(loop[0][2:5])
    return None


def ring(round_):
    """A hole as a loop."""
    u, v, r = round_
    return [[u + r, v, u, v, r, 1], [u - r, v, u, v, r, 1]]


def turned_over(loop, along):
    """A loop seen from the other side of a piece that is `along` long."""
    out = []
    for n in range(len(loop)):
        # The line runs the other way now, so an arc belongs to the corner it starts from there.
        here, before = loop[-n], loop[-n - 1]
        out.append([along - here[0], here[1], *([along - before[2], before[3], before[4], before[5]] if len(before) > 2 else [])])
    return out


def corners(loop, step=0.05):
    """A loop as plain points, its arcs stepped so none is off by more than `step`."""
    out = []
    for n, p in enumerate(loop):
        out.append((p[0], p[1]))
        if len(p) == 2:
            continue
        _, _, cu, cv, r, way = p
        after = loop[(n + 1) % len(loop)]
        start, end = math.atan2(p[1] - cv, p[0] - cu), math.atan2(after[1] - cv, after[0] - cu)
        sweep = (end - start) * way % (2 * math.pi) or 2 * math.pi
        many = max(2, math.ceil(sweep / (2 * math.acos(max(0.0, 1 - step / max(r, step * 2))))))
        out += [(cu + r * math.cos(start + way * sweep * k / many), cv + r * math.sin(start + way * sweep * k / many)) for k in range(1, many)]
    return out


def sampled(loop, step=0.25):
    """Points on a loop no more than `step` apart, each with the way it runs there: (points, ways)."""
    import numpy as np

    points, ways = [], []
    for n, c in enumerate(loop):
        after = loop[(n + 1) % len(loop)]
        if len(c) == 2:
            far = math.dist(c, after[:2])
            many = max(2, math.ceil(far / step))
            t = np.arange(many)[:, None] / many
            points.append(np.array(c[:2]) + t * (np.array(after[:2]) - c[:2]))
            ways.append(np.repeat([[(after[0] - c[0]) / max(far, 1e-12), (after[1] - c[1]) / max(far, 1e-12)]], many, axis=0))
        else:
            start, sweep = turn(c, after)
            many = max(4, math.ceil(sweep * c[4] / step), math.ceil(sweep * 12))
            turned = start + c[5] * sweep * np.arange(many) / many
            points.append(np.stack([c[2] + c[4] * np.cos(turned), c[3] + c[4] * np.sin(turned)], axis=1))
            ways.append(np.stack([-np.sin(turned), np.cos(turned)], axis=1) * c[5])
    return np.concatenate(points), np.concatenate(ways)


def between(points, loop, step=0.25):
    """How far each of these points is from a loop."""
    import numpy as np
    from scipy.spatial import cKDTree

    ring_, _ = sampled(loop, step)
    after = np.roll(ring_, -1, axis=0)
    # The nearest place on the loop is on a piece of it next to one of the nearest points.
    near = cKDTree(ring_).query(points, k=min(4, len(ring_)))[1].reshape(len(points), -1)
    best = np.full(len(points), np.inf)
    for one in (near, near - 1):
        a, b = ring_[one], after[one]
        t = np.clip(((points[:, None] - a) * (b - a)).sum(-1) / np.maximum(((b - a) ** 2).sum(-1), 1e-18), 0, 1)
        best = np.minimum(best, np.linalg.norm(a + t[..., None] * (b - a) - points[:, None], axis=-1).min(axis=1))
    return best


def widths(loop, inside=True, step=0.5):
    """(the narrowest it gets, where), measured straight across from side to side: a slot when `inside`,
    or a neck of what is left between two bays of an outline when not. (inf, None) when it is nowhere narrow."""
    import numpy as np

    points, ways = sampled(loop, max(step, length(loop) / 2500))
    left = np.stack([-ways[:, 1], ways[:, 0]], axis=1) * (1 if (area(loop) > 0) == inside else -1)
    a = points
    along = np.roll(points, -1, axis=0) - points
    best, where = math.inf, None
    for at in range(0, len(points), 400):
        p, n = points[at : at + 400, None], left[at : at + 400, None]
        # Where the line straight across from each point meets each piece of the loop.
        cross = n[..., 0] * along[None, :, 1] - n[..., 1] * along[None, :, 0]
        off = a[None] - p
        with np.errstate(divide="ignore", invalid="ignore"):
            far = (off[..., 0] * along[None, :, 1] - off[..., 1] * along[None, :, 0]) / cross
            part = (off[..., 0] * n[..., 1] - off[..., 1] * n[..., 0]) / cross
        # Only a side that faces this one: a pointed corner gets as thin as anybody likes, and is no strip.
        facing = (n[..., 0] * left[None, :, 0] + n[..., 1] * left[None, :, 1]) < -0.97
        far = np.where((part >= -1e-9) & (part <= 1 + 1e-9) & (far > 1e-6) & facing, far, np.inf)
        k = np.unravel_index(np.argmin(far), far.shape)
        if far[k] < best:
            mid = p[k[0], 0] + n[k[0], 0] * far[k] / 2
            best, where = float(far[k]), (float(mid[0]), float(mid[1]))
    return best, where


def gap(one, other, step=0.25):
    """(the least there is between two loops, where)."""
    import numpy as np

    points, _ = sampled(one, step)
    far = between(points, other, step)
    k = int(np.argmin(far))
    return float(far[k]), (float(points[k][0]), float(points[k][1]))
