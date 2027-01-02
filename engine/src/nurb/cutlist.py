"""The cut list as a page to tape up by the saw: what to measure first, the layout, the list, the
cuts in order, and a drawing of every panel with holes or corners to mark.

The text in the PDF is text, not a picture of it. So it is sharp at any size, and `verify`
can open the finished file and hold every size printed in it against the plan.
"""

import ctypes
import math
import re
import unicodedata

from . import letterhead, outlines, sheets

PAPERS = {"letter": (792.0, 612.0), "a4": (841.89, 595.28)}
MARGIN = 40.0
# Ink is true black: a black-and-white printer makes anything lighter out of dots, and the mark comes out speckled.
INK, SOFT, RULE = 0x00, 0x55, 0xC4
# Past this nobody has a bit or a hole saw for it, in mm.
BIGGEST_BIT = 80
WORDS = {1: "one", 2: "two", 3: "three", 4: "four", 5: "five", 6: "six"}


class _Paper:
    """A PDF being drawn, with its origin at the top left, in points."""

    def __init__(self, size):
        import pypdfium2
        import pypdfium2.raw as raw

        self.raw, self.size = raw, size
        self.doc = pypdfium2.PdfDocument.new()
        self.fonts, self.pages = {}, []

    def font(self, path):
        """A font by its file, put in the document the first time a page needs it."""
        if path not in self.fonts:
            data = path.read_bytes()
            self.fonts[path] = self.raw.FPDFText_LoadFont(self.doc, (ctypes.c_uint8 * len(data)).from_buffer_copy(data), len(data), self.raw.FPDF_FONT_TRUETYPE, True)
        return self.fonts[path]

    def runs(self, text, bold):
        """A character that none of the fonts have is left out rather than printed as a box."""
        return [run for run in letterhead.runs(text, letterhead.BOLD if bold else letterhead.REGULAR) if run[0]]

    def page(self):
        self.now = self.doc.new_page(*self.size)
        self.pages.append(self.now)

    def width(self, text, size, bold=False):
        return sum(self._wide(path, part, size) for path, part in self.runs(text, bold))

    def _wide(self, path, text, size):
        total, one, font = 0.0, ctypes.c_float(), self.font(path)
        for ch in text:
            self.raw.FPDFFont_GetGlyphWidth(font, ord(ch), size, ctypes.byref(one))
            total += one.value
        return total

    def text(self, x, y, text, size=10, bold=False, ink=INK, align="left", turn=False):
        """`y` is the baseline."""
        raw, wide = self.raw, self.width(text, size, bold)
        along = {"left": 0, "right": -wide, "middle": -wide / 2}[align]
        for path, part in self.runs(text, bold):
            obj = raw.FPDFPageObj_CreateTextObj(self.doc, self.font(path), size)
            data = (part + "\0").encode("utf-16-le")
            raw.FPDFText_SetText(obj, ctypes.cast(ctypes.create_string_buffer(data, len(data)), raw.FPDF_WIDESTRING))
            raw.FPDFPageObj_SetFillColor(obj, ink, ink, ink, 255)
            if turn:  # reads from the bottom up
                raw.FPDFPageObj_Transform(obj, 0, 1, -1, 0, x, self.size[1] - y + along)
            else:
                raw.FPDFPageObj_Transform(obj, 1, 0, 0, 1, x + along, self.size[1] - y)
            raw.FPDFPage_InsertObject(self.now, obj)
            along += self._wide(path, part, size)
        return wide

    def path(self, points, line=0.8, ink=INK, close=False, dash=None, fill=None):
        raw, high = self.raw, self.size[1]
        obj = raw.FPDFPageObj_CreateNewPath(points[0][0], high - points[0][1])
        for x, y in points[1:]:
            raw.FPDFPath_LineTo(obj, x, high - y)
        if close:
            raw.FPDFPath_Close(obj)
        raw.FPDFPath_SetDrawMode(obj, raw.FPDF_FILLMODE_ALTERNATE if fill is not None else raw.FPDF_FILLMODE_NONE, line > 0)
        raw.FPDFPageObj_SetStrokeColor(obj, ink, ink, ink, 255)
        raw.FPDFPageObj_SetStrokeWidth(obj, line)
        if fill is not None:
            raw.FPDFPageObj_SetFillColor(obj, fill, fill, fill, 255)
        if dash:
            raw.FPDFPageObj_SetDashArray(obj, (ctypes.c_float * len(dash))(*dash), len(dash), 0)
        raw.FPDFPage_InsertObject(self.now, obj)

    def box(self, x, y, w, h, **how):
        self.path([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], close=True, **how)

    def circle(self, x, y, r, **how):
        self.path([(x + r * math.cos(a * math.pi / 12), y + r * math.sin(a * math.pi / 12)) for a in range(24)], close=True, **how)

    def wrap(self, text, width, size, bold=False):
        lines, line = [], ""
        for word in text.split():
            trial = f"{line} {word}".strip()
            if line and self.width(trial, size, bold) > width:
                lines.append(line)
                line = word
            else:
                line = trial
        return [*lines, line] if line else lines

    def words(self, x, y, text, width, size=10, bold=False, ink=INK, step=1.35):
        """Text in lines. Returns the baseline after the last."""
        for line in self.wrap(text, width, size, bold):
            self.text(x, y, line, size, bold, ink)
            y += size * step
        return y

    def mark(self, right, base):
        """nurb's mark in one ink and nurb.app, ending at `right`, as a link. Returns where it starts."""
        x, faces = letterhead.mark(right, base, self.width(letterhead.WORDS, letterhead.SIZE, True))
        for ring in faces:
            self.path(ring, line=0, fill=INK, close=True)
        self.text(right, base, letterhead.WORDS, letterhead.SIZE, True, align="right")
        letterhead.link(self.now, right, base)
        return x

    def bytes(self):
        import io

        for page in self.pages:
            page.gen_content()
        out = io.BytesIO()
        self.doc.save(out)
        self.doc.close()
        return out.getvalue()


# ---- the words ----


def _both(plan, a, b):
    return f"{sheets.said(a, plan['unit'], plan['step'])} × {sheets.said(b, plan['unit'], plan['step'])}"


def fine(plan):
    """How finely the sizes are said: 1/16 or 0.5."""
    return f"1/{round(sheets.INCH / plan['step'])}" if plan["unit"] == "in" else f"{plan['step']:g} mm"


def along_across(p):
    """(along the grain, across it), the way every list says a panel."""
    length, width = p["size"]
    return (width, length) if p["grain"] == "short" or p.get("turned") else (length, width)


def sections(sheet):
    """What to call the boards the first cuts leave."""
    n = sum(c["kind"] == "across" for c in sheet["cuts"])
    count = max([n, *(int(m[1]) for c in sheet["cuts"] if (m := re.match(r"section (\d+)", c["from"])))])
    return [f"the {sheet.get('thing', 'sheet')}"] if count <= 1 else [f"section {k + 1}" for k in range(count)]


