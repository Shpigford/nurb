"""The tools and sheet materials a person has, kept for every project. A 3D printer is a tool like the others, but
its model lives with the printers (machines.py); here is only whether somebody said they have one.

Only the serve reads this file. It hands the list to the agent when a job needs it, and to
Settings. A build never opens it, sandbox.py closes this file to the worker on macOS, and it
is not a .toml because those are the settings a build is judged by. That covers this file
only: what somebody says about their tools in a chat is kept with the chat.
"""

import datetime
import functools
import json
import os
import re
import tempfile

from . import checks
from .platform_support import patiently

# What the card in the chat offers, in its order, and the facts worth keeping about each.
# `blade` is the width of the cut, `takes` what the biggest piece is called for that tool. A laser's cut
# depends on what it cuts, so that width is a material's `kerf`. A CNC router has the width of its `bit`, and the
# `room` its joints need to go together.
PRINTER = "3D printer"
HAND, FILE = "Saws and drills", "Machines that cut from a file"
COMMON = (
    {"name": "Drill", "group": HAND},
    {"name": "Hand saw", "group": HAND},
    {"name": "Jigsaw", "group": HAND},
    {"name": "Circular saw", "group": HAND, "blade": True},
    {"name": "Table saw", "group": HAND, "blade": True, "takes": "Widest cut"},
    {"name": "Router", "group": HAND},
    {"name": "Laser cutter", "group": FILE, "takes": "Cutting area"},
    {"name": "Cricut", "group": FILE, "takes": "Mat size"},
    {"name": "CNC machine", "group": FILE, "takes": "Cutting area", "bit": True},
    # A CNC router held in the hand: no models to pick and no area, only its bit.
    {"name": "Shaper Origin", "group": FILE, "bit": True},
)
ORIGIN = COMMON[-1]["name"]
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
    out = {"tools": [], "materials": [], "asked": False, "dismissed": False, "printer": None, "units": None, "shown_in": None, "router": None}
    try:
        kept = json.loads(_file().read_text(encoding="utf-8"))
        for kind in KINDS:
            # A row edited by hand into something nurb can't read counts as damage too.
            out[kind] = [row for row in kept.get(kind, []) if _clean(kind, row)]
        out["asked"] = bool(kept.get("asked"))
        out["dismissed"] = bool(kept.get("dismissed"))
        out["printer"] = kept.get("printer") if isinstance(kept.get("printer"), bool) else None
        for key in ("units", "shown_in"):
            out[key] = kept.get(key) if kept.get(key) in ("in", "mm") else None
        out["router"] = kept.get("router") if isinstance(kept.get("router"), str) else None
    except FileNotFoundError:
        pass
    except (OSError, ValueError, TypeError, AttributeError):
        if editing:
            raise ValueError("Can’t read your saved tools. Check access to your settings.") from None
        return {"tools": [], "materials": [], "asked": True, "dismissed": True, "printer": None, "units": None, "shown_in": None, "router": None}
    return out


def _write(have):
    target = _file()
    target.parent.mkdir(parents=True, exist_ok=True)
    # mkstemp makes a file only its owner can read.
    handle, scratch = tempfile.mkstemp(dir=target.parent, prefix=target.name, suffix=".tmp")
    try:
        with os.fdopen(handle, "w", encoding="utf-8") as sink:
            json.dump(have, sink, ensure_ascii=False, indent=1)
        patiently(lambda: os.replace(scratch, target))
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
        raise ValueError("Printers have their own list in Settings, Tools. Leave this one out.")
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


MACHINES = ("Laser cutter", "Cricut", "CNC machine")


