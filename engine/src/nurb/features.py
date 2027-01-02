"""Simple through openings and outer flats. Only a geometric reference survives a run."""

import math
from collections import Counter

import numpy as np


def _mouth(wire, plane, adjacent):
    from build123d import GeomType

    edges = wire.edges()
    arcs = [e for e in edges if e.geom_type == GeomType.CIRCLE]
    lines = [e for e in edges if e.geom_type == GeomType.LINE]
    if not arcs or len(arcs) + len(lines) != len(edges):
        return
    walls = set()
    radius = arcs[0].radius
    for edge in edges:
        other = [f for f in adjacent[edge] if f != plane]
        if len(other) != 1:
            return
        wall = other[0]
        walls.add(wall)
        if edge.geom_type == GeomType.LINE:
            if wall.geom_type != GeomType.PLANE:
                return
        else:
            if wall.geom_type != GeomType.CYLINDER or not math.isclose(edge.radius, radius):
                return
            sample = wall.position_at(0.5, 0.5)
            if wall.normal_at(sample).dot(sample - edge.arc_center) >= 0:
                return  # boss
    ends = sorted(list(e.arc_center) for e in arcs)
    if not lines and len(arcs) == 1 and math.isclose(arcs[0].length, 2 * math.pi * radius):
        kind = "hole"
    elif (len(arcs) == len(lines) == 2
          and all(math.isclose(e.length, math.pi * radius) for e in arcs)
          and all(math.isclose(e.length, math.dist(*ends)) for e in lines)):
        kind = "slot"
    else:
        return
    return frozenset(walls), dict(kind=kind, ends=ends, diameter=2 * radius)


def catalogue(shape, *, flats=None):
    """Pair rims across exactly the same walls. Skip meshes, assemblies and complex solids."""
    from build123d import GeomType

    from . import checks
    from .meshpart import Mesh

    if isinstance(shape, Mesh) or getattr(shape, "_nurb_scene", None) is not None:
        return []
    faces = shape.faces()
    if len(faces) > 128 or len(shape.solids()) != 1:
        return []
    planes, mouths = [], {}
    facing = Counter()
    adjacent = None
    for face in faces:
        if face.geom_type != GeomType.PLANE:
            continue
        n = np.array(tuple(face.normal_at()))
        axis = int(abs(n).argmax())
        if abs(n[axis]) < 1 - 1e-10:
            continue
        sign = int(np.sign(n[axis]))
        facing[axis, sign] += 1
        outer = face.outer_wire()
        edges = outer.edges()
        if len(edges) == 4 and all(e.geom_type == GeomType.LINE for e in edges):
            corners = np.array([list(v) for v in outer.vertices()])
            lo, hi = corners.min(0), corners.max(0)
            if np.all(np.isclose(corners, lo, rtol=0) | np.isclose(corners, hi, rtol=0)):
                planes.append(dict(kind="face", axis=axis, sign=sign, center=((lo + hi) / 2).tolist(),
                                   size=(hi - lo).tolist()))
        for wire in face.inner_wires():
            if adjacent is None:
                adjacent = checks.edge_faces(shape)
            mouth = _mouth(wire, face, adjacent)
            if mouth:
                walls, profile = mouth
                mouths.setdefault(walls, []).append((axis, sign, profile))

    out = []
    for walls, pair in mouths.items():
        if len(pair) != 2:
            continue
        (axis, sign, a), (other, direction, b) = pair
        if axis != other or sign == direction or a["kind"] != b["kind"]:
            continue
        start, end = np.array(a["ends"]), np.array(b["ends"])
        depth = sign * (start[0, axis] - end[0, axis])
        if depth <= 0 or not np.allclose(np.delete(start - end, axis, 1), 0, atol=1e-6):
            continue
        # A cross drill can cut the wall between two perfectly intact rims.
        perimeter = math.pi * a["diameter"] + 2 * math.dist(start[0], start[-1])
        if not math.isclose(sum(w.area for w in walls), perimeter * depth, rel_tol=1e-7):
            continue
        mid = (start + end) / 2
        out.append(dict(kind=a["kind"], axis=axis, center=mid.mean(0).tolist(), depth=float(depth),
                        diameter=a["diameter"], span=(mid[-1] - mid[0]).tolist()))
    if flats is not None:
        flats.extend(planes)
    # A partial split can leave one rectangular patch beside an irregular one.
    return out + [f for f in planes if facing[f["axis"], f["sign"]] == 1]


