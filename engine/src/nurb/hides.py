"""Leather: pieces drawn as they are when the thing is finished, folded, sewn and formed, each with the flat piece it
is cut as.

There is one description of a piece and two ways to look at it. A piece is a flat area with places (a, b) on it, and
`flat` and `solid` say where a place lies on the hide and in the finished thing. The picture is made with one and the
files with the other, and a hole belongs to a place, so the two can't come apart.

Every piece but a flat one is a section swept along a line: a strap's section is its fold, a gusset's is flange, wall
and flange along the edge of a panel, and a formed pocket's is top, wall and rim round what it holds. A section is a
list of straight legs and bends. In a bend the length that stays true lies `NEUTRAL` of the thickness from its inside,
so a bend of `turn` radians takes turn * (inside radius + NEUTRAL * thickness). Where that and every other number here
comes from is in docs/makers/LEATHER.md.
"""

import copy
import math
import re
from dataclasses import dataclass, field, replace

import numpy as np

from build123d import Solid

# Where in a bend the length stays true, as a share of the thickness from the inside. Metal has 0.33 to 0.5, because it
# thins on the outside. Leather gives on the inside instead, so it is the middle or a little further out.
NEUTRAL = 0.55
# A fold hammered flat still has some inside, in mm.
FLAT = 0.05
# Two layers this close along a stitch lie on each other, in mm.
MEET = 0.6
# A turn in a stitch line of more degrees than this is a corner, and gets a hole.
CORNER = 30.0
STEP = math.radians(9)
HAIR = 0.01
BLANK = 10.0  # mm of leather to hold on to round a piece that is formed wet, trimmed off after
THREAD = 0.8


@dataclass(frozen=True)
class Section:
    """A line of legs and bends across a piece, seen from its side. The upper face starts at (0, 0) and runs along +x,
    with the leather under it."""

    legs: tuple  # (length on the flat, turn in radians, inside radius)
    thick: float
    skived: tuple = ()  # (from, to, thickness), on the flat
    # Which face the hair was on: "up" or "down". Skiving takes from the other one.
    grain: str = "down"

    @property
    def ends(self):
        return np.cumsum([0.0, *(leg[0] for leg in self.legs)])

    @property
    def length(self):
        return float(self.ends[-1])

    def at(self, e):
        """(the upper face, the way from it to the lower one, how thick) at places on the flat."""
        e = np.asarray(e, dtype=float)
        up, way, thick = np.zeros((len(e), 2)), np.zeros((len(e), 2)), self.thickness(e)
        x = z = turned = 0.0
        ends = self.ends
        for n, (long, turn, radius) in enumerate(self.legs):
            on = (e >= ends[n] - 1e-9 if n == 0 else e > ends[n]) & (e <= ends[n + 1] if n < len(self.legs) - 1 else e > -1)
            t = e[on] - ends[n]
            c, s = math.cos(turned), math.sin(turned)
            if turn == 0:
                up[on] = np.stack([x + t * c, z + t * s], 1)
                way[on] = (s, -c)
                x, z = x + long * c, z + long * s
                continue
            side = 1 if turn > 0 else -1
            r = radius if side > 0 else radius + float(self.thickness(np.array([ends[n] + long / 2]))[0])
            cx, cz = x - side * r * s, z + side * r * c
            a = turned + turn * t / long
            up[on] = np.stack([cx + side * r * np.sin(a), cz - side * r * np.cos(a)], 1)
            way[on] = np.stack([np.sin(a), -np.cos(a)], 1)
            turned += turn
            x, z = cx + side * r * math.sin(turned), cz - side * r * math.cos(turned)
        return up, way, thick

    def thickness(self, e):
        e = np.asarray(e, dtype=float)
        out = np.full(len(e), self.thick)
        for low, high, thin in self.skived:
            # Down to the edge of the skive over four times what comes off, the slope a knife leaves.
            slope = 4 * (self.thick - thin)
            off = np.maximum(low - e, e - high)
            out = np.minimum(out, thin + (self.thick - thin) * np.clip(off / max(slope, 1e-9), 0, 1))
        return out

    def lines(self, coarse=1):
        """The places a picture needs corners at."""
        out = list(self.ends)
        for (long, turn, _), start in zip(self.legs, self.ends):
            many = math.ceil(abs(turn) / (STEP * coarse) - 1e-9)
            out += [start + long * k / many for k in range(1, many)]
        for low, high, thin in self.skived:
            slope = 4 * (self.thick - thin)
            out += [v for v in (low - slope, low, high, high + slope) if 0 < v < self.length]
        return _apart(out)


def _apart(values):
    out = []
    for v in sorted(values):
        if not out or v - out[-1] > 1e-3:
            out.append(float(v))
    return out


def section(path, thick, skive=None, grain="out", bend=None):
    """A Section from what a part writes: numbers for straight legs, (degrees, inside radius) for bends."""
    if not isinstance(path, (list, tuple)) or not path:
        raise ValueError("a path is a list of straight lengths and bends, like [60, (180, 2), 60]: 60 mm, a half turn with 2 mm inside, 60 mm")
    neutral = NEUTRAL if bend is None else bend
    if not 0 <= neutral <= 1.2:
        raise ValueError(f"bend= is a share of the thickness, like 0.55, from leather_bend(), not {bend!r}")
    thins = dict(skive or {})
    if any(type(k) is not int or not 0 <= k < len(path) for k in thins):
        raise ValueError(f"skive= names places in the path by number, 0 to {len(path) - 1}, like skive={{1: 1.0}} for the bend of [60, (180, 2), 60] thinned to 1 mm")
    legs, x = [], 0.0
    skived = []
    for n, leg in enumerate(path):
        thin = float(thins.get(n, thick))
        if not 0.3 <= thin <= thick:
            raise ValueError(f"skive= thins to {thin:g} mm, and that has to be from 0.3 mm to the leather's own {thick:g} mm")
        if isinstance(leg, (int, float)):
            if leg <= 0:
                raise ValueError(f"a straight length in a path is more than 0, not {leg:g}. What is left between two bends is too short: move them apart or make a radius smaller")
            legs.append((float(leg), 0.0, 0.0))
        else:
            try:
                degrees, radius = map(float, leg)
            except (TypeError, ValueError):
                raise ValueError(f"a bend in a path is (degrees, inside radius in mm), like (180, 2), not {leg!r}") from None
            if not 0 < abs(degrees) <= 300 or radius < 0:
                raise ValueError(f"a bend turns up to 300 degrees, up or down, with an inside radius of 0 or more, not {leg!r}")
            radius, turn = max(radius, FLAT), math.radians(degrees)
            legs.append((abs(turn) * (radius + neutral * thin), turn, radius))
        if thin < thick:
            skived.append((x, x + legs[-1][0], thin))
        x += legs[-1][0]
    return Section(tuple(legs), float(thick), tuple(skived), "down" if grain == "out" else "up")


class Line:
    """A line along the ground that a section is swept along: points, how far along each is, and which way is out."""

    def __init__(self, points, closed=False):
        points = np.asarray(points, dtype=float)
        keep = np.r_[True, np.linalg.norm(np.diff(points, axis=0), axis=1) > 1e-6]
        self.points = points = points[keep]
        steps = np.diff(points, axis=0)
        long = np.linalg.norm(steps, axis=1)
        self.along = np.r_[0.0, np.cumsum(long)]
        ways = steps / long[:, None]
        # Out is to the right of the way it runs, so round a shape it runs to the left.
        out = np.stack([ways[:, 1], -ways[:, 0]], 1)
        mean = np.r_[out[:1], out[:-1] + out[1:], out[-1:]]
        mean /= np.linalg.norm(mean, axis=1)[:, None]
        # Far enough out that the sides of it stay where they are.
        self.out = mean / np.r_[1.0, np.maximum((mean[1:-1] * out[1:]).sum(1), 0.3), 1.0][:, None]

    @property
    def length(self):
        return float(self.along[-1])

    def at(self, b):
        put = lambda rows: np.stack([np.interp(b, self.along, rows[:, k]) for k in (0, 1)], 1)  # noqa: E731
        return put(self.points), put(self.out)

    def tightest(self):
        """The smallest radius it turns with, bulging out, in mm."""
        steps = np.diff(self.points, axis=0)
        way = np.unwrap(np.arctan2(steps[:, 1], steps[:, 0]))
        long = np.linalg.norm(steps, axis=1)
        turns, near = np.diff(way), (long[1:] + long[:-1]) / 2
        bent = turns > 0.02
        return float((near[bent] / turns[bent]).min()) if bent.any() else math.inf


