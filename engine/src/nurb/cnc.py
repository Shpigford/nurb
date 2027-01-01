"""Pieces for the person's own CNC router, laid out on their sheet and written as one SVG for each sheet.

Plain Python, for the serve. A build says what each piece is (`laser_read.py`). This lays the pieces out,
opens the inside corners that something fits into, and writes the finished outlines. The person's own CAM
program makes the toolpaths and moves them off the line by half the bit, so nothing here is moved for the
bit, and nurb writes no toolpaths, speeds or depths per pass.

Then `proved` opens the finished file and runs a round bit along every line in it. What that leaves has to be
the design, and `_goes_together` stands it where the design has it, beside everything it meets. When
something differs there is no file. Where each rule comes from is in docs/makers/CNC.md.

Sizes are in mm, x along the sheet and y up it, as somebody looks down at the machine.
"""

import functools
import hashlib
import json
import math
import pathlib
import re
import threading
import xml.etree.ElementTree as ET

from . import laser, outlines, sheets

Refused = sheets.Refused
PX = laser.PX
# What each kind of line is called in the file, in the order to cut them: the outline that lets a piece go comes last.
GROUPS = {"pocket": "Pockets", "drill": "Small-holes", "inside": "Holes", "outside": "Outlines"}
# Between two pieces, a bit for each and this much wood, or the strip between two cuts breaks loose. Round the
# sheet, a rim for clamps. In mm.
APART = 5.0
RIM = 12.0
# How much wider than the bit the circle in a cleared corner is, and how many times as wide as the bit a slot has
# to be: a program skips what its bit only just fits.
EASY = 0.25
WIDER = 1.1
# The file and the design may differ by this.
AGREE = 0.02
# Two pockets this much apart are at different depths.
DEEPER = 0.05
# Less than this left between two cuts breaks, and less than that is worth a word.
THIN, SLIM = 2.0, 5.0
# Held in the hand, so it has no area, no sheet to fill and no program: `origin.py` writes its files.
ORIGIN = re.compile(r"\bshaper\W*origin\b", re.I)
MACHINE = re.compile(r"\bcnc\b|x-?\s?carve|shapeoko|\bnomad\b|onefinity|longmill|altmill|genmitsu|\b30(18|20)\b|\b40(30|40)\b|\b6040\b|bobscnc|maslow|shaper origin|stepcraft|millright|foxalien|workbee|openbuilds", re.I)


@functools.lru_cache(maxsize=1)
def known():
    return json.loads(pathlib.Path(__file__).with_name("cnc.json").read_text(encoding="utf-8"))


# ---- what it is made of, and what the person has ----


def judge(material):
    """{verdict, say} for a material by its name: "cant" for what a hobby router doesn't cut, or else "ok"."""
    text = material.lower()
    # "Slate gray acrylic" is acrylic.
    sheet = re.search(r"acrylic|plexiglas|hdpe|mdf|plywood|\bwood|\bcork|foam|plastic|pvc|polycarbonate|laminate|melamine|corian|aluminum|aluminium|brass", text)
    for row in known()["cant"]:
        if not sheet and re.search(row["words"], text):
            return {"verdict": "cant", "say": f"nurb makes no CNC file for {row['name']}. {row['why']} Use plywood, MDF or acrylic, or make it another way."}
    return {"verdict": "ok", "say": next((row["say"] for row in known()["notes"] if re.search(row["words"], text)), None)}


def _model(name):
    """The row of cnc.json for a router by the name somebody gave it, the longest that matches."""
    plain = lambda text: re.sub(r"[^a-z0-9]", "", text.lower())  # noqa: E731
    rows = known()["machines"]
    fits = [(len(plain(a)), n, plain(a), m) for n, m in enumerate(rows) for a in (m["name"], *m["also"]) if plain(a) in plain(name or "")]
    if not fits:
        return None
    *_, said, model = max(fits, key=lambda one: one[:2])
    # "Shapeoko 4" can be any of three sizes. A model by its whole name is that one, though "Vasto XL" starts the same.
    several = plain(name) != plain(model["name"]) and any(said in plain(m["name"]) for m in rows if m is not model)
    return {**model, "sure": model["sure"] and not several, "several": several}


def routers(have):
    return [t for t in have.get("tools", ()) if _model(t["name"]) or MACHINE.search(t["name"]) and not laser.LASER.search(t["name"])]


def machine_of(have):
    """The person's router: {name, area, said, guess, bit, bit_guess, room}, or None when none is on their list. With
    several, the one they last picked in Make, and `choice` has the names of all."""
    rows = routers(have)
    if not rows:
        return None
    picked = max(rows, key=lambda t: (t["name"] == have.get("router"), bool(t.get("takes")), bool(_model(t["name"])), bool(t.get("bit"))))
    return {**_machine(picked), "choice": [t["name"] for t in rows] if len(rows) > 1 else None}


def _machine(row):
    from . import owned

    said, model = known(), _model(row["name"])
    text, area = None, tuple(map(float, model["area"] if model else said["area"]))
    if row.get("takes"):
        text, mm = owned.sizes(row["takes"])
        area = (max(mm), min(mm)) if len(mm) == 2 else (mm[0], mm[0])
    size = lambda key, other: owned.sizes(row[key], key == "room")[1][0] if row.get(key) else other  # noqa: E731
    return {"name": row["name"], "area": area, "said": text, "guess": not (text or model and model["sure"]),
            "bit": size("bit", said["bit"]), "bit_guess": not row.get("bit"), "room": size("room", said["room"]), "model": model["name"] if model and not model["several"] else None, "origin": bool(ORIGIN.search(row["name"] or ""))}