def steps(plan, sheet, pages=()):
    """[(heading, [sentence, ...])]: how to cut one sheet up, in order. `pages` is {letter: page} for panels with a drawing."""
    said = lambda mm: sheets.said(mm, plan["unit"], plan["step"])  # noqa: E731
    out, names = [], sections(sheet)
    across = [c for c in sheet["cuts"] if c["kind"] == "across"]
    note = {n: row["text"] for row in sheet["notes"] for n in row["cuts"][:1]}
    warn = lambda cuts: [note[c["n"]] for c in cuts if c["n"] in note]  # noqa: E731
    if across:
        where = [f"Cut {k}: {said(c['at'])} from the {'left end' if k == 1 else 'edge you just cut'}." for k, c in enumerate(across, 1)]
        many = len(names)
        out.append((f"Cut the {sheet.get('thing', 'sheet')} in {WORDS.get(many, many)}" if many == len(across) + 1 else f"Cut across the {sheet.get('thing', 'sheet')}", [" ".join(where), "Hold up both sides while you cut.", *warn(across)]))
    rips = [c for c in sheet["cuts"] if c["kind"] == "rip"]
    if rips:
        lines = []
        for k, name in enumerate(names, 1):
            mine = [c for c in rips if c["from"] == f"section {k}"]
            if mine:
                lead = "" if len(names) == 1 else f"{name[0].upper()}{name[1:]}: "
                lines.append(f"{lead}{', '.join(said(c['at']) for c in mine)}.")
        out.append(("Rip to width", ["Along the grain, each from the edge you just cut.", *lines, *warn(rips)]))
    lengths = [c for c in sheet["cuts"] if c["kind"] == "length"]
    if lengths:
        by = {}
        for c in lengths:
            by.setdefault(said(c["at"]), dict.fromkeys(()))[c["gives"]] = None
        out.append(("Cut to length", ["Square one end first. " + " ".join(f"{sheets._and(sorted(letters, key=lambda k: (len(k), k)))} to {size}." for size, letters in by.items()), *warn(lengths)]))
    trims = [c for c in sheet["cuts"] if c["kind"] == "trim"]
    if trims:
        by = {}
        for c in trims:
            by.setdefault(said(c["at"]), dict.fromkeys(()))[c["gives"]] = None
        out.append(("Trim to width", [" ".join(f"{sheets._and(sorted(letters, key=lambda k: (len(k), k)))} to {size}." for size, letters in by.items()), *warn(trims)]))
    here = dict.fromkeys(p["letter"] for p in sheet["pieces"])
    drawn = [letter for letter in sorted(here, key=lambda k: (len(k), k)) if letter in pages]
    if drawn:
        out.append(("Mark and drill", [f"{sheets._and(drawn)} {'has its' if len(drawn) == 1 else 'have their'} own drawing on the next pages."]))
    return out


def stock_words(plan, sheet):
    stock = next(s for s in plan["stocks"] if s["material"] == sheet["material"] and abs(s["thick"] - sheet["thick"]) < sheets.AGREE)
    return stock


def first(plan, stock):
    """What to measure before the first cut: [(what, the number this plan is for, how)]."""
    unit = plan["unit"]
    thick = f"{sheets.measured(stock['thick'], unit)} {unit}"
    blade = f"{plan['blade_said'] or sheets.measured(plan['blade'], unit) + ' ' + unit}"
    if stock["measured"] is None:
        told = f"Nobody has measured this {stock.get('thing', 'sheet')} yet. Measure it before you cut."
    elif stock["differs"]:
        told = f"You measured {stock['measured_said']}, and the design is for {thick}. Change the design before you cut."
    else:
        told = "Measure in a few places."
    return [
        ("Thickness", thick, told),
        ("Blade", blade, "Cut into a scrap and measure the slot." if plan["blade_said"] else "A guess. Cut into a scrap and measure the slot."),
        ("Board", stock["sheet_said"], "Measure how long it is." if stock["sheet_known"] else "The length to buy. Measure yours.") if stock.get("thing") == "board" else
        ("Sheet", stock["sheet_said"], "Measure both ways." if stock["sheet_known"] else "A guess. Measure yours both ways."),
    ]


# ---- a panel with something to mark ----


def marked(p):
    """Does this panel need a drawing: anything but a plain rectangle?"""
    square = len(p["outline"]) == 4 and all(len(c) == 2 for c in p["outline"]) and all(min(c[0], p["size"][0] - c[0]) < 0.05 and min(c[1], p["size"][1] - c[1]) < 0.05 for c in p["outline"])
    return not square or bool(p["openings"] or p["grooves"] or p["slants"] or p["eased"] or any(not h.get("pilot") for h in p["holes"]))


def _front(p):
    """The panel seen from the side most of the work is on, with the corner to measure from at the bottom left."""
    p = {**p, "up": _up(p)}
    votes = [h["face"] for h in p["holes"] if not h.get("pilot")] + [g["face"] for g in p["grooves"]]
    seen = p if votes.count("back") <= votes.count("front") else _over(p)
    # Turned half round it is the same panel. The way with its marks nearest the corner is the one to print,
    # so two panels that are alike come out alike.
    return min((seen, _round(seen)), key=lambda q: [[round(v, 1) for v in at] for at in sorted([h["at"] for h in q["holes"] if not h.get("pilot")] + [c[:2] for c in q["outline"]] + [c[:2] for g in q["grooves"] for c in g["loop"]])])


def _up(p):
    """Which of its own edges looks up when it is in place, as [along, up], or None when it lies flat or its copies differ."""
    ways = []
    for at in p.get("_at", ()):
        u, v = at[2][0], at[2][1]
        ways.append([round(u), 0] if abs(u) > 0.9 else [0, round(v)] if abs(v) > 0.9 else None)
    return ways[0] if ways and all(way == ways[0] for way in ways) else None


def _round(p):
    """The panel turned half round, still seen from the same side."""
    length, width = p["size"]
    turn = lambda c: [length - c[0], width - c[1], *([length - c[2], width - c[3], c[4], c[5]] if len(c) > 2 else [])]  # noqa: E731
    return {
        **p, "up": p["up"] and [-p["up"][0], -p["up"][1]], "outline": [turn(c) for c in p["outline"]], "openings": [[turn(c) for c in o] for o in p["openings"]], "holes": [{**h, "at": turn(h["at"])} for h in p["holes"]],
        "grooves": [{**g, "loop": [turn(c) for c in g["loop"]]} for g in p["grooves"]], "slants": [{**s, "line": [turn(c) for c in s["line"]]} for s in p["slants"]],
    }


def _over(p):
    """The panel turned over, so its back is what is seen."""
    length = p["size"][0]
    over = lambda c: [length - c[0], c[1], *([length - c[2], c[3], c[4], -c[5]] if len(c) > 2 else [])]  # noqa: E731
    swap = {"front": "back", "back": "front"}

    ring = lambda loop: outlines.turned_over(loop, length)  # noqa: E731
    return {
        **p, "up": p["up"] and [-p["up"][0], p["up"][1]], "outline": ring(p["outline"]), "openings": [ring(o) for o in p["openings"]],
        "holes": [{**h, "at": over(h["at"]), "face": swap.get(h["face"], h["face"])} for h in p["holes"]],
        "grooves": [{**g, "loop": ring(g["loop"]), "face": swap[g["face"]]} for g in p["grooves"]],
        "slants": [{**s, "line": [over(c) for c in s["line"]], "long": swap[s["long"]]} for s in p["slants"]],
    }


