"""Assemblies: placed parts, a joint, and the sweep that catches a jam before a print.

Every rule in checks.py judges one solid being manufactured. Nothing judges two solids
being *used*: a door that cannot open past 45 degrees builds clean, checks clean,
exports watertight and prints beautifully, because no check anywhere holds the door and
its mount in the same hand. The failure is only visible in the motion, and the motion
was in nobody's model. This module puts it in the model.

An assembly is a part file whose function returns placed solids instead of one solid:

    from nurb import *

    @assembly
    def privacy_cover(open_deg=0.0):
        mount = use("prompter_mount")
        door = Pos(0, 30, 24) * Rot(0, 0, 180) * use("prompter_door")
        door = hinge(door, Axis((0, 38, 24), (1, 0, 0)), through=(0, 180), at=open_deg)
        machine = obstacle(Pos(0, -100, -110) * Box(224, 230, 219), "the prompter")
        return mount, door, machine

The joint parameter is an ordinary keyword default, so the viewer's existing slider
already animates it: drag `open_deg` and the door swings in the browser. All the viewer
knows of an assembly is which part each piece is, so it can open one and pull them apart.

Checking an assembly runs the sweep instead of the printability rules: each
hinged solid is rotated through its declared range and intersected against everything
else, and the finding reports the angle where it jams and the coordinates of the
contact. The printability rules still run where they belong, on the individual parts.

An assembly says where its pieces are by running, so it runs again for each position, and the
kernel's work in it is done once (`recall`). Pieces are only moved, never meshed again
(`_Travel`), and two that are clear of each other at one position and at the next are clear
all the way between, or the place where they are not is checked too.

Collision is measured as intersection volume, so two faces that merely kiss at zero
volume are not a jam. They are not clear either: in plastic a zero-clearance pass is
already a bind. So the sweep also measures the distance between every pair it walks,
and a pair that comes closer than the fits table's moving gap somewhere along the
travel, with clear poses on both sides of that stretch, is a warning: it will rub or
catch once printed. The whole travel is read, not just the part ahead of the slider,
so the answer is the same wherever the slider sits. A pair near at every pose is the
joint itself (a knuckle on its hinge line, teeth in mesh) and is judged by the fit,
not the motion, and a stretch that runs into either end of the travel is the stop
that ends it: a door resting on it, or the approach to a jam the sweep already reports.
"""

import ast
import atexit
import contextlib
import copy
import functools
import hashlib
import pathlib
import re
import sys
from dataclasses import dataclass, field, replace

from . import changed, gaps, making, progress, recall, robot_stand
from .inplace import MOVING
from .platform_support import portable_component
from .registry import PartDef, declared, param_docs, parameter_controls

# Findings come from checks.py's vocabulary so an assembly's report reads exactly like
# a part's: same severities, same line format, same sorting.
RULE = "motion"


class Interrupted(Exception):
    """Raised between poses when the sweep's `stop` callable turns true.

    A sweep is the one check that can run for seconds, and OCCT cannot be preempted
    mid-boolean, so this is how a caller who no longer wants the answer gets out: the
    dev server passes a `stop` that turns true when another rebuild is queued, so the
    queued geometry can land first and this sweep can retry once the project settles.
    """


@dataclass
class Hinge:
    solid: object
    axis: object  # build123d Axis
    lo: float
    hi: float
    at: float
    name: str
    step: float
    held: list = field(default_factory=list)  # the stand-ins it carries round with it


@dataclass
class Drive:
    """One parameter that moves a whole mechanism, and the range it claims to reach."""

    param: str
    lo: float
    hi: float
    at: float
    step: float
    # The assembly's solids at another value of the parameter, in the order returned.
    repose: object = field(default=None, repr=False)
    rest: list = field(default_factory=list, repr=False)  # the solids at `at`
    pairs: list = field(default_factory=list, repr=False)  # the places in `rest` that move against each other, once the sweep has looked


@dataclass
class Scene:
    """What the sweep needs: who moves, about what, and what is in the way."""

    hinges: list = field(default_factory=list)
    drive: Drive | None = None
    statics: list = field(default_factory=list)  # placed parts that do not move
    obstacles: list = field(default_factory=list)  # context geometry, never printed
    glued: list = field(default_factory=list)  # (places in hinges + statics, the glue or None) for each glued()
    uses: tuple = ()  # the part files use() built, so a watcher can rebuild dependents
    instances: tuple = ()  # each printable use(), including repeats and its overrides
    tracks: list = field(default_factory=list, repr=False)
    values: dict = field(default_factory=dict, repr=False)  # what the assembly was called with
    solids: list = field(default_factory=list, repr=False)  # everything it returned, in order
    again: object = field(default=None, repr=False)  # calls it with one value changed: (hinges, solids)
    steers: object = None  # the parameters a hinge's angle can come from, or None when the source does not say
    poses: dict = field(default_factory=dict, repr=False)  # id(hinge) -> what `_posed_by` found
    moving: list | None = field(default=None, repr=False)
    still: list = field(default_factory=list, repr=False)  # what Move leaves out, in words for the agent
    in_place: float | None = None  # the gap print_in_place() asked for, when the source says it prints in place
    tabs: bool = False  # and that where they touch in small spots, those break off
    whole: object = field(default=None, repr=False)  # the PrintInstance it prints as in place: see `inplace.settle`
    settled: str = ""  # the settings `whole` was worked out with
    cut: dict = field(default_factory=dict, repr=False)  # id(a part's solid) -> its pieces for the bed: see `pieces.apply`
    unshown: tuple = ()  # what show_with() asked for and an assembly can't do, in words
    circuit: dict | None = None  # its electronics as a plain record, when it has any: see electronics.py
    name: str = ""  # the assembly's own, for what it draws and nobody named
    alone: str = ""  # the same when its one piece is drawn in it and prints, which is called that then
    stand: object = field(default=None, repr=False)  # what it stands on for its first try, when it drives: see robot_stand.py

    def stand_ins(self):
        """The obstacles that move with the motion, as places in `obstacles`. Each is a mesh of its
        own, numbered after the pieces, and the ones that stand still share one."""
        if self.moving is None:
            self.moving = _stand_ins(self) if self.obstacles else []
        return self.moving


@dataclass(frozen=True)
class PrintInstance:
    """One physical part an assembly places, before the assembly moved it."""

    path: str
    overrides: tuple = ()
    # The part as built, in the orientation it was modelled to print in. Kept so an
    # export can lay the set out on a plate without building every part again.
    solid: object = field(default=None, compare=False, repr=False)
    ctx: object = field(default=None, compare=False, repr=False)  # an assembly printed in place says its own side
    changed: int = 0  # a number of its own when the assembly changed it after use(): see changed.py
    piece: str = ""  # which piece of its part it is, when that comes in several
    cut: bool = False  # and that it was cut for the bed, so it lies as it was cut


@dataclass
class _Recorder:
    draft: bool = False
    hinges: dict = field(default_factory=dict)  # id(solid) -> Hinge
    drive: tuple | None = None  # (param, lo, hi, step) as drive() declared it
    obstacles: dict = field(default_factory=dict)  # id(solid) -> name
    beside: list = field(default_factory=list)  # what show_with() put beside a piece in the assembly itself
    unshown: list = field(default_factory=list)  # (rule's sentence for the agent, for the person) about what is not shown or not checked
    uses: set = field(default_factory=set)  # resolved paths use() has built
    instances: list = field(default_factory=list)  # flattened printable bill of materials
    glued: list = field(default_factory=list)  # (solids, the glue or None) as glued() was called
    in_place: tuple | None = None  # (gap, tabs, pieces) as print_in_place() was called
    asked: dict | None = None  # what the assembly was called with, for `_missing`
    file: str | None = None  # and the file it is in
    missing: dict | None = None  # on a dry run: file -> what use() was asked for and nobody has yet
    names: set = field(default_factory=set)  # and every part it named
    shared: bool = False  # the missing parts were given out already
    circuit: object = None  # what device(), wire() and the rest said: see electronics.py

    def print_together(self, pieces, gap, tabs):
        if self.in_place is not None:
            raise ValueError("Call print_in_place() once, with every piece that prints.")
        self.in_place = gap, tabs, _flatten(pieces)
        return list(pieces)


_active = []  # the recorder for the @assembly call currently executing, None while a part it places builds


def drawing():
    """The recorder of the @assembly function running now, or None in a part."""
    return _active[-1] if _active else None


def _recorder(who):
    if drawing() is None:
        raise RuntimeError(f"{who} only means something inside an @assembly function")
    return _active[-1]


# --- the vocabulary an assembly file gets ------------------------------------


def project_root(start=None):
    """The nearest directory at or above `start` that holds a parts/ folder."""
    here = pathlib.Path(start or pathlib.Path.cwd()).resolve()
    for d in [here, *here.parents]:
        if (d / "parts").is_dir():
            return d
    return here


def _caller_root():
    """The project of the file that called."""
    frame = sys._getframe(2)
    here = frame.f_globals.get("__file__")
    return project_root(pathlib.Path(here).resolve().parent if here else None)


_built = {}  # (part, stamp, overrides, draft, the folder it can't leave or None) -> (shape, measurements it read)
_KEPT = 64  # besides what the build in hand uses: shapes are large, and a slider that feeds use() makes a new one per value
_in_use = set()  # what the build in hand has placed, however much that is


@functools.lru_cache(maxsize=512)
def _digest_of_large(path, mtime, size):
    return hashlib.blake2b(pathlib.Path(path).read_bytes(), digest_size=16).digest()


# Ways a file can be read whose name the source does not spell out.
_UNSAID = re.compile(r"importlib|__import__|\bexec\(|\beval\(|glob\(|iterdir\(|listdir\(|['\"/]parts['\"/]")


@functools.lru_cache(maxsize=1024)
def _mentions(source, names, table):
    """The parts, of `names`, this source can read, or None when it does not say which. `table` is whether the code of the
    project uses `SYSTEM`, which otherwise only nurb reads, as text."""
    from .shared import _called

    if _UNSAID.search(source) or any(None in _called(source, call, include_dynamic=True) for call in ("use", "cut_from")):
        return None
    try:
        said = " ".join(_says(ast.parse(source), table))
    except SyntaxError:
        said = source
    return frozenset(names & set(re.findall(r"\w+", said.replace("-", "_"))))


def _says(node, table):
    """Every name and text in the code, without what is only there to be read by people."""
    if isinstance(node, ast.Expr) and isinstance(node.value, ast.Constant):
        return
    if not table and isinstance(node, ast.Assign) and any(isinstance(to, ast.Name) and to.id == "SYSTEM" for to in node.targets):
        return
    for _, value in ast.iter_fields(node):
        for one in value if isinstance(value, list) else [value]:
            if isinstance(one, ast.AST):
                yield from _says(one, table)
            elif isinstance(one, (str, bytes)):
                yield str(one)


