"""Pieces for the person's own laser, laid out on their material and written as one SVG for each sheet.

Plain Python, for the serve, which never loads the kernel. A build says what each piece is (`laser_read.py`).
This decides whether nurb makes a file at all, lays the pieces out with `nest.py`, moves every line by half
the width of the cut, and writes the file. Then `proved` opens the finished file, takes the cut away from it
again and holds what is left against the design. When anything differs there is no file.

Sizes are in mm, x along the sheet and y up it, as somebody looks down into the laser.

The file is an SVG because Glowforge, LightBurn and xTool Studio all take one for cutting. What each of them
wants of it is in docs/makers/LASERS.md: a page in mm over a viewBox at 96 dots an inch, so it comes out at
true size in one that reads the units and in one that guesses, plain closed paths, and a color for each kind
of line that is an exact LightBurn layer and rises the way Glowforge orders its steps.
"""

import functools
import hashlib
import json
import math
import pathlib
import re
import threading
import xml.etree.ElementTree as ET

from . import outlines, sheets

Refused = sheets.Refused
# What each kind of line is drawn in: burned first, holes next, and the outline that lets a piece drop last.
COLORS = {"engrave": "#000000", "score": "#0000FF", "inside": "#FF0000", "outside": "#FF00FF"}
PX = 96 / 25.4
# The width of the cut nobody measured. Glowforge's staff said 0.2 to 0.56, LightBurn's own example is 0.185.
KERF = 0.2
# Between two finished pieces, and from a piece to the end of the sheet or of where the laser reaches.
GAP = 3.0
EDGE = 3.0
# What a laser reaches when nobody said and nurb doesn't know the machine: the common home size.
AREA = (495.0, 279.0)
# The file and the design may differ by this, and engraving by a little more.
AGREE = 0.02
BURNED = 0.1
# Less than this left between two cuts burns away, and less than that is worth a word.
THIN = 0.5
SLIM = 1.0
# Above this, in mm, many home lasers don't cut through.
THICK = 6.6
LASER = re.compile(r"laser(?! ?(level|printer|pointer|measure|distance|tape|thermo|line))|glowforge|xtool|\bk40\b|omtech|ortur|atomstack|sculpfun|falcon|gweike", re.I)


@functools.lru_cache(maxsize=1)
def known():
    return json.loads(pathlib.Path(__file__).with_name("lasers.json").read_text(encoding="utf-8"))


# ---- what may go in a laser ----


def judge(material, light=None):
    """{verdict, say} for a material by its name: "ok" when laser makers list it, "never" and "cant" when nothing
    should be cut, and "ask" for everything nurb can't tell, because a wrong guess here is toxic gas."""
    said = known()
    # "P.V.C." and "3mmPVC" are PVC too.
    text = re.sub(r"(?<=\b[a-z])\.(?=[a-z]\b)", "", material.lower())
    text = re.sub(r"(?<=\d)(?=[a-z])", " ", re.sub(said["unsaid"], " ", text))
    for words, means in said["same"].items():
        text = re.sub(words, means, text)
    for row in said["never"]:
        if re.search(row["words"], text):
            return {"verdict": "never", "say": f"nurb won’t make a laser file for {row['name']}. {row['why']}, and {row['who']} says to keep it out of a laser. Use acrylic, plywood or cardboard, or make it another way."}
    for row in said["cant"]:
        if re.search(row["words"], text):
            many = " and " in row["name"]
            return {"verdict": "cant", "say": f"{row['name']} can’t be cut on a home laser{', only marked' if not many else ''}. Use another material, or make it another way."}
    graded = re.search(said["graded"], text)
    for row in said["ask"]:
        if re.search(row["words"], text) and not (graded and row.get("graded")):
            return {"verdict": "ask", "say": f"nurb can’t tell whether “{material}” may go in a laser. {row['say']}"}
    row = next((row for row in said["known"] if re.search(row["words"], text)), None)
    # One good word is not enough: "credit card" and "wood PLA" have one too. Every word has to be known.
    rest = text
    for one in said["known"]:
        rest = re.sub(one["words"], " ", rest)
    strange = [word for word in re.findall(r"[^\W\d_]+", rest) if word not in said["plain"]]
    if row and strange:
        return {"verdict": "ask", "say": f"nurb doesn’t know what “{' '.join(strange)}” means in “{material}”, and some sheets give off toxic gas in a laser. If it’s an ordinary sheet, call it what it is, like 3 mm birch plywood or 3 mm cast acrylic."}
    if row is None:
        return {"verdict": "ask", "say": f"nurb doesn’t know what “{material}” is made of, and some sheets give off toxic gas in a laser. Say what it is, from its label or the shop’s page."}
    if row["name"] == "acrylic" and light == "diode" and re.search(r"clear|transparent|\bblue\b|\bwhite\b", text):
        return {"verdict": "cant", "say": f"A blue diode laser, like yours, doesn’t cut {material}: the light goes through it or bounces off. Use a dark, solid color, or wood."}
    if row["name"] == "acrylic" and light is None and re.search(r"clear|transparent|\bblue\b|\bwhite\b", text):
        return {"verdict": "ok", "say": "A blue diode laser doesn’t cut clear, blue or white acrylic. A CO2 laser does. Check which one yours is."}
    return {"verdict": "ok", "say": row.get("note")}


# ---- what the person has ----


