"""Write parameter values back into a part's keyword defaults.

The keyword defaults are the parameters, so an exploration that ends up in the source
has to end up in the signature. This rewrites exactly the defaults it was asked to and
nothing else: the source is edited as text at the offsets the parser reports, so
comments, formatting and every other line survive untouched. Source in, source out; the
caller decides what to do with it, which in v2 is a new revision row.

Variants are written into the card, not the source; see variants.py.
"""

import ast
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
    old, new = _sizes(before), _sizes(after)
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
            raise ValueError(f"{name} cannot be changed from the panel")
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