class Swept:
    """A section swept along a line. `shift` is where on the section, across, the line lies, `sign` which way the
    section runs from it: 1 out, -1 in. `drop` is how high the section starts."""

    def __init__(self, section, line, shift=0.0, sign=1, drop=0.0, follows=False):
        self.section, self.line, self.shift, self.sign, self.drop, self.follows = section, line, shift, sign, drop, follows

    def solid(self, ab, w):
        """Where places on the piece are in the finished thing, `w` of the way through from the upper face."""
        up, way, thick = self.section.at(ab[:, 0])
        here = up + way * (thick * w)[:, None]
        spot, out = self.line.at(ab[:, 1])
        across = self.sign * (here[:, 0] - self.shift)
        return np.column_stack([spot + out * across[:, None], here[:, 1] + self.drop])

    def flat(self, ab):
        """Where they are on the hide, looking at the upper face."""
        if self.follows:  # a formed rim lies round its own middle, as it was before it was formed
            spot, out = self.line.at(ab[:, 1])
            return spot + out * ab[:, :1]
        return np.column_stack([ab[:, 0], ab[:, 1]]) if self.sign > 0 else np.column_stack([-ab[:, 0], ab[:, 1]])

    def lines(self, coarse=1):
        a, b = self.section.lines(coarse), [0.0, self.line.length]
        if len(self.line.points) > 2:
            # Every corner of the line, or with `coarse` each third and the ones next to a long straight.
            along, keep = self.line.along, np.ones(len(self.line.along), bool)
            if coarse > 1:
                long = np.diff(along) > 8
                keep = np.arange(len(along)) % coarse == 0
                keep[1:] |= long
                keep[:-1] |= long
                keep[-1] = True
            b = _apart(along[keep])
        return a, b


class Level:
    """A piece, or a part of one, that lies flat, with its upper face at `high`."""

    section = None

    def __init__(self, thick, high):
        self.thick, self.high = thick, high

    def solid(self, ab, w):
        return np.column_stack([ab, np.full(len(ab), self.high - self.thick * w)])

    def flat(self, ab):
        return np.asarray(ab, dtype=float)

    def lines(self, coarse=1):
        return None


@dataclass
class Hide:
    """What makes a piece of leather: areas on it, each with a way to look at them, and what is cut into them."""

    thick: float
    grain: str  # the face with the hair side: "up" or "down"
    areas: list  # [(Swept or Level, [loop, ...])]: the outline first, as in outlines.py
    holes: list = field(default_factory=list)  # {area, at, d, kind}
    kind: str = "flat"
    rim: float = 0.0
    notes: dict = field(default_factory=dict)
    seams: list = field(default_factory=list)


class Leather(Solid):
    """One piece of leather where it is in the finished thing. Move it with Pos() and Rot(), like any other piece.

    The kernel gets a plain solid of flat faces, without the stitch holes, which is enough to place it and to measure
    it. What is drawn, and what `clashes` looks at, is the skin `_skin` makes."""

    def __init__(self, hide, at=None):
        _made_of(self, hide)
        self.hide = hide
        if at is not None:
            self.location = at

    @property
    def at(self):
        return _matrix(self.location)

    def _refused(self, *_):
        raise ValueError("a piece of leather can't be cut or joined with +, - or &, because its flat piece wouldn't know. Put holes and cut-outs in its outline or in cut=, and sew or glue pieces to each other")

    __add__ = __sub__ = __radd__ = _refused

    def pierced(self, holes, seam=None):
        """This piece with more holes in it."""
        out = Leather(replace(self.hide, holes=[*self.hide.holes, *holes], seams=[*self.hide.seams, *([seam] if seam else [])]), self.location)
        out.label = self.label
        if hasattr(self, "_nurb_color"):
            out._nurb_color = self._nurb_color
        return out


def _made_of(solid, hide):
    from . import builder

    points, faces = _skin(hide, rough=True)
    Solid.__init__(solid, _facetted(points, faces))
    builder.drawn_as(solid, *_skin(hide))


def _facetted(points, faces):
    """A kernel's solid out of triangles that share their corners."""
    from nanocct.BRep import BRep_Builder
    from nanocct.BRepBuilderAPI import BRepBuilderAPI_MakeShapeOnMesh
    from nanocct.gp import gp_Pnt
    from nanocct.Poly import Poly_Triangle, Poly_Triangulation
    from nanocct.TopAbs import TopAbs_ShapeEnum
    from nanocct.TopExp import TopExp_Explorer
    from nanocct.TopoDS import TopoDS_Shell, TopoDS_Solid

    mesh = Poly_Triangulation(len(points), len(faces), False)
    for n, p in enumerate(points, 1):
        mesh.SetNode(n, gp_Pnt(*map(float, p)))
    for n, f in enumerate(faces, 1):
        mesh.SetTriangle(n, Poly_Triangle(*(int(k) + 1 for k in f)))
    make = BRepBuilderAPI_MakeShapeOnMesh(mesh)
    make.Build()
    builder, shell, solid = BRep_Builder(), TopoDS_Shell(), TopoDS_Solid()
    builder.MakeShell(shell)
    each = TopExp_Explorer(make.Shape(), TopAbs_ShapeEnum.TopAbs_FACE)
    while each.More():
        builder.Add(shell, each.Current())
        each.Next()
    shell.Closed(True)
    builder.MakeSolid(solid)
    builder.Add(solid, shell)
    return solid


def _matrix(location):
    trsf = location.wrapped.Transformation()
    out = np.eye(4)
    out[:3] = [[trsf.Value(r + 1, c + 1) for c in range(4)] for r in range(3)]
    return out


# ---- the picture ----


def _ring(at, d, many=10, start=0.0):
    turn = start + np.arange(many) * 2 * math.pi / many
    return np.asarray(at) + d / 2 * np.stack([np.cos(turn), np.sin(turn)], 1)


def _region(loops, holes=(), fine=0.02):
    import manifold3d

    from . import outlines

    region = manifold3d.CrossSection([np.array(outlines.corners(loops[0], fine))], manifold3d.FillRule.NonZero)
    if inner := [np.array(outlines.corners(loop, fine)) for loop in loops[1:]] + list(holes):
        region -= manifold3d.CrossSection(inner, manifold3d.FillRule.NonZero)
    return region


def _skin(hide, rough=False):
    """(points, triangles) of the finished piece, closed. Its two faces are the same triangles, moved, so a bend needs
    corners along its folds: the area is cut there first, and pieces beside each other share those corners.

    A `rough` one leaves the small holes out, takes bigger steps round a bend and shares every corner. The other has
    corners of its own for the faces and for the cut edge, so that an edge is drawn sharp."""
    import manifold3d

    from . import outlines

    top, bottom, faces, known = [], [], [], {}
    for n, (look, loops) in enumerate(hide.areas):
        region = _region(loops, () if rough else [_ring(h["at"], h["d"], start=outlines.TWIST * k) for k, h in enumerate(hide.holes) if h["area"] == n], 0.4 if rough else 0.02)
        for cell in _cells(region, look.lines(3 if rough else 1)):
            rings = cell.to_polygons()
            ab = np.concatenate(rings)
            # A hair inside its real faces, so that two layers that touch are still two.
            high, low = look.solid(ab, HAIR / hide.thick), look.solid(ab, 1 - HAIR / hide.thick)
            # The same place on the hide is the same corner, also where two areas meet, and never by where it ends up:
            # a strap folded on itself touches there and isn't joined.
            own = []
            for p, u, d in zip(np.round(look.flat(ab), 3), high, low):
                key = (float(p[0]) + 0.0, float(p[1]) + 0.0)
                if key not in known:
                    known[key] = len(top)
                    top.append(u)
                    bottom.append(d)
                own.append(known[key])
            faces.append(np.array(own)[manifold3d.triangulate(rings)])
    faces = np.concatenate(faces)
    faces = faces[(faces[:, 0] != faces[:, 1]) & (faces[:, 1] != faces[:, 2]) & (faces[:, 0] != faces[:, 2])]
    keys = {(int(a), int(b)) for one in faces for a, b in ((one[0], one[1]), (one[1], one[2]), (one[2], one[0]))}
    # An edge with nothing on its other side is where a wall goes down.
    rim = np.array([e for e in sorted(keys) if e[::-1] not in keys])
    top, bottom, many = np.array(top), np.array(bottom), len(top)
    a, b = rim.T
    if rough:
        points = np.concatenate([top, bottom])
        walls = np.concatenate([np.stack([b, a, a + many], 1), np.stack([b, a + many, b + many], 1)])
    else:
        points = np.concatenate([top, bottom, top[a], top[b], bottom[a], bottom[b]])
        ta, tb, ba, bb = (2 * many + k * len(rim) + np.arange(len(rim)) for k in range(4))
        walls = np.concatenate([np.stack([tb, ta, ba], 1), np.stack([tb, ba, bb], 1)])
    faces = np.concatenate([faces, faces[:, ::-1] + many, walls])
    tri = points[faces]
    if np.einsum("ij,ij->i", tri[:, 0], np.cross(tri[:, 1], tri[:, 2])).sum() < 0:
        faces = faces[:, ::-1]
    return points, faces


