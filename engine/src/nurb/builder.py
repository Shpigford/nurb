"""Load a part file, build it, turn it into something a browser can show."""

import atexit
import collections
import contextlib
import copy
import functools
import hashlib
import importlib.util
import locale
import pathlib
import re
import sys
import time
from dataclasses import replace
from types import SimpleNamespace

import numpy as np

from . import board_paint, making, progress, text, tints
from .sides import Z_UP


class BuildError(Exception):
    pass


# What a bridge surface multiplies the part color by in the viewer. Blue, because that
# is what every slicer's preview paints bridges, so the association is already learned.
BRIDGE_TINT = (89, 166, 255, 255)


class UnknownParams(BuildError):
    """An override named a parameter the part does not declare.

    Its own type because the viewer has to tell this apart from a real build failure:
    a slider left on a parameter that a later edit renamed is the file moving on, not
    the part breaking, and reporting it as a broken part names a parameter the user
    never typed.
    """

    def __init__(self, names):
        self.names = sorted(names)
        super().__init__(f"unknown parameter(s): {', '.join(self.names)}")


@functools.lru_cache(maxsize=8192)
def _parents(file):
    # Cache the path, never the ownership decision. A later build can add a root
    # that owns a module already imported. A project's venv stays loaded.
    path = pathlib.Path(file)
    return frozenset() if "site-packages" in path.parts else frozenset(path.parents)


# Every project folder a part has loaded from in this process.
_roots = set()


def of_a_project(module):
    file = getattr(module, "__file__", None)
    return bool(file) and not _roots.isdisjoint(_parents(file))


def forget():
    """Forget every project's own modules, so that a changed shared file, or one that it imports, is read again."""
    for name, module in list(sys.modules.items()):
        if name.partition(".")[0] != "nurb" and not name.startswith("_nurb_part_") and of_a_project(module):
            del sys.modules[name]


def load(path):
    """Import a part file fresh and return its @part function."""
    path = pathlib.Path(path).resolve()
    root = path.parent.parent if path.parent.name == "parts" else path.parent
    _roots.add(root)
    # Forget every project's own modules, so editing a shared one lands on the next
    # rebuild, and one a part imported while its function ran, after the last load,
    # cannot answer another project's `from system import`. Never nurb itself, and
    # never a part module still loading (an assembly placing a sibling pops its own).
    forget()
    modname = f"_nurb_part_{path.stem}_{time.time_ns()}"
    spec = importlib.util.spec_from_file_location(modname, path)
    if spec is None or spec.loader is None:
        raise BuildError(f"cannot load {path}")
    mod = importlib.util.module_from_spec(spec)
    sys.modules[modname] = mod
    written = sys.dont_write_bytecode
    sys.dont_write_bytecode = True  # keep __pycache__ out of the user's parts/
    sys.path.insert(0, str(root))  # so a part can `from system import ...`
    try:
        spec.loader.exec_module(mod)
    finally:
        sys.dont_write_bytecode = written
        sys.path.remove(str(root))
        sys.modules.pop(modname, None)

    import build123d

    from . import stepfile

    # `from build123d import *` below nurb's own brings back build123d's, which never looks in the project.
    if vars(mod).get("import_step") is build123d.import_step:
        mod.import_step = stepfile.import_step

    for value in vars(mod).values():
        if callable(value) and hasattr(value, "_nurb"):
            return value
    raise BuildError(f"no @part function in {path.name}")


def _kind(value):
    """What control this parameter can carry.

    Read off the declared default, never off the current value: a float parameter whose
    slider happens to be sitting on 2 would otherwise report `int` and come back after a
    reload with an integer slider, which is the distinction this exists to preserve.

    bool before int, because bool is an int subclass and a checkbox is not a slider.
    """
    if isinstance(value, bool):
        return "bool"
    if isinstance(value, int):
        return "int"
    if isinstance(value, float):
        return "float"
    if isinstance(value, str):
        return "str"
    return "other"


def _safe(value):
    """A parameter value the payload can carry.

    A default can be any Python object, and one that json cannot encode would take the
    whole websocket message down with it rather than just its own row.
    """
    if isinstance(value, (bool, int, float, str)) or value is None:
        return value
    return repr(value)


def describe(defn, values):
    """One row per parameter: what the file declares, what a build uses, what control it
    can carry. The keyword defaults are the parameters, so this is derived, never
    declared, and it needs no build: a part the kernel crashed on still gets its sliders."""
    rows = []
    for name, default in defn.params.items():
        row = {
            "name": name,
            "default": _safe(default),
            "value": _safe(values[name]),
            "kind": _kind(default),
            "doc": defn.docs.get(name),
        }
        if name in defn.choices:
            row["kind"] = "choice"
            row["options"] = defn.choices[name]
            if name in defn.fonts:
                row["font"] = True
        elif name in defn.colors:
            row["kind"] = "color"
        elif name in defn.artworks:
            row["kind"] = "artwork"
        elif name in defn.layouts:
            row["kind"] = "layout"
        rows.append(row)
    return rows


@contextlib.contextmanager
def recording(path):
    """What the vocabulary records while a part file runs, all of it empty and apart from any other run's."""
    from .compartments import BUILT
    from .gears import TEETH
    from .gridfinity import USED
    from .holes import HARDWARE
    from .channels import CHANNELS
    from .color import LOOKS
    from .seats import HOOKS
    from .snaps import SNAPS
    from .threads import THREADS
    from .hand import DONE
    from .making import MARKS
    from .springs import SPRINGS
    from .pegboards import PEGBOARDS
    from .systems import FITS
    from . import fit_rooms
    from .measurements import STEPPED
    from .mesh import MENDED
    from .meshpart import ROOT
    from .polish import LOG
    from .printsettings import PRINT, Print

    path = pathlib.Path(path).resolve()
    # A part names a kept mesh by its place in the project, so the project root is
    # what `load_mesh` resolves against, wherever the engine copied the project to.
    # Set before the module runs, because a mesh loaded once at the top of a part file
    # or a shared one is the natural way to write it.
    token = ROOT.set(path.parent.parent if path.parent.name == "parts" else path.parent)
    log = LOG.set([])
    by_hand = DONE.set([])
    marks = MARKS.set(set())
    looks = LOOKS.set(set())
    # Open before the module runs, so a `fit_steps` call at the top of the file counts too.
    stepped = STEPPED.set({})
    teeth = TEETH.set(set())
    hardware = HARDWARE.set([])
    snaps = SNAPS.set([])
    hooks = HOOKS.set(set())
    threads = THREADS.set(set())
    channels = CHANNELS.set([])
    springs = SPRINGS.set([])
    pegboards = PEGBOARDS.set([])
    fits = FITS.set([])
    mended = MENDED.set({})
    grid = USED.set([])
    built = BUILT.set([])
    printing = PRINT.set(Print())
    try:
        with fit_rooms.recording(path):
            yield
    finally:
        SNAPS.reset(snaps)
        HOOKS.reset(hooks)
        THREADS.reset(threads)
        CHANNELS.reset(channels)
        SPRINGS.reset(springs)
        PEGBOARDS.reset(pegboards)
        FITS.reset(fits)
        MENDED.reset(mended)
        USED.reset(grid)
        BUILT.reset(built)
        HARDWARE.reset(hardware)
        PRINT.reset(printing)
        LOG.reset(log)
        DONE.reset(by_hand)
        MARKS.reset(marks)
        LOOKS.reset(looks)
        STEPPED.reset(stepped)
        TEETH.reset(teeth)
        ROOT.reset(token)


def build(path, overrides=None, draft=False):
    """Build a part. Returns (shape, params, milliseconds).

    `params` is one row per parameter: what the file declares, what this build used,
    and what kind of control it can carry. The keyword defaults are the parameters, so
    this list is derived, never declared.
    """
    from .compartments import BUILT
    from .gears import TEETH, Teeth
    from .gridfinity import USED
    from .holes import HARDWARE
    from .channels import CHANNELS
    from .color import keep_looks
    from .seats import HOOKS
    from .snaps import SNAPS
    from .threads import THREADS
    from .hand import DONE
    from .springs import SPRINGS
    from .pegboards import PEGBOARDS
    from . import fit_rooms
    from .systems import FITS, settled
    from .mesh import MENDED
    from .polish import LOG
    from .printsettings import PRINT

    path = pathlib.Path(path).resolve()
    with recording(path):
        shape, params, ms = _build(path, overrides, draft)
        if getattr(shape, "is_empty", False):
            # Nothing is left to carry hardware, settings or a frame, and build123d
            # 0.12 on refuses to give an empty shape a location. The solids rule reports it.
            return shape, params, ms
        keep_looks(shape)
        if LOG.get():
            shape._nurb_polish = LOG.get()
        if DONE.get():
            shape._nurb_hand = DONE.get()
        if TEETH.get():
            shape._nurb_teeth = Teeth(TEETH.get())
        if HARDWARE.get() and shape is not None:
            # fasten() worked in the part's own frame, so a move the part made of its
            # finished body afterwards counts as a move, like one an assembly makes.
            shape._nurb_hardware = Hardware(HARDWARE.get())
        if SNAPS.get() and shape is not None:
            # Like the hardware, in the part's own frame: a later move of the whole part counts.
            shape._nurb_snaps = list(SNAPS.get())
        if HOOKS.get() and shape is not None:
            shape._nurb_seat_hooks = sorted(HOOKS.get())
        if THREADS.get() and shape is not None:
            shape._nurb_threads = sorted(THREADS.get())
        if CHANNELS.get() and shape is not None:
            shape._nurb_channels = list(CHANNELS.get())
        if SPRINGS.get() and shape is not None:
            shape._nurb_springs = list(SPRINGS.get())
        if PEGBOARDS.get() and shape is not None:
            # In the frame the part was built in, like the hardware.
            shape._nurb_pegboards = list(PEGBOARDS.get())
        if FITS.get() and shape is not None:
            shape._nurb_fits = settled(shape, FITS.get())
        if MENDED.get() and shape is not None:
            shape._nurb_mended = MENDED.get()
        fit_rooms.keep(shape)
        if USED.get() and shape is not None:
            shape._nurb_grid = USED.get()
        if BUILT.get() and shape is not None:
            shape._nurb_compartments = BUILT.get()
        held = PRINT.get()
        if (held.vase or held.supports or held.regions or held.pauses) and shape is not None:
            from .meshpart import Mesh

            if held.pauses and (getattr(shape, "_nurb_scene", None) is not None or getattr(shape, "_nurb_pieces", None)):
                raise ValueError("Call pause_at inside the individual part that holds the pocket")
            if held.pauses and max(held.pauses) >= shape.bounding_box().size.Z:
                raise ValueError("pause_at needs a height below the top of the print, measured from the bed")
            if held.regions and isinstance(shape, Mesh):
                raise ValueError("print_settings regions need a solid part, and this one is a mesh: leave out the region settings, or model it as a solid")
            # Like the hardware, the regions are in the part's frame and follow its moves.
            # A Mesh takes no regions and has no location, so a vase mesh carries no frame.
            held.frame = getattr(shape, "location", None)
            shape._nurb_print = held
        return shape, params, ms


