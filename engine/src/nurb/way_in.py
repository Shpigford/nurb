"""How a piece really gets to its place: a way on which it goes through nothing.

It is looked for backwards. The piece sits where the design has it, and is taken out with nothing in its way; that way turned
round is how it goes in. The simplest one wins: straight, then straight and round a corner, then with a tilt.

Nothing here is sampled and hoped for. A straight move ends where two triangles first meet, and while the piece turns, it moves no farther between two
looks than the air that was measured round it. That is asked of the compiled part (`native/src/moves.rs`, `apart.rs`), with the design's own solids. Where a spring gives way it
is looked at every tenth of a millimeter.
"""

import contextvars
import dataclasses
import heapq
import itertools

import numpy as np

from . import _native, shadows

SLIDES = 0.12  # mm that a piece may be pressed into what it slides along: a tenth, and what rounding adds
CUTS = 0.2  # mm for a screw or a pin: it cuts its own way, and the corners of a round thing drawn with few of them don't line up
LOOKS = 6000  # how much work a search may take. Of 628 in designs of people, examples and tests, 422 find a way, 421 of them within 213 looks and one after 5400. Nearly all others have been everywhere before that. Past it nurb says that it found no way, and never that there is none
FINE = 0.1  # mm between two looks while it touches something
NONE = np.eye(3)
STEEP = np.radians(100)  # that a piece is turned at the most
AHEAD, SHORT = 4, 24  # so many places of a long search are asked about together, and one that has been at no more than so many isn't long
SPOTS = 64  # of an overlap, for a ball that fits in it
PLENTY = 3000  # triangles from which on `swept` takes longer than a look at outlines
CLOSE = 2000  # places and turns that the proof asks about before a piece that sits tight is too close to call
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


def swept(piece, move):
    """The solid of everything this passes through on a straight move: itself, and the faces that look ahead drawn out by the move."""
    import manifold3d
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components

    mesh = piece.to_mesh()
    points, faces = np.asarray(mesh.vert_properties, dtype=float)[:, :3], np.asarray(mesh.tri_verts, dtype=np.int64)
    across = np.cross(points[faces[:, 1]] - points[faces[:, 0]], points[faces[:, 2]] - points[faces[:, 0]])
    ahead = faces[across @ move > 1e-7 * np.linalg.norm(across, axis=1) * np.linalg.norm(move)]
    if not len(ahead):
        return piece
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
    return manifold3d.Manifold.batch_boolean(bits, manifold3d.OpType.Add) if len(bits) > 1 else bits[0] if bits else manifold3d.Manifold()