def stocks_of(rows, have):
    """(unit, the router, [stock, ...]): each material the pieces are cut from, with what is known about it."""
    from . import owned

    unit = sheets.unit_of(have, [row["material"] for row in rows])
    machine = machine_of(have) or _machine({"name": None})
    machine["said"] = machine["said"] or laser._area_said(machine["area"], unit, 0.9)
    stocks = []
    for row in rows:
        if "thick" not in row:
            continue
        stock = next((s for s in stocks if s["material"].casefold() == row["material"].casefold() and abs(s["thick"] - row["thick"]) < sheets.AGREE), None)
        if stock is None:
            stocks.append(stock := {"material": row["material"], "thick": row["thick"], "rows": []})
        stock["rows"].append(row)
    for stock in stocks:
        row = laser.mine(have, stock["material"], round(stock["thick"], 2))
        stock.update(sheets._thickness(row, stock, unit), owned=row and row["name"])
        size = row and row.get("sheet") and owned.sizes(row["sheet"])
        stock["sheet"], stock["sheet_said"], stock["sheet_guess"] = (tuple(size[1]), size[0], False) if size else (machine["area"], machine["said"], True)
        # Turned the way that puts most of it under the bit.
        both = [(min(a, machine["area"][0]), min(b, machine["area"][1])) for a, b in (stock["sheet"], stock["sheet"][::-1])]
        stock["room"] = max(both, key=lambda r: (round(r[0] * r[1]), r[0]))
    return unit, machine, stocks


# ---- the lines of one piece ----


def _tight(across, bit):
    return across < WIDER * bit - 0.02


def _loops(row):
    """(the outline, what the bit cuts out inside it, round holes too narrow for the bit), in the piece's own frame."""
    rings = [outlines.ring(r) for r in row["rounds"]]
    small = [_tight(2 * r[2], row["bit"]) for r in row["rounds"]]
    return row["outline"], [*row["openings"], *(ring for ring, s in zip(rings, small) if not s)], [ring for ring, s in zip(rings, small) if s]


def _area(loops, rule="EvenOdd"):
    return laser._solid([outlines.corners(loop, 0.002) for loop in loops], rule)


def corners_of(loop, inside, bit):
    """[{at, in, out, to, half}] for every corner of this line that a round bit can't reach into. `inside` is
    whether the bit runs inside the line. `to` points from the corner into the cut."""
    side = (1 if outlines.area(loop) > 0 else -1) * (1 if inside else -1)
    found = []
    for n, c in enumerate(loop):
        before, after = loop[n - 1], loop[(n + 1) % len(loop)]
        came, goes = _way(before, c, end=True), _way(c, after, end=False)
        cross, ahead = came[0] * goes[1] - came[1] * goes[0], came[0] * goes[0] + came[1] * goes[1]
        if cross * side <= 0:
            continue
        half = (math.pi - math.atan2(abs(cross), ahead)) / 2
        if bit / 2 * (1 / max(math.sin(half), 1e-3) - 1) < 0.05:
            continue  # so blunt that the bit all but fills it
        x, y = goes[0] - came[0], goes[1] - came[1]
        far = math.hypot(x, y)
        found.append({"n": n, "at": c[:2], "in": came, "out": goes, "to": (x / far, y / far), "half": half, "turn": 1 if cross > 0 else -1})
    return found


def _way(c, after, end):
    if len(c) == 2:
        far = max(math.dist(c, after[:2]), 1e-12)
        return (after[0] - c[0]) / far, (after[1] - c[1]) / far
    x, y = after[:2] if end else c[:2]
    return -(y - c[3]) / c[4] * c[5], (x - c[2]) / c[4] * c[5]


def _left_in(corner, bit):
    """What a round bit leaves in a corner, as an area."""
    r, half, (x, y) = bit / 2, corner["half"], corner["at"]
    t, far = r / math.tan(half), r / math.sin(half)
    tip = [(x, y), (x + corner["out"][0] * t, y + corner["out"][1] * t), (x - corner["in"][0] * t, y - corner["in"][1] * t)]
    return laser._solid([tip], "NonZero") - _disc((x + corner["to"][0] * far, y + corner["to"][1] * far), r)


def _disc(at, r):
    return laser._solid([outlines.corners(outlines.ring([*at, r]), 0.0005)], "NonZero")


def _circle(corner, bit):
    """(middle, radius) of the round place that clears a corner. It runs through the corner itself, so what is
    square fits right in, and the bit gets there without leaving the line."""
    r = (bit + EASY) / 2
    return (corner["at"][0] + corner["to"][0] * r, corner["at"][1] + corner["to"][1] * r), r


def cleared(loop, corners, bit, inside):
    """The line with these corners opened, still as lines and arcs where that works out."""
    if not corners:
        return loop
    whole = _area([loop], "NonZero")
    want = whole
    for corner in corners:
        disc = _disc(*_circle(corner, bit))
        want = want + disc if inside else want - disc
    out = _rounded(loop, corners, bit)
    if out and laser._same(_area([out], "NonZero"), want, AGREE / 4):
        return out
    runs = want.simplify(AGREE / 10).to_polygons()
    if len(runs) != 1:
        raise Refused("Clearing a corner for the bit cuts a piece apart. Make it wider there, or use a narrower bit.")
    return [[float(x), float(y)] for x, y in runs[0]]