def machine_of(have):
    """The person's laser: {name, area, area_said, guess, light}, or None when there is none on their list."""
    from . import owned

    rows = [t for t in have.get("tools", ()) if LASER.search(t["name"]) or t["name"].lower() == "laser"]
    if not rows:
        return None
    of = lambda t: next((m for m in known()["machines"] if re.search(m["words"], t["name"], re.I)), None)  # noqa: E731
    row = max(rows, key=lambda t: (bool(t.get("takes")), bool(of(t))))
    model = of(row)
    light = model["light"] if model else "diode" if re.search(r"diode", row["name"], re.I) else "co2" if re.search(r"co2", row["name"], re.I) else None
    if row.get("takes"):
        text, mm = owned.sizes(row["takes"])
        mm = mm if len(mm) == 2 else [mm[0], mm[0]]
        return {"name": row["name"], "area": (max(mm), min(mm)), "said": text, "guess": False, "light": light, "model": model and model["name"]}
    return {"name": row["name"], "area": tuple(map(float, model["area"])) if model else AREA, "said": None, "guess": not model, "light": light, "model": model and model["name"]}


def mine(have, material, thick):
    """The row on the person's list for this sheet. A design can leave the size out of the name, and the list
    has it: "Basswood plywood" drawn 3 mm thick is their "3 mm basswood plywood"."""
    return sheets.owned_sheet(have, {"material": material}) or (None if re.search(r"\d", material) else sheets.owned_sheet(have, {"material": f"{thick:g} mm {material}"}))


def _area_said(mm, unit, spare=0.3):
    """`spare` is how much a size may be rounded up, in mm. The makers' areas are kept in whole mm, so 11 in is there as 279."""
    if unit == "mm":
        return f"{mm[0]:g} × {mm[1]:g} mm"
    # Rounded down, because nothing may go past where it reaches.
    return " × ".join(sheets.said(math.floor((v + spare) / sheets.INCH * 8) / 8 * sheets.INCH, "in", sheets.INCH / 8) for v in mm) + " in"


def stocks_of(rows, have):
    """(unit, the laser, [stock, ...]): each material the pieces are cut from, with what is known about it."""
    from . import owned

    unit = sheets.unit_of(have, [row["material"] for row in rows])
    laser = machine_of(have) or {"name": None, "area": AREA, "said": None, "guess": True, "light": None}
    laser["said"] = laser["said"] or _area_said(laser["area"], unit, 0.9)
    stocks = []
    for row in rows:
        if "thick" not in row:
            continue
        stock = next((s for s in stocks if s["material"].casefold() == row["material"].casefold() and abs(s["thick"] - row["thick"]) < sheets.AGREE), None)
        if stock is None:
            stocks.append(stock := {"material": row["material"], "thick": row["thick"], "rows": []})
        stock["rows"].append(row)
    for stock in stocks:
        row = mine(have, stock["material"], round(stock["thick"], 2))
        stock.update(sheets._thickness(row, stock, unit), owned=row and row["name"])
        kerf = row and row.get("kerf")
        stock["kerf"], stock["kerf_guess"] = (owned.sizes(kerf)[1][0], False) if kerf else (KERF, True)
        size = row and row.get("sheet") and owned.sizes(row["sheet"])
        stock["sheet"], stock["sheet_said"], stock["sheet_guess"] = (tuple(size[1]), size[0], False) if size else (laser["area"], laser["said"], True)
        # Turned the way that puts most of it under the laser.
        both = [(min(a, laser["area"][0]), min(b, laser["area"][1])) for a, b in (stock["sheet"], stock["sheet"][::-1])]
        stock["room"] = max(both, key=lambda r: (round(r[0] * r[1]), r[0]))
    return unit, laser, stocks


# ---- the layout ----

_kept, _made, _lock = {}, {}, threading.Lock()


def _laid(stock):
    """[[(row, degrees, x, y), ...], ...] a list for each sheet. Kept, because the solver can take seconds and
    a new width of the cut moves nothing."""
    from . import nest

    rows = stock["rows"]
    around = [outlines.corners(row["outline"]) for row in rows]
    counts = [len(row["pieces"]) for row in rows]
    # Half the widest cut on every side, so the line itself stays inside too.
    size = [v - 2 * EDGE for v in stock["room"]]
    key = hashlib.sha256(json.dumps([around, counts, size, GAP]).encode()).hexdigest()
    with _lock:
        found = _kept.get(key)
    if found is None:
        for k, row in enumerate(rows):
            if nest.on_sheets([around[k]], [1], size, GAP) is None:
                return row
        found = nest.on_sheets(around, counts, size, GAP)
        with _lock:
            # Two who asked at once get the same layout, or one's file would not be the other's picture.
            found = _kept.setdefault(key, found)
            for old in list(_kept)[:-40]:
                del _kept[old]
    return [[(rows[k], d, x + EDGE, y + EDGE) for k, d, x, y in sheet] for sheet in found]


def placed(loop, degrees, x, y):
    """A loop turned about (0, 0) and then moved."""
    # Quarter turns, so the cosine is exactly what it should be.
    c, s = {0: (1, 0), 90: (0, 1), 180: (-1, 0), 270: (0, -1)}.get(round(degrees, 6) % 360) or (math.cos(math.radians(degrees)), math.sin(math.radians(degrees)))
    at = lambda u, v: [u * c - v * s + x, u * s + v * c + y]  # noqa: E731
    return [[*at(p[0], p[1]), *([*at(p[2], p[3]), p[4], p[5]] if len(p) > 2 else [])] for p in loop]


def cuts(row):
    """(the outline, every line cut inside it), in the piece's own frame."""
    return row["outline"], [*row["openings"], *(outlines.ring(r) for r in row["rounds"])]


