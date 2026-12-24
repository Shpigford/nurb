"""A piece for a cutting machine like a Cricut, read off its solid in the build: the lines cut through it and
the lines it folds on. The kernel's half of `cutter.py`.

A blade follows a line, so the piece is flat, one thickness and cut straight through. Unlike a laser's, one
piece can be several shapes that belong together, like the letters of a label: a sticky or iron-on film keeps
them in place on its backing. A fold is a hairline groove, which `score` cuts, because geometry is what the
person sees and what survives being moved, copied and placed.
"""

import math

from . import checks, outlines

# How wide the groove that stands for a fold is, how deep as a share of the sheet, and what still counts as one.
GROOVE = 0.4
DEEP = 0.4
HAIR = 1.0


def score(piece, *lines):
    """Mark where a flat piece folds, for a cutting machine that scores it. Returns the piece.

    piece: flat on the ground, facing up, as the net is before it is folded.
    lines: each ((x1, y1), (x2, y2)), from end to end of the fold.
    """
    from build123d import Box, Location, Pos

    if getattr(piece, "_nurb_made", None) is not None:
        raise ValueError("score() cuts into the piece, so call made() on what it returns")
    if not lines:
        raise ValueError("score() needs the lines to fold on, like score(net, ((0, 20), (80, 20)))")
    box = piece.bounding_box()
    if box.size.Z > min(box.size.X, box.size.Y):
        raise ValueError("score() is for a flat piece lying on the ground. Score it before you stand it up")
    deep = DEEP * box.size.Z
    gone = []
    for line in lines:
        try:
            (x1, y1), (x2, y2) = ((float(x), float(y)) for x, y in line)
        except (TypeError, ValueError):
            raise ValueError(f"score(): a line is ((x1, y1), (x2, y2)), not {line!r}") from None
        long = math.hypot(x2 - x1, y2 - y1)
        if long < 2:
            raise ValueError("score(): a fold is at least 2 mm long")
        at = Location(((x1 + x2) / 2, (y1 + y2) / 2, box.max.Z), (0, 0, math.degrees(math.atan2(y2 - y1, x2 - x1))))
        # Only where there is card on both sides: the rest of a line drawn across the net runs along its edge.
        sides = [_along(piece, at * Pos(0, way * GROOVE / 4, 0) * Box(long, GROOVE / 2, 2 * deep), at) for way in (1, -1)]
        for low, high in ((max(a, c), min(b, d)) for a, b in sides[0] for c, d in sides[1]):
            if high - low > 1:
                gone.append(at * Pos((low + high) / 2, 0, 0) * Box(high - low, GROOVE, 2 * deep))
    if not gone:
        raise ValueError("score(): none of that is on the piece. Give the lines where the net lies, each across it")
    out = piece.cut(*(s for one in gone for s in one.solids()))
    return out


def _along(piece, strip, at):
    """[(from, to)] along a fold where the piece fills this strip beside it."""
    from build123d import Vertex

    met = piece & strip
    out = []
    for body in met.solids() if met else ():
        if body.volume > 1e-6:
            xs = [(at.inverse() * Vertex(v)).X for v in map(tuple, body.vertices())]
            out.append((min(xs), max(xs)))
    return out


def read(solid, around=(), frames=None, upright=False):
    """What to cut, seen from the side people look at, or {"problem": why nurb can't say}:
    {size, thick, bodies: [{outline, holes}], scores: [[[u, v], [u, v]]], at}. `at` puts it back where it is
    drawn. `around` is what else is in the design: a sticker's front is the side away from what it is on. `upright`
    keeps it the way it is drawn, so that layers lie on their mats as they lie on each other."""
    from .meshpart import Mesh

    if isinstance(solid, Mesh) or not hasattr(solid, "wrapped"):
        return {"problem": "it is a mesh, and a cutting file needs a solid with flat faces"}
    found = checks.kept(solid, "cutter", lambda: _read(solid.moved(solid.location.inverse())))
    if "problem" in found:
        return found
    return _seen(found, solid.location, around, {} if frames is None else frames, upright)


