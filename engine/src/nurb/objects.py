"""The real object a part is made for, brought in as a scan.

A holder, a mount, a cover or a clamp is designed around something that already
exists. A scan of that thing carries its size and shape, and a mesh is never a
solid worth editing (mesh.py says why), so this module never tries to make it one. It
answers the three questions a part around an object actually asks:

- What does it cover seen from one direction? `outline` is the shape a holder's
  pocket needs, grown by the fit, as a face the part extrudes.
- What space does it take up? `envelope` is a stepped solid around it, grown by the
  fit, for a cover or a case to subtract.
- What shape is it here? `fit` reads one spot: flat, or round with a diameter and an
  axis, for a clamp around a handlebar or a bracket against a face.

All three read the mesh through a picture of it. Unioning 200,000 projected triangles
exactly is a geometry library this project does not carry; drawing them at a tenth of
a millimetre and tracing the distance field around them is numpy, scipy and pillow,
which are already here, and a scan's own error is several times that resolution.

A scan comes into a project once, through `store`, and is kept as an STL in mm with
its units settled and its base on the bed. A part reads it by name with `scanned()`,
so the file it reads never carries a guess.

A maker's STEP model of a board, a fan or a device is no scan: it is exact. It is kept
twice, as the STL everything above draws and checks against, and as the STEP itself,
moved the same way, so `fit` answers a hole or a face from the model's own geometry
instead of from triangles around it.
"""

import functools
import math
import pathlib
import re
import sys
import tempfile
from dataclasses import dataclass

import numpy as np

from . import scan

FOLDER = "objects"

# How a scan is kept. Enough triangles that nothing a scanner resolves is lost, few
# enough that the project stays a size a sync folder carries without noticing.
STORED = 300_000

# What the viewer draws. Scenery is see-through and nobody inspects its facets, and
# every build stores its GLB, so the drawn copy stays small.
SHOWN = 40_000

# The fit as words, for a person who has never measured a clearance. A scan is good to
# a few tenths at best, so these sit above what a caliper-measured fit would use.
FITS = {"snug": 0.3, "normal": 0.6, "loose": 1.0}

NAME = re.compile(r"^[a-z][a-z0-9_]*\Z")


class ObjectError(LookupError):
    """A scan that is missing, or a request it cannot answer."""


def name_for(filename):
    """What a file is called as an object: its stem, lowercase, words joined by underscores."""
    stem = pathlib.PurePath(str(filename)).stem.lower()
    words = re.sub(r"[^a-z0-9]+", "_", stem).strip("_")
    if not words or not words[0].isalpha():
        words = f"object_{words}" if words else "object"
    return words[:60]


def path_for(name):
    if not NAME.match(name or ""):
        raise ObjectError(f"not an object name: {name!r}. Names are lowercase words joined by underscores")
    return f"{FOLDER}/{name}.stl"


def exact_path_for(name):
    """Where an object's exact model is kept, beside its triangles, when it came as STEP."""
    return path_for(name)[: -len(".stl")] + ".step"


def prepare(path, units=None):
    """A mesh file as an object: in mm, thinned to what is worth keeping, base on the bed.

    Returns the mesh, the unit it was read in, and where that unit came from
    ("file", "guess" or "argument"), because a guessed unit is the one fact about a
    scan worth saying out loud.
    """
    mesh, unit, source = scan.load(path, units=units)
    brep = mesh.metadata.get("brep")
    mesh = thinned(mesh, STORED)
    low, high = mesh.bounds
    offset = [-(low[0] + high[0]) / 2, -(low[1] + high[1]) / 2, -low[2]]
    mesh.apply_translation(offset)
    if brep is not None:
        from build123d import Location

        mesh.metadata["step"] = step_bytes(brep.moved(Location(tuple(float(v) for v in offset))))
    return mesh, unit, source


def thinned(mesh, limit):
    """At most `limit` triangles, merged on the finest grid that gets there."""
    import trimesh

    if len(mesh.faces) <= limit:
        return mesh
    cells = 4096
    while cells >= 8:
        step = float(mesh.extents.max()) / cells
        keys = np.floor((mesh.vertices - mesh.bounds[0]) / step).astype(np.int64)
        _, first, inverse = np.unique(keys, axis=0, return_index=True, return_inverse=True)
        faces = inverse.reshape(-1)[mesh.faces]
        keep = (faces[:, 0] != faces[:, 1]) & (faces[:, 1] != faces[:, 2]) & (faces[:, 0] != faces[:, 2])
        if keep.sum() <= limit:
            return trimesh.Trimesh(vertices=mesh.vertices[first], faces=faces[keep], process=False)
        cells //= 2
    return mesh


def read(source, filename=None, units=None, name=None):
    """A mesh file as an object, ready to keep: (name, mesh in mm, what to say about it).

    `source` is a path or the file's bytes. This is the slow half, kept apart from
    `keep` so a server can do it without holding the database.
    """
    filename = filename or pathlib.Path(str(source)).name
    name = name or name_for(filename)
    path_for(name)
    suffix = pathlib.PurePath(filename).suffix or ".stl"
    if suffix.lower() in scan.STEP:
        from . import attached

        stl, step = attached.read("object", source if isinstance(source, (bytes, bytearray)) else pathlib.Path(source).expanduser(), filename)
        mesh, unit, said = _mesh_from_bytes(stl), "mm", "file"
        mesh.metadata["step"] = step
    elif isinstance(source, (bytes, bytearray)):
        with tempfile.TemporaryDirectory() as scratch:
            path = pathlib.Path(scratch) / f"upload{suffix}"
            path.write_bytes(bytes(source))
            mesh, unit, said = prepare(path, units)
    else:
        mesh, unit, said = prepare(pathlib.Path(source).expanduser(), units)
    return name, mesh, summary(name, mesh, unit, said)


# File names that say nothing about the thing: every phone scan arrives as scan.stl.
# Bringing in a second one adds it beside the first instead of replacing it.
GENERIC = {"scan", "object", "model", "mesh", "untitled", "export", "object_3d_scan"}


