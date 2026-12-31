"""A part that stays a mesh: a downloaded file cut, joined and moved as triangles.

`import_stl` turns a mesh into a solid, and that only works for small flat-faced files:
the conversion reruns on every save and costs 40 seconds at 82,000 triangles, before a
single boolean. The files people actually want to change are the other kind, a
holster or a bracket off a model site, curved and tens of thousands of triangles. What
they ask for is almost always a boolean: cut the old pocket out of the insert, drop
the holster in, trim its belt wings, sink one into the other. Mesh booleans do that
directly. Grafting a 62,122-triangle holster into a 6,590-triangle insert, with two
cuts and a union, takes a quarter of a second in manifold, so the part rebuilds on
every save and every slider like any other.

What a mesh part gives up is everything that reads a B-rep: no edges to chamfer, no
faces to select. Its check pass is its own: fit, overhang, walls, hole ceilings and
hardware, measured on triangles. Its sizes are not parameters either; the parameters
are where things go and how big the cuts are.

A mesh is the left operand. build123d's operators try to iterate a foreign right
operand and raise, so `Box(...) - mesh` cannot be caught here, and the way to start
from a solid is to say so: `Mesh(Box(...)) - mesh`. `Pos(...) * mesh` and
`Rot(...) * mesh` work, because a Location hands the product back.
"""

import contextvars
import math
import pathlib

import numpy as np
import trimesh

# The project folder of the part being built. A part names its mesh the way the
# project stores it, `meshes/holster.stl`, and the engine builds from a scratch copy
# whose location changes; the builder sets this around the call.
ROOT = contextvars.ContextVar("nurb_root", default=None)

# Where a solid's triangles come from when it meets a mesh: the export tolerance, so a
# hole cut into a mesh is as round as the same hole in an STL nurb writes.
SOLID_TOLERANCE = 0.01

# Downward-facing triangles above the bed, summed, under which the overhang rule stays
# quiet. A downloaded file is full of tiny chamfer undersides and fillet bottoms that
# print fine; the rule is for the ledge a slicer has to support.
OVERHANG_AREA = 25.0


