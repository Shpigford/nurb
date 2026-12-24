"""Pieces for the person's own cutting machine, a Cricut or one like it, laid out on its mat and written as one
SVG for each mat.

Plain Python, for the serve. A build says what each piece is (`cutter_read.py`). This decides what the material
needs, lays the pieces out with `nest.py` and writes the file. Then `proved` opens the
finished file and holds every line in it against the design. When anything differs there is no file.

A drag blade follows its line and takes nothing away, so nothing here is moved by the width of a cut. Unlike a
laser file, a piece is one filled shape and not lines: Design Space keeps the shapes of one path together, so
the letters of a label stay where they are, and it gives each color a mat of its own. Iron-on is cut mirrored, and
the file is not: Design Space turns its Mirror on for iron-on by itself, and a file already turned over would
come out backward. That goes by the material the person picks there, so
the page shows the mat mirrored and asks them to check Mirror. Another maker's program may never do it. Where each rule comes from is in
docs/makers/CUTTERS.md.
"""

import functools
import hashlib
import json
import math
import pathlib
import re
import threading
import xml.etree.ElementTree as ET

from . import laser, making, outlines, sheets

Refused = sheets.Refused
# Cricut doesn't say how it works out a size. Silhouette says 72 to the inch, and so do people who tried it with
# Cricut, so that is what the numbers are, over a page that says its size in inches for a program that reads it.
PX = 72 / 25.4
# Between two pieces, and from a piece to the end of a sheet that is smaller than the mat.
GAP = 3.0
EDGE = 3.0
# The file and the design may differ by this.
AGREE = 0.02
HAIR = 0.01
# Two shapes of a piece closer than this are cut into each other.
TOUCH = 0.03
SCORE = "#0000FF"
CUTTER = re.compile(r"cricut|silhouette|cameo|portrait [234]|scan ?n ?cut|cutting machine|vinyl cutter|craft cutter|\bdie[- ]?cutter|siser (juliet|romeo)", re.I)


@functools.lru_cache(maxsize=1)
def known():
    return json.loads(pathlib.Path(__file__).with_name("cutters.json").read_text(encoding="utf-8"))


# ---- what it is made of ----


def judge(material):
    """What a material needs, by the name the person has for it: {verdict, say} and, when it is "ok", the row of
    cutters.json it is. "ask" is for a name that could be iron-on or not: cut the wrong way round, it is waste."""
    text = re.sub(r"(?<=\d)(?=[a-z])", " ", material.lower())
    no = lambda rows: next(({"verdict": "cant", "say": f"A cutting machine at home doesn’t cut {row['name']}. {row['why']}"} for row in rows if re.search(row["words"], text)), None)  # noqa: E731
    if found := no(known()["never"]):
        return found
    row = next((row for row in known()["kinds"] if re.search(row["words"], text)), None)
    if row is None:
        # After the kinds, because steel gray vinyl is vinyl.
        if found := no(known()["cant"]):
            return found
        return {"verdict": "ask", "say": f"nurb doesn’t know what “{material}” is. Say whether it is iron-on, sticky vinyl, card or something else, because iron-on is cut mirrored."}
    return {"verdict": "ok", "say": row.get("note"), "kind": row}


def drawn_in(material):
    return making.named_color(material) or judge(material).get("kind", {}).get("color") or "#8E9AAB"


def _colors(stocks):
    """A color for every stock, no two the same, because the machine's program gives each color its own mat."""
    taken, spare = [], list(known()["spare"])
    for stock in stocks:
        own = next((row["drawn"].upper() for row in stock["rows"] if re.fullmatch(r"#[0-9a-fA-F]{6}", row.get("drawn", ""))), None)
        color = making.named_color(stock["material"]) or own or drawn_in(stock["material"])
        while color in taken:
            color = spare.pop(0) if spare else f"#{int(hashlib.sha256((stock['material'] + color).encode()).hexdigest()[:6], 16):06X}"
        taken.append(color)
        stock["color"] = color


# ---- what the person has ----


