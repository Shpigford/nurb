"""Recover one flat plate in its original frame. Never edit the attachment."""

import hashlib
import json
import math
import pathlib
import subprocess
import sys
import tempfile

import numpy as np
from build123d import GeomType

from . import builder, features, scan

TOLERANCE = 0.05  # mm, including the flats between STL vertices
MAX_HOLES = 16


class Unsupported(ValueError):
    pass


def _step(solid):
    if len(solid.solids()) != 1 or not solid.is_valid or len(solid.faces()) > 128:
        raise Unsupported("Expected one simple solid plate.")
    box = solid.bounding_box()
    tops = [f for f in solid.faces() if f.geom_type == GeomType.PLANE
            and f.normal_at().Z > 1 - 1e-9 and abs(f.center().Z - box.max.Z) < 1e-6]
    if len(tops) != 1:
        raise Unsupported("Expected a flat plate lying in the XY plane.")
    top = tops[0]
    arcs = [edge for edge in top.outer_wire().edges() if edge.geom_type == GeomType.CIRCLE]
    if arcs and len(arcs) != 4:
        raise Unsupported("Only four matching rounded corners are supported.")
    holes = [(f["center"][0], f["center"][1], f["diameter"]) for f in features.catalogue(solid)
             if f["kind"] == "hole" and f["axis"] == 2 and abs(f["depth"] - box.size.Z) < 1e-6]
    if len(holes) != len(top.inner_wires()):
        raise Unsupported("Only round through holes are editable. A slot or recess would be lost.")
    return list(box.center()), list(box.size), arcs[0].radius if arcs else 0, holes


def _profiles(mesh):
    """For a straight extrusion the top loops describe every vertical wall."""
    if len(mesh.faces) > 8192 or not mesh.is_volume or not np.isfinite(mesh.vertices).all():
        raise Unsupported("Expected one closed plate with at most 8,192 triangles.")
    lo, hi = mesh.bounds[:, 2]
    z = mesh.vertices[:, 2]
    if not np.all((z == lo) | (z == hi)):
        raise Unsupported("The mesh has more than two levels. Only flat plates are supported.")
    top = (z[mesh.faces] == hi).all(axis=1)
    bottom = (z[mesh.faces] == lo).all(axis=1)
    walls = mesh.triangles[~(top | bottom), :, :2]
    if (not (mesh.face_normals[top, 2] > 0).all() or not (mesh.face_normals[bottom, 2] < 0).all()
            or not (walls == np.roll(walls, 1, axis=1)).all(axis=2).any(axis=1).all()):
        raise Unsupported("The plate has sloped or inconsistent walls.")
    edges = mesh.edges.reshape(-1, 3, 2)[top].reshape(-1, 2)
    # Internal edges of the grouped coplanar triangles cancel in opposite pairs.
    boundary = set(map(tuple, edges))
    rim = [(a, b) for a, b in boundary if (b, a) not in boundary]
    links = dict(rim)
    if not links or len(links) != len(rim) or set(links) != set(links.values()):
        raise Unsupported("The plate has broken or touching outlines.")
    loops = []
    while links:
        start = i = next(iter(links))
        ring = []
        while True:
            ring.append(i)
            i = links.pop(i)
            if i == start:
                break
        points = np.asarray(mesh.vertices[ring, :2])
        area = np.sum(points[:, 0] * (np.roll(points[:, 1], -1) - np.roll(points[:, 1], 1)))
        loops.append((area, points))
    loops.sort(key=lambda item: -item[0])
    if loops[0][0] <= 0 or any(area >= 0 for area, _ in loops[1:]):
        raise Unsupported("Expected one continuous plate.")
    return [points for _, points in loops]


def _circle(points):
    origin = points.mean(axis=0)
    local = points - origin
    matrix = np.column_stack((2 * local, np.ones(len(points))))
    x, y, c = np.linalg.lstsq(matrix, (local ** 2).sum(axis=1), rcond=None)[0]
    center = origin + (x, y)
    radius = math.sqrt(x * x + y * y + c)
    return center, radius


