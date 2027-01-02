"""A project's shared files, read the way a person tunes them.

A setting is an UPPER_CASE name bound once, at the top of a shared file, to a plain
number: `CLEARANCE = 0.2  # slide fit, depth`. That is how Notch's system.py was
already written, so the convention costs an agent nothing to follow and needs no
declaration beside it. A name bound to an expression (`CHANNEL_WIDTH = POCKET_WIDTH +
2 * SIDE_CLEARANCE`) is derived, so it is not a setting: moving it would only fight the
numbers it comes from. A leading underscore keeps a number private, the way Python
already reads it: `_EPS = 1e-4` is the file's business, not a slider. A piece is a
public function the parts call.
"""

import ast
import functools
import math
import re

SETTING = re.compile(r"^[A-Z][A-Z0-9_]*$")


def _number(node):
    """The plain number a node spells, or None."""
    if isinstance(node, ast.Constant) and type(node.value) in (int, float):
        return node.value
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub):
        inner = _number(node.operand)
        return None if inner is None else -inner
    return None


def _bindings(tree):
    """Top-level single-name assignments by name, counting rebinds."""
    found = {}
    for node in tree.body:
        if isinstance(node, (ast.Assign, ast.AnnAssign)):
            targets = node.targets if isinstance(node, ast.Assign) else [node.target]
            for target in targets:
                if isinstance(target, ast.Name):
                    found.setdefault(target.id, []).append(node)
    return found


def settings(source):
    """[{name, value, kind, note}] for every setting in one shared file's source."""
    return [dict(item) for item in _settings(source)]


@functools.lru_cache(maxsize=1024)
def _settings(source):
    try:
        tree = ast.parse(source or "")
    except SyntaxError:
        return ()
    lines = (source or "").splitlines()
    out = []
    for name, nodes in _bindings(tree).items():
        # Bound twice means the file decides between them; not a knob to turn.
        if len(nodes) != 1 or not SETTING.match(name) or nodes[0].value is None:
            continue
        node = nodes[0]
        if isinstance(node, ast.Assign) and len(node.targets) != 1:
            continue
        value = _number(node.value)
        if value is None:
            continue
        tail = lines[node.end_lineno - 1][node.value.end_col_offset :]
        note = tail.split("#", 1)[1].strip() if "#" in tail else ""
        out.append({"name": name, "value": value, "kind": "int" if isinstance(value, int) else "float", "note": note})
    return tuple(out)


def panel_settings(source):
    """Only captioned controls belong in the panel. Older files can expose kernel constants."""
    return [s for s in settings(source) if s["note"]
            and s["name"] not in {"EPS", "EPSILON", "OVERSHOOT"}]


def set_setting(source, name, value):
    """The source with one setting's number replaced, or ValueError saying why not."""
    tree = ast.parse(source)
    nodes = _bindings(tree).get(name, [])
    if name not in {item["name"] for item in settings(source)}:
        raise ValueError(f"{name} is not a setting in this file")
    old = _number(nodes[0].value)
    if not isinstance(value, (int, float)) or isinstance(value, bool) or not math.isfinite(value):
        raise ValueError(f"{name} needs a number")
    if isinstance(old, int):
        if float(value) != int(value):
            raise ValueError(f"{name} counts whole things, so it takes a whole number")
        text = str(int(value))
    else:
        text = repr(float(value))
    node = nodes[0].value
    lines = source.splitlines(keepends=True)
    if node.lineno != node.end_lineno:
        raise ValueError(f"{name} spans lines; change it in the source")
    line = lines[node.lineno - 1]
    lines[node.lineno - 1] = line[: node.col_offset] + text + line[node.end_col_offset :]
    return "".join(lines)