def _rounded(loop, corners, bit):
    """`cleared` for corners between straight lines, drawn exactly, or None."""
    at = {c["n"]: c for c in corners}
    out, many = [], len(loop)
    begins, ends = {}, {}
    for n, c in at.items():
        if len(loop[n]) > 2 or len(loop[n - 1]) > 2:
            return None
        middle, r = _circle(c, bit)
        s = 2 * r * math.cos(c["half"])
        x, y = c["at"]
        begins[n], ends[n] = (x - c["in"][0] * s, y - c["in"][1] * s), (x + c["out"][0] * s, y + c["out"][1] * s)
        c["_run"] = s, middle, r
    for n, c in at.items():
        after = (n + 1) % many
        long = math.dist(loop[n][:2], loop[after][:2])
        s, middle, r = c["_run"]
        if after not in at:
            if s > long - 1e-6:
                return None
            continue
        t, other, q = at[after]["_run"]
        if s + t < long - 1e-6:
            continue
        # The two circles at the end of a narrow slot run into each other, past its end.
        d = math.dist(middle, other)
        m = (d * d + r * r - q * q) / (2 * d) if d > 1e-9 else 0
        high = r * r - m * m
        if d < 1e-9 or high <= 0:
            return None
        ux, uy = (other[0] - middle[0]) / d, (other[1] - middle[1]) / d
        both = [(middle[0] + ux * m - uy * k, middle[1] + uy * m + ux * k) for k in (math.sqrt(high), -math.sqrt(high))]
        ends[n] = begins[after] = min(both, key=lambda p: p[0] * c["to"][0] + p[1] * c["to"][1])
    for n, c in enumerate(loop):
        if n not in at:
            out.append(list(c))
            continue
        _, middle, r = at[n]["_run"]
        out.append([*begins[n], *middle, r, at[n]["turn"]])
        after = (n + 1) % many
        if not (after in at and begins[after] == ends[n]):
            out.append([*ends[n]])
    return out


def _pocket(row, e):
    """What to clear out for one recess, as loops: all of it, over any hole inside it, and out past the piece where
    the recess runs to its edge, or the bit would leave that end round."""
    outline, holes, small = _loops(row)
    # A deeper recess inside this one is cleared again on its own, so this one runs over it as well.
    deeper = [other["loops"][0] for other in row["engraved"] if other["deep"] > e["deep"] + DEEPER]
    over = [shape for hole in (*holes, *small, *deeper) if (laser._grown(shape := _area([hole], "NonZero"), 0.02) ^ _area(e["loops"])).area() > 1e-6]
    loops = [e["loops"][0], *(loop for loop in e["loops"][1:] if not any(laser._same(_area([loop], "NonZero"), shape, 0.02) for shape in over))]
    if any((shape - _area(loops[:1])).area() > 0.01 for shape in over):  # a hole that is only partly in it
        whole = functools.reduce(lambda a, b: a + laser._grown(b, 0.002), over, _area(loops))
        loops = [[[float(x), float(y)] for x, y in run] for run in whole.simplify(0.003).to_polygons()]
    return [_out_past(loops[0], outline, row["bit"]), *loops[1:]]


def _out_past(loop, outline, bit):
    """The line of a pocket with every side that lies on the piece's edge pushed out, far enough for the bit to
    leave that edge square."""
    import numpy as np

    far = bit / 2 + 0.5
    many, side = len(loop), 1 if outlines.area(loop) > 0 else -1
    ends = [(np.array(c[:2]), np.array(loop[(n + 1) % many][:2])) for n, c in enumerate(loop)]
    opens, partly = [], []
    for c, (a, b) in zip(loop, ends):
        if len(c) > 2:
            start, sweep = outlines.turn(c, b)
            long, at = sweep * c[4], lambda t: (c[2] + c[4] * math.cos(start + c[5] * sweep * t), c[3] + c[4] * math.sin(start + c[5] * sweep * t))  # noqa: B023
        else:
            long, at = float(np.linalg.norm(b - a)), lambda t: a + (b - a) * t  # noqa: B023
        on = outlines.between(np.array([at(t) for t in np.linspace(0.02, 0.98, max(5, math.ceil(2 * long)))]), outline) < 0.02
        opens.append(bool(on.all()))
        # A tab beside the pocket: some of this side is the edge and some isn't.
        partly.append(not on.all() and bool((on[1:] & on[:-1]).any()))
    if not any(opens) and not any(partly):
        return loop
    away = [side * np.array([b[1] - a[1], a[0] - b[0]]) / max(np.linalg.norm(b - a), 1e-12) for a, b in ends]
    # A wall that runs straight on out needs no point where it leaves the piece.
    flush = lambda mouth, wall: abs(float(away[mouth] @ away[wall])) < 1e-6  # noqa: E731
    out = []
    for n, c in enumerate(loop):
        at, before = np.array(c[:2]), n - 1
        square = abs(float(away[n] @ away[before])) < 0.02
        if any(partly) or any(len(loop[k]) > 2 and opens[k] for k in (n, before)) or (opens[n] or opens[before]) and not square:
            # Curved, or a wall that meets the edge at a slant: all round it, less the piece itself.
            whole = _area([loop], "NonZero")
            for part in (laser._grown(whole, 1.5 * bit) - _area([outline], "NonZero")).decompose():
                if (laser._grown(part, 0.02) ^ _area([loop], "NonZero")).area() > 0.02:
                    whole = whole + laser._grown(part, 0.002)
            return [[float(x), float(y)] for x, y in max(whole.simplify(0.003).to_polygons(), key=lambda run: abs(outlines.area(run.tolist())))]
        if opens[n] and opens[before]:
            out.append([*(at + (away[n] + away[before]) * far)])
        elif opens[n]:
            out += [*([] if len(loop[before]) == 2 and flush(n, before) else [[*at]]), [*(at + away[n] * far)]]
        elif opens[before]:
            out += [[*(at + away[before] * far)], *([] if len(c) == 2 and flush(before, n) else [list(c)])]
        else:
            out.append(list(c))
    return [[float(v) if k < 5 else v for k, v in enumerate(c)] for c in out]


