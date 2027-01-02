"""Print-in-place: several bodies that leave the printer as one print, already assembled.

A gear cartridge, a captive hinge or a chain prints with its moving bodies in place,
held apart by a gap the slicer keeps open. Everywhere else in nurb, a part in several
bodies is a mistake, two pieces nobody asked for, and the `solids` rule says so. This
is the declaration that the bodies are on purpose, and the gap is what the checks hold
it to: bodies that touch print fused, and a gap under the moving fit prints fused on
the next printer.

An assembly prints this way too, as one object with every piece where the assembly has it.
Its source says so by returning its pieces through the same call, and the person can say
otherwise in Print, which its card remembers as `in_place`. `settle` puts the two together,
and `builder.printing` hands out the one object in place of the pieces from there on.
"""

import contextvars
from dataclasses import dataclass, replace

MOVING = 0.3  # the fits table's moving pair: the least that frees on any printer

# The hinges drawn during this build. A body loses its attributes to the next boolean, so
# they are held here, and print_in_place finds whose knuckles they are from the geometry.
JOINTS = contextvars.ContextVar("nurb_joints", default=None)


def joined(**hinge):
    """Remember a hinge add_hinge drew, for print_in_place to turn into motion."""
    held = JOINTS.get()
    if held is not None:
        held.append(hinge)


def print_in_place(*bodies, gap=MOVING, tabs=False):
    """Bodies that print together already assembled, at least `gap` mm apart everywhere.

    Every body stands on the bed, because one that starts in the air has nothing to
    print on, and the gap is checked between every pair. Polish each body before
    passing it in; the result is the part to return. The set prints in one filament.

    In an assembly it takes the placed pieces, and they print together where they stand,
    each in its own color. A piece may stand on another, a gap above it.

    `tabs=True` says the small spots where they touch are there to be broken off.
    """
    from build123d import Compound, Shape, Solid

    from .assembly import _flatten, drawing

    bodies = _flatten(bodies)

    if gap < MOVING:
        raise ValueError(
            f"a {gap}mm gap prints fused on most printers: bodies that move apart need "
            f"{MOVING}mm or more, the fits table's moving pair"
        )
    if (rec := drawing()) is not None:
        return rec.print_together(bodies, float(gap), bool(tabs))
    for body in bodies:
        if not isinstance(body, Shape):
            raise ValueError(f"print_in_place(one, two) takes solids, and it got a {type(body).__name__}. A mesh can't print in place")
    solids = [s for b in bodies for s in ([b] if isinstance(b, Solid) else b.solids())]
    if len(solids) < 2:
        raise ValueError("print_in_place() needs two or more bodies; one body is an ordinary part")
    whole = Compound(children=solids)
    whole._nurb_in_place = float(gap)
    whole._nurb_tabs = bool(tabs)
    from .gridfinity import moved_along

    moved_along(bodies)
    made = JOINTS.get() or []
    whole._nurb_hinges, lost = _hinges(solids, made)
    if lost:
        whole._nurb_still = [f"{lost} of the {len(made)} hinges drawn here {'joins' if lost == 1 else 'join'} no two of these bodies in a way that can swing, so {'it is' if lost == 1 else 'they are'} neither checked nor shown moving. A body has to stay where add_hinge() left it"]
    return whole