def _read(solid):
    from . import panels

    try:
        return _described(solid)
    except panels._Cannot as why:
        return {"problem": str(why)}
    except Exception as exc:
        return {"problem": f"nurb could not read its shape ({type(exc).__name__})"}


def _described(solid):
    """The piece laid flat, with nothing decided yet about which way is up on the page."""
    from build123d import GeomType, Location, Plane

    from . import laser_read, panels

    no = panels._Cannot
    bodies = solid.solids()
    planes = [f for body in bodies for f in body.faces() if f.geom_type == GeomType.PLANE]
    if not planes:
        raise no("it isn't flat")
    biggest = max(planes, key=lambda f: f.area)
    ground = Plane(origin=biggest.center(), z_dir=biggest.normal_at(biggest.center())).location
    laid = [body.moved(ground.inverse()) for body in bodies]
    boxes = [body.bounding_box() for body in laid]
    low, high = boxes[0].min.Z, boxes[0].max.Z
    thick = high - low
    if any(abs(b.min.Z - low) > 1e-3 or abs(b.max.Z - high) > 1e-3 for b in boxes):
        raise no("its shapes aren't all in one flat layer. Give each color or layer its own made()")
    floors, out = [], []
    for body in laid:
        level = [(f, f.normal_at(f.center()).Z, f.center().Z) for f in body.faces() if f.geom_type == GeomType.PLANE and abs(f.normal_at(f.center()).Z) > 1 - 1e-7]
        if not all(laser_read._square(f) for f in body.faces()):
            raise no("it isn't flat with square edges. A blade cuts straight down, so leave out bevels and rounded edges")
        floors += [(f, 1 if way > 0 else -1, high - z if way > 0 else z - low) for f, way, z in level if low + 1e-3 < z < high - 1e-3]
        out.append({way: [f for f, up, z in level if up * way > 0 and abs(z - end) < 1e-3] for way, end in ((1, high), (-1, low))})
    facing = {way for _, way, _ in floors}
    if len(facing) > 1:
        raise no("it has folds on both faces. Score them all on one, since the machine only reaches one side")
    if any(d > 0.5 * thick + 1e-6 for *_, d in floors):
        raise no("it has something cut partway through. A blade cuts right through, and only score() marks a fold")
    front = facing.pop() if facing else 0
    shapes, free = [], []
    for faces in out:
        back = faces[-front or -1]
        if len(back) != 1:
            raise no("it isn't flat and one thickness")
        flat = back[0].moved(Location((0, 0, -back[0].center().Z)))
        loops = [panels._traced(wire, free) for wire in (flat.outer_wire(), *flat.inner_wires()) if not _seam(wire)]
        loops = [outlines.ring(c) if (c := outlines.circle(loop)) else loop for loop in loops]
        shapes.append({"outline": loops[0], "holes": loops[1:]})
    lines = []
    if floors:
        grooves = []
        for f, _, _ in floors:
            f = f.moved(Location((0, 0, -f.center().Z)))
            grooves += [panels._traced(wire, free) for wire in (f.outer_wire(), *f.inner_wires())]
        lines = folds(grooves)
        if lines is None:
            raise no("it has a recess that isn't a fold. A cutting machine only cuts through and scores straight lines, so cut that right through or leave it out")
    # Letters stay as they are drawn. One shape alone lies along its longest side, whatever way it was drawn.
    turn = panels._square(flat) if len(shapes) == 1 else 0.0
    import numpy as np

    at = panels._matrix(ground)
    lift = np.eye(4)
    lift[2, 3] = low
    return {"bodies": shapes, "folds": lines, "thick": thick, "front": front, "turn": turn, "at": at @ lift}


def _seam(wire):
    from build123d import GeomType

    edges = wire.edges()
    return len(edges) < 3 and all(e.geom_type == GeomType.LINE for e in edges)