def plan(rows, have):
    """The whole plan, or Refused with why there is no file and what to do."""
    unit, laser, stocks = stocks_of(rows, have)
    wrong = []
    for row in rows:
        if "problem" in row:
            wrong.append(f"{row['name']}: {row['problem']}.")
    for material in dict.fromkeys(row["material"] for row in rows):
        verdict = judge(material, laser["light"])
        if verdict["verdict"] != "ok":
            wrong.append(verdict["say"])
    if wrong:
        raise Refused("\n".join(wrong))
    out = []
    for stock in stocks:
        for row in stock["rows"]:
            _cuttable(row, stock, unit)
        laid = _laid(stock)
        if isinstance(laid, dict):
            raise Refused(f"{laid['name']} is {_across(laid, unit)}, and there is room for {_area_said([v - 2 * EDGE for v in stock['room']], unit)}. Make it smaller, or in two pieces that push together.")
        for n, pieces in enumerate(laid, 1):
            out.append({
                "stock": stock, "material": stock["material"], "thick": stock["thick"], "kerf": stock["kerf"], "size": _page(stock["room"]), "n": n, "of": len(laid),
                "pieces": [{"row": row, "letter": row["letter"], "turned": d, "x": x, "y": y} for row, d, x, y in pieces],
            })
    for n, sheet in enumerate(out, 1):
        sheet["number"] = n
    return {"unit": unit, "laser": laser, "stocks": stocks, "sheets": out, "rows": rows}


def _page(room):
    """The page as big as the room there is, but never exactly 5 to 3: people report Glowforge stretching those."""
    across, up = (round(v, 3) for v in room)
    return [across, up - 1.0 if abs(max(across, up) / min(across, up) - 5 / 3) < 0.002 else up]


def _across(row, unit):
    return " × ".join(sheets.exact(v, unit) for v in row["size"]) + f" {unit}"


def _cuttable(row, stock, unit):
    """Raises Refused for a piece whose slots close up or whose thin places burn away."""
    key = json.dumps([row["outline"], row["openings"], row["rounds"]])
    if _closes(key, stock["kerf"]):
        raise Refused(f"{row['name']} has a slot or a hole no wider than the laser’s own cut, which is {sheets.exact(stock['kerf'], unit)} {unit}. Make it wider.")
    if _thin(key, THIN):
        raise Refused(f"{row['name']} has less than {sheets.exact(THIN, unit)} {unit} left between two cuts, which burns away. Leave at least {sheets.exact(SLIM, unit)} {unit}.")
    row["slim"] = _thin(key, SLIM)


def _narrow(shape, wide, tip):
    """Is some of this narrower than `wide`? Not the tip of a sharp corner, which always is: that hangs on the
    rest at one end and is no longer than `tip`."""
    kept = _grown(_grown(shape, -wide / 2), wide / 2 + 1e-3)
    parts = kept.decompose() if not kept.is_empty() else []
    for lost in (shape - kept).decompose():
        x0, y0, x1, y1 = lost.bounds()
        long = math.hypot(x1 - x0, y1 - y0)
        if lost.area() < 0.02 * long or long < wide / 4:
            continue  # the hair that flat facets leave
        near = _grown(lost, 0.02)
        ends = sum(len([p for p in (near ^ part).decompose() if p.area() > 1e-5]) for part in parts)
        if ends != 1 or long > tip:
            return True
    return False


@functools.lru_cache(maxsize=400)
def _thin(key, wide):
    outline, openings, rounds = json.loads(key)
    shape = _solid([outlines.corners(outline, 0.01)], "NonZero")
    for loop in [*openings, *(outlines.ring(r) for r in rounds)]:
        shape = shape - _solid([outlines.corners(loop, 0.01)], "NonZero")
    return _narrow(shape, wide, 6 * wide)


@functools.lru_cache(maxsize=400)
def _closes(key, kerf):
    """Does a hole, or a notch in the outline, close up when it is as narrow as the cut itself?"""
    outline, openings, rounds = json.loads(key)
    whole = _solid([outlines.corners(outline, 0.01)], "NonZero")
    x0, y0, x1, y1 = whole.bounds()
    around = _solid([[(x0 - 5, y0 - 5), (x1 + 5, y0 - 5), (x1 + 5, y1 + 5), (x0 - 5, y1 + 5)]], "NonZero") - whole
    return any(_narrow(shape, 1.2 * kerf, max(1.5, 8 * kerf)) for shape in (around, *(_solid([outlines.corners(loop, 0.01)], "NonZero") for loop in [*openings, *(outlines.ring(r) for r in rounds)])))


def _box(loop):
    points = outlines.corners(loop)
    xs, ys = zip(*points)
    return min(xs), min(ys), max(xs), max(ys)


# ---- the file ----


@functools.lru_cache(maxsize=2000)
def _along(key, by):
    """Where the middle of the cut runs beside a line, `by` mm outside it. Lines and arcs moved one by one, or
    where that ties itself in a knot, at a curve tighter than the cut, the same line stepped out by a library."""
    import manifold3d

    loop = json.loads(key)
    moved = outlines.offset(loop, by)
    drawn = _solid([outlines.corners(loop, 0.002)], "NonZero")
    # What a round beam makes of this line, whoever worked out its path.
    comes = _grown(_grown(drawn, by), -by)
    if len(moved) > 1:
        path = _solid([outlines.corners(moved, 0.002)])
        if path.num_contour() == 1 and _same(_grown(path, -by), comes, AGREE / 4):
            return moved
    path = drawn.offset(by, manifold3d.JoinType.Miter, 4.0).simplify(AGREE / 8)
    runs = path.to_polygons()
    if len(runs) != 1 or not _same(_grown(path, -by), comes, AGREE / 2):
        raise Refused("One of the lines closes up when the laser’s cut is allowed for. Make its narrow places wider.")
    return [[float(x), float(y)] for x, y in runs[0]]


