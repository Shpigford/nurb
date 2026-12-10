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
faces to select, and the wall, overhang and bridge rules that walk faces. Its own
check pass is smaller and says so in the inspect report. Its sizes are not parameters
either; the parameters are where things go and how big the cuts are.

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

    def __init__(self, source, sources=()):
        # Pegboard records ride on the mesh itself, because a move bakes into its vertices.
        self.pegboards = ()
        # The moves made of this mesh since it was made, which a solid keeps as its location:
        # hardware placed in the part's frame follows them. A boolean starts afresh, as a solid's does.
        self.moved = None
        if isinstance(source, Mesh):
            self.trimesh, self.sources, self.pegboards = source.trimesh, source.sources, source.pegboards
            return
        if isinstance(source, trimesh.Trimesh):
            self.trimesh = source
        else:
            self.trimesh = _from_solid(source)
        self.sources = tuple(sources)

    # --- booleans -------------------------------------------------------------

    def _with(self, other, operation):
        other = other if isinstance(other, Mesh) else Mesh(other)
        # Manifold refuses an empty operand, and a draft build's grip_pattern is one.
        sources = _merged(self.sources, other.sources)
        if not len(self.trimesh.faces) or not len(other.trimesh.faces):
            if operation == "intersection" or (operation == "difference" and not len(self.trimesh.faces)):
                out = Mesh(trimesh.Trimesh(), sources)
            else:
                out = Mesh(self.trimesh if len(self.trimesh.faces) else other.trimesh, sources)
        else:
            out = Mesh(trimesh.boolean.boolean_manifold([self.trimesh, other.trimesh], operation), sources)
        out.pegboards = self.pegboards + other.pegboards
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
        out = Mesh(self.trimesh.copy().apply_transform(matrix), self.sources)
        out.pegboards = tuple({**spec, "at": location * spec["at"]} for spec in self.pegboards)
        out.moved = location if self.moved is None else location * self.moved
        return out

    # --- shape -----------------------------------------------------------------

    def scaled(self, x, y=None, z=None):
        """Scaled about the origin; one factor for all three axes, or one per axis."""
        factors = np.array([x, x if y is None else y, x if z is None else z], dtype=float)
        if not np.all(factors > 0):
            raise ValueError("scale factors must be positive; a negative one turns the mesh inside out")
        matrix = np.diag([*factors, 1.0])
        out = Mesh(self.trimesh.copy().apply_transform(matrix), self.sources)
        out.pegboards = tuple({**spec, "at": location * spec["at"]} for spec in self.pegboards)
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
        pieces = [Mesh(p, self.sources) for p in self.trimesh.split(only_watertight=False)]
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


def load_mesh(path, units=None, object=None):
    """A mesh file as a Mesh: STL, 3MF, OBJ, PLY, OFF or GLB, any number of triangles.

    A relative path is read from the project, where a mesh attached in chat is kept
    under `meshes/`. `units` overrides the file's unit when an STL, which names none,
    would otherwise be guessed wrong. `object` picks one object out of a 3MF that holds
    several, by its name or its 1-based number in the attachment's list.
    """
    from . import scan

    given = pathlib.Path(path)
    root = ROOT.get()
    resolved = given if given.is_absolute() or root is None else pathlib.Path(root) / given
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
    mesh = trimesh.Trimesh(vertices=mesh.vertices, faces=mesh.faces, process=True)
    mesh.merge_vertices()
    if not mesh.is_watertight:
        raise ValueError(
            f"{given.name} is not closed: its surface has holes, and a surface with holes has "
            "no inside to cut or join. Most slicers and mesh tools repair it; re-export the "
            "repaired file and attach that"
        )
    if mesh.volume < 0:
        # Inside out cuts the wrong way round, and a closed shell has one right winding.
        trimesh.repair.fix_inversion(mesh)
    return Mesh(mesh, sources=(given.as_posix(),))


def _from_solid(shape):
    """A build123d shape's triangles, welded closed so manifold accepts them."""
    from .builder import to_mesh

    if not hasattr(shape, "faces"):
        raise TypeError(f"a Mesh combines with another Mesh or a build123d solid, not {type(shape).__name__}")
    split = to_mesh(shape, SOLID_TOLERANCE)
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
    out = tri.smooth_shaded
    out.visual = trimesh.visual.ColorVisuals(out, vertex_colors=np.full((len(out.vertices), 4), 255, dtype=np.uint8))
    return out


def stats(mesh):
    size = mesh.trimesh.extents if mesh.triangles else np.zeros(3)
    return {
        "bbox": [round(float(v), 2) for v in size],
        "volume": round(mesh.volume, 1),
        "meshes": list(mesh.sources),
    }


def check(mesh, ctx, only=None):
    """The rules a mesh can be judged by: one piece, closed, fits, and its overhangs."""
    from . import checks

    found = []
    rules = {"solids": _pieces, "mesh": _closed, "build_volume": _fits, "overhang": _overhang}
    for name, rule in rules.items():
        if only and name not in only:
            continue
        found.extend(rule(mesh, ctx))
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


def _overhang(mesh, ctx):
    """Triangles facing down past the limit, above the bed, by total area.

    Per triangle, because a mesh has no faces to name: a curved underside is hundreds of
    triangles, and only their sum says whether a slicer will add support there.
    """
    from .checks import WARN, Finding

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
    area = float(tri.area_faces[steep].sum())
    if area < OVERHANG_AREA:
        return []
    worst = int(np.argmax(np.where(steep, tri.area_faces, -1)))
    return [
        Finding(
            "overhang",
            WARN,
            f"{area:.0f}mm2 faces downward steeper than {ctx.overhang_limit:.0f} degrees above "
            "the bed and will need support; turning the part over or splitting it can avoid it",
            plain="some of this hangs over air and will print with support underneath",
            value=round(area, 1),
            where=tuple(round(float(v), 2) for v in tri.triangles_center[worst]),
        )
    ]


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
    lines = [
        f"  {name}  {x:.2f} x {y:.2f} x {z:.2f} mm  {mesh.volume:.1f}mm3"
        f"  {len(mesh.bodies())} bod{'y' if len(mesh.bodies()) == 1 else 'ies'}, {len(tri.faces):,} triangles, a mesh",
        f"  spans x {low[0]:.2f} to {high[0]:.2f}, y {low[1]:.2f} to {high[1]:.2f}, z {low[2]:.2f} to {high[2]:.2f}",
        f"  bed plane at {bed:.2f}, {grounded:.0f}mm2 on it",
    ]
    if mesh.sources:
        lines.append(f"  starts from {', '.join(mesh.sources)}")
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
