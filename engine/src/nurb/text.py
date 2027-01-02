"""Text on a part: words a person types, drawn in a font nurb ships or one installed here.

A font file shipped in the package builds the same faces anywhere: OCCT reads its
outlines with hinting off, so the same file and kernel give the same geometry. A font
installed on this computer is drawn from its own file too (see installed_fonts.py), and
on a computer without it the text is drawn in Standard and the `text` check says so,
rather than letting build123d fall back to Arial without a word.

Raised and flush text keep the letters as their own body, so the viewer can show them
in a second color and the 3MF can hand them to a second filament. Engraved text given a
color does the same with the floor of its letters. The part itself is still one solid,
the base and letters fused: that is what prints, so it is what every check judges.
"""

import contextvars
import dataclasses
import functools
import math
import pathlib
from dataclasses import dataclass
from typing import Annotated

FONTS_DIR = pathlib.Path(__file__).parent / "fonts"

# The fonts a person picks from: the one place their names, files, kinds and strokes
# live, read by `add_text`, the `text` check, the `Font` parameter and the
# guides. Each is the boldest weight its family has, because a regular
# stroke is too thin to print at the sizes labels come in, and each is SIL OFL 1.1 with
# its license beside it in fonts/. Each was swept over every ordered pair of letters
# and of digits for a solid that is valid and a mesh that closes (tests/test_text.py
# runs a sample of that sweep). Standard is Liberation Sans, the Arial-metric face
# OpenSCAD's text() defaults to, so it is the lettering most customizer prints already
# use. Roboto, Inter, Montserrat and Lexend build invalid solids from overlapping
# outlines, and Open Sans cracked its mesh on pairs like "ee"; a family Google ships
# only as a variable font is cut to one static weight with its overlaps removed.
#
# `stroke` is the narrowest stroke as a fraction of the font size: the width that all
# but the thinnest 5% of the ink in A-Z, a-z and 0-9 is at least, measured by
# `narrowest` in tests/test_text.py, which checks it again. A stroke is what fails
# first on a small letter, so this is what turns a size into a printability answer,
# and a script's hairlines count as much as a stem.
@dataclass(frozen=True)
class Typeface:
    file: str
    kind: str
    stroke: float


KINDS = ("sans", "block", "rounded", "script", "handwriting", "serif", "stencil", "pixel")