def finish(row, things, bit, room):
    """Works out the lines of one piece: `lines` {kind: [[loop, ...], ...]}, with every corner that something fits
    into cleared, and `cleared`, those corners. `room` is how much looser than drawn a joint is, half from each side."""
    row.update(bit=bit, room=room)
    half = room / 2
    outline, holes, small = _loops(row)
    row["cleared"] = []

    def done(loop, inside, low):
        tight = [c for c in corners_of(loop, inside, bit) if _filled(row, _left_in(c, bit), low, things)]
        moved = laser._along(json.dumps(loop), half if inside else -half) if half else loop
        now = corners_of(moved, inside, bit)
        spots = []
        for corner in tight:
            near = min(now, key=lambda c: math.dist(c["at"], corner["at"]), default=None)
            if near is None or math.dist(near["at"], corner["at"]) > 1 + 3 * half:
                raise Refused(f"{row['name']} has a corner that nurb can’t clear for a round bit. Make it square.")
            spots.append(near)
        row["cleared"] += [{**c, "low": low} for c in spots]
        return cleared(moved, spots, bit, inside)

    out = {"pocket": [], "drill": [[loop] for loop in small], "inside": [[done(loop, True, 0.0)] for loop in holes], "outside": [[done(outline, False, 0.0)]]}
    for e in row["engraved"]:
        first, *islands = sorted(_pocket(row, e), key=lambda loop: -abs(outlines.area(loop)))
        floor = row["thick"] - e["deep"]
        out["pocket"].append([done(first, True, floor), *(done(loop, False, floor) for loop in islands)])
    row["lines"] = out
    return row


def _things(glb):
    """{place: (solid, its box, is it from a shop?)} for everything in the design where it stands. A solid nurb can't close is None."""
    import manifold3d
    import numpy as np
    import trimesh

    from . import instructions

    leaves, _ = instructions._leaves(glb)
    out = {}
    for place, leaf in leaves.items():
        whole = trimesh.util.concatenate([trimesh.Trimesh(m.vertices, m.faces, process=False) for _, m in leaf["meshes"]])
        whole.merge_vertices(digits_vertex=4)
        solid = manifold3d.Manifold(manifold3d.Mesh(np.asarray(whole.vertices, dtype=np.float32), np.asarray(whole.faces, dtype=np.uint32)))
        out[place] = (solid if solid.status() == manifold3d.Error.NoError and not solid.is_empty() else None), np.asarray(whole.bounds), leaf.get("how") == "bought"
    return out


def _filled(row, shape, low, things, bought=True, least=None):
    """Is something else in the design where this much of the sheet is, from `low` up to its top? By a fiftieth of it, or `least` mm³."""
    import numpy as np

    if shape.is_empty() or shape.area() < 1e-4:
        return False
    prism = shape.extrude(row["thick"] - low).translate((0, 0, low))
    much = prism.volume()
    for place, at in zip(row["pieces"], row["at"]):
        stands = prism.transform(np.array(at)[:3])
        box = np.array(stands.bounding_box()).reshape(2, 3)
        for other, (solid, its, shop) in things.items():
            if other == place or (shop and not bought) or (its[0] > box[1] - 1e-3).any() or (its[1] < box[0] + 1e-3).any():
                continue
            if solid is None or (solid ^ stands).volume() > (0.02 * much if least is None else least):
                return True
    return False


def _holds(row, things):
    """Does something go tightly into one of this piece's holes or pockets? Not a screw, which has its own room."""
    _, holes, _ = _loops(row)
    for loops, low in [*(([hole], 0.0) for hole in holes), *((e["loops"], row["thick"] - e["deep"]) for e in row["engraved"])]:
        shape = _area(loops)
        if _filled(row, shape - laser._grown(shape, -0.1), low, things, bought=False):
            return True
    return False


def _cuttable(row, unit):
    """Raises Refused for a piece this bit can't cut as it is drawn, and keeps what is only worth a word."""
    bit, room, name = row["bit"], row["room"], row["name"]
    say = lambda mm: f"{sheets.exact(mm, unit)} {unit}"  # noqa: E731
    outline, holes, small = _loops(row)
    least = min([outlines.widths(outline, inside=False)[0], *(2 * c[2] if (c := outlines.circle(loop)) else outlines.widths(loop)[0] for loop in holes)])
    if _tight(least + room, bit):
        raise Refused(f"{name} has a slot or a hole {say(least)} wide, and a {say(bit)} bit needs {say(WIDER * bit)} or more. Make it wider, or use a narrower bit.")
    for e in row["engraved"]:
        first, *islands = sorted(_pocket(row, e), key=lambda loop: -abs(outlines.area(loop)))
        across = min([outlines.widths(first)[0] if not (c := outlines.circle(first)) else 2 * c[2], *(outlines.gap(loop, other)[0] for loop in islands for other in (first, *(i for i in islands if i is not loop)))])
        if _tight(across + room, bit):
            raise Refused(f"{name} has a pocket {say(across)} wide, and a {say(bit)} bit needs {say(WIDER * bit)} or more. Make it wider, or use a narrower bit.")


def _strong(row, unit):
    key = json.dumps([row["lines"]["outside"][0][0], [loop for kind in ("inside", "drill") for loops in row["lines"][kind] for loop in loops], []])
    if laser._thin(key, THIN):
        raise Refused(f"{row['name']} has less than {sheets.exact(THIN, unit)} {unit} left between two cuts, which breaks. Leave at least {sheets.exact(SLIM, unit)} {unit}.")
    row["slim"] = laser._thin(key, SLIM)
    if row["engraved"]:
        # What stands between two pockets, or a pocket and an edge, as the bit leaves it.
        top = _area(row["lines"]["outside"][0])
        for loops in (loops for kind in ("inside", "drill", "pocket") for loops in row["lines"][kind]):
            top = top - _area(loops)
        if laser._narrow(top, THIN, 6 * THIN):
            raise Refused(f"{row['name']} has a wall beside a pocket less than {sheets.exact(THIN, unit)} {unit} thick, which breaks off. Leave at least {sheets.exact(SLIM, unit)} {unit}.")
        row["slim"] = row["slim"] or laser._narrow(top, SLIM, 6 * SLIM)


# ---- the layout ----

_kept, _made, _lock = {}, {}, threading.Lock()


