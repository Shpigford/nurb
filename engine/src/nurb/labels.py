"""Labels: names a person gives to spots on a part, held against each new build.

Ordinary points stay fixed. A tracked label also has a geometric reference.
Resolve it on the current solid before snapping its anchor onto that run's mesh.
"""

import collections
import io
import json
import math

import numpy as np

from . import features, openings

# Further than this from the new surface and the label no longer marks what it named.
# Well over the 0.1 mm meshing tolerance, well under any feature worth a name.
OFF_MM = 0.5

# Further into a hole than this and a mark no longer looks like it is on the hole.
DEEP_MM = 5


# A run's geometry never changes, so its triangles are kept by run id: a page reads the
# project on every change, and loading the GLB each time would be most of that read.
_LOADED = collections.OrderedDict()


def _triangles(run):
    found = _LOADED.get(run["id"])
    if found is None:
        import trimesh

        scene = trimesh.load(io.BytesIO(run["glb"]), file_type="glb", force="scene")
        # A name belongs on the printed part, never on a screw head the viewer draws.
        scene.delete_geometry([name for name in scene.geometry if name == "context" or name.startswith("hardware-")])
        triangles = np.asarray(scene.to_mesh().triangles, dtype=float)
        if len(triangles):
            # A zero-area triangle (e.g. two corners that collapsed to one float32 vertex in
            # the GLB) has no surface or normal, and makes trimesh.triangles.closest_point
            # divide 0/0 to NaN — which numpy's argmin then picks over every real triangle.
            area2 = np.linalg.norm(
                np.cross(triangles[:, 1] - triangles[:, 0], triangles[:, 2] - triangles[:, 0]),
                axis=1,
            )
            triangles = triangles[np.isfinite(area2) & (area2 > 0)]
        found = _LOADED[run["id"]] = triangles
        while len(_LOADED) > 32:
            _LOADED.popitem(last=False)
    return found


def _nearest(triangles, point):
    """(closest surface point, its triangle's unit normal, distance) for one point."""
    import trimesh

    point = np.asarray(point, dtype=float)
    if point.shape != (3,) or not np.all(np.isfinite(point)):
        raise ValueError("point must be three numbers in mm")
    with np.errstate(divide="ignore", invalid="ignore"):
        closest = trimesh.triangles.closest_point(triangles, np.broadcast_to(point, (len(triangles), 3)))
    distance = np.linalg.norm(closest - point, axis=1)
    valid = np.isfinite(distance) & np.all(np.isfinite(closest), axis=1)
    if not valid.any():
        raise ValueError("the part has no surface to label")
    i = int(np.where(valid, distance, np.inf).argmin())
    a, b, c = triangles[i]
    normal = np.cross(b - a, c - a)
    length = np.linalg.norm(normal)
    return closest[i], normal / length if length and np.isfinite(length) else np.array([0.0, 0.0, 1.0]), float(distance[i])


def snap(run, point):
    """The spot on the run's surface nearest `point`, and the way that surface faces."""
    triangles = _triangles(run)
    if not len(triangles):
        raise ValueError("the part has no surface to label")
    at, normal, _ = _nearest(triangles, point)
    return [round(float(v), 3) for v in at], [round(float(v), 4) for v in normal]


def facing(normal):
    """Which way a spot faces, in the words spot.ts gives the chat."""
    x, y, z = normal
    if abs(z) > 0.9:
        return "up" if z > 0 else "down"
    if abs(x) > 0.9:
        return "+X" if x > 0 else "-X"
    if abs(y) > 0.9:
        return "+Y" if y > 0 else "-Y"
    return "sloped"


def catalogue(run):
    if run is None or "stats" not in run.keys():
        return []
    stats = run["stats"]
    return (json.loads(stats) if isinstance(stats, str) else stats).get("_features", [])


def reconcile(conn, rows, current):
    """A saved deletion or split needs a new pick, even if a later edit adds another hole."""
    for row in rows:
        ref = json.loads(row["role"])
        if not ref.get("lost") and not features.resolve(current, ref):
            # The store lock is released while the worker builds. Respect a newer pick.
            conn.execute("UPDATE labels SET role=? WHERE id=? AND role=?",
                         (json.dumps(dict(ref, lost=True)), row["id"], row["role"]))


# Finding each label on a dense mesh is slow, and a spot is named many times a build.
_NAMED = collections.OrderedDict()


