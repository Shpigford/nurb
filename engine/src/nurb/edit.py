"""Write parameter values back into a part's keyword defaults.

The keyword defaults are the parameters, so an exploration that ends up in the source
has to end up in the signature. This rewrites exactly the defaults it was asked to and
nothing else: the source is edited as text at the offsets the parser reports, so
comments, formatting and every other line survive untouched. Source in, source out; the
caller decides what to do with it, which in v2 is a new revision row.

Variants are written into the card, not the source; see variants.py.
"""

import ast
import dataclasses
import functools
import json
import math
import re

from .color import HEX


class EditError(Exception):
    pass


def _is_part(node):
    """@part, @assembly, their qualified names, and the call forms."""
    if isinstance(node, ast.Call):
        node = node.func
    name = node.attr if isinstance(node, ast.Attribute) else getattr(node, "id", None)
    return name in ("part", "assembly")


def _part_function(tree, what):
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and any(_is_part(d) for d in node.decorator_list):
            return node
    raise EditError(f"no @part function in {what}")


def only_values(before, after):
    """Whether two sources are one design that keeps other values."""

    def bare(source):
        tree = ast.parse(source)
        args = _part_function(tree, "it").args
        args.defaults, args.kw_defaults = [None] * len(args.defaults), [None if node is None else 0 for node in args.kw_defaults]
        return ast.dump(tree)

    try:
        return before != after and bare(before) == bare(after)
    except (EditError, SyntaxError, ValueError):
        return False


def _defaults(fn):
    """Parameter name -> the AST node of its default, for those that have one."""
    out = {}
    positional = fn.args.posonlyargs + fn.args.args
    tail = positional[len(positional) - len(fn.args.defaults) :]
    for arg, node in zip(tail, fn.args.defaults):
        out[arg.arg] = node
    for arg, node in zip(fn.args.kwonlyargs, fn.args.kw_defaults):
        if node is not None:
            out[arg.arg] = node
    return out


def _number(node):
    """The number a default is written as, or None if it is not written as one."""
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub):
        inner = _number(node.operand)
        return None if inner is None else -inner
    if isinstance(node, ast.Constant) and type(node.value) in (int, float):
        return node.value
    return None


def _literal(node):
    """A default the panel can write: a number, a switch, or text."""
    if isinstance(node, ast.Constant) and type(node.value) in (bool, str):
        return node.value
    return _number(node)


def _format(old, new, written=""):
    """Written the way it was written: an int stays an int, a float stays a float, and
    text keeps the quotes it was written with."""
    if isinstance(old, str):
        if written.startswith('"'):
            return json.dumps(str(new), ensure_ascii=False)
        return repr(str(new))
    if isinstance(old, bool):
        return str(bool(new))
    if isinstance(old, int) and float(new).is_integer():
        return str(int(new))
    # A slider lands on 0.30000000000000004, which is not a dimension anyone chose.
    text = f"{float(new):.15g}"
    return text if ("." in text or "e" in text) else text + ".0"


def _splice(source, node, text):
    """Replace the source the node covers. col_offset is a utf-8 byte offset."""
    lines = source.splitlines(keepends=True)
    head = lines[node.lineno - 1].encode()[: node.col_offset].decode()
    tail = lines[node.end_lineno - 1].encode()[node.end_col_offset :].decode()
    lines[node.lineno - 1 : node.end_lineno] = [head + text + tail]
    return "".join(lines)


@functools.lru_cache(maxsize=1024)
def _sizes(source):
    """Parameter name -> the default its signature writes, or nothing when it does not parse."""
    try:
        return {name: _literal(node) for name, node in _defaults(_part_function(ast.parse(source), "it")).items()}
    except (EditError, SyntaxError, ValueError):
        return {}


def _said(value):
    """One default as a person reads it. An edit can turn text into a number and back."""
    if isinstance(value, str):
        return f"“{value}”"
    return ("on" if value else "off") if isinstance(value, bool) else f"{value:.6g}"


def changed(before, after, most=3):
    """The defaults that moved between two sources, as a person reads them: "Wall 2.4 to 3".
    None when none did."""
    return moves(_sizes(before), _sizes(after), most)