def _laid(stock, bit):
    """[[(row, degrees, x, y), ...], ...], a list for each sheet, or the row that fits none."""
    from . import nest

    rows, gap, edge = stock["rows"], 2 * bit + APART, bit + RIM
    around, counts = [outlines.corners(row["outline"]) for row in rows], [len(row["pieces"]) for row in rows]
    size = [v - 2 * edge for v in stock["room"]]
    key = hashlib.sha256(json.dumps([around, counts, size, gap]).encode()).hexdigest()
    with _lock:
        found = _kept.get(key)
    if found is None:
        for k, row in enumerate(rows):
            if min(size) <= 0 or nest.on_sheets([around[k]], [1], size, gap) is None:
                return row
        found = nest.on_sheets(around, counts, size, gap)
        with _lock:
            # Two who asked at once get the same layout, or one's file would not be the other's picture.
            found = _kept.setdefault(key, found)
            for old in list(_kept)[:-40]:
                del _kept[old]
    return [[(rows[k], d, x + edge, y + edge) for k, d, x, y in sheet] for sheet in found]


def plan(rows, have, things):
    """The whole plan, or Refused with why there is no file and what to do."""
    from . import origin

    unit, machine, stocks = stocks_of(rows, have)
    wrong = [f"{row['name']}: {row['problem']}." for row in rows if "problem" in row]
    wrong += [verdict["say"] for material in dict.fromkeys(row["material"] for row in rows) if (verdict := judge(material))["verdict"] != "ok"]
    if wrong:
        raise Refused("\n".join(wrong))
    out, bit = [], machine["bit"]
    if machine["origin"]:
        origin.reaches(rows, unit)
    for row in rows:
        finish(row, things, bit, 0.0)
    # Room is for what fits together. A sign on its own stays the size it is drawn.
    joined = any(row["cleared"] or _holds(row, things) for row in rows)
    if joined and machine["room"]:
        for row in rows:
            finish(row, things, bit, machine["room"])
    for stock in stocks:
        deeps = sorted({round(e["deep"], 1) for row in stock["rows"] for e in row["engraved"]})
        if len(deeps) > 1 and not machine["origin"]:
            raise Refused(f"The pockets in {stock['material']} are {' and '.join(sheets.exact(d, unit) for d in deeps)} {unit} deep, and a file carries one depth. Make them all as deep.")
        for row in stock["rows"]:
            _cuttable(row, unit)
            _strong(row, unit)
        if machine["origin"]:
            out += origin.boards(stock, bit)
            continue
        laid = _laid(stock, bit)
        if isinstance(laid, dict):
            raise Refused(f"{laid['name']} is {laser._across(laid, unit)}, and there is room for {laser._area_said([max(0.0, v - 2 * (bit + RIM)) for v in stock['room']], unit)} with a rim left for clamps. Make it smaller, or in two pieces that join.")
        for n, pieces in enumerate(laid, 1):
            out.append({
                "stock": stock, "material": stock["material"], "thick": stock["thick"], "bit": bit, "deep": next((e["deep"] for row, *_ in pieces for e in row["engraved"]), None),
                "size": [round(v, 3) for v in stock["room"]], "n": n, "of": len(laid),
                "pieces": [{"row": row, "letter": row["letter"], "turned": d, "x": x, "y": y} for row, d, x, y in pieces],
            })
    for n, sheet in enumerate(out, 1):
        sheet["number"] = n
    return {"unit": unit, "machine": machine, "stocks": stocks, "sheets": out, "rows": rows, "joined": joined}


# ---- the file ----


def lines(sheet):
    """[(kind, name, [loop, ...])] of one sheet in the order to cut them, each where it lies on the sheet."""
    out, seen = {kind: [] for kind in GROUPS}, {}
    for piece in sheet["pieces"]:
        letter = piece["row"]["letter"]
        seen[letter] = many = seen.get(letter, 0) + 1
        name = letter + (f"{many}" if many > 1 else "")
        for kind, shapes in piece["row"]["lines"].items():
            for n, loops in enumerate(shapes, 1):
                called = f"{name}-outline" if kind == "outside" else f"{name}-{'hole' if kind == 'inside' else kind}-{n}"
                out[kind].append((kind, called, [laser.placed(loop, piece["turned"], piece["x"], piece["y"]) for loop in loops]))
    return [one for kind in GROUPS for one in out[kind]]


def _gray(share):
    """How dark a pocket is: Easel reads white as no depth and black as all the way through."""
    return "#" + 3 * f"{round(255 * (1 - share)):02X}"


def write(size, drawn, share=None):
    """An SVG at true size. A cut is a black line and never a filled shape, which Easel would mill away. A pocket is
    filled, as dark as the `share` of the sheet it goes into, with its islands the other way round, so they stay
    whichever way a program fills a path."""
    wide, tall = size
    rows = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{wide:g}mm" height="{tall:g}mm" viewBox="0 0 {wide * PX:.4f} {tall * PX:.4f}">']
    for group, called in GROUPS.items():
        mine = [(name, loops) for kind, name, loops in drawn if kind == group]
        if not mine:
            continue
        rows.append(f'<g id="{called}">')
        look = f'fill="{_gray(share)}" stroke="none"' if group == "pocket" else 'fill="none" stroke="#000000" stroke-width="1"'
        for name, loops in mine:
            loops = [loop if (outlines.area(loop) > 0) == (n == 0) else _backward(loop) for n, loop in enumerate(loops)]
            rows.append(f'<path id="{name}" {look} d="{"".join(laser._d(loop, tall) for loop in loops)}"/>')
        rows.append("</g>")
    return "\n".join([*rows, "</svg>", ""]).encode("ascii")


def _backward(loop):
    """The same line, drawn the other way round."""
    return [[-c[0], c[1], *([-c[2], c[3], c[4], -c[5]] if len(c) > 2 else [])] for c in outlines.turned_over(loop, 0.0)]


