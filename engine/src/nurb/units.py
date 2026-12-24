"""Which unit a size in a design's source is in, read from how the source uses it and never by building.

A size is in inches when every use of it is turned into mm with 25.4, and in mm when nothing it reaches is and it is
a length beside others. Anything in between is not said: the page then shows the number as it always did.
"""

import ast
import functools
import re

from . import edit

INCH = 25.4
# What a person would call a length, by the last word of its name.
LENGTH = re.compile(r"(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$")
# Their arguments are lengths, all of them.
SHAPES = {"Box", "Pos", "Cylinder", "Sphere", "Rectangle", "Circle", "RectangleRounded"}
# Numbers that turn something else than mm into mm, and build123d's names for them.
FACTORS = {10, 1000, 2.54, 0.0254, 12, 304.8, 0.3048}
UNITS = {"FT", "YD", "CM", "M", "THOU", "INCH", "INCHES"}
NOT_MM = re.compile(r"_(in|inch|inches|ft|cm|m)$")
# These hand on what they are given, and these only look at it.
SAME = {"min", "max", "abs", "float", "round"}
LOOKS = {"reject", "print", "str", "len", "int", "range", "isinstance"}


def design(stats, materials_said):
    """"in" when Make says the sizes of a design with nothing to print in inches, else None. `materials_said` gives
    what the person wrote, which only a cutting machine's pieces ask for."""
    from . import cutter, making, ordered, owned

    if not making.nothing_printed(stats):
        return None
    rows, have = stats["making"]["rows"], owned.read()
    if any(row["how"] == "cutter" for row in rows):
        have = cutter.writing(have, materials_said())
    return "in" if ordered.unit_of(stats.get("_order") or [], [row["material"] for row in rows if row.get("material")], have) == "in" else None


def shown(source, stats, unit):
    """{parameter: {"unit", "mm"}} for the sizes the page says in another unit than their number is in, or names wrongly
    without this: what to say it in, and how many mm one of its numbers is. Only for a design with nothing to print."""
    from . import making

    if not source or not making.nothing_printed(stats):
        return {}
    return {name: {"unit": unit or "mm", "mm": mm} for name, mm in written(source).items() if unit or mm != 1.0}


@functools.lru_cache(maxsize=512)
def written(source):
    """{parameter: how many mm one of its numbers is}, 25.4 or 1.0, for the ones the source settles."""
    try:
        tree = ast.parse(source)
        return _Reader(tree, edit._part_function(tree, "it")).units()
    except (edit.EditError, SyntaxError, ValueError, RecursionError):
        return {}


