"""Files for a Shaper Origin, the router somebody holds in their hands: one SVG for each different piece.

It finds its place on the wood by itself and shows the lines on its screen, so there is no sheet to fill and no
program in between. A file says for each line what kind of cut it is, by its color, and how deep it goes. The
person sets the bit and the depth on the tool. What Shaper publishes about that, with the pages, is in
docs/makers/ORIGIN.md. The lines themselves are cnc.py's, and `cnc.proved` cuts these files in code too.
"""

import math
import re
import xml.etree.ElementTree as ET

from . import cnc, laser, outlines, sheets

NAMESPACE = "http://www.shapertools.com/namespaces/shaper"
# (fill, line) for each kind of cut, as Shaper's chart has them.
OUTSIDE, INSIDE, POCKET, GUIDE = ("#000000", "#000000"), ("#FFFFFF", "#000000"), ("#7F7F7F", "none"), ("none", "#0068FF")
# How far down it reaches, and how far Shaper's own bits cut, in mm.
DEEPEST = 43.0
CUTS = {3.175: 12.7, 6.35: 19.05}
SMALL = 3.175
# Wood round a piece in its file, only so that a preview shows the whole line.
MARGIN = 10.0


def reaches(rows, unit):
    for row in rows:
        if row.get("thick", 0) > DEEPEST:
            raise cnc.Refused(f"{row['name']} is {sheets.exact(row['thick'], unit)} {unit} thick, and a Shaper Origin cuts {sheets.exact(DEEPEST, unit)} {unit} deep at most. Make it from thinner wood, or in layers.")


def boards(stock, bit):
    """A file for each different piece, however many there are of it: they are cut one after the other."""
    out = []
    for row in stock["rows"]:
        points = [p for shapes in row["lines"].values() for loops in shapes for loop in loops for p in outlines.corners(loop, 0.005)]
        (x0, x1), (y0, y1) = ((min(axis), max(axis)) for axis in zip(*points))
        edge = max(MARGIN, bit + 1)
        out.append({
            "origin": True, "stock": stock, "material": stock["material"], "thick": stock["thick"], "bit": bit, "deep": None,
            "size": [round(x1 - x0 + 2 * edge, 3), round(y1 - y0 + 2 * edge, 3)],
            "pieces": [{"row": row, "letter": row["letter"], "turned": 0, "x": edge - x0, "y": edge - y0}],
        })
    return out


def _by_edge(loops, bit):
    """Does one trip round the inside clear all of this pocket? Pocket keeps a quarter of the bit away from every
    edge, so in a groove hardly wider than the bit it would leave nothing to cut."""
    return len(loops) == 1 and laser._grown(cnc._area(loops), 0.1 - bit).is_empty()


def _cuts(sheet):
    """[(kind, look, name, loops, how deep or None)], the outline first, because what comes later is drawn on top."""
    (piece,), thick, bit = sheet["pieces"], sheet["thick"], sheet["bit"]
    deeps = iter(e["deep"] for e in piece["row"]["engraved"])
    out = []
    for kind, name, loops in cnc.lines(sheet):
        if kind == "pocket":
            deep = next(deeps)
            out.append((1, deep, INSIDE if _by_edge(loops, bit) else POCKET, name, loops))
        elif kind == "drill" and not _small_bit(loops[0]):
            out.append((3, None, GUIDE, name, loops))
        else:
            out.append((0 if kind == "outside" else 2, thick, OUTSIDE if kind == "outside" else INSIDE, name, loops))
    # A deeper pocket lies on top of the shallow one it is in.
    return [(look, name, loops, deep) for _, deep, look, name, loops in sorted(out, key=lambda one: (one[0], one[1] or 0))]


def _small_bit(loop):
    """Is this round hole wide enough for the smallest common bit? It is a cut then, once that bit is in."""
    x0, _, x1, _ = laser._box(loop)
    return not cnc._tight(x1 - x0, SMALL)


