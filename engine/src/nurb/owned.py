"""The tools and sheet materials a person has besides a printer, kept for every project.

Only the serve reads this file. It hands the list to the agent when a job needs it, and to
Settings. A build never opens it, sandbox.py closes this file to the worker on macOS, and it
is not a .toml because those are the settings a build is judged by. That covers this file
only: what somebody says about their tools in a chat is kept with the chat.
"""

import datetime
import json
import os
import re
import tempfile

from . import checks

# What the card in the chat offers, in its order, and the facts worth keeping about each.
# `blade` is the width of the cut, `takes` what the biggest piece is called for that tool. A laser's cut
# depends on what it cuts, so that width is a material's `kerf`. A CNC router has the width of its `bit`, and the
# `room` its joints need to go together.
COMMON = (
    {"name": "Drill"},
    {"name": "Hand saw"},
    {"name": "Jigsaw"},
    {"name": "Circular saw", "blade": True},
    {"name": "Table saw", "blade": True, "takes": "Widest cut"},
    {"name": "Laser cutter", "takes": "Cutting area"},
    {"name": "Cricut", "takes": "Mat size"},
    {"name": "CNC machine", "takes": "Cutting area", "bit": True},
)
KINDS = {"tools": ("blade", "takes", "bit", "room"), "materials": ("thickness", "sheet", "kerf")}
UNITS = {"mm": 1.0, "cm": 10.0, "m": 1000.0, "in": 25.4, "ft": 304.8}
SAID = {'"': "in", "″": "in", "”": "in", "inch": "in", "inches": "in", "'": "ft", "′": "ft", "’": "ft", "foot": "ft", "feet": "ft"}
SIZE = re.compile(r"(?:(\d+)[\s-]+)?(\d+)\s*/\s*(\d+)|(\d+[.,]?\d*|[.,]\d+)")
LIMIT = 60


def _file():
    return checks.global_file().with_name("workshop.json")


def read(*, editing=False):
    """The list: `tools`, `materials`, and whether nurb already asked. A damaged file reads
    as an empty list that counts as asked, and is never written over."""
    out = {"tools": [], "materials": [], "asked": False, "units": None}
    try:
        kept = json.loads(_file().read_text(encoding="utf-8"))
        for kind in KINDS:
            # A row edited by hand into something nurb can't read counts as damage too.
            out[kind] = [row for row in kept.get(kind, []) if _clean(kind, row)]
        out["asked"] = bool(kept.get("asked"))
        out["units"] = kept.get("units") if kept.get("units") in ("in", "mm") else None
    except FileNotFoundError:
        pass
    except (OSError, ValueError, TypeError, AttributeError):
        if editing:
            raise ValueError("Can’t read your saved tools. Check access to your settings.") from None
        return {"tools": [], "materials": [], "asked": True, "units": None}
    return out


def _write(have):
    target = _file()
    target.parent.mkdir(parents=True, exist_ok=True)
    # mkstemp makes a file only its owner can read.
    handle, scratch = tempfile.mkstemp(dir=target.parent, prefix=target.name, suffix=".tmp")
    try:
        with os.fdopen(handle, "w", encoding="utf-8") as sink:
            json.dump(have, sink, ensure_ascii=False, indent=1)
        os.replace(scratch, target)
    except BaseException:
        os.unlink(scratch)
        raise
    return have


