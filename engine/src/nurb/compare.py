"""How far a part is from the mesh it is remodelling.

Remodelling an existing thing is a loop: measure the mesh, build the part, look at
what still differs, adjust. The looking is what this module does with numbers. The
mesh is the ground truth, the part is the attempt, and the two questions that decide
whether the attempt is done point in opposite directions: where does the part have
surface the mesh does not (material an original never had), and where does the mesh
have surface the part misses (detail not yet modelled). An average blurs the two
into one reassuring number, which is exactly how a part grows a boss the original
never had while the score improves.

The target is declared in the part's card, next to the other things a part has
justified, so the dev loop and the CLI read the same choice:

    ```toml
    target = "scans/bracket.stl"
    ```

or, when the file's units need saying, `target = { file = "scans/bracket.stl",
units = "mm" }`.

Frames are the honest limitation. The two shapes are compared after translating the
target's bounding-box center onto the part's, and nothing is rotated or scaled: a
part modelled in the mesh's own orientation lines up, one modelled sideways reports
large numbers that mean "rotated", not "wrong". The applied shift is reported and
also feeds the viewer, which draws the target as a ghost at exactly the alignment
these numbers used.
"""

import pathlib

import numpy as np

# Enough samples that the 95th percentile means something, few enough that the dev
# loop's check pass stays a beat, not a wait.
SAMPLES = 1500

# Prefilter geometry: edges longer than this get split before the distance queries,
# which bounds how far a triangle's surface can sit from its own corners and is what
# makes the candidate radius below provably catch the true nearest triangle.
MAX_EDGE = 3.0

# Points times triangles under which `depths` asks each triangle's box directly.
FEW = 100_000_000


def setting(settings):
    """The card's target, as (file, units-or-None), or None when the card names none."""
    raw = settings.get("target")
    if raw is None:
        return None
    if isinstance(raw, str):
        return raw, None
    if isinstance(raw, dict) and isinstance(raw.get("file"), str):
        return raw["file"], raw.get("units")
    raise ValueError(
        'target is a path in quotes, or a table: target = { file = "scans/x.stl", units = "mm" }'
    )


def load(root, file, units=None):
    """The target mesh in millimetres, resolved against the project root."""
    from . import scan

    path = pathlib.Path(file)
    if not path.is_absolute():
        path = pathlib.Path(root) / path
    return scan.load(path, units=units)


def against(shape, mesh, tolerance=0.1):
    """The deviation between a built part and its target mesh, both directions.

    Returns the offset that centered the target on the part (in the part's frame,
    where the ghost draws), and for each direction the worst, the typical, and the
    95th-percentile distance in mm over surface samples.
    """
    from . import builder

    part = builder.to_mesh(shape, tolerance)
    if not len(part.faces):
        raise ValueError("the part has no surface to compare")
    offset = _center(part) - _center(mesh)
    moved = mesh.copy()
    moved.apply_translation(offset)
    part_d = _to_surface(_sample(part), moved)
    target_d = _to_surface(_sample(moved), part)
    return {
        "offset": [round(float(v), 2) for v in offset],
        "part": _stats(part_d),
        "target": _stats(target_d),
        "samples": SAMPLES,
    }


def report(name, file, metrics, unit, source):
    """The comparison as lines, facts only: the doctrine judges, this measures."""
    from .scan import LONG

    said = {
        "file": "declared by the file format",
        "argument": "said by the card or --units",
        "guess": "guessed from the file's span; wrong means set units",
    }
    moved = ", ".join(f"{v:g}" for v in metrics["offset"])
    lines = [
        f"  {name} against {file}  (read as {LONG[unit]}, {said[source]})",
        f"      target centered on the part, moved ({moved}) mm; nothing rotated or scaled",
        f"      part off the target:  {_line(metrics['part'])}   surface the target does not have",
        f"      target off the part:  {_line(metrics['target'])}   detail the part does not cover",
    ]
    return lines


def _line(s):
    return f"worst {s['max']:.2f}mm, typical {s['median']:.2f}mm, 95% within {s['p95']:.2f}mm"


def _stats(d):
    return {
        "max": round(float(d.max()), 2),
        "median": round(float(np.median(d)), 2),
        "p95": round(float(np.percentile(d, 95)), 2),
    }


def _center(mesh):
    return mesh.bounds.mean(axis=0)