def machine_of(have):
    """The person's cutting machine, or None when there is none on their list: {name, mat: (mm, mm), said, guess, model}."""
    from . import owned

    rows = [t for t in have.get("tools", ()) if CUTTER.search(t["name"]) and not laser.LASER.search(t["name"])]
    if not rows:
        return None
    of = lambda t: next((m for m in known()["machines"] if re.search(m["words"], t["name"], re.I)), None)  # noqa: E731
    row = max(rows, key=lambda t: (bool(of(t)), bool(t.get("takes"))))
    model = of(row)
    if row.get("takes"):
        text, mm = owned.sizes(row["takes"])
        mm = mm if len(mm) == 2 else [mm[0], mm[0]]
        return {"name": row["name"], "mat": tuple(mm), "said": text, "guess": False, "model": model, "cricut": bool(model or re.search("cricut", row["name"], re.I))}
    mat = model["mat"] if model else known()["mat"]
    return {"name": row["name"], "mat": tuple(v * sheets.INCH for v in mat), "said": None, "guess": True, "model": model, "cricut": bool(model or re.search("cricut", row["name"], re.I))}


def writing(have, said):
    """What the person has, with the units they write in when they never chose any: `said` is their messages."""
    if have.get("units"):
        return have
    text = " ".join(said)
    # "2 in white" is a color and "4 in wide" is a size.
    inches = len(re.findall(r"\d[\s-]*(?:inch|inches|ft|feet)\b|\d[\s-]*in\b(?=\W*$|\s*[.,;:)x×]|\s+(?:wide|tall|high|deep|long|thick|across|square|round|by|and|on|for|from|diameter|vinyl|mat|sheet)\b)|\d[\"″]", text, re.I))
    metric = len(re.findall(r"\d[\s-]*(?:mm|cm)\b", text, re.I))
    return {**have, "units": "in" if inches > metric else "mm"} if inches != metric else have


def stocks_of(rows, have):
    """(unit, the machine, [stock, ...]): each material the pieces are cut from, with what is known about it."""
    from . import owned

    unit = sheets.unit_of(have, [row["material"] for row in rows])
    machine = machine_of(have) or {"name": None, "mat": tuple(v * sheets.INCH for v in known()["mat"]), "said": None, "guess": True, "model": None, "cricut": False}
    # Mats are sold in inches everywhere.
    machine["said"] = machine["said"] or " × ".join(f"{v / sheets.INCH:g}" for v in machine["mat"]) + " in"
    margin = _margin(machine)
    stocks = []
    for row in rows:
        if "thick" not in row:
            continue
        stock = next((s for s in stocks if s["material"].casefold() == row["material"].casefold() and abs(s["thick"] - row["thick"]) < sheets.AGREE), None)
        if stock is None:
            stocks.append(stock := {"material": row["material"], "thick": row["thick"], "rows": [], "kind": judge(row["material"]).get("kind")})
        stock["rows"].append(row)
    for stock in stocks:
        row = sheets.owned_sheet(have, stock)
        stock["owned"] = row and row["name"]
        size = row and row.get("sheet") and owned.sizes(row["sheet"])
        stock["sheet"], stock["sheet_said"], stock["sheet_guess"] = (tuple(size[1]), size[0], False) if size else (machine["mat"], machine["said"], True)
        # The sheet lies in the mat's corner, turned the way that leaves the most to cut from.
        def room(sheet):
            return [min(m - margin, s - (EDGE if s < m - 1 else margin)) - margin for m, s in zip(machine["mat"], sheet)]

        ways = [stock["sheet"], stock["sheet"][::-1]]
        lies = max(ways, key=lambda s: (round(math.prod(max(0.0, v) for v in room(s))), s[0] >= s[1]))
        stock["lies"] = [min(a, b) for a, b in zip(lies, machine["mat"])]
        stock["room"] = [max(0.0, v) for v in room(lies)]
        if _knife(stock):
            stock["room"] = [min(v, known()["knife"]["wide"] * sheets.INCH) for v in stock["room"]]
    _colors(stocks)
    return unit, machine, stocks


def _margin(machine):
    """What the blade can't reach at the edge of a mat: 1/4 in, and half that on the small mats of a Joy."""
    return known()["small"] * sheets.INCH / (2 if min(machine["mat"]) < 10 * sheets.INCH else 1)


def _knife(stock):
    """Does this need the Knife Blade, which only a Maker takes?"""
    return bool(stock["kind"]) and stock["thick"] > stock["kind"].get("knife_over", math.inf)


def said(mm, unit):
    """A size as the machine's program shows it: decimals, never a fraction."""
    text = f"{mm / sheets.INCH:.3f}" if unit == "in" else f"{mm:.2f}"
    return text.rstrip("0").rstrip(".")