class _Reader:
    def __init__(self, tree, fn):
        self.fn, self.up = fn, {}
        self.nodes = list(ast.walk(tree))
        for node in self.nodes:
            for child in ast.iter_child_nodes(node):
                self.up[child] = node
        self.sizes = {name for name, node in edit._defaults(fn).items() if edit._number(node) is not None}
        self.counts = {name for name in self.sizes if type(edit._number(edit._defaults(fn)[name])) is int}
        self.defs = {n.name: n for n in self.nodes if isinstance(n, ast.FunctionDef)}
        # Every place a name gets a value, with what it gets: None where that is not one plain value.
        self.sets = {}
        for node in self.nodes:
            if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Store):
                self.sets.setdefault(node.id, []).append(self._given(node))
            elif isinstance(node, ast.arg):
                self.sets.setdefault(node.arg, []).append(None)
        self.inches = {name for name, given in self.sets.items() if len(given) == 1 and isinstance(given[0], ast.Constant) and given[0].value == INCH}
        self.inches |= {"IN"} - set(self.sets)  # build123d's own

    def _given(self, target):
        up = self.up[target]
        if isinstance(up, (ast.Assign, ast.AnnAssign, ast.NamedExpr)):
            return up.value
        # t, w = ply * IN, width * IN
        if isinstance(up, ast.Tuple) and isinstance(self.up[up], ast.Assign) and isinstance(self.up[up].value, ast.Tuple) and len(up.elts) == len(self.up[up].value.elts):
            return self.up[up].value.elts[up.elts.index(target)]
        return None

    def _inch(self, node):
        return isinstance(node, ast.Constant) and node.value == INCH or isinstance(node, ast.Name) and node.id in self.inches

    def _plain(self, node):
        """A number with no unit: a constant, a count, or something made of those."""
        if isinstance(node, ast.BinOp):
            return self._plain(node.left) and self._plain(node.right)
        if isinstance(node, ast.UnaryOp):
            return self._plain(node.operand)
        if isinstance(node, ast.Name):
            return node.id in self.counts and len(self.sets.get(node.id, ())) == 1
        return isinstance(node, ast.Constant) and type(node.value) in (int, float) and node.value != INCH

    def units(self):
        out = {}
        lengths, doubtful = self._lengths(), None
        for name in self.sizes:
            inside = [n for n in ast.walk(self.fn) if isinstance(n, ast.Name) and n.id == name and isinstance(n.ctx, ast.Store) or isinstance(n, ast.arg) and n.arg == name]
            if len(inside) != 1:  # it is given another value on the way
                continue
            uses = self._uses(name, set(), self.fn)
            if uses == {"in"}:
                out[name] = INCH
            elif name in lengths and "in" not in uses and not NOT_MM.search(name) and name not in self.counts:
                doubtful = self._doubtful() if doubtful is None else doubtful
                if name not in doubtful:
                    out[name] = 1.0
        return out

    # ---- inches: every use, one by one ----

    def _uses(self, name, seen, within):
        """What every use of a name comes to: "in" where it is turned into mm, "?" where it is used as it is."""
        if name in seen:
            return set()
        seen = seen | {name}
        out = set()
        for node in ast.walk(within):
            if isinstance(node, ast.Name) and node.id == name and isinstance(node.ctx, ast.Load):
                out |= self._use(node, seen)
        return out

    def _use(self, node, seen):
        up = self.up[node]
        if isinstance(up, (ast.Compare, ast.FormattedValue)):
            return set()
        if isinstance(up, ast.UnaryOp):
            return self._use(up, seen)
        if isinstance(up, ast.BinOp):
            other = up.right if node is up.left else up.left
            if isinstance(up.op, ast.Mult) and self._inch(other):
                return {"in"}
            if isinstance(up.op, (ast.Add, ast.Sub)) or isinstance(up.op, ast.Mult) and self._plain(other) or isinstance(up.op, ast.Div) and node is up.left and self._plain(other):
                return self._use(up, seen)
            return {"?"}
        if isinstance(up, ast.Call) and node in up.args and isinstance(up.func, ast.Name):
            called = up.func.id
            if called in self.defs and called != self.fn.name and not self.defs[called].args.vararg:
                args = self.defs[called].args.posonlyargs + self.defs[called].args.args
                at = up.args.index(node)
                return self._uses(args[at].arg, seen, self.defs[called]) if at < len(args) else {"?"}
            return self._use(up, seen) if called in SAME else set() if called in LOOKS else {"?"}
        # Kept under another name, which is followed when it has that one value.
        for name, given in self.sets.items():
            if len(given) == 1 and given[0] is node:
                return self._uses(name, seen, self._scope(node))
        return {"?"}

    def _scope(self, node):
        """The function a line is in, the outermost, or the whole file."""
        out = node
        while (up := self.up.get(node)) is not None:
            node = up
            if isinstance(node, (ast.FunctionDef, ast.Module)):
                out = node if isinstance(node, ast.FunctionDef) else out if isinstance(out, ast.FunctionDef) else node
        return out

    # ---- mm: nothing it reaches is ever turned into mm ----

    def _lengths(self):
        """The sizes that are lengths: by name, or because they are added to one or stand where one goes."""
        groups = [{name} for name in self.sizes if LENGTH.search(name)]
        known = set().union(*groups) if groups else set()
        links = []
        for node in self.nodes:
            if isinstance(node, ast.BinOp) and isinstance(node.op, (ast.Add, ast.Sub)):
                links.append({name for side in (node.left, node.right) for name in self._terms(side)})
            elif isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in SHAPES:
                known |= {name for arg in node.args for name in self._terms(arg)}
        links += [{name, *self._terms(given[0])} for name, given in self.sets.items() if len(given) == 1 and given[0] is not None]
        grew = True
        while grew:
            grew = False
            for link in links:
                if link & known and not link <= known:
                    known |= link
                    grew = True
        return known

    def _terms(self, node):
        """The names an expression adds up, each times a plain number at most."""
        if isinstance(node, ast.Name):
            return [node.id]
        if isinstance(node, ast.UnaryOp):
            return self._terms(node.operand)
        if isinstance(node, ast.BinOp):
            if isinstance(node.op, (ast.Add, ast.Sub)):
                return self._terms(node.left) + self._terms(node.right)
            if isinstance(node.op, (ast.Mult, ast.Div)) and self._plain(node.right):
                return self._terms(node.left)
            if isinstance(node.op, ast.Mult) and self._plain(node.left):
                return self._terms(node.right)
        return []

    def _doubtful(self):
        """Every name whose value may end up beside a 25.4, or in a file this one can't see into."""
        names = lambda node: {n.id for n in ast.walk(node) if isinstance(n, ast.Name)}  # noqa: E731
        outside = {(a.asname or a.name).split(".")[0] for n in self.nodes if isinstance(n, (ast.Import, ast.ImportFrom))
                   for a in n.names if (n.module if isinstance(n, ast.ImportFrom) else a.name) not in ("nurb", "build123d", "math", "typing", "__future__")}
        # Anything made from an inch may still be one: FOOT = 12 * IN.
        inches = self.inches | UNITS - set(self.sets)
        for _ in self.sets:
            more = {name for name, given in self.sets.items() for value in given if value is not None and self._scaled(value) and names(value) <= inches | {name}}
            if more <= inches:
                break
            inches |= more
        beside = set()
        for node in self.nodes:
            if isinstance(node, ast.BinOp) and isinstance(node.op, (ast.Mult, ast.Div)):
                for one, other in ((node.left, node.right), (node.right, node.left)):
                    if self._inch(one) or isinstance(one, ast.Name) and one.id in inches or isinstance(one, ast.Constant) and one.value in FACTORS and isinstance(node.op, ast.Mult):
                        beside |= names(other)
            elif isinstance(node, ast.Call) and (names(node.func) & outside or getattr(node.func, "id", None) not in SHAPES and any(self._inch(n) for arg in node.args for n in (arg.elts if isinstance(arg, (ast.List, ast.Tuple)) else [arg]))):
                beside |= names(node)
        # What each function, method, class and lambda of the file takes.
        takes = lambda args: {a.arg for a in [*args.posonlyargs, *args.args, *args.kwonlyargs, args.vararg, args.kwarg] if a}  # noqa: E731
        callables = {}
        for node in self.nodes:
            if isinstance(node, ast.FunctionDef):
                callables.setdefault(node.name, set()).update(takes(node.args))
            elif isinstance(node, ast.ClassDef):
                callables.setdefault(node.name, set()).update(*(takes(n.args) for n in ast.walk(node) if isinstance(n, ast.FunctionDef)))
            elif isinstance(node, ast.Assign) and isinstance(node.value, ast.Lambda):
                for name in set().union(*map(names, node.targets)):
                    callables.setdefault(name, set()).update(takes(node.value.args))
        # Back from there to whatever fed it.
        feeds = []
        for node in self.nodes:
            if isinstance(node, (ast.Assign, ast.AugAssign, ast.AnnAssign, ast.NamedExpr)) and node.value is not None:
                feeds.append((names(node.target) if hasattr(node, "target") else set().union(*map(names, node.targets)), names(node.value)))
            elif isinstance(node, (ast.For, ast.comprehension)):
                feeds.append((names(node.target), names(node.iter)))
            elif isinstance(node, ast.Call):
                # Called here, or handed on to be, like map(inch, sizes).
                for name in names(node) | {getattr(node.func, "attr", None)}:
                    if name in callables:
                        feeds.append((callables[name], names(node)))
        grew = True
        while grew:
            grew = False
            for into, source in feeds:
                if into & beside and not source <= beside:
                    beside |= source
                    grew = True
        return beside

    def _scaled(self, node):
        return any(self._inch(n) for n in ast.walk(node)) or isinstance(node, ast.BinOp)
