"""Panels laid out on real sheets, in cuts a saw can make, and the numbers somebody cuts to.

Plain Python, for the serve, which never loads the kernel. A build says what each panel is
(`panels.py`). This lays them out and says each size the way the person reads it, and then
`check` cuts the sheet up again on its own and holds every piece against the 3D model.

A sheet is cut in the order a person can manage alone: across the whole sheet first, into
sections, then each section into strips along its length, then each strip into pieces. Every
cut runs from edge to edge of what is on the saw. Sizes are in mm, u along the sheet's
length, which is the way its grain runs, and v across it.
"""

import concurrent.futures
import functools
import math
import queue
import random
import re
import sys
import threading
import unicodedata
from fractions import Fraction

INCH = 25.4
SHEET = {"in": (96 * INCH, 48 * INCH), "mm": (2440.0, 1220.0)}
BLADE = {"in": INCH / 8, "mm": 3.0}
# Left on a section for squaring the end the first cut leaves, when the sheet has the room.
SPARE = INCH / 4
# The two ways of working out a size may differ by this.
AGREE = 0.1
# The most a round side of the model may be out for being drawn in flat facets.
SAG = 1.0
# A joint may open by this much, in mm, because sizes are rounded.
OPENS = 0.8
# What a strip and a piece have to be before a person can hold them through a table saw's cut.
NARROW = 2 * INCH
SHORT = 6 * INCH
# Less than this left across a section is worth a word before the first cut.
SLIM = INCH / 4
TRIES = 260
# Boards are sold by a name that is more than they measure: a 2×4 is 1-1/2 by 3-1/2 in. How wide each really is, and the lengths shops have.
LUMBER = re.compile(r"(?<![\d/.×x])\b([12456])\s*[×x]\s*(2|3|4|6|8|10|12)\b(?![\d/.]|\s*[×x]|\s*(?:ft|feet|foot|mm|cm|m|sheet)\b|')", re.I)
REALLY = {"2": 1.5, "3": 2.5, "4": 3.5, "6": 5.5, "8": 7.25, "10": 9.25, "12": 11.25}
LENGTHS = {"in": [feet * 12 * INCH for feet in (8, 10, 12, 16)], "mm": [2400.0, 3000.0, 3600.0, 4800.0]}
# Sold by the length like boards, in widths nobody can list, so one is as wide as what is made of it.
STRIP = re.compile(r"\b(mou?lding|lattice|trim|laths?|battens?|furring strips?|strip wood)\b", re.I)
NO_BOARD = re.compile(r"plywood|\bply\b|mdf|osb|melamine|particle|hardboard|acrylic|sheet|panel", re.I)


class Refused(ValueError):
    """Why there is no plan, in words for the person."""


# ---- sizes as somebody reads them ----


def unit_of(have, materials=()):
    """Inches or mm, and mm when nothing says which."""
    return said_unit(have, materials) or shown_in(have) or "mm"


def shown_in(have):
    """The unit the setup showed sizes in when they saved their tools. A machine picked there is saved without a size."""
    return have.get("shown_in") if have.get("tools") else None


def said_unit(have, materials=()):
    """What the person chose in Settings, or else what they write sizes in, or what the design's own materials say. None when nothing does."""
    if have.get("units") in ("in", "mm"):
        return have["units"]
    said = [row[key] for kind in ("tools", "materials") for row in have.get(kind, ()) for key in ("blade", "takes", "thickness", "sheet") if row.get(key)]
    for words in (said, [row["name"] for row in have.get("materials", ())], materials):
        inches = sum(bool(re.search(r"\d[\s-]*(in|ft|inch|\"|″)\b|\d[\"″]", text) or LUMBER.search(text)) for text in words)
        metric = sum(bool(re.search(r"\d[\s-]*(mm|cm|m)\b", text)) for text in words)
        if inches != metric:
            return "in" if inches > metric else "mm"
    return None


def steps(unit):
    """How finely a size can be said, the coarsest first: sixteenths to sixty-fourths, or whole to tenths of a mm."""
    return [INCH / 16, INCH / 32, INCH / 64] if unit == "in" else [1.0, 0.5, 0.1]


def rounded(mm, step):
    return round(mm / step) * step


def said(mm, unit, step):
    """31-1/2 or 800: a size to mark with a tape, without its unit."""
    if unit == "mm":
        return f"{rounded(mm, step):.1f}".removesuffix(".0")
    whole = Fraction(round(mm / step), round(INCH / step))
    n, rest = divmod(whole, 1)
    return f"{n}" if not rest else f"{rest}" if not n else f"{n}-{rest}"


def measured(mm, unit):
    """A thickness or a blade, which is measured with calipers: 0.703 or 17.9."""
    return f"{mm / INCH:.3f}".rstrip("0").rstrip(".") if unit == "in" else f"{mm:.2f}".rstrip("0").rstrip(".")


def exact(mm, unit):
    """A size as it is and never rounded to a step: "3/16" when it is that, else "0.188"."""
    if unit == "in":
        step = INCH / 64
        return said(mm, "in", step) if abs(mm / step - round(mm / step)) * step < 0.006 else f"{mm / INCH:.{4 if mm < 1.6 else 3}f}".rstrip("0").rstrip(".")
    return measured(mm, unit)


def about(mm, unit):
    """A size to tell a piece by, never one to cut to: sixteenths or whole mm, and finer for something small."""
    if unit == "in":
        return said(rounded(mm, INCH / 16), "in", INCH / 16) if mm >= INCH / 2 else exact(mm, "in")
    return said(rounded(mm, 1.0), "mm", 1.0) if mm >= 10 else said(rounded(mm, 0.1), "mm", 0.1)


def program_of(known, *names):
    """The program that goes with a machine, or None where its maker's own page doesn't name one."""
    return next((p["name"] for p in known["programs"] if any(re.search(p["words"], name or "", re.I) for name in names)), None)


