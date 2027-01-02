"""Which unit a size in a design's source is in, read from how the source uses it and never by building.

A unit is said only when it is proved: the size is followed, step by step, into a shape whose measure is in mm. Where
it gets there as it is, it is in mm. Where it was multiplied by 25.4 once on every way, it is in inches. A way that
can't be followed proves nothing, and then the page shows the number as it always did.
"""

import ast
import functools
import math
import re

from . import db, edit, inches, owned

INCH = inches.INCH
# How many of the first arguments of each are lengths in mm, and where they start.
SHAPES = {"Box": (0, 3), "Pos": (0, 3), "Cylinder": (0, 2), "Cone": (0, 3), "Sphere": (0, 1), "Rectangle": (0, 2),
          "RectangleRounded": (0, 3), "Circle": (0, 1), "extrude": (1, 2), "chamfer": (1, 2), "fillet": (1, 2)}
NAMED = {"length", "width", "height", "radius", "bottom_radius", "top_radius", "amount"}
POINTS = {"Polygon", "Polyline"}
# These hand on what they are given, and these only look at it.
SAME = {"min", "max", "abs", "float"}
LOOKS = {"reject", "print", "str", "int"}
# A diameter goes in halved.
ROUND = {"Cylinder", "Circle", "Sphere"}
# Any other file can hold a Box of its own, or turn a whole shape into mm.
KNOWN = {"nurb", "build123d", "math", "typing", "__future__", "functools", "itertools", "dataclasses", "numpy"}
RESIZES = re.compile(r"scale|transform_(geometry|shape)", re.I)
LENGTH = edit.LENGTH
# A number that isn't a length, by its name. The page decides the same way (`isLength` in paramsState.ts).
_MEASURED = re.compile(r"(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$")
_LONG = re.compile(r"(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset|mm)$")
_OTHER = re.compile(r"(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation|ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)")
MOST = 40  # ways one name can go, before it is too tangled to say anything


def is_size(row):
    """Whether a value of the design is a size in mm or inches, which a person types themselves. A count, an angle, a word
    or a color is asked for in the chat."""
    kind, default, name = row.get("kind"), row.get("default"), row["name"].rpartition(".")[2].lower()
    if kind not in ("int", "float") or isinstance(default, bool) or not isinstance(default, (int, float)):
        return False
    return (kind == "float" or bool(_MEASURED.search(name))) and (bool(_LONG.search(name)) or not _OTHER.search(name))


def having(conn, project_id, owns=None):
    """What the person has, in the unit this project is in, for whatever lays out or says the pieces of a design. `owns` is
    `owned.read()`, from a caller that asks for many projects."""
    return inches.having(owns or owned.read(), db.said_in(conn, project_id))


def of_part(conn, part_id):
    """The same for the project a part is in."""
    return having(conn, conn.execute("SELECT project_id FROM parts WHERE id = ?", (part_id,)).fetchone()["project_id"])


def project(conn, project_id):
    """The unit nurb says a project's own sentences in, "in" or None for mm."""
    return "in" if having(conn, project_id).get("units") == "in" else None


def design(stats, have):
    """"in" when the sizes of a design read in inches, else None: when the person writes in them, or when Make says its pieces
    that aren't printed so. `have` is from `having`."""
    from . import making, ordered

    if have.get("units"):
        return "in" if have["units"] == "in" else None
    rows = ((stats or {}).get("making") or {}).get("rows", ())
    if not making.nothing_printed(stats) and all(row["how"] == "bought" for row in rows):
        return None
    return "in" if ordered.unit_of(stats.get("_order") or [], [row["material"] for row in rows if row.get("material")], have) == "in" else None


def shown(source, unit):
    """{parameter: {"unit", "mm"}} for the sizes the page says in another unit than their number is in, or names wrongly
    without this: what to say it in, and how many mm one of its numbers is."""
    if not source:
        return {}
    # Whole inches can't take a size in mm, so they are always said as what they are.
    return {name: {"unit": unit or ("in" if type(edit._sizes(source)[name]) is int else "mm"), "mm": mm} for name, mm in written(source).items() if mm != 1.0 or unit and type(edit._sizes(source)[name]) is float}


def moved(said, params, source):
    """"Width 80 to 101.6" in inches: what History says of sizes that moved, whose numbers are as the source has them."""
    factor = written(source or "")
    for row in params:
        if is_size(row):
            name = re.escape(row["name"].replace("_", " "))
            said = re.sub(rf"\b({name}) (-?[\d.]+) to (-?[\d.]+)(?=$|, | and \d+ more)", lambda found, mm=factor.get(row["name"], 1.0): f"{found[1]} {inches.number(float(found[2]) * mm)} to {inches.number(float(found[3]) * mm)} in", said, flags=re.I)
    return said