def lines(sheet):
    """[(kind, name, [loop, ...])] of one sheet in the order to burn them, each cut moved off its edge by half
    the width of the cut, so the piece comes out the size it is drawn."""
    half = sheet["kerf"] / 2
    burned, inside, outside = [], [], []
    seen = {}
    for piece in sheet["pieces"]:
        row = piece["row"]
        seen[row["letter"]] = many = seen.get(row["letter"], 0) + 1
        name = row["letter"] + (f"{many}" if many > 1 else "")
        put = lambda loop, piece=piece: placed(loop, piece["turned"], piece["x"], piece["y"])  # noqa: E731
        outline, holes = cuts(row)
        burned += [("engrave", f"{name}-engrave-{n}", [put(loop) for loop in e["loops"]]) for n, e in enumerate(row["engraved"], 1)]
        inside += [("inside", f"{name}-hole-{n}", [put(_along(json.dumps(loop), -half))]) for n, loop in enumerate(holes, 1)]
        outside.append(("outside", f"{name}-outline", [put(_along(json.dumps(outline), half))]))
    return [*burned, *inside, *outside]


def _d(loop, tall, px=PX):
    """One closed loop as an SVG path. y runs down the page there, so it is turned over as it is written,
    and arcs are cubic curves, which every one of the programs reads."""
    if not loop:
        raise _wrong("a line is too small for the laser’s cut")
    at = lambda x, y: f"{x * px:.4f} {(tall - y) * px:.4f}"  # noqa: E731
    out = [f"M{at(*loop[0][:2])}"]
    for n, c in enumerate(loop):
        after = loop[(n + 1) % len(loop)]
        last = n == len(loop) - 1
        if len(c) == 2:
            if not last:
                out.append(f"L{at(*after[:2])}")
            continue
        start, sweep = outlines.turn(c, after)
        many = max(1, math.ceil(sweep / (math.pi / 4) - 1e-9))
        step = c[5] * sweep / many
        pull = 4 / 3 * math.tan(step / 4) * c[4]
        for k in range(many):
            a, b = start + step * k, start + step * (k + 1)
            p = (c[2] + c[4] * math.cos(a), c[3] + c[4] * math.sin(a))
            q = after[:2] if k == many - 1 else (c[2] + c[4] * math.cos(b), c[3] + c[4] * math.sin(b))
            out.append(f"C{at(p[0] - pull * math.sin(a), p[1] + pull * math.cos(a))} {at(q[0] + pull * math.sin(b), q[1] - pull * math.cos(b))} {at(*q)}")
    return "".join([*out, "Z"])


def write(size, drawn):
    """An SVG at true size. `drawn` is [(kind, name, [closed loop, ...])], or for "score" open lines of points."""
    wide, tall = size
    rows = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{wide:g}mm" height="{tall:g}mm" viewBox="0 0 {wide * PX:.4f} {tall * PX:.4f}">']
    for kind, name, loops in drawn:
        if kind == "score":
            d = "".join("M" + "L".join(f"{x * PX:.4f} {(tall - y) * PX:.4f}" for x, y in line) for line in loops)
        else:
            d = "".join(_d(loop, tall) for loop in loops)
        look = f'fill="{COLORS[kind]}" fill-rule="evenodd" stroke="none"' if kind == "engrave" else f'fill="none" stroke="{COLORS[kind]}" stroke-width="0.25"'
        rows.append(f'<path id="{name}" {look} d="{d}"/>')
    return "\n".join([*rows, "</svg>", ""]).encode("ascii")


class Wrong(ValueError):
    """The file isn't what it should be."""


_STEP = re.compile(r"([MLCZ])([^MLCZ]*)")


