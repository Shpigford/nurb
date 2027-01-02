"""How a piece really gets to its place: a way on which it goes through nothing.

It is looked for backwards. The piece sits where the design has it, and is taken out with nothing in its way; that way turned
round is how it goes in. The simplest one wins: straight, then straight and round a corner, then with a tilt.

Nothing here is sampled and hoped for. A straight move is held against what stands there as one solid, everything the piece
passes through (`swept`). While it turns, it moves no farther between two looks than the gap that was measured round it, and
where it touches something it is looked at every tenth of a millimeter. The solids are the design's own.
"""

import contextvars
import copy
import dataclasses
import functools
import heapq
import itertools

import numpy as np

from . import _native, shadows

SLIDES = 0.12  # mm that a piece may be pressed into what it slides along: a tenth, and what rounding adds
CUTS = 0.2  # mm for a screw or a pin: it cuts its own way, and the corners of a round thing drawn with few of them don't line up
LOOKS = 4000  # how much work a search may take. Of 419 in designs of people, examples and tests, 392 found a way, the last one after 3100. Without an end, one for a loose piece that has no way out would go on for good
LIGHT = 0.01  # mm that the shapes a way is looked for with may be off
FINE = 0.1  # mm between two looks while it touches something
NONE = np.eye(3)
SPOTS = 64  # of an overlap, for a ball that fits in it
PLENTY = 3000  # triangles from which on `swept` takes longer than a look at outlines
CLOSE = 2000  # places and turns that the proof asks about before a piece that sits tight is too close to call
MANY = 30_000  # triangles. A lumpy piece with more, like a sculpted plant, takes one look minutes, and Python stands still meanwhile. It gets only `plain`
BALL = [np.array(way) / np.linalg.norm(way) for way in sorted(itertools.product((-1, 0, 1), repeat=3), key=lambda way: np.abs(way).sum()) if any(way)]
STOP = contextvars.ContextVar("nurb_way_in_stop", default=None)  # raises once nobody waits for the answer any more


@dataclasses.dataclass
class Pose:
    """Turned about the middle of the piece, and then moved."""

    turn: np.ndarray
    off: np.ndarray

    def matrix(self, middle):
        out = np.empty((3, 4))
        out[:, :3], out[:, 3] = self.turn, middle + self.off - self.turn @ middle
        return out


HOME = Pose(NONE, np.zeros(3))


def turned(axis, angle):
    axis = np.asarray(axis, dtype=float) / np.linalg.norm(axis)
    x, y, z = axis
    cross = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]])
    return NONE + np.sin(angle) * cross + (1 - np.cos(angle)) * cross @ cross


def between(a, b, u):
    """The pose this far from one to the other: even, round one axis. The page does the same sum."""
    axis, angle = spin(b.turn @ a.turn.T)
    return Pose(turned(axis, angle * u) @ a.turn if angle else a.turn, a.off + (b.off - a.off) * u)


def crosses(piece, middle, reach, poses, other):
    """Does a piece go through this on its way through these poses? `reach` is how far it is from its middle to its outside."""
    poses = list(poses)
    for n in range(len(poses) - 2, 0, -1):  # the stops for a spring lie on one line
        a, b, c = poses[n - 1 : n + 2]
        if not spin(c.turn @ a.turn.T)[1] and np.linalg.norm(np.cross(_unit(b.off - a.off), _unit(c.off - b.off))) < 1e-3:
            del poses[n]
    for a, b in zip(poses, poses[1:]):
        if spin(b.turn @ a.turn.T)[1]:
            travel = float(np.linalg.norm(b.off - a.off)) + reach * spin(b.turn @ a.turn.T)[1]
            if any((piece.transform(between(a, b, u).matrix(middle)) ^ other).volume() > 0.01 for u in np.linspace(0, 1, max(2, int(travel)))):
                return True
        elif (move := b.off - a.off).any():
            solid = swept(piece.transform(Pose(a.turn, np.zeros(3)).matrix(middle)), move)
            if solid is not None and (solid.translate(tuple(map(float, a.off))) ^ other).volume() > 0.01:
                return True
    return False


def spin(turn):
    """(axis, angle) of a rotation."""
    angle = float(np.arccos(np.clip((np.trace(turn) - 1) / 2, -1, 1)))
    if angle < 1e-7:
        return np.array([0, 0, 1.0]), 0.0
    axis = np.array([turn[2, 1] - turn[1, 2], turn[0, 2] - turn[2, 0], turn[1, 0] - turn[0, 1]])
    if np.linalg.norm(axis) < 1e-6:  # half a turn
        axis = np.sqrt(np.maximum(np.diag(turn) + 1, 0))
    return axis / np.linalg.norm(axis), angle


def solid(meshes):
    """These meshes as one solid, or None when a part of them doesn't close and nobody can say what is inside."""
    import manifold3d
    import trimesh

    def closed(some):
        whole = trimesh.util.concatenate([trimesh.Trimesh(m.vertices, m.faces, process=False) for _, m in some])
        whole.merge_vertices(digits_vertex=3)
        made = manifold3d.Manifold(manifold3d.Mesh(vert_properties=np.asarray(whole.vertices, dtype=np.float32), tri_verts=np.asarray(whole.faces, dtype=np.uint32)))
        return None if made.is_empty() else made

    alone = [closed([one]) for one in meshes]
    done, open_ = [one for one in alone if one is not None], [m for m, one in zip(meshes, alone) if one is None]
    if open_:  # two colors of one body close only together
        rest = closed(open_)
        if rest is None:
            return None
        done.append(rest)
    return done[0] if len(done) == 1 else manifold3d.Manifold.batch_boolean(done, manifold3d.OpType.Add)