def bit(mm, unit):
    """The drill for a hole: the next size up that people have."""
    if unit == "mm":
        return f"{math.ceil((mm - 0.05) * 2) / 2:g}"
    return sheets.said(math.ceil((mm - 0.05) / (sheets.INCH / 64)) * sheets.INCH / 64, "in", sheets.INCH / 64)


def _small(mm, unit, up=False):
    """A depth or a width too small for the plan's own rounding: to 1/32 in or half a mm. A countersink goes
    `up`, because a head that sits proud is worse than one a hair too deep."""
    step = sheets.INCH / 32 if unit == "in" else 0.5
    if up:
        mm = math.ceil((mm - 0.02) / step) * step
    return sheets.said(mm, "in", step) if unit == "in" else f"{round(mm * 2) / 2:g}"


def _circle(loop):
    """Is it two halves of one circle? Then its middle is what a compass or a trammel needs."""
    return len(loop) == 2 and all(len(c) > 2 for c in loop) and math.dist(loop[0][2:4], loop[1][2:4]) < 0.05 and math.dist(loop[0][:2], loop[1][:2]) > 2 * loop[0][4] - 0.05


def points(plan, p):
    """Every place to mark on a panel, as ([(number, along, up)], [what to do at them])."""
    q, unit = _front(p), plan["unit"]
    said = lambda mm: sheets.said(mm, unit, plan["step"])  # noqa: E731
    rows, does = [], []

    def add(places):
        start = len(rows) + 1
        rows.extend((start + n, u, v) for n, (u, v) in enumerate(places))
        return f"{start}" if len(places) == 1 else f"{start} {'and' if len(places) == 2 else 'to'} {len(rows)}"

    length, width = q["size"]
    corner = lambda c: min(c[0], length - c[0]) < 0.05 and min(c[1], width - c[1]) < 0.05  # noqa: E731
    if _circle(q["outline"]):
        does.append(f"Outline: a circle, {said(q['outline'][0][4])} {unit} radius. Its middle is at {add([q['outline'][0][2:4]])}.")
    elif any(not corner(c) or len(c) > 2 for c in q["outline"]):
        # Every corner has a number, also those of the rectangle, or nobody can say where a long taper runs.
        many = len(q["outline"])
        first_ = len(rows) + 1
        where = add([c[:2] for c in q["outline"]])
        turns = [f"From {first_ + n} to {first_ + (n + 1) % many} it is round, {said(c[4])} {unit} radius." for n, c in enumerate(q["outline"]) if len(c) > 2]
        does.append(f"Outline: mark {where}. Cut from each to the next, and from {first_ + many - 1} back to {first_}, wherever that isn't an edge already. " + " ".join(turns))
    kinds = {}
    for h in sorted((h for h in q["holes"] if not h.get("pilot")), key=lambda h: (round(h["at"][0]), h["at"][1])):
        low, high = h["from"]
        sink = max((max(s[1:3]) for s in h["steps"] if s[0] == "sink"), default=None)
        bore = max(((s[1], s[3] - s[2]) for s in h["steps"] if s[0] == "bore"), default=None)
        deep = None if h["through"] else high - low
        kinds.setdefault((bit(h["d"], unit), h["d"] > BIGGEST_BIT, sink and _small(sink, unit, up=True), bore and (bit(bore[0], unit), _small(bore[1], unit)), deep and said(deep), h["face"] if h["face"] != "either" else "front"), []).append(h["at"])
    for (size, sawn, sink, bore, deep, face), places in kinds.items():
        does.append(f"{'Cut a round hole at' if sawn else 'Drill'} {add(places)}: {size} {unit}{' wide' if sawn else ''}, " + (f"{deep} {unit} deep" if deep else "right through") + (f", with a countersink {sink} {unit} wide" if sink else "") + (f", then {bore[0]} {unit} wide and only {bore[1]} {unit} deep for the head" if bore else "") + (", from the other side" if face == "back" else "") + ".")
    for loop in q["openings"]:
        if _circle(loop):
            does.append(f"Cut out a circle, {said(loop[0][4])} {unit} radius. Its middle is at {add([loop[0][2:4]])}.")
            continue
        turns = sorted({said(c[4]) for c in loop if len(c) > 2})
        does.append(f"Cut out the shape through {add([c[:2] for c in loop])}" + (f", with {sheets._and(turns)} {unit} radius rounds" if turns else "") + ".")
    for g in q["grooves"]:
        other = ", on the other side" if g["face"] == "back" else ""
        if (wide := _wide(g["loop"])) is not None:
            # What goes in it has to fit, and a groove rounded to a sixteenth is loose. So one edge of it is
            # marked, and its width is said as it is.
            edge, way = _edge_of(g["loop"], q["size"])
            does.append(f"Cut a groove {sheets.measured(wide, unit)} {unit} wide and {said(g['deep'])} {unit} deep{other}. One edge is the line through {add(edge)}, and the groove is on the side {way} 0. Set the width on a scrap, to what goes in it.")
        else:
            does.append(f"Cut the area between {add([c[:2] for c in g['loop']])} down {said(g['deep'])} {unit}{other}.")
    for s in q["slants"]:
        does.append(f"Cut the edge from {_place(said, s['line'][0])} to {_place(said, s['line'][1])} at {s['angle']:.1f}".removesuffix(".0") + f"°. The size is to its long side, which is {'the side shown' if s['long'] == 'front' else 'the back'}. The other side ends {_small(p['thick'] * math.tan(math.radians(s['angle'])), unit)} {unit} short of it.")
    if q["eased"]:
        does.append("Round over or bevel the edges the design shows soft.")
    return rows, does


def _wide(loop):
    """The width of a groove with four square corners, or None for another shape."""
    if len(loop) != 4 or any(len(c) > 2 for c in loop):
        return None
    sides = [math.dist(loop[k], loop[(k + 1) % 4]) for k in range(4)]
    square = abs(math.dist(loop[0], loop[2]) - math.dist(loop[1], loop[3])) < 0.05 and abs(sides[0] - sides[2]) < 0.05
    return min(sides) if square and min(sides) < 60 else None


def _edge_of(loop, size):
    """(the two ends of the edge to work from, "away from" or "toward"): the edge nearest the corner marked 0, or
    the panel's own edge when the groove runs along the far one."""
    corners_ = [c[:2] for c in loop]
    sides = [(corners_[k], corners_[(k + 1) % 4]) for k in range(4)]
    long = sorted(sides, key=lambda s: -math.dist(*s))[:2]
    axis = 0 if abs(long[0][0][0] - long[0][1][0]) < abs(long[0][0][1] - long[0][1][1]) else 1
    near, far = sorted(long, key=lambda s: s[0][axis] + s[1][axis])
    if min(far[0][axis], far[1][axis]) > size[axis] - 0.05:
        return sorted(far), "toward"
    return sorted(near), "away from"


def _place(said, c):
    return f"({said(c[0])}, {said(c[1])})"


