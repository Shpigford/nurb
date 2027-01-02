"""Is the code of a published design plain: does it only draw, with the few things nearly every design needs?

A plain one opens with one click. Any other asks "Trust and build" first, as every link does. The app asks this when it packs
a design, and again when it opens one, because the site can't read Python.

This reads the code without running it, and it is a list of what is allowed. A name that could lead out of the design always
asks, unless it is a function's own: what a name means anywhere else is a guess, and each guess was a way through. It is no
wall. The sandbox is one, where there is one (`sandbox.walled`). When something common and harmless asks, add it here and never have people change their
designs.

The answer never depends on what this process did before. So whatever asks Python what there is goes by the files, and not by
what happens to be loaded: a module shows up inside its package only once somebody has loaded it.
"""

import ast
import base64
import builtins
import functools
import importlib
import importlib.util
import pathlib
import pkgutil
import re
import string
import sys
import tokenize
import types

from . import sandbox

# Modules a design may import, with everything they say is theirs.
WHOLE = {"math", "cmath", "random", "itertools", "colorsys", "fractions", "decimal", "statistics", "bisect", "heapq", "copy", "numbers", "time"}
# And those of which only some of it draws.
SOME = {
    "string": {"ascii_letters", "ascii_lowercase", "ascii_uppercase", "digits", "hexdigits", "punctuation"},
    "typing": {"Annotated", "Any", "Callable", "Iterable", "Iterator", "Literal", "Mapping", "NamedTuple", "Optional", "Sequence", "Tuple", "List", "Dict", "Set", "Union", "TypeAlias", "Final"},
    "collections.abc": {"Callable", "Iterable", "Iterator", "Mapping", "Sequence"},
    "collections": {"Counter", "OrderedDict", "defaultdict", "deque", "namedtuple"},
    "dataclasses": {"dataclass", "replace", "asdict", "astuple"},
    "functools": {"cache", "lru_cache", "partial", "reduce"},
    "operator": {"add", "sub", "mul", "truediv", "neg", "itemgetter"},
    "types": {"SimpleNamespace"},
    "__future__": {"annotations"},
    "numpy.linalg": {"cond", "det", "eig", "eigh", "inv", "lstsq", "norm", "solve", "svd"},
    "numpy": {
        "abs", "add", "all", "allclose", "any", "append", "arange", "arccos", "arcsin", "arctan", "arctan2", "argmax", "argmin", "argsort", "array", "asarray", "atleast_2d", "average", "bool_", "cbrt", "ceil", "clip", "column_stack",
        "concatenate", "convolve", "cos", "cosh", "count_nonzero", "cross", "cumprod", "cumsum", "deg2rad", "degrees", "delete", "diff", "digitize", "divide", "dot", "e", "einsum", "empty", "exp", "eye", "fabs", "flip", "fliplr", "flipud",
        "float32", "float64", "floor", "floor_divide", "fmod", "full", "full_like", "gradient", "histogram", "hstack", "hypot", "identity", "inf", "inner", "int32", "int64", "interp", "isclose", "isfinite", "isnan", "linalg", "linspace", "log",
        "log10", "log2", "logspace", "matmul", "max", "maximum", "mean", "median", "meshgrid", "mgrid", "min", "minimum", "mod", "multiply", "nan", "newaxis", "nonzero", "ones", "ones_like", "outer", "percentile", "pi", "polyfit", "polyval",
        "power", "prod", "ptp", "quantile", "rad2deg", "radians", "ravel", "repeat", "reshape", "roll", "rot90", "round", "searchsorted", "sign", "sin", "sinh", "sort", "sqrt", "square", "stack", "std", "subtract", "sum", "swapaxes", "tan",
        "tanh", "tile", "transpose", "trapezoid", "unique", "vstack", "where", "zeros", "zeros_like",
    },
}
# Where build123d keeps its words.
SHELVES = {f"build123d.{one}" for one in ("geometry", "topology", "objects_part", "objects_sketch", "objects_curve", "build_enums")}
# What Python itself brings that only works with values.
BUILTINS = {
    "abs", "all", "any", "ascii", "bin", "bool", "bytearray", "bytes", "callable", "chr", "complex", "dict", "divmod", "enumerate", "filter", "float", "format", "frozenset", "hash", "hex", "int", "isinstance", "issubclass", "iter", "len",
    "list", "map", "max", "min", "next", "object", "oct", "ord", "pow", "print", "property", "range", "repr", "reversed", "round", "set", "slice", "sorted", "staticmethod", "classmethod", "str", "sum", "super", "tuple", "zip", "True",
    "False", "None", "NotImplemented", "Ellipsis", "__name__",
}
# What a shape, a table of numbers or an error can do that reaches a file, another program or Python's inside.
REACHES = {
    "export", "write", "write_text", "write_bytes", "save", "savez", "savetxt", "tofile", "dump", "show", "open", "load", "fromfile", "system", "popen", "exec_module", "load_module", "wrapped", "trimesh", "ctypes", "ctypeslib",
    "format_map", "mro", "make_text", "resolve_font", "obj", "register_font", "register_folder",
}
# The names of a running program's inside, which lead from any function to everything.
INSIDES = ("gi_", "cr_", "ag_", "f_", "tb_", "co_", "func_")
# What a class may say about itself. Python and numpy ask an object for many other names, and trust the answer.
SPECIAL = {f"__{one}__" for one in (
    "init", "post_init", "repr", "str", "len", "iter", "next", "getitem", "contains", "call", "enter", "exit", "bool", "hash", "eq", "ne", "lt", "le", "gt", "ge", "add", "radd", "iadd", "sub", "rsub", "isub", "mul", "rmul", "matmul",
    "truediv", "rtruediv", "floordiv", "mod", "pow", "neg", "pos", "abs", "and", "or", "float", "int", "round",
)}
# Words that read a file by its path, and how many plain values they take before the path. On Windows a path can lead to
# another computer, and signs in there. They, and what takes any name, are only ever called on the spot.
FILES = {"load_mesh": 0, "import_stl": 0, "import_step": 0, "Text": 3}
ON_THE_SPOT = {*FILES, "SimpleNamespace"}
# Words of build123d that a design has no use for: they write files, or take fonts from anywhere.
KEPT = {"Export2D", "ExportDXF", "ExportSVG", "Mesher", "FontManager", "pack"}

