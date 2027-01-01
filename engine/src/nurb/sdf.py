"""Shapes written as distance fields: blended blobs, sculpted surfaces, stone and bark.

A field is a function of a point that is negative inside the shape and positive outside.
That makes the things a B-rep struggles with one line each: two bodies melting into one
another (`union(..., blend=4)`), a surface pushed in and out by noise (`displace`), a
body twisted or warped as a whole. Every expression is still a closed shape, so nothing
can fail to build the way a fillet or a chamfer does.

What a field gives up is exactness. It is meshed into triangles `detail` mm apart and
becomes a `Mesh`, so it has no faces to select and no edges to chamfer. The way to keep
both is to build the exact parts (the hole a bolt goes through, the pocket a magnet sits
in, the face that sits on the bed) as a solid and join the organic body to it as meshes.

The fields are numpy functions of whole grids of points, never of one point at a time:
a field is evaluated tens of millions of times, and Python per point costs a minute
where numpy costs a second. The mesher is marching tetrahedra on that grid, which always
closes, and manifold then checks it and merges the flat triangles.
"""

import math

import numpy as np

from .meshpart import Mesh
from .registry import reject
from .sdf_mesh import triangulate

__all__ = [
    "Field", "field", "sphere", "box", "cylinder", "capsule", "torus", "ellipsoid", "tube", "gyroid",
    "union", "subtract", "intersect", "noise", "cells", "cracks", "ripples",
]

# The finest grid the mesher takes. Finer than this the triangles are smaller than any
# nozzle draws and a hand-sized part is a hundred million points.
FINEST = 0.1