class _Look:
    """The files of a project as they are now: what each says, and the text of its code."""

    def __init__(self, root):
        files = [f for f in sorted(root.rglob("*")) if f.is_file() and "__pycache__" not in f.parts]
        self.parts = {f.stem: f for f in files if f.parent == root / "parts" and f.suffix == ".py"}
        self.files, self.text = [], {}
        for file in files:
            stat = file.stat()
            if stat.st_size > 1_000_000 and file.suffix != ".py":  # a mesh, which takes a while to read
                digest = _digest_of_large(str(file), stat.st_mtime_ns, stat.st_size)
            else:
                # Never by its time: two versions saved in one tick of a slow clock can be of one length.
                said = file.read_bytes()
                digest = hashlib.blake2b(said, digest_size=16).digest()
                if file.suffix == ".py":
                    self.text[file] = said.decode("utf-8", errors="replace")
            # With the part it belongs to, and by its place in the project: a size is checked in a copy of the folder, and
            # what says the same is the same.
            part = file.stem if file.parent == root / "parts" and file.suffix in (".py", ".md") and file.stem in self.parts else None
            self.files.append((part, repr((file.relative_to(root).as_posix(), digest)).encode()))
        self.names = frozenset(self.parts)
        self.shared = [f for f in files if f.suffix == ".py" and f.parent != root / "parts"]
        self.table = sum(len(re.findall(r"\bSYSTEM\b", one)) for one in self.text.values()) > 1


_looks = None  # {root: its _Look}, inside `looking_once`


@contextlib.contextmanager
def looking_once():
    """For work on many parts of a project that nobody writes meanwhile: its files are read once, and not for each part."""
    global _looks
    before, _looks = _looks, {} if _looks is None else _looks
    try:
        yield
    finally:
        _looks = before


def _look(root):
    if _looks is None:
        return _Look(root)
    if root not in _looks:
        _looks[root] = _Look(root)
    return _looks[root]


def _unread(look, path):
    """The other parts whose files building `path` cannot read. A name counts wherever it turns up in the code, in a text
    too, so what is left out is never something the build asks for."""
    if path not in look.text:
        raise FileNotFoundError(path)
    todo = [path, *look.shared]
    read = {path.stem}
    while todo:
        found = _mentions(look.text[todo.pop()], look.names, look.table)
        if found is None:
            return ()
        todo += [look.parts[name] for name in found - read]
        read |= found
    return look.names - read


def _stamp(root, path=None):
    """What every file a sibling can be built from says, whenever it was written. With
    `path`, that one part's build: a change to another part it never reads leaves it as it is.

    A build writes the project's folder out again each time, so times always look new.
    Geometry can come from outside the part file: measured() reads measurements.toml, any
    part can import from system.py, load a mesh or draw an SVG. Some comes from Settings:
    an insert's pocket follows the saved hardware, a vent's web the printer's nozzle, or
    the nozzle of the plate being laid out. Missing one of those would keep serving the
    old solid, silently, so any change to them rebuilds every sibling.
    """
    from .checks import settings_digest
    from .grille import PLATE_WALL

    look = _look(root)
    unread = _unread(look, path) if path is not None else ()
    out = hashlib.blake2b(repr((PLATE_WALL.get(), settings_digest())).encode(), digest_size=16)
    for part, says in look.files:
        if part not in unread:
            out.update(says)
    return out.hexdigest()


def _sibling(root, name):
    path = root / "parts" / f"{name.replace('-', '_')}.py"
    # A name and never a path: what use() finds is run.
    if not portable_component(name) or not path.is_file():
        raise FileNotFoundError(f"no part named {name!r} ({path} does not exist)")
    return path


# How the build worker has missing parts made on several cores, or None: see `engine_run._share_out`.
share_out = None


def _missing(rec):
    """Run the assembly dry, with a block for each part that has to be made. Returns that recorder: what is missing,
    and the names of all it places. It is loaded anew for this, so nothing the file keeps for itself, like a counter,
    has moved on when the real run goes on. A guess in one case only: an assembly that measures one of its parts can ask for
    another part than it will. Then that one is made in its turn, and the guess is never used for anything."""
    from . import builder, text
    from .grip import DRAFT
    from .inplace import JOINTS

    dry = _Recorder(draft=rec.draft, missing={})
    _active.append(dry)
    tokens = [(var, var.set(value)) for var, value in ((text.DRAWN, []), (JOINTS, []), (DRAFT, rec.draft))]
    loaded = dict(sys.modules)
    try:
        with builder.recording(rec.file):
            builder.load(rec.file).__wrapped__(**rec.asked)
    except Interrupted:
        raise
    except Exception:
        pass  # a block is no part. What was asked for until here still has to be made
    finally:
        for name in sys.modules.keys() - loaded.keys():
            if builder.of_a_project(sys.modules[name]):
                del sys.modules[name]
        sys.modules.update(loaded)
        for var, token in tokens:
            var.reset(token)
        _active.pop()
    return dry


def _next_build():
    """Another build begins. What the last one used stays, and of the rest only what was used lately. What read something
    outside the project was good for that one build."""
    from .measurements import OUTSIDE

    for key in [k for k, (_, read) in _built.items() if OUTSIDE in read]:
        del _built[key]
    spare = [k for k in _built if k not in _in_use]
    for key in spare[: max(0, len(spare) - _KEPT)]:
        del _built[key]
    _in_use.clear()


def _build(root, path, overrides, draft, count=(None, None)):
    """A sibling part as built, cached on what the project's files say. `count` is which of
    the assembly's parts it is, and of how many."""
    from . import builder, built_parts, measurements

    if not _active:
        _next_build()
    # `1`, `1.0` and `True` are equal and can still make three different parts.
    asked = tuple((k, type(v).__name__, v) for k, v in sorted(overrides.items()))
    had, known = recall.parts(), (str(path), asked, draft)
    if recall.posing() and had is not None and known in had:
        return had[known]  # the files are the ones of a moment ago
    made_of = (path.stem, _stamp(root, path), asked, draft)
    # An assembly names the files it placed, and a scan is read from its file later, so those stay with their folder.
    key = next((k for k in ((*made_of, None), (*made_of, str(root))) if k in _built), None)
    rec = drawing()
    if key is None:
        for key in ((*made_of, None), (*made_of, str(root))):
            if held := built_parts.find(key):
                break
        else:
            if rec is not None and rec.missing is not None:
                from build123d import Box

                key = (*made_of, None)
                rec.missing[key] = path, overrides
                return Box(10, 10, 10)
            if share_out is not None and rec is not None and rec.asked is not None and not rec.shared and len(_active) == 1:
                rec.shared = True
                share_out(root, rec)
                return _build(root, path, overrides, draft, count)
            if rec is None or not rec.shared:
                progress.say("building", path.stem, *count)
            read = set()
            token = measurements.READ.set(read)
            _active.append(None)
            try:
                with recall.apart():
                    shape = builder.build(path, overrides=overrides or None, draft=draft)[0]
            finally:
                _active.pop()
                measurements.READ.reset(token)
            held = shape, read
            if getattr(shape, "_nurb_scene", None) is None and getattr(shape, "_nurb_shown", None) is None:
                key = (*made_of, None)
        if recall.posing() and getattr(held[0], "_nurb_scene", None) is not None:
            # It only says where its pieces are: see `recall.posing`. A build needs the rest of it too.
            if had is not None:
                had[known] = held[0]
            return held[0]
        _built[key] = held
    _in_use.add(key)
    shape, read = _built[key] = _built.pop(key)  # the last one used is the last one dropped
    if had is not None:
        had[known] = shape
    # The assembly read these too, built just now or not, or its fit would never go stale.
    used = measurements.READ.get()
    if used is not None:
        used.update(read)
    return shape


def alone(shape, path, overrides):
    """One built part as an assembly of nothing else, to draw and check it the way an assembly will."""
    from build123d import Compound

    placed = copy.copy(shape)
    placed.label = pathlib.Path(path).stem
    out = Compound(children=[placed])
    out._nurb_scene = Scene(uses=(str(path),), instances=(PrintInstance(str(path), tuple(sorted(overrides.items())), shape),), statics=[placed])
    out._nurb_scene.places = ("0",)
    return out


def cut_from(name, region):
    """The piece of the sibling part `name` inside `region`, for a fit test.

    A fit test prints the part's real mating surface, so it should be the part's own
    geometry and not a redrawing that can drift from it. Only a part whose name ends
    in `_fit_test` may call this, and it gets the part as saved, at its own defaults,
    so a print of the test answers for the part that will be printed. The result is a
    new solid that keeps nothing of the part but its shape: a whole part's split,
    scenery or placements can never ride along into the test's export.
    """
    from .meshpart import Mesh

    frame = sys._getframe(1)
    here = pathlib.Path(frame.f_globals.get("__file__") or "")
    if here.parent.name != "parts":
        # The library reads the call from the fit test's own source, to rebuild it and
        # link its measurements, so a call from a shared helper would go unseen.
        raise ValueError('call cut_from("<part>", region) in the fit test\'s own file, not from a helper')
    if not here.stem.endswith("_fit_test"):
        raise ValueError(
            "cut_from() is for fit tests: name the part <part>_fit_test. A part that "
            "places whole siblings is an @assembly with use()"
        )
    if name.replace("-", "_").endswith("_fit_test"):
        raise ValueError("cut a fit test from the part it tests, not from another fit test")
    root = project_root(here.resolve().parent)
    path = _sibling(root, name)
    built = _build(root, path, {}, False)
    if getattr(built, "_nurb_scene", None) is not None:
        raise ValueError(f"{name} is an assembly; cut from one of the parts it places")
    piece = built & region
    empty = not piece.trimesh.volume if isinstance(piece, Mesh) else not piece or piece.volume <= 0
    if empty:
        raise ValueError(
            f"the region does not overlap {name}; place the box over the surface to test "
            f"(the part spans {_span(built)})"
        )
    # A boolean already returns a fresh shape, but copy() and moved() carry these
    # markers, and a split or a scene riding along is how a test exports as the part.
    for marker in [a for a in vars(piece) if a.startswith("_nurb_")]:
        delattr(piece, marker)
    return piece


