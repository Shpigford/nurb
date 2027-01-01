"""Resolve literal dependencies without importing any project code."""
import ast
import re
import sys
from collections import deque
from pathlib import PurePosixPath

from . import db, fit_tests


RUNTIME = sys.stdlib_module_names | {"nurb", "build123d", "numpy", "trimesh", "nanocct", "PIL", "manifold3d",
                                  # They come with build123d, so everybody who has nurb has them.
                                  "scipy", "ezdxf", "svgpathtools", "webcolors", "anytree"}
READS = {"use", "cut_from", "measured", "fit_steps", "load_mesh", "import_stl", "import_step", "scanned",
         "artwork", "add_artwork", "read_text", "read_bytes", "open", "__import__", "import_module"}


def _exports(text):
    """A package attribute takes precedence over a same-named private submodule."""
    names = set()
    for node in ast.parse(text).body:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            names.add(node.name)
        elif isinstance(node, (ast.Import, ast.ImportFrom)):
            names.update(item.asname or item.name.split(".")[0] for item in node.names)
        elif isinstance(node, (ast.Assign, ast.AnnAssign)):
            names.update(n.id for n in ast.walk(node) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store))
    return names


def _read_path(expr, path):
    """Resolve a literal path rooted at the current file, never just its basename."""
    if isinstance(expr, ast.BinOp) and isinstance(expr.op, ast.Div) and isinstance(expr.right, ast.Constant):
        left = _read_path(expr.left, path)
        if left is not None and isinstance(expr.right.value, str):
            return left / expr.right.value
    if isinstance(expr, ast.Attribute) and expr.attr == "parent":
        base = _read_path(expr.value, path)
        if base and base.parts:
            return base.parent
    if isinstance(expr, ast.Call) and isinstance(expr.func, ast.Name) and expr.func.id == "Path" and len(expr.args) == 1:
        arg = expr.args[0]
        if isinstance(arg, ast.Name) and arg.id == "__file__":
            return PurePosixPath(path)
    return None


ANY = "(.*)"


def _pattern(expr, given, deep=0):
    """What a name can look like that is only put together while the design runs: "mac_studio_" + a is mac_studio_ and anything."""
    if isinstance(expr, ast.Constant):
        return re.escape(str(expr.value))
    if isinstance(expr, ast.JoinedStr):
        return "".join(_pattern(one.value if isinstance(one, ast.FormattedValue) else one, given, deep) for one in expr.values)
    if isinstance(expr, ast.BinOp) and isinstance(expr.op, ast.Add):
        return _pattern(expr.left, given, deep) + _pattern(expr.right, given, deep)
    if isinstance(expr, ast.IfExp):
        return f"(?:{_pattern(expr.body, given, deep)}|{_pattern(expr.orelse, given, deep)})"
    if isinstance(expr, ast.Name) and deep < 4 and 0 < len(found := given.get(expr.id, ())) < 200 and None not in found:
        return f"(?:{'|'.join(_pattern(one, given, deep + 1) for one in found)})"
    return ANY


def _given(tree):
    """{a name in the code: what it can be}, with None for what nobody can tell from here."""
    given = {}
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign):
            for target in node.targets:
                for one in ast.walk(target):
                    if isinstance(one, ast.Name) and isinstance(one.ctx, ast.Store):
                        given.setdefault(one.id, []).append(node.value if one is target else None)
        elif isinstance(node, (ast.For, ast.comprehension)):
            each = node.iter.elts if isinstance(node.iter, (ast.Tuple, ast.List, ast.Set)) else [None]
            for one in ast.walk(node.target):
                if isinstance(one, ast.Name):
                    given.setdefault(one.id, []).extend(each if one is node.target else [None])
        elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.Lambda)):
            for arg in (*node.args.posonlyargs, *node.args.args, *node.args.kwonlyargs):
                given.setdefault(arg.arg, []).append(None)  # whoever calls it decides
    return given