class Hardware:
    """What fasten() placed in a part, in the frame the part was built in.

    It rides on the shape as an attribute, which survives Pos() and rotate() but not
    the move itself, so `placed_hardware` applies the shape's location to it. A record
    that is already `placed` stands where it is: a split part's pieces carry the move.
    """

    def __init__(self, items, placed=False):
        self.items = list(items)
        self.placed = placed


def placed_hardware(shape):
    """(spec, Location) for each piece of hardware on `shape`, where the shape is now.

    An assembly's own fasten() calls, if any, and whatever each placed part carries."""
    return [(spec, at) for _, spec, at in _hardware_by_piece(shape)]


def _hardware_by_piece(shape):
    """(piece, spec, Location): `piece` says which of an assembly's parts carries it, the
    way `_leaves` numbers them, or is "" for hardware no placed part carries."""
    out = []
    held = getattr(shape, "_nurb_hardware", None)
    if held is not None:
        # A Mesh has no location, since a move bakes into its vertices; it keeps the moves as `moved`.
        moved = shape.location if hasattr(shape, "location") else getattr(shape, "moved", None)
        if held.placed or moved is None:
            out.extend(("", spec, at) for spec, at in held.items)
        else:
            out.extend(("", spec, moved * at) for spec, at in held.items)
    scene = getattr(shape, "_nurb_scene", None)
    if scene is not None:
        # A nested assembly's pieces stay in its own frame; placing it moved only it.
        for i, solid in enumerate([h.solid for h in scene.hinges] + scene.statics):
            out.extend((f"{i}.{piece}".rstrip("."), spec, shape.location * at) for piece, spec, at in _hardware_by_piece(solid))
    return out


def hardware_nodes(shape, tolerance, up):
    """The hardware as GLB nodes, brass for inserts, rubber for O-rings and steel for the rest, magnets too.
    A circuit board is scenery the part is made for, so it is drawn as `context`."""
    from build123d import Pos

    from .holes import hardware_name, hardware_solid

    nodes = {}
    for piece, spec, at in _hardware_by_piece(shape):
        metal = {"board": "context", "insert": "hardware-brass", "oring": "hardware-rubber", "bulb": "hardware-bulb"}.get(spec["kind"], "hardware-steel")
        mouth = (at * Pos(0, 0, 0)).position
        # What stands on its place is recorded the way it faces, and the rest the way it goes in.
        stands = spec["kind"] in ("board", "lamp_socket", "bulb", "lamp_puck")
        way = (at * Pos(0, 0, -1 if stands else 1)).position - mouth
        if spec["kind"] == "nut" and spec.get("method") == "side":
            from .side_nut import MID

            mouth = (at * Pos(0, -spec["reach"], MID)).position
            way = (at * Pos(0, 1, 0)).position - at.position
        nodes.setdefault(metal, []).append(_told(
            to_mesh(at * hardware_solid(spec), tolerance, up),
            kind=spec["kind"], name=hardware_name(spec), piece=piece,
            mouth=[round(v, 4) for v in mouth], way=[round(v, 4) for v in way],
            **{k: spec[k] for k in ("method", "seat", "lip", "listed", "into", "length", "depth") if k in spec and (k in ("method", "seat", "lip", "listed") or spec["kind"] == "wall_screw")},
        ))
    return nodes


def _told(mesh, **what):
    """`mesh`, carrying what it is through every merge into a node: the `placed` metadata
    assembly instructions read single parts and screws back out of a GLB by."""
    mesh.metadata["placed"] = [{**what, "faces": len(mesh.faces)}]
    return mesh


def _merged(meshes):
    """The meshes as one, its `placed` rows in the order of its triangles."""
    import trimesh

    rows = [row for mesh in meshes for row in mesh.metadata.get("placed") or [{"faces": len(mesh.faces)}]]
    out = trimesh.util.concatenate(meshes)
    if any("kind" in row for row in rows):
        out.metadata["placed"] = rows
    if all(row.get("painted") for row in rows):
        out.metadata["sculpted"] = True
    return out


def _leaves(solid, piece, name, at=None):
    """(piece, name, solid) for every printed part in one placed solid: itself, or the parts
    of the assembly it is, numbered "2.0", "2.1" under its own place "2", where they stand now."""
    scene = getattr(solid, "_nurb_scene", None)
    if scene is None:
        yield piece, name, solid if at is None else _put(solid, at)
        return
    at = solid.location if at is None else at * solid.location
    parts = {pathlib.Path(path).stem for path in scene.uses}
    for i, inner in enumerate([h.solid for h in scene.hinges] + scene.statics):
        yield from _leaves(inner, f"{piece}.{i}", _part_name(inner, parts) or scene.alone, at)


def printed_parts(shape):
    """(piece, name, solid) for every printed part an assembly places, in the order everything
    that lists them counts them."""
    scene = shape._nurb_scene
    parts = {pathlib.Path(path).stem for path in scene.uses}
    for i, solid in enumerate([h.solid for h in scene.hinges] + scene.statics):
        yield from _leaves(solid, str(i), _part_name(solid, parts) or scene.alone)


def printing(scene):
    """[(instance, place)] for what an assembly prints. A part that says it is cut, bought or
    ordered is placed like any other and never printed, so everything that lays out, prices or
    judges prints asks here. Pieces that print together, in place, are one thing to print."""
    sets, out = in_place(scene), [(scene.stand, "stand")] if scene.stand else []  # it prints first
    if "" in sets:
        return [(sets[""], "")]
    for instance, place in zip(scene.instances, scene.places):
        if making.of(instance.solid) is not None:
            continue
        whole = next((at for at in sets if place.startswith(f"{at}.")), None)
        if whole is None:
            cut = scene.cut.get(id(instance.solid))
            out += [
                (replace(instance, solid=piece, piece=f"{instance.piece}.{n}".lstrip("."), cut=True), place) for n, piece in enumerate(cut, 1)
            ] if cut else [(instance, place)]
        elif (sets[whole], whole) not in out:
            out.append((sets[whole], whole))
    # Pieces drawn in a smaller assembly itself have no instance to stand for them, and print together all the same.
    drawn = [(whole, at) for at, whole in sets.items() if (whole, at) not in out]
    return sorted(out + drawn, key=lambda one: [] if one[1] == "stand" else [int(n) for n in one[1].split(".")]) if drawn else out


def in_place(scene, at=""):
    """{place: instance} for what prints in place as one object: the assembly itself, at "", or
    smaller ones inside it."""
    if scene.whole is not None:
        return {at: scene.whole}
    out = {}
    for i, solid in enumerate([h.solid for h in scene.hinges] + scene.statics):
        if (inner := getattr(solid, "_nurb_scene", None)) is not None:
            out.update(in_place(inner, f"{at}.{i}".lstrip(".")))
    return out


def lies(instance):
    """The settings one printed piece is judged with and laid on the bed by: its card's."""
    from . import checks

    ctx = instance.ctx or checks.card_or_default(instance.path)
    return replace(ctx, up=Z_UP) if instance.cut else ctx


def called(instance):
    """What one printed piece of an assembly is called: its part, and which piece of it."""
    return pathlib.Path(instance.path).stem + (f" piece {instance.piece}" if instance.piece else "")


def made_like(leaf, bodies):
    """The same for two placed parts only when they print the same: two calls of one part that
    came out different are two things to print. A hole that only moved shifts the center by microns."""
    from . import checks

    volume, center = checks.kept(leaf, "middle", lambda: (leaf.volume, tuple(leaf.moved(leaf.location.inverse()).center())))
    return [round(volume, 1), *(round(v, 3) + 0.0 for v in center), *(str(color) for color, _ in bodies)]


def _put(solid, at):
    """`solid` moved by `at`, still carrying what its build recorded on it."""
    out = copy.copy(solid)
    out.location = at * solid.location
    return out


def _part_name(solid, parts):
    """The part use() placed `solid` from, or "" for one made in the assembly itself: anyone
    can set a label by hand. use() labels with the name asked for, which may have dashes."""
    name = (getattr(solid, "label", "") or "").replace("-", "_")
    return name if name in parts else ""