def heard(text, unit):
    """The mm in a size this module wrote. The other half of `said`, on purpose not made from it."""
    found = re.fullmatch(r"(?:(\d+)-)?(\d+)/(\d+)|(\d+(?:\.\d+)?)", text.strip())
    if not found:
        raise ValueError(f"{text!r} is not a size")
    value = float(found[4]) if found[4] else int(found[1] or 0) + int(found[2]) / int(found[3])
    return value * (INCH if unit == "in" else 1.0)


# ---- how fine the sizes have to be ----


def _rounding(cut, joined, unit):
    """(step, how far a joint opens): the coarsest sizes that still go together.

    Rounding sizes one by one can add up. A shelf rounded up between two dividers rounded up
    is a shelf that doesn't go in. So the design is put together again from the rounded
    panels, pushed up against each other: wherever two met or had room beside each other,
    how much of that is left open or taken away. Too much, and the sizes are said more finely."""
    for step in steps(unit):
        off = max((abs(rounded(v, step) - v) for p in cut for v in p["size"]), default=0.0)
        opens = _opens(cut, joined, step)
        if opens <= OPENS / 2 and off <= OPENS:
            return step, max(opens, 0.0)
    return step, max(opens, 0.0)


def _solved(*args, **more):
    """SciPy's `linprog`. Its solver starts threads for whoever calls it, and on Windows one of them can end the whole process when
    the caller's own thread ends. The serve answers in threads that come and go, so there one thread that stays does it all."""
    from scipy.optimize import linprog

    if sys.platform != "win32":
        return linprog(*args, **more)
    _solver()
    done = concurrent.futures.Future()
    _to_solve.put((done, lambda: linprog(*args, **more)))
    return done.result()


_to_solve = queue.SimpleQueue()


@functools.cache
def _solver():
    def work():
        while True:
            done, solve = _to_solve.get()
            try:
                done.set_result(solve())
            except Exception as exc:
                done.set_exception(exc)

    threading.Thread(target=work, name="solver", daemon=True).start()


def _opens(cut, joined, step):
    """The least that some joint has to open, or some clearance to shrink, with every size rounded."""
    import numpy as np

    of = {piece: (p, np.array(at)) for p in cut for piece, at in zip(p["pieces"], p.get("at", ()))}
    ways = []
    for row in joined.get("meets", ()):
        way = np.array(row["way"])
        known = next((w for w in ways if abs(abs(w[0] @ way) - 1) < 1e-6), None)
        if known is None:
            ways.append(known := (way, []))
        a, b = (row["a"], row["b"]) if known[0] @ way > 0 else (row["b"], row["a"])
        known[1].append((a, b, row["gap"]))
    worst = 0.0
    for way, rows in ways:
        ids = sorted({p for a, b, _ in rows for p in (a, b)})
        grew = {}
        for piece in ids:
            p, at = of[piece]
            u, v, w = (abs(float(at[:3, k] @ way)) for k in range(3))
            # Square to its length or its width, it changes by what that was rounded by. A slanted one is left as drawn.
            grew[piece] = rounded(p["size"][0], step) - p["size"][0] if u > 0.9999 else rounded(p["size"][1], step) - p["size"][1] if v > 0.9999 else 0.0
        if not any(abs(g) > 1e-6 for g in grew.values()):
            continue
        # Each piece slides along this way by x and keeps its middle there. Every gap stays within `open` of what it was.
        n = len(ids)
        index = {piece: k for k, piece in enumerate(ids)}
        limits, bounds = [], []
        for a, b, gap in rows:
            line = np.zeros(n + 1)
            line[index[b]], line[index[a]] = 1.0, -1.0
            taken = (grew[a] + grew[b]) / 2
            up, down = line.copy(), -line
            up[n] = down[n] = -1.0
            if gap <= 0.5:  # they meet: open by no more than this, and never one inside the other
                limits += [up, np.append(-line[:n], 0.0)]
                bounds += [taken, -taken]
            else:  # room between them: it may grow, and shrink by no more than this
                limits.append(down)
                bounds.append(-taken)
        answer = _solved(np.append(np.zeros(n), 1.0), A_ub=np.array(limits), b_ub=np.array(bounds), bounds=[(None, None)] * n + [(0, None)])
        if not answer.success:
            return math.inf
        worst = max(worst, float(answer.x[n]))
    return worst


# ---- the layout ----


def _strips(items, room, blade, rng, trim, must=None):
    """Every strip a section `room` long could be cut into, from what is left: {width: [item, ...]} filled the longest first."""
    kinds = {}
    for item in items:
        for along, across in item["ways"]:
            if along <= room + 1e-6:
                kinds.setdefault(round(across, 3), []).append((along, across, item))
    out = []
    for width, fits in kinds.items():
        pool = sorted(fits, key=lambda f: -f[0] * (1 if rng is None else rng.uniform(0.7, 1.0)))
        if trim:
            pool += sorted((f for w, more in kinds.items() if width * 0.6 < w < width for f in more), key=lambda f: -f[0] * f[1])
        if must is not None:
            pool.sort(key=lambda f: f[2] is not must)
        used, strip, left = set(), [], room
        for along, across, item in pool:
            if id(item) not in used and along <= left + 1e-6:
                strip.append((along, across, item))
                used.add(id(item))
                left -= along + blade
        out.append({"width": max(a for _, a, _ in strip), "items": strip, "area": sum(a * b for a, b, _ in strip)})
    return out