def _cells(region, lines):
    """An area cut along the lines of a grid."""
    import manifold3d

    if lines is None:
        return [region]
    low, high = np.array(region.bounds()).reshape(2, 2)
    out, square = [], manifold3d.CrossSection.square
    a, b = ([low[k] - 1, *[v for v in lines[k] if low[k] + 1e-3 < v < high[k] - 1e-3], high[k] + 1] for k in (0, 1))
    for b0, b1 in zip(b, b[1:]):
        strip = region ^ square((a[-1] - a[0], b1 - b0)).translate((a[0], b0))
        out += [cell for a0, a1 in zip(a, a[1:]) if not (cell := strip ^ square((a1 - a0, b1 - b0 + 2)).translate((a0, b0 - 1))).is_empty()]
    return out


# ---- what a part writes ----


def _loops(sketch, what):
    """A sketch as loops: its outline first, then the holes in it."""
    from . import panels

    faces = sketch.faces() if hasattr(sketch, "faces") else []
    if len(faces) != 1:
        raise ValueError(f"{what} needs a sketch that is one shape, like Rectangle(100, 60) or make_face(...), not {len(faces)}")
    free = []
    try:
        return [panels._traced(wire, free) for wire in (faces[0].outer_wire(), *faces[0].inner_wires())]
    except panels._Cannot as why:
        raise ValueError(f"{what}: {why}") from None


def _thickness(thick):
    if type(thick) not in (int, float) or not 0.3 <= thick <= 12:
        raise ValueError(f"leather is from 0.3 to 12 mm thick, not {thick!r}. One ounce is 0.4 mm")
    return float(thick)


def _face(grain, words):
    if grain not in words:
        raise ValueError(f"grain is {' or '.join(map(repr, words))}, not {grain!r}")


def leather(outline, thick, grain="up"):
    """A flat piece of leather, lying on z = 0. Returns the piece.

    outline: a sketch, with any cut-outs and hardware holes already taken out of it. Leave stitch holes to leather_stitch().
    thick: in mm, as it is bought or split. One ounce is 0.4 mm.
    grain: which face has the smooth side, "up" or "down".
    """
    thick = _thickness(thick)
    _face(grain, ("up", "down"))
    return Leather(Hide(thick, grain, [(Level(thick, thick), _loops(outline, "leather()"))]))


def leather_fold(path, width, thick, grain="out", skive=None, cut=(), outline=None, bend=None):
    """A piece folded along straight lines: a strap round a ring, a wallet, a turned edge. Returns the piece.

    path: how it runs, from x = 0 along +x with its upper face on z = 0: numbers are straight lengths and
        (degrees, inside radius) is a bend, up when degrees is more than 0. [60, (180, 1.5), 60] folds back over
        itself round something 3 mm thick. leather_loop() and leather_pocket() write paths.
    width: across, in mm, centred on y = 0.
    grain: "out" for the smooth side outside of a bend that turns up, "in" for inside.
    skive: {place in the path: thickness} where it is thinned first, like {1: 1.0} for the bend above.
    cut: [(place in the path, sketch), ...]: what is cut out. On a straight leg x runs from where that leg starts, so
        on the first one it is x in the finished thing: (0, Pos(100, 0) * Circle(2)). On a bend it runs from the middle
        of the bend: a buckle's slot is (1, SlotOverall(25, 5)).
    outline: a sketch as it lies flat, x from 0 along the path, in place of a plain strip, for shaped ends.
    bend: what leather_bend() gave for this leather, once somebody has folded a piece of it.
    """
    from . import outlines

    thick = _thickness(thick)
    _face(grain, ("out", "in"))
    across = section(path, thick, skive, grain, bend)
    if outline is not None:
        loops = _loops(outline, "leather_fold(outline=...)")
        points = np.array(outlines.corners(loops[0]))
        if points[:, 0].min() < -0.05 or points[:, 0].max() > across.length + 0.05:
            raise ValueError(f"the outline runs from {points[:, 0].min():.1f} to {points[:, 0].max():.1f} mm along the path, and flat the path is 0 to {across.length:.2f} mm. leather_length() gives that number")
        width = 2 * float(np.abs(points[:, 1]).max())
    else:
        loops = [[[0.0, -width / 2], [across.length, -width / 2], [across.length, width / 2], [0.0, width / 2]]]
    line = Line([(0, -width / 2 - 1), (0, width / 2 + 1)])
    # Swept along y, a place's b starts at the end of the line.
    put = lambda loop, x=0.0: [[p[0] + x, p[1] + width / 2 + 1, *([p[2] + x, p[3] + width / 2 + 1, p[4], p[5]] if len(p) > 2 else [])] for p in loop]  # noqa: E731
    loops = [put(loop) for loop in loops]
    for place, sketch in cut:
        if type(place) is not int or not -len(path) <= place < len(path):
            raise ValueError(f"cut= names a place in the path by number, 0 to {len(path) - 1}, not {place!r}")
        k = place % len(path)
        start = across.ends[k] if across.legs[k][1] == 0 else (across.ends[k] + across.ends[k + 1]) / 2
        loops += [put(loop, float(start)) for loop in _loops(sketch, "cut=")[:1]]
    whole = _region(loops[:1])
    if sum((_region([loop]) - whole).area() for loop in loops[1:]) > 0.01:
        raise ValueError("something in cut= runs over the edge of the piece. Move it in, or make the piece wider")
    return Leather(Hide(thick, across.grain, [(Swept(across, line), loops)], kind="fold"))


def leather_length(path, thick, skive=None, bend=None):
    """How long the flat piece is for a path of leather_fold(), in mm."""
    return section(path, _thickness(thick), skive, bend=bend).length


def leather_bend(too_long, path, thick, skive=None, bend=None):
    """How this leather bends, from a piece that somebody cut and folded: the number for bend= in the other calls.

    too_long: how much of the flat piece was too much, in mm: what they would cut off one end for it to come out as
        drawn. Less than 0 for too short.
    path, thick, skive, bend: what that piece was made with. Write them as numbers, so that a later change to the
        design doesn't change what the test said.
    """
    legs = section(path, _thickness(thick), skive, bend=bend)
    middles = (legs.ends[:-1] + legs.ends[1:]) / 2
    turned = sum(abs(turn) * t for (_, turn, _), t in zip(legs.legs, legs.thickness(middles)))
    if not turned:
        raise ValueError("leather_bend() needs a path with a bend in it")
    found = (NEUTRAL if bend is None else bend) - too_long / turned
    if not 0.2 <= found <= 1.1:
        raise ValueError(f"{too_long:g} mm is more than a fold of this leather can be off: that would be {found:.2f} of its thickness, and leather is between 0.2 and 1.1. Ask them to measure the flat piece and its thickness again")
    return round(found, 3)


def leather_loop(bar, seam, *legs, thick):
    """The path for a strap folded round a ring or a buckle's bar, its two layers flat on each other from the first
    stitch on. For leather_fold(). Its bend round the bar is number 3.

    bar: how thick the bar is, in mm.
    seam: from the middle of the bar to where the two layers meet, in mm. The first stitch goes just behind it.
    legs: how far the strap runs on from there, below and on top, like 40, 25.
    thick: the leather's thickness, in mm.
    The strap starts at x = 0 and its layers meet on z = 0, so the middle of the bar is at (below + seam, 0, 0).
    """
    r, thick = bar / 2, _thickness(thick)
    if len(legs) not in (1, 2):
        raise ValueError("leather_loop() needs how long the strap is behind the seam: below, and on top when that differs")
    if seam < r + 3:
        raise ValueError(f"the layers meet {seam:g} mm from the middle of a {bar:g} mm bar, which is too close to bend that far. Use {r + 3:g} mm or more")
    lean = math.asin(r / seam)
    straight = math.sqrt(seam**2 - r**2)
    turn = math.degrees(lean)
    # Neither end turns on the spot. The layers' faces lie outside of that bend, and both straight parts give up some.
    ease = 3.0
    give = (ease + thick) * math.tan(lean / 2)
    return [legs[0] - give, (-turn, ease), straight - give, (180 + 2 * turn, r), straight - give, (-turn, ease), legs[-1] - give]