def _hinges(solids, made):
    """(each hinge that joins two of these bodies: its axis and travel, and which bodies swing; how many do not).

    A body that was moved after add_hinge has no knuckle where the hinge was drawn, and one
    that is hinged all the way round a loop cannot swing by itself. Neither is a motion."""
    from build123d import Vector

    def owner(points):
        held = [i for i, s in enumerate(solids) if all(s.is_inside(Vector(*p)) for p in points)]
        return held[0] if len(held) == 1 else None

    links, lost = [], 0
    for hinge in made:
        fixed, moving = (owner([p for o, p in hinge["knuckles"] if o == who]) for who in ("fixed", "moving"))
        if fixed is None or moving is None or fixed == moving:
            lost += 1
            continue
        # Two hinges on one line, as at both ends of a lid, are one motion.
        twin = next((k for k in links if {k["fixed"], k["moving"]} == {fixed, moving} and _same_line(k, hinge)), None)
        if twin is None:
            links.append(dict(hinge, fixed=fixed, moving=moving))
        else:
            twin["reach"] = max(twin["reach"], hinge["reach"])
            if twin["moving"] == moving and (twin["axis"] - hinge["axis"]).length < 1e-6:
                twin["through"] = (max(twin["through"][0], hinge["through"][0]), min(twin["through"][1], hinge["through"][1]))
    out = []
    for link in links:
        swings, more = {link["moving"]}, True
        while more:  # what hangs off the moving body goes with it
            near = {e for k in links if k is not link for e in (k["fixed"], k["moving"]) if swings & {k["fixed"], k["moving"]}}
            more = bool(near - swings)
            swings |= near
        if link["fixed"] in swings:
            lost += 1
            continue
        lo, hi = link["through"]
        out.append(dict(
            origin=tuple(link["origin"]), axis=tuple(link["axis"]), reach=link["reach"],
            through=(min(0.0, float(lo)), max(0.0, float(hi))), moving=sorted(swings),
            # Held by no hinge, a captive peg or a chain: it can go along with either side.
            loose=sorted(set(range(len(solids))) - {e for k in links for e in (k["fixed"], k["moving"])}),
        ))
    return out, lost


def _same_line(a, b):
    way, across = a["axis"], b["origin"] - a["origin"]
    return way.cross(b["axis"]).length < 1e-6 and across.cross(way).length < 1e-3


def bodies(shape):
    """The bodies of a print-in-place part where they are now, each wrapped as a part.

    Read from the shape at check time, so a set turned over after it was declared is
    judged as it prints. Handed a bare solid, OCCT measures a point inside it as zero
    from the solid where the wall rule wants the distance to the surface, and spends
    five times as long getting there; wrapped, it answers like any part.
    """
    from build123d import Compound

    held = getattr(shape, "_nurb_bodies", None)
    if held is not None and held[0] == shape.location:
        return held[1]  # as the build left them, carrying their lettering
    return [Compound(children=[s]) for s in shape.solids()]


def checked_bodies(shape, check):
    """A translated copy of a clean body is clean. Recheck failures so their
    coordinates belong to each copy, and lettering because it carries its own rules."""
    clean, zones = set(), getattr(shape, "_nurb_grid", None)
    for i, body in enumerate(bodies(shape), 1):
        if zones:
            body._nurb_grid = zones  # a gridfinity foot is one in a set, too
        solid = body.solids()[0].wrapped
        rotation = solid.Location().Transformation().VectorialPart()
        axes = tuple(rotation.Column(i).Coord() for i in (1, 2, 3))
        key = (solid.TShape(), solid.Orientation(), axes)
        plain = getattr(body, "_nurb_text", None) is None
        if plain and key in clean:
            continue
        findings = check(body)
        if plain and not findings:
            clean.add(key)
        for finding in findings:
            yield i, finding


def findings(shape, ctx, meshes=None):
    """The gap between every pair of bodies, and every body on the bed."""
    from build123d import Vector

    from .assembly import _Meshes
    from .checks import FAIL, Finding, _span

    gap = shape._nurb_in_place
    parts = bodies(shape)
    up = Vector(*ctx.up).normalized()
    floor = min(_span(b, up)[0] for b in parts)
    found = []
    for i, body in enumerate(parts, 1):
        lift = _span(body, up)[0] - floor
        if lift > 0.05:
            found.append(
                Finding(
                    "in_place",
                    FAIL,
                    f"body {i} starts {lift:.2f}mm above the bed, with nothing under it to print on",
                    plain=f"one of the pieces starts {lift:.1f}mm in the air, so it has nothing to print on",
                    value=lift,
                    where=tuple(round(v, 2) for v in body.center()),
                )
            )
    meshes = meshes or _Meshes()
    for i, j, overlap, near in _too_close(parts, gap, meshes):
        if getattr(shape, "_nurb_tabs", False) and _spots(parts[i], parts[j], meshes):
            continue
        centre = (parts[i].center() + parts[j].center()) * 0.5
        said = "overlap" if overlap else f"are {near:.2f}mm apart"
        found.append(
            Finding(
                "in_place",
                FAIL,
                f"bodies {i + 1} and {j + 1} {said}, under the {gap:g}mm print_in_place() declares, so they print fused",
                plain=f"two of the pieces sit closer than {gap:g}mm and will print stuck together",
                value=near,
                where=tuple(round(v, 2) for v in centre),
            )
        )
    return found