# ---- the pages ----


def pdf(plan, title, paper="letter"):
    """The whole thing as a PDF, opened again and checked before anybody gets it."""
    ink = _Paper(PAPERS[paper])
    title = printable(title, "")
    drawings = [p for p in plan["panels"] if marked(p)]
    pages = {p["letter"]: len(plan["sheets"]) + n for n, p in enumerate(drawings, 1)}
    of = len(plan["sheets"]) + len(drawings)
    for sheet in plan["sheets"]:
        ink.page()
        _sheet_page(ink, plan, sheet, title, pages, of)
    for p in drawings:
        ink.page()
        _panel_page(ink, plan, p, title, pages[p["letter"]], of)
    data = ink.bytes()
    verify(data, plan)
    return data


def before(data, pages):
    """The cut list with another PDF's pages after it, as one file."""
    import io

    import pypdfium2

    with pypdfium2.PdfDocument(data) as whole, pypdfium2.PdfDocument(pages) as more:
        whole.import_pages(more)
        out = io.BytesIO()
        whole.save(out)
        return out.getvalue()


def _top(ink, heading, right):
    wide, _ = ink.size
    size, room = 22, wide - 2 * MARGIN - max(110, ink.width(right, 10) + 20)
    while ink.width(heading, size, True) > room and size > 11:
        size -= 1
    ink.text(MARGIN, MARGIN + 12, _cut(ink, heading, room, size, True), size, True)
    ink.text(wide - MARGIN, MARGIN + 10, right, 10, align="right")


def _foot(ink, text, page, of):
    wide, high = ink.size
    ink.text(MARGIN, high - 24, text, 9, ink=SOFT)
    ink.text(ink.mark(wide - MARGIN, high - 24) - 16, high - 24, f"Page {page} of {of}", 9, ink=SOFT, align="right")


def _sheet_page(ink, plan, sheet, title, pages, of):
    wide, high = ink.size
    unit, stock = plan["unit"], stock_words(plan, sheet)
    many = len(plan["sheets"])
    _top(ink, f"{title}: cut list" if title else "Cut list", f"{sheet.get('thing', 'sheet').capitalize()} {sheet['number']} of {many}")
    ink.text(MARGIN, MARGIN + 28, f"{sheet['material'][:1].upper()}{sheet['material'][1:]}. Sizes in {'inches' if unit == 'in' else 'mm'}, to the nearest {fine(plan)}. Write each letter on its panel as you cut it.", 10, ink=SOFT)
    y = MARGIN + 52
    ink.text(MARGIN, y, "Measure first", 11, True)
    column = (wide - 2 * MARGIN) / 3
    tall = 0
    for n, (what, number, how) in enumerate(first(plan, stock)):
        x = MARGIN + n * column
        ink.box(x, y + 9, 9, 9, line=0.9)
        ink.text(x + 15, y + 17, f"{what} {number}", 10, True)
        end = ink.words(x + 15, y + 30, how, column - 28, 9, ink=SOFT)
        tall = max(tall, end - y)
    y += tall + 14

    across = _table_width(ink, plan)
    left = wide - 2 * MARGIN - across - 26
    length, width = sheet["size"]
    scale = min(left / length, (high - y - 210) / width)
    x0, y0 = MARGIN, y + 14
    _layout(ink, plan, sheet, x0, y0, scale)
    under = y0 + width * scale + 24
    ink.text(x0, under + 3, "Grain runs this way", 9, ink=SOFT)
    a = x0 + ink.width("Grain runs this way", 9) + 8
    ink.path([(a, under), (a + 44, under)], line=0.9)
    ink.path([(a + 39, under - 3.5), (a + 44, under), (a + 39, under + 3.5)], line=0.9)

    here = {}
    for piece in sheet["pieces"]:
        here[piece["letter"]] = here.get(piece["letter"], 0) + 1
    warned = _warned(plan, here, sheet is plan["sheets"][0])
    end = _table(ink, plan, here, wide - MARGIN - across, y + 4, across, pages, high, warned)
    lines = steps(plan, sheet, pages)
    # The steps keep the room under both, unless a list with much to say takes it.
    top = max(under + 24, end + 14) if len(here) < 12 and not (warned and end > high - 190) else under + 24
    room = wide - 2 * MARGIN if top > end else left
    _steps(ink, lines, MARGIN, top, room, high - 50)
    if sheet is plan["sheets"][0] and not stock.get("differs") and not sheet["notes"] and not warned:
        _coffee(ink, wide - MARGIN - across / 2, end, top)
    _foot(ink, "If your thickness, blade or sheet is different, don't cut from this page. Change it in nurb and print it again.", sheet["number"], of)


# A ring the size of a mug, in points, and the least room above and under it.
MUG = 98.5
ROOM = 13, 10


def _coffee(ink, x, above, below):
    """A place for a mug between the list and the steps, where the page is really empty. It is drawn last and only into
    that room, so everything else stands where it stood without it."""
    free = below - above - 2 * MUG
    if free < sum(ROOM):
        return
    y = above + min(27.5, free - ROOM[1]) + MUG
    ink.path([(x + MUG * math.cos(a * math.pi / 90), y + MUG * math.sin(a * math.pi / 90)) for a in range(180)], line=0.75, ink=0x9A, close=True, dash=(4, 3))
    ink.text(x, y + 3.5, "Set your coffee here.", 10, ink=SOFT, align="middle")


def _table_width(ink, plan):
    names = max((ink.width(printable(p["name"], "Panel"), 10) for p in plan["panels"]), default=0)
    sizes = max(ink.width(_both(plan, *along_across(p)), 10, True) for p in plan["panels"])
    return min(300.0, max(205.0, 40 + min(names, 120) + 24 + sizes + 34))


def _warned(plan, here, first_):
    """({a letter on this sheet, or None for what is on no sheet: what to know before that piece is cut}, every letter it is about). Each is told once, at the first piece."""
    at, about = {}, set()
    for text, places in plan.get("warned", {}).items():
        letters = [p["letter"] for p in plan["panels"] if places & set(p["pieces"])]
        mine = [letter for letter in letters if letter in here]
        if mine or not letters and first_:
            at.setdefault(mine[0] if mine else None, []).append(text)
            about.update(mine)
    return (at, about) if at else None


SMALL = 8.5  # the type of what stands under a piece


def _sign(ink, x, base, size):
    """A warning sign as tall as the letters beside it."""
    ink.path([(x, base), (x + size / 2, base - size * 0.9), (x + size, base)], close=True, line=0.8)
    ink.path([(x + size / 2, base - size * 0.58), (x + size / 2, base - size * 0.3)], line=0.9)
    ink.path([(x + size / 2, base - size * 0.19), (x + size / 2, base - size * 0.1)], line=0.9)