class Mesh:
    """A part's geometry as closed triangles, cut and joined with mesh booleans.

    Start from a file with `load_mesh`, or from a solid with `Mesh(Box(...))`. Combine
    with `+`, `-` and `&` against another Mesh or any build123d solid, and place with
    `Pos(...) * mesh` or `Rot(...) * mesh`.
    """

    def __init__(self, source, sources=(), fixed=()):
        # Pegboard records ride on the mesh itself, because a move bakes into its vertices.
        self.pegboards = ()
        self.fits = ()  # the same for `fit_at`
        # Made from a distance field, or joined with one: a sculpted surface, whose creases
        # are texture, so the viewer draws it smooth and without edge lines.
        self.sculpted = False
        # Which triangles came from a field, once a sculpted mesh is joined with a solid: the
        # viewer shades the two apart, so a bore's long flat triangles keep their own normals.
        # None means every triangle is what `sculpted` says.
        self.fielded = None
        # The moves made of this mesh since it was made, which a solid keeps as its location:
        # hardware placed in the part's frame follows them. A boolean starts afresh, as a solid's does.
        self.moved = None
        if isinstance(source, Mesh):
            self.trimesh, self.sources, self.pegboards, self.fits = source.trimesh, source.sources, source.pegboards, source.fits
            self.fixed = source.fixed
            self.sculpted, self.fielded = source.sculpted, source.fielded
            return
        if isinstance(source, trimesh.Trimesh):
            self.trimesh = source
        elif type(source).__name__ == "Field":  # an sdf field, meshed at its default detail
            self.trimesh = source.mesh().trimesh
            self.sculpted = True
        else:
            self.trimesh = _from_solid(source)
        self.sources = tuple(sources)
        # (file, sentence) for each file that had small faults when it was opened.
        self.fixed = tuple(fixed)

    # --- booleans -------------------------------------------------------------

    def _with(self, other, operation):
        other = other if isinstance(other, Mesh) else Mesh(other)
        # Manifold refuses an empty operand, and a draft build's grip_pattern is one.
        sources, fixed = _merged(self.sources, other.sources), _merged(self.fixed, other.fixed)
        if not len(self.trimesh.faces) or not len(other.trimesh.faces):
            if operation == "intersection" or (operation == "difference" and not len(self.trimesh.faces)):
                out = Mesh(trimesh.Trimesh(), sources)
            else:
                remaining = self if self.triangles else other
                out = Mesh(remaining.trimesh, sources)
                out.fielded = remaining.fielded
                out.sculpted = remaining.sculpted
        else:
            if not (self.trimesh.is_volume and other.trimesh.is_volume):
                raise ValueError(
                    "one side of this cut or join is not a closed solid, so it has no inside to "
                    "cut or join. A flat face or sketch needs extruding into a solid first"
                )
            if self.sculpted or other.sculpted:
                result, fielded = _tracked(self, other, operation)
                out = Mesh(result, sources)
                out.sculpted = bool(fielded.any())
                if out.sculpted and not fielded.all():
                    out.fielded = fielded
            else:
                out = Mesh(trimesh.boolean.boolean_manifold([self.trimesh, other.trimesh], operation, check_volume=False), sources)
        out.fixed = fixed
        out.pegboards = self.pegboards + other.pegboards
        out.fits = self.fits + other.fits
        return out

    def __add__(self, other):
        return self._with(other, "union")

    __radd__ = __add__

    def __sub__(self, other):
        return self._with(other, "difference")

    def __and__(self, other):
        return self._with(other, "intersection")

    __rand__ = __and__

    def __rmul__(self, location):
        """`Pos(...) * mesh` and `Rot(...) * mesh`: the Location's own transform."""
        if not hasattr(location, "wrapped") or not hasattr(location.wrapped, "Transformation"):
            return NotImplemented
        trsf = location.wrapped.Transformation()
        matrix = np.eye(4)
        for row in range(3):
            for column in range(4):
                matrix[row, column] = trsf.Value(row + 1, column + 1)
        out = Mesh(self.trimesh.copy().apply_transform(matrix), self.sources, self.fixed)
        out.pegboards = tuple({**spec, "at": location * spec["at"]} for spec in self.pegboards)
        out.fits = tuple({**spec, "at": location * spec["at"]} for spec in self.fits)
        if hasattr(self, "_nurb_print"):
            out._nurb_print = self._nurb_print
        out.moved = location if self.moved is None else location * self.moved
        out.sculpted, out.fielded = self.sculpted, self.fielded
        from .color import carry_along

        carry_along(self, out, location)
        return out

    # --- shape -----------------------------------------------------------------

    def scaled(self, x, y=None, z=None):
        """Scaled about the origin; one factor for all three axes, or one per axis."""
        factors = np.array([x, x if y is None else y, x if z is None else z], dtype=float)
        if not np.all(factors > 0):
            raise ValueError("scale factors must be positive; a negative one turns the mesh inside out")
        if self.pegboards and not np.all(factors == 1):
            raise ValueError("scale the mesh before its pegboard hooks or slots go on: scaled with it, they no longer fit the board")
        matrix = np.diag([*factors, 1.0])
        out = Mesh(self.trimesh.copy().apply_transform(matrix), self.sources, self.fixed)
        out.pegboards = self.pegboards
        out.sculpted, out.fielded = self.sculpted, self.fielded
        return out

    def bounding_box(self):
        """min, max, size and center as Vectors, the way a solid's bounding box reads."""
        from build123d import Vector

        if not len(self.trimesh.faces):
            zero = Vector(0, 0, 0)
            return _Box(zero, zero)
        low, high = self.trimesh.bounds
        return _Box(Vector(*low), Vector(*high))

    def center(self):
        return self.bounding_box().center()

    @property
    def volume(self):
        return float(self.trimesh.volume) if len(self.trimesh.faces) else 0.0

    @property
    def triangles(self):
        return len(self.trimesh.faces)

    def bodies(self):
        """The separate closed pieces, largest first.

        A shell facing inward is a sealed cavity inside another piece, not a piece of
        its own: a cut that leaves a pocket closed off makes one, and it prints.
        """
        if not len(self.trimesh.faces):
            return []
        pieces = [Mesh(p, self.sources, self.fixed) for p in self.trimesh.split(only_watertight=False)]
        return sorted((m for m in pieces if m.volume > 0), key=lambda m: -m.volume)

    def __repr__(self):
        size = " x ".join(f"{v:.1f}" for v in self.trimesh.extents) if self.triangles else "empty"
        return f"Mesh({size} mm, {self.triangles:,} triangles)"


