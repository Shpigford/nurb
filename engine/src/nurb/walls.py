"""The thinnest wall of a solid, found on its triangles and measured on its exact faces.

A wall is as thick as the largest ball that fits in it where a probe stands on its skin. The ball that touches the skin at
p, where d points straight in, and some other point q of it has the diameter |q - p|² / ((q - p) · d). So the wall at p is the least
of that over the whole skin, and for one flat triangle the least has a formula. Only skin nearer than the limit can matter,
so a probe looks at the handful of triangles within a wall's thickness of it and never at the rest of the part.

On flat faces the triangles are the solid. On curved ones they lie off it by what the kernel measured, so what they say
there, less that much, is a bound: no wall at that probe is thinner. The probes are then measured on the exact faces, the
thinnest bound first, until no bound left is under what was found.
"""

import copy
import itertools
import math

import numpy as np

from . import builder

EXIT = 0.3  # the cosine between the way in and the normal where a wall ends; anything flatter is the side of a hollow
CURVED = 0.15  # how much of that cosine a facet may be out by, against the curve it stands for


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


class Skin:
    """The triangles of a shape where it stands, each with the face it is of."""

    def __init__(self, shape):
        held = builder._facets.get((shape.wrapped.TShape(), shape.wrapped.Orientation(), builder.COARSE, 0.1)) or _rough(shape)
        at = shape.location.wrapped
        points = held.points if at.IsIdentity() else builder._moved(held.points, at)
        self.faces = shape.faces()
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


def _near(skin, centers, radius):
    """(probe, triangle) pairs where the triangle could come within `radius` of the center."""
    from scipy.spatial import cKDTree

    low, high = skin.corners.min(axis=1), skin.corners.max(axis=1)
    middle = (low + high) / 2
    reach = np.sqrt(((skin.corners - middle[:, None]) ** 2).sum(axis=2).max(axis=1)) + skin.off + radius
    lists = cKDTree(centers).query_ball_point(middle, reach, return_sorted=False, workers=-1 if len(reach) > 5000 else 1)
    counts = np.fromiter(map(len, lists), np.int64, len(lists))
    triangle = np.repeat(np.arange(len(lists)), counts)
    probe = np.fromiter(itertools.chain.from_iterable(lists), np.int64, counts.sum())
    grown = (radius + skin.off)[triangle, None]
    near = ((centers[probe] > low[triangle] - grown) & (centers[probe] < high[triangle] + grown)).all(axis=1)
    return probe[near], triangle[near]


def _dot(a, b):
    return np.einsum("ij,ij->i", a, b)


def _touching(corners, normals, point, inward):
    """For each row, the least diameter of a ball that touches the skin at `point` and the triangle, and where."""
    a = corners - point[:, None]
    cos, high = _dot(normals, inward), _dot(normals, a[:, 0])
    with np.errstate(divide="ignore", invalid="ignore"):
        r = high / (1 + cos)
        best, at = 2 * r, r[:, None] * (inward + normals)  # where it touches the triangle's own plane
        outside = ~(r > 0)
        for i in range(3):
            outside |= _dot(np.cross(a[:, (i + 1) % 3] - a[:, i], at - a[:, i]), normals) < 0
        best[outside] = np.inf
        # Otherwise it touches an edge, where the diameter along a + t·e has one lowest point ahead of the probe.
        rows = np.flatnonzero(outside)
        for i in range(3):
            start, way, d = a[rows, i], a[rows, (i + 1) % 3] - a[rows, i], inward[rows]
            long, ahead, climb = _dot(way, way), _dot(start, d), _dot(way, d)
            k = (2 * _dot(start, way) * ahead - climb * _dot(start, start)) / long
            t = np.clip(np.nan_to_num(-k / (np.sqrt(np.maximum(ahead * ahead - climb * k, 0)) + ahead)), 0, 1)
            spot = start + t[:, None] * way
            deep = _dot(spot, d)
            size = np.where(deep > 1e-12, _dot(spot, spot) / deep, np.inf)
            less = size < best[rows]
            best[rows[less]], at[rows[less]] = size[less], spot[less]
    return best, at