def given(points, spring, share):
    """These points with a spring pushed back by this share of its hook. The page does the same sum on what it draws."""
    at, along, out = (np.asarray(spring[k], dtype=float) for k in ("at", "along", "out"))
    off, much = points - at, spring["deep"] * share
    x, moved = off @ along, np.zeros(len(points))
    if spring["kind"] == "ring":  # the skirt round a bead widens, the most at its open end
        across = off - np.outer(x, along)
        far = np.linalg.norm(across, axis=1)
        near = np.abs(far - spring["long"] / 2) < 5
        moved[near] = much * np.clip(1 - x[near] / spring["reach"], 0, 1.3)
        return points + across / np.maximum(far, 1e-9)[:, None] * moved[:, None]
    y, z = off @ out, off @ np.cross(along, out)
    near = (y > -spring["thick"] - 0.06) & (y < spring["deep"] + 0.2) & (np.abs(z) < spring["wide"] / 2 + 0.3)
    if spring["kind"] == "bow":  # fixed at both ends
        u = np.abs(x) / (spring["long"] / 2)
        bent = np.where(u < 1, (1 - np.minimum(u, 1) ** 2) ** 2, 0)
    else:
        u = np.clip(x / spring["long"], 0, 1)
        bent = u * u * (3 - u) / 2 + 1.5 * np.maximum(x / spring["long"] - 1, 0)
        near &= x < spring["long"] * 1.5
    return points - np.outer(np.where(near, bent * much, 0), out)


def swept(piece, move, into=None):
    """The solid of everything this passes through on a straight move: itself, and the faces that look ahead drawn out by the move. Or
    only what of that is in `into`, which is much quicker for a bumpy piece: hundreds of bits that lie in each other take minutes to become one solid."""
    import manifold3d
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components

    mesh = piece.to_mesh()
    points, faces = np.asarray(mesh.vert_properties, dtype=float)[:, :3], np.asarray(mesh.tri_verts, dtype=np.int64)
    across = np.cross(points[faces[:, 1]] - points[faces[:, 0]], points[faces[:, 2]] - points[faces[:, 0]])
    ahead = faces[across @ move > 1e-7 * np.linalg.norm(across, axis=1) * np.linalg.norm(move)]
    if not len(ahead):
        return piece if into is None else piece ^ into
    many = len(points)
    start, end = ahead.ravel(), np.roll(ahead, -1, axis=1).ravel()
    key, back = start * many + end, end * many + start
    order = np.argsort(key)
    at = np.clip(np.searchsorted(key[order], back), 0, len(key) - 1)
    twin = np.where(key[order][at] == back, order[at], -1)  # the same edge in the face beside it, or none at the rim
    # A corner where two patches only touch is two corners.
    inner, corner = np.flatnonzero(twin >= 0), np.arange(len(start))
    after = lambda n: n - n % 3 + (n + 1) % 3  # noqa: E731
    rows, cols = np.concatenate([corner[inner], after(inner)]), np.concatenate([after(twin[inner]), twin[inner]])
    count, name = connected_components(coo_matrix((np.ones(len(rows)), (rows, cols)), shape=(len(start),) * 2), directed=False)
    where = np.empty((count, 3))
    where[name] = points[start]
    bottom, rim = name.reshape(-1, 3), np.flatnonzero(twin < 0)
    a, b = name[rim], name[after(rim)]
    walls = np.concatenate([np.stack([a, b, b + count], axis=1), np.stack([a, b + count, a + count], axis=1)])
    drawn = manifold3d.Manifold(manifold3d.Mesh(vert_properties=np.concatenate([where, where + move]).astype(np.float32), tri_verts=np.concatenate([bottom[:, ::-1], bottom + count, walls]).astype(np.uint32)))
    if drawn.is_empty():
        return None
    bits = [piece, *drawn.decompose()]
    if into is not None:
        bits = [bit for one in bits if not (bit := one ^ into).is_empty()]
    return manifold3d.Manifold.batch_boolean(bits, manifold3d.OpType.Add) if len(bits) > 1 else bits[0] if bits else manifold3d.Manifold()


