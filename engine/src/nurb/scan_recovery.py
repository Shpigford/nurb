"""Fit a rectangular plate with one off-center round opening, in millimeters."""

import hashlib
import itertools
import math
import pathlib
import tempfile

import numpy as np

from . import builder, raster
from .recovery import Unsupported, _circle, _source, width_name

# Screening thresholds for a close scan, not a promise about printed accuracy.
LIMIT = 0.3
FACES = ("left", "right", "front", "back", "bottom", "top")


def _frame(mesh):
    """Seed from the oriented box, longest side first. Keep a right-handed basis."""
    if len(mesh.faces) > 300_000 or not np.isfinite(mesh.vertices).all():
        raise Unsupported("Use a cropped scan with at most 300,000 triangles.")
    try:
        box = mesh.bounding_box_oriented.primitive
    except Exception as exc:
        raise Unsupported("Scan both sides of the plate and its edges.") from exc
    axes = box.transform[:3, np.argsort(box.extents)[::-1]].copy()
    axes[:, 2] = np.cross(axes[:, 0], axes[:, 1])
    return box.transform[:3, 3], axes, np.sort(box.extents)[::-1]


def _planes(mesh, origin, axes, size):
    """Alternate closest plane assignment and rigid point-to-plane refinement."""
    from scipy.spatial.transform import Rotation

    centers = mesh.triangles_center
    weights = mesh.area_faces
    for _ in range(5):
        points = (centers - origin) @ axes
        gaps = abs(abs(points) - size / 2)
        axis = gaps.argmin(axis=1)
        rows = np.arange(len(points))
        coordinate = points[rows, axis]
        sign = np.sign(coordinate)
        face = axis * 2 + (sign > 0)
        normal = np.eye(3)[axis] * sign[:, None]
        keep = (gaps[rows, axis] < 2 * LIMIT) & (abs((mesh.face_normals @ axes * normal).sum(1)) > 0.8)
        if len(np.unique(face[keep])) < 6:
            raise Unsupported("An outside face is hidden. Scan all six faces to confirm the size.")
        # The three rotation terms fit a small turn. The six offsets locate
        # opposite faces independently, so a new pose cannot stretch the scan.
        design = np.column_stack((np.cross(points[keep], normal[keep]), np.eye(6)[face[keep]]))
        w = np.sqrt(weights[keep])
        solution, _, rank, _ = np.linalg.lstsq(design * w[:, None], abs(coordinate[keep]) * w, rcond=None)
        if rank < 9:
            raise Unsupported("Too little surface to resolve the plate orientation.")
        axes = axes @ Rotation.from_rotvec(solution[:3]).as_matrix()
        offsets = solution[3:].reshape(3, 2)
        origin = origin + axes @ ((offsets[:, 1] - offsets[:, 0]) / 2)
        size = offsets.sum(1)
    if min(size) < 5 * LIMIT or min(-np.diff(size)) < 3 * LIMIT:
        raise Unsupported("The plate axes are ambiguous or too thin to distinguish.")
    return origin, axes, size


def _opening(triangles, size):
    # A wall must have support away from every outside face. Do not infer
    # a bore from a dark spot or an empty loop on just one side.
    planes = (abs(abs(triangles) - size / 2).max(axis=1) <= LIMIT)
    same_side = np.ptp(triangles, axis=1) <= 2 * LIMIT
    inside = triangles[~(planes & same_side).any(1)]
    if len(inside) < 12:
        raise Unsupported("No distinct opening to orient the plate. Scan inside the hole.")
    cross = np.cross(inside[:, 1] - inside[:, 0], inside[:, 2] - inside[:, 0])
    area = np.linalg.norm(cross, axis=1) / 2
    horizontal = abs(cross[:, 2]) > 1.6 * area
    wall = inside[~horizontal].reshape(-1, 3)
    if len(wall) < 36:
        raise Unsupported("The hole wall is hidden. Its diameter is unconfirmed.")
    center, radius = _circle(wall[:, :2])
    if radius < 2 * LIMIT or (abs(center) + radius + LIMIT >= size[:2] / 2).any():
        raise Unsupported("Expected one round opening clear of the plate edges.")
    z = wall[:, 2]
    reaches = np.array([abs(z.min() + size[2] / 2), abs(z.max() - size[2] / 2)]) <= LIMIT
    if not reaches.any():
        raise Unsupported("The opening does not reach a visible face.")
    side = 0 if reaches.all() else (1 if reaches[1] else -1)
    depth = size[2]
    if side:
        if not horizontal.any():
            raise Unsupported("The hole floor is hidden. Its depth is unconfirmed.")
        floor = np.average(inside[horizontal, :, 2].mean(1), weights=area[horizontal])
        depth = size[2] / 2 - side * floor
        if min(depth, size[2] - depth) < 2 * LIMIT:
            raise Unsupported("Cannot distinguish a pocket from a through hole.")
    return center, radius, side, depth


