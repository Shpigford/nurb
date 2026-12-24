"""A flat piece as somebody has to cut it: its outline, the holes in its faces, the grooves and
the slanted edges, read off the solid.

Everything read is then used to make the piece again, and that has to be the solid it was read
from. So nothing can be on the design and missing from the cut list without a word. A piece
nurb can't describe gives a `problem`, and the plan is refused.

A free curve is read as round arcs that lie on it, and `curved` says so: a cutting file takes those,
and a cut list doesn't, because nobody can mark one out with a tape measure.

Sizes are in mm in the panel's own frame: u along its length, v across it, and w up from its
back, with (0, 0, 0) at a corner of the rectangle it is cut from.
"""

import math

from . import checks, outlines

# Two sizes closer than this are the same size.
SAME = 0.05
# The share of a solid that may differ from what its description makes, and the least that counts, in mm3.
SHARE = 2e-4
LEAST = 5.0
# An edge treatment no deeper than this, in mm, is something to round over and not a cut of its own.
EASED = 13.0


def read(solid):
    """What to cut, or {"problem": why nurb can't say}. The same for one solid wherever it stands."""
    from .meshpart import Mesh

    if isinstance(solid, Mesh) or not hasattr(solid, "wrapped"):
        return {"problem": "it is a mesh, and a cut list needs a solid with flat faces"}
    found = checks.kept(solid, "panel", lambda: _read(solid.moved(solid.location.inverse())))
    return {**found, "at": _matrix(solid.location) @ found["at"]} if "at" in found else found


def _matrix(location):
    import numpy as np

    at = location.wrapped.Transformation()
    return np.array([[at.Value(r, c) for c in range(1, 5)] for r in range(1, 4)] + [[0, 0, 0, 1]])


def _read(solid, prism=False):
    try:
        return _described(solid, prism)
    except _Cannot as why:
        return {"problem": str(why)}
    except Exception as exc:  # the kernel gave up on it, and a guess is worse than no list
        return {"problem": f"nurb could not read its shape ({type(exc).__name__})"}


class _Cannot(ValueError):
    pass


def _described(solid, prism=False):
    """`prism` is for a piece already seen to be one face straight through, so its own face is what it covers."""
    import numpy as np
    from build123d import GeomType, Location, Plane

    bodies = solid.solids()
    if len(bodies) != 1:
        raise _Cannot(f"it is {len(bodies)} separate pieces under one name. Mark each with its own made()")
    body = bodies[0]
    planes = [f for f in body.faces() if f.geom_type == GeomType.PLANE]
    if not planes:
        raise _Cannot("it isn't flat")
    biggest = max(planes, key=lambda f: f.area)
    up = biggest.normal_at(biggest.center())
    flat = Plane(origin=biggest.center(), z_dir=up)
    laid = body.moved(flat.location.inverse())
    laid = laid.moved(Location((0, 0, -laid.bounding_box().min.Z)))
    thick = laid.bounding_box().max.Z
    level = [f for f in laid.faces() if f.geom_type == GeomType.PLANE and abs(f.normal_at(f.center()).Z) > 1 - 1e-7]
    top = sum(f.area for f in level if abs(f.center().Z - thick) < 1e-3)
    back = sum(f.area for f in level if abs(f.center().Z) < 1e-3)
    if min(top, back) < 0.2 * max(top, back) or not back:
        raise _Cannot("it isn't flat and one thickness, so it can't be cut from sheet")

    plain = next(f for f in level if abs(f.center().Z - thick) < 1e-3).moved(Location((0, 0, -thick))) if prism else _straight_down(laid, level, thick)
    print_ = plain or _footprint(laid, level, thick)
    turn = _square(print_)
    laid, print_ = laid.rotate(_axis(), math.degrees(-turn)), print_.rotate(_axis(), math.degrees(-turn))
    box = print_.bounding_box()
    length, width = box.size.X, box.size.Y
    if width > length + SAME:
        laid, print_ = laid.rotate(_axis(), 90), print_.rotate(_axis(), 90)
        turn -= math.pi / 2
        box = print_.bounding_box()
        length, width = box.size.X, box.size.Y
    if thick > width - SAME:
        raise _Cannot("it isn't flat and one thickness, so it can't be cut from sheet")
    shift = Location((-box.min.X, -box.min.Y, 0))
    laid, print_ = laid.moved(shift), print_.moved(shift)

    free = []
    out = {
        "size": [length, width], "thick": thick,
        "outline": _traced(print_.outer_wire(), free), "holes": [], "openings": [], "rounds": [], "grooves": [], "slants": [], "eased": False, "edge_holes": 0,
    }
    for wire in print_.inner_wires():
        edges = wire.edges()
        # The kernel can leave a seam from joining the sections, which goes nowhere. `_prove` finds it when it was more.
        if len(edges) < 3 and all(e.geom_type == GeomType.LINE for e in edges):
            continue
        if ring := _circle(edges):
            out["rounds"].append(list(ring))
        else:
            out["openings"].append(_traced(wire, free))
    _cylinders(laid, out)
    _floors(laid, out, free)
    _slopes(laid, out)
    out["curved"], out["_free"] = bool(free), free
    if plain:  # its own face is the footprint, and nothing else is on it to describe
        out.pop("_edge"), out.pop("_free"), out.pop("_slopes", None)
        if not prism and abs(plain.area * thick - laid.volume) > max(LEAST, SHARE * laid.volume):
            raise _Cannot("it isn't flat and one thickness, so it can't be cut from sheet")
    else:
        _prove(laid, out)
    c, s = math.cos(turn), math.sin(turn)
    # From the panel's own frame back to where its solid was drawn.
    spin = np.array([[c, -s, 0, 0], [s, c, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]], dtype=float)
    lift = np.eye(4)
    lift[2, 3] = body.moved(flat.location.inverse()).bounding_box().min.Z
    move = np.eye(4)
    move[:2, 3] = [box.min.X, box.min.Y]
    out["at"] = _matrix(flat.location) @ lift @ spin @ move
    return out