def _table(ink, plan, here, x, y, wide, pages, high, warned=None):
    ink.text(x, y, "Panel", 9, ink=SOFT)
    ink.text(x + wide - 30, y, "Along grain × across", 9, ink=SOFT, align="right")
    ink.text(x + wide, y, "Page", 9, ink=SOFT, align="right")
    ink.path([(x, y + 5), (x + wide, y + 5)], line=1.1)
    rows = [p for p in plan["panels"] if p["letter"] in here]
    at, about = warned or ({}, set())
    line = SMALL * 1.3
    under = {letter: [ink.wrap(text, wide - 34, SMALL) for text in texts] for letter, texts in at.items()}
    step = min(19.0, (high - 70 - y - sum(len(lines) * line + 6 for texts in under.values() for lines in texts)) / max(len(rows), 1))
    size = min(10.0, step * 0.62)

    def say(y, letter):
        for lines in under.get(letter, ()):
            y += 2
            _sign(ink, x + 19, y + line - 1, 9)
            for text in lines:
                y += line
                ink.text(x + 34, y - 1, text, SMALL)
            y += 4
        return y

    y += 5
    for p in rows:
        y += step
        ink.box(x, y - size - 1.5, size - 1, size - 1, line=0.9)
        base = y - 3.2
        ink.text(x + 15, base, p["letter"], size, True)
        sizes = _both(plan, *along_across(p))
        every = len(p["pieces"])
        many = f" ×{here[p['letter']]}{f' of {every}' if every > here[p['letter']] else ''}" if every > 1 else ""
        ink.text(x + 34, base, _cut(ink, printable(p["name"], "Panel"), wide - 34 - 34 - 10 - ink.width(sizes, size, True) - ink.width(many, size), size) + many, size, bold=p["letter"] in about)
        ink.text(x + wide - 30, base, sizes, size, True, align="right")
        if p["letter"] in pages:
            ink.text(x + wide, base, str(pages[p["letter"]]), size, ink=SOFT, align="right")
        y = say(y, p["letter"])
        ink.path([(x, y + 1), (x + wide, y + 1)], line=0.4, ink=RULE)
    return say(y + 2, None) if None in under else y


def _cut(ink, text, width, size, bold=False):
    if ink.width(text, size, bold) <= width:
        return text
    while text and ink.width(text + "...", size, bold) > width:
        text = text[:-1]
    return text.rstrip() + "..."


def _layout(ink, plan, sheet, x0, y0, scale):
    length, across = sheet["size"]
    ink.box(x0, y0, length * scale, across * scale, line=1.1)
    names = {p["letter"]: p for p in plan["panels"]}
    for piece in sheet["pieces"]:
        x, y, w, h = x0 + piece["u"] * scale, y0 + piece["v"] * scale, piece["along"] * scale, piece["across"] * scale
        ink.box(x, y, w, h, line=0.8)
        name = printable(names[piece["letter"]]["name"], "Panel")
        size = _both(plan, piece["along"], piece["across"])
        both = f"{piece['letter']} · {name}"
        mid = x + w / 2
        # A little smaller before it says less.
        fits = lambda text, sizes, room, bold=False: next((k for k in sizes if ink.width(text, k, bold) < room), None)  # noqa: E731
        if h > 27 and (big := fits(both, (9.5, 9, 8.5, 8, 7.5), w - 6, True)) and (small := fits(size, (9, 8.5, 8, 7.5), w - 6)):
            ink.text(mid, y + h / 2 - 2, both, big, True, align="middle")
            ink.text(mid, y + h / 2 + 10, size, small, align="middle")
        elif h > 27 and (small := fits(size, (7, 6.5, 6), w - 3)):
            ink.text(mid, y + h / 2 - 1, piece["letter"], 9.5, True, align="middle")
            ink.text(mid, y + h / 2 + 9, size, small, align="middle")
        elif h > 9 and (small := fits(f"{piece['letter']}  {size}", (7.5, 7, 6.5, 6), w - 4, True)):
            ink.text(mid, y + h / 2 + 2.7, f"{piece['letter']}  {size}", small, True, align="middle")
        else:
            tall = min(9.0, max(4.5, h - 1.5), max(4.5, (w - 1) * 1.2))
            ink.text(mid, y + h / 2 + tall * 0.36, piece["letter"], tall, True, align="middle")
    for k, c in enumerate((c for c in sheet["cuts"] if c["kind"] == "across"), 1):
        x = x0 + (c["line"][0] + sheet["blade"] / 2) * scale
        ink.path([(x, y0 - 6), (x, y0 + across * scale + 6)], line=1.1, dash=(3, 2))
        ink.text(x, y0 - 9, f"Cut {k}", 9, True, align="middle")
    ends = [0.0, *(c["line"][0] + sheet["blade"] for c in sheet["cuts"] if c["kind"] == "across"), length]
    names = sections(sheet)
    for name, a, b in zip(names if len(names) > 1 else (), ends, ends[1:]):
        ink.text(x0 + (a + b) / 2 * scale, y0 + across * scale + 11, f"{name[0].upper()}{name[1:]}", 8, ink=SOFT, align="middle")


def _steps(ink, lines, x, top, room, bottom):
    """The steps in two columns, in smaller type when there are many."""
    for size in (10, 9.5, 9, 8.5, 8, 7.5, 7):
        wide = (room - 28) / 2
        blocks = [size * 1.4 + sum(len(ink.wrap(s, wide - 20, size)) for s in said) * size * 1.35 + size * 0.7 for _, said in lines]
        half = next(n for n in range(1, len(blocks) + 1) if sum(blocks[:n]) >= sum(blocks[n:]) - 1)
        if max(sum(blocks[:half]), sum(blocks[half:])) <= bottom - top:
            break
    y = top
    for n, (heading, said) in enumerate(lines):
        if n == half:
            y = top
        at = x if n < half else x + wide + 28
        ink.text(at, y + size, str(n + 1), size + 1, True)
        ink.text(at + 20, y + size, heading, size + 1, True)
        y += size * 2.4
        for sentence in said:
            y = ink.words(at + 20, y, sentence, wide - 20, size)
        y += size * 0.7


def _away(spot, w, mark):
    """How far a point is from a number printed at `spot`, in points."""
    (x, y), (a, b) = spot, mark
    return math.hypot(max(x - a, 0, a - x - w), max(y - 5.5 - b, 0, b - y))


def _crosses(spot, w, ring):
    """Does the line of a circle run through a number printed at `spot`?"""
    (x, y), (a, b, r) = spot, ring
    far = max(math.hypot(u - a, v - b) for u in (x, x + w) for v in (y - 5.5, y))
    return _away(spot, w, (a, b)) < r + 1 and far > r - 1


def _on(spot, w, line):
    """Does a straight line run through a number printed at `spot`, or touch it?"""
    (x, y), (a, b) = spot, line
    t0, t1 = 0.0, 1.0
    for at, to, low, high in ((a[0], b[0], x - 1, x + w + 1), (a[1], b[1], y - 6.5, y + 1)):
        if abs(to - at) < 1e-9:
            if not low < at < high:
                return False
            continue
        enter, leave = sorted(((low - at) / (to - at), (high - at) / (to - at)))
        t0, t1 = max(t0, enter), min(t1, leave)
    return t0 < t1


