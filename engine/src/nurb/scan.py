"""What a mesh measured, so a part can be modelled against something that exists.

A photo names a shape but carries no millimetres. A mesh carries them, and two kinds
arrive: a ten-second phone scan (Scaniverse, Polycam, and their kind), and a file
downloaded off a model site. This module reads either the same way, because they are
the same question at this stage: overall size in mm with the file's units made
explicit, and a cross-section sliced into a polyline short enough to sketch against.

Where they differ is what the numbers are worth, and that is not visible in the
geometry. A phone scan is reference geometry and its fits stay provisional until a
coupon proves them; a download is exact to the micron. Nothing in the mesh says which
one it is, so this module never guesses. The 3DBenchy, a designed model, scores like a
capture on every statistic worth computing. Provenance is something the user said and
the agent knows, so the judgement lives in the skill, and this reports facts.

The units question is the dangerous one. Scan apps export metres and slicers export
millimetres, and a mesh 0.3 units across does not say which it is. Guessing wrong is a
part a thousand times off that still builds, so the guess is stated in the report and
overridable rather than silent.
"""

import math
import pathlib
import re
from collections import defaultdict

import numpy as np

from . import stepfile, threemf

PHONE_HEADER = "nurb scan units=mm"
UNITS = {"mm": 1.0, "cm": 10.0, "m": 1000.0, "in": 25.4}
LONG = {"mm": "millimetres", "cm": "centimetres", "m": "metres", "in": "inches"}
DECLARED = {
    "mm": "mm",
    "millimeter": "mm",
    "millimeters": "mm",
    "cm": "cm",
    "centimeter": "cm",
    "centimeters": "cm",
    "m": "m",
    "meter": "m",
    "meters": "m",
    "in": "in",
    "inch": "in",
    "inches": "in",
}

# Under this many file units across, a mesh is read as metres: nothing a phone can
# scan is under a centimetre, and metres are what the scan apps export.
METRES_BELOW = 10.0

# The render command's grammar for a cut, reused so an agent learns it once:
# an axis, optionally with a fraction of the span or an absolute millimetre.
CUT = re.compile(r"^[xyz](:-?\d*\.?\d+(mm)?)?$")

# Plane intersection on a scan yields confetti along with the profile: pinholes and
# fold-overs each shed a chain a few segments long. Anything shorter than this
# fraction of the longest chain is reported as a count instead of listed.
FRAGMENT = 0.02


def load(path, units=None):
    """The mesh scaled to millimetres, its input unit, and that unit's source."""
    import trimesh

    path = pathlib.Path(path)
    if not path.is_file():
        raise ValueError(f"no file at {path}")
    if path.suffix.lower() in STEP:
        return _load_step(path)
    try:
        if path.suffix.lower() == ".3mf":
            # trimesh reads 3MF only with networkx installed, so this reads it itself.
            # A 3MF always declares its unit, and the reader has applied it.
            objects = threemf.items(path)
            mesh = trimesh.util.concatenate([m for _, m in objects])
            mesh.units = "mm"
            mesh.metadata["objects"] = objects
        else:
            try:
                mesh = trimesh.load(str(path), force="mesh")
            except Exception:
                mesh = None
            # A PLY or GLB that reads well and has no triangles is a point cloud, below. An STL can't be one.
            if mesh is None or not path.stat().st_size or path.suffix.lower() == ".stl" and not len(getattr(mesh, "faces", ())):
                # What the reader itself says is about bytes, like "chunk was not expected length!".
                raise ValueError(f"{path.name} can't be read. It may be damaged or only partly downloaded. Download or export it again and attach the new file")
    except ValueError:
        raise
    except Exception as exc:
        raise ValueError(f"{path.name}: {exc}") from exc
    if not hasattr(mesh, "faces") or len(mesh.faces) == 0:
        # The likeliest way here is a gaussian-splat export, which is what some scan
        # apps offer first and which carries points with no surfaces between them.
        raise ValueError(
            f"{path.name} has no triangles to measure, only points. If this came "
            f"from a scan app, export a mesh format (OBJ, STL or GLB) instead. If "
            f"the app only offers splat or point-cloud formats, the scan itself "
            f"was captured as a splat, and the object needs a quick rescan in the "
            f"app's mesh mode"
        )
    # GLB/glTF defines metres and trimesh carries that declaration in `units`.
    # Prefer any declaration over a size guess: an area scan can legitimately be
    # more than ten metres across, where the heuristic would be wrong by 1,000x.
    declared = DECLARED.get(str(mesh.units).lower()) if mesh.units else None
    # The phone always writes mm, including for objects smaller than the metre heuristic.
    if path.suffix.lower() == ".stl" and mesh.metadata.get("header") == PHONE_HEADER:
        declared = "mm"
    if units:
        unit, source = units, "argument"
    elif declared:
        unit, source = declared, "file"
    else:
        unit = "m" if float(mesh.extents.max()) < METRES_BELOW else "mm"
        source = "guess"
    if UNITS[unit] != 1.0:
        mesh.apply_scale(UNITS[unit])
    # Textured GLBs commonly split a physical vertex at normal and UV seams. The
    # geometry is still closed, but the split topology makes `is_watertight` lie.
    # Welding by position changes no measurement and gives topology its true shape.
    mesh.merge_vertices(merge_tex=True, merge_norm=True)
    return mesh, unit, source