# ---- the layout ----

_kept, _made, _lock = {}, {}, threading.Lock()


def _around(bodies):
    """The line round a whole piece: its own outline, or what a rubber band would do round several shapes."""
    points = [p for b in bodies for p in outlines.corners(b["outline"], HAIR)]
    if len(bodies) == 1:
        return points
    import numpy as np
    from scipy.spatial import ConvexHull

    points = np.array(points)
    return points[ConvexHull(points).vertices].tolist()


def _laid(stock):
    """[[(row, degrees, x, y), ...], ...], a list for each mat, or the row that fits none."""
    from . import nest

    rows = stock["rows"]
    around = [_around(row["bodies"]) for row in rows]
    # The corners of a round piece lie a hair inside it.
    counts, size = [len(row["pieces"]) for row in rows], [v - 2 * HAIR for v in stock["room"]]
    key = hashlib.sha256(json.dumps([around, counts, size, GAP]).encode()).hexdigest()
    with _lock:
        found = _kept.get(key)
    if found is None:
        for k, row in enumerate(rows):
            if nest.on_sheets([around[k]], [1], size, GAP) is None:
                return row
        found = nest.on_sheets(around, counts, size, GAP)
        with _lock:
            found = _kept.setdefault(key, found)
            for old in list(_kept)[:-40]:
                del _kept[old]
    return [[(rows[k], d, x + HAIR, y + HAIR) for k, d, x, y in mat] for mat in found]


def plan(rows, have):
    """The whole plan, or Refused with why there is no file and what to do."""
    unit, machine, stocks = stocks_of(rows, have)
    wrong = [f"{row['name']}: {row['problem']}." for row in rows if "problem" in row]
    for material in dict.fromkeys(row["material"] for row in rows):
        verdict = judge(material)
        if verdict["verdict"] != "ok":
            wrong.append(verdict["say"])
    if wrong:
        raise Refused("\n".join(wrong))
    out = []
    for stock in stocks:
        _thickness(stock, machine, unit)
        for row in stock["rows"]:
            _cuttable(row, stock, unit)
        laid = _laid(stock)
        if isinstance(laid, dict):
            raise Refused(f"{laid['name']} is {_wide(laid, unit)}, and there is room for {laser._area_said(stock['room'], unit)} on the mat. Make it smaller, or in pieces that fit side by side.")
        for n, pieces in enumerate(laid, 1):
            out.append({
                "stock": stock, "material": stock["material"], "mirrored": stock["kind"]["mirror"], "color": stock["color"], "size": [round(v, 3) for v in stock["room"]], "n": n, "of": len(laid),
                "pieces": [{"row": row, "letter": row["letter"], "turned": d, "x": x, "y": y} for row, d, x, y in pieces],
            })
    for n, sheet in enumerate(out, 1):
        sheet["number"] = n
    return {"unit": unit, "machine": machine, "stocks": stocks, "sheets": out, "rows": rows}


def _thickness(stock, machine, unit):
    """Raises Refused for a sheet this machine can't cut, by what its maker says."""
    model, kind = machine["model"] or known()["any"], stock["kind"]
    name, sheet = machine["name"] or "a cutting machine at home", stock["material"]
    size = lambda mm: f"{said(mm, unit)} {unit}"  # noqa: E731
    if kind.get("no_joy") and model.get("joy"):
        raise Refused(f"Cricut doesn’t list {kind['name']} for the {model['name'].removeprefix('Cricut ')}. Use card or vinyl, or make it another way.")
    if _knife(stock) and machine["model"] and not model.get("knife"):
        raise Refused(f"{sheet[:1].upper() + sheet[1:]} {size(stock['thick'])} thick needs a Knife Blade, which only a Cricut Maker takes. Use a thinner sheet, or make it another way.")
    most = max(model["thick"], 2.4 if _knife(stock) else 0)
    if stock["thick"] > most + 0.05:
        raise Refused(f"{sheet[:1].upper() + sheet[1:]} is drawn {size(stock['thick'])} thick, and {name} cuts up to {size(most)}. Use a thinner sheet, or make it another way.")


def _shape(row):
    """The piece as one area, for the checks."""
    loops = [loop for b in row["bodies"] for loop in (b["outline"], *b["holes"])]
    return laser._solid([outlines.corners(loop, 0.01) for loop in loops])