def bounds(skin, points, inward, limit):
    """For each probe, what no wall there is thinner than by a ball and straight through, each inf where none is under `limit`."""
    ball, straight = np.full((2, len(points)), np.inf)
    if not len(points) or not len(skin.corners):
        return ball, straight
    probe, triangle = _near(skin, points + inward * limit / 2, limit / 2)
    p, d, n, off = points[probe], inward[probe], skin.normals[triangle], skin.off[triangle]
    cos = _dot(n, d)
    with np.errstate(divide="ignore", invalid="ignore"):
        plane = 2 * _dot(n, skin.corners[triangle, 0] - p) / (1 + cos)
    keep = (cos > np.where(off > 0, -CURVED, 1e-9)) & (plane - 2 * off < limit) & (plane + 2 * off > 0)
    probe, triangle, p, d, off, cos = (x[keep] for x in (probe, triangle, p, d, off, cos))
    size, at = _touching(skin.corners[triangle], skin.normals[triangle], p, d)
    far = np.maximum(_dot(at, at), 1e-300)
    facing = 2 * _dot(at, d) ** 2 / far - 1
    size = np.where(facing > EXIT - np.where(off > 0, CURVED, 1e-6), size - 1.6 * off, np.inf)
    # Where the nearest skin is the side of a hollow, the wall is measured straight through.
    a = skin.corners[triangle] - p[:, None]
    with np.errstate(divide="ignore", invalid="ignore"):
        across = np.where(cos > 1e-9, _dot(skin.normals[triangle], a[:, 0]) / cos, 0)
    hit = (cos > EXIT - np.where(off > 0, CURVED, 1e-6)) & (across > 0) & (across < limit + 4 * off)
    for i in range(3):
        way = a[:, (i + 1) % 3] - a[:, i]
        side = _dot(np.cross(way, across[:, None] * d - a[:, i]), skin.normals[triangle])
        hit &= side > -(4 * off + 1e-7) * np.sqrt(_dot(way, way))
    np.minimum.at(ball, probe, size)
    np.minimum.at(straight, probe, np.where(hit, across - 4 * off, np.inf))
    return np.where(ball < limit, ball, np.inf), np.where(straight < limit, straight, np.inf)


AROUND = 24  # probes round a full turn: 15 degrees apart, the thinnest place beside a 4 mm hole is known to 0.02 mm


def probes(faces):
    """Points across the faces, and the way in from each.

    They stay off a face's edges, because near a sharp one every section is short: the middle and four more. A hole or a
    post has no edge on its way round and may come near another wall anywhere on it, so there they go all the way round.
    With five, whether a hole 0.4 mm from the side of a part was found depended on how the hole was turned."""
    from nanocct.BRepGProp import BRepGProp_Face
    from nanocct.BRepTools import BRepTools
    from nanocct.BRepTopAdaptor import BRepTopAdaptor_FClass2d
    from nanocct.ElSLib import ElSLib
    from nanocct.GeomAbs import GeomAbs_Cone, GeomAbs_Cylinder, GeomAbs_Plane, GeomAbs_Sphere, GeomAbs_Torus
    from nanocct.BRepAdaptor import BRepAdaptor_Surface
    from nanocct.TopAbs import TopAbs_State
    from nanocct.gp import gp_Pnt, gp_Pnt2d, gp_Vec

    from .checks import _mass

    ROUND = (GeomAbs_Cylinder, GeomAbs_Cone, GeomAbs_Sphere, GeomAbs_Torus)
    points, inward = [], []
    point, normal = gp_Pnt(), gp_Vec()
    thirds = (1 / 3, 2 / 3)
    for face in faces:
        left, right, bottom, top = BRepTools.UVBounds_s(face.wrapped)
        surface = BRepAdaptor_Surface(face.wrapped, False)
        spots = [(left + u * (right - left), bottom + v * (top - bottom)) for u in thirds for v in thirds]
        if surface.GetType() == GeomAbs_Plane:
            area, center = _mass(face)
            middle = ElSLib.Parameters_s(surface.Plane(), center)
            spots = [middle] if area <= 25 else [middle, *spots]
        else:
            spots = [((left + right) / 2, (bottom + top) / 2), *spots]
            if surface.GetType() in ROUND and right - left > 2 * math.pi - 1e-6:
                spots += [(left + 2 * math.pi * i / AROUND, bottom + v * (top - bottom)) for i in range(AROUND) for v in thirds]
        inside, way = BRepTopAdaptor_FClass2d(face.wrapped, 1e-6), BRepGProp_Face(face.wrapped)
        for u, v in spots:
            # The center of a ring, or a grid point in its hole, is not on the face.
            if inside.Perform(gp_Pnt2d(u, v)) == TopAbs_State.TopAbs_OUT:
                continue
            way.Normal(u, v, point, normal)
            size = normal.Magnitude()
            if size > 1e-10:  # a cone's tip has none
                points.append((point.X(), point.Y(), point.Z()))
                inward.append((-normal.X() / size, -normal.Y() / size, -normal.Z() / size))
    return np.array(points).reshape(-1, 3), np.array(inward).reshape(-1, 3)