class Room:
    """One piece among all that stands there already. `springs` are what gives way on the piece, and `others` is
    [(solid, springs)] for what gives way and stands.

    Every question goes to the compiled part, with both shapes smaller by half of `most` all round (`less`). So what touches, slides along something or is
    pressed in by less than that is clear of it, and when the two meet it is that deep in something."""

    def __init__(self, piece, stands, springs=(), others=(), until=None, most=SLIDES, kept=None):
        self.springy = [(solid.refine_to_length(2.5), its) for solid, its in others]
        # What stands there, each by itself: it is the same in many rooms, and `kept` has it for the compiled part.
        self.stands = [solid for solid in stands if not solid.is_empty()]
        self.piece, self.until, self.springs, self.bent, self.small = piece, until, list(springs), {}, {} if kept is None else kept
        self.fine, self.proven = piece.refine_to_length(2.5) if springs else None, None
        self.holder = None  # the number of the one that alone holds it for good, once that is proven
        self.give = 0.0  # how far the springs are pushed back in the pose that was looked at last, from 0 to 1
        low, high = np.reshape(piece.bounding_box(), (2, 3))
        self.low, self.high, self.middle = low, high, (low + high) / 2
        corners = np.asarray(piece.hull().to_mesh().vert_properties)[:, :3] - self.middle
        self.corners, self.across, self.reach = corners, corners.T.copy(), float(np.linalg.norm(corners, axis=1).max())
        self.size = float(np.linalg.norm(high - low))
        every = [*self.stands, *(solid for solid, _ in self.springy)]
        boxes = np.array([solid.bounding_box() for solid in every]).reshape(-1, 2, 3)
        self.its_low, self.its_high = (boxes[:, 0].min(axis=0), boxes[:, 1].max(axis=0)) if every else (self.middle, self.middle)
        self.looks, self.most, self.shared, self.joined = 0.0, most, [], {}
        # A press fit is drawn a little into what it is pressed into, and a screw into its thread. That much is cut out of what
        # stands there, once, and there is no other allowance: the wall behind it is as hard as any.
        for n in np.flatnonzero((np.minimum(boxes[:, 1], high) - np.maximum(boxes[:, 0], low) > 0).all(axis=1)):
            if bits := [one for one in (piece ^ every[n]).decompose() if one.volume() > 1e-4]:
                self.shared += bits
                left = every[n] - piece
                if n < len(self.stands):
                    self.stands[n] = left
                else:
                    self.springy[n - len(self.stands)] = left, self.springy[n - len(self.stands)][1]

    def bites(self, deep):
        """Is it drawn this deep into what holds it?"""
        return any(_holds(one, deep) for one in self.shared)

    def at(self, pose):
        return self.piece.transform(pose.matrix(self.middle))

    def less(self, share=0.0):
        """(the piece, [what stands there]) for the compiled part, with the springs pushed back by this share."""
        key = round(share, 4)
        if key not in self.bent:
            push = lambda solid, springs: solid.warp_batch(lambda points: _all(points, springs, share)) if key else solid  # noqa: E731
            piece = push(self.fine, self.springs) if self.springs else self.piece
            self.bent[key] = self._small(piece), [self._small(solid) for solid in (*self.stands, *(push(*one) for one in self.springy))]
        return self.bent[key]

    def _small(self, solid, less=None):
        less = self.most / 2 if less is None else less
        key = id(solid), less
        if key not in self.small:
            self.small[key] = shadows.native(solid, less), solid  # an id is only a name for as long as the solid is there
        return self.small[key][0]

    def gaps(self, poses, within=1.0, share=0.0):
        """How much air there is round it in each of these poses. 0 is too deep in something."""
        piece, stands = self.less(share)
        return np.frombuffer(piece.gaps(stands, np.array([pose.matrix(self.middle) for pose in poses]), max(float(within), 1e-9)))

    def fits(self, pose, share=0.0):
        return self.gaps([pose], 0.0, share)[0] > 0

    def free(self, pose):
        """Is it in nothing here, or only in what gives way? `give` says how far its springs, and those of what stands there, are pushed back for that."""
        self._spend(1)
        self.give = 0.0
        if self.fits(pose):
            return True
        if not (self.springs or self.springy) or not self.fits(pose, 1.0):
            return False
        low, high = 0, 16
        while high - low > 1:  # as little as it takes, in sixteenths, so each shape is bent once
            middle = (low + high) // 2
            low, high = (low, middle) if self.fits(pose, middle / 16) else (middle, high)
        self.give = min(high + 1, 16) / 16  # and a little more, so it doesn't scrape
        return True

    def box(self, pose):
        at, off = pose.turn @ self.across, self.middle + pose.off
        return at.min(axis=1) + off, at.max(axis=1) + off

    def outside(self, pose, air=0.0):
        low, high = self.box(pose)
        return bool((low > self.its_high + air).any() or (high < self.its_low - air).any())

    def goes(self, a, b, whole=False):
        """How far from a to b it gets, from 0 to 1. With `whole` only all of the way counts, and any number below 1 says no, which is known sooner."""
        angle = spin(b.turn @ a.turn.T)[1]
        travel = float(np.linalg.norm(b.off - a.off)) + self.reach * angle
        if travel < 1e-6:
            return float(self.free(b))
        if not angle:
            got = self.slides(a, [((b.off - a.off) / travel, travel)], whole and not (self.springs or self.springy))[0]
            if got >= travel or not (self.springs or self.springy) or not self.free(between(a, b, min((got + FINE) / travel, 1.0))):
                return got / travel
        u = 0.0
        while u < 1:
            # Nothing of it goes farther from one look to the next than the air it has, and where it has none, a tenth of a millimeter.
            pose = between(a, b, u)
            [gap] = self.gaps([pose], self.size)
            self._spend(0.1)
            if not gap and not self.free(pose):
                return max(0.0, u - FINE / travel)
            u += max(gap, FINE / 2) / travel
        return 1.0 if self.free(b) else max(0.0, 1 - FINE / travel)

    def slides(self, pose, moves, whole=False):
        """How far it gets on each of these straight moves from here, (which way, how far), in mm, without a spring that gives. One question for all of each way."""
        self._spend(1)
        return self._slides([pose], moves, whole)

    def _slides(self, poses, moves, whole):
        """The same for many poses, each with as many of the moves, one after the other."""
        piece, stands = self.less()
        return np.frombuffer(piece.slides(stands, np.array([pose.matrix(self.middle) for pose in poses]), np.array([[*way, far] for way, far in moves], dtype=np.float64), whole))

    def leaves(self, pose, ways):
        """The pose outside, straight from here along the first of these ways that is free, or None."""
        ends = self._ends(pose, ways)
        if self.springs or self.springy:
            return next((end for end in ends if self.goes(pose, end, whole=True) >= 1), None)
        fars = [(way, float(np.linalg.norm(end.off - pose.off))) for way, end in zip(ways, ends)]
        return next((end for end, got in zip(ends, self.slides(pose, fars, whole=True)) if got > 0), None)

    def _ends(self, pose, ways):
        return [Pose(pose.turn, pose.off + way * _far(self, pose, way)) for way in ways]

    def leave(self, poses, ways):
        """`leaves` for many poses and the ways of each, without springs, and nothing is spent yet."""
        if not poses:
            return []
        ends = [self._ends(pose, its) for pose, its in zip(poses, ways)]
        moves = [(way, float(np.linalg.norm(end.off - pose.off))) for pose, its, to in zip(poses, ways, ends) for way, end in zip(its, to)]
        got = self._slides(poses, moves, True).reshape(len(poses), -1)
        return [next((end for end, far in zip(to, row) if far > 0), None) for to, row in zip(ends, got.tolist())]

    def locked(self):
        """Is it proven that it never gets out, whatever gives way?"""
        if self.proven is None:
            self.proven = False
            if self.stands and not self.springs and not self.springy:
                piece, stands = self._small(self.piece, 0.0), [self._small(solid, 0.0) for solid in self.stands]
                # What is round all of it mostly holds it alone, and then nobody has to ask again as the others come off.
                boxes = np.array([solid.bounding_box() for solid in self.stands]).reshape(-1, 2, 3)
                round_it = np.flatnonzero((boxes[:, 0] <= self.low).all(axis=1) & (boxes[:, 1] >= self.high).all(axis=1))
                self.holder = next((int(n) for n in round_it if piece.locked(stands[n], self.most, CLOSE)[0]), None)
                self.proven = self.holder is not None or len(stands) > 1 and bool(piece.locked(_native.Solid.joined(stands), self.most, CLOSE)[0])
        return self.proven

    def round(self, at):
        """From now on it turns about this point, and not about its middle."""
        corners = self.corners + self.middle
        self.middle = np.asarray(at, dtype=float)
        self.corners = corners - self.middle
        self.across, self.reach = self.corners.T.copy(), float(np.linalg.norm(self.corners, axis=1).max())

    def _spend(self, looks):
        """The search ends after so much work and not after so many seconds, so every computer finds the same."""
        if stop := STOP.get():
            stop()
        self.looks += looks
        if self.until is not None and self.looks > self.until:
            raise TimeoutError

    def meets(self, keys, other):
        """Does it go through this on its way?"""
        if other is None:
            return False
        self._spend(1)
        return crosses(self.piece, self.middle, self.reach, [pose for pose, _ in keys], other)

    def pushes(self, poses, more=8):
        """For each the nearest pose in which it is in nothing, or None: out of each thing it is in, straight or with a turn. With its springs pushed back. Nothing is spent yet."""
        if not poses:
            return []
        share = 1.0 if self.springs or self.springy else 0.0
        piece, stands = self.less(share)
        if (key := round(share, 4)) not in self.joined:
            self.joined[key] = _native.Solid.joined(stands)
        found = piece.pushed(self.joined[key], tuple(self.middle.tolist()), np.array([[*pose.turn.ravel(), *pose.off] for pose in poses], dtype=np.float64), more)
        return [None if one is None else Pose(np.array(one[:3]), np.array(one[3])) for one in found]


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
    kind: str  # "straight", "corner" or "tilt"


