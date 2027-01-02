"""Geometry answers, so nobody writes a probe script to get them.

A finding says what is wrong and by how much. What it cannot say is which piece of
geometry to move, and that is the question an agent actually has to answer before it
can edit the part. With no way to ask, it builds its own measuring tools: in one
recorded session twelve of thirty-eight shell commands were throwaway Python that
imported the part, built it, and printed a face centre. This is that, once, in the
package.

**Everything here is reported in the units the rules use**, and mostly by calling the
same helpers. An inspector that measured overhang from horizontal while the rule
measured it from the build direction would leave the agent reconciling two numbers for
one face, which is worse than not having it.
"""

import functools
from math import asin, degrees

import numpy as np
from build123d import Pos, Vector

from . import checks, features

AXES = {
    (1, 0, 0): "+X",
    (-1, 0, 0): "-X",
    (0, 1, 0): "+Y",
    (0, -1, 0): "-Y",
    (0, 0, 1): "+Z",
    (0, 0, -1): "-Z",
}


def _label(v):
    """`+Z` where a normal is axis-aligned, the components otherwise."""
    parts = (v.X, v.Y, v.Z)
    if all(abs(c - round(c)) < 1e-6 for c in parts):
        key = tuple(int(round(c)) for c in parts)
        if key in AXES:
            return AXES[key]
    return f"({v.X:+.2f}, {v.Y:+.2f}, {v.Z:+.2f})"


def _droop(face, up):
    """Degrees away from the build direction, measured the way the overhang rule does.

    A vertical wall is 0 and a downward-facing ceiling is 90, and the sampling comes
    from `checks` rather than a second copy, so a face this prints at 52 degrees is the
    same face the rule fires on at 52 degrees.
    """
    return max(
        degrees(asin(max(-1.0, min(1.0, -n.dot(up))))) for n in checks._sample_normals(face)
    )


def faces(shape, ctx):
    """(a row for every face, largest first, where the bed is)."""
    up = Vector(*ctx.up).normalized()
    key = ("inspect", shape.wrapped.Orientation(), tuple(up))
    return checks._remembered(shape, key, lambda: _faces(shape, up))


def _pieces(shape):
    """An assembly's placed solids, when they are all there is to it, or None. Everything
    below is worked out for each by itself, because most of them were there last build."""
    if getattr(shape, "_nurb_scene", None) is None:
        return None
    solids = shape.solids()
    faces = checks.kept(shape, "faces", lambda: len(shape.faces()))
    return solids if sum(checks.kept(s, "faces", lambda s=s: len(s.faces())) for s in solids) == faces else None


class _Row(dict):
    """One face. Where it is and which way it looks are worked out when somebody reads them: an assembly has
    thousands of faces, and a report names a dozen."""

    def __init__(self, up, **known):
        super().__init__(known)
        self.up = up

    def __missing__(self, key):
        face = self["face"]
        if key == "center":
            self[key] = face.center()
        elif key in ("normal", "droop"):
            try:
                self["normal"], self["droop"] = face.normal_at(self["center"]), _droop(face, self.up)
            except Exception:  # a face OCCT will not give a normal for still has an area
                self["normal"] = self["droop"] = None
        else:
            raise KeyError(key)
        return self[key]


class _Rows(list):
    """All of a shape's faces, with what every finding is looked up by."""

    @functools.cached_property
    def centers(self):
        return np.array([tuple(row["center"]) for row in self]).reshape(-1, 3)

    @functools.cached_property
    def boxes(self):
        boxes = [checks._box(row["face"]) for row in self]
        return tuple(np.array([tuple(getattr(box, end)) for box in boxes]).reshape(-1, 3) for end in ("min", "max"))


def _faces(shape, up):
    bed, _ = checks._span(shape, up)
    rows = []
    for solid in _pieces(shape) or [shape]:
        faces = solid.faces()
        if solid is shape:
            alone, low = [(checks._area(face), face.geom_type.name.lower()) for face in faces], bed
        else:
            alone = checks.kept(solid, "areas", lambda: [(face.area, face.geom_type.name.lower()) for face in faces])
            low = checks._span(solid, up)[0]
        rows += [
            _Row(
                up,
                face=face,
                area=area,
                # No face of a piece reaches lower than the piece does.
                grounded=low <= bed + 1e-4 and checks._span(face, up)[1] <= bed + 1e-4,
                kind=kind,
            )
            for face, (area, kind) in zip(faces, alone)
        ]
    rows.sort(key=lambda r: -r["area"])
    return _Rows(rows), bed


