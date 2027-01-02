"""Color on a part: regions that print in their own filament.

A multi-color printer puts a filament on a body, not on a face, so a color is a solid:
an inlay cut into the part, or a knob added to it. `add_color` keeps each region as its
own body the way `add_text` keeps letters, so the viewer shows it in its color and the
3MF hands it to its own filament. The part is still one solid, every region fused to
it: that is what prints, so it is what every check judges.
"""

import contextvars
import copy
import dataclasses
import math
import pathlib
import re
from dataclasses import dataclass
from typing import Annotated

HEX = re.compile(r"^#[0-9a-fA-F]{6}$")
COLOR_TAG = "nurb filament color"
FilamentColor = Annotated[str, COLOR_TAG]

# The color a part's text prints in when it names none, as its own filament.
TEXT_COLOR = "#ffffff"

# The colors that import_step gave out in this build. They ride on build123d's own `color`, which survives a cut, and a
# `color` that isn't among them was set by the design itself and has never been shown.
LOOKS = contextvars.ContextVar("nurb_looks", default=None)


@dataclass
class Coloring:
    """What `add_color` leaves on the part it returns.

    `base` is the part with every region taken out, or None if nothing is left.
    `base_color` of None prints in the slicer's first filament. The base and the
    (color, solid) pairs in `regions` together are the part.
    """

    base: object | None
    base_color: str | None
    regions: list
    # The exact shape this describes, for the same reason `Lettering` keeps one: a part
    # changed after `add_color` is a new shape, and its old regions no longer fit it.
    owner: object = None
    location: object = None
    # Drawn see-through, like glass. It changes no print.
    clear: bool = False

    def __deepcopy__(self, memo):
        return self  # shared through moves, for the reason `Lettering` gives


def checked(color):
    """A color as "#rrggbb", or a refusal that says what a color looks like."""
    if not isinstance(color, str) or not HEX.fullmatch(color):
        raise ValueError(f'a color is written "#rrggbb", like "#e8704a", not {color!r}')
    return color.lower()


def add_color(part, color, region=None, clear=False):
    """Give a part, or a region of it, its own color and its own filament.

    color: "#rrggbb". Declare `screen_color: FilamentColor = "#1a1a1a"` so the person
        picks it from a swatch in the panel.
    region: a solid or a Mesh. Where it overlaps the part it is cut out of the part and
        filled (an inlay, level with the face); where it stands outside it is added (a
        knob, a trim). Leave it out to set the color of the whole part, everything no
        region claims. A later region wins where two overlap.
    clear: True draws it see-through, for glass, water or a clear tube. For a whole thing, never
        a region, and only a matter of looks: it changes no print and no check.

    A mesh part takes colors the same way, and so does a solid given a Mesh region,
    which turns the part into a mesh: a knurl in its own color is
    `add_color(knob, grip_color, Pos(0, 0, z) * knurl(...))`, and a band of a knurled
    part is `add_color(part, band_color, part & band)`.

    Call it after the polish pass and before `add_text`: anything done to its result
    rebuilds the shape and the regions lose their color.
    """
    from build123d import Shape

    from . import board_paint
    from .meshpart import Mesh
    from .text import lettering

    color = checked(color)
    for what, body in (("part", part), ("region", region)):
        if what == "region" and region is None:
            continue
        if not isinstance(body, (Shape, Mesh)):
            raise ValueError(f"add_color(part, color, region): the {what} is one solid, not a {type(body).__name__}. Give each of several solids its color in a call of its own, or join them first")
        if not isinstance(body, Mesh) and body.is_empty and (what == "region" or region is None):
            raise ValueError(f"add_color(part, color, region): there is nothing left of the {what}. The last cut took all of it, or two solids that were to overlap don't")
        if what == "part" and region is not None and not isinstance(body, Mesh) and not body.is_empty and body.volume <= 1e-6:
            raise ValueError("add_color colors a region of a solid, and this part is flat. Extrude it first")
    if clear and region is not None:
        raise ValueError("clear=True is for a whole thing, not a region of one: make the see-through piece a solid of its own")
    if lettering(part) is not None:
        raise ValueError("add_color goes before add_text: the text is cut from the colored part, not the other way round")
    if region is not None and not isinstance(region, Mesh) and region.volume <= 1e-6:
        raise ValueError(
            "a color region has to be a solid, and this one is flat, a face or sketch with no "
            "thickness. Extrude it into a solid first, like extrude(face, 1)"
        )
    follow(part)
    before = coloring(part)
    base = before.base if before else part
    base_color = before.base_color if before else None
    regions = list(before.regions) if before else []
    if isinstance(part, Mesh) or isinstance(region, Mesh):
        # Triangles and a B-rep do not mix in one boolean, so once either side is a
        # mesh every body is: a solid's `-` cannot take a Mesh on its right.
        part, base = Mesh(part), _as_mesh(base)
        regions = [(c, _as_mesh(r)) for c, r in regions]
        region = _as_mesh(region)
    if region is None:
        whole = copy.copy(part)
        base_color = color
    elif isinstance(region, Mesh) and not region.triangles:
        # A draft build's grip_pattern is empty: it claims nothing, so it must not
        # cost a filament either.
        whole = copy.copy(part)
    else:
        whole = part + region
        base = _remaining(base, region)
        # A region a later one covers whole is gone, and must not cost a filament.
        regions = [(c, left) for c, r in regions if (left := _remaining(r, region)) is not None]
        regions.append((color, region))
    if not isinstance(whole, Mesh) and not isinstance(part, Mesh):
        board_paint.carry(part, whole)
    whole._nurb_color = Coloring(base, base_color, regions, **_pin(whole), clear=clear if region is None else bool(before and before.clear))
    return whole