def folds(loops):
    """[[p, q], ...] for the middles of these hairline grooves, or None when some of them is no such thing. Two
    sides that face each other a hair apart are a fold, and one broken where another crosses it is still one."""
    runs = []
    for loop in loops:
        for n, c in enumerate(loop):
            after = loop[(n + 1) % len(loop)]
            if len(c) == 2 and math.dist(c, after[:2]) > 1e-3:
                runs.append((c[:2], after[:2]))
    found = []
    for n, (a, b) in enumerate(runs):
        far = math.dist(a, b)
        way = (b[0] - a[0]) / far, (b[1] - a[1]) / far
        for c, d in runs[n + 1 :]:
            long = math.dist(c, d)
            if (d[0] - c[0]) / long * way[0] + (d[1] - c[1]) / long * way[1] > -1 + 1e-6:
                continue
            off = (c[0] - a[0]) * -way[1] + (c[1] - a[1]) * way[0]
            if not 0.05 < abs(off) <= HAIR:
                continue
            ends = sorted((p[0] - a[0]) * way[0] + (p[1] - a[1]) * way[1] for p in (c, d))
            low, high = max(0.0, ends[0]), min(far, ends[1])
            if high - low > abs(off) * 0.5:
                found.append(([a[0] + way[0] * low - way[1] * off / 2, a[1] + way[1] * low + way[0] * off / 2], [a[0] + way[0] * high - way[1] * off / 2, a[1] + way[1] * high + way[0] * off / 2], abs(off)))
    lines = []
    for p, q, wide in sorted(found, key=lambda f: -math.dist(f[0], f[1])):
        for line in lines:
            joined = _run_on(line, (p, q), 1.6 * wide)
            if joined:
                line[:] = joined
                break
        else:
            lines.append([p, q])
    # Joining two can bring a third into reach.
    merged = True
    while merged:
        merged = False
        for n, line in enumerate(lines):
            for other in lines[n + 1 :]:
                if joined := _run_on(line, other, 1.6 * HAIR):
                    line[:] = joined
                    lines.remove(other)
                    merged = True
                    break
            if merged:
                break
    import manifold3d
    import numpy as np

    area = lambda rings, rule: manifold3d.CrossSection([np.asarray(r, dtype=float) for r in rings], rule)  # noqa: E731
    drawn = area([outlines.corners(loop, 0.01) for loop in loops], manifold3d.FillRule.EvenOdd)
    wide = max((w for *_, w in found), default=0.0)
    swept = area([_strip(p, q, wide) for p, q in lines], manifold3d.FillRule.NonZero) if lines else area([], manifold3d.FillRule.NonZero)
    if (drawn - swept).area() > 2 * wide * wide * max(1, len(lines)) or (swept - drawn).area() > 2 * wide * wide * max(1, len(lines)) ** 2:
        return None
    return sorted(([list(p), list(q)] for p, q in lines), key=lambda l: (round(l[0][1], 2), round(l[0][0], 2)))  # noqa: E741


def _strip(p, q, wide):
    far = math.dist(p, q)
    x, y = (q[0] - p[0]) / far * wide / 2, (q[1] - p[1]) / far * wide / 2
    # To the left, so the strips of two that cross add up.
    return [(p[0] + y, p[1] - x), (q[0] + y, q[1] - x), (q[0] - y, q[1] + x), (p[0] - y, p[1] + x)]


def _run_on(one, other, gap):
    """Two pieces of one line as one, when they lie on it and are no further apart than `gap`."""
    (a, b), (c, d) = one, other
    far = math.dist(a, b)
    way = (b[0] - a[0]) / far, (b[1] - a[1]) / far
    off = [abs((p[0] - a[0]) * -way[1] + (p[1] - a[1]) * way[0]) for p in (c, d)]
    if max(off) > 0.02:
        return None
    ends = sorted((p[0] - a[0]) * way[0] + (p[1] - a[1]) * way[1] for p in (c, d))
    if ends[0] > far + gap or ends[1] < -gap:
        return None
    low, high = min(0.0, ends[0]), max(far, ends[1])
    return [[a[0] + way[0] * low, a[1] + way[1] * low], [a[0] + way[0] * high, a[1] + way[1] * high]]