def called(name):
    """What to call a scan to its owner: the word they gave it, or None when nobody did, like "scan_2"."""
    plain = re.sub(r"(_\d+)+$", "", name)
    return None if plain in GENERIC else name.replace("_", " ")


def free_name(conn, project_id, name, mesh=None):
    """`name`, or for a generic one already taken, the next `name_2`, `name_3`. The same
    scan sent again (a turn retried) keeps the name it already has, not a second copy.
    "Крышка 2.stl" and "Дно 2.stl" are both `object_2`, with nothing left of what they say, so that counts as generic too."""
    from . import db

    if name not in GENERIC and not re.fullmatch(r"object(_\d+)+", name):
        return name
    taken = {row["path"]: bytes(row["content"]) for row in db.project_files_of(conn, project_id)}
    same = mesh.export(file_type="stl") if mesh is not None else None
    candidate, n = name, 1
    while path_for(candidate) in taken:
        if same is not None and taken[path_for(candidate)] == same:
            return candidate
        n += 1
        candidate = f"{name}_{n}"
    return candidate


def keep(conn, project_id, name, mesh):
    """Store an object with the project, replacing one of the same name, and queue every
    part that reads it: a part built against the old scan shows a fit that is gone."""
    from . import db, engine_run

    db.set_project_file(conn, project_id, path_for(name), mesh.export(file_type="stl"))
    # A scan brought in over a STEP of the same name leaves no exact model behind to
    # answer for triangles it no longer matches.
    exact = mesh.metadata.get("step")
    if exact is not None:
        db.set_project_file(conn, project_id, exact_path_for(name), exact)
    else:
        db.delete_project_file(conn, project_id, exact_path_for(name))
    reads = re.compile(rf"""scanned\(\s*["']{re.escape(name)}["']""")
    readers = [
        row["id"]
        for row in db.parts_of(conn, project_id)
        if row["kind"] == "part" and not row["archived"] and row["source"] and reads.search(row["source"])
    ]
    engine_run.want_rebuild(readers, project_id)
    db.changed("project", project_id, project_id)


def store(conn, project_id, source, filename=None, units=None, name=None):
    """Read a mesh file and keep it with the project as an object. Returns its summary."""
    named = name
    name, mesh, found = read(source, filename, units, name)
    if not named:
        name = found["name"] = free_name(conn, project_id, name, mesh)
    keep(conn, project_id, name, mesh)
    return found


def step_bytes(shape):
    """A shape as the bytes of a STEP file in mm."""
    import io

    from .stepfile import write

    out = io.BytesIO()
    write(shape, out)
    return out.getvalue()


def _step_from_bytes(data):
    from build123d import Compound, import_step

    # The reader opens a file by name only.
    with tempfile.TemporaryDirectory() as scratch:
        path = pathlib.Path(scratch) / "object.step"
        path.write_bytes(bytes(data))
        return Compound(import_step(str(path)).solids())


def summary(name, mesh, unit=None, said=None):
    out = {
        "name": name,
        "size_mm": [round(float(v), 1) for v in mesh.extents],
        "triangles": len(mesh.faces),
    }
    if mesh.metadata.get("step") is not None:
        out["exact"] = True
    if unit:
        out["unit"] = unit
        out["unit_guessed"] = said == "guess"
    return out


def listed(conn, project_id):
    """The project's objects, each with its size."""
    from . import db

    out = []
    rows = db.project_files_of(conn, project_id)
    exact = {row["path"] for row in rows if row["path"].endswith(".step")}
    for row in rows:
        path = row["path"]
        if path.startswith(f"{FOLDER}/") and path.endswith(".stl"):
            corners, count = _stl_corners(bytes(row["content"]))
            name = path[len(FOLDER) + 1 : -4]
            found = {
                "name": name,
                "size_mm": [round(float(v), 1) for v in np.ptp(corners, axis=0)] if count else [0.0, 0.0, 0.0],
                "triangles": count,
            }
            if exact_path_for(name) in exact:
                found["exact"] = True
            out.append(found)
    return out


def _stl_corners(data):
    """A binary STL's corners, read straight off the bytes: a listing should not parse a scan.
    Anything else under objects/ (a text STL from an imported folder) is parsed instead."""
    count = int(np.frombuffer(data, dtype="<u4", count=1, offset=80)[0]) if len(data) >= 84 else 0
    if len(data) != 84 + 50 * count:
        try:
            mesh = _mesh_from_bytes(data)
            return np.asarray(mesh.vertices, dtype=np.float64), len(mesh.faces)
        except Exception:
            return np.zeros((0, 3)), 0
    record = np.dtype([("normal", "<f4", 3), ("corners", "<f4", (3, 3)), ("attribute", "<u2")])
    rows = np.frombuffer(data, dtype=record, count=count, offset=84)
    return rows["corners"].reshape(-1, 3).astype(np.float64), count


def told(found):
    """One object, said for the agent: its name, its size, and the line that reads it."""
    x, y, z = found["size_mm"]
    line = (
        f'Kept with the project as the object "{found["name"]}", {x:g} x {y:g} x {z:g} mm '
        f"(x by y by z), sitting on the bed. In a part: "
        f'`{found["name"]} = scanned("{found["name"]}")`.'
    )
    if found.get("exact"):
        line += (" It came as a STEP model, so measure_object and .fit() read its holes and faces exactly. Use the object only for "
                 "something made to fit it. To recreate, copy or change the thing itself, start from the STEP file with import_step.")
    else:
        line += (' For fit, read_guide(topic="scanned-objects") and profile_object before designing. '
                 'Read submitted sizes and read_measurements. For an open holder with short guides or a curved lip, '
                 'first build the supports from the scan with show_with and insert. The build asks for the size at the actual supports. '
                 'Prefer short guides for a shallow holder under protrusions. The full outline includes features above the holder. '
                 'For a closed pocket, confirm the widest span that must pass through the opening, including rims. '
                 'Ask for missing critical sizes with ask_measurement. Illustrate the span when the scan shows it. '
                 'Use measured() and check travel and access separately with show_with. Reserve space for controls with .access_box().')
    if found.get("unit_guessed"):
        line += f" The file names no unit, so it was read as {scan.LONG[found['unit']]}; if that size is wrong, ask the person."
    return line