def put_together(part, color, bodies):
    """`part` with each (color, solid) of `bodies` joined to it, the part in `color`. It is what `add_color` makes of them one
    after the other, a later one winning where two overlap, and takes three cuts of the kernel where that takes three for each."""
    solids = [body for _, body in bodies]
    whole = part + solids if solids else copy.copy(part)
    boxes, regions = [solid.bounding_box() for solid in solids], []
    for n, solid in enumerate(solids):
        over = [solids[k] for k in range(n + 1, len(solids)) if boxes[n].intersects(boxes[k])]
        if (left := _remaining(solid, over) if over else solid) is not None:
            regions.append((checked(bodies[n][0]), left))
    whole._nurb_color = Coloring(_remaining(whole, solids) if solids else part, checked(color), regions, **_pin(whole))
    return whole


def _as_mesh(body):
    from .meshpart import Mesh

    return None if body is None else Mesh(body)


def _pin(shape):
    """What a part's colors are pinned to, as `Coloring`'s owner and location: a
    solid's OCCT shape where it sits, or a mesh part's own triangles. Any boolean
    replaces both, which is what makes the colors stale."""
    from .meshpart import Mesh

    if isinstance(shape, Mesh):
        return {"owner": shape.trimesh, "location": None}
    return {"owner": shape.wrapped, "location": shape.location}


def _remaining(body, cut):
    if body is None:
        return None
    left = body - cut
    return left if left.volume > 1e-6 else None


def coloring(shape):
    """The colors a part carries, or None once anything has changed the shape since."""
    from .meshpart import Mesh

    found = getattr(shape, "_nurb_color", None)
    if isinstance(shape, Mesh):
        return found if found is not None and found.owner is shape.trimesh else None
    wrapped = getattr(shape, "wrapped", None)
    if found is None or wrapped is None or not wrapped.IsPartner(found.owner) or shape.location != found.location:
        return None
    return found


def keep_looks(shape):
    """Notes on each piece of a finished build the colors its file gave it, as `_nurb_look`: one for each of its solids.

    Done once at the end, when nothing cuts the piece any more. A note survives being placed and moved."""
    given = LOOKS.get()
    if not given or shape is None:
        return
    from .stepfile import hexed

    scene = getattr(shape, "_nurb_scene", None)
    split = getattr(shape, "_nurb_pieces", None)
    for piece in [h.solid for h in scene.hinges] + scene.statics if scene else [*split] if split else [shape]:
        if getattr(piece, "color", None) is None or hasattr(piece, "_nurb_look") or getattr(piece, "_nurb_scene", None):
            continue
        said = hexed(piece.color)
        ends = [node for node in getattr(piece, "descendants", ()) if not node.children] or [piece]
        looks = [hexed(node.color) if node.color is not None else said for node in ends for _ in node.solids()]
        if len(looks) != len(piece.solids()):
            looks = [said]
        if given.issuperset(looks):
            piece._nurb_look = looks