def _gap(a, b, far):
    return a.min_gap(b, far)


def _too_close(parts, gap, meshes):
    """(i, j, whether they overlap, how far apart) for every pair of `parts` under `gap`."""
    import numpy as np

    from .assembly import _matrix
    from .checks import _box

    known = {}
    # Mesh the underlying solids: each wrapper is unique even when all
    # the links in a chain share the same geometry.
    placed = {}

    def mesh(i):
        if i not in placed:
            placed[i] = meshes(parts[i].solids()[0])
        return placed[i]

    boxes = [_box(b) for b in parts]
    for i in range(len(parts)):
        for j in range(i + 1, len(parts)):
            # A chain of links is mostly pairs far apart; their boxes say so without a mesh.
            p, q = boxes[i], boxes[j]
            if any(
                lo2 - hi1 >= gap or lo1 - hi2 >= gap
                for lo1, hi1, lo2, hi2 in zip(p.min, p.max, q.min, q.max)
            ):
                continue
            # Two links of a chain stand to each other like the two before them, and are as far apart.
            one, other = (parts[k].solids()[0] for k in (i, j))
            stand = np.round(np.linalg.inv(_matrix(one)) @ _matrix(other), 6) + 0.0
            pair = (one.wrapped.TShape(), other.wrapped.TShape(), one.wrapped.Orientation(), other.wrapped.Orientation(), stand.tobytes())
            if pair not in known:
                a, b = mesh(i), mesh(j)
                overlap = (a ^ b).volume() > 0.01
                # min_gap returns the search radius when nothing is closer.
                # Searching beyond the declared gap only adds triangle pairs.
                known[pair] = overlap, 0.0 if overlap else _gap(a, b, gap)
            overlap, near = known[pair]
            if near < gap - 0.02:
                yield i, j, overlap, near


# A tab somebody breaks off is no wider than this where it touches. Faces that lie on each other,
# edges and tight pins all came out at 10 mm or more, and real tabs under 1.
SPOT = 2.5


def _spots(one, other, meshes):
    """In how many small, separate spots two pieces touch, or 0 when they lie on each other
    anywhere: one is pushed a hair into the other each way, and what they share is where."""
    import math

    a, b = (meshes(piece.solids()[0]) for piece in (one, other))
    found = []
    for push in ((0, 0, 0), *(tuple(0.05 * way * (k == axis) for k in range(3)) for axis in range(3) for way in (1, -1))):
        for spot in (a ^ b.translate(push)).decompose():
            box = spot.bounding_box()
            low, high = box[:3], box[3:]
            if spot.volume() < 1e-5:
                continue
            if max(h - l for l, h in zip(low, high)) > SPOT:
                return 0
            middle = [(l + h) / 2 for l, h in zip(low, high)]
            if all(math.dist(middle, seen) > 0.3 for seen in found):
                found.append(middle)
    return len(found)


# ---- an assembly that prints as one object ----


@dataclass(frozen=True)
class Pieces:
    """What an assembly printed in place is made of: (name, solid) where each stands."""

    pieces: tuple
    gap: float
    tabs: bool = False  # the small spots where they touch are meant to break off

    def __deepcopy__(self, memo):
        return self  # a move of the whole makes a new one, in `moved`

    def bodies(self):
        """(name, body) for each separate body: a chain placed as one piece is all its links."""
        return [
            (name, body) for name, piece in self.pieces
            for body in (bodies(piece) if getattr(piece, "_nurb_in_place", None) else [piece])
        ]


def pieces_of(shape):
    """The `Pieces` of an assembly that prints as one object, or None for anything else."""
    return getattr(shape, "_nurb_set", None)


def _joined(pieces, gap, tabs=False):
    import copy

    from build123d import Compound

    out = Compound(children=[copy.copy(piece) for _, piece in pieces])
    out._nurb_set = Pieces(tuple(pieces), gap, tabs)
    return out


