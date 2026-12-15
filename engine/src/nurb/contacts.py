"""Locate a caliper reading on the original scan from the faces of an open holder."""

import numpy as np

from . import clearance, object_fit, objects


def _section(scan, along, across, position):
    low, high = scan.mesh.bounds[:, along]
    if not low < position < high:
        return
    # The card renders the stored mesh. Undo any axis swap or reversal made
    # when the part stood the object up, including which end to measure from.
    rotation = scan.matrix[:3, :3]
    i, j = np.abs(rotation[[along, across]]).argmax(axis=1)
    if min(abs(rotation[along, i]), abs(rotation[across, j])) < 1 - 1e-8:
        return
    at = round(float(position - low if rotation[along, i] > 0 else high - position), 1)
    if not 0 < at < high - low:
        return
    distance = at if rotation[along, i] > 0 else high - low - at
    ends = object_fit.section(scan.mesh, "xyz"[along], "xyz"[across], distance)
    if not ends:
        return
    return i, j, at, ends


def _candidate(scan, section, across, lo, hi, curved, guide=None):
    if not section:
        return
    i, j, at, ends = section
    instruction = "Keep the calipers on the marked line."
    if guide and max(lo - ends[0], ends[1] - hi) > objects.CUTS_INTO:
        # In plan a pin above a short guide can hide the wall it holds.
        # Switch views only if both caliper tips match the seated contacts.
        up, height, faces = guide
        gaps = clearance.side_gaps(scan.mesh, faces, across, (lo + hi) / 2)
        if not gaps:
            return
        left, right = lo + gaps[0], hi - gaps[1]
        if max(left - ends[0], ends[1] - right) > objects.FITS["snug"]:
            alternate = _section(scan, up, across, height)
            if not alternate:
                return
            i, j, at, ends = alternate
            instruction = "Exclude any protrusions above the marked line."
            if max(abs(ends[0] - left), abs(ends[1] - right)) > objects.FITS["snug"]:
                return
    if max(abs(ends[0] - lo), abs(ends[1] - hi)) > (hi - lo) * 0.15:
        return
    section = {"object": scan.name, "along": "xyz"[i], "across": "xyz"[j], "at_mm": at}
    origin = "the base" if i == 2 else "the end shown at the bottom of the picture"
    location = f"{at:g} mm from {origin}"
    label = "body diameter" if curved else "case width"
    station = f"{at:g}".replace(".", "_")
    return {
        "section": section,
        "axis": "diameter" if curved else "XYZ"[across],
        "label": label,
        "name": f"{scan.name}_{'diameter' if curved else 'width'}_{'xyz'[j]}_at_{'xyz'[i]}_{station}_mm",
        "question": f"Measure straight across the outside, {location}. {instruction}",
        "opening_mm": float(hi - lo),
        "estimate_mm": round(ends[1] - ends[0], 2),
    }


def _end_stops(scan, rails, insert, across, along, center, width):
    """A central stop facing two separated tabs can constrain the other direction."""
    up = "XYZ".index(insert[-1])
    middle_axis = scan.mesh.bounds[:, across].mean()
    stops = sorted(
        ((a, b, face) for axis, sign, a, b, face in rails
         if axis == across and a[along] >= center - width / 2 and b[along] <= center + width / 2
         and sign * (middle_axis - a[across]) > 0),
        key=lambda stop: stop[0][along],
    )
    if len(stops) != 3:
        return
    left, middle, right = stops
    if left[1][along] > middle[0][along] or middle[1][along] > right[0][along]:
        return
    if not np.isclose(left[0][across], right[0][across]):
        return
    bottom = max(a[up] for a, _, _ in stops)
    top = min(b[up] for _, b, _ in stops)
    if top - bottom < 1:
        return
    height = top if insert.startswith("-") else bottom
    lo, hi = sorted([middle[0][across], left[0][across]])
    if not lo < middle_axis < hi:
        return
    section = _section(scan, up, across, height)
    if not section:
        return
    # Both feet must agree with the illustrated endpoints, even if a tab
    # covers empty space or a protrusion elsewhere changes the silhouette.
    ends = section[-1]
    pairs = []
    for tab in (left, right):
        gaps = clearance.side_gaps(scan.mesh, [middle[2], tab[2]], across, (lo + hi) / 2)
        if not gaps or max(abs(lo + gaps[0] - ends[0]), abs(hi - gaps[1] - ends[1])) > objects.FITS["snug"]:
            return
        pairs.append(gaps)
    row = _candidate(scan, section, across, lo, hi, False)
    if row:
        row["label"] = "case depth"
        row["clearance"] = clearance.travel(across, [min(side) for side in zip(*pairs)])
    return row