STEP = stepfile.SUFFIXES


def _load_step(path):
    """A STEP model as triangles in mm, with its exact solids in `metadata["brep"]`.

    A board or a fan downloaded from its maker is exact, so the triangles are only for
    drawing and the checks; whatever reads a size or a hole reads the solids.
    """
    from build123d import Compound

    from . import builder

    bodies, loose = stepfile.read(path)
    # Only the solids, gathered fresh: a reader's assembly keeps names and colours the
    # STEP writer will not take back, and loose surfaces would read as walls with no inside.
    brep = Compound([solid for _, solid, _ in bodies])
    # Coarse around curves: these triangles are only drawn see-through and checked
    # against, and a board's hundreds of tiny holes at the default take a minute.
    mesh = builder.to_mesh(brep, 0.1, angular=0.5)
    mesh.units = "mm"
    mesh.metadata["brep"] = brep
    mesh.metadata["bodies"], mesh.metadata["loose"] = bodies, loose
    # The tessellation splits every corner where two faces meet; welded, the solid is
    # closed again, which the cut check's inside-or-out test depends on.
    mesh.merge_vertices(merge_tex=True, merge_norm=True, digits_vertex=4)
    # The reader converts the file's own unit to mm, so the unit is the file's.
    return mesh, "mm", "file"


def report(path, mesh, unit, source):
    path = pathlib.Path(path)
    # .4g, not .1f: a mis-unit mesh read as mm can be 0.04mm across, and a size
    # line that rounds that to 0.0 states a falsehood right where units go wrong.
    size = " x ".join(f"{v:.4g}" for v in mesh.extents)
    surface = "watertight" if mesh.is_watertight else "open surface"
    lines = [f"  {path.name}  {len(mesh.faces):,} triangles, {surface}, {size} mm"]
    if source == "guess":
        span = float(mesh.extents.max()) / UNITS[unit]
        # No longer says "which is what phone scan apps export": that is why the
        # threshold exists, but stating it as the file's origin reads as a verdict on
        # provenance, and a downloaded part is exact however this line is worded.
        lines.append(
            f"      read as {LONG[unit]}: the file spans {span:.3g} units, and only a "
            f"mesh under {METRES_BELOW:.0f} units across is read as metres. "
            f"Wrong? --units says so"
        )
    elif source == "file":
        lines.append(f"      read as {LONG[unit]} (declared by the file format)")
    else:
        lines.append(f"      read as {LONG[unit]} (--units)")
    lines.append(f"      {_solid_line(path, mesh, unit, source)}")
    return lines