# A board's program may use what the board is made of. What makes it a keyboard, a drive or a radio, or changes how it
# starts, asks. It also runs on the computer, in a pretend week, so nothing that leads out of Python is here. Loading it
# onto a board has a yes of its own in any case.
BOARD = {
    "adafruit_bus_device", "analogbufio", "analogio", "array", "audiobusio", "audiocore", "audiomixer", "audiopwmio", "binascii", "bitbangio", "bitmaptools", "board", "busdisplay", "busio", "collections", "countio", "digitalio", "displayio",
    "epaperdisplay", "errno", "fontio", "fourwire", "framebufferio", "frequencyio", "i2cdisplaybus", "json", "keypad", "math", "microcontroller", "neopixel", "neopixel_write", "onewireio", "pulseio", "pwmio", "rainbowio", "random", "re",
    "rotaryio", "rtc", "sharpdisplay", "struct", "synthio", "terminalio", "time", "touchio", "ulab", "vectorio", "watchdog", "wiring",
}
BOARD_BUILTINS = BUILTINS | {"memoryview"}
ORDINARY = {"array", "binascii", "collections", "errno", "json", "math", "random", "re", "struct", "time"}


def one_click(design):
    """Does this published design open without a question, here? Only where walls stand around its build. Elsewhere it asks
    like a link does: this rule makes it hard to get out of a design and not impossible."""
    return sandbox.walled("part") and not problems(design)


def problems(design):
    """[{"where", "what"}] for a published design: which part or program isn't plain, and what is in the way, in words for the
    person. Empty for one that opens without a question."""
    out = []
    for one in design.get("files") or ():
        if what := _file(one["path"], one["content"]):
            out.append({"where": one["path"], "what": what})
    own = {one["name"]: _Gives(one["source"], True) for one in (*(design.get("modules") or ()), *(design.get("parts") or ()))}
    for one in (design, *(design.get("modules") or ()), *(design.get("parts") or ())):
        out += [{"where": one["name"], "what": what} for what in _design(one["source"], own)]
    code = {one["name"]: _Gives(one["source"], False) for one in design.get("programs") or ()}
    for one in design.get("programs") or ():
        if one["source"] not in _tried():
            out += [{"where": one["name"], "what": what} for what in _board(one["source"], code)]
    return out