def _bore(points):
    if len(points) < 12:
        raise Unsupported("An opening has too few facets to identify a round hole.")
    center, radius = _circle(points)
    # The closest point on each chord bounds the inward error even on uneven facets.
    delta = np.roll(points, -1, axis=0) - points
    t = ((center - points) * delta).sum(axis=1) / (delta ** 2).sum(axis=1)
    near = points + t.clip(0, 1)[:, None] * delta
    outer = np.linalg.norm(points - center, axis=1).max()
    inner = np.linalg.norm(near - center, axis=1).min()
    if max(outer - radius, radius - inner) > TOLERANCE:
        raise Unsupported("An opening differs from a circle by more than 0.05 mm.")
    return *center, 2 * radius


def _stl(mesh):
    outer, *rings = _profiles(mesh)
    if len(rings) > MAX_HOLES:
        raise Unsupported("Too many openings for an editable plate.")
    # Tangency points on the four extreme lines give the corner setbacks.
    setbacks = []
    for axis in (0, 1):
        other = 1 - axis
        for side in mesh.bounds[:, axis]:
            edge = outer[outer[:, axis] == side, other]
            if len(edge) < 2:
                raise Unsupported("Expected a rectangular plate aligned with X and Y.")
            setbacks.extend([edge.min() - mesh.bounds[0, other], mesh.bounds[1, other] - edge.max()])
    corner = float(np.mean(setbacks))
    if corner and (len(outer) < 16 or max(setbacks) - min(setbacks) > TOLERANCE):
        raise Unsupported("The corners are not four matching fillets.")
    # STL storage is float32. Do not split a pattern on the last few microns.
    holes = [tuple(round(float(v), 4) for v in _bore(r)) for r in rings]
    return mesh.bounds.mean(axis=0).round(5), mesh.extents.round(5), round(corner, 5), holes


def _distance(ring, target):
    """Worst distance from every vertex and chord midpoint to the other outline."""
    ends = np.roll(target, -1, axis=0)
    delta = ends - target
    lengths = (delta ** 2).sum(axis=1)
    points = np.vstack((ring, (ring + np.roll(ring, 1, axis=0)) / 2))
    worst = 0.0
    for chunk in np.array_split(points, math.ceil(len(points) / 64)):
        offsets = chunk[:, None] - target
        t = (offsets * delta).sum(axis=2) / lengths
        gaps = np.linalg.norm(offsets - t.clip(0, 1)[:, :, None] * delta, axis=2)
        worst = max(worst, float(gaps.min(axis=1).max()))
    return worst


def _center(ring):
    return (ring.min(0) + ring.max(0)) / 2


def _compare(original, rebuilt):
    if not rebuilt.is_valid or len(rebuilt.solids()) != 1:
        raise Unsupported("The recovered plate is not one solid.")
    solid = original.metadata.get("brep")
    if solid is not None:
        errors = [abs(a.cut(b).volume) for a, b in ((solid, rebuilt), (rebuilt, solid))]
        unit, limit = "mm3", 1e-6
    else:
        candidate = builder.to_mesh(rebuilt, 0.002)
        candidate.merge_vertices(merge_tex=True, merge_norm=True, digits_vertex=6)
        a, b = _profiles(original), _profiles(candidate)
        if len(a) != len(b):
            raise Unsupported("The reconstruction lost or added an opening.")
        # Match by position, never by triangle order. Include both end planes.
        vertical = float(abs(original.bounds[:, 2] - candidate.bounds[:, 2]).max())
        errors = [vertical, vertical]
        for position, ring in enumerate(a):
            center = _center(ring)
            index = 0 if position == 0 else min(range(len(b)), key=lambda i: math.dist(center, _center(b[i])))
            other = b.pop(index)
            errors[0] = max(errors[0], _distance(ring, other))
            errors[1] = max(errors[1], _distance(other, ring))
        unit, limit = "mm", TOLERANCE
    if not all(error <= limit for error in errors):
        raise Unsupported("The rebuilt plate differs from the original. An outline or cut would change.")
    return dict(original_to_part=errors[0], part_to_original=errors[1], unit=unit, limit=limit)