def leather_pocket(width, depth, side, foot=1.0, edge=1.0, thick=None):
    """The path across a pocket or a loop that stands off the piece it is sewn to, to hold something. For leather_fold(),
    laid across what it holds with its grain "in". How much wider it is cut than the place it is sewn to is the pucker.

    width, depth: what it holds, in mm, with the room you want round it.
    side: how far it lies flat on each side, for the stitches.
    foot, edge: the inside radius where it leaves the piece under it, and over the corners of what it holds.
    thick: the leather's thickness, in mm.
    """
    thick = _thickness(thick)
    turn, wall, _ = _rise(depth, foot, edge, thick)
    # From one foot to the other: what it holds, and its walls on both sides.
    top = width - 2 * edge
    if top <= 0:
        raise ValueError(f"{width:g} mm across is too narrow for an edge radius of {edge:g} mm on both sides. Make edge= smaller, or use leather_loop() for something round")
    walls = [wall] if wall > 1e-6 else []
    return [side, (turn, foot), *walls, (-turn, edge), top, (-turn, edge), *walls, (turn, foot), side]


def _rise(depth, foot, edge, thick):
    """(degrees, wall, how far it takes across) for leather that climbs `depth` with a bend at the foot and one at the top."""
    both = foot + edge + thick
    if depth <= 0:
        raise ValueError(f"a pocket needs something in it: {depth:g} mm is no depth")
    if depth >= both:
        return 90.0, depth - both, both
    turn = math.acos(1 - depth / both)
    return math.degrees(turn), 0.0, both * math.sin(turn)


def leather_mold(around, depth, thick, rim=10.0, edge=1.0, foot=1.0, room=0.3, bend=None):
    """A pocket formed wet over what it holds, with a flat rim to sew: a sheath, a phone or tool pocket. It stands on
    z = 0, its back open and its way in at +y. Returns the piece.

    around: a sketch of what goes in, seen from the front, any shape. Give corners the round they really have.
    depth: how thick that is, in mm.
    rim: how wide the flat part round it is, from the wall to the edge.
    edge, foot: the inside radius over the front edges of what it holds, and where the wall meets the rim. With 1 mm and
        the usual room, sharp edges fit too.
    room: on every side of what it holds, in mm.
    bend: see leather_fold().
    Only vegetable-tanned leather keeps a shape it was formed into wet.
    """
    import manifold3d

    from . import outlines

    thick = _thickness(thick)
    held = manifold3d.CrossSection([np.array(outlines.corners(_loops(around, "leather_mold()")[0], 0.01))], manifold3d.FillRule.NonZero).offset(room, circular_segments=96)
    top = held.bounds()[3] - room
    # What goes in comes out the same way, so the pocket is as wide at the top as the widest thing on its way there.
    ring, tall = held.to_polygons()[0], 4 * (edge + thick) + 10 + held.bounds()[3] - held.bounds()[1]
    up = np.array([0.0, tall])
    held = manifold3d.CrossSection.batch_boolean([held, *(manifold3d.CrossSection([np.array([p, q, q + up, p + up])], manifold3d.FillRule.NonZero) for p, q in zip(ring, np.roll(ring, -1, axis=0)) if abs(p[0] - q[0]) > 1e-9)], manifold3d.OpType.Add)
    turn, wall, _ = _rise(depth + room, foot, edge, thick)
    legs = section([(-turn, edge), *([wall] if wall > 1e-6 else []), (turn, foot), rim], thick, grain="in", bend=bend)
    # Leather goes straight across a narrow waist, like behind a knife's guard: its rim has to lie flat beside it.
    bridge = 5 * legs.length
    held = held.offset(bridge, circular_segments=256).offset(-bridge, circular_segments=256)
    # The line the front starts to turn at, with no corner sharper than leather can go round.
    inner = held.offset(-(edge + 0.5), circular_segments=96).offset(0.5, circular_segments=96)
    if inner.is_empty() or inner.num_contour() != 1:
        raise ValueError(f"what goes in is too narrow somewhere for an edge radius of {edge:g} mm. Make edge= smaller")
    line = Line(_even(_clipped(inner.simplify(0.002).to_polygons()[0], top)))
    high = depth + room + thick
    swept = Swept(legs, line, drop=high, follows=True)
    blank = [[0.0, 0.0], [legs.length, 0.0], [legs.length, line.length], [0.0, line.length]]
    notes = {"tightest": round(line.tightest(), 2)}
    return Leather(Hide(thick, "up", [(swept, [blank]), (Level(thick, high), [line.points.tolist()])], kind="mold", rim=rim, notes=notes))


def leather_back(front, thick):
    """The flat piece behind a formed pocket, with the same edge, lying where the pocket stands. Returns the piece.

    front: from leather_mold(), where it is.
    """
    if not isinstance(front, Leather) or front.hide.kind != "mold":
        raise ValueError("leather_back() is the piece behind a pocket from leather_mold()")
    thick = _thickness(thick)
    look = front.hide.areas[0][0]
    edge = look.solid(np.column_stack([np.full(len(look.line.along), look.section.length), look.line.along]), 0.5)[:, :2]
    return Leather(Hide(thick, "down", [(Level(thick, 0.0), [edge.tolist()])]), front.location)


def _clipped(loop, top):
    """A closed line's part below y = top, from its right end round to its left one."""
    points = np.asarray(loop)
    above = points[:, 1] > top + 1e-6
    start = next(n for n in range(len(points)) if above[n - 1] and not above[n])
    rows = np.roll(points, -start, axis=0)
    above = np.roll(above, -start)
    last = int(np.argmax(above))
    cross = lambda p, q: p + (q - p) * ((top - p[1]) / (q[1] - p[1]))  # noqa: E731
    return np.array([cross(rows[-1], rows[0]), *rows[:last], cross(rows[last - 1], rows[last])])


def _even(points):
    """The same line without crowds of points where it hardly bends."""
    out = [points[0]]
    for n in range(1, len(points) - 1):
        a, b, c = out[-1], points[n], points[n + 1]
        u, v = b - a, c - b
        bent = abs(math.atan2(u[0] * v[1] - u[1] * v[0], float(u @ v)))
        if bent > 1e-4 and math.dist(a, b) > 0.05:
            out.append(b)
    return np.array([*out, points[-1]])


def leather_gusset(panel, depth, thick, flange=10.0, open="top", foot=1.0, bend=None):
    """The strip between two panels that gives a bag its depth, bent round their edge, its flanges turned out flat
    against them. It stands on top of the panel, where that is. Returns the piece.

    panel: the flat piece it goes round, from leather(). The other one is the same shape, `depth` higher.
    depth: between the two panels, in mm.
    flange: how wide the flat edge is that is sewn to each panel, level with the panel's own edge.
    open: the side of the panel without a gusset: "top", "bottom", "left" or "right".
    """
    hide = _flat_of(panel, "leather_gusset()")
    thick = _thickness(thick)
    wall = depth - 2 * (foot + thick)
    if wall <= 0:
        raise ValueError(f"{depth:g} mm between the panels leaves no wall: the two bends alone take {2 * (foot + thick):g} mm. Use thinner leather or more depth")
    legs = section([flange - foot, (90, foot), wall, (90, foot), flange - foot], thick, grain="in", bend=bend)
    # The wall goes round the panel with its middle on this line, so that is how long the strip is.
    lines = _inset(hide.areas[0][1][0], flange + thick / 2, open, reach=True)
    if len(lines) != 1:
        raise ValueError("leather_gusset() goes along one unbroken edge. Give a panel without a notch there")
    line = Line(lines[0])
    swept = Swept(legs, line, shift=flange + thick / 2, sign=-1, drop=hide.thick + thick)
    loops = [[[0.0, 0.0], [legs.length, 0.0], [legs.length, line.length], [0.0, line.length]]]
    return Leather(Hide(thick, "up", [(swept, loops)], kind="gusset", rim=flange, notes={"tightest": round(line.tightest(), 2), "flange": flange}), panel.location)


def _flat_of(piece, what):
    if not isinstance(piece, Leather) or piece.hide.kind != "flat":
        raise ValueError(f"{what} needs a flat piece from leather()")
    return piece.hide


SIDES = {"top": (1, 1), "bottom": (1, -1), "left": (0, -1), "right": (0, 1)}