class Room:
    """One piece among all that stands there already. `springs` are what gives way on the piece, and `others` is
    [(solid, springs)] for what gives way and stands."""

    def __init__(self, piece, stands, springs=(), others=(), until=None, most=SLIDES):
        import manifold3d

        self.rigid = stands
        self.springy = [(solid.refine_to_length(2.5), its) for solid, its in others]
        stands = manifold3d.Manifold.batch_boolean([stands, *(solid for solid, _ in others)], manifold3d.OpType.Add) if others else stands
        self.piece, self.stands, self.until, self.springs, self.kept, self.facing, self.parts, self.faces = piece.as_original(), stands, until, list(springs), {}, {}, {}, {}
        self.fine = piece.refine_to_length(2.5) if springs else None
        self.give = 0.0  # how far the springs are pushed back in the pose that was looked at last, from 0 to 1
        low, high = np.reshape(piece.bounding_box(), (2, 3))
        self.low, self.high, self.middle = low, high, (low + high) / 2
        corners = np.asarray(piece.hull().to_mesh().vert_properties)[:, :3] - self.middle
        self.corners, self.reach = corners, float(np.linalg.norm(corners, axis=1).max())
        self.size = float(np.linalg.norm(high - low))
        self.its_low, self.its_high = np.reshape(stands.bounding_box(), (2, 3))
        self.looks, self.cost = 0.0, 1 + (piece.num_tri() + stands.num_tri() / 8) / 3000
        self.most = most
        # A press fit is drawn a little into what it is pressed into, and a screw into its thread. That much is cut out of what
        # stands there, once, and there is no other allowance: the wall behind it is as hard as any.
        self.shared = [one for one in (self.piece ^ stands).decompose() if one.volume() > 1e-4]
        if self.shared:
            self.rigid, self.springy = self.rigid - self.piece, [(solid - self.piece, its) for solid, its in self.springy]
            self.stands = self.stands - self.piece

    def lighter(self):
        """This room with the finest of all curves left out. `bites` and `keys` are for the real one."""
        out = copy.copy(self)
        out.piece, out.stands, out.rigid = self.piece.simplify(LIGHT).as_original(), self.stands.simplify(LIGHT), self.rigid.simplify(LIGHT)
        out.most, out.looks, out.kept, out.facing, out.parts, out.faces = self.most + 2 * LIGHT, 0.0, {}, {}, {}, {}
        out.cost = 1 + (out.piece.num_tri() + out.stands.num_tri() / 8) / 3000
        return out

    def bites(self, deep):
        """Is it drawn this deep into what holds it?"""
        return any(_holds(one, deep) for one in self.shared)

    def at(self, pose):
        return self.piece.transform(pose.matrix(self.middle))

    def deep(self, pose):
        """(how deep it is in something, what they share or None). Without springs that is 0 as long as it isn't too deep."""
        self._spend(1)
        self.give = 0.0
        if self.hard:
            if self.gaps([pose], 0.0)[0] > 0:
                return 0.0, None
            return np.inf, None
        deep, shared = self._meet(self.at(pose), self.near(*self.box(pose)))
        if deep > self.most and (self.springs or self.springy) and self.bent(pose, 1.0) <= self.most:
            low, high = 0, 16
            while high - low > 1:  # as little as it takes, in sixteenths, so each shape is bent once
                middle = (low + high) // 2
                low, high = (low, middle) if self.bent(pose, middle / 16) <= self.most else (middle, high)
            self.give = min(high + 1, 16) / 16  # and a little more, so it doesn't scrape
            return self.bent(pose, self.give), None
        return deep, shared

    def bent(self, pose, share):
        """How deep it is in something with its springs, and those of what stands there, pushed back this far."""
        import manifold3d

        key = round(share, 4)
        if key not in self.kept:
            push = lambda solid, springs: solid.warp_batch(lambda points: _all(points, springs, share))  # noqa: E731
            there = [push(solid, its) for solid, its in self.springy]
            self.kept[key] = push(self.fine, self.springs) if self.springs else self.piece, manifold3d.Manifold.batch_boolean([self.rigid, *there], manifold3d.OpType.Add) if there else self.stands
        piece, stands = self.kept[key]
        return self._meet(piece.transform(pose.matrix(self.middle)), stands)[0]

    def _meet(self, piece, stands):
        """(how deep they are in each other, or how deep the first bit is that is too deep; what they share or None)."""
        shared, deep = piece ^ stands, 0.0
        if shared.is_empty() or shared.volume() < 1e-4:
            return 0.0, None
        for one in sorted(shared.decompose(), key=lambda one: -one.volume()):
            if one.volume() > 1e-4 and deep <= self.most:
                deep = max(deep, self._thick(one))
        return deep, shared

    def _thick(self, one):
        self._spend((1 + one.num_tri() / 500) / self.cost)  # looking for room in it is a look of its own
        return _thick(one, self.most)

    def box(self, pose):
        at = self.corners @ pose.turn.T + self.middle + pose.off
        return at.min(axis=0), at.max(axis=0)

    def outside(self, pose, air=0.0):
        low, high = self.box(pose)
        return bool((low > self.its_high + air).any() or (high < self.its_low - air).any())

    def goes(self, a, b, whole=False):
        """(how far from a to b it gets, from 0 to 1, the deepest it was in something on the way). With `whole` only all of the way
        counts, and any number below 1 says no: to find out how far it gets takes much longer than to see that it doesn't arrive."""
        _, angle = spin(b.turn @ a.turn.T)
        travel = float(np.linalg.norm(b.off - a.off)) + self.reach * angle
        if travel < 1e-6:
            return 1.0, self.deep(b)[0]
        if not angle and (found := self._slides(a, b, whole)) is not None:
            return found
        u, worst, look = 0.0, 0.0, 1.0
        while self.hard and u < 1:
            # Nothing of it goes farther from one look to the next than the air it has.
            [gap] = self.gaps([between(a, b, u)], self.size)
            self._spend(0.1)
            if not gap:
                return max(0.0, u - FINE / travel), 0.0
            u += max(gap, FINE / 2) / travel
        if self.hard:
            return (1.0 if self.gaps([b], 0.0)[0] > 0 else max(0.0, 1 - FINE / travel)), 0.0
        while u < 1:
            pose = between(a, b, u)
            if self.outside(pose):
                low, high = self.box(pose)
                gap = float(max((low - self.its_high).max(), (self.its_low - high).max()))
            else:
                self._spend(1)
                low, high = self.box(pose)
                near = self.near(low - look, high + look)
                gap = self.at(pose).min_gap(near, look) if not near.is_empty() else look  # looking far costs the most, so only as far as it was free before
                look = min(max(4 * gap, 0.5), travel, self.size)
            if gap < FINE:
                deep = self.deep(pose)[0]
                worst = max(worst, deep)
                if deep > self.most:
                    return max(0.0, u - FINE / travel), worst
            u += max(gap * 0.99, FINE) / travel
        deep = self.deep(b)[0]
        return (1.0 if deep <= self.most else max(0.0, 1 - FINE / travel)), max(worst, deep)

    def _slides(self, a, b, whole=False):
        """`goes` for a straight move, in one look at all it passes through. None when a spring has to give way for it."""
        if self.hard:
            # Each is one question to the compiled part, whatever the shapes.
            long = float(np.linalg.norm(b.off - a.off))
            self._spend(1)
            [got] = self._gets(a, [((b.off - a.off) / long, long)], whole)
            return float(got) / long, 0.0
        key = tuple(a.turn.ravel().round(6))
        if key not in self.facing:
            self.facing[key] = self.piece.transform(Pose(a.turn, np.zeros(3)).matrix(self.middle))
        piece, move = self.facing[key], b.off - a.off
        if not move.any():
            return None

        long = float(np.linalg.norm(move))

        def shut(far):
            """Is it in something this far along? Quick, and says nothing of the way there."""
            return self._look(Pose(a.turn, a.off + move * (far / long))) > self.most

        def clear(far):
            """How deep it gets on the whole way there, exactly."""
            self._spend(8)
            if piece.num_tri() > PLENTY and any(self._outlined(piece, a.off, move * (far / long), many) for many in (1, 24)):
                return 0.0
            low, high = np.reshape(piece.bounding_box(), (2, 3)) + a.off
            gone = move * (far / long)
            there = self.near(low + np.minimum(gone, 0), high + np.maximum(gone, 0)).translate(tuple(map(float, -a.off)))
            shared = swept(piece, gone, there)
            if shared is None:
                return None
            if shared.is_empty() or shared.volume() < 1e-4:
                return 0.0
            return max((self._thick(one) for one in shared.decompose() if one.volume() > 1e-4), default=0.0)

        bends = self.springs or self.springy
        free, wall = 0.0, None
        if whole and not bends and any(shut(far) for far in (3.0, 8.0, 1.0, 20.0, 0.3, 50.0) if far < long):  # the likeliest to say no first
            return 0.0, self.most
        for far in (long,) if whole and not bends else (0.3, 1.0, 3.0, 8.0, 20.0, 50.0, long):
            if min(far, long) > free:
                if shut(min(far, long)):
                    wall = min(far, long)
                    break
                free = min(far, long)
        if wall is not None and bends and self.bent(Pose(a.turn, a.off + move * (wall / long)), 1.0) <= self.most:
            return None  # a spring lets it by
        if wall is not None and whole:
            return 0.0, self.most
        if wall is None:
            deep = clear(long)
            if deep is None:
                return None
            if deep > self.most and bends and any(self.bent(at, 1.0) <= self.most < self._look(at) for at in (Pose(a.turn, a.off + move * u) for u in np.arange(0.5, long, 0.5) / long)):
                return None
            if deep <= self.most:
                return 1.0, deep
            if whole:
                return 0.0, deep
            free, wall = 0.0, long
        while wall - free > FINE:
            middle = (free + wall) / 2
            free, wall = (free, middle) if shut(middle) else (middle, wall)
        # The looks may have jumped over something thin. The exact one says so, and then where.
        low, high, deep = 0.0, free, clear(free) if free > FINE else 0.0
        if deep is None:
            return None
        if deep <= self.most:
            return free / long, deep
        worst = 0.0
        while high - low > FINE:
            middle = (low + high) / 2
            if (deep := clear(middle)) is None:
                return None
            low, high, worst = (middle, high, deep) if deep <= self.most else (low, middle, worst)
        return low / long, worst

    def _outlined(self, piece, off, move, many):
        """Is it clear on a straight move for sure? Held against what stands there is the outline of each of so many slices of it,
        drawn out over the whole move, which is more than the piece itself passes through. A printed thread has thousands of faces that
        `swept` draws out one by one, and few outlines."""
        import manifold3d

        long = float(np.linalg.norm(move))
        frame = np.array(_frame(move / long))  # its rows: two axes across, and the way
        turn = np.column_stack([frame, np.zeros(3)])
        there = piece.transform(turn)
        low, high = there.bounding_box()[2], there.bounding_box()[5]
        cuts, prisms = np.linspace(low, high, many + 1), []
        for bottom, top in zip(cuts, cuts[1:]):
            slice_ = there if many == 1 else there.trim_by_plane((0, 0, 1), float(bottom)).trim_by_plane((0, 0, -1), -float(top))
            outline = slice_.project()
            if not outline.is_empty():
                prisms.append(manifold3d.Manifold.extrude(outline, float(top - bottom) + long).translate((0, 0, float(bottom))))
        if not prisms:
            return False
        solid = manifold3d.Manifold.batch_boolean(prisms, manifold3d.OpType.Add).transform(np.column_stack([frame.T, off]))
        ends = np.reshape(solid.bounding_box(), (2, 3))
        shared = solid ^ self.near(*ends)
        return shared.is_empty() or shared.volume() < 1e-4

    @functools.cached_property
    def trees(self):
        """Both for the compiled part: the piece, and what stands there."""
        return shadows.native(self.piece), shadows.native(self.stands)

    def locked(self):
        """Is it proven that it never gets out?"""
        piece, stands = self.trees
        return bool(piece.locked(stands, self.most, CLOSE)[0])

    def out(self, ways, pose=HOME):
        """[bool]: does it get straight out this way to the end, from here? All ways at once, and nothing thin is jumped over (`shadows`)."""
        return [got > 0 for got in self._gets(pose, [(way, 1e6) for way in ways], whole=True)]

    @functools.cached_property
    def less(self):
        """Both with half of what may be in the way taken off all round. So what touches or slides along something is clear of it, and when they meet it's that deep."""
        return shadows.native(self.piece, self.most / 2), shadows.native(self.stands, self.most / 2)

    @property
    def hard(self):
        """Does nothing of it give way?"""
        return not (self.springs or self.springy)

    def gaps(self, poses, within=1.0):
        """How much air there is round it in each of these poses, as if half of what may be in the way were off all round. 0 is too deep in something."""
        at = np.array([pose.matrix(self.middle) for pose in poses])
        return np.frombuffer(_native.distances(list(self.less), np.array([(1, 0)] * len(at), dtype=np.int64), at, max(float(within), 1e-9), 0.0, 0.0))

    def _gets(self, pose, moves, whole=False):
        """How far it gets on each of these straight moves from here, (which way, how far)."""
        rows = np.array([[*pose.off, *way, far] for way, far in moves], dtype=np.float64)
        return np.frombuffer(self._facing(pose).slides(self.less[1], rows, whole))

    def _facing(self, pose):
        """The piece turned like this, for the compiled part."""
        if not spin(pose.turn)[1]:
            return self.less[0]
        key = tuple(pose.turn.ravel().round(9))
        if key not in self.faces:
            self.faces[key] = shadows.native(self.at(Pose(pose.turn, np.zeros(3))), self.most / 2)
        return self.faces[key]

    def round(self, at):
        """From now on it turns about this point, and not about its middle."""
        corners = self.corners + self.middle
        self.middle = np.asarray(at, dtype=float)
        self.corners, self.reach, self.facing = corners - self.middle, float(np.linalg.norm(corners - self.middle, axis=1).max()), {}
        self.faces = {}

    def _look(self, pose):
        self._spend(1)
        return self._meet(self.at(pose), self.near(*self.box(pose)))[0]

    def _spend(self, looks):
        """The search ends after so much work and not after so many seconds, so every computer finds the same."""
        if stop := STOP.get():
            stop()
        self.looks += looks * self.cost
        if self.until is not None and self.looks > self.until:
            raise TimeoutError

    def meets(self, keys, other):
        """Does it go through this on its way?"""
        if other is None:
            return False
        self._spend(1)
        return crosses(self.piece, self.middle, self.reach, [pose for pose, _ in keys], other)

    def near(self, low, high):
        """What stands there, only as much of it as can be reached, because each look takes as long as there are triangles."""
        import manifold3d

        low, high = np.floor((low - 1) / 8) * 8, np.ceil((high + 1) / 8) * 8
        if (low <= self.its_low).all() and (high >= self.its_high).all():
            return self.stands
        key = tuple(low), tuple(high)
        if key not in self.parts:
            if len(self.parts) > 40:
                self.parts.clear()
            box = manifold3d.Manifold.cube(tuple(map(float, high - low))).translate(tuple(map(float, low)))
            self.parts[key] = self.stands ^ box
        return self.parts[key]

    def pushes(self, poses, more=8):
        """`push` for many poses, side by side."""
        if not self.hard:
            return [self.push(pose, more) for pose in poses]
        self._spend(len(poses))
        found = self.less[0].pushed(self.less[1], tuple(self.middle.tolist()), np.array([[*pose.turn.ravel(), *pose.off] for pose in poses], dtype=np.float64), more)
        return [None if one is None else Pose(np.array(one[:3]), np.array(one[3])) for one in found]

    def push(self, pose, more=8):
        """The nearest pose in which it is in nothing, or None: out of each thing it is in, straight or with a turn."""
        for _ in range(more):
            deep, shared = self.deep(pose)
            if deep <= self.most:
                return pose
            rows, want, middle = [], [], self.middle + pose.off
            for one in shared.decompose() if shared is not None else ():
                thick = self._thick(one)
                if thick <= SLIDES / 2:
                    continue
                way, at = self._out(one)
                if way is None:
                    return None
                rows.append(np.concatenate([way, np.cross(at - middle, way) / self.reach]))
                want.append(min(thick, 3.0) + 0.02)
            if not rows:
                return None
            rows, want = np.array(rows), np.array(want)
            step = rows.T @ np.linalg.solve(rows @ rows.T + 0.02 * np.eye(len(rows)), want)
            angle = float(np.linalg.norm(step[3:])) / self.reach
            pose = Pose(turned(step[3:], angle) @ pose.turn if angle > 1e-6 else pose.turn, pose.off + step[:3])
        return pose if self.deep(pose)[0] <= self.most else None

    def _out(self, shared):
        """(the way out of what stands there, where), off the faces of it that lie inside the piece."""
        mesh = shared.to_mesh()
        points, faces = np.asarray(mesh.vert_properties)[:, :3], np.asarray(mesh.tri_verts)
        ids, starts = np.asarray(mesh.run_original_id), np.asarray(mesh.run_index) // 3
        mine = np.zeros(len(faces), dtype=bool)
        for n, one in enumerate(ids):
            if one == self.piece.original_id():
                mine[starts[n] : starts[n + 1]] = True
        across = np.cross(points[faces[:, 1]] - points[faces[:, 0]], points[faces[:, 2]] - points[faces[:, 0]]) / 2
        for some, sign in ((~mine, 1.0), (mine, -1.0)):
            total = across[some].sum(axis=0) * sign
            if np.linalg.norm(total) > 0.2 * np.linalg.norm(across[some], axis=1).sum() and np.linalg.norm(total) > 1e-9:
                return total / np.linalg.norm(total), points.mean(axis=0)
        return None, None