class Field:
    """A shape as a distance field: negative inside, positive outside, in mm.

    Combine with `|` (union), `-` (subtract) and `&` (intersect), or with `union`,
    `subtract` and `intersect` for a rounded blend. Turn into a printable `Mesh` with
    `.mesh()`.
    """

    def __init__(self, fn, bounds=None):
        self.fn = fn
        self._texture = None
        # (low, high) corners as float arrays, or None for a field with no end.
        self.bounds = None if bounds is None else (np.asarray(bounds[0], float), np.asarray(bounds[1], float))

    def __call__(self, x, y, z):
        return self.fn(x, y, z)

    # --- combining -----------------------------------------------------------------

    def __or__(self, other):
        return union(self, other)

    def __sub__(self, other):
        return subtract(self, other)

    def __and__(self, other):
        return intersect(self, other)

    def union(self, other, blend=0.0):
        return union(self, other, blend=blend)

    def subtract(self, other, blend=0.0):
        return subtract(self, other, blend=blend)

    def intersect(self, other, blend=0.0):
        return intersect(self, other, blend=blend)

    # --- placing -------------------------------------------------------------------

    def move(self, x=0.0, y=0.0, z=0.0):
        """Moved by (x, y, z) mm."""
        fn, d = self.fn, np.array([x, y, z], float)
        bounds = None if self.bounds is None else (self.bounds[0] + d, self.bounds[1] + d)
        return Field(lambda px, py, pz: fn(px - d[0], py - d[1], pz - d[2]), bounds)

    def rotate(self, x=0.0, y=0.0, z=0.0):
        """Turned about the X axis, then Y, then Z, by degrees, about the origin."""
        m = _rotation(x, y, z)
        inverse, fn = m.T, self.fn

        def turned(px, py, pz):
            return fn(*(inverse[i, 0] * px + inverse[i, 1] * py + inverse[i, 2] * pz for i in range(3)))

        return Field(turned, _turned_bounds(self.bounds, m))

    def scale(self, factor):
        """Scaled about the origin by one factor, so distances stay distances."""
        if factor <= 0:
            raise ValueError("scale() needs a positive factor")
        fn = self.fn
        bounds = None if self.bounds is None else (self.bounds[0] * factor, self.bounds[1] * factor)
        return Field(lambda px, py, pz: fn(px / factor, py / factor, pz / factor) * factor, bounds)

    def mirror_x(self):
        """Made symmetric across the YZ plane: the +X half reflected onto -X."""
        fn = self.fn
        bounds = None
        if self.bounds is not None:
            reach = np.maximum(np.abs(self.bounds[0][0]), np.abs(self.bounds[1][0]))
            bounds = ([-reach, *self.bounds[0][1:]], [reach, *self.bounds[1][1:]])
        return Field(lambda px, py, pz: fn(np.abs(px), py, pz), bounds)

    # --- shaping -------------------------------------------------------------------

    def grow(self, amount):
        """Every surface moved `amount` mm outward, or inward when it is negative."""
        fn = self.fn
        return Field(lambda px, py, pz: fn(px, py, pz) - amount, _grown(self.bounds, max(amount, 0.0)))

    def hollow(self, wall):
        """Only a skin `wall` mm thick, inside the old surface, like a vase or a shell.

        It is closed all round: cut the mouth after meshing, with a solid, so its rim is
        a crisp flat (`pot.mesh() - Pos(0, 0, rim) * Box(...)`). Exact for spheres, boxes
        and the like; after a blend, a warp or a displacement the wall is near `wall`,
        so measure the mesh when the number matters.
        """
        fn = self.fn

        def shell(px, py, pz):
            d = fn(px, py, pz)
            return np.maximum(d, -(d + wall))

        return Field(shell, self.bounds)

    def displace(self, pattern, depth):
        """The surface pushed out by `pattern` times `depth` mm, or in where it is negative.

        `pattern` is `noise`, `cells`, `cracks`, `ripples` or any field roughly between -1
        and 1. A later hollow, offset or blend needs the distance on both sides
        of the displaced surface, even where displacement cannot change its sign.
        """
        if depth == 0:
            return self
        fn = self.fn

        def displaced(px, py, pz):
            return fn(px, py, pz) - depth * np.clip(pattern(px, py, pz), -1.0, 1.0)

        # Only the final stack of displacements can be confined to the
        # surface. Later blends, hollows and offsets still use the full fn.
        result = Field(displaced, _grown(self.bounds, abs(depth)))
        base, layers = self._texture or (fn, ())
        result._texture = base, (*layers, (pattern, depth))
        return result

    def warp(self, size, amount, seed=0):
        """The whole shape bent about by smooth noise `size` mm across, up to `amount` mm.

        For a hand-made look: a pot that is not quite round, a branch that wanders.
        """
        if amount == 0:
            return self
        fn = self.fn
        fields = [noise(size, octaves=1, seed=seed + k) for k in (11, 23, 37)]

        def warped(px, py, pz):
            return fn(px + amount * fields[0](px, py, pz), py + amount * fields[1](px, py, pz), pz + amount * fields[2](px, py, pz))

        return Field(warped, _grown(self.bounds, abs(amount)))

    def twist(self, degrees_per_mm):
        """Twisted about the Z axis, turning `degrees_per_mm` for every mm up."""
        fn, rate = self.fn, math.radians(degrees_per_mm)
        def twisted(px, py, pz):
            a = -rate * pz
            c, s = np.cos(a), np.sin(a)
            return fn(c * px - s * py, s * px + c * py, pz)

        return Field(twisted, _round_bounds(self.bounds))

    def repeat_around(self, count):
        """`count` copies turned evenly about the Z axis: petals, ribs, the arms of a star.

        Shape the copy that sits on the +X axis; it is repeated into each sector.
        """
        if count < 1:
            raise ValueError("repeat_around() needs a count of 1 or more")
        # A petal can extend into adjacent sectors. Folding the angle clips
        # those tips, so sample the complete union of rotated copies.
        return union(*(self.rotate(z=360 * i / count) for i in range(count)))

    # --- meshing -------------------------------------------------------------------

    def mesh(self, detail=0.4):
        """The shape as a printable `Mesh`, its triangles about `detail` mm apart.

        0.4 is a nozzle width, fine enough for any texture that prints. A draft build
        meshes at twice the `detail`.
        """
        from .grip import DRAFT

        if self.bounds is None:
            reject("this field has no end (a gyroid or a pattern on its own): intersect it with a shape to fill, like gyroid(8) & sphere(30)")
        if detail < FINEST:
            reject(f"a detail of {detail:g}mm is finer than anything prints: use {FINEST:g}mm or more")
        if DRAFT.get():
            detail *= 2
        out = Mesh(triangulate(self.fn, self.bounds, detail, self._texture))
        out.sculpted = True
        return out

    def __repr__(self):
        if self.bounds is None:
            return "<Field without end>"
        size = self.bounds[1] - self.bounds[0]
        return f"<Field within {size[0]:.1f} x {size[1]:.1f} x {size[2]:.1f} mm>"