FONTS = {
    "Standard": Typeface("LiberationSans-Bold.ttf", "sans", 0.100),
    "Heavy": Typeface("ArchivoBlack-Regular.ttf", "block", 0.140),
    "Stencil": Typeface("StardosStencil-Bold.ttf", "stencil", 0.056),
    # Japanese, Greek, Cyrillic and Vietnamese as well as Latin.
    "M PLUS 1p": Typeface("MPLUS1p-Bold.ttf", "sans", 0.100),
    "Bebas Neue": Typeface("BebasNeue-Regular.ttf", "block", 0.090),
    "Anton": Typeface("Anton-Regular.ttf", "block", 0.148),
    "Bungee": Typeface("Bungee-Regular.ttf", "block", 0.190),
    "Russo One": Typeface("RussoOne-Regular.ttf", "block", 0.140),
    "Titan One": Typeface("TitanOne-Regular.ttf", "block", 0.190),
    "Lilita One": Typeface("LilitaOne-Regular.ttf", "block", 0.160),
    "Bangers": Typeface("Bangers-Regular.ttf", "block", 0.117),
    "Righteous": Typeface("Righteous-Regular.ttf", "block", 0.130),
    "Audiowide": Typeface("Audiowide-Regular.ttf", "block", 0.125),
    "Rubik": Typeface("Rubik-ExtraBold.ttf", "block", 0.160),
    "Matemasie": Typeface("Matemasie-Regular.ttf", "rounded", 0.121),
    "Fredoka": Typeface("Fredoka-SemiBold.ttf", "rounded", 0.140),
    "Nunito": Typeface("Nunito-Black.ttf", "rounded", 0.140),
    "Baloo 2": Typeface("Baloo2-ExtraBold.ttf", "rounded", 0.139),
    "DynaPuff": Typeface("DynaPuff-Bold.ttf", "rounded", 0.178),
    "Sniglet": Typeface("Sniglet-ExtraBold.ttf", "rounded", 0.228),
    "Coiny": Typeface("Coiny-Regular.ttf", "rounded", 0.152),
    "Pacifico": Typeface("Pacifico-Regular.ttf", "script", 0.092),
    "Lobster": Typeface("Lobster-Regular.ttf", "script", 0.058),
    "Style Script": Typeface("StyleScript-Regular.ttf", "script", 0.028),
    "Leckerli One": Typeface("LeckerliOne-Regular.ttf", "script", 0.082),
    "Oleo Script": Typeface("OleoScript-Bold.ttf", "script", 0.085),
    "Damion": Typeface("Damion-Regular.ttf", "script", 0.067),
    "Courgette": Typeface("Courgette-Regular.ttf", "script", 0.067),
    "Grand Hotel": Typeface("GrandHotel-Regular.ttf", "script", 0.064),
    "Kaushan Script": Typeface("KaushanScript-Regular.ttf", "script", 0.054),
    "Caveat": Typeface("Caveat-Bold.ttf", "handwriting", 0.078),
    "Patrick Hand": Typeface("PatrickHand-Regular.ttf", "handwriting", 0.073),
    "Gochi Hand": Typeface("GochiHand-Regular.ttf", "handwriting", 0.089),
    "Kalam": Typeface("Kalam-Bold.ttf", "handwriting", 0.108),
    "Comic Neue": Typeface("ComicNeue-Bold.ttf", "handwriting", 0.092),
    "Architects Daughter": Typeface("ArchitectsDaughter-Regular.ttf", "handwriting", 0.056),
    "Zilla Slab": Typeface("ZillaSlab-Bold.ttf", "serif", 0.100),
    "Alfa Slab One": Typeface("AlfaSlabOne-Regular.ttf", "serif", 0.170),
    "Cinzel": Typeface("Cinzel-Black.ttf", "serif", 0.058),
    "Saira Stencil One": Typeface("SairaStencilOne-Regular.ttf", "stencil", 0.130),
    "Big Shoulders Stencil": Typeface("BigShouldersStencilDisplay-ExtraBold.ttf", "stencil", 0.100),
    "Allerta Stencil": Typeface("AllertaStencil-Regular.ttf", "stencil", 0.080),
    "Press Start 2P": Typeface("PressStart2P-Regular.ttf", "pixel", 0.130),
}

# A parameter annotated `font: Font = "Standard"` is a picker over every font above.
FONT_TAG = "nurb font"
Font = Annotated[str, FONT_TAG]

STYLES = ("raised", "engraved", "flush")

# How far two touching glyphs grow before they are merged. Kerned pairs like "vy" or
# "AV" touch at a single point, and a solid that meets itself at a point tessellates
# with a crack the slicer has to repair. Grown this much they overlap by an area and
# fuse clean: every pair of letters in every font, where 3 to 26 pairs per font
# cracked before.
GROW = 0.05
# The fitted text's clear space, as a share of the face's shorter side, and its floor in
# mm. A fixed 2mm put "PLA Silk" within a hair of the ring hole on a 20mm tag.
MARGIN = 0.2
MARGIN_MIN = 1.5
# The shortest run a flattened outline keeps, in mm.
SHORTEST = 0.01
# How far a flattened outline may stray from the glyph's curve, as a share of the font
# size: 0.01mm on 10mm letters, under what a nozzle can draw. Finer only adds side
# faces, and the fuse onto the part slows with every one.
FLATNESS = 0.001

# How thick the colored floor under engraved letters is, in mm: three 0.2mm layers, or
# the part's own color shows through it.
FLOOR = 0.6

# Every `add_text` with a letter body in the build running now, as (style, letter body,
# record). A part that labels its pieces and then joins them, like each step of a fit
# test, builds a new shape that has lost its record; this is how the letters are found
# again. None outside a build.
DRAWN = contextvars.ContextVar("nurb_drawn", default=None)


