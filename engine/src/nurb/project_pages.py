"""The shopping list and the wiring as pages to print, drawn like the cut list: the same type, boxes to tick and
black ink. `shopping` and `wiring` say what is on them as plain data, so a page on a screen can show the same.

A finished file is opened again, and every name and number has to be on it, or there is no file.
"""

import math
import re

from . import cnc, cutlist, cutter, instructions, laser, letterhead, message_offer, ordered, own_board, raster, sheets, step_tools, wiring_steps, wiring_words
from .cutlist import MARGIN, RULE, SOFT
from .part_face import wire_colors
from .wiring_picture import whole

Refused = sheets.Refused
BOARD = f"Ordered from a company that makes circuit boards, 2 layers and {own_board.THICK:g} mm thick"
CAME_WITH = " that came with the "
NO_SHOP = re.compile(r"datasheet|\.pdf$|//learn\.|//wiki\.|/wiki/|github\.com", re.I)  # says what a part can do, and not where to get it
# What a design is shown with, by the names it gives them: "Your pot", "A drinking glass". Nobody has to be told to have a desk.
OWN_THINGS = re.compile(r"^(?:Your|An?) (?!.*\b(?:desk|table|wall|shelf|floor|room|door|window|hand|computer|plant)\b)(.+)$", re.I)


# ---- what is on the shopping list ----


def shopping(design):
    """[{"title", "rows": [{"count", "name", "note", "link", "shot"}]}] for one of the design. A count of 0 is "some",
    None is a tool, and a `shot` is a picture for `instructions.picture`."""
    steps, stats = design.steps(), design.stats
    shots = _shots(steps)
    row = lambda name, count=None, note="", link=None: {"count": count, "name": name, "note": note, "link": link, "shot": shots.get(_same(name))}  # noqa: E731
    bought, tools, wired, links = {}, [], design.plans["wires"], _links(design)

    boards = {_same(r["name"]) for r in (stats.get("making") or {}).get("rows", ()) if r.get("board")}

    def buy(name, count):
        name = step_tools.spelled(name) if wired else name
        bought.setdefault(_same(name), row(name[:1].upper() + name[1:], count, BOARD if _same(name) in boards else "", links.get(_same(name))))

    for thing in steps[0]["needs"]["things"] if steps else [{"name": r["name"], "count": r["count"]} for r in (stats.get("making") or {}).get("rows", ()) if r["how"] == "bought"]:
        if CAME_WITH in thing["name"] or thing.get("there"):
            continue  # nobody buys it by itself, or it's what the thing is for: an obstacle() is there already
        if wired and step_tools.IS.search(thing["name"]):
            tools.append(thing["name"])
        else:
            buy(thing["name"], 0 if re.search(r"\b(glue|epoxy|adhesive)$", thing["name"], re.I) else thing["count"])
    for item in stats.get("hardware") or ():
        buy(item["name"], item["count"])
        if item.get("kind") == "insert":
            tools.append("Soldering iron")
    material = [row(name[:1].upper() + name[1:], count, note) for name, count, note in _material(design)]
    made = [row(r["name"], len(r["pieces"]), ordered.line(r, design.order[0]).split(". Seen from")[0]) for r in (design.order[1] if design.order else ()) if "refused" not in r]
    parts = sorted(bought.values(), key=lambda r: not r["count"])  # what has no number, like glue, comes last
    groups = [("Material", material), ("Have these made", made), ("Buy", parts), ("Have at home", [row(name) for name in _at_home(design)]), ("Tools", [row(name, None, note) for name, note in _tools(design, steps, tools)])]
    return [{"title": title, "rows": rows} for title, rows in groups if rows]


def _same(name):
    """The same thing however it is written: "#8 x 2 in" and "#8 × 2 in"."""
    return re.sub(r"[\s-]+", " ", name.casefold().replace("×", "x")).strip()


def _shots(steps):
    """{a thing: its picture} from the pages and boxes of the steps."""
    out = {}
    for step in steps:
        for glb, _, name in (*step["hardware"], *step.get("things", ())):
            out.setdefault(_same(name), (glb, None))
        if step["heading"] in ("Buy", "Hardware"):
            for glb, view, label in step["pictures"]:
                out.setdefault(_same(re.sub(r"^\d+\s?x ", "", label)), (glb, view))
    return out