def moved(shape, location):
    """`location * shape` for an assembly printed in place, every piece with its own colors along."""
    from .color import moved as piece_moved

    held = pieces_of(shape)
    out = _joined([(name, piece_moved(piece, location)) for name, piece in held.pieces], held.gap, held.tabs)
    out.label = shape.label
    if hasattr(shape, "_nurb_print"):
        out._nurb_print = shape._nurb_print
    return out


def can_choose(shape):
    """Whether this assembly can print either way: two or more pieces, every one a print of its own."""
    scene = getattr(shape, "_nurb_scene", None)
    if scene is None or not _all_prints(shape):
        return False
    return len(scene.instances) > 1 and all(getattr(s, "_nurb_instances", ()) for s in [h.solid for h in scene.hinges] + scene.statics)


def _all_prints(shape):
    from . import making
    from .builder import printed_parts
    from .printsettings import carried

    # A spiral wall is one outline a layer, so it can't share its layers with another piece.
    return making.leaves(shape) is None and not any(getattr(carried(leaf), "vase", False) for _, _, leaf in printed_parts(shape))


def settle(shape, ctx, path):
    """Work out whether an assembly prints in place, by its card or else its source, and keep
    the one object it prints as on its scene."""
    scene = getattr(shape, "_nurb_scene", None)
    if scene is None or scene.settled == repr(ctx):
        return
    scene.settled, scene.whole = repr(ctx), None
    if not (scene.in_place if ctx.in_place is None else ctx.in_place) or not _all_prints(shape):
        return
    from .assembly import PrintInstance
    from .builder import printed_parts
    from .color import settled
    from .printsettings import Print, carried

    found = [(_spoken(getattr(leaf, "label", "") or name), settled(leaf)) for _, name, leaf in printed_parts(shape)]
    if len(found) < 2:
        return
    names, count = [name for name, _ in found], {}
    for i, name in enumerate(names):
        count[name] = count.get(name, 0) + 1
        if names.count(name) > 1:
            found[i] = f"{name} {count[name]}", found[i][1]
    whole = _joined(found, scene.in_place or MOVING, scene.tabs)
    if any(getattr(carried(piece), "supports", False) for _, piece in found):
        whole._nurb_print = Print(supports=True)
    if ctx.in_place and not scene.in_place and not _says_side(path):
        # Nobody drew it to print like this, so it goes on a side that needs no support, if there is one.
        ctx = replace(ctx, up=best_side(whole, ctx))
    scene.whole = PrintInstance(str(path), solid=whole, ctx=ctx)


def _spoken(name):
    name = " ".join(name.replace("_", " ").replace("-", " ").split()) or "piece"
    return name[:1].upper() + name[1:]


def _says_side(path):
    from .checks import settings

    try:
        block = settings(path)
    except ValueError:
        return False
    return "up" in {**block.get("printer", {}), **block.get("part", {})}


def best_side(whole, ctx):
    """The build direction it prints in: as drawn, unless that needs support and another side
    needs none. Fewer is no reason to turn it, because support between moving pieces never
    comes out, and somebody may have drawn it for this side."""
    from build123d import Vector

    from . import checks
    from .orient import fixed
    from .sides import Z_UP

    def clean(turned):
        return not any(f.severity == checks.FAIL for f in _unsupported(whole, turned))

    if fixed(whole) or not any(f.severity == checks.FAIL for f in _hanging(whole, replace(ctx, up=Z_UP))):
        return Z_UP
    for down, *_ in checks.SIDES:
        up = tuple(-v + 0.0 for v in down)
        turned, along = replace(ctx, up=up), Vector(*up)
        low, high = checks._span(whole, along)
        if high - low <= ctx.bed[2] and not checks.stability(whole, turned) and clean(turned) and checks._fits_rotated(whole, ctx.bed, along):
            return up
    return Z_UP


# How far a layer can fall onto the piece below and still print on it: two or three layers.
DROP = 0.6
JUDGED = ("in_place", "build_volume", "stability", "overhang", "floating", "orientation")


