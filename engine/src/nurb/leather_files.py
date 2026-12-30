"""Leather as somebody cuts it: a paper pattern at real size, a file for a laser, one for a cutting machine, and a clean
outline for a die maker, with what to buy.

Plain Python, for the serve. A build says what each piece is (`hides.read`), looking at its grain side. A paper pattern
always works. The others come from the same rows, through the code that makes such files for wood and vinyl, which opens
every finished file again and holds it against the design.
"""

import hashlib
import io
import json
import math
import re
import threading
import zipfile

from . import cutter, dxf, laser, leather_known, outlines, sheets, true_size

Refused = sheets.Refused
MARK = 0.45  # points: finer than what is cut, so whoever reads the page back can tell them apart
_made, _lock = {}, threading.Lock()


def flipped(row):
    """The same piece seen from its back, the flesh side."""
    long = row["size"][0]
    over = lambda p: [long - p[0], *p[1:]]  # noqa: E731
    return {
        **row, "outline": outlines.turned_over(row["outline"], long), "openings": [outlines.turned_over(loop, long) for loop in row["openings"]],
        "rounds": [over(r) for r in row["rounds"]], "after": [over(r) for r in row["after"]],
        "folds": [{**f, "lines": [[over(p) for p in line] for line in f["lines"]]} for f in row["folds"]],
        "skives": [{**s, "box": [over(p) for p in s["box"]]} for s in row["skives"]],
    }


def folds_of(row):
    """[[from, to], ...]: where a piece folds, as one line down the middle of each bend, the length of the piece there."""
    out = []
    for fold in row["folds"]:
        if abs(fold["degrees"]) < 30:
            continue  # it comes by itself
        a, b = fold["lines"]
        out.append([[(p[k] + q[k]) / 2 for k in (0, 1)] for p, q in zip(a, b)])
    return [part for line in out for part in _inside(line, row["outline"])]


def _inside(line, outline):
    """The parts of a line that lie on the piece."""
    import numpy as np

    p, q = (np.array(end, dtype=float) for end in line)
    many = max(2, math.ceil(math.dist(p, q) / 0.25))
    points = p + (q - p) * ((np.arange(many) + 0.5) / many)[:, None]
    on = dxf._within(points, outline)
    out, start = [], None
    for n, yes in enumerate([*on, False]):
        if yes and start is None:
            start = n
        elif not yes and start is not None:
            if n - start > 4:
                out.append([(p + (q - p) * k / many).tolist() for k in (start, n)])
            start = None
    return out


def from_the_fold(rows):
    """What an agent compares with the size somebody asked for, like a belt's: how far each round hole of a strap is from
    what its biggest fold goes round, once it is folded."""
    out = {}
    for row in rows:
        folds = [f for f in row["folds"] if abs(f["degrees"]) >= 170]
        holes = sorted(c[0] for loop in row["openings"] if (c := outlines.circle(loop)))
        if not holes or len(folds) != 1:
            continue
        a, b = sorted(line[0][0] for line in folds[0]["lines"])
        # Folded, the middle of the bar lies level with where the fold starts.
        out[row["name"]] = [f"{a - x if x < a else x - b:.0f} mm" for x in holes if not a <= x <= b]
    return out


# ---- on paper ----


def on_paper(row, title, unit, paper):
    """A pattern to cut out and lay on the leather, its smooth side up."""
    marks = [("fold", line) for line in folds_of(row)]
    for skive in row["skives"]:
        ring = [*skive["box"], skive["box"][0]]
        marks += [("skive", part) for a, b in zip(ring, ring[1:]) for part in _inside([a, b], row["outline"])]
    if row["lengthwise"]:
        marks += [("arrow", line) for line in _arrow(row)]
    many = len(row["pieces"])
    said = [f"Cut {many}" if many > 1 else "Cut 1", f"{row['material']}, {row['thick']:g} mm ({leather_known.ounces(row['thick'])})", "smooth side up"]
    if "stitch" in row["kinds"]:
        said.append("dots: stitching holes")
    if row["folds"]:
        said.append("dashes: folds")
    if row["skives"]:
        said.append(f"dotted line: thin to {sheets.exact(min(s['to'] for s in row['skives']), unit)} {unit} from the back")
    if row["lengthwise"]:
        said.append("arrow: along the hide")
    if row["forms"]:
        said.append("no stitching holes yet")
    holes = [outlines.ring(r) for r in row["rounds"]]
    return true_size.pdf(row, row["outline"], [*row["openings"], *holes], title, ", ".join(said) + ".", paper, marks=marks, note=_note(row))