def _section(items, first, room, across, blade, rng, trim):
    """One section as long as `first`, with the strips that fill the sheet's width best. None when it doesn't fit."""
    along = min((a for a, b in first["ways"] if a <= room + 1e-6 and b <= across + 1e-6), default=None) if rng is None or rng.random() < 0.8 else max((a for a, b in first["ways"] if a <= room + 1e-6 and b <= across + 1e-6), default=None)
    if along is None:
        return None
    left, rest, chosen = across, list(items), []
    must = first
    while True:
        strips = [s for s in _strips(rest, along, blade, rng, trim, must) if s["width"] <= left + 1e-6]
        if must is not None:
            strips = [s for s in strips if any(i is must for _, _, i in s["items"])]
        if not strips:
            if must is not None:
                return None
            break
        def worth(s):
            after = left - s["width"] - blade
            # A strip that leaves just the room for another is worth more than one that leaves a sliver.
            fit = 1.0 if after < 1 or any(o["width"] <= after for o in strips if o is not s) else 0.9
            return s["area"] / (s["width"] * along) * fit * (s["width"] ** 0.5) * (1 if rng is None else rng.uniform(0.6, 1.0))
        best = max(strips, key=worth)
        chosen.append(best)
        gone = {id(i) for _, _, i in best["items"]}
        rest = [i for i in rest if id(i) not in gone]
        left -= best["width"] + blade
        must = None
        if left <= 0:
            break
    return {"long": along, "blade": blade, "strips": sorted(chosen, key=lambda s: -s["width"])}, rest


def _try(items, sheet, blade, spare, rng, trim):
    """One go at all of it: [[section, ...], ...] a list for each sheet, or None when something fits no sheet."""
    length, across = sheet
    left, sheets = list(items), []
    while left:
        room, sections = length, []
        while left:
            order = sorted(left, key=lambda i: -max(a for a, _ in i["ways"]) * (1 if rng is None else rng.uniform(0.75, 1.0)))
            made = next((m for first in order[: 1 if rng is None else 3] + order[1:] if (m := _section(left, first, room, across, blade, rng, trim))), None)
            if made is None:
                break
            section, left = made
            # Room to square the end that the cut across the sheet leaves, unless this is all the sheet there is.
            section["cut"] = min(section["long"] + spare, room)
            sections.append(section)
            room -= section["cut"] + blade
        if not sections:
            return None
        sheets.append(sections)
    return sheets


def _score(sheets, sheet):
    """Fewest sheets, then the most left in one piece on the last one, then the fewest cuts."""
    used = sum(s["cut"] for s in sheets[-1])
    cuts = sum(1 + len(section["strips"]) + sum(len(s["items"]) for s in section["strips"]) for sections in sheets for section in sections)
    # A section with next to nothing left over leaves no room for a rough edge or a thicker blade.
    tight = sum(_spare(section, sheet[1]) < SLIM for sections in sheets for section in sections)
    return len(sheets), tight, round(used / sheet[0], 2) * 40 + cuts


def _spare(section, across):
    """What is left across a section once its strips are cut, or a lot when there is nothing to cut off."""
    left = across - sum(s["width"] for s in section["strips"]) - section["blade"] * (len(section["strips"]) - 1)
    return left if left > 0.01 else math.inf if len(section["strips"]) == 1 else 0.0


def _best(items, sheet, blade):
    found = None
    for spare in (SPARE, 0.0):
        for trim in (False, True):
            rng = random.Random(7)  # the same panels always give the same sheet
            for n in range(TRIES):
                sheets = _try(items, sheet, blade, spare, rng if n else None, trim)
                if sheets is None:
                    return None
                score = _score(sheets, sheet)
                if found is None or score[:1] < found[0][:1] or (score < found[0] and found[2:] == (spare, trim)):
                    found = score, sheets, spare, trim
            area = sum(math.prod(i["ways"][0]) for i in items)
            if found[0][:2] == (max(1, math.ceil(area / math.prod(sheet))), 0):
                return found[1]  # no other way can use fewer
    return found[1]


def _place(sections, sheet, blade, stock):
    """One sheet as pieces with their places, and its cuts in the order to make them."""
    length, across = sheet
    pieces, cuts, offcuts = [], [], []
    x = 0.0
    rips, lengths = [], []
    for n, section in enumerate(sections, 1):
        board = f"section {n}"
        last = length - x
        # A sliver at the end of the sheet isn't worth a cut across it. The last section is all that is left.
        if n < len(sections) or last - section["cut"] > blade + SHORT:
            cuts.append({"kind": "across", "from": "sheet" if n == 1 else "rest", "at": section["cut"], "gives": board, "line": [x + section["cut"], 0.0, x + section["cut"], across]})
            deep = section["cut"]
        else:
            deep = last  # what is left of the sheet is this section
        y = 0.0
        for m, strip in enumerate(section["strips"], 1):
            of = f"{board} strip {m}"
            if across - y - strip["width"] > 1e-6:
                rips.append({"kind": "rip", "from": board, "at": strip["width"], "gives": of, "line": [x, y + strip["width"], x + deep, y + strip["width"]]})
                tall = strip["width"]
            else:
                tall = across - y
            at = x
            for along, wide, item in strip["items"]:
                piece = {"letter": item["letter"], "u": at, "v": y, "along": along, "across": wide, "turned": (along, wide) != item["ways"][0]}
                pieces.append(piece)
                if x + deep - at - along > 1e-6:
                    lengths.append({"kind": "length", "from": of, "at": along, "gives": item["letter"], "line": [at + along, y, at + along, y + tall]})
                if tall - wide > 1e-6:
                    lengths.append({"kind": "trim", "from": item["letter"], "at": wide, "gives": item["letter"], "line": [at, y + wide, at + along, y + wide]})
                at += along + blade
            if x + deep - at > SHORT:
                offcuts.append([at, y, x + deep - at, tall])
            y += strip["width"] + blade
        if across - y > NARROW:
            offcuts.append([x, y, deep, across - y])
        x += deep + blade
    if length - x > SHORT:
        offcuts.append([x, 0.0, length - x, across])
    return {**stock, "size": [length, across], "blade": blade, "pieces": pieces, "cuts": cuts + rips + lengths, "offcuts": offcuts}


