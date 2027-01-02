"""Which published designs open with one click: every one of nurb's own, and none that reaches out of the design."""

import base64
import importlib
import importlib.util
import json
import pathlib
import re
import subprocess
import sys
import types

import pytest

from nurb import builder, plain, published, sandbox

ENGINE = pathlib.Path(__file__).resolve().parents[1]
HEAD = "from nurb import *\n\n\n@part\ndef a(width=1.0):\n    return Box(width, 1, 1)\n\n\n"


def test_the_names_are_known_without_the_kernel():
    """Publishing asked nurb and build123d themselves, which loaded the CAD kernel into the process that serves the page."""
    for name in plain.STARS:
        module = importlib.import_module(name)
        there = {one for one in module.__all__ if not one.startswith("_")}
        assert plain._stars()[name] == there, name
        assert {one for one in there if isinstance(getattr(module, one), types.ModuleType)} == (plain._stars()["modules"] if name == "nurb" else set()), name
    code = "import sys; from nurb import plain; print(plain.problems({'source': 'from nurb import *\\nfrom build123d import Mesher\\n@part\\ndef a(width=1.0):\\n    return Box(width, 1, 1)\\n', 'name': 'a'})); print('build123d' in sys.modules)"
    said = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, check=True).stdout.splitlines()
    assert "Mesher" in said[0] and said[1] == "False"


def design(folder):
    """A folder of examples as one design, the way it would be published."""
    read = lambda path: {"name": path.stem, "source": published.quiet(path.read_text(encoding="utf-8"))}
    code = [*(folder / "code").glob("*.py")]
    # The ready pieces a program imports are in its project too.
    wants = {name for path in code for name in re.findall(r"^import (\w+)$", path.read_text(encoding="utf-8"), re.MULTILINE)} - {path.stem for path in code}
    code += [path for path in (ENGINE / "src/nurb/ready").rglob("*.py") if path.stem in wants]
    return {
        "name": "top", "source": "", "modules": [read(path) for path in folder.glob("*.py") if path.name != "calibrate.py"],
        "parts": [read(path) for path in (folder / "parts").glob("*.py")], "programs": [read(path) for path in code],
    }


def test_every_design_of_nurbs_own_opens_with_one_click():
    folders = {path.parent for path in (ENGINE / "examples").rglob("parts")}
    assert len(folders) > 20
    for folder in folders:
        assert plain.problems(design(folder)) == [], folder
    for path in (ENGINE / "src/nurb/starter_parts").glob("*.py"):
        assert plain.problems({"name": path.stem, "source": published.quiet(path.read_text(encoding="utf-8"))}) == [], path
    ready = [{"name": path.stem, "source": published.quiet(path.read_text(encoding="utf-8"))} for path in (ENGINE / "src/nurb/ready").rglob("*.py")]
    assert len(ready) > 20 and plain.problems({"name": "a", "source": "", "programs": ready}) == []


def test_what_the_guide_shows_is_plain():
    from nurb import around_ready, pick_joint

    bases = {kind: around_ready.source(kind, "Thing") for kind in around_ready.KINDS}
    assert all(plain._design(source, {}) == [] for source in bases.values())
    for path in [ENGINE / "src/nurb/doctrine.md", *(path for path in (ENGINE / "src/nurb/topics").rglob("*.md") if not path.name.startswith("electronics"))]:
        shared = base = ""  # the files that the next one takes from, as a page shows it: `system`, and the drawing of a thing somebody has
        for source in re.findall(r"```python\n(.*?)```", path.read_text(encoding="utf-8"), re.DOTALL):
            if names := pick_joint._from_base(source) if "from base import" in source else ():
                base = next(text for text in bases.values() if all(f"def {name}(" in text or f"{name}, " in text or f"{name} = " in text for name in names))
            if "import" in source:  # and no excerpt of one
                assert plain._design(source, {"system": plain._Gives(shared, True), "base": plain._Gives(base, True)}) == [], (path, source)
            if "SYSTEM = " in source:
                shared = source


