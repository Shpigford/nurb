"""A flat piece held against what cutting services publish: hole, slot, gap, size and thickness.

The numbers are in services.json, read by hand from the services' own pages on the day it says. nurb never
fetches them and never talks to a service. A piece inside every limit may still be refused, and the
page says that they check again.
"""

import functools
import json
import math
import re
from pathlib import Path

from . import outlines, sheets

INCH = sheets.INCH
# What people call a material, first match wins. A steel nobody lists as plain steel is not one.
KINDS = (
    ("stainless", r"stainless|\binox\b"),
    ("galvanized", r"galvani[sz]ed|\bg90\b"),
    (None, r"spring steel|tool steel|harden|\bar ?\d{3}\b|\b10[79]5\b|\b41[34]0\b|\ba?corten\b|weathering|bronze"),
    ("steel", r"steel|\ba36\b"),
    ("aluminum", r"alumini?um|\b(1100|2024|5052|6061|6063|7075)\b"),
    ("brass", r"brass"),
    ("copper", r"copper"),
    ("titanium", r"titanium"),
    ("acrylic", r"acrylic|plexiglass?|perspex|pmma"),
    ("polycarbonate", r"polycarbonate|lexan"),
    ("hdpe", r"\bhdpe\b"),
    ("plywood", r"plywood|birch"),
    ("mdf", r"\bmdf\b"),
    ("hardboard", r"hardboard|masonite"),
    ("g10", r"\bg-?10\b|\bfr-?4\b"),
    ("carbon fiber", r"carbon fib(er|re)"),
)
GRADES = r"(?<![\d./-])(301|304|316|410|430|440|1100|2024|5052|6061|6063|7075|260|353|464|101|110)(?![\d./])|\b(a572)\b|grade (\d)"


@functools.cache
def table():
    return json.loads((Path(__file__).parent / "services.json").read_text(encoding="utf-8"))


def day():
    """"23 Dec 2026", the day the numbers were read."""
    year, month, on = table()["read"].split("-")
    return f"{int(on)} {'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()[int(month) - 1]} {year}"


def _listed(material):
    """(kind, grade) in the words of the table, or None for a material it doesn't have."""
    text = material.lower()
    kind = next((kind for kind, words in KINDS if re.search(words, text)), None)
    grade = re.search(GRADES, text)
    return kind and (kind, next((g for g in grade.groups() if g), None) if grade else None)


def measured(row):
    """The tightest places of a piece in mm: {hole, slot, edge, bridge}, None for what it doesn't have."""
    outline, openings, rounds = row["outline"], row["openings"], row["rounds"]
    rings = [outlines.ring(r) for r in rounds]
    out = {"hole": min((2 * r for *_, r in rounds), default=None), "slot": None, "edge": None, "bridge": None}
    least = lambda key, mm: out.update({key: mm if out[key] is None else min(out[key], mm)}) if mm < math.inf else None  # noqa: E731
    for loop in openings:
        least("slot", outlines.widths(loop, True)[0])
        least("bridge", outlines.widths(loop, False)[0])
        least("bridge", outlines.gap(loop, outline)[0])
    least("bridge", outlines.widths(outline, True)[0])
    least("slot", outlines.widths(outline, False)[0])
    for n, (u, v, r) in enumerate(rounds):
        least("edge", outlines.gap(rings[n], outline)[0])
        for x, y, q in rounds[n + 1 :]:
            least("edge", math.hypot(u - x, v - y) - r - q)
    boxes = [_box(loop) for loop in (*openings, *rings)]
    for n, loop in enumerate(openings):
        for m, other in enumerate((*openings, *rings)):
            apart = max(boxes[n][0] - boxes[m][2], boxes[m][0] - boxes[n][2], boxes[n][1] - boxes[m][3], boxes[m][1] - boxes[n][3])
            if m > n and (out["bridge"] is None or apart < out["bridge"]):
                least("bridge", outlines.gap(loop, other)[0])
    return out


def _box(loop):
    points = outlines.corners(loop)
    return min(p[0] for p in points), min(p[1] for p in points), max(p[0] for p in points), max(p[1] for p in points)


def _say(mm, unit, up=None):
    """A size in the person's unit. A limit is never said as less strict than it is."""
    if not up and sheets.exact(mm, unit).count("/"):
        return f"{sheets.exact(mm, unit)} in"
    if unit == "in":
        inches = mm / INCH
        return f"{(math.ceil(inches * 1000 - 1e-6) / 1000 if up else math.floor(inches * 1000 + 1e-6) / 1000 if up is False else inches):.3f}".rstrip("0").rstrip(".") + " in"
    return f"{(math.ceil(mm * 100 - 1e-6) / 100 if up else math.floor(mm * 100 + 1e-6) / 100 if up is False else mm):.2f}".rstrip("0").rstrip(".") + " mm"


