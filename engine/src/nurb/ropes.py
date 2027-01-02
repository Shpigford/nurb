"""How a wire really lies: from its contact, as long as it is, bent no tighter than it can be, down on what is below it, and
never in anything.

A wire is a row of points a little way apart. They fall, the wire keeps its length and its smallest bend, and whatever is in
the way pushes them out. That is worked out in small steps until it is at rest, always in the same way, so every computer finds
the same. What can't be laid without being in something is left out by whoever asked: no wire is better than a wrong one.
"""

import math

import numpy as np

from . import kept_answers

STEP = 1.5  # mm between two points of a wire
BEND = 3.0  # mm: the smallest radius of its middle. Four times half its thickness, as thin wire with a soft skin takes it
SOFT = 0.25  # how much it straightens everywhere, from 0 to 1
AIR = 0.3  # mm that is kept from everything, a little more than the grid of a room is off
FALLS = 0.12  # mm in one step
MOST = 0.35  # mm that a point moves in one step, so it never jumps through a thin wall
CELL = 0.6
LOOSE = 3.0  # mm that a wire is longer than its way, at the least
DEEP = 0.12  # mm that a wire may be pressed into what it lies on
SKIN = 0.3  # and round an edge where there is no more room: its skin is soft, and gives that much


class Room:
    """How far it is to the next thing from everywhere in a box: less than nothing inside of one."""

    def __init__(self, solid, low, high, floor=None, cell=CELL):
        from PIL import Image, ImageDraw
        from scipy.ndimage import distance_transform_edt

        self.floor = floor
        cell = max(cell, (float(np.prod(np.asarray(high) - low)) / 4_000_000) ** (1 / 3))
        self.low, self.cell = np.asarray(low, dtype=float), cell
        self.shape = np.maximum(np.ceil((np.asarray(high) - low) / cell).astype(int) + 1, 2)
        full = np.zeros(self.shape, dtype=bool)
        size = tuple(int(n) for n in self.shape[:2])
        for z in range(self.shape[2]):
            drawn = None
            for loop in solid.slice(float(self.low[2] + z * cell)).to_polygons():
                one = Image.new("1", size)
                ImageDraw.Draw(one).polygon([tuple(p) for p in (np.asarray(loop) - self.low[:2]) / cell], fill=1)
                drawn = np.asarray(one) if drawn is None else drawn ^ np.asarray(one)  # a hole is a loop in a loop
            if drawn is not None:
                full[..., z] = drawn.T
        far = distance_transform_edt(~full) if full.any() else np.full(self.shape, 1e3)
        self.far = ((far - 0.5 * ~full) - (distance_transform_edt(full) - 0.5) * full).astype(np.float32) * cell
        self.each, self.steps = self.far.ravel(), np.array([self.shape[1] * self.shape[2], self.shape[2], 1])
        self.corners = (np.indices((2, 2, 2)).reshape(3, -1).T @ self.steps)[:, None]

    def __call__(self, points):
        """(how far each point is from the next thing, the way out of it)."""
        at = np.clip((points - self.low) / self.cell, 0, self.shape - 1.001)
        near = at.astype(int)
        f = (at - near).astype(np.float32)
        # The eight corners of its cell, and then the middle between two sides of it, one axis after the other.
        c = self.each[(near @ self.steps) + self.corners].reshape(2, 2, 2, -1)
        x, y, z = f.T
        mix = lambda a, b, t: a + (b - a) * t  # noqa: E731
        flat = mix(c[:, :, 0], c[:, :, 1], z)
        yz = mix(flat[:, 0], flat[:, 1], y)
        xz = mix(flat[0], flat[1], x)
        flat = mix(c[:, 0], c[:, 1], y)
        xy = mix(flat[0], flat[1], x)
        way = np.stack([yz[1] - yz[0], xz[1] - xz[0], xy[1] - xy[0]], axis=1)
        way /= np.maximum(np.linalg.norm(way, axis=1), 1e-6)[:, None]
        far = mix(yz[0], yz[1], x)
        # Nobody knows what is outside of this room, so nothing goes there.
        ends = self.low + (self.shape - 1) * self.cell
        beyond = np.maximum(np.maximum(self.low - points, points - ends), 0)
        if (gone := beyond.max(axis=1) > 0).any():
            far = np.where(gone, -beyond.max(axis=1), far)
            way = np.where(gone[:, None], np.sign(self.low + ends - 2 * points) * (beyond > 0), way)
        if self.floor is not None:
            high = points[:, 2] - self.floor
            lower = high < far
            far, way = np.where(lower, high, far), np.where(lower[:, None], (0.0, 0.0, 1.0), way)
        return far, way