def _cuttable(row, stock, unit):
    """Raises Refused for a piece that can't come off the mat as it is drawn, and keeps what is only fiddly."""
    kind = stock["kind"]
    key = json.dumps([row["bodies"], kind["thin"], kind["film"]])
    row["warn"], why = _judged(key)
    say = lambda mm: f"{said(mm, unit)} {unit}"  # noqa: E731
    if why == "loose":
        raise Refused(f"{row['name']} has {'pieces' if len(row['bodies']) > 2 else 'a piece'} that nothing holds, like the middle of a cut-out O. In {stock['material']} that falls out. Leave a bridge to it, or give each piece its own made().")
    if why == "thin":
        raise Refused(f"{row['name']} has a place thinner than {say(kind['thin'][0])}, which tears when a blade goes round it. Make it at least {say(kind['thin'][1])}.")
    if _knife(stock):
        least = known()["knife"]["least"]
        if any(min(_across(loop)) < least - 0.05 for b in row["bodies"] for loop in (b["outline"], *b["holes"])):
            raise Refused(f"{row['name']} has a shape or a hole under {say(least)}, and that’s the least a Knife Blade cuts in {stock['material']}. Make it bigger, or use a thinner sheet.")
    if why == "touch":
        raise Refused(f"{row['name']} has shapes that run into each other, or all but touch, so the blade would tear what is between. Join them into one with +, or move them apart. letters() joins its own.")


@functools.lru_cache(maxsize=400)
def _judged(key):
    """(what is worth a word, what is in the way or None) for one piece."""
    bodies, (least, slim), film = json.loads(key)
    if len(bodies) > 1 and not film:
        return (), "loose"
    solids = [laser._solid([outlines.corners(loop, 0.01) for loop in (b["outline"], *b["holes"])]) for b in bodies]
    boxes = [s.bounds() for s in solids]
    for n, a in enumerate(solids):
        for m in range(n):
            (x0, y0, x1, y1), (u0, v0, u1, v1) = boxes[n], boxes[m]
            if min(x1, u1) > max(x0, u0) - TOUCH and min(y1, v1) > max(y0, v0) - TOUCH and not (laser._grown(a, TOUCH) ^ solids[m]).is_empty():
                return (), "touch"
    if any(s.is_empty() or laser._narrow(s, least, 6 * least) for s in solids):
        return (), "thin"
    said = set()
    if any(laser._narrow(s, slim, 6 * slim) for s in solids) or any(min(b[2] - b[0], b[3] - b[1]) < slim for b in boxes):
        said.add("thin")
    if any(min(h) < slim for b in bodies for loop in b["holes"] for h in [_across(loop)]):
        said.add("weed")
    if film and any(_inside(a, b) for n, a in enumerate(bodies) for m, b in enumerate(bodies) if n != m):
        said.add("islands")
    return tuple(sorted(said)), None


def _wide(row, unit):
    return " × ".join(said(v, unit) for v in row["size"]) + f" {unit}"


def _across(loop):
    x0, y0, x1, y1 = laser._box(loop)
    return x1 - x0, y1 - y0


def _inside(a, b):
    """Does this shape lie in a hole of that one?"""
    from . import dxf

    point = outlines.corners(a["outline"])[0]
    import numpy as np

    return any(bool(dxf._within(np.array([point], dtype=float), hole)[0]) for hole in b["holes"])


# ---- the file ----


def lines(sheet):
    """[(name, [closed loop, ...], [fold, ...])], one for each piece, where it lies on the mat."""
    out, seen = [], {}
    for piece in sheet["pieces"]:
        row = piece["row"]
        seen[row["letter"]] = many = seen.get(row["letter"], 0) + 1
        put = lambda loop, piece=piece: laser.placed(loop, piece["turned"], piece["x"], piece["y"])  # noqa: E731
        out.append((row["letter"] + (f"{many}" if many > 1 else ""), [_wound(put(loop), left) for b in row["bodies"] for loop, left in ((b["outline"], True), *((h, False) for h in b["holes"]))], [put(line) for line in row["scores"]]))
    return out


def _wound(loop, left):
    """A loop that runs to the left, or to the right for a hole, so it is a hole by either rule a program fills by."""
    if (outlines.area(loop) > 0) == left:
        return loop
    return [[-p[0], p[1], *([-p[2], p[3], p[4], -p[5]] if len(p) > 2 else [])] for p in outlines.turned_over(loop, 0.0)]