def _solid_line(path, mesh, unit, source):
    """Whether this mesh can be a part's solid, answered before the agent tries it.

    The one question a mesh report has to settle, because the alternative is an agent
    guessing at `import_stl` and finding out through a refusal. Flat faces are counted
    only in the case that can import, where they are what the part would be made of;
    counting them on a 226,000-triangle download would take a third of a second to
    report a number nobody can act on.

    The call it prints carries `units` whenever this report only got the size right
    because someone passed it, because the same file imported without that argument is
    a part off by a factor of ten or a thousand that still builds.
    """
    from . import mesh as mesh_module

    fixed = mesh_module.mended(mesh)
    problem = mesh_module.refusal(path.suffix, fixed)
    if problem:
        return (
            f"no solid from this one: it is {problem}. "
            f"Rebuild it from these measurements"
        )
    solid, problem = mesh_module.conversion(path, None if fixed is mesh else fixed)
    if problem:
        return (
            f"no solid from this one: it is {problem}. "
            f"Rebuild it from these measurements"
        )
    argument = f", units={unit!r}" if source == "argument" else ""
    call = f"import_stl({str(path)!r}{argument})"
    flats = len(solid.faces())
    return (
        f"{call} returns this as a solid: {flats} flat "
        f"{'face' if flats == 1 else 'faces'}. Any curve in it comes back as facets"
    )


def section(mesh, spec, tolerance=0.2):
    """A cross-section as polylines an agent can sketch against, longest first.

    Returns axis and position of the cut, the names of the two in-plane axes the
    points are reported in, the profiles as (points, closed, length) dicts, and how
    many sub-fragment chains were dropped at what floor.
    """
    import trimesh

    if not CUT.match(spec or ""):
        raise ValueError(
            f"section {spec!r} is not AXIS[:POS]. z cuts mid-mesh, z:0.7 at a "
            f"fraction of the span, z:40mm at that coordinate in the scan's own frame"
        )
    axis = "xyz".index(spec[0])
    lo, hi = float(mesh.bounds[0][axis]), float(mesh.bounds[1][axis])
    pos = (lo + hi) / 2
    if ":" in spec:
        raw = spec.split(":", 1)[1]
        pos = float(raw[:-2]) if raw.endswith("mm") else lo + float(raw) * (hi - lo)
    normal, origin = np.zeros(3), np.zeros(3)
    normal[axis], origin[axis] = 1.0, pos
    segments = trimesh.intersections.mesh_plane(
        mesh, plane_normal=normal, plane_origin=origin
    )
    keep = [i for i in range(3) if i != axis]
    chains = _chains(np.asarray(segments)[:, :, keep]) if len(segments) else []
    chains.sort(key=_length, reverse=True)
    floor = _length(chains[0]) * FRAGMENT if chains else 0.0
    profiles, skipped = [], 0
    for chain in chains:
        if _length(chain) < floor:
            skipped += 1
            continue
        closed = len(chain) > 3 and _key(chain[0]) == _key(chain[-1])
        profiles.append(
            {
                "points": _simplify(chain, tolerance),
                "raw": len(chain),
                "closed": closed,
                "length": _length(chain),
            }
        )
    return {
        "axis": spec[0],
        "pos": pos,
        "plane": tuple("xyz"[i] for i in keep),
        "profiles": profiles,
        "skipped": skipped,
        "floor": floor,
        "tolerance": tolerance,
    }


# How many points of one profile get printed. A slice of a noisy scan can survive
# simplification hundreds of points long, and a wall of coordinates stops being
# something to sketch against.
LISTED = 120