def collect(conn, part, source, asked=()):
    """(modules, parts, files, names of the measurements it reads, what can't be included). `asked` are the measurements a build of it
    really read.

    A name that is put together while the design runs can only come from what stands in its code. So every size, part or file goes along
    that such a name fits, or that the code has as a word: the other choices of the design need theirs too, and nothing goes that the
    code doesn't name."""
    project = part["project_id"]
    rows = {("parts/" if r["kind"] != "module" else "") + r["name"] + ".py": r
            for r in db.parts_of(conn, project)}
    files = {r["path"]: r for r in db.project_files_of(conn, project)}
    entry = f"parts/{part['name']}.py"
    waiting = deque([entry])
    seen = set()
    modules, parts, assets, issues = [], [], {}, []
    sizes = {m["name"] for m in db.measurements_of(conn, project)}
    reads = {*db.measurement_names(part["source"]), *sizes.intersection(asked)}
    unsaid, words = [], set()  # reads whose name is only known at work, and every text in the code

    def include(name):
        if name in rows or name in files:
            waiting.append(name)
            return True
        return False

    def imported(name, members=()):
        top = name.split(".")[0]
        if top in RUNTIME:
            if f"{top}.py" in rows or f"{top}/__init__.py" in files:
                issues.append(f"{top} (rename the helper to avoid a built-in name)")
            return
        path = name.replace(".", "/")
        for parent in reversed(PurePosixPath(path).parents):
            if parent.parts:
                include(f"{parent}/__init__.py")
        init = f"{path}/__init__.py"
        module = init if include(init) else path + ".py"
        exports = set()
        if module == init or include(module):
            if members:
                text = rows[module]["source"] if module in rows else files[module]["content"]
                exports = _exports(text)
        elif not any(p.startswith(path + "/") for p in (*files, *rows)):
            issues.append(name)
            return
        for item in members:
            if item.name == "*":
                continue
            # 'from . import x' inside __init__ defines x by importing the child itself.
            if module != current and item.name in exports:
                continue
            child = f"{path}/{item.name}"
            if not (include(child + "/__init__.py") or include(child + ".py")):
                issues.append(f"{name}.{item.name}")

    def asset(path):
        if path not in files or path.lower().endswith(".py") or files[path]["executable"]:
            issues.append(path)
        else:
            assets[path] = files[path]

    def fitting(name, looks):
        """What such a name can mean, as {the name: what is to be included}."""
        if name in ("measured", "fit_steps"):
            there = {one: one for one in sizes}
        elif name in ("use", "cut_from"):
            there = {r["name"]: f"parts/{r['name']}.py" for r in rows.values() if r["kind"] == "part"}
        else:
            folder = {"scanned": "objects/", "artwork": "artwork/", "add_artwork": "artwork/"}.get(name, "")
            endings = (".stl",) if name == "scanned" else (".svg", ".png") if folder else ("",)
            there = {p.removeprefix(folder).removesuffix(end): p for p in files for end in endings if p.startswith(folder) and p.endswith(end) and not p.lower().endswith(".py") and not files[p]["executable"]}
        plain = looks.replace(ANY, "").strip("(?:|)") == ""

        def meant(one):
            # What stands in an open place is a number, or a word of the code, or a part of one.
            found = re.fullmatch(looks, one)
            return found and all(not it or it.isdigit() or any(it in word for word in words) for it in found.groups())

        said = {word.replace("-", "_") if name in ("use", "cut_from") else word for word in words}
        return {one: what for one, what in there.items() if (one in said if plain else meant(one))}

    def work_through():
        """The names that are only known at work, once all of the code is known. True when they brought more code."""
        for name, looks, _ in unsaid:
            for what in fitting(name, looks).values():
                if name in ("measured", "fit_steps"):
                    reads.add(what)
                elif name in ("use", "cut_from"):
                    waiting.append(what)
                else:
                    assets[what] = files[what]
        return any(path not in seen for path in waiting)

    while waiting or work_through():
        current = path = waiting.popleft()
        if path in seen:
            continue
        seen.add(path)
        if path == entry:
            text = source
        elif path in rows:
            row = rows[path]
            if fit_tests.is_coupon(row):
                raise ValueError(f"This places {row['name']}, and a fit test can't be shared. Take it out to share this.")
            if row["kind"] == "part":
                parts.append({k: row[k] for k in ("name", "title", "source", "card_md")})
            else:
                modules.append({k: row[k] for k in ("name", "kind", "source")})
            text = row["source"]
        else:
            assets[path] = files[path]
            text = files[path]["content"]
        tree = ast.parse(text, filename=path)
        given = _given(tree)
        words.update(n.value for n in ast.walk(tree) if isinstance(n, ast.Constant) and isinstance(n.value, str))
        aliases = {}
        nurb_names = {"nurb"}
        shadowed = set()
        constants = {}

        def remember(key, value):
            # A repeated name in another scope is ambiguous. Never guess which asset to send.
            constants[key] = value if constants.get(key, value) == value else None

        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                for item in node.names:
                    imported(item.name)
                    if item.name == "nurb":
                        nurb_names.add(item.asname or item.name)
            elif isinstance(node, ast.ImportFrom):
                base = node.module or ""
                if node.level:
                    parent = path.split("/")[:-node.level]
                    base = ".".join(parent + ([base] if base else []))
                if base:
                    imported(base, node.names)
                for item in node.names:
                    if base in ("nurb", "importlib"):
                        aliases[item.asname or item.name] = item.name
                    else:
                        shadowed.add(item.asname or item.name)
            elif isinstance(node, ast.Assign):
                for target in node.targets:
                    if not isinstance(target, ast.Name):
                        continue
                    remember(target.id, node.value.value if isinstance(node.value, ast.Constant) else None)
                    if isinstance(node.value, ast.Attribute) and node.value.attr in READS:
                        issues.append(ast.unparse(node.value))
                    if isinstance(node.value, ast.Name):
                        original = aliases.get(node.value.id, node.value.id)
                        if original in READS:
                            aliases[target.id] = original
            elif isinstance(node, ast.FunctionDef):
                shadowed.add(node.name)
                args = node.args.posonlyargs + node.args.args
                defaults = [None] * (len(args) - len(node.args.defaults)) + node.args.defaults
                for arg, default in zip(args + node.args.kwonlyargs, defaults + node.args.kw_defaults):
                    remember(arg.arg, default.value if isinstance(default, ast.Constant) else None)

        for call in (n for n in ast.walk(tree) if isinstance(n, ast.Call)):
            fn = call.func
            name = aliases.get(fn.id, fn.id) if isinstance(fn, ast.Name) else getattr(fn, "attr", "")
            if name in ("__import__", "import_module"):
                issues.append(ast.unparse(call))
                continue
            if name not in READS:
                continue
            # Another object's .use() or .open() is not permission to send a sibling or file.
            if isinstance(fn, ast.Attribute) and name not in ("read_text", "read_bytes"):
                if not isinstance(fn.value, ast.Name) or fn.value.id not in nurb_names:
                    issues.append(ast.unparse(fn))
                    continue
            if isinstance(fn, ast.Name) and fn.id in shadowed:
                issues.append(fn.id)
                continue
            index = int(name == "add_artwork")
            arg = call.args[index] if len(call.args) > index else next(
                (k.value for k in call.keywords if k.arg in ("name", "path", "file_name", "file")), None)
            if name in ("read_text", "read_bytes") and isinstance(fn, ast.Attribute):
                arg = fn.value
                resolved = _read_path(arg, path)
                if resolved is not None:
                    asset(resolved.as_posix())
                else:
                    issues.append(ast.unparse(call))
                continue
            value = arg.value if isinstance(arg, ast.Constant) else None
            if not isinstance(value, str):
                unsaid.append((name, _pattern(arg, given), (ast.unparse(call), constants.get(arg.id) if isinstance(arg, ast.Name) else None)))
            elif name in ("use", "cut_from"):
                if not include("parts/" + value.replace("-", "_") + ".py"):
                    issues.append(value)
            elif name in ("measured", "fit_steps"):
                reads.add(value)
            elif name == "scanned":
                asset(f"objects/{value}.stl")
            elif name in ("artwork", "add_artwork"):
                svg = f"artwork/{value}.svg"
                asset(svg if svg in files else f"artwork/{value}.png")
            else:
                asset(value)
    for name, looks, (call, usual) in unsaid:
        if not fitting(name, looks) and not (name in ("measured", "fit_steps") and asked):
            issues.append(usual or call)
    missing = reads - sizes
    return modules, parts, list(assets.values()), reads, issues + sorted(missing)
