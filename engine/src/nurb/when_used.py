"""Packages that a few functions of build123d and trimesh need, loaded once one of those functions runs.

Both name them at the top of their files, so every start of nurb loaded a statistics library, a shell with its editor and a
reader for DXF, before the first box: most of a second, and again in each helper. While the two load, `loading` puts a
stand-in where such a package would go. What they take from it is a `Later`, which fetches the real thing when it is
called, asked for something or compared with, and then also puts it in the place of the stand-in, so from there on all is
as it always was. Nothing in an installed package is changed, and whoever imports one of these afterwards gets it itself.
"""

import contextlib
import importlib
import importlib.machinery
import importlib.util
import sys
import threading
import types

PACKAGES = {"scipy", "IPython", "ezdxf", "requests", "threejs_materials", "svgpathtools", "ocpsvg", "shapely", "networkx", "ocp_gordon"}
# Single files, with what is taken from each by `import *`: those of build123d that read and write other programs' files, and
# the kernel's own for its containers, which brings all it knows of files and screens. Nothing whose names are handed to the
# kernel as they are, like its kinds of letters: it takes no stand-in.
FILES = {
    "build123d.brep_from_stl": ("detect_primitives",),
    "build123d.exporters": ("AutoNameEnum", "ColorIndex", "DotLength", "Drawing", "Export2D", "ExportDXF", "ExportSVG", "LineType"),
    "build123d.exporters3d": ("export_brep", "export_gltf", "export_obj", "export_step", "export_stl", "export_to_pcbway"),
    "build123d.import_dxf": ("import_dxf",),
    "build123d.importers": ("import_brep", "import_step", "import_stl", "import_svg", "import_svg_as_buildline_code"),
    "build123d.mesher": ("Mesher",),
    "nanocct.NCollection": (),
}

_lock = threading.RLock()
_finder = None  # while build123d loads
_places = {}  # module -> [(the names of a file, a name in there, what is taken)], where a stand-in still stands


def _file_of(name):
    """What a module is loaded with as one: the package, or a single file of build123d."""
    return name if name in FILES else name.partition(".")[0]


def _fetch(module, name):
    """The real thing."""
    if _finder is not None and _file_of(module) in _finder.files:  # build123d asks for more than its name as it loads
        _finder.files.discard(_file_of(module))
        for one in [one for one, held in sys.modules.items() if isinstance(held, _StandIn) and _file_of(one) == _file_of(module)]:
            del sys.modules[one]
    from .measurements import READ

    watched = READ.set(None)  # what a package opens as it loads is nothing that a design reads
    try:
        real = importlib.import_module(module)
        try:
            return getattr(real, name)
        except AttributeError:
            with contextlib.suppress(ModuleNotFoundError):
                return importlib.import_module(f"{module}.{name}")
            raise
    finally:
        READ.reset(watched)


class _StandIn(types.ModuleType):
    """A module that isn't loaded. Once the loading is over, what somebody still holds of it hands out the real things."""

    def __getattr__(self, name):
        if name.startswith("__"):
            raise AttributeError(name)
        return Later(self.__name__, name) if sys.modules.get(self.__name__) is self else _fetch(self.__name__, name)


class Later:
    """Something out of a module that isn't loaded yet."""

    def __init__(self, module, name):
        self._later = module, name

    def _now(self):
        module, name = self._later
        with _lock:
            found = _fetch(module, name)
            for names, at, taken in _places.pop(module, ()):
                # A file of build123d and its one function can share a name, and loading the file takes that place.
                if type(names.get(at)) is Later or names.get(at) is sys.modules.get(module):
                    names[at] = _fetch(module, taken)
        return found

    def __call__(self, *args, **kwargs):
        return self._now()(*args, **kwargs)

    def __getattr__(self, name):
        # What nurb marks is its own, and it looks for that on every name of a design. And a type in a hint has none of the others.
        if name.startswith(("_later", "_nurb", "__typing_", "__parameters__")):
            raise AttributeError(name)
        return getattr(self._now(), name)

    def __getitem__(self, key):
        return self._later[0] == "nanocct.NCollection" and _container(self._later[1], key) or self._now()[key]

    def __iter__(self):
        return iter(self._now())

    def __instancecheck__(self, one):
        return isinstance(one, self._now())

    def __subclasscheck__(self, one):
        return issubclass(one, self._now())

    def __mro_entries__(self, bases):
        return (self._now(),)

    def __or__(self, other):  # in the hint of a type, which nobody asks for anything
        return self

    __ror__ = __or__

    def __repr__(self):
        return ".".join(self._later)


def _container(template, key):
    """`NCollection_List[TopoDS_Shape]` when a part of the kernel that is loaded has it, or None. The kernel's own way to look it
    up loads everything else first."""
    from nanocct._TKernel import NCollection

    kinds = key if isinstance(key, tuple) else (key,)
    if all(getattr(kind, "__module__", "").startswith("nanocct.") for kind in kinds):
        return getattr(NCollection, "__".join([template, *(kind.__name__ for kind in kinds)]), None)


class _Finder:
    """Hands out stand-ins, to the thread that loads and to nobody else."""

    def __init__(self, files):
        self.files, self.thread = files, threading.get_ident()

    def find_spec(self, name, path=None, target=None):
        if threading.get_ident() == self.thread and _file_of(name) in self.files:
            return importlib.machinery.ModuleSpec(name, self, is_package=name not in FILES)

    def create_module(self, spec):
        return _StandIn(spec.name)

    def exec_module(self, module):
        for name in FILES.get(module.__name__, ()):
            setattr(module, name, Later(module.__name__, name))


@contextlib.contextmanager
def loading():
    """For the one place that loads build123d."""
    global _finder
    with _lock:
        before, _finder = set(sys.modules), _Finder({one for one in (*PACKAGES, *FILES) if one not in sys.modules and importlib.util.find_spec(one.partition(".")[0])})
        sys.meta_path.insert(0, _finder)
        try:
            yield
        finally:
            sys.meta_path.remove(_finder)
            _finder = None
            new = [module for name, module in list(sys.modules.items()) if name not in before]
            for module in new:
                if isinstance(module, _StandIn):
                    del sys.modules[module.__name__]
                    above, _, name = module.__name__.rpartition(".")
                    if above == "build123d" and vars(sys.modules[above]).get(name) is module:
                        delattr(sys.modules[above], name)
            settle(new)


def settle(modules):
    """Remember where in these a stand-in was put."""
    with _lock:
        for module in modules:
            if not isinstance(module, _StandIn):
                for at, value in list(vars(module).items()):
                    if type(value) is Later:
                        _places.setdefault(value._later[0], []).append((vars(module), at, value._later[1]))