@functools.lru_cache(maxsize=1024)
def _brought(source, modules):
    """What the names in one file mean: ({name here: (shared file, its name)}, {name here: shared file})."""
    names, files = {}, {}
    for node in ast.walk(_tree(source)):
        if isinstance(node, ast.ImportFrom) and node.module in modules and not node.level:
            for alias in node.names:
                if alias.name != "*":
                    names[alias.asname or alias.name] = (node.module, alias.name)
                    continue
                own = _tree(dict(modules.items)[node.module]).body
                for name in (n for row in own for n in _makes(row) if not n.startswith("_")):
                    names[name] = (node.module, name)
        elif isinstance(node, ast.Import):
            files |= {alias.asname or alias.name: alias.name for alias in node.names if alias.name in modules}
    return names, files


class Modules:
    """A project's shared files by name, in a shape that can be remembered by."""

    def __init__(self, sources):
        self.items = tuple(sorted((name, source or "") for name, source in sources.items()))
        self.names = frozenset(name for name, _ in self.items)

    def __contains__(self, name):
        return name in self.names

    def __hash__(self):
        return hash(self.items)

    def __eq__(self, other):
        return self.items == other.items


def imported(source):
    """The files a source imports, by name."""
    out = []
    for node in ast.walk(_tree(source)):
        if isinstance(node, ast.ImportFrom) and node.module and not node.level:
            out.append(node.module)
        elif isinstance(node, ast.Import):
            out += [alias.name for alias in node.names]
    return out


def _tree(source):
    try:
        return ast.parse(source or "")
    except SyntaxError:
        return ast.Module(body=[], type_ignores=[])


def _makes(node):
    """The names one line at the top of a file gives something to."""
    if isinstance(node, (ast.FunctionDef, ast.ClassDef)):
        return [node.name]
    return [n.id for n in ast.walk(node) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)]


def _reads(node, names, files, here=None):
    """What a piece of code uses from shared files, as {(file, name)}. `here` is the shared file it is in itself."""
    out = set()
    for n in ast.walk(node):
        if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Load):
            out.add(names.get(n.id) or (here, n.id))
        elif isinstance(n, ast.Attribute) and isinstance(n.value, ast.Name) and n.value.id in files:
            out.add((files[n.value.id], n.attr))
    return out


@functools.lru_cache(maxsize=1024)
def linked(source, modules):
    """{size of the part: {"file", "name", "plain"}} for each default that comes from one shared setting. `plain` is a
    default that is that setting and nothing else, so typing the size can only mean the setting. Kept, so not to be changed."""
    from . import edit

    names, files = _brought(source, modules)
    known = {(file, s["name"]) for file, text in modules.items for s in settings(text)}
    try:
        defaults = edit._defaults(edit._part_function(_tree(source), "it"))
    except (edit.EditError, ValueError):
        return {}
    out = {}
    for param, node in defaults.items():
        used = _reads(node, names, files) & known
        if len(used) == 1:
            [(file, name)] = used
            out[param] = {"file": file, "name": name, "plain": isinstance(node, (ast.Name, ast.Attribute))}
    return out


@functools.lru_cache(maxsize=1024)
def _carried(modules, file, name):
    """That setting, and everything in the shared files that is worked out from it."""
    rows = []
    for module, text in modules.items:
        names, files = _brought(text, modules)
        rows += [(set((module, n) for n in _makes(node)), _reads(node, names, files, module)) for node in _tree(text).body]
    touched, more = {(file, name)}, True
    while more:
        more = False
        for made, read in rows:
            if read & touched and not made <= touched:
                touched |= made
                more = True
    return touched


@functools.lru_cache(maxsize=16)
def _readers(parts, modules):
    """[(part, what it uses from shared files, whether it places others)], read once for a project as it is now. A page
    asks about every setting for every part, and reading them all again each time took minutes at 275 parts."""
    return [(part, _read_by(source, modules), bool(placed(source))) for part, source in parts]


@functools.lru_cache(maxsize=1024)
def _read_by(source, modules):
    """What one design uses from shared files. Kept by itself, so a changed design is the only one that is read again."""
    return _reads(_tree(source), *_brought(source, modules))