def _span(shape):
    try:
        bb = shape.bounding_box()
    except AttributeError:
        lo, hi = shape.trimesh.bounds
        return f"X {lo[0]:.1f} to {hi[0]:.1f}, Y {lo[1]:.1f} to {hi[1]:.1f}, Z {lo[2]:.1f} to {hi[2]:.1f}"
    return f"X {bb.min.X:.1f} to {bb.max.X:.1f}, Y {bb.min.Y:.1f} to {bb.max.Y:.1f}, Z {bb.min.Z:.1f} to {bb.max.Z:.1f}"


def _counted(rec, source):
    """Which of the parts this assembly names is being placed, and of how many. Unknown for
    one that works its names out, and inside a smaller assembly, which is one of the count."""
    from .shared import _called

    names = _called(pathlib.Path(source).read_text(encoding="utf-8", errors="replace"), "use", include_dynamic=True)
    if len(_active) != 1 or None in names or len(rec.uses) > len(names):
        return None, None
    return len(rec.uses), len(names)


def use(name, **overrides):
    """Build a sibling part by name and return its solid, placed where it was modelled.

    Cached, so dragging an assembly slider in the viewer does not pay for a rebuild of
    every part it places. The cache stamp covers every file in the project, so a save
    to any of them lands on the next build. Each call returns a fresh wrapper around
    the cached geometry, because the caller is about to move it and two assemblies
    sharing one Python object would move each other.
    """
    from .meshpart import Mesh

    rec = _recorder("use()")
    root = _caller_root()
    path = _sibling(root, name)
    rec.uses.add(str(path))
    rec.names.add(path.stem)
    built = _build(root, path, overrides, rec.draft, _counted(rec, sys._getframe(1).f_code.co_filename))
    if isinstance(built, Mesh):
        raise ValueError(
            f"{name} is a mesh part, and an assembly places solids with joints and "
            "clearances that a mesh cannot carry. Join meshes inside one part with + instead"
        )
    shape = copy.copy(built)
    shape.label = name
    nested = getattr(shape, "_nurb_scene", None)
    if nested is not None:
        from .checks import card_or_default
        from .inplace import settle

        settle(shape, card_or_default(path), path)
    start = len(rec.instances)
    if nested is None:
        rec.instances.append(
            PrintInstance(str(path), tuple(sorted(overrides.items())), built)
        )
    else:
        # A nested assembly is not itself printable. Its leaf instances already carry
        # the exact overrides used while building it, so flatten those without losing
        # repeated parts or rebuilding from defaults later.
        rec.instances.extend(nested.instances)
    # The tag rides through Pos(), rotate() and the rest, so the wrapper can print only
    # what the assembly returns: a use() made to measure, or placed as an obstacle, is not printed.
    shape._nurb_instances = range(start, len(rec.instances))
    if nested is not None and nested.circuit is not None:
        from .electronics import nest

        nest(rec, shape)
    return shape


def again(solid):
    """One more print of a part that use() placed, for a helper that needs several of one."""
    rec = _recorder("again()")
    start = len(rec.instances)
    rec.instances.extend([rec.instances[n] for n in solid._nurb_instances])
    more = copy.copy(solid)
    more._nurb_instances = range(start, len(rec.instances))
    return more


def hinge(solid, axis, through, at=0.0, name=None, step=3.0):
    """Declare that this solid rotates about `axis`, and pose it at `at` degrees.

    `through` is the range the assembly claims to reach, and the claim is what the
    sweep tests: motion is checked against the declaration the same way min_wall is
    checked against the card. Positive angles follow the right hand rule about the
    axis direction, so the axis is also how you pick which way is opening.

    `step` is how far apart the positions are that Move shows and that are measured; the
    jam angle itself is bisected to a tenth of a degree regardless. What is clear of
    everything at two of them can't hit a thing between them unnoticed, however thin.
    Only pieces closer than 0.3 mm the whole way, like teeth in mesh, are judged at the
    steps alone. The default is right for doors and lids.
    """
    rec = _recorder("hinge()")
    lo, hi = float(through[0]), float(through[1])
    if not lo <= at <= hi:
        raise ValueError(f"hinge posed at {at} degrees, outside its declared ({lo}, {hi})")
    posed = solid.rotate(axis, at) if at else solid
    # Named in glued() before it was hung: the same piece, at any angle.
    rec.glued = [([posed if one is solid else one for one in pieces], glue) for pieces, glue in rec.glued]
    if rec.circuit is not None:
        rec.circuit.joins = [(*join, posed if through is solid else through) for *join, through in rec.circuit.joins]
    rec.hinges[id(posed)] = Hinge(
        solid=posed,
        axis=axis,
        lo=lo,
        hi=hi,
        at=float(at),
        name=name or getattr(solid, "label", "") or "the moving part",
        step=float(step),
    )
    return posed


def drive(param, through, step=3.0):
    """Declare that the parameter named `param` moves the whole mechanism through `through`.

    A hinge moves one solid about one axis. A gear train, a rack, a planetary set or
    a cam moves many solids at once, each by its own rule, and those rules are already
    written in the assembly: it poses every gear from the parameter. So the parameter
    is the joint. The sweep calls the assembly again at each step of `through` and
    checks every pair whose placement relative to each other changed, which is what
    catches teeth that grind at one angle and clear at the next.

    `step` is in the parameter's own units, degrees for a turn and mm for a slide.
    For teeth in mesh one step's motion should be smaller than a tooth's width or the
    sweep can step over a clash, so a train that turns 60 degrees for a tooth wants a
    step of a few degrees. What is clear at two steps is also checked between them. The viewer's slider spans exactly `through`.
    """
    rec = _recorder("drive()")
    if rec.drive is not None:
        raise ValueError(f"drive() declared twice: an assembly has one drive, and {rec.drive[0]!r} is it")
    lo, hi = float(through[0]), float(through[1])
    if not lo < hi:
        raise ValueError(f"drive({param!r}) needs a range that goes somewhere, not ({lo}, {hi})")
    if step <= 0:
        raise ValueError(f"drive({param!r}) needs a positive step, not {step}")
    rec.drive = (param, lo, hi, float(step))


def obstacle(solid, name="an obstacle"):
    """Context geometry: the wall, the machine, the shelf above.

    It collides like anything else, moves like anything else when the assembly poses it
    from the parameter that moves the rest, and is displayed like anything else. What it is
    not is printed -- an assembly is never exported as one STL anyway, but the name
    keeps the intent readable in the file.
    """
    rec = _recorder("obstacle()")
    if not hasattr(solid, "bounding_box") or isinstance(solid, (list, tuple)):
        raise ValueError(f"obstacle({name!r}) needs one solid, not a {type(solid).__name__}. Join several with Compound(children=[...]), or call it for each")
    if making.of(solid) is not None:
        raise ValueError(f"{making.of(solid).name!r} is marked with made(), so it is something to get. An obstacle() is already there: use only one of the two")
    rec.obstacles[id(solid)] = name
    solid.label = name
    return solid


def show_with(part, *solids, insert=None, access=None, spans=None):
    """Show a part next to what it is made for: the phone on the stand, the tool in the holder.

    Scenery is never printed. The checks look for interference at rest. Give insert
    (e.g. "-Z" to lower from above) to check straight entry and removal for every
    shown object. Give access as a dict of names to solids to reserve space for
    controls or fingers. Use access={} only if nothing needs access.
    For a pocket, spans maps "diameter" or the two transverse axes to names
    read by measured() for the widest sizes that pass through the opening.
    For open supports, map the exact section name to a recorded size at that station.
    Insertion and pocket axes use the final part coordinates. Call it last, on
    the part you return: anything done to its result rebuilds the shape and drops it.
    In an assembly it is an obstacle() that goes along with its piece, and what can't be shown or checked there is a finding.
    """
    solids = _flatten(solids)
    for solid in solids:
        if not hasattr(solid, "bounding_box"):
            raise ValueError(f"show_with(part, object) shows solids or a scanned object, not a {type(solid).__name__}")
    if (rec := drawing()) is not None:
        if insert is not None or access is not None or spans is not None:
            rec.unshown.append(("insert, access and spans are not checked in an assembly. Check insertion and access on the individual part that holds the object.",
                                "Whether the object goes in and out isn't checked where several parts are together. Ask to check it on the part that holds it."))
        rec.beside += solids
        if hasattr(part, "location"):
            part._nurb_beside = [*getattr(part, "_nurb_beside", []), *((solid, part.location) for solid in solids)]
        return part
    if insert is not None or access is not None or spans is not None or hasattr(part, "_nurb_fit"):
        if getattr(part, "_nurb_scene", None) is not None:
            raise ValueError("Check insertion and access on the individual part that holds the object.")
        if not solids or getattr(part, "_nurb_shown", None):
            raise ValueError("Pass the objects and their fit checks together in one show_with call.")
        if insert is not None and insert not in ("X", "-X", "Y", "-Y", "Z", "-Z"):
            raise ValueError('Use an insertion direction like "-Z" for entry from above.')
        if access is not None and (not isinstance(access, dict) or any(
            not isinstance(name, str) or not name.strip() or getattr(space, "volume", 0) <= 0
            for name, space in access.items()
        )):
            raise ValueError("Give access as a dictionary of names and solids for the space to keep clear.")
        if spans is not None and (not insert or not isinstance(spans, dict) or any(
            not isinstance(axis, str) or axis == insert[-1] or not isinstance(name, str) or not name.strip()
            or (axis not in {"diameter", "X", "Y", "Z"}
                and not re.fullmatch(r".+_(?:width|diameter)_[xyz]_at_[xyz]_\d+(?:_\d+)?_mm", axis))
            for axis, name in spans.items()
        )):
            raise ValueError("Give insert and map diameter, transverse axes or exact section keys to measurement names.")
        if spans and len(set(spans.values())) != len(spans):
            raise ValueError("Confirm the maximum for each direction separately.")
        part._nurb_fit = (insert, access, spans or {})
    part._nurb_shown = [*getattr(part, "_nurb_shown", []), *solids]
    return part