def _sample(mesh):
    import trimesh

    # Seeded, so rerunning on unchanged geometry prints the same numbers and a moved
    # figure in the output always means moved geometry.
    points, _ = trimesh.sample.sample_surface(mesh, SAMPLES, seed=0)
    return np.asarray(points)


def _to_surface(points, mesh):
    """Unsigned distance from each point to the mesh's surface."""
    return nearest(points, mesh)[0]


def nearest(points, mesh):
    """For each point: the distance to the mesh's surface, the closest point on it, and
    the normal of the triangle that point is on.

    Exact point-to-triangle distance, prefiltered through a KD-tree of triangle
    corners. The candidate ball is complete by construction: the nearest triangle
    has a corner within the true distance plus one edge length, the nearest corner
    already bounds the true distance from above, and subdivision caps the edge
    length. A fixed k-nearest prefilter is not sound here, because a fan of sliver
    triangles can crowd out the corners of the triangle a point actually lies on.
    rtree would hand trimesh the same query, but it is a native dependency this repo
    does not carry, while scipy already arrives with build123d.
    """
    import trimesh
    from scipy.spatial import cKDTree

    vertices, faces = trimesh.remesh.subdivide_to_size(
        mesh.vertices, mesh.faces, max_edge=MAX_EDGE
    )
    triangles = vertices[faces]
    normals = np.cross(triangles[:, 1] - triangles[:, 0], triangles[:, 2] - triangles[:, 0])
    lengths = np.linalg.norm(normals, axis=1)
    keep = np.isfinite(lengths) & (lengths > 0)
    if keep.any():
        triangles = triangles[keep]
        normals = normals[keep] / lengths[keep, None]
    else:
        normals = normals / np.where(lengths == 0, 1, lengths)[:, None]
    corners = triangles.reshape(-1, 3)
    tree = cKDTree(corners)
    reach, _ = tree.query(points)
    distance = np.empty(len(points))
    closest = np.empty((len(points), 3))
    facing = np.empty((len(points), 3))
    for i, (point, ball) in enumerate(
        zip(points, tree.query_ball_point(points, reach + MAX_EDGE + 1e-6))
    ):
        which = np.unique(np.asarray(ball) // 3)
        near = triangles[which]
        with np.errstate(divide="ignore", invalid="ignore"):
            on = trimesh.triangles.closest_point(near, np.broadcast_to(point, near.shape[:1] + (3,)))
        gaps = np.linalg.norm(on - point, axis=1)
        valid = np.isfinite(gaps) & np.all(np.isfinite(on), axis=1)
        if valid.any():
            best = int(np.where(valid, gaps, np.inf).argmin())
            distance[i], closest[i], facing[i] = gaps[best], on[best], normals[which[best]]
        else:
            flat = near.reshape(-1, 3)
            c_gaps = np.linalg.norm(flat - point, axis=1)
            j = int(c_gaps.argmin())
            distance[i], closest[i], facing[i] = c_gaps[j], flat[j], normals[which[j // 3]]
    return distance, closest, facing


def depths(points, mesh):
    """`nearest`'s distances alone, without splitting the mesh when there is little to ask.

    Splitting a long cylinder's triangles down to MAX_EDGE turns 15,000 into two million,
    which takes seconds and only pays for itself over many points. For few, each point
    skips every triangle whose bounding box is further than the nearest corner.
    """
    if len(points) * len(mesh.faces) > FEW:
        return nearest(points, mesh)[0]
    import trimesh
    from scipy.spatial import cKDTree

    triangles = np.asarray(mesh.triangles)
    low, high = triangles.min(axis=1), triangles.max(axis=1)
    reach, _ = cKDTree(triangles.reshape(-1, 3)).query(points)
    out = np.empty(len(points))
    for i, (point, bound) in enumerate(zip(points, reach)):
        away = np.maximum(np.maximum(low - point, point - high), 0.0)
        near = triangles[(away**2).sum(axis=1) <= (bound + 1e-6) ** 2]
        with np.errstate(divide="ignore", invalid="ignore"):
            on = trimesh.triangles.closest_point(near, np.broadcast_to(point, near.shape[:1] + (3,)))
        gaps = np.linalg.norm(on - point, axis=1)
        # A degenerate triangle has no closest point, and its corners already gave `bound`.
        out[i] = min(bound, np.min(gaps, where=np.isfinite(gaps), initial=np.inf))
    return out