def _build(path, overrides, draft):
    fn = load(path)
    defn = fn._nurb
    kwargs = dict(defn.params)
    if overrides:
        unknown = set(overrides) - set(kwargs)
        if unknown:
            raise UnknownParams(unknown)
        kwargs.update(overrides)
    call = dict(kwargs)
    if defn.accepts_draft:
        call["draft"] = draft

    params = describe(defn, kwargs)

    from .color import follow
    from .measurements import STEPPED

    started = time.perf_counter()
    from .grip import DRAFT
    from .inplace import JOINTS

    token = text.DRAWN.set([])
    from . import fit_rooms, reading, sdf

    writing = reading.WRITTEN.set([])
    drafting = DRAFT.set(draft)
    hinged = JOINTS.set([])
    try:
        shape = fn(**call)
        if isinstance(shape, sdf.Field):
            shape = shape.mesh()
        making.settled(shape)
        follow(shape)
        shape = fit_rooms.loose(shape)
        # Letters put on pieces that were joined afterwards are still letters: found
        # again here, they keep their color and stay out of the geometry rules.
        if shape is not None and text.lettering(shape) is None and not hasattr(shape, "_nurb_pieces") and not hasattr(shape, "_nurb_scene"):
            if getattr(shape, "_nurb_in_place", None):
                # Each body of a print-in-place set is judged alone, so each keeps its own letters.
                from .inplace import bodies

                held = bodies(shape)
                for body in held:
                    found = text.recovered(body)
                    if found is not None:
                        body._nurb_text = found
                shape._nurb_bodies = (shape.location, held)
            else:
                found = text.recovered(shape)
                if found is not None:
                    shape._nurb_text = found
        if shape is not None and not hasattr(shape, "_nurb_scene"):
            reading.settle(shape)
    except Exception as exc:
        # A refused or broken build still needs to describe the attempted values: they
        # are the controls the parameter panel offers to get back to a part that builds.
        exc._nurb_params = params
        raise
    finally:
        text.DRAWN.reset(token)
        reading.WRITTEN.reset(writing)
        DRAFT.reset(drafting)
        JOINTS.reset(hinged)
    steps = STEPPED.get()
    elapsed = (time.perf_counter() - started) * 1000
    if shape is None:
        raise BuildError(f"{defn.name}() returned None")
    if steps:
        shape._nurb_fit_steps = steps
    drive = getattr(getattr(shape, "_nurb_scene", None), "drive", None)
    if drive is not None:
        # The slider spans the range the drive claims, the range the sweep checks.
        for row in params:
            if row["name"] == drive.param:
                row.update(min=drive.lo, max=drive.hi)

    return shape, params, elapsed


class _Facets:
    """One shape's triangles where it was modeled, before anything placed it."""

    def __init__(self, points, faces, flats, owner=None, off=None):
        self.points = points  # (n, 3), split at every B-rep face
        self.faces = faces  # (m, 3)
        self.flats = flats  # (first node, how many, outward normal) per flat B-rep face
        self.owner = owner  # (m,), which B-rep face each triangle is of
        self.off = off  # how far the triangles of each B-rep face lie off it, 0 where it is flat
        self.of = None  # what it is the triangles of, said by its contents: see `_facets_of`
        self.manifold = None  # the same as a closed solid, once the motion check asks
        self.body = None  # and what it can be asked about other shapes near it: see `gaps.Body`
        self.says = None  # and what `clashes` knows them by: (digest, low corner, high corner)

    def __getstate__(self):
        return {**vars(self), "manifold": None, "body": None}  # made again when they are asked for


# Meshing is most of what an assembly costs once its parts are built: 42 pieces were meshed
# again, at two tolerances, for a change to the words on one tag. A placed part shares its
# OCCT shape with every other placement of it and with the next build, and a changed part is
# a new one, so the shape itself says whether its triangles still hold.
_facets = {}  # (TShape, orientation, tolerance, angular) -> _Facets, the last used last
FACETS_KEPT = 3_000_000  # points, which is about 200 MB
atexit.register(_facets.clear)  # before the kernel goes, or it reports every shape as a leak


COARSE = 0.1  # mm, what the page is drawn at
FILE = 0.01  # mm, and a 3MF
STL_ANGLE = 0.2  # rad, and a 3MF has 0.1

def drawn_as(shape, points, faces):
    """Have a shape drawn, and looked at for clashes, as these triangles, when its own faces are only there for the kernel:
    a piece of leather with its stitch holes, whose solid has none. They are where the shape is before it is moved, and
    go with it wherever it goes. Returns the shape."""
    points = np.asarray(points, dtype=float)
    held = shape._nurb_drawn = _Facets(points, np.asarray(faces, dtype=np.int64), [])
    held.of = hashlib.blake2b(points.tobytes() + held.faces.tobytes(), digest_size=16).digest(), COARSE, 0.1
    return shape


def _angle_decides(shape):
    """Whether a finer tolerance changes nothing, because turning 0.1 rad at a time is already finer than it asks for.
    That is so where every curve is a circle, and most of what costs time to mesh is small holes. Under 0.3 mm the
    kernel's own shortest edge comes in, which follows the tolerance. Tried on 60,000 cones, from steep to nearly flat."""
    from build123d import GeomType

    from .checks import kept

    def ask():
        flat = {GeomType.PLANE, GeomType.CYLINDER, GeomType.CONE}
        return all(f.geom_type in flat for f in shape.faces()) and all(
            e.geom_type == GeomType.LINE or e.geom_type == GeomType.CIRCLE and 0.3 <= e.radius <= 7 for e in shape.edges())

    return kept(shape, "angle decides", ask)


def _facets_of(shape, tolerance, angular):
    from build123d import Location
    from nanocct.BinTools import BinTools
    from nanocct.BRepTools import BRepTools

    if (own := getattr(shape, "_nurb_drawn", None)) is not None:
        return own
    if tolerance < COARSE and angular == 0.1 and _angle_decides(shape):
        tolerance = COARSE  # the same triangles, which the page has drawn already
    key = (shape.wrapped.TShape(), shape.wrapped.Orientation(), tolerance, angular)
    held = _facets.pop(key, None)
    if held is None:
        still = copy.copy(shape)
        still.location = Location()
        # A design that draws a cable or a tube by itself makes a new shape at every build, and most often of the very same
        # curves. The kernel makes the same triangles of those again, only slowly.
        BRepTools.Clean_s(still.wrapped)
        of = hashlib.blake2b(BinTools.Write_s(still.wrapped), digest_size=16).digest(), tolerance, angular
        held = next((f for f in _facets.values() if f.of == of), None) or _facet(still, tolerance, angular)
        held.of = of
        room = FACETS_KEPT - len(held.points)
        kept = sum(len(f.points) for f in _facets.values())
        while _facets and kept > room:
            kept -= len(_facets.pop(next(iter(_facets))).points)
    _facets[key] = held
    return held


def _facet(shape, tolerance, angular):
    """Vertices and triangles, read straight out of OCCT.

    This is what `Shape.tessellate` does, without a Python call per node and per triangle:
    OCCT's own arrays are read whole. The winding flip on a reversed face and the per-face
    vertex offset match it deliberately.
    """
    from build123d import GeomType
    from nanocct.BRep import BRep_Tool
    from nanocct.BRepLib import BRepLib
    from nanocct.BRepTools import BRepTools
    from nanocct.GeomLib import GeomLib_IsPlanarSurface
    from nanocct.TopAbs import TopAbs_Orientation
    from nanocct.TopLoc import TopLoc_Location

    # Triangles left by a finer request would answer this one, and then what a part looks
    # like would depend on what had been asked about it before.
    BRepTools.Clean_s(shape.wrapped)
    every = shape.faces()
    plates = _plates(every, tolerance, angular)
    if not plates:
        shape.mesh(tolerance, angular)
    BRepLib.UpdateDeflection_s(shape.wrapped)  # each face says what it was asked for until this measures it
    points, faces, flats, offset = [], [], [], 0
    off = np.zeros(len(every))
    # Never off bounding_box() in here: that call quietly destroys the cached triangulation,
    # at shape and face level both, and the symptom is an empty mesh with no error anywhere.
    for at, face in enumerate(every):
        if at in plates:
            nodes, triangles = plates[at]
            flats.append((offset, len(nodes), tuple(face.normal_at(face.center()))))
            points.append(nodes)
            faces.append(triangles + offset)
            offset += len(nodes)
            continue
        loc = TopLoc_Location()
        poly = BRep_Tool.Triangulation_s(face.wrapped, loc)
        if poly is None:  # a face OCCT declined to triangulate takes no vertices with it
            points.append(np.zeros((0, 3)))
            faces.append(np.zeros((0, 3), dtype=np.int64))
            continue
        nodes = np.array(poly.MapNodeArray(), dtype=np.float64).reshape(-1, 3)
        if not loc.IsIdentity():
            nodes = _moved(nodes, loc)
        triangles = np.array(poly.MapTriangleArray(), dtype=np.int64).reshape(-1, 3) - 1
        if face.wrapped.Orientation() == TopAbs_Orientation.TopAbs_REVERSED:
            triangles = triangles[:, [0, 2, 1]]
        try:
            if face.geom_type == GeomType.PLANE:
                flats.append((offset, len(nodes), tuple(face.normal_at(face.center()))))
        except Exception:
            pass
        # A loft's flat sides are flat too, and the kernel measures those along their lines, which are spaced unevenly.
        if not GeomLib_IsPlanarSurface(BRep_Tool.Surface_s(face.wrapped), 1e-6).IsPlanar():
            off[at] = poly.Deflection()
        points.append(nodes)
        faces.append(triangles + offset)
        offset += len(nodes)
    if not offset:
        return _Facets(np.zeros((0, 3)), np.zeros((0, 3), dtype=np.int64), [], np.zeros(0, dtype=np.int64), off)
    owner = np.repeat(np.arange(len(points)), [len(n) for n in points])
    points, faces = np.concatenate(points), np.concatenate(faces)
    # OCCT duplicates a node where a face meets itself (a cylinder's seam), and which
    # duplicate a triangle names differs between x86 and arm64. Naming the first one
    # everywhere keeps the GLB bytes the same on every machine.
    order = np.lexsort((points[:, 2], points[:, 1], points[:, 0], owner))
    new = np.ones(len(order), dtype=bool)
    new[1:] = (owner[order[1:]] != owner[order[:-1]]) | (points[order[1:]] != points[order[:-1]]).any(axis=1)
    first = np.empty(len(order), dtype=np.int64)
    first[order] = order[new][np.cumsum(new) - 1]  # lexsort is stable, so a run starts with its lowest index
    faces = first[faces]
    # OCCT can emit a triangle whose nodes are distinct indices at the same xyz (a zero-area
    # needle). Named alike now, they show.
    a, b, c = faces.T
    real = (a != b) & (b != c) & (c != a)
    return _Facets(points, faces[real], flats, owner[faces[real, 0]], off)