def look(shape):
    """The one color a piece from a file is mostly shown in, or None."""
    found = getattr(shape, "_nurb_look", None)
    return max(found, key=found.count) if found else None


def seen(rows, shape):
    """`rows`, the (color, solid) pairs of a piece or None for one in one color, as they are drawn: what nobody chose a
    color for is in the color of the file it came from. For the eye only, so nothing that prints asks here."""
    found = getattr(shape, "_nurb_look", None)
    if not found:
        return rows
    if rows is not None:
        return [(color or look(shape), body) for color, body in rows]
    if len(set(found)) == 1:
        return [(found[0], shape)]
    from build123d import Compound

    by = {}
    for color, solid in zip(found, shape.solids()):
        by.setdefault(color, []).append(solid)
    return [(color, held[0] if len(held) == 1 else Compound(held)) for color, held in by.items()]


def is_clear(shape):
    """Whether it is drawn see-through, also once an assembly moved it."""
    found = coloring(settled(shape))
    return bool(found and found.clear)


def carry(before, after, cut=None):
    """Put `before`'s colors on `after`, with `cut` taken out of every body.

    For `add_text`, which rebuilds the part: raised letters add to it and leave the
    colors as they were, while engraved and flush letters cut into whatever body they
    land on.
    """
    follow(before)
    found = coloring(before)
    if found is None:
        return
    base, regions = found.base, found.regions
    if cut is not None:
        base = _remaining(base, cut)
        regions = [(c, left) for c, r in regions if (left := _remaining(r, cut)) is not None]
    after._nurb_color = dataclasses.replace(found, base=base, regions=regions, **_pin(after))


def bodies(shape):
    """The part split by filament as [(color, solid)], the base first, or None for a
    part in one color. A color of None is the part's own; "text" is uncolored letters."""
    from .inplace import pieces_of
    from .text import lettering

    if (held := pieces_of(shape)) is not None:
        return _by_color(held.pieces)
    lettered = lettering(shape)
    letters = lettered.letters if lettered is not None else None
    found = coloring(shape)
    if found is None and letters is None:
        return None
    if found is not None:
        out = [(found.base_color, found.base)] if found.base is not None else []
        out.extend(found.regions)
    else:
        out = [(None, lettered.base)] if lettered.base.volume > 1e-6 else []
    if letters is not None and letters.volume > 1e-6:
        out.append((lettered.color or "text", letters))
    return out or None


def _by_color(pieces):
    """`bodies` for several pieces printed as one object: what each color prints of all of them."""
    from build123d import Compound

    found = {None: []}
    for _, piece in pieces:
        for color, body in bodies(piece) or [(None, piece)]:
            found.setdefault(color, []).append(copy.copy(body))
    out = [(color, held[0] if len(held) == 1 else Compound(children=held)) for color, held in found.items() if held]
    return None if [color for color, _ in out] == [None] else out


def settled(shape):
    """A part an assembly or its own source moved after its colors and text were set, with them
    moved along to where it now sits. The part itself when it carries none.

    A move keeps the same OCCT shape at a new location, so the colors still describe
    it; only a boolean or a rebuild makes them stale.
    """
    wrapped = getattr(shape, "wrapped", None)
    found = {
        attr: record
        for attr in ("_nurb_color", "_nurb_text")
        if (record := getattr(shape, attr, None)) is not None and wrapped is not None and wrapped.IsPartner(record.owner)
    }
    if not found:
        return shape
    # The part as it stood when the records were made, so `moved` can carry them.
    at = next(iter(found.values())).location
    original = copy.copy(shape)
    original.wrapped = wrapped.Located(at.wrapped)
    for attr, record in found.items():
        setattr(original, attr, dataclasses.replace(record, owner=original.wrapped, location=original.location))
    return moved(original, shape.location * at.inverse())


def follow(shape):
    """Let a shape's colors and text follow a move its own source made after setting them, like `return Rot(90, 0, 0) * part`.
    Whoever prints, lays out or writes a part asks for them where it stands now."""
    placed = settled(shape)
    if placed is not shape:
        for attr in ("_nurb_color", "_nurb_text"):
            if (record := getattr(placed, attr, None)) is not None and getattr(shape, attr).location != shape.location:
                setattr(shape, attr, dataclasses.replace(record, **_pin(shape)))