def matrix_of(values):
    return np.array(values, dtype=float).reshape(4, 4)


def placed(shape):
    """Where each scan shown with the part sits in it: [{name, matrix}], for a build's stats."""
    return [
        {"name": item.name, "matrix": [round(float(v), 6) for v in item.matrix.ravel()]}
        for item in getattr(shape, "_nurb_shown", None) or []
        if isinstance(item, Scan)
    ]


def _mesh_from_bytes(data):
    import io

    import trimesh

    return trimesh.load(io.BytesIO(data), file_type="stl", force="mesh")


# --- in a part ---------------------------------------------------------------


def scanned(name):
    """The scanned object called `name`, in mm, sitting on the bed where it was brought in.

    Move it like any shape: `Pos(0, 0, 5) * Rot(90, 0, 0) * scanned("drill")`. Show
    it beside the part with `show_with(part, drill)`, and the checks report anywhere
    the part cuts into it.
    """
    start = _caller_dir(2)
    root = _project_root(start)
    if root is None:
        raise ObjectError(f"no project above {start}, so there are no objects to read")
    path = root / FOLDER / f"{name}.stl"
    if not path.is_file():
        folder = root / FOLDER
        have = sorted(p.stem for p in folder.glob("*.stl")) if folder.is_dir() else []
        raise ObjectError(
            f"no object called {name!r} in this project. "
            + (f"It has: {', '.join(have)}." if have else "It has none yet: the person brings one in by attaching a scan to the chat.")
        )
    stat = path.stat()
    exact = path.with_suffix(".step")
    return Scan(
        name,
        _cached(str(path), stat.st_mtime_ns, stat.st_size),
        exact=(lambda: _cached_step(str(exact), exact.stat().st_mtime_ns)) if exact.is_file() else None,
    )


@functools.lru_cache(maxsize=8)
def _cached(path, mtime, size):
    mesh = _mesh_from_bytes(pathlib.Path(path).read_bytes())
    mesh.vertices.flags.writeable = False
    return mesh


@functools.lru_cache(maxsize=4)
def _cached_step(path, mtime):
    return _step_from_bytes(pathlib.Path(path).read_bytes())


def _caller_dir(depth):
    frame = sys._getframe(depth)
    here = frame.f_globals.get("__file__")
    return pathlib.Path(here).resolve().parent if here else pathlib.Path.cwd()


def _project_root(start):
    for d in [start, *start.parents]:
        if (d / "parts").is_dir():
            return d
    return None


def _direction(along):
    """An axis name ("-Z", "x") or a vector, as a unit numpy vector."""
    if isinstance(along, str):
        text = along.strip().lower()
        sign = -1.0 if text.startswith("-") else 1.0
        axis = text.lstrip("+-")
        if axis not in ("x", "y", "z"):
            raise ObjectError(f'along is an axis like "-Z" or a vector, not {along!r}')
        out = np.zeros(3)
        out["xyz".index(axis)] = sign
        return out
    try:
        out = np.array([float(v) for v in (along.X, along.Y, along.Z)] if hasattr(along, "X") else [float(v) for v in along])
    except (TypeError, ValueError):
        raise ObjectError(f'along is an axis like "-Z" or a vector, not {along!r}') from None
    length = float(np.linalg.norm(out))
    if out.shape != (3,) or length == 0:
        raise ObjectError(f'along is an axis like "-Z" or a vector, not {along!r}')
    return out / length


def _basis(d):
    """Two directions across `d`, right-handed with it, the first as close to world X as it can be."""
    ref = np.array([1.0, 0, 0]) if abs(d[0]) < 0.9 else np.array([0, 1.0, 0])
    u = ref - d * float(ref @ d)
    u /= np.linalg.norm(u)
    v = np.cross(d, u)
    return u, v


def clearance_of(fit):
    """A fit as mm: "snug", "normal", "loose", or a number of mm."""
    if isinstance(fit, str):
        if fit.lower() not in FITS:
            raise ObjectError(f'fit is "snug", "normal", "loose" or a number of mm, not {fit!r}')
        return FITS[fit.lower()]
    value = float(fit)
    if value < 0:
        raise ObjectError(f"fit is a gap in mm and cannot be negative, not {fit!r}")
    return value


@dataclass
class Fitted:
    """What one spot on an object is: flat, or round.

    `center` is on the surface for flat and on the axis for round. `direction` is the
    surface's outward normal for flat and the axis for round. `inside` says a round
    spot is a hole or a bore rather than a rod or a handle. `rms` is how far the scan's
    points sit from the fitted shape, in mm, which is how much to trust it. `exact`
    says it was read off a STEP model's own face, where `rms` is 0 and means it.
    """

    kind: str
    center: object
    direction: object
    radius: float | None
    rms: float
    points: int
    inside: bool = False
    exact: bool = False

    @property
    def diameter(self):
        return None if self.radius is None else 2 * self.radius

    @property
    def plane(self):
        from build123d import Plane

        return Plane(origin=self.center, z_dir=self.direction)

    @property
    def axis(self):
        from build123d import Axis

        return Axis(self.center, self.direction)

    def __str__(self):
        c = ", ".join(f"{v:.1f}" for v in self.center)
        d = ", ".join(f"{v:.2f}" for v in self.direction)
        if self.exact:
            if self.kind == "flat":
                return f"flat, through ({c}) facing ({d}); exact, from the model's own face"
            what = "a hole" if self.inside else "round"
            return f"{what}, {self.diameter:.2f} mm across, axis through ({c}) along ({d}); exact, from the model's own face"
        if self.kind == "flat":
            return f"flat, through ({c}) facing ({d}); the scan sits within {self.rms:.2f} mm of it over {self.points} points"
        what = "a hole" if self.inside else "round"
        return (
            f"{what}, {self.diameter:.1f} mm across, axis through ({c}) along ({d}); "
            f"the scan sits within {self.rms:.2f} mm of it over {self.points} points"
        )


