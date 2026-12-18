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
