"""A logo or a drawing on a part: artwork a person brings, as a flat outline.

"Put my logo on this" and "make a cookie cutter from this drawing" both start from a
picture someone already has. An SVG already is outlines, so it is read as they are; a
black-and-white PNG or JPG is traced, at about a thousand pixels across, with the
marching squares `objects` already uses for a scan's outline. Neither needs anything
this project does not already carry.

Artwork comes into a project once, through `keep`, as `artwork/<name>.svg` or
`artwork/<name>.png`, and a part reads it by name. `artwork("logo", size=40)` is the
outline as a face, to extrude or cut like any sketch; `add_artwork(body, "logo")` puts
it on a face of the part the way `add_text` puts words there, raised, engraved or
flush, in its own color, judged by the same `text` check.

What counts as the drawing: in an SVG, every filled shape and stroked line that is not
white, painted in order, so a white shape drawn on top cuts a hole the way it looks.
In a picture, whatever is darker than the background, or opaque when the background is
see-through. White-on-black works too: the border says which is the background.
"""

import collections
import functools
import io
import pathlib
import re
from dataclasses import dataclass
from typing import Annotated

import numpy as np

from . import objects
from .platform_support import portable_component

FOLDER = "artwork"
KINDS = {".svg": "svg", ".png": "png", ".jpg": "png", ".jpeg": "png"}

# A picture is traced with this many pixels on its longer side: finer than a nozzle
# draws on any logo a person prints, and a few hundred points per outline.
TRACE = 1000
# How far a traced outline may stray to drop a point, in pixels.
TOLERANCE = 0.4
# How far any outline may stray to drop a point, as a share of the artwork's longer
# side: 0.05mm on a 50mm logo, finer than a nozzle draws.
SMOOTH = 0.001
# Specks smaller than this share of the picture's area are dust, not drawing.
SPECK = 2e-5
# The thinnest line is measured on a picture this many pixels across: a step is a
# sixteenth of a percent of the artwork, 0.03mm on a 50mm logo.
MEASURE = 800
# A line is too thin at the width where this much of the drawing would be lost.
LOST = 0.02
# A curve is taken as straight lines this long, as a share of its outline's size.
STEP = 0.004
# Shapes lighter than this, 0 black to 1 white, are the paper.
PAPER = 0.9


# A parameter that names a piece of the project's artwork: `logo: Artwork = "logo"`. The
# panel shows it as the drawing itself, with the others to pick from and a way to add one.
ARTWORK_TAG = "nurb artwork"
Artwork = Annotated[str, ARTWORK_TAG]


def names_read(text):
    """The artwork a part's source reads by name: in a call, or as an `Artwork` default."""
    return set(re.findall(r"""artwork\([^"']*?["']([a-z][a-z0-9_]*)["']""", text or "")) | set(
        re.findall(r"""Artwork\s*=\s*["']([a-z][a-z0-9_]*)["']""", text or "")
    )


class ArtworkError(LookupError):
    """Artwork that is missing, or a file that has no drawing in it."""


def kind_of(filename):
    kind = KINDS.get(pathlib.PurePath(str(filename)).suffix.lower())
    if kind is None:
        raise ArtworkError(f"artwork is an SVG, PNG or JPG, not {pathlib.PurePath(str(filename)).name}")
    return kind


@dataclass
class Drawing:
    """Artwork as outlines: closed loops in units where its longer side is 1, centred."""

    loops: list
    holes: list
    thin: float

    @property
    def aspect(self):
        points = np.vstack(self.loops)
        width, height = np.ptp(points, axis=0)
        return float(width), float(height)


# --- reading ------------------------------------------------------------------