def _note(row):
    """Why a piece that is formed has no holes, on the piece itself, or somebody thinks that nurb forgot them."""
    if not row["forms"] or not row["after"]:
        return None
    x, y, room = laser._clear(row["outline"], row["openings"])
    return x, y, min(1.6 * room, 70.0), "No stitching holes yet, because wet leather stretches. Form it, let it dry, trim it, then make the holes through those of the piece behind it."


def _arrow(row):
    """Which way the hide's length runs, clear of the holes when there is room."""
    x, y, room = laser._clear(row["outline"], [*row["openings"], *(outlines.ring(r) for r in row["rounds"][:80])])
    along = 0 if row["size"][0] >= row["size"][1] else 1
    half = min(row["size"][along] * 0.3, 40.0)
    tip = min(4.0, max(1.5, room * 0.5))
    at = lambda u, v: [x + u, y + v] if along == 0 else [x + v, y + u]  # noqa: E731
    lines = [[at(-half, 0), at(half, 0)], *([at(s * (half - tip), w), at(s * half, 0)] for s in (1, -1) for w in (tip / 2, -tip / 2))]
    return [part for line in lines for part in _inside(line, row["outline"])]


def paper(plan, title, size):
    """Every piece at real size in one file."""
    from . import cutlist

    body, left = None, []
    for row in plan["rows"]:
        try:
            page = on_paper(row, title, plan["unit"], size)
        except Refused as why:
            left.append(str(why))
            continue
        body = cutlist.before(body, page) if body else page
    if body is None:
        raise Refused("\n".join(left))
    return body, left


# ---- on a machine ----


def _as_laser(row):
    """A piece the way the laser takes it: its back up, so the smoke and the marks end where nobody looks."""
    back = flipped(row)
    return {**{k: back[k] for k in ("letter", "name", "material", "size", "thick", "outline", "openings", "pieces")}, "rounds": [r[:3] for r in back["rounds"]], "engraved": [], "marks": _ticks(folds_of(back))}


TICK = 4.0  # mm


def _ticks(folds):
    """The two ends of every fold and no more: leather cracks along a line that a laser burned right across it."""
    out = []
    for a, b in folds:
        long = math.dist(a, b)
        part = min(TICK, long / 3) / long
        at = lambda t: [a[k] + (b[k] - a[k]) * t for k in (0, 1)]  # noqa: B023, E731
        out += [[at(0.0), at(part)], [at(1.0 - part), at(1.0)]]
    return out


def on_laser(plan):
    """The sheets for a laser, each with its file."""
    light = laser.machine_of(plan["have"])["light"]
    if wrong := [v["say"] for m in dict.fromkeys(row["material"] for row in plan["rows"]) if (v := laser.judge(m, light))["verdict"] != "ok"]:
        # What it says to use in place of it is for a box.
        raise Refused("\n".join(re.sub(r" Use acrylic.*", " Cut it by hand with the paper pattern, or take vegetable-tanned leather.", say) for say in wrong))
    out = laser.plan([_as_laser(row) for row in plan["rows"]], plan["have"])
    for sheet in out["sheets"]:
        scores = [("score", f"{piece['letter']}-fold-{n}-{k}", [laser.placed(line, piece["turned"], piece["x"], piece["y"])])
                  for n, piece in enumerate(sheet["pieces"], 1) for k, line in enumerate(piece["row"]["marks"], 1)]
        sheet["file"] = laser.write(sheet["size"], [*scores, *laser.lines(sheet)])
        found = laser.proved(sheet["file"], sheet)
        lines = [run for kind, _, runs in found["marks"] if kind == "score" for run in runs]
        if len(lines) != len(scores) or any(math.dist(p, q) > 0.05 for run, (_, _, [want]) in zip(lines, scores) for p, q in zip(run, want)):
            raise laser._wrong("the fold lines aren’t where they are drawn")
    out["joined"] = False
    return out