def read(data):
    """What a file from `write` holds, in mm with y up: {size, share, marks: [(kind, [[point, ...], ...])]}. It
    knows nothing about how the file was made, and anything it doesn't expect raises laser.Wrong."""
    root = ET.fromstring(data)
    svg = "{http://www.w3.org/2000/svg}"
    size, scale = laser.page_of(root)
    marks, order, grays = [], [], set()
    for group in root:
        kind = next((k for k, called in GROUPS.items() if called == group.get("id")), None)
        if kind is None or group.tag != f"{svg}g" or set(group.attrib) != {"id"} or not len(group):
            raise laser.Wrong("it has something in it besides plain lines")
        order.append(list(GROUPS).index(kind))
        for child in group:
            wants = {"id", "fill", "stroke", "d"} | ({"stroke-width"} if kind != "pocket" else set())
            if child.tag != f"{svg}path" or len(child) or set(child.attrib) != wants:
                raise laser.Wrong("it has something in it besides plain lines")
            fill, stroke = child.get("fill"), child.get("stroke")
            if (stroke != "none" or not re.fullmatch(r"#([0-9A-F]{2})\1\1", fill)) if kind == "pocket" else (fill, stroke) != ("none", "#000000"):
                raise laser.Wrong("one of its lines looks like something else")
            if kind == "pocket":
                grays.add(int(fill[1:3], 16))
            runs, closed = laser.runs_of(child.get("d"), scale, size[1])
            if not runs or not closed:
                raise laser.Wrong("one of its lines doesn't close")
            if kind != "pocket" and len(runs) != 1:
                raise laser.Wrong("two cuts are one line")
            marks.append((kind, runs))
    if not marks:
        raise laser.Wrong("there is nothing in it")
    if order != sorted(set(order)):
        raise laser.Wrong("an outline is cut before what is inside it")
    if len(grays) > 1:
        raise laser.Wrong("its pockets are at different depths")
    return {"size": size, "share": 1 - grays.pop() / 255 if grays else None, "marks": marks}


# ---- the same shapes, cut in code ----


def _roomier(shape, by):
    """The shape with every edge moved out by this much and its corners still sharp, as the lines in the file are."""
    import manifold3d

    return shape.offset(by, manifold3d.JoinType.Miter, 9.0) if by else shape


def swept(shape, bit):
    """What a round bit takes away when a program keeps it inside this shape."""
    return laser._grown(laser._grown(shape, -bit / 2), bit / 2)


_SHARP = "{} has a corner too sharp for a round bit to clear, and something goes into it. Round off that corner, and the one of the piece that goes in."


def _goes_round(shape, row):
    """Raises Refused unless the middle of the bit gets everywhere it has to in one go, without being lifted."""
    parts = [p for p in laser._grown(shape, -row["bit"] / 2).decompose() if p.area() > 1e-5]
    if len(parts) != 1:
        raise Refused(_SHARP.format(row["name"]) if parts and any(c["half"] < math.radians(44) for c in row["cleared"]) else f"{row['name']} has a narrow place the bit doesn’t fit through. Make it wider, or use a narrower bit.")


def _whole_pocket(row, e):
    """This recess with the deeper ones in it, as `_pocket` has the bit clear it."""
    shape = _area(e["loops"])
    for other in row["engraved"]:
        if other["deep"] > e["deep"] + DEEPER and (laser._grown(inner := _area(other["loops"][:1]), 0.02) ^ shape).area() > 1e-6:
            shape = shape + laser._grown(inner, 0.002)
    return shape


