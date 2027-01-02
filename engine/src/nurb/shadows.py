"""Which pieces of a finished design stand in whose way, when one goes straight out.

Everything a piece meets on its way out to the end lies ahead of some bit of it. So two depth pictures along the way answer it at once for the
whole way: how far back the piece begins in each pixel, and how far ahead the other one ends. Nothing is moved, and nothing thin is jumped
over. That is between two pieces alone, so the answer stays right whatever else has come off, and nobody asks twice.

An answer depends on the shapes only, and how much work it takes does too: a picture gets finer only where two pieces nearly miss each other.
"""

import numpy as np

from . import _native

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


def native(solid):
    """This solid for the compiled part, with a tree over its triangles."""
    mesh = solid.to_mesh()
    return _native.Solid(np.array(mesh.vert_properties, dtype=np.float64, order="C")[:, :3].copy(), np.array(mesh.tri_verts, dtype=np.uint32, order="C"))


def hits(piece, other, ways, most, off=HOME):
    """[bool] for each way: is more than `most` mm of the other one in the way of this piece? Both are `native`, and it counts however little of the piece that is."""
    frames = np.array([frame(way) for way in ways])
    boxes = np.array([one.ends(frames.copy()) for one in (piece, other)])  # [which, way, low or high, side]
    rows = np.array([(0, 1, 1, k) for k in range(len(ways))], dtype=np.int64)
    low, high = (np.ascontiguousarray(boxes[:, :, n].transpose(1, 0, 2)) for n in (0, 1))
    return [bool(hit) for hit in _native.blocked([piece, other], rows, frames, low, high, np.full((2, 2), float(most)), np.ones(2), tuple(map(float, off)), (0.0, FIRST, FINER, float(ENOUGH)))]


class Shadows:
    """These closed solids, each where it stands in the finished thing, and the ways that any of them may go."""

    def __init__(self, solids, ways):
        self.solids, self.shapes, self.cut = list(solids), [native(solid) for solid in solids], {}
        hulls = [np.asarray(solid.hull().to_mesh().vert_properties, dtype=float)[:, :3] for solid in solids]
        self.volumes = np.array([solid.volume() for solid in solids])
        thick = 2 * self.volumes / np.maximum([solid.surface_area() for solid in solids], 1e-9)
        self.most = np.clip(SHARE * np.minimum(thick[:, None], thick), 1e-3, GIVES)  # [piece, other], mm
        self.ways, self.frames = np.asarray(ways), np.array([frame(way) for way in ways])
        there = np.einsum("kab,nb->kna", self.frames, np.concatenate(hulls))
        starts = np.cumsum([0] + [len(hull) for hull in hulls[:-1]])
        # The box round each piece as seen along each way: [way, piece, across and across and along].
        self.low, self.high = np.minimum.reduceat(there, starts, axis=1), np.maximum.reduceat(there, starts, axis=1)

    def _without(self, other, piece):
        """The number under which the shape of the other one is, without what the piece is drawn into it. Two in one place are told by
        `clashes`, and nothing else is their fault."""
        if (other, piece) not in self.cut:
            self.cut[other, piece] = other
            shared = np.minimum(self.high[0, other], self.high[0, piece]) - np.maximum(self.low[0, other], self.low[0, piece])
            if (shared > 0).all() and (self.solids[other] ^ self.solids[piece]).volume() > 1e-4:
                self.cut[other, piece] = len(self.shapes)
                self.shapes.append(native(self.solids[other] - self.solids[piece]))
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
        rows = [(i, j, self.cut.get((j, i), j), k) for i, j, k in asks]
        out = self._blocked(rows, off)
        # Hardly any two are drawn into each other, so that is asked only when it matters.
        again = [n for n, (i, j, shape, _) in enumerate(rows) if out[n] and self._without(j, i) != shape]
        if again:
            for n, hit in zip(again, self._blocked([(i, j, self._without(j, i), k) for i, j, _, k in (rows[n] for n in again)], off)):
                out[n] = hit
        return out

    def _blocked(self, rows, off):
        if not rows:
            return []
        rules = COVERS, FIRST, FINER, float(ENOUGH)
        return [bool(hit) for hit in _native.blocked(self.shapes, np.array(rows, dtype=np.int64), self.frames, self.low, self.high, self.most, self.volumes, tuple(map(float, off)), rules)]