def _frame(way):
    """Two axes across a way, and the way, right-handed."""
    across = np.cross(way, np.eye(3)[int(np.argmin(np.abs(way)))])
    across = across / np.linalg.norm(across)
    return across, np.cross(way, across), way


def _all(points, springs, share):
    points = np.asarray(points, dtype=float)
    for spring in springs:
        points = given(points, spring, share)
    return points


def _thick(shared, most=SLIDES):
    """How thick a bit of overlap is where it is thickest. Two faces that touch leave a film, which is wide and yet no depth,
    and a post that stands in such a film is as deep as it is."""
    low, high = np.reshape(shared.bounding_box(), (2, 3))
    thin = float((high - low).min())
    if thin <= most:
        return thin
    even = shared.volume() / shared.surface_area()
    if 2 * even > most:  # it is that thick all over
        return min(thin, 6 * even)
    return min(thin, max(6 * even, 2 * most)) if _holds(shared, most) else min(2 * even, most)


def _holds(shared, size):
    """Is there room for a ball of this size in it anywhere?"""
    many = shared.num_tri() > PLENTY
    axes = _looks(shared)
    if many:
        shared, axes = shared.transform(np.column_stack([axes.T, np.zeros(3)])), NONE
    elif _fits(shared, size):
        return True
    # Two faces that lie on each other share a film, and one look across it is enough to say that it is thinner than the ball.
    if _nothing(shared ^ shared.translate(tuple(axes[:, 2] * size * 0.99))):
        return False
    left = shared
    for side in sorted(BALL, key=lambda side: -abs(side[2])) if many else BALL:
        left = left ^ shared.translate(tuple(side * size / 2))
        if _nothing(left):
            return False
    return True