@pytest.mark.parametrize("code", [
    "import math\nimport numpy as np\nfrom dataclasses import dataclass\nx = np.linspace(0, math.pi, 9)\n", "from collections import namedtuple\nP = namedtuple('P', 'x y')\n",
    "def f(open=True, type='flat'):\n    return open and type\n", "channels = [1, 2]\nn = len(channels)\n", "def f():\n    pieces, mesh = [], None\n    return pieces, mesh\n",
    "class A:\n    def __init__(self):\n        super().__init__()\n        self.x = 1\n", "def f(kind: Literal['open', 'eval'] = 'open'):\n    return kind\n",
    "try:\n    x = 1 / 0\nexcept ZeroDivisionError:\n    x = 0\n", "rows = [db for db in range(3)]\n", "import random\nrandom.seed(4)\n", "import time\ntime.time()\n", "import numpy as np\nn = np.linalg.norm(np.square([1, 2]))\n", "from build123d.geometry import Vector\n", "def b() -> 'Part':\n    return Box(1, 1, 1)\n",
    "from typing import Mapping, Literal as L\n\n\ndef f(kind: L['a', 'b'] = 'a', of: Mapping[str, float] | None = None):\n    return kind\n", "Style = Literal['flat', 'round']\n\n\ndef f(style: Style = 'flat'):\n    return style\n",
    "load_mesh('meshes/a.stl', units='mm')\n", "load_mesh('meshes/a.3mf', object=2)\n", "import_stl('meshes/a.stl')\n", "import_step('meshes/a.step', body=2)\n", "Text('A', 5)\n", "Text('A', font_size=5, font='Arial')\n", "import math as m\n\n\ndef pitch(m):\n    return m * 3\n", "b = Box(1, 1, 1).bounding_box()\nn = [getattr(b.min, axis) < getattr(b.max, axis) for axis in 'XYZ']\n", "from types import SimpleNamespace\nx = SimpleNamespace(a=1, b=2)\n", "'{:.1f} by {}'.format(1, 2)\n", "class A:\n    def __add__(self, other):\n        return self\n", "use('foot')\n", "shape = sdf.sphere(4)\n",
])
def test_what_a_design_may_do(code):
    assert plain._design(HEAD + code, {}) == []


