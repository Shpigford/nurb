"""A solid by the triangles of its skin, for questions about thousands of places at once.

The kernel answers about one place at a time and goes through every face for it. Here all places and all triangles are numbers in
a few arrays. On flat faces the triangles are the solid, and on curved ones each says how far off its face it may lie, so whoever
asks knows where that could change the answer and asks the kernel about those places alone.
"""

import copy

import numpy as np
from nanocct.TopLoc import TopLoc_Location

from . import builder

SLANT = np.array([0.5377, 0.3172, 0.7813])  # along no edge and no face that somebody would draw


def dot(a, b):
    return np.einsum("ij,ij->i", a, b)


def _rough(shape):
    """Triangles for a shape the page has not drawn, like one with its magnets in. Nobody sees them and the walls are
    measured on the exact faces, so they may be fewer."""
    from build123d import Location
    from nanocct.BRepTools import BRepTools

    still = copy.copy(shape)
    still.location = Location()
    held = builder._facet(still, builder.COARSE, 0.25)
    BRepTools.Clean_s(still.wrapped)  # or whoever asks the same faces for finer ones gets these
    return held


def _from_middle(triangles):
    """How far flat triangles are from the origin: the least of their sides' distances, or nothing when it is in them."""
    a, b = triangles, np.roll(triangles, -1, axis=1)
    way = b - a
    along = np.clip(-(a * way).sum(axis=2) / np.maximum((way**2).sum(axis=2), 1e-300), 0, 1)
    turns = a[:, :, 0] * b[:, :, 1] - a[:, :, 1] * b[:, :, 0]
    inside = (turns > 0).all(axis=1) | (turns < 0).all(axis=1)
    return np.where(inside, 0, np.linalg.norm(a + along[:, :, None] * way, axis=2).min(axis=1))


def through(shape, point, inward, reach):
    """Where a line from just under the skin crosses the exact faces: how far in, and the cosine it leaves at."""
    from build123d import TOLERANCE
    from nanocct.BRepGProp import BRepGProp_Face
    from nanocct.BRepIntCurveSurface import BRepIntCurveSurface_Inter
    from nanocct.Standard import Standard_ConstructionError
    from nanocct.gp import gp_Dir, gp_Lin, gp_Pnt, gp_Vec

    line, out = BRepIntCurveSurface_Inter(), []
    spot, normal = gp_Pnt(), gp_Vec()
    try:
        line.Init(shape.wrapped, gp_Lin(gp_Pnt(*point), gp_Dir(*inward)), TOLERANCE)
        while line.More():
            BRepGProp_Face(line.Face()).Normal(line.U(), line.V(), spot, normal)
            size = normal.Magnitude()
            if 0 < line.W() < reach and size > 1e-10:
                out.append((line.W(), (normal.X() * inward[0] + normal.Y() * inward[1] + normal.Z() * inward[2]) / size))
            line.Next()
    except Standard_ConstructionError:
        return []  # it struck a cone's tip, which has no normal to judge it by
    return out


def of(shape):
    """The skin of a shape, made once per check pass (`checks.shared_spans`)."""
    from .checks import _remembered

    return _remembered(shape, ("skin", shape.wrapped.Orientation()), lambda: Skin(shape))