def write(size, pieces, color):
    """An SVG at true size: one filled path for each piece, holes and all, and one of open lines for its folds."""
    wide, tall = size
    rows = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{wide / sheets.INCH:.5f}in" height="{tall / sheets.INCH:.5f}in" viewBox="0 0 {wide * PX:.4f} {tall * PX:.4f}">']
    for name, loops, folds in pieces:
        rows.append(f'<path id="{name}" fill="{color}" fill-rule="evenodd" stroke="none" d="{"".join(laser._d(loop, tall, PX) for loop in loops)}"/>')
        if folds:
            d = "".join("M" + "L".join(f"{x * PX:.4f} {(tall - y) * PX:.4f}" for x, y in line) for line in folds)
            rows.append(f'<path id="{name}-score" fill="none" stroke="{SCORE}" stroke-width="1" d="{d}"/>')
    return "\n".join([*rows, "</svg>", ""]).encode("ascii")


def read(data):
    """What a file from `write` holds, in mm with y up: {size, color, pieces: [[points, ...], ...], folds: {piece: [...]}}.
    It knows nothing about how the file was made, and anything it doesn't expect raises laser.Wrong."""
    root = ET.fromstring(data)
    svg = "{http://www.w3.org/2000/svg}"
    if root.tag != f"{svg}svg":
        raise laser.Wrong("it isn't an SVG")
    size = []
    for key in ("width", "height"):
        found = re.fullmatch(r"([\d.]+)in", root.get(key, ""))
        if not found:
            raise laser.Wrong("it doesn't say how big it is")
        size.append(float(found[1]) * sheets.INCH)
    box = [float(v) for v in root.get("viewBox", "").split()]
    if len(box) != 4 or box[:2] != [0, 0] or min(box[2:]) <= 0:
        raise laser.Wrong("it doesn't say how big it is")
    scale = size[0] / box[2]
    if abs(scale * box[3] - size[1]) > 2e-3 or abs(scale * PX - 1) > 1e-5:
        raise laser.Wrong("its scale is off")
    pieces, folds, colors = [], {}, set()
    for child in root:
        if child.tag != f"{svg}path" or len(child) or set(child.attrib) - {"id", "fill", "fill-rule", "stroke", "stroke-width", "d"}:
            raise laser.Wrong("it has something in it besides plain shapes")
        score = child.get("fill") == "none"
        runs, closed = laser.runs_of(child.get("d", ""), scale, size[1], score)
        if not runs:
            raise laser.Wrong("one of its shapes is empty")
        if score:
            if child.get("stroke") != SCORE or not pieces or len(pieces) - 1 in folds:
                raise laser.Wrong("one of its folds belongs to nothing")
            folds[len(pieces) - 1] = runs
            continue
        if child.get("stroke") != "none" or child.get("fill-rule") != "evenodd":
            raise laser.Wrong("one of its shapes isn't filled")
        if not closed:
            raise laser.Wrong("one of its lines doesn't close")
        colors.add(child.get("fill"))
        pieces.append(runs)
    if not pieces:
        raise laser.Wrong("there is nothing in it")
    if len(colors) != 1:
        raise laser.Wrong("one material is in two colors")
    return {"size": size, "color": colors.pop(), "pieces": pieces, "folds": folds}


# ---- the same shapes, worked out again ----


