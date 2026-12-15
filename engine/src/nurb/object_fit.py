"""Fit evidence shared by the measurement card, the agent and the build checks."""

import io

import numpy as np

from . import raster


def _depth(mesh, xy, z, size):
    return raster._rasterize(xy, z, mesh.faces, np.ones(len(mesh.faces), dtype=bool), *size)[0]


def opening_diagram(mesh, projection):
    """Show the maximum span with caliper marks outside the scan silhouette."""
    from PIL import Image, ImageDraw

    basis = np.asarray(projection["basis"])
    vertices = mesh.vertices @ basis.T
    xy = vertices[:, :2]
    width, height = 480, 300
    scale = min((width - 80) / np.ptp(xy[:, 0]), (height - 76) / np.ptp(xy[:, 1]))
    origin = [width / 2 - 14, height / 2 - 14] - (xy.min(0) + xy.max(0)) * scale / 2
    pixels = xy * scale + origin
    depth, faces = raster._rasterize(pixels, vertices[:, 2], mesh.faces,
                                     np.ones(len(mesh.faces), dtype=bool), width, height)
    seen = faces >= 0
    light = mesh.face_normals @ (basis.T @ [-0.4, -0.5, 0.75])
    relief = (depth[seen] - vertices[:, 2].min()) / max(np.ptp(vertices[:, 2]), 0.01)
    shade = np.zeros(depth.shape, dtype=np.uint8)
    shade[seen] = 1 + np.rint(9 * relief + 12 * light[faces[seen]].clip(0, 1))
    image = Image.fromarray(shade)
    colors = [v for k in range(22) for v in (48 + 6 * k, 63 + 6 * k, 77 + 6 * k)]
    image.putpalette([23, 27, 34] + colors + [255, 132, 92, 255, 239, 222, 225, 138, 108])
    draw = ImageDraw.Draw(image)
    vertical = projection["vertical"]

    def point(along, out):
        return (out, along) if vertical else (along, out)

    tips = np.rint(np.asarray(projection["tips"]) * scale + origin).astype(int)
    if vertical:
        tips = tips[:, ::-1]
    edge = round(pixels[:, 0 if vertical else 1].max()) + 32
    draw.line([point(x, edge) for x, _ in tips], fill=23, width=4)
    for (x, y), sign in zip(tips, (1, -1)):
        draw.line([point(x, y), point(x, edge + 10)], fill=25, width=2)
        draw.polygon([point(x, edge), point(x + sign * 14, edge - 7), point(x + sign * 14, edge + 7)], fill=23)
        a, b = point(x, y)
        draw.ellipse((a - 6, b - 6, a + 6, b + 6), fill=24, outline=23, width=3)
    out = io.BytesIO()
    image.save(out, format="PNG", transparency=0)
    return out.getvalue()


def section(mesh, along, across, at_mm):
    """Outside caliper span at a station, including anything sticking out there."""
    from trimesh.intersections import mesh_plane

    i, j = "xyz".index(along), "xyz".index(across)
    if i == j:
        raise ValueError("Choose different axes for along and across.")
    if not 0 < at_mm < mesh.extents[i]:
        raise ValueError(f"Choose a distance inside the object, between 0 and {mesh.extents[i]:g} mm.")
    normal = np.eye(3)[i]
    cut = mesh_plane(mesh, normal, mesh.bounds[0] + normal * at_mm)
    if not len(cut):
        return None
    edges = cut[:, :, j]
    return float(edges.min()), float(edges.max())


def diagram(mesh, along, across, at_mm):
    """Show the real silhouette with the two caliper contacts marked, never a guessed number."""
    from PIL import Image, ImageDraw

    ends = section(mesh, along, across, at_mm)
    if ends is None:
        raise ValueError("The scan is empty there. Choose a section that crosses the object.")
    i, j = "xyz".index(along), "xyz".index(across)
    # Look from above for a plan, and from the front or right for an elevation.
    normal = np.cross(np.eye(3)[j], np.eye(3)[i])
    flip = 1 if normal @ [1, -1, 1] > 0 else -1
    width, height = 480, 300
    scale = min((width - 64) / mesh.extents[j], (height - 40) / mesh.extents[i])
    center = mesh.bounds.mean(axis=0)
    xy = (mesh.vertices[:, [j, i]] - center[[j, i]]) * [flip * scale, -scale] + [width / 2, height / 2]
    depth = _depth(mesh, xy, mesh.vertices @ (normal * flip), (width, height))
    seen = np.isfinite(depth)
    if not seen.any():
        raise ValueError("No surface is visible from this direction. Choose another pair of axes.")
    shade = np.zeros(depth.shape, dtype=np.uint8)
    shade[seen] = 1 + np.rint(13 * (depth[seen] - depth[seen].min()) / max(np.ptp(depth[seen]), 0.01))
    image = Image.fromarray(shade)
    colors = [v for k in range(14) for v in (61 + 6 * k, 74 + 6 * k, 86 + 6 * k)]
    image.putpalette([23, 27, 34] + colors + [255, 132, 92, 255, 239, 222])
    draw = ImageDraw.Draw(image)
    y = round(height / 2 + (mesh.extents[i] / 2 - at_mm) * scale)
    left, right = sorted(round(width / 2 + (x - center[j]) * flip * scale) for x in ends)
    draw.line((left, y, right, y), fill=15, width=4)
    for x in (left, right):
        draw.line((x, y - 13, x, y + 13), fill=15, width=5)
        draw.ellipse((x - 5, y - 5, x + 5, y + 5), fill=16, outline=15, width=2)
    out = io.BytesIO()
    image.save(out, format="PNG", transparency=0)
    return out.getvalue(), round(ends[1] - ends[0], 2)