def _fits(shared, size):
    """Is there a ball of this size halfway between two sides of it, at one of a few spots? Then nobody has to look everywhere."""
    mesh = shared.to_mesh()
    corners = np.asarray(mesh.vert_properties, dtype=float)[:, :3][np.asarray(mesh.tri_verts)]
    across = np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0])
    area = np.linalg.norm(across, axis=1)
    largest = np.argsort(-area)[:SPOTS]
    largest = largest[area[largest] > 1e-9]
    start, way = corners[largest].mean(axis=1), -across[largest] / area[largest, None]
    a, u, v = corners[:, 0], corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0]
    # Where a line from the middle of each of these, straight in, comes to the next side.
    side = np.cross(way[:, None], v)
    flat = np.einsum("tk,stk->st", u, side)
    off = start[:, None] - a
    with np.errstate(all="ignore"):
        s = np.einsum("stk,stk->st", off, side) / flat
        turned = np.cross(off, u)
        t, far = np.einsum("sk,stk->st", way, turned) / flat, np.einsum("tk,stk->st", v, turned) / flat
        far[~((np.abs(flat) > 1e-12) & (s >= 0) & (t >= 0) & (s + t <= 1) & (far > 1e-6))] = np.inf
    far = far.min(axis=1)
    thick = np.flatnonzero(np.isfinite(far) & (far >= size))
    if not len(thick):
        return False
    thick = thick[np.argsort(-far[thick])][:8]
    # A line can slip through between two slivers and come to the other side of a ring, so the middle has to be inside too.
    return any(_nearest(middle, corners) >= size / 2 and _inside(middle, corners) for middle in start[thick] + way[thick] * far[thick, None] / 2)


