"""The holes in a built surface, so a click in one can go by the name on it.

`features` knows plain drilled holes and slots exactly, which is what tracking a label through an
edit needs. Naming a spot needs less and has to work on far more: a chamfered rim, a countersink, a
square or blind hole, a hole in a round wall. So this reads the triangles. A mouth is a closed rim
with surface all around it that turns inward, and an opening is what lies past it.
"""

import numpy as np

# A blind pocket wider than this is a tray or a box, and a label in it names one spot. It leaves
# room for a bearing seat, a pen hole and a battery.
POCKET = 45.0
# A counterbore sits around its screw hole, two or three times as wide. A bearing seat is one too.
STEP, SEAT = 3, 25.0
# Space this much wider than the rim in front of it is the inside of the part, not of the hole.
WIDER = 2


def _groups(count, pairs):
    """Number `count` things so that the ones joined by `pairs` share a number."""
    group = np.arange(count)
    while len(pairs):
        ends = group[pairs]
        np.minimum.at(group, ends.max(1), ends.min(1))
        # Follow every chain to its end first, or the next merge could cut one.
        while (group != (shorter := group[group])).any():
            group = shorter
        pairs = pairs[group[pairs[:, 0]] != group[pairs[:, 1]]]
    return group


def _width(rim):
    corners = rim[:, 0]
    return 2 * float(np.linalg.norm(corners - corners.mean(0), axis=1).max())


def _facing(rim):
    """The middle of a rim, the way through it, and the area in it."""
    center = rim[:, 0].mean(0)
    way = np.cross(rim[:, 0] - center, rim[:, 1] - center).sum(0) / 2
    area = max(float(np.linalg.norm(way)), 1e-12)
    return center, way / area, area


def _inside(rim, way, at):
    """Whether a point is within a rim. Even-odd, flattened along the axis the rim faces most."""
    u, v = np.delete(np.arange(3), abs(way).argmax())
    a, b = rim[:, 0], rim[:, 1]
    across = (a[:, v] > at[v]) != (b[:, v] > at[v])
    a, b = a[across], b[across]
    return bool((at[u] < a[:, u] + (at[v] - a[:, v]) / (b[:, v] - a[:, v]) * (b[:, u] - a[:, u])).sum() % 2)


def _off_rim(rim, point):
    a, way = rim[:, 0], rim[:, 1] - rim[:, 0]
    along = np.einsum("ij,ij->i", point - a, way) / np.maximum(np.einsum("ij,ij->i", way, way), 1e-12)
    return float(np.linalg.norm(a + along.clip(0, 1)[:, None] * way - point, axis=1).min())


class Opening:
    def __init__(self, triangles, mouths, deep=None):
        self.triangles, self.mouths = triangles, mouths
        # For a hole that runs out into the inside of the part, how deep its own wall is.
        self.deep = deep
        self.width = min(_width(rim) for rim in mouths)
        # A counterbore and its screw hole go by each other's name when only one has one.
        self.kin = []
        self.low, self.high = triangles.min(1), triangles.max(1)

    def near(self, point, reach):
        """0 for a point in the opening, else how far it is from a rim, or infinity past `reach`.

        Beside the rim is beside the hole. Behind a thin wall of it is another side of the part.
        """
        if self._off(point, 0.1) <= 0.1 and (self.deep is None or self._within(point)):
            return 0.0
        off = _off_rim(np.concatenate(self.mouths), point)
        return off if off <= reach else np.inf

    def mouth(self, point):
        """Which mouth a point is nearest to."""
        return min(range(len(self.mouths)), key=lambda i: _off_rim(self.mouths[i], point))

    def _within(self, point):
        """Whether a point on the surface is on the hole's own wall, straight in from its rim."""
        [rim] = self.mouths
        center, way, _ = _facing(rim)
        deep = np.dot(np.subtract(point, center), way)
        # The wall is on the rim's outline, so look from a hair nearer the middle.
        at = np.subtract(point, deep * way)
        at = at + (center - at) * min(0.2 / max(np.linalg.norm(center - at), 1e-9), 1)
        return abs(deep) <= self.deep + 0.1 and _inside(rim, way, at)

    def opens_in(self, other):
        return self is not other and any(other.near(rim[0, 0], 0.1) == 0 for rim in self.mouths)

    def _off(self, point, reach):
        from .labels import _nearest

        close = np.all((self.low <= np.add(point, reach)) & (self.high >= np.subtract(point, reach)), axis=1)
        if not close.any():
            return np.inf
        try:
            return _nearest(self.triangles[close], point)[2]
        except ValueError:
            return np.inf

    def enters(self, start, end):
        """How much of the line from start to end comes before it goes in at a mouth, or None."""
        start, way = np.array(start, dtype=float), np.subtract(end, start)
        ways = []
        for rim in self.mouths:
            center, normal, _ = _facing(rim)
            if not (slope := normal.dot(way)):
                continue
            t = normal.dot(center - start) / slope
            if 0 <= t <= 1 and _inside(rim, normal, start + t * way):
                ways.append(t)
        return min(ways, default=None)