MANY_HOLES = 24


def _plates(faces, tolerance, angular):
    """The flat faces with many holes, by their place in the list, as (points, triangles) of their own, once all others have
    theirs from the kernel. Empty where there are none, or when one of them has to be left to the kernel after all.

    The kernel puts one corner after the other into a flat face and looks for its triangle among all that are there, so its
    time grows with the square of the holes: 11 s for one side of a plate with 625 of them. The corners are known from the
    walls of the holes, and to cut the outline between them takes a tenth of a second."""
    from build123d import Compound, GeomType

    crowded = [i for i, face in enumerate(faces) if face.geom_type == GeomType.PLANE and len(face.wires()) > MANY_HOLES]
    if not crowded:
        return {}
    others = [face for i, face in enumerate(faces) if i not in set(crowded)]
    if not others:
        return {}
    Compound(others).mesh(tolerance, angular)
    plates = {i: _plate(faces[i]) for i in crowded}
    return plates if all(plates.values()) else {}


def _plate(face):
    """A flat face cut into triangles between the corners its neighbors have along its edges, or None when they don't make whole outlines."""
    import manifold3d
    from nanocct.BRepTools import BRepTools_WireExplorer

    way = np.array(tuple(face.normal_at(face.center())))
    side = np.cross(way, np.eye(3)[np.abs(way).argmin()])
    side /= np.linalg.norm(side)
    flat = np.stack([side, np.cross(way, side)], axis=1)
    loops, areas = [], []
    for wire in face.wires():
        run = []
        for edge in BRepTools_WireExplorer(wire.wrapped, face.wrapped):
            points = _along(edge)
            if points is None or run and np.abs(run[-1][-1] - points[0]).max() > 1e-4:
                return None
            run.append(points)
        if not run or np.abs(run[-1][-1] - run[0][0]).max() > 1e-4:
            return None
        loop = np.concatenate([points[:-1] for points in run])
        x, y = (loop @ flat).T
        loops.append(loop)
        areas.append(float(x @ np.roll(y, -1) - y @ np.roll(x, -1)) / 2)
    outer = int(np.argmax(np.abs(areas)))
    loops = [loop if (area > 0) == (i == outer) else loop[::-1] for i, (loop, area) in enumerate(zip(loops, areas))]
    points = np.concatenate(loops)
    if len(np.unique(np.round(points, 6), axis=0)) < len(points):
        return None  # two holes touch, so one corner belongs to both outlines
    triangles = np.asarray(manifold3d.triangulate([loop @ flat for loop in loops], allow_convex=False), dtype=np.int64).reshape(-1, 3)
    a, b, c = (points @ flat)[triangles].swapaxes(0, 1)
    sizes = ((b - a)[:, 0] * (c - a)[:, 1] - (b - a)[:, 1] * (c - a)[:, 0]) / 2
    whole = 2 * abs(areas[outer]) - sum(map(abs, areas))
    # Triangles that turn over or lie on each other show in the sum, and the sides that only one triangle has are the outline.
    if abs(np.abs(sizes).sum() - whole) > 1e-6 * whole + 1e-6 or sizes.min() < -1e-6:
        return None
    count = len(points)
    there, back = (np.sort((triangles[:, one] * count + triangles[:, other]).ravel()) for one, other in (([0, 1, 2], [1, 2, 0]), ([1, 2, 0], [0, 1, 2])))
    starts = np.cumsum([0, *map(len, loops)])
    outline = np.concatenate([np.arange(a, b) * count + np.roll(np.arange(a, b), -1) for a, b in zip(starts, starts[1:])])
    once = len(np.unique(there)) == len(there)
    return (points, triangles) if once and np.array_equal(np.setdiff1d(there, back), np.sort(outline)) else None


def _along(edge):
    """The points along an edge, the way it runs here, as a face beside it has them. A straight one may have none, and has two ends."""
    from build123d import Edge, GeomType
    from nanocct.BRep import BRep_Tool
    from nanocct.TopAbs import TopAbs_Orientation
    from nanocct.TopLoc import TopLoc_Location

    at = TopLoc_Location()
    line, triangles = BRep_Tool.PolygonOnTriangulation_s(edge, at)
    if line is not None:
        nodes = np.array(triangles.MapNodeArray(), dtype=np.float64).reshape(-1, 3)
        points = nodes[[line.Node(i) - 1 for i in range(1, line.NbNodes() + 1)]]
        if not at.IsIdentity():
            points = _moved(points, at)
    elif Edge(edge).geom_type == GeomType.LINE:
        points = np.array([tuple(Edge(edge).position_at(t)) for t in (0, 1)])
        return points
    else:
        return None
    return points[::-1] if edge.Orientation() == TopAbs_Orientation.TopAbs_REVERSED else points


def _moved(points, location):
    at = location.Transformation()
    turn = np.array([[at.Value(r, c) for c in (1, 2, 3)] for r in (1, 2, 3)])
    return points @ turn.T + [at.Value(r, 4) for r in (1, 2, 3)]


def _triangulate(shape, tolerance, up=(0, 0, 1), angular=0.1):
    """Vertices, triangles and tints of a shape where it stands: see `_facet`."""
    from build123d import Vector

    # A part whose last cut removed everything has nothing to mesh, and build123d
    # refuses to try. The `solids` rule has the words for it.
    if shape.is_empty:
        return [], [], []
    held = _facets_of(shape, tolerance, angular)
    points, at, turn = held.points, shape.location.wrapped, None
    if not at.IsIdentity():
        at = at.Transformation()
        turn = np.array([[at.Value(r, c) for c in (1, 2, 3)] for r in (1, 2, 3)])
        points = points @ turn.T + [at.Value(r, 4) for r in (1, 2, 3)]
    # Flat ceilings above the bed get tinted, the way a slicer previews bridges: these
    # are the surfaces the printer lays on air, and they are otherwise invisible in a
    # shaded render. This is how a stepped counterbore shows its work: the sacrificial
    # shelves light up where a naive pocket shows one floating ceiling. The colors are
    # multipliers over the viewer's material, so white is "no tint".
    up = np.array(tuple(Vector(*up).normalized()))
    colors = np.full((len(points), 4), 255, dtype=np.uint8)
    if len(points) and held.flats:
        normals = np.array([normal for *_, normal in held.flats])
        down = (normals if turn is None else normals @ turn.T) @ up < -0.97
        height = points @ up
        bed = height.min()
        for i in np.flatnonzero(down):
            start, count, _ = held.flats[i]
            if height[start : start + count].min() > bed + 1e-4:
                colors[start : start + count] = BRIDGE_TINT
    return points, held.faces, colors


def face_triangles(face):
    """One face's triangles, as a flat vertex list ready for a BufferGeometry.

    Read the way `_facet` reads, from the triangulation OCCT cached:
    whoever asks has just meshed the whole shape, so an empty answer means a face OCCT
    declined, not a missing meshing pass.
    """
    from nanocct.BRep import BRep_Tool
    from nanocct.TopAbs import TopAbs_Orientation
    from nanocct.TopLoc import TopLoc_Location

    loc = TopLoc_Location()
    poly = BRep_Tool.Triangulation_s(face.wrapped, loc)
    if poly is None:
        return []
    trsf = loc.Transformation()
    reverse = face.wrapped.Orientation() == TopAbs_Orientation.TopAbs_REVERSED
    nodes = []
    for i in range(1, poly.NbNodes() + 1):
        node = poly.Node(i).Transformed(trsf)
        nodes.append((node.X(), node.Y(), node.Z()))
    out = []
    triangles = poly.Triangles()
    for i in range(1, poly.NbTriangles() + 1):
        tri = triangles.Value(i)
        a, b, c = tri.Value(1), tri.Value(2), tri.Value(3)
        if reverse:
            b, c = c, b
        for corner in (a, b, c):
            out.extend(nodes[corner - 1])
    return out


def to_mesh(shape, tolerance=0.1, up=(0, 0, 1), angular=0.1):
    """Tessellate to a triangle mesh.

    process=False matters: OCCT already splits vertices at face boundaries, which
    is exactly the layout we want (crisp edges, smooth curves). Letting trimesh
    weld them merges the box corners and smears the normals across perpendicular
    faces, which renders as a shadeless blob.
    """
    import trimesh
    from .meshpart import Mesh, shaded

    # A mesh part is triangles already: the viewer, the plate and the ghost read it as is.
    if isinstance(shape, Mesh):
        return shaded(shape)
    points, faces, colors = _triangulate(shape, tolerance, up, angular)
    faces = np.array(faces, dtype=np.int64).reshape(-1, 3)
    if len(faces):
        # OCCT emits the same triangles on every platform but starts a triple at a
        # different corner on x86 than on arm64. Rotating each to its lowest index
        # (orientation intact) and sorting the list makes the GLB bytes, and so the
        # hash a desktop pushes and the hash the worker computes, one number.
        start = faces.argmin(axis=1)
        rows = np.arange(len(faces))
        faces = np.stack([faces[rows, (start + j) % 3] for j in range(3)], axis=1)
        faces = faces[np.lexsort(faces.T[::-1])]
    mesh = trimesh.Trimesh(
        vertices=np.array(points, dtype=np.float64).reshape(-1, 3),
        faces=faces,
        vertex_colors=np.array(colors, dtype=np.uint8).reshape(-1, 4),
        process=False,
    )
    # A part whose last cut removed everything tessellates to nothing, and asking
    # trimesh for normals over zero triangles raises out of numpy rather than
    # returning an empty answer. The `solids` rule has words for this part; a
    # dev-loop traceback from inside the mesher is not those words.
    if len(mesh.faces):
        # Populated before export, or the GLB ships without normals. Rounded because
        # the cross products behind them differ in the last bit between an arm64 Mac
        # and the x86 worker, and a GLB hash is only worth pushing if the desktop and
        # the worker compute the same one. `+ 0.0` turns a rounded -0.0 into 0.0.
        mesh.vertex_normals = np.round(mesh.vertex_normals, 6) + 0.0
    return mesh