def _file(path, content):
    from . import published

    ending = path.rsplit(".", 1)[-1].lower()
    if ending == "py":
        return "It brings a file with more code."
    if ending not in published.INSIDE:
        return "It brings a file nurb doesn't know."
    # A mesh as text can name another file, for its colors.
    if ending in ("obj", "ply") and re.search(rb"mtllib|map_|TextureFile", content if isinstance(content, bytes) else base64.b64decode(content), re.IGNORECASE):
        return "It brings a mesh that takes its colors from another file."
    return None


@functools.cache
def _tried():
    """nurb's own tried programs as they are published. They may use what others have to ask for."""
    from . import published

    return {published.quiet(path.read_text(encoding="utf-8")) for path in (pathlib.Path(__file__).parent / "ready").rglob("*.py")}


def _design(source, own):
    return list(_Look(source, own, True).said)


def _board(source, own):
    return list(_Look(source, own, False).said)


# ---- what there is to take ----


STARS = ("nurb", "build123d", "nurb.electronics", "nurb.systems", "nurb.sdf", "nurb.jobs")


def _listed(module, **known):
    """The names a star import from this module brings, off its `__all__` and without loading it: most of them bring the CAD kernel, which the
    serve never loads. Only the lines about that list run, with `known` for what they use."""
    source = pathlib.Path(importlib.util.find_spec(module).origin).read_text(encoding="utf-8")
    lines = [line for line in ast.parse(source).body if not isinstance(line, (ast.FunctionDef, ast.ClassDef)) and any(isinstance(one, ast.Name) and one.id == "__all__" for one in ast.walk(line))]
    exec(compile(ast.Module(lines, []), module, "exec"), known)
    return {one for one in known["__all__"] if not one.startswith("_")}


@functools.cache
def _stars():
    """{module: the names a star import from it gives a design}, and of nurb's those that are modules under "modules"."""
    from . import _BOTH, jobs, moving, own_board, systems

    kernel = _listed("build123d")
    brought = {
        "nurb": _listed("nurb.vocabulary", _b3d=types.SimpleNamespace(__all__=kernel)), "build123d": kernel, "nurb.sdf": _listed("nurb.sdf"),
        "nurb.electronics": _listed("nurb.electronics", moving=moving, boards_own=own_board),
        "nurb.systems": set(systems.__all__), "nurb.jobs": set(jobs.__all__),
    }
    return {**brought, "modules": (brought["nurb"] & _modules("nurb")) - _BOTH}


@functools.cache
def _vocabulary(name):
    """What `from nurb import *` and the like may give a design: everything but modules, and what reads or writes by a path."""
    words = {one for one in _stars()[name] if not one.startswith(("export_", "import_")) and one not in KEPT} - _stars()["modules"]
    return words | ({"sdf", "import_stl", "import_step"} if name == "nurb" else set())


@functools.cache
def _modules(name):
    """The modules in a package, loaded or not."""
    return {one.name for one in pkgutil.iter_modules(getattr(importlib.import_module(name), "__path__", ()))}


@functools.cache
def _inner():
    """What a star import from nurb or build123d brings that is not for a design: nurb's own modules, and what writes files.
    `own_board` is a module's name too, and in a design always the word of `nurb.electronics`: a star import brings no module."""
    brought = {*_modules("nurb"), *_stars()["nurb"], *_stars()["build123d"]}
    return {one for one in brought if not one.startswith("_")} - _vocabulary("nurb") - _vocabulary("build123d") - _vocabulary("nurb.electronics") - _vocabulary("nurb.systems") - _vocabulary("nurb.jobs")


@functools.cache
def _names(module):
    """What a design may take from a module, None when it may not import it at all."""
    if module in STARS:
        return _vocabulary(module)
    if module in SHELVES:
        return _vocabulary("build123d")
    if module in WHOLE:
        found = importlib.import_module(module)
        return {one for one in getattr(found, "__all__", None) or dir(found) if not one.startswith("_") and not isinstance(getattr(found, one, None), types.ModuleType)}
    return SOME.get(module)