class Scan:
    """A scanned object in a part: its mesh in mm, and the ways a part reads it."""

    def __init__(self, name, mesh, matrix=None, exact=None):
        self.name = name
        self.mesh = mesh
        # Where the part put it, from where it was brought in: what a tap on the shown
        # object needs to be read against the stored scan.
        self.matrix = np.eye(4) if matrix is None else matrix
        # The STEP model as it was brought in, or a function that reads it: loaded only
        # when a fit asks, because most builds only draw and check against the mesh.
        self.exact = exact

    def __repr__(self):
        x, y, z = self.mesh.extents
        return f"<scanned {self.name}: {x:.1f} x {y:.1f} x {z:.1f} mm>"

    @property
    def size(self):
        from build123d import Vector

        return Vector(*(float(v) for v in self.mesh.extents))

    def bounding_box(self):
        from build123d import BoundBox
        from nanocct.Bnd import Bnd_Box

        box = Bnd_Box()
        low, high = self.mesh.bounds
        box.Update(*(float(v) for v in low), *(float(v) for v in high))
        return BoundBox(box)

    def __rmul__(self, location):
        """`Pos(...) * Rot(...) * scan`: the scan moved, the way a shape moves."""
        from build123d import Location

        if not isinstance(location, Location):
            return NotImplemented
        t = location.wrapped.Transformation()
        matrix = np.eye(4)
        for i in range(3):
            for j in range(4):
                matrix[i, j] = t.Value(i + 1, j + 1)
        moved = self.mesh.copy()
        moved.vertices.flags.writeable = True
        moved.apply_transform(matrix)
        return Scan(self.name, moved, matrix @ self.matrix, self.exact)

    def access_box(self, face, *, center, size, depth, inset=0):
        """Space for a hand or plug, positioned on the original scan and moved with it.

        On face Z, center and size are (X, Y) in mm from the low corner.
        Depth extends outward from the bounding face, inset back into it.
        """
        from . import object_fit

        return object_fit.access_box(self, face, center, size, depth, inset)

    def shown_at(self, matrix):
        """The scan moved by a 4x4 matrix, as a part placed it."""
        moved = self.mesh.copy()
        moved.vertices.flags.writeable = True
        moved.apply_transform(matrix)
        return Scan(self.name, moved, matrix, self.exact)

    def _samples(self):
        """Points spread evenly over the surface, each with its outward normal."""
        if not hasattr(self, "_sampled"):
            import trimesh

            count = int(min(200_000, max(20_000, self.mesh.area / 0.5)))
            points, faces = trimesh.sample.sample_surface(self.mesh, count, seed=0)
            self._sampled = (np.asarray(points), self.mesh.face_normals[faces])
        return self._sampled

    def shown(self):
        """The copy the viewer draws."""
        return thinned(self.mesh, SHOWN)

    # --- outline and envelope ---------------------------------------------

    def outline(self, along="-Z", fit="normal"):
        """What the object covers seen along `along`, grown by the fit, as a face.

        `along` is the way the object moves to go in: "-Z" drops it in from above.
        The face lies across that direction at the object's leading end (the bottom,
        for "-Z") and faces back the way it came, so `extrude(outline, amount=depth)`
        is a pocket from the object's bottom up. More than one face comes back as a
        Sketch when the object's silhouette is in separate pieces.
        """
        d = _direction(along)
        clearance = clearance_of(fit)
        u, v = _basis(d)
        s = self.mesh.vertices @ d
        grid = _Grid(self.mesh.vertices @ u, self.mesh.vertices @ v, clearance)
        mask = grid.draw(self.mesh.faces)
        loops = grid.loops(mask, clearance)
        if not loops:
            raise ObjectError(f"{self.name} covers nothing seen along {along!r}")
        lead = float(s.max())
        return _faces(loops, d * lead, u, v, -d)

    def envelope(self, along="-Z", fit="normal", step=None):
        """The space the object takes up going in, grown by the fit, as a solid.

        Built in layers `step` mm thick across `along`. Each layer is everything that
        passes through it on the way in, so the solid has no undercut the object
        would catch on: subtract it from a block and the object slides in along
        `along`. The leading end is grown by the fit too.
        """
        from build123d import extrude

        d = _direction(along)
        clearance = clearance_of(fit)
        u, v = _basis(d)
        vertices = self.mesh.vertices
        s = vertices @ d
        lo, hi = float(s.min()), float(s.max())
        depth = hi - lo
        step = float(step) if step else max(2.0, depth / 40)
        count = max(1, math.ceil(depth / step))
        grid = _Grid(vertices @ u, vertices @ v, clearance)
        faces = self.mesh.faces
        tri = s[faces]
        lows, highs = tri.min(axis=1), tri.max(axis=1)
        # The leading layer first: every layer behind it holds what passed through it,
        # so each is the one before it or bigger. A layer that grew the slab it would
        # join by under GROWS of its area joins it, and the slab takes the bigger
        # outline: a little looser where it started, never tighter, and a scan whose
        # outline creeps a few cells a layer becomes a handful of slabs, not forty.
        swept = None
        slabs = []
        for k in range(count):
            top = hi - k * step
            bottom = max(lo, top - step)
            inside = (highs >= bottom) & (lows <= top)
            mask = grid.draw(faces[inside])
            swept = mask if swept is None else (swept | mask)
            area = int(swept.sum())
            # A slab thinner than THINNEST would give its walls faces too narrow to
            # tell from a chamfer in an inside corner, so it takes the next layer too.
            if slabs and (area <= slabs[-1][3] * (1 + GROWS) or slabs[-1][1] - slabs[-1][2] < THINNEST):
                slabs[-1][0] = swept.copy()
                slabs[-1][2] = bottom
                continue
            slabs.append([swept.copy(), top, bottom, area])
        solids = []
        for i, (mask, top, bottom, _) in enumerate(slabs):
            loops = grid.loops(mask, clearance, straighten=STRAIGHTEN)
            if not loops:
                continue
            # The leading layer reaches past the object's end by the fit.
            start = top + (clearance if i == 0 else 0.0)
            # Layers overlap a hair, so the union fuses instead of meeting face to face.
            end = bottom - (0.01 if i < len(slabs) - 1 else 0.0)
            # Polygons: OCCT cuts with stacked spline prisms slowly or not at all.
            face = _faces(loops, d * start, u, v, -d, smooth=False)
            solids.append(extrude(face, amount=start - end))
        if not solids:
            raise ObjectError(f"{self.name} takes up no space along {along!r}")
        if len(solids) == 1:
            return solids[0]
        return solids[0].fuse(*solids[1:]).clean()

    # --- one spot ------------------------------------------------------------

    def fit(self, near, radius=None):
        """What the object is around one point: flat, or round with its size and axis.

        `near` is a point on or by the surface, in the part's mm: what a tap on the
        object reports. `radius` is how far around it to read. By default the read
        starts at a twentieth of the object's size, between 4 and 20 mm, and closes in
        while the spot it sees is more than one simple shape, like a handle running
        into the body.

        An object that came as a STEP model answers from the face nearest `near`
        when that face is a plane or a cylinder, exactly; any other face is read
        from the triangles like a scan.
        """
        exact = self._exact_fit(near, float(radius) if radius else self._reach())
        if exact is not None:
            return exact
        if radius:
            return self._fit(near, float(radius))
        radius = self._reach()
        best = None
        while True:
            try:
                found = self._fit(near, radius)
            except ObjectError:
                if best is None:
                    raise
                return best
            if best is None or found.rms < best.rms:
                best = found
            if found.rms <= CLEAN or radius <= 4.0:
                return best
            radius = max(4.0, radius / 2)

    def _reach(self):
        """How far around a point a fit reads by default: a twentieth of the object, 4 to 20 mm."""
        return min(20.0, max(4.0, float(self.mesh.extents.max()) / 20))

    def _exact_fit(self, near, reach):
        """A plane or a cylinder read straight off the STEP face nearest `near`, or None.

        A face further than `reach` is not where the tap was, and None lets the mesh
        read refuse it with the distance, the way it does for a scan."""
        from build123d import GeomType, Vector

        if self.exact is None:
            return None
        if callable(self.exact):
            self.exact = self.exact()
        at = np.array([float(v) for v in (near.X, near.Y, near.Z)] if hasattr(near, "X") else [float(v) for v in near])
        # The model stays where it was brought in; the tap goes back there and the answer comes out again.
        back = np.linalg.inv(self.matrix)
        local = Vector(*(back[:3, :3] @ at + back[:3, 3]))
        face, on = _nearest_face(self.exact, local)
        if face is None or (on - local).length > reach or face.geom_type not in (GeomType.PLANE, GeomType.CYLINDER):
            return None
        rotate, shift = self.matrix[:3, :3], self.matrix[:3, 3]

        def out_point(p):
            return Vector(*(rotate @ np.array([p.X, p.Y, p.Z]) + shift))

        def out_dir(d):
            v = rotate @ np.array([d.X, d.Y, d.Z])
            return Vector(*(v / np.linalg.norm(v)))

        normal = face.normal_at(on)
        if face.geom_type == GeomType.PLANE:
            return Fitted("flat", out_point(on), out_dir(normal), None, 0.0, 0, exact=True)
        axis = face.axis_of_rotation
        a = axis.position
        d = axis.direction.normalized()
        center = a + d * float((on - a).dot(d))
        # A hole's outward normal points back at its own axis.
        inside = float(normal.dot(on - center)) < 0
        return Fitted("round", out_point(center), out_dir(d), float(face.radius), 0.0, 0, inside, exact=True)

    def _fit(self, near, radius):
        from build123d import Vector
        from scipy.spatial import cKDTree

        at = np.array([float(v) for v in (near.X, near.Y, near.Z)] if hasattr(near, "X") else [float(v) for v in near])
        points, normals = self._samples()
        tree = cKDTree(points)
        picked = tree.query_ball_point(at, radius)
        if len(picked) < 12:
            nearest = float(tree.query(at)[0])
            raise ObjectError(
                f"{self.name} has too little surface within {radius:g} mm of that point "
                f"(the nearest is {nearest:.1f} mm away). Read nearer the surface or wider"
            )
        picked = np.asarray(picked)
        points, facing = points[picked], normals[picked]
        weights = np.ones(len(picked))
        # A scan's triangles are small and noisy, so each one's own normal points almost
        # anywhere. A point's normal is read from the patch around it instead: the
        # direction its neighbours spread least in, turned to face the way the
        # triangles do.
        k = min(24, len(points))
        _, near_ids = cKDTree(points).query(points, k)
        patch = points[near_ids] - points[near_ids].mean(axis=1, keepdims=True)
        _, frames = np.linalg.eigh(np.einsum("nki,nkj->nij", patch, patch))
        normals = frames[:, :, 0]
        normals *= np.where((normals * facing).sum(axis=1) < 0, -1.0, 1.0)[:, None]
        spread = (normals * weights[:, None]).T @ normals / weights.sum()
        fanned, vectors = np.linalg.eigh(spread)
        center = np.average(points, axis=0, weights=weights)
        _, _, rows = np.linalg.svd(points - center, full_matrices=False)
        normal = rows[2] if rows[2] @ facing.mean(axis=0) >= 0 else -rows[2]
        flat_rms = float(np.sqrt(np.average(((points - center) @ normal) ** 2, weights=weights)))
        flat = Fitted("flat", Vector(*center), Vector(*normal), None, flat_rms, len(picked))
        # Normals that all agree are a face, whatever a circle fit would say about the
        # noise on it. FANNED is about three degrees either way.
        if fanned[1] / fanned[2] < FANNED:
            return flat
        # Normals fanned around one direction are a curve around it: that is the axis.
        axis = vectors[:, 0]
        u, v = _basis(axis)
        cx, cy, r = _circle(points @ u, points @ v)
        radial = np.hypot(points @ u - cx, points @ v - cy)
        rms = float(np.sqrt(np.average((radial - r) ** 2, weights=weights)))
        if not (r < 40 * radius and rms < 0.75 * flat_rms):
            return flat
        along = float(np.average(points @ axis, weights=weights))
        center = u * cx + v * cy + axis * along
        outward = points - (center + np.outer((points - center) @ axis, axis))
        inside = float(np.sum((outward * normals).sum(axis=1) * weights)) < 0
        return Fitted("round", Vector(*center), Vector(*axis), r, rms, len(picked), inside)