class _Box:
    """min, max and size as attributes and center() as a call, as build123d's BoundBox."""

    def __init__(self, low, high):
        self.min, self.max = low, high
        self.size = high - low

    def center(self):
        return (self.min + self.max) * 0.5


def load_mesh(path, units=None, object=None, close_openings=False):
    """A mesh file as a Mesh: STL, 3MF, OBJ, PLY, OFF or GLB, any number of triangles.

    A relative path is read from the project, where a mesh attached in chat is kept
    under `meshes/`. `units` overrides the file's unit when an STL, which names none,
    would otherwise be guessed wrong. `object` picks one object out of a 3MF that holds
    several, by its name or its 1-based number in the attachment's list.

    Small faults (pinholes, stray triangles, faces turned the wrong way) are fixed as it
    opens, and the file stays as it is. An opening that may be meant, like the top of a
    vase, is only closed with `close_openings=True`, after the person said yes.
    """
    from . import mend, sandbox, scan

    given = pathlib.Path(path)
    root = ROOT.get()
    resolved = given if given.is_absolute() or root is None else pathlib.Path(root) / given
    sandbox.refuse(resolved)
    if not resolved.is_file():
        kept = sorted(p.relative_to(root).as_posix() for p in (pathlib.Path(root) / "meshes").glob("*")) if root else []
        hint = f" This project keeps: {', '.join(kept)}." if kept else " This project keeps no meshes yet; one attached in chat is kept under meshes/."
        raise ValueError(f"no mesh at {path}.{hint}")
    mesh, _, _ = scan.load(resolved, units=units)
    objects = mesh.metadata.get("objects", [])
    if object is not None:
        names = [name for name, _ in objects]
        if isinstance(object, int) and 1 <= object <= len(objects):
            mesh = objects[object - 1][1]
        elif object in names:
            mesh = objects[names.index(object)][1]
        else:
            listed = ", ".join(f"{i}. {name}" for i, name in enumerate(names, 1)) or "one unnamed object"
            raise ValueError(f"{given.name} has no object {object!r}; it holds {listed}")
    elif len(objects) > 1:
        # A slicer file lays its objects out on plates, so all of them at once is a
        # scatter of pieces that the one-piece rule fails, not the thing to edit.
        listed = ", ".join(f"{i}. {name}" for i, name in enumerate((n for n, _ in objects[:20]), 1))
        raise ValueError(
            f"{given.name} holds {len(objects)} objects ({listed}), so name the one to open: "
            f'load_mesh("{given.as_posix()}", object=1), by number or by name'
        )
    try:
        mesh, fixed = mend.mended(mend.welded(mesh), close_openings)
    except mend.Broken as broken:
        raise ValueError(mend.refused(given, broken)) from None
    source = given.as_posix()
    return Mesh(mesh, sources=(source,), fixed=((source, fixed),) if fixed else ())


def _from_solid(shape, tolerance=SOLID_TOLERANCE):
    """A build123d shape's triangles, welded closed so manifold accepts them."""
    from .builder import to_mesh

    if not hasattr(shape, "faces"):
        raise TypeError(f"a Mesh combines with another Mesh or a build123d solid, not {type(shape).__name__}")
    split = to_mesh(shape, tolerance)
    welded = trimesh.Trimesh(vertices=split.vertices, faces=split.faces, process=True)
    welded.merge_vertices()
    return welded


def _merged(*groups):
    seen = []
    for group in groups:
        seen += [s for s in group if s not in seen]
    return tuple(seen)


# --- what the engine does with one -------------------------------------------------


def shaded(mesh):
    """The viewer's copy: vertices split at sharp edges, so flat faces stay flat and
    curves stay smooth, the layout the B-rep tessellation gives a solid."""
    tri = mesh.trimesh
    if not len(tri.faces):
        return trimesh.Trimesh()
    if mesh.sculpted:
        # A field's triangles split only where they meet at more than 60 degrees: its
        # creases are texture, and split at the usual 30 they draw as facets. A solid's
        # triangles joined to it (a bore, a rim, a flat) are shaded on their own, the way a
        # solid is, because their long thin triangles share corners with the field's and
        # would smear its normals into streaks. The mark rides to the viewer as glTF extras.
        fielded = np.ones(len(tri.faces), bool) if mesh.fielded is None else mesh.fielded
        pieces = []
        if fielded.any():
            pieces.append(trimesh.graph.smooth_shade(_faces(tri, fielded), angle=np.radians(60)))
        if not fielded.all():
            pieces.append(_faces(tri, ~fielded).smooth_shaded)
        out = pieces[0] if len(pieces) == 1 else _joined(pieces)
        out.metadata["sculpted"] = True
    else:
        out = tri.smooth_shaded
    out.visual = trimesh.visual.ColorVisuals(out, vertex_colors=np.full((len(out.vertices), 4), 255, dtype=np.uint8))
    return out