def _beside(marks, widths, edges, rings=(), slopes=()):
    """Where each point's number goes: clear of the others, and never nearer another point than its own.
    `rings` are the circles drawn there, (x, y, radius): a number their line runs through can't be read, so it
    goes inside a wide one or past its edge. `slopes` are the slanted lines there, (start, end), to stay off of too."""
    x0, y0, x1, y1 = edges
    taken, spots = [], []
    for (px, py), w in zip(marks, widths):
        others = [m for m in marks if m != (px, py)]
        tries = [(px + 4 * k, py - 3 * k) for k in (1, 1.8)] + [(px - 4 * k - w, py - 3 * k) for k in (1, 1.8)] + [(px + 4, py + 8), (px - 4 - w, py + 8), (px - w / 2, py - 6), (px - w / 2, py + 11), (px + 6, py + 2.5), (px - 6 - w, py + 2.5)]

        def clash(s):
            own = _away(s, w, (px, py))
            return (
                8 * any(_away(s, w, m) < own + 1 for m in others)
                + 4 * sum(abs(s[0] + w / 2 - a - b / 2) < (w + b) / 2 + 2 and abs(s[1] - c) < 7 for a, b, c in taken)
                + 2 * sum(s[0] - 3 < a < s[0] + w + 3 and s[1] - 9 < b < s[1] + 3 for a, b in marks)
                + (s[0] < x0 + 2) + (s[0] + w > x1 - 2) + (s[1] > y1 - 2) + (s[1] - 6 < y0 + 1)
                + 3 * any(_on(s, w, line) for line in slopes)
            )

        spot = min(tries, key=clash)
        if any(_crosses(spot, w, ring) for ring in rings):
            r = max((r for a, b, r in rings if math.dist((a, b), (px, py)) < 0.5), default=0)
            k = r * 0.71 + 2
            wider = [*tries, (px - w / 2, py - r - 3), (px - w / 2, py + r + 8.5), (px + r + 3, py + 2.7), (px - r - 3 - w, py + 2.7), (px + k, py - k), (px - k - w, py - k), (px + k, py + k + 5.5), (px - k - w, py + k + 5.5)]
            spot = min(wider, key=lambda s: 6 * sum(_crosses(s, w, ring) for ring in rings) + clash(s))
        taken.append((spot[0], w, spot[1]))
        spots.append(spot)
    return spots


def printable(name, instead):
    """A name the page can print, or `instead` when letters of it would be lost or stand in the wrong order.
    A count at its end would read as how many to cut."""
    plain = unicodedata.normalize("NFC", name)
    if any(ch.isalpha() and (not letterhead.has(ch) or unicodedata.bidirectional(ch) in ("R", "AL")) for ch in plain):
        return instead
    # The x of "Box 2" belongs to its word.
    return re.sub(r"(\s*(?:×|(?<![^\W_])x)\s*\d+)+$", "", plain).strip() or instead


