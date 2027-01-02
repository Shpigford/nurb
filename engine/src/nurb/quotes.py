"""Whether a number in a design stands where the design says it was read.

A source is what it says, its link, and the words as they stand on the page. Two things are held
against that. Every number of a thing has to be in the words somebody quotes, which needs no
internet. And the words have to be on the page, which `pages.py` opens after a build, never during
one. What stands only in a drawing has the number of its page beside it, and there nurb can only say whether an agent looked
at it closely (`read_page.py`). That proves the words are there. It doesn't prove that they are about this pin or this version
of the part. Standard library only.
"""

import functools
import re

FAIL, WARN = "fail", "warn"
# {unit as written: (what it measures, how many)}. A big M is a million and a small one a thousandth.
_UNITS = {
    "V": {"v": 1, "vdc": 1, "volt": 1, "volts": 1, "mv": 1e-3},
    "A": {"a": 1, "amp": 1, "amps": 1, "ma": 1e-3, "milliamp": 1e-3, "milliamps": 1e-3, "ua": 1e-6},
    "O": {"ohm": 1, "ohms": 1, "ω": 1, "k": 1e3, "kohm": 1e3, "kohms": 1e3, "kω": 1e3},
    "W": {"w": 1, "watt": 1, "watts": 1, "mw": 1e-3},
}
UNITS = {word: (kind, size) for kind, words in _UNITS.items() for word, size in words.items()}
_MEANT = {0xB5: "u", 0x3BC: "u", 0x2126: "ω", 0x3A9: "ω", 0x2010: "-", 0x2011: "-", 0x2012: "-", 0x2013: "-", 0x2014: "-", 0x2212: "-", 0x223C: "~", 0xFF5E: "~"}
_UNSEEN = dict.fromkeys([0xAD, 0x200B, 0x200C, 0x200D, 0x200E, 0x200F, 0x2060, 0xFEFF])
# 3V3 is a name, a number keeps its sign and its "less than", and the rest is words. Chinese data sheets write （0.35）A.
_PIECE = re.compile(r"(?P<name>\b\d+[vV]\d+\b)|(?:(?P<sign>[<>≤≥±]=?)\s*)?(?P<minus>(?<![\w.)])-)?(?P<number>\d{1,3}(?:,\d{3})+(?!\d)|\d+(?:[.,]\d+)?)(?:\s*）?\s*(?P<unit>[^\W\d_]+))?|(?P<word>[^\W\d_]+)")
# Of a range only the last number has its unit: 3-5 V, 3.3 ~ 5.5 VDC, 150 to 370 mA.
_RANGE = re.compile(r"\s*(?:-|~|/|,|\.\.\.?|…|to|and|or)\s*", re.I)
FEWEST = 3  # words and numbers: "5 V" stands on every page
MOST = 400  # letters

FIELDS = {**dict.fromkeys(("volts", "low", "high", "reads", "empty"), ("V", 1)), **dict.fromkeys(("gives", "takes", "peak", "limit", "charges"), ("A", 1e-3)), "pulls_up": ("O", 1), "watts": ("W", 1)}


def _pieces(text):
    """(the text with one sign for each thing, [(match, value or None, (what it measures, its size) or None)]) for every
    number, name and word."""
    text, out = text.translate(_UNSEEN).translate(_MEANT), []
    for m in _PIECE.finditer(text):
        value = unit = None
        if raw := m["number"]:
            value = float(raw.replace(",", "") if re.fullmatch(r"\d{1,3}(,\d{3})+", raw) else raw.replace(",", "."))
            unit = ("O", 1e6) if m["unit"] in ("Mω", "Mohm", "Mohms") else UNITS.get((m["unit"] or "").lower())
        out.append((m, value, unit))
    return text, out


def tokens(text):
    """The words and numbers in order, as they compare: "3V", "3 V" and "3.0 volts" are one, 100 µA and 100 mA are not."""
    said = []
    for m, value, unit in _pieces(text)[1]:
        if value is None:
            said.append((m["name"] or m["word"]).lower())
            continue
        sign = (m["sign"] or "").replace("<=", "≤").replace(">=", "≥") + (m["minus"] or "")
        said.append(f"{sign}{value * unit[1]:.6g}{unit[0]}" if unit else f"{sign}{value:.6g}")
        if m["unit"] and not unit:
            said.append(m["unit"].lower())
    return said