def stats(mesh):
    size = mesh.trimesh.extents if mesh.triangles else np.zeros(3)
    mended = dict(mesh.fixed)
    return {
        "bbox": [round(float(v), 2) for v in size],
        "volume": round(mesh.volume, 1),
        # A file that had small faults brings the sentence about them.
        "meshes": [{"path": name, "mended": mended[name]} if name in mended else name for name in mesh.sources],
    }


def mesh_rules():
    return {
        "solids": _pieces, "mesh": _closed, "build_volume": _fits, "overhang": _overhang,
        "min_wall": _thin, "hole_ceiling": _pierced,
    }


def check(mesh, ctx, only=None, filled=None):
    """The rules a mesh can be judged by: one piece, closed, fits, overhangs, walls and
    hole ceilings. `filled` is the mesh with embedded hardware's cavities filled, which
    the last three measure: the cover over a magnet is thin on purpose, and it prints
    onto the magnet rather than over air."""
    from . import checks

    found = []
    rules = mesh_rules()
    if filled is not None and hasattr(mesh, "_nurb_print"):
        # Filling the pockets for the checks is a boolean, which drops build metadata.
        filled._nurb_print = mesh._nurb_print
    for name, rule in rules.items():
        if only and name not in only:
            continue
        found.extend(rule(filled if filled is not None and name in ("overhang", "min_wall", "hole_ceiling") else mesh, ctx))
    found.extend(checks.pegboard_findings(mesh, only))
    apart = [f for f in found if f.rule == "solids"]
    if apart:
        return apart
    return sorted(found, key=lambda f: (f.severity != checks.FAIL, f.rule))


def _pieces(mesh, ctx):
    from .checks import FAIL, Finding

    if not mesh.triangles:
        return [Finding("solids", FAIL, "builds nothing: the cuts removed the whole mesh", value=0)]
    bodies = mesh.bodies()
    if len(bodies) == 1:
        return []
    stray = bodies[-1]
    return [
        Finding(
            "solids",
            FAIL,
            f"{len(bodies)} separate pieces, not one part: {bodies[0].volume:.0f}mm3 and "
            f"{len(bodies) - 1} more down to {stray.volume:.0f}mm3. Where two meshes were "
            "meant to join, sink one into the other so they overlap rather than touch",
            plain=f"this came out as {len(bodies)} separate pieces instead of one",
            value=len(bodies),
            where=tuple(round(float(v), 2) for v in stray.trimesh.centroid),
        )
    ]


def _closed(mesh, ctx):
    from .checks import FAIL, Finding

    if not mesh.triangles or mesh.trimesh.is_watertight:
        return []
    return [
        Finding(
            "mesh",
            FAIL,
            "the mesh does not close, so the slicer's repair will guess at the gaps",
            plain="the file a slicer gets has gaps, and the slicer's repair will guess at them",
        )
    ]


def _fits(mesh, ctx):
    from .checks import FAIL, Finding

    if not mesh.triangles:
        return []
    size = sorted((float(v) for v in mesh.trimesh.extents), reverse=True)
    if all(s <= b for s, b in zip(size, sorted(ctx.bed, reverse=True))):
        return []
    x, y, z = mesh.trimesh.extents
    return [
        Finding(
            "build_volume",
            FAIL,
            f"{x:.0f} x {y:.0f} x {z:.0f}mm does not fit "
            f"{ctx.bed[0]:.0f} x {ctx.bed[1]:.0f} x {ctx.bed[2]:.0f}mm in any orientation",
            value=round(size[0], 1),
        )
    ]