def _inset(loop, by, open=(), reach=False):
    """[line, ...] that far in from an outline, running to the left round it, without the open sides. It stops that far
    from an open side too, or with `reach` runs on to its edge."""
    import manifold3d

    from . import outlines

    sides = (open,) if isinstance(open, str) else tuple(open or ())
    if any(side not in SIDES for side in sides):
        raise ValueError(f'open= is any of "top", "bottom", "left" and "right", not {open!r}')
    ring = manifold3d.CrossSection([np.array(outlines.corners(loop, 0.01))], manifold3d.FillRule.NonZero)
    low, high = np.array(ring.bounds()).reshape(2, 2)
    inner = ring.offset(-by, manifold3d.JoinType.Miter, 4.0).simplify(0.001)
    if inner.is_empty() or inner.num_contour() != 1:
        raise ValueError(f"{by:g} mm in from the edge there is nothing left of this piece, or it falls apart. Make the piece wider")
    points = inner.to_polygons()[0]
    after = np.roll(points, -1, axis=0)
    gone = np.zeros(len(points), bool)
    for side in sides:
        axis, way = SIDES[side]
        end = (high if way > 0 else low)[axis] - way * by
        gone |= (np.abs(points[:, axis] - end) < 0.02) & (np.abs(after[:, axis] - end) < 0.02)
    if not gone.any():
        if sides:
            raise ValueError(f"this piece has no straight edge at its {sides[0]} to leave open")
        return [np.concatenate([points, points[:1]])]
    start = int(np.argmax(gone)) + 1
    points, gone = np.roll(points, -start, axis=0), np.roll(gone, -start)
    out, now = [], [points[0]]
    for n in range(len(points)):
        if gone[n]:
            if len(now) > 1:
                out.append(np.array(now))
            now = [points[(n + 1) % len(points)]]
        else:
            now.append(points[(n + 1) % len(points)])
    if reach:
        for line in out:
            for end, next_to in ((0, 1), (-1, -2)):
                way = line[end] - line[next_to]
                line[end] = line[end] + way / np.linalg.norm(way) * by
    return out


def leather_edge(piece, inset, open=()):
    """A line for leather_stitch() that far in from the edge of a piece, where the piece is now.

    piece: a flat piece, or a folded one.
    inset: from the edge to the middle of the holes, in mm.
    open: the sides without stitches, as the piece was drawn: "top", or ("top", "left").
    """
    if not isinstance(piece, Leather) or piece.hide.kind not in ("flat", "fold"):
        raise ValueError("leather_edge() goes along a piece from leather() or leather_fold(). A formed pocket or a gusset is sewn along the edge of the piece behind it")
    look, loops = piece.hide.areas[0]
    out = []
    for line in _inset(loops[0], inset, open):
        if look.section:  # a fold crosses it, so it needs points there
            line = _cut_at(line, look.lines()[0])
        out.append(_placed(piece.at, look.solid(line, 0.5)))
    return out


def _cut_at(line, places):
    out = [line[0]]
    for p, q in zip(line, line[1:]):
        if abs(q[0] - p[0]) > 1e-9:
            ts = sorted((v - p[0]) / (q[0] - p[0]) for v in places)
            out += [p + (q - p) * t for t in ts if 1e-6 < t < 1 - 1e-6]
        out.append(q)
    return np.array(out)


def _placed(at, points):
    return np.asarray(points) @ at[:3, :3].T + at[:3, 3]


# ---- sewing ----


def _lines(along):
    """What a part gives as a line: rows of points, build123d edges, or what leather_edge() made."""
    if isinstance(along, list) and along and all(isinstance(one, np.ndarray) for one in along):
        return along
    if hasattr(along, "edges"):
        from build123d import Wire

        out = []
        for wire in Wire.combine(along.edges()):
            points = []
            for edge in wire.order_edges():
                many = 1 if edge.geom_type.name == "LINE" else max(2, math.ceil(edge.length / 0.5))
                points += [tuple(edge @ (k / many)) for k in range(many + 1)]
            out.append(np.array(points))
        return out
    try:
        points = np.array([(*map(float, p), *(0.0,) * (3 - len(p))) for p in along], dtype=float)
        assert len(points) > 1 and points.shape[1] == 3
    except (TypeError, ValueError, AssertionError):
        raise ValueError("along= is a line in the finished thing: leather_edge(piece, 4, open=\"top\"), or its points like [(0, -10, 2), (0, 10, 2)]") from None
    return [points]


def spaced(line, spacing):
    """Places for holes along a line, none further apart than a rounding of `spacing`, with one at each end and on each
    corner: (points, the ways it runs, how far apart they are in each run)."""
    line = np.asarray(line, dtype=float)
    line = line[np.r_[True, np.linalg.norm(np.diff(line, axis=0), axis=1) > 1e-6]]
    steps = np.diff(line, axis=0)
    long = np.linalg.norm(steps, axis=1)
    ways = steps / long[:, None]
    closed = np.linalg.norm(line[0] - line[-1]) < 1e-3
    sharp = np.degrees(np.arccos(np.clip((ways[1:] * ways[:-1]).sum(1), -1, 1))) > CORNER
    stops = [0, *(np.flatnonzero(sharp) + 1), len(line) - 1]
    along = np.r_[0.0, np.cumsum(long)]
    places, gaps = [0.0], []
    for a, b in zip(stops, stops[1:]):
        far = along[b] - along[a]
        many = max(1, round(far / spacing))
        gaps.append(far / many)
        places += [along[a] + far * k / many for k in range(1, many + 1)]
    if closed:
        places = places[:-1]
    places = np.array(places)
    points = np.stack([np.interp(places, along, line[:, k]) for k in range(3)], 1)
    return points, ways[np.clip(np.searchsorted(along, places + 1e-6) - 1, 0, len(ways) - 1)], gaps, closed


def _through(piece, points, way):
    """[(which point, how far along the way, area, place)] for every layer of a piece that a needle goes through, at
    the middle of the leather. It asks the picture, so a hole is where the piece really is."""
    out = []
    way = np.asarray(way, dtype=float)
    side = np.cross(way, (1, 0, 0) if abs(way[0]) < 0.9 else (0, 1, 0))
    side /= np.linalg.norm(side)
    other = np.cross(way, side)
    down = np.stack([side, other], 1)
    for n, (look, _) in enumerate(piece.hide.areas):
        mesh, ab = _middle(piece, n)
        at = _placed(piece.at, mesh[0])
        tris = mesh[1]
        flat = at @ down
        corners = flat[tris]
        low, high = corners.min(1) - 1e-6, corners.max(1) + 1e-6
        for k, p in enumerate(points @ down):
            near = np.flatnonzero(((low <= p) & (high >= p)).all(1))
            if not len(near):
                continue
            a, b, c = (corners[near, i] for i in range(3))
            u, v, w = b - a, c - a, p - a
            det = u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]
            ok = np.abs(det) > 1e-9
            near, u, v, w, det = near[ok], u[ok], v[ok], w[ok], det[ok]
            s, t = (w[:, 0] * v[:, 1] - w[:, 1] * v[:, 0]) / det, (u[:, 0] * w[:, 1] - u[:, 1] * w[:, 0]) / det
            hit = (s > -1e-3) & (t > -1e-3) & (s + t < 1 + 1e-3)
            found = []
            for f, s_, t_ in zip(near[hit], s[hit], t[hit]):
                i, j, m = tris[f]
                far = float((at[i] * (1 - s_ - t_) + at[j] * s_ + at[m] * t_ - points[k]) @ way)
                if all(abs(far - other_) > 0.05 for other_ in found):
                    found.append(far)
                    out.append((k, far, n, ab[i] * (1 - s_ - t_) + ab[j] * s_ + ab[m] * t_))
    return out


def _middle(piece, n):
    """((points, triangles) of the middle of an area in its own frame, the places they are)."""
    import manifold3d

    look, loops = piece.hide.areas[n]
    ab, tris, many = [], [], 0
    for cell in _cells(_region(loops), look.lines()):
        rings = cell.to_polygons()
        tris.append(manifold3d.triangulate(rings) + many)
        ab.append(np.concatenate(rings))
        many += len(ab[-1])
    ab = np.concatenate(ab)
    return (look.solid(ab, 0.5), np.concatenate(tris)), ab


def _stacked(pieces, points, way, called):
    """For each point, the layers the needle goes through that lie on each other there: [[(far, piece, area, place, thick)]]."""
    found = [[] for _ in points]
    for n, piece in enumerate(pieces):
        for k, far, area, place in _through(piece, points, way):
            look = piece.hide.areas[area][0]
            thick = float(look.section.thickness(place[:1])[0]) if look.section else piece.hide.thick
            found[k].append((far, n, area, place, thick))
    out = []
    for rows in found:
        rows.sort(key=lambda row: row[0])
        groups = []
        for row in rows:
            if groups and row[0] - row[4] / 2 - (groups[-1][-1][0] + groups[-1][-1][4] / 2) <= MEET:
                groups[-1].append(row)
            else:
                groups.append([row])
        out.append(min(groups, key=lambda g: min(max(0.0, abs(r[0]) - r[4] / 2) for r in g)) if groups else [])
    missing, first = {}, None
    for n in range(len(pieces)):
        if lost := sum(all(row[1] != n for row in rows) for rows in out):
            missing[n] = lost
            if first is None:
                first = points[next(k for k, rows in enumerate(out) if all(row[1] != n for row in rows))]
    if missing:
        n, lost = next(iter(missing.items()))
        name = getattr(pieces[n], "label", "") or f"piece {n + 1}"
        raise ValueError(
            f"{called}: {lost} of {len(points)} holes miss {name}, or it doesn't lie on the others there, the first at ({', '.join(f'{v:.1f}' for v in first)}). Pieces that are sewn touch: place them on each other with Pos(), "
            "and keep the line inside all of them. through= is the way the needle goes"
        )
    return out