# --- shapes, each centred on the origin ------------------------------------------------


def field(fn, bounds):
    """Your own field: `fn(x, y, z)` takes numpy arrays of mm and returns an array,
    negative inside. `bounds` is ((x0, y0, z0), (x1, y1, z1)), a box the shape fits in."""
    return Field(fn, bounds)


def sphere(radius):
    """A ball `radius` mm, centred on the origin."""
    return Field(lambda x, y, z: np.sqrt(x * x + y * y + z * z) - radius, _box_bounds(radius, radius, radius))


def box(x, y, z, radius=0.0):
    """A box x by y by z mm centred on the origin, its edges rounded by `radius`."""
    h = np.array([x, y, z], float) / 2 - radius
    if np.any(h < 0):
        raise ValueError(f"box() rounds its edges by at most half its smallest side, {min(x, y, z) / 2:g}mm")

    def fn(px, py, pz):
        qx, qy, qz = np.abs(px) - h[0], np.abs(py) - h[1], np.abs(pz) - h[2]
        outside = np.sqrt(np.maximum(qx, 0) ** 2 + np.maximum(qy, 0) ** 2 + np.maximum(qz, 0) ** 2)
        return outside + np.minimum(np.maximum(qx, np.maximum(qy, qz)), 0) - radius

    return Field(fn, _box_bounds(x / 2, y / 2, z / 2))


def cylinder(radius, height, round=0.0):
    """A cylinder standing on the Z axis, `height` tall and centred on the origin, its
    two rims rounded by `round` mm."""
    if round > min(radius, height / 2):
        raise ValueError("cylinder() rounds its rims by at most its radius and half its height")

    def fn(px, py, pz):
        dx, dz = np.hypot(px, py) - radius + round, np.abs(pz) - height / 2 + round
        return np.minimum(np.maximum(dx, dz), 0) + np.hypot(np.maximum(dx, 0), np.maximum(dz, 0)) - round

    return Field(fn, _box_bounds(radius, radius, height / 2))


def capsule(start, end, radius):
    """A rod with round ends from point `start` to point `end`, `radius` mm thick."""
    return tube([start, end], radius)


def torus(radius, thickness):
    """A ring in the XY plane: `radius` to the middle of the tube, the tube `thickness` mm
    across."""
    r = thickness / 2
    return Field(lambda x, y, z: np.hypot(np.hypot(x, y) - radius, z) - r, _box_bounds(radius + r, radius + r, r))


def ellipsoid(x, y, z):
    """An egg shape with half-widths x, y and z mm, centred on the origin."""
    a = np.array([x, y, z], float)

    def fn(px, py, pz):
        k0 = np.sqrt((px / a[0]) ** 2 + (py / a[1]) ** 2 + (pz / a[2]) ** 2)
        k1 = np.sqrt((px / a[0] ** 2) ** 2 + (py / a[1] ** 2) ** 2 + (pz / a[2] ** 2) ** 2)
        return k0 * (k0 - 1) / np.maximum(k1, 1e-12)

    return Field(fn, _box_bounds(x, y, z))