def _seen(found, location, around, frames, upright):
    """The same piece from its front and the right way up, with its corner at (0, 0)."""
    import numpy as np

    from . import panels

    at = panels._matrix(location) @ found["at"]
    front = found["front"] or _front(found, at, at[:3, 2], around)
    # A copy lies on the mat like the first one, however it is turned in the design, or it would be another piece.
    key = id(found), front, upright
    if key not in frames:
        frames[key] = _framed(found, at, front, upright)
    size, bodies, lines, frame = frames[key]
    return {"size": list(size), "thick": found["thick"], "bodies": bodies, "scores": lines, "at": at @ frame}


def _framed(found, at, front, upright):
    """(size, bodies, folds, where this frame is in the flat reading) for a piece seen from its front."""
    import numpy as np

    over = np.diag([1.0, 1.0, 1.0, 1.0])
    if front < 0:
        # Seen from below, x runs the other way.
        over = np.array([[-1, 0, 0, 0], [0, 1, 0, 0], [0, 0, -1, found["thick"]], [0, 0, 0, 1]], dtype=float)
    seen = at @ over
    up = np.array([0, 0, 1.0]) if abs(seen[2, 2]) < 0.7 else np.array([0, 1.0, 0])

    def turned(spin):
        c, s = math.cos(-spin), math.sin(-spin)
        flip = -1.0 if front < 0 else 1.0
        bodies, lines = _moved(found, lambda p: (c * flip * p[0] - s * p[1], s * flip * p[0] + c * p[1]), front < 0)
        return bodies, lines, _box(bodies)

    # Upright, the way it is drawn.
    spin = math.atan2(-(seen[:3, 0] @ up), seen[:3, 1] @ up)
    bodies, lines, box = turned(spin)
    area = lambda box: (box[2] - box[0]) * (box[3] - box[1])  # noqa: E731
    if len(bodies) == 1 and not upright:
        # One shape drawn on a slant lies along its own sides when that takes less of the sheet.
        own = (-1 if front < 0 else 1) * found["turn"]
        near = own + math.pi / 2 * round((spin - own) / (math.pi / 2))
        other = turned(near)
        if area(other[2]) < 0.97 * area(box):
            spin, (bodies, lines, box) = near, other
    bodies, lines = _moved({"bodies": bodies, "folds": lines}, lambda p: (p[0] - box[0], p[1] - box[1]), False)
    # In reading order, so the file and the page say the same thing first.
    bodies.sort(key=lambda b: (round(min(p[0] for p in b["outline"]), 1), round(min(p[1] for p in b["outline"]), 1)))
    c, s = math.cos(spin), math.sin(spin)
    turn = np.array([[c, -s, 0, 0], [s, c, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]], dtype=float)
    corner = np.eye(4)
    corner[:2, 3] = box[:2]
    return (box[2] - box[0], box[3] - box[1]), bodies, lines, over @ turn @ corner


def _moved(found, move, over):
    def loop(points):
        # Turned over, an arc bends the other way.
        return [[*move(p), *([*move(p[2:4]), p[4], -p[5] if over else p[5]] if len(p) > 2 else [])] for p in points]

    return [{"outline": loop(b["outline"]), "holes": [loop(h) for h in b["holes"]]} for b in found["bodies"]], [[list(move(p)) for p in line] for line in found["folds"]]


def _box(bodies):
    points = [p for b in bodies for p in outlines.corners(b["outline"], 0.0005)]
    xs, ys = zip(*points)
    return min(xs), min(ys), max(xs), max(ys)


def _front(found, at, normal, around):
    """1 when the side people look at is the way `normal` points, or -1."""
    import numpy as np

    lies = {1: None, -1: None}
    if around:
        shape = max(found["bodies"], key=lambda b: abs(outlines.area(b["outline"])))
        middle = (at @ np.array([*_inner(shape), found["thick"] / 2, 1.0]))[:3]
        for way in (1, -1):
            for far in (0.05, 0.3, 1.0):
                spot = middle + normal * way * (found["thick"] / 2 + far)
                hit = next((kind for thing, kind, low, high in around if (spot > low).all() and (spot < high).all() and _holds(thing, spot)), None)
                if hit:
                    lies[way] = hit
                    break
    # On top of something, the front is the free side. Between two, it is the side with the next layer on it.
    for way in (1, -1):
        if lies[-way] and (not lies[way] or (lies[way] == "cutter" and lies[-way] != "cutter")):
            return way
    x, y, z = (float(v) for v in normal)
    return 1 if (z if abs(z) > 0.3 else -y if abs(y) > 0.3 else x) > 0 else -1


