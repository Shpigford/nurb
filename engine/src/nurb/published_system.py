"""What a published project's list says of systems: that it is one, with what somebody needs first, or what it is a part of.
docs/people/PROTOCOL.md has the rules, and `published` reads both fields with the rest of the list."""

import re

from . import published
from .systems import WHOLES

FIT = re.compile(r"[a-z][a-z0-9_]{0,39}(\.[a-z][a-z0-9_]{0,39})?")  # "cobble.foot" is one of the system that this one stands on
# An ordinary address with a name in it, so that people read where it leads: no port, no password.
LINK = re.compile(r"https://(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z][A-Za-z0-9-]*(?:[/?#][^\s\\]*)?")
FITS, FIRST, FACTS, WISHES = 40, 20, 8, 3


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


def system(take, value, sent):
    """`system`, or None for a kind of whole that came later, in a list from the site: then it is a project like any other."""
    one = take.object(value, "system", ("whole", "first", "facts", "wishes", "fits"))
    if one.get("whole") not in WHOLES:
        if sent or not isinstance(one.get("whole"), str):
            raise published.Refused("field", "system.whole")
        take.ignored.append("/system/whole")
        return None
    one["first"] = [_first(take, row, f"system.first[{n}]") for n, row in enumerate(take.list(one.get("first"), "system.first", FIRST))]
    one["facts"] = [_fact(take, row, f"system.facts[{n}]") for n, row in enumerate(take.list(one.get("facts"), "system.facts", FACTS))]
    if "wishes" in one:
        one["wishes"] = [_wish(take, row, f"system.wishes[{n}]") for n, row in enumerate(take.list(one["wishes"], "system.wishes", WISHES))]
    one["fits"] = _fits(one.get("fits"), "system.fits")
    return one


def _first(take, value, where):
    one = take.object(value, where, ("name", "say", "count", "file", "picture", "link", "test"))
    one["name"] = published._text(one.get("name"), f"{where}.name", 100)
    for key, most in (("say", 200), ("file", 100), ("picture", 60), ("link", 300)):
        if key in one:
            one[key] = published._text(one[key], f"{where}.{key}", most)
    if "count" in one:
        one["count"] = published._number(one["count"], f"{where}.count", 1, 10_000, whole=True)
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
    for n, one in enumerate((said.get("system") or {}).get("first", ())):
        for key, there in (("file", kinds.get(one.get("file")) in ("3mf", "stl")), ("picture", f"steps/{one.get('picture')}.png" in kinds)):
            if key in one and not there:
                if sent:
                    raise published.Refused("field", f"system.first[{n}].{key}")
                del one[key]


def agree(said):
    """Without a plan there is no picture of the kind `step` but the ones the system names."""
    if odd := sorted({one["path"] for one in said["files"] if one["kind"] == "step"} - pictures(said)):
        raise published.Refused("plan", odd[0])