def spot(name, mesh, point, radius=None, matrix=None, exact=None):
    """What an object is around one point, as measure_object says it. `matrix` is where a part placed it."""
    scan = Scan(name, mesh, exact=exact)
    found = (scan.shown_at(matrix_of(matrix)) if matrix else scan).fit(point, radius)
    out = {
        "object": name,
        "kind": found.kind,
        "center": [round(float(v), 2) for v in found.center],
        "direction": [round(float(v), 3) for v in found.direction],
        "rms_mm": round(found.rms, 3),
        "exact": found.exact,
        "said": str(found),
    }
    if found.kind == "round":
        out["diameter_mm"] = round(found.diameter, 2)
        out["inside"] = found.inside
    return out


def _nearest_face(shape, point):
    """The face of `shape` nearest `point` and the spot on it, testing the closest
    bounding boxes first: a board model has thousands of faces and only a few are
    anywhere near a tap."""
    from build123d import Vector, Vertex
    from nanocct.BRepExtrema import BRepExtrema_DistShapeShape

    there = Vertex(point.X, point.Y, point.Z).wrapped
    p = np.array([point.X, point.Y, point.Z])
    boxed = []
    for face in shape.faces():
        box = face.bounding_box()
        low = np.array([box.min.X, box.min.Y, box.min.Z])
        high = np.array([box.max.X, box.max.Y, box.max.Z])
        boxed.append((float(np.linalg.norm(np.maximum(0, np.maximum(low - p, p - high)))), face))
    boxed.sort(key=lambda pair: pair[0])
    best, found, on = math.inf, None, None
    for near, face in boxed:
        if near > best:
            break
        measured = BRepExtrema_DistShapeShape(there, face.wrapped)
        if measured.IsDone() and measured.NbSolution() and measured.Value() < best:
            best, found, on = measured.Value(), face, Vector(measured.PointOnShape2(1))
    return found, on