def runs_of(text, scale, tall, many=False):
    """([[point, ...], ...], does every one close?) for an SVG path of M, L, C and Z, in mm with y up. `many` is
    for one with several points to an L."""
    runs, points, closed = [], None, True
    if _STEP.sub("", text).strip():
        raise Wrong("one of its lines can't be read")
    for letter, rest in _STEP.findall(text):
        numbers = [float(v) * scale for v in rest.split()]
        spots = [(numbers[k], tall - numbers[k + 1]) for k in range(0, len(numbers) - 1, 2)]
        if len(numbers) != {"M": 2, "L": 2, "C": 6, "Z": 0}[letter] and not (letter == "L" and many):
            raise Wrong("one of its lines can't be read")
        if letter == "M":
            closed = closed and points is None
            points = [spots[0]]
            runs.append(points)
        elif points is None:
            raise Wrong("one of its lines starts nowhere")
        elif letter == "Z":
            if math.dist(points[0], points[-1]) < 1e-6 and len(points) > 1:
                points.pop()
            points = None
        elif letter == "L":
            points += spots
        else:
            (x0, y0), ((x1, y1), (x2, y2), (x3, y3)) = points[-1], spots
            # Close enough that the straight runs between lie within 0.002 mm of a curve that turns an eighth.
            steps = max(12, math.ceil(7 * math.sqrt(math.dist((x0, y0), (x1, y1)) + math.dist((x1, y1), (x2, y2)) + math.dist((x2, y2), (x3, y3)))))
            for k in range(1, steps + 1):
                t = k / steps
                a, b, c, e = (1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t**3
                points.append((a * x0 + b * x1 + c * x2 + e * x3, a * y0 + b * y1 + c * y2 + e * y3))
    return runs, closed and points is None


def page_of(root):
    """([wide, tall], mm to a unit) of an SVG that says its size in mm."""
    if root.tag != "{http://www.w3.org/2000/svg}svg":
        raise Wrong("it isn't an SVG")
    size = []
    for key in ("width", "height"):
        found = re.fullmatch(r"([\d.]+)mm", root.get(key, ""))
        if not found:
            raise Wrong("it doesn't say how big it is")
        size.append(float(found[1]))
    box = [float(v) for v in root.get("viewBox", "").split()]
    if len(box) != 4 or box[:2] != [0, 0] or min(box[2:]) <= 0:
        raise Wrong("it doesn't say how big it is")
    scale = size[0] / box[2]
    # Two programs read the units and one may not: both have to come to the same size.
    if abs(scale * box[3] - size[1]) > 1e-3 or abs(scale * PX - 1) > 1e-5:
        raise Wrong("its scale is off")
    return size, scale


def read(data):
    """What a file from `write` holds, in mm with y up: {size, marks: [(kind, closed?, [points, ...])]}. It
    knows nothing about how the file was made, and anything it doesn't expect raises Wrong."""
    root = ET.fromstring(data)
    svg = "{http://www.w3.org/2000/svg}"
    size, scale = page_of(root)
    marks = []
    for child in root:
        if child.tag != f"{svg}path" or len(child) or set(child.attrib) - {"id", "fill", "fill-rule", "stroke", "stroke-width", "d"}:
            raise Wrong("it has something in it besides plain lines")
        fill, stroke = child.get("fill"), child.get("stroke")
        kind = next((k for k, color in COLORS.items() if color == (fill if k == "engrave" else stroke)), None)
        if kind is None or (fill if kind != "engrave" else stroke) != "none" or (kind == "engrave" and child.get("fill-rule") != "evenodd"):
            raise Wrong("one of its lines is in no color it should have")
        runs, closed = runs_of(child.get("d", ""), scale, size[1], kind == "score")
        if not runs:
            raise Wrong("one of its lines is empty")
        if kind != "score" and not closed:
            raise Wrong("one of its lines doesn't close")
        marks.append((kind, closed, runs))
    if not marks:
        raise Wrong("there is nothing in it")
    order = [list(COLORS).index(kind) for kind, *_ in marks]
    if order != sorted(order):
        raise Wrong("an outline is cut before a hole inside it")
    return {"size": size, "marks": marks}


# ---- the same numbers, worked out again ----


def _wrong(why):
    return Refused(f"nurb checks the finished file against the design, and they don’t agree: {why}. So there is no file yet. Ask for a change in the chat, and nurb tries again.")


def _solid(loops, rule="EvenOdd"):
    import manifold3d
    import numpy as np

    return manifold3d.CrossSection([np.asarray(loop, dtype=float) for loop in loops], getattr(manifold3d.FillRule, rule))


def _grown(shape, by):
    import manifold3d

    return shape.offset(by, manifold3d.JoinType.Round, 2.0, 96)


def proved(data, sheet):
    """Raises Refused unless this finished file, cut with a beam as wide as the sheet's `kerf`, leaves the pieces
    of the design: every one, at its size, with nothing cut twice, nothing over the edge and holes first."""
    import numpy as np

    try:
        found = read(data)
    except (Wrong, ET.ParseError, ValueError) as why:
        raise _wrong(f"it came out wrong, {why}") from None
    room, half = sheet["size"], sheet["kerf"] / 2
    if any(abs(a - b) > 1e-3 for a, b in zip(found["size"], room)):
        raise _wrong("the page is another size")
    loops = {kind: [] for kind in COLORS}
    for kind, _, runs in found["marks"]:
        if kind in ("inside", "outside") and len(runs) != 1:
            raise _wrong("two cuts are one line")
        loops[kind].append(runs)
    outer = [np.array(runs[0]) for runs in loops["outside"]]
    inner = [np.array(runs[0]) for runs in loops["inside"]]
    for line in [*outer, *inner, *(np.array(run) for runs in loops["engrave"] for run in runs)]:
        if line.min() < half or (line.max(axis=0) > np.array(room) - half).any():
            raise _wrong("something is over the edge of the sheet")
    _once([*outer, *inner])
    wanted = list(sheet["pieces"])
    if len(outer) != len(wanted):
        raise _wrong("it has another number of pieces")
    if len(inner) != sum(len(cuts(piece["row"])[1]) for piece in wanted):
        raise _wrong("it has another number of holes")
    left, burned = list(outer), [_solid(runs) for runs in loops["engrave"]]
    for piece in wanted:
        row, name = piece["row"], piece["row"]["name"]
        outline, holes = cuts(row)
        lie = lambda loop: np.array(outlines.corners(placed(loop, piece["turned"], piece["x"], piece["y"]), 0.002))  # noqa: B023, E731
        drawn = _solid([lie(outline)], "NonZero")
        for hole in holes:
            drawn = drawn - _solid([lie(hole)], "NonZero")
        box = np.array(drawn.bounds())
        at = min(range(len(left)), key=lambda k: float(np.abs(np.r_[left[k].min(axis=0), left[k].max(axis=0)] - box).sum()))
        line = left.pop(at)
        # The beam takes half its width on both sides of its line. What it leaves is the piece.
        piece_left = _grown(_solid([line], "NonZero"), -half)
        mine = [hole for hole in inner if (hole.min(axis=0) >= line.min(axis=0)).all() and (hole.max(axis=0) <= line.max(axis=0)).all()]
        for hole in mine:
            piece_left = piece_left - _grown(_solid([hole], "NonZero"), half)
        # A round beam can't reach into a square corner, so that much stays: the drawing with such corners filled in.
        whole = _grown(_grown(drawn, half), -half)
        if (piece_left - _grown(whole, AGREE)).area() > 1e-3 or (_grown(whole, -AGREE) - piece_left).area() > 1e-3:
            raise _wrong(f"{name} doesn’t come out the way it is drawn")
        want = [_solid([lie(loop) for loop in e["loops"]]) for e in row["engraved"]]
        for mark in want:
            k = next((k for k, one in enumerate(burned) if abs(one.area() - mark.area()) < 0.05 + 0.005 * mark.area() and _same(one, mark, AGREE)), None)
            if k is None:
                raise _wrong(f"the engraving on {name} isn’t where it is drawn")
            del burned[k]
    if burned:
        raise _wrong("it engraves something that isn’t in the design")
    return found


def _same(a, b, by):
    return (a - _grown(b, by)).area() < 1e-3 and (_grown(a, -by) - b).area() < 1e-3 and (b - _grown(a, by)).area() < 1e-3


def _once(cut):
    """No line cut twice, and no two closer than leaves something between them."""
    import numpy as np

    boxes = [(line.min(axis=0), line.max(axis=0)) for line in cut]
    for n, a in enumerate(cut):
        for m in range(n):
            if np.maximum(boxes[n][0] - boxes[m][1], boxes[m][0] - boxes[n][1]).max() > THIN / 2:
                continue
            b = cut[m]
            if min(_apart(a, b), _apart(b, a)) < THIN / 2:
                raise _wrong("two cuts run into each other")


def _apart(points, line):
    import numpy as np

    after = np.roll(line, -1, axis=0) - line
    best = math.inf
    for at in range(0, len(points), 400):
        p = points[at : at + 400, None]
        t = np.clip(((p - line) * after).sum(-1) / np.maximum((after**2).sum(-1), 1e-18), 0, 1)
        best = min(best, float(np.linalg.norm(line + t[..., None] * after - p, axis=-1).min()))
    return best


def _of_the_model(rows, glb, burned="engraving"):
    """Raises Refused unless what the build read off each solid is what the model on screen is made of."""
    import numpy as np

    from . import ordered

    for row in rows:
        outline, holes = cuts(row)
        for n, corners in enumerate(ordered._model(glb, row)):
            try:
                ordered.against({**row, "_alike": n > 0}, corners, [outline, *holes], False)
            except Refused:
                raise _wrong(f"{row['name']} isn’t the size it is in the design") from None
            if n or not row["engraved"]:
                continue
            normal = np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0])
            up = normal[:, 2] > 0.999 * np.maximum(np.linalg.norm(normal, axis=1), 1e-12)
            level = corners[:, :, 2].mean(axis=1)
            floor = up & (level < row["thick"] - 0.01) & (level > 0.01)
            seen = _solid(corners[floor][:, :, :2], "Positive")
            want = _solid([])
            for e in row["engraved"]:
                want = want + _solid([outlines.corners(loop, 0.01) for loop in e["loops"]])
            if not _same(seen, want, BURNED):
                raise _wrong(f"the {burned} on {row['name']} isn’t where the design has it")