def _links(design):
    """{a bought part: the page of whoever makes or sells it}, as the design names it."""
    out = {}
    for device in ((design.stats.get("_circuit") or {}).get("devices") or {}).values():
        if link := next((link for _, link, *_ in device["sources"] if link.startswith("https://") and not NO_SHOP.search(link)), None):
            out[_same(step_tools.spelled(device["name"]))] = link
    return out


def _at_home(design):
    """What a wired thing stands in and drinks from, once each."""
    shown = ((design.stats.get("_circuit") or {}).get("looks") or {}).get("shown", ())
    return list(dict.fromkeys(found[1][:1].upper() + found[1][1:] for one in shown if (found := OWN_THINGS.match(one))))


def _material(design):
    """(name, count, note) for what the pieces are made of."""
    said = lambda n, one: f"{n} {one}{'' if n == 1 else 's'}"  # noqa: E731
    if plan := design.plans["cut"]:
        for stock in plan["stocks"]:
            many = sum(s["material"] == stock["material"] and abs(s["thick"] - stock["thick"]) < sheets.AGREE for s in plan["sheets"])
            yield stock["material"], many, f"{stock['sheet_said']}, really {sheets.measured(stock['thick'], plan['unit'])} {plan['unit']} thick"
    for tool, key, words in ((cnc, "bit", "CNC router"), (laser, "beam", "laser"), (cutter, "blade", "cutting machine")):
        if tool is cnc and (plan := design.plans[key]) and plan["machine"]["origin"]:
            for stock in plan["stocks"]:
                sizes = [(_room(cnc.drawing(sheet), plan["unit"]), len(sheet["pieces"][0]["row"]["pieces"])) for sheet in plan["sheets"] if sheet["stock"] is stock]
                yield stock["material"], sum(n for _, n in sizes), "For the Shaper Origin, with some wood to spare round each: " + ", ".join(f"{n} of {size}" for size, n in sizes)
        elif plan := design.plans[key]:
            unit, each = plan["unit"], {}
            for sheet, told in zip(plan["sheets"], tool.shown(plan)["sheets"]):
                each.setdefault((sheet["material"], told.get("thick")), []).append(_room(tool.drawing(sheet), unit))
            for (material, thick), sizes in each.items():
                thick = f", {sheets.measured(thick, unit)} {unit} thick" if thick and not ordered.says(material, thick) else ""
                yield material, len(sizes), f"For the {words}, at least {sizes[0]}{' each' if len(sizes) > 1 else ''}{thick}"
    if (prints := design.prints()) and prints["pieces"]:
        by = {}
        for piece in prints["pieces"]:
            by.setdefault((piece["material"] or "pla").upper(), []).append(whole_grams(piece["grams"]))
        colors = len({c for plate in prints["plates"] for c in plate["colors"] if c})
        for plastic, grams in by.items():
            yield f"{plastic} filament", 0, f"Roughly {sum(grams)} g for {said(len(grams), 'print')}{f', in {colors} colors' if colors > 1 and len(by) == 1 else ''}"


def whole_grams(grams):
    """What one print takes, as every page says it, so that the list is the sum of what stands beside the prints."""
    return max(1, round(grams))


def _room(size, unit):
    """A size to ask for in a shop, always up: to the next quarter inch or 5 mm."""
    step = sheets.INCH / 4 if unit == "in" else 5
    return " × ".join(sheets.said(math.ceil(mm / step - 1e-6) * step, unit, step) for mm in sorted(size, reverse=True)) + f" {unit}"