def moves(old, new, most=3):
    """The same for two sets of values."""
    moved = []
    for name, value in new.items():
        was = old.get(name)
        if was is None or value is None or was == value:
            continue
        spoken = name.replace("_", " ")
        if isinstance(value, bool):
            moved.append(f"{spoken} {'on' if value else 'off'}")
        else:
            moved.append(f"{spoken} {_said(was)} to {_said(value)}")
    if not moved:
        return None
    said = ", ".join(moved[:most]) + (f" and {len(moved) - most} more" if len(moved) > most else "")
    return said[:1].upper() + said[1:]


def apply_to_source(source, values, *, freeze=False):
    """Write `values` into the part's keyword defaults.

    Returns (new_source, written, skipped), where `written` is the sorted names that
    changed and `skipped` is a list of (name, why). Values already equal to the source's
    default are skipped silently, so applying an untouched exploration changes nothing.
    """
    # A shared copy freezes the selected values, including expression defaults.
    # Apply keeps expressions tied to their original shared settings instead.
    fn = _part_function(ast.parse(source), "the part")
    defaults = _defaults(fn)

    edits, skipped = [], []
    for name, new in values.items():
        node = defaults.get(name)
        if node is None:
            raise EditError(f"this part has no parameter named {name}")
        old = _literal(node)
        if old is None and not freeze:
            # A default written as a name or a call is a value with a source. Replacing
            # it with a literal keeps the number and throws away the only record of
            # where the number came from, so this one is left alone and said out loud.
            # Skipped rather than refused, so one such parameter cannot block the rest.
            written = ast.get_source_segment(source, node) or "an expression"
            if isinstance(node, ast.Constant):
                # A literal has no source to change, so "change it itself" would be
                # advice about nothing. Say what it is instead.
                skipped.append((name, f"defaults to {written}, which is not a number, a switch or text."))
            else:
                skipped.append((name, f"defaults to {written}. Change {written} itself."))
            continue
        if old != new:
            text = repr(new) if freeze else _format(old, new, ast.get_source_segment(source, node) or "")
            edits.append((name, node, text))
    if not edits:
        return source, [], skipped

    out = source
    # Last edit first, so the offsets of the earlier ones are still the offsets.
    for _, node, text in sorted(edits, key=lambda e: (e[1].lineno, e[1].col_offset), reverse=True):
        out = _splice(out, node, text)

    # This rewrites someone's source, so it checks its own work before handing it back:
    # it still parses, and every default it touched reads back as the value it wrote.
    check = _defaults(_part_function(ast.parse(out), "the part"))
    for name, _, text in edits:
        if ast.get_source_segment(out, check[name]) != text:
            raise EditError(f"rewriting {name} did not come out right")
    return out, sorted(name for name, _, _ in edits), skipped


# A whole number is a count, unless its name is a length's.
LENGTH = re.compile(r"(^|_)(width|height|depth|length|thick|thickness|diameter|radius)$")
# Text on a part is a name, a label, a line or two. A paragraph is not a print.
TEXT_MAX = 200