def _loops_of_svg(data):
    """An SVG's ink as (outer loop, hole loops) pairs, in its own units, y up."""
    from build123d import Face, Wire
    from ocpsvg import import_svg_document

    def meta(element, parents):
        def ink(color):
            if color is None or color.value is None or (color.alpha or 0) < 128:
                return None
            light = (0.299 * color.red + 0.587 * color.green + 0.114 * color.blue) / 255
            return light < PAPER

        width = getattr(element, "implicit_stroke_width", None) or getattr(element, "stroke_width", 0) or 0
        return ink(element.fill), ink(element.stroke), float(width)

    try:
        text = data.decode("utf-8") if isinstance(data, bytes) else data
        found = import_svg_document(io.StringIO(text), flip_y=True, metadata=meta)
    except Exception as exc:
        raise ArtworkError(f"this SVG does not open: {exc}") from None
    # Painted in order, each shape's fill and then its outline, as SVG draws them. In flat polygons, because the kernel can't
    # offset a line that turns back on itself, or a ring narrower than its own line.
    drawn = _area([])
    for shape, (fill, stroke, width) in found:
        if shape.ShapeType().name == "TopAbs_FACE":
            face = Face(shape)
            wires = [face.outer_wire(), *face.inner_wires()]
            area = _area([])
            for wire in wires:
                one = _area([_sampled(wire)])
                area = (area + one) - (area ^ one)  # a hole, or a shape beside an outline that has shrunk to nothing
            drawn = _paint(drawn, area, fill)
        else:
            wires = [Wire(shape)]
        if stroke is not None and width > 0:
            for wire in wires:
                drawn = _paint(drawn, _stroked(wire, width), stroke)
    loops = [loop for loop in drawn.to_polygons() if len(loop) > 2]
    if not loops:
        raise ArtworkError("this SVG has no filled shapes or lines in a dark color, so there is nothing to draw")
    return _nested(loops)


def _area(loops):
    """What is inside these loops, whichever way round they go and wherever they cross themselves."""
    from manifold3d import CrossSection, FillRule

    return CrossSection([np.asarray(loop, dtype=float) for loop in loops], FillRule.NonZero)


def _paint(drawn, area, ink):
    return drawn if ink is None else drawn + area if ink else drawn - area


def _stroked(wire, width):
    """The area a line of this width covers: round at its corners, and cut off straight where it ends."""
    from manifold3d import CrossSection, FillRule, OpType

    dot, pieces = CrossSection.circle(width / 2, 32), []
    size = max(*wire.bounding_box().size, 1e-9)
    # Edge by edge, so it doesn't matter which way round each of them goes.
    runs = [np.asarray(_along(edge, size)) for edge in wire.edges()]
    for run in runs:
        step = np.diff(run, axis=0)
        side = np.column_stack([-step[:, 1], step[:, 0]]) * (width / 2 / np.maximum(np.linalg.norm(step, axis=1, keepdims=True), 1e-12))
        pieces += [CrossSection([np.array([p - n, q - n, q + n, p + n])], FillRule.NonZero) for p, q, n in zip(run, run[1:], side)]
        pieces += [dot.translate(tuple(point)) for point in run[1:-1]]
    # Where a line goes on, two of them end.
    ends = collections.Counter(tuple(np.round(point / size, 6) + 0.0) for run in runs for point in (run[0], run[-1]))
    pieces += [dot.translate((x * size, y * size)) for (x, y), many in ends.items() if many > 1]
    return CrossSection.batch_boolean(pieces, OpType.Add)


def _along(edge, size):
    """Points on an edge from end to end: only its ends when it is straight, and else every so often. `size` is how large the whole of it is."""
    from build123d import GeomType

    count = 2 if edge.geom_type == GeomType.LINE else max(4, int(edge.length / (size * STEP)) + 1)
    return [(p.X, p.Y) for p in (edge.position_at(i / (count - 1)) for i in range(count))]


def _sampled(wire):
    """A closed wire's points: straight edges by their ends, curves every so often along them."""
    size = max(*wire.bounding_box().size, 1e-9)
    return np.asarray([point for edge in wire.order_edges() for point in _along(edge, size)[:-1]], dtype=float)