def proved(data, sheet):
    """Raises Refused unless this finished file is the pieces of the design, and nothing else: every shape and hole
    at its size and place, the way it reads, nothing cut twice and nothing past what the blade reaches."""
    import numpy as np

    try:
        found = read(data)
    except (laser.Wrong, ET.ParseError, ValueError) as why:
        raise laser._wrong(f"it came out wrong, {why}") from None
    room = np.array(sheet["size"])
    if any(abs(a - b) > 1e-3 for a, b in zip(found["size"], room)):
        raise laser._wrong("the page is another size")
    if found["color"] != sheet["color"]:
        raise laser._wrong("it has another color")
    wanted = sheet["pieces"]
    if len(found["pieces"]) != len(wanted):
        raise laser._wrong("it has another number of pieces")
    whole = [laser._solid(runs) for runs in found["pieces"]]
    if any(not laser._same(one, laser._solid(runs, "NonZero"), AGREE) for one, runs in zip(whole, found["pieces"])):
        raise laser._wrong("a hole would be filled in")
    for k, (runs, piece) in enumerate(zip(found["pieces"], wanted)):
        row, name = piece["row"], piece["row"]["name"]
        every = [np.array(run) for run in runs]
        for run in [*every, *(np.array(line) for line in found["folds"].get(k, ()))]:
            if run.min() < -1e-3 or (run.max(axis=0) > room + 1e-3).any():
                raise laser._wrong("something is past what the blade reaches")
        if len(runs) != sum(1 + len(b["holes"]) for b in row["bodies"]):
            raise laser._wrong(f"{name} has another number of lines")
        # Worked out from the design again, point by point, and not from the lines that were written.
        a = math.radians(piece["turned"])
        turn = np.array([[math.cos(a), math.sin(a)], [-math.sin(a), math.cos(a)]])
        lie = lambda points: np.array(points) @ turn + [piece["x"], piece["y"]]  # noqa: B023, E731
        want = laser._solid([lie(outlines.corners(loop, 0.002)) for b in row["bodies"] for loop in (b["outline"], *b["holes"])])
        if not laser._same(whole[k], want, AGREE) or abs(whole[k].area() - want.area()) > 0.02 + 0.002 * want.area():
            raise laser._wrong(f"{name} doesn’t come out the way it is drawn")
        laser_once(every, name)
        ends = lambda rows: sorted(tuple(sorted((round(float(x), 2), round(float(y), 2)) for x, y in line)) for line in rows)  # noqa: E731
        mine, its = ends(found["folds"].get(k, ())), ends(lie(line).tolist() for line in row["scores"])
        if len(mine) != len(its) or any(math.dist(p, q) > 0.03 for a_, b_ in zip(mine, its) for p, q in zip(a_, b_)):
            raise laser._wrong(f"the folds of {name} aren’t where they are drawn")
    for n, one in enumerate(whole):
        for other in whole[:n]:
            if (one ^ other).area() > 1e-6:
                raise laser._wrong("two pieces are in one place")
    return found


def laser_once(runs, name):
    """No line of a piece is there twice or crosses another."""
    import numpy as np

    boxes = [(run.min(axis=0), run.max(axis=0)) for run in runs]
    for n, one in enumerate(runs):
        for m in range(n):
            if np.maximum(boxes[n][0] - boxes[m][1], boxes[m][0] - boxes[n][1]).max() > 0.05:
                continue
            if min(laser._apart(one, runs[m]), laser._apart(runs[m], one)) < 0.02:
                raise laser._wrong(f"two lines of {name} run into each other")


def _of_the_model(rows, glb):
    """Raises Refused unless what the build read off each solid is what the model on screen is made of, seen from its front."""
    import numpy as np

    from . import ordered

    for row in rows:
        want = _shape(row)
        length, width = row["size"]
        for corners in ordered._model(glb, row):
            if abs(float(np.ptp(corners[:, :, 2])) - row["thick"]) > sheets.AGREE:
                raise laser._wrong(f"{row['name']} isn’t as thick as it is in the design")
            loops, _ = ordered._seen(corners)
            seen = laser._solid(loops, "NonZero")
            if not laser._same(seen, want, 0.06) and not laser._same(seen, want.rotate(180).translate((length, width)), 0.06):
                raise laser._wrong(f"{row['name']} isn’t the shape it is in the design")


def made(stats, findings, glb, have):
    """The checked plan with the file of each mat, or Refused with everything in the way."""
    if wrong := sheets.refused_by(findings, "cutter_flat"):
        raise Refused("\n".join(dict.fromkeys(wrong)))
    rows = [dict(row) for row in stats.get("_cutter") or []]
    if not rows:
        raise Refused("Nothing in this design is cut on a cutting machine.")
    key = hashlib.sha256(json.dumps([rows, have], sort_keys=True).encode() + hashlib.sha256(glb).digest()).hexdigest()
    with _lock:
        if key in _made:
            return _made[key]
    out = plan(rows, have)
    _of_the_model(out["rows"], glb)
    for sheet in out["sheets"]:
        sheet["file"] = write(sheet["size"], lines(sheet), sheet["color"])
        proved(sheet["file"], sheet)
    with _lock:
        _made[key] = out
        for old in list(_made)[:-8]:
            del _made[old]
    return out