def find(triangles):
    """Every opening in a surface given as (triangle, corner, xyz) in mm."""
    triangles = np.asarray(triangles, dtype=float)
    normal = np.cross(triangles[:, 1] - triangles[:, 0], triangles[:, 2] - triangles[:, 0])
    area = np.linalg.norm(normal, axis=1)
    keep = area > 1e-9
    triangles, normal, area = triangles[keep], normal[keep] / area[keep, None], area[keep]
    count = len(triangles)
    if not count:
        return []
    _, corner = np.unique(triangles.reshape(-1, 3).round(3), axis=0, return_inverse=True)
    corner = corner.reshape(-1, 3)

    # Every edge with a triangle on each side of it.
    edges = np.stack([corner, np.roll(corner, -1, axis=1)], axis=2).reshape(-1, 2)
    _, same, uses = np.unique(np.sort(edges, axis=1), axis=0, return_inverse=True, return_counts=True)
    same = same.reshape(-1)
    order = np.argsort(same, kind="stable")
    sides = order[uses[same[order]] == 2].reshape(-1, 2)
    of = sides // 3
    opposite = triangles[of, (sides % 3 + 2) % 3]
    start = triangles[of[:, 0], sides[:, 0] % 3]
    # How far each triangle's far corner lies below the other's face.
    below = np.stack([np.einsum("ij,ij->i", start - opposite[:, 1 - s], normal[of[:, s]]) for s in (0, 1)], axis=1)
    turn = np.einsum("ij,ij->i", normal[of[:, 0]], normal[of[:, 1]])

    rim_of = np.full(len(sides), -1)
    rims = []  # (the triangles past the rim, the ones it is cut in, its edges)

    def loops(patch):
        """Each closed run of edges where a patch meets others, and the side the patch is on."""
        cut = np.flatnonzero(patch[of[:, 0]] != patch[of[:, 1]])
        if not len(cut):
            return
        # The edges of one patch that meet at a corner are one run.
        keys = np.stack([np.repeat(patch[of[cut]].reshape(-1), 2), edges[sides[cut]].reshape(-1)], axis=1)
        _, key = np.unique(keys, axis=0, return_inverse=True)
        key = key.reshape(-1, 2)
        run = _groups(int(key.max()) + 1, key)[key[:, 0]]
        by = np.argsort(run, kind="stable")
        for one in np.split(by, np.flatnonzero(np.diff(run[by])) + 1):
            at, side = cut[one // 2], one % 2
            ends = edges[sides[at, side]]
            if len(one) >= 3 and np.array_equal(np.sort(ends[:, 0]), np.sort(ends[:, 1])):
                own = of[at, side]
                first = sides[at, side] % 3
                yield at, side, np.stack([triangles[own, first], triangles[own, (first + 1) % 3]], axis=1)

    # A rim lies in a flat face, or in a smooth curved one such as the outside of a tube.
    for smooth in ((turn > 0.99999) | ((turn > 0) & (abs(below).max(1) < 1e-3)), turn > 0.94):
        for at, side, rim in loops(_groups(count, of[smooth])):
            # A face's edges run one way around its outside and the other way around a hole in it.
            center = rim[:, 0].mean(0)
            around = np.cross(rim[:, 0] - center, rim[:, 1] - center).sum(0)
            size = np.linalg.norm(around)
            if (rim_of[at] >= 0).any() or size < 1e-6 or (normal[of[at, side]] @ around).mean() > -0.5 * size or np.median(below[at, side]) < 1e-3:
                continue
            rim_of[at] = len(rims)
            rims.append((of[at, 1 - side], of[at, side], rim))

    def facing(group):
        """Whether each group of triangles faces in on itself, and how much it leans one way, 0 to 1."""
        def total(what):
            weighed = np.reshape(what, (count, -1)).T * area
            return np.stack([np.bincount(group, weights=w, minlength=count) for w in weighed], axis=1)

        size, middle = np.maximum(total(np.ones(count)), 1e-12), triangles.mean(1)
        outward = total(np.einsum("ij,ij->i", normal, middle - (total(middle) / size)[group]))
        return outward[:, 0] < 0, np.linalg.norm(total(normal) / size, axis=1)

    def holes():
        """What lies past each rim, as the surface it is and the mouths into it."""
        past = _groups(count, of[rim_of < 0])
        inward, _ = facing(past)
        found = {}
        for beyond, host, rim in rims:
            inside = past[beyond[0]]
            # Surface that leads back out to the face the rim is cut in is no hole.
            if inward[inside] and (past[beyond] == inside).all() and (past[host] != inside).all():
                found.setdefault(inside, []).append((rim, past[host[0]], beyond))
        return past, found, {i for i, mouths in found.items() if len(mouths) > 1 or _width(mouths[0][0]) <= POCKET}

    past, found, small = holes()
    # A rim that crosses a chamfer or a rib lies in no one face. The wall of that hole is still a
    # tube: it only turns inward, faces every way around, and is open at both ends.
    wall = _groups(count, of[(below.max(1) < 1e-3) | (turn > 0.94)])
    inward, leaning = facing(wall)
    missed = inward & (leaning < 0.3)
    missed[wall[np.isin(past, list(small))]] = False
    tubes = {}
    for at, side, rim in loops(wall):
        own = wall[of[at[0], side[0]]]
        if missed[own] and _width(rim) <= POCKET:
            tubes.setdefault(own, []).append((at, side, rim))
    tubes = [mouth for mouths in tubes.values() if len(mouths) > 1 for mouth in mouths]
    for at, side, rim in tubes:
        if (rim_of[at] < 0).all():
            rim_of[at] = len(rims)
            # The other way around, so every rim runs the way its host's edges do.
            rims.append((of[at, side], of[at, 1 - side], rim[:, ::-1]))
    if tubes:
        past, found, small = holes()
    # How wide the space past a rim is: four times what it holds over its walls, which is the
    # width of a tube however long, slanted or crossed, with every rim closed off by a flat cap.
    origin = triangles.mean((0, 1))
    holds = np.bincount(past, weights=np.einsum("ij,ij->i", triangles[:, 0] - origin, normal) * area, minlength=count)
    walls = np.bincount(past, weights=area, minlength=count)
    for beyond, host, rim in rims:
        center, way, size = _facing(rim)
        cap = 2 * size * way.dot(center - origin)
        holds[past[beyond[0]]] += cap
        holds[past[host[0]]] -= cap
    space = 4 * abs(holds) / 3 / np.maximum(walls, 1e-12)

    order = np.argsort(past, kind="stable")
    ranked = past[order]
    out, whole = [], {}
    for i in sorted(small):
        surface = triangles[order[np.searchsorted(ranked, i):np.searchsorted(ranked, i, "right")]]
        rest = []
        for rim, host, beyond in found[i]:
            center, way, size = _facing(rim)
            if space[i] <= WIDER * 4 * size / np.linalg.norm(rim[:, 1] - rim[:, 0], axis=1).sum():
                rest.append((rim, host))
            elif _width(rim) <= POCKET:
                # A port level with the floor of its box: the floor is not the port.
                out.append(Opening(surface, [rim], float(np.median(abs((triangles[beyond] - center) @ way).max(1)))))
        if len(rest) > 1 or rest and _width(rest[0][0]) <= POCKET:
            whole[i] = Opening(surface, [rim for rim, _ in rest]), rest
    for hole, mouths in whole.values():
        for rim, host in mouths:
            seat, into = whole.get(host, (None, []))
            if len(into) != 1 or not _width(rim) < _width(into[0][0]) <= min(SEAT, STEP * _width(rim)):
                continue
            center, way, _ = _facing(rim)
            aside = _facing(into[0][0])[0] - center
            if np.linalg.norm(aside - aside.dot(way) * way) < 0.1 * _width(rim):
                hole.kin.append(seat)
                seat.kin.append(hole)
    return out + [hole for hole, _ in whole.values()]