def _from_nurb(module, name):
    """The same word as in nurb's vocabulary, or only numbers and words, like the sizes of ball bearings."""

    def plain(value):
        if isinstance(value, dict):
            return all(plain(one) for pair in value.items() for one in pair)
        return all(map(plain, value)) if isinstance(value, (list, tuple, set, frozenset)) else value is None or isinstance(value, (str, int, float))

    try:
        found = getattr(importlib.import_module(module), name)
    except (ImportError, AttributeError):
        return False
    return plain(found) or name in _vocabulary("nurb") and found is getattr(importlib.import_module("nurb"), name, None)


def _taken(name):
    """Is there a real module of this name? Python would find that one, and not the design's. A file of some design that was
    built here before can still be loaded under it, and is none."""
    from . import builder

    loaded = sys.modules.get(name)
    if name in sys.stdlib_module_names or loaded is not None and not builder.of_a_project(loaded):
        return True
    try:
        return any(one.find_spec(name, None) for one in sys.meta_path)
    except (ImportError, ValueError):
        return True


def _dangerous(name, design):
    """Could this name be something that leads out of the design, where nothing says otherwise?"""
    if name.startswith("__"):
        return name != "__name__"
    if design and name in _inner():
        return True
    found = getattr(builtins, name, None)
    return found is not None and name not in (BUILTINS if design else BOARD_BUILTINS) and not (isinstance(found, type) and issubclass(found, BaseException))


# ---- who makes a name ----


def _binds(node):
    """The names one node makes by itself."""
    if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.ExceptHandler, ast.MatchAs, ast.MatchStar)):
        return {node.name} - {None}
    if isinstance(node, ast.MatchMapping):
        return {node.rest} - {None}
    if isinstance(node, (ast.Import, ast.ImportFrom)):
        return {one.asname or one.name.split(".")[0] for one in node.names} - {"*"}
    return {node.id} if isinstance(node, ast.Name) and not isinstance(node.ctx, ast.Load) else set()


OWN_SCOPE = ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Lambda, ast.ListComp, ast.SetComp, ast.DictComp, ast.GeneratorExp


def _around(nodes):
    """Everything that belongs to a body itself, and not to a function, a class or a list built in one go inside it."""
    waiting = list(nodes)
    while waiting:
        node = waiting.pop()
        yield node
        if not isinstance(node, OWN_SCOPE):
            waiting += ast.iter_child_nodes(node)
        else:
            # A name given with := in a list belongs to the function around it.
            waiting += [one.target for one in ast.walk(node) if isinstance(one, ast.NamedExpr)] if not isinstance(node, OWN_SCOPE[:4]) else []


def _still(tree):
    """The line down to which nothing of the design itself can have been called. What a function up to there will use can stand
    further down. Another file of the design could call back into this one, so it ends there too."""
    ours = {node.name for node in ast.walk(tree) if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef))} | {"use", "cut_from"}
    for node in tree.body:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            parts = [part for one in (*node.args.defaults, *node.args.kw_defaults, *node.decorator_list) if one is not None for part in ast.walk(one)]
        else:
            parts = list(ast.walk(node))
        for part in parts:
            foreign = [one.name for one in part.names] if isinstance(part, ast.Import) else [part.module or ""] if isinstance(part, ast.ImportFrom) else []
            if isinstance(part, (ast.ClassDef, ast.With, ast.Lambda)) or isinstance(part, ast.Name) and part.id in ours or any(_names(one) is None and one not in BOARD for one in foreign):
                return node.lineno
    return sys.maxsize