def _lengths(alongs, long, blade):
    """Which pieces come from which board, [[index, ...], ...], on as few boards as a few hundred tries find.
    A board that gives more than one piece keeps a little for squaring its end."""
    rng, best = random.Random(7), None
    order = sorted(range(len(alongs)), key=lambda i: -alongs[i])
    for _ in range(TRIES):
        boards = []
        for i in order:
            at = next((b for b in boards if b["room"] >= alongs[i]), None)
            if at is None:
                boards.append(at := {"room": long - SPARE, "on": []})
            at["on"].append(i)
            at["room"] -= alongs[i] + blade
        if best is None or len(boards) < len(best):
            best = [b["on"] for b in boards]
        rng.shuffle(order)
    return best


def _boarded(items, sheet, blade):
    """Pieces as wide as their boards, laid end to end, the way `_best` answers for a sheet."""
    long, wide = sheet
    out = []
    for on in _lengths([i["ways"][0][0] for i in items], long, blade):
        mine = sorted((items[k] for k in on), key=lambda i: (-i["ways"][0][0], i["letter"]))
        out.append([{"long": long, "cut": long, "blade": blade, "strips": [{"width": wide, "items": [(*i["ways"][0], i) for i in mine]}]}])
    return out


def _board(stock, unit, blade, row=None):
    """The board these pieces are cut from, {"mm", "said", "known"}, or None for a sheet. It is as wide as it
    comes, so nothing is ripped, and of the lengths a shop has the one that wastes the least."""
    if NO_BOARD.search(stock["material"]):
        return None
    named, strip = LUMBER.search(stock["material"]), STRIP.search(stock["material"])
    if not (named or strip):
        return None
    pieces = [(size[1], size[0]) if p["grain"] == "short" else tuple(size) for p in stock["panels"] for size in [p["size"]] for _ in p["pieces"]]
    widths = [across for _, across in pieces]
    wide = REALLY[named[2]] * INCH if named else max(widths)
    if max(widths) > wide + 1 or not named and max(widths) - min(widths) > 1:
        return None

    if row and row.get("sheet"):
        size = _sheet_size(row, unit)
        return {**size, "mm": (size["mm"][0], wide)}
    fits = [long for long in LENGTHS[unit] if long >= max(along for along, _ in pieces)]
    if not fits:
        return None
    # The longest ones go on no car, so only for a piece that needs one.
    long = min(fits[:-1] or fits, key=lambda long: (round(len(_lengths([along for along, _ in pieces], long, blade)) * long), long))
    return {"mm": (long, wide), "said": f"{long / INCH / 12:g} ft" if unit == "in" else f"{long / 1000:g} m", "known": False}


def stocks_of(cut, have):
    """(unit, blade, the blade as they wrote it, its saw, [stock, ...]): what the panels are cut from and with,
    each stock with what the person has said about it. The one that is most of the job comes first."""
    unit = unit_of(have, [p["material"] for p in cut])
    stocks = []
    for p in cut:
        if "thick" not in p:
            continue
        stock = next((s for s in stocks if s["material"].casefold() == p["material"].casefold() and abs(s["thick"] - p["thick"]) < AGREE), None)
        if stock is None:
            stocks.append(stock := {"material": p["material"], "thick": p["thick"], "panels": []})
        stock["panels"].append(p)
    stocks.sort(key=lambda s: -sum(math.prod(p["size"]) * len(p["pieces"]) for p in s["panels"]))
    rows = [owned_sheet(have, stock) for stock in stocks]
    for stock, row in zip(stocks, rows):
        board = _board(stock, unit, _blade(have, unit)[0], row)
        size = board or _sheet_size(row, unit)
        stock.update(thing="board" if board else "sheet", sheet=list(size["mm"]), sheet_said=size["said"], sheet_known=size["known"], owned=row and row["name"])
        # One row can't have measured two thicknesses: it is the one it is closest to.
        off = lambda s: abs((_thickness(row, s, unit)["measured"] or 0) - s["thick"])  # noqa: B023, E731
        mine = row is None or stock is min((s for s, r in zip(stocks, rows) if r is row), key=off)
        stock.update(_thickness(row if mine else None, stock, unit))
    return unit, *_blade(have, unit), stocks


def plan(cut, joined, have):
    """The whole plan for a design, or Refused. `cut` and `joined` are what its build said, and
    `have` is what the person owns, from `owned.read`."""
    if not cut:
        raise Refused("Nothing in this design is cut from sheet.")
    for p in cut:
        if "problem" in p:
            raise Refused(f"{p['name']}: {p['problem']}.")
    unit, blade, said_blade, saw, stocks = stocks_of(cut, have)
    step, opens = _rounding(cut, joined or {}, unit)
    sheets, notes = [], []
    for stock in stocks:
        size = {"mm": tuple(stock["sheet"]), "said": stock["sheet_said"]}
        items = []
        if stock["thing"] == "board":
            # Rounding may leave a hair of the board's width, and nobody rips that off.
            most = max(rounded(p["size"][0 if p["grain"] == "short" else 1], step) for p in stock["panels"])
            stock["sheet"][1] = most if abs(most - stock["sheet"][1]) < 1.5 else stock["sheet"][1]
            size["mm"] = tuple(stock["sheet"])
        for p in stock["panels"]:
            along, across = (rounded(v, step) for v in p["size"])
            ways = {"long": [(along, across)], "short": [(across, along)], "any": [(along, across), (across, along)]}[p["grain"]]
            fits = [(a, b) for a, b in ways if a <= size["mm"][0] + 1e-6 and b <= size["mm"][1] + 1e-6]
            if not fits:
                turned = p["grain"] != "any" and along <= size["mm"][0] and across <= size["mm"][1] or p["grain"] == "long" and across <= size["mm"][0] and along <= size["mm"][1]
                raise Refused(
                    f"{p['name']} is {said(along, unit, step)} × {said(across, unit, step)} {unit}, and a {size['said']} {stock['thing']} is too small for it"
                    + (" with its grain that way. Turn the grain, or make it from two pieces." if turned else ". Make it smaller, or in two pieces.")
                )
            p["ways"] = fits
            items += [{"letter": p["letter"], "ways": fits} for _ in p["pieces"]]
        laid = (_boarded if stock["thing"] == "board" else _best)(items, size["mm"], blade)
        if laid is None:
            raise Refused(f"nurb could not lay the {stock['material']} panels out on a {size['said']} {stock['thing']}.")
        for n, sections in enumerate(laid, 1):
            sheets.append(_place(sections, size["mm"], blade, {"material": stock["material"], "thick": stock["thick"], "thing": stock["thing"], "of": len(laid), "n": n}))
    placed = {}
    for n, sheet in enumerate(sheets, 1):
        sheet["number"] = n
        for piece in sheet["pieces"]:
            placed.setdefault(piece["letter"], piece["turned"])
        _numbered(sheet)
        sheet["notes"] = _hard(sheet, have, unit, step)
    out = {
        "unit": unit, "step": step, "opens": opens, "blade": blade, "blade_said": said_blade, "saw": saw, "mine": saw_of(have),
        "stocks": [{k: v for k, v in s.items() if k != "panels"} | {"letters": [p["letter"] for p in s["panels"]]} for s in stocks],
        "panels": [{("_at" if k == "at" else k): v for k, v in p.items() if k != "ways"} | {"turned": p["grain"] == "any" and placed[p["letter"]]} for p in cut], "sheets": sheets, "notes": notes,
    }
    return out