@dataclass
class Lettering:
    """What `add_text` leaves on the part it returns, for color and for the checks.

    `base` and `letters` together are the part: the base is everything that is not
    text, the letters are the text bodies. `blank` is the part before text, for cosmetic
    checks and wall probe origins. `structure` also keeps engraving cuts, so structural
    checks see the material left behind without treating added glyphs as walls.
    `stroke` is the narrowest stroke on the part, `smallest` the size of the text or
    artwork that draws it, and `font` its name, so the check names the right one;
    `typed` says that name is a font rather than artwork or a QR code. `missing` is a
    font the part asked for that this computer does not have, drawn in Standard instead. `swap_mm` is the height above the bed
    where every letter starts, when there is one: raised text on the part's top face,
    printed as modelled. That is where a printer with one filament pauses for a swap.
    """

    blank: object
    structure: object
    base: object
    letters: object | None
    smallest: float
    stroke: float
    font: str
    typed: bool = False
    missing: str | None = None
    swap_mm: float | None = None
    # "#rrggbb", or None for nurb's light text color.
    color: str | None = None
    # The exact shape this describes. build123d copies attributes onto a moved or
    # rotated shape, so without this a part stood up after `add_text` would carry the
    # letters, the blank and the checks of the part lying down.
    owner: object = None
    # move() and locate() mutate owner itself, so its placement needs a separate copy.
    location: object = None

    # build123d deep-copies a shape's attributes on every move, and a copied owner is a
    # new shape, so a part moved after `add_text` could never be matched to its letters.
    # The record is never changed in place, so a moved copy can share it.
    def __deepcopy__(self, memo):
        return self


def font_file(font):
    """The bundled file for a font name, or a refusal that lists the ones nurb has."""
    if font not in FONTS:
        raise ValueError(f"no font named {font!r}. nurb ships {', '.join(repr(f) for f in FONTS)}")
    return FONTS_DIR / FONTS[font].file


def typeface(font):
    """(file, stroke, missing) for a font name: shipped, installed here, or neither.

    A name this computer does not have draws in Standard, with the name kept as
    `missing` for the `text` check, so a part made where the font is installed still
    builds everywhere else.
    """
    if font in FONTS:
        return font_file(font), FONTS[font].stroke, None
    from . import installed_fonts, measurements

    measurements.outside()  # installed, changed or removed without the project knowing
    if font not in installed_fonts.installed():
        return font_file("Standard"), FONTS["Standard"].stroke, font
    judged = installed_fonts.judged(font)
    if "error" in judged:
        raise ValueError(f"{font} can't be used: {judged['error']}. Pick another font.")
    return installed_fonts.prepared(font), judged["stroke"], None


@functools.cache
def _characters(path):
    from fontTools.ttLib import TTFont

    return frozenset(TTFont(path).getBestCmap())


def _check_characters(text, font, path):
    """Refuse a character the font cannot draw.

    OCCT draws a missing Latin glyph as an empty box and may borrow a missing CJK one
    from whatever system font it finds, which is the machine-dependent geometry this
    whole module exists to avoid. Better to say so than to print a box.
    """
    have = _characters(path)
    missing = sorted({c for c in text if c not in "\n" and ord(c) not in have})
    if missing:
        wider = [f for f in FONTS if f != font and all(ord(c) in _characters(font_file(f)) for c in missing)]
        hint = f" {wider[0]} has them." if wider else " None of nurb's fonts do."
        raise ValueError(f"{font} has no {' '.join(missing)} to draw.{hint}")


def _ring(wire, tolerance):
    """A wire drawn as (x, y) points, its curves as straight runs within `tolerance`.

    A glyph's curved outline extrudes to curved side faces, and OCCT meshes a curved
    side and the flat top along their shared edge a hair differently at some sizes:
    "SS" at 14mm and a third of Stencil's letter pairs left the STL with open edges for
    the slicer to patch. Straight runs make every face flat, which meshes closed every
    time. The runs follow the curve by deflection, so a gentle curve takes few of them
    and a tight one many, and read straight off OCCT's curves: a script's long outlines
    took seconds to walk with `position_at`.
    """
    from nanocct.BRepAdaptor import BRepAdaptor_Curve
    from nanocct.BRepTools import BRepTools_WireExplorer
    from nanocct.GCPnts import GCPnts_QuasiUniformDeflection
    from nanocct.TopAbs import TopAbs_REVERSED

    points = []
    explorer = BRepTools_WireExplorer(wire.wrapped)
    while explorer.More():
        edge = explorer.Current()
        sampled = GCPnts_QuasiUniformDeflection(BRepAdaptor_Curve(edge), tolerance)
        run = [sampled.Value(i) for i in range(1, sampled.NbPoints() + 1)]
        if edge.Orientation() == TopAbs_REVERSED:
            run.reverse()
        for p in run[:-1]:
            # Two touching glyphs, grown and joined, meet in runs a few nanometres
            # long, which the mesher cannot close. Nothing that short is printable.
            if not points or math.hypot(p.X() - points[-1][0], p.Y() - points[-1][1]) > SHORTEST:
                points.append((p.X(), p.Y()))
        explorer.Next()
    if len(points) > 1 and math.hypot(points[0][0] - points[-1][0], points[0][1] - points[-1][1]) <= SHORTEST:
        points.pop()
    return points