def _tracked(a, b, operation):
    """A boolean of two meshes, at least one sculpted, and which result triangles came
    from a field. Manifold carries each triangle's source mesh and source triangle
    through the operation, so the answer is exact rather than guessed from geometry."""
    import manifold3d

    # Give the two operands disjoint face IDs. as_original() would renumber
    # these and scramble the solid/field boundary on the next cut.
    def solid(mesh, offset):
        tri = mesh.trimesh
        return manifold3d.Manifold(manifold3d.Mesh(
            vert_properties=np.asarray(tri.vertices, np.float32),
            tri_verts=np.asarray(tri.faces, np.uint32),
            face_id=np.arange(offset, offset + len(tri.faces), dtype=np.uint32),
        ))

    def fielded(mesh):
        return np.full(len(mesh.trimesh.faces), mesh.sculpted) if mesh.fielded is None else mesh.fielded

    left, right = solid(a, 0), solid(b, a.triangles)
    joined = {"union": left + right, "difference": left - right, "intersection": left ^ right}[operation]
    out = joined.to_mesh()
    faces = np.asarray(out.tri_verts, np.int64).reshape(-1, 3)
    source = np.asarray(out.face_id, np.int64)
    marks = np.concatenate((fielded(a), fielded(b)))[source]
    tri = trimesh.Trimesh(np.asarray(out.vert_properties, np.float64)[:, :3], faces, process=False)
    return _without_flakes(tri, marks)


def _without_flakes(tri, marks):
    """A solid's flat cut through a textured surface can leave a flake with no volume
    where the cut grazes a bump, which would make the part fail as more than one piece.
    By size, not sign: a closed cavity is a piece too, inside out. `marks` follow the
    triangles that stay."""
    labels = trimesh.graph.connected_component_labels(tri.face_adjacency, node_count=len(tri.faces))
    if labels.max(initial=0) < 1:
        return tri, marks
    v = tri.triangles
    signed = np.einsum("ij,ij->i", v[:, 0], np.cross(v[:, 1], v[:, 2])) / 6.0
    volumes = np.bincount(labels, weights=signed)
    keep = np.abs(volumes[labels]) > 0.01
    if keep.all() or not keep.any():
        return tri, marks
    return _faces(tri, keep), marks[keep]


def _faces(tri, which):
    """The triangles `which` picks, with only the vertices they use."""
    out = trimesh.Trimesh(tri.vertices, tri.faces[which], process=False)
    out.remove_unreferenced_vertices()
    return out


def _joined(pieces):
    """Shaded pieces as one mesh, each keeping its own vertex normals."""
    normals = np.vstack([piece.vertex_normals for piece in pieces])
    out = trimesh.util.concatenate(pieces)
    out.vertex_normals = normals
    return out


def _overhang(mesh, ctx):
    """Triangles facing down past the limit, above the bed, by total area.

    Per triangle, because a mesh has no faces to name: a curved underside is hundreds of
    triangles, and only their sum says whether a slicer will add support there.

    A sculpted part that asked for supports (`print_settings(supports=True)`) prints its
    underside on tree supports from the bed, so what those reach is not a finding: only
    a flat ceiling, which is a solid's cut and may be a fit, and an overhang above the
    part itself, which supports from the bed cannot reach, still are.
    """
    from .checks import WARN, Finding
    from .printsettings import carried

    tri = mesh.trimesh
    if not len(tri.faces):
        return []
    up = np.array(ctx.up, dtype=float)
    up /= np.linalg.norm(up)
    heights = tri.vertices @ up
    bed = heights.min()
    lowest = heights[tri.faces].max(axis=1)
    downward = -(tri.face_normals @ up)
    steep = (downward > math.cos(math.radians(90 - ctx.overhang_limit))) & (lowest > bed + 0.05)
    supported = mesh.sculpted and getattr(carried(mesh), "supports", False)
    if supported:
        eligible = steep & (downward <= math.cos(math.radians(1)))
        if mesh.fielded is not None:
            eligible &= mesh.fielded
        if eligible.any():
            steep &= ~_from_the_bed(tri, up, eligible)
    area = float(tri.area_faces[steep].sum())
    if area < OVERHANG_AREA:
        return []
    worst = int(np.argmax(np.where(steep, tri.area_faces, -1)))
    if supported and eligible[worst]:
        message = (f"{area:.0f}mm2 faces downward steeper than {ctx.overhang_limit:.0f} degrees over the part itself, "
                   "where tree supports from the bed cannot reach; turn it so it hangs over the bed, or lift it under a 45 degree slope")
        plain = "some of this hangs over the part itself, where supports from the bed cannot reach"
    elif supported:
        message = (f"{area:.0f}mm2 of overhang remains, including a flat ceiling or a solid surface. "
                   "Keep those surfaces support-free by turning the part or adding a 45 degree slope underneath")
        plain = "a flat ceiling or a solid surface still needs support"
    else:
        message = (f"{area:.0f}mm2 faces downward steeper than {ctx.overhang_limit:.0f} degrees above "
                   "the bed and will need support; turning the part over or splitting it can avoid it")
        if mesh.sculpted:
            message += ", or a sculpted surface can print on tree supports: print_settings(supports=True)"
        plain = "some of this hangs over air and will print with support underneath"
    return [
        Finding(
            "overhang",
            WARN,
            message,
            plain=plain,
            value=round(area, 1),
            where=tuple(round(float(v), 2) for v in tri.triangles_center[worst]),
        )
    ]