def leather_stitch(*pieces, along, spacing=4.0, thread=THREAD, hole=None, through=(0, 0, 1)):
    """Sew pieces together where they are, with the same holes in all of them. Returns the pieces in order, then the
    thread, which goes in the assembly too.

    pieces: the pieces of leather it goes through, placed as they are when it is finished.
    along: a line in the finished thing: leather_edge(panel, 4, open="top"), or its points.
    spacing: from hole to hole, in mm. It is evened out so that a hole lands on every corner and at both ends.
    thread: how thick, in mm.
    hole: how wide the holes are, in mm. Leave it out for one that fits the thread.
    through: the way the needle goes.
    Sew first, then made(). A piece can be in several calls.
    """
    if not pieces or not all(isinstance(piece, Leather) for piece in pieces):
        raise ValueError("leather_stitch() sews pieces from leather(), leather_fold(), leather_mold() and leather_gusset(). Call made() after it")
    if any(hasattr(piece, "_nurb_made") for piece in pieces):
        raise ValueError("leather_stitch() makes holes, so call made() on the pieces it returns")
    if not 1.5 <= spacing <= 15:
        raise ValueError(f"stitches are 1.5 to 15 mm apart, not {spacing:g}. Fine work has 3, a sheath or a bag 4 to 5")
    if not 0.3 <= thread <= 2:
        raise ValueError(f"thread is 0.3 to 2 mm thick, not {thread:g}")
    hole = float(hole) if hole else hole_for(thread)
    way = np.asarray(through, dtype=float)
    way /= np.linalg.norm(way)
    more, runs, tallest, seam_long, thread_long = [[] for _ in pieces], [], 0.0, 0.0, 0.0
    seam = {"spacing": spacing, "thread": thread, "hole": hole, "gaps": [], "holes": 0}
    for line in _lines(along):
        points, _, gaps, closed = spaced(line, spacing)
        layers = _stacked(pieces, points, way, "leather_stitch()")
        for rows in layers:
            for _, n, area, place, _ in rows:
                more[n].append({"area": area, "at": [float(place[0]), float(place[1])], "d": hole, "kind": "stitch"})
        low = points + way * np.array([rows[0][0] - rows[0][4] / 2 for rows in layers])[:, None]
        high = points + way * np.array([rows[-1][0] + rows[-1][4] / 2 for rows in layers])[:, None]
        stack = np.linalg.norm(high - low, axis=1)
        pairs = [*zip(range(len(points) - 1), range(1, len(points))), *([(len(points) - 1, 0)] if closed else [])]
        runs += [(face[a], face[b], out) for face, out in ((low, -way), (high, way)) for a, b in pairs]
        gone = sum(float(np.linalg.norm(points[a] - points[b])) for a, b in pairs)
        seam_long += gone
        # Two needles: at each stitch both threads cross the leather and run on, one on each face.
        thread_long += 2 * gone + 2 * float(stack.sum())
        tallest = max(tallest, float(stack.max()))
        seam["gaps"] += [round(float(g), 3) for g in gaps]
        seam["holes"] += len(points)
    seam.update(long=round(seam_long, 1), stack=round(tallest, 2), needs=round(thread_long + 2 * TAIL, 0))
    # Counted by piece: a strap folded on itself has two for every stitch.
    seam["with"] = len(pieces)
    seam["id"] = f"{seam['holes']}-{seam['long']}-{round(float(np.abs(points).sum()), 2)}"
    out = [piece.pierced(holes, {**seam, "mine": len(holes)}) for piece, holes in zip(pieces, more)]
    return [*out, _thread(runs, thread, seam)]


# What is left at each needle, in mm.
TAIL = 150.0


def hole_for(thread):
    """A round hole that two needles with this thread go through, in mm."""
    return math.ceil(thread / 0.7 * 10 - 1e-6) / 10


def _thread(runs, thick, seam):
    """The stitches one sees, on both faces."""
    import trimesh

    from . import making

    points, faces = [], []
    r = thick / 2
    for a, b, out in runs:
        along = (b - a) / max(float(np.linalg.norm(b - a)), 1e-9)
        side = np.cross(along, out)
        ring = [(math.cos(k * math.pi / 3), math.sin(k * math.pi / 3)) for k in range(6)]
        n = len(points)
        for end, pull in ((a, 0.0), (a + along * r, 1.0), (b - along * r, 1.0), (b, 0.0)):
            size = 1.0 if pull else 0.55
            points += [end + side * c * r * size + out * (s * r * 0.8 * size + r * (0.55 if pull else 0.1)) for c, s in ring]
        for k in range(3):
            for i in range(6):
                p, q = n + k * 6 + i, n + k * 6 + (i + 1) % 6
                faces += [(p, q + 6, q), (p, p + 6, q + 6)]
        faces += [(n, n + i + 1, n + i) for i in range(1, 5)] + [(n + 18, n + 18 + i, n + 19 + i) for i in range(1, 5)]
    mesh = trimesh.Trimesh(np.array(points), np.array(faces), process=False)
    if mesh.volume < 0:
        mesh.invert()
    out = making.made(_shown(mesh), "bought", f"Waxed thread, {thick:g} mm")
    out._nurb_seam = seam
    return out


# ---- rivets and snaps ----


def leather_rivet(*pieces, at, kind="rivet", through=(0, 0, 1)):
    """A rivet, stud or screw through pieces that lie on each other, with its hole in each. Returns the pieces in
    order, then the rivet, which goes in the assembly too.

    at: (x, y, z) in the finished thing, on or in the leather there. One rivet for a call.
    kind: "rivet" for a double cap rivet, or "screw post" for one that comes off again. nurb picks the length for the
        layers it finds.
    """
    return _fixed(pieces, (), at, kind, through)


def leather_snap(cap, stud, at, kind="line 24", through=(0, 0, 1)):
    """A snap that holds two sides closed. Returns [the cap's pieces], [the stud's pieces] and the snap, for the assembly.

    cap: the piece, or a list of pieces, that the visible cap goes through: the flap.
    stud: the piece or pieces it clicks onto. Draw both where they are when it is closed, lying on each other.
    at: (x, y, z) in the finished thing. through runs from the stud to the cap.
    kind: "line 20" or "line 24".
    """
    listed = lambda one: list(one) if isinstance(one, (list, tuple)) else [one]  # noqa: E731
    cap, stud = listed(cap), listed(stud)
    out = _fixed([*cap, *stud], range(len(cap)), at, kind, through)
    return out[: len(cap)], out[len(cap) : -1], out[-1]


def _fixed(pieces, caps, at, kind, through):
    from . import making
    from .leather_known import HARDWARE

    if kind not in HARDWARE:
        raise ValueError(f"nurb knows these: {', '.join(HARDWARE)}. Not {kind!r}")
    known = HARDWARE[kind]
    snap = "stud_hole" in known
    if snap != bool(len(caps)):
        raise ValueError("a snap has two sides, so it goes in with leather_snap()" if snap else "leather_snap() is for snaps. Use leather_rivet() for a rivet")
    if not pieces or not all(isinstance(piece, Leather) and not hasattr(piece, "_nurb_made") for piece in pieces):
        raise ValueError("hardware goes through pieces from leather(), leather_fold(), leather_mold() and leather_gusset(), before made()")
    way = np.asarray(through, dtype=float)
    way /= np.linalg.norm(way)
    spot = np.array([at], dtype=float)
    rows = _stacked(pieces, spot, way, kind)[0]
    sides = [[row for row in rows if (row[1] in caps) == upper] for upper in (True, False)] if snap else [rows]
    more = [[] for _ in pieces]
    for side, hole in zip(sides, (known["hole"], known.get("stud_hole"))):
        for _, n, area, place, _ in side:
            more[n].append({"area": area, "at": [float(place[0]), float(place[1])], "d": hole, "kind": "punch"})
    stacks = [round(sum(row[4] for row in side), 2) for side in sides]
    low, high = rows[0][0] - rows[0][4] / 2, rows[-1][0] + rows[-1][4] / 2
    name, wrong, size = known["name"], None, None
    if snap:
        least, most = known["takes"]
        for stack, where in zip(stacks, ("cap", "stud")):
            if not least - 0.05 <= stack <= most + 0.05:
                wrong = wrong or {"kind": kind, "side": where, "stack": stack, "takes": [least, most]}
    else:
        size = next((one for one in known["sizes"] if one["takes"][0] - 0.05 <= stacks[0] <= one["takes"][1] + 0.05), None)
        if size:
            name = f"{name}, {size['said']}"
        else:
            wrong = {"kind": kind, "side": None, "stack": stacks[0], "takes": [known["sizes"][0]["takes"][0], known["sizes"][-1]["takes"][1]]}
    out = [piece.pierced(holes) for piece, holes in zip(pieces, more)]
    thing = making.made(_button(spot[0], way, low, high, (size if not snap and size else known).get("cap", 9.0), known["hole"]), "bought", name)
    thing._nurb_fixing = {"kind": kind, "name": name, "stack": stacks, "wrong": wrong, "holes": [known["hole"], known.get("stud_hole")]}
    return [*out, thing]