class Ropes:
    """Some wires that lie beside each other. `ways` are their points, STEP apart, `held` how many points at each end stay where they are."""

    def __init__(self, ways, held, r, tied=None):
        self.at = np.concatenate(ways).astype(float)
        self.cuts = np.cumsum([0, *map(len, ways)])
        self.r = np.repeat(np.broadcast_to(r, len(ways)), [len(way) for way in ways]).astype(float)
        self.of = np.repeat(np.arange(len(ways)), [len(way) for way in ways])
        self.free = np.ones(len(self.at), dtype=bool)
        for a, b, (first, last) in zip(self.cuts, self.cuts[1:], held):
            self.free[a : a + first] = False
            self.free[b - last : b] = False
        for a, some in zip(self.cuts, tied or ()):
            if some is not None:
                self.free[a + some[0] : a + some[1]] = False
        same = lambda n: np.flatnonzero(self.of[:-n] == self.of[n:])  # noqa: E731
        self.one, self.two = same(1), same(2)
        self.pairs, self.air, self.soft = np.empty((0, 2), dtype=int), AIR, SOFT

    def ways(self):
        return [self.at[a:b].copy() for a, b in zip(self.cuts, self.cuts[1:])]

    def settle(self, rooms, steps, falls=FALLS, pull=None):
        """Let them go for so many steps. `rooms` say how far things are, each with the pose it is in or None."""
        speed = np.zeros_like(self.at)
        for n in range(steps):
            was = self.at.copy()
            speed *= 0.9
            speed[:, 2] -= falls * 0.12
            if pull is not None:
                speed += pull(self.at) * 0.01
            self.at += np.clip(speed, -MOST, MOST) * self.free[:, None]
            if n % 8 == 0:
                self._neighbors()
            self.soft = 0.6 if n < steps * 0.4 else SOFT  # first the long bends, and then how it lies
            for _ in range(4):
                self._stretch()
                self._bend()
                self._apart()
                self._out(rooms)
            move = self.at - was
            long = np.linalg.norm(move, axis=1)
            if (fast := long > MOST).any():
                self.at[fast] = was[fast] + move[fast] * (MOST / long[fast])[:, None]
            # Its middle never gets into anything, or it would come out on the other side of a wall.
            self._stay_out(rooms, was)
            speed = (self.at - was) * self.free[:, None]
            if n > 40 and long.max() < 0.002:
                break
        for _ in range(30):
            was = self.at.copy()
            self._stretch()
            self._bend()
            self._apart()
            self._out(rooms)
            self._stay_out(rooms, was)

    def _stay_out(self, rooms, was):
        if (lost := self._inside(rooms)).any():
            lost &= ~self._inside(rooms, was)
            self.at[lost] = was[lost]

    def _inside(self, rooms, at=None):
        at = self.at if at is None else at
        return np.any([room(at if pose is None else (at - pose[1]) @ pose[0])[0] < 0.1 for room, pose in rooms], axis=0) & self.free

    def _give(self, rows, much):
        """Move these points by so much, each by the middle of all that is asked of it."""
        out = np.stack([np.bincount(rows, much[:, axis], len(self.at)) for axis in range(3)], axis=1)
        self.at += out / np.maximum(np.bincount(rows, minlength=len(self.at)), 1)[:, None] * self.free[:, None]

    def _stretch(self):
        for odd in (0, 1):  # neighbors one after the other, so none of them pulls against itself
            a = self.one[self.one % 2 == odd]
            between = self.at[a + 1] - self.at[a]
            long = np.maximum(np.linalg.norm(between, axis=1), 1e-9)
            here, there = self.free[a].astype(float), self.free[a + 1].astype(float)
            share = between * ((long - STEP) / long / np.maximum(here + there, 1))[:, None]
            self.at[a] += share * here[:, None]
            self.at[a + 1] -= share * there[:, None]

    def _bend(self):
        a, b = self.two, self.two + 2
        between = self.at[b] - self.at[a]
        long = np.maximum(np.linalg.norm(between, axis=1), 1e-9)
        # Stiff where it is bent too tightly, and a little everywhere, so it runs in wide bends.
        middle = (self.at[a] + self.at[b]) / 2 - self.at[a + 1]
        k = np.where(long < 2 * STEP * math.cos(STEP / BEND / 2), np.maximum(0.5, self.soft), self.soft)[:, None]
        self._give(np.concatenate([a + 1, a, b]), np.concatenate([middle * k, -middle * k / 2, -middle * k / 2]))

    def _neighbors(self):
        from scipy.spatial import cKDTree

        pairs = cKDTree(self.at).query_pairs(2 * float(self.r.max()) + 2.5, output_type="ndarray")
        a, b = pairs.T if len(pairs) else (np.empty(0, int), np.empty(0, int))
        far = (self.of[a] != self.of[b]) | (np.abs(a - b) * STEP > math.pi * BEND)
        self.pairs = pairs[far] if len(pairs) else pairs

    def _apart(self):
        if not len(self.pairs):
            return
        a, b = self.pairs.T
        between = self.at[b] - self.at[a]
        long = np.maximum(np.linalg.norm(between, axis=1), 1e-9)
        deep = self.r[a] + self.r[b] + 0.05 - long
        on = deep > 0
        if on.any():
            push = between[on] * (deep[on] / long[on] / 2)[:, None]
            self._give(np.concatenate([a[on], b[on]]), np.concatenate([-push, push]))

    def _out(self, rooms):
        # Between two points too, or a corner of something comes in there.
        middle = self.one[self.free[self.one] | self.free[self.one + 1]]
        points = np.concatenate([self.at, (self.at[middle] + self.at[middle + 1]) / 2])
        need = np.concatenate([self.r, self.r[middle]]) + self.air
        for room, pose in rooms:
            there = points if pose is None else (points - pose[1]) @ pose[0]
            far, way = room(there)
            deep = np.minimum(need - far, MOST)
            on = deep > 0
            if not on.any():
                continue
            push = (way if pose is None else way @ pose[0].T) * np.maximum(deep, 0)[:, None]
            n = len(self.at)
            self.at[on[:n]] += push[:n][on[:n]] * self.free[on[:n], None]
            if (rest := on[n:]).any():
                self._give(np.concatenate([middle[rest], middle[rest] + 1]), np.concatenate([push[n:][rest]] * 2))