def _returned(rec, result):
    """(the solids an assembly returned, what show_with() put beside them). What is returned itself stays what it is: a piece that prints, or
    something to buy. The rest are obstacles, each where its piece went since, or where it was put when its piece was cut or joined after
    that and is a new shape. What can't be drawn is left out, and `rec.unshown` says so: a design never fails over its scenery."""
    from .builder import _put

    own, shown, seen = [], [], set()
    for solid in _flatten(result):
        if hasattr(solid, "wrapped") or id(solid) not in rec.obstacles:
            own.append(solid)
        else:
            rec.unshown.append(_no_scenery(solid))
    mine = {id(solid) for solid in own}
    put = [(thing, solid.location * was.inverse() if solid.location != was else None) for solid in own for thing, was in getattr(solid, "_nurb_beside", ())]
    carried = {id(thing) for thing, _ in put}
    for thing, move in [*put, *((thing, None) for thing in rec.beside if id(thing) not in carried)]:
        if id(thing) in mine or (move is None and id(thing) in seen):
            continue
        if why := _no_scenery(thing):
            if id(thing) not in seen:
                rec.unshown.append(why)
            seen.add(id(thing))
            continue
        if move is None:
            seen.add(id(thing))
        thing = thing if move is None else _put(thing, move)
        # Nobody knows what to get by "Object 144 × 72 × 60 mm", and it was on no list while show_with() did nothing here.
        thing._nurb_nameless = not getattr(thing, "label", "")
        rec.obstacles[id(thing)] = thing.label = getattr(thing, "label", "") or "an obstacle"
        shown.append(thing)
    return own, shown


def _only_piece(rec, own):
    """The one solid an assembly returns, when it draws that itself and has nothing but stand-ins beside it: then it is the print, lying as it
    was drawn. Beside another piece a solid can be a lamp somebody only wanted to see, so there it has to be said: see `making.findings`."""
    pieces = [s for s in own if id(s) not in rec.obstacles]
    if len(pieces) != 1 or getattr(pieces[0], "wrapped", None) is None or making.of(pieces[0]) is not None:
        return None
    (piece,) = pieces
    return None if any(hasattr(piece, mark) for mark in ("_nurb_scene", "_nurb_posed", "_nurb_lost")) or len(piece.solids()) != 1 else piece


def _no_scenery(thing):
    """Why an assembly can't show this beside a piece, for the agent and for the person, or None when it can."""
    name = " ".join(str(getattr(thing, "label", "") or getattr(thing, "name", "") or "the object").replace("_", " ").split())
    name = name[:1].upper() + name[1:]
    if (made := making.of(thing)) is not None:
        return (f"{made.name} is not shown: made() says that it is something to get. Return it like any other piece, or leave made() out when it is already there.",
                f"{made.name} isn't shown, because it is also something to get. Ask to put it in as a piece of its own.")
    if not hasattr(thing, "wrapped"):
        return (f"{name} is not shown: an assembly can't show a scan or a mesh. Draw the object there in a few plain solids, and show the scan in the part that holds it.",
                f"{name} isn't shown, because a scan can't be shown where several parts are together. Ask to draw it there in plain shapes.")
    if not getattr(thing, "volume", 0) > 0:
        return (f"{name} is not shown: it has no thickness. Draw it as a solid.", f"{name} isn't shown, because it has no thickness. Ask to draw it as a solid thing.")
    return None


def _flatten(result):
    if isinstance(result, (tuple, list)):
        out = []
        for item in result:
            out.extend(_flatten(item))
        return out
    return [result]


def _places(solid, place):
    """Where each instance `solid` stands for is in the scene, numbered the way `builder._leaves` does."""
    inner = getattr(solid, "_nurb_scene", None)
    if inner is not None and len(inner.places) == len(solid._nurb_instances):
        return [f"{place}.{below}" for below in inner.places]
    return [place] * len(solid._nurb_instances)


def assembly(fn):
    """Mark a function as an assembly. Its keyword defaults are parameters, exactly
    like a part's, so the viewer's sliders drive the pose.

    The function returns its placed solids (a tuple, or one solid); the runtime
    compounds them for display and carries the recorded joints on the compound, which
    is how the checks know to sweep instead of running the printability rules.
    """
    params, takes_draft = declared(fn)

    @functools.wraps(fn)
    def wrapped(**kwargs):
        from build123d import Compound

        draft = bool(kwargs.pop("draft", False))
        rec = _Recorder(draft=draft)
        if not _active:
            _next_build()
        _active.append(rec)
        try:
            if takes_draft:
                kwargs["draft"] = draft
            rec.asked, rec.file = kwargs, fn.__globals__.get("__file__")
            memory = recall.Memory()
            with recall.lines(memory):
                result = fn(**kwargs)
        finally:
            _active.pop()

        own, shown = _returned(rec, result)
        solids = own + shown
        for s in solids:
            if id(s) not in rec.obstacles:
                making.settled(s)
        changed.claim(rec, solids)
        if any(making.of(s) for s in solids):
            from . import wood

            # Drawn with the wall, a screw through one of the pieces is still something to buy.
            bought = {}
            for s in wood.wall_screws([s for s in solids if id(s) in rec.obstacles], solids):
                # On a copy: the file may hand the same solid to obstacle() again.
                bought[id(s)] = copy.copy(s)
                bought[id(s)]._nurb_made = making.Made("bought", s.label)
            solids = [bought.get(id(s), s) for s in solids]
        returned = {id(s) for s in solids}
        for h in rec.hinges.values():
            if id(h.solid) not in returned:
                raise ValueError(
                    f"hinge({h.name!r}) was declared but the hinged solid was not "
                    f"returned. Return what hinge() returned, not what went in."
                )
        # Once per returned solid, not once per use(): one use() placed three times is
        # three shelves to print.
        scene = Scene(
            name=fn.__name__,
            unshown=tuple(dict.fromkeys(rec.unshown)),
            uses=tuple(sorted(rec.uses)),
            instances=tuple(
                rec.instances[n]
                for s in solids
                if id(s) not in rec.obstacles
                for n in getattr(s, "_nurb_instances", ())
            ),
        )
        if rec.hinges:
            scene.values, scene.solids = kwargs, solids

            def again(name, value):
                def run():
                    other = _Recorder(draft=draft)
                    _active.append(other)
                    try:
                        return other.hinges, sum(_returned(other, fn(**{**kwargs, name: value})), [])
                    finally:
                        _active.pop()

                return recall.again(memory, run)

            scene.again, scene.steers = again, _steers(fn)
        if rec.drive is not None:
            scene.drive = _declare_drive(fn, kwargs, draft, rec.drive, len(own), solids, memory)
            scene.drive.rest = solids
        for s in solids:
            if id(s) in rec.hinges:
                scene.hinges.append(rec.hinges[id(s)])
            elif id(s) in rec.obstacles:
                scene.obstacles.append(s)
            else:
                scene.statics.append(s)
        at = {id(s): i for i, s in enumerate([h.solid for h in scene.hinges] + scene.statics)}
        scene.places = tuple(
            place
            for s in solids
            if id(s) not in rec.obstacles and getattr(s, "_nurb_instances", ())
            for place in _places(s, str(at[id(s)]))
        )
        if not scene.instances and (piece := _only_piece(rec, own)) is not None:
            values = tuple(sorted((k, v) for k, v in kwargs.items() if k != "draft"))
            scene.alone = fn.__name__
            scene.instances, scene.places = (PrintInstance(rec.file or fn.__name__, values, piece),), ("0",)
        for pieces, glue in rec.glued:
            if lost := next((s for s in pieces if id(s) not in at), None):
                raise ValueError(f"glued() names {getattr(lost, 'label', '') or 'a piece'!r}, and that is not one of the pieces returned. Call it last, with the pieces exactly as you return them, after every cut, Pos() and Rot(). An obstacle() can't be glued")
            scene.glued.append(([str(at[id(s)]) for s in pieces], glue))
        if rec.circuit is not None:
            from .electronics import settled

            scene.circuit = settled(rec, solids, at)
        comp = Compound(children=[copy.copy(s) for s in solids])
        comp._nurb_scene = scene
        if rec.in_place is not None:
            scene.in_place, scene.tabs, pieces = rec.in_place
            if {id(s) for s in pieces} - set(rec.obstacles) != set(at):
                raise ValueError("Return what print_in_place() returned, with every printed piece in it. If something goes on later, make an assembly of the pieces that print together and place it here with use()")
            if making.leaves(comp) is not None:
                raise ValueError("print_in_place() is for pieces that are all printed. Leave it out of a design with a made() piece, or make an assembly of the printed ones and place it here with use()")
        if scene.circuit is not None and not _active:  # placed in another assembly, that one gets a stand
            robot_stand.of(comp)
        return comp

    choices, colors, fonts, artworks, layouts = parameter_controls(fn, params)
    wrapped._nurb = PartDef(
        fn=wrapped,
        name=fn.__name__,
        params=params,
        accepts_draft=True,
        docs=param_docs(fn, params),
        choices=choices,
        colors=colors,
        fonts=fonts,
        artworks=artworks,
        layouts=layouts,
    )
    return wrapped


def _declare_drive(fn, kwargs, draft, declared_drive, count, rest, memory):
    """The Drive a scene carries, with a way to rebuild the mechanism at any value."""
    param, lo, hi, step = declared_drive
    if param not in kwargs:
        named = ", ".join(k for k in kwargs if k != "draft") or "none"
        raise ValueError(
            f"drive({param!r}) names no parameter of this assembly (it has: {named}). "
            "Name the keyword default the slider moves"
        )
    at = kwargs[param]
    if isinstance(at, bool) or not isinstance(at, (int, float)):
        raise ValueError(f"drive({param!r}) needs a number parameter, and {param} defaults to {at!r}")
    if not lo <= at <= hi:
        raise ValueError(f"{param} is {at}, outside the ({lo:g}, {hi:g}) its drive() declares")

    def pose(value):
        rec = _Recorder(draft=draft)
        _active.append(rec)
        try:
            out, shown = _returned(rec, fn(**{**kwargs, param: value}))
        finally:
            _active.pop()
        if len(out) != count:
            raise ValueError(
                f"the assembly returns {len(out)} solids at {param}={value:g} and {count} "
                f"at {param}={at:g}: return the same solids, in the same order, at every value"
            )
        out += shown
        # Something that is only shown in some positions stands still in the others.
        return (out + rest[len(out):])[:len(rest)]

    return Drive(param, lo, hi, float(at), step, lambda value: recall.again(memory, lambda: pose(value)))