def tube(points, radius):
    """A smooth rod through `points`, like a tentacle, a handle or a branch.

    `radius` is one number, or one per point for a rod that tapers or swells between them.
    Each joint is round, so the rod bends without a seam.
    """
    p = np.asarray(points, float)
    if p.ndim != 2 or p.shape[1] != 3 or len(p) < 2:
        raise ValueError("tube() needs two or more (x, y, z) points")
    r = np.broadcast_to(np.asarray(radius, float), (len(p),))
    if np.any(r <= 0):
        raise ValueError("tube() needs a positive radius")

    def fn(px, py, pz):
        best = None
        for k in range(len(p) - 1):
            a, b = p[k], p[k + 1]
            ab = b - a
            length2 = max(float(ab @ ab), 1e-12)
            t = np.clip(((px - a[0]) * ab[0] + (py - a[1]) * ab[1] + (pz - a[2]) * ab[2]) / length2, 0, 1)
            d = np.sqrt((px - a[0] - t * ab[0]) ** 2 + (py - a[1] - t * ab[1]) ** 2 + (pz - a[2] - t * ab[2]) ** 2)
            d = d - (r[k] + (r[k + 1] - r[k]) * t)
            best = d if best is None else np.minimum(best, d)
        return best

    reach = r.max()
    return Field(fn, (p.min(axis=0) - reach, p.max(axis=0) + reach))


def gyroid(cell, thickness):
    """A gyroid lattice, cells `cell` mm across and walls about `thickness` mm thick.

    It has no end: intersect it with a shape to fill, `gyroid(10, 1.2) & sphere(30)`.
    """
    k = 2 * math.pi / cell

    def fn(x, y, z):
        sx, cx = np.sin(k * x), np.cos(k * x)
        sy, cy = np.sin(k * y), np.cos(k * y)
        sz, cz = np.sin(k * z), np.cos(k * z)
        g = sx * cy + sy * cz + sz * cx
        # Over its own slope, which is a distance in mm near the surface. The slope varies
        # threefold across a gyroid, so dividing by one average makes walls pinch thin in
        # some places and swell in others, and a blend against it round unevenly.
        slope = k * np.sqrt((cx * cy - sz * sx) ** 2 + (cy * cz - sx * sy) ** 2 + (cz * cx - sy * sz) ** 2)
        return np.abs(g) / np.maximum(slope, 0.3 * k) - thickness / 2

    return Field(fn, None)


# --- combining, with an optional rounded blend --------------------------------------------


def union(*fields, blend=0.0):
    """Every field joined into one. `blend` mm rounds and fills where they meet."""
    out = fields[0]
    for other in fields[1:]:
        out = _pair(out, other, blend, "union")
    return out


def subtract(base, *cuts, blend=0.0):
    """`base` with every cut taken away. `blend` mm rounds the edge of the cut."""
    out = base
    for cut in cuts:
        out = _pair(out, cut, blend, "subtract")
    return out


def intersect(*fields, blend=0.0):
    """Only what every field shares. `blend` mm rounds the edges where they cross."""
    out = fields[0]
    for other in fields[1:]:
        out = _pair(out, other, blend, "intersect")
    return out


