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


# How far each hole of a row is turned against the one before it, in a mesh. With all their corners in one line, there are
# triangles without any width between them, and a picture has a line there that looks like a slit.
TWIST = 0.7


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


def offset(loop, by):
    """A closed loop moved out by `by` mm all along, or in when that is less than 0: where the middle of a cut
    that wide on both sides runs. A corner that opens stays sharp, because the cut goes past it, and an arc
    keeps its middle. What this can't do shows when the cut is taken off again, so whoever uses it checks that."""
    side = 1 if area(loop) > 0 else -1
    runs = []
    for n, c in enumerate(loop):
        after = loop[(n + 1) % len(loop)]
        if len(c) == 2:
            far = math.dist(c, after[:2])
            if far < 1e-9:
                continue
            way = (after[0] - c[0]) / far, (after[1] - c[1]) / far
            nx, ny = way[1] * side * by, -way[0] * side * by
            runs.append({"p": (c[0] + nx, c[1] + ny), "q": (after[0] + nx, after[1] + ny), "in": way, "out": way, "at": c[:2]})
            continue
        start, sweep = turn(c, after)
        r = c[4] + by * side * c[5]
        if r < 1e-4:
            continue  # rounder than the cut is wide: the runs beside it meet instead
        ends = [(math.cos(a), math.sin(a)) for a in (start, start + c[5] * sweep)]
        runs.append({
            "p": (c[2] + r * ends[0][0], c[3] + r * ends[0][1]), "q": (c[2] + r * ends[1][0], c[3] + r * ends[1][1]),
            "in": (-ends[0][1] * c[5], ends[0][0] * c[5]), "out": (-ends[1][1] * c[5], ends[1][0] * c[5]),
            "at": c[:2], "arc": (c[2], c[3], r, c[5]), "whole": sweep > 2 * math.pi - 1e-9,
        })
    out = []
    if len(runs) == 1:
        return ring([*runs[0]["arc"][:3]]) if runs[0].get("whole") else []
    starts = []  # for each run, the corners before it and the point it starts at
    for n, b in enumerate(runs):
        a = runs[n - 1]
        cross = a["out"][0] * b["in"][1] - a["out"][1] * b["in"][0]
        ahead = a["out"][0] * b["in"][0] + a["out"][1] * b["in"][1]
        if math.dist(a["q"], b["p"]) < 1e-6 or (abs(cross) < 0.02 and ahead > 0):
            starts.append(([], ((a["q"][0] + b["p"][0]) / 2, (a["q"][1] + b["p"][1]) / 2)))
        elif cross * side * by > 0:  # it opens
            if ahead < -0.97:  # nearly back on itself: round it, or the tip runs away
                x, y = b["at"]
                starts.append(([[*a["q"], x, y, abs(by), 1 if cross > 0 else -1]], b["p"]))
                continue
            t = ((b["p"][0] - a["q"][0]) * b["in"][1] - (b["p"][1] - a["q"][1]) * b["in"][0]) / cross
            tip = (a["q"][0] + a["out"][0] * t, a["q"][1] + a["out"][1] * t)
            if "arc" not in b:
                starts.append(([[*a["q"]]] if "arc" in a else [], tip))
            else:
                starts.append(([[*a["q"]], [*tip]] if "arc" in a else [[*tip]], b["p"]))
        else:  # it closes: they meet before their ends
            meet = _crossing(a, b)
            starts.append(([], meet or ((a["q"][0] + b["p"][0]) / 2, (a["q"][1] + b["p"][1]) / 2)))
    for run, (extra, at) in zip(runs, starts):
        out += extra
        out.append([*at, *run["arc"]] if "arc" in run else [*at])
    return out


def _crossing(a, b):
    """Where two runs of an offset cross, nearest the corner between them."""
    (x, y), way = a["q"], a["out"]
    if "arc" in a and "arc" not in b:
        a, b = b, a
        (x, y), way = a["p"], a["in"]
    if "arc" not in b:
        cross = way[0] * b["in"][1] - way[1] * b["in"][0]
        t = ((b["p"][0] - x) * b["in"][1] - (b["p"][1] - y) * b["in"][0]) / cross
        return x + way[0] * t, y + way[1] * t
    cu, cv, r, _ = b["arc"]
    found = []
    if "arc" not in a:
        along = (cu - x) * way[0] + (cv - y) * way[1]
        foot = (x + way[0] * along, y + way[1] * along)
        half = r * r - (foot[0] - cu) ** 2 - (foot[1] - cv) ** 2
        if half >= 0:
            found = [(foot[0] + way[0] * k * math.sqrt(half), foot[1] + way[1] * k * math.sqrt(half)) for k in (1, -1)]
    else:
        pu, pv, q, _ = a["arc"]
        d = math.dist((pu, pv), (cu, cv))
        if d > 1e-9:
            m = (q * q - r * r + d * d) / (2 * d)
            half = q * q - m * m
            if half >= 0:
                ux, uy = (cu - pu) / d, (cv - pv) / d
                found = [(pu + ux * m - uy * k * math.sqrt(half), pv + uy * m + ux * k * math.sqrt(half)) for k in (1, -1)]
    return min(found, key=lambda p: math.dist(p, (x, y)), default=None)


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
    return _between(points, [loop], step)


def close(points, loops, room, step=0.25):
    """Is each of these points within `room` of one of these loops? All loops are asked about at once: a piece of leather has hundreds of holes."""
    import numpy as np

    off = _between(points, loops, step) > room
    # Where many loops crowd, the nearest one can be another than those of the nearest points.
    return not off.any() or np.min([between(points[off], loop, step) for loop in loops], axis=0).max() <= room


def _between(points, loops, step):
    import numpy as np
    from scipy.spatial import cKDTree

    rings = [sampled(loop, step)[0] for loop in loops]
    ring_, after = np.concatenate(rings), np.concatenate([np.roll(ring, -1, axis=0) for ring in rings])
    before = np.concatenate([np.roll(np.arange(len(ring)), 1) + first for ring, first in zip(rings, np.cumsum([0, *map(len, rings)]))])
    # The nearest place on a loop is on a piece of it next to one of the nearest points.
    near = cKDTree(ring_).query(points, k=min(4, len(ring_)))[1].reshape(len(points), -1)
    best = np.full(len(points), np.inf)
    for one in (near, before[near]):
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