# ---- what the page and the agent are told ----


def filename(plan_, sheet, title):
    same = sheet["of"] > 1
    twice = sum(s["material"].casefold() == sheet["material"].casefold() for s in plan_["stocks"]) > 1
    return f"{title}, {sheet['material']}{f', {said(sheet['stock']['thick'], plan_['unit'])} {plan_['unit']}' if twice else ''}{f' {sheet['n']}' if same else ''}.svg".replace("/", "-").replace('"', "")


def drawing(sheet):
    """(wide, tall) of everything in a file, which is what the machine's program shows for it."""
    points = [p for _, loops, _ in lines(sheet) for loop in loops for p in outlines.corners(loop, 0.0005)]
    xs, ys = zip(*points)
    return max(xs) - min(xs), max(ys) - min(ys)


def sizes_shown(unit, machine, stocks):
    from . import owned

    return {
        "unit": unit,
        "machine": {"name": machine["name"], "mat": machine["said"], "guess": machine["guess"], "program": sheets.program_of(known(), machine["name"], (machine["model"] or {}).get("name")),
                    "models": owned.models_of("Cricut") if machine["guess"] and not machine["model"] else None},
        "stocks": [{"material": s["material"], "color": s["color"], "sheet": s["sheet_said"], "sheet_guess": s["sheet_guess"]} for s in stocks if s["kind"]],
    }


SAID = {
    "thin": "{name} has parts under {slim} wide. They cut, but they can lift or tear when you peel the rest away.",
    "weed": "{name} has holes under {slim} across, which are fiddly to pick out.",
    "islands": "{name} has loose middles, like the inside of an O. Lift it all with transfer tape so they stay in place.",
}


def notes_of(plan_, sheet):
    """What to know about this mat, each once."""
    unit, stock, out = plan_["unit"], sheet["stock"], []
    for row in {p["letter"]: p["row"] for p in sheet["pieces"]}.values():
        if row.get("guess"):
            out.append(f"{row['name']} isn’t drawn on anything, so nurb guessed which side people look at. If it’s the other side, this comes out backward. Say in the chat what it goes on.")
        out += [SAID[why].format(name=row["name"], slim=f"{said(stock['kind']['thin'][1], unit)} {unit}") for why in row["warn"]]
    if note := stock["kind"].get("note"):
        out.append(note)
    if stock["kind"]["name"] == "sticky vinyl" and not re.search(r"adhesive|sticky|permanent|removable|oracal|\b6[35]1\b|sticker|decal|stencil|window|frosted|etched", sheet["material"], re.I):
        out.append("This is for sticky vinyl. If yours is iron-on, say so in the chat, because that’s cut mirrored.")
    if stock["kind"].get("top") and any(s["kind"]["mirror"] for s in plan_["stocks"] if s is not stock):
        out.append(f"{sheet['material'][:1].upper() + sheet['material'][1:]} goes on last. Other iron-on doesn’t stick on top of it.")
    if _knife(stock):
        out.append("This needs the Knife Blade, in a Cricut Maker.")
        line = known()["knife"]["line"]
        for row in {p["letter"]: p["row"] for p in sheet["pieces"]}.values():
            if _tight(json.dumps(row["bodies"]), line):
                out.append(f"{row['name']} has a slot or a strip under {said(line, unit)} {unit} wide. Cricut says to keep those as thick as a pencil, so try one first.")
    elif stock["thick"] > known()["deep"] + 0.05:
        out.append(f"{said(stock['thick'], unit)} {unit} is thicker than Cricut’s Deep-Point Blade cuts, {said(known()['deep'], unit)} {unit}. Check that your machine lists this material, and try a small piece first.")
    return out


@functools.lru_cache(maxsize=400)
def _tight(key, wide):
    """Is there a slot or a strip narrower than this?"""
    for b in json.loads(key):
        whole = laser._solid([outlines.corners(b["outline"], 0.01)], "NonZero")
        shape = whole
        for hole in b["holes"]:
            shape = shape - laser._solid([outlines.corners(hole, 0.01)], "NonZero")
        x0, y0, x1, y1 = whole.bounds()
        far = 2 * wide
        around = laser._solid([[(x0 - far, y0 - far), (x1 + far, y0 - far), (x1 + far, y1 + far), (x0 - far, y1 + far)]], "NonZero") - whole
        if laser._narrow(shape, wide, 1.5 * wide) or laser._narrow(around, wide, 1.5 * wide):
            return True
    return False