def _tools(design, steps, named):
    """[(name, note)] of every tool, each once."""
    out = {}

    def add(name, note=""):
        out.setdefault(name.casefold(), (name[:1].upper() + name[1:], note))

    if plan := design.plans["cut"]:
        add("Saw", "A table saw or a circular saw, for long straight cuts")
        add("Tape measure", "To mark every cut")
        unit, bits, sinks = plan["unit"], {}, {}
        for hole in (hole for panel in plan["panels"] for hole in panel["holes"] if not hole.get("pilot") and hole["d"] <= cutlist.BIGGEST_BIT):
            bits[cutlist.bit(hole["d"], unit)] = hole["d"]
            sinks |= {cutlist._small(max(s[1:3]), unit, up=True): max(s[1:3]) for s in hole["steps"] if s[0] == "sink"}
        if bits:
            add("Drill", "For the screw holes")
        for size in sorted(bits, key=bits.get):
            add(f"{size} {unit} drill bit", "For the holes in the panels")
        if sinks:
            add("Countersink bit", f"At least {max(sinks, key=sinks.get)} {unit} wide, so the screw heads sit flush")
    if (routed := design.plans["bit"]) and routed["machine"]["origin"]:
        add("Shaper Origin", "With ShaperTape and double-sided tape")
    elif routed:
        add("CNC router")
    if design.plans["beam"]:
        add("Laser cutter")
    if design.plans["blade"]:
        add("Cutting machine", "One for vinyl and card, like a Cricut")
    if (prints := design.prints()) and prints["pieces"]:
        add("3D printer", f"The files are laid out for a bed of {' × '.join(f'{v:g}' for v in prints['bed'][:2])} mm")
    for step in steps:
        for tool in (step.get("use") or "").split(", ") if not step.get("tools") else ():
            if tool.endswith(" bit"):
                add(re.sub(r"(?<!drill) bit$", " drill bit", tool), "A small hole first, so the wood doesn’t split")
            elif tool:
                add(tool, "For the screws" if tool.lower() == "screwdriver" else "")
    if not design.plans["wires"] and not any(step.get("use") for step in steps):
        # What a print is held with says its tools by its name. Only one that goes into the wall needs a hole first.
        for name in (item["name"] for item in design.stats.get("hardware") or ()):
            wall = "wall screw" in name
            for tool in step_tools.of([name], () if wall else (name,)):
                add(tool, "For the wall" if "rill" in tool else "For the screws")
    for tool in named:
        add(tool, "For the screws that hold the wires" if tool == step_tools.FLAT else "For the screws" if re.search("screwdriver|hex key", tool) else "")
    if design.boards:
        add("Computer with a USB port", "Once, to put the code on, with a USB cable for the board that carries data and doesn’t only charge")
    if sentences := message_offer.sentences(record := design.stats.get("_circuit") or {}):
        beeps = any(message_offer.SOUNDS.search(device["name"]) for device in record["devices"].values())
        add("Phone with the nurb app, and Wi-Fi", f"It messages your phone: “{sentences[0]}”{' Without a phone, it only beeps.' if beeps else ''}")
    # Together what is picked up together, and otherwise in the order it is used.
    rank = lambda one: next((n for n, words in enumerate((r"^(3D|CNC|Shaper|Laser|Cutting machine|Computer|Phone|Saw)", r"^Tape", r"^Drill$", r"drill bit", r"^Countersink")) if re.search(words, one[0])), 9)  # noqa: E731
    return sorted(out.values(), key=rank)


# ---- what is on the wiring page ----


def wiring(design):
    """[{"n", "text", "where", "colors": [(name, its color, the color of its edge)]}] for each join in the order of the steps."""
    table = wiring_steps.of(design.plans["wires"])
    out = []
    wet = any("submersible" in device["name"].lower() for device in table.record["devices"].values())
    for n in sorted(set(range(1, len(table.record["joins"]) + 1)) - set(table.map.cords)) + list(table.map.cords):
        wires = table.map.wires.get(n) or ()
        colors = list(dict.fromkeys(c for w in wires for c in w.colors))
        where = wiring_words.captions(table.map, n)[0] if len(wires) == 1 and not wires[0].flat else ""
        text = wiring_words.title(table.map, n)
        if n in table.map.cords:
            where = "At the very end, " + ("with the code on, and the pump under water" if wet else "once it’s all together")
        # "Onto the pin marked GND" says it when there is only one of them.
        out.append({"n": len(out) + 1, "text": text, "where": where if ", " in where else "", "colors": [(c, *wire_colors(c)) for c in colors]})
    return out


# ---- the pages ----