# A `where` is rounded to two decimals before it is reported, so a point that really is
# a face's centre, or really is on it, can sit that far off.
ON_FACE = 0.05


def _on_face(rows, where):
    """The face row a finding's `where` came from, or None.

    Two ways, in this order, and never a nearest-neighbour search. Six of the seven
    rules set `where` to a face's centre, so matching centres is an exact recovery of
    what the rule was looking at. That has to come first, because **a face's centre is
    not always on the face**: the underside of a plate with a pocket in it is an annulus
    whose centroid sits in the hole, and containment alone silently misses every one of
    them. `min_wall` is the other case, setting `where` to a probe point that is on its
    face but is not the centre, which is what the containment pass is for.

    Stability sets `where` to the solid's centre of mass and matches neither, which is
    correct: nearest-neighbour would answer it with a confident, meaningless face and
    the agent would go and edit that face.
    """
    if not where:
        return None
    point = Vector(*where)
    far = np.linalg.norm(rows.centers - np.array(where, dtype=float), axis=1)
    if len(rows) and far.min() <= ON_FACE:
        return rows[int(np.argmax(far <= ON_FACE))]
    low, high = rows.boxes
    hits = []
    for i in np.flatnonzero(((low <= np.array(where) + ON_FACE) & (high >= np.array(where) - ON_FACE)).all(axis=1)):
        try:
            if rows[i]["face"].distance_to(point) <= ON_FACE:
                hits.append(rows[i])
        except Exception:
            continue
    return max(hits, key=lambda r: r["area"]) if hits else None


def finding_faces(shape, ctx, findings):
    """The face row each finding fired on, in findings order, None where there is none.

    This is `_on_face` run for a whole findings list, and it is what lets anything
    downstream point at a finding instead of quoting its coordinate: the viewer paints
    the row's face, and `inspect --render` stands a camera along its normal.
    """
    from .meshpart import Mesh

    if isinstance(shape, Mesh):
        return [None] * len(findings)  # a mesh has triangles, not faces to point at
    rows, _ = faces(shape, ctx)
    return [_on_face(rows, f.where) for f in findings]


def _face_line(row):
    normal = _label(row["normal"]) if row["normal"] is not None else row["kind"]
    value = row["droop"]
    if value is None:
        droop = "    -"
    else:
        droop = f"{0.0 if abs(value) < 0.05 else value:5.1f}"  # never print -0.0
    c = row["center"]
    note = "  on the bed" if row["grounded"] else ""
    return (
        f"{row['area']:9.1f}mm2  {droop} deg  {normal:>22}"
        f"  at ({c.X:7.2f},{c.Y:7.2f},{c.Z:7.2f}){note}"
    )


def _polish_lines(shape, limit):
    """What polish() kept, and where each edge it could not chamfer sits.

    Polish dropping edges is the pass doing its job, not a finding: the doctrine asks
    for as many chamfers as will land. But "kept 23 of 26" is the first thing to read
    when an edge looks sharp, and without it the only way to learn which ones is to
    bisect the set by hand, which is the work polish exists to save.
    """
    from .polish import sharp_edges

    report = sharp_edges(shape)
    if report is None:
        return []
    asked, kept, placed = report
    sharp = asked - kept
    if not sharp:
        return [f"  polish  kept all {asked} edges", ""]
    lines = [
        f"  polish  kept {kept} of {asked} edges, {sharp} left sharp because the"
        f" chamfer would not land beside its neighbors. Midpoints:"
    ]
    for edge in sorted(placed, key=lambda e: -e.length)[:limit]:
        c = edge.position_at(0.5)
        lines.append(f"      {edge.length:8.2f}mm  at ({c.X:7.2f},{c.Y:7.2f},{c.Z:7.2f})")
    if len(placed) > limit:
        lines.append(f"      and {len(placed) - limit} more")
    unplaced = sharp - len(placed)
    if unplaced:
        lines.append(
            f"      {unplaced} more are not on the finished part where polish saw them,"
            f" because the part moved or cut them afterwards, so they are not placed"
        )
    return lines + [""]


# Finding holes tests points against the whole solid, which takes seconds on a vent.
MAX_ROUND = 24