def _around(skin, low, high):
    """The faces near a box, as a shape of their own, or None."""
    from build123d import Compound

    near = ((skin.low < high + 1e-3) & (skin.high > low - 1e-3)).all(axis=1)
    return Compound([skin.faces[i] for i in np.flatnonzero(near)]) if near.any() else None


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


def _ball(shape, point, inward, size):
    """The diameter of the largest ball in the exact faces that touches the skin at `point`, from `size` down, and the
    cosine between the way in and where it touches. None when it touches nothing else.

    The kernel says what is nearest to its center. Where that is nearer than the skin, the ball shrinks to the one that touches it there."""
    from nanocct.BRepBuilderAPI import BRepBuilderAPI_MakeVertex
    from nanocct.BRepExtrema import BRepExtrema_DistShapeShape
    from nanocct.gp import gp_Pnt

    distance = BRepExtrema_DistShapeShape()
    distance.LoadS1(shape.wrapped)
    r, touch = size / 2, None
    while True:
        distance.LoadS2(BRepBuilderAPI_MakeVertex(gp_Pnt(*(point + inward * r))).Vertex())
        distance.Perform()
        if distance.Value() >= r - 1e-5:
            break
        q = distance.PointOnShape1(1)
        way = np.array((q.X(), q.Y(), q.Z())) - point
        far, deep = way @ way, way @ inward
        if far < 1e-12 or deep <= 1e-9:
            return 2 * r, -1.0  # held by the curve of the skin it stands on
        touch = far
        if far / (2 * deep) >= r - 1e-6:
            break
        r = far / (2 * deep)
    return touch and (2 * r, touch / (2 * r * r) - 1)


def measure(skin, point, inward, straight, limit, floor):
    """How thick the wall is at a probe on the exact faces, or None when it isn't between `floor` and `limit`."""
    ends = np.stack([point, point + inward * limit])
    near = _around(skin, ends.min(axis=0) - limit / 2, ends.max(axis=0) + limit / 2)
    if near is None:
        return None
    ball = _ball(near, point, inward, limit)
    if ball is None:
        return None
    size, facing = ball
    if facing > EXIT and size > floor:
        return size
    if straight >= limit:
        return None
    # The ball is held by the side of a hollow or by the skin it stands on, so the wall is measured straight through.
    return min((far for far, cos in through(near, point, inward, limit) if cos > EXIT and far > floor), default=None)


def thinnest(shape, points, inward, limit, floor):
    """The thinnest wall under `limit` and the probe it is at, or None."""
    if not len(points):
        return None
    skin = Skin(shape)
    ball, straight = bounds(skin, points, inward, limit)
    least = np.minimum(ball, straight)
    found = None
    # Equal walls, like a grid's, are measured once: the first probe of them is the one that is told.
    for i in np.argsort(np.floor(least * 1e6), kind="stable"):
        if least[i] >= limit - 1e-6:
            break
        size = measure(skin, points[i], inward[i], straight[i], limit, floor)
        if size is not None and size < limit:
            limit, found = size, (float(size), tuple(points[i].tolist()))
    return found