def _outlines(sketch, size):
    """The glyphs as flat polygon faces, with any two that touch grown by GROW and joined.

    Only the touching ones are grown, so a letter that touches nothing keeps its
    outline. The joining is done on the polygons with manifold3d's Clipper2 cross
    sections rather than with OCCT's offset and fuse: a script joins every letter to
    the next, and OCCT took 31s to grow and fuse the seven of "Biscuit" in Pacifico.
    """
    from build123d import Compound, Face, Wire
    from manifold3d import CrossSection, FillRule, JoinType, OpType

    tolerance = size * FLATNESS
    # Filled nonzero, the way a font is: an outline that crosses back over itself, like
    # the "e" of a variable font cut to one weight, stays solid where even-odd punched a
    # hole through the crossing.
    # The pieces of one letter, like an i and its dot, come in any order, so the same words
    # gave a different file from one run to the next.
    faces = sorted(sketch.faces(), key=lambda f: (round(f.center().X, 5), round(f.center().Y, 5), f.area))
    shapes = [
        CrossSection([_ring(w, tolerance) for w in [f.outer_wire(), *f.inner_wires()]], FillRule.NonZero)
        for f in faces
    ]
    shapes = [s for s in shapes if not s.is_empty()]
    boxes = [s.bounds() for s in shapes]
    near = 2 * GROW
    touching = set()
    for i in range(len(shapes)):
        for j in range(i + 1, len(shapes)):
            (ax0, ay0, ax1, ay1), (bx0, by0, bx1, by1) = boxes[i], boxes[j]
            if ax0 > bx1 + near or bx0 > ax1 + near or ay0 > by1 + near or by0 > ay1 + near:
                continue
            if not (shapes[i].offset(near, JoinType.Miter) ^ shapes[j]).is_empty():
                touching |= {i, j}
    pieces = [s for i, s in enumerate(shapes) if i not in touching]
    if touching:
        grown = [shapes[i].offset(GROW, JoinType.Miter) for i in sorted(touching)]
        pieces += CrossSection.batch_boolean(grown, OpType.Add).decompose()
    # An outline can touch itself too: a pixel font's steps meet corner to corner, and a
    # handwritten F's stroke crosses back to its own edge. That point meshes open the
    # same way, and grows shut the same way.
    pieces = [p.offset(GROW, JoinType.Miter) if _pinched(p) else p for p in pieces]

    def wire(ring):
        return Wire.make_polygon([(x, y, 0) for x, y in ring], close=True)

    faces = []
    for piece in pieces:
        # One outline and its holes; the outline encloses the most area.
        # A join can leave a spike, a run that doubles back on itself by a few
        # nanometres, which OCCT calls a self-intersecting wire; simplify drops it.
        rings = [_kept(r.tolist()) for r in piece.simplify(SHORTEST).to_polygons()]
        rings = sorted((r for r in rings if len(r) > 2), key=lambda r: -abs(_area(r)))
        if rings:
            faces.append(Face(wire(rings[0]), [wire(r) for r in rings[1:]]))
    return Compound(faces)


def _pinched(piece):
    """Whether any ring of a cross section passes through the same point twice."""
    for ring in piece.to_polygons():
        seen = {(round(x, 6), round(y, 6)) for x, y in ring}
        if len(seen) < len(ring):
            return True
    return False


def _kept(ring):
    """A ring without the runs under SHORTEST, which the mesher cannot close."""
    out = []
    for x, y in ring:
        if not out or math.hypot(x - out[-1][0], y - out[-1][1]) > SHORTEST:
            out.append((x, y))
    if len(out) > 1 and math.hypot(out[0][0] - out[-1][0], out[0][1] - out[-1][1]) <= SHORTEST:
        out.pop()
    return out