def _number(value):
    value = float(value)
    if not math.isfinite(value):
        raise Unsupported("The model has invalid dimensions.")
    return round(value, 9)


def _source(center, size, corner, holes, *, pitch_tolerance, fit=None, pocket=None):
    if len(holes) > MAX_HOLES:
        raise Unsupported("Too many holes for an editable plate.")
    cx, cy, cz = map(_number, center)
    params = dict(zip(("width", "depth", "thickness"), map(_number, size)))
    body = ["plate = Box(width, depth, thickness)"]
    if corner:
        params["corner_radius"] = _number(corner)
        body.append("plate = fillet(plate.edges().filter_by(Axis.Z), corner_radius)")
    holes = sorted((_number(x - cx), _number(y - cy), _number(d)) for x, y, d in holes)
    xs = sorted({x for x, _, _ in holes})
    ys = sorted({y for _, y, _ in holes})
    grid = (len(holes) > 1 and len(xs) * len(ys) == len(holes) and len({d for _, _, d in holes}) == 1
            and all(np.allclose(axis, np.linspace(axis[0], axis[-1], len(axis)), atol=pitch_tolerance, rtol=0)
                    for axis in (xs, ys)))
    if fit:
        x, y, diameter = holes[0]
        params.update(hole_x=x, hole_y=y)
        body.append(f'hole_diameter = measured("{fit["name"]}") + hole_adjustment')
        body.extend(["if hole_diameter <= 0:", '    reject("Keep the hole diameter positive.")'])
        if pocket:
            params["hole_depth"] = pocket
            body.extend(["if hole_depth >= thickness:", '    reject("Keep material under the hole.")',
                         "plate -= Pos(hole_x, hole_y, (thickness - hole_depth + 1) / 2) * Cylinder(hole_diameter / 2, hole_depth + 1)"])
        else:
            body.append("plate -= Pos(hole_x, hole_y) * Cylinder(hole_diameter / 2, thickness + 2)")
    elif grid:
        params["hole_diameter"] = holes[0][2]
        for axis, values in (("x", xs), ("y", ys)):
            if len(values) > 1:
                params[f"spacing_{axis}"] = _number((values[-1] - values[0]) / (len(values) - 1))
                body.append(f"{axis}s = [{values[0]} + i * spacing_{axis} for i in range({len(values)})]")
            else:
                body.append(f"{axis}s = {values}")
        body.extend(["for x in xs:", "    for y in ys:",
                     "        plate -= Pos(x, y) * Cylinder(hole_diameter / 2, thickness + 2)"])
    else:
        for i, (x, y, diameter) in enumerate(holes, 1):
            name = "hole_diameter" if i == 1 else f"hole_{i}_diameter"
            params[name] = diameter
            body.append(f"plate -= Pos({x}, {y}) * Cylinder({name} / 2, thickness + 2)")
    if holes:
        body.extend([
            "rims = plate.faces().sort_by(Axis.Z)[-1].wires()",
            f"if len(rims) != {len(holes) + 1} or any(a.distance_to(b) < 1e-6 for i, a in enumerate(rims) for b in rims[:i]):",
            '    reject("Keep each hole inside the plate and clear of the other holes.")',
        ])
    body.append(f"return Pos({cx}, {cy}, {cz}) * plate")
    positive = [k for k in params if k not in ("hole_x", "hole_y")]
    if fit:
        params["hole_adjustment"] = 0.0
    defaults = ", ".join(f"{key}={value}" for key, value in params.items())
    body[:0] = [f"if min({', '.join(positive)}) <= 0:", '    reject("Use positive dimensions.")']
    code = f"from nurb import *\n\n\n@part\ndef plate({defaults}):\n    " + "\n    ".join(body) + "\n"
    if fit:
        return code, {"hole_adjustment": -diameter * 0.1}, False
    name = "hole_diameter" if holes else "thickness"
    return code, {name: params[name] * 0.9}, grid