def _named(rows, run):
    key = (run["id"], *map(tuple, rows))
    if key not in _NAMED:
        current = catalogue(run)
        # Smallest first: the rim of a screw hole lies on the floor of its box too.
        holes = sorted(openings.find(_triangles(run)), key=lambda hole: hole.width)
        on, sides, spots = {hole: [] for hole in holes}, [], []
        for label in placed(rows, run):
            if label.get("on_part") is False:
                continue
            side = features.hit(current, label["point"])
            if side and side["kind"] == "face" and label.get("role"):
                sides.append((side, label["name"]))
                spots.append(label)
                continue
            # A label beside a rim is about the hole, unless the hole has one of its own.
            off, hole = min(((hole.near(label["point"], 2), hole) for hole in holes), key=lambda near: near[0], default=(math.inf, None))
            (on[hole] if off <= 0.1 or (off <= 2 and not on[hole]) else spots).append(label)
        for hole in holes:
            on[hole] = on[hole] or [label for kin in hole.kin for label in on[kin]]
        _NAMED[key] = current, on, sides, spots
        while len(_NAMED) > 8:
            _NAMED.popitem(last=False)
    return _NAMED[key]


def name_at(rows, run, point, eye=None, past=None):
    """What the person calls the spot someone points at, and whether the label marks it better.

    A click in an opening meets whatever is behind it, so first comes the labelled opening it
    goes in at, and then one that opens inside that: the drain of a cup. Beside an opening is
    about the opening, up to 2 mm, and so is beside a label on its own. Last, a tracked label
    for the whole flat side.

    A click through an open hole meets nothing. `past` is then a spot on its line beyond the
    part, and `point` is the edge nearest on screen, which can be in front of the hole.

    The label marks it better when the spot is past the opening or deep inside it: from
    anywhere but `eye`, a mark down there shows somewhere else on the part.
    """
    if not rows:
        return None, False
    current, on, sides, spots = _named(rows, run)
    near = {hole: hole.near(point, 2) for hole in on}
    # How far along the line of sight each opening starts, and the ones with a label.
    end = past or point
    entered = {hole: way for hole in on if eye and (way := hole.enters(eye, end)) is not None}
    ways = {hole: way for hole, way in entered.items() if on[hole]}
    if past and entered and not ways and min(near[hole] for hole in entered) > 2:
        return None, False
    hole = None
    for other in sorted((hole for hole in on if on[hole] and (hole in ways or near[hole] == 0 and not (past and ways))), key=lambda hole: ways.get(hole, 1)):
        if not hole or other.opens_in(hole):
            hole = other
    # Beside the drain of a cup is still beside the drain.
    beside = None if past and ways else min((other for other in on if 0 < near[other] <= 2 and (other.opens_in(hole) if hole else True)), key=near.get, default=None)
    if not hole:
        if any(off == 0 for off in near.values()) and not any(near[inside] == 0 and beside.opens_in(inside) for inside in on if beside):
            beside = None
        off, name = min(((math.dist(label["point"], point), label["name"]) for label in spots), default=(math.inf, None))
        if off <= 2 and (not beside or off < near[beside]):
            return name, False
    if beside and on[beside]:
        hole = beside
    if hole:
        at = np.add(eye, ways[hole] * np.subtract(end, eye)) if hole in ways else point
        # Holes that meet inside are one opening, so a label of the mouth it goes in at comes first.
        mouth = hole.mouth(at)
        name = min(on[hole], key=lambda label: (hole.mouth(label["point"]) != mouth, math.dist(label["point"], at)))["name"]
        return name, bool(near[hole] > 2 or math.dist(at, point) > DEEP_MM)
    side = features.hit(current, point)
    return next((name for on, name in sides if on is side), None), False


def placed(rows, run):
    """Each label as a page and an agent read it, measured against `run`'s surface.

    `off_mm` is how far the spot now sits from the part; `on_part` is whether that is
    close enough to still mean what it named. Without a run there is nothing to measure.
    """
    # Most parts have no labels, and a page reads every part on each change.
    if not rows:
        return []
    triangles = _triangles(run) if run is not None and run["glb"] else None
    out = []
    current = catalogue(run)
    for row in rows:
        point = [row["x"], row["y"], row["z"]]
        normal = [row["nx"], row["ny"], row["nz"]]
        entry = {"name": row["name"], "point": point, "normal": normal, "facing": facing(normal)}
        if "role" in row.keys() and row["role"]:
            ref = json.loads(row["role"])
            entry.update(role=ref["kind"], role_id=row["id"], on_part=False)
            out.append(entry)
            match = features.resolve(current, ref)
            if match and triangles is not None and len(triangles):
                target = features.relocate(ref, match, point)
                at, normal, off = _nearest(triangles, target)
                if off <= 0.05 and features.hit(current, at) is match:
                    entry.update(point=at.round(3).tolist(), normal=normal.round(4).tolist(),
                                 facing=facing(normal), on_part=True, off_mm=0)
                    if match["kind"] == "hole":
                        entry.update(diameter=match["diameter"], center=match["center"])
            continue
        if triangles is not None and len(triangles):
            try:
                off = _nearest(triangles, point)[2]
            except ValueError:
                pass
            else:
                entry["off_mm"] = round(off, 2)
                entry["on_part"] = off <= OFF_MM
        out.append(entry)
    return out