def _stand_ins(scene):
    """Which obstacles move. It is asked before the checks run, and the shape goes to the page only after
    it, so a drive is looked at in two places along its travel and not at every step."""
    from .motion import samples, shift

    moved = {id(o) for h in scene.hinges for o in _posed_by(scene, h)[1]}
    if d := scene.drive:
        at = {id(s): i for i, s in enumerate(d.rest)}
        values = [v for v in samples(d) if v != d.at]
        # The far end, and a third of the way for what comes full circle.
        for v in dict.fromkeys(values[k] for k in (-1, len(values) // 3)):
            left = [o for o in scene.obstacles if id(o) not in moved]
            if not left:
                break
            try:
                posed = d.repose(v)
            except Exception:  # the sweep meets it too, and says what is wrong
                break
            for o in left:
                there = posed[at[id(o)]]
                if not _same_place(o, there) and shift(o, there) is not None:
                    moved.add(id(o))
    return [k for k, o in enumerate(scene.obstacles) if id(o) in moved]


# --- the sweep ---------------------------------------------------------------


_EPS = 1e-4  # mm3; below this an intersection is numerical noise, not a collision


def _inside(bb, outer, slack=0.5):
    return (
        bb.min.X >= outer.min.X - slack
        and bb.min.Y >= outer.min.Y - slack
        and bb.min.Z >= outer.min.Z - slack
        and bb.max.X <= outer.max.X + slack
        and bb.max.Y <= outer.max.Y + slack
        and bb.max.Z <= outer.max.Z + slack
    )


def _apart(a, b, by=0.0):
    """True when two boxes are more than `by` apart along some axis.

    Boxes that far apart hold solids at least that far apart, so neither a boolean nor
    a distance between them can tell the sweep anything it does not already know.
    """
    return (
        a.max.X + by < b.min.X
        or b.max.X + by < a.min.X
        or a.max.Y + by < b.min.Y
        or b.max.Y + by < a.min.Y
        or a.max.Z + by < b.min.Z
        or b.max.Z + by < a.min.Z
    )


@dataclass
class _Box:
    min: object  # build123d Vector
    max: object


def _reach(h):
    """A box that holds the hinged solid at every angle it can take.

    The solid stays within the cylinder about its axis that its own box's farthest
    corner sweeps, and between the planes square to the axis through its nearest and
    farthest corners: distance from a line is convex, so no point of the box lies
    farther out than a corner. The box of that cylinder is what a fixed part has to
    come near before any pose is worth testing against it, so a part outside it is
    dropped once for the whole sweep instead of once per pose.
    """
    import math

    from build123d import Vector

    bb = h.solid.bounding_box()
    origin = Vector(h.axis.position)
    u = Vector(h.axis.direction).normalized()
    corners = [
        Vector(x, y, z) - origin
        for x in (bb.min.X, bb.max.X)
        for y in (bb.min.Y, bb.max.Y)
        for z in (bb.min.Z, bb.max.Z)
    ]
    along = [c.dot(u) for c in corners]
    radius = max((c - u * c.dot(u)).length for c in corners)
    ends = [origin + u * min(along), origin + u * max(along)]
    pad = [radius * math.sqrt(max(0.0, 1.0 - k * k)) for k in (u.X, u.Y, u.Z)]
    lo = [min(e.X for e in ends), min(e.Y for e in ends), min(e.Z for e in ends)]
    hi = [max(e.X for e in ends), max(e.Y for e in ends), max(e.Z for e in ends)]
    return _Box(
        Vector(*(v - p for v, p in zip(lo, pad))),
        Vector(*(v + p for v, p in zip(hi, pad))),
    )


class _Travel:
    """Solids on their way: where each is at every value, and which of them come close, touch or overlap there.

    A solid is the pieces of it that never change, and where they stand. So a position is a few matrices, two pieces that
    keep to each other are looked at once, and only a solid that is really made anew on the way gets a mesh of its own.
    `solids(v)` are all of them at a value, and what comes out is asked for the pairs (i, j) of their places."""

    def __init__(self, rest, at, solids, meshes, apart):
        self.rest, self.start, self.solids, self.meshes = rest, at, solids, meshes
        self.apart = apart  # mm that is known to be between two before their exact solids are left out
        self._pieces, self._moves, self._known, self._last, self._rays = {at: [meshes.pieces(s) for s in rest]}, {}, {}, {}, {}

    def _put(self, value):
        """[(its body, 4 x 4)] for each solid."""
        if value not in self._pieces:
            first, out = self._pieces[self.start], []
            for j, solid in enumerate(self.solids(value)):
                pieces = self.meshes.pieces(solid)
                if [body for body, _ in pieces] != [body for body, _ in first[j]] and (delta := self._shift(j, solid)) is not None:
                    pieces = [(body, delta @ place) for body, place in first[j]]
                out.append(pieces)
            self._pieces[value] = out
        return self._pieces[value]

    def _shift(self, j, solid):
        from .motion import shift

        return shift(self.rest[j], solid)

    def moved(self, value, j):
        """How solid `j` moved since the start, 4 x 4, or None when it is another shape there."""
        import numpy as np

        if (value, j) not in self._moves:
            before, now = self._pieces[self.start][j], self._put(value)[j]
            delta = None
            if [body for body, _ in before] == [body for body, _ in now]:
                deltas = [b @ np.linalg.inv(a) for (_, a), (_, b) in zip(before, now)] or [np.eye(4)]
                delta = deltas[0] if all(np.allclose(one, deltas[0], atol=1e-6) for one in deltas) else None
            self._moves[value, j] = delta
        return self._moves[value, j]

    def room(self, values):
        """(the low corners, the high corners) of a box round each solid at all of these values."""
        import numpy as np

        low, high = np.full((len(self.rest), 3), np.inf), np.full((len(self.rest), 3), -np.inf)
        for value in values:
            for j, pieces in enumerate(self._put(value)):
                for body, at in pieces:
                    if not body.empty:
                        middle, half = at[:3, :3] @ body.middle + at[:3, 3], np.abs(at[:3, :3]) @ body.half
                        low[j], high[j] = np.minimum(low[j], middle - half), np.maximum(high[j], middle + half)
        return low, high

    def _near(self, value, pair):
        """[(a body, a body, where the second is seen from the first)] of what can come within the moving gap."""
        one, other = (self._put(value)[i] for i in pair)
        out = []
        for a, here in one:
            for b, there in other:
                if not a.empty and not b.empty:
                    place = gaps.seen_from(here, there)
                    if gaps.box_gap(a, b, place) < MOVING:
                        out.append((a, b, place))
        return out

    def _look(self, a, b, place):
        """(a distance they have at least, the volume they share) of two pieces. Under the moving gap the distance only says
        whether they touch: below the mesh's own error they do."""
        two = id(a), id(b)
        key = *two, (place.round(7) + 0.0).tobytes()
        if key in self._known:
            return self._known[key]
        if (far := gaps.box_gap(a, b, place)) < MOVING:
            # What lies between two can't shrink by more than the one moved.
            before, had = self._last.get(two, (None, 0.0))
            far = had - gaps.moved_by(b, before, place) if had > MOVING else 0.0
        if far >= MOVING:
            self._known[key] = far, 0.0
            return self._known[key]
        found = None
        if 0 < had <= MOVING and gaps.clear_by(a, b, place, self.apart) and gaps.close(a, b, place, self._rays.setdefault(two, [])):
            found = MOVING / 2, 0.0
        if found is None:
            far = gaps.measured(a, b, place, WIDE)
            found = far, gaps.shared(a, b, place) if far <= self.apart else 0.0
        self._last[two] = place, found[0]
        self._known[key] = found
        return found

    def nears(self, value, pairs):
        """The `pairs` closer than the moving gap, as {pair: gap}. A gap is 0 when they touch and else only says that they are close:
        `measure` says how close."""
        out = {}
        for pair in pairs:
            gap = min((self._look(*near)[0] for near in self._near(value, pair)), default=MOVING)
            if gap < MOVING:
                out[pair] = 0.0 if gap < _MESH_TOLERANCE else MOVING / 2
        return out

    def measure(self, value, pair):
        return min((gaps.measured(a, b, place, MOVING) for a, b, place in self._near(value, pair)), default=MOVING)

    def meeting(self, value, pairs):
        """The `pairs` that can overlap. Pieces inside one solid can overlap too, so the solids have the last word."""
        return [pair for pair in pairs if sum(self._look(*near)[1] for near in self._near(value, pair)) > _MESH_EPS]

    def touching(self, value, pairs):
        """The `pairs` that aren't sure to be more than `apart` from each other. Of a solid whose mesh doesn't close nobody is sure."""
        open_ = {i for pair in pairs for i in pair if any(body.empty for body, _ in self._put(value)[i])}
        return [pair for pair in pairs if open_.intersection(pair) or any(self._look(*near)[0] <= self.apart for near in self._near(value, pair))]

    def between(self, low, high, pairs):
        """A value between these two where a pair overlaps that was clear of each other at both, or None: a thin rib can go by
        in one step. The way from one to the next is taken to be even, and whoever gets an answer asks the design itself there."""
        for i, j in pairs:
            one, one_, other, other_ = (self._put(value)[k] for k in (i, j) for value in (low, high))
            if [body for body, _ in one + other] != [body for body, _ in one_ + other_]:
                continue
            for (a, here), (_, here_) in zip(one, one_):
                for (b, there), (_, there_) in zip(other, other_):
                    if not a.empty and not b.empty:
                        part = self._hit_on_the_way(a, b, gaps.seen_from(here, there), gaps.seen_from(here_, there_))
                        if part is not None:
                            return low + (high - low) * part
        return None

    def _hit_on_the_way(self, a, b, start, end):
        """The part of the way, 0 to 1, where two pieces that are clear at both ends overlap, or None when they never do."""
        path, todo = None, [(0.0, start, 1.0, end)]
        while todo:
            low, one, high, other = todo.pop()
            far = gaps.drift(b, one, other)
            # Nothing on a way this short is further than MOVING from an end of it. And whoever goes less than lies
            # between the two at both ends together never gets there.
            if far < 2 * MOVING or gaps.box_gap(a, b, one) + gaps.box_gap(a, b, other) >= far or self._look(a, b, one)[0] + self._look(a, b, other)[0] >= far:
                continue
            path, middle = path or gaps.on_the_way(start, end), (low + high) / 2
            place = path(middle)
            if self._look(a, b, place)[1] > _MESH_EPS:
                return middle
            todo += [(middle, place, high, other), (low, one, middle, place)]
        return None


WIDE = 1.0  # mm: two that are further apart are measured up to here, which settles the next positions too


@dataclass
class _Graze:
    """A pass closer than the moving gap, with clear poses on both sides of it."""

    pair: tuple  # indices of the two solids
    lo: float  # the gap is lost after this pose and found again before `hi`, both bisected
    hi: float
    at: float  # the walked pose where the pair came closest


def _grazes(walk, near_at, measure, resolution, stop=None):
    """Each pair's closest pass that the motion enters and leaves again.

    `walk` is [(pose, {pair: gap})] over the whole travel the joint reaches, in pose
    order, so the answer does not depend on where the slider happens to sit. A pair
    near at every pose is the joint itself (a knuckle on its hinge line, teeth in mesh),
    and a run that reaches either end of the walk is the stop that ends the travel (a
    door resting on it, or the approach to a jam, which the jam already reports), so
    only a run with clear poses on both sides of it counts. `near_at(pose, pairs)`
    answers like one entry of the walk and is what bisects each edge of the run, and
    `measure(pose, pair)` says how close they are exactly, which the walk only says roughly.
    """

    def edge(clear, near, pair):
        while abs(near - clear) > resolution:
            if stop and stop():
                raise Interrupted
            mid = (clear + near) / 2
            if pair in near_at(mid, [pair]):
                near = mid
            else:
                clear = mid
        return near

    found = []
    for pair in sorted({p for _, n in walk for p in n}):
        flags = [pair in n for _, n in walk]
        best = None  # (first, last, pose, gap) of the closest bounded run
        k = 0
        while k < len(flags):
            if not flags[k]:
                k += 1
                continue
            last = k
            while last + 1 < len(flags) and flags[last + 1]:
                last += 1
            if k > 0 and last < len(flags) - 1:
                pose, gap = min(((walk[m][0], measure(walk[m][0], pair)) for m in range(k, last + 1)), key=lambda s: s[1])
                if best is None or gap < best[3]:
                    best = (k, last, pose, gap)
            k = last + 1
        if best is not None:
            first, last, pose, _ = best
            a = edge(walk[first - 1][0], walk[first][0], pair)
            b = edge(walk[last + 1][0], walk[last][0], pair)
            found.append(_Graze(pair, min(a, b), max(a, b), pose))
    return found


def _graze_finding(g, solids, names, unit, pose):
    """A pass that rubs, in checks.py's vocabulary, measured on the exact faces.

    `solids` are where the closest walked pose put them and `names` what to call each.
    The meshes are good to a hundredth, so a pass they put just under the gap can
    measure just over it on the exact faces, and then it is not a graze: None.
    """
    from .checks import WARN, Finding

    i, j = g.pair
    a, b = names[i], names[j]
    gap, p, q = solids[i].distance_to_with_closest_points(solids[j])
    if gap >= MOVING:
        return None
    return Finding(
        RULE,
        WARN,
        f"{a} passes {gap:.2f}mm from {b} at {pose}{g.at:.1f}{unit}, under the {MOVING:g}mm "
        f"a moving pair needs from {pose}{g.lo:.1f} to {g.hi:.1f}{unit}",
        plain=f"{a} brushes past {b} with only {gap:.1f}mm to spare, so {'' if making.of(solids[i]) and making.of(solids[j]) else 'once printed '}it will likely rub or catch there",
        value=g.at,
        where=tuple(round(v, 2) for v in ((p.X + q.X) / 2, (p.Y + q.Y) / 2, (p.Z + q.Z) / 2)),
    )


def _hits(moved, others, snaps=None, axis=None, close=None):
    """The overlap volume and where it is, or (0, None).

    A snap overlaps its catch on the way past, on purpose. With `snaps`, a list, an overlap
    on a snap either of them carries is added there and is not a hit. Its depth is measured about
    `axis`, so it is the same whichever way the hinge points. `close` are the ones of `others` that
    are not known to be clear of it: the kernel is only asked about those."""
    from .motion import CATCH, snap_spots, thinnest

    worst, where = 0.0, None
    clicks = snap_spots([moved, *others]) if snaps is not None else []
    box = None
    for other in others if close is None else close:
        box = box or moved.bounding_box()
        # Disjoint boxes cannot intersect, and this reject is what keeps a clean
        # sweep of a real scene affordable: at most poses the mover is nowhere near
        # most of the scene, and an OCCT boolean is the expensive way to learn that.
        if _apart(box, other.bounding_box()):
            continue
        try:
            common = moved & other
            vol = common.volume if common else 0.0
        except Exception:  # an empty boolean, depending on kernel mood
            vol = 0.0
        if vol > max(_EPS, worst):
            bb = common.bounding_box()
            # A real intersection is a subset of both inputs. OCCT handed a
            # degenerate solid can return chunks of the other operand instead,
            # which would read as a huge phantom collision; refusing it loudly
            # names the solid to fix, where a silent zero would hide it and a
            # phantom finding would send someone redesigning a working hinge.
            label = getattr(other, "label", "") or "a fixed part"
            if not _inside(bb, other.bounding_box()):
                raise ValueError(
                    f"intersecting with {label} returned geometry outside it "
                    f"({vol:.0f}mm3) -- that solid is likely degenerate"
                )
            for piece in common.solids() if clicks else [common]:
                spot = piece.bounding_box().center()
                deep = thinnest([tuple(v) for v in piece.vertices()], axis and (tuple(axis.position), tuple(axis.direction))) if clicks else 0
                if any(on(tuple(spot)) for on in clicks) and deep <= CATCH:
                    snaps.append(dict(depth=round(deep, 2), where=[round(v, 2) for v in spot]))
                elif piece.volume > max(_EPS, worst):
                    worst, where = piece.volume, (*spot, label)
    return worst, where


def _movers(h, t):
    """The hinged solid and what it holds, where `t` degrees puts them."""
    return [s.rotate(h.axis, t - h.at) if t != h.at else s for s in (h.solid, *h.held)]


def _strikes(h, t, others, travel, snaps=None):
    """The worst of `_hits` at `t` degrees, for the hinged solid and what it holds: (volume, where, who)."""
    who, turning = [h.name, *(getattr(o, "label", "") or "what it holds" for o in h.held)], 1 + len(h.held)
    close = travel.touching(t, [(i, turning + k) for i in range(turning) for k in range(len(others))])
    if not close:
        return 0.0, None, h.name
    near = [[others[k - turning] for i, k in close if i == n] for n in range(turning)]
    return max(((*_hits(s, others, snaps, h.axis, near[n]), name) for n, (s, name) in enumerate(zip(_movers(h, t), who))), key=lambda hit: hit[0])


def _clicked(marks, at, snaps):
    """Keep the deepest place along the travel where a snap pushes past, once."""
    for snap in snaps:
        same = next((m for m in marks if m["kind"] == "catch"), None)
        if same is None:
            marks.append(dict(kind="catch", snap=True, at=at, **snap))
        elif snap["depth"] > same["depth"]:
            same.update(at=at, **snap)


def _rewind(marks, walk, at, clear, free, snaps):
    """Where to look for the start of an overlap that never cleared: behind the snap it was taken for."""
    if snaps is not None or not marks or free == clear:
        return clear, walk
    marks[:] = [m for m in marks if abs(m["at"] - at) <= abs(free - at) or (m["at"] - at) * (clear - at) < 0]
    return free, [row for row in walk if abs(row[0] - at) <= abs(free - at)]


def _stepped(travel, near, start, values, stop):
    """(which step, value) along a walk, with any place between two of them where something is hit that was clear at both."""
    pairs, before = near.pairs, start
    for i, value in enumerate(values, 1):
        if stop and stop():
            raise Interrupted
        met = {**near(before), **near(value)}
        hidden = travel.between(before, value, [pair for pair in pairs if pair not in met])
        if hidden is not None:
            yield i - 1, hidden
        yield i, value
        before = value


class _Near:
    """What comes close at a value, asked once for each."""

    def __init__(self, travel, pairs):
        self.travel, self.pairs, self._found = travel, pairs, {}

    def __call__(self, value, which=None):
        if which is not None:
            return self.travel.nears(value, which)
        if value not in self._found:
            self._found[value] = self.travel.nears(value, self.pairs)
        return self._found[value]


def _limit(h, others, direction, travel, stop=None, near=None, marks=None):
    """The last clear angle sweeping from the pose toward one end of the range.

    Coarse steps find the first collision, bisection then pins the boundary to under
    a tenth of a degree. Angles are absolute joint angles, not offsets from the pose.

    With `near(t)`, each clear pose is measured too, and the walk comes back as the
    third value, [(angle, {pair: gap})] in walk order, for _grazes. The last
    value is the overlapping sample on the other side of the bisection.
    """
    end = h.hi if direction > 0 else h.lo
    span = abs(end - h.at)
    walk = []
    if span < 1e-9:
        return end, None, walk, None
    clear, hit, contact = h.at, None, None
    free = h.at  # the last pose where nothing overlapped, a snap included
    steps = int(span // h.step) + 1
    values = [h.at + direction * min(i * h.step, span) for i in range(1, steps + 1)]
    for i, t in _stepped(travel, near, h.at, values, stop):
        # A snap is excused on its way past. One still overlapping where the travel ends is a jam.
        snaps = [] if marks is not None and i < steps and t != end else None
        vol, where, who = _strikes(h, t, others, travel, snaps)
        if vol:
            hit, contact = t, (*where, who)
            clear, walk = _rewind(marks, walk, h.at, clear, free, snaps)
            break
        clear = t
        free = free if snaps else t
        if snaps:
            _clicked(marks, t, snaps)
        if near:
            walk.append((t, near(t)))
    if hit is None:
        return end, None, walk, None
    while abs(hit - clear) > 0.1:
        if stop and stop():
            raise Interrupted
        mid = (hit + clear) / 2
        vol, where, who = _strikes(h, mid, others, travel, snaps)
        if vol:
            hit, contact = mid, (*where, who)
        else:
            clear = mid
    return clear, contact, walk, hit


def sweep(scene, stop=None):
    """Findings for every declared joint, in checks.py's own vocabulary.

    Each hinge sweeps alone; other hinged solids stand frozen at their pose, which is
    the conservative reading of a mechanism you can only move one hand at a time.

    `stop` is polled between poses; when it turns true the sweep raises Interrupted
    instead of finishing an answer nobody wants anymore.
    """
    from .motion import hinge_track

    scene.tracks.clear()
    scene.still.clear()
    for s in [h.solid for h in scene.hinges] + scene.statics:
        inner = getattr(s, "_nurb_scene", None)
        if inner is not None and (inner.drive or inner.hinges) and not scene.drive:
            scene.still.append(f"{getattr(s, 'label', '') or 'an assembly placed here'} moves when it is opened by itself, and stands still here. To move it here too, place its parts in this assembly and declare the drive() or hinge() here")
    found = drive_sweep(scene.drive, stop, scene) if scene.drive else []
    meshes = _Meshes()
    for index, h in enumerate(scene.hinges):
        progress.say("turning", h.name, index + 1, len(scene.hinges))
        # A stand-in it carries goes round with it, so it is not in its way.
        h.held = _posed_by(scene, h)[1] if scene.obstacles else []
        others = (
            scene.statics
            + [o for o in scene.obstacles if not any(o is held for held in h.held)]
            + [o.solid for o in scene.hinges if o is not h]
        )
        # Whatever stays clear of everywhere the hinged solid can reach, grown by the
        # moving gap, can neither jam it nor rub it, at any pose.
        reaches = [_reach(replace(h, solid=s)) for s in (h.solid, *h.held)]
        others = [o for o in others if not all(_apart(reach, o.bounding_box(), MOVING) for reach in reaches)]
        if not others:
            if h.step > 0 and (h.hi - h.lo) / h.step <= 4096:
                scene.tracks.append(hinge_track(index, h, scene=scene, meshes=meshes))
            else:
                scene.still.append(f"{h.name} has more positions than Move can hold. Give hinge() a larger step")
            continue
        words, walk, hits, marks = _hinge_walk(h, others, meshes, stop)
        found += words
        if walk is not None:
            scene.tracks.append(hinge_track(index, h, walk, hits, marks, scene=scene, meshes=meshes))
        else:
            scene.still.append(f"{h.name} runs into something where it stands, so there is no swing to show until that is fixed")
    _name_poses(scene)
    return found


# What each hinge met on its way round, kept while it and everything in its reach stay as
# they were: a change somewhere else in the assembly cannot change it.
_walked = {}
_WALKED_KEPT = 64
atexit.register(_walked.clear)


def _hinge_walk(h, others, meshes, stop=None):
    """One hinge against what it can reach: (findings, walk, hits, marks), the walk None
    when it collides before it moves."""
    from .snaps import placed_snaps

    def stands(solid):
        return solid.wrapped.TShape(), solid.wrapped.Orientation(), _matrix(solid).tobytes(), getattr(solid, "label", "")

    key = (
        h.name, h.lo, h.hi, h.at, h.step, tuple(h.axis.position), tuple(h.axis.direction),
        len(h.held), *map(stands, (h.solid, *h.held)), *map(stands, others),
    )
    # A snap rides beside the shape rather than in it, so a hinge with one near is always walked.
    snapped = any(placed_snaps(s) for s in [h.solid, *h.held, *others])
    if snapped or key not in _walked:
        _walked[key] = _walk_hinge(h, others, meshes, stop)
    found, walk, hits, marks = _walked[key] = _walked.pop(key)
    while len(_walked) > _WALKED_KEPT:
        del _walked[next(iter(_walked))]
    return list(found), walk, hits, copy.deepcopy(marks)


def _walk_hinge(h, others, meshes, stop):
    from .checks import FAIL, Finding

    # Solid 0 is the hinged one where angle t puts it, then what it holds. The rest stand still.
    names = [h.name, *(getattr(o, "label", "") or "a fixed part" for o in [*h.held, *others])]
    turning = 1 + len(h.held)
    pairs = [(i, k) for i in range(turning) for k in range(turning, len(names))]

    def placed(t):
        return [*_movers(h, t), *others]

    # Both meshes are good to a hundredth, so what is further apart than that on them can't overlap on the exact solids.
    travel = _Travel(placed(h.at), h.at, placed, meshes, 2 * _MESH_TOLERANCE)
    near_at = _Near(travel, pairs)
    vol, where, who = _strikes(h, h.at, others, travel)
    if vol:
        said = f"{who} collides before it moves, posed at {h.at:.0f} deg against {where[3]}"
        return [Finding(RULE, FAIL, said, value=h.at, where=where[:3])], None, [], []
    found, walks, hits, marks = [], {}, [], []
    for direction in (+1, -1):
        reached, contact, walks[direction], hit = _limit(h, others, direction, travel, stop, near_at, marks)
        if contact is None:
            continue
        hits.append(hit)
        marks.append(dict(kind="jam", at=hit, where=[round(v, 2) for v in contact[:3]]))
        found.append(
            Finding(
                RULE,
                FAIL,
                f"{contact[4]} jams against {contact[3]}. Last clear sample at {reached:.10g} deg. "
                f"First sampled overlap at {hit:.10g} deg",
                value=reached,
                where=contact[:3],
            )
        )
    walk = [*reversed(walks[-1]), (h.at, near_at(h.at)), *walks[+1]]
    for g in _grazes(walk, near_at, travel.measure, 0.1, stop):
        graze = _graze_finding(g, placed(g.at), names, " deg", "")
        if graze is not None:
            found.append(graze)
    return found, walk, hits, marks


def _steers(fn):
    """The names a hinge's `at` can come from in this assembly's source, or None when that
    cannot be read there: a helper declares the hinge, or its arguments are unpacked."""
    try:
        tree = ast.parse(pathlib.Path(fn.__code__.co_filename).read_text(encoding="utf-8"))
    except (OSError, SyntaxError, ValueError):
        return None
    body = next((n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef) and n.name == fn.__name__), None)

    def hinges(node):
        return [n for n in ast.walk(node) if isinstance(n, ast.Call) and getattr(n.func, "id", getattr(n.func, "attr", None)) == "hinge"]

    if body is None or not hinges(body) or len(hinges(body)) != len(hinges(tree)):
        return None

    above = {child: node for node in ast.walk(body) for child in ast.iter_child_nodes(node)}

    def names(*nodes):
        return [n for node in nodes if node is not None for n in ast.walk(node) if isinstance(n, ast.Name)]

    # (what gets a value, what the value comes from) for everything that sets, fills or decides a name.
    gives = []
    for n in ast.walk(body):
        if isinstance(n, ast.Assign):
            gives.append((n.targets, [n.value, *n.targets]))
        elif isinstance(n, (ast.AugAssign, ast.AnnAssign, ast.NamedExpr)):
            gives.append(([n.target], [n.value, n.target]))
        elif isinstance(n, (ast.For, ast.comprehension)):
            gives.append(([n.target], [n.iter]))
        elif isinstance(n, ast.withitem):
            gives.append(([n.optional_vars], [n.context_expr]))
        elif isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute):
            gives.append(([n.func.value], [*n.args, *(k.value for k in n.keywords)]))
        elif isinstance(n, (ast.If, ast.While)):
            gives.append(([x for x in names(*n.body, *n.orelse) if isinstance(x.ctx, ast.Store)], [n.test]))
        elif isinstance(n, ast.FunctionDef) and n is not body:
            gives.append(([ast.Name(n.name)], n.body))

    def sources(name):
        """What this use of a name can hold. In a loop that counts with it, only what that
        loop gives it: the same letter counts something else in the next one."""
        node = name
        while node in above:
            inside, node = node, above[node]
            if isinstance(node, ast.For) and inside is not node.iter and name.id in {n.id for n in names(node.target)}:
                if not any(n.id == name.id and isinstance(n.ctx, ast.Store) for n in names(*node.body)):
                    return names(node.iter)
        return [n for targets, takes in gives if any(t.id == name.id for t in names(*targets)) for n in names(*takes)]

    todo = []
    for call in hinges(body):
        if any(k.arg is None for k in call.keywords) or any(isinstance(a, ast.Starred) for a in call.args):
            return None
        todo += names(*call.args[3:4], *(k.value for k in call.keywords if k.arg == "at"))
    seen = set()
    while todo:
        name = todo.pop()
        if name not in seen:
            seen.add(name)
            todo += sources(name)
    return {name.id for name in seen}


def _posed_by(scene, h):
    """(param, held, words): the parameter that only sets this hinge's angle, when there is one, the
    stand-ins the hinge carries, and what Move leaves out, for the agent.

    `hinge(..., at=open_deg)` says the angle and not where it came from, so the assembly is
    called again with that parameter moved. It only poses when every solid keeps its shape
    and nothing changed place but hinged solids and the stand-ins that went round with them.
    """
    import numpy as np

    from .motion import shift

    if id(h) in scene.poses:
        return scene.poses[id(h)]
    param, held, words = None, [], []
    spot = next(i for i, s in enumerate(scene.solids) if s is h.solid) if scene.again else None
    for name, value in scene.values.items() if scene.again else ():
        if isinstance(value, bool) or not isinstance(value, (int, float)) or abs(value) != abs(h.at):
            continue
        # Each try runs the whole assembly, so only a value that can reach the angle gets one.
        if scene.steers is not None and name not in scene.steers:
            continue
        by = min(h.step, (h.hi - h.lo) / 2)
        for to in (value + by, value - by):
            try:
                hinges, solids = scene.again(name, type(value)(to))
            except Exception:  # past the end of the travel, so try the other way
                continue
            turned = {i for i, s in enumerate(solids) if id(s) in hinges}
            if len(solids) == len(scene.solids) and spot in turned and hinges[id(solids[spot])].at != h.at:
                moves = [shift(a, b) for a, b in zip(scene.solids, solids)]
                turns = [moves[i] for i in turned if moves[i] is not None]
                astray = []
                for i, (solid, move) in enumerate(zip(scene.solids, moves)):
                    if move is not None and (i in turned or np.allclose(move, np.eye(4), atol=1e-6)):
                        continue
                    if move is None or not any(solid is o for o in scene.obstacles) or not any(np.allclose(move, turn, atol=1e-6) for turn in turns):
                        astray.append(_label(solid, i))
                    elif moves[spot] is not None and np.allclose(move, moves[spot], atol=1e-6) and not any(solid is o for o in held):
                        held.append(solid)
                if astray:
                    words.append(f"{', '.join(astray)} also changes with {name} and is on no hinge, so Move turns {h.name} without it. To move all of it, use drive({name!r}, through=({h.lo:g}, {h.hi:g})) in place of hinge()")
                else:
                    param = name
            break
    scene.poses[id(h)] = param, held, words
    return scene.poses[id(h)]


def _name_poses(scene):
    """Give a hinge's track the parameter that only sets its angle, when there is one."""
    for track in scene.tracks:
        if "axis" in track:
            param, _, words = _posed_by(scene, scene.hinges[track["pieces"][0]])
            if param:
                track["param"] = param
            scene.still.extend(w for w in words if w not in scene.still)


# --- the drive sweep ----------------------------------------------------------
#
# A gear train sweeps many solids against each other at every pose, which B-rep
# booleans price at a second or more a pair on helical teeth. Meshes answer the same
# question in milliseconds: each solid is tessellated once, because a placed part
# shares its geometry with every other placement of it and only its location moves,
# and manifold intersects the moved meshes. The tolerance is a hundredth of a
# millimetre, a tenth of the play a printed pair carries, so a mesh contact is a real one.

_MESH_TOLERANCE = 0.01
_MESH_EPS = 0.01  # mm3; a mesh boolean's noise floor on faces that merely touch


def _matrix(solid):
    import numpy as np

    t = solid.location.wrapped.Transformation()
    return np.array([[t.Value(r, c) for c in range(1, 5)] for r in range(1, 4)] + [[0, 0, 0, 1]])


class _Meshes:
    """Each solid as a manifold where it is placed, made once per shape and kept with its
    triangles (`builder._facets`), so the next build only makes the solids that changed."""

    def __init__(self, tolerance=None):
        from .meshpart import SOLID_TOLERANCE

        self.local, self.bodies, self.tolerance = {}, {}, tolerance or SOLID_TOLERANCE

    def __call__(self, solid):
        return self.closed(solid).transform(_matrix(solid)[:3])

    def pieces(self, solid):
        """[(a `gaps.Body`, where it stands, 4 x 4)] for everything in a solid that keeps its shape whatever moves it. An assembly
        placed in another is its parts here, so it isn't another shape because one of them turned."""
        import numpy as np
        from build123d import Shape
        from nanocct.TopAbs import TopAbs_ShapeEnum
        from nanocct.TopoDS import TopoDS_Iterator

        def within(shape):
            held, inner = [], TopoDS_Iterator(shape, False, False)
            while inner.More():
                held.append(inner.Value())
                inner.Next()
            return held

        compound, out = TopAbs_ShapeEnum.TopAbs_COMPOUND, []

        def go(shape, above, whole=None):
            held = within(shape) if shape.ShapeType() == compound else ()
            if getattr(whole, "_nurb_drawn", None) is None and any(one.ShapeType() == compound for one in held):
                for one in held:
                    go(one, above @ recall.square(shape.Location()))
                return
            key, place = recall.stands(shape)
            if key not in self.bodies:
                self.bodies[key] = self._body(whole if whole is not None else Shape.cast(shape), place)
            out.append((self.bodies[key], above @ place))

        go(solid.wrapped, np.eye(4), solid)
        return out

    def corners(self, solid):
        """The points that decide how much room a solid takes where it stands. None for one that doesn't close."""
        import numpy as np

        return np.concatenate([np.zeros((0, 3)), *(body.corners @ at[:3, :3].T + at[:3, 3] for body, at in self.pieces(solid))])

    def _body(self, solid, place):
        """The body of a solid, in the frame that `place` is the place of."""
        import numpy as np

        from . import builder

        mesh, held = self.closed(solid), builder._facets_of(solid, self.tolerance, 0.1)
        if held.body is None:
            held.body = gaps.Body(mesh.transform((np.linalg.inv(place) @ _matrix(solid))[:3]))
        return held.body

    def closed(self, solid):
        """The solid where it was modeled."""
        import manifold3d
        import numpy as np
        from build123d import Location

        from . import builder
        from .meshpart import _from_solid

        key = (solid.wrapped.TShape(), solid.wrapped.Orientation())
        if key not in self.local:
            held = builder._facets_of(solid, self.tolerance, 0.1)
            if held.manifold is None:
                at_origin = copy.copy(solid)
                at_origin.location = Location()
                tri = _from_solid(at_origin, self.tolerance)
                held.manifold = manifold3d.Manifold(
                    manifold3d.Mesh(
                        vert_properties=np.asarray(tri.vertices, dtype=np.float32),
                        tri_verts=np.asarray(tri.faces, dtype=np.uint32),
                    )
                )
            self.local[key] = held.manifold
        return self.local[key]


def _label(solid, i):
    return getattr(solid, "label", "") or f"solid {i + 1}"


def _same_place(a, b):
    """True when two solids are the same shape in the same place.

    A placed part shares its geometry with every placement of it, so its matrix says
    where it went. A solid the assembly makes itself, a shaft or an obstacle, is made
    anew on every call, so the test falls back to where its vertices landed.
    """
    import numpy as np
    from build123d import Vector

    if a.wrapped.TShape() == b.wrapped.TShape():
        return np.allclose(_matrix(a), _matrix(b), atol=1e-6)
    va, vb = a.vertices(), b.vertices()
    return len(va) == len(vb) and all((Vector(x) - Vector(y)).length < 1e-6 for x, y in zip(va, vb))


def _moved_pairs(travel, values):
    """The pairs whose placement relative to each other changes anywhere along the drive.

    Every pose of the walk is asked, not just the neighbours of the slider's value: a
    dwell, a cam or a lost-motion slide starts a pair moving halfway through the range.
    """
    import numpy as np

    pairs, many = set(), len(travel.rest)
    for value in values:
        deltas = [travel.moved(value, j) for j in range(many)]
        for i in range(many):
            for j in range(i + 1, many):
                if (i, j) not in pairs and (deltas[i] is None or deltas[j] is None or not np.allclose(deltas[i], deltas[j], atol=1e-6)):
                    pairs.add((i, j))
    return sorted(pairs)


def _drive_hits(solids, pairs, meshes, snaps=None):
    """The worst overlap among `pairs` at one pose: (volume, where, a, b) or None. `snaps` as in _hits."""
    from .motion import CATCH, snap_spots

    placed = {}
    clicks = snap_spots(solids) if snaps is not None else []

    def mesh(i):
        if i not in placed:
            placed[i] = meshes(solids[i])
        return placed[i]

    worst = None
    for i, j in pairs:
        a, b = mesh(i).bounding_box(), mesh(j).bounding_box()
        if any(a[k + 3] < b[k] or b[k + 3] < a[k] for k in range(3)):
            continue
        whole = mesh(i) ^ mesh(j)
        for common in whole.decompose() if clicks else [whole]:
            vol = common.volume()
            if vol <= _MESH_EPS:
                continue
            lo, hi = common.bounding_box()[:3], common.bounding_box()[3:]
            where = tuple(round((a + b) / 2, 2) for a, b in zip(lo, hi))
            thin = min(b - a for a, b in zip(lo, hi))
            if thin <= CATCH and any(on(where) for on in clicks):
                snaps.append(dict(depth=round(thin, 2), where=list(where)))
            elif worst is None or vol > worst[0]:
                worst = (vol, where, _label(solids[i], i), _label(solids[j], j))
    return worst


def _drive_meets(travel, value, pairs, snaps=None):
    """`_drive_hits` at a value, for what can overlap there at all."""
    pairs = travel.meeting(value, pairs)
    return _drive_hits(travel.solids(value), pairs, travel.meshes, snaps) if pairs else None


def _drive_limit(d, travel, direction, stop, near, marks=None):
    """The last clear value walking from the declared pose toward one end.

    Returns it with the contact that stopped the walk, or None, and, with
    `near(value)`, the walk as [(value, {pair: gap})] in walk order, for _grazes.
    The fourth value is the first overlapping sample, as in _limit.
    """
    end = d.hi if direction > 0 else d.lo
    span = abs(end - d.at)
    walk = []
    clear, hit, contact = d.at, None, None
    free = d.at
    steps = int(span // d.step) + (0 if span % d.step < 1e-9 else 1)
    values = [d.at + direction * min(i * d.step, span) for i in range(1, steps + 1)]
    for i, t in _stepped(travel, near, d.at, values, stop):
        snaps = [] if marks is not None and i < steps else None
        found = _drive_meets(travel, t, near.pairs, snaps)
        if found:
            hit, contact = t, found
            clear, walk = _rewind(marks, walk, d.at, clear, free, snaps)
            break
        clear = t
        free = free if snaps else t
        if snaps:
            _clicked(marks, t, snaps)
        walk.append((t, near(t)))
    if hit is None:
        return end, None, walk, None
    resolution = min(0.1, d.step / 10)
    while abs(hit - clear) > resolution:
        if stop and stop():
            raise Interrupted
        mid = (hit + clear) / 2
        found = _drive_meets(travel, mid, near.pairs, snaps)
        if found:
            hit, contact = mid, found
        else:
            clear = mid
    return clear, contact, walk, hit


def drive_sweep(d, stop=None, scene=None):
    """Findings for a drive: the value where the mechanism jams, and what struck what."""
    from .motion import drive_track

    # The walk checks the very poses used to find moving pairs and their
    # swept boxes. Keep them for this sweep only, never across rebuilds.
    d = replace(d, repose=functools.cache(d.repose))
    walk, hits, marks = [], [], []
    travel = _Travel(d.rest, d.at, d.repose, _Meshes(), _MESH_TOLERANCE)
    found = _drive_findings(d, travel, stop, walk, hits, marks)
    if scene is not None and d.at in hits:
        scene.still.append(f"the pieces overlap already at {d.param} = {d.at:g}, so there is no motion to show until that is fixed")
    elif scene is not None:
        track, words = drive_track(scene, d, travel, walk, hits, marks)
        scene.still += words
        if track:
            scene.tracks.append(track)
    return found


def _drive_findings(d, travel, stop, walk, hits, marks):
    from .checks import FAIL, Finding
    from .motion import samples

    values = [v for v in samples(d) if v != d.at]
    pairs = _moved_pairs(travel, values)
    d.pairs[:] = pairs
    # A pair whose boxes, each grown over every walked pose, stay more than the moving
    # gap apart can neither strike nor rub anywhere along the drive, so it is dropped here.
    low, high = travel.room([d.at, *values])
    pairs = [(i, j) for i, j in pairs if not (low[i] > high[j] + MOVING).any() and not (low[j] > high[i] + MOVING).any()]
    if not pairs:
        return []
    near_at = _Near(travel, pairs)
    found = _drive_meets(travel, d.at, pairs)
    if found:
        _, where, a, b = found
        hits.append(d.at)
        return [
            Finding(
                RULE,
                FAIL,
                f"{a} and {b} collide before anything moves, at {d.param} = {d.at:g}",
                plain=f"{a} and {b} overlap already, before anything turns. Their teeth are out of step or they sit too close",
                value=d.at,
                where=where,
            )
        ]
    out, walks = [], {}
    for direction in (+1, -1):
        reached, contact, walks[direction], hit = _drive_limit(d, travel, direction, stop, near_at, marks)
        if contact is None:
            continue
        hits.append(hit)
        _, where, a, b = contact
        marks.append(dict(kind="jam", at=hit, where=list(where)))
        out.append(
            Finding(
                RULE,
                FAIL,
                f"jams at {d.param} = {hit:.10g} (first sampled overlap). "
                f"Last clear sample at {reached:.10g}. {a} strikes {b}",
                plain=f"{a} and {b} collide. First sampled overlap at {d.param} = {hit:.10g}",
                value=reached,
                where=where,
            )
        )
    walk[:] = [*reversed(walks[-1]), (d.at, near_at(d.at)), *walks[+1]]
    for g in _grazes(walk, near_at, travel.measure, min(0.1, d.step / 10), stop):
        solids = d.repose(g.at)
        graze = _graze_finding(g, solids, [_label(s, i) for i, s in enumerate(solids)], "", f"{d.param} = ")
        if graze is not None:
            out.append(graze)
    return out