@functools.lru_cache(maxsize=512)
def written(source):
    """{parameter: how many mm one of its numbers is}, 25.4 or 1.0, for the ones the source proves."""
    try:
        tree = ast.parse(source)
        return _Reader(tree, edit._part_function(tree, "it")).units()
    except (edit.EditError, SyntaxError, ValueError, RecursionError):
        return {}


class _Reader:
    def __init__(self, tree, fn):
        self.fn, self.up, self.known = fn, {}, {}
        nodes = list(ast.walk(tree))
        for node in nodes:
            for child in ast.iter_child_nodes(node):
                self.up[child] = node
        self.sizes = {name: value for name, node in edit._defaults(fn).items() if (value := edit._number(node)) is not None}
        self.scaled = len(fn.decorator_list) != 1 or any(
            isinstance(n, (ast.Name, ast.alias, ast.Attribute)) and RESIZES.search(str(getattr(n, "id", getattr(n, "attr", getattr(n, "name", "")))))
            or isinstance(n, ast.ImportFrom) and (n.level or (n.module or "").split(".")[0] not in KNOWN)
            or isinstance(n, ast.Import) and any(a.name.split(".")[0] not in KNOWN for a in n.names) for n in nodes)
        defs = [n for n in nodes if isinstance(n, (ast.FunctionDef, ast.ClassDef))]
        self.defs = {n.name: n for n in defs if isinstance(n, ast.FunctionDef) and isinstance(self.up[n], ast.Module) and not n.decorator_list and [d.name for d in defs].count(n.name) == 1}
        self.taken = {n.name for n in defs} | {n.asname for n in nodes if isinstance(n, ast.alias) and n.asname}
        # Every value a name gets, by the function it is in: None where that is not one plain value.
        self.sets, self.loads = {}, {}
        for node in nodes:
            if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Load):
                self.loads.setdefault((self._scope(node), node.id), []).append(node)
            elif isinstance(node, ast.Name) and not isinstance(node.ctx, ast.Load):
                self.sets.setdefault((self._scope(node), node.id), []).append(self._given(node))
            elif isinstance(node, ast.arg):
                self.sets.setdefault((self._scope(node), node.arg), []).append(None)
            elif isinstance(node, (ast.Global, ast.Nonlocal)):
                self.scaled = True
        self.names = {given[0]: key for key, given in self.sets.items() if len(given) == 1 and given[0] is not None and key[0] is not None}

    def _scope(self, node):
        """The outermost function a line is in, or None for the file itself."""
        found = None
        while (node := self.up.get(node)) is not None:
            if isinstance(node, (ast.FunctionDef, ast.ClassDef)):
                found = node
        return found

    def _given(self, target):
        up = self.up[target]
        if isinstance(up, (ast.Assign, ast.AnnAssign)):
            return up.value
        # t, w = ply * IN, width * IN
        pair = self.up.get(up)
        if isinstance(up, ast.Tuple) and isinstance(pair, ast.Assign) and isinstance(pair.value, ast.Tuple) and len(up.elts) == len(pair.value.elts) and not any(isinstance(e, ast.Starred) for e in (*up.elts, *pair.value.elts)):
            return pair.value.elts[up.elts.index(target)]
        return None

    def _one(self, node):
        """The only value the name in this place has, or None."""
        for scope in dict.fromkeys((self._scope(node), None)):
            if given := self.sets.get((scope, node.id)):
                return given[0] if len(given) == 1 else None
        return None

    def _set(self, node):
        return any((scope, node.id) in self.sets for scope in (self._scope(node), None))

    def _inch(self, node):
        if isinstance(node, ast.Name):  # nurb and build123d both have an IN
            return node.id == "IN" if not self._set(node) else (value := self._one(node)) is not None and not isinstance(value, ast.Name) and self._inch(value)
        return isinstance(node, ast.Constant) and node.value == INCH

    def _factor(self, node):
        """The number an expression is, no number at all for one that counts, or None for anything else. A size times a
        count may be a gap, and may as well be a slope, so that way proves nothing."""
        if isinstance(node, ast.Constant):
            return float(node.value) if type(node.value) in (int, float) and node.value != INCH else None
        if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub):
            return self._factor(node.operand)
        if isinstance(node, ast.BinOp) and isinstance(node.op, (ast.Add, ast.Sub)):  # n + 1
            return math.inf if any(isinstance(side, ast.Name) for side in (node.left, node.right)) and None not in (self._factor(node.left), self._factor(node.right)) else None
        return math.inf if isinstance(node, ast.Name) and self._counts(node) else None

    def _counts(self, node):
        """Is this the n of `for n in range(...)`?"""
        for given in (up for up in self._over(node) if isinstance(up, ast.Call)):
            return isinstance(given.func, ast.Name) and given.func.id == "range"
        return False

    def _over(self, node):
        if self.sets.get((self._scope(node), node.id)) != [None]:
            return []
        up = node
        while (up := self.up.get(up)) is not None:
            loops = [up] if isinstance(up, ast.For) else getattr(up, "generators", [])
            for loop in loops:
                if isinstance(loop.target, ast.Name) and loop.target.id == node.id:
                    return [loop.iter]
        return []

    def units(self):
        if self.scaled:  # what is made may be turned into mm at the end
            return {}
        out = {}
        for name, value in self.sizes.items():
            if self.sets.get((self.fn, name)) != [None]:  # it is given another value on the way
                continue
            ends = self._ends(name, self.fn)
            proved = {inch for kind, inch, factor in ends if kind == "mm" and abs(factor) == 1.0}
            if type(value) is int and not LENGTH.search(name):
                continue
            if proved == {True} and not any(not inch for _, inch, _ in ends):
                out[name] = INCH
            elif proved == {False} and type(value) is float and not any(inch for _, inch, _ in ends):
                out[name] = 1.0
        return out

    def _ends(self, name, scope):
        """Where a name's value goes from here: {(kind, inch, factor)}. "mm" is a measure of a shape, "back" what its
        function returns and "?" a way that can't be followed; `inch` says that it was multiplied by 25.4 on the way."""
        key = scope, name
        if key not in self.known:
            self.known[key] = {("?", False, 1.0)}  # a name that feeds itself
            out = set()
            for node in self.loads.get(key, ()):
                out |= self._way(node, False, 1.0)
            self.known[key] = out if len(out) <= MOST else {("?", False, 1.0), ("?", True, 1.0)}
        return self.known[key]

    def _way(self, node, inch, factor):
        while True:
            lost = {("?", inch, 1.0)}
            up = self.up[node]
            if isinstance(up, (ast.Compare, ast.FormattedValue)):
                return set()
            if isinstance(up, ast.BinOp):
                other = up.right if node is up.left else up.left
                if isinstance(up.op, ast.Mult) and self._inch(other):
                    if inch:
                        return lost
                    inch = True
                elif isinstance(up.op, ast.Mult) and (by := self._factor(other)):
                    factor *= by
                elif isinstance(up.op, ast.Div) and node is up.left and (by := self._factor(other)):
                    factor /= by
                elif not isinstance(up.op, (ast.Add, ast.Sub)):
                    return lost
            elif isinstance(up, (ast.Call, ast.keyword)):
                call = up if isinstance(up, ast.Call) else self.up[up]
                if not isinstance(call, ast.Call) or not isinstance(call.func, ast.Name) or node is call.func:
                    return lost
                called, at = call.func.id, call.args.index(node) if node in call.args else None
                if self._set(call.func) or any(isinstance(arg, ast.Starred) for arg in call.args):
                    return lost
                if called in self.defs:
                    args = self.defs[called].args
                    order = [a.arg for a in (*args.posonlyargs, *args.args)]
                    into = up.arg if at is None else order[at] if at < len(order) else None
                    if into not in (*order, *(a.arg for a in args.kwonlyargs)) or self.defs[called] is self.fn or self.sets.get((self.defs[called], into)) != [None]:
                        return lost
                    ends = self._after(self._ends(into, self.defs[called]), inch, factor)
                    back = [end for end in ends if end[0] == "back"]
                    return ends - set(back) | {end for _, more, by in back for end in self._way(call, more, by)}
                if called in self.taken:
                    return lost
                if called in SHAPES:
                    low, high = SHAPES[called]
                    by = 2 if called in ROUND and (at == 0 or at is None and up.arg == "radius") and abs(factor) == 0.5 else 1
                    return {("mm", inch, round(factor * by, 9))} if (low <= at < high if at is not None else up.arg in NAMED) else lost
                if called in LOOKS:
                    return set()
                if called not in SAME or at is None:
                    return lost
                node = call
                continue
            elif isinstance(up, ast.Tuple):
                call = self.up[up]
                if isinstance(call, ast.Call) and up in call.args and isinstance(call.func, ast.Name) and call.func.id in POINTS - self.taken and not self._set(call.func):
                    return {("mm", inch, round(factor, 9))}
                return self._kept(node, inch, factor) or lost
            elif isinstance(up, ast.Return) and self.up[up] in self.defs.values():
                return {("back", inch, round(factor, 9))}
            elif not isinstance(up, ast.UnaryOp):
                return self._kept(node, inch, factor) or lost
            node = up

    def _kept(self, node, inch, factor):
        """Under another name, which is followed when that is the only value it has."""
        if node not in self.names:
            return None
        scope, name = self.names[node]
        return self._after(self._ends(name, scope), inch, factor) or {("?", inch, 1.0)}

    def _after(self, ends, inch, factor):
        # Turned into mm twice, it is neither.
        return {("?", True, 1.0) if inch and more else (kind, inch or more, round(factor * by, 9)) for kind, more, by in ends}
