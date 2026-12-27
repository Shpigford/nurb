"""Variants: named sets of parameter values on one part, kept in its card.

A person who prints a part with a 0.4 and a 0.6 nozzle, or in three sizes, wants one
part with three names on it, not three copies of the part that drift apart. The card's
`[variants.<name>.params]` blocks already say that, and the checks, the card's numbers
and the suite all read them, so a variant saved from the sliders is written there too.
The card stays the one place a variant lives.

A saved variant holds every parameter the sliders can set, not only those that differ
from the defaults. Saving the defaults again later then leaves the variant as it was
saved, which is what a person who named it expects. A parameter added to the part
afterwards reads its default in every variant; one removed is dropped, and said so.

The card is edited as text: only the variant's own table changes, so the rest of the
card, including a variant's own accepted findings, comes through untouched.
"""

import json
import math
import re
import tomllib

from .checks import CARD_SETTINGS, settings_of

NAME_MAX = 40
# The kinds of parameter a slider, switch or field sets, as the panel shows them.
SETTABLE = {"int", "float", "bool", "str", "choice", "color", "artwork", "layout"}
OPENING = f"```{CARD_SETTINGS}"


class VariantError(ValueError):
    """A sentence for the person or the agent."""


def check_name(name):
    if not isinstance(name, str) or not name.strip():
        raise VariantError("a saved size needs a name")
    name = name.strip()
    if len(name) > NAME_MAX:
        raise VariantError(f"a saved size's name is at most {NAME_MAX} characters")
    if any(ord(c) < 32 or ord(c) == 0x7F or 0xD800 <= ord(c) <= 0xDFFF for c in name):
        raise VariantError("a saved size's name has a character that cannot be shown")
    return name


def settable(params):
    """The parameter rows a variant records."""
    return [p for p in params if p.get("kind") in SETTABLE and p.get("default") is not None]


def snapshot(params, values):
    """Every settable parameter at `values`, or its default where `values` is silent."""
    return {p["name"]: values.get(p["name"], p["default"]) for p in settable(params)}


def of(card_md, params=None):
    """The part's variants as [{"name", "values", "dropped"}], in card order.

    With `params`, `values` keeps only parameters the part still has and `dropped`
    names the rest. A card that does not read is no variants: the build reports it.
    """
    try:
        block = settings_of(card_md)
    except ValueError:
        return []
    names = None if params is None else {p["name"] for p in params}
    out = []
    found = block.get("variants", {})
    # A hand-written card can say anything; the build reports a malformed one.
    for name, variant in (found.items() if isinstance(found, dict) else ()):
        saved = variant.get("params", {}) if isinstance(variant, dict) else {}
        if not isinstance(saved, dict):
            continue
        keep = {k: v for k, v in saved.items() if names is None or k in names}
        out.append({"name": name, "values": keep, "dropped": sorted(set(saved) - set(keep))})
    return out


def find(card_md, name, params=None):
    for variant in of(card_md, params):
        if variant["name"] == name:
            return variant
    return None


def save(card_md, name, values):
    """The card with variant `name` set to `values`, made if it is new."""
    name = check_name(name)
    lines = [f"[variants.{_key(name)}.params]\n"] + [f"{_key(k)} = {_value(v)}\n" for k, v in values.items()]
    out = _rewrite(card_md, _swap(lambda path: path == ("variants", name, "params"), "".join(lines)))
    saved = find(out, name)
    if saved is None or saved["values"] != values:
        raise VariantError(f"{name} is written in this part's card in a way nurb cannot change. Pick another name.")
    return out


def delete(card_md, name):
    """The card without variant `name`, its own settings and accepted findings included."""
    if find(card_md, name) is None:
        raise VariantError(f"no saved size called {name}")
    out = _rewrite(card_md, _swap(lambda path: path[:2] == ("variants", name)))
    if find(out, name) is not None:
        raise VariantError(f"{name} is written in this part's card in a way nurb cannot change.")
    return out


def taken(card_md, name, but=None):
    """The saved name that `name` would be mistaken for, or None. `but` is the one being renamed."""
    return next((n for n in _saved(card_md) if n != but and n.casefold() == name.casefold()), None)


def rename(card_md, old, new):
    """The card with variant `old` called `new`: its values, printer and accepted findings, all where they were."""
    new = check_name(new)
    was = _saved(card_md)
    if old not in was:
        raise VariantError(f"There is no {old} any more.")
    if other := taken(card_md, new, but=old):
        raise VariantError(f"There is already a {other}.")

    def change(tables):
        for path, chunk in tables:
            if path and path[:2] == ("variants", old):
                line, _, rest = chunk.partition("\n")
                many = line.lstrip().startswith("[[")
                header = ".".join(_key(key) for key in ("variants", new, *path[2:]))
                chunk = f"{'[[' if many else '['}{header}{']]' if many else ']'}\n{rest}"
            yield chunk

    out = _rewrite(card_md, change)
    if list(_saved(out).items()) != [(new if name == old else name, saved) for name, saved in was.items()]:
        raise VariantError(f"{old} is written in this part's card in a way nurb cannot change.")
    return out