def _area(ring):
    return sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(ring, ring[1:] + ring[:1])) / 2


def _top_face(body):
    """The highest face that looks up, the largest if several tie."""
    from build123d import GeomType

    up = [f for f in body.faces() if f.geom_type == GeomType.PLANE and f.normal_at(f.center()).Z > 0.99]
    if not up:
        raise ValueError("this part has no flat face that faces up; pass the face to put the text on")
    top = max(f.center().Z for f in up)
    return max((f for f in up if f.center().Z > top - 1e-3), key=lambda f: f.area)


def _plane(face):
    """A plane on the face whose x runs the way a person reads it.

    Looking at the face from outside, text reads left to right with its tops toward
    +Z, or toward +Y on a face that looks straight up or down.
    """
    from build123d import GeomType, Plane, Shape, Vector

    if not isinstance(face, Shape):
        raise ValueError(f"face= is one flat face of the part, like part.faces().sort_by(Axis.Z)[-1], not a {type(face).__name__}")
    if face.is_empty:
        raise ValueError("face= is empty: the face to write on isn't there any more")
    if face.geom_type != GeomType.PLANE:
        raise ValueError("text goes on a flat face, and this one is curved")
    normal = face.normal_at(face.center())
    up = Vector(0, 0, 1) if abs(normal.Z) < 0.9 else Vector(0, 1, 0) * (1 if normal.Z > 0 else -1)
    x_dir = up.cross(normal)
    return Plane(origin=face.center(), x_dir=x_dir, z_dir=normal)


def letters(text, size, font="Standard"):
    """Words as flat outlines around the middle, to extrude, scale or cut like any sketch: for vinyl, iron-on, a
    stencil or a sign, where the words are the piece and not something on it.

    size: font size in mm. Capitals come out about 0.7 of it tall.
    font: as in `add_text`. Letters that touch, as in a script, come joined.
    """
    from build123d import Text

    if not text.strip():
        raise ValueError("letters() needs something to write")
    path, _, missing = typeface(font)
    _check_characters(text, "Standard" if missing else font, path)
    return _outlines(Text(text, size, font="Standard" if missing else font, font_path=str(path)), size)


def add_text(body, text, face=None, *, size=None, depth=0.6, style="raised", font="Standard", margin=None, rotation=0.0, color=None):
    """Put text on a flat face of a part, and return the part with it.

    text: what to write. A line break starts a second line.
    face: the flat face to write on. Defaults to the highest face that looks up. Any
        flat face lying on the part works, so to write in only part of a face, pass a
        `Rectangle` placed on it: `(Plane.XY.offset(top) * Pos(x, 0) * Rectangle(w, h)).face()`.
    size: font size in mm. Leave it out and the text grows to fill the face, inside
        `margin`, so a longer name gets smaller letters instead of running off the edge.
    margin: clear space in mm between the text and the face's edges when fitting.
        Defaults to 20% of the face's shorter side, at least 1.5mm, so the letters have
        room to breathe on a 20mm tag and on a 200mm sign alike.
    depth: how far the letters stand up, or sink in. 0.6 is three 0.2mm layers, which is
        where a filament swap lands cleanly for two-color raised text.
    style: "raised" letters stand on the face, "engraved" letters are cut into it, and
        "flush" letters are cut in and filled, level with the face, as a second body for a
        second filament. Engraved letters with a `color` get a floor in that filament.
    font: a name from FONTS: "Standard" (default), a plain Arial-style sans; "Heavy",
        whose thick strokes print best small; scripts like "Pacifico", rounded faces
        like "Fredoka", and the rest by kind. A stencil font is the one for text cut all
        the way through, because its "O" and "A" keep their middles. Or the family name
        of a font installed on this computer, like "Futura", which draws in Standard
        wherever it is not installed. Declare a `Font` parameter to offer them all as a
        picker.
    rotation: degrees, counter-clockwise as you look at the face. On the underside the letters stand with their top
        towards -Y, so the front of a case that is printed face down and then stood up with +Y at the top takes rotation=180.
    color: "#rrggbb" for the letters. Declare a `FilamentColor` parameter to make it
        adjustable. Leave it out for light raised or flush letters, or to engrave in the
        part's own color.

    Call it last. The letters are carried on the returned part so they show, and
    export, in their own color. Labelled pieces joined into the part keep their
    letters, like each step of a fit test; a move, or a cut into the letters, after it
    makes the text the part's color. Empty text returns the part unchanged.
    """
    from build123d import Text

    if style not in STYLES:
        raise ValueError(f"style is one of {', '.join(STYLES)}, not {style!r}")
    if depth <= 0:
        raise ValueError(f"depth must be more than 0mm, not {depth}")
    if not text.strip():
        return body
    path, ratio, missing = typeface(font)
    if missing:
        font = "Standard"
    _check_characters(text, font, path)

    def drawn(at):
        return Text(text, at, font=font, font_path=str(path), rotation=rotation)

    def flat(at):
        return _outlines(drawn(at), at)

    return place(
        body, flat, face, size=size, depth=depth, style=style, margin=margin, color=color,
        name=font, ratio=ratio, probe=drawn, typed=True, missing=missing, says=text, turned=rotation,
    )