def _numbered(sheet):
    """Cut 1, 2, 3 for the ones across the whole sheet, which are drawn, and the order of the rest."""
    for n, c in enumerate(sheet["cuts"], 1):
        c["n"] = n


# ---- what the person has ----


def _key(text):
    return re.sub(r"[^\w/.]+", " ", unicodedata.normalize("NFC", text).lower()).strip()


def owned_sheet(have, stock):
    """The person's own sheet that this material is: by its name, or by the size and the kind in it."""
    rows = have.get("materials", ())
    wanted = _key(stock["material"])
    if wanted and (row := next((r for r in rows if _key(r["name"]) == wanted), None)):
        return row

    def nominal(text):
        found = re.search(r"(\d+/\d+|\d+(?:\.\d+)?)[\s-]*(in|inch|mm|\"|″)", text.lower())
        return (found[1], "mm" if found[2] == "mm" else "in") if found else None

    kinds = ("plywood", "mdf", "osb", "melamine", "particle", "hardboard", "acrylic", "cardboard", "leather", "cork", "felt")

    def kind(text):
        text = text.lower()
        return next((k for k in kinds if k in text), "plywood" if re.search(r"\bply\b", text) else None)

    size = nominal(stock["material"])
    same = [r for r in rows if kind(r["name"]) and kind(r["name"]) == kind(stock["material"]) and nominal(r["name"]) == size and size]
    return same[0] if len(same) == 1 else None


def _sheet_size(row, unit):
    from . import owned

    if row and row.get("sheet"):
        text, mm = owned.sizes(row["sheet"])
        return {"mm": (max(mm), min(mm)), "said": text, "known": True}
    return {"mm": SHEET[unit], "said": "4 × 8 ft" if unit == "in" else "2440 × 1220 mm", "known": False}


def _blade(have, unit):
    """(mm, as text, the saw's name): the widest cut of the saws they have, because a gap too wide wastes a
    hair and one too narrow makes the last piece short."""
    from . import owned

    saws = [(owned.sizes(t["blade"]), t["name"]) for t in have.get("tools", ()) if t.get("blade") and "saw" in t["name"].lower()]
    if not saws:
        return BLADE[unit], None, None
    (text, mm), name = max(saws, key=lambda s: s[0][1][0])
    return mm[0], text, name


# The saws nurb has a drawing of, by the words people use, the one to show first in front.
SAWS = (("table-saw", r"table ?saw"), ("circular-saw", r"circular ?saw|track ?saw|skil ?saw"), ("jigsaw", r"jig ?saw"), ("hand-saw", r"hand ?saw|pull ?saw|panel ?saw"), ("band-saw", r"band ?saw"), ("other", r"\b(?!chain|see)[a-z]*saws?\b(?<!hole saw)(?<!hole saws)"))
# "Saw" is what a blade width was kept under while nobody had said which one it is.
PLAIN_SAW = re.compile(r"(my |a |the )?saw", re.I)


def saw_of(have):
    """{name, kind, takes}: the saw Make shows, or None while nobody has said which one they have."""
    from . import owned

    # A hole saw or a chainsaw cuts no sheet.
    rank = lambda t: next((n for n, (_, words) in enumerate(SAWS) if re.search(words, t["name"], re.I)), None)  # noqa: E731
    saws = [t for t in have.get("tools", ()) if rank(t) is not None and not PLAIN_SAW.fullmatch(t["name"])]
    if not saws:
        return None
    mine = min(saws, key=rank)
    kind = SAWS[rank(mine)][0]
    return {"name": mine["name"], "kind": kind, "takes": owned.sizes(mine["takes"])[0] if kind == "table-saw" and mine.get("takes") else None}


def _thickness(row, stock, unit):
    """What is known about the real sheet against the one the design was drawn for."""
    from . import owned

    if not row or not row.get("thickness"):
        return {"measured": None}
    text, mm = owned.sizes(row["thickness"])
    return {"measured": mm[0], "measured_said": text, "measured_on": row.get("measured"), "differs": abs(mm[0] - stock["thick"]) > AGREE}