def holes(shape):
    """Every round hole: which way it points, its radius, a point on its axis, and how deep a blind one is.

    Read from the walls, so a countersink, a chamfered rim or a blind end hides nothing.
    The last number is how much of the part the opening spans, for telling a cup from a
    screw hole. None for a mesh, which has no cylinders to read.
    """
    from build123d import GeomType
    from nanocct.BRepAdaptor import BRepAdaptor_Surface

    from .meshpart import Mesh

    if isinstance(shape, Mesh):
        return None
    walls = {}
    for face in shape.faces():
        if face.geom_type != GeomType.CYLINDER:
            continue
        surface = BRepAdaptor_Surface(face.wrapped)
        cylinder = surface.Cylinder()
        at, way = cylinder.Axis().Location(), cylinder.Axis().Direction()
        origin, axis = np.array([at.X(), at.Y(), at.Z()]), np.array([way.X(), way.Y(), way.Z()])
        sample = face.position_at(0.5, 0.5)
        out = np.array(tuple(sample)) - origin
        out -= axis * out.dot(axis)
        if np.array(tuple(face.normal_at(sample))).dot(out) >= 0:
            continue  # a boss, or the outside of a round part
        ends = origin.dot(axis) + np.array([surface.FirstVParameter(), surface.LastVParameter()])
        if axis[np.flatnonzero(abs(axis) > 1e-6)[0]] < 0:
            axis, ends = -axis, -ends[::-1]
        foot = origin - axis * origin.dot(axis)
        key = (*np.round(axis, 4) + 0.0, *np.round(foot, 2) + 0.0, round(cylinder.Radius(), 2))
        walls.setdefault(key, []).append((axis, foot, cylinder.Radius(), surface.LastUParameter() - surface.FirstUParameter(), *ends))
    from .checks import _box, _within

    box = _box(shape)
    found, spots = [], []
    for rows in walls.values():
        axis, foot, radius = rows[0][:3]
        # A quarter turn is the rounded corner of a pocket. Half is one end of a slot.
        if sum(row[3] for row in rows) < np.pi - 0.01:
            continue
        lo, hi = min(row[4] for row in rows), max(row[5] for row in rows)
        side = np.cross(axis, np.eye(3)[abs(axis).argmin()])
        side *= 0.9 * radius / np.linalg.norm(side)
        spots += [foot + axis * end + s * side for end in (lo - 0.02, hi + 0.02) for s in (1, -1)]
        across = np.delete(np.array(tuple(box.size)), abs(axis).argmax()).min()
        found.append([*axis, radius, *foot, hi - lo, 2 * radius / across])
    for row, blind in zip(found, _within(shape, spots).reshape(-1, 4).any(axis=1)):
        if not blind:
            row[7] = 0
    return found


def surfaces(shape):
    """(outside, inside) as triangles measured from the part's corner.

    Inside is every surface set back from the part's convex outline, where something else
    goes into or against it: pockets, slots, trays and inner corners at any angle, and the
    floor of each. Outside is the rest.
    """
    from . import builder

    mesh = builder.to_mesh(shape, 0.02)
    outline = mesh.convex_hull
    planes = np.unique(np.round(np.column_stack([
        outline.face_normals, np.einsum("ij,ij->i", outline.face_normals, outline.triangles[:, 0])]), 4), axis=0)
    depth = np.full(len(mesh.faces), np.inf)
    for at in range(0, len(planes), 256):
        part = planes[at:at + 256]
        depth = np.minimum(depth, (part[:, 3] - mesh.triangles_center @ part[:, :3].T).min(1))
    triangles = mesh.triangles - mesh.bounds[0]
    return triangles[depth <= 0.05], triangles[depth > 0.05]


def shifted(before, after, loose=False):
    """How far, in mm, the surfaces of one part sit from those of another.

    Only movement along a surface's own normal counts, because a shorter hole through a
    thinner plate is still the same hole. `loose` also tries the two lined up by their own
    corners and middles, for when the outside they were measured from may change.
    """
    if not len(before) or not len(after):
        return 0.0 if len(before) == len(after) else math.inf
    spans = [(t.min((0, 1)), t.max((0, 1))) for t in (before, after)]
    (lo, hi), (low, high) = spans
    moves = [np.zeros(3)] + ([lo - low, hi - high, (lo + hi - low - high) / 2] if loose else [])
    least = math.inf
    for move in moves:
        least = min(least, max(_off(before, after + move), _off(after + move, before)))
        if least < 0.01:
            break
    return least


def _flats(triangles):
    """Each flat among these triangles once, as (normal and offset, a point on it, its normal).
    The whole of a flat moves together, so one point speaks for it."""
    normals = np.cross(triangles[:, 1] - triangles[:, 0], triangles[:, 2] - triangles[:, 0])
    size = np.linalg.norm(normals, axis=1)
    centers, normals = triangles[size > 1e-9].mean(1), normals[size > 1e-9] / size[size > 1e-9, None]
    keys = np.round(np.column_stack([normals, np.einsum("ij,ij->i", normals, centers)]), 3) + 0.0
    keys, first = np.unique(keys, axis=0, return_index=True)
    return keys, centers[first], normals[first]


def _off(triangles, others):
    import trimesh

    from .compare import nearest

    keys, centers, normals = _flats(triangles)
    # A flat the other part also has did not move, which is nearly all of them.
    same = set(map(tuple, _flats(others)[0]))
    moved = np.flatnonzero([tuple(key) not in same for key in keys])
    if not len(moved):
        return 0.0
    moved = moved[::math.ceil(len(moved) / 500)]
    mesh = trimesh.Trimesh(others.reshape(-1, 3), np.arange(len(others) * 3).reshape(-1, 3), process=False)
    _, closest, _ = nearest(centers[moved], mesh)
    return float(abs(np.einsum("ij,ij->i", closest - centers[moved], normals[moved])).max())