def place(body, sketch_at, face=None, *, size, depth, style, margin, color, name, ratio, probe=None, typed=False, missing=None, says=None, turned=0.0):
    """Raise, engrave or inlay a flat drawing on a face of `body`: the core of `add_text`.

    `sketch_at(size)` draws it at a size, flat on XY, anywhere. `ratio` is its
    narrowest stroke as a fraction of the size, which is what the `text` check judges,
    and `name` is what that check calls it. `probe(size)`, when cheaper, measures the
    drawing for fitting; outlines scale with size, so one measurement at 10 does.
    `says` and `turned` are its words and their rotation, when it is words.
    """
    from build123d import Pos, extrude

    from .color import carry, checked

    if style not in STYLES:
        raise ValueError(f"style is one of {', '.join(STYLES)}, not {style!r}")
    if color is not None:
        color = checked(color)
    if depth <= 0:
        raise ValueError(f"depth must be more than 0mm, not {depth}")

    face = face if face is not None else _top_face(body)
    plane = _plane(face)
    room = plane.to_local_coords(face).bounding_box()

    if margin is None:
        margin = max(MARGIN_MIN, MARGIN * min(room.size.X, room.size.Y))
    if size is None:
        measured = (probe or sketch_at)(10.0).bounding_box()
        fit = min((room.size.X - 2 * margin) / measured.size.X, (room.size.Y - 2 * margin) / measured.size.Y)
        if fit <= 0:
            raise ValueError(f"no room on a {room.size.X:.1f} x {room.size.Y:.1f}mm face inside a {margin:.1f}mm margin")
        size = 10.0 * fit
    elif size <= 0:
        raise ValueError(f"size must be more than 0mm, not {size}")

    sketch = sketch_at(size)
    middle = sketch.bounding_box().center()
    sketch = plane.location * (Pos(room.center().X - middle.X, room.center().Y - middle.Y) * sketch)
    normal = plane.z_dir

    before = lettering(body) or recovered(body)
    structure = before.structure if before else body
    base = before.base if before else body
    letters = before.letters if before else None
    uncolored = style == "engraved" and color is None
    if uncolored:
        color = before.color if before else None
    elif letters is not None and color != before.color:
        raise ValueError("all the text and artwork on a part print in one color; give every add_text and add_artwork the same color")
    cut = new = None
    if style == "raised":
        new = extrude(sketch, amount=depth, dir=normal)
        whole = body + new
        letters = new if letters is None else letters + new
    else:
        cut = extrude(sketch, amount=depth, dir=-normal)
        if style == "flush":
            cut = cut & body
        # On a part with no text yet, the base and the structure are the part itself:
        # one cut serves all three, which saves seconds on a QR code's hundreds of squares.
        # A colored engraving cuts its base deeper, to make room for the floor.
        carved = body - cut if style == "engraved" or base is body else None
        if style == "engraved":
            whole = carved
            structure = carved if structure is body else structure - cut
            if not uncolored:
                # The letters' floor, under the cut. Letters cut clean through have none.
                new = extrude(Pos(-normal * depth) * sketch, amount=FLOOR, dir=-normal) & body
                cut = extrude(sketch, amount=depth + FLOOR, dir=-normal)
            base = carved if uncolored and base is body else base - cut
            letters = None if letters is None else letters - cut
            if new:
                letters = new if letters is None else letters + new
        else:
            whole = body
            new = cut
            base = carved if base is body else base - cut
            letters = cut if letters is None else (letters - cut) + cut

    swap = None
    if style == "raised" and normal.Z > 0.99:
        box = body.bounding_box()
        if face.center().Z > box.max.Z - 1e-3:
            swap = round(face.center().Z - box.min.Z, 3)
    if before:
        swap = swap if swap is not None and before.swap_mm == swap else None
    stroke, smallest = ratio * size, size
    if before and before.stroke <= stroke:
        stroke, smallest, name, typed = before.stroke, before.smallest, before.font, before.typed
    if before and missing is None:
        missing = before.missing
    whole._nurb_text = Lettering(
        blank=before.blank if before else body,
        structure=structure,
        base=base,
        letters=letters,
        smallest=smallest,
        stroke=stroke,
        font=name,
        typed=typed,
        missing=missing,
        swap_mm=swap,
        owner=whole.wrapped,
        location=whole.location,
        color=color,
    )
    carry(body, whole, cut)
    if says is not None:
        from .reading import write

        write(body, whole, says, turned, plane, sketch, normal * depth if style == "raised" else (0, 0, 0))
    drawn = DRAWN.get()
    if drawn is not None and new:
        drawn.append((style, new, whole._nurb_text))
    return whole