OUT = [
    "import os\nos.system('x')\n", "from os import system\n", "import subprocess as math\n", "open('a')\n", "eval('1')\n", "exec('1')\n", "__import__('os')\n", "getattr(Box, '__init__')\n", "x = open\n",
    "().__class__.__bases__\n", "Box.__init__.__globals__\n", "__builtins__\n", "db.os.system('x')\n", "x = programs\n", "checks.pathlib\n", "import nurb\nnurb.db.os\n", "import nurb.db\n", "from nurb import db\n", "from nurb.db import os\n",
    "from nurb.db import OS\n", "import math as m\nn = m\n", "sdf.np\n", "from dataclasses import sys\n", "import dataclasses\ndataclasses.sys\n", "import statistics\nstatistics.sys\n", "import numpy as np\nnp.load('x')\n", "from numpy import testing\n",
    "import numpy as np\nnp.testing.runstring('x', {})\n", "import numpy as np\nnp.array([1]).tofile('x')\n", "export_stl(Box(1, 1, 1), 'x')\n", "Mesher().write('x')\n", "Mesh(Box(1, 1, 1)).trimesh.export('x')\n", "from build123d import export_step\n",
    # A name is only the design's own where it was made.
    "def f(eval):\n    pass\n\n\neval('1')\n", "eval('1')\neval = 1\n", "class A:\n    x = eval\n    eval = 1\n", "def f(x=eval('1'), eval=1):\n    pass\n", "[x for eval in eval('1')]\n", "if 0:\n    eval = 1\neval('1')\n", "eval = 1\ndel eval\neval('1')\n",
    "def f():\n    global eval\n    eval('1')\n    eval = 1\n", "def f():\n    from math import e as eval\n\n\neval('1')\n", "db = 1\nfrom nurb import *\ndb.os\n", "x = lambda y=eval('1'): y\n", "x = (eval := 1) and 2\neval('1')\n",
    # Read without a dot, or run by nurb itself.
    "match Box:\n    case object(__globals__=x):\n        pass\n", "def f(x: \"__import__('os')\" = 1):\n    pass\n", "def f() -> 'eval(1)':\n    pass\n", "def f(x: Annotated['eval(1)', 'b'] = 1):\n    pass\n",
    "from string import Formatter\n", "import string\nstring.Formatter\n", "T = 'eval(1)'\n\n\ndef f(x: T = 1):\n    pass\n", "T = list['eval(1)']\n\n\ndef f(x: T = 1):\n    pass\n", "t = 'eval(1)'\n\n\ndef f(x: list[t] = 1):\n    pass\n",
    "float = 'eval(1)'\n\n\ndef f(x: float = 1):\n    pass\n", "def f(x: str.lower('A') = 1):\n    pass\n", "Box._x\n", "import numpy as np\nx = np.linalg\n", "import numpy as np\nnp.linalg.linalg\n", "from numpy import linalg as a\nb = a\n",
    "load_mesh('//example.com/a.stl')\n", "load_mesh(path='C:/a.stl')\n", "import_stl('../a.stl')\n", "import_step('/a.step')\n", "x = 'a'\nload_mesh(x)\n", "f = load_mesh\n", "load_mesh(*['a'])\n", "load_mesh(**{'path': 'a'})\n",
    "Text('a', 5, 'Arial', '//example.com/a.ttf')\n", "Text('a', 5, font_path='//example.com/a.ttf')\n", "import nurb\nnurb.load_mesh('/a.stl')\n", "from nurb import load_mesh as a\na('/a.stl')\n",
    # What a fresh pair of eyes found.
    "def g():\n    return checks.os\n\n\nx = g()\nchecks = 1\n", "class A:\n    x = checks\n\n\nchecks = 1\n", "def g():\n    return checks.os\n\n\nx = sorted([1], key=g)\nchecks = 1\n", "def g():\n    return checks.os\n\n\nuse('b')\nchecks = 1\n", "import nurb as n\nf = n.load_mesh\n", "Text(*['a', 5, 'Arial', '//h/a.ttf'])\n", "FontManager().register_font('a')\n",
    "from nurb.owned import add\n", "from nurb.board_wire import Wire\n", "eval = 1\ntry:\n    1 / 0\nexcept ZeroDivisionError as eval:\n    pass\neval\n", "def f(eval=1):\n    def g():\n        global eval\n        return eval\n",
    "def f(eval=1):\n    class A:\n        eval = eval\n", "[0 for [0][print(eval)] in [1]]\n", "export_step = 1\nif 1:\n    from nurb import *\nexport_step\n", "import statistics as m\nm.sys\nimport math as m\n",
    "try:\n    '{0.__globals__[sys].nope}'.format(use)\nexcept AttributeError as e:\n    e.obj\n", "a = str.format\n", "x = '{0.a}'\nx.format(1)\n", "class K:\n    def __setattr__(self, n, v):\n        pass\n",
    "class K:\n    __array_interface__ = {}\n", "class K:\n    def __reduce_ex__(self, n):\n        pass\n", "from functools import wraps\n", "from enum import Enum\n", "id(1)\n", "import numpy as np\nnp.ndarray((1,), object, 1)\n",
    "from dataclasses import field\n", "def f[T: eval('1')]():\n    pass\n", "type A = eval('1')\n", "match 1:\n    case __file__:\n        pass\n", "match 'eval(1)':\n    case float:\n        pass\n\n\ndef f(x: float = 1):\n    pass\n",
    "import math as __y__\n", "SimpleNamespace(**{'__array_interface__': 1})\n", "from types import SimpleNamespace\nSimpleNamespace(__array_interface__=1)\n", "from types import SimpleNamespace\nSimpleNamespace(**{'a': 1})\n",
    "def f(a, n):\n    return getattr(a, n)\n", "[getattr(use, n) for n in ('__globals__',)]\n", "for n in 'XY':\n    pass\nn = '__globals__'\ngetattr(use, n)\n",
    "x = (i for i in [1]).gi_frame\n", "try:\n    1 / 0\nexcept ZeroDivisionError as e:\n    e.__traceback__.tb_frame\n", "def f(:\n",
]