def judge(row, unit):
    """{fits, wrong, other, unknown, read}: the services this piece is inside the limits of, what to change
    or to know before sending it to one, who doesn't sell it when another does, and what nobody published.
    `answers` has the same in parts, for the page: {is, service, text}. A material a service doesn't list
    is `unlisted`, which says less than being outside a limit."""
    out = {"fits": [], "wrong": [], "other": [], "unknown": [], "read": day(), "read_on": table()["read"], "answers": []}
    tell = lambda is_, service, text, **more: out["answers"].append({"is": is_, "service": service, "text": text, **more})  # noqa: E731
    kind = _listed(row["material"])
    names = {key: service["name"] for key, service in table()["services"].items()}
    entries = [e for e in table()["materials"] if kind and e["kind"] == kind[0] and (kind[1] is None or e["grade"] in (kind[1], None))]
    if not entries:
        out["unknown"].append(f"nurb has no published limits for {row['material']}, so nothing here is checked against a cutting service. Ask the one you choose.")
        tell("no_limits", None, _called(row["material"]))
        return out
    size, outside = measured(row), []
    for key, name in names.items():
        mine = [e for e in entries if e["service"] == key]
        rows_ = [r for e in mine for r in e["rows"]]
        if not rows_:
            outside.append((1, name, [f"{name} doesn't list {_called(row['material'])}."]))
            continue
        near = [r for r in rows_ if abs(r[0] * INCH - row["thick"]) <= max(0.1, 0.03 * row["thick"])]
        if not near:
            low = max((r[0] for r in rows_ if r[0] * INCH < row["thick"]), default=None)
            high = min((r[0] for r in rows_ if r[0] * INCH > row["thick"]), default=None)
            outside.append((1, name, [f"{name} doesn't list it {_say(row['thick'], unit)} thick. The nearest {'are' if low and high else 'is'} {' and '.join(_say(t * INCH, unit, True) for t in (low, high) if t)}.{_instead(key, kind[0], row['thick'])}"]))
            continue
        faults = min((_outside(r, row, size, name, unit) for r in near), key=len)
        if faults:
            outside.append((0, name, faults))
            continue
        out["fits"].append(name)
        tell("fits", name, "")
        if size["edge"] is not None and all(r[3] is None for r in near):
            out["unknown"].append(f"{name} doesn't publish how close a hole may be to an edge, so that isn't checked.")
            tell("unknown", name, "How close a hole is to an edge or another hole.")
    # A size to change says more than a service that doesn't have the material at all.
    for missing, name, whys in sorted(outside, key=lambda one: one[0]):
        out["other" if missing and out["fits"] else "wrong"] += whys
        tell("unlisted" if missing else "wrong", name, " ".join(whys))
    return out


def _instead(service, kind, thick):
    """A thin steel shim nobody cuts from plain steel is there in stainless."""
    if kind not in ("steel", "galvanized"):
        return ""
    has = any(e["service"] == service and e["kind"] == "stainless" and any(abs(r[0] * INCH - thick) <= max(0.1, 0.03 * thick) for r in e["rows"]) for e in table()["materials"])
    return " It lists stainless steel that thick." if has else ""


def _called(material):
    material = re.sub(r"^\s*[\d.][\d\-/.]*[\s-]*(inches|inch|in|mm|\"|″)(\s+thick)?\s+", "", material, flags=re.I)
    return material[0].lower() + material[1:] if material[1:2].islower() else material


def _outside(limits, row, size, name, unit):
    """What of this piece one row of the table doesn't allow, each as a sentence."""
    _, hole, slot, edge, bridge, small, big = limits
    out = []
    for key, limit, words in (
        ("hole", hole, "The smallest hole is {} wide, and {} asks for at least {} at this thickness."),
        ("slot", slot, "The narrowest slot is {} wide, and {} asks for at least {} at this thickness."),
        ("edge", edge, "A hole is {} from an edge or another hole, and {} asks for at least {}."),
        ("bridge", bridge, "The narrowest strip of material is {} wide, and {} asks for at least {}."),
    ):
        if limit is not None and size[key] is not None and size[key] < limit * INCH - 0.02:
            out.append(words.format(_say(size[key], unit, False), name, _say(limit * INCH, unit, True)))
    long, short = sorted(row["size"], reverse=True)
    if long > max(big) * INCH + 0.02 or short > min(big) * INCH + 0.02:
        out.append(f"It is {_pair(long, short, unit)}, and {name} lists up to {_pair(max(big) * INCH, min(big) * INCH, unit)}.")
    if long < max(small) * INCH - 0.02 or short < min(small) * INCH - 0.02:
        out.append(f"It is {_pair(long, short, unit)}, and {name} lists nothing smaller than {_pair(max(small) * INCH, min(small) * INCH, unit)}.")
    return out


def _pair(a, b, unit):
    return f"{_say(a, unit).split()[0]} × {_say(b, unit)}"
