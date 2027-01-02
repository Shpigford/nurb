"""What a published project's list says of systems: that it is one, with what somebody needs first, or what it is a part of.
docs/people/PROTOCOL.md has the rules, and `published` reads both fields with the rest of the list."""

import re

from . import published
from .systems import INVENTED, LINK, WHOLES

SET = "set"  # a project with many designs that don't fit one another: see `many_designs`
FIT = re.compile(r"[a-z][a-z0-9_]{0,39}(\.[a-z][a-z0-9_]{0,39})?")  # "cobble.foot" is one of the system that this one stands on
FITS, FIRST, FACTS, WISHES, SIZES = 40, 20, 8, 3, 20


def _fits(value, where):
    value = {} if value is None else value
    if not isinstance(value, dict) or not all(FIT.fullmatch(name) for name in value):
        raise published.Refused("field", where)
    if len(value) > FITS:
        raise published.Refused("many", where)
    return {name: published._number(version, f"{where}.{name}", 1, 1_000_000, whole=True) for name, version in value.items()}


def belongs(take, value):
    """`for`: the system it is a part of, the version of each fit it was checked with, and what it takes there."""
    one = take.object(value, "for", ("system", "fits", "say"))
    if not isinstance(one.get("system"), str) or not published.ID.fullmatch(one["system"]):
        raise published.Refused("field", "for.system")
    one["fits"] = _fits(one.get("fits"), "for.fits")
    if "say" in one:
        one["say"] = published._text(one["say"], "for.say", 60)
    return one


def needs(take, value):
    """`needs`: the other parts that this one can't be used without."""
    return [_needed(take, row, f"needs[{n}]") for n, row in enumerate(take.list(value, "needs", SIZES))]


def _needed(take, value, where):
    """Those of all its sizes, or of the ones that are named, and the files that print exactly them."""
    one = take.object(value, where, ("parts", "files", "sizes"))
    paths = lambda key: [published._text(path, f"{where}.{key}[{n}]", 100) for n, path in enumerate(take.list(one.get(key), f"{where}.{key}", SIZES))]  # noqa: E731
    out = {"parts": [], "files": paths("files")}
    for n, row in enumerate(take.list(one.get("parts"), f"{where}.parts", SIZES)):
        its = take.object(row, f"{where}.parts[{n}]", ("name", "count"))
        out["parts"].append({"name": published._text(its.get("name"), f"{where}.parts[{n}].name", 100), "count": published._number(its.get("count"), f"{where}.parts[{n}].count", 1, 1000, whole=True)})
    if not out["parts"]:
        raise published.Refused("field", f"{where}.parts")
    return out | ({"sizes": paths("sizes")} if "sizes" in one else {})


def system(take, value, sent):
    """`system`, or None for a kind of whole that came later, in a list from the site: then it is a project like any other."""
    one = take.object(value, "system", ("whole", "first", "facts", "invented", "wishes", "fits"))
    if one.get("whole") not in (*WHOLES, SET):
        if sent or not isinstance(one.get("whole"), str):
            raise published.Refused("field", "system.whole")
        take.ignored.append("/system/whole")
        return None
    one["first"] = [_first(take, row, f"system.first[{n}]") for n, row in enumerate(take.list(one.get("first"), "system.first", FIRST))]
    one["facts"] = [_fact(take, row, f"system.facts[{n}]") for n, row in enumerate(take.list(one.get("facts"), "system.facts", FACTS))]
    if "invented" in one:
        one["invented"] = _idea(take, one["invented"])
    if "wishes" in one:
        one["wishes"] = [_wish(take, row, f"system.wishes[{n}]") for n, row in enumerate(take.list(one["wishes"], "system.wishes", WISHES))]
    one["fits"] = _fits(one.get("fits"), "system.fits")
    if sent and one["whole"] == SET and (odd := next((key for key in ("first", "invented", "wishes", "fits") if one.get(key)), None)):
        raise published.Refused("field", f"system.{odd}")  # only a system has those
    return one