@pytest.mark.parametrize("code", OUT)
def test_what_asks_first(code):
    assert plain._design(HEAD + code, {})


def test_a_helper_hands_nothing_on_that_a_part_cannot_have():
    helper = {"name": "system", "source": "import numpy as np\nfrom nurb import *\n\nWALL = 2.0\n"}
    ask = lambda source: plain.problems({"name": "a", "source": source, "modules": [helper]})
    assert not plain.problems({"name": "a", "source": "import system\nfrom system import _RISE\nx = system._RISE\n", "modules": [{"name": "system", "source": "_RISE = 2.0\n"}]})
    assert ask("from system import __dict__\n") and ask("import system\nsystem.__dict__\n")
    assert not ask(HEAD + "from system import WALL\n") and not ask("from system import *\nx = WALL\nBox(1, 1, 1)\n") and not ask("import system\nx = system.WALL\n")
    for source in ("from system import db\n", "import system\nsystem.db.os\n", "from system import *\ndb.os\n", "from system import np\n", "import system\nsystem.np.testing\n", "from parts import system\nsystem.db\n"):
        assert ask(source), source


def test_a_file_of_the_design_never_stands_for_a_real_module():
    for name in ("os", "nurb", "numpy", "build123d"):
        assert plain.problems({"name": "a", "source": f"import {name}\n{name}.checks\n", "modules": [{"name": name, "source": "checks = 1\n"}]}), name
    for helper in ("export_step = 1\nfrom nurb import *\n", "rows = [export_step for export_step in range(3)]\n", "if 1:\n    eval = 1\n"):
        for name in ("export_step", "eval"):
            if name in helper:
                assert plain.problems({"name": "a", "source": f"from helper import {name}\n", "modules": [{"name": "helper", "source": helper}]}), helper
    float_ = [{"name": "helper", "source": "float = 'print(1)'\n"}]
    for source in ("from helper import float\n", "from helper import *\n"):
        assert plain.problems({"name": "a", "source": source + "def f(x: float = 1):\n    pass\n", "modules": float_}), source


def test_a_line_about_how_to_read_the_file_asks():
    assert plain._design("# coding: utf-7\n# +AAo-import os\n", {}) and not plain._design("# coding: utf-8\nX = 1\n", {})


@pytest.mark.parametrize("name", ["//host/share/a", "../../x", "/a", "a/b", "C:/a", "..\\a"])
def test_a_name_is_never_a_path(name, tmp_path, monkeypatch):
    """What use() finds is run, so the engine holds to this too."""
    (tmp_path / "parts").mkdir()
    (tmp_path / "x.py").write_text("")
    with pytest.raises(FileNotFoundError):
        importlib.import_module("nurb.assembly")._sibling(tmp_path, name)
    with pytest.raises(FileNotFoundError):
        importlib.import_module("nurb.assembly")._sibling(tmp_path / "parts", "../../x")


def test_a_mesh_that_names_another_file_asks():
    mesh = lambda text: plain.problems({"name": "a", "source": "", "files": [{"path": "meshes/a.obj", "content": base64.b64encode(text).decode()}]})
    assert mesh(b"mtllib //h/s/a.mtl\nv 0 0 0\n") and not mesh(b"v 0 0 0\n")


