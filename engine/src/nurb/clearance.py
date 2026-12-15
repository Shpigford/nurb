"""Estimate sideways travel between opposing supports with the object seated."""

import numpy as np

from . import builder, object_fit, objects, raster


def _grid(low, high):
    size = np.ceil((high - low) / 0.1 - 1e-8).clip(1, 768).astype(int)
    return size, (high - low) / size


def side_gaps(item, faces, across, center):
    """Cast parallel rays through the actual inside walls, including slots and curved lips."""
    points = []
    for face in faces:
        face.mesh(0.05, 0.04)
        points.extend(builder.face_triangles(face))
    if not points:
        return
    points = np.reshape(points, (-1, 3))
    triangles = np.arange(len(points)).reshape(-1, 3)
    axes = [i for i in range(3) if i != across]
    low = np.maximum(points.min(axis=0), item.bounds[0])[axes]
    high = np.minimum(points.max(axis=0), item.bounds[1])[axes]
    if (low >= high).any():
        return
    size, pitch = _grid(low, high)
    wall_xy = (points[:, axes] - low) / pitch
    item_xy = (item.vertices[:, axes] - low) / pitch
    depth = points[:, across] - center
    gaps = []
    for sign in (-1, 1):
        # The first point to hit can be at a different height on each side.
        visible = depth[triangles].mean(axis=1) * sign > 0
        wall = -raster._rasterize(wall_xy, -sign * depth, triangles, visible, *size)[0]
        surface = object_fit._depth(item, item_xy, sign * (item.vertices[:, across] - center), size)
        gap = (wall - surface).min()
        if not np.isfinite(gap):
            return
        gaps.append(round(float(gap), 2))
    return gaps


def _guide_trial(item, faces, along, across, insert):
    """Search a pair of matching rectangular guides without changing the measured opening."""
    up = "XYZ".index(insert[-1])
    sign = 1 if insert.startswith("-") else -1
    bounds = []
    for face in faces:
        box = face.bounding_box()
        a, b = np.array(tuple(box.min)), np.array(tuple(box.max))
        width = b[along] - a[along]
        height = b[up] - a[up]
        if not np.isclose(face.area, width * height):
            return
        bounds.append([a[along], b[along], sign * (a[up] if sign > 0 else b[up]), height])
    if not np.allclose(*bounds):
        return
    start, end, floor, height = bounds[0]
    width = end - start
    reach = (item.vertices[:, up] * sign).max() - floor
    if reach <= 0:
        return
    size, pitch = _grid(np.zeros(2), np.array([width, reach]))
    xy = (item.vertices[:, [along, up]] * [1, sign] - [start, floor]) / pitch
    # A taller wall must also clear everything below its new top during entry.
    gaps = []
    for side, face in zip((-1, 1), faces):
        wall = tuple(face.center())[across]
        gaps.append(-object_fit._depth(item, xy, side * (item.vertices[:, across] - wall), size))
    distance = np.abs((np.arange(size[0]) + 0.5) * pitch[0] - width / 2)
    levels = (np.arange(size[1]) + 1) * pitch[1]
    gaps = np.array(gaps)
    for divisor in (1, 2, 4):
        length = round(float(width / divisor), 1)
        if length < 2:
            break
        active = distance <= length / 2
        if not active.any():
            continue
        limits = np.minimum.accumulate(np.min(gaps[:, :, active], axis=2), axis=1)
        good = np.all((limits >= objects.FITS["snug"]) & (limits <= objects.FITS["loose"]), axis=0)
        # Avoid grazing the leading edge of a step. A rounded height must
        # still work a sample above and below the proposed top.
        stable = np.r_[False, good[:-2] & good[1:-1] & good[2:], False]
        if stable.any():
            error = np.max(abs(limits[:, stable] - objects.FITS["normal"]), axis=0)
            level = levels[stable][np.lexsort((abs(levels[stable] - height), error))[0]]
            return {"length_mm": length, "height_mm": round(float(level), 1)}


def travel(across, gaps):
    play = round(sum(gaps), 2)
    status = "estimated"
    if min(gaps) < objects.CUTS_INTO:
        status = "overlap" if min(gaps) < -objects.CUTS_INTO else "tight"
    elif play > 2 * objects.FITS["loose"]:
        status = "loose"
    result = {"axis": "XYZ"[across], "gaps_mm": gaps, "status": status}
    if min(gaps) >= 0:
        result["play_mm"] = play
    return result


def at_support(item, faces, along, across, insert, center, curved):
    gaps = side_gaps(item, faces, across, center)
    if gaps is None:
        return
    result = travel(across, gaps)
    if not curved and result["status"] != "estimated":
        trial = _guide_trial(item, faces, along, across, insert)
        if trial:
            result["trial"] = trial
    return result


def check(span, value):
    """A confirmed caliper reading and a scan projection answer different questions."""
    limit = 2 * objects.FITS["loose"]
    if span["state"] == "checked":
        spare = round(span["opening_mm"] - value, 2)
        span["extra_mm"] = spare
        if not span.get("section") and spare > limit:
            return f"The opening leaves {spare:g} mm beyond the measured {span['label']}. Check whether that much room is intended."
    if not span.get("section"):
        return
    sample = span.get("clearance")
    if not sample:
        return
    if span["state"] == "blocked":
        # No adjustment that preserves this opening can clear the real object.
        span.pop("clearance")
        return
    if span["state"] != "checked":
        sample.pop("trial", None)
    if value is not None and abs(value - span["estimate_mm"]) > limit:
        sample["status"] = "uncertain"
        sample.pop("trial", None)
        return (
            f"The scan suggests {span['estimate_mm']:g} mm here, but the recorded size is {value:g} mm. "
            "Check the marked section before changing the supports."
        )
    status = sample["status"]
    if status == "estimated":
        return
    if status == "loose":
        message = f"The scan suggests {sample['play_mm']:g} mm of side play along {sample['axis']}."
    elif status == "tight":
        message = "The scan shows almost no clearance on at least one side."
    else:
        message = "A support appears to overlap the seated scan."
    if trial := sample.get("trial"):
        return message + f" Try guides {trial['height_mm']:g} mm high and {trial['length_mm']:g} mm long at the same spacing."
    return message + " Check the support shape and placement."