def _idea(take, value):
    """Who had it, when it isn't the owner's: it stands first on the page, and the owner started the page."""
    one = take.object(value, "system.invented", tuple(INVENTED))
    if ("link" in one) != ("label" in one):
        raise published.Refused("field", f"system.invented.{'label' if 'link' in one else 'link'}")
    out = {key: published._text(one.get(key), f"system.invented.{key}", most) for key, most in INVENTED.items() if key in one or key == "by"}
    if "link" in out and not LINK.fullmatch(out["link"]):
        raise published.Refused("field", "system.invented.link")
    return out


def _size(take, value, where):
    one = take.object(value, where, ("name", "file"))
    return {"name": published._text(one.get("name"), f"{where}.name", 40), "file": published._text(one.get("file"), f"{where}.file", 100)}


def _first(take, value, where):
    one = take.object(value, where, ("name", "say", "count", "file", "sizes", "picture", "link", "test"))
    one["name"] = published._text(one.get("name"), f"{where}.name", 100)
    for key, most in (("say", 200), ("file", 100), ("picture", 60), ("link", 300)):
        if key in one:
            one[key] = published._text(one[key], f"{where}.{key}", most)
    if "count" in one:
        one["count"] = published._number(one["count"], f"{where}.count", 1, 10_000, whole=True)
    if "sizes" in one:
        one["sizes"] = [_size(take, row, f"{where}.sizes[{n}]") for n, row in enumerate(take.list(one["sizes"], f"{where}.sizes", SIZES))]
    if "link" in one and not LINK.fullmatch(one["link"]):
        raise published.Refused("field", f"{where}.link")
    if not isinstance(one.get("test", False), bool):
        raise published.Refused("field", f"{where}.test")
    if not one.get("test"):
        one.pop("test", None)
    return one


def _fact(take, value, where):
    one = take.object(value, where, ("name", "say"))
    return {"name": published._text(one.get("name"), f"{where}.name", 20), "say": published._text(one.get("say"), f"{where}.say", 200)}


def _wish(take, value, where):
    one = take.object(value, where, ("name", "say"))
    return {"name": published._text(one.get("name"), f"{where}.name", 60), **({"say": published._text(one["say"], f"{where}.say", 100)} if "say" in one else {})}


def pictures(said):
    """The paths of the pictures that the system itself names."""
    return {f"steps/{one['picture']}.png" for one in (said.get("system") or {}).get("first", ()) if "picture" in one}


def together(said, sent):
    """What it names is in the list. In one from the site a picture can be hidden: then its line stands without it."""
    kinds = {one["path"]: one["kind"] for one in said["files"]}
    for n, one in enumerate(said.get("needs", ())):
        for key in ("files", "sizes"):
            for m, path in enumerate(one.get(key, ())):
                if sent and kinds.get(path) != "3mf":
                    raise published.Refused("field", f"needs[{n}].{key}[{m}]")
            if key in one:
                one[key] = [path for path in one[key] if kinds.get(path) == "3mf"]
    for n, one in enumerate((said.get("system") or {}).get("first", ())):
        for key, there in (("file", kinds.get(one.get("file")) in ("3mf", "stl")), ("picture", f"steps/{one.get('picture')}.png" in kinds)):
            if key in one and not there:
                if sent:
                    raise published.Refused("field", f"system.first[{n}].{key}")
                del one[key]
        if "sizes" in one:
            for m, size in enumerate(one["sizes"]):
                if sent and kinds.get(size["file"]) not in ("3mf", "stl"):
                    raise published.Refused("field", f"system.first[{n}].sizes[{m}].file")
            one["sizes"] = [size for size in one["sizes"] if kinds.get(size["file"]) in ("3mf", "stl")]
            if not any(size["file"] == one.get("file") for size in one["sizes"]):
                if sent:
                    raise published.Refused("field", f"system.first[{n}].sizes")
                del one["sizes"]


def agree(said):
    """Without a plan there is no picture of the kind `step` but the ones the system names."""
    if odd := sorted({one["path"] for one in said["files"] if one["kind"] == "step"} - pictures(said)):
        raise published.Refused("plan", odd[0])