def _axis():
    from build123d import Axis

    return Axis.Z


def _straight_down(laid, level, thick):
    """The one flat face of a piece with free curves that is the same all the way through, or None. Joining
    and cutting shapes with many curves takes the kernel seconds, and such a piece needs none of it."""
    from build123d import GeomType, Location

    faces = laid.faces()
    if all(f.geom_type in (GeomType.PLANE, GeomType.CYLINDER, GeomType.CONE) for f in faces):
        return None
    top = [f for f in level if abs(f.center().Z - thick) < 1e-3]
    if len(level) != 2 or len(top) != 1 or abs(level[0].area - level[1].area) > 1e-3:
        return None
    for f in faces:
        if f.geom_type == GeomType.PLANE:
            lean = abs(f.normal_at(f.center()).Z)
            upright = lean < 1e-6 or lean > 1 - 1e-7  # a level one is one of the two counted above
        elif f.geom_type == GeomType.CYLINDER:
            upright = f.axis_of_rotation is not None and abs(f.axis_of_rotation.direction.Z) > 1 - 1e-6
        else:
            upright = _upright(f)
        if not upright:
            return None
    return top[0].moved(Location((0, 0, -thick)))


def _footprint(laid, level, thick):
    """Everything the piece covers, seen from above, as one flat face with only what goes right
    through it left open."""
    from build123d import GeomType, Location, Plane, extrude

    down = [f.moved(Location((0, 0, -f.center().Z))) for f in level]
    heights = sorted({round(v.Z, 3) for v in laid.vertices()})
    middles = [(a + b) / 2 for a, b in zip(heights, heights[1:]) if b - a > 0.05]
    # A section halfway up each part of the height sees what bulges out between two flat faces.
    sloped = any(f.geom_type != GeomType.PLANE or 1e-6 < abs(f.normal_at(f.center()).Z) < 1 - 1e-7 for f in laid.faces() if f.geom_type != GeomType.CYLINDER)
    for z in (middles if sloped or len(middles) < 6 else middles[:: max(1, len(middles) // 6)]):
        cut = laid & Plane.XY.offset(z)
        down += [f.moved(Location((0, 0, -z))) for f in (cut.faces() if cut else ())]
    down.sort(key=lambda f: -f.area)
    # As thin plates: the kernel joins solids that lie inside one another, and leaves such faces as two.
    plates = [extrude(f, amount=1, dir=(0, 0, 1)) for f in down]
    whole = plates[0].fuse(*plates[1:]).clean() if len(plates) > 1 else plates[0]
    faces = [f.moved(Location((0, 0, -1))) for f in whole.faces() if f.geom_type == GeomType.PLANE and f.normal_at(f.center()).Z > 0.5 and abs(f.center().Z - 1) < 1e-4]
    if len(faces) != 1:
        raise _Cannot("its outline comes out in pieces")
    return faces[0]


def _square(face):
    """The angle most of its outline runs at. The smallest box round a panel with a corner cut off is a tilted one."""
    from build123d import GeomType

    runs = {}
    for e in face.outer_wire().edges():
        if e.geom_type == GeomType.LINE:
            a, b = e @ 0, e @ 1
            angle = math.atan2(b.Y - a.Y, b.X - a.X) % (math.pi / 2)
            if angle > math.pi / 2 - 1e-5:
                angle = 0.0
            near = next((k for k in runs if abs(k - angle) < 1e-4), angle)
            runs[near] = runs.get(near, 0) + e.length
    return max(sorted(runs), key=lambda k: round(runs[k], 2)) if runs else 0.0


def _circle(edges):
    from build123d import GeomType

    if not all(e.geom_type == GeomType.CIRCLE for e in edges):
        return None
    mid, r = edges[0].arc_center, edges[0].radius
    same = all((e.arc_center - mid).length < 1e-3 and abs(e.radius - r) < 1e-3 for e in edges)
    return (mid.X, mid.Y, r) if same and abs(sum(e.length for e in edges) - 2 * math.pi * r) < 1e-2 else None


def _traced(wire, free):
    """A wire as a loop. One with a free curve in it is kept in `free` beside its loop, which has to enclose the same."""
    from build123d import Face, GeomType, Wire

    loop = _loop(wire)
    if any(e.geom_type not in (GeomType.LINE, GeomType.CIRCLE) for e in wire.edges()):
        face = Face(Wire(wire.edges()))
        if abs(abs(outlines.area(loop)) - _covers(wire)) > 2 * outlines.FIT * wire.length + 1e-3:
            raise _Cannot("part of its outline is a curve nurb can't follow")
        free.append((loop, face))
    return loop


def _loop(wire):
    """A closed line as [[u, v]] corners, each with the round it turns through on the way to the
    next: [u, v, center u, center v, radius, way]. A curve that is no arc comes as several that are."""
    from build123d import GeomType, Wire

    left = [e for e in (wire.edges() if isinstance(wire, Wire) else wire) if e.length > 1e-4]
    edges, spot = [], None
    while left:
        # Each edge runs its own way, and they come in no order: the next is the one that starts where the last ended.
        e = left[0] if spot is None else min(left, key=lambda e: min((spot - e @ 0).length, (spot - e @ 1).length))
        a, b = e @ 0, e @ 1
        if spot is not None:
            if min((spot - a).length, (spot - b).length) > 1e-2:
                raise _Cannot("its outline doesn't close")
            if (spot - b).length < (spot - a).length:
                a, b = b, a
        edges.append((e, a, b))
        spot = b
        left = [other for other in left if other is not e]
    if (spot - edges[0][1]).length > 1e-2:
        raise _Cannot("its outline doesn't close")
    out = []
    for e, a, b in edges:
        if e.geom_type == GeomType.LINE:
            out.append([a.X, a.Y])
        elif e.geom_type == GeomType.CIRCLE:
            m, c = e @ 0.5, e.arc_center
            way = 1 if (m.X - a.X) * (b.Y - a.Y) - (m.Y - a.Y) * (b.X - a.X) > 0 else -1
            if len(edges) == 1 or (a - b).length < 1e-6:  # a whole circle, as two halves
                out += [[a.X, a.Y, c.X, c.Y, e.radius, 1], [2 * c.X - a.X, 2 * c.Y - a.Y, c.X, c.Y, e.radius, 1]]
            else:
                out.append([a.X, a.Y, c.X, c.Y, e.radius, way if abs(e.length) < 2 * math.pi * e.radius else 1])
        else:
            back = (e @ 0 - a).length > (e @ 1 - a).length
            at = lambda t, e=e, back=back: tuple(e @ (1 - t if back else t))[:2]  # noqa: E731
            along = lambda t, e=e, back=back: tuple(-v if back else v for v in _heading(e, 1 - t if back else t))  # noqa: E731
            out += outlines.arcs(at, along)
    return _merged(out)


def _covers(wire):
    """The area inside a line, from points all along it: the kernel's own is out by a percent on a wavy one."""
    points, left, spot = [], [e for e in wire.edges() if e.length > 1e-4], None
    while left:
        e = left[0] if spot is None else min(left, key=lambda e: min((spot - e @ 0).length, (spot - e @ 1).length))
        back = spot is not None and (spot - e @ 1).length < (spot - e @ 0).length
        # The last edge of two ends where both do, so a first one is turned to run into the second.
        many = 1 if e.geom_type.name == "LINE" else max(400, min(4000, int(e.length * 10)))
        points += [e @ (1 - k / many if back else k / many) for k in range(many)]
        spot = e @ (0 if back else 1)
        left = [other for other in left if other is not e]
    return abs(sum(p.X * q.Y - q.X * p.Y for p, q in zip(points, points[1:] + points[:1]))) / 2


def _heading(edge, t):
    """Which way a curve runs at a place from 0 to 1. A letter's curve can stand still right at its end, and
    has no way there, so it is read a hair further in."""
    try:
        return tuple(edge % t)[:2]
    except Exception:
        return tuple(edge % (t + (1e-3 if t < 0.5 else -1e-3)))[:2]


def _merged(loop):
    """Without the corners a straight side has in the middle of it."""
    out = list(loop)
    n = 0
    while n < len(out) and len(out) > 3:
        before, here, after = out[n - 1], out[n], out[(n + 1) % len(out)]
        if len(before) == len(here) == 2:
            ax, ay, bx, by = here[0] - before[0], here[1] - before[1], after[0] - here[0], after[1] - here[1]
            if abs(ax * by - ay * bx) < 1e-6 * max(1.0, math.hypot(ax, ay) * math.hypot(bx, by)) and ax * bx + ay * by > 0:
                del out[n]
                continue
        n += 1
    return out


def _cylinders(laid, out):
    """Round holes from the front, the back or right through, and how many go into the edges."""
    from build123d import GeomType

    thick, bores, edge = out["thick"], {}, []
    for f in laid.faces():
        if f.geom_type not in (GeomType.CYLINDER, GeomType.CONE):
            continue
        way = f.axis_of_rotation
        if way is None:
            continue
        inward = _hollow(f, way)
        if abs(way.direction.Z) > 1 - 1e-6:
            if inward:
                box = f.bounding_box()
                key = next((k for k in bores if math.hypot(k[0] - way.position.X, k[1] - way.position.Y) < 0.02), None) or (way.position.X, way.position.Y)
                bores.setdefault(key, []).append((f, box.min.Z, box.max.Z))
        elif abs(way.direction.Z) < 1e-6 and inward and f.geom_type == GeomType.CYLINDER:
            edge.append(f)
    for (u, v), faces in sorted(bores.items()):
        round_ = [(f, a, b) for f, a, b in faces if f.geom_type == GeomType.CYLINDER]
        around = {}
        for f, a, b in round_:
            r = round(f.radius, 3)
            was = around.get(r, (0.0, a, b))
            around[r] = (was[0] + f.area, min(a, was[1]), max(b, was[2]))
        # Part of a turn is the round corner of an opening or a groove, which its own outline has.
        full = {r: (a, b) for r, (area, a, b) in around.items() if area > 0.9 * 2 * math.pi * r * (b - a)}
        cones = [(f, a, b) for f, a, b in faces if f.geom_type == GeomType.CONE]
        if not full:
            if cones and not round_:
                raise _Cannot("it has a cone cut in it with no hole at its middle")
            continue
        r = min(full)
        low, high = full[r]
        wide = max((_reach(f) for f, _, _ in cones), default=0.0)
        others = [(q, a, b) for q, (a, b) in full.items() if q != r]
        low, high = min([low, *(a for _, a, _ in others), *(a for _, a, _ in cones)]), max([high, *(b for _, _, b in others), *(b for _, _, b in cones)])
        through = low < SAME and high > thick - SAME
        steps = [["bore", 2 * q, a, b] for q, a, b in others] + [["sink", *_ends(f), a, b] for f, a, b in cones]
        hole = {"at": [u, v], "d": 2 * r, "from": [low, high], "through": through, "steps": steps}
        if wide or others:
            hole["wide"] = 2 * max([wide, *(q for q, *_ in others)])
        hole["face"] = _open_side(hole, thick)
        out["holes"].append(hole)
    out["edge_holes"] = len({(round(f.axis_of_rotation.position.X, 2), round(f.axis_of_rotation.position.Y, 2), round(f.axis_of_rotation.position.Z, 2)) for f in edge})
    out["_edge"] = edge


def _open_side(hole, thick):
    """Which face to drill it from: "front", "back", or "either" when it is the same from both."""
    if hole["through"]:
        middle = sum((a + b) / 2 for *_, a, b in hole["steps"]) / len(hole["steps"]) if hole["steps"] else thick / 2
        return "either" if not hole["steps"] else "front" if middle > thick / 2 else "back"
    return "front" if hole["from"][1] > thick - SAME else "back" if hole["from"][0] < SAME else "inside"


def _hollow(face, axis):
    """Is this round face the wall of a hole, and not a rounded corner?"""
    at = face.position_at(0.5, 0.5)
    out = at - axis.position
    out -= axis.direction * out.dot(axis.direction)
    return face.normal_at(at).dot(out) < 0


def _reach(face):
    return max(e.radius for e in face.edges() if _is_circle(e))


def _is_circle(edge):
    from build123d import GeomType

    return edge.geom_type == GeomType.CIRCLE


def _ends(face):
    """A cone's (diameter at its back, diameter at its front)."""
    rings = sorted((e.arc_center.Z, 2 * e.radius) for e in face.edges() if _is_circle(e))
    if len(rings) < 2:  # it comes to a point
        tip = face.bounding_box()
        z, d = rings[0]
        return (0.0, d) if z > (tip.min.Z + tip.max.Z) / 2 else (d, 0.0)
    return rings[0][1], rings[-1][1]


def _floors(laid, out, free):
    """Grooves and pockets: the flat bottoms between the two faces."""
    from build123d import GeomType

    thick = out["thick"]
    drilled = [(h["at"], max(h["d"], h.get("wide", 0)) / 2) for h in out["holes"]]
    for f in laid.faces():
        if f.geom_type != GeomType.PLANE:
            continue
        way, z = f.normal_at(f.center()).Z, f.center().Z
        if abs(way) < 1 - 1e-7 or z < 1e-3 or z > thick - 1e-3:
            continue
        ring = _circle(f.outer_wire().edges())
        if ring and any(math.hypot(ring[0] - at[0], ring[1] - at[1]) < 0.05 and ring[2] < r + 0.05 for at, r in drilled):
            continue  # the bottom of a hole
        out["grooves"].append({"loop": _traced(f.outer_wire(), free), "deep": thick - z if way > 0 else z, "face": "front" if way > 0 else "back"})
    # The way it reads on a page: from the front first, then along the panel.
    out["grooves"].sort(key=lambda g: (g["face"], *(round(min(p[k] for p in g["loop"]), 1) for k in (0, 1))))


def _slopes(laid, out):
    """Edges that aren't square to the face: a whole edge cut at an angle, or only its corner taken off."""
    from build123d import GeomType

    thick = out["thick"]
    round_ = 0.0
    planes = []
    for f in laid.faces():
        if f.geom_type == GeomType.PLANE:
            n, mid = f.normal_at(f.center()), f.center()
            if 1e-6 < abs(n.Z) < 1 - 1e-7:
                box = f.bounding_box()
                planes.append((f, n, mid, box.min.Z, box.max.Z))
        elif _upright(f):
            continue  # a free curve cut straight down
        elif f.geom_type != GeomType.CONE and not (f.geom_type == GeomType.CYLINDER and f.axis_of_rotation is not None
                                                   and (abs(f.axis_of_rotation.direction.Z) > 1 - 1e-6 or (abs(f.axis_of_rotation.direction.Z) < 1e-6 and _hollow(f, f.axis_of_rotation)))):
            size = f.bounding_box().size
            if size.Z > EASED + SAME:
                raise _Cannot("one of its sides is curved from face to face, which a saw can't cut")
            round_ += f.area * size.Z
    for f, n, mid, low, high in planes:
        flat = math.hypot(n.X, n.Y)
        angle = math.degrees(math.atan2(abs(n.Z), flat))
        whole = low < SAME and high > thick - SAME
        if not whole and high - low > EASED + SAME:
            raise _Cannot("it has a slanted cut that stops partway through")
        line = sorted((e for e in f.edges() if e.geom_type == GeomType.LINE), key=lambda e: -e.length)
        if whole:
            # The long point is on the face the slope leans away from.
            ends = [e for e in line if abs((e @ 0).Z - (e @ 1).Z) < 1e-3 and abs((e @ 0.5).Z - (0 if n.Z > 0 else thick)) < SAME]
            if not ends:
                raise _Cannot("it has a slanted edge nurb can't place")
            a, b = ends[0] @ 0, ends[0] @ 1
            out["slants"].append({"line": [[a.X, a.Y], [b.X, b.Y]], "angle": angle, "long": "back" if n.Z > 0 else "front"})
        else:
            out["eased"] = True
        out.setdefault("_slopes", []).append((n, mid))
    if round_:
        out["eased"] = True
        out["_round"] = round_


def _upright(face):
    """Is this curved side square to the faces all along it?"""
    from build123d import GeomType

    if face.geom_type in (GeomType.CYLINDER, GeomType.CONE, GeomType.SPHERE, GeomType.TORUS):
        return False
    return all(abs(face.normal_at(u, v).Z) < 1e-4 for u in (0.05, 0.35, 0.65, 0.95) for v in (0.1, 0.5, 0.9))


def _prove(laid, out):
    """Make the piece again from what was read, and take one from the other."""
    from build123d import Cone, Cylinder, Edge, Face, GeomType, Location, Plane, Solid, Wire, extrude

    thick = out["thick"]

    free = out.pop("_free")

    def face(loop):
        # The kernel can't take one solid from another that is nearly the same, so a free curve is itself here and not its arcs.
        if own := next((real for one, real in free if one is loop), None):
            at = own.center()
            return own.moved(Location((0, 0, -at.Z)))
        edges = []
        for n, p in enumerate(loop):
            q = loop[(n + 1) % len(loop)]
            if len(p) == 2:
                edges.append(Edge.make_line((p[0], p[1]), (q[0], q[1])))
            else:
                _, _, cu, cv, r, way = p
                start, end = math.atan2(p[1] - cv, p[0] - cu), math.atan2(q[1] - cv, q[0] - cu)
                sweep = (end - start) * way % (2 * math.pi) or 2 * math.pi
                m = start + way * sweep / 2
                edges.append(Edge.make_three_point_arc((p[0], p[1]), (cu + r * math.cos(m), cv + r * math.sin(m)), (q[0], q[1])))
        return Face(Wire(edges))

    def prism(loop, low, high):
        return extrude(face(loop).moved(Location((0, 0, low))), amount=high - low, dir=(0, 0, 1))

    again = prism(out["outline"], 0, thick)
    away = [prism(loop, -1, thick + 1) for loop in out["openings"]]
    for groove in out["grooves"]:
        away.append(prism(groove["loop"], thick - groove["deep"], thick + 1) if groove["face"] == "front" else prism(groove["loop"], -1, groove["deep"]))
    for hole in out["holes"]:
        u, v = hole["at"]
        low, high = hole["from"]
        away.append(Location((u, v, (low + high) / 2)) * Cylinder(hole["d"] / 2, high - low))
        for kind, *step in hole["steps"]:
            a, b = step[-2:]
            at = Location((u, v, (a + b) / 2))
            away.append(at * (Cylinder(step[0] / 2, b - a) if kind == "bore" else Cone(step[0] / 2, step[1] / 2, b - a)))
    size = 4 * max(out["size"])
    for n, mid in out.pop("_slopes", ()):
        away.append(Solid.make_box(size, size, size, Plane(mid, z_dir=n)).moved(Location(Plane(mid, z_dir=n).x_dir * (-size / 2) + Plane(mid, z_dir=n).y_dir * (-size / 2))))
    for f in out.pop("_edge", ()):
        # The holes screws go into at the edge are drilled as it goes together, from the piece before it.
        axis = f.axis_of_rotation
        along = [(p - axis.position).dot(axis.direction) for e in f.edges() for p in (e @ 0, e @ 0.5, e @ 1)]
        low, high = min(along), max(along)
        away.append(Solid.make_cylinder(f.radius, high - low, Plane(axis.position + axis.direction * low, z_dir=axis.direction)))
    again = again.cut(*away) if away else again
    left = _over(again, laid)
    if left > max(LEAST, SHARE * laid.volume) + 0.35 * out.pop("_round", 0.0):
        raise _Cannot("it has a cut nurb can't describe yet. Use straight or round outlines, round holes, flat-bottomed grooves and straight slanted edges")


def _over(a, b):
    """The volume only one of the two has."""
    total = 0.0
    for one, other in ((a, b), (b, a)):
        rest = one.cut(other)
        total += sum(abs(s.volume) for s in (rest if isinstance(rest, (list, tuple)) else [rest]) if s)
    return total


# ---- the same piece twice ----


def _turned(panel, flip_u, flip_v):
    """A panel turned half a turn, or over: (u or v or both the other way round, and which face is up)."""
    length, width = panel["size"]
    over = flip_u != flip_v
    swap = {"front": "back", "back": "front"}

    def at(p):
        return [length - p[0] if flip_u else p[0], width - p[1] if flip_v else p[1]]

    def loop(points):
        """Where the outline is, without where it starts: enough to tell two apart."""
        return sorted([round(v, 3) for v in at(p)] for p in outlines.corners(points, 0.5))

    return {
        "outline": loop(panel["outline"]),
        "openings": sorted(loop(one) for one in panel["openings"]),
        "grooves": sorted([swap[g["face"]] if over else g["face"], round(g["deep"], 3), loop(g["loop"])] for g in panel["grooves"]),
        "slants": sorted([swap[s["long"]] if over else s["long"], round(s["angle"], 2), sorted(at(p) for p in s["line"])] for s in panel["slants"]),
        "holes": sorted([swap.get(h["face"], h["face"]) if over else h["face"], h["through"], *at(h["at"]), h["d"], h.get("wide", 0.0), round(h["from"][1] - h["from"][0], 3)] for h in panel["holes"] if not h.get("pilot")),
    }


def _close(a, b):
    if isinstance(a, (list, tuple)):
        return isinstance(b, (list, tuple)) and len(a) == len(b) and all(map(_close, a, b))
    if isinstance(a, float) or isinstance(b, float):
        return abs(a - b) < SAME
    return a == b


def alike(a, b):
    """Can one be used where the other goes? Turned round or over counts, and a mirror image doesn't."""
    if "problem" in a or "problem" in b or not _close([*a["size"], a["thick"]], [*b["size"], b["thick"]]):
        return False
    # Sorting two lists that differ by a hair can order them differently, so each is compared by its nearest.
    mine = _turned(a, False, False)
    return any(_same(mine, _turned(b, *way)) for way in ((False, False), (True, True), (True, False), (False, True)))


def _same(a, b):
    def matched(one, other):
        left = list(other)
        for item in one:
            at = next((n for n, o in enumerate(left) if _close(item, o) or (isinstance(item, list) and item and isinstance(item[-1], list) and _close(item[:-1], o[:-1]) and _loops(item[-1], o[-1]))), None)
            if at is None:
                return False
            del left[at]
        return not left

    return _loops(a["outline"], b["outline"]) and all(matched(a[k], b[k]) for k in ("holes", "grooves", "slants", "openings") if len(a[k]) == len(b[k])) and all(len(a[k]) == len(b[k]) for k in ("holes", "grooves", "slants", "openings"))


def _loops(a, b):
    """Two outlines with the same points, whatever order they come in."""
    if len(a) != len(b):
        return False
    left = [tuple(p) for p in b]
    for p in a:
        at = next((n for n, q in enumerate(left) if math.dist(p, q) < SAME), None)
        if at is None:
            return False
        del left[at]
    return True