def _hard(sheet, have, unit, step):
    """What to know at one cut, on that cut: a strip or a piece too small to hold, and one too big for the saw."""
    from . import owned

    tools = {t["name"].lower(): t for t in have.get("tools", ())}
    table = next((t for name, t in tools.items() if "table saw" in name), None)
    widest = owned.sizes(table["takes"])[1][0] if table and table.get("takes") else None
    out = []
    slim = {}
    for c in sheet["cuts"]:
        if c["kind"] == "rip":
            slim[c["from"]] = c
    slim = [(sheet["size"][1] - c["line"][1], c) for c in slim.values() if 0.01 < sheet["size"][1] - c["line"][1] < SLIM]
    if slim:
        left, c = min(slim, key=lambda row: row[0])
        out.append({"cuts": [c["n"]], "text": f"{c['from'][0].upper()}{c['from'][1:]} uses almost the whole {sheet.get('thing', 'sheet')}, with {said(left, unit, INCH / 32 if unit == 'in' else 0.5)} {unit} to spare. Measure your sheet and your blade before you cut it."})
    narrow = [c for c in sheet["cuts"] if c["kind"] in ("rip", "trim") and c["at"] < NARROW - 1e-6]
    short = [c for c in sheet["cuts"] if c["kind"] == "length" and c["at"] < SHORT - 1e-6]
    size = lambda c: said(c["at"], unit, step)  # noqa: E731
    if narrow:
        out.append({"cuts": [c["n"] for c in narrow], "text": f"The {size(narrow[0])} {unit} strip is too narrow to hold by hand. Use a push stick, or cut it from a wider strip clamped down."})
    if short:
        out.append({"cuts": [c["n"] for c in short], "text": f"{_and(dict.fromkeys(c['gives'] for c in short))} {'is' if len({c['gives'] for c in short}) == 1 else 'are'} too short to hold by hand. Clamp the strip and cut the piece off its end."})
    if widest:
        wide = [c for c in sheet["cuts"] if c["kind"] == "rip" and c["at"] > widest + 1e-6]
        if wide:
            other = next((t["name"].lower() for name, t in tools.items() if "circular" in name or "track" in name), None)
            how = f"your {other} and a straight edge" if other else "a circular saw and a straight edge, or have the shop cut it"
            out.append({"cuts": [c["n"] for c in wide], "text": f"The {size(wide[0])} {unit} cut is wider than your table saw takes ({table['takes']}). Use {how}."})
    return out


def _and(words):
    words = list(words)
    return " and ".join([", ".join(words[:-1]), words[-1]] if len(words) > 1 else words)


# ---- the same numbers, worked out again ----


def check(plan, glb):
    """Raises Refused unless the plan, cut by cut, gives the pieces the 3D model is made of.

    Nothing here asks the code that made the plan. The sheet is cut up from the list of cuts
    alone, and each panel is measured on the model's triangles, not on the solid it was read from."""
    model = _model(glb, plan["panels"])
    unit, step = plan["unit"], plan["step"]
    wrong = lambda why: Refused(f"nurb works every size out twice, and two of them don't agree: {why}. So there is nothing to cut to yet. Ask for a change in the chat, and nurb tries again.")  # noqa: E731

    listed = {p["letter"]: len(p["pieces"]) for p in plan["panels"]}
    drawn = {letter: len(ones) for letter, ones in model.items()}
    if listed != drawn:
        raise wrong("the list doesn't have the same panels as the design")
    for p in plan["panels"]:
        for solid in model[p["letter"]]:
            solid["sag"] = _sag(p, solid)
            for what, mine, its, sag in zip(("length", "width", "thickness"), (*p["size"], p["thick"]), solid["size"], (solid["sag"], solid["sag"], 0)):
                if not -AGREE <= mine - its <= AGREE + 2 * sag:
                    raise wrong(f"the {what} of {p['name']} is {mine:.2f} mm on the list and {its:.2f} mm in the design")
            _described(p, solid, wrong)
    count = dict.fromkeys(listed, 0)
    stock_of = {letter: s for s in plan["stocks"] for letter in s["letters"]}
    for sheet in plan["sheets"]:
        boards = recut(sheet, wrong)
        for piece in sheet["pieces"]:
            letter = piece["letter"]
            if letter not in count:
                raise wrong(f"{letter} is on a sheet and not on the list")
            count[letter] += 1
            at = next((k for k, b in enumerate(boards) if all(abs(b[i] - piece[key]) <= AGREE for i, key in enumerate(("u", "v", "along", "across")))), None)
            if at is None:
                raise wrong(f"the cuts on sheet {sheet['number']} don't give panel {letter}")
            del boards[at]
            p = next(p for p in plan["panels"] if p["letter"] == letter)
            want = sorted(heard(said(v, unit, step), unit) for v in p["size"])
            if any(abs(a - b) > AGREE for a, b in zip(sorted((piece["along"], piece["across"])), want)):
                raise wrong(f"panel {letter} is one size on the list and another on sheet {sheet['number']}")
            if any(not -step / 2 - 1e-6 <= a - b <= step / 2 + 2 * model[letter][0]["sag"] + 1e-6 for a, b in zip(want, sorted(model[letter][0]["size"][:2]))):
                raise wrong(f"the size to cut {letter} to is not the size it is in the design")
            long = p["size"][0] >= p["size"][1] and abs(piece["along"] - max(want)) <= AGREE
            if p["grain"] != "any" and abs(want[0] - want[1]) > AGREE and long != (p["grain"] == "long"):
                raise wrong(f"the grain of panel {letter} runs the wrong way on sheet {sheet['number']}")
            if stock_of[letter]["material"] != sheet["material"] or abs(sheet["thick"] - p["thick"]) > AGREE:
                raise wrong(f"panel {letter} is on a sheet of something else")
        _clear(sheet, wrong)
    if count != listed:
        raise wrong("a panel on the list is on no sheet")
    return plan