def numbers(text):
    """{(what it measures, value)} for every number with a unit in these words. Of 3-5 V both have it."""
    text, pieces = _pieces(text)
    found, after = set(), None  # where the next number with a unit starts, and that unit
    for m, value, unit in reversed(pieces):
        if value is None:
            continue
        ends = m.start("unit") if m["unit"] and not unit else m.end()
        if unit is None and after and _RANGE.fullmatch(text[ends:after[0]]):
            unit = after[1]
        if unit:
            found.add((unit[0], f"{m['minus'] or ''}{value * unit[1]:.6g}"))
        after = (m.start(), unit) if unit else None
    return found


def problem(quote):
    """Why these can't be somebody's own words from a page, or None."""
    if not isinstance(quote, str) or not quote.strip():
        return "the third part of a source is the words as they stand on the page"
    if len(quote) > MOST:
        return f"quote only the line with the number, at most {MOST} letters"
    if len(tokens(quote)) < FEWEST:
        return f'"{quote}" is too short to be found: quote a few words around the number, as they stand on the page'
    return None


def web(link):
    return link.startswith(("https://", "http://"))


@functools.lru_cache(maxsize=8)
def _page(text):
    return f" {' '.join(tokens(text))} "


def stands(quote, text):
    """Is the quote on this page, the same words and numbers in the same order?"""
    return f" {' '.join(tokens(quote))} " in _page(text)


_SHOWN = {"V": ("V", 1), "A": ("mA", 1e3), "O": ("ohms", 1), "W": ("W", 1)}


def show(number):
    unit, size = _SHOWN[number[0]]
    return f"{float(number[1]) * size:g} {unit}"


def check(record, looked=None):
    """What is wrong with where the numbers come from. `looked` is {(link, quote): "found", "missing" or "closed"}, for
    what somebody has looked at. The rest nurb says nothing about."""
    found = []
    seen = set()
    for d, kind in record["devices"].items():
        if kind["name"] in seen:
            continue  # twelve servos are one thing that was read once
        seen.add(kind["name"])
        said = set()
        for what, link, *quote in kind["sources"]:
            # A page can be opened. What stands on a thing itself is in the design's own words.
            said |= numbers(quote[0]) if quote else set() if web(link) else numbers(what)
        unsure = " ".join(kind["unsure"])
        said |= numbers(unsure)
        missing = {}
        if kind.get("own") and ("A", f"{kind['own'] / 1000:.6g}") not in said:
            missing["A", f"{kind['own'] / 1000:.6g}"] = ["what it draws itself"]
        for p, it in kind["pins"].items():
            if re.search(rf"(?<![\w+-]){re.escape(p)}(?![\w+-])", unsure):
                continue
            for field, (measures, size) in FIELDS.items():
                if value := it.get(field):
                    number = measures, f"{value * size:.6g}"
                    if number not in said:
                        missing.setdefault(number, []).append(p)
        if missing:
            rows = [f"{show(number)} ({pins[0]}{f' and {len(pins) - 1} more' if len(pins) > 1 else ''})" for number, pins in missing.items()]
            found.append({
                "rule": "no_quote", "severity": WARN, "where": [f"{d}.{pins[0]}" for pins in missing.values() if pins[0] in kind["pins"]],
                "plain": f"Nobody quotes where these numbers of {kind['name']} come from: {', '.join(rows[:6])}{f' and {len(rows) - 6} more' if len(rows) > 6 else ''}.",
            })
        closed = set()  # said once for each page, however many numbers are from it
        for _, link, *quote in kind["sources"]:
            state = (looked or {}).get((link, *quote)) if quote else None
            where = {"where": [d]}
            if state == "missing":
                found.append({"rule": "not_in_source", "severity": FAIL, "plain": f"The page doesn't say \"{quote[0]}\", which {kind['name']} quotes from {link}. Look again{"" if len(quote) > 1 else ", and when it stands in a drawing there, add its page to the source"}.", **where})
            elif state == "unseen":
                found.append({"rule": "not_looked_at", "severity": WARN, "plain": f"\"{quote[0]}\" of {kind['name']} is read off a drawing, on page {quote[1]} of {link}, and nobody on this computer has looked at it twice.", **where})
            elif state == "closed" and link not in closed:
                closed.add(link)
                found.append({"rule": "source_closed", "severity": WARN, "plain": f"nurb couldn't read {link}, where numbers of {kind['name']} are from. Some sites don't let programs in. Take another page of the maker's, like the datasheet.", **where})
    return found