# A read whose shape the scan sits within this many mm of is one simple shape.
CLEAN = 0.4

# How far a spot's normals may fan out and it still reads as flat: the ratio of their
# spread across to along, about three degrees either way.
FANNED = 0.004


def _circle(x, y):
    """Taubin's circle through 2D points: (cx, cy, r).

    Algebraic like Kasa's, which comes out short on the arc a tap sees of a pipe or a
    handle; Taubin's normalisation all but removes that bias.
    """
    xm, ym = x.mean(), y.mean()
    u, v = x - xm, y - ym
    z = u * u + v * v
    zm = z.mean()
    if zm <= 0:
        return xm, ym, 0.0
    scale = 2 * math.sqrt(zm)
    _, _, rows = np.linalg.svd(np.column_stack([(z - zm) / scale, u, v]), full_matrices=False)
    a0, a1, a2 = rows[2]
    a0 /= scale
    if abs(a0) < 1e-12:
        return xm, ym, float("inf")
    a3 = -zm * a0
    cx, cy = -a1 / (2 * a0), -a2 / (2 * a0)
    r = math.sqrt(max(a1 * a1 + a2 * a2 - 4 * a0 * a3, 0.0)) / (2 * abs(a0))
    return xm + cx, ym + cy, r


def _faces(loops, origin, u, v, normal, smooth=True):
    """Loops of (x, y) in the u-v frame, as one Face or a Sketch of several."""
    from build123d import Edge, Face, Sketch, Vector, Wire

    faces = []
    for loop in loops:
        points = [Vector(*(origin + u * x + v * y)) for x, y in loop]
        # One smooth periodic spline through points a millimetre apart along the traced
        # edge: it stays within a couple of tenths of it, and a pocket cut from it has
        # one smooth wall. A polygon would be hundreds of narrow faces, which the
        # checks rightly read as slivers and chamfers in inside corners.
        try:
            if not smooth:
                raise ValueError("a polygon was asked for")
            wire = Wire([Edge.make_spline(points, periodic=True)])
        except Exception:
            wire = Wire.make_polygon(points, close=True)
        face = Face(wire)
        if face.normal_at().dot(Vector(*normal)) < 0:
            face = -face
        faces.append(face)
    return faces[0] if len(faces) == 1 else Sketch(faces)