def _distance(feature, point):
    axis = feature["axis"]
    offset = np.array(point) - feature["center"]
    if feature["kind"] == "face":
        excess = abs(offset) - np.array(feature["size"]) / 2
        return np.linalg.norm(excess.clip(min=0))
    height = max(0, abs(offset[axis]) - feature["depth"] / 2)
    offset[axis] = 0
    span = np.array(feature["span"])
    if span.any():
        offset -= span * np.clip(offset.dot(span) / span.dot(span), -0.5, 0.5)
    return math.hypot(height, np.linalg.norm(offset) - feature["diameter"] / 2)


def _peers(features, ref):
    return [f for f in features if f["kind"] == ref["kind"] and f["axis"] == ref["axis"]
            and f.get("sign") == ref.get("sign")]


def hit(features, point):
    # Prefer the opening at a rim. A face is supported only if its direction is unique.
    hits = [f for f in features if f["kind"] != "face" and _distance(f, point) <= 0.05]
    if not hits:
        hits = [f for f in features if f["kind"] == "face" and _distance(f, point) < 0.001]
    if len(hits) != 1:
        return
    return hits[0]


def pick(features, point):
    feature = hit(features, point)
    if feature:
        return dict(feature, neighbors=[f["center"] for f in _peers(features, feature) if f is not feature])


def resolve(features, ref):
    if not ref or ref.get("lost"):
        return
    peers = _peers(features, ref)
    if ref["kind"] == "face":
        return peers[0] if len(peers) == 1 else None
    # A remaining neighbor must never inherit a deleted label. For a moving pattern,
    # require a unique nearest match in both directions and unchanged multiplicity.
    if not peers:
        return
    distances = [math.dist(f["center"], ref["center"]) for f in peers]
    best = min(distances)
    matches = [f for f, d in zip(peers, distances) if d <= best + 1e-6]
    if len(matches) != 1:
        return
    if len(peers) != len(ref["neighbors"]) + 1:
        # A new pattern can keep an intact opening. A split can also leave
        # a smaller opening on the old axis, so a center alone is insufficient.
        if best > 1e-6 or not math.isclose(matches[0]["diameter"], ref["diameter"]):
            return
        if not np.allclose(matches[0]["span"], ref["span"]):
            return
    # When the entire pattern translates, the closest hole can be the next
    # one over. Preserve relative positions only for an exact translation.
    elif ref["neighbors"]:
        before = np.array([ref["center"], *ref["neighbors"]])
        after = np.array([f["center"] for f in peers])
        shifted = before + (after.mean(0) - before.mean(0))
        if sorted(map(tuple, shifted.round(6))) == sorted(map(tuple, after.round(6))):
            return peers[int(np.linalg.norm(after - shifted[0], axis=1).argmin())]
    candidate = matches[0]
    if any(math.dist(c, candidate["center"]) <= best + 1e-6 for c in ref["neighbors"]):
        return
    return candidate


def relocate(ref, feature, point):
    offset = np.array(point) - ref["center"]
    if feature["kind"] == "face":
        old = np.array(ref["size"])
        offset *= np.array(feature["size"]) / np.where(old, old, 1)
    else:
        axis = feature["axis"]
        offset[axis] *= feature["depth"] / ref["depth"]
        radial = offset.copy()
        radial[axis] = 0
        span = np.array(ref["span"])
        t = np.clip(radial.dot(span) / span.dot(span), -0.5, 0.5) if span.any() else 0
        offset += (radial - t * span) * (feature["diameter"] / ref["diameter"] - 1)
        offset += t * (np.array(feature["span"]) - span)
    return offset + feature["center"]


def measure(features, metric, refs, center=None):
    matches = [resolve(features, ref) for ref in refs]
    if not matches or not all(matches) or len(set(map(id, matches))) != len(matches):
        return
    hole = matches[0]
    if hole["kind"] != "hole":
        return
    if metric == "bore_diameter":
        return hole["diameter"]
    if metric == "hole_count":
        return sum(math.isclose(f["diameter"], hole["diameter"]) for f in _peers(features, hole))
    other = matches[1]
    axis = hole["axis"]
    if metric == "fixed_gap" and other["kind"] == "face":
        side = other["axis"]
        if side != axis and all(abs(a - b) <= length / 2 + 1e-6
                                for i, (a, b, length) in enumerate(zip(hole["center"], other["center"], other["size"]))
                                if i != side):
            return other["sign"] * (other["center"][side] - hole["center"][side]) - hole["diameter"] / 2
        return
    if any(f["kind"] != "hole" or f["axis"] != axis for f in matches):
        return
    points = np.delete([f["center"] for f in matches], axis, axis=1)
    if metric == "centered":
        if center is not None:
            return math.dist(points.mean(0), np.delete(center, axis))
        return
    if metric == "equal_spacing":
        return math.dist(points[1], (points[0] + points[2]) / 2)
    pitch = math.dist(*points)
    if metric == "fixed_gap":
        return pitch - (hole["diameter"] + other["diameter"]) / 2
    return pitch
