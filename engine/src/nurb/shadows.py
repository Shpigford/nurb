"""Which pieces of a finished design stand in whose way, when one goes straight out.

Everything a piece meets on its way out to the end lies ahead of some bit of it. So two depth pictures along the way answer it at once for the
whole way: how far back the piece begins in each pixel, and how far ahead the other one ends. Nothing is moved, and nothing thin is jumped
over. That is between two pieces alone, so the answer stays right whatever else has come off, and nobody asks twice.

An answer depends on the shapes only, and how much work it takes does too: a picture gets finer only where two pieces nearly miss each other.
"""

import numpy as np

from .zbuffer import depths

# mm that may be in the way and still count as coming out: the catch of a snap, a crush rib, a cable clip. For something thin
# it is this share of its thickness, or a circuit board would come through any wall.
GIVES, SHARE = 2.5, 0.6
# And what covers less than this share of the piece, as somebody sees it who pulls it out: catches bend away, a wall covers all of it.
COVERS = 0.05
FIRST, FINER = 24, 4  # pixels across the first picture of two pieces, and how much finer each next one is
ENOUGH = 8  # pixels in what may be in the way: then a picture says how wide something is to a sixteenth of that
HOME = np.zeros(3)


def frame(way):
    """Its rows: two axes across a way, and the way."""
    side = np.cross(way, np.eye(3)[int(np.argmin(np.abs(way)))])
    side = side / np.linalg.norm(side)
    return np.stack([side, np.cross(way, side), way])