class _Grid:
    """A drawing surface across one direction, fine enough for a fit, around the object."""

    def __init__(self, x, y, clearance):
        span = float(max(np.ptp(x), np.ptp(y), 1.0))
        self.cell = min(0.5, max(0.1, span / 1500))
        margin = clearance + 4 * self.cell
        self.x0 = float(x.min()) - margin
        self.y0 = float(y.min()) - margin
        self.width = int(math.ceil((np.ptp(x) + 2 * margin) / self.cell)) + 1
        self.height = int(math.ceil((np.ptp(y) + 2 * margin) / self.cell)) + 1
        self.px = (x - self.x0) / self.cell
        self.py = (y - self.y0) / self.cell

    def draw(self, faces):
        """Every triangle filled, as a boolean grid indexed [row (y), column (x)]."""
        from PIL import Image, ImageDraw

        image = Image.new("1", (self.width, self.height), 0)
        pen = ImageDraw.Draw(image)
        if len(faces):
            tx, ty = self.px[faces], self.py[faces]
            small = (np.ptp(tx, axis=1) < 1) & (np.ptp(ty, axis=1) < 1)
            # Pillow puts a pixel's centre at +0.5, where this grid puts cell i at i.
            for corners in np.stack([tx[~small] + 0.5, ty[~small] + 0.5], axis=2):
                pen.polygon([tuple(p) for p in corners], fill=1, outline=1)
            mask = np.array(image, dtype=bool)
            # A triangle smaller than a cell lands on the cell under its corners.
            cols = np.clip(np.rint(tx[small]).astype(int), 0, self.width - 1)
            rows = np.clip(np.rint(ty[small]).astype(int), 0, self.height - 1)
            mask[rows.ravel(), cols.ravel()] = True
            return mask
        return np.zeros((self.height, self.width), dtype=bool)

    def loops(self, mask, clearance, straighten=None):
        """The outer edges of the drawing grown by `clearance` mm, as smooth closed loops in mm."""
        from scipy import ndimage

        if not mask.any():
            return []
        filled = ndimage.binary_fill_holes(ndimage.binary_closing(mask, iterations=1) | mask)
        outside = ndimage.distance_transform_edt(~filled)
        inside = ndimage.distance_transform_edt(filled)
        field = (outside - inside) * self.cell
        # Straightened, the edge is traced that much wider first, so the straight
        # lines that cut its curves never cut inside the fit.
        segments = _contour(field, clearance + (straighten or 0.0))
        if not len(segments):
            return []
        chains = scan._chains(segments)
        out = []
        for chain in chains:
            closed = len(chain) > 3 and scan._key(chain[0]) == scan._key(chain[-1])
            if not closed:
                continue
            points = np.asarray(chain)[:-1]
            if len(points) < 3 or _area(points) * self.cell**2 < 1.0:
                continue
            xy = np.column_stack([self.x0 + points[:, 0] * self.cell, self.y0 + points[:, 1] * self.cell])
            if straighten:
                xy = _squared(scan._simplify(np.vstack([xy, xy[:1]]), straighten)[:-1])
            else:
                xy = _resampled(xy, SPACING)
            out.append(xy)
        return out


# How far apart the points an outline's spline runs through sit, in mm.
SPACING = 1.0


def _resampled(loop, spacing):
    """A closed loop as points evenly `spacing` apart along it."""
    closed = np.vstack([loop, loop[:1]])
    steps = np.linalg.norm(np.diff(closed, axis=0), axis=1)
    along = np.concatenate([[0.0], np.cumsum(steps)])
    count = max(8, int(along[-1] / spacing))
    at = np.linspace(0.0, along[-1], count, endpoint=False)
    return np.column_stack([np.interp(at, along, closed[:, 0]), np.interp(at, along, closed[:, 1])])
# How much a layer may grow the slab it joins, as a fraction of that slab's area.
GROWS = 0.03
# An envelope's layers are polygons, straightened this far outside the traced edge: a
# straight side is one face, and no face is narrow enough to read as a chamfer.
STRAIGHTEN = 0.3
# The thinnest an envelope's slab may be, in mm.
THINNEST = 4.0


# An envelope's edge shorter than this is a corner, squared off.
SHORTEST = 2.5
# How far squaring a corner may move it out, in mm.
SQUARED = 0.6


def _squared(loop):
    """A polygon with each short edge at an outside corner replaced by its neighbours
    run on until they meet.

    A wall face a millimetre wide between two inside corners of the part is exactly
    what a polish chamfer laid in the wrong place looks like, and the checks say so.
    Running the neighbours on only ever moves an outside corner further out, so the
    space stays around the object; a corner that would move more than SQUARED, or one
    that turns inward, keeps its short edge.
    """
    points = [np.asarray(p, dtype=float) for p in loop]
    if len(points) < 5:
        return np.asarray(points)
    turn = np.sign(_signed_area(np.asarray(points)))
    changed = True
    while changed and len(points) >= 5:
        changed = False
        for i in range(len(points)):
            a, b = points[i], points[(i + 1) % len(points)]
            if np.linalg.norm(b - a) >= SHORTEST:
                continue
            before, after = points[i - 1], points[(i + 2) % len(points)]
            # Both ends of the short edge must turn the way the loop does: an outside corner.
            if _cross(a - before, b - a) * turn <= 0 or _cross(b - a, after - b) * turn <= 0:
                continue
            meet = _meet(before, a, b, after)
            if meet is None or abs(_cross(b - a, meet - a)) / np.linalg.norm(b - a) > SQUARED:
                continue
            points[i] = meet
            del points[(i + 1) % len(points)]
            changed = True
            break
    return np.asarray(points)


def _cross(p, q):
    return float(p[0] * q[1] - p[1] * q[0])


def _meet(p1, p2, q1, q2):
    """Where the line through p1, p2 meets the line through q1, q2, or None if parallel."""
    d1, d2 = p2 - p1, q2 - q1
    det = _cross(d1, d2)
    if abs(det) < 1e-9:
        return None
    t = _cross(q1 - p1, d2) / det
    return p1 + t * d1


def _signed_area(points):
    x, y = points[:, 0], points[:, 1]
    return float(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1))) / 2


def _area(points):
    x, y = points[:, 0], points[:, 1]
    return abs(float(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1)))) / 2


def _contour(field, level):
    """Marching squares: segments where `field` crosses `level`, in (column, row) units.

    Cells whose corners straddle the level twice (a saddle) are split the same way
    every time, which joins the two crossings that keep the inside connected.
    """
    f = field - level
    a, b = f[:-1, :-1], f[:-1, 1:]  # top-left, top-right
    c, d = f[1:, 1:], f[1:, :-1]  # bottom-right, bottom-left
    case = (a < 0) * 8 + (b < 0) * 4 + (c < 0) * 2 + (d < 0) * 1
    rows, cols = np.nonzero((case != 0) & (case != 15))
    if not len(rows):
        return np.empty((0, 2, 2))
    a, b, c, d = a[rows, cols], b[rows, cols], c[rows, cols], d[rows, cols]
    k = case[rows, cols]

    def cross(p, q):
        return np.where(p == q, 0.5, p / np.where(p == q, 1, p - q))

    # The four edges' crossing points, (column, row).
    top = np.column_stack([cols + cross(a, b), rows.astype(float)])
    right = np.column_stack([cols + 1.0, rows + cross(b, c)])
    bottom = np.column_stack([cols + cross(d, c), rows + 1.0])
    left = np.column_stack([cols.astype(float), rows + cross(a, d)])
    edges = {"t": top, "r": right, "b": bottom, "l": left}
    table = {
        1: ["lb"], 2: ["br"], 3: ["lr"], 4: ["tr"], 5: ["lt", "br"], 6: ["tb"], 7: ["lt"],
        8: ["lt"], 9: ["tb"], 10: ["tr", "lb"], 11: ["tr"], 12: ["lr"], 13: ["br"], 14: ["lb"],
    }
    out = []
    for value, pairs in table.items():
        sel = k == value
        if not sel.any():
            continue
        for pair in pairs:
            out.append(np.stack([edges[pair[0]][sel], edges[pair[1]][sel]], axis=1))
    return np.concatenate(out)