def to_glb(shape, tolerance=0.1, up=(0, 0, 1)):
    return glb_with_mesh(shape, tolerance, up)[0]


def glb_with_mesh(shape, tolerance=0.1, up=(0, 0, 1)):
    """The viewer GLB and, when meshed as one part, its original triangles for checks.

    A part is one blob, or one node per filament when it carries text or
    color; an assembly is one set of those per piece it places.

    The scene rides on the compound the same way checks.run reads it: an attribute,
    not an import, so this file stays ignorant of how assemblies work. The node
    names are the contract with every reader: `part`, `text`, and `color-<rrggbb>-<i>`
    for a body in its own color, `body-<i>-<tint>` for one body of a print-in-place part,
    with `body` in its extras for the page to swing it by,
    `color-<rrggbb>-paint` for what is printed on a bought part (board_paint.py), with `painted` in its `placed` rows,
    `context` for scenery, `context@@<i>` for a stand-in that moves with the assembly or one whose colors the design gives,
    in `look` in its extras, {"color", "clear"}, and `hardware-brass`,
    `hardware-steel`, `hardware-rubber` and `hardware-bulb` for the inserts, screws, O-rings and bulbs placed, which are never printed. An assembly's piece adds
    `@<part>@<i>` to its nodes, the part it is and its place in the scene, which is
    what lets the viewer open a piece when it is clicked and pull the pieces apart.
    A piece no use() placed has no part, and stays a piece without one.
    """
    import trimesh

    scene = getattr(shape, "_nurb_scene", None)
    split = getattr(shape, "_nurb_pieces", None)
    if split:
        # A part cut to fit the bed: one node per piece, assembled, tinted in turn.
        nodes = {
            f"piece-{i}-{getattr(p, '_nurb_tint', i % 2)}": [_told(to_mesh(p, tolerance, up), kind="part", name="", piece=str(i), joint=getattr(p, "_nurb_joint", None), cell=getattr(p, "_nurb_cell", (i, 0)))]
            for i, p in enumerate(split)
        }
        shown = getattr(shape, "_nurb_shown", None)
        if shown:
            nodes["context"] = [_scenery(s, tolerance, up) for s in shown]
        for name, meshes in hardware_nodes(shape, tolerance, up).items():
            nodes.setdefault(name, []).extend(meshes)
        return _nodes_glb(nodes), None
    if scene is None:
        from .color import bodies, is_clear, look

        split = _drawn(bodies(shape), shape)
        plain = len(split) == 1 and split[0][1] is shape and not making.of(shape)
        if split == [(None, shape)]:
            split = None
        shown = getattr(shape, "_nurb_shown", None)
        metal = hardware_nodes(shape, tolerance, up)
        board = metal.pop("context", [])
        from .pegboards import ghosts

        # Where the face had room for another peg: drawn faintly, never printed.
        board += [to_mesh(g, tolerance, up) for g in ghosts(shape)]
        apart = _tinted(shape) if split is None and getattr(shape, "_nurb_in_place", None) else None
        if (split is None or plain) and not shown and not metal and not board and not apart and not (split and getattr(shape, "_nurb_hinges", None)):
            from .meshpart import Mesh

            mesh = to_mesh(shape, tolerance, up)
            drawn = trimesh.Scene([mesh])
            if split:
                drawn = trimesh.Scene()
                drawn.add_geometry(mesh, node_name=node_name(look(shape), 0), geom_name=node_name(look(shape), 0))
            glb = drawn.export(file_type="glb")
            # Imported meshes check their original triangles. Print-in-place
            # sets check each body, so neither needs to retain a shaded copy.
            if isinstance(shape, Mesh) or getattr(shape, "_nurb_in_place", None):
                return glb, None
            return glb, mesh
        # Each filament is its own node, so the viewer paints it. The meshes together
        # are the part: the base with its pockets, and what fills or stands on them.
        out = trimesh.Scene()
        named = [(node_name(color, i), body) for i, (color, body) in enumerate(split or [(None, shape)])]
        if apart:
            named = [(f"body-{i}-{tint}", body, i) for i, (tint, body) in enumerate(apart)]
        elif getattr(shape, "_nurb_hinges", None):
            named = _by_body(shape, named)
        for color, meshed, _ in board_paint.meshes(shape):
            out.add_geometry(_flat(meshed), node_name=(name := _painted_node(color)), geom_name=name)
        for name, body, *of in named:
            mesh = to_mesh(body, tolerance, up)
            if of and of[0] is not None:
                mesh.metadata["body"] = of[0]
            if making.of(shape):
                mesh.metadata["how"] = making.of(shape).how
            if is_clear(shape):
                mesh.metadata["look"] = {"clear": True}
            out.add_geometry(mesh, node_name=name, geom_name=name)
        if shown or board:
            # What show_with() put beside the part is scenery, the same node an obstacle uses.
            looked = [_looked(s, len(named) + k) for k, s in enumerate(shown or [])]
            plain = [_told(_scenery(s, tolerance, up), kind="shown", name=getattr(s, "label", "") or getattr(s, "name", ""), **({"scan": True} if _read_in(s) else {})) for s, said in zip(shown or [], looked) if not said] + board
            if plain:
                out.add_geometry(_merged(plain), node_name="context", geom_name="context")
            for node, body, look in (one for said in looked for one in said or ()):
                mesh = _flat(body) if isinstance(body, trimesh.Trimesh) else to_mesh(body, tolerance, up)
                mesh.metadata["look"] = look
                out.add_geometry(mesh, node_name=node, geom_name=node)
        for name, meshes in metal.items():
            out.add_geometry(_merged(meshes), node_name=name, geom_name=name)
        return out.export(file_type="glb"), None
    from build123d import Pos

    from .color import is_clear, placed_bodies
    from .snaps import bends, placed_snaps
    from .tclips import way_out

    # A placed part keeps its colors and text, as nodes of its own piece.
    nodes, looks = {}, {}
    placed = [h.solid for h in scene.hinges] + scene.statics
    parts = {pathlib.Path(path).stem for path in scene.uses}
    pieces = making.leaves(shape)
    marked = making.told(pieces) if pieces else {}
    if not pieces and printing(scene):
        # Beside something that prints, the steps don't say to print what is only drawn. Where nothing prints, they go by the shapes alone.
        marked = {place: {"drawn": row["called"]} for place, row in making.told(making.drawn(shape)).items()}
    gluing = making.gluing(shape)
    glued = making.glue_told(shape, gluing) if gluing else {}
    sets = in_place(scene)
    for i, solid in enumerate(placed):
        piece = _part_name(solid, parts)
        progress.say("drawing", piece or None, i + 1, len(placed))
        for place, name, leaf in _leaves(solid, str(i), piece):
            snaps = [[round(v, 3) for v in (at * Pos(*spec["mark"])).position] for spec, at in placed_snaps(leaf) if "mark" in spec]
            # Which way each clicks in: an arm along itself, a ring along its axis.
            clicks = [[round(v, 5) for v in ((at * Pos(*((1, 0, 0) if spec["kind"] == "arm" else (0, 0, 1)))).position - at.position)] for spec, at in placed_snaps(leaf) if "mark" in spec]
            # The assembly a nested part belongs to, so instructions can build it on its own first.
            whole = {"within": piece} if place != str(i) else {}
            if (at := next((at for at in sets if not at or place.startswith(f"{at}.")), None)) is not None:
                # It leaves the printer in its place, so no step puts it there.
                whole["in_place"] = [at, pathlib.Path(sets[at].path).stem if at else ""]
            bodies = placed_bodies(leaf) or [(making.color(making.of(leaf)) if making.of(leaf) else None, leaf)]
            made = made_like(leaf, bodies)
            bodies = _drawn(placed_bodies(leaf), leaf)
            stood = [[round(v, 5) for v in (leaf.location * Pos(*axis)).position - leaf.location.position] for axis in ((0, 0, 1), (1, 0, 0), (0, 1, 0))]
            clear = is_clear(leaf)
            whole.update(way_out(leaf))
            if springy := bends(leaf):
                whole["bends"] = springy
            for color, body in bodies:
                key = f"{node_name(color, i)}@{piece}@{i}"
                if clear:
                    looks[key] = {"clear": True}
                nodes.setdefault(key, []).append(_told(
                    to_mesh(body, tolerance, up), kind="part", name=name, piece=place,
                    snaps=snaps, clicks=clicks, threads=getattr(leaf, "_nurb_threads", []), made=made, axes=stood,
                    teeth=bool(getattr(leaf, "_nurb_teeth", None)), split=hasattr(leaf, "_nurb_split"), **whole, **marked.get(place, {}), **({"glued": glued[place]} if place in glued else {}),
                ))
            for color, meshed, shows in board_paint.meshes(leaf):
                nodes.setdefault(f"{_painted_node(color)}@{piece}@{i}", []).append(_told(_flat(meshed), kind="part", name=name, piece=place, painted="screen" if shows else "face"))
    moving = scene.stand_ins()
    for k, s in enumerate(scene.obstacles):
        if looked := _looked(s, len(placed) + k):
            for node, body, look in looked:
                looks[node] = look
                flat = isinstance(body, trimesh.Trimesh)
                nodes[node] = [_told(_flat(body) if flat else to_mesh(body, tolerance, up), kind="obstacle", name=getattr(s, "label", ""), **({"painted": "face"} if flat else {}))]
            continue
        # One that moves is a node of its own, numbered after the pieces, for its motion to find.
        node = f"context@@{len(placed) + k}" if k in moving else "context"
        nodes.setdefault(node, []).append(_told(to_mesh(s, tolerance, up), kind="obstacle", name=getattr(s, "label", "")))
    for name, meshes in hardware_nodes(shape, tolerance, up).items():
        nodes.setdefault(name, []).extend(meshes)
    return _nodes_glb(nodes, looks), None