def supports(shape, scan, insert):
    """One curved lip or one pair of local guides with optional end stops."""
    from build123d import GeomType, Shape

    if not isinstance(shape, Shape):
        return []
    up = "XYZ".index(insert[-1])
    transverse = [i for i in range(3) if i != up]
    low, high = scan.mesh.bounds
    rails = []
    curves = {}
    candidates = []
    for face in shape.faces():
        if face.geom_type not in (GeomType.PLANE, GeomType.CYLINDER):
            continue
        bb = face.bounding_box()
        a, b = np.array(tuple(bb.min)), np.array(tuple(bb.max))
        if min(b[up], high[up]) - max(a[up], low[up]) < 1:
            continue
        normal = np.array(tuple(face.normal_at(0.5, 0.5)))
        if face.geom_type == GeomType.PLANE:
            across = int(abs(normal).argmax())
            if across != up and abs(normal[across]) > 0.99999:
                rails.append((across, normal[across], a, b, face))
            continue

        axis = face.axis_of_rotation
        if abs(tuple(axis.direction)[up]) < 0.99999:
            continue
        center = np.array(tuple(axis.position))
        radial = np.array(tuple(face.position_at(0.5, 0.5))) - center
        # The outer wall points away from its axis. A closed bore needs the
        # maximum size on the way in, not a single section at its mouth.
        if normal @ radial >= 0:
            continue
        # Trimmed faces can lack face.radius even on a true cylinder.
        radius = np.linalg.norm(radial[transverse])
        # A slot opposite the cylinder seam leaves the same wall in two faces.
        key = tuple(np.round([*center[transverse], radius, a[up], b[up]], 5))
        curves.setdefault(key, []).append((a, b, face))

    for key, faces in curves.items():
        radius = key[2]
        a = np.min([f[0] for f in faces], axis=0)
        b = np.max([f[1] for f in faces], axis=0)
        wrap = sum(f[2].area for f in faces) / (2 * np.pi * radius * (b[up] - a[up]))
        if not 0.5 <= wrap < 0.99:
            continue
        height = b[up] if insert.startswith("-") else a[up]
        for across, middle in zip(transverse, key[:2]):
            lo, hi = middle - radius, middle + radius
            if a[across] > lo + 0.01 or b[across] < hi - 0.01:
                continue
            row = _candidate(scan, _section(scan, up, across, height), across, lo, hi, True)
            if row:
                candidates.append((row, [f[2] for f in faces], up, across, middle, True))
                break

    # A detailed part with many vertical faces has no obvious pair of guides.
    if len(rails) > 32:
        return []
    for across, sign, a, b, left in rails:
        if sign < 0:
            continue
        along = next(i for i in transverse if i != across)
        for other, side, c, d, right in rails:
            if other != across or side > 0 or c[across] <= a[across]:
                continue
            if min(b[up], d[up]) - max(a[up], c[up]) < 1:
                continue
            start, end = max(a[along], c[along]), min(b[along], d[along])
            # A long channel needs clearance along its length. A center
            # reading is only representative of a short pair of guides.
            if not 1 <= end - start < scan.mesh.extents[along] / 2:
                continue
            height = min(b[up], d[up]) if insert.startswith("-") else max(a[up], c[up])
            section = _section(scan, along, across, (start + end) / 2)
            row = _candidate(scan, section, across, a[across], c[across], False,
                             guide=(up, height, [left, right]))
            if row:
                candidates.append((row, [left, right], along, across, (a[across] + c[across]) / 2, False))
    if len(candidates) != 1:
        return []
    row, faces, along, across, center, curved = candidates[0]
    play = clearance.at_support(scan.mesh, faces, along, across, insert, center, curved)
    if play:
        row["clearance"] = play
    rows = [row]
    if not curved:
        if depth := _end_stops(scan, rails, insert, along, across, center, row["opening_mm"]):
            rows.append(depth)
    return rows