def on_cutter(plan):
    """The mats for a cutting machine. It can't cut a stitch hole, which is a point for its blade: those are punched
    through the paper pattern."""
    rows = []
    for row in plan["rows"]:
        big = [r for r, kind in zip(row["rounds"], row["kinds"]) if kind != "stitch"]
        rows.append({
            **{k: row[k] for k in ("letter", "name", "material", "size", "thick", "pieces")}, "scores": [],
            "bodies": [{"outline": row["outline"], "holes": [*row["openings"], *(outlines.ring(r[:3]) for r in big)]}],
        })
    out = cutter.plan(rows, plan["have"])
    for sheet in out["sheets"]:
        sheet["file"] = cutter.write(sheet["size"], cutter.lines(sheet), sheet["color"])
        cutter.proved(sheet["file"], sheet)
    return out


def for_die(row, unit):
    """One piece as a die maker wants it: closed lines at 1:1, once each, nothing else. Stitch holes stay out, because
    a blade can't be bent that small; hardware holes are circles for the maker's own punches."""
    big = [r[:3] for r, kind in zip(row["rounds"], row["kinds"]) if kind != "stitch"]
    data = dxf.write([row["outline"], *row["openings"]], big, unit)
    try:
        found = dxf.read(data)
        outer, inner = dxf.checked(found)
    except (dxf.Wrong, KeyError, ValueError) as why:
        raise laser._wrong(f"it came out wrong, {why}") from None
    if len(inner) != len(row["openings"]) + len(big) or not laser._same(*(laser._solid([outlines.corners(loop, 0.002)], "NonZero") for loop in (outer, row["outline"])), laser.AGREE):
        raise laser._wrong(f"{row['name']} doesn’t come out the way it is drawn")
    return data


# ---- the plan ----


def made(stats, findings, glb, have):
    """Everything about the leather of a build, or Refused with what is in the way."""
    kept = stats.get("_leather") or {}
    rows = [dict(row) for row in kept.get("rows") or []]
    if not rows:
        raise Refused("Nothing in this design is leather.")
    if wrong := [f["plain"] for f in findings if f.get("rule") in STOPS and f.get("severity") == "FAIL"]:
        raise Refused("\n".join(dict.fromkeys(wrong)))
    key = hashlib.sha256(json.dumps([kept, have], sort_keys=True).encode()).hexdigest()
    with _lock:
        if key in _made:
            return _made[key]
    unit = sheets.unit_of(have, [row["material"] for row in rows])
    for row in rows:
        row["lengthwise"] = max(row["size"]) >= 3 * min(row["size"])
    out = {"unit": unit, "rows": rows, "have": have, "sewn": kept.get("sewn") or {}, "fixings": kept.get("fixings") or [], "machines": {}}
    if laser.machine_of(have):
        out["machines"]["laser"] = _tried(on_laser, out)
    if cutter.machine_of(have):
        out["machines"]["cutter"] = _tried(on_cutter, out)
    out["laid"] = _laid(rows)
    with _lock:
        _made[key] = out
        for old in list(_made)[:-8]:
            del _made[old]
    return out


STOPS = ("leather_edge", "leather_holes", "leather_hardware", "leather_plain", "leather_forming")


def _tried(way, plan):
    try:
        return {"plan": way(plan)}
    except Refused as why:
        return {"refused": str(why).split("\n")}


def _laid(rows):
    """Where each piece lies on the picture, [(row, degrees, x, y)] with y up: rows of them, long ones along the page
    and first."""
    around = []
    for row in rows:
        turn = 90 if row["size"][1] > 1.6 * row["size"][0] else 0
        around += [(row, turn, *(row["size"][::-1] if turn else row["size"]))] * len(row["pieces"])
    around.sort(key=lambda one: -one[2])
    wide = max(max(w for *_, w, _ in around), math.sqrt(sum(w * h for *_, w, h in around) * 1.9))
    gap = max(6.0, wide * 0.03)
    spots, x, y, tall, across = [], 0.0, 0.0, 0.0, 0.0
    for row, turn, w, h in around:
        if x and x + w > wide + 0.1:
            x, y, tall = 0.0, y + tall + gap, 0.0
        spots.append((row, turn, x, y, w, h))
        x, tall, across = x + w + gap, max(tall, h), max(across, x + w)
    high = y + tall
    return {"size": [across, high], "pieces": [(row, turn, x + (w if turn else 0.0), high - y - h) for row, turn, x, y, w, h in spots]}