def proved(data, sheet):
    """Raises Refused unless this finished file, cut with a bit as wide as the sheet's, leaves the pieces of the
    design: each at its size, nothing needed cut away, no line the bit can't follow, and none through another piece.
    Leaves with each piece what stays in corners the bit can't reach, for `_goes_together`."""
    import numpy as np

    from . import origin

    wrong = laser._wrong
    held = sheet.get("origin")
    try:
        found = origin.read(data, sheet["bit"]) if held else read(data)
    except (laser.Wrong, ET.ParseError, ValueError, TypeError) as why:
        raise wrong(f"it came out wrong, {why}") from None
    room, bit = sheet["size"], sheet["bit"]
    if any(abs(a - b) > 1e-3 for a, b in zip(found["size"], room)):
        raise wrong("the page is another size")
    marks = {kind: [runs for k, runs in found["marks"] if k == kind] for kind in GROUPS}
    for runs in (runs for each in marks.values() for runs in each):
        for run in map(np.array, runs):
            if run.min() < bit or (run.max(axis=0) > np.array(room) - bit).any():
                raise wrong("a cut runs over the edge of the sheet")
    want = {kind: sum(len(piece["row"]["lines"][kind]) for piece in sheet["pieces"]) for kind in GROUPS}
    if any(len(marks[kind]) != want[kind] for kind in GROUPS):
        raise wrong("it has another number of pieces or holes")
    left = {kind: [laser._solid(runs) for runs in marks[kind]] for kind in GROUPS}
    if any(abs(one.area() - laser._solid(runs, "NonZero").area()) > 1e-3 for one, runs in zip(left["pocket"], marks["pocket"])):
        raise wrong("an island in a pocket would be cut away")
    if held:
        origin.deep_enough(found, sheet)
    elif (found["share"] is None) != (sheet["deep"] is None) or sheet["deep"] and abs(found["share"] - sheet["deep"] / sheet["thick"]) > 0.003:
        raise wrong("the pockets are at another depth")
    outers = list(left["outside"])
    for piece in sheet["pieces"]:
        row, name = piece["row"], piece["row"]["name"]
        half = row["room"] / 2
        lie = lambda loops: _area([laser.placed(loop, piece["turned"], piece["x"], piece["y"]) for loop in loops])  # noqa: B023, E731
        # Worked out from the design again: its own outline, holes and pockets, and a round place at each cleared corner.
        discs = {}
        for c in row["cleared"]:
            (x, y), r = _circle(c, bit)
            discs.setdefault(c["low"], []).append(_disc(laser.placed([[x, y]], piece["turned"], piece["x"], piece["y"])[0], r + AGREE))
        freed = lambda low: functools.reduce(lambda a, b: a + b, discs.get(low, ()), laser._solid([]))  # noqa: B023, E731
        outline, holes, small = _loops(row)
        whole = _roomier(lie([outline]), -half)

        def same(line, drawn, low, inside, what):
            """Is this line the design's, but for its cleared corners? And does the bit get all the way round?"""
            more, less = (line - laser._grown(drawn, AGREE), laser._grown(drawn, -AGREE) - line) if inside else (laser._grown(drawn, -AGREE) - line, line - laser._grown(drawn, AGREE))  # noqa: B023
            if (more - freed(low)).area() > 1e-3 or less.area() > 1e-3:  # noqa: B023
                raise wrong(f"{what} of {name} isn’t where the design has it")  # noqa: B023

        k = min(range(len(outers)), key=lambda k: float(np.abs(np.subtract(outers[k].bounds(), whole.bounds())).sum()))
        line = outers.pop(k)
        same(line, whole, 0.0, False, "the outline")
        if laser._grown(line, bit / 2).num_contour() != 1:
            raise Refused(_SHARP.format(name))
        path = laser._grown(line, bit)  # everything the bit touches on its way round
        # Going round the outside fills nothing in but the corners it can't reach.
        stays = [(laser._grown(laser._grown(line, bit / 2), -bit / 2) - line, 0.0)]
        for other in outers:
            if (path ^ other).area() > 1e-3:
                raise wrong("two pieces are too close together for the bit")
        for kind, shapes in (("inside", holes), ("drill", small)):
            for hole in shapes:
                drawn = _roomier(lie([hole]), half if kind == "inside" else 0.0)
                box = drawn.bounds()
                spot = min(range(len(left[kind])), key=lambda n: sum(abs(a - b) for a, b in zip(left[kind][n].bounds(), box)))  # noqa: B023
                one = left[kind].pop(spot)
                same(one, drawn, 0.0, True, "a hole")
                if kind == "drill":
                    continue
                _goes_round(one, row)
                gone = swept(one, bit)
                stays.append((one - gone, 0.0))
        cut = whole - functools.reduce(lambda a, b: a + b, [laser._grown(lie([hole]), 0.01) for hole in (*holes, *small)], laser._solid([]))
        for e in row["engraved"]:
            floor = round(row["thick"] - e["deep"], 3)
            drawn = _roomier(_whole_pocket(row, e).rotate(piece["turned"]).translate((piece["x"], piece["y"])), half) ^ cut
            # The smallest that covers it, because a shallow one can run over a deeper one.
            spot = min((n for n, one in enumerate(left["pocket"]) if (laser._grown(drawn, -AGREE) - one).area() < 1e-3 and not drawn.is_empty()), key=lambda n: left["pocket"][n].area(), default=None)
            if spot is None:
                raise wrong(f"a pocket of {name} isn’t where the design has it")
            one = left["pocket"].pop(spot)
            # Past the piece's edge and over its holes there is nothing to spoil.
            low = next((low for low in discs if low > 0 and abs(low - floor) < DEEPER), floor)
            same(one ^ laser._grown(cut, -0.01), drawn, low, True, "a pocket")
            _goes_round(one, row)
            gone = swept(one, bit)
            for other in outers + [o for o in left["outside"] if o is not line]:
                if (one ^ other).area() > 1e-3:
                    raise wrong("a pocket runs into another piece")
            stays.append(((one ^ cut) - gone, floor))
        piece["stays"] = stays
    if any(left[kind] for kind in ("inside", "drill", "pocket")):
        raise wrong("it cuts something that isn’t in the design")
    return found


def _goes_together(sheet, things):
    """Raises Refused when what the bit leaves in a corner is where another piece has to go."""
    for piece in sheet["pieces"]:
        for shape, low in piece.pop("stays"):
            for part in shape.decompose():
                if part.area() < 0.003:
                    continue
                back = part.translate((-piece["x"], -piece["y"])).rotate(-piece["turned"])
                if _filled(piece["row"], laser._grown(back, -0.03), low, things):
                    raise Refused(_SHARP.format(piece["row"]["name"]))


def made(stats, findings, glb, have):
    """The checked plan with the file of each sheet, or Refused with everything in the way."""
    if wrong := sheets.refused_by(findings, "cnc_flat"):
        raise Refused("\n".join(dict.fromkeys(wrong)))
    rows = [dict(row) for row in stats.get("_cnc") or []]
    if not rows:
        raise Refused("Nothing in this design is cut on a CNC router.")
    # The page, the steps and the agent all ask, and the answer only changes with these.
    key = hashlib.sha256(json.dumps([rows, have], sort_keys=True).encode() + hashlib.sha256(glb).digest()).hexdigest()
    with _lock:
        if key in _made:
            return _made[key]
    from . import origin

    things = _things(glb)
    out = plan(rows, have, things)
    laser._of_the_model(out["rows"], glb, "pocket")
    for sheet in out["sheets"]:
        sheet["file"] = origin.write(sheet) if sheet.get("origin") else write(sheet["size"], lines(sheet), sheet["deep"] and sheet["deep"] / sheet["thick"])
        proved(sheet["file"], sheet)
        _goes_together(sheet, things)
    with _lock:
        _made[key] = out
        for old in list(_made)[:-8]:
            del _made[old]
    return out


# ---- what the page and the agent are told ----


def filename(plan_, sheet, title):
    if sheet.get("origin"):
        from . import origin

        return origin.filename(sheet, title)
    many = len(plan_["sheets"]) > 1
    return f"{title}, {sheet['material']}{f', sheet {sheet['number']}' if many else ''}.svg".replace("/", "-").replace('"', "")


def drawing(sheet):
    """(wide, tall) of everything in a file, which is what the CAM program shows with all of it selected."""
    points = [p for _, _, loops in lines(sheet) for loop in loops for p in outlines.corners(loop, 0.0005)]
    xs, ys = zip(*points)
    return max(xs) - min(xs), max(ys) - min(ys)


def _bit_said(mm, unit):
    """A bit the way it is sold, 1/4, or as it measures."""
    text = sheets.exact(mm, unit)
    return text if "/" in text else sheets.measured(mm, unit)