def _from_the_bed(tri, up, which, cell=1.0):
    """Whether each of the `which` triangles is the lowest surface in its column, so a
    tree support from the bed reaches it rather than landing on the part.

    A height map: every surface sampled no further apart than a cell, and the lowest
    sample kept per cell of the bed's grid. Triangles are split first, because a flat
    face cut by a solid is a few triangles as wide as the part.
    """
    import trimesh

    side = np.cross(up, [1.0, 0.0, 0.0] if abs(up[0]) < 0.9 else [0.0, 1.0, 0.0])
    side /= np.linalg.norm(side)
    frame = np.stack([side, np.cross(up, side), up])
    vertices, faces = trimesh.remesh.subdivide_to_size(tri.vertices @ frame.T, tri.faces, max_edge=cell)
    samples = np.vstack([vertices, vertices[faces].mean(axis=1)])
    origin = samples[:, :2].min(axis=0)
    cells = np.floor((samples[:, :2] - origin) / cell).astype(int)
    size = cells.max(axis=0) + 1
    floor = np.full(size, np.inf)
    np.minimum.at(floor, (cells[:, 0], cells[:, 1]), samples[:, 2])
    centres = tri.triangles_center[which] @ frame.T
    at = np.clip(np.floor((centres[:, :2] - origin) / cell).astype(int), 0, size - 1)
    reached = np.zeros(len(tri.faces), bool)
    reached[np.flatnonzero(which)] = centres[:, 2] <= floor[at[:, 0], at[:, 1]] + 1.5 * cell
    return reached


# Probes for the wall rule: every triangle up to this many, an area-weighted sample past it.
WALL_PROBES = 20000


def _ray_hits(tri, origins, directions, faces):
    """Möller-Trumbore for each (origin, direction, face) row: the distance along the
    ray, or nan where it misses."""
    a, b, c = (tri.vertices[tri.faces[faces, i]] for i in range(3))
    e1, e2 = b - a, c - a
    p = np.cross(directions, e2)
    det = np.einsum("ij,ij->i", e1, p)
    with np.errstate(divide="ignore", invalid="ignore"):
        inv = 1.0 / det
        s = origins - a
        u = np.einsum("ij,ij->i", s, p) * inv
        q = np.cross(s, e1)
        v = np.einsum("ij,ij->i", directions, q) * inv
        dist = np.einsum("ij,ij->i", e2, q) * inv
        hit = (np.abs(det) > 1e-12) & (u >= 0) & (v >= 0) & (u + v <= 1)
    return np.where(hit, dist, np.nan)


def _inside(tri, point, up):
    """Whether `point` is in the material: an odd number of crossings straight up."""
    faces = np.arange(len(tri.faces))
    rows = len(faces)
    dist = _ray_hits(tri, np.tile(point, (rows, 1)), np.tile(up, (rows, 1)), faces)
    return int(np.count_nonzero(dist > 0)) % 2 == 1


def _spans(counts):
    """For groups of these sizes, each row's group and its place within the group."""
    group = np.repeat(np.arange(len(counts)), counts)
    starts = np.cumsum(counts) - counts
    return group, np.arange(int(counts.sum())) - starts[group]


