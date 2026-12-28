"""Writes engine/src/nurb/board_data/drivers.json: what nurb knows of CircuitPython's drivers, from their maker's bundle.

    python3 scripts/gather_drivers.py <folder with the bundle's files of one day>

The files are the ones of a release of github.com/adafruit/Adafruit_CircuitPython_Bundle: the bundle as .py and as .mpy for
CircuitPython 10 and 11, and its .json. Nothing in them is run: what a driver imports is read from its text. No driver is
copied into the repository, only names, sentences and hashes.
"""

import ast
import hashlib
import json
import pathlib
import re
import sys
import zipfile

HERE = pathlib.Path(__file__).resolve().parents[1] / "engine" / "src" / "nurb" / "board_data"


def brings(tree):
    """(what a file imports as it starts, what it may import besides: in a function, or where it goes on without it)."""
    first, later = set(), set()

    def names(node):
        if isinstance(node, ast.Import):
            return {a.name.split(".")[0] for a in node.names}
        return {node.module.split(".")[0]} if isinstance(node, ast.ImportFrom) and node.module and not node.level else set()

    def walk(nodes, into):
        for node in nodes:
            if isinstance(node, (ast.Import, ast.ImportFrom)):
                into |= names(node)
            elif isinstance(node, ast.Try):
                walk([*node.body, *node.orelse, *node.finalbody, *(n for h in node.handlers for n in h.body)], later)
            elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.If)):
                walk([*node.body, *getattr(node, "orelse", [])], later)
            elif isinstance(node, (ast.ClassDef, ast.With)):
                walk(node.body, into)
            else:
                walk([n for n in ast.walk(node) if isinstance(n, (ast.Import, ast.ImportFrom))], later)

    walk(tree.body, first)
    return first, later - first


def main(folder):
    folder = pathlib.Path(folder)
    listed, = folder.glob("adafruit-circuitpython-bundle-2*.json")
    day = re.search(r"(\d{8})\.json$", listed.name)[1]
    about = json.loads(listed.read_text(encoding="utf-8"))
    files = {}
    for major in ("10", "11"):
        path = folder / f"adafruit-circuitpython-bundle-{major}.x-mpy-{day}.zip"
        files[major] = {"size": path.stat().st_size, "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}
    boards = json.loads((HERE / "boards.json").read_text(encoding="utf-8"))
    modules, sources = set(boards["modules"]), {}
    with zipfile.ZipFile(folder / f"adafruit-circuitpython-bundle-py-{day}.zip") as z:
        for name in z.namelist():
            _, _, inside = name.partition("/lib/")
            if inside.endswith(".py"):
                sources.setdefault(inside.split("/")[0].removesuffix(".py"), []).append(ast.parse(z.read(name)))
    out = {}
    for name in sorted(sources):
        first, later = set(), set()
        for tree in sources[name]:
            a, b = brings(tree)
            first |= a
            later |= b
        said = next((it for it in about.values() if it["path"].split("/")[-1].removesuffix(".py") == name), {})
        needs = sorted((first | later & {d for d in said.get("dependencies", ())}) & set(sources) - {name})
        out[name] = {
            "about": re.sub(r"\s+", " ", re.sub(r"^(CircuitPython|Adafruit CircuitPython|A CircuitPython) (helper )?(library|driver|module) (for|to) ", "", said.get("pypi_description") or "")).strip()[:140],
            **({"needs": needs} if needs else {}),
            **({"uses": uses} if (uses := sorted(first & modules - set(sources))) else {}),
            **({"may": may} if (may := sorted((later - first) & modules - set(sources))) else {}),
        }
    page = {"bundle": day, "files": files, "drivers": out}
    lines = ",\n".join(f'  {json.dumps(n)}: {json.dumps(it, ensure_ascii=False)}' for n, it in out.items())
    text = json.dumps({**page, "drivers": 0}, ensure_ascii=False)[:-2] + "{\n" + lines + "\n}}\n"
    assert json.loads(text) == page
    (HERE / "drivers.json").write_text(text, encoding="utf-8")
    print(f"{len(out)} drivers of {day}, {len(text)} characters")


if __name__ == "__main__":
    main(*sys.argv[1:])