def _between(p, q, many=60):
    return [[p[k] + (q[k] - p[k]) * n / many for k in (0, 1)] for n in range(many + 1)]


def shown(plan):
    """What Make shows."""
    unit, laid = plan["unit"], plan["laid"]
    tall = laid["size"][1]
    pieces = []
    for row, turn, x, y in laid["pieces"]:
        lie = lambda loop: laser.placed(loop, turn, x, y)  # noqa: B023, E731
        lines = lambda some: "".join("M" + "L".join(f"{u:.2f} {tall - v:.2f}" for u, v in lie(line)) for line in some)  # noqa: B023, E731
        outline, openings = lie(row["outline"]), [lie(loop) for loop in row["openings"]]
        cu, cv, room = laser._clear(outline, [*openings, *(lie(outlines.ring(r[:3])) for r in row["rounds"][:60])])
        # A name isn't written across a fold.
        room = min([room, *(math.dist((cu, cv), spot) for line in folds_of(row) for spot in _between(*lie(line)))])
        x0, y0, x1, y1 = laser._box(outline)
        spots = lie([r[:2] for r in row["rounds"]])
        pieces.append({
            "letter": row["letter"], "path": laser._svg([outline, *openings], tall), "folds": lines(folds_of(row)),
            "skives": "".join(f"{lines([s['box']])}Z" for s in row["skives"]),
            "holes": [[round(u, 2), round(tall - v, 2), round(r[2], 2)] for (u, v), r in zip(spots, row["rounds"])],
            "box": [round(x0, 2), round(tall - y1, 2), round(x1 - x0, 2), round(y1 - y0, 2)], "label": [round(cu, 2), round(tall - cv, 2), round(room, 2)],
        })
    # Ounces are what leather is sold by where people measure in inches, and nobody says 0.079 in.
    thick = lambda row: f"{leather_known.ounces(row['thick'])} ({row['thick']:g} mm)" if unit == "in" else f"{row['thick']:g} mm"  # noqa: E731
    machines = {}
    for way, found in plan["machines"].items():
        if "refused" in found:
            machines[way] = found
        else:
            at = found["plan"]["laser" if way == "laser" else "machine"]
            machines[way] = {"name": at["name"], "sheets": len(found["plan"]["sheets"])}
    return {
        "unit": unit, "size": [round(v, 2) for v in laid["size"]], "laid": pieces, "machines": machines,
        "pieces": [{
            "letter": row["letter"], "name": row["name"], "count": len(row["pieces"]), "size": " × ".join(sheets.exact(v, unit) for v in sorted(row["size"], reverse=True)),
            "about": " × ".join(sheets.about(v, unit) for v in sorted(row["size"], reverse=True)), "material": f"{row['material']}, {thick(row)}",
            "holes": len(row["rounds"]) + len(row["after"]), "after": bool(row["after"]),
        } for row in plan["rows"]],
    }


def file(plan, way, title, *, sheet=1, size="letter"):
    """(name, data, media type) of one file."""
    clean = lambda name: name.replace("/", "-").replace('"', "")  # noqa: E731
    if way == "paper":
        return clean(f"{title}, paper pattern.pdf"), paper(plan, title, size)[0], "application/pdf"
    if way == "die":
        drawn = [(row, for_die(row, plan["unit"])) for row in plan["rows"]]
        if len(drawn) == 1:
            return clean(f"{title}, for a die maker, {plan['unit']}.dxf"), drawn[0][1], "image/vnd.dxf"
        held = io.BytesIO()
        with zipfile.ZipFile(held, "w", zipfile.ZIP_DEFLATED) as pack:
            for row, data in drawn:
                pack.writestr(clean(f"{row['letter']}, {row['name']}, {plan['unit']}.dxf"), data)
        return clean(f"{title}, for a die maker.zip"), held.getvalue(), "application/zip"
    found = plan["machines"].get(way)
    if not found or "refused" in found:
        raise Refused("\n".join(found["refused"]) if found else "That machine isn’t on your list any more.")
    tool = {"laser": laser, "cutter": cutter}[way]
    one = next((one for one in found["plan"]["sheets"] if one["number"] == sheet), None)
    if one is None:
        raise Refused("The design changed, and that sheet is no longer in it.")
    return tool.filename(found["plan"], one, title), one["file"], "image/svg+xml"