def _candidates(tri, points, ids, reach):
    """(probe, face) pairs where the face could be hit within `reach` of the probe point.

    A uniform grid: each triangle is filed in every cell its box, grown by `reach`,
    covers, and a point reads its own cell. Any hit that near lies in the face's box and
    within `reach` of the point, so the point is in a cell the face was filed under.
    """
    cell = max(2.0, 2 * reach)
    low = np.floor((tri.triangles.min(axis=1) - reach) / cell).astype(np.int64)
    high = np.floor((tri.triangles.max(axis=1) + reach) / cell).astype(np.int64)
    dims = high - low + 1
    face, k = _spans(dims.prod(axis=1))
    d = dims[face]
    cells = low[face] + np.stack([k // (d[:, 1] * d[:, 2]), (k // d[:, 2]) % d[:, 1], k % d[:, 2]], axis=1)

    def key(c):
        return (c[:, 0] * 2_000_003 + c[:, 1]) * 2_000_003 + c[:, 2]

    keys = key(cells)
    order = np.argsort(keys, kind="stable")
    keys, face = keys[order], face[order]
    mine = key(np.floor(points / cell).astype(np.int64))
    first, last = np.searchsorted(keys, mine, "left"), np.searchsorted(keys, mine, "right")
    probe, offset = _spans(last - first)
    return ids[probe], face[first[probe] + offset]


def _thin(mesh, ctx):
    """The thinnest section, cast inward from the surface like the solid rule's chord.

    Only a hit closer than `min_wall` matters, so each probe tests only the triangles
    that near. A mesh's triangles are flat, so the chord is exact on a flat wall and an
    overestimate through a slant: a clean result means no thin walls found. Only walls
    whose two sides are within about 25 degrees of parallel count. The solid rule
    probes the middle of each face, but a mesh probes every triangle, and a triangle at
    the tip of any chamfer or sharp edge would otherwise read as a wall.
    """
    from .checks import WARN, Finding

    tri = mesh.trimesh
    if not len(tri.faces) or ctx.min_wall <= 0:
        return []
    area = tri.area_faces
    probes = np.flatnonzero(area > 1e-6)
    if len(probes) > WALL_PROBES:
        probes = np.random.default_rng(0).choice(probes, WALL_PROBES, replace=False, p=area[probes] / area[probes].sum())
    centres = tri.triangles_center
    rows, faces = _candidates(tri, centres[probes], probes, ctx.min_wall)
    # A dense patch can put millions of neighbours in the probe cells.
    # Only opposing faces can be walls. Cull the rest before casting rays.
    normals = tri.face_normals
    facing = np.empty(len(rows), bool)
    for start in range(0, len(rows), 100_000):
        batch = slice(start, start + 100_000)
        facing[batch] = np.einsum("ij,ij->i", normals[faces[batch]], normals[rows[batch]]) < -0.9
    rows, faces = rows[facing], faces[facing]
    if not len(rows):
        return []
    dist = _ray_hits(tri, centres[rows], -normals[rows], faces)
    dist = np.where(dist > ctx.min_wall * 0.01, dist, np.nan)
    if not np.isfinite(dist).any():
        return []
    worst = int(np.nanargmin(dist))
    thinnest = float(dist[worst])
    # Five percent of slack rather than the solid rule's one: a curved wall's facets sit
    # inside its true surface, and a 1mm coil measures 0.976 across its facet centres.
    if thinnest >= ctx.min_wall * 0.95 - 1e-3:
        return []
    return [
        Finding(
            "min_wall",
            WARN,
            f"{thinnest:.2f}mm section, under the {ctx.min_wall:.2f}mm this printer lays down reliably",
            value=round(thinnest, 3),
            where=tuple(round(float(v), 2) for v in centres[rows[worst]]),
        )
    ]


def _pierced(mesh, ctx):
    """A flat ceiling with a smaller hole continuing up through it, as the solid rule
    finds it: a downward flat region with an inner boundary, and void above that boundary."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components

    from .checks import WARN, Finding

    tri = mesh.trimesh
    if not len(tri.faces):
        return []
    up = np.array(ctx.up, dtype=float)
    up /= np.linalg.norm(up)
    bed = (tri.vertices @ up).min()
    found = []
    for facet, normal in zip(tri.facets, tri.facets_normal):
        # Even a triangular opening in a triangular ceiling takes six
        # triangles. Avoid tracing the boundary of every tiny flat patch.
        if len(facet) < 6 or normal @ up > -0.97 or (tri.vertices[tri.faces[facet]] @ up).min() <= bed + 1e-4:
            continue
        edges = tri.edges_sorted.reshape(-1, 3, 2)[facet].reshape(-1, 2)
        boundary = edges[trimesh.grouping.group_rows(edges, require_count=1)]
        nodes, edges = np.unique(boundary, return_inverse=True)
        edges = edges.reshape(-1, 2)
        graph = coo_matrix((np.ones(len(edges)), (edges[:, 0], edges[:, 1])), shape=(len(nodes),) * 2)
        count, loop_of = connected_components(graph, directed=False)
        if count < 2:
            continue
        # Which side of each boundary edge the ceiling is on: the face that owns it.
        owner = {}
        for face in facet:
            f = tri.faces[face]
            for i in range(3):
                owner[tuple(sorted((f[i], f[(i + 1) % 3])))] = face
        spans = []
        for loop in range(count):
            points = tri.vertices[nodes[np.unique(edges[loop_of[edges[:, 0]] == loop])]]
            flat = points - np.outer(points @ up, up)
            spans.append((np.ptp(flat, axis=0).max(), loop, points))
        spans.sort(key=lambda s: -s[0])
        for _, loop, points in spans[1:]:  # the largest loop is the ceiling's outline
            flat = points - np.outer(points @ up, up)
            width = min(np.ptp(flat @ axis) for axis in np.eye(3) if abs(axis @ up) < 0.9)
            ring = boundary[loop_of[edges[:, 0]] == loop]
            step = min(0.05, width / 4)
            carried = []
            for a, b in ring[:: max(1, len(ring) // 8)]:
                mid = (tri.vertices[a] + tri.vertices[b]) / 2
                side = np.cross(tri.vertices[b] - tri.vertices[a], up)
                side /= np.linalg.norm(side) or 1.0
                # Away from the ceiling, into what the loop encloses.
                if side @ (tri.triangles_center[owner[tuple(sorted((a, b)))]] - mid) > 0:
                    side = -side
                carried.append(_inside(tri, mid + side * step + up * 0.02, up))
            if carried and all(carried):
                continue  # a boss through the ceiling, not a hole
            found.append(
                Finding(
                    "hole_ceiling",
                    WARN,
                    f"a {width:.1f}mm hole rim would print on air over the opening below; stepped bridging layers are the fix",
                    plain=f"the top of a {width:.1f}mm hole starts in mid-air, with the pocket open underneath it",
                    value=round(float(width), 1),
                    where=tuple(round(float(v), 2) for v in points.mean(axis=0)),
                )
            )
    return found


def report(name, mesh, ctx, findings):
    """The inspect report for a mesh part, in the solid report's layout."""
    tri = mesh.trimesh
    up = np.array(ctx.up, dtype=float)
    if not len(tri.faces):
        return [f"  {name}  empty: the cuts removed the whole mesh", "", *[f"      {f}" for f in findings]]
    low, high = tri.bounds
    heights = tri.vertices @ (up / np.linalg.norm(up))
    bed = float(heights.min())
    grounded = float(tri.area_faces[(heights[tri.faces].max(axis=1) <= bed + 0.05)].sum())
    x, y, z = tri.extents
    count = len(mesh.bodies())
    lines = [
        f"  {name}  {x:.2f} x {y:.2f} x {z:.2f} mm  {mesh.volume:.1f}mm3"
        f"  {count} bod{'y' if count == 1 else 'ies'}, {len(tri.faces):,} triangles, a mesh",
        f"  spans x {low[0]:.2f} to {high[0]:.2f}, y {low[1]:.2f} to {high[1]:.2f}, z {low[2]:.2f} to {high[2]:.2f}",
        f"  bed plane at {bed:.2f}, {grounded:.0f}mm2 on it",
    ]
    if mesh.sources:
        lines.append(f"  starts from {', '.join(mesh.sources)}")
    lines += [f"  fixed in {name} as it opened: {said}" for name, said in mesh.fixed]
    lines.append("")
    if findings:
        lines.append(f"  findings  {len(findings)}")
        lines += [f"      {f}" for f in findings]
    else:
        lines.append("  findings  none")
    lines += [
        "",
        "  A mesh part is judged on being one closed piece that fits, and on its overhangs.",
        "  The face, wall, bridge and chamfer rules read a solid's faces and do not run here.",
    ]
    return lines