def _button(spot, way, low, high, cap, post):
    """A cap on both faces and the post between them."""
    import trimesh

    turn = trimesh.geometry.align_vectors((0, 0, 1), way)
    profile = [(0, low - 0.9), (cap * 0.3, low - 0.8), (cap / 2, low), (post / 2 - 0.02, low), (post / 2 - 0.02, high), (cap / 2, high), (cap * 0.3, high + 1.1), (0, high + 1.3)]
    mesh = trimesh.creation.revolve(np.array(profile), sections=28)
    mesh.apply_transform(turn)
    mesh.apply_translation(spot)
    if mesh.volume < 0:
        mesh.invert()
    return _shown(mesh)


def _shown(mesh):
    """A thing to look at: a box as big as it is for the kernel, and its triangles for the picture."""
    import trimesh

    from . import builder

    box = trimesh.creation.box(bounds=mesh.bounds)
    return builder.drawn_as(Solid(_facetted(box.vertices, box.faces)), mesh.vertices, mesh.faces)


# ---- the flat piece ----


def read(piece):
    """The piece as it is cut, looking at its grain side, in the terms of `laser_read`: {size, thick, outline, openings,
    rounds, engraved, folds, skives, after, forms}. `rounds` are its holes, `after` the ones made once it is formed."""
    from . import outlines

    hide = piece.hide
    mirror = -1 if hide.grain == "down" else 1
    if hide.kind == "mold":
        outline, rounds, after = _blank(hide)
        openings = []
    else:
        look, loops = hide.areas[0]
        put = _flattener(look)
        outline, *openings = [put(loop) for loop in loops]
        # Only what came round and whole is a hole to punch. A slot stays a line.
        openings = [loop for loop in openings if len(loop) > 1]
        rounds = [[*map(float, look.flat(np.array([h["at"]]))[0]), h["d"] / 2, h["kind"]] for h in hide.holes]
        after = []
    folds, skives = [], []
    for look, loops in hide.areas:
        if look.section is None or hide.kind == "mold":
            continue
        b0, b1 = _across(loops)
        ends = look.section.ends
        for n, (_, turn, radius) in enumerate(look.section.legs):
            if turn:
                lines = [look.flat(np.array([[e, b0], [e, b1]])).tolist() for e in ends[n : n + 2]]
                folds.append({"lines": lines, "degrees": round(math.degrees(turn), 1), "inside": round(radius, 2)})
        for low, high, thin in look.section.skived:
            skives.append({"box": look.flat(np.array([[low, b0], [high, b0], [high, b1], [low, b1]])).tolist(), "to": round(thin, 2)})
    points = np.array(outlines.corners(outline, 0.01))
    low, high = points.min(0), points.max(0)
    if mirror < 0:
        # Turned over, so the smooth side is the one looked at.
        side = float(low[0] + high[0])
        over = lambda loop: outlines.turned_over(loop, side)  # noqa: E731
        outline, openings = over(outline), [over(loop) for loop in openings]
        flip = lambda p: [side - p[0], *p[1:]]  # noqa: E731
        rounds = [flip(r) for r in rounds]
        after = [flip(r) for r in after]
        for fold in folds:
            fold["lines"] = [[flip(p) for p in line] for line in fold["lines"]]
        for one in skives:
            one["box"] = [flip(p) for p in one["box"]]
    x, y = map(float, low)
    home = lambda p: [p[0] - x, p[1] - y, *([p[2] - x, p[3] - y, p[4], p[5]] if len(p) == 6 else p[2:])]  # noqa: E731
    tidy = lambda value: [tidy(v) for v in value] if isinstance(value, list) else round(value, 5) if isinstance(value, float) else value  # noqa: E731
    size = high - low
    return tidy({
        "size": [float(size[0]), float(size[1])], "thick": hide.thick,
        "outline": [home(p) for p in outline], "openings": [[home(p) for p in loop] for loop in openings],
        "rounds": [home(r)[:3] for r in rounds], "kinds": [r[3] for r in rounds], "after": [home(r)[:3] for r in after],
        "folds": [{**fold, "lines": [[home(p) for p in line] for line in fold["lines"]]} for fold in folds],
        "skives": [{**one, "box": [home(p) for p in one["box"]]} for one in skives],
        "engraved": [], "kind": hide.kind, "forms": hide.kind == "mold", "seams": [dict(s) for s in hide.seams],
    })


def _flattener(look):
    """A loop of places as a loop on the hide. Both ways a piece is swept keep round arcs round."""
    if look.section is None:
        return lambda loop: [list(p) for p in loop]
    if look.sign > 0:
        return lambda loop: [list(p) for p in loop]

    def turned(loop):
        from . import outlines

        return outlines.turned_over(loop, 0.0)

    return turned


def _across(loops):
    from . import outlines

    b = np.array(outlines.corners(loops[0]))[:, 1]
    return float(b.min()), float(b.max())


def _blank(hide):
    """(the outline of a piece that is formed, with leather to hold on to, [], [holes made after])."""
    swept, front = hide.areas[0][0], hide.areas[1][1][0]
    long = swept.section.length + BLANK
    around = _region([front]).offset(long, circular_segments=128)
    x0, y0, x1, y1 = around.bounds()
    import manifold3d

    top = max(p[1] for p in front)
    around ^= manifold3d.CrossSection([[(x0 - 1, y0 - 1), (x1 + 1, y0 - 1), (x1 + 1, top), (x0 - 1, top)]])
    outline = [[float(x), float(y)] for x, y in around.simplify(0.01).to_polygons()[0]]
    after = [[*map(float, hide.areas[h["area"]][0].flat(np.array([h["at"]]))[0]), h["d"] / 2, h["kind"]] for h in hide.holes]
    return outline, [], after


def stretched(piece):
    """(the most any place along its stitches or its edge is drawn out, the most it is pushed together), as shares,
    from the flat piece to the finished one: 0.1 is a tenth. A fold has none."""
    most, least = 0.0, 0.0
    for look, loops in piece.hide.areas:
        if look.section is None or len(look.line.points) < 3:
            continue
        b = np.array(look.lines()[1])
        # Along the stitches, or in the middle of the rim when there are none: the edge itself is looser.
        places = sorted({round(h["at"][0], 1) for h in piece.hide.holes if h["kind"] == "stitch"}) or [look.section.length]
        for e in (places[0], places[-1]):
            ab = np.column_stack([np.full(len(b), e), b])
            now, flat = (np.linalg.norm(np.diff(p, axis=0), axis=1) for p in (look.solid(ab, 0.5), look.flat(ab)))
            ok = flat > 1e-3
            share = now[ok] / flat[ok] - 1
            most, least = max(most, float(share.max())), min(least, float(share.min()))
    return round(most, 3), round(-least, 3)


# ---- what goes wrong ----