def align(mesh, frame, opening, target):
    """Match the observed rim and opening side to a fixed design without flipping it."""
    origin, axes, _ = frame
    center, radius, side, depth = opening
    xy, r, face, length = target
    if min(abs(center)) <= LIMIT or min(abs(xy)) <= LIMIT:
        raise Unsupported("The opening is too close to center to resolve the orientation.")
    matches = []
    for x, y in itertools.product((-1, 1), repeat=2):
        signs = np.array([x, y, x * y])
        if (side * signs[2] == face and np.linalg.norm(center * signs[:2] - xy) <= LIMIT
                and abs(radius - r) <= LIMIT and abs(depth - length) <= LIMIT):
            matches.append(axes * signs)
    if len(matches) != 1:
        raise Unsupported("The opening is mirrored or its position leaves the orientation ambiguous.")
    return (mesh.triangles - origin) @ matches[0]


def _coverage(triangles, index, size, target):
    """Project each face separately so overlapping patches count only once."""
    xy, radius, side, depth = target
    n = 32
    grid = (np.indices((n, n))[::-1].transpose(1, 2, 0) + 0.5) / n - 0.5
    expected = np.ones((n, n), dtype=bool)
    if index < 6:
        axes = np.arange(3) != index // 2
        uv = triangles[:, :, axes] / size[axes] + 0.5
        if index == 5 or (index == 4 and not side):
            expected = np.linalg.norm(grid * size[:2] - xy, axis=2) >= radius
            # Check the whole projected triangle. Large caps can span the bore
            # with every vertex and even the centroid outside the opening.
            starts = triangles[:, :, :2] - xy
            ends = np.roll(starts, -1, axis=1)
            cross = starts[:, :, 0] * ends[:, :, 1] - starts[:, :, 1] * ends[:, :, 0]
            contains = (cross > 0).all(1) | (cross < 0).all(1)
            delta = ends - starts
            t = -(starts * delta).sum(2) / np.maximum((delta ** 2).sum(2), 1e-16)
            nearest = starts + delta * t.clip(0, 1)[:, :, None]
            if contains.any() or (np.linalg.norm(nearest, axis=2) < radius - LIMIT).any():
                raise Unsupported("The scan covers the opening. Check whether the hole goes through.")
    elif index == 6:
        # Unroll the wall. A triangle across the seam covers both ends.
        x, y, z = triangles.transpose(2, 0, 1)
        u = np.arctan2(y - xy[1], x - xy[0]) / (2 * math.pi) + 0.5
        u = np.where(u < u.max(1)[:, None] - 0.5, u + 1, u)
        uv = np.stack((u, (size[2] / 2 - z) / depth), axis=2)
        uv = np.concatenate((uv, uv[u.max(1) >= 1] - [1, 0]))
    else:
        uv = (triangles[:, :, :2] - xy) / (2 * radius) + 0.5
        expected = np.linalg.norm(grid, axis=2) <= 0.5

    pixels = uv.reshape(-1, 2) * n
    faces = np.arange(len(pixels)).reshape(-1, 3)
    _, hits = raster._rasterize(pixels, np.zeros(len(pixels)), faces, np.ones(len(faces), bool), n, n)
    observed = hits >= 0
    # A compact mask of supported regions for the agent, without the raw capture.
    missing = (expected & ~observed).reshape(4, 8, 4, 8).sum(axis=(1, 3))
    mask = "".join("1" if count < 8 else "0" for count in missing.flat)
    return float(observed[expected].mean()), mask


