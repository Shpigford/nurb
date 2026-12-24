"""Labels: names a person gives to spots on a part, held against each new build.

Ordinary points stay fixed. A tracked label also has a geometric reference.
Resolve it on the current solid before snapping its anchor onto that run's mesh.
"""

import collections
import io
import json

import numpy as np

from . import features

# Further than this from the new surface and the label no longer marks what it named.
# Well over the 0.1 mm meshing tolerance, well under any feature worth a name.
OFF_MM = 0.5


# A run's geometry never changes, so its triangles are kept by run id: a page reads the
# project on every change, and loading the GLB each time would be most of that read.
_LOADED = collections.OrderedDict()


def _triangles(run):
    found = _LOADED.get(run["id"])
    if found is None:
        import trimesh

        scene = trimesh.load(io.BytesIO(run["glb"]), file_type="glb", force="scene")
        # A name belongs on the printed part, never on a screw head the viewer draws.
        scene.delete_geometry([name for name in scene.geometry if name.split("@")[0] == "context" or name.startswith("hardware-")])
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