def typed_values(params, values, part_name):
    """Values for a part's parameters, typed the way its signature declares them.

    `params` are the parameter rows a build reported. Raises ValueError with the
    sentence to show, because these come from a page or an agent, not from code.
    """
    if not isinstance(values, dict):
        raise ValueError("values must be an object of parameter names to numbers")
    rows = {p["name"]: p for p in params}
    typed = {}
    for name, value in values.items():
        kind = rows[name].get("kind") if name in rows else None
        if kind is None:
            raise ValueError(f"{part_name} has no parameter named {name}")
        if kind == "choice":
            options = rows[name].get("options") or []
            # A font can also be one installed on this computer, which the options never list.
            if rows[name].get("font") and isinstance(value, str) and 0 < len(value) <= TEXT_MAX:
                typed[name] = value
                continue
            if value not in options:
                raise ValueError(f"{name} is one of {', '.join(options)}, not {value!r}")
            typed[name] = value
            continue
        if kind == "color":
            if not isinstance(value, str) or not HEX.fullmatch(value):
                raise ValueError(f'{name} is a color like "#e8704a", not {value!r}')
            typed[name] = value
            continue
        if kind == "artwork":
            if not isinstance(value, str) or not re.fullmatch(r"[a-z][a-z0-9_]*", value):
                raise ValueError(f"{name} names a logo or drawing kept with the project, not {value!r}")
            typed[name] = value
            continue
        if kind == "layout":
            from .compartments import parse_layout

            try:
                parse_layout(value)
            except ValueError as e:
                raise ValueError(f"{name}: {e}") from None
            typed[name] = value
            continue
        if kind == "str":
            if not isinstance(value, str):
                raise ValueError(f"{name} takes text, not {value!r}")
            if len(value) > TEXT_MAX:
                raise ValueError(f"{name} is longer than {TEXT_MAX} characters")
            # A line break is a second line of text; any other control character is
            # nothing a font can draw and nothing a person meant to type.
            # A lone surrogate is valid JSON from a broken paste, and no font, file or
            # source can hold it.
            if any(ord(c) < 32 and c != "\n" or 0xD800 <= ord(c) <= 0xDFFF for c in value):
                raise ValueError(f"{name} has a character that cannot be printed")
            typed[name] = value
            continue
        if kind == "bool":
            # bool("false") is True, so a string here would build the wrong part and
            # say nothing about it.
            if not isinstance(value, bool):
                raise ValueError(f"{name} is on or off, not {value!r}")
            typed[name] = value
            continue
        if kind not in ("int", "float"):
            raise ValueError(f"{name} cannot be changed here")
        if kind == "int" and LENGTH.search(name) and not isinstance(value, bool):
            kind = "float" if isinstance(value, float) and not value.is_integer() else kind  # 80 mm, and 3-1/2 in is 88.9
        wants = "a whole number" if kind == "int" else "a number"
        try:
            number = int(value) if kind == "int" else float(value)
            # JSON carries NaN and Infinity, and an integer of any length at all. OCCT
            # meets a NaN by grinding until the build deadline kills it with the whole
            # page waiting behind the lock, and the value is then stored as an override
            # no JSON reader will take back. isfinite is inside the try because an int
            # too large to be a float overflows there rather than answering False.
            finite = math.isfinite(number)
        except (TypeError, ValueError, OverflowError):
            raise ValueError(f"{name} takes {wants}, not {value!r}") from None
        if not finite or isinstance(value, bool) or (kind == "int" and isinstance(value, float) and number != value):
            raise ValueError(f"{name} takes {wants}, not {value!r}")
        typed[name] = number
    return typed


# --- changes made by hand on the part -----------------------------------------

UNCLEAR = "This part's design has no one place where nurb can add a change by hand."
HAND = {"hand_round": ("round", "radius", "rounded_edge"), "hand_hole": ("hole", "diameter", "added_hole")}


@dataclasses.dataclass
class HandStep:
    kind: str
    near: str
    facing: list
    size: float
    where: str
    needs: list = dataclasses.field(default_factory=list)


def hand_place(source, name):
    """(part function, its last return), where a step can go in: after everything else the part does."""
    try:
        fn = _part_function(ast.parse(source), name)
    except SyntaxError:
        raise EditError(UNCLEAR) from None
    returns, waiting = [], [(n, False) for n in fn.body]
    while waiting:
        node, draft = waiting.pop()
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Lambda)):
            continue
        if isinstance(node, ast.Return):
            if not draft:
                returns.append(node)
            continue
        quick = isinstance(node, ast.If) and isinstance(node.test, ast.Name) and node.test.id == "draft"
        if quick:
            waiting += [(n, True) for n in node.body] + [(n, draft) for n in node.orelse]
        else:
            waiting += [(n, draft) for n in ast.iter_child_nodes(node)]
    if len(returns) != 1 or returns[0] is not fn.body[-1] or returns[0].value is None:
        raise EditError(UNCLEAR)
    return fn, returns[0]


# The axis each plane stands across, and which way it is moved by a positive offset.
PLANES = {"Plane.YZ": (0, 1), "Plane.XZ": (1, -1), "Plane.XY": (2, 1)}


@dataclasses.dataclass
class OtherHand:
    """How a part makes its mirrored twin: `return mirror(made, about=Plane.YZ) if mirrored else made`, or the same into
    a name when something comes after it, like words that read right on both."""
    body: str  # what is mirrored
    setting: str  # the setting that asks for it
    axis: int  # which of x, y and z turns round
    offset: float  # where the plane is on it
    line: int  # the first line of that statement
    default: object = None  # what the setting is when nobody says

    def asked(self, values):
        return bool(values.get(self.setting, self.default))

    def point(self, at):
        return [2 * self.offset - v if i == self.axis else v for i, v in enumerate(at)]

    def way(self, normal):
        return [(-v if i == self.axis else v) + 0.0 for i, v in enumerate(normal)]

    def row(self, row):
        """What `hand._record` wrote down before the mirror, as it is on the mirrored part."""
        ways = [self.way(f) for f in row["facing"]] if row["kind"] == "round" else self.way(row["facing"])
        return {**row, "at": self.point(row["at"]), "facing": ways, **({"line": [self.point(p) for p in row["line"]]} if "line" in row else {})}