class _Page(cutlist._Paper):
    """The cut list's paper, with pictures and the colors of wires on it."""

    def image(self, pixels, x, y, w, h):
        """RGB pixels, as large as fits in the room, in its middle."""
        import pypdfium2
        from PIL import Image

        shot = Image.fromarray(pixels)
        k = min(w / shot.width, h / shot.height)
        w0, h0 = shot.width * k, shot.height * k
        one = pypdfium2.PdfImage.new(self.doc)
        one.set_bitmap(pypdfium2.PdfBitmap.from_pil(shot))
        one.set_matrix(pypdfium2.PdfMatrix(w0, 0, 0, h0, x + (w - w0) / 2, self.size[1] - y - (h + h0) / 2))
        self.now.insert_obj(one)

    def drawing(self, canvas, x, y):
        """A `Canvas` as it is, sharp at any size."""
        import pypdfium2

        with pypdfium2.PdfDocument(canvas.pdf()) as one:
            shape = one.page_as_xobject(0, self.doc).as_pageobject()
        shape.set_matrix(pypdfium2.PdfMatrix(1, 0, 0, 1, x, self.size[1] - y - canvas.size[1]))
        self.now.insert_obj(shape)

    def dot(self, x, y, r, color, edge):
        rgb = lambda c: [int(c[i : i + 2], 16) for i in (1, 3, 5)]  # noqa: E731
        raw, high, k = self.raw, self.size[1], 0.5523 * r
        y = high - y
        obj = raw.FPDFPageObj_CreateNewPath(x + r, y)
        for a, b, c, d, e, f in ((r, k, k, r, 0, r), (-k, r, -r, k, -r, 0), (-r, -k, -k, -r, 0, -r), (k, -r, r, -k, r, 0)):
            raw.FPDFPath_BezierTo(obj, x + a, y + b, x + c, y + d, x + e, y + f)
        raw.FPDFPath_Close(obj)
        raw.FPDFPath_SetDrawMode(obj, raw.FPDF_FILLMODE_ALTERNATE, True)
        raw.FPDFPageObj_SetFillColor(obj, *rgb(color), 255)
        raw.FPDFPageObj_SetStrokeColor(obj, *rgb(edge), 255)
        raw.FPDFPageObj_SetStrokeWidth(obj, 0.8)
        raw.FPDFPage_InsertObject(self.now, obj)


def _plain(text):
    """Without what no font here can print, which is left out rather than printed as a box."""
    return "".join(ch for ch in text if ch == " " or letterhead.has(ch))


def _picture(shot, w, h):
    """A thing's picture at three pixels a point, on white."""
    glb, view = shot
    return raster._flatten(instructions.picture({"pictures": [], "hardware": [(glb, 1, "")]} if view is None else {"pictures": [(glb, view, "")], "hardware": []}, 0, round(w * 3), round(h * 3)))


LETTER = 612.0, 792.0
# How big a row's picture is, and what stands round a row and over a group.
ROOMY, TIGHT = ((38.0, 26.0), 6, 16), ((30.0, 19.0), 3, 9)


def shopping_pdf(groups, title):
    """The list to take to the shop, upright like a list. One that only just runs over gets tighter rows, so nobody takes
    a second sheet along for two lines."""
    ink, said = _listed(groups, title, *ROOMY)
    if len(ink.pages) > 1:
        close = _listed(groups, title, *TIGHT)
        ink, said = close if len(close[0].pages) < len(ink.pages) else (ink, said)
    return _finished(ink, "Tick what you have already, and take the rest to the shop.", said)


def _listed(groups, title, shot, pad, over):
    ink = _Page(LETTER)
    wide, high = LETTER
    said, bottom = [], high - 56
    top = f"{cutlist.printable(title, '')}: shopping list".removeprefix(": ")
    text_x, right = MARGIN + 62, wide - MARGIN

    def fresh():
        ink.page()
        cutlist._top(ink, top[:1].upper() + top[1:], "For one" if len(ink.pages) == 1 else "")
        return MARGIN + 42

    def height(row, shots):
        name = ink.wrap(_plain(row["name"]), right - text_x - (shot[0] + 12 if shots else 0), 10.5, True)
        return name, max(shot[1] + pad if row["shot"] else 0, 3 + pad + 13 * len(name) + 11.5 * (bool(row["note"]) + bool(row["link"])))

    y = fresh()
    for group in groups:
        shots = any(row["shot"] for row in group["rows"])
        if y + 30 + height(group["rows"][0], shots)[1] > bottom:
            y = fresh()
        y += over
        ink.text(MARGIN, y, group["title"], 13, True)
        y += 7
        ink.path([(MARGIN, y), (right, y)], line=1.1)
        for row in group["rows"]:
            name, tall = height(row, shots)
            if y + tall > bottom:
                y = fresh()
            ink.box(MARGIN, y + pad + 1, 10, 10, line=0.9)
            count = "Some" if row["count"] == 0 else f"{row['count']} ×" if row["count"] else ""
            if count:
                ink.text(text_x - 8, y + pad + 10, count, 10.5, align="right")
            base = y + pad + 10
            for line in name:
                ink.text(text_x, base, line, 10.5, True)
                base += 13
            if row["note"]:
                ink.text(text_x, base - 1, cutlist._cut(ink, _plain(row["note"]), right - text_x - (shot[0] + 12 if shots else 0), 9), 9, ink=SOFT)
                base += 11.5
            if row["link"]:
                shown = cutlist._cut(ink, re.sub(r"^https://(www\.)?", "", row["link"]).rstrip("/"), right - text_x - 60, 9)
                ink.text(text_x, base - 1, shown, 9, ink=SOFT)
            if row["shot"]:
                ink.image(_picture(row["shot"], *shot), right - shot[0], y + (tall - shot[1]) / 2, *shot)
            y += tall
            ink.path([(MARGIN, y), (right, y)], line=0.4, ink=RULE)
            said += [*name, *([count] if count else [])]
        y += 8
    return ink, said