def spaced(way, long=None):
    """The points of a way STEP apart. One that is as `long` as that and lies on a shorter way has them closer together, and makes room for itself."""
    way = np.asarray(way, dtype=float)
    far = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(way, axis=0), axis=1))])
    keep = np.concatenate([[True], np.diff(far) > 1e-9])
    way, far = way[keep], far[keep]
    at = np.linspace(0, far[-1], max(4, round((long or far[-1]) / STEP)) + 1)
    return np.stack([np.interp(at, far, way[:, i]) for i in range(3)], axis=1)


def tube(way, r, sides=8):
    """The solid of a wire, to hold it against others."""
    import manifold3d

    balls = manifold3d.Manifold.sphere(r, sides)
    bits = [manifold3d.Manifold.batch_hull([balls.translate(tuple(a)), balls.translate(tuple(b))]) for a, b in zip(way, way[1:])]
    return manifold3d.Manifold.batch_boolean(bits, manifold3d.OpType.Add)


TRIES = ((0.8, 0.4, 400), (0.5, AIR, 120), (0.4, 0.45, 160))  # how finely it is laid, and the next ones only for what isn't right yet


def lie(ways, held, solid, r, floor=None, inside=None, more=0.0, long=None, tied=None):
    """`laid`, kept on disk: it takes the most time of all that the steps of a thing with wires show, and it was worked out again after each start of nurb."""
    here = within(solid, *_room(ways, more, long, solid, floor)[1:]).to_mesh()
    key = "lies " + kept_answers.code("ropes", "way_in", "shadows") + kept_answers.named(ways, held, _corners(here), r, floor, inside, more, long, tied)
    found = kept_answers.find_json(key)
    if found is None:
        found = [None if way is None else way.tolist() for way in laid(ways, held, solid, r, floor, inside, more, long, tied)]
        kept_answers.keep_json(key, found)
    return [None if way is None else np.array(way, dtype=float) for way in found]


def _corners(mesh):
    """The triangles of this, in an order of their own: the kernel now and then lists the very same ones in another."""
    each = np.asarray(mesh.vert_properties)[:, :3][np.asarray(mesh.tri_verts)]
    first = np.lexsort(each.reshape(-1, 3).T[::-1]).argsort().reshape(-1, 3).argmin(axis=1)
    each = each[np.arange(len(each))[:, None], (first[:, None] + np.arange(3)) % 3].reshape(-1, 9)
    return each[np.lexsort(each.T[::-1])]