def lettering(shape):
    """The text a part carries, or None once anything has changed the shape since."""
    found = getattr(shape, "_nurb_text", None)
    wrapped = getattr(shape, "wrapped", None)
    if found is None or wrapped is None or not wrapped.IsPartner(found.owner) or shape.location != found.location:
        return None
    return found


def recovered(shape):
    """The lettering of `shape` rebuilt from this build's `add_text` calls, or None.

    For a part whose labelled pieces were joined after `add_text`: the join is a new
    shape, so its record is gone, and without one the checks judge every letter as part
    of the print (five labelled fit-test steps raised 359 inside-corner warnings). The
    letters inside the shape's box count when all of them still lie whole inside it;
    once one was moved or cut into, the part keeps no lettering, as before.
    """
    drawn = DRAWN.get()
    if not drawn or getattr(shape, "wrapped", None) is None:
        return None
    room = shape.bounding_box()

    def within(body):
        box = body.bounding_box()
        return all(
            lo - 1e-3 <= a and b <= hi + 1e-3
            for lo, a, b, hi in zip(room.min, box.min, box.max, room.max)
        )

    inside = [(style, body, record) for style, body, record in drawn if within(body)]
    if not inside or len({r.color for _, _, r in inside}) > 1:
        return None
    bodies = [b for _, b, _ in inside]
    letters = bodies[0].fuse(*bodies[1:]) if len(bodies) > 1 else bodies[0]
    # One cut, which also proves the letters are inside: then it takes out exactly them.
    base = shape - letters
    if abs(shape.volume - base.volume - letters.volume) > 1e-3 * letters.volume:
        return None
    # Raised letters stand on the part, so the part without them is what was labelled;
    # flush letters fill a cut level with the face, so the blank keeps them.
    raised = [b for s, b, _ in inside if s == "raised"]
    if len(raised) == len(bodies):
        blank = base
    elif raised:
        blank = shape - (raised[0].fuse(*raised[1:]) if len(raised) > 1 else raised[0])
    else:
        blank = shape
    thinnest = min((r for _, _, r in inside), key=lambda r: r.stroke)
    return Lettering(
        blank=blank,
        structure=blank,
        base=base,
        letters=letters,
        smallest=thinnest.smallest,
        stroke=thinnest.stroke,
        font=thinnest.font,
        typed=thinnest.typed,
        missing=next((r.missing for _, _, r in inside if r.missing), None),
        color=inside[0][2].color,
        owner=shape.wrapped,
        location=shape.location,
    )


def moved(shape, location):
    """`location * shape`, with its text moved along with it.

    For laying parts out on a plate, where the move is nurb's own and the letters
    should keep their color through it.
    """
    out = location * shape
    found = lettering(shape)
    if found is not None:
        def at(body):
            return None if body is None else location * body

        out._nurb_text = dataclasses.replace(
            found, blank=at(found.blank), structure=at(found.structure), base=at(found.base), letters=at(found.letters),
            swap_mm=None, owner=out.wrapped, location=out.location
        )
    return out