def find(room, ways, looks=LOOKS):
    """The simplest way out, or None. `ways` are the sides to try, the ones a hand would take first. `looks` is how much work it may take."""
    return without_tilt(room, ways, looks) or with_tilt(room, ways, looks)


def without_tilt(room, ways, looks=LOOKS):
    """The same for a way that needs no turn. That is known in milliseconds."""
    return _ends(room, looks, lambda: _straight(room, ways) or (None if room.locked() else _corner(room, ways)))


def with_tilt(room, ways, looks=LOOKS):
    return None if room.locked() else _ends(room, looks, lambda: _tilt(room, ways))


def _ends(room, looks, search):
    room.until = room.looks + looks
    try:
        return search()
    except TimeoutError:
        return None
    finally:
        room.until = None


def _far(room, pose, way):
    """How far this way until it is clear of everything."""
    low, high = room.box(pose)
    ends = [(room.its_high[k] - low[k]) / way[k] if way[k] > 0 else (room.its_low[k] - high[k]) / way[k] for k in range(3) if abs(way[k]) > 0.05]
    return max(float(min(ends)), 0.0) + 0.5 if ends else room.size


def drive(room, way, far):
    """Straight along itself, as far as a hand and a driver need, or None. A screw may well be turned in from inside a box."""
    end = Pose(NONE, way * far)
    return Way([HOME, end], "straight") if room.goes(HOME, end, whole=True) >= 1 else None