def _inside(point, corners):
    """Is it inside of what these triangles close? Seen from in there they are all round it, and from outside they cancel out."""
    a, b, c = np.moveaxis(corners - point, 1, 0)
    la, lb, lc = (np.linalg.norm(one, axis=1) for one in (a, b, c))
    over = np.einsum("tk,tk->t", a, np.cross(b, c))
    under = la * lb * lc + np.einsum("tk,tk->t", a, b) * lc + np.einsum("tk,tk->t", b, c) * la + np.einsum("tk,tk->t", c, a) * lb
    return float(np.arctan2(over, under).sum()) > np.pi


def _nearest(point, corners):
    """How far it is from a point to the nearest of these triangles, slivers too."""
    off, along = point - corners, np.roll(corners, -1, axis=1) - corners
    on = np.clip(np.einsum("tek,tek->te", off, along) / np.maximum(np.einsum("tek,tek->te", along, along), 1e-30), 0, 1)
    edges = float(np.linalg.norm(off - along * on[:, :, None], axis=2).min())
    across = np.cross(along[:, 0], along[:, 1])
    over = (np.einsum("tek,tek->te", np.cross(along, off), np.broadcast_to(across[:, None], off.shape)) >= 0).all(axis=1) & (np.linalg.norm(across, axis=1) > 1e-12)
    faces = np.abs(np.einsum("tk,tk->t", off[over, 0], across[over])) / np.linalg.norm(across[over], axis=1)
    return min(edges, float(faces.min(initial=np.inf)))


def _nothing(solid):
    return solid.is_empty() or solid.volume() < 1e-9


def _looks(shared):
    """Three axes, the last one the way that most of its surface looks. Turned by them, most of it looks up or down. Two faces that lie on each
    other can share a film of 200,000 long, thin triangles. When that is pushed along itself, each of them is near thousands of others, and cutting
    it takes hours. Pushed across itself, nothing meets."""
    mesh = shared.to_mesh64()
    points, faces = np.array(mesh.vert_properties)[:, :3], np.array(mesh.tri_verts)
    across = np.cross(points[faces[:, 1]] - points[faces[:, 0]], points[faces[:, 2]] - points[faces[:, 0]])
    size = np.linalg.norm(across, axis=1)
    looks = across[size > 0]
    axes = np.linalg.eigh((looks / size[size > 0, None]).T @ looks)[1]
    axes[:, 0] *= np.sign(np.linalg.det(axes))
    return axes


# ---- looking for one ----


@dataclasses.dataclass
class Way:
    poses: list  # from its place outward
    deep: float  # the deepest it is in something on the way, mm
    kind: str  # "straight", "corner" or "tilt"


def find(room, ways, looks=LOOKS):
    """The simplest way out, or None. `ways` are the sides to try, the ones a hand would take first. `looks` is how much work
    it may take, where one look at two simple shapes is one.

    It is looked for with lighter shapes, which are off by a hundredth of a millimeter and have a fraction of the triangles, and with that
    much more room. What is found then has to go through with the real ones."""
    if room.hard:
        room.until = room.looks + looks
        try:
            return _straight(room, ways) or (None if room.locked() else _corner(room, ways) or _tilt(room, ways))
        except TimeoutError:
            return None
        finally:
            room.until = None
    light = room.lighter()
    for here in (light, room):
        here.until = here.looks + looks
        try:
            way = _straight(here, ways) or _corner(here, ways) or _tilt(here, ways)
        except TimeoutError:
            way = None
        finally:
            here.until = None
            room.looks += here.looks if here is light else 0
        if way is None or here is room:
            return way
        legs = [room.goes(a, b, whole=True) for a, b in zip(way.poses, way.poses[1:])]
        if all(got >= 1 for got, _ in legs):
            return dataclasses.replace(way, deep=max(deep for _, deep in legs))