def changed_by(parts, modules, file, name):
    """Which of `parts`, {name: source}, are drawn with that setting, in their order. One that only places others counts
    when nothing else does: a drawer of four trays is four trays."""
    return _drawn_with(_readers(tuple(parts.items()), modules), modules, file, name)


def _drawn_with(readers, modules, file, name):
    touched = _carried(modules, file, name)
    using = [(part, places) for part, reads, places in readers if not reads.isdisjoint(touched)]
    return [part for part, places in using if not places] or [part for part, _ in using]


class Changes(dict):
    """`changed_by` as {(file, setting): parts}, each worked out when it is asked for the first time."""

    def __init__(self, readers, modules):
        self.readers, self.modules = readers, modules

    def __missing__(self, key):
        self[key] = _drawn_with(self.readers, self.modules, *key)
        return self[key]


def changes(parts, modules):
    """`Changes`, kept for a project as it is now, because its page asks about every setting for each of its parts. What it
    answers is not to be changed."""
    return _changes(tuple(parts.items()), modules)


@functools.lru_cache(maxsize=16)
def _changes(parts, modules):
    return Changes(_readers(parts, modules), modules)


def pieces(source):
    """The public functions a shared file offers its parts, in file order."""
    try:
        tree = ast.parse(source or "")
    except SyntaxError:
        return []
    return [node.name for node in tree.body if isinstance(node, ast.FunctionDef) and not node.name.startswith("_")]


def uses(source, module, piece):
    """Whether a part's source calls on `piece` from `module`: imported by name, by
    star, or reached as `module.piece`."""
    try:
        tree = ast.parse(source or "")
    except SyntaxError:
        return False
    for node in ast.walk(tree):
        if isinstance(node, ast.ImportFrom) and node.module == module and not node.level:
            if any(alias.name in (piece, "*") for alias in node.names):
                return True
        if isinstance(node, ast.Attribute) and node.attr == piece:
            if isinstance(node.value, ast.Name) and node.value.id == module:
                return True
    return False


def placed(source):
    """The sibling parts an assembly places with `use("name")`, in source order. Read
    from the source rather than a build, so the library knows the grouping before
    anything has built, and a part that places nothing is simply a part."""
    return _called(source, "use")


def cut(source):
    """The sibling parts a fit test cuts from with `cut_from("name", ...)`. Kept apart
    from `placed`, because a fit test is a slice of its part and not an assembly that
    owns it: the library keeps showing the part."""
    return _called(source, "cut_from")


@functools.lru_cache(maxsize=4096)
def _called(source, function, *, include_dynamic=False):
    try:
        tree = ast.parse(source or "")
    except SyntaxError:
        return ()
    names, modules = {function}, {"nurb"}
    for node in ast.walk(tree):
        if isinstance(node, ast.ImportFrom) and node.module == "nurb":
            names.update(a.asname for a in node.names if a.name == function and a.asname)
        elif isinstance(node, ast.Import):
            modules.update(a.asname for a in node.names if a.name == "nurb" and a.asname)
    out = []
    for node in ast.walk(tree):
        if not isinstance(node, ast.Call):
            continue
        fn = node.func
        direct = isinstance(fn, ast.Name) and fn.id in names
        qualified = (isinstance(fn, ast.Attribute) and fn.attr == function
                     and isinstance(fn.value, ast.Name) and fn.value.id in modules)
        if not direct and not qualified:
            continue
        arg = node.args[0] if node.args else next((k.value for k in node.keywords if k.arg == "name"), None)
        if isinstance(arg, ast.Constant) and isinstance(arg.value, str):
            name = arg.value.replace("-", "_")
            if name not in out:
                out.append(name)
        elif include_dynamic:
            return (None,)
    return tuple(out)  # cached, so it must not be mutable