def _panel_page(ink, plan, p, title, page, of):
    wide, high = ink.size
    unit, q = plan["unit"], _front(p)
    rows, does = points(plan, p)
    many = f", make {len(p['pieces'])}" if len(p["pieces"]) > 1 else ""
    _top(ink, f"{p['letter']} · {printable(p['name'], 'Panel')}{many}", title if len(title) < 40 else "")
    ink.text(MARGIN, MARGIN + 28, f"{sheets.said(q['size'][0], unit, plan['step'])} × {sheets.said(q['size'][1], unit, plan['step'])} {unit}. {'The ' + sheets.said(q['size'][0], unit, plan['step']) + ' side runs along. ' if q['size'][1] > 0.85 * q['size'][0] else ''}Measure along and up from the corner marked 0, on the side shown.", 10, ink=SOFT)
    y = MARGIN + 54
    for line in does:
        y = ink.words(MARGIN, y, line, wide - 2 * MARGIN, 10) + 2
    said = lambda mm: sheets.said(mm, unit, plan["step"])  # noqa: E731
    deep = high - 50 - (y + 10)
    per = max(1, int((deep - 16) // 12.5))
    columns = math.ceil(len(rows) / per) if rows else 0
    each = max([72.0, *(30 + ink.width(said(u), 9) + ink.width(said(v), 9) + 22 for _, u, v in rows)])
    if columns * each > wide * 0.55:
        raise sheets.Refused(f"{p['name']} has more places to mark than fit on its page.")
    room = wide - 2 * MARGIN - columns * each - (24 if columns else 0)
    length, width = q["size"]
    scale = min((room - 14) / length, (deep - 24) / width)
    x0, base = MARGIN + 12, y + 14 + width * scale
    at = lambda c: (x0 + c[0] * scale, base - c[1] * scale)  # noqa: E731
    from .outlines import corners

    ink.path([at(c) for c in ((0, 0), (length, 0), (length, width), (0, width))], close=True, line=0.4, ink=RULE, dash=(2, 2))
    for g in q["grooves"]:
        ink.path([at(c) for c in corners(g["loop"], 0.3)], close=True, line=0.6, fill=0xE4 if g["face"] == "front" else 0xF4, dash=None if g["face"] == "front" else (3, 2))
    ink.path([at(c) for c in corners(q["outline"], 0.04)], close=True, line=1.3)
    for loop in q["openings"]:
        ink.path([at(c) for c in corners(loop, 0.04)], close=True, line=1.0, fill=0xFF)
    for loop in filter(_circle, (q["outline"], *q["openings"])):
        cx, cy = at(loop[0][2:4])
        ink.path([(cx - 4, cy), (cx + 4, cy)])
        ink.path([(cx, cy - 4), (cx, cy + 4)])
    for s in q["slants"]:
        ink.path([at(c) for c in s["line"]], line=3.0)
        (ax, ay), (bx, by) = map(at, s["line"])
        mid = x0 + length * scale / 2
        ink.text((ax + bx) / 2 + (8 if (ax + bx) / 2 < mid - 1 else -8 if (ax + bx) / 2 > mid + 1 else 0), (ay + by) / 2 + (13 if (ay + by) / 2 < base - width * scale / 2 else -6), f"{s['angle']:.1f}".removesuffix(".0") + "°", 9, True,
                 align="left" if (ax + bx) / 2 < mid - 1 else "right" if (ax + bx) / 2 > mid + 1 else "middle")
    for h in q["holes"]:
        if not h.get("pilot"):
            ink.circle(*at(h["at"]), max(1.6, h["d"] / 2 * scale), line=0.8)
    if q["up"]:
        # Two sides that mirror each other are easy to fit upside down.
        along, up = q["up"]
        words_ = "This edge is up"
        if up:
            ink.text(x0 + length * scale / 2, base - width * scale - 4 if up > 0 else base + 11, words_, 8, True, align="middle")
        else:
            ink.text(x0 + length * scale + 9 if along > 0 else x0 - 4, base - width * scale / 2, words_, 8, True, align="middle", turn=True)
    ink.text(x0 - 4, base + 9, "0", 10, True, align="right")
    marks = [at((u, v)) for _, u, v in rows]
    rings = [(*at(h["at"]), max(1.6, h["d"] / 2 * scale)) for h in q["holes"] if not h.get("pilot")] + [(*at(loop[0][2:4]), loop[0][4] * scale) for loop in q["openings"] if _circle(loop)]
    # Only a side at a slant: beside a square one there is always room, and the edges above keep a number inside.
    slopes = [(a, b) for loop in (q["outline"], *q["openings"]) if not _circle(loop) for ring in [[at(c) for c in corners(loop, 0.04)]] for a, b in zip(ring, [*ring[1:], ring[0]]) if min(abs(a[0] - b[0]), abs(a[1] - b[1])) > 0.5]
    for (n, *_), spot in zip(rows, _beside(marks, [ink.width(str(n), 7.5) for n, *_ in rows], (x0, base - width * scale, x0 + length * scale, base), rings, slopes)):
        ink.text(*spot, str(n), 7.5)
    g = base + 8
    label = {"short": "Grain runs up", "long": "Grain runs along", "any": "Grain can run either way"}[p["grain"]]
    if label:
        ink.text(x0 + length * scale, g + 3, label, 9, ink=SOFT, align="right")
    x = wide - MARGIN - columns * each
    for k in range(columns):
        left = x + k * each + (10 if k else 0)
        ink.text(left + 18, y + 12, "Along", 9, ink=SOFT)
        ink.text(x + (k + 1) * each, y + 12, "Up", 9, ink=SOFT, align="right")
        ink.path([(left, y + 16), (x + (k + 1) * each, y + 16)], line=0.9)
        for m, (n, u, v) in enumerate(rows[k * per : (k + 1) * per]):
            line = y + 28 + m * 12.5
            ink.text(left, line, f"{n}", 9, True)
            ink.text(left + 18, line, said(u), 9)
            ink.text(x + (k + 1) * each, line, said(v), 9, align="right")
    _foot(ink, "Try each bit on a scrap first. The smaller holes that the screws bite into are drilled as it goes together." if any(h.get("pilot") is None for h in p["holes"]) else "", page, of)


# ---- reading it back ----

SIZE = r"\d+(?:-\d+/\d+|/\d+|\.\d+)?"
# "A, B and AC to 30-1/16.", with one way to read each letter: two ways took minutes on a long list.
ENDS = rf"\b([A-Z]{{1,2}}(?:(?:, | and )[A-Z]{{1,2}})*) to ({SIZE})\."
# Lines of one column start this close to each other, in points: they are put at the same place.
SAME = 0.05


def read(data):
    """What a finished PDF says, from its own text: {panels: {letter: (count, along, across)}, sheets:
    [{across, rips, lengths, pieces}], drawings: {letter: {size, points, does}}}, sizes still as they are printed."""
    import pypdfium2

    out = {"panels": {}, "sheets": [], "drawings": {}}
    with pypdfium2.PdfDocument(data) as doc:
        for page in doc:
            rows = _lines(page)
            lines = [" ".join(word for _, word in row) for row in rows]
            text = " ".join(lines)
            # A design can be called "TV · Stand" or "Sheet 1 of 2", so a page is told by words that stand at its left edge.
            left = [word for row in rows for x, word in row if abs(x - MARGIN) < SAME]
            if "Measure first" in left:
                table = {}
                # The table is everything from its own heading to the right, whatever the layout has on the same line.
                edge = next(x for row in rows for x, word in row if word == "Panel")
                # A piece starts at its letter. What stands under one starts further in, and can have sizes of its own.
                beside = ([cell for cell in row if cell[0] > edge - 1] for row in rows)
                for line in (" ".join(word for _, word in row) for row in beside if row and abs(row[0][0] - edge - 15) < SAME):
                    if row := re.fullmatch(rf"([A-Z]{{1,2}}) (\S.*?)(?: ×(\d+)(?: of \d+)?)? ({SIZE}) × ({SIZE})(?: \d+)?", line):
                        table[row[1]] = (int(row[3] or 1), row[4], row[5])
                for letter, (n, a, b) in table.items():
                    was = out["panels"].get(letter)
                    if was and was[1:] != (a, b):
                        raise sheets.Refused(f"The page says two sizes for {letter}.")
                    out["panels"][letter] = (n + (was[0] if was else 0), a, b)
                # The steps stand in two columns, and a sentence goes on under itself, not across to the other one.
                columns = []
                for row in rows:
                    for x, word in row:
                        column = next((c for c in columns if abs(c[0] - x) < SAME), None)
                        if column is None:
                            columns.append(column := (x, []))
                        column[1].append(word)
                body = " ".join(" ".join(words) for _, words in columns)
                out["sheets"].append({
                    "across": re.findall(rf"Cut \d+: ({SIZE}) from", body),
                    "to": [(letter, size) for some, size in re.findall(ENDS, body) for letter in re.findall(r"[A-Z]{1,2}", some)],
                    "pieces": {k: n for k, (n, *_) in table.items()}, "text": body,
                })
            elif head := next(filter(None, (re.match(r"([A-Z]{1,2}) ·", word) for word in left)), None):
                size = re.search(rf"({SIZE}) × ({SIZE}) (?:in|mm)\. (?:The \S+ side runs along\. )?Measure along", text)
                spots = {}
                # The columns of places start left of the first "Along", and the drawing ends before them.
                edge = min((x for row in rows for x, word in row if word == "Along"), default=math.inf) - 19
                for row in rows:
                    words = [word for x, word in row if x > edge]
                    if len(words) % 3 == 0 and all(re.fullmatch(SIZE, word) for word in words):
                        spots.update({int(n): (u, v) for n, u, v in zip(*[iter(words)] * 3)})
                out["drawings"][head[1]] = {"size": size.groups(), "points": spots, "text": text}
    return out


def _lines(page):
    """The page's text as lines of (where it starts, words), each from left to right, by where it is
    and not by the order it was drawn in. It starts where it was put, not where the ink of its first letter does:
    that is up to 3 points further, and then a line can't be told from others that only start near it."""
    import pypdfium2.raw as raw

    rows, text = {}, page.get_textpage()
    for obj in page.get_objects(filter=[raw.FPDF_PAGEOBJ_TEXT]):
        size = raw.FPDFTextObj_GetText(obj, text, None, 0)
        buffer = ctypes.create_string_buffer(size)
        raw.FPDFTextObj_GetText(obj, text, ctypes.cast(buffer, ctypes.POINTER(raw.FPDF_WCHAR)), size)
        rows.setdefault(round(obj.get_matrix().f, 1), []).append((obj.get_matrix().e, buffer.raw.decode("utf-16-le").rstrip("\0").strip()))
    return [sorted(row) for _, row in sorted(rows.items(), reverse=True)]


def verify(data, plan):
    """Raises Refused unless the finished file says what the plan does."""
    unit, step = plan["unit"], plan["step"]
    page = read(data)
    wrong = lambda why: sheets.Refused(f"The page came out different from the plan: {why}. Don't cut from it. Ask for a change in the chat, and nurb tries again.")  # noqa: E731
    near = lambda text, mm: abs(sheets.heard(text, unit) - mm) <= step / 2 + 1e-6  # noqa: E731
    if page["panels"].keys() != {p["letter"] for p in plan["panels"]}:
        raise wrong("a panel is missing from the list")
    if len(page["sheets"]) != len(plan["sheets"]):
        raise wrong("a sheet is missing")
    for p in plan["panels"]:
        count, along, across = page["panels"][p["letter"]]
        if count != len(p["pieces"]) or not all(map(near, (along, across), along_across(p))):
            raise wrong(f"{p['letter']} is not the size it should be")
        if marked(p):
            drawing = page["drawings"].get(p["letter"])
            rows, _ = points(plan, p)
            if drawing is None or not all(map(near, drawing["size"], p["size"])) or drawing["points"].keys() != {n for n, *_ in rows} \
                    or not all(near(drawing["points"][n][0], u) and near(drawing["points"][n][1], v) for n, u, v in rows):
                raise wrong(f"a place to mark on {p['letter']} is not where it should be")
    for sheet, said in zip(plan["sheets"], page["sheets"]):
        cuts = [c["at"] for c in sheet["cuts"] if c["kind"] == "across"]
        if len(cuts) != len(said["across"]) or not all(map(near, said["across"], cuts)):
            raise wrong("a cut across a sheet is in the wrong place")
        names = sections(sheet)
        for k, name in enumerate(names, 1):
            rips = [sheets.said(c["at"], unit, step) for c in sheet["cuts"] if c["kind"] == "rip" and c["from"] == f"section {k}"]
            # With the words in front of it, or "3, 3." would be found in "13, 3."
            lead = "from the edge you just cut. " if len(names) == 1 else f"{name[0].upper()}{name[1:]}: "
            if rips and f"{lead}{', '.join(rips)}." not in _joined(said["text"]):
                raise wrong("a width to rip is wrong")
        ends = {(c["gives"], sheets.said(c["at"], unit, step)) for c in sheet["cuts"] if c["kind"] in ("length", "trim")}
        if ends != set(said["to"]):
            raise wrong("a length to cut to is wrong")
    return page


def _joined(text):
    return re.sub(r"\s+", " ", text)


# ---- for the page on screen ----


def shown(plan):
    """The plan as Make draws it, with every size already in words: the same strings the PDF prints."""
    unit = plan["unit"]
    drawings = {p["letter"] for p in plan["panels"] if marked(p)}
    return {
        **sizes_shown(unit, plan["blade"], plan["blade_said"], plan["saw"], plan["stocks"], plan.get("mine")),
        "fine": fine(plan),
        "panels": [
            {"letter": p["letter"], "name": p["name"], "count": len(p["pieces"]), "size": _both(plan, *along_across(p)), "drawing": p["letter"] in drawings,
             "material": p["material"], "thick": p["thick"]}
            for p in plan["panels"]
        ],
        "sheets": [
            {
                "number": sheet["number"], "material": sheet["material"], "thick": sheet["thick"], "thing": sheet.get("thing", "sheet"), "size": sheet["size"],
                "pieces": [{**{k: round(piece[k], 2) for k in ("u", "v", "along", "across")}, "letter": piece["letter"], "size": _both(plan, piece["along"], piece["across"])} for piece in sheet["pieces"]],
                "cuts": [round(c["line"][0] + sheet["blade"] / 2, 2) for c in sheet["cuts"] if c["kind"] == "across"],
                "notes": [n["text"] for n in sheet["notes"]], **_at_the_saw(plan, sheet),
            }
            for sheet in plan["sheets"]
        ],
    }


# A cut up to this wide, in mm, is not worth asking about what the saw takes.
WIDE = 12 * sheets.INCH


# How long a paint stirrer is, and how wide a strip can be to be cut into some. In mm.
STIRRER = 11.5 * sheets.INCH
STIRS = 0.75 * sheets.INCH, 2 * sheets.INCH


def _strip(plan, sheet):
    """The best strip left of a sheet that is all but used up, and how many paint stirrers it makes, or None. What is left
    comes from making the cuts, and every size is rounded down, so there is never less than it says."""
    holds = lambda b, p: b[0] < p["u"] + p["along"] / 2 < b[0] + b[2] and b[1] < p["v"] + p["across"] / 2 < b[1] + b[3]  # noqa: E731
    left = [b[2:] for b in sheets.recut(sheet) if not any(holds(b, p) for p in sheet["pieces"])]
    if sheet["notes"] or any(min(b) > STIRS[1] for b in left) or sum(p["along"] * p["across"] for p in sheet["pieces"]) < 0.9 * math.prod(sheet["size"]):
        return None
    down = lambda mm: math.floor(mm / plan["step"] + 1e-6) * plan["step"]  # noqa: E731
    rows = {}
    for along, across in left:
        # The blade takes its width between two of them.
        many = int((max(along, across) + sheet["blade"] + 1e-6) // (STIRRER + sheet["blade"]))
        if many and min(along, across) >= STIRS[0]:
            rows.setdefault((many, _both(plan, down(along), down(across))), []).append(many)
    if not rows:
        return None
    (_, size), each = max(rows.items(), key=lambda row: sum(row[1]))
    return {"size": f"{f'{len(each)} strips, each ' if len(each) > 1 else ''}{size} {plan['unit']}", "stirrers": sum(each)}


def _at_the_saw(plan, sheet):
    """The cuts across in the words of the printed page, which of the other cuts there are, and what the last one leaves."""
    said = lambda mm: sheets.said(mm, plan["unit"], plan["step"])  # noqa: E731
    kinds = {c["kind"] for c in sheet["cuts"]}
    across = [c for c in sheet["cuts"] if c["kind"] == "across"]
    length, wide = sheet["size"]
    left = across[-1]["line"][0] + sheet["blade"] if across else length
    # Only a board with nothing on it is left over, and only one worth keeping is worth a word.
    free = length - left >= length / 4 and all(p["u"] + p["along"] <= left for p in sheet["pieces"])
    return {
        "across": [said(c["at"]) for c in across], "rips": "rip" in kinds, "lengths": "length" in kinds,
        "trims": sorted({c["gives"] for c in sheet["cuts"] if c["kind"] == "trim"}, key=lambda k: (len(k), k)),
        # How wide the saw goes only matters once a cut is wide.
        "wide": any(c["kind"] == "rip" and c["at"] > WIDE for c in sheet["cuts"]),
        "left": {"at": round(left, 2), "size": f"{_both(plan, length - left, wide)} {plan['unit']}"} if free else None,
        "strip": None if free else _strip(plan, sheet),
    }


def sizes_shown(unit, blade, blade_said, saw, stocks, mine=None):
    """The numbers a person can change beside the layout, which are there when there is no layout too. `mine` is the
    saw to show, from `sheets.saw_of`."""
    said = lambda mm: f"{sheets.measured(mm, unit)} {unit}"  # noqa: E731
    return {
        "unit": unit,
        "blade": {"mm": blade, "said": sheets.exact(blade, unit), "guess": blade_said is None, "saw": saw},
        "saw": mine or {"name": None, "kind": "other", "takes": None},
        "stocks": [
            {
                "material": s["material"], "thick": s["thick"], "said": sheets.measured(s["thick"], unit), "sheet": s["sheet_said"], "sheet_guess": not s["sheet_known"], "thing": s.get("thing", "sheet"),
                "measured": s["measured"] and said(s["measured"]), "measured_on": s.get("measured_on"), "differs": bool(s.get("differs")),
            }
            for s in stocks
        ],
    }