def _joined(rows, glb):
    """Does another piece go into a slot, a hole or a notch of one of these? Then the thickness has to be right."""
    from scipy.spatial import ConvexHull

    from . import cnc

    things = cnc._things(glb)
    for row in rows:
        outline, holes = cuts(row)
        around = outlines.corners(outline, 0.01)
        hull = _solid([[around[k] for k in ConvexHull(around).vertices]], "NonZero")
        gaps = (hull - _solid([around], "NonZero")).decompose() + [_solid([outlines.corners(hole, 0.01)], "NonZero") for hole in holes]
        # By its volume and not its share: a notch in a curved edge is a small part of what the curve leaves.
        if any(cnc._filled(row, gap, 0.0, things, bought=False, least=5.0) for gap in gaps):
            return True
    return False


def made(stats, findings, glb, have):
    """The checked plan with the file of each sheet, or Refused with everything in the way."""
    if wrong := sheets.refused_by(findings, "laser_flat"):
        raise Refused("\n".join(dict.fromkeys(wrong)))
    rows = [dict(row) for row in stats.get("_laser") or []]
    if not rows:
        raise Refused("Nothing in this design is cut on a laser.")
    # The page, the steps and the agent all ask, and the answer only changes with these.
    key = hashlib.sha256(json.dumps([rows, have], sort_keys=True).encode() + hashlib.sha256(glb).digest()).hexdigest()
    with _lock:
        if key in _made:
            return _made[key]
    out = plan(rows, have)
    _of_the_model(out["rows"], glb)
    for sheet in out["sheets"]:
        sheet["file"] = write(sheet["size"], lines(sheet))
        proved(sheet["file"], sheet)
    out["joined"] = _joined(out["rows"], glb)
    with _lock:
        _made[key] = out
        for old in list(_made)[:-8]:
            del _made[old]
    return out


# ---- the fit test ----

# A tab and a row of slots, all cut by the same beam. A slot drawn 2k narrower than the tab is the tab's own
# size once a beam k wide has eaten into both, so the slot the tab just pushes into says how wide the beam is.
TAB = 10.0
DEEP, PITCH, TALL, FOOT = 12.0, 18.0, 30.0, 6.0
# How wide each slot is for: every 0.05 mm, or every 0.002 in, which is the same.
WIDTHS = {"mm": [round(0.05 * k, 2) for k in range(1, 11)], "in": [round(0.002 * k, 3) for k in range(1, 11)]}
# The strokes of a digit as on a calculator, (from, to) on a grid 1 wide and 2 tall, and the digits made of them.
_STROKES = {"a": ((0, 2), (1, 2)), "b": ((1, 2), (1, 1)), "c": ((1, 1), (1, 0)), "d": ((0, 0), (1, 0)), "e": ((0, 0), (0, 1)), "f": ((0, 1), (0, 2)), "g": ((0, 1), (1, 1))}
_DIGITS = {"0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg"}