def dependencies(source, parts):
    """A computed sibling name can select any part. Check it without guessing ownership."""
    for function in ("use", "cut_from"):
        for name in _called(source, function, include_dynamic=True):
            if name is None:
                yield from parts.values()
                return
            if name in parts:
                yield parts[name]


def owners(part_sources):
    """Each part an assembly places, mapped to the outermost assembly it ends up in.
    Those parts are ingredients: the assembly is the thing being made, so the library
    shows it and keeps them inside it. A part two assemblies place goes with the first."""
    direct = {}
    for name, source in part_sources.items():
        for used in placed(source):
            if used in part_sources and used != name:
                direct.setdefault(used, name)
    top = {}
    for name in direct:
        seen, at = {name}, direct[name]
        while at in direct:
            if at in seen:
                break  # a use() loop, which cannot build: leave its parts showing
            seen.add(at)
            at = direct[at]
        else:
            top[name] = at
    return top


def owners_of(rows):
    """`owners` of a project's rows. The oldest assembly keeps the parts it places when a newer one places them too,
    because the conversation about them is filed with them and may not move while somebody is in it."""
    rows = sorted((r for r in rows if r["kind"] == "part" and not r["archived"]), key=lambda r: r["created_at"])
    return owners({r["name"]: r["source"] for r in rows})


def repeats(part_sources, limit=5):
    """What sibling parts say twice, from their sources: [{parts, statements, sites}],
    longest first, where sites are (part, first line, last line) and `source` is the
    first site's text. Mechanical noticing only; naming and lifting stay a judgement."""
    import pathlib
    import tempfile

    from . import extract

    with tempfile.TemporaryDirectory() as folder:
        paths = {}
        for name, source in part_sources.items():
            path = pathlib.Path(folder) / f"{name}.py"
            path.write_text(source or "", encoding="utf-8", newline="\n")
            paths[path] = name
        try:
            runs = extract.duplication(list(paths))
        except SyntaxError:
            return []
        out = []
        for run in runs[:limit]:
            path, start, end, _ = run["sites"][0]
            out.append(
                {
                    "parts": sorted({paths[site[0]] for site in run["sites"]}),
                    "statements": run["statements"],
                    "sites": [(paths[site[0]], site[1], site[2]) for site in run["sites"]],
                    "source": extract.source(path, start, end),
                }
            )
        return out


# Ways a file can be read whose name the source does not spell out.
_UNSAID = re.compile(r"importlib|__import__|\bexec\(|\beval\(|glob\(|iterdir\(|listdir\(|['\"/]parts['\"/]")


@functools.lru_cache(maxsize=1024)
def _mentions(source, names, table):
    """The parts, of `names`, this source can read, or None when it does not say which. `table` is whether the code of the
    project uses `SYSTEM`, which otherwise only nurb reads, as text."""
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


def unread(name, parts, shared):
    """The parts, of `parts` as {name: code}, whose files building `name` cannot read. `shared` is {path in the project: code}
    of all other files, which are followed from where they are named: a script beside the parts is no part's. A name counts
    wherever it turns up in the code, in a text too, so what is left out is never something the build asks for."""
    table = sum(len(re.findall(r"\bSYSTEM\b", one)) for one in (*parts.values(), *shared.values())) > 1
    called = {}  # a file goes by its own name and those of the folders it is in
    for path in shared:
        for word in re.findall(r"\w+", path.removesuffix(".py").replace("-", "_")):
            called.setdefault(word, []).append(path)
    names = frozenset((*parts, *called))
    todo, read = [parts[name]], {("part", name)}
    while todo:
        found = _mentions(todo.pop(), names, table)
        if found is None:
            return frozenset()
        for word in found:
            for one in ([("part", word)] if word in parts else []) + [("file", path) for path in called.get(word, ())]:
                if one not in read:
                    read.add(one)
                    todo.append(parts[word] if one[0] == "part" else shared[one[1]])
    return frozenset(parts) - {which for kind, which in read if kind == "part"}