def recut(sheet, wrong=Refused):
    """The boards left after the sheet's cuts are made in their order, [[u, v, along, across]]. A cut says
    which board it is in and how far from its near edge the blade goes, and the blade takes its width."""
    length, across = sheet["size"]
    boards, blade = {"rest": [0.0, 0.0, length, across]}, sheet["blade"]

    def board(name):
        # "section 2 strip 3" is what is left of section 2 when no cut made it, and the last section is what is left of the sheet.
        while name not in boards and " strip " in name:
            name = name.split(" strip ")[0]
        return name if name in boards else "rest"

    out = []
    for c in sheet["cuts"]:
        name = board("rest" if c["kind"] == "across" else c["from"])
        if c["kind"] == "trim":
            # The piece just cut off, or the end of its strip.
            k = next((k for k in range(len(out) - 1, -1, -1) if out[k][4] == c["from"] and abs(out[k][0] - c["line"][0]) < 1e-3 and abs(out[k][1] + c["at"] - c["line"][1]) < 1e-3), None)
            if k is None:
                name = next((n for n, b in boards.items() if abs(b[0] - c["line"][0]) < 1e-3 and abs(b[1] + c["at"] - c["line"][1]) < 1e-3), None)
                if name is None:
                    raise wrong("a cut is in a board that isn't there")
                u, v, a, w = boards.pop(name)
            else:
                u, v, a, w, _ = out.pop(k)
            if w - c["at"] < -1e-6:
                raise wrong("a cut is outside its board")
            out.append([u, v, a, c["at"], c["from"]])
            continue
        u, v, a, w = boards[name]
        size = a if c["kind"] in ("across", "length") else w
        if not 0 < c["at"] <= size + 1e-6:
            raise wrong("a cut is outside its board")
        rest = max(0.0, size - c["at"] - blade)
        if abs((u if c["kind"] in ("across", "length") else v) + c["at"] - c["line"][0 if c["kind"] in ("across", "length") else 1]) > AGREE:
            raise wrong(f"cut {c['n']} is drawn in one place and measured to another")
        if c["kind"] in ("across", "length"):
            off, boards[name] = [u, v, c["at"], w], [u + c["at"] + blade, v, rest, w]
        else:
            off, boards[name] = [u, v, a, c["at"]], [u, v + c["at"] + blade, a, rest]
        if c["kind"] == "length":
            out.append([*off, c["gives"]])
        else:
            boards[c["gives"]] = off
        # The board, what came off and the blade have to add up to what was there.
        if abs(c["at"] + blade + rest - size) > AGREE and size - c["at"] > blade:
            raise wrong("the cuts across a board don't add up to it")
    return [b[:4] for b in out] + [b for b in boards.values() if b[2] > 1e-6 and b[3] > 1e-6]


def _clear(sheet, wrong):
    """No panel off the sheet, and none closer to another than the blade is wide."""
    length, across = sheet["size"]
    ones = sheet["pieces"]
    for n, p in enumerate(ones):
        if p["u"] < -1e-6 or p["v"] < -1e-6 or p["u"] + p["along"] > length + 1e-6 or p["v"] + p["across"] > across + 1e-6:
            raise wrong(f"panel {p['letter']} is over the edge of the sheet")
        for q in ones[n + 1 :]:
            apart = max(q["u"] - p["u"] - p["along"], p["u"] - q["u"] - q["along"], q["v"] - p["v"] - p["across"], p["v"] - q["v"] - q["across"])
            if apart < sheet["blade"] - 1e-6:
                raise wrong(f"there is no room for the blade between {p['letter']} and {q['letter']}")


def _model(glb, listed=()):
    """{letter: [{size: (length, width, thickness), ...}]} measured on the model's triangles."""
    import numpy as np

    from . import instructions

    leaves, _ = instructions._leaves(glb)
    if set(leaves) == {""} and len(listed) == 1:  # a panel in a part file of its own, which places nothing
        leaves = {listed[0]["pieces"][0]: {**leaves[""], "how": "sheet", "letter": listed[0]["letter"]}}
    out = {}
    for piece, leaf in leaves.items():
        if leaf.get("how") != "sheet":
            continue
        points = np.concatenate([np.asarray(m.vertices, dtype=float) for _, m in leaf["meshes"]])
        corners = np.concatenate([np.asarray(m.triangles, dtype=float) for _, m in leaf["meshes"]])
        normal = np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0])
        area = np.linalg.norm(normal, axis=1)
        keep = area > 1e-9
        normal, area = normal[keep] / area[keep, None], area[keep] / 2
        # A few countersinks are thousands of slivers. Every triangle against every other is too many then, and
        # the biggest ones say which way the panel lies. The biggest one alone can be on its edge.
        most = np.argsort(area, kind="stable")[-4000:]
        normal, area = normal[most], area[most]
        face = normal[np.argmax((np.abs(normal @ normal.T) > 0.99999) @ area)]
        # Of its sides, the way most of their area looks. A slanted one counts by where it leans.
        side = np.abs(normal @ face) < 0.99
        ways, much = normal[side] - np.outer(normal[side] @ face, face), area[side]
        ways /= np.linalg.norm(ways, axis=1)[:, None]
        flat = np.abs(ways @ ways.T)
        way = ways[np.argmax((flat > 0.99999) @ much + (flat < 1e-4) @ much)]
        other = np.cross(face, way)
        across = sorted((float(np.ptp(points @ way)), float(np.ptp(points @ other))), reverse=True)
        volume = float(abs(sum(np.einsum("ij,ij->i", m.triangles[:, 0], np.cross(m.triangles[:, 1], m.triangles[:, 2])).sum() for _, m in leaf["meshes"])) / 6)
        out.setdefault(leaf["letter"], []).append({"piece": piece, "size": (*across, float(np.ptp(points @ face))), "points": points, "volume": volume})
    return out


def _views(p, solid):
    """The model's points in the panel's own frame. Another piece of the same letter can lie the other way round."""
    import numpy as np

    at = np.array(dict(zip(p["pieces"], p["_at"]))[solid["piece"]])
    local = (np.linalg.inv(at) @ np.c_[solid["points"], np.ones(len(solid["points"]))].T).T[:, :3]
    for flip_u, flip_v in [(False, False)] if solid["piece"] == p["pieces"][0] else [(a, b) for a in (False, True) for b in (False, True)]:
        q = local.copy()
        if flip_u:
            q[:, 0] = p["size"][0] - q[:, 0]
        if flip_v:
            q[:, 1] = p["size"][1] - q[:, 1]
        yield q