def _pair(a, b, k, how):
    fa, fb = a.fn, b.fn
    if how == "union":
        bounds = _bounds_union(a.bounds, b.bounds)
    elif how == "subtract":
        bounds = a.bounds
    else:
        bounds = _bounds_intersection(a.bounds, b.bounds)
    if k > 0:
        bounds = _grown(bounds, k / 4) if how == "union" else bounds

    if how == "union":
        if k <= 0:
            return Field(lambda x, y, z: np.minimum(fa(x, y, z), fb(x, y, z)), bounds)

        def fn(x, y, z):
            da, db = fa(x, y, z), fb(x, y, z)
            h = np.clip(0.5 + 0.5 * (db - da) / k, 0, 1)
            return db + (da - db) * h - k * h * (1 - h)

    elif how == "subtract":
        if k <= 0:
            return Field(lambda x, y, z: np.maximum(fa(x, y, z), -fb(x, y, z)), bounds)

        def fn(x, y, z):
            da, db = fa(x, y, z), fb(x, y, z)
            h = np.clip(0.5 - 0.5 * (db + da) / k, 0, 1)
            return da + (-db - da) * h + k * h * (1 - h)

    else:
        if k <= 0:
            return Field(lambda x, y, z: np.maximum(fa(x, y, z), fb(x, y, z)), bounds)

        def fn(x, y, z):
            da, db = fa(x, y, z), fb(x, y, z)
            h = np.clip(0.5 - 0.5 * (db - da) / k, 0, 1)
            return db + (da - db) * h + k * h * (1 - h)

    return Field(fn, bounds)


# --- patterns for displace: endless, roughly -1 to 1 --------------------------------------


def _whole(seed):
    if isinstance(seed, float) and seed.is_integer():
        seed = int(seed)
    if not isinstance(seed, (int, np.integer)):
        raise ValueError(f"seed is a whole number, and another one gives another pattern. It got {seed!r}")
    return int(seed)


def _directions(seed, count=6):
    rng = np.random.default_rng(seed)
    v = rng.normal(size=(count, 3))
    return v / np.linalg.norm(v, axis=1, keepdims=True), rng.uniform(0, 2 * math.pi, count)


def noise(size, octaves=3, seed=0):
    """Smooth lumpy noise with bumps about `size` mm across, between -1 and 1.

    Each octave adds bumps half the size at half the height. For `displace` and `warp`.
    """
    seed = _whole(seed)
    if seed < 0:
        raise ValueError(f"noise() needs a seed from 0 up, not {seed}")
    layers = []
    for o in range(octaves):
        dirs, phases = _directions(seed * 101 + o)
        layers.append((2 * math.pi * (2**o) / size, dirs, phases, 0.5**o))
    total = sum(w for *_, w in layers)

    def fn(x, y, z):
        out = 0.0
        for k, dirs, phases, w in layers:
            for d, ph in zip(dirs, phases):
                out = out + w * np.cos(k * (d[0] * x + d[1] * y + d[2] * z) + ph)
        # Six waves can line up to 2.5 times one; tanh keeps the sum inside -1 to 1 smoothly,
        # so `warp` and `displace` never move a surface further than they were told.
        return np.tanh(out / (total * 1.7))

    return Field(fn, None)


def _hash(ix, iy, iz, seed, salt=0):
    """A repeatable random number in [0, 1) for each integer cell."""
    h = (ix * 73856093) ^ (iy * 19349663) ^ (iz * 83492791) ^ (seed * 2654435761 + salt * 97531)
    h = (h ^ (h >> 13)) * 1274126177
    return ((h ^ (h >> 16)) & 0xFFFFFF) / float(0x1000000)


def _voronoi(x, y, z, size, seed):
    """Distance to the nearest and second-nearest cell point, and the nearest cell's id."""
    px, py, pz = x / size, y / size, z / size
    bx, by, bz = np.floor(px).astype(np.int64), np.floor(py).astype(np.int64), np.floor(pz).astype(np.int64)
    f1 = np.full(px.shape, np.inf)
    f2 = np.full(px.shape, np.inf)
    owner = np.zeros(px.shape)
    for ox in (-1, 0, 1):
        for oy in (-1, 0, 1):
            for oz in (-1, 0, 1):
                cx, cy, cz = bx + ox, by + oy, bz + oz
                jx = cx + 0.15 + 0.7 * _hash(cx, cy, cz, seed, 1)
                jy = cy + 0.15 + 0.7 * _hash(cx, cy, cz, seed, 2)
                jz = cz + 0.15 + 0.7 * _hash(cx, cy, cz, seed, 3)
                d = np.sqrt((px - jx) ** 2 + (py - jy) ** 2 + (pz - jz) ** 2)
                closer = d < f1
                f2 = np.where(closer, f1, np.minimum(f2, d))
                owner = np.where(closer, _hash(cx, cy, cz, seed, 4), owner)
                f1 = np.where(closer, d, f1)
    return f1 * size, f2 * size, owner