def sizes(text, none=False):
    """A size as somebody writes it, "1/8 in", "24 in" or "4 x 8 ft", as (tidy text, [mm, ...]). `none` allows a size of 0."""
    found, unit = [], None
    # Backwards, because "4 x 8 ft" says its unit once, at the end.
    for piece in reversed(re.split(r"\s*[x×*]\s*", text.strip().lower())):
        number = re.match(r"[\d\s/.,-]+", piece)
        said = piece[number.end():].strip(" .") if number else piece
        unit = SAID.get(said, said) or unit
        size = SIZE.fullmatch(number[0].strip()) if number else None
        if not size or (size[3] and not int(size[3])):
            raise ValueError(f"{text!r} is not a size. Write it like 1/8 in, 300 mm or 4 x 8 ft.")
        if unit not in UNITS:
            raise ValueError(f"Add the unit to {text!r}, like in, mm or ft.")
        value = float(size[4].replace(",", ".")) if size[4] else int(size[1] or 0) + int(size[2]) / int(size[3])
        shown = size[4].replace(",", ".") if size[4] else f"{size[1]}-{size[2]}/{size[3]}" if size[1] else f"{size[2]}/{size[3]}"
        found.insert(0, (shown, unit, value * UNITS[unit]))
    if len(found) > 2 or not all((0 <= mm if none else 0 < mm) and mm <= 10_000 for *_, mm in found):
        raise ValueError(f"{text!r} is not a size nurb can use. Give one size, or two for a sheet.")
    if len({unit for _, unit, _ in found}) == 1:
        tidy = " × ".join(shown for shown, *_ in found) + f" {found[0][1]}"
    else:
        tidy = " × ".join(f"{shown} {unit}" for shown, unit, _ in found)
    return tidy, [round(mm, 3) for *_, mm in found]


def _name(raw):
    name = " ".join(str(raw or "").split())
    if not name or len(name) > LIMIT:
        raise ValueError(f"Give it a name of up to {LIMIT} characters.")
    # "xTool" is how its maker writes it.
    return name if re.match(r"[a-z]+[A-Z]", name) else name[0].upper() + name[1:]


def _clean(kind, raw):
    """One row with its sizes read. A size sent empty comes back as None, to take it off."""
    out = {"name": _name(raw.get("name"))}
    if kind == "tools" and re.search(r"\b3d[- ]?printer\b", out["name"], re.I):
        raise ValueError("Printers have their own list, in Settings, Printers. Leave this one out.")
    for key in KINDS[kind]:
        if key not in raw:
            continue
        text = str(raw[key] or "").strip()
        if not text:
            out[key] = None
            continue
        # Only a joint can do with none.
        out[key], mm = sizes(text, key == "room")
        if key == "blade" and (len(mm) > 1 or mm[0] > 10):
            raise ValueError("The blade width is the width of the cut it leaves, often 1/8 in or 3 mm. It is not the blade’s diameter.")
        if key == "bit" and (len(mm) > 1 or not 0.5 <= mm[0] <= 26):
            raise ValueError("The bit is one size, how wide it cuts: often 1/4 in, 1/8 in or 6 mm.")
        if key == "room" and (len(mm) > 1 or mm[0] > 1):
            raise ValueError("The room in a joint is one small size, up to 1 mm or 0.04 in.")
        if key == "thickness" and (len(mm) > 1 or mm[0] > 100):
            raise ValueError("The thickness is one size, up to 100 mm.")
        if key == "kerf" and (len(mm) > 1 or mm[0] > 1):
            raise ValueError("The width of a laser’s cut is one small size, often 0.1 to 0.5 mm or 0.004 to 0.02 in. Cut nurb’s fit test and type the number under the slot that fits.")
        if key == "sheet" and len(mm) != 2:
            raise ValueError("A sheet needs two sizes, like 4 x 8 ft.")
    return out


def _merged(row, new):
    """`row` with what `new` says. A thickness keeps the day somebody measured it."""
    if "thickness" in new and new["thickness"] != row.get("thickness"):
        new = {**new, "measured": datetime.date.today().isoformat() if new["thickness"] else None}
    return {key: value for key, value in {**row, **new}.items() if value is not None}


def _find(rows, name):
    wanted = " ".join(str(name or "").split()).casefold()
    return next((at for at, row in enumerate(rows) if row["name"].casefold() == wanted), None)