def write(sheet):
    wide, tall = sheet["size"]
    px = laser.PX
    rows = [f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:shaper="{NAMESPACE}" width="{wide:g}mm" height="{tall:g}mm" viewBox="0 0 {wide * px:.4f} {tall * px:.4f}">']
    for (fill, stroke), name, loops, deep in _cuts(sheet):
        loops = [loop if (outlines.area(loop) > 0) == (n == 0) else cnc._backward(loop) for n, loop in enumerate(loops)]
        line = f'stroke="{stroke}" stroke-width="1"' if stroke != "none" else 'stroke="none"'
        depth = f' shaper:cutDepth="{deep:g}mm"' if deep else ""
        rows.append(f'<path id="{name}" fill="{fill}" {line}{depth} d="{"".join(laser._d(loop, tall) for loop in loops)}"/>')
    return "\n".join([*rows, "</svg>", ""]).encode("ascii")


def read(data, bit):
    """What a file from `write` holds, the way `cnc.read` tells it, with `deeps` beside the marks. It goes by the
    colors and depths alone, as the tool does."""
    root = ET.fromstring(data)
    size, scale = laser.page_of(root)
    looks = {OUTSIDE: "outside", INSIDE: "inside", POCKET: "pocket", GUIDE: "drill"}
    found = []
    for child in root:
        look = child.get("fill"), child.get("stroke")
        depth = child.get(f"{{{NAMESPACE}}}cutDepth")
        wants = {"id", "fill", "stroke", "d", *(["stroke-width"] if look[1] != "none" else []), *([f"{{{NAMESPACE}}}cutDepth"] if look != GUIDE else [])}
        if child.tag != "{http://www.w3.org/2000/svg}path" or len(child) or look not in looks or set(child.attrib) != wants:
            raise laser.Wrong("one of its lines looks like something else")
        if depth is not None and not re.fullmatch(r"\d+(\.\d+)?mm", depth):
            raise laser.Wrong("one of its depths can't be read")
        runs, closed = laser.runs_of(child.get("d"), scale, size[1])
        if not runs or not closed:
            raise laser.Wrong("one of its lines doesn't close")
        if look != POCKET and len(runs) != 1:
            raise laser.Wrong("two cuts are one line")
        found.append((looks[look], runs, depth and float(depth[:-2])))
    if [kind for kind, *_ in found].count("outside") != 1 or found[0][0] != "outside":
        raise laser.Wrong("it isn't one piece")
    through, marks, deeps = found[0][2], [], []
    for kind, runs, deep in found:
        if kind == "inside" and deep < through:
            kind = "pocket"
        elif kind == "inside" and (ring := _round(runs[0])) and cnc._tight(ring, bit):
            kind = "drill"
        marks.append((kind, runs))
        deeps.append(deep)
    return {"size": size, "share": None, "marks": marks, "deeps": deeps}


def _round(run):
    """How wide this closed line is when it is a circle, or None."""
    x0, x1, y0, y1 = min(p[0] for p in run), max(p[0] for p in run), min(p[1] for p in run), max(p[1] for p in run)
    middle, r = ((x0 + x1) / 2, (y0 + y1) / 2), (x1 - x0) / 2
    return 2 * r if all(abs(math.dist(p, middle) - r) < cnc.AGREE for p in run) else None


def deep_enough(found, sheet):
    """Raises Refused unless every cut goes as deep as the design has it there."""
    (piece,) = sheet["pieces"]
    row, wrong = piece["row"], laser._wrong
    want = [(cnc._area([laser.placed(loop, 0, piece["x"], piece["y"]) for loop in e["loops"]]), e["deep"]) for e in row["engraved"]]
    for (kind, runs), deep in zip(found["marks"], found["deeps"]):
        if kind in ("outside", "inside") and abs(deep - sheet["thick"]) > 1e-3 or kind == "drill" and deep is not None and abs(deep - sheet["thick"]) > 1e-3:
            raise wrong("a cut doesn’t go all the way through")
        if kind == "pocket":
            # Over a deeper one in it, this one is only the first of two.
            under = [d for area, d in want if (laser._solid(runs) ^ area).area() > 0.5 * area.area()]
            if not under or abs(min(under) - deep) > 1e-3:
                raise wrong("the pockets are at another depth")


# ---- what the person is told ----


def filename(sheet, title):
    """The piece first: that is what somebody looks for in a list on a small screen, and what is cut off is the design."""
    row = sheet["pieces"][0]["row"]
    many = f" x{len(row['pieces'])}" if len(row["pieces"]) > 1 else ""
    plain = lambda text, most: re.sub(r"\s+", " ", re.sub(r'[\\/:*?"<>|\x00-\x1f]+', " ", text)).strip(" .")[:most].strip(" .")  # noqa: E731
    name, design = plain(row["name"], 24), plain(title, 32)
    same = re.sub(r"\W", "", name).casefold() == re.sub(r"\W", "", design).casefold()
    return f"{row['letter']} {name}{many}{'' if same else f' - {design}'}.svg"


def cuts_said(sheet, unit):
    """[{kind, deep, count}] of one file in the order to cut them, for the page and the steps."""
    out = {}
    for look, _, _, deep in _cuts(sheet):
        kind = "drill" if look == GUIDE else "outline" if look == OUTSIDE else "pocket" if look == POCKET else "groove" if deep < sheet["thick"] else "hole"
        out[kind, deep] = out.get((kind, deep), 0) + 1
    order = ("pocket", "groove", "hole", "drill", "outline")
    return [{"kind": kind, "deep": deep and f"{sheets.measured(deep, unit)} {unit}", "count": n} for (kind, deep), n in sorted(out.items(), key=lambda one: (order.index(one[0][0]), one[0][1] or 0))]


def notes_of(plan_, some):
    """What to know about these files, each once."""
    unit, bit, out = plan_["unit"], plan_["machine"]["bit"], []
    say = lambda mm: f"{sheets.exact(mm, unit)} {unit}"  # noqa: E731
    rows = [sheet["pieces"][0]["row"] for sheet in some]
    narrow = sorted({round(2 * r[2], 2) for row in rows for r in row["rounds"] if cnc._tight(2 * r[2], bit)})
    if with_small := [d for d in narrow if not cnc._tight(d, SMALL)]:
        out.append(f"The {cnc._and([say(d) for d in with_small])} holes need a {'1/8 in' if unit == 'in' else '3 mm'} bit. With a wider one in, Origin can’t cut them.")
    if by_hand := [d for d in narrow if cnc._tight(d, SMALL)]:
        out.append(f"The {cnc._and([say(d) for d in by_hand])} holes are blue guides in the file. Drill them by hand.")
    thick = max(sheet["thick"] for sheet in some)
    if (cuts := next((v for k, v in CUTS.items() if abs(k - bit) < 0.05), None)) and thick > cuts + 0.1:
        out.append(f"This needs a bit that cuts {say(thick)} deep. Shaper’s own {say(bit)} bit cuts {say(cuts)}.")
    if any(look == POCKET and len(loops) > 1 for sheet in some for look, _, loops, _ in _cuts(sheet)):
        out.append("A pocket goes round a part that stays. Check on the screen that its middle isn’t part of the pocket before you cut.")
    own = {"unit": unit}
    for sheet in some:
        out += [note for note in cnc.notes_of(own, {**sheet, "bit": bit}) if "too narrow for your bit" not in note]
    return list(dict.fromkeys(out))


def set_up(plan_):
    """What somebody does before the first cut, once for all of them."""
    unit = plan_["unit"]
    apart = "3 in" if unit == "in" else "75 mm"
    return (f"Lay the board on flat scrap wood. Hold it with double-sided tape, above all under what gets cut free, and clamps out of the way. Stick strips of ShaperTape on it, at most {apart} apart, also in front of where you cut, and scan them. "
            f"Put the {cnc._bit_said(plan_['machine']['bit'], unit)} {unit} bit in, type its width on Origin and run Z-Touch.")


def step(sheet, title, unit):
    """Cutting one piece, from its file to the last pass."""
    row, cuts = sheet["pieces"][0]["row"], cuts_said(sheet, unit)
    of = lambda kind: [cut for cut in cuts if cut["kind"] == kind]  # noqa: E731
    count = lambda cut, one: f"{cut['count']} {one}s" if cut["count"] > 1 else f"the {one}"  # noqa: E731
    deep = lambda cuts, one: cnc._and([f"{count(cut, one)} {cut['deep']} deep" for cut in cuts])  # noqa: E731
    said = [f"Import “{filename(sheet, title)}” on Origin and place it on the {sheet['material']}."]
    if pockets := of("pocket"):
        said.append(f"Clear {deep(pockets, 'pocket')}, then go round once more with the cut type on Inside.")
    if grooves := of("groove"):
        said.append(f"Cut {deep(grooves, 'groove')}.")
    if holes := of("hole"):
        said.append(f"Cut {count(holes[0], 'hole')} right through, {holes[0]['deep']}.")
    if drills := of("drill"):
        said.append(f"Drill {count(drills[0], 'hole')} by hand where the blue guides are.")
    said.append(f"Cut the outline {'last' if len(cuts) > 1 else 'right through'}, {of('outline')[0]['deep']} deep. Go down in passes, each no deeper than the bit is wide.")
    if (many := len(row["pieces"])) > 1:
        said.append(f"Place the file again for {'the second one' if many == 2 else f'each of the {many}'}.")
    return " ".join(said)


def _laid(some):
    """([wide, tall], [piece, ...]): the pieces side by side for the page, biggest first. Nobody cuts them like this."""
    boxes = sorted(((laser._box(s["pieces"][0]["row"]["lines"]["outside"][0][0]), s["pieces"][0]) for s in some), key=lambda one: -(one[0][3] - one[0][1]))
    sizes = [(b[2] - b[0], b[3] - b[1]) for b, _ in boxes]
    gap = 0.06 * max(max(size) for size in sizes)
    across = max(max(w for w, _ in sizes), math.sqrt(1.5 * sum((w + gap) * (h + gap) for w, h in sizes)))
    rows, x = [[]], 0.0
    for (box, piece), (w, h) in zip(boxes, sizes):
        if x and x + w > across:
            rows.append([])
            x = 0.0
        rows[-1].append((box, piece, x, h))
        x += w + gap
    wide = max(at + box[2] - box[0] for row in rows for box, _, at, _ in row) + 2 * gap
    tall = sum(max(h for *_, h in row) + gap for row in rows) + gap
    out, top = [], tall - gap
    for row in rows:
        out += [{**piece, "x": gap + at - box[0], "y": top - h - box[1]} for box, piece, at, h in row]
        top -= max(h for *_, h in row) + gap
    return [round(wide, 3), round(tall, 3)], out


def shown(plan_):
    """What Make shows: the pieces from one board together, and the files."""
    unit, out = plan_["unit"], []
    for stock in plan_["stocks"]:
        some = [sheet for sheet in plan_["sheets"] if sheet["stock"] is stock]
        size, pieces = _laid(some)
        kinds = {cut["kind"] for sheet in some for cut in cuts_said(sheet, unit)}
        out.append({
            "number": len(out) + 1, "material": stock["material"], "thick": stock["thick"], "size": size, "pieces": [cnc.drawn_piece(piece, size[1]) for piece in pieces],
            "notes": notes_of(plan_, some), "kinds": [kind for kind in ("pocket", "groove", "hole", "drill", "outline") if kind in kinds],
            "deep": None, "selected": "",
        })
    files = [{"number": sheet["number"], "sheet": next(n for n, stock in enumerate(plan_["stocks"], 1) if stock is sheet["stock"]), "letter": sheet["pieces"][0]["letter"], "count": len(sheet["pieces"][0]["row"]["pieces"]), "cuts": cuts_said(sheet, unit)} for sheet in plan_["sheets"]]
    return {**cnc.sizes_shown(unit, plan_["machine"], plan_["stocks"]), "joined": plan_["joined"], "pieces": cnc.pieces_shown(plan_), "sheets": out, "files": files}