def _drawn(rows, shape):
    """[(color, solid)] as a piece is drawn: `rows`, what add_color and add_text made of it, or None. A color of None is for
    `tints` to give."""
    from .color import look, seen

    made = making.of(shape)
    if rows is None and made and look(shape) is None:
        return [(making.color(made), shape)]
    return seen(rows, shape) or [(None, shape)]


def worn(shape):
    """{place: "#rrggbb"} for the pieces of a design that have an automatic color, as its picture shows them, by their first number."""
    sizes = collections.defaultdict(float)
    if split := getattr(shape, "_nurb_pieces", None):
        sizes |= {f"piece-{i}-{getattr(p, '_nurb_tint', i % 2)}": 0 for i, p in enumerate(split)}
    elif scene := getattr(shape, "_nurb_scene", None):
        from .color import placed_bodies

        parts = {pathlib.Path(path).stem for path in scene.uses}
        for i, solid in enumerate([h.solid for h in scene.hinges] + scene.statics):
            piece = _part_name(solid, parts)
            for _, _, leaf in _leaves(solid, str(i), piece):
                bodies = _drawn(placed_bodies(leaf), leaf)
                bought = making.of(leaf) and making.of(leaf).how == "bought"
                for color, body in bodies:
                    sizes[f"{node_name(color, i)}@{piece}@{i}"] += 0 if bought else tints.surface(to_mesh(body))
    else:
        return {}
    said = tints.worn(sizes)
    return {re.split("[@-]", name)[1 if split else -1]: f"#{said[name].split('-')[1] if name in said else tints.ORANGE}" for name in sizes if name.startswith(("part@", "piece-"))}


def _by_body(shape, named):
    """[(node name, solid, body number)]: the colors of a hinged part split by the body they are on, so a body
    swings in its own colors. The first body of a color keeps the plain name every reader knows."""
    from build123d import Compound, Vector

    solids = shape.solids()
    out = []
    for name, body in named:
        held = {}
        for piece in body.solids():
            # A color is cut from its body, so a point just inside it is in that body and no other.
            face = max(piece.faces(), key=lambda f: f.area)
            at = face.position_at(0.5, 0.5)
            at -= face.normal_at(at) * min(0.05, *(s / 4 for s in piece.bounding_box().size))
            inside = [i for i, s in enumerate(solids) if s.is_inside(Vector(*at), tolerance=1e-3)]
            held.setdefault(inside[0] if len(inside) == 1 else None, []).append(piece)
        for i, pieces in held.items():
            # A second body of letters has to say the color the first one wears without saying.
            again = f"{'color-f4f5f7-text' if name == 'text' else name}~{i}"
            out.append((again if len(held) > 1 and i != next(iter(held)) else name, pieces[0] if len(pieces) == 1 else Compound(children=pieces), i))
    return out


def _tinted(shape):
    """A print-in-place part's bodies as [(tint, body)], so the viewer can tell them
    apart. Bodies made alike share a tint, and a set of nothing but copies alternates two."""
    solids = shape.solids()
    kinds = {}
    tints = [kinds.setdefault((round(s.volume, 1), round(s.area, 1)), len(kinds)) for s in solids]
    if len(kinds) == 1:
        tints = [i % 2 for i in range(len(solids))]
    return list(zip(tints, solids))


def _looked(item, at):
    """[(node name, solid, look)] for something that is only shown, when the design says with add_color what it is made of,
    or None: then it is the plain gray of everything that is there already. `at` numbers it after the pieces."""
    from .color import coloring, settled
    from .objects import Scan

    if isinstance(item, Scan) or (said := coloring(settled(item))) is None:
        return None
    bodies = [(said.base_color, said.base)] if said.base is not None else []
    painted = [(color, mesh) for color, mesh, _ in board_paint.meshes(item)]
    return [
        (f"context@{n or ''}@{at}", body, {**({"color": color} if color else {}), **({"clear": True} if said.clear else {})})
        for n, (color, body) in enumerate([*bodies, *said.regions, *painted])
    ]


def _painted_node(color):
    return f"color-{color[1:].lower()}-{board_paint.NODE}"


def _flat(mesh):
    """What is printed on a board: its outlines are no edges of a shape, and drawn as such they would hide the letters."""
    mesh.metadata["sculpted"] = True
    return mesh


def _read_in(item):
    """Whether this is a scan or another mesh from a file, and nothing the design drew itself."""
    return not hasattr(item, "wrapped")


def _scenery(item, tolerance, up):
    """One thing shown beside the part, as a mesh: a solid tessellated, a scan thinned."""
    import trimesh
    from .objects import Scan

    if not isinstance(item, Scan):
        return to_mesh(item, tolerance, up)
    shown = item.shown()
    # Painted the way a tessellated solid is, white being "no tint", so the two merge.
    return trimesh.Trimesh(
        vertices=shown.vertices,
        faces=shown.faces,
        vertex_colors=np.full((len(shown.vertices), 4), 255, dtype=np.uint8),
        process=False,
    )


def _nodes_glb(nodes, looks={}):
    """{node name: [meshes]} as a GLB, each node's meshes merged into one. `looks` is {node name: its `look`}."""
    import trimesh

    out = trimesh.Scene()
    for name, meshes in nodes.items():
        mesh = _merged(meshes)
        if name in looks:
            mesh.metadata["look"] = looks[name]
        out.add_geometry(mesh, node_name=name, geom_name=name)
    return out.export(file_type="glb")


def node_name(color, i):
    """The GLB node for one filament's body: see `to_glb`."""
    # Only the base can be uncolored, so "part" is never repeated.
    if color is None:
        return "part"
    if color == "text":
        return "text"
    return f"color-{color[1:].lower()}-{i}"


def write_stl(shape, target):
    """Write an STL meshed for printing rather than for archival.

    build123d's export_stl defaults to 1e-3mm linear deflection, an order finer than
    a nozzle reproduces: issue #55's 145x364mm tray meshed to 97k triangles and
    4.7MB, and the slicer turned the micro-segments into constant braking along the
    walls. A 0.01mm chord error is invisible at FDM scale and cuts the mesh to a
    fraction.

    The triangles are the ones nurb keeps, so a part that was read back from disk
    gives the same file as the one that was just built, on every processor.
    """
    import trimesh

    from .meshpart import Mesh

    if not shape.triangles if isinstance(shape, Mesh) else shape.is_empty:
        raise BuildError(f"{pathlib.Path(target).stem} has no geometry to export; the build's findings say why")
    if isinstance(shape, Mesh):
        shape.trimesh.export(str(target), file_type="stl")
        return
    points, faces, _ = _triangulate(shape, FILE, (0, 0, 1), STL_ANGLE)
    trimesh.Trimesh(np.array(points), np.array(faces), process=False).export(str(target), file_type="stl")


def print_set(shape, bed=(256.0, 256.0, 256.0), gap=5.0):
    """What actually goes on the plate: one solid per physical part, laid out flat.

    A part is itself. An assembly is the parts it placed, each back in the orientation
    it was modelled to print in, because the assembled scene is for checking fit: its
    screw is threaded through its nut and its jaw stands on its clamping face, and a
    slicer handed that scene prints the pose instead of the parts. Repeats print as
    many times as they were placed; a use() that was not returned, or was returned as an obstacle, never prints.

    A part whose card names another build direction lies on that side: see `orient.laid`.
    An assembly's pieces read their own cards, and `_solid` hands a part its own.
    One that prints in place is a single solid here: see `inplace`.

    Laid out by `plates`, on one plate. A slicer that arranges on load will repack
    them, and one that does not still opens a plate with nothing overlapping.
    """
    if making.of(shape):
        return []
    split = getattr(shape, "_nurb_pieces", None)
    if split:
        (placed,) = plates([(f"piece {i + 1}", p) for i, p in enumerate(split)], bed, gap)
        for name, solid in placed:
            solid.label = name
        return [solid for _, solid in placed]
    scene = getattr(shape, "_nurb_scene", None)
    from . import orient

    if scene is None:
        ctx = getattr(shape, "_nurb_side", None)
        return [orient.laid(shape, ctx) if ctx else shape]
    (placed,) = plates([(called(i), orient.laid(i.solid, lies(i))) for i, _ in printing(scene)], bed, gap)
    for name, solid in placed:
        solid.label = name
    return [solid for _, solid in placed]


class _Box:
    """A solid's box in plain numbers, because the rows ask for it over and over."""

    def __init__(self, box):
        self.min, self.size = SimpleNamespace(X=box.min.X, Y=box.min.Y, Z=box.min.Z), SimpleNamespace(X=box.size.X, Y=box.size.Y)


class Plate(list):
    """What lies on one plate, [(key, solid), ...], and the tower beside it."""

    tower = None  # (x0, y0, x1, y1, height) of the tower a slicer purges into, from the bed's middle
    crowded = False  # it needs one and there is no room