def section_report(cut):
    u, v = cut["plane"]
    lines = [
        f"  section {cut['axis']} = {cut['pos']:.2f}mm  points are ({u}, {v}) in mm"
    ]
    if not cut["profiles"]:
        lines.append("      the plane misses the mesh")
        return lines
    for prof in cut["profiles"]:
        shape = "closed loop" if prof["closed"] else "open"
        points = prof["points"]
        lines.append(
            f"      {shape}, {prof['length']:.1f}mm, {prof['raw']} points -> "
            f"{len(points)} at {cut['tolerance']}mm tolerance"
        )
        for p in points[:LISTED]:
            lines.append(f"          ({p[0]:8.2f}, {p[1]:8.2f})")
        if len(points) > LISTED:
            lines.append(
                f"          and {len(points) - LISTED} more. Raise --tolerance to thin it"
            )
    if cut["skipped"]:
        lines.append(
            f"      {cut['skipped']} fragment(s) under {cut['floor']:.1f}mm skipped"
        )
    return lines


def _key(p):
    """An endpoint on a 0.001mm grid, so segments that meet actually match."""
    return (round(float(p[0]), 3), round(float(p[1]), 3))


def _length(points):
    return float(np.linalg.norm(np.diff(points, axis=0), axis=1).sum())


def _chains(segments):
    """Raw plane-intersection segments joined end to end into polylines.

    trimesh chains sections itself, but only through networkx, and a dependency is
    not worth what forty lines cover. A junction where three segments meet takes
    whichever continuation comes first, which is fine at scan fidelity.
    """
    at = defaultdict(list)
    for i, seg in enumerate(segments):
        at[_key(seg[0])].append(i)
        at[_key(seg[1])].append(i)
    used, chains = set(), []
    for start in range(len(segments)):
        if start in used:
            continue
        used.add(start)
        chain = [segments[start][0], segments[start][1]]
        for forward in (True, False):
            while True:
                tip = chain[-1] if forward else chain[0]
                free = [i for i in at[_key(tip)] if i not in used]
                if not free:
                    break
                i = free[0]
                used.add(i)
                a, b = segments[i]
                grown = b if _key(a) == _key(tip) else a
                chain.append(grown) if forward else chain.insert(0, grown)
        chains.append(np.asarray(chain))
    return chains


def _simplify(points, tolerance):
    """Douglas-Peucker, keeping every point that moves the line more than the tolerance."""
    if len(points) < 3:
        return points
    keep = np.zeros(len(points), dtype=bool)
    keep[0] = keep[-1] = True
    stack = [(0, len(points) - 1)]
    while stack:
        a, b = stack.pop()
        if b - a < 2:
            continue
        seg = points[b] - points[a]
        rel = points[a + 1 : b] - points[a]
        span = float(np.hypot(*seg))
        if span == 0:  # a closed loop's ends coincide; distance from the point instead
            d = np.linalg.norm(rel, axis=1)
        else:
            d = np.abs(rel[:, 0] * seg[1] - rel[:, 1] * seg[0]) / span
        worst = int(d.argmax())
        if d[worst] > tolerance:
            i = a + 1 + worst
            keep[i] = True
            stack += [(a, i), (i, b)]
    return points[keep]


# What a picture of an attached mesh draws at most. The rasterizer costs a few
# microseconds a triangle across the four views, and a download off a model site can
# carry a million of them: seconds on every build of a mesh part, for a picture that
# looks the same thinned. The measurements are always taken on the full mesh.
PICTURED = 30_000