def other_hand(source, name):
    """The part's `OtherHand`, or None. A change by hand goes before it, so that both hands get it."""
    try:
        fn = _part_function(ast.parse(source), name)
    except (SyntaxError, EditError):
        return None
    found, defaults = [both for node in fn.body if (both := _other_hand(node))], _defaults(fn)
    if len(found) != 1 or found[0].setting not in defaults:
        return None
    return dataclasses.replace(found[0], default=_literal(defaults[found[0].setting]))


def _other_hand(node):
    match node.value if isinstance(node, (ast.Return, ast.Assign)) else None:
        case ast.IfExp(
            test=ast.Name(id=setting), orelse=ast.Name(id=body),
            body=ast.Call(func=ast.Name(id="mirror"), args=[ast.Name(id=mirrored)], keywords=[ast.keyword(arg="about", value=plane)]),
        ) if mirrored == body:
            offset = 0.0
            if isinstance(plane, ast.Call) and isinstance(plane.func, ast.Attribute) and plane.func.attr == "offset" and len(plane.args) == 1 and not plane.keywords:
                offset, plane = _number(plane.args[0]), plane.func.value
            said = ast.unparse(plane)
            if offset is not None and said in PLANES:
                axis, way = PLANES[said]
                return OtherHand(body, setting, axis, float(way * offset), node.lineno)
    return None


def _numbered(values):
    return "(" + ", ".join(f"{round(float(v), 4) + 0.0:g}" for v in values) + ")"


def _lines(source):
    """The lines as the parser counts them. `splitlines` also breaks on a form feed."""
    return re.findall(r"[^\n]*\n|[^\n]+", source)


def _free(name, taken):
    return next(n for n in (name, *(f"{name}_{i}" for i in range(2, 1000))) if n not in taken)


def _between(source, arg, default):
    """What stands between a setting's name, with its annotation, and its default."""
    if default in (arg, arg.annotation):
        return ""
    lines = [line.encode() for line in _lines(source)]
    start = arg.annotation or arg
    if start.end_lineno == default.lineno:
        return lines[default.lineno - 1][start.end_col_offset : default.col_offset].decode()
    return b"".join([lines[start.end_lineno - 1][start.end_col_offset :], *lines[start.end_lineno : default.lineno - 1], lines[default.lineno - 1][: default.col_offset]]).decode()


def _add_param(source, fn, name, value):
    """`name=value` after the last setting in the signature, on a line of its own where they have one each."""
    text = f"{name}={value!r}"
    args = [*fn.args.posonlyargs, *fn.args.args, *fn.args.kwonlyargs]
    defaults = _defaults(fn)
    if fn.args.kwonlyargs and any(a.arg not in defaults for a in args) or fn.args.vararg:
        raise EditError(UNCLEAR)
    lines = _lines(source)
    if not args:
        row = fn.lineno - 1
        head, paren, tail = lines[row].partition("(")
        lines[row] = head + paren + text + tail
        return "".join(lines)
    # `draft` is the build's own switch and reads best last.
    real = [a for a in args if a.arg != "draft"] or args
    last = real[-1]
    end = defaults.get(last.arg) or last.annotation or last
    row = lines[end.end_lineno - 1].encode()
    head, tail = row[: end.end_col_offset].decode(), row[end.end_col_offset :].decode()
    # A default in parentheses ends after them, and the parser leaves them out.
    opened = _between(source, last, end).count("(")
    while opened:
        shut = tail.find(")")
        if shut < 0 or tail[:shut].strip():
            raise EditError(UNCLEAR)
        head, tail, opened = head + tail[: shut + 1], tail[shut + 1 :], opened - 1
    alone = lines[last.lineno - 1][: last.col_offset].strip() == "" and last.lineno != fn.lineno and not tail.strip().startswith(")")
    if alone and (not tail.lstrip().startswith(",") or not tail.lstrip()[1:].strip() or tail.lstrip()[1:].strip().startswith("#")):
        if not tail.lstrip().startswith(","):
            tail = "," + tail
        lines[end.end_lineno - 1] = head + tail + lines[last.lineno - 1][: last.col_offset] + text + ",\n"
    else:
        lines[end.end_lineno - 1] = head + ", " + text + tail
    return "".join(lines)