def plates(pieces, bed=(256.0, 256.0, 256.0), gap=5.0, split=False, front=0.0, purging=None):
    """`pieces`, (key, solid) pairs, laid out flat: [[(key, moved solid), ...], ...].

    Rows run along X in the order given and wrap at the bed's width; each plate is
    centred on the origin the way a single part is. Unsplit, the rows keep going past
    the bed's edge and `off_plate` counts what hangs off. Split, a row that would
    run past it starts the next plate. Rows and not a tighter packing, because the
    slicer's own arrange packs better than anything here would, and rows are what a
    person can predict.

    `front` is a band along the bed's front edge (-Y) the rows leave empty, where the
    printer draws its start lines, so a plate here is one plate in the slicer too.

    `purging(solids)` says what the tower for a plate of these takes: (the `nest.Bed` without its
    place, the tower as `Plate` has it), or None when they print in one filament. The rows go
    around it, and what has no room beside it starts the next plate.
    """
    from build123d import Pos

    from .color import moved as carried

    boxed = [(key, solid, _Box(solid.bounding_box())) for key, solid in pieces]
    room = bed[1] - front
    if purging is None or not boxed:
        groups = [([(*piece, x, y) for piece, x, y in plate], None) for plate in _rows(boxed, bed[0], room, gap, split)]
    else:
        groups, group = [], []

        def close():
            beside = purging([solid for _, solid, _ in group])
            laid = _beside_tower(group, beside[0], gap, front - bed[1] / 2, not split) if beside else None
            groups.append(([(*piece, x, y) for piece, x, y in laid or _rows(group, bed[0], room, gap, False)[0]], (laid, beside)))

        for piece in boxed:
            if split and group:
                beside = purging([solid for _, solid, _ in [*group, piece]])
                if not (_beside_tower([*group, piece], beside[0], gap, front - bed[1] / 2, False) if beside else len(_rows([*group, piece], bed[0], room, gap, True)) == 1):
                    close()
                    group = []
            group.append(piece)
        close()
    out = []
    for placed, purged in groups:
        plate = Plate()
        laid, beside = purged or (None, None)
        plate.tower, plate.crowded = beside[1] if laid else None, bool(beside) and not laid
        width = max((px + box.size.X for _, _, box, px, _ in placed), default=0.0)
        depth = max((py + box.size.Y for _, _, box, _, py in placed), default=0.0)
        if laid:
            across, begin = 0.0, 0.0  # around the tower they are where they are
        elif depth <= room:
            begin = (front - depth) / 2
        elif depth <= bed[1] and all(py == 0 for *_, py in placed):
            # One row deeper than the band leaves but no deeper than the bed still fits:
            # it goes to the back and into the band only as far as it must, for the
            # slicer to place around the lines. More rows than that need another plate.
            begin = bed[1] / 2 - depth
        else:
            # A set deeper than the bed starts at the band, so the rows that do not
            # fit are the last ones rather than half at each end.
            begin = front - bed[1] / 2
        if not laid:
            across = -width / 2
        plate += [
            (key, carried(solid, Pos(px - box.min.X + across, py - box.min.Y + begin, -box.min.Z)))
            for key, solid, box, px, py in placed
        ]
        out.append(plate)
    return out


def _rows(pieces, wide, deep, gap, split):
    """[[(piece, x, y), ...], ...], from 0, 0, the pieces being (key, solid, box)."""
    layout, x, y, row = [[]], 0.0, 0.0, 0.0
    for piece in pieces:
        size = piece[2].size
        if x and x + size.X > wide:
            x, y, row = 0.0, y + row + gap, 0.0
        if split and y and y + size.Y > deep:
            layout.append([])
            x, y, row = 0.0, 0.0, 0.0
        layout[-1].append((piece, x, y))
        x += size.X + gap
        row = max(row, size.Y)
    return layout


def _beside_tower(pieces, bed, gap, front, over):
    """[(piece, x, y), ...] in rows from the front, clear of the tower's corner at the back left, or None
    when they do not all fit. `over` lets them run on past the back."""
    x0, y0, x1, y1 = bed.room
    _, tower, beside, _ = bed.corners[-1]
    y0 = max(y0, front)
    out, x, y, row = [], x0, y0, 0.0
    for piece in pieces:
        w, d = piece[2].size.X, piece[2].size.Y
        for again in (False, True):
            at = max(x, beside) if y + d > tower + 1e-6 else x
            if at + w <= x1 + 1e-6:
                break
            if again or x == x0:
                if not over:
                    return None
                break
            x, y, row = x0, y + row + gap, 0.0
        if not over and y + d > y1 + 1e-6:
            return None
        out.append((piece, at, y))
        x, row = at + w + gap, max(row, d)
    # In the middle, as far as the tower lets them.
    right = max(x1 - max(at + p[2].size.X for p, at, _ in out), 0.0) / 2
    back = max(y1 - max(at + p[2].size.Y for p, _, at in out), 0.0) / 2
    for dx, dy in ((right, back), (right, 0.0), (0.0, back), (0.0, 0.0)):
        if all(ax + dx >= beside - 1e-6 or ay + dy + p[2].size.Y <= tower + 1e-6 for p, ax, ay in out):
            break
    return [(p, ax + dx, ay + dy) for p, ax, ay in out]


def on_plate(solid, bed):
    """Whether a laid-out solid sits inside the bed's front and back edges."""
    half = bed[1] / 2 + 1e-6
    box = solid.bounding_box()
    return box.min.Y >= -half and box.max.Y <= half


def plate_glb(placed, bed, tolerance=0.1):
    """One plate as a GLB: each piece in its own colors, and what hangs off the bed as
    scenery, the node the viewer draws as a stand-in rather than as the part."""
    from .color import bodies, seen

    nodes = {}
    for solid in placed:
        if not on_plate(solid, bed):
            nodes.setdefault("context", []).append(to_mesh(solid, tolerance))
            continue
        # One node per color across the plate: the viewer paints a node by its name.
        for color, body in seen(bodies(solid), solid) or [(None, solid)]:
            nodes.setdefault(node_name(color, 0), []).append(to_mesh(body, tolerance))
    return _nodes_glb(nodes)


def off_plate(plate, bed):
    """How many of a laid-out plate's solids reach past the bed's front or back edge.

    print_set wraps rows at the bed's width but keeps adding rows, so enough parts run
    deeper than the bed. A slicer given print settings arranges them onto more plates
    itself; a bare file opens with them hanging off the edge.
    """
    return sum(1 for solid in plate if not on_plate(solid, bed))


class Object(list):
    """The (slot, body, name) parts of one 3MF object that has a name of its own."""

    def __init__(self, name, parts=()):
        super().__init__(parts)
        self.name = name


def by_filament(plate):
    """The plate split by filament, and the color each filament slot holds.

    Returns (entries, colors). An entry is a part in one color, or a list of
    (slot, body, name) for a part with text or colored regions: a 3MF object made of
    several parts is how Bambu Studio and OrcaSlicer put a region on its own filament
    and still keep it on the part. Written as separate objects, the slicer's arrange
    moves them about 25mm off the plate. `colors[i]` is slot i+1's "#rrggbb", or None
    for the slicer's own first filament; it is None when everything prints in one.
    """
    from .color import bodies, slot, slots
    from .inplace import pieces_of
    from .text import lettering

    from .printsettings import regions, said

    split = [bodies(shape) for shape in plate]
    found = [c for s in split if s for c, _ in s]
    # A part in one color prints on the slicer's own first filament, so it keeps slot 1.
    if any(s is None for s in split):
        found.insert(0, None)
    colors = slots(found)
    out = []
    for shape, parts in zip(plate, split):
        modifiers = []
        for settings, region in regions(shape):
            # A modifier part, which write_3mf marks by the settings riding on it.
            region._nurb_modifier = settings
            modifiers.append((1, region, said(settings)))
        if (held := pieces_of(shape)) is not None:
            entry = Object(getattr(shape, "label", "") or "part")
            for name, piece in held.pieces:
                for i, (color, body) in enumerate(bodies(piece) or [(None, piece)]):
                    n = slot(colors, color)
                    entry.append((n, copy.copy(body), name if i == 0 else f"{name}, color {n}"))
            out.append(Object(entry.name, entry + modifiers))
            continue
        if parts is None:
            out.append([(1, shape, getattr(shape, "label", "") or "part"), *modifiers] if modifiers else shape)
            continue
        entry = []
        lettered = lettering(shape)
        letters = lettered.letters if lettered is not None else None
        for i, (color, body) in enumerate(parts):
            n = slot(colors, color)
            name = (getattr(shape, "label", "") or "part") if i == 0 else ("text" if body is letters else f"color {n}")
            body = copy.copy(body)
            entry.append((n, body, name))
        out.append(entry + modifiers)
    return out, (colors if len(colors) > 1 or (colors and colors[0]) else None)


def by_material(plate, materials):
    """`by_filament` for a plate whose parts print in different materials, as
    (entries, colors, slot_materials). Each material gets its own slots after the last
    one's, so a part's colors stay on its own plastic, and every entry names its slot,
    because slot 1 is no longer every plain part's."""
    out, colors, kinds = [], [], []
    for material in dict.fromkeys(materials):
        group = [shape for shape, m in zip(plate, materials) if m == material]
        entries, found = by_filament(group)
        found = found or [None]
        offset = len(colors)
        for entry in entries:
            if isinstance(entry, list):
                parts = [(slot + offset, body, name) for slot, body, name in entry]
                out.append(Object(entry.name, parts) if isinstance(entry, Object) else parts)
            else:
                out.append([(offset + 1, entry, getattr(entry, "label", "") or "")])
        colors += found
        kinds += [material] * len(found)
    return out, colors, kinds


@functools.cache
def _lib3mf():
    """The library that writes them, as build123d's `Mesher` loads it, but once: looking up its 650 functions takes longer than a small file."""
    import lib3mf

    return lib3mf.Wrapper(str(pathlib.Path(lib3mf.__file__).with_name("lib3mf")))