class _Gives:
    """What others may take from a file of the design. A dangerous name only when the file makes it once, at its top, after
    every star import and in no other way."""

    def __init__(self, source, design):
        self.design, self.sure, self.modules, self.lines, self.names, self.still = design, set(), set(), {}, set(), 0
        try:
            tree = ast.parse(source)
        except (SyntaxError, ValueError, RecursionError, MemoryError):
            return
        stars = max((node.lineno for node in ast.walk(tree) if isinstance(node, ast.ImportFrom) and node.names[0].name == "*"), default=0)
        made = [(name, node) for node in _around(tree.body) for name in _binds(node)]
        elsewhere = {name for node in ast.walk(tree) if isinstance(node, ast.Global) for name in node.names}
        for node in tree.body:
            if isinstance(node, ast.Assign):
                names = {one.id for target in node.targets for one in ast.walk(target) if isinstance(one, ast.Name) and isinstance(one.ctx, ast.Store)}
            elif isinstance(node, ast.AnnAssign) and node.value is None:
                names = set()
            else:
                names = _binds(node.target if isinstance(node, ast.AnnAssign) else node) if isinstance(node, (ast.AnnAssign, ast.FunctionDef, ast.ClassDef, ast.ImportFrom)) else set()
            if isinstance(node, ast.Import):
                self.modules |= {one.asname or one.name.split(".")[0] for one in node.names}
            for name in names:
                if node.lineno > stars and sum(one == name for one, _ in made) == 1 and name not in elsewhere:
                    self.lines[name] = node.end_lineno
        self.sure = set(self.lines)
        self.still = _still(tree)
        self.names = {name for name, _ in made}

    def has(self, name):
        return name not in self.modules and (name in self.sure or not _dangerous(name, self.design))


# ---- the look ----