def plain(room, ways, more):
    """The straight way out of a piece with too many triangles for anything but its outlines, from `more` mm beyond the end, or None."""
    # A few looks along each say which can't be one at all.
    ways = [way for way in ways if all(room._look(Pose(NONE, way * far)) <= room.most for far in (0.5, 2.0, 6.0, 15.0, 40.0))]
    for many in (1, 24):
        for way in ways:
            far = way * (_far(room, HOME, way) + more)
            if room._outlined(room.piece, np.zeros(3), far, many):
                return Way([HOME, Pose(NONE, far)], 0.0, "straight")
    return None


def _far(room, pose, way):
    """How far this way until it is clear of everything."""
    low, high = room.box(pose)
    ends = [(room.its_high[k] - low[k]) / way[k] if way[k] > 0 else (room.its_low[k] - high[k]) / way[k] for k in range(3) if abs(way[k]) > 0.05]
    return max(float(min(ends)), 0.0) + 0.5 if ends else room.size


def _leaves(room, pose, ways):
    """(the pose outside, how deep it was on the way) straight from here, or None."""
    for way in ways:
        end = Pose(pose.turn, pose.off + way * _far(room, pose, way))
        got, deep = room.goes(pose, end, whole=True)
        if got >= 1:
            return end, deep
    return None


def drive(room, way, far):
    """Straight along itself, as far as a hand and a driver need, or None. A screw may well be turned in from inside a box."""
    end = Pose(NONE, way * far)
    got, deep = room.goes(HOME, end, whole=True)
    return Way([HOME, end], deep, "straight") if got >= 1 else None


def quarter(room, way):
    """Out of a slot that it was turned behind, a quarter round and then straight, or None."""
    for sign in (1, -1):
        poses = [Pose(turned(way, sign * angle), np.zeros(3)) for angle in np.radians((0, 45, 90))]
        worst = 0.0
        for a, b in zip(poses, poses[1:]):
            got, deep = room.goes(a, b, whole=True)
            worst = max(worst, deep)
            if got < 1:
                break
        else:
            if found := _leaves(room, poses[-1], [way]):
                return Way([*poses, found[0]], max(worst, found[1]), "turn")
    return None


def helix(room, way, pitch, looks=6000):
    """Out of a thread: turned as far as its pitch asks while it moves, until it comes off straight. (how far it is turned out, the deepest it was in something), or None. A left-hand thread has a pitch below zero."""
    room.until = room.looks + looks
    try:
        off, worst = 0.0, 0.0
        while off < room.size:
            pose = Pose(turned(way, 2 * np.pi * off / pitch), way * off)
            deep = room.deep(pose)[0]
            worst = max(worst, deep)
            if deep > room.most:
                return None
            if off and round(off / FINE) % 10 == 0 and room._look(Pose(pose.turn, pose.off + way * abs(pitch) / 2)) <= room.most and (found := _leaves(room, pose, [way])):
                return off, max(worst, found[1])
            off += FINE
    except TimeoutError:
        pass
    finally:
        room.until = None
    return None


def keys(room, way, whole):
    """(the poses on the way in, from where it starts, each with how far the springs give; the deepest it is in something on
    exactly this way). It starts clear of everything, in a big design close enough to be seen."""
    poses = list(way.poses)
    a, b = poses[-2:]
    # Farther out it is as free as at the end of the way.
    b = poses[-1] = Pose(b.turn, b.off + _unit(b.off - a.off) * 0.2 * whole)
    leg = float(np.linalg.norm(b.off - a.off))
    if leg:
        for far in np.arange(0.05, 1, 0.05):
            here = between(a, b, far)
            if far * leg > 0.12 * whole and (room.outside(here, 0.02 * whole) or far * leg > 0.75 * whole) and room.at(here).min_gap(room.stands, 0.05 * whole) >= 0.02 * whole:
                poses[-1] = here
                break
    poses, out, worst = poses[::-1], [], 0.0
    for a, b in zip(poses, poses[1:]):
        travel = float(np.linalg.norm(b.off - a.off)) + room.reach * spin(b.turn @ a.turn.T)[1]
        out.append((a, 0.0))
        # Most of the way no spring has to give, and one look says so for all of it.
        if (room.springs or room.springy) and not spin(b.turn @ a.turn.T)[1] and (free := room._slides(a, b)) is not None and free[0] >= 1:
            worst = max(worst, free[1])
            continue
        gives = []
        for u in np.arange(FINE / 2, travel, FINE) / travel if room.springs or room.springy else ():
            here = between(a, b, u)
            if room.outside(here):
                continue
            deep = room.deep(here)[0]
            gives.append((u, room.give))
            worst = max(worst, deep)
        # Only where a spring moves, and a stop just before and after.
        for n, (u, give) in enumerate(gives):
            around = [g for _, g in gives[max(n - 1, 0) : n + 2]]
            if max(around) > 0:
                out.append((between(a, b, u), give))
        if not gives:  # with springs each tenth of a millimeter was just looked at
            worst = max(worst, room.goes(a, b)[1])
    out.append((poses[-1], 0.0))
    return out, worst