def sizes_shown(unit, machine, stocks):
    from . import owned

    # "Shapeoko 4" can be any of three sizes, so that is still to ask. A model nurb only has a guess for is not.
    plain, model = lambda text: re.sub(r"[^a-z0-9]", "", (text or "").lower()), _model(machine["name"])  # noqa: E731
    ask = machine["guess"] and not (model and plain(model["name"]) in plain(machine["name"]))
    return {
        "unit": unit,
        "machine": {"name": machine["name"], "area": machine["said"], "guess": machine["guess"], "bit": _bit_said(machine["bit"], unit), "bit_guess": machine["bit_guess"], "room": sheets.measured(machine["room"], unit),
                    "program": sheets.program_of(known(), machine["name"]), **({"origin": True} if machine["origin"] else {}), **({"choice": machine["choice"]} if machine.get("choice") else {}), "models": owned.models_of("CNC machine") if ask else None},
        "stocks": [{
            "material": s["material"], "thick": s["thick"], "said": sheets.measured(s["thick"], unit),
            "measured": s.get("measured_said") and sheets.measured(s["measured"], unit), "differs": bool(s.get("differs")), "sheet": s["sheet_said"], "sheet_guess": s["sheet_guess"],
        } for s in stocks if judge(s["material"])["verdict"] == "ok"],
    }


def notes_of(plan_, sheet):
    """What to know about this sheet, each once."""
    unit, bit, out = plan_["unit"], sheet["bit"], []
    rows = list({p["letter"]: p["row"] for p in sheet["pieces"]}.values())
    say = lambda mm: f"{sheets.exact(mm, unit)} {unit}"  # noqa: E731
    if slim := sorted(row["name"] for row in rows if row["slim"]):
        out.append(f"{_and(slim)} {'has' if len(slim) == 1 else 'have'} a strip less than {say(SLIM)} wide, which breaks easily.")
    if small := sorted({round(2 * r[2], 2) for row in rows for r in row["rounds"] if _tight(2 * r[2], bit)}):
        out.append(f"The {' and '.join(say(d) for d in small)} holes are too narrow for your bit. Drill them by hand, or cut them with a narrower one.")
    if square := sorted(row["name"] for row in rows if _rounds_off(row)):
        out.append(f"Inside corners of {_and(square)} that nothing fits into come out round, as the bit is.")
    if note := judge(sheet["material"])["say"]:
        out.append(note)
    return out


def _and(names):
    return " and ".join([", ".join(names[:-1]), names[-1]] if len(names) > 1 else names)


def _rounds_off(row):
    import numpy as np

    from . import dxf

    outline, holes, _ = _loops(row)
    every = [*corners_of(outline, False, row["bit"]), *(c for loop in holes for c in corners_of(loop, True, row["bit"]))]
    for e in row["engraved"]:
        first, *islands = sorted(_pocket(row, e), key=lambda loop: -abs(outlines.area(loop)))
        # Where a pocket runs out past the edge there is nothing to round off.
        every += [c for loop, way in [(first, True), *((i, False) for i in islands)] for c in corners_of(loop, way, row["bit"]) if dxf._within(np.array([c["at"]], dtype=float), outline)[0]]
    return len(every) > len(row["cleared"])


def drawn_piece(piece, tall):
    """One piece where it lies, for the page to draw on something this tall."""
    drawn = piece["row"]["lines"]
    lie = lambda loop: laser.placed(loop, piece["turned"], piece["x"], piece["y"])  # noqa: E731
    whole = lie(drawn["outside"][0][0])
    holes = [lie(loop) for kind in ("inside", "drill") for loops in drawn[kind] for loop in loops]
    pockets = [[lie(loop) for loop in loops] for loops in drawn["pocket"]]
    box = laser._box(whole)
    x, y, room = laser._clear(whole, [*holes, *(loops[0] for loops in pockets)])
    return {
        "letter": piece["letter"], "path": laser._svg([whole, *holes], tall), "pocket": laser._svg([run.tolist() for loops in pockets for run in (_area(loops) ^ _area([whole, *holes])).to_polygons()], tall),
        "box": [round(box[0], 2), round(tall - box[3], 2), round(box[2] - box[0], 2), round(box[3] - box[1], 2)], "label": [round(x, 2), round(tall - y, 2), round(room, 2)],
    }


def pieces_shown(plan_):
    unit = plan_["unit"]
    return [{"letter": row["letter"], "name": row["name"], "count": len(row["pieces"]), "size": " × ".join(sheets.exact(v, unit) for v in row["size"]), "about": " × ".join(sheets.about(v, unit) for v in row["size"]), "material": row["material"]} for row in plan_["rows"]]


def shown(plan_):
    """What Make shows, with every size in words."""
    if plan_["machine"]["origin"]:
        from . import origin

        return origin.shown(plan_)
    unit = plan_["unit"]
    out = {**sizes_shown(unit, plan_["machine"], plan_["stocks"]), "joined": plan_["joined"], "pieces": [], "sheets": []}
    out["pieces"] = pieces_shown(plan_)
    for sheet in plan_["sheets"]:
        tall = sheet["size"][1]
        pieces = []
        for piece in sheet["pieces"]:
            pieces.append(drawn_piece(piece, tall))
        kinds = {kind for kind, *_ in lines(sheet)}
        wide, high = drawing(sheet)
        out["sheets"].append({
            "number": sheet["number"], "material": sheet["material"], "thick": sheet["thick"], "size": sheet["size"], "pieces": pieces, "notes": notes_of(plan_, sheet),
            "kinds": [kind for kind in GROUPS if kind in kinds], "deep": sheet["deep"] and f"{sheets.measured(sheet['deep'], unit)} {unit}",
            "through": f"{sheets.measured(sheet['thick'], unit)} {unit}", "selected": f"{sheets.measured(wide, unit)} × {sheets.measured(high, unit)} {unit}",
        })
    return out