def told(found, rows):
    """What the serve needs about the leather of a build: {rows, sewn, fixings, buy}. `rows` are `making.to_cut`."""
    from .leather_known import KEEP, ounces

    threads, seams, fixings = {}, [], []
    holds = {}
    for one in found:
        for seam in one["solid"].hide.seams if isinstance(one["solid"], Leather) else ():
            holds.setdefault(seam["id"], []).append(one["piece"])
    for one in found:
        if (seam := getattr(one["solid"], "_nurb_seam", None)) is not None:
            threads[f"{seam['thread']:g}"] = threads.get(f"{seam['thread']:g}", 0) + seam["needs"]
            seams.append({**seam, "piece": one["piece"], "holds": holds.get(seam["id"], [])})
        if (fixing := getattr(one["solid"], "_nurb_fixing", None)) is not None:
            fixings.append({**fixing, "piece": one["piece"]})
    buy, hides = [], {}
    for row in rows:
        row.pop("at", None)
        hides.setdefault((row["material"], round(row["thick"], 1)), []).append(row)
    for (material, thick), mine in hides.items():
        area = sum(row["size"][0] * row["size"][1] * len(row["pieces"]) for row in mine) * KEEP
        feet = math.ceil(area / 92903.04 * 4) / 4
        said = "" if re.search(r"\d\s?(mm|oz)\b", material) else f", {thick:g} mm ({ounces(thick)})"
        buy.append(f"{material[:1].upper()}{material[1:]}{said}, {feet:g}\u00a0sq\u00a0ft ({math.ceil(area / 1e4) / 100:g} m²)")
    for thick, needs in sorted(threads.items()):
        metres = math.ceil(needs / 500) / 2
        buy.append(f"Waxed thread, {thick} mm, {metres:g} m ({math.ceil(metres * 3.281)} ft)")
    if threads:
        buy += ["2 blunt harness needles", "Leather glue"]
    buy.append("Edge finish for leather")
    return {"rows": rows, "sewn": {"threads": threads, "seams": seams}, "fixings": fixings, "buy": buy}


def findings(shape, only=None):
    from . import making
    from .leather_known import CHECKS

    found = making.leaves(shape) or ()
    mine = [one for one in found if isinstance(one["solid"], Leather)]
    if not mine:
        return []
    out = []
    for one in mine:
        solid, name = one["solid"], getattr(one["solid"], "label", "") or "a piece of leather"
        out += [*_edges(solid, name, CHECKS), *_folds(solid, name, one["made"], CHECKS), *_forming(solid, name, one["made"], CHECKS)]
        if one["made"] is not None and one["made"].how != "leather":
            out.append(_said("leather_plain", True, f'{name} is a piece of leather marked made(..., "{one["made"].how}"). Mark it made({name.lower().replace(" ", "_")}, "leather", "{name}", material="vegetable-tanned leather"), so its flat piece, holes and folds are read', f"{name} has no flat piece yet"))
    for one in found:
        if wrong := (getattr(one["solid"], "_nurb_fixing", None) or {}).get("wrong"):
            least, most = wrong["takes"]
            where = f" on its {wrong['side']} side" if wrong["side"] else ""
            why = "too short for" if wrong["stack"] > most else "too long for"
            out.append(_said("leather_hardware", True, f"{wrong['kind']} takes {least:g} to {most:g} mm of leather{where}, and there are {wrong['stack']:g} mm. Skive it there, use other layers, or another kind", f"{one['made'].name}: its post is {why} the {wrong['stack']:g} mm of leather{where}"))
    out += _holes(mine)
    return [f for f in out if not only or f.rule in only]


def _said(rule, bad, message, plain, value=None):
    from .checks import FAIL, WARN, Finding

    return Finding(rule, FAIL if bad else WARN, message, plain=plain[:1].upper() + plain[1:], value=value)


def _edges(piece, name, limits):
    """Holes too close to the edge, where the thread or a rivet pulls through, and to each other."""
    from scipy.spatial import cKDTree

    from . import outlines

    out, worst = [], None
    for n, (look, loops) in enumerate(piece.hide.areas):
        holes = [h for h in piece.hide.holes if h["area"] == n]
        if not holes or (piece.hide.kind == "mold" and look.section is None):
            continue
        at = np.array([h["at"] for h in holes])
        for loop in loops:
            far = outlines.between(at, loop)
            for h, d in zip(holes, far):
                left = max(limits["edge"] * piece.hide.thick, limits["least"]) if h["kind"] == "stitch" else limits["punch"]
                need = h["d"] / 2 + left
                if d < need - 0.05 and (worst is None or d - need < worst[0] - worst[1]):
                    worst = d, need, h["kind"]
        flat = look.flat(at)
        if len(at) > 1:
            near, who = cKDTree(flat).query(flat, k=2)
            left = [d - (holes[k]["d"] + holes[int(j)]["d"]) / 2 for k, (d, j) in enumerate(zip(near[:, 1], who[:, 1]))]
            if min(left) < limits["between"]:
                out.append(_said("leather_holes", True, f"{name} has {min(left):.1f} mm of leather between two holes, and it tears like a stamp there. Leave {limits['between']:g} mm or more: a wider spacing, or a seam that ends before the other one starts", f"{name} has two holes only {max(0.0, min(left)):.1f} mm apart, so it can tear there", round(min(left), 2)))
    if worst:
        d, need, kind = worst
        what = "a stitch" if kind == "stitch" else "a rivet or snap"
        out.append(_said("leather_edge", True, f"{name} has {what} {d:.1f} mm from an edge or a cut-out, to the middle of its hole. In {piece.hide.thick:g} mm leather that needs {need:.1f} mm, or it pulls out. Move the line in or make the piece bigger", f"{name} has {what} too close to the edge, {d:.1f} mm where it needs {need:.1f} mm", round(d, 2)))
    return out


def _folds(piece, name, mark, limits):
    look = piece.hide.areas[0][0]
    if look.section is None or piece.hide.kind == "mold":
        return []
    out, thick = [], look.section.thick
    ends = look.section.ends
    for n, (long, turn, radius) in enumerate(look.section.legs):
        here = float(look.section.thickness(np.array([ends[n] + long / 2]))[0])
        if abs(turn) < math.radians(60) or here <= limits["thin"]:
            continue
        # How far its outside is drawn out, wherever the true length lies.
        if radius / here < limits["bend"] - 1e-6:
            thinner = max(limits["thin"], min(thick, radius / limits["bend"]))
            out.append(_said("leather_fold", False, f"{name} turns {abs(math.degrees(turn)):.0f} degrees with {radius:.1f} mm inside, in {here:g} mm leather. The smooth side can crack there. skive={{{n}: {max(1.0, thinner):.1f}}} thins it first, or give the bend a bigger radius. Tell the person to dampen it before they fold it", f"{name} is folded tightly for {here:g} mm leather, so the smooth side can crack. Thin the fold, dampen it first, and try a scrap", round(radius / here, 2)))
            break
    return out


def _forming(piece, name, mark, limits):
    out = []
    pulled, pushed = stretched(piece)
    tight = piece.hide.notes.get("tightest", math.inf)
    if piece.hide.kind == "mold":
        from .leather_known import tanned

        if mark is not None and mark.material and tanned(mark.material) == "chrome":
            out.append(_said("leather_forming", True, f"{name} is formed wet, and {mark.material} springs back flat. Use vegetable-tanned leather for it", f"{name} can’t be formed from {mark.material}: only vegetable-tanned leather keeps the shape"))
        if pushed > limits["pucker"]:
            out.append(_said("leather_forming", False, f"{name} has {pushed:.0%} more leather at a corner than fits there, so it puckers. A corner of what goes in with a bigger radius, a wider rim or a shallower pocket helps", f"{name} has {pushed:.0%} more leather than room at its tightest corner. Work it in wet, bit by bit, or it wrinkles", pushed))
    if piece.hide.kind == "mold" and pulled > limits["stretch"]:
        out.append(_said("leather_forming", False, f"{name} has to stretch {pulled:.0%} where its edge curves inward. Give what goes in a plainer outline there, or a narrower rim", f"{name} has to stretch {pulled:.0%} at its waist. Form that place first, while it is wettest", pulled))
    if piece.hide.kind == "gusset" and pulled > limits["flange"]:
        flange = piece.hide.notes["flange"]
        out.append(_said("leather_forming", False, f"the flange of {name} has to stretch {pulled:.0%} round a corner that turns with {tight:.0f} mm. Round the panel's corners more, {flange / 2 / limits['flange'] + flange:.0f} mm or more on the panel, or use a narrower flange. Otherwise the person dampens it, or cuts small notches there up to 2 mm from the stitches", f"the edge of {name} has to stretch {pulled:.0%} round the corners. Dampen it, or cut small notches there", pulled))
    return out


def _holes(mine):
    """Two pieces of one seam with different numbers of holes. leather_stitch() can't make that, but a piece left out of
    the assembly, or an older copy of it, does."""
    seams = {}
    for one in mine:
        name = getattr(one["solid"], "label", "") or "a piece"
        for seam in one["solid"].hide.seams:
            seams.setdefault(seam["id"], []).append((name, seam))
    out = []
    for rows in seams.values():
        if len(rows) == 1 and rows[0][1]["mine"] < 2 * rows[0][1]["holes"] and rows[0][1].get("with", 1) > 1:
            out.append(_said("leather_holes", True, f"{rows[0][0]} is sewn to a piece that isn't in the assembly with the same holes. Return the pieces leather_stitch() gave back, not the ones you put in", f"{rows[0][0]} has holes for a seam, and the other piece has none"))
    return out