def judge(shape, ctx, only=None):
    """The checks for an assembly printed in place, as the one print it is. Each piece's own
    build has the rest: walls, slivers, hardware."""
    from . import checks
    from .checks import FAIL, WARN, Finding
    from .sides import Z_UP

    def wanted(name):
        return not only or name in only

    held = pieces_of(shape)
    parts = held.bodies()
    found = []
    if wanted("in_place"):
        found += _touching(parts, held)
    for name in ("build_volume", "stability"):
        if wanted(name):
            found += checks.RULES[name](shape, ctx)
    found += [f for f in _hanging(shape, ctx) if wanted(f.rule)] if wanted("overhang") or wanted("floating") else []
    if wanted("orientation") and tuple(ctx.up) == Z_UP and any(f.severity == FAIL and f.rule in ("overhang", "floating") for f in found) and (up := best_side(shape, ctx)) != Z_UP:
        side, plain, turn = next(rest for down, *rest in checks.SIDES if tuple(-v + 0.0 for v in down) == up)
        found.append(Finding(
            "orientation", WARN,
            f"needs support as drawn, and none printed {side}. Turn the pieces together to stand it that way, {turn}, then build again",
            plain=f"needs support standing like this. Printed {plain}, it needs none",
        ))
    return found


def _touching(parts, held):
    """Pieces that would fuse, one finding for each way they do, naming the pairs."""
    from .assembly import _Meshes
    from .checks import FAIL, WARN, Finding

    kinds, meshes = {}, _Meshes()
    for i, j, overlap, near in _too_close([body for _, body in parts], held.gap, meshes):
        count = _spots(parts[i][1], parts[j][1], meshes) if near < 0.02 else 0
        if count and held.tabs:
            continue
        kind = "spots" if count else "overlap" if overlap else "touch" if near < 0.02 else "close"
        kinds.setdefault(kind, []).append((i, j, near, count))
    found = []
    for kind in ("overlap", "touch", "close", "spots"):
        if not (rows := kinds.get(kind)):
            continue
        pairs = list(dict.fromkeys(f"{parts[i][0]} and {parts[j][0]}" for i, j, *_ in rows))
        apart = sorted({f"{near:.2g}" for *_, near, _ in rows}, key=float)
        how = f"are {' to '.join(dict.fromkeys((apart[0], apart[-1])))} mm apart" if kind == "close" else kind

        if kind == "spots":  # which pieces, because a tab is nobody's mistake to look for
            pairs = list(dict.fromkeys(parts[k][0] for i, j, *_ in rows for k in (i, j)))

        def said(names):
            if kind == "spots":
                n = sum(count for *_, count in rows)
                return f"{names} touch in {f'{n} small spots' if n > 1 else 'one small spot'}. That's right for tabs you break off, otherwise leave {held.gap:g} mm"
            ends = {"overlap": "would print as one piece", "touch": "would print stuck together", "close": "could print stuck together"}[kind]
            return f"{names} {how}, so they {ends}. They need {held.gap:g} mm between them"

        i, j, near, _ = rows[0]
        centre = (parts[i][1].center() + parts[j][1].center()) * 0.5
        few = pairs if len(pairs) < 4 else [*pairs[:2], f"{len(pairs) - 2} more {'pieces' if kind == 'spots' else 'pairs'}"]
        found.append(Finding(
            "in_place", FAIL if kind == "overlap" else WARN, said(_listed(pairs)), plain=said(_listed(few)),
            value=near, where=tuple(round(v, 2) for v in centre),
        ))
    return found


def _listed(names):
    return names[0] if len(names) == 1 else f"{', '.join(names[:-1])}, and {names[-1]}"


def _hanging(shape, ctx):
    """All of `_unsupported`, worked out once for a print: the side, the checks and Print ask in turn."""
    from .checks import once

    return once(shape, ("hanging", repr(ctx)), lambda: list(_unsupported(shape, ctx)))


def _unsupported(shape, ctx):
    """What would print over nothing, piece by piece, with the tops of the other pieces to land on."""
    from functools import partial

    from build123d import Vector

    from . import checks

    parts = pieces_of(shape).bodies()
    up = Vector(*ctx.up).normalized()
    bed = checks._span(shape, up)[0]
    beneath = _Beneath([body for _, body in parts], up, ctx)
    for name, body in parts:
        low = checks._span(body, up)[0]
        if low > bed + 0.05 and not beneath.lands(body):
            yield checks.Finding(
                "floating", checks.FAIL, f"{name} starts {low - bed:.1f} mm above the bed, with nothing under it to print on",
                value=round(low - bed, 2), where=tuple(round(v, 2) for v in body.center()),
            )
            continue
        drooping = False
        for rule in ("overhang", "floating"):
            # A corner of an underside that droops is that underside again.
            for f in [] if drooping else getattr(checks, rule)(checks.judged(body), ctx, bed, partial(getattr(beneath, rule), body)):
                drooping = drooping or f.severity == checks.FAIL
                yield replace(f, message=f"{name}: {f.message}", plain=f"{name}: {f.said}")