def places(plan_, sheet):
    """Where each piece on this mat goes on the one under it, measured from that one's left and top, as somebody
    looks at the finished thing: the files alone can't say, since each color has a mat of its own."""
    import numpy as np

    unit, out = plan_["unit"], []
    step = sheets.INCH / 32 if unit == "in" else 0.5  # what a ruler shows
    size = lambda mm: f"{sheets.said(sheets.rounded(abs(mm), step), unit, step)} {unit}"  # noqa: E731
    for row in {p["letter"]: p["row"] for p in sheet["pieces"]}.values():
        if len(row["pieces"]) > 1 or not sheet["stock"]["kind"]["film"]:
            continue
        under = None
        for other in plan_["rows"]:
            if other is row or len(other["pieces"]) > 1 or "at" not in other:
                continue
            on = np.linalg.inv(np.array(other["at"][0])) @ np.array(row["at"][0])
            corners = (on @ np.array([[x, y, 0, 1] for x in (0, row["size"][0]) for y in (0, row["size"][1])]).T)[:3].T
            low, high = corners.min(axis=0), corners.max(axis=0)
            lifted = low[2] - other["thick"]
            if on[2, 2] < 0.999 or abs(on[0, 0]) < 0.999 or not -0.05 < lifted < 1.0 or min(high[0], other["size"][0]) <= max(low[0], 0) or min(high[1], other["size"][1]) <= max(low[1], 0):
                continue
            if under is None or lifted < under[0]:
                under = lifted, other, low[0], other["size"][1] - high[1]
        if under:
            _, other, left, top = under
            says = lambda mm, edge: f"even with its {edge}" if abs(mm) < step / 2 else f"{size(mm)} {'from' if mm > 0 else 'past'} its {edge}"  # noqa: B023, E731
            out.append(f"Place {row['name']} on {other['name']}: {says(left, 'left edge')}, {says(top, 'top edge')}.")
    return out


def shown(plan_):
    """What Make shows, with every size in words."""
    unit, machine = plan_["unit"], plan_["machine"]
    out = {**sizes_shown(unit, machine, plan_["stocks"]), "pieces": [], "sheets": []}
    for row in plan_["rows"]:
        out["pieces"].append({"letter": row["letter"], "name": row["name"], "count": len(row["pieces"]), "size": " × ".join(said(v, unit) for v in row["size"]), "about": " × ".join(sheets.about(v, unit) for v in row["size"]), "material": row["material"]})
    margin = _margin(machine)
    for sheet in plan_["sheets"]:
        tall = sheet["size"][1]
        pieces = []
        for piece, (_, loops, folds) in zip(sheet["pieces"], lines(sheet)):
            xs, ys = zip(*(p for loop in loops for p in outlines.corners(loop)))
            if sheet["mirrored"]:
                # As it lies on the mat once the machine's program has turned it over, which it does piece by piece.
                over = min(xs) + max(xs)
                loops = [outlines.turned_over(loop, over) for loop in loops]
                folds = [[[over - x, y] for x, y in line] for line in folds]
            pieces.append({
                "letter": piece["letter"], "path": laser._svg(loops, tall),
                "folds": "".join(f"M{a[0]:.2f} {tall - a[1]:.2f}L{b[0]:.2f} {tall - b[1]:.2f}" for a, b in folds),
                "box": [round(min(xs), 2), round(tall - max(ys), 2), round(max(xs) - min(xs), 2), round(max(ys) - min(ys), 2)],
            })
        wide, high = drawing(sheet)
        out["sheets"].append({
            "number": sheet["number"], "cricut": machine["cricut"], "material": sheet["material"], "color": sheet["color"], "mirrored": sheet["mirrored"], "pieces": pieces, "notes": notes_of(plan_, sheet), "places": places(plan_, sheet),
            # The mat, the material in its corner, and where the pieces' own corner is on it, all in mm.
            "mat": [round(v, 2) for v in machine["mat"]], "lies": [round(v, 2) for v in sheet["stock"]["lies"]], "at": round(margin, 2),
            "folds": any(p["folds"] for p in pieces),
            "selected": f"{said(wide, unit)} × {said(high, unit)} {unit}",
        })
    return out