class Shadows:
    """These closed solids, each where it stands in the finished thing, and the ways that any of them may go."""

    def __init__(self, solids, ways):
        self.solids, self.triangles, self.looks, self.cut = list(solids), [], [], {}
        for solid in solids:
            self._add(solid)
        hulls = [np.asarray(solid.hull().to_mesh().vert_properties, dtype=float)[:, :3] for solid in solids]
        self.volumes = np.array([solid.volume() for solid in solids])
        thick = 2 * self.volumes / np.maximum([solid.surface_area() for solid in solids], 1e-9)
        self.most = np.minimum(GIVES, SHARE * np.minimum(thick[:, None], thick))  # [piece, other], mm
        self.ways, self.frames, self.sides = np.asarray(ways), np.array([frame(way) for way in ways]), {}
        there = np.einsum("kab,nb->kna", self.frames, np.concatenate(hulls))
        starts = np.cumsum([0] + [len(hull) for hull in hulls[:-1]])
        # The box round each piece as seen along each way: [way, piece, across and across and along].
        self.low, self.high = np.minimum.reduceat(there, starts, axis=1), np.maximum.reduceat(there, starts, axis=1)

    def _add(self, solid):
        mesh = solid.to_mesh()
        corners = np.asarray(mesh.vert_properties, dtype=float)[:, :3][np.asarray(mesh.tri_verts)]
        self.triangles.append(corners)
        self.looks.append(np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0]))

    def _without(self, other, piece):
        """The number under which the triangles of the other one are, without what the piece is drawn into it. Two in one place are told by
        `clashes`, and nothing else is their fault."""
        if (other, piece) not in self.cut:
            self.cut[other, piece] = other
            if (self.solids[other] ^ self.solids[piece]).volume() > 1e-4:
                self.cut[other, piece] = len(self.triangles)
                self._add(self.solids[other] - self.solids[piece])
        return self.cut[other, piece]

    def boxes(self, pieces, ways, off=HOME):
        """[row, other]: could it be in the way at all, as far as the boxes round them say? One row for each piece on its way."""
        pieces, ways = np.asarray(pieces), np.asarray(ways)
        by = (self.frames[ways] @ off)[:, None]
        low, high, most = self.low[ways, pieces][:, None] + by, self.high[ways, pieces][:, None] + by, self.most[pieces]
        over = np.minimum(high, self.high[ways]) - np.maximum(low, self.low[ways])
        may = (over[:, :, :2] > most[:, :, None]).all(axis=2) & (self.high[ways][:, :, 2] - low[:, :, 2] > most)
        may[np.arange(len(pieces)), pieces] = False
        return may

    def blocked(self, asks, off=HOME):
        """[bool] for each (piece, other, number of the way): is the other one in the way? `off` is how far the pieces were moved before that."""
        out, size, todo = [False] * len(asks), FIRST, []
        for n, (i, j, k) in enumerate(asks):
            by = (self.frames[k] @ off)[:2]
            todo.append((n, np.maximum(self.low[k, i, :2] + by, self.low[k, j, :2]), np.minimum(self.high[k, i, :2] + by, self.high[k, j, :2])))
        again = todo
        while todo:
            todo, size = self._pictures(asks, off, todo, size, out), size * FINER
        # Hardly any two are drawn into each other, so that is asked only when it matters.
        todo, size = [row for row in again if out[row[0]] and self._without(asks[row[0]][1], asks[row[0]][0]) != asks[row[0]][1]], FIRST
        while todo:
            todo, size = self._pictures(asks, off, todo, size, out), size * FINER
        return out

    def _pictures(self, asks, off, todo, size, out):
        """One picture of each of these, all drawn in one go. Says in `out` which are blocked, and returns those that need a finer one."""
        corners, rows = ([], []), []
        for n, low, high in todo:
            i, j, k = asks[n]
            by, most = self.frames[k] @ off, self.most[i, j]
            (mine, mine_low, mine_high), (its, its_low, its_high) = self._side(i, k, -1), self._side(self.cut.get((j, i), j), k, 1)
            back, front = self.low[k, i, 2] + by[2], self.high[k, j, 2]
            # Only what of the one is behind some of the other, and only where both are.
            for _ in range(2):
                a = np.flatnonzero((mine_low[:, 2] + by[2] < front - most) & (mine_low[:, :2] + by[:2] < high).all(axis=1) & (mine_high[:, :2] + by[:2] > low).all(axis=1))
                b = np.flatnonzero((its_high[:, 2] > back + most) & (its_low[:, :2] < high).all(axis=1) & (its_high[:, :2] > low).all(axis=1))
                if not len(a) or not len(b):
                    break
                low = np.maximum(low, np.maximum(mine_low[a, :2].min(axis=0) + by[:2], its_low[b, :2].min(axis=0)))
                high = np.minimum(high, np.minimum(mine_high[a, :2].max(axis=0) + by[:2], its_high[b, :2].max(axis=0)))
                back, front = mine_low[a, 2].min() + by[2], its_high[b, 2].max()
            if not len(a) or not len(b) or (high - low < most).any():
                out[n] = False
                continue
            best = np.ceil(ENOUGH * (high - low) / most).astype(np.int64)
            wide, tall = np.minimum(best, size)
            scale = np.array([wide, tall]) / (high - low)
            for some, into, move in ((mine[a], corners[0], by), (its[b], corners[1], HOME)):
                into.append(((some[:, :, 0] + move[0] - low[0]) * scale[0], (some[:, :, 1] + move[1] - low[1]) * scale[1], some[:, :, 2] + move[2], np.full(len(some), len(rows))))
            smaller = min(self.volumes[p] / max(self.high[k, p, 2] - self.low[k, p, 2], 1e-6) for p in (i, j))
            rows.append((n, most, low, wide, tall, 1 / scale, COVERS * smaller * scale.prod(), (best > size).any()))
        if not rows:
            return []
        wide, tall = (np.array([row[k] for row in rows]) for k in (3, 4))
        starts = np.cumsum(wide * tall) - wide * tall
        seen = []
        for some in corners:
            x, y, z, of = (np.concatenate(each) for each in zip(*some))
            seen.append(depths(x, y, z, tall[of], wide[of], starts[of], int((wide * tall).sum())))
        behind = seen[1][1] - seen[0][0]  # how much of the way is shut in each pixel
        again = []
        for (n, most, low, w, h, pixel, least, finer), start in zip(rows, starts):
            hit = np.zeros((h + 2, w + 2), dtype=bool)
            hit[1:-1, 1:-1] = behind[start : start + h * w].reshape(h, w) > most
            out[n], sure = _wide(hit, pixel, most, least, finer)
            if not sure:
                size = np.array([w, h]) * pixel
                if pixel.max() < most / 1.5:  # nothing that matters falls between two pixels any more, so it is where something was hit
                    at = np.argwhere(hit)[:, ::-1]
                    low, size = low + (at.min(axis=0) - 2.5).clip(0) * pixel, (np.minimum(at.max(axis=0) + 1.5, (w, h)) - (at.min(axis=0) - 2.5).clip(0)) * pixel
                again.append((n, low, low + size))
        return again

    def _side(self, piece, way, sign):
        """The triangles of a piece that look along this way, or back: in its frame, and the box round each."""
        if (piece, way, sign) not in self.sides:
            turn = self.frames[way]
            some = self.triangles[piece][self.looks[piece] @ turn[2] * sign > 0] @ turn.T
            self.sides[piece, way, sign] = some, some.min(axis=1), some.max(axis=1)
        return self.sides[piece, way, sign]


def _wide(hit, pixel, most, least, finer):
    """(is there more than `most` mm of room in what was hit, and is that much of the piece; is that sure). `finer` says that there could be a finer picture."""
    from scipy.ndimage import distance_transform_edt

    many, coarse = np.count_nonzero(hit), float(pixel.max())
    if not many:
        return False, not finer or coarse < most / 1.5
    room = 2 * float(distance_transform_edt(hit, sampling=pixel[::-1]).max())
    if not finer:
        return many >= least and room - coarse > most, True
    if many > 1.3 * least and room - 2 * coarse > most:
        return True, True
    return False, many < 0.7 * least or room + 2 * coarse < most