def profile(mesh, along, across, at_mm=None):
    """Compare sections along the object's length and locate its widest projection."""
    i, j = "xyz".index(along), "xyz".index(across)
    extent = mesh.extents[i]
    offsets = extent * np.array([.01, .03, .1, .2, .3, .4, .5, .6, .7, .8, .9, .97, .99])
    rows = []
    for offset in offsets:
        ends = section(mesh, along, across, offset)
        rows.append([round(float(offset), 3), round(ends[1] - ends[0], 2) if ends else None])
    if at_mm is None:
        available = [float(offset) for offset, row in zip(offsets, rows) if row[1]]
        at_mm = min(available, key=lambda x: abs(x - extent / 2), default=None)
        if at_mm is None:
            raise ValueError("No sections crossed the scan. Choose an at_mm inside the object.")
    picture, span = diagram(mesh, along, across, at_mm)
    extremes = mesh.vertices[:, j]
    return {
        "along": along, "across": across, "length_mm": round(float(extent), 3),
        "outside_mm": round(float(mesh.extents[j]), 2),
        "extremes_at_mm": [round(float(mesh.vertices[k, i] - mesh.bounds[0, i]), 2)
                           for k in (extremes.argmin(), extremes.argmax())],
        "sections_mm": rows, "at_mm": at_mm, "span_mm": span,
        "note": "Rows are [distance from the low end, outside span] in mm. Missing cuts are null. "
                "Opposite extremes may be at different heights. Spans include handles and buttons. "
                "Scan estimates only. Choose the surface the design uses, check the photos and read_measurements. "
                "For short guides or an open curved lip, build with the seated scan and insert first. "
                "The build asks at the supports. Avoid asking at an arbitrary section. "
                "For a closed pocket, first confirm the widest span that must pass through the opening, "
                "including the leading rim or protrusions. Scans can miss the ends. "
                "Use ask_measurement with a section only if it marks those contacts, then build with measured().",
    }, picture


def travel(part, item, along, name):
    """Check a straight slide in both directions, including undercuts between the end poses.

    Looking down the exit axis, the back of the object must clear the front of the
    part on every ray. A blocked ray means they meet somewhere during the slide,
    even with a thin lip. Sample across the opening, never along the travel.
    """
    from . import checks, objects

    exit_axis = -objects._direction(along)
    across = np.array(objects._basis(exit_axis)).T
    a, b = part.vertices @ across, item.vertices @ across
    low = np.maximum(a.min(axis=0), b.min(axis=0))
    high = np.minimum(a.max(axis=0), b.max(axis=0))
    if (high <= low).any():
        return []
    size = np.ceil((high - low) / 0.15).clip(1, 1024).astype(int)
    pitch = (high - low) / size
    front = _depth(part, (a - low) / pitch, part.vertices @ exit_axis, size)
    back = -_depth(item, (b - low) / pitch, item.vertices @ -exit_axis, size)
    overlap = front - back
    y, x = np.unravel_index(np.argmax(overlap), front.shape)
    if overlap[y, x] <= objects.CUTS_INTO:
        return []
    point = across @ (low + (np.array([x, y]) + 0.5) * pitch) + exit_axis * front[y, x]
    return [checks.Finding(
        "object", checks.FAIL,
        f"The part blocks {name} here on the way in and out. Open the path or change the direction of insertion.",
        where=tuple(round(float(v), 2) for v in point),
    )]


def access_box(scan, face, center, size, depth, inset):
    """Use the scan's stored axes even after the part has stood it up or tilted it."""
    from build123d import Box, Plane, Pos

    if face not in ("X", "-X", "Y", "-Y", "Z", "-Z"):
        raise ValueError('Choose a scan face like "Z" or "-X".')
    i = "XYZ".index(face[-1])
    axes = [j for j in range(3) if j != i]
    sign = -1 if face.startswith("-") else 1
    rotation, origin = scan.matrix[:3, :3], scan.matrix[:3, 3]
    vertices = (scan.mesh.vertices - origin) @ rotation
    low, high = vertices.min(axis=0), vertices.max(axis=0)
    center, size = np.asarray(center, dtype=float), np.asarray(size, dtype=float)
    if center.shape != (2,) or size.shape != (2,) or not np.isfinite([*center, *size, depth, inset]).all():
        raise ValueError("Give center and size as two finite distances each, and depth and inset in mm.")
    if (center < 0).any() or (center > (high - low)[axes] + 1e-6).any():
        raise ValueError("Place the center on the scan face, measured from the low corner.")
    if (size <= 0).any() or depth <= 0 or not 0 <= inset <= high[i] - low[i] + 1e-6:
        raise ValueError("Give positive size and depth, and an inset between zero and the scan thickness.")
    point, dims = np.empty(3), np.empty(3)
    point[axes], dims[axes] = low[axes] + center, size
    point[i] = (high if sign > 0 else low)[i] + sign * (depth - inset) / 2
    dims[i] = depth + inset
    pose = Plane(origin=tuple(origin), x_dir=tuple(rotation[:, 0]), z_dir=tuple(rotation[:, 2]))
    return pose.location * Pos(*point) * Box(*dims)


def access_findings(shape, spaces):
    """Keep named operating volumes free of printed material. Touching is fine."""
    from . import checks

    found = []
    for label, space in spaces.items():
        overlap = shape & space
        if overlap and overlap.volume > 1e-6:
            # Two lips can block opposite sides. Their combined center is in free air.
            pieces = overlap.solids() if hasattr(overlap, "solids") else overlap.bodies()
            overlap = max(pieces, key=lambda solid: solid.volume)
            found.append(checks.Finding(
                "object", checks.FAIL, f"The part blocks space needed for {label}. Leave this area open.",
                where=tuple(round(float(v), 2) for v in overlap.bounding_box().center()),
            ))
    return found