def bring(card_md, name, from_card):
    """The card with variant `name` as `from_card` has it, or without it where that has none."""
    then = _saved(from_card)
    if name not in then:
        return delete(card_md, name) if name in _saved(card_md) else card_md
    chunks = [chunk for path, chunk in _tables(_split(from_card)[1]) if path and path[:2] == ("variants", name)]
    out = _rewrite(card_md, _swap(lambda path: path[:2] == ("variants", name), "".join(chunks).rstrip("\n") + "\n"))
    if _saved(out).get(name) != then[name]:
        raise VariantError(f"{name} is written in this part's card in a way nurb cannot change.")
    return out


def moved(before, after):
    """The one variant that differs between two cards, as {"name", "old", "was", "now"}: `old` is what it was called
    when only its name changed, `was` and `now` its settings, None where it isn't there. None when no or several do."""
    if before == after:
        return None
    was, now = _saved(before), _saved(after)
    gone, new = [n for n in was if n not in now], [n for n in now if n not in was]
    other = [n for n in was if n in now and was[n] != now[n]]
    if len(gone) == len(new) == 1 and not other and was[gone[0]] == now[new[0]]:
        return {"name": new[0], "old": gone[0], "was": was[gone[0]], "now": now[new[0]]}
    if len(gone) + len(new) + len(other) != 1:
        return None
    [name] = gone + new + other
    return {"name": name, "old": None, "was": was.get(name), "now": now.get(name)}


def said(move):
    """That change in words: "Tall: Height 100 to 130"."""
    from . import edit

    if move["old"]:
        return f"Renamed {move['old']} to {move['name']}"
    if move["was"] is None or move["now"] is None:
        return f"{'Made' if move['was'] is None else 'Deleted'} {move['name']}"
    sizes = edit.moves(move["was"].get("params", {}), move["now"].get("params", {}))
    return f"{move['name']}: {sizes}" if sizes else f"Changed {move['name']}"


def _saved(card_md):
    """{name: its whole table} as the card has them. A card that does not read has none, as in `of`."""
    try:
        found = settings_of(card_md).get("variants", {})
    except ValueError:
        return {}
    return {name: table for name, table in found.items() if isinstance(table, dict)} if isinstance(found, dict) else {}


def _swap(dropping, adding=""):
    """A change for `_rewrite`: the tables `dropping` picks go, and `adding` stands where the first of them stood."""

    def change(tables):
        placed = not adding
        for path, chunk in tables:
            if path is None or not dropping(path):
                yield chunk
            elif not placed:
                # A variant saved again keeps its place, so the picker's order holds still.
                yield adding + ("\n" if chunk.endswith("\n\n") else "")
                placed = True
        if not placed:
            yield None
            yield adding

    return change


def _split(card_md):
    """The card as (before its settings, the settings, after them)."""
    text = card_md or ""
    if OPENING in text:
        head, rest = text.split(OPENING, 1)
        return (head, *(rest.split("```", 1) if "```" in rest else (rest, "\n")))
    return text + ("\n\n" if text and not text.endswith("\n") else "\n" if text else ""), "\n", "\n"


def _rewrite(card_md, change):
    head, block, tail = _split(card_md)
    body = ""
    for chunk in change(_tables(block)):
        if chunk is None:
            # What comes now is new, and stands apart from what was there.
            body = body.rstrip("\n") + "\n" + ("\n" if body.strip() else "")
        else:
            body += chunk
    out = head + OPENING + body.rstrip("\n") + "\n" + "```" + tail
    try:
        settings_of(out)
    except ValueError:
        raise VariantError("this part's card has a settings block nurb cannot edit") from None
    return out


def _tables(block):
    """The block cut at each table header, as (key path or None, text)."""
    out = [(None, "")]
    for line in block.splitlines(keepends=True):
        path = _header(line)
        if path is None:
            out[-1] = (out[-1][0], out[-1][1] + line)
        else:
            out.append((path, line))
    return out


def _header(line):
    """A table header's key path, read by TOML itself so quoting and spacing agree."""
    if not line.lstrip().startswith("["):
        return None
    try:
        tree = tomllib.loads(line)
    except tomllib.TOMLDecodeError:
        return None
    path = []
    while isinstance(tree, dict) and len(tree) == 1:
        key, tree = next(iter(tree.items()))
        path.append(key)
    return tuple(path)


def _key(name):
    return name if re.fullmatch(r"[A-Za-z0-9_-]+", name) else _string(name)


def _string(text):
    # JSON's escapes are TOML's, except that TOML also forbids a raw DEL.
    return json.dumps(text, ensure_ascii=False).replace("\x7f", "\\u007f")


def _value(value):
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, int):
        return str(value)
    if isinstance(value, float):
        if not math.isfinite(value):
            raise VariantError(f"{value!r} cannot be saved in a variant")
        return repr(value)
    if isinstance(value, str):
        return _string(value)
    raise VariantError(f"{value!r} cannot be saved in a variant")
