"""Leather as somebody cuts it: a paper pattern at real size, a file for a laser, one for a cutting machine, and a clean
outline for a die maker, with what to buy.

Plain Python, for the serve. A build says what each piece is (`hides.read`), looking at its grain side. A paper pattern
always works. The others come from the same rows, through the code that makes such files for wood and vinyl, which opens
every finished file again and holds it against the design.
"""

import hashlib
import json
import math
import threading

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
    said = [f"Cut {many}" if many > 1 else "Cut 1", f"{row['material']}, {sheets.exact(row['thick'], unit)} {unit} ({leather_known.ounces(row['thick'])})", "smooth side up"]
    if row["folds"]:
        said.append("dashed: fold")
    if row["skives"]:
        said.append(f"dotted: thin to {sheets.exact(min(s['to'] for s in row['skives']), unit)} {unit} from the back")
    if row["lengthwise"]:
        said.append("arrow: along the hide")
    if row["forms"]:
        said.append("trim after forming")
    holes = [outlines.ring(r) for r in row["rounds"]]
    return true_size.pdf(row, row["outline"], [*row["openings"], *holes], title, ", ".join(said) + ".", paper, marks=marks)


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
    """Where each piece lies on the picture: rows of them, the longest first, as wide as the widest piece needs."""
    around = [(row, *row["size"]) for row in rows for _ in row["pieces"]]
    area = sum(w * h for _, w, h in around)
    wide = max(max(w for _, w, _ in around), math.sqrt(area * 1.9))
    out, x, y, tall, across = [], 0.0, 0.0, 0.0, 0.0
    gap = max(6.0, wide * 0.03)
    for row, w, h in around:
        if x and x + w > wide + 0.1:
            x, y, tall = 0.0, y + tall + gap, 0.0
        out.append((row, x, y))
        x, tall, across = x + w + gap, max(tall, h), max(across, x + w)
    return {"size": [across, y + tall], "pieces": out}


def shown(plan):
    """What Make shows."""
    unit, laid = plan["unit"], plan["laid"]
    tall = laid["size"][1]
    lie = lambda loop, x, y: laser.placed(loop, 0, x, y)  # noqa: E731
    pieces = []
    for row, x, y in laid["pieces"]:
        y = tall - y - row["size"][1]
        holes = [lie(loop, x, y) for loop in row["openings"]]
        cu, cv, room = laser._clear(lie(row["outline"], x, y), [*holes, *(lie(outlines.ring(r[:3]), x, y) for r in row["rounds"][:60])])
        lines = lambda some: "".join("M" + "L".join(f"{p[0] + x:.2f} {tall - p[1] - y:.2f}" for p in line) for line in some)  # noqa: B023, E731
        pieces.append({
            "letter": row["letter"], "path": laser._svg([lie(row["outline"], x, y), *holes], tall), "folds": lines(folds_of(row)),
            "skives": "".join("M" + "L".join(f"{p[0] + x:.2f} {tall - p[1] - y:.2f}" for p in s["box"]) + "Z" for s in row["skives"]),
            "holes": [[round(r[0] + x, 2), round(tall - r[1] - y, 2), round(r[2], 3)] for r in row["rounds"]],
            "box": [round(x, 2), round(tall - y - row["size"][1], 2), *(round(v, 2) for v in row["size"])], "label": [round(cu, 2), round(tall - cv, 2), round(room, 2)],
        })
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
            "letter": row["letter"], "name": row["name"], "count": len(row["pieces"]), "size": " × ".join(sheets.exact(v, unit) for v in row["size"]),
            "about": " × ".join(sheets.about(v, unit) for v in row["size"]), "material": row["material"], "thick": f"{sheets.exact(row['thick'], unit)} {unit}",
            "holes": len(row["rounds"]) + len(row["after"]), "after": bool(row["after"]),
        } for row in plan["rows"]],
    }


def file(plan, way, title, *, sheet=1, letter=None, size="letter"):
    """(name, data, media type) of one file."""
    clean = lambda name: name.replace("/", "-").replace('"', "")  # noqa: E731
    if way == "paper":
        return clean(f"{title}, paper pattern.pdf"), paper(plan, title, size)[0], "application/pdf"
    if way == "die":
        if letter is None:
            import io
            import zipfile

            held = io.BytesIO()
            with zipfile.ZipFile(held, "w", zipfile.ZIP_DEFLATED) as pack:
                for row in plan["rows"]:
                    pack.writestr(clean(f"{row['letter']}, {row['name']}, {plan['unit']}.dxf"), for_die(row, plan["unit"]))
            if len(plan["rows"]) > 1:
                return clean(f"{title}, for a die maker.zip"), held.getvalue(), "application/zip"
            letter = plan["rows"][0]["letter"]
        row = next((row for row in plan["rows"] if row["letter"] == letter), None)
        if row is None:
            raise Refused("The design changed, and that piece is no longer in it.")
        return clean(f"{title}, {row['name']}, for a die maker, {plan['unit']}.dxf"), for_die(row, plan["unit"]), "image/vnd.dxf"
    found = plan["machines"].get(way)
    if not found or "refused" in found:
        raise Refused("\n".join(found["refused"]) if found else "That machine isn’t on your list any more.")
    tool = {"laser": laser, "cutter": cutter}[way]
    one = next((one for one in found["plan"]["sheets"] if one["number"] == sheet), None)
    if one is None:
        raise Refused("The design changed, and that sheet is no longer in it.")
    return tool.filename(found["plan"], one, title), one["file"], "image/svg+xml"
