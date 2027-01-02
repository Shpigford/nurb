"""A STEP file as what it is: exact solids, which a part can start from.

A STEP file carries the shape itself, every plane, bore and fillet as the program that drew
it knew them, so a part made from one starts from the file and never from a redrawing of it.
What the file doesn't carry is how it was drawn. There are no sizes in it to change, only
faces, and nothing here pretends otherwise.

`import_step` is build123d's word, and models reach for it by themselves. build123d's reads
a path from wherever the process happens to run, which is never the project, so
`import_step("meshes/bracket.step")` found no file, and whoever wrote it went on to measure
triangles and draw the part again. This one reads a path the way `load_mesh` does.
"""

import functools
import hashlib
import pathlib
import unicodedata

SUFFIXES = (".step", ".stp")

# How many files stay read. A part runs again on every save and the file never changes, and
# a board of a few thousand faces takes seconds to read.
KEPT = 4

# How many of its bodies are named to an agent.
NAMED = 20


# What a body wears when its file has colors and gives this one none: the off-white of nurb's own colors for pieces, as in
# tints.py. A file without any color looks like every other design.
PLAIN = "#e6e1d8"


def _open(path):
    """The file as the kernel keeps it, with its names and colors: (shapes, colors, the document they are in)."""
    from nanocct.STEPCAFControl import STEPCAFControl_Reader
    from nanocct.TCollection import TCollection_ExtendedString
    from nanocct.TDocStd import TDocStd_Document
    from nanocct.XCAFDoc import XCAFDoc_DocumentTool

    doc = TDocStd_Document(TCollection_ExtendedString("XCAF"))
    reader = STEPCAFControl_Reader()
    reader.SetNameMode(True)
    reader.SetColorMode(True)
    reader.SetSHUOMode(True)  # a color on one copy of a part, deep inside an assembly
    reader.ReadFile(str(path))
    reader.Transfer(doc)
    return XCAFDoc_DocumentTool.ShapeTool_s(doc.Main()), XCAFDoc_DocumentTool.ColorTool_s(doc.Main()), doc


def _said_color(asked):
    """"#rrggbb" from whatever `asked(type, color)` finds, the surface's own before the general one."""
    from build123d import Color
    from nanocct.Quantity import Quantity_ColorRGBA
    from nanocct.XCAFDoc import XCAFDoc_ColorType as kinds

    found = Quantity_ColorRGBA()
    for kind in (kinds.XCAFDoc_ColorSurf, kinds.XCAFDoc_ColorGen):
        if asked(kind, found):
            return hexed(Color(found))
    return None


def hexed(color):
    """A build123d color as "#rrggbb"."""
    return "#" + "".join(f"{min(255, max(0, round(v * 255))):02x}" for v in tuple(color)[:3])