class _Look(ast.NodeVisitor):
    def __init__(self, source, own, design):
        self.own, self.design, self.said = own, design, {}
        self.scopes = []  # what is around the place we're at: (kind, its names, the ones it takes from the top)
        self.modules = {}  # {the name a module goes by here: the module, or a file of the design's own}
        self.typing = {"Annotated": "Annotated", "Literal": "Literal"}  # {what a word of typing goes by here: the word}
        try:
            # Python reads a file the way a line at its top says, and that can turn a comment into code.
            if tokenize.detect_encoding(iter(source.encode().splitlines(keepends=True)).__next__)[0] != "utf-8":
                raise ValueError
            self.tree = ast.parse(source)
            gives = _Gives(source, design)
            self.top, self.still = gives.lines, gives.still
            for node in ast.walk(self.tree):
                if isinstance(node, (ast.Import, ast.ImportFrom)):
                    self.take(node)
            self.visit(self.tree)
        except (SyntaxError, ValueError, RecursionError, MemoryError, StopIteration):
            self.say("nurb can't read its code.")

    def say(self, what):
        self.said[what] = True

    # ---- imports ----

    def take(self, node):
        more = "which can do more than draw" if self.design else "which can do more than run a gadget"
        for one in node.names:
            # `from math import e as eval`: another name is another meaning.
            if one.asname and (_dangerous(one.asname, self.design) or one.name in ON_THE_SPOT):
                self.say(f"It gives {one.name} another name.")
            # `_RISE` of the design's own helper is only a shy name.
            if one.name.startswith("_") and (one.name.startswith("__") or getattr(node, "module", None) is None or node.module.removeprefix("parts.") not in self.own):
                self.say(f"It uses {one.name}, a name from the inside of Python.")
        if isinstance(node, ast.Import):
            for one in node.names:
                name, top = one.name, one.name.split(".")[0]
                if name in self.own and not _taken(name):
                    self.known(one.asname or name, self.own[name])
                elif not self.design and name in BOARD or self.design and _names(name) is not None and (one.asname or "." not in name):
                    self.known(one.asname or name, name)
                else:
                    self.say(f"It uses {top}, {more}.")
            return
        name = node.module or ""
        bare = name.removeprefix("parts.")
        star = node.names[0].name == "*"
        if star and node not in self.tree.body:
            self.say("It takes everything from a file in the middle of its code.")
        if name == "parts" and not node.level and all(one.name in self.own for one in node.names):
            for one in node.names:
                self.known(one.asname or one.name, self.own[one.name])
        elif not node.level and bare in self.own and (name != bare or not _taken(bare)):
            for one in node.names:
                if not star and not self.own[bare].has(one.name):
                    self.say(f"It takes {one.name} from a file that only passes it on.")
        elif node.level:
            self.say("It takes something from a file that isn't there.")
        elif not self.design:
            if name not in BOARD:
                self.say(f"It uses {name.split('.')[0]}, {more}.")
            for one in node.names:
                self.ordinary(name, one.name)
        elif star:
            if name not in ("nurb", "build123d", "nurb.electronics", "nurb.systems", "nurb.jobs", "math"):
                self.say(f"It takes everything from {name}.")
            if name == "nurb":
                self.known("sdf", "nurb.sdf")
        else:
            allowed = _names(name)
            if allowed is None and name.startswith("nurb.") and name.count(".") == 1:
                allowed = {one.name for one in node.names if _from_nurb(name, one.name)}
            for one in node.names:
                if allowed is None or one.name not in allowed:
                    self.say(f"It uses {name.split('.')[0] if allowed is None else one.name}, {more}.")
                elif (name, one.name) in (("nurb", "sdf"), ("numpy", "linalg")):
                    self.known(one.asname or one.name, f"{name}.{one.name}")
                elif name == "typing":
                    self.typing[one.asname or one.name] = one.name

    def known(self, name, module):
        if self.modules.setdefault(name, module) != module or _dangerous(name, self.design):
            self.say(f"It uses the name {name} for two things.")

    def ordinary(self, module, name):
        """json also holds its helpers, and they hold theirs, on to everything."""
        if module in ORDINARY and (name.startswith("_") or name == "*" or name in _modules(module) or isinstance(getattr(importlib.import_module(module), name, None), types.ModuleType)):
            self.say(f"It uses {module}.{name}, which can do more than run a gadget.")

    # ---- names ----

    def mine(self, name, line):
        """Is this name the design's own at this place, for certain?"""
        for kind, names, top in reversed(self.scopes):
            if name in top:
                break
            if name in names:
                return kind is not ast.ClassDef  # a class may not have made it yet, and then Python looks further out
        made = self.top.get(name, sys.maxsize)
        # In a function that nobody can have called yet, a name from further down is as certain.
        return made < line or bool(self.scopes) and self.scopes[0][0] is not ast.ClassDef and made < self.still

    def module(self, node):
        """The module a name stands for here, or None."""
        if isinstance(node, ast.Name) and node.id in self.modules and not any(kind is not ast.ClassDef and node.id in names for kind, names, _ in self.scopes):
            return self.modules[node.id]
        return None

    def visit_Name(self, node):
        name = node.id
        if self.module(node) is not None and (self.design or self.modules[name] in ORDINARY):
            self.say(f"It hands {name} on as a thing of its own.")
        elif name in ON_THE_SPOT and isinstance(node.ctx, ast.Load) and self.design and not self.mine(name, node.lineno):
            self.say(f"It hands {name} on, which takes more than numbers.")
        elif _dangerous(name, self.design) and (name.startswith("__") or not isinstance(node.ctx, ast.Store) and not self.mine(name, node.lineno)):
            self.say(f"It uses {name}, which can reach more than the design.")

    def visit_Attribute(self, node):
        base, name, own = node.value, node.attr, isinstance(node.value, ast.Name) and node.value.id in ("self", "cls")
        if name == "__init__" and isinstance(base, ast.Call) and isinstance(base.func, ast.Name) and base.func.id == "super":
            return self.visit(base)
        if name == "format" and not (isinstance(base, ast.Constant) and isinstance(base.value, str) and _fields(base.value)):
            self.say("It puts something into a text that isn't there to read.")
        module = self.module(base)
        if name.startswith(("__", *INSIDES)) or name.startswith("_") and self.design and not own and not isinstance(module, _Gives):
            self.say(f"It uses {name}, a name from the inside of Python.")
        elif (name in REACHES if self.design else name in ("obj", "format_map")) and not (own and isinstance(node.ctx, ast.Store)):
            self.say(f"It uses .{name}, which can reach a file or another program.")
        if module is None:
            # numpy.linalg is the one module behind another.
            if isinstance(base, ast.Attribute) and base.attr == "linalg" and self.module(base.value) == "numpy":
                if name not in SOME["numpy.linalg"]:
                    self.say(f"It uses linalg.{name}, which can do more than draw.")
                return None
            return self.visit(base)
        if isinstance(module, _Gives):
            if not module.has(name):
                self.say(f"It takes {name} from a file that only passes it on.")
        elif not self.design:
            self.ordinary(module, name)
        elif name not in _names(module) or name == "linalg":
            self.say(f"It uses {base.id}.{name}, which can do more than draw.")
        if name in ON_THE_SPOT:
            self.say(f"It hands {name} on, which takes more than numbers.")
        if not isinstance(node.ctx, ast.Load):
            self.say(f"It changes {base.id}.")
        return None

    def visit_Call(self, node):
        called = node.func.id if isinstance(node.func, ast.Name) else node.func.attr if isinstance(node.func, ast.Attribute) and self.module(node.func.value) is not None else None
        if self.design and called in ON_THE_SPOT:
            named = {one.arg: one.value for one in node.keywords}
            paths = [named[one] for one in ("path", "file_name", "font_path") if one in named and (called != "Text" or one == "font_path")]
            if called in FILES:
                paths += node.args[FILES[called] : FILES[called] + 1]
            if None in named or any(isinstance(one, ast.Starred) for one in node.args) or called == "SimpleNamespace" and node.args or not all(isinstance(one, ast.Constant) and _in_the_design(one.value) for one in paths):
                self.say(f"It uses {called} with something that isn't there to read.")
        elif isinstance(node.func, ast.Name) and node.func.id in ("getattr", "hasattr") and len(node.args) > 1 and (names := self.words(node.args[1])):
            # The same as a dot, as long as the names stand there: getattr(box.min, axis) for axis in "XYZ".
            for one in names:
                self.visit_Attribute(ast.Attribute(ast.Constant(0), one, ast.Load()))
        else:
            self.visit(node.func)
        for one in (*node.args, *node.keywords):
            self.visit(one)

    def words(self, node):
        """The texts an expression can be, or None when that isn't certain."""
        if isinstance(node, ast.Constant):
            return [node.value] if isinstance(node.value, str) else None
        if not isinstance(node, ast.Name):
            return None
        made = [one for one in ast.walk(self.tree) if node.id in _binds(one) or isinstance(one, ast.arg) and one.arg == node.id]
        loops = [one for one in ast.walk(self.tree) if isinstance(one, (ast.For, ast.comprehension)) and isinstance(one.target, ast.Name) and one.target.id == node.id]
        out = []
        for one in loops:
            texts = list(one.iter.value) if isinstance(one.iter, ast.Constant) and isinstance(one.iter.value, str) else [getattr(each, "value", None) for each in one.iter.elts] if isinstance(one.iter, (ast.Tuple, ast.List)) else [None]
            out += texts
        return out if out and len(made) == len(loops) and all(isinstance(one, str) for one in out) else None

    def visit_keyword(self, node):
        self.special(node.arg)
        self.visit(node.value)

    def special(self, *names):
        for name in names:
            if name and name.startswith("__") and name not in SPECIAL:
                self.say(f"It uses {name}, a name from the inside of Python.")

    def visit_MatchClass(self, node):
        # `case object(__globals__=all)` reads what a dot would.
        for name in node.kwd_attrs:
            self.visit_Attribute(ast.Attribute(ast.Constant(0), name, ast.Load()))
        self.generic_visit(node)

    def generic_visit(self, node):
        if isinstance(node, (ast.ExceptHandler, ast.MatchAs, ast.MatchStar, ast.MatchMapping)):
            self.special(*_binds(node))
        super().generic_visit(node)

    # ---- what has names of its own ----

    def within(self, kind, names, top, nodes):
        self.scopes.append((kind, names, top))
        for one in nodes:
            self.visit(one)
        self.scopes.pop()

    def function(self, node):
        args = [one for one in (*node.args.posonlyargs, *node.args.args, *node.args.kwonlyargs, node.args.vararg, node.args.kwarg) if one is not None]
        self.special(getattr(node, "name", None), *(one.arg for one in args))
        if getattr(node, "type_params", None):
            self.say("It has a type that nurb can't read without running it.")
        # What stands in the head runs outside, before the function has names of its own.
        for one in (*getattr(node, "decorator_list", ()), *node.args.defaults, *node.args.kw_defaults):
            if one is not None:
                self.visit(one)
        for one in (*(one.annotation for one in args), getattr(node, "returns", None)):
            self.type(one)
        body = node.body if isinstance(node.body, list) else [node.body]
        inside = list(_around(body))
        top = {name for one in inside if isinstance(one, ast.Global) for name in one.names}
        self.within(type(node), {one.arg for one in args} | {name for one in inside for name in _binds(one)} - top, top, body)

    visit_FunctionDef = visit_AsyncFunctionDef = visit_Lambda = function

    def visit_ClassDef(self, node):
        self.special(node.name)
        if node.type_params:
            self.say("It has a type that nurb can't read without running it.")
        for one in (*node.decorator_list, *node.bases, *node.keywords):
            self.visit(one)
        self.within(ast.ClassDef, {name for one in _around(node.body) for name in _binds(one)}, set(), node.body)

    def visit_TypeAlias(self, node):
        self.say("It has a type that nurb can't read without running it.")

    def comprehension(self, node):
        self.visit(node.generators[0].iter)
        names = {one.id for each in node.generators for one in ast.walk(each.target) if isinstance(one, ast.Name) and isinstance(one.ctx, ast.Store)}
        inside = [part for n, each in enumerate(node.generators) for part in (each.target, *([each.iter] if n else []), *each.ifs)]
        self.within(type(node), names, set(), [*inside, *((node.key, node.value) if isinstance(node, ast.DictComp) else (node.elt,))])

    visit_ListComp = visit_SetComp = visit_GeneratorExp = visit_DictComp = comprehension

    # ---- types ----

    def visit_AnnAssign(self, node):
        self.type(node.annotation)
        self.visit(node.target)
        if node.value:
            self.visit(node.value)

    def type(self, node):
        """nurb asks Python for the types of a design's sizes, and Python runs whatever text it finds in them. So a type is made
        of names that are types for certain."""
        if node is None:
            return
        self.visit(node)
        if self.design and not self.is_type(node):
            self.say("It has a type that nurb can't read without running it.")

    def is_type(self, node, deep=0):
        same = lambda one: self.is_type(one, deep + 1)
        if deep > 20:
            return False
        if isinstance(node, ast.Constant):
            if isinstance(node.value, str):
                return node.value.isidentifier() and same(ast.Name(node.value, ast.Load()))
            return node.value is None or node.value is Ellipsis
        if isinstance(node, ast.Name):
            made = [one for one in ast.walk(self.tree) if node.id in _binds(one) or isinstance(one, ast.arg) and one.arg == node.id]
            stars = [one for one in ast.walk(self.tree) if isinstance(one, ast.ImportFrom) and one.names[0].name == "*" and _names(one.module or "") is None]
            if not made:
                # A star import from a file of the design could bring anything under this name.
                return (node.id in BUILTINS or node.id in _vocabulary("nurb") or node.id in _vocabulary("nurb.electronics") or node.id in _vocabulary("nurb.jobs")) and not any(self.makes(one, node.id) for one in stars)
            if len(made) > 1:
                return False
            one = made[0]
            if isinstance(one, ast.ImportFrom):
                return _names(one.module or "") is not None
            # A class, or a name for a type, `Style = Literal["flat", "round"]`.
            given = next((each.value for each in self.tree.body if isinstance(each, ast.Assign) and len(each.targets) == 1 and each.targets[0] is one), None)
            return isinstance(one, ast.ClassDef) or given is not None and same(given)
        if isinstance(node, ast.Attribute):
            return isinstance(self.module(node.value), str)
        if isinstance(node, ast.Subscript):
            inside = node.slice.elts if isinstance(node.slice, ast.Tuple) else [node.slice]
            called = self.typing.get(node.value.id) if isinstance(node.value, ast.Name) else node.value.attr if isinstance(node.value, ast.Attribute) else None
            if called == "Literal":
                return same(node.value) and all(isinstance(one, (ast.Constant, ast.UnaryOp)) for one in inside)
            return same(node.value) and all(map(same, inside[:1] if called == "Annotated" else inside))
        if isinstance(node, ast.BinOp) and isinstance(node.op, ast.BitOr):
            return same(node.left) and same(node.right)
        return isinstance(node, (ast.List, ast.Tuple)) and all(map(same, node.elts))

    def makes(self, star, name):
        gives = self.own.get((star.module or "").removeprefix("parts."))
        return gives is None or name in gives.names


def _fields(text):
    """A text to fill in, whose places are only numbers and names: "{0.__globals__}" would follow the dots."""
    try:
        return all(re.fullmatch(r"\w*", field or "") and "{" not in (spec or "") for _, field, spec, _ in string.Formatter().parse(text))
    except ValueError:
        return False


def _in_the_design(path):
    return isinstance(path, str) and not path.startswith(("/", "\\", "~")) and ":" not in path and ".." not in path