def describe(path, kept=None):
    """A mesh someone attached to a chat, as (what it measures, a four-view PNG).

    This is how an agent sees a file it cannot open: the picture shows the shape, the
    words carry the millimetres the picture cannot. `kept` is where the project stored
    the file, when it did, and only then does the text say how a part opens it: an
    agent told to load a file that is not there writes a part that cannot build.
    """
    from . import raster

    path = pathlib.Path(path)
    mesh, unit, source = load(path)
    read = {
        "file": f"in {LONG[unit]}, as the file declares",
        "guess": f"read as {LONG[unit]}, a guess from its size because the file names no unit",
    }[source]
    surface = "watertight" if mesh.is_watertight else "an open surface"
    objects = mesh.metadata.get("objects", [])
    if len(objects) > 1:
        # A slicer file spreads its objects over plates, so the span of all of them is
        # a number about the plates, and a picture of it is mostly empty bed.
        shown = objects[:LISTED_OBJECTS]
        lines = [
            f'Attached mesh "{path.name}": {len(objects)} objects, {len(mesh.faces):,} '
            f"triangles, {surface}, {read}. Sizes are x by y by z:"
        ]
        lines += [f"  {i}. {name}: {_size(m)} mm" for i, (name, m) in enumerate(shown, 1)]
        if len(objects) > len(shown):
            lines.append(f"  and {len(objects) - len(shown)} more, not pictured")
        lines.append("The picture lays them out in rows in the order listed, left to right from the front.")
        pictured = _laid_out([m for _, m in shown])
    else:
        what = "STEP model" if mesh.metadata.get("brep") is not None else "mesh"
        lines = [
            f'Attached {what} "{path.name}": {_size(mesh)} mm (x by y by z, {read}). '
            f"{len(mesh.faces):,} triangles, {surface}."
        ]
        pictured = mesh
    # Rounded to a hundredth, because an exporter's -1.4e-06 is a zero to a person.
    low, high = (np.round(corner, 2) + 0.0 for corner in mesh.bounds)
    lines.append(
        f"It sits at x {low[0]:g} to {high[0]:g}, y {low[1]:g} to {high[1]:g}, "
        f"z {low[2]:g} to {high[2]:g} mm."
    )
    lines.append(
        "The picture shows it from four sides: ISO from the front-left corner above, BACK "
        "from the back-right corner above, TOP straight down, UNDER from below."
    )
    exact = mesh.metadata.get("brep") is not None
    if exact:
        lines += _bodies_said(mesh)
    if kept and exact:
        lines += _exact_said(kept, len(mesh.metadata["bodies"]))
    elif kept:
        opened = f'load_mesh("{kept}", object=1)' if len(objects) > 1 else f'load_mesh("{kept}")'
        lines.append(
            f"Kept with this project as {kept}. To change it as it is (cut away, join to "
            f"another mesh or solid, move, scale), a part starts from {opened}"
            + (", naming one object by its number or name" if len(objects) > 1 else "")
            + ", which keeps it as a mesh at any size; read_guide(topic=\"meshes\") has the rules."
        )
        lines += _mended_said(kept, objects[:LISTED_OBJECTS] if len(objects) > 1 else [(None, mesh)])
        if path.suffix.lower() == ".stl" and mesh.metadata.get("header") != PHONE_HEADER:
            lines.append(
                "For a downloaded plate, offer editable sizes and hole spacing. To edit the plate itself, "
                "call recover_part with the kept mesh before modeling. Confirm unitless STL units first. "
                "Use the returned source with write_part_source, or explain the reason and keep the original mesh."
            )
        if path.suffix.lower() in (".stl", ".obj", ".ply", ".glb"):
            lines.append(
                "For a replacement of a scanned rectangular plate with one off-center round hole, "
                "call recover_part with scan=true on the kept mesh. Never pass guessed units. "
                "Read the meshes guide for the measurement and fit steps. Keep the capture private."
            )
    else:
        lines.append(
            "A mesh is only triangles, and this one is not stored with any project, so "
            "to change it, model it as a part from these measurements."
        )
    picture = raster.composite(_thinned(pictured, PICTURED).export(file_type="glb"))
    return "\n".join(lines), picture


def _mended_said(kept, objects):
    """What nurb fixes as `load_mesh` opens the file, or what it won't without a yes."""
    from . import mend

    lines = []
    for name, mesh in objects:
        which = f"{name}: " if name else ""
        try:
            _, said = mend.mended(mend.welded(mesh))
            if said:
                lines.append(f'{which}it had small faults, and nurb\'s copy has them fixed. Tell the person in one sentence: "{said}" Their own file stays as it is.')
        except mend.Broken as broken:
            lines.append(f"{which}only for a part that starts from this mesh, and not for one made to fit it: {mend.refused(pathlib.PurePath(kept), broken)}")
    return lines