def _bodies(shapes, colors):
    """([(name, solid, color or None, where)], loose faces, whether there is anything at all) in the file's own order. A solid is
    as its own part was drawn, and `where` is the place the whole file gives it.

    A color can stand on one placed copy, on a body, on a part, on its faces or on an assembly, and they count in that order:
    a copy was recolored on purpose, and what an assembly says is for whatever says nothing itself. Read here, because
    build123d's reader misses a color on one body of several and gives an assembly the color of its largest face.
    """
    from build123d import Location, Shape
    from nanocct.NCollection import NCollection_Sequence
    from nanocct.TCollection import TCollection_AsciiString
    from nanocct.TDataStd import TDataStd_Name
    from nanocct.TDF import TDF_Label

    Labels = NCollection_Sequence[TDF_Label]
    out, loose, anything = [], 0, False

    def named(label, name):
        found, said = label.FindAttribute(TDataStd_Name.GetID_s()) if label.IsAttribute(TDataStd_Name.GetID_s()) else (False, None)
        said = TCollection_AsciiString(said.Get()).ToCString() if found else ""
        said = "".join(ch for ch in said if unicodedata.category(ch)[0] != "C").replace("/", "_").strip()
        # What the kernel calls a copy or a body that has no name of its own: then the name of the part around it counts.
        return name if not said or said.startswith("=>[") or name and said in ("SOLID", "COMPOUND", "COMPSOLID", "SHELL") else said

    def on(label):
        return _said_color(lambda kind, found: colors.GetColor_s(label, kind, found))

    def inside_of(path):
        """The color of one copy that only an assembly further out tells from its twins."""
        for start in range(len(path) - 1):
            labels = Labels()
            for one in path[start:]:
                labels.Append(one)
            found, use = shapes.FindSHUO_s(labels, None)
            if found and (color := on(use.Label())):
                return color
        return None

    def walk(label, above, name, inherited, path):
        nonlocal loose, anything
        part, own = label, None
        if shapes.IsReference_s(label):
            part = TDF_Label()
            shapes.GetReferredShape_s(label, part)
            own, path = on(label), (*path, label)
        at = above * Location(shapes.GetLocation_s(label))
        name, whole = named(part, name), on(part)
        inside = Labels()
        if shapes.IsAssembly_s(part):
            shapes.GetComponents_s(part, inside)
            for one in inside:
                walk(one, at, name, own or whole or inherited, path)
            return
        shape = Shape.cast(shapes.GetShape_s(part))
        faces = shape.faces()
        anything = anything or bool(faces or shape.edges())
        solids = shape.solids()
        loose += len(faces) - sum(len(solid.faces()) for solid in solids)
        shapes.GetSubShapes_s(part, inside)
        painted = {}
        for one in inside:
            if color := on(one):
                painted[shapes.GetShape_s(one)] = color
        own = inside_of(path) or own
        for solid in solids:
            color = own or painted.get(solid.wrapped) or (whole if len(solids) == 1 else None) or _mostly(solid, painted, whole) or whole or inherited
            out.append((name, solid, color, at))

    free = Labels()
    shapes.GetFreeShapes(free)
    for one in free:
        walk(one, Location(), "", None, ())
    return out, loose, anything


def _mostly(solid, painted, otherwise):
    """The color that most of a body's surface has when its faces have their own, or None when most of it has none."""
    if not painted:
        return None
    areas = {}
    for face in solid.faces():
        color = painted.get(face.wrapped, otherwise)
        areas[color] = areas.get(color, 0) + face.area
    return max(areas, key=areas.get)


def read(path):
    """([(name, solid, color or None)], how many loose faces were left out) for a STEP file, in mm."""
    found, loose = unplaced(path)
    return [(name, _placed(solid, at), color) for name, solid, color, at in found], loose


def _placed(solid, at):
    from build123d import Solid

    return Solid(solid.moved(at).wrapped)


def unplaced(path):
    """`read`, with each solid as its own part was drawn and its place in the file behind the color."""
    path = pathlib.Path(path)
    unreadable = (
        f"{path.name} could not be read as a STEP model. The download may be cut short or not a STEP file at all; "
        "download it again, or look for the same model as STL"
    )
    try:
        shapes, colors, _doc = _open(path)
        found, loose, anything = _bodies(shapes, colors)
    except Exception:
        raise ValueError(unreadable) from None
    # A file the reader cannot parse comes back as nothing rather than an error.
    if not anything:
        raise ValueError(unreadable)
    if not found:
        raise ValueError(
            f"{path.name} has no solids in it, only surfaces or lines, so it has no inside to measure or fit around. "
            "Look for a download of the same model marked solid, or use its STL instead"
        )
    return found, loose


@functools.lru_cache(maxsize=KEPT)
def _read_once(path, digest):
    return tuple(unplaced(path)[0])