def quarter(room, way):
    """Out of a slot that it was turned behind, a quarter round and then straight, or None."""
    for sign in (1, -1):
        poses = [Pose(turned(way, sign * angle), np.zeros(3)) for angle in np.radians((0, 45, 90))]
        if all(room.goes(a, b, whole=True) >= 1 for a, b in zip(poses, poses[1:])) and (end := room.leaves(poses[-1], [way])):
            return Way([*poses, end], "turn")
    return None


def helix(room, way, pitch):
    """Out of a thread: turned as far as its pitch asks while it moves, until it comes off straight. How far it is turned out, or None. A left-hand thread
    has a pitch below zero."""
    off = 0.0
    while off < room.size:
        pose = Pose(turned(way, 2 * np.pi * off / pitch), way * off)
        if not room.free(pose):
            return None
        if off and round(off / FINE) % 10 == 0 and room.leaves(pose, [way]):
            return off
        off += FINE
    return None


def keys(room, way, whole):
    """The poses on the way in, from where it starts, each with how far the springs give, or None when it is too deep in something on exactly this way. It
    starts clear of everything, in a big design close enough to be seen."""
    poses = list(way.poses)
    a, b = poses[-2:]
    # Farther out it is as free as at the end of the way.
    b = poses[-1] = Pose(b.turn, b.off + _unit(b.off - a.off) * 0.2 * whole)
    leg = float(np.linalg.norm(b.off - a.off))
    if leg:
        for far in np.arange(0.05, 1, 0.05):
            here = between(a, b, far)
            if far * leg > 0.12 * whole and (room.outside(here, 0.02 * whole) or far * leg > 0.75 * whole) and room.gaps([here], 0.05 * whole)[0] >= 0.02 * whole:
                poses[-1] = here
                break
    poses, out = poses[::-1], []
    gives_way = room.springs or room.springy
    for a, b in zip(poses, poses[1:]):
        travel = float(np.linalg.norm(b.off - a.off)) + room.reach * spin(b.turn @ a.turn.T)[1]
        out.append((a, 0.0))
        if not gives_way:
            if room.goes(a, b, whole=True) < 1:
                return None
            continue
        # Most of the way no spring has to give, and one look says so for all of it.
        if travel and not spin(b.turn @ a.turn.T)[1] and room.slides(a, [((b.off - a.off) / travel, travel)])[0] >= travel:
            continue
        gives = []
        for u in np.arange(FINE / 2, travel, FINE) / travel:
            if not room.free(between(a, b, u)):
                return None
            gives.append((u, room.give))
        # Only where a spring moves, and a stop just before and after.
        for n, (u, give) in enumerate(gives):
            if max(g for _, g in gives[max(n - 1, 0) : n + 2]) > 0:
                out.append((between(a, b, u), give))
    out.append((poses[-1], 0.0))
    return out


def _straight(room, ways):
    end = room.leaves(HOME, ways)
    return end and Way([HOME, end], "straight")