def _straight(room, ways):
    if room.hard:
        free = next((way for way, out in zip(ways, room.out(ways)) if out), None)
        return None if free is None else Way([HOME, Pose(NONE, free * _far(room, HOME, free))], 0.0, "straight")
    found = _leaves(room, HOME, ways)
    return found and Way([HOME, found[0]], found[1], "straight")


def _corner(room, ways, bends=2):
    """Two or three straight pieces: along one side until another one is free."""
    seen, todo, count = [np.zeros(3)], [(0.0, 0, [HOME], 0.0)], itertools.count(1)
    step = max(room.size / 24, 1.0)
    while todo:
        _, _, poses, deep = heapq.heappop(todo)
        for way in ways:
            if len(poses) > 1 and abs(way @ _unit(poses[-1].off - poses[-2].off)) > 0.99:
                continue
            end = Pose(NONE, poses[-1].off + way * _far(room, poses[-1], way))
            got, _ = room.goes(poses[-1], end)
            long = float(np.linalg.norm(end.off - poses[-1].off)) * got
            if long < 0.5:
                continue
            stops = np.unique(np.append(np.arange(step, long, step), long * 0.999))
            for far in stops:
                here = Pose(NONE, poses[-1].off + way * far)
                if min(np.linalg.norm(here.off - other) for other in seen) < step * 0.6:
                    continue
                seen.append(here.off)
                across = [other for other in ways if abs(other @ way) < 0.99]
                if found := _leaves(room, here, across):
                    worst = max(room.goes(poses[-1], here)[1], deep, found[1])
                    return _tidy(room, Way([*poses, here, found[0]], worst, "corner"), ways)
                if len(poses) < bends:
                    heapq.heappush(todo, (far + 1000 * len(poses), next(count), [*poses, here], deep))
    return None


def _unit(v):
    return v / max(float(np.linalg.norm(v)), 1e-9)


def _tilt(room, ways):
    """Turned about one axis while it moves: small steps, each pushed off what it runs into, the most promising first."""
    move, count = max(room.size / 20, 1.0), itertools.count()
    angle = min(np.radians(5), move / room.reach)
    todo, seen, proven = [], {}, {}
    size = np.array([move * 0.7] * 3)

    def goes(steps):
        """Is every leg of it free? That takes long, so it is asked only once there is a way out at the end, and of each leg once."""
        for a, b in zip(steps, steps[1:]):
            if (id(a), id(b)) not in proven:
                proven[id(a), id(b)] = room.goes(a, b, whole=True)[0] >= 1, a, b  # an id is only a name for as long as the pose is there
            if not proven[id(a), id(b)][0]:
                return False
        return True

    def key(axis, pose):
        axis_now, turn = spin(pose.turn)
        return axis, tuple(np.round(pose.off / size * 3).astype(int)), int(round(turn * np.sign(axis_now @ np.eye(3)[axis] or 1) / angle * 3))

    def worth(pose, steps):
        low, high = room.box(pose)
        inside = float(np.prod(np.clip(np.minimum(high, room.its_high) - np.maximum(low, room.its_low), 0, None)) / max(np.prod(high - low), 1e-9))
        return 1.5 * inside + 0.02 * steps + 0.15 * spin(pose.turn)[1]

    for axis in np.argsort(-np.ptp([room.low, room.high], axis=0)):
        heapq.heappush(todo, (0.0, next(count), int(axis), HOME, (HOME,)))
    while todo:
        _, _, axis, pose, path = heapq.heappop(todo)
        if any(not proven.get((id(a), id(b)), (True,))[0] for a, b in zip(path, path[1:])):
            continue
        about = np.eye(3)[axis]
        flat = [way for way in ways if abs(way @ about) < 0.1]
        tries = [Pose(pose.turn, pose.off + way * move * much) for way in flat for much in (1.0, 0.2)]
        for sign in (1, -0.2, 0.2, -1):
            turn = turned(about, sign * angle)
            tries.append(Pose(turn @ pose.turn, pose.off))
            for way in np.eye(3)[[n for n in range(3) if n != axis]]:  # round one of its own ends
                for end in (1, -1):
                    arm = pose.turn @ (way * end * np.ptp([room.low, room.high], axis=0) / 2)
                    tries.append(Pose(turn @ pose.turn, pose.off + arm - turn @ arm))
        tries = [one for one in tries if spin(one.turn)[1] <= np.radians(100) and np.linalg.norm(one.off) <= room.size * 2]
        for next_ in room.pushes(tries):
            if next_ is None or (name := key(axis, next_)) in seen:
                continue
            seen[name] = True
            if not (room.gaps([between(pose, next_, far) for far in (0.5, 0.25, 0.75)], 0.0) > 0).all() if room.hard else any(room.deep(between(pose, next_, far))[0] > room.most for far in (0.5, 0.25, 0.75)):
                continue
            steps = (*path, next_)
            local = [*ways, *(next_.turn @ way for way in ways)]
            if (found := _leaves(room, next_, local)) and goes(steps):
                return _tidy(room, Way([*steps, found[0]], 0.0, "tilt"), ways)
            heapq.heappush(todo, (worth(next_, len(steps)), next(count), axis, next_, steps))
    return None


def _tidy(room, way, ways):
    """The same way with as few stops as it can do with."""
    poses = list(way.poses)
    again = True
    while again and len(poses) > 2:
        again = False
        for wide in range(len(poses) - 1, 1, -1):
            for at in range(len(poses) - wide):
                if room.goes(poses[at], poses[at + wide], whole=True)[0] >= 1:
                    del poses[at + 1 : at + wide]
                    again = True
                    break
            if again:
                break
    deep = max(room.goes(a, b)[1] for a, b in zip(poses, poses[1:]))
    turns = any(spin(pose.turn)[1] > 1e-3 for pose in poses)
    return Way(poses, deep, "tilt" if turns else "corner" if len(poses) > 2 else "straight")