def _number(text, middle, bottom, tall=3.6):
    """A number as open strokes that never touch, so nothing drops out if somebody cuts it by mistake."""
    unit = tall / 2
    wide = {".": 0.5}
    x = middle - unit * sum(wide.get(c, 1.55) for c in text) / 2 + 0.275 * unit
    out = []
    for c in text:
        if c == ".":
            out.append([(x - 0.05 * unit, bottom), (x + 0.12 * unit, bottom)])
        for stroke in _DIGITS.get(c, ""):
            (a, b), (e, f) = _STROKES[stroke]
            pull = lambda p, q: p + (q - p) * 0.14  # noqa: E731
            out.append([(x + unit * pull(a, e), bottom + unit * pull(b, f)), (x + unit * pull(e, a), bottom + unit * pull(f, b))])
        x += unit * wide.get(c, 1.55)
    return out


def fit_test(unit, room=AREA):
    """(the file, [each slot's number]): a small piece to cut from the real sheet, to find how wide the cut is.
    `room` is what there is of the sheet under the laser, and a small one gets its slots in more rows."""
    widths = WIDTHS[unit]
    said = [f"{w:g}" if unit == "mm" else f"{w:.3f}"[1:] for w in widths]
    mm = [w * (1 if unit == "mm" else sheets.INCH) for w in widths]
    across = min(len(widths), int((room[0] - 2 * EDGE) // PITCH))
    rows = [range(k, min(k + across, len(widths))) for k in range(0, len(widths), across)] if across >= 2 else []
    stem = 2 * TAB + DEEP + 4
    # Beside the last row when that leaves room for it, or else above.
    beside = bool(rows) and len(rows[-1]) * PITCH + GAP + 2 * TAB <= room[0] - 2 * EDGE and len(rows[-1]) < across
    high = len(rows) * (TALL + GAP) + (max(0.0, stem - TALL) if beside else stem) - (GAP if beside else 0.0)
    size = [max((across * PITCH if rows else 0) + 2 * EDGE, 2 * TAB + 2 * EDGE), high + 2 * EDGE]
    if not rows or size[1] > room[1] + 1e-6:
        raise Refused("The fit test needs a bigger piece than that, about 100 × 115 mm. Cut it from another piece of the same sheet.")
    marks, combs, spots = [], [], []
    for n, row in enumerate(rows):
        x0, y0, long = EDGE, EDGE + (len(rows) - 1 - n) * (TALL + GAP), PITCH * len(row)
        if beside and n < len(rows) - 1:
            y0 += max(0.0, stem - TALL)
        comb = [[0.0, 0.0], [long, 0.0], [long, TALL]]
        for at, k in reversed(list(enumerate(row))):
            half, middle = TAB / 2 - mm[k], PITCH * (at + 0.5)
            comb += [[middle + half, TALL], [middle + half, TALL - DEEP], [middle - half, TALL - DEEP], [middle - half, TALL]]
        combs.append(("outside", f"slots-{n + 1}", [placed([*comb, [0.0, TALL]], 0, x0, y0)]))
        for at, k in enumerate(row):
            spots.append((x0 + PITCH * (at + 0.5), y0 + TALL - DEEP / 2))
            marks.append(("score", f"width-{k + 1}", [[(x + x0, y + y0) for x, y in line] for line in _number(said[k], PITCH * (at + 0.5), FOOT)]))
    tab = [[0.0, 0.0], [2 * TAB, 0.0], [2 * TAB, 2 * TAB], [1.5 * TAB, 2 * TAB], [1.5 * TAB, stem], [0.5 * TAB, stem], [0.5 * TAB, 2 * TAB], [0.0, 2 * TAB]]
    at = (EDGE + len(rows[-1]) * PITCH + GAP, EDGE) if beside else (EDGE, EDGE + len(rows) * (TALL + GAP))
    data = write(size, [*marks, ("outside", "tab", [placed(tab, 0, *at)]), *combs])
    _proved_test(data, mm, spots)
    return data, said


def _proved_test(data, widths, spots):
    """The finished test, cut with each of those beams: the tab has to come out as wide as the slot with that number."""
    try:
        found = read(data)
    except (Wrong, ET.ParseError, ValueError) as why:
        raise _wrong(f"it came out wrong, {why}") from None
    lines = [_solid(runs, "NonZero") for kind, _, runs in found["marks"] if kind == "outside"]
    tab, combs = lines[0], lines[1:]
    for k, (width, (middle, level)) in enumerate(zip(widths, spots)):
        left, _, right, top = _grown(tab, -width / 2).bounds()
        stub = (_grown(tab, -width / 2) ^ _solid([[(left, top - 1), (right, top - 1), (right, top), (left, top)]], "NonZero")).bounds()
        near = TAB / 2 + 1
        band = _solid([[(middle - near, level), (middle + near, level), (middle + near, level + 1), (middle - near, level + 1)]], "NonZero")
        for comb in combs:
            band = band - _grown(comb, -width / 2)
        slot = band.bounds()
        if band.is_empty() or abs((stub[2] - stub[0]) - (slot[2] - slot[0])) > AGREE / 2:
            raise _wrong("a slot of the fit test is the wrong size")


# ---- what the page and the agent are told ----


def filename(plan_, sheet, title):
    many = len(plan_["sheets"]) > 1
    return f"{title}, {sheet['material']}{f', sheet {sheet['number']}' if many else ''}.svg".replace("/", "-").replace('"', "")


def drawing(sheet):
    """(wide, tall) of everything in a file, which is what the laser's program shows with all of it selected."""
    points = [p for _, _, loops in lines(sheet) for loop in loops for p in outlines.corners(loop, 0.01)]
    xs, ys = zip(*points)
    return max(xs) - min(xs), max(ys) - min(ys)


def _svg(loops, tall):
    """An outline and its holes as one path in mm, for the page to draw."""
    return "".join("M" + "L".join(f"{x:.2f} {tall - y:.2f}" for x, y in outlines.corners(loop, 0.05)) + "Z" for loop in loops)


def _clear(inside, holes):
    """[x, y, room]: the middle of the biggest clear place on a piece, for its letter."""
    import numpy as np

    x0, y0, x1, y1 = _box(inside)
    many = 30
    grid = np.stack(np.meshgrid(np.linspace(x0, x1, many), np.linspace(y0, y1, many)), axis=-1).reshape(-1, 2)
    lines = [np.asarray(outlines.sampled(loop, max(x1 - x0, y1 - y0) / 60)[0]) for loop in (inside, *holes)]
    from . import dxf

    on = dxf._within(grid, inside)
    for hole in holes:
        on &= ~dxf._within(grid, hole)
    far = np.min([np.linalg.norm(grid[:, None] - line[None], axis=-1).min(axis=1) for line in lines], axis=0)
    middle = np.linalg.norm(grid - ((x0 + x1) / 2, (y0 + y1) / 2), axis=1)
    k = int(np.argmax(np.where(on, far - 0.05 * middle, -np.inf)))
    return float(grid[k][0]), float(grid[k][1]), float(far[k])


def sizes_shown(unit, laser, stocks):
    from . import owned

    return {
        "unit": unit,
        "laser": {"name": laser["name"], "area": laser["said"], "guess": laser["guess"], "program": sheets.program_of(known(), laser["name"], laser.get("model")),
                  # Asked for, because nobody knows what it reaches.
                  "models": owned.models_of("Laser cutter") if laser["guess"] else None},
        "stocks": [{
            "material": s["material"], "thick": s["thick"], "said": sheets.measured(s["thick"], unit),
            "measured": s.get("measured_said") and sheets.measured(s["measured"], unit), "differs": bool(s.get("differs")),
            "kerf": sheets.measured(s["kerf"], unit), "kerf_guess": s["kerf_guess"], "sheet": s["sheet_said"], "sheet_guess": s["sheet_guess"],
        } for s in stocks if judge(s["material"], laser["light"])["verdict"] == "ok"],
    }


def notes_of(plan_, sheet):
    """What to know about this sheet, each once."""
    unit, stock, out = plan_["unit"], sheet["stock"], []
    if slim := sorted({p["row"]["name"] for p in sheet["pieces"] if p["row"]["slim"]}):
        out.append(f"{slim[0]} has a strip less than {sheets.exact(SLIM, unit)} {unit} wide, which chars and snaps easily.")
    for piece in {p["letter"]: p["row"] for p in sheet["pieces"]}.values():
        if len({round(e["deep"], 1) for e in piece["engraved"]}) > 1:
            out.append(f"The engraving on {piece['name']} is drawn at different depths. The file has it all in black, so it comes out the same.")
    if stock["thick"] > THICK:
        out.append(f"{sheets.exact(stock['thick'], unit)} {unit} is thicker than many home lasers cut. Check your laser’s own list first.")
    if note := judge(sheet["material"], plan_["laser"]["light"])["say"]:
        out.append(note)
    return out


def shown(plan_):
    """What Make shows, with every size in words."""
    unit = plan_["unit"]
    out = {**sizes_shown(unit, plan_["laser"], plan_["stocks"]), "joined": plan_["joined"], "pieces": [], "sheets": []}
    for row in plan_["rows"]:
        out["pieces"].append({"letter": row["letter"], "name": row["name"], "count": len(row["pieces"]), "size": " × ".join(sheets.exact(v, unit) for v in row["size"]), "about": " × ".join(sheets.about(v, unit) for v in row["size"]), "material": row["material"], "engraved": bool(row["engraved"])})
    for sheet in plan_["sheets"]:
        tall = sheet["size"][1]
        pieces = []
        for piece in sheet["pieces"]:
            row = piece["row"]
            lie = lambda loop, piece=piece: placed(loop, piece["turned"], piece["x"], piece["y"])  # noqa: E731
            outline, holes = cuts(row)
            whole = lie(outline)
            box = _box(whole)
            x, y, room = _clear(whole, [*map(lie, holes), *(lie(e["loops"][0]) for e in row["engraved"])])
            pieces.append({
                "letter": row["letter"], "path": _svg([whole, *map(lie, holes)], tall),
                "engraved": _svg([lie(loop) for e in row["engraved"] for loop in e["loops"]], tall),
                "box": [round(box[0], 2), round(tall - box[3], 2), round(box[2] - box[0], 2), round(box[3] - box[1], 2)], "label": [round(x, 2), round(tall - y, 2), round(room, 2)],
            })
        kinds = {kind for kind, *_ in lines(sheet)}
        wide, high = drawing(sheet)
        out["sheets"].append({
            "number": sheet["number"], "material": sheet["material"], "thick": sheet["thick"], "size": sheet["size"], "pieces": pieces, "notes": notes_of(plan_, sheet),
            "colors": [{"kind": kind, "color": COLORS[kind]} for kind in COLORS if kind in kinds],
            "selected": f"{sheets.measured(wide, unit)} × {sheets.measured(high, unit)} {unit}",
        })
    return out