def _loops_of_picture(data):
    """A picture's ink traced as (outer loop, hole loops) pairs, in pixels, y up."""
    from PIL import Image, ImageOps
    from scipy import ndimage

    from . import scan

    try:
        image = ImageOps.exif_transpose(Image.open(io.BytesIO(data)))
        image.load()
    except Exception:
        raise ArtworkError("this picture does not open") from None
    scale = TRACE / max(image.size)
    image = image.convert("RGBA").resize(
        (max(1, round(image.width * scale)), max(1, round(image.height * scale))), Image.Resampling.LANCZOS
    )
    rgba = np.asarray(image, dtype=float) / 255
    alpha = rgba[..., 3]
    if alpha.min() < 0.5:
        # See-through background: the drawing is whatever is there.
        ink = alpha
    else:
        ink = 1 - (0.299 * rgba[..., 0] + 0.587 * rgba[..., 1] + 0.114 * rgba[..., 2])
        border = np.concatenate([ink[0], ink[-1], ink[:, 0], ink[:, -1]])
        if (border > 0.5).mean() > 0.5:
            ink = 1 - ink
    ink = ndimage.gaussian_filter(ink, 0.7)
    field = np.pad(ink, 2, constant_values=0.0)
    segments = objects._contour(-field, -0.5)
    loops = []
    for chain in scan._chains(segments):
        if len(chain) < 4 or scan._key(chain[0]) != scan._key(chain[-1]):
            continue
        points = scan._simplify(np.asarray(chain, dtype=float), TOLERANCE)[:-1]
        if len(points) < 3 or objects._area(points) < SPECK * field.size:
            continue
        loops.append(np.column_stack([points[:, 0], -points[:, 1]]))
    if not loops:
        raise ArtworkError("this picture has no drawing in it: it needs dark shapes on a light background, or the other way round")
    return _nested(loops)


def _inside(point, loop):
    """Whether `point` is inside the closed `loop`, by counting crossings."""
    x, y = point
    xs, ys = loop[:, 0], loop[:, 1]
    xn, yn = np.roll(xs, -1), np.roll(ys, -1)
    crosses = (ys > y) != (yn > y)
    with np.errstate(divide="ignore", invalid="ignore"):
        at = xs + (y - ys) * (xn - xs) / (yn - ys)
    return int(np.count_nonzero(crosses & (x < at))) % 2 == 1


def _nested(loops):
    """Loops that never cross, as (outer, holes) pairs: a loop inside an even number of
    others is an outline, inside an odd number a hole in the smallest one around it."""
    areas = [objects._area(loop) for loop in loops]
    around = [[j for j in range(len(loops)) if j != i and _inside(loops[i][0], loops[j])] for i in range(len(loops))]
    out = {}
    for i in range(len(loops)):
        if len(around[i]) % 2 == 0:
            out[i] = (loops[i], [])
    for i in range(len(loops)):
        if len(around[i]) % 2 == 1:
            parent = min((j for j in around[i] if j in out), key=lambda j: areas[j], default=None)
            if parent is not None:
                out[parent][1].append(loops[i])
    return list(out.values())


def drawing_of(data, kind):
    """Artwork's bytes as a Drawing: centred, its longer side 1, its thinnest line measured."""
    shapes = _loops_of_svg(data) if kind == "svg" else _loops_of_picture(data)
    points = np.vstack([outer for outer, _ in shapes])
    low, high = points.min(axis=0), points.max(axis=0)
    middle, span = (low + high) / 2, float((high - low).max())
    if span <= 0:
        raise ArtworkError("this artwork has no size")
    loops = [_fewer((outer - middle) / span) for outer, _ in shapes]
    holes = [[_fewer((h - middle) / span) for h in hs] for _, hs in shapes]
    return Drawing(loops, holes, max(_thinnest(loops, holes), 0.5 / MEASURE))


def _painted(loops, holes, inner, pad):
    """The drawing as a 1-bit picture, `inner` pixels across its longer side."""
    from PIL import Image, ImageDraw

    image = Image.new("1", (inner + 2 * pad, inner + 2 * pad), 0)
    pen = ImageDraw.Draw(image)

    def px(loop):
        return [(pad + (x + 0.5) * inner, pad + (0.5 - y) * inner) for x, y in loop]

    # Largest first, so a shape standing in another's hole is drawn after the hole.
    for i in sorted(range(len(loops)), key=lambda i: -objects._area(loops[i])):
        pen.polygon(px(loops[i]), fill=1)
        for hole in holes[i]:
            pen.polygon(px(hole), fill=0)
    return image


def _fewer(loop):
    """A loop with every point dropped that moves it less than SMOOTH: each point is a
    side face once extruded, and a few hundred build in a second where thousands take ten."""
    from . import scan

    closed = scan._simplify(np.vstack([loop, loop[:1]]), SMOOTH)[:-1]
    return closed if len(closed) >= 3 else loop


