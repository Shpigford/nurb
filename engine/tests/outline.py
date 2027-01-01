"""A Python file as its functions and the rest: which of them a change is in, and a sum over just what something used.

A function is told by its qualified name and carries everything in it, its decorators and defaults included. The rest is what runs when
the file is imported. A new function without a decorator changes nothing by being there, so it isn't part of the rest."""

import ast
import functools
import hashlib
import json
import os
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
SOURCE = "engine/src/nurb"
FUNCTIONS = (ast.FunctionDef, ast.AsyncFunctionDef)


def _lines(text):
    return text.encode().splitlines(keepends=True)


def of(text):
    """({qualified name: its text}, [(the names a statement sets, its text)] in their order)"""
    lines, functions, rest = _lines(text), {}, []

    def cut(node):
        start = min([node.lineno, *(d.lineno for d in getattr(node, "decorator_list", ()))])
        return b"".join(lines[start - 1 : node.end_lineno]).decode()

    def walk(body, prefix, names):
        for node in body:
            if isinstance(node, FUNCTIONS):
                name = prefix + node.name
                functions[name] = functions.get(name, "") + cut(node)
                if node.decorator_list:
                    rest.append((names | {node.name}, cut(node)[: cut(node).find("def ")]))
            elif isinstance(node, ast.ClassDef):
                rest.append((names | {node.name}, "class " + node.name + ast.dump(ast.Tuple([*node.bases, *(k.value for k in node.keywords), *node.decorator_list], ast.Load()))))
                walk(node.body, f"{prefix}{node.name}.", names | {node.name})
            elif not (isinstance(node, ast.Expr) and isinstance(node.value, ast.Constant)):  # a docstring
                rest.append((names | {n.id for n in ast.walk(node) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)} | defined(node, prefix), cut(node)))

    def defined(node, prefix):
        """What an `if` or a `try` around it defines."""
        found = {n.name for n in ast.walk(node) if isinstance(n, (*FUNCTIONS, ast.ClassDef))}
        for n in ast.walk(node):
            if isinstance(n, FUNCTIONS):
                functions[prefix + n.name] = functions.get(prefix + n.name, "") + cut(n)
        return found | {a.asname or a.name.split(".")[0] for n in ast.walk(node) if isinstance(n, (ast.Import, ast.ImportFrom)) for a in n.names}

    walk(ast.parse(text).body, "", set())
    return functions, rest


@functools.cache
def _outline(path, _stamp):
    return of(pathlib.Path(path).read_text("utf-8"))


def outline(path):
    stat = path.stat()
    return _outline(str(path), (stat.st_mtime_ns, stat.st_size))


def _sums(path, cache):
    """The same as sums, kept by what the file says, because reading all of nurb takes a second and a half."""
    text = path.read_bytes()
    kept = cache and cache / hashlib.sha256(text + pathlib.Path(__file__).read_bytes()).hexdigest()[:32]
    if kept and kept.exists():
        return json.loads(kept.read_text("utf-8"))
    functions, rest = of(text.decode())
    made = {name: hashlib.sha256(t.encode()).hexdigest() for name, t in functions.items()}, hashlib.sha256(json.dumps([t for _, t in rest]).encode()).hexdigest()
    if kept:
        kept.parent.mkdir(exist_ok=True)
        own = kept.with_suffix(f".{os.getpid()}")
        own.write_text(json.dumps(made), encoding="utf-8")
        os.replace(own, kept)
    return made


def total(touched, folders=(), root=ROOT, cache=None):
    """One sum over what `touched` names (see touched.py), all that runs when nurb is imported, and everything in `folders`."""
    found = hashlib.sha256()

    def add(*what):
        for one in what:
            one = one if isinstance(one, bytes) else str(one).encode()
            found.update(len(one).to_bytes(8, "big") + one)

    sums = {file: _sums(file, cache) for file in sorted((root / SOURCE).glob("*.py"))}
    for file, (_, rest) in sums.items():
        add(file.name, rest)
    files = {f for folder in folders for f in (root / folder).rglob("*") if f.is_file() and "__pycache__" not in f.parts}
    for what in sorted(touched):
        file, _, function = what.partition("::")
        path = root / file
        if function == "<module>":
            continue
        if function:
            add(what, sums[path][0].get(function, "gone") if path in sums else "gone")
        elif what.endswith("/"):
            add(what, *sorted(p.name for p in path.iterdir() if p.name != "__pycache__") if path.is_dir() else "gone")
        else:
            files.add(path)
    for file in sorted(files):
        if "__pycache__" not in file.parts and not file.is_dir():
            add(file.relative_to(root), file.read_bytes() if file.is_file() else b"gone")
    return found.hexdigest()[:32]