def add(tools=(), materials=(), remove=(), printer=None, shown_in=None):
    """Add to the list, or say more about what is on it. Everything is checked before
    anything is saved. Whoever names a tool, or sends nothing because a printer is all they
    have, is not asked again."""
    from . import workshop

    have, others, mine = read(editing=True), [], []
    for row in tools:
        name = row["name"] if isinstance(row, dict) else row
        # A model that is a printer goes to the printers. A machine that also cuts stays a tool when it is called one.
        if any(name in models_of(kind) for kind in MACHINES) or not workshop.printer_called(name):
            others.append(row)
        else:
            mine.append(workshop.printer_called(name))
    for kind, rows in (("tools", others), ("materials", materials)):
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
    # Plywood in the garage says nothing about a saw, and neither does having no printer, so those leave the question open.
    told = bool(tools) or not (materials or remove or printer is False)
    for profile in filter(None, mine):
        workshop.take_over(profile)
    printer = True if mine else printer
    return _write({**have, "asked": have["asked"] or told, "printer": have["printer"] if printer is None else printer, "shown_in": shown_in or have["shown_in"]})


def change(kind, name, raw, shown_in=None):
    """What Settings does to one row: `raw` in place of the row called `name`, a new row
    when there is no name, and the row gone when there is no `raw`."""
    if kind not in KINDS:
        raise ValueError("Choose a tool or a material.")
    have = read(editing=True)
    have["shown_in"] = shown_in or have["shown_in"]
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


def pick_model(plain, model, shown_in=None):
    """The model of a machine Make asked about. It takes the place of a row that only said "Laser cutter" or the start
    of its name, with what is known about it. A name somebody gave says more than that, so it stays beside the model.
    `shown_in` is the unit Make showed, kept like the setup keeps its own."""
    have = read(editing=True)
    at = _find(have["tools"], plain) if plain else None
    row = have["tools"][at] if at is not None else {}
    if row and not PLAIN.fullmatch(row["name"]) and row["name"].casefold() not in model.casefold():
        row = {}
    known = _find(have["tools"], model)
    if not row or known == at:
        return have if known is not None else add(tools=[{"name": model}], shown_in=shown_in)
    if known is None:
        return change("tools", row["name"], {"name": model}, shown_in=shown_in)
    # They have that one by its name already, so the plain row was the same machine.
    kept = {key: value for key, value in row.items() if key in KINDS["tools"] and key not in have["tools"][known]}
    return add(tools=[{"name": model, **kept}], remove=[row["name"]], shown_in=shown_in)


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


def cut_with(name):
    """Which of their CNC routers Make makes files for, until they pick another one there."""
    from . import cnc

    have = read(editing=True)
    if not any(row["name"] == name for row in cnc.routers(have)):
        raise ValueError(f"{name!r} is no longer on the list.")
    return _write({**have, "router": name})


def mark_asked():
    return _write({**read(editing=True), "asked": True})


def dismiss():
    """They closed the setup without an answer, so the library stops offering it. The chat may still ask once,
    when a job is better with more than a printer."""
    return _write({**read(editing=True), "dismissed": True})


def ticked(tools, other):
    """What somebody ticked, a name or a row, and what they typed beside it, as rows."""
    rows = [{"name": tool} if isinstance(tool, str) else tool for tool in tools if tool != PRINTER]
    typed = [name.strip(" .") for name in re.split(r",|;|\n|\band\b", other)]
    typed = [ORIGIN if re.fullmatch(r"((my|a|the) )?(shaper|origin|shaper\W*origin)", name, re.I) else name for name in typed]
    rows += [{"name": name} for name in typed if name and not re.search(r"\bprinter\b|^(no|none|nope|nothing|nothing else|n/a)$", name, re.I)]
    once = {}
    for row in rows:
        once.setdefault(_name(row.get("name")).casefold(), row)
    return list(once.values())


def arrange(tools, other="", shown_in=None):
    """The whole list of tools as somebody leaves the setup: rows no longer there go, and one that stays keeps what
    nurb knows about it. `was` is the name a row had, for a machine that got another model. `shown_in` is the unit
    the page showed sizes in, which Make goes by where nothing they chose or wrote says one."""
    have, out = read(editing=True), []
    for raw in ticked(tools, other):
        new = _clean("tools", raw)
        at = _find(have["tools"], raw.get("was") or new["name"])
        old = have["tools"][at] if at is not None else {}
        if old and old["name"].casefold() == new["name"].casefold():
            new["name"] = old["name"]
        elif "takes" not in new:
            new["takes"] = None
        out.append(_merged(old, new))
    said = told_printer(tools, other)
    return _write({**have, "tools": out, "asked": True, "printer": have["printer"] if said is None else said, "shown_in": shown_in or have["shown_in"]})