def _hole_lines(shape, rows):
    """Each round hole's width and center, which no face line gives: the center of a
    hole's wall is a point on the wall. Three decimals, because a drawing can ask for 0.05."""
    if _pieces(shape) or not 0 < sum(r["kind"] == "cylinder" for r in rows) <= MAX_ROUND:
        return []
    found = features.holes(shape)
    if not found:
        return []
    lines = [f"  round holes and slot ends  {len(found)}, measured on this shape. The center is a point on the hole's axis"]
    for *axis, radius, x, y, z, _, _ in found:
        x, y, z = (round(v, 3) + 0.0 for v in (x, y, z))
        lines.append(f"      {2 * radius:.3f}mm across  along {_label(Vector(*axis))}  center ({x:.3f}, {y:.3f}, {z:.3f})")
    return lines + [""]


def _concave(shape):
    """(length, middle) of every concave edge."""
    pieces = _pieces(shape)
    if pieces is None:
        return [(edge.length, edge.center()) for edge in checks.concave_edges(shape)]
    out = []
    for solid in pieces:
        def alone(solid=solid):
            still = solid.moved(solid.location.inverse())
            return [(edge.length, edge.center()) for edge in checks.concave_edges(still)]

        out += [(length, (solid.location * Pos(*middle)).position) for length, middle in checks.kept(solid, "concave", alone)]
    return out


def report(name, shape, ctx, findings, limit=12):
    from . import builder, meshpart

    if isinstance(shape, meshpart.Mesh):
        return meshpart.report(name, shape, ctx, findings)
    rows, bed = faces(shape, ctx)
    box = checks._box(shape) if getattr(shape, "_nurb_scene", None) is None else builder.own_box(shape)
    concave = _concave(shape)
    up = Vector(*ctx.up).normalized()

    lines = [
        f"  {name}  {box.size.X:.2f} x {box.size.Y:.2f} x {box.size.Z:.2f} mm"
        f"  {shape.volume:.1f}mm3"
        f"  {len(shape.solids())} solid, {len(rows)} faces, {len(shape.edges())} edges",
        f"  building {_label(up)}, bed plane at {bed:.2f}, "
        f"{sum(1 for r in rows if r['grounded'])} face(s) on it",
        "",
    ]

    from .orient import finished

    cleaned = finished(shape)
    if cleaned is not shape:
        size = cleaned.bounding_box().size
        lines.insert(1, f"  after removing fins and pads  {size.X:.2f} x {size.Y:.2f} x {size.Z:.2f} mm")

    # Findings first, and each one resolved to the face it fired on. This is the whole
    # point: "52deg over 210mm2" plus a coordinate is a lookup the agent was doing by
    # hand, and the answer is already sitting in the rows above.
    if findings:
        lines.append(f"  findings  {len(findings)}")
        for finding in findings:
            lines.append(f"      {finding}")
            row = _on_face(rows, finding.where)
            if row is not None:
                lines.append(f"          {_face_line(row)}")
        lines.append("")
    else:
        lines += ["  findings  none", ""]

    lines += _polish_lines(shape, limit)

    shown = rows[:limit]
    lines.append(
        f"  faces  showing {len(shown)} of {len(rows)}, largest first. droop is degrees"
    )
    lines.append(
        f"      from the build direction, as the overhang rule measures it: 0 is a wall,"
        f" +90 a ceiling,"
    )
    lines.append(
        f"      negative faces up. Past {ctx.overhang_limit:.0f} is a finding unless it is"
        f" on the bed or a short bridge."
    )
    for row in shown:
        lines.append(f"      {_face_line(row)}")
    kinds = {}
    for row in rows:
        kinds[row["kind"]] = kinds.get(row["kind"], 0) + 1
    lines.append("      " + ", ".join(f"{n} {k}" for k, n in sorted(kinds.items())))
    lines.append("")

    lines += _hole_lines(shape, rows)

    lines.append(f"  concave edges  {len(concave)}, where polish is forbidden")
    for length, c in sorted(concave, key=lambda row: -row[0])[:limit]:
        lines.append(
            f"      {length:8.2f}mm  at ({c.X:7.2f},{c.Y:7.2f},{c.Z:7.2f})"
        )
    if len(concave) > limit:
        lines.append(f"      and {len(concave) - limit} more")
    return lines