def import_step(file_name, body=None, placed=True):
    """A STEP file's exact solid.

    It is in mm and where the file puts it. A relative path is read from the project, where
    a file attached in chat is kept under `meshes/`. One body comes back as a Solid. Several come back as a Compound with a child
    for each, and `body` picks one, by its number from 1 or by its name in the file. With `placed=False` that one is where its
    own part was drawn instead, which is how it lies before an assembly moves it.

    Each is shown in the color the file gives it, if it gives any, which is for looks and asks for no filament. `add_color` chooses another.
    """
    from build123d import Color, Compound, Solid

    from . import sandbox
    from .color import LOOKS
    from .meshpart import ROOT

    given, root = pathlib.Path(file_name), ROOT.get()
    path = given if given.is_absolute() or root is None else pathlib.Path(root) / given
    sandbox.refuse(path)
    if path.suffix.lower() not in SUFFIXES:
        raise ValueError(f"{given.name} is not a STEP file (.step or .stp). load_mesh() opens an STL, 3MF, OBJ, PLY, OFF or GLB")
    if not path.is_file():
        kept = sorted(
            p.relative_to(root).as_posix() for folder in ("meshes", "objects") for p in (pathlib.Path(root) / folder).glob("*")
            if p.suffix.lower() in SUFFIXES
        ) if root else []
        hint = f"This project keeps: {', '.join(kept)}." if kept else "This project keeps no STEP file yet; one attached in chat is kept under meshes/."
        raise ValueError(f"no STEP file at {given.as_posix()}. {hint}")
    with path.open("rb") as file:
        found = _read_once(path, hashlib.file_digest(file, "sha256").hexdigest())

    looks, colored = LOOKS.get(), any(color for _, _, color, _ in found)

    def own(name, solid, color, at):
        # A new Solid each time, so that a label or a color a part gives it stays in that build.
        out = _placed(solid, at) if placed else Solid(solid.wrapped)
        out.label = name
        if colored:
            # The kernel's own color, because build123d carries it through cuts, fillets and moves.
            out.color = Color(color or PLAIN)
            if looks is not None:
                looks.add(hexed(out.color))
        return out

    if body is None and not placed and len(found) > 1:
        raise ValueError("placed=False is for one body. Say which with body=1")
    if body is None:
        solids = [own(*one) for one in found]
        if len(solids) == 1:
            return solids[0]
        out = Compound(label=given.stem, children=solids)
        # For when all of them are cut as one, which leaves one color.
        out.color = max(solids, key=lambda solid: solid.volume).color
        return out
    names = [name for name, *_ in found]
    if isinstance(body, int) and not isinstance(body, bool) and 1 <= body <= len(found):
        return own(*found[body - 1])
    if names.count(body) == 1:
        return own(*found[names.index(body)])
    listed = ", ".join(f"{i}. {name or 'unnamed'}" for i, name in enumerate(names[:NAMED], 1)) + (", ..." if len(names) > NAMED else "")
    why = "several bodies called" if body in names else "no body"
    raise ValueError(f"{given.name} has {why} {body!r}; it holds {listed}. Pick one by its number")


def write(shape, target):
    """build123d's `export_step`, without the kernel's two repairs where they have nothing to repair. They change nothing
    then, but to find that out one of them compares every hole of a face with every other one: 34 s for 1,600 hexagons."""
    from build123d import export_step
    from nanocct.STEPCAFControl import STEPCAFControl_Writer
    from nanocct.XSControl import XSControl_WorkSession

    # The kernel keeps what one writer is told for all that come after it, also the one that `export_step` makes.
    STEPCAFControl_Writer(XSControl_WorkSession(), False).SetShapeProcessFlags(_repairs(shape))
    export_step(shape, target)


def _repairs(shape):
    """What STEP can't say about this shape as it is: a surface that is mirrored in itself, or a corner that two outlines
    of one face share, like two holes that touch. Valid solids have both."""
    from build123d.topology import downcast
    from nanocct.BRep import BRep_Tool
    from nanocct.Geom import Geom_ElementarySurface, Geom_RectangularTrimmedSurface
    from nanocct.ShapeProcess import ShapeProcess
    from nanocct.TopAbs import TopAbs_ShapeEnum as kinds

    repairs = set()
    for face in _in(shape.wrapped, kinds.TopAbs_FACE) if shape.wrapped else ():
        surface = BRep_Tool.Surface_s(downcast(face))
        while isinstance(surface, Geom_RectangularTrimmedSurface):
            surface = surface.BasisSurface()
        if isinstance(surface, Geom_ElementarySurface) and not surface.Position().Direct():
            repairs.add(ShapeProcess.Operation.DirectFaces)
        wires = _in(face, kinds.TopAbs_WIRE)
        if len(wires) > 1 and sum(len(_in(wire, kinds.TopAbs_VERTEX)) for wire in wires) > len(_in(face, kinds.TopAbs_VERTEX)):
            repairs.add(ShapeProcess.Operation.SplitCommonVertex)
    return repairs


def _in(shape, kind):
    """Each of these in a shape once."""
    from nanocct.NCollection import NCollection_IndexedMap
    from nanocct.TopExp import TopExp
    from nanocct.TopoDS import TopoDS_Shape
    from nanocct.TopTools import TopTools_ShapeMapHasher

    found = NCollection_IndexedMap[TopoDS_Shape, TopTools_ShapeMapHasher]()
    TopExp.MapShapes_s(shape, kind, found)
    return found