def _evidence(triangles, size, target):
    """Check the six planes and the wall separately. A big top cannot hide a missing side."""
    xy, radius, side, depth = target
    points = np.concatenate((triangles, triangles.mean(1)[:, None]), axis=1).reshape(-1, 3)
    gaps = np.stack([abs(points[:, i] - s * size[i] / 2) for i in range(3) for s in (-1, 1)])
    radial = np.linalg.norm(points[:, :2] - xy, axis=1)
    floor = size[2] / 2 - depth
    gaps[5] = np.maximum(gaps[5], radius - radial)
    if not side:
        gaps[4] = np.maximum(gaps[4], radius - radial)
    errors = [*gaps, np.maximum(abs(radial - radius), floor - points[:, 2])]
    names = [*FACES, "wall"]
    if side:
        names.append("floor")
        errors.append(np.maximum(abs(points[:, 2] - floor), radial - radius))
    # Include triangle centers so a cap spanning a hole cannot pass on rim vertices.
    residual = np.array(errors).reshape(len(names), -1, 4).max(2)
    closest = residual.argmin(0)
    worst = residual.min(0)
    coverage, masks = {}, {}
    if worst.max() > LIMIT:
        raise Unsupported("The scan has extra detail or too much noise. Scan just the plate again.")
    for i, name in enumerate(names):
        fraction, masks[name] = _coverage(triangles[closest == i], i, size, target)
        if fraction < (0.94 if name in ("wall", "floor") else 0.8):
            raise Unsupported(f"Too little coverage of the {name}. Scan that surface again to confirm the fit.")
        coverage[name] = round(fraction, 3)
    return dict(coverage=coverage, mask_4x4=masks, max_mm=round(float(worst.max()), 4), limit_mm=LIMIT)


def recover(mesh, unit, source, reference_mm, digest, *, inspect_print=False):
    origin, axes, size = _frame(mesh)
    if source == "guess":
        if reference_mm is None:
            return dict(
                reason="The scan has no units. Ask for one known distance with ask_measurement. Retry after a confirmed answer. Never use the guess.",
                ask_measurement=dict(name=width_name(digest), unit="mm", guess_mm=float(size[0]),
                                     measure="How long is the longest edge of the plate?",
                                     why="This sets the scale for the whole scan."),
            )
        scale = reference_mm / size[0]
        mesh.apply_scale(scale)
        origin, size = origin * scale, size * scale
        unit, source = "mm", "reference"
    elif reference_mm is not None:
        raise Unsupported("Use the known scan units without a reference length.")
    origin, axes, size = _planes(mesh, origin, axes, size)
    if source == "reference":
        # The reference belongs to the fitted edge, not its noisiest extreme.
        correction = reference_mm / size[0]
        mesh.apply_scale(correction)
        origin, size = origin * correction, size * correction
    frame = origin, axes, size
    opening = _opening((mesh.triangles - origin) @ axes, size)
    center, radius, side, depth = opening
    # Choose +X for the opening, then put a pocket on top. Its Y sign
    # carries handedness. A through hole has no distinguished top.
    x, y = center
    xy = np.array([abs(x), y * np.sign(x) * side if side else abs(y)])
    diameter = round(float(2 * radius), 2)
    size, xy, depth = size.round(2), xy.round(2), round(float(depth), 2)
    target = xy, diameter / 2, abs(side), depth
    triangles = align(mesh, frame, opening, target)
    evidence = _evidence(triangles, size, target)
    if inspect_print:
        return dict(size=size.tolist(), center=xy.tolist(), diameter=diameter,
                    pocket_depth=depth if side else None, evidence=evidence)
    # The same bytes at a corrected scale need a separate provisional fit.
    key = hashlib.sha256(f"{digest}:{unit}:{reference_mm}".encode()).hexdigest()[:8]
    fit = dict(name=f"bore_diameter_{key}", value_mm=diameter, provisional=True, how="Estimated from the scanned hole wall")
    code, trial, _ = _source((0, 0, 0), size, 0, [(*xy, diameter)],
                             pitch_tolerance=0, fit=fit, pocket=depth if side else None)
    with tempfile.TemporaryDirectory() as folder:
        file = pathlib.Path(folder) / "plate.py"
        file.write_text(code, encoding="utf-8")
        file.with_name("measurements.toml").write_text(
            f'[{fit["name"]}]\nvalue = {diameter}\nunit = "mm"\nhow = "scan"\nprovisional = true\n')
        base = builder.build(file)[0]
        edited = builder.build(file, trial)[0]
        delta = math.pi * depth * (diameter ** 2 - (diameter + trial["hole_adjustment"]) ** 2) / 4
        if not (base.is_valid and edited.is_valid and math.isclose(edited.volume - base.volume, delta, rel_tol=0.01)):
            raise Unsupported("The trial edit changed the wrong amount of material.")
    return dict(source=code, units=unit, unit_source=source, comparison=evidence, trial=trial,
                record_measurement=fit, provisional=True,
                note="All scan dimensions are estimates. Before write_part_source, record the provisional bore only "
                     "if absent. Keep any existing correction. Ask for other critical fits with ask_measurement.")