def add(tools=(), materials=(), remove=()):
    """Add to the list, or say more about what is on it. Everything is checked before
    anything is saved. Whoever names a tool, or sends nothing because a printer is all they
    have, is not asked again."""
    have = read(editing=True)
    for kind, rows in (("tools", tools), ("materials", materials)):
        for new in [_clean(kind, raw) for raw in rows]:
            at = _find(have[kind], new["name"])
            if at is None:
                have[kind].append(_merged({}, new))
            else:
                have[kind][at] = _merged(have[kind][at], {**new, "name": have[kind][at]["name"]})
    for name in remove:
        kind = next((kind for kind in KINDS if _find(have[kind], name) is not None), None)
        if kind is None:
            raise ValueError(f"{name!r} is not on the list.")
        del have[kind][_find(have[kind], name)]
    # Plywood in the garage says nothing about a saw, so a material alone leaves the question open.
    told = bool(tools) or not (materials or remove)
    return _write({**have, "asked": have["asked"] or told})


def change(kind, name, raw):
    """What Settings does to one row: `raw` in place of the row called `name`, a new row
    when there is no name, and the row gone when there is no `raw`."""
    if kind not in KINDS:
        raise ValueError("Choose a tool or a material.")
    have = read(editing=True)
    rows = have[kind]
    at = _find(rows, name) if name else None
    if name and at is None:
        raise ValueError(f"{name!r} is no longer on the list.")
    if raw is None:
        if at is None:
            raise ValueError("Choose what to remove.")
        del rows[at]
        return _write(have)
    new = _clean(kind, raw)
    if _find(rows, new["name"]) not in (None, at):
        raise ValueError(f"{new['name']} is already on the list.")
    if at is None:
        rows.append(_merged({}, new))
    else:
        rows[at] = _merged(rows[at], new)
    return _write(have)


PLAIN = re.compile(r"(my |a |the )?(laser( cutter| engraver)?|cnc( machine| router)?|router|cricut|cutting machine|vinyl cutter)", re.I)


def pick_model(plain, model):
    """The model of a machine Make asked about. It takes the place of a row that only said "Laser cutter" or the start
    of its name, with what is known about it. A name somebody gave says more than that, so it stays beside the model."""
    have = read(editing=True)
    at = _find(have["tools"], plain) if plain else None
    row = have["tools"][at] if at is not None else {}
    if row and not PLAIN.fullmatch(row["name"]) and row["name"].casefold() not in model.casefold():
        row = {}
    known = _find(have["tools"], model)
    if not row or known == at:
        return have if known is not None else add(tools=[{"name": model}])
    if known is None:
        return change("tools", row["name"], {"name": model})
    # They have that one by its name already, so the plain row was the same machine.
    kept = {key: value for key, value in row.items() if key in KINDS["tools"] and key not in have["tools"][known]}
    return add(tools=[{"name": model, **kept}], remove=[row["name"]])


def only_sold_as(row):
    """Is this thickness the one already in the material's name, and so not a measured one?"""
    text = str(row.get("thickness") or "").strip()
    try:
        thick = text and sizes(text)[1][0]
        named = re.match(r"[\d\s./-]+\s*(in\b|inch|mm|\"|″)", str(row.get("name") or "").strip(), re.I)
        return bool(thick and named) and abs(sizes(named[0])[1][0] - thick) < 0.005
    except ValueError:
        return False


def set_units(units):
    """What sizes of wood are shown in: "in", "mm", or None for whatever the person writes in."""
    if units not in ("in", "mm", None):
        raise ValueError("Choose inches or mm.")
    return _write({**read(editing=True), "units": units})


def mark_asked():
    return _write({**read(editing=True), "asked": True})


def for_agent(have):
    """The list as a model reads it: each size as the person wrote it, and in mm."""
    out = {}
    for kind, keys in KINDS.items():
        out[kind] = []
        for row in have[kind]:
            said = dict(row)
            for key in keys:
                if key in row:
                    mm = sizes(row[key], key == "room")[1]
                    said[f"{key}_mm"] = mm if len(mm) > 1 else mm[0]
            out[kind].append(said)
    return out