def told_printer(tools, other):
    """Whether they have a 3D printer, by what they ticked or typed. None when one is saved, since nobody was asked."""
    from . import machines

    if machines.read():
        return None
    typed = re.search(r"(\b(?:no|without|don.?t have|haven.?t)\b[^,;.]*)?\bprinter\b", other, re.I)
    return PRINTER in tools or bool(typed and not typed[1])


SOLDER = r"[^.,;!?\n]{0,30}\bsolder"
NO_SOLDERING = re.compile(rf"\b(no|not|never|without|avoid|skip|don.?t|do not|can.?t|cannot|won.?t|rather not|hate|instead of)\b{SOLDER}|\bsolder(ing)?[- ]?(free|less)\b", re.I)
SOLDERING = re.compile(
    rf"\b(don.?t|do not|wouldn.?t) mind{SOLDER}|\b(i|we)( can|.?ll| will| could| do| like to| love to| know how to| usually){SOLDER}"
    rf"|\b(happy|able|fine|ok|okay|good){SOLDER}|\bsoldering is (fine|ok|okay|no problem|good)|\bsolder (it|them|that|the|everything)\b", re.I)
BREADBOARD = re.compile(r"\b(on|onto|with|use|using|want|prefer|try|take)\b[^.,;!?\n]{0,20}\bbreadboards?\b|^\W*(please |just |maybe )*(a |the )?breadboard\b", re.I)
TRYING = re.compile(r"\b(just|only|first|quickly)\b( want to| wanna| like to|)( be)? ?(try|test)(ing)? (it|this|that|something|things)\b|\bplug[- ]?in (build|version|one)\b", re.I)
NO_BREADBOARD = re.compile(r"\b(no|not|never|without|don.?t|do not|instead of|rather than|off|from)\b[^.,;!?\n]{0,30}\bbreadboard", re.I)
ASKS = re.compile(r"\bwhy\b|\b(do|must|should) (i|we)\b|\bwhat (is|are|does)\b", re.I)


def solders(said=()):
    """Whether joints are soldered. They always are, until the person says in `said`, their messages in this project, that
    they don't want that, ask for a breadboard, or only want to try something out. What they said last counts, and owning an
    iron says nothing."""
    for clause in reversed([part for text in said for part in re.split(r"(?<=[.,;!?])\s+|\n", text)]):
        if ASKS.search(clause):
            continue  # "why no soldering?" asks for it, if anything
        if "mind" not in clause.lower() and NO_SOLDERING.search(clause) or TRYING.search(clause) or BREADBOARD.search(clause) and not NO_BREADBOARD.search(clause):
            return False
        if SOLDERING.search(clause) or NO_BREADBOARD.search(clause):
            return True
    return True


def has_printer(have):
    """True, or False when they were asked and left it unticked or said so. None when nobody knows, which is never a no."""
    from . import machines

    return True if machines.read() else have["printer"]


# ---- the machines nurb knows by their model ----


def _reach(mm):
    """How far a machine reaches, as Make says it in inches and in whole mm."""
    from . import laser

    return {"in": laser._area_said(mm, "in", 0.9), "mm": " × ".join(f"{side:.0f}" for side in mm) + " mm"}