# --- the check -------------------------------------------------------------

# Shallower than this is the scan's own noise or two faces that only touch.
CUTS_INTO = 0.1
# Deeper than this and the object does not go in at all.
BLOCKS = 0.5
SAMPLES = 2000


def _winding(points, mesh, chunk=200):
    """The generalised winding number of a closed mesh around each point: 1 inside, 0 out."""
    triangles = np.asarray(mesh.triangles)
    out = np.empty(len(points))
    for start in range(0, len(points), chunk):
        rel = triangles[None, :, :, :] - points[start : start + chunk, None, None, :]
        a, b, c = rel[:, :, 0], rel[:, :, 1], rel[:, :, 2]
        la, lb, lc = (np.linalg.norm(v, axis=2) for v in (a, b, c))
        num = np.einsum("pti,pti->pt", a, np.cross(b, c))
        den = la * lb * lc + (a * b).sum(2) * lc + (b * c).sum(2) * la + (c * a).sum(2) * lb
        out[start : start + chunk] = np.arctan2(num, den).sum(axis=1) / (2 * np.pi)
    return out


def _solid(mesh):
    """The mesh as a manifold, or None for one that does not close, like most scans."""
    import manifold3d
    import trimesh

    welded = trimesh.Trimesh(vertices=mesh.vertices, faces=mesh.faces, process=True)
    welded.merge_vertices()
    if not welded.is_watertight or welded.volume <= 0:
        return None
    solid = manifold3d.Manifold(manifold3d.Mesh(
        vert_properties=np.asarray(welded.vertices, np.float32), tri_verts=np.asarray(welded.faces, np.uint32)
    ))
    return solid if solid.status() == manifold3d.Error.NoError else None


def interference(shape, shown):
    """Where the part cuts into what `show_with` put beside it, as findings.

    Points on the object's surface that lie inside the part are the overlap; the
    deepest one is how far it cuts in. Touching is fine: a phone rests on its stand.
    """
    import trimesh

    from . import builder, checks, compare, object_fit

    part = builder.to_mesh(shape, 0.2)
    insert, access, _ = getattr(shape, "_nurb_fit", (None, None, {}))
    if not len(part.faces):
        if insert or access:
            raise ObjectError("The part has no faces to check for fit.")
        return []
    low, high = part.bounds
    found = object_fit.access_findings(shape, access or {})
    solid = _solid(part)
    for item in shown:
        name = getattr(item, "name", None) if isinstance(item, Scan) else None
        mesh = item.mesh if isinstance(item, Scan) else builder.to_mesh(item, 0.2)
        if not len(mesh.faces):
            if insert:
                raise ObjectError("There are no faces on the object to check for insertion.")
            continue
        if insert:
            label = f"the {name.replace('_', ' ')}" if name else "the object"
            found.extend(object_fit.travel(part, mesh, insert, label))
        # Measuring how deep points sit takes seconds an object, and most objects only
        # touch the part. The two solids say where they overlap in milliseconds, so only
        # points there are measured. A scan that does not close has no such answer.
        other = _solid(mesh) if solid is not None else None
        overlaps = None if other is None else [piece.bounding_box() for piece in (solid ^ other).decompose()]
        if overlaps == []:
            continue
        points, _ = trimesh.sample.sample_surface(mesh, SAMPLES, seed=0)
        points = np.vstack([points, mesh.vertices[:: max(1, len(mesh.vertices) // SAMPLES)]])
        near = np.all((points > low - 1e-6) & (points < high + 1e-6), axis=1)
        if overlaps:
            # The solids are single precision, so a box a hair small must not drop a point.
            boxes = np.asarray(overlaps)
            near &= np.logical_or.reduce(
                [np.all((points > box[:3] - 0.01) & (points < box[3:] + 0.01), axis=1) for box in boxes]
            )
        points = points[near]
        if not len(points):
            continue
        depth = compare.depths(points, part)
        # Inside or out by winding number, never by the nearest face's normal: at an
        # edge sharper than square, like the lip of a slot that holds the object, the
        # nearest face is as often the wrong one and space reads as material.
        deep = depth > CUTS_INTO
        within = np.zeros(len(points), dtype=bool)
        within[deep] = _winding(points[deep], part) > 0.5
        depth = np.where(within, depth, 0.0)
        worst = int(depth.argmax())
        deep = float(depth[worst])
        if deep <= CUTS_INTO:
            continue
        what = f"the {name.replace('_', ' ')}" if name else "the object shown with it"
        severity = checks.FAIL if deep > BLOCKS else checks.WARN
        found.append(
            checks.Finding(
                "object",
                severity,
                f"cuts {deep:.2f}mm into {what} (show_with); grow the pocket or opening there, "
                f"or move the object if it sits in the wrong place",
                value=round(deep, 2),
                where=tuple(round(float(v), 2) for v in points[worst]),
                plain=(
                    f"the part cuts {deep:.1f} mm into {what} here, so it won't go in"
                    if severity == checks.FAIL
                    else f"the part cuts {deep:.1f} mm into {what} here, so it will be a tight fit"
                ),
            )
        )
    return found
