"""Which real sizes constrain a straight slide into a pocket?"""

import numpy as np
from trimesh.intersections import mesh_plane


def _gap(segments, axis, station):
    """Width between the first walls on opposite sides of the object's center."""
    start, end = segments[:, 0], segments[:, 1]
    other = 1 - axis
    crosses = (start[:, other] > station) != (end[:, other] > station)
    a, b = start[crosses], end[crosses]
    hit = a[:, axis] + (station - a[:, other]) * (b[:, axis] - a[:, axis]) / (b[:, other] - a[:, other])
    # An odd count on either side puts the center in material, e.g. the floor.
    left, right = hit[hit < 0], hit[hit >= 0]
    if len(left) and len(right) and len(left) % 2 == len(right) % 2 == 0:
        return right.min() - left.max()


def _projection(scan, points, axes, normal, horizontal, vertical):
    """Look down the opening, keeping both cards in the same orientation."""
    if scan is None:
        return
    right = horizontal @ np.eye(3)[axes]
    rotation = scan.matrix[:3, :3]
    # Keep the scan upright relative to its stored axes after a print rotation.
    direction = right @ rotation
    if direction[np.argmax(abs(direction))] < 0:
        right = -right
    camera = np.array([right, np.cross(right, normal), normal])
    xy = (points - scan.matrix[axes, 3]) @ camera[:2, axes].T
    # The two widest points may be at different heights. A single slice
    # through the middle would miss a raised button or a projecting rim.
    along = xy[:, int(vertical)]
    tips = xy[[along.argmin(), along.argmax()]]
    return {
        "object": scan.name, "basis": (camera @ rotation).round(8).tolist(),
        "tips": tips.round(4).tolist(), "vertical": bool(vertical),
    }


def _opening(part, item, insert, scan=None):
    """Sample the seated band in the final pose. A one-sided rest sets no width."""
    i = "XYZ".index(insert[-1])
    axes = [j for j in range(3) if j != i]
    sign = 1 if insert.startswith("-") else -1
    normal = np.eye(3)[i] * sign
    levels = item.vertices @ normal
    base = levels.min()
    top = (part.vertices @ normal).max()
    if top - base < 1:
        return
    # Only the portion that passes through the mouth matters, e.g. below a wider head.
    points = item.vertices[levels <= top][:, axes]
    if top < levels.max():
        cut = mesh_plane(item, normal, normal * top)
        points = np.vstack([points, cut.reshape(-1, 3)[:, axes]])
    extent = np.ptp(points, axis=0)
    if extent.min() < 1:
        return
    center = points.min(axis=0) + extent / 2
    # Similar X and Y spans alone would mistake a square for a cylinder.
    angles = np.arange(12) * np.pi / 12
    directions = np.array([np.cos(angles), np.sin(angles)])
    widths = np.ptp(points @ directions, axis=0)
    round_body = widths.min() >= 0.95 * widths.max()
    gaps = [[], []]
    for level in np.linspace(base, top, 13)[1:-1]:
        lines = mesh_plane(part, normal, normal * level)[:, :, axes] - center
        for j in range(2):
            # Side chords catch retaining lips either side of a thumb notch.
            for offset in ([0] if round_body else [0, -0.34, 0.34]):
                gap = _gap(lines, j, offset * extent[1 - j])
                if gap is not None:
                    gaps[j].append(gap)
    # Slots in a deck and open cradles can also have opposing edges. Require
    # both pairs of walls around the reference before inferring a pocket.
    if any(len(values) < 2 or min(values) < 0.9 * extent[j] for j, values in enumerate(gaps)):
        return
    if round_body:
        view = _projection(scan, points, axes, normal, directions[:, widths.argmax()], False)
        yield "diameter", "outside diameter", widths.max(), view, min(map(min, gaps))
    else:
        longest = extent.argmax()
        for j, values in enumerate(gaps):
            axis = "XYZ"[axes[j]]
            view = _projection(scan, points, axes, normal, np.eye(2)[longest], j != longest)
            label = "long side" if j == longest else "short side"
            if extent.min() >= 0.95 * extent.max():
                label = "horizontal span" if j == longest else "vertical span"
            yield axis, label, extent[j], view, min(values)


def assess(shape, insert, part_name, root, used):
    """Compare measured maximum spans against the sampled opening independently of mesh collisions."""
    from . import builder, checks, clearance, measurements, objects

    shown = shape._nurb_shown
    if len(shown) != 1:
        return [], []
    item = shown[0]
    if isinstance(item, objects.Scan):
        if item.exact is not None:
            return [], []
        reference = item.mesh
    elif any((root / "objects").glob("*.stl")):
        # A measured CAD reference can stand in for an incomplete phone scan.
        reference = builder.to_mesh(item, 0.2)
    else:
        return [], []

    spans = []
    part = builder.to_mesh(shape, 0.05, angular=0.04)
    scan = item if isinstance(item, objects.Scan) else None
    for key, label, estimate, view, opening in _opening(part, reference, insert, scan):
        name = shape._nurb_fit[2].get(key, f"{part_name}_max_{key.lower()}")
        if view:
            question = f"Confirm the {label} of the portion that slides into the holder."
        elif key == "diameter":
            question = "Measure across the widest part that goes into the holder. Include the rim, even if it sticks out only slightly."
        else:
            label = f"span along {key}"
            question = f"Measure the widest {label} that goes into the holder. Include anything that sticks out."
        spans.append({
            "axis": key, "label": label, "name": name,
            "opening_mm": float(opening), "estimate_mm": round(float(estimate), 2),
            "question": question,
            **({"projection": view} if view else {}),
        })
    if not spans and isinstance(item, objects.Scan):
        from .contacts import supports

        spans = supports(shape, item, insert)
        # A local reading only applies at this exact station on the stored scan.
        for span in spans:
            span["name"] = shape._nurb_fit[2].get(span["name"], span["name"])
        if len({s["name"] for s in spans}) != len(spans):
            raise ValueError("Use a separate measurement for each contact direction.")
    if not spans:
        return [], []

    findings = []
    records = measurements.load(root)
    for span in spans:
        name, label, opening = span["name"], span["label"], span["opening_mm"]
        span["opening_mm"] = round(opening, 2)
        entry = records.get(name, {})
        value = entry.get("value")
        if (not isinstance(value, (float, int)) or not np.isfinite(value) or value <= 0
                or entry.get("unit", "mm") != "mm"):
            value = None
        if value is None or entry.get("provisional"):
            state = "unconfirmed"
            message = span["question"]
        elif value >= opening:
            state = "blocked"
            message = f"The {opening:.2f} mm opening leaves no clearance for the measured {label} of {value:g} mm."
        elif name not in used:
            state = "unused"
            message = f"Rebuild the holder using the measured {label} of {value:g} mm."
        else:
            state = "checked"
        if state != "checked":
            severity = checks.FAIL if state == "blocked" else checks.WARN
            findings.append(checks.Finding("opening", severity, message))
        span["state"] = state
        span["measured_mm"] = value if state != "unconfirmed" else None
        if note := clearance.check(span, value):
            span["clearance_note"] = note
            findings.append(checks.Finding("opening", checks.WARN, note))
    return spans, findings