def write_3mf(shape, target, colors=None, pauses=None):
    """Write a 3MF from the same tessellation the viewer and the STL already use.

    Unlike STL the file names its unit, so a slicer never has to guess the scale.
    lib3mf rides along with build123d, so this costs no dependency.

    Deliberately not build123d's `Mesher.add_shape`, which re-meshes the shape and
    then refuses to write anything whose triangulation is not manifold. OCCT leaves
    the odd seam crack on a curved face, so that check turns one four-edge hole into
    a dead export ("3mf mesh is invalid") with nothing the user can do about it. The
    STL has always carried the same holes and every slicer repairs them on load, so
    a 3MF that matches the STL is the honest file to write. Verified by slicing one:
    Bambu Studio takes the cracked mesh and prices it exactly as it does the STL.

    A plate entry that is a list of (slot, body, name) is one object whose bodies print
    on those filaments (see `by_filament`). Bambu Studio and OrcaSlicer use
    `Metadata/model_settings.config` for slot assignments. Base materials carry
    the chosen colors even when the file has no slicer project settings. A body carrying
    `_nurb_modifier` is a modifier part with those settings (see printsettings).

    `pauses` are heights above the bed where embedded hardware closes over; the file
    carries them for PrusaSlicer, and `slicing.write_project` for Bambu Studio.
    """
    from xml.sax.saxutils import quoteattr

    import lib3mf

    target = pathlib.Path(target)
    # A list is a plate of separate parts (see print_set), and each one stays its own
    # object: welded into one mesh, two parts that touch become one body that a
    # slicer's "split to objects" can no longer pull apart.
    entries = shape if isinstance(shape, list) else [shape]
    plate = []
    for entry in entries:
        bodies = entry if isinstance(entry, list) else [(1, entry, getattr(entry, "label", "") or "")]
        name = getattr(entry, "name", None) or bodies[0][2]
        meshes = [(slot, _welded(b), n, getattr(b, "_nurb_modifier", None)) for slot, b, n in bodies]
        meshes = [(slot, m, n, mod) for slot, m, n, mod in meshes if len(m.faces)]
        if meshes:
            plate.append((name, meshes))
    # lib3mf will happily write an empty model, and a downloaded file that opens to an
    # empty plate is worse than a refusal: it looks like it worked. A part that
    # tessellates to nothing is what the `solids` rule is for, so say that.
    if not plate:
        target.unlink(missing_ok=True)
        raise BuildError(f"{target.stem} has no geometry to export; the build's findings say why")
    wrapper = _lib3mf()
    model, identity = wrapper.CreateModel(), wrapper.GetIdentityTransform()
    model.SetUnit(lib3mf.ModelUnit.MilliMeter)
    palette = {}
    if colors:
        materials = model.AddBaseMaterialGroup()
        material_id = materials.GetResourceID()
        for slot, color in enumerate(colors, start=1):
            if color is not None:
                rgba = wrapper.RGBAToColor(*bytes.fromhex(color[1:]), 255)
                palette[slot] = materials.AddMaterial(color, rgba)
    config = []
    for name, meshes in plate:
        objects = []
        for slot, welded, part_name, modifier in meshes:
            obj = model.AddMeshObject()
            obj.SetGeometry(
                [lib3mf.Position(Coordinates=(x, y, z)) for x, y, z in welded.vertices.tolist()],
                [lib3mf.Triangle(Indices=(a, b, c)) for a, b, c in welded.faces.tolist()],
            )
            obj.SetType(lib3mf.ObjectType.Model)
            if slot in palette and not modifier:
                obj.SetObjectLevelProperty(material_id, palette[slot])
            if part_name:
                obj.SetName(part_name)
            objects.append((slot, obj, modifier))
        if len(objects) == 1 and objects[0][0] == 1:
            model.AddBuildItem(objects[0][1], identity)
            continue
        group = model.AddComponentsObject()
        if name:
            group.SetName(name)
        for _, obj, _ in objects:
            group.AddComponent(obj, identity)
        model.AddBuildItem(group, identity)
        # The object's own slot is its base body's: Bambu Studio keeps it and drops a
        # lone part's, so a part on a material's own filament says so here too.
        config.append(
            f'  <object id="{group.GetResourceID()}">\n    <metadata key="extruder" value="{objects[0][0]}"/>\n'
            + "".join(
                f'    <part id="{obj.GetResourceID()}" subtype="{"modifier_part" if modifier else "normal_part"}">\n'
                f'      <metadata key="name" value={quoteattr(obj.GetName())}/>\n'
                # A modifier with an extruder would recolor what it covers, so it names none.
                + ("".join(f'      <metadata key="{k}" value="{v}"/>\n' for k, v in modifier.items()) if modifier else f'      <metadata key="extruder" value="{slot}"/>\n')
                + "    </part>\n"
                for slot, obj, modifier in objects
            )
            + "  </object>\n"
        )
    if config:
        xml = '<?xml version="1.0" encoding="UTF-8"?>\n<config>\n' + "".join(config) + "</config>\n"
        attachment = model.AddAttachment(
            "/Metadata/model_settings.config", "http://schemas.bambulab.com/package/2021/settings"
        )
        attachment.ReadFromBuffer(list(xml.encode()))
    if pauses:
        from .slicing import prusa_pause_files

        for path, content in prusa_pause_files(pauses):
            attachment = model.AddAttachment(path, "https://nurb.app/3mf/print-settings")
            attachment.ReadFromBuffer(list(content.encode()))
    # lib3mf sets the whole process to the language "C" as it writes, and leaves it there. Every file that is read or
    # written later without naming an encoding would then be ASCII.
    language = locale.setlocale(locale.LC_ALL)
    try:
        model.QueryWriter("3mf").WriteToFile(str(target))
    finally:
        locale.setlocale(locale.LC_ALL, language)


def _welded(shape):
    """The export tessellation with shared vertices, ready for lib3mf."""
    import trimesh
    from .meshpart import Mesh

    if isinstance(shape, Mesh):
        return shape.trimesh
    mesh = to_mesh(shape, FILE)
    # A 3MF indexes shared vertices, while `to_mesh` splits them per face to keep the
    # viewer's edges crisp. Rebuilding welds them, which is both what the format wants
    # and a third off the file size.
    welded = trimesh.Trimesh(vertices=mesh.vertices, faces=mesh.faces, process=True)
    # lib3mf SetGeometry rejects a triangle whose three indices are not unique.
    # Tessellation already dropped exact coincident corners; this is the weld's
    # own rule (it bins round(v*1e8), not Euclidean equality) and the last gate
    # before the C API.
    faces = welded.faces
    if len(faces):
        keep = (
            (faces[:, 0] != faces[:, 1])
            & (faces[:, 1] != faces[:, 2])
            & (faces[:, 2] != faces[:, 0])
        )
        if not keep.all():
            welded.update_faces(keep)
            welded.remove_unreferenced_vertices()
    return welded


def stl_triangles(target):
    """Triangle count of a binary STL, from the header."""
    with open(target, "rb") as f:
        f.seek(80)
        return int.from_bytes(f.read(4), "little")


def _beside(scene):
    """Is there scenery in this assembly, or in one that is placed in it?"""
    inner = (getattr(solid, "_nurb_scene", None) for solid in [*(h.solid for h in scene.hinges), *scene.statics])
    return bool(scene.obstacles) or any(_beside(one) for one in inner if one is not None)


def own_pieces(scene):
    """The pieces that make the size of an assembly, or None when everything in it does. The wall, the stud or the phone it is drawn with is no part of it. Nor is a screw that goes
    into that wall, or a shelf 8 in deep would be 10."""
    if "_own" not in vars(scene):
        from . import wood

        placed = [h.solid for h in scene.hinges] + scene.statics
        found = [{"piece": piece, "solid": leaf, "made": making.of(leaf)} for i, solid in enumerate(placed) for piece, _, leaf in _leaves(solid, str(i), "")]
        hung = wood.into_the_wall(found, scene)
        own = [one["solid"] for one in found if one["piece"] not in hung] if hung or _beside(scene) else None
        scene._own = own or None, _around([one["solid"] for one in found]) if hung and own else None, hung
    return scene._own[0]


def own_of(scene, index, solid):
    """What counts of the placed solid with this number, as it is or as another position drew it."""
    if own_pieces(scene) is None:
        return [solid]
    return [leaf for piece, _, leaf in _leaves(solid, str(index), "") if piece not in scene._own[2]]


def _around(solids):
    boxes = [solid.bounding_box() for solid in solids]
    box = boxes[0]
    for other in boxes[1:]:
        box = box.add(other, tol=0)
    return box


def own_box(shape):
    """The box round a design by itself, without what stands beside it."""
    scene = getattr(shape, "_nurb_scene", None)
    own = own_pieces(scene) if scene is not None else None
    return shape.bounding_box() if own is None else _around(own)


def stats(shape):
    from . import meshpart
    from .orient import finished

    if isinstance(shape, meshpart.Mesh):
        return meshpart.stats(shape)

    bb = own_box(shape)
    cleaned = finished(shape)
    extra = {}
    # The page cuts through everything it draws, the screws in the wall too.
    if (scene := getattr(shape, "_nurb_scene", None)) is not None and scene._own[1]:
        extra["drawn_bbox"] = [round(n, 2) for n in scene._own[1].size]
    if cleaned is not shape:
        extra["finished_bbox"] = [round(n, 2) for n in cleaned.bounding_box().size]
    return {
        **extra,
        "bbox": [round(bb.size.X, 2), round(bb.size.Y, 2), round(bb.size.Z, 2)],
        "volume": round(shape.volume, 1),
    }


def find_parts(root):
    """Every part file in a project."""
    parts_dir = pathlib.Path(root) / "parts"
    if not parts_dir.is_dir():
        return []
    return sorted(p for p in parts_dir.glob("*.py") if not p.name.startswith("_"))