class Skin:
    """The triangles of a shape where it stands, each with the face it is of."""

    def __init__(self, shape):
        held = builder._facets.get((shape.wrapped.TShape(), shape.wrapped.Orientation(), builder.COARSE, 0.1)) or _rough(shape)
        at = shape.location.wrapped
        points = held.points if at.IsIdentity() else builder._moved(held.points, at)
        self.shape, self.faces, self.lines, self.solids = shape, shape.faces(), None, None
        corners = points[held.faces]
        a, b, c = corners.swapaxes(0, 1)
        normals = np.cross(b - a, c - a)
        size = np.linalg.norm(normals, axis=1)
        real = size > 1e-12
        self.corners, self.normals = corners[real], normals[real] / size[real, None]
        self.face = held.owner[real]
        self.off = held.off[self.face]  # and how far off it each may lie
        self.low, self.high = np.full((len(self.faces), 3), np.inf), np.full((len(self.faces), 3), -np.inf)
        np.minimum.at(self.low, self.face, self.corners.min(axis=1) - self.off[:, None])
        np.maximum.at(self.high, self.face, self.corners.max(axis=1) + self.off[:, None])

    def near(self, low, high):
        """The faces near a box, as a shape of their own, or None."""
        from build123d import Compound

        near = ((self.low < high + 1e-3) & (self.high > low - 1e-3)).all(axis=1)
        return Compound([self.faces[i] for i in np.flatnonzero(near)]) if near.any() else None

    def fills(self, at, low, high, hollow=None):
        """1.0 where the part fills a box that stands at a place, 0.0 where it has nothing there, and None where its skin
        goes into it, so that somebody has to measure. `hollow` leaves out the middle and makes the box a ring: a radius, with
        round sides, or how far a square middle reaches to each side."""
        turn = at.Transformation().Inverted()
        corners = builder._moved(self.corners.reshape(-1, 3), TopLoc_Location(turn)).reshape(-1, 3, 3)
        low, high, hair = np.array(low), np.array(high), self.off + 1e-3
        least, most = corners.min(axis=1), corners.max(axis=1)
        enters = ((least < high - hair[:, None]) & (most > low + hair[:, None])).all(axis=1)
        corners, least, most, hair = corners[enters], least[enters], most[enters], hair[enters]
        middle = (low + high) / 2
        if hollow is None:
            aside = np.zeros(len(corners), dtype=bool)
        elif isinstance(hollow, tuple):
            aside = ((least[:, :2] > -np.array(hollow) - hair[:, None]) & (most[:, :2] < np.array(hollow) + hair[:, None])).all(axis=1)
            middle[:2] = (hollow[0] + high[0]) / 2, 0
        else:
            flat = corners[:, :, :2]
            aside = (np.linalg.norm(flat, axis=2).max(axis=1) < hollow + hair) | (_from_middle(flat) > high[0] - hair)
            middle[:2] = (hollow + high[0]) / 2, 0
        if not aside.all():
            return None
        return float(self.within(builder._moved(middle[None], at))[0])

    def within(self, points):
        """For each point, whether it is in the material or on its skin.

        A line from a point out of the part leaves the material once more than it enters it, when the point is inside."""
        points = np.asarray(points, dtype=float).reshape(-1, 3)
        found = np.zeros(len(points), dtype=bool)
        if self.lines is None:
            self.lines = _Lines(self)
        step = max(1, 20_000_000 // max(1, len(self.corners)))
        for first in range(0, len(points), step):
            some = points[first : first + step]
            inside, on, beside = self.lines.ask(some)
            inside |= on
            # So close to a curve the triangles can't tell.
            near = {i: self._beside_a_curve(some[i]) for i in np.flatnonzero(beside)}
            edges = [i for i, said in near.items() if said is None]
            near.update(zip(edges, self._beside_an_edge(some[edges])))
            inside[list(near)] = list(near.values())
            found[first : first + step] = inside
        return found

    def _beside_a_curve(self, point):
        """The same for one point, by the exact face that is nearest to it, or None beside an edge, where two faces may say
        different things."""
        from build123d.topology import downcast
        from nanocct.BRepBuilderAPI import BRepBuilderAPI_MakeVertex
        from nanocct.BRepExtrema import BRepExtrema_DistShapeShape, BRepExtrema_SupportType
        from nanocct.BRepGProp import BRepGProp_Face
        from nanocct.gp import gp_Pnt, gp_Vec

        room = 2 * self.off.max() + 1e-3
        near = self.near(point - room, point + room)
        distance = BRepExtrema_DistShapeShape(near.wrapped, BRepBuilderAPI_MakeVertex(gp_Pnt(*point.tolist())).Vertex())
        if distance.Value() <= 1e-6:
            return True
        if distance.SupportTypeShape1(1) == BRepExtrema_SupportType.BRepExtrema_IsInFace:
            at, normal = gp_Pnt(), gp_Vec()
            BRepGProp_Face(downcast(distance.SupportOnShape1(1))).Normal(*distance.ParOnFaceS1(1), at, normal)
            if normal.Magnitude() > 1e-10:
                return bool((np.array((at.X(), at.Y(), at.Z())) - point) @ (normal.X(), normal.Y(), normal.Z()) > 0)
        return None

    def _beside_an_edge(self, points):
        """The same for some points, each from a clear spot a short way off: what lies between is crossed or not."""
        if not len(points):
            return []
        room = 4 * self.off.max() + 2e-3
        ways = np.concatenate([np.eye(3), -np.eye(3)]) + SLANT / 5
        ways /= np.linalg.norm(ways, axis=1)[:, None]
        inside, _, beside = (said.reshape(len(points), -1) for said in self.lines.ask((points[:, None] + room * ways).reshape(-1, 3)))
        said = []
        for point, there, close in zip(points, inside, beside):
            if close.all():
                said.append(self.kernel(point))
                continue
            clear = int(np.argmin(close))
            hits = through(self.near(point - room, point + room), point, ways[clear], room)
            said.append(min(hits)[1] > 0 if hits else there[clear])
        return said

    def kernel(self, point):
        """The same, by the whole solid."""
        from nanocct.BRepClass3d import BRepClass3d_SolidClassifier
        from nanocct.TopAbs import TopAbs_IN
        from nanocct.gp import gp_Pnt

        if self.solids is None:
            self.solids = [BRepClass3d_SolidClassifier(s.wrapped) for s in self.shape.solids()]
        for solid in self.solids:
            solid.Perform(gp_Pnt(*point.tolist()), 1e-6)
            if solid.State() == TopAbs_IN or solid.IsOnAFace():
                return True
        return False


def _in_boxes(points, low, high):
    """(point, box) pairs where the point is in the box."""
    x, y, _ = points.T[:, :, None]
    there = low[0] < x
    there &= high[0] > x
    there &= low[1] < y
    there &= high[1] > y
    point, box = np.divmod(np.flatnonzero(there), there.shape[1])
    z = points[point, 2]
    there = (low[2][box] < z) & (high[2][box] > z)
    return point[there], box[there]


class _Lines:
    """The triangles as seen along `SLANT`, where a line from a point is a point again, and their boxes."""

    def __init__(self, skin):
        out = SLANT / np.linalg.norm(SLANT)
        side = np.cross(out, (1, 0, 0))
        side /= np.linalg.norm(side)
        self.turn = np.stack([side, np.cross(out, side), out], axis=1)
        self.corners, self.normals, self.first = skin.corners @ self.turn, skin.normals, skin.corners[:, 0]
        self.low, self.high = self.corners.min(axis=1).T, self.corners.max(axis=1).T
        self.low[2] = -np.inf  # a line starts at its point, and every triangle above it is on its way
        self.flat = skin.off == 0
        self.room = np.where(self.flat, 1e-6, 1.5 * skin.off + 1e-5)
        self.box_low = (skin.corners.min(axis=1) - self.room[:, None]).T
        self.box_high = (skin.corners.max(axis=1) + self.room[:, None]).T

    def ask(self, points):
        """For each point: whether it is inside by the triangles, on a flat face, and too close to a curved one to tell."""
        seen = points @ self.turn
        point, triangle = _in_boxes(seen, self.low, self.high)
        sides, whole, depth = self._over(seen, point, triangle)
        crossed = (sides >= 0).all(axis=0) & (depth > 0)
        leaves = np.bincount(point[crossed], np.sign(whole[crossed]), len(points)) > 0.5

        point, triangle = _in_boxes(points, self.box_low, self.box_high)
        beside = np.abs(dot(self.normals[triangle], points[point] - self.first[triangle])) < self.room[triangle]
        point, triangle = point[beside], triangle[beside]
        flat = self.flat[triangle]
        on, near = np.zeros((2, len(points)), dtype=bool)
        near[point[~flat]] = True
        point, triangle = point[flat], triangle[flat]
        sides, _, _ = self._over(seen, point, triangle)
        on[point[(sides >= -1e-6).all(axis=0)]] = True
        return leaves, on, near

    def _over(self, seen, point, triangle):
        """Where the line from each point meets its triangle: its shares of the three corners, twice the area as seen, and how far on."""
        corners = self.corners[triangle] - seen[point][:, None]
        a, b, c = corners.swapaxes(0, 1)
        sides = np.stack([p[:, 0] * q[:, 1] - p[:, 1] * q[:, 0] for p, q in ((b, c), (c, a), (a, b))])
        whole = sides.sum(axis=0)
        with np.errstate(divide="ignore", invalid="ignore"):
            sides = sides / whole
        return sides, whole, (sides * corners[:, :, 2].T).sum(axis=0)