def wiring_pdf(design, rows, title):
    """The whole wiring in one picture, every wire in the order it goes in, and how the code gets on the board."""
    table = wiring_steps.of(design.plans["wires"])
    wide, high = cutlist.PAPERS["letter"]
    ink = _Page((wide, high))
    said, bottom, right = [], high - 50, wide - MARGIN
    column = 312.0
    name = f"{cutlist.printable(title, '')}: wiring".removeprefix(": ")
    x = right - column

    def heads(first):
        ink.page()
        cutlist._top(ink, name[:1].upper() + name[1:], "")
        ink.text(MARGIN, MARGIN + 28, "Keep USB unplugged until everything is in. Connect one after the other and go by the names printed on the parts, not by the colors." if first else "The rest of the wires.", 10, ink=SOFT)
        return MARGIN + 48

    y = heads(True)
    room = x - MARGIN - 24, bottom - y
    canvas, closer = whole(table.map, *room)
    ink.drawing(canvas, MARGIN, y)
    left = x
    for row in rows:
        text = ink.wrap(_plain(row["text"]), column - 52, 9.2, True)
        where = ink.wrap(_plain(row["where"]), column - 52, 8.5) if row["where"] else []
        tall = 8 + 12 * len(text) + 10.5 * len(where)
        if y + tall > bottom:
            if left == x:
                y, left = heads(False), MARGIN
            elif left == MARGIN:
                y, left = MARGIN + 48, MARGIN + column + 40
            else:
                y, left = heads(False), MARGIN
        ink.box(left, y + 5, 9, 9, line=0.9)
        ink.text(left + 30, y + 13, str(row["n"]), 9.5, True, align="right")
        for k, (_, color, edge) in enumerate(row["colors"][:1]):
            ink.dot(left + 41, y + 9.7, 4.2, color, edge)
        base = y + 13
        for line in text:
            ink.text(left + 52, base, line, 9.2, True)
            base += 12
        for line in where:
            ink.text(left + 52, base - 1, line, 8.5, ink=SOFT)
            base += 10.5
        y += tall
        ink.path([(left, y), (left + column, y)], line=0.4, ink=RULE)
        said += [str(row["n"]), *text, *where]
    if closer:
        ink.page()
        cutlist._top(ink, name[:1].upper() + name[1:], "")
        ink.text(MARGIN, MARGIN + 28, "The same picture from closer up: the part in the dashed frame.", 10, ink=SOFT)
        ink.drawing(closer(wide - 2 * MARGIN, bottom - MARGIN - 48), MARGIN, MARGIN + 48)
    return _finished(ink, "Pull the USB plug out before you touch a wire. The building steps show each one from close up.", said)


def _finished(ink, foot, said):
    of = len(ink.pages)
    for n, page in enumerate(ink.pages, 1):
        ink.now = page
        cutlist._foot(ink, foot, n, of)
    data = ink.bytes()
    _verify(data, said)
    return data


def _verify(data, said):
    """Raises Refused unless every name and number stands on the finished pages."""
    import pypdfium2

    found = {}
    with pypdfium2.PdfDocument(data) as doc:
        for page in doc:
            for row in cutlist._lines(page):
                for _, words in row:
                    found[words] = found.get(words, 0) + 1
    # A line can be in several fonts, and then it is in several pieces.
    whole = " ".join(found)
    for words in dict.fromkeys(map(letterhead.written, said)):
        if words not in found and not all(part in whole for part in words.split()):
            raise Refused(f"The page came out without “{words}”. Ask for a change in the chat, and nurb tries again.")