def _thinnest(loops, holes):
    """The thinnest line in the drawing, as a share of its longer side.

    The width at which opening the drawing (shrinking it, then growing it back) would
    lose more than LOST of any one of its pieces: a hairline or a thin bar goes first,
    however small a share of the whole it is, and a stray tip does not count.
    """
    from scipy import ndimage

    mask = np.asarray(_painted(loops, holes, MEASURE, 8), dtype=bool)
    pieces, count = ndimage.label(mask)
    if not count:
        return 0.0
    index = np.arange(1, count + 1)
    sizes = ndimage.sum(mask, pieces, index)
    inside = ndimage.distance_transform_edt(mask)

    def survives(radius):
        kept = inside > radius
        if not kept.any():
            return False
        lost = mask & (ndimage.distance_transform_edt(~kept) > radius)
        return not (ndimage.sum(lost, pieces, index) > LOST * sizes).any()

    # The largest opening the drawing survives, found by halving: it only loses more as
    # the opening grows.
    low, high = 0.0, MEASURE / 4
    while high - low > 0.25:
        middle = (low + high) / 2
        low, high = (middle, high) if survives(middle) else (low, middle)
    return 2 * low / MEASURE


# --- keeping it with a project ------------------------------------------------


def path_for(name, kind):
    if not objects.NAME.match(name or ""):
        raise ArtworkError(f"not an artwork name: {name!r}. Names are lowercase words joined by underscores")
    return f"{FOLDER}/{name}.{kind}"


def read(data, filename, name=None):
    """A file as artwork, checked: (name, kind, bytes to keep, Drawing)."""
    kind = kind_of(filename)
    name = name or objects.name_for(filename)
    path_for(name, kind)
    if kind == "png":
        from PIL import Image, ImageOps

        # Kept upright and as RGBA: a phone's JPG stands sideways until its EXIF turns
        # it, which a PNG does not carry, and a print shop's CMYK does not save as PNG.
        try:
            image = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGBA")
        except Exception:
            raise ArtworkError(f"{pathlib.PurePath(filename).name} does not open as a picture") from None
        out = io.BytesIO()
        image.save(out, "PNG")
        data = out.getvalue()
    if kind == "svg":  # the CAD kernel draws it
        from . import attached

        hint = "so export it again or use a PNG"
        return name, kind, data, Drawing(*attached.read("drawing", data, pathlib.PurePath(filename).name, hint=hint))
    return name, kind, data, drawing_of(data, kind)


def keep(conn, project_id, name, kind, data):
    """Store artwork with the project, replacing any of the same name, and queue every
    part that reads it: a part built from the old drawing shows a logo that is gone."""
    from . import db, engine_run

    other = "png" if kind == "svg" else "svg"
    with db.transaction(conn):
        conn.execute("DELETE FROM project_files WHERE project_id = ? AND path = ?", (project_id, path_for(name, other)))
    db.set_project_file(conn, project_id, path_for(name, kind), data)
    readers = [
        row["id"]
        for row in db.parts_of(conn, project_id)
        if row["kind"] == "part" and not row["archived"] and name in names_read(row["source"])
    ]
    engine_run.want_rebuild(readers, project_id)
    db.changed("project", project_id, project_id)


def free_name(conn, project_id, name, data):
    """`name`, or the next `name_2`, `name_3` when another drawing has it. A file nobody
    said replaces it is a new drawing.
    The same file added again keeps the name it already has."""
    from . import db

    kept = {row["path"]: bytes(row["content"]) for row in db.project_files_of(conn, project_id)}
    candidate, n = name, 1
    while any(f"{FOLDER}/{candidate}.{k}" in kept for k in ("svg", "png")):
        if data in (kept.get(f"{FOLDER}/{candidate}.svg"), kept.get(f"{FOLDER}/{candidate}.png")):
            return candidate
        n += 1
        candidate = f"{name}_{n}"
    return candidate


def store(conn, project_id, data, filename, name=None):
    """Read a file and keep it with the project as artwork: (what to say, the Drawing)."""
    name, kind, data, drawing = read(data, filename, name)
    keep(conn, project_id, name, kind, data)
    return summary(name, drawing), drawing


def summary(name, drawing):
    width, height = drawing.aspect
    return {"name": name, "shapes": len(drawing.loops), "aspect": round(width / height, 3) if height else None,
            "thinnest": round(drawing.thin, 4)}


def told(found):
    """One piece of artwork, said for the agent: its name and the lines that use it."""
    name = found["name"]
    line = (
        f'Kept with the project as the artwork "{name}". On a part: '
        f'`add_artwork(body, "{name}")`; as an outline to extrude or cut: `artwork("{name}", size=40)`.'
    )
    return line