@functools.lru_cache(maxsize=1)
def common():
    """COMMON with the models to pick from, each with how far it reaches and whether nurb is sure of that.
    A cutting machine's mat is never sure, because its owner may have another one. `also` in lasers.json and
    cutters.json has the other models a row stands for, each a name of its own to pick. cnc.json's are only spellings."""
    from . import cnc, cutter, laser

    machines = {
        "Laser cutter": [(name, m["area"], True) for m in laser.known()["machines"] for name in (m["name"], *m.get("also", ()))],
        "Cricut": [(name, [side * UNITS["in"] for side in m["mat"]], False) for m in cutter.known()["machines"] for name in (m["name"], *m.get("also", ()))],
        # Somebody may look for theirs among these, and picking it ticks its own tile.
        "CNC machine": [(m["name"], None if m["name"] == ORIGIN else m["area"], m["sure"]) for m in cnc.known()["machines"]],
    }
    order = lambda model: [int(bit) if bit.isdigit() else bit for bit in re.split(r"(\d+)", model["name"].casefold())]  # noqa: E731
    rows = {name: sorted(({"name": model, "label": model, **({"reach": _reach(mm)} if mm else {}), "sure": sure} for model, mm, sure in models), key=order) for name, models in machines.items()}
    bit = {unit: f"{cnc._bit_said(cnc.known()['bit'], unit)} {unit}" for unit in ("in", "mm")}
    return [{**tool, **({"models": rows[tool["name"]]} if tool["name"] in rows else {}), **({"usual_bit": bit} if tool["name"] == ORIGIN else {})} for tool in COMMON]


def models_of(name):
    """The names to pick from for a "Laser cutter", a "Cricut" or a "CNC machine": the one list of models, for every
    page that offers them and every route that takes one."""
    return [model["name"] for tool in common() if tool["name"] == name for model in tool.get("models", ())]


@functools.lru_cache(maxsize=1)
def printer():
    """The 3D printer as a tool to tick, with the models nurb ships. Its bed is in Settings, Tools."""
    from . import checks

    order = lambda model: model["label"].casefold()  # noqa: E731
    return {"name": PRINTER, "models": sorted(({"name": key, "label": block.get("label", key), "reach": _reach(block["bed"])} for key, block in checks.shipped_profiles().items()), key=order)}


def _machine(row):
    """The common machine a tool is and what Make knows about it, or (None, None). Make's own reading of the
    name, so a list never promises a size that Make doesn't use."""
    from . import cnc, cutter, laser

    for name, module in (("Laser cutter", laser), ("Cricut", cutter), ("CNC machine", cnc)):
        found = module.machine_of({"tools": [row]})
        if found and found.get("origin"):
            return ORIGIN, {"model": None, "mm": None, "sure": True}
        if found:
            model = found["model"]
            return name, {"model": model["name"] if isinstance(model, dict) else model, "mm": found.get("area") or found["mat"], "sure": not found["guess"]}
    return None, None


def shown(have):
    """The list as a page reads it: a machine says which common one it is, what nurb knows of its model, and how far
    it reaches. The printers are here for their names and sizes, since they are tools like the others."""
    from . import machines, sheets

    tools = []
    for row in have["tools"]:
        name, found = _machine(row)
        known = {"is": name} if name else {}
        if name and found["model"]:
            # A Maker 4 is cut like a Maker, and keeps the name it was picked by.
            listed = next((m["name"] for tool in common() if tool["name"] == name for m in tool["models"] if m["name"].casefold() == row["name"].casefold()), None)
            known["model"] = listed or found["model"]
        if name and found["mm"] and (found["model"] or row.get("takes")):
            known |= {"reach": _reach(found["mm"]), "sure": found["sure"]}
        tools.append({**row, **known})
    return {"tools": tools, "materials": have["materials"], "common": common(), "units": have["units"], "unit": sheets.said_unit(have) or sheets.shown_in(have), "printer": printer(), "printers": [{"name": row["name"], "reach": _reach(row["bed"])} for row in machines.listed()], "has_printer": have["printer"], "asked": have["asked"], "dismissed": have["dismissed"]}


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
            _, found = _machine(row) if kind == "tools" and "takes" not in row else (None, None)
            if found and found["model"]:
                said["takes_mm"] = [round(side, 1) for side in found["mm"]]
                said["takes_from"] = "what its maker publishes" if found["sure"] else "a guess from its model, so ask before a piece needs all of it"
            out[kind].append(said)
    return out