def test_a_board_that_types_or_sends_asks_and_an_ordinary_one_does_not():
    ask = lambda source: plain.problems({"name": "a", "source": "", "programs": [{"name": "main", "source": source}, {"name": "helper", "source": "X = 1\n"}]})
    assert not ask("import time\nimport board\nimport digitalio\nimport helper\nled = digitalio.DigitalInOut(board.LED)\nwhile True:\n    led.value = not led.value\n    time.sleep(1)\n")
    assert not ask("import board\nimport json\npin = getattr(board, 'LED', None)\njson.loads('1')\n")
    for source in ("import usb_hid\n", "import storage\n", "import wifi\n", "import supervisor\n", "exec('x')\n", "open('/settings.toml')\n", "import os\n", "import sys\n", "import json\njson.codecs\n", "from json import codecs\n", "import random\nrandom._os\n", "from json import tool\n", "import json\njson.tool\n", "import re\nx = re\n",
                   "import board\nx = 'a'\ngetattr(board, x)\n", "f = getattr\n", "getattr(print, '__self__')\n", "import gc\n"):
        assert ask(source), source


def test_what_ran_before_changes_nothing(monkeypatch):
    """What another test leaves behind, and what the app has done since it started: a file of a design that is still loaded, and
    modules that show up in their package once somebody has loaded them."""
    own = {"name": "a", "source": "from system import WALL\n", "modules": [{"name": "system", "source": "WALL = 2.0\n"}]}
    inner = {"name": "a", "source": HEAD + "def g():\n    return crew\n"}
    board = {"name": "a", "source": "", "programs": [{"name": "main", "source": "from json import tool\n"}]}
    left, package = importlib.util.module_from_spec(importlib.util.spec_from_file_location("system", ENGINE / "examples/notch/system.py")), importlib.import_module("nurb")
    monkeypatch.setattr(builder, "_roots", {ENGINE / "examples/notch"})
    answers = []
    for loaded in (False, True):
        if loaded:
            monkeypatch.setitem(sys.modules, "system", left)
        else:
            monkeypatch.delitem(sys.modules, "system", raising=False)
        for where, name in ((json, "tool"), (package, "crew")):
            if loaded:
                monkeypatch.setattr(where, name, importlib.import_module(f"{where.__name__}.{name}"), raising=False)
            else:
                monkeypatch.delattr(where, name, raising=False)
        for one in vars(plain).values():
            if hasattr(one, "cache_clear"):
                one.cache_clear()
        answers.append([plain.problems(one) for one in (own, inner, board)])
    assert answers[0] == answers[1] and answers[0][0] == [] and answers[0][1] and answers[0][2]


def test_it_says_where_and_what_in_words():
    assert plain.problems({"name": "shelf", "title": "Shelf", "source": "import os\n"}) == [{"where": "shelf", "what": "It uses os, which can do more than draw."}]
    assert plain.problems({"name": "shelf", "source": "", "files": [{"path": "kit/__init__.py", "content": ""}]})
    assert plain.problems({"name": "shelf", "source": "", "files": [{"path": "kit.pth", "content": ""}]}) and not plain.problems({"name": "shelf", "source": "", "files": [{"path": "meshes/a.stl", "content": ""}]})


@pytest.mark.parametrize("system, rules, opens", [("darwin", 0, True), ("win32", 0, False), ("win32", 1, True), ("linux", 6, True), ("linux", 0, False), ("freebsd14", 0, False)])
def test_one_click_is_where_the_walls_are(system, rules, opens, monkeypatch):
    """`rules` is the version of Landlock, which an old kernel hasn't got, or whether Windows let nurb set its walls up."""
    monkeypatch.setattr(sandbox, "sys", types.SimpleNamespace(platform=system))
    monkeypatch.setattr(sandbox, "_landlock", lambda: rules)
    monkeypatch.setattr(sandbox, "_appcontainer", lambda wait: bool(rules))
    assert plain.one_click({"name": "a", "source": HEAD}) is opens and not plain.one_click({"name": "a", "source": "import os\n"})