def placed_bodies(shape):
    """`bodies`, for a part an assembly moved after its colors and text were set."""
    placed = settled(shape)
    return None if placed is shape else bodies(placed)


def moved(shape, location):
    """`location * shape`, with its text and colors moved along with it.

    For laying parts out on a plate, where the move is nurb's own and the regions
    should keep their color through it.
    """
    from .inplace import moved as set_moved
    from .inplace import pieces_of
    from .text import moved as text_moved

    if pieces_of(shape) is not None:
        return set_moved(shape, location)
    out = text_moved(shape, location)
    carry_along(shape, out, location)
    return out


def carry_along(shape, out, location):
    """Give `out`, which is `location * shape`, the colors of `shape` where they stand then."""
    found = coloring(shape)
    if found is not None and coloring(out) is None:
        out._nurb_color = dataclasses.replace(
            found,
            base=location * found.base if found.base is not None else None,
            regions=[(c, location * r) for c, r in found.regions],
            **_pin(out),
        )


# How far apart two colors are, in OKLab, before they need a filament each. Rack-style
# near-blacks (#151619, #252629, #2a2b2e) sit within this; filaments people actually
# own side by side, like white and light gray (0.13) or red and maroon (0.09), do not.
NEAR = 0.08


def _oklab(color):
    linear = [int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    r, g, b = (c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in linear)
    l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
    m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
    s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    return (
        0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
        1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
    )


def _apart(a, b):
    return math.dist(_oklab(a), _oklab(b))


def slots(colors):
    """Filament slots for a plate's colors: [slot 1's color, slot 2's, ...].

    Slot 1 is the part's own color. Every other color gets the next slot unless it is
    within NEAR of a color a slot already prints, so three near-blacks print from the
    one black spool a person owns. A slot prints the first of its colors.
    """
    groups = []
    for color in colors:
        color = TEXT_COLOR if color == "text" else color
        near = [g for g in groups if color in g or (color and any(c and _apart(c, color) < NEAR for c in g))]
        if not near:
            groups.append([color])
            continue
        # A color between two slots joins them: both were the same filament all along.
        near[0].append(color)
        for g in near[1:]:
            near[0].extend(g)
            groups.remove(g)
    out = [g[0] for g in groups]
    if None in out:
        out.remove(None)
        out.insert(0, None)
    return out


def slot(palette, color):
    """The 1-based slot in `palette`, from `slots`, that prints `color`."""
    color = TEXT_COLOR if color == "text" else color
    if color in palette:
        return palette.index(color) + 1
    return 1 + min((i for i, c in enumerate(palette) if c), key=lambda i: _apart(palette[i], color))


HEX_LITERAL = re.compile(r"[\"'](#[0-9a-fA-F]{6})[\"']")


def near_findings(shape, part_name, root):
    """A color on this part a hair off another this part or the project uses.

    Among colors close enough to print from one spool, the one most parts use is the
    project's, and any other is reported with it to use instead. A color nothing else is
    near is the person's to choose, however many the project has. Ties go to the same hex
    for every part, so two parts are never each told to take the other's. The other
    parts are read as source, not built, so a constant a shared file holds counts too.
    Merging at export already saves the spool; this keeps the parts saying what prints.
    """
    from collections import Counter

    from .checks import WARN, Finding

    mine = list(dict.fromkeys(c for c, _ in bodies(shape) or [] if c and c != "text"))
    used, owners = Counter(mine), {}
    for path in sorted((pathlib.Path(root) / "parts").glob("*.py")):
        if path.stem == part_name:
            continue
        for color in {c.lower() for c in HEX_LITERAL.findall(path.read_text(encoding="utf-8"))}:
            used[color] += 1
            owners.setdefault(color, []).append(path.stem)
    out = []
    for color in mine:
        best = max((c for c in used if _apart(c, color) < NEAR), key=lambda c: (used[c], c))
        if best == color:
            continue
        others = owners.get(best, [])
        if others:
            said = f"the {best} in {others[0] if len(others) == 1 else f'{len(others)} other parts'}"
        else:
            said = f"the {best} also on this part"
        out.append(Finding(
            "near_color", WARN,
            f'{color} is a hair off {said}, and no one owns both spools: use "{best}" so the project keeps one hex per color',
            plain=f"{color} is almost the same as {said}, so they come from one spool.",
        ))
    return out