def _smooth(t):
    """0 to 1 with no kink at either end, so a pattern built on it has no sharp folds."""
    t = np.clip(t, 0.0, 1.0)
    return t * t * (3 - 2 * t)


def cells(size, seed=0):
    """Plates about `size` mm across, each raised to its own height between -1 and 1 and
    sloping down to 0 at its seams: stones, scales, cobbles.

    The slope matters: plates that met at different heights would leave a cliff at
    every seam, and a cliff meshes as a staircase."""
    seed = _whole(seed)

    def fn(x, y, z):
        f1, f2, owner = _voronoi(x, y, z, size, seed)
        return (owner * 2 - 1) * _smooth((f2 - f1) / (0.3 * size))

    return Field(fn, None)


def cracks(size, width=1.0, seed=0):
    """A net of rounded grooves between cells about `size` mm across, `width` mm wide at
    the top: -1 at the bottom of a crack, 0 away from them. Use a positive depth."""
    seed = _whole(seed)

    def fn(x, y, z):
        f1, f2, _ = _voronoi(x, y, z, size, seed)
        return _smooth((f2 - f1) / width) - 1

    return Field(fn, None)


def ripples(spacing, axis="z"):
    """Even waves `spacing` mm apart along `axis`, between -1 and 1: rings up a vase,
    the grain of a shell."""
    k = 2 * math.pi / spacing
    i = "xyz".index(axis)
    return Field(lambda x, y, z: np.sin(k * (x, y, z)[i]), None)


# --- bounds ---------------------------------------------------------------------------


def _box_bounds(hx, hy, hz):
    return (np.array([-hx, -hy, -hz], float), np.array([hx, hy, hz], float))


def _grown(bounds, amount):
    if bounds is None:
        return None
    return (bounds[0] - amount, bounds[1] + amount)


def _bounds_union(a, b):
    if a is None or b is None:
        return None
    return (np.minimum(a[0], b[0]), np.maximum(a[1], b[1]))


def _bounds_intersection(a, b):
    if a is None:
        return b
    if b is None:
        return a
    return (np.maximum(a[0], b[0]), np.minimum(a[1], b[1]))


def _round_bounds(bounds):
    """What a shape can reach turned any amount about Z."""
    if bounds is None:
        return None
    r = _radius(bounds)
    return (np.array([-r, -r, bounds[0][2]]), np.array([r, r, bounds[1][2]]))


def _radius(bounds):
    """The farthest the shape reaches from the Z axis."""
    lo, hi = bounds
    return float(np.hypot(max(abs(lo[0]), abs(hi[0])), max(abs(lo[1]), abs(hi[1]))))


def _rotation(x, y, z):
    ax, ay, az = (math.radians(v) for v in (x, y, z))
    rx = np.array([[1, 0, 0], [0, math.cos(ax), -math.sin(ax)], [0, math.sin(ax), math.cos(ax)]])
    ry = np.array([[math.cos(ay), 0, math.sin(ay)], [0, 1, 0], [-math.sin(ay), 0, math.cos(ay)]])
    rz = np.array([[math.cos(az), -math.sin(az), 0], [math.sin(az), math.cos(az), 0], [0, 0, 1]])
    return rz @ ry @ rx


def _turned_bounds(bounds, m):
    if bounds is None:
        return None
    lo, hi = bounds
    corners = np.array([[(lo, hi)[i][0], (lo, hi)[j][1], (lo, hi)[k][2]] for i in (0, 1) for j in (0, 1) for k in (0, 1)])
    turned = corners @ m.T
    return (turned.min(axis=0), turned.max(axis=0))