def _sag(p, solid):
    """How far the model's flat facets can fall short of the round sides on the list. The points of the
    facets have to lie on every one of those arcs, all along it, or this is 0 and the sizes have to agree as they are."""
    import numpy as np

    outline = p["outline"]
    arcs = [(c, outline[(n + 1) % len(outline)]) for n, c in enumerate(outline) if len(c) > 2]
    if not arcs or "_at" not in p:
        return 0.0
    best = None
    for q in _views(p, solid):
        worst = 0.0
        for (u, v, cu, cv, r, way), after in arcs:
            off = q[:, :2] - (cu, cv)
            on = off[np.abs(np.linalg.norm(off, axis=1) - r) <= AGREE / 5]
            start = math.atan2(v - cv, u - cu)
            sweep = (math.atan2(after[1] - cv, after[0] - cu) - start) * way % (2 * math.pi) or 2 * math.pi
            along = (np.arctan2(on[:, 1], on[:, 0]) - start) * way % (2 * math.pi)
            gap = float(np.diff(np.sort(np.r_[0.0, along[along < sweep], sweep])).max())
            worst = max(worst, r * (1 - math.cos(min(gap, math.pi) / 2)))
        best = worst if best is None else min(best, worst)
    return best if best <= SAG else 0.0


def _described(p, solid, wrong):
    """Is each corner and each hole on the list where the model has one, and does it all weigh the same?"""
    import manifold3d
    import numpy as np

    from . import outlines

    if "_at" not in p:
        return
    fits = False
    for q in _views(p, solid):
        near = lambda u, v: float(np.linalg.norm(q[:, :2] - (u, v), axis=1).min())  # noqa: B023, E731
        good = all(near(*c[:2]) <= AGREE for loop in (p["outline"], *p["openings"], *(g["loop"] for g in p["grooves"])) for c in loop)
        for hole in p["holes"]:
            off = q[:, :2] - hole["at"]
            on = off[np.abs(np.linalg.norm(off, axis=1) - hole["d"] / 2) <= AGREE]
            good = good and len(set((np.degrees(np.arctan2(on[:, 1], on[:, 0])) % 360 // 60).astype(int))) == 6
        fits = fits or good
    if not fits:
        raise wrong(f"a corner or a hole of {p['name']} isn't where the design has it")
    if p["slants"] or p["eased"]:
        return

    def area(loop):
        ring = np.array(outlines.corners(loop, 0.02))
        return abs(float((ring[:, 0] * np.roll(ring[:, 1], -1) - np.roll(ring[:, 0], -1) * ring[:, 1]).sum())) / 2

    ring = lambda loop: manifold3d.CrossSection([np.array(outlines.corners(loop, 0.02))], manifold3d.FillRule.NonZero)  # noqa: E731
    gone = manifold3d.CrossSection()
    for loop in p["openings"]:
        gone += ring(loop)
    whole = (area(p["outline"]) - gone.area()) * p["thick"]
    for side in ("front", "back"):
        # The deepest first, so what a shallower one shares with it, or with an opening, comes off once.
        cut = gone
        for g in sorted((g for g in p["grooves"] if g["face"] == side), key=lambda g: -g["deep"]):
            whole -= (ring(g["loop"]) - cut).area() * g["deep"]
            cut = cut + ring(g["loop"])
    # A hole through a groove, a countersink and what screws take from the edges are small beside this.
    round_ = sum(2 * math.pi * c[4] for c in p["outline"] if len(c) > 2) * solid.get("sag", 0.0) * p["thick"]
    small = round_ + sum(math.pi * (h.get("wide", h["d"]) / 2) ** 2 * p["thick"] for h in p["holes"]) + p["edge_holes"] * 60 * 30
    if not whole - small - 0.002 * whole <= solid["volume"] <= whole * 1.002:
        raise wrong(f"{p['name']} has more or less wood in the design than on the list")


FLAT = ("panel_flat", "cnc_flat", "laser_flat", "cutter_flat")


def refused_by(findings, own="panel_flat"):
    """The findings that mean nobody should cut yet, in the words a person reads. What is wrong with a piece for
    one tool doesn't hold up another: `own` is the rule that says a piece can't go in this one."""
    from . import checks

    # How panels meet and what holds them says nothing about vinyl.
    rules = {own, "solids", "mesh", "check"} | (set(checks.WOOD) - set(FLAT) if own != "cutter_flat" else set())
    return [f["message"].rstrip(".") + "." for f in findings if f.get("severity") == checks.FAIL and f.get("rule") in rules]


# What doesn't stop anybody from cutting, and is better known before the first cut, with what to do where the finding doesn't say it.
BEFORE = {"panel_thickness": "", "screw_hole": "", "panel_loose": "", "screw_reach": " Change that before you cut.", "no_way_in": " Change that before you cut.", "how_made": " So they aren't on the cut list."}


def warned(findings):
    """{that, in the words a person reads: the pieces it is about}"""
    out = {}
    for f in findings:
        if (more := BEFORE.get(f.get("rule"))) is not None:
            out.setdefault(f"{f['message'].rstrip('.')}.{more}", set()).update(place for some in f.get("pieces", ()) for place in some)
    return out


def worth_knowing(findings):
    return list(warned(findings))


def made(stats, findings, glb, have):
    """The checked plan for one build, or Refused with everything that is in the way."""
    if wrong := refused_by(findings):
        raise Refused("\n".join(dict.fromkeys(wrong)))
    return {**check(plan(stats.get("_cut") or [], stats.get("_joined"), have), glb), "warned": warned(findings)}