def _room(ways, more, long, solid, floor):
    """(the ways as long as their wires, the lowest and the highest corner of the room that they can get to)."""
    its = [float(np.linalg.norm(np.diff(way, axis=0), axis=1).sum()) for way in ways]
    # One that is only just as long as its way is taut, and cuts every corner it goes round.
    ways = [spaced(way, mm + max(more, LOOSE + 0.02 * mm)) for way, mm in zip(ways, long or its)]
    low, high = np.min([way.min(axis=0) for way in ways], axis=0) - 6, np.max([way.max(axis=0) for way in ways], axis=0) + 6
    # It can fall as far as there is anything to fall on.
    low[2] = min(low[2], (solid.bounding_box()[2] if floor is None else floor) - 2)
    return ways, low, high


def laid(ways, held, solid, r, floor=None, inside=None, more=0.0, long=None, tied=None):
    """[the way of each wire as it lies among these solids, or None when it can't without being in something].
    `tied` is (from, to) in mm of its way for each that is tied together there: that part stays as it is.
    `inside` is (middle, half its size) of the box that a hand lays them in, off the rim: nothing holds them there."""
    its = [float(np.linalg.norm(np.diff(way, axis=0), axis=1).sum()) for way in ways]
    ways, low, high = _room(ways, more, long, solid, floor)
    fast = [some and tuple(round(mm / whole * (len(way) - 1)) + n for n, mm in enumerate(some)) for some, whole, way in zip(tied, its, ways)] if tied else None
    pull = inside and (lambda at: -np.sign(at - inside[0]) * np.maximum(np.abs(at - inside[0]) - inside[1], 0) * (1, 1, 0))
    near = within(solid, low, high)
    r = np.broadcast_to(r, len(ways))
    best = None
    for cell, air, steps in TRIES:
        ropes = Ropes(ways, held, r, fast)
        ropes.air = air
        ropes.settle([(Room(near, low, high, floor, cell), None)], steps, pull=pull)
        ways = ropes.ways()
        for again in (False, True):
            if again:  # off the edges that the grid is too coarse for
                ways = [way if one <= DEEP else eased(way, thick, near, ends) for way, one, thick, ends in zip(ways, deep, r, held)]
            deep = [pressed(way, thick, near) for way, thick in zip(ways, r)]
            if best is None or sum(max(0, one - DEEP) for one in deep) < sum(max(0, one - DEEP) for one in best[1]):
                best = ways, deep
            if max(deep) <= DEEP:
                break
        if max(deep) <= DEEP:
            break
    return [way if one <= SKIN else None for way, one in zip(*best)]


def eased(way, r, solid, held):
    """The same way, off the edges it scrapes: a grid is too coarse for the last tenths, and the shapes themselves say where they touch."""
    from .way_in import _thick

    was, way = way, way.copy()
    first, last = max(held[0], 1), len(way) - held[1]
    for _ in range(24):
        shared = tube(way, r) ^ solid
        those = [(one, deep) for one in shared.decompose() if one.volume() > 1e-4 and (deep := _thick(one, DEEP)) > DEEP / 2] if not shared.is_empty() else []
        if not those:
            break
        for one, deep in those:
            at = np.mean(np.asarray(one.to_mesh().vert_properties)[:, :3], axis=0)
            near = np.linalg.norm(way - at, axis=1)
            n = int(np.argmin(near))
            along = way[min(n + 1, len(way) - 1)] - way[max(n - 1, 0)]
            off = way[n] - at
            off -= along * (off @ along) / max(along @ along, 1e-9)
            if (long := np.linalg.norm(off)) < 0.05:
                return was  # it is in the middle of something
            give = np.exp(-((np.arange(len(way)) - n) / 2.5) ** 2) * min(deep * 0.8 + 0.03, 0.3)
            give[:first], give[last:] = 0, 0
            way += off / long * give[:, None]
    return way


def within(solid, low, high):
    """What of it lies in this box. One cut with all six sides is five times as fast as one after the other."""
    import manifold3d

    return solid ^ manifold3d.Manifold.cube(tuple(map(float, high - low))).translate(tuple(map(float, low)))


def clear(way, r, solid):
    """Is it in nothing?"""
    return pressed(way, r, solid) <= SKIN


def pressed(way, r, solid):
    """How deep it is in something, in mm. Its first millimeters are in its contact: a plug, a clamp or solder."""
    from .way_in import _thick

    way = way[2:-2]
    shared = tube(way, r) ^ within(solid, way.min(axis=0) - 2 * r, way.max(axis=0) + 2 * r)
    return 0.0 if shared.is_empty() else max((_thick(one, DEEP) for one in shared.decompose() if one.volume() > 1e-4), default=0.0)