def listed(conn, project_id):
    from . import db

    return [
        row["path"][len(FOLDER) + 1 :].rsplit(".", 1)[0]
        for row in db.project_files_of(conn, project_id)
        if row["path"].startswith(f"{FOLDER}/") and row["path"].rsplit(".", 1)[-1] in ("svg", "png")
    ]


def picture(drawing, edge=600):
    """The drawing as the outlines nurb will use, black on white, for the agent to look at."""
    from PIL import ImageOps

    image = _painted(drawing.loops, drawing.holes, edge - edge // 10, edge // 20)
    out = io.BytesIO()
    ImageOps.invert(image.convert("L")).save(out, "PNG")
    return out.getvalue()


# --- in a part ----------------------------------------------------------------


def _file(name):
    start = objects._caller_dir(4)
    root = objects._project_root(start)
    if root is None:
        raise ArtworkError(f"no project above {start}, so there is no artwork to read")
    for kind in ("svg", "png"):
        path = root / FOLDER / f"{name}.{kind}"
        if portable_component(name) and path.is_file():
            return path, kind
    folder = root / FOLDER
    have = sorted({p.stem for p in folder.iterdir() if p.suffix in (".svg", ".png")}) if folder.is_dir() else []
    raise ArtworkError(
        f"no artwork called {name!r} in this project. "
        + (f"It has: {', '.join(have)}." if have else "It has none yet: the person brings a logo or drawing in by attaching it to the chat.")
    )


# Keyed on the bytes, not the path: every build writes the project out afresh.
@functools.lru_cache(maxsize=16)
def _cached(data, kind):
    return drawing_of(data, kind)


def _drawing(name):
    path, kind = _file(name)
    return _cached(path.read_bytes(), kind)


def _sketch(drawing, size, rotation=0.0):
    """The drawing as flat faces on XY, its longer side `size` mm, centred on the origin."""
    from build123d import Compound, Face, Rot, Wire

    def wire(loop):
        return Wire.make_polygon([(float(x) * size, float(y) * size) for x, y in loop], close=True)

    faces = [Face(wire(outer), [wire(h) for h in holes]) for outer, holes in zip(drawing.loops, drawing.holes)]
    out = Compound(faces)
    return Rot(0, 0, rotation) * out if rotation else out


def artwork(name, size=50.0, rotation=0.0):
    """The project's artwork called `name` as a flat outline: a logo or a drawing the
    person brought in, centred on the origin on XY, `size` mm on its longer side.

    Extrude it into a part of its own (`extrude(artwork("cat", 80), 15)` is a cookie
    cutter's shape), or cut it into one. To put it on a face of a part, raised,
    engraved or in a second color, use `add_artwork` instead, which also lets the checks
    judge its thinnest lines.
    """
    if size <= 0:
        raise ValueError(f"size must be more than 0mm, not {size}")
    return _sketch(_drawing(name), size, rotation)


def add_artwork(body, name, face=None, *, size=None, depth=0.6, style="raised", margin=None, rotation=0.0, color=None):
    """Put the project's artwork called `name`, a logo or a drawing, on a flat face of a
    part, and return the part with it. Works exactly like `add_text`.

    face: the flat face to put it on. Defaults to the highest face that looks up.
    size: mm across its longer side. Leave it out and it grows to fill the face, inside
        `margin`.
    depth: how far it stands up, or sinks in. 0.6 is three 0.2mm layers.
    style: "raised", "engraved", or "flush" (cut in and filled, level with the face, as a
        second body for a second filament). Engraved with a `color`, its floor prints in
        that filament.
    rotation: degrees, counter-clockwise as you look at the face.
    color: "#rrggbb" for the artwork. Declare a `FilamentColor` parameter to make it
        adjustable. Leave it out to engrave in the part's own color.

    Call it last, with `add_text`. The artwork shows and exports in its own color, and the `text` check warns when its thinnest lines are too thin for the
    printer at this size.
    """
    from .text import place

    drawing = _drawing(name)
    return place(
        body, lambda at: _sketch(drawing, at, rotation), face, size=size, depth=depth, style=style,
        margin=margin, color=color, name=f'the artwork "{name}"', ratio=drawing.thin,
    )