class _Beneath:
    """What an underside lands on when several pieces print together: the top of whatever is
    no more than DROP below it, seen along the build direction."""

    def __init__(self, bodies, up, ctx):
        import numpy as np

        from . import builder

        side = np.cross(tuple(up), (1, 0, 0) if abs(up.X) < 0.9 else (0, 1, 0))
        side = side / np.linalg.norm(side)
        self.axes = np.stack([side, np.cross(tuple(up), side), tuple(up)])
        self.ctx = ctx
        self.ledge = max(ctx.overhang_reach, 1.42 * 1.15 * ctx.cosmetic_chamfer)  # as the overhang rule has it
        self.triangles = {}
        for body in bodies:
            points, faces, _ = builder._triangulate(body, 0.1)
            if len(faces):
                self.triangles[id(body)] = (np.asarray(points) @ self.axes.T)[np.asarray(faces)]
        self.tops = np.concatenate([self._facing(t, 1) for t in self.triangles.values()])

    @staticmethod
    def _facing(triangles, way, least=0.05):
        import numpy as np

        normal = np.cross(triangles[:, 1] - triangles[:, 0], triangles[:, 2] - triangles[:, 0])
        length = np.linalg.norm(normal, axis=1)
        return triangles[normal[:, 2] * way > least * np.maximum(length, 1e-12)]

    @staticmethod
    def _heights(triangles, at):
        """The height of every triangle at every (x, y) in `at`, nan where it does not reach."""
        import numpy as np

        a, b, c = (triangles[:, i] for i in range(3))
        one, two = b[:, :2] - a[:, :2], c[:, :2] - a[:, :2]
        off = at[:, None] - a[None, :, :2]
        area = one[:, 0] * two[:, 1] - one[:, 1] * two[:, 0]
        with np.errstate(divide="ignore", invalid="ignore"):
            u = (off[..., 0] * two[:, 1] - off[..., 1] * two[:, 0]) / area
            v = (one[:, 0] * off[..., 1] - one[:, 1] * off[..., 0]) / area
            z = a[:, 2] + u * (b[:, 2] - a[:, 2]) + v * (c[:, 2] - a[:, 2])
            return np.where((u >= -1e-6) & (v >= -1e-6) & (u + v <= 1 + 1e-6), z, np.nan)

    def on(self, points):
        """Whether each of `points`, turned the way it prints, lands on something."""
        import numpy as np

        low, high = points.min(axis=0), points.max(axis=0)
        t = self.tops
        near = t[((t.min(axis=1) <= high + 0.05) & (t.max(axis=1) >= low - (0, 0, DROP))).all(axis=1)]
        out = np.zeros(len(points), dtype=bool)
        for start in range(0, len(near), 2000):
            under = points[:, 2:3] - self._heights(near[start : start + 2000], points[:, :2])
            out |= ((under > -0.05) & (under <= DROP)).any(axis=1)
        return out

    def _within(self, triangles, points):
        """Whether each point is inside a closed body: an odd number of its walls are above it."""
        import numpy as np

        low, high = points.min(axis=0), points.max(axis=0)
        near = triangles[(triangles.max(axis=1) >= low).all(axis=1) & (triangles.min(axis=1)[:, :2] <= high[:2]).all(axis=1)]
        out = np.zeros(len(points), dtype=int)
        for start in range(0, len(near), 2000):
            # A hair to the side, so no point is on the edge two triangles share.
            out += (self._heights(near[start : start + 2000], points[:, :2] + (3.7e-5, 7.1e-5)) > points[:, 2:3]).sum(axis=1)
        return out % 2 == 1

    def lands(self, body):
        """Whether the lowest of this body stands on another."""
        import numpy as np

        t = self.triangles[id(body)]
        t = t[t[:, :, 2].min(axis=1) < t[:, :, 2].min() + 0.05]
        n = 6
        mix = np.array([(i, j, n - i - j) for i in range(n + 1) for j in range(n + 1 - i)]) / n
        points = np.einsum("pk,tkx->ptx", mix, t).reshape(-1, 3)
        points = points[points[:, 2] < t[:, :, 2].min() + 0.05]
        # One spot in each half millimeter says as much as all of them.
        points = points[np.unique(np.round(points[:, :2] * 2), axis=0, return_index=True)[1]]
        return any(self.on(points[start : start + 200]).any() for start in range(0, len(points), 200))

    def floating(self, body, spot):
        """Whether a low point of this body stands on another, or a ledge's width beside where it does."""
        import numpy as np

        turn = np.radians(np.arange(0, 360, 45))
        around = np.stack([np.cos(turn), np.sin(turn), np.zeros(8)], axis=1)
        return bool(self.on(self.axes @ np.array(tuple(spot)) + np.concatenate([around * by for by in (0, 0.05, self.ledge / 2, self.ledge)])).any())

    def overhang(self, body, face):
        """Whether what is below this underside carries it: on the way to it from any spot is
        a bridge this printer spans, or a ledge too short to droop."""
        import numpy as np

        points, faces = face.tessellate(0.1, 0.2)
        t = (np.array([tuple(p) for p in points]) @ self.axes.T)[np.array(faces)]
        steep = self._facing(t, -1, np.sin(np.radians(self.ctx.overhang_limit)) + 1e-6)
        if not len(steep):
            return False
        low, high = steep.min(axis=(0, 1))[:2], steep.max(axis=(0, 1))[:2]
        pitch = np.maximum((high - low) / 40, 0.4)
        xs, ys = (np.arange(low[k] - pitch[k] / 2, high[k] + pitch[k], pitch[k]) for k in (0, 1))
        grid = np.stack(np.meshgrid(xs, ys, indexing="ij"), axis=-1).reshape(-1, 2)
        z = np.full(len(grid), np.nan)
        for start in range(0, len(steep), 2000):
            z = np.fmin(z, np.fmin.reduce(self._heights(steep[start : start + 2000], grid), axis=1))
        there = ~np.isnan(z)
        if not there.any():
            return False
        carried = np.zeros(len(grid), dtype=bool)
        carried[there] = self.on(np.column_stack([grid, z])[there])
        if not carried.any():
            return False
        shape = len(xs), len(ys)
        there, carried, z = there.reshape(shape), carried.reshape(shape), z.reshape(shape)
        # Where the face ends against its own piece, that end is held as well: an arm from its
        # hub to a piece it rests on is a bridge.
        beside = np.full(shape, np.nan)
        for to, of in ((slice(None, -1), slice(1, None)), (slice(1, None), slice(None, -1))):
            for a, b in (((to, slice(None)), (of, slice(None))), ((slice(None), to), (slice(None), of))):
                beside[a] = np.where(there[a] | ~there[b], beside[a], z[b])
        ends = ~np.isnan(beside)
        if ends.any():
            carried[ends] |= self._within(self.triangles[id(body)], np.column_stack([grid.reshape(*shape, 2)[ends], beside[ends] - 0.1]))
        fine = carried.copy()
        for axis in (0, 1):
            ways = [self._reach(there, carried, axis, back) * pitch[axis] for back in (False, True)]
            fine |= (ways[0] + ways[1] <= self.ctx.bridge_limit) | (np.minimum(*ways) <= self.ledge)
        return float((there & ~fine).sum()) * pitch[0] * pitch[1] <= 1.0

    @staticmethod
    def _reach(there, carried, axis, back):
        """How many steps along `axis` from each spot to one that is carried, over the face only."""
        import numpy as np

        a, b = (np.moveaxis(x, axis, 0) for x in (there, carried))
        if back:
            a, b = a[::-1], b[::-1]
        out = np.full(a.shape, np.inf)
        before = np.full(a.shape[1:], np.inf)
        for i in range(len(a)):
            before = np.where(b[i], 0.0, np.where(a[i], before + 1, np.inf))
            out[i] = before
        return np.moveaxis(out[::-1] if back else out, 0, axis)