def _corner(room, ways, bends=2):
    """Two or three straight pieces: along one side until another one is free."""
    seen, todo, count = [np.zeros(3)], [(0.0, 0, [HOME])], itertools.count(1)
    step = max(room.size / 24, 1.0)
    while todo:
        _, _, poses = heapq.heappop(todo)
        for way in ways:
            if len(poses) > 1 and abs(way @ _unit(poses[-1].off - poses[-2].off)) > 0.99:
                continue
            end = Pose(NONE, poses[-1].off + way * _far(room, poses[-1], way))
            long = float(np.linalg.norm(end.off - poses[-1].off)) * room.goes(poses[-1], end)
            if long < 0.5:
                continue
            stops = np.unique(np.append(np.arange(step, long, step), long * 0.999))
            for far in stops:
                here = Pose(NONE, poses[-1].off + way * far)
                if min(np.linalg.norm(here.off - other) for other in seen) < step * 0.6:
                    continue
                seen.append(here.off)
                across = [other for other in ways if abs(other @ way) < 0.99]
                if out := room.leaves(here, across):
                    return _tidy(room, [*poses, here, out])
                if len(poses) < bends:
                    heapq.heappush(todo, (far + 1000 * len(poses), next(count), [*poses, here]))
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
                proven[id(a), id(b)] = room.goes(a, b, whole=True) >= 1, a, b  # an id is only a name for as long as the pose is there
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

    size_, pushed = np.ptp([room.low, room.high], axis=0), {}
    turns = {(axis, sign): turned(np.eye(3)[axis], sign * angle) for axis in range(3) for sign in (1, -0.2, 0.2, -1)}
    flat = [[way for way in ways if abs(way[axis]) < 0.1] for axis in range(3)]

    def tries(axis, pose):
        out = [Pose(pose.turn, pose.off + way * move * much) for way in flat[axis] for much in (1.0, 0.2)] if spin(pose.turn)[1] <= STEEP else []
        for sign in (1, -0.2, 0.2, -1):
            turn = turns[axis, sign]
            new = turn @ pose.turn
            if spin(new)[1] > STEEP:
                continue
            out.append(Pose(new, pose.off))
            for n in range(3):  # round one of its own ends
                if n != axis:
                    for end in (1, -1):
                        arm = pose.turn @ (np.eye(3)[n] * end * size_ / 2)
                        out.append(Pose(new, pose.off + arm - turn @ arm))
        return [one for one in out if np.linalg.norm(one.off) <= room.size * 2]

    def after(row):
        """Where it can go from there. Once the search is long, those that come next are asked about in the same call: they wait for nobody, and nothing is
        spent before its turn comes, so the search stays the same."""
        if row[1] not in pushed:
            rows = [row, *(one for one in heapq.nsmallest(AHEAD - 1, todo) if one[1] not in pushed)] if len(seen) > SHORT else [row]
            some = [tries(one[2], one[3]) for one in rows]
            found = iter(room.pushes([pose for its in some for pose in its]))
            pushed.update({one[1]: [next(found) for _ in its] for one, its in zip(rows, some)})
        return pushed.pop(row[1])

    for axis in np.argsort(-size_):
        heapq.heappush(todo, (0.0, next(count), int(axis), HOME, (HOME,)))
    bends = room.springs or room.springy
    while todo:
        row = heapq.heappop(todo)
        _, _, axis, pose, path = row
        if any(not proven.get((id(a), id(b)), (True,))[0] for a, b in zip(path, path[1:])):
            continue
        nexts = after(row)
        room._spend(len(nexts))
        fresh = []
        for next_ in nexts:
            if next_ is not None and (name := key(axis, next_)) not in seen:
                seen[name] = True
                fresh.append(next_)
        legs = [[between(pose, next_, far) for far in (0.5, 0.25, 0.75)] for next_ in fresh]
        clear = (room.gaps([one for leg in legs for one in leg], 0.0).reshape(-1, 3) > 0).all(axis=1).tolist() if fresh else []
        local = [[*ways, *(next_.turn @ way for way in ways)] for next_ in fresh]
        outs = iter(() if bends else room.leave([one for one, ok in zip(fresh, clear) if ok], [its for its, ok in zip(local, clear) if ok]))
        for next_, leg, ok, its in zip(fresh, legs, clear, local):
            if not ok and not all(room.free(one) for one in leg):
                continue
            steps = (*path, next_)
            if bends or not ok:
                out = room.leaves(next_, its)
            else:
                room._spend(1)
                out = next(outs)
            if out and goes(steps):
                return _tidy(room, [*steps, out])
            heapq.heappush(todo, (worth(next_, len(steps)), next(count), axis, next_, steps))
    return None


def _tidy(room, poses):
    """The same way with as few stops as it can do with."""
    poses, again = list(poses), True
    while again and len(poses) > 2:
        again = False
        for wide in range(len(poses) - 1, 1, -1):
            for at in range(len(poses) - wide):
                if room.goes(poses[at], poses[at + wide], whole=True) >= 1:
                    del poses[at + 1 : at + wide]
                    again = True
                    break
            if again:
                break
    turns = any(spin(pose.turn)[1] > 1e-3 for pose in poses)
    return Way(poses, "tilt" if turns else "corner" if len(poses) > 2 else "straight")