def _flex(base, trial, override, grid):
    center, size, radius, holes = _step(base)
    after, changed, corner, actual = _step(trial)
    if "thickness" in override:
        size[2] = override["thickness"]
    expected = []
    for index, (x, y, diameter) in enumerate(sorted(holes)):
        if index == 0 or grid:
            diameter = override["hole_diameter"]
        expected.append((x, y, diameter))
    if (math.dist(center, after) > 1e-6 or math.dist(size, changed) > 1e-6
            or abs(radius - corner) > 1e-6 or len(expected) != len(actual)
            or any(math.dist(a, b) > 1e-6 for a, b in zip(expected, sorted(actual)))):
        raise Unsupported("A trial resize changed another feature.")


def width_name(digest):
    return f"plate_width_{digest[:8]}"


def recover(path, units=None, *, capture=False, reference_mm=None, inspect_print=False):
    mesh, unit, source = scan.load(path)
    phone = mesh.metadata.get("header") == scan.PHONE_HEADER
    capture = capture or phone or reference_mm is not None
    if capture and source == "file" and units:
        raise Unsupported("The scan declares its own units. Omit units.")
    if units:
        mesh.apply_scale(scan.UNITS[units] / scan.UNITS[unit])
        unit, source = units, "argument"
    if capture:
        from . import scan_recovery

        if reference_mm is not None and (not math.isfinite(reference_mm) or reference_mm <= 0):
            raise Unsupported("Use a positive measured length in millimeters.")
        with open(path, "rb") as file:
            digest = hashlib.file_digest(file, "sha256").hexdigest()
        return scan_recovery.recover(mesh, unit, source, reference_mm, digest, inspect_print=inspect_print)
    if source == "guess":
        raise Unsupported("Confirm the STL units before recovering dimensions.")
    solid = mesh.metadata.get("brep")
    dimensions = _step(solid) if solid is not None else _stl(mesh)
    code, override, grid = _source(*dimensions, pitch_tolerance=1e-7 if solid is not None else 0.0001)
    # Only fixed template text and finite numeric literals enter this scratch build.
    with tempfile.TemporaryDirectory() as folder:
        file = pathlib.Path(folder) / "plate.py"
        file.write_text(code, encoding="utf-8")
        base = builder.build(file)[0]
        comparison = _compare(mesh, base)
        trial = builder.build(file, override)[0]
    _flex(base, trial, override, grid)
    return dict(source=code, units=unit, unit_source=source, comparison=comparison, trial=override)


def from_bytes(data, suffix, units, **options):
    """Bound native CAD work and keep it out of the serve process."""
    try:
        result = subprocess.run(
            [sys.executable, "-I", "-m", "nurb.recovery", suffix, units or "", json.dumps(options)],
            input=data, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=30,
        )
        if not result.returncode:
            return json.loads(result.stdout)
    except (subprocess.TimeoutExpired, ValueError):
        pass
    return {"reason": "Could not read the plate. Check the file or try a smaller mesh with just the plate."}


if __name__ == "__main__":
    from . import recovery

    with tempfile.TemporaryDirectory() as folder:
        path = pathlib.Path(folder) / ("input" + sys.argv[1])
        path.write_bytes(sys.stdin.buffer.read())
        try:
            result = recovery.recover(path, sys.argv[2] or None, **json.loads(sys.argv[3]))
        except recovery.Unsupported as exc:
            result = {"reason": str(exc)}
        print(json.dumps(result, allow_nan=False))