def _bodies_said(mesh):
    """How many solids a STEP file holds, by the number and the name `import_step` picks one by."""
    bodies, loose = mesh.metadata["bodies"], mesh.metadata["loose"]
    lines = []
    if len(bodies) > 1:
        lines.append(f"It holds {len(bodies)} separate bodies. Sizes are x by y by z:")
        for i, (name, solid, _) in enumerate(bodies[: stepfile.NAMED], 1):
            size = solid.bounding_box().size
            lines.append(f"  {i}. {name or 'unnamed'}: {size.X:.4g} x {size.Y:.4g} x {size.Z:.4g} mm")
        if len(bodies) > stepfile.NAMED:
            lines.append(f"  and {len(bodies) - stepfile.NAMED} more")
    if colors := list(dict.fromkeys(color for _, _, color in bodies if color)):
        many = ", ".join(colors[: stepfile.NAMED]) + (", ..." if len(colors) > stepfile.NAMED else "")
        lines.append(f"Its own {'color is' if len(colors) == 1 else 'colors are'} {many}. import_step shows them, so never repeat them with add_color.")
    if loose:
        lines.append(f"{loose} loose {'surface' if loose == 1 else 'surfaces'} in the file belong to no solid and are left out. Tell the person.")
    return lines


def _exact_said(kept, bodies):
    """What a kept STEP file is for. Said here and not only in a guide, because "recreate this" sounds like an order to draw."""
    opened = f'import_step("{kept}")'
    lines = [
        f"Kept with this project as {kept}. The file is the design: to recreate, copy, import or change it, a part starts from "
        f"{opened}, the exact shape in its own place. Never draw it again from measurements, pictures or load_mesh. "
        "Holes, cuts, fillets, chamfers and STEP export work on it like on any solid."
    ]
    lines.append(
        "When the person says nothing with it, or only that it is their part or design, that is the request: make it from the file now, unchanged, "
        "and build it, before you ask anything. Then say what it is and that they can ask for a change. In a chat that already has a part, ask what the file is for instead."
    )
    if bodies > 1:
        lines.append(
            f'To make it, call import_step_file with mesh="{kept}". It makes a part for each body, with the file\'s names, and an assembly that '
            "places them. Bodies that are exact copies become one part used several times. Never write those parts yourself. For a change, edit the "
            f"parts it made. For one body inside another design, use {opened[:-1]}, body=1), by number or by name."
        )
    lines.append(
        "A STEP file holds the finished shape and not how it was drawn, so it brings no sizes to change. Say that plainly. "
        "For a simple flat plate, offer a version with sizes to change next to the exact shape. When the person wants one, call "
        "recover_part, which makes it and checks it against the file. When it refuses, keep the exact shape, say why, and offer to draw a new version that will differ."
    )
    return lines


def _size(mesh):
    return " x ".join(f"{v:.4g}" for v in mesh.extents)


def _laid_out(meshes):
    """Copies set down in a grid on z = 0, a gap apart, first at the front left."""
    import trimesh

    columns = math.ceil(math.sqrt(len(meshes)))
    gap = 0.15 * max(float(m.extents[:2].max()) for m in meshes)
    placed, y = [], 0.0
    for row in range(0, len(meshes), columns):
        x, depth = 0.0, 0.0
        for m in meshes[row : row + columns]:
            moved = m.copy()
            moved.apply_translation([x - m.bounds[0][0], y - m.bounds[0][1], -m.bounds[0][2]])
            placed.append(moved)
            x += float(m.extents[0]) + gap
            depth = max(depth, float(m.extents[1]))
        y += depth + gap
    return trimesh.util.concatenate(placed)


LISTED_OBJECTS = 20


def _thinned(mesh, limit):
    """The mesh with vertices merged on a grid until it has at most `limit` triangles.

    Vertex clustering: crude next to quadric decimation, but it is numpy alone and
    plenty for a picture a few hundred pixels across.
    """
    from . import raster

    cell = float(mesh.extents.max()) / 512
    while len(mesh.faces) > limit:
        mesh = raster._coarsened(mesh, cell)
        cell *= 2
    return mesh
