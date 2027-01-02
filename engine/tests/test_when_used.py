"""build123d and trimesh without the packages that a few of their functions need, until one of those runs. Each in a fresh Python, because this one has them."""

import importlib.util
import json
import subprocess
import sys

import pytest

START = "import sys, json; from nurb import engine_run, answers, built_parts, vocabulary, when_used; import build123d\n"


def said(code, before=""):
    ran = subprocess.run([sys.executable, "-c", before + START + code], capture_output=True, text=True, timeout=240)
    assert ran.returncode == 0, ran.stderr[-3000:]
    return json.loads(ran.stdout.splitlines()[-1])


def test_a_start_loads_none_of_them():
    loaded = said("print(json.dumps(sorted(sys.modules)))")
    assert not {one.partition(".")[0] for one in loaded} & {"scipy", "IPython", "ezdxf", "requests", "threejs_materials", "svgpathtools", "ocpsvg", "shapely", "networkx"}
    # Of the kernel, what makes shapes, and nothing for files and screens.
    assert not [one for one in loaded if one.startswith(("nanocct._TKDE", "nanocct._TKOpenGl", "nanocct._TKXml"))]


def test_a_part_gets_the_same_words_as_without_it():
    """Every name of build123d is there, and is the real one when somebody looks."""
    found = said("""
import importlib
wrong = [name for name in build123d.__all__ if not hasattr(build123d, name)]
for file, names in when_used.FILES.items():
    real = importlib.import_module(file)
    if file.startswith("build123d."):
        mine = {name for name in build123d.__all__ if getattr(vars(real).get(name), "__module__", None) == file}
        wrong += sorted(mine - set(names)) + [name for name in names if not hasattr(real, name)]
print(json.dumps(wrong))""")
    assert found == []


def test_no_stand_in_is_kept_as_a_value():
    """In a table, a class or a default nobody puts the real thing in its place, and the kernel takes nothing else."""
    assert said("""
import types
ours, seen, kept = {"build123d", "trimesh", "bd_materials", "nurb"}, set(), []
def look(at, held, deep=0):
    if type(held) is when_used.Later:
        kept.append([at, repr(held)])
    elif id(held) not in seen and deep < 5:
        seen.add(id(held))
        if isinstance(held, dict):
            inner = [*held.values(), *held]
        elif isinstance(held, (list, tuple, set, frozenset)):
            inner = held
        elif isinstance(held, types.FunctionType):
            inner = [held.__defaults__, held.__kwdefaults__, getattr(held, "__wrapped__", None)]
        elif isinstance(held, type) and held.__module__.partition(".")[0] in ours:
            inner = [value for name, value in vars(held).items() if not name.startswith("__annot")]
        else:
            inner = [getattr(held, "__func__", None), getattr(held, "fget", None)] if isinstance(held, (staticmethod, classmethod, property)) else []
        for one in list(inner):
            look(at, one, deep + 1)
for name, module in list(sys.modules.items()):
    if name.partition(".")[0] in ours and module is not when_used:
        for at, held in list(vars(module).items()):
            if type(held) is not when_used.Later and not at.startswith("__"):
                look(f"{name}.{at}", held)
print(json.dumps(kept))""") == []


@pytest.mark.parametrize("code, right", [
    ("box = build123d.Box(2, 3, 4); print(json.dumps(isinstance(box, build123d.Mesher)))", False),
    ("import io; out = io.BytesIO(); build123d.export_step(build123d.Box(2, 3, 4), out); print(json.dumps(out.getvalue()[:13].decode()))", "ISO-10303-21;"),
    ("class Mine(build123d.ExportSVG): pass\nprint(json.dumps([Mine.__mro__[1].__name__, build123d.ExportSVG.__module__]))", ["ExportSVG", "build123d.exporters"]),
    ("print(json.dumps([build123d.LineType.DASHED.name, type(build123d.import_dxf).__name__]))", ["DASHED", "Later"]),
    # The function that is called, and the file with its name, which takes its place as it loads.
    ("import contextlib\nwith contextlib.suppress(Exception): build123d.import_dxf('no such file')\nprint(json.dumps(type(build123d.import_dxf).__name__))", "function"),
    ("print(json.dumps('Box' in repr(build123d.Box(1, 2, 3))))", True),
    ("import scipy.optimize, IPython; print(json.dumps([scipy.__name__, type(scipy.optimize).__name__, type(scipy.optimize.minimize).__name__]))", ["scipy", "module", "function"]),
])
def test_what_is_used_is_the_real_thing(code, right):
    assert said(code) == right


def test_an_error_of_such_a_package_is_still_caught():
    """`except QhullError` names something that was a stand-in until the function before it ran."""
    assert said("""
import trimesh, numpy
before = type(trimesh.convex.QhullError).__name__
trimesh.convex.ConvexHull(numpy.random.default_rng(1).random((9, 3)))
print(json.dumps([before, type(trimesh.convex.QhullError).__name__, issubclass(trimesh.convex.QhullError, Exception)]))""") == ["Later", "type", True]


def test_a_package_that_is_not_installed_stays_missing():
    """Some do without one, and have their own way to notice."""
    if importlib.util.find_spec("networkx"):
        pytest.skip("it is installed here")
    assert said("import trimesh; print(json.dumps(type(trimesh.repair.nx).__name__))") != "_StandIn"


def test_a_package_that_is_there_already_is_left_alone():
    assert said("print(json.dumps([type(scipy.spatial).__name__, type(sys.modules['build123d.topology.one_d'].cKDTree).__name__]))", before="import scipy.spatial\n") == ["module", "type"]


def test_the_short_way_to_a_container_of_the_kernel_is_the_same_class():
    assert said("""
import nanocct.NCollection as real
wrong = []
for template, generic in vars(real).items():
    for key, right in getattr(generic, "_instances", {}).items() if isinstance(generic, type) else ():
        found = when_used._container(template, key)
        if found is not None and found is not right:
            wrong.append(right.__name__)
from nanocct.TopoDS import TopoDS_Shape
print(json.dumps([wrong, when_used._container("NCollection_List", TopoDS_Shape) is real.NCollection_List[TopoDS_Shape]]))""") == [[], True]