def add_hand_step(source, name, step):
    """The source with one named step before the part returns. Returns (source, the setting that holds its size)."""
    try:
        return _with_hand_step(source, name, step)
    except (SyntaxError, IndexError):
        raise EditError(UNCLEAR) from None


def _with_hand_step(source, name, step):
    call, (_, size, stem) = next((c, h) for c, h in HAND.items() if h[0] == step.kind)
    fn, last = hand_place(source, name)
    tree = ast.parse(source)
    taken = {n.id for n in ast.walk(tree) if isinstance(n, ast.Name)} | {n.arg for n in ast.walk(tree) if isinstance(n, ast.arg)}
    param = _free(stem, taken)
    lines = _lines(source)
    pad = lines[last.lineno - 1][: last.col_offset]
    if pad.strip():
        raise EditError(UNCLEAR)
    facing = "(" + ", ".join(_numbered(f) for f in step.facing) + ")" if step.kind == "round" else _numbered(step.facing)
    what = f"Edge between {step.where} rounded" if step.kind == "round" and " and " in step.where else f"Edge on {step.where} rounded" if step.kind == "round" else f"Hole on {step.where} added"
    both = other_hand(source, name)
    if both and lines[both.line - 1][: last.col_offset] != pad:
        raise EditError(UNCLEAR)
    body = both.body if both else last.value.id if isinstance(last.value, ast.Name) else _free("made", taken)
    text = [
        f"{pad}# {what} by hand. Keep this step when you change the part.\n",
        f'{pad}{body} = {call}({body}, "{param}", near={step.near}, facing={facing}, {size}={param})\n',
        f"{pad}return {body}\n",
    ]
    end = last.end_lineno
    if both:
        # Before the mirror, and what comes after it stays as it is.
        lines[both.line - 1 : both.line - 1] = text[:-1]
        text = None
    elif isinstance(last.value, ast.Name):
        # A comment beside the return stays beside it.
        text[-1] = "".join(lines[last.lineno - 1 : end])
        if not text[-1].endswith("\n"):
            text[-1] += "\n"
    else:
        whole = "".join(lines[last.lineno - 1 : end])
        if not whole.endswith("\n"):
            whole += "\n"
        text.insert(0, pad + body + " =" + whole[len(pad) + len("return") :])
    if text:
        lines[last.lineno - 1 : end] = text
    out = _add_param("".join(lines), fn, param, step.size)
    out = _add_imports(out, call, step.needs)
    check = _part_function(ast.parse(out), name)
    if _number(_defaults(check)[param]) != step.size or [s["name"] for s in hand_steps(out)].count(param) != 1:
        raise EditError("Writing this change into the part did not come out right.")
    return out, param


def _add_imports(source, call, needs):
    tree = ast.parse(source)
    imports = [n for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom))]
    star = any(isinstance(n, ast.ImportFrom) and n.module == "nurb" and any(a.name in ("*", call) for a in n.names) for n in imports)
    wanted = ([] if star else [("nurb", call)]) + list(dict.fromkeys(needs))
    if not wanted:
        return source
    lines = _lines(source)
    after = imports[-1].end_lineno if imports else 0
    if after and not lines[after - 1].endswith("\n"):
        lines[after - 1] += "\n"
    lines[after:after] = [f"from {module} import {name}\n" for module, name in wanted]
    return "".join(lines)


def hand_steps(source):
    """Each change made by hand that a part's source holds: its name, kind, the setting with its size, and the size."""
    try:
        tree = ast.parse(source)
    except SyntaxError:
        return []
    out = []
    sizes = _sizes(source)
    for node in ast.walk(tree):
        if not isinstance(node, ast.Call):
            continue
        called = getattr(node.func, "id", None) or getattr(node.func, "attr", None)
        if called not in HAND or len(node.args) < 2 or not isinstance(node.args[1], ast.Constant):
            continue
        kind, word, _ = HAND[called]
        given = {k.arg: k.value for k in node.keywords}
        size = given.get(word)
        param = size.id if isinstance(size, ast.Name) else None
        out.append(dict(name=node.args[1].value, kind=kind, param=param, size=sizes.get(param) if param else _number(size) if size is not None else None,
                        text=ast.get_source_segment(source, node)))
    return out