def _holds(thing, spot):
    try:
        from build123d import Vector

        return any(body.is_inside(Vector(*map(float, spot))) for body in thing.solids())
    except Exception:
        return False  # a mesh, which can't say


def _inner(shape):
    """A point on the piece itself, however it bends: the middle of its biggest triangle."""
    import manifold3d
    import numpy as np

    rings = [np.asarray(outlines.corners(loop, 0.1), dtype=float) for loop in (shape["outline"], *shape["holes"])]
    rings = [r if (outlines.area(r.tolist()) > 0) == (n == 0) else r[::-1] for n, r in enumerate(rings)]
    points = np.concatenate(rings)
    corners = points[np.asarray(manifold3d.triangulate(rings))]
    a, b = corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0]
    return corners[int(np.argmax(np.abs(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0])))].mean(axis=0)


def survey(found, obstacles=()):
    """{piece: what to cut} for every piece in `making.leaves` cut on a cutting machine."""
    import numpy as np

    mine = [one for one in found if one["made"] is not None and one["made"].how == "cutter"]
    if not mine:
        return {}
    near = []
    for thing, kind, of_it in [*((one["solid"], one["made"].how if one["made"] else "printed", one) for one in found), *((thing, "there", None) for thing in obstacles)]:
        if hasattr(thing, "wrapped"):
            box = thing.bounding_box()
            near.append((of_it, (thing, kind, np.array(tuple(box.min)), np.array(tuple(box.max)))))
    from .cutter import judge

    film = lambda one: judge(one["made"].material).get("kind", {}).get("film", False)  # noqa: E731
    frames = {}
    return {one["piece"]: read(one["solid"], [row for of_it, row in near if of_it is not one], frames, film(one)) for one in mine}


def alike(a, b):
    """Is this the same piece twice, the same way up or turned half round?"""
    import manifold3d
    import numpy as np

    if "problem" in a or "problem" in b:
        return a.get("problem") == b.get("problem")
    if any(abs(x - y) > 0.02 for x, y in zip([*a["size"], a["thick"]], [*b["size"], b["thick"]])) or len(a["bodies"]) != len(b["bodies"]) or len(a["scores"]) != len(b["scores"]):
        return False
    length, width = a["size"]
    area = lambda read, turn: manifold3d.CrossSection([np.asarray([(length - x, width - y) if turn else (x, y) for x, y in outlines.corners(loop, 0.02)]) for s in read["bodies"] for loop in (s["outline"], *s["holes"])], manifold3d.FillRule.EvenOdd)  # noqa: E731
    mine = area(a, False)
    for turn in (False, True):
        other = area(b, turn)
        if (mine - other.offset(0.03, manifold3d.JoinType.Round)).area() > 1e-3 or (other - mine.offset(0.03, manifold3d.JoinType.Round)).area() > 1e-3:
            continue
        ends = lambda read, turn: sorted(sorted([round(length - x, 1), round(width - y, 1)] if turn else [round(x, 1), round(y, 1)] for x, y in line) for line in read["scores"])  # noqa: E731
        if np.allclose(np.array(ends(a, False)).ravel(), np.array(ends(b, turn)).ravel(), atol=0.15):
            return True
    return False


def findings(shape):
    """Why a piece for the cutting machine has no file, when it is the piece itself."""
    from . import making
    from .checks import FAIL, Finding

    pieces = making.leaves(shape) or ()
    said = {}
    for piece, row in survey(pieces).items():
        if "problem" in row:
            name = next(one["made"].name for one in pieces if one["piece"] == piece)
            said.setdefault((name, row["problem"]), None)
    return [Finding("cutter_flat", FAIL, f"{name} can't be cut on a cutting machine: {why}", plain=f"There is no cutting file yet. {name}: {why}") for name, why in said]
