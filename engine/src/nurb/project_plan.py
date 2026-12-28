"""The plan of a design for a page on a screen: what it takes, the cuts, the prints, every step and the wires, as words
and numbers, and the pictures beside them. It says what the PDFs say, from the same build and through the same code.

`plan` returns (what `plan.json` says, {the name of a picture: its PNG}). Each picture is clear where nothing is drawn,
so it lies on a light page and on a dark one. One with wires on it comes a second time for a dark page, as
"<name>-dark". They are drawn three times as fine as a phone shows them, in 256 colors at most.
"""

import io
import re

import numpy as np

from . import cnc, cutlist, cutter, instructions, laser, ordered, project_pages, raster, sheets, wiring_picture, wiring_steps, wiring_words
from .canvas import Canvas, box

ROOM = 360, 252  # what a step's picture gets on a phone, in points
TALL = 360, 300  # one of the wiring, with a map and two close-ups
SHARP = 3
PAINT = {"ink": "#121821", "wood": "#e6cda5", "piece": "#d9b27c", "line": "#7a5a2c"}


def plan(design):
    pictures = {}
    draw = lambda name, one, dark=None: _keep(pictures, name, one, dark)  # noqa: E731
    shop = {group["title"]: group["rows"] for group in project_pages.shopping(design)}
    said = _full(
        nurb=1, need=[_full(name=row["name"], kind=KINDS.get(row["name"]), why=row["note"]) for row in shop.get("Tools", ())],
        home=[row["name"] for row in shop.get("Have at home", ())],
        # A count of 0 is "some".
        buy=[_full(name=row["name"], count=row["count"], note=row["note"] or re.sub(r"^https://(www\.)?", "", row["link"] or "").rstrip("/")) for title in ("Material", "Buy") for row in shop.get(title, ())],
        cuts=_cuts(design, draw), order=_order(design, shop.get("Have these made", ()), draw), prints=_prints(design, draw), steps=_steps(design, draw), wiring=_wiring(design, draw),
    )
    said["pictures"] = {name: _full(size=size, dark=f"{name}-dark" in pictures) for name, (_, size) in pictures.items() if not name.endswith("-dark")}
    return said, {name: data for name, (data, _) in pictures.items()}


def _full(**said):
    """Without what is empty. A count of 0 says something."""
    return {key: value for key, value in said.items() if value or value == 0 and value is not False}


def _keep(pictures, name, pixels, dark=None):
    pictures[name] = _png(pixels), [round(pixels.shape[1] / SHARP), round(pixels.shape[0] / SHARP)]
    if dark is not None:
        pictures[f"{name}-dark"] = _png(dark), None
    return name


def _png(pixels):
    """Flat colors take a quarter of the room with a palette, and nobody sees the difference."""
    from PIL import Image

    out = io.BytesIO()
    Image.fromarray(np.ascontiguousarray(pixels)).quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(out, "PNG", optimize=True)
    return out.getvalue()


def _shape(shot, view):
    """A shape from the steps, without the pool of shade under it, which is another color on each page."""
    size = [n * SHARP for n in ROOM]
    return raster.pointed_out(*shot, view, *size, clear=True) if isinstance(shot, tuple) else raster.frame(shot, view, *size, shadow=None)


# What a page can have a drawing of. Any other tool is named beside them.
KINDS = {"Saw": "saw", "Drill": "drill", "3D printer": "printer", "Laser cutter": "laser", "CNC router": "cnc", "Cutting machine": "cutter", "Computer with a USB port": "computer"}


# ---- what is cut ----

NAMES = {cnc: "cnc", laser: "laser", cutter: "cutter"}


def _cuts(design, draw):
    cap = lambda text: text[:1].upper() + text[1:]  # noqa: E731
    out = []
    if made := design.plans["cut"]:
        shown, unit = cutlist.shown(made), made["unit"]
        blade = made["blade_said"] or f"{sheets.measured(made['blade'], unit)} {unit}"
        out.append({
            "tool": "saw", "unit": unit,
            "say": " ".join([f"{cap(s['material'])} here is {sheets.measured(s['thick'], unit)} {unit} thick." for s in made["stocks"]] + [f"The blade takes {blade}.", "Measure yours first."]),
            "sheets": [_full(picture=draw(f"sheet-{s['number']}", _board(s).pixels(SHARP)), material=s["material"], size=cutlist.stock_words(made, s)["sheet_said"], left=s["left"] and s["left"]["size"], notes=s["notes"]) for s in shown["sheets"]],
            "rows": [_full(letter=p["letter"], name=p["name"], count=p["count"], size=p["size"], drawing=p["drawing"]) for p in shown["panels"]],
        })
    for tool, key in ((cnc, "bit"), (laser, "beam"), (cutter, "blade")):
        if not (made := design.plans[key]):
            continue
        shown, name = tool.shown(made), NAMES[tool]
        out.append({
            "tool": name, "unit": made["unit"],
            "sheets": [_full(picture=draw(f"{name}-{s['number']}", _flat(s).pixels(SHARP)), material=s["material"], size=s["selected"], mirrored=s.get("mirrored"), notes=s["notes"]) for s in shown["sheets"]],
            "rows": [{"letter": p["letter"], "name": p["name"], "count": p["count"], "size": f"{p['about']} {made['unit']}"} for p in shown["pieces"]],
        })
    return out


def _board(sheet):
    """A sheet with its panels, a letter on each: the list beside it has the sizes."""
    long, across = sheet["size"]
    k = ROOM[0] / long
    c = Canvas(ROOM[0], across * k)
    c.fill(box(0, 0, ROOM[0], across * k, 3), PAINT["wood"])
    for p in sheet["pieces"]:
        x, y, w, h = (p[key] * k for key in ("u", "v", "along", "across"))
        c.fill(box(x, y, w, h), PAINT["piece"])
        c.line(box(x, y, w, h), PAINT["line"], 0.7)
        size = min(13.0, h * 0.72, w * 0.8)
        c.text(x + w / 2, y + h / 2 + size * 0.36, p["letter"], size, PAINT["ink"])
    return c


def _flat(sheet):
    """What lies on a sheet or a mat, as its tool cuts it, in the color of the material or in wood's."""
    x0, y0 = min(p["box"][0] for p in sheet["pieces"]), min(p["box"][1] for p in sheet["pieces"])
    x1, y1 = max(p["box"][0] + p["box"][2] for p in sheet["pieces"]), max(p["box"][1] + p["box"][3] for p in sheet["pieces"])
    k = min((ROOM[0] - 4) / (x1 - x0), 1.4 * ROOM[0] / (y1 - y0))
    c = Canvas((x1 - x0) * k + 4, (y1 - y0) * k + 4)
    with c.moved(k, 0, 0, k, 2 - x0 * k, 2 - y0 * k):
        for p in sheet["pieces"]:
            c.fill(_path(p["path"]), sheet.get("color") or PAINT["piece"], holes=True)
            for deep in ("engraved", "pocket"):
                if p.get(deep):
                    c.fill(_path(p[deep]), PAINT["line"], 0.55, holes=True)
            c.line(_path(p["path"]), PAINT["line"], 0.6 / k)
            if p.get("folds"):
                c.line(_path(p["folds"]), PAINT["ink"], 0.8 / k, dash=(3 / k, 2 / k))
    return c


def _path(text):
    """The outlines `shown` gives a page, "M1 2L3 4Z", as the canvas takes them."""
    out = []
    for what, at in re.findall(r"([MLZ])([^MLZ]*)", text):
        out.append((what.lower().replace("z", "h"), tuple(map(float, at.split()))))
    return out


# ---- what is ordered and printed ----


def _order(design, rows, draw):
    made = {r["name"]: r for r in design.order[1]} if design.order else {}
    flat = lambda name: _shape(ordered.laid([made[name]], design.together.glb), instructions.CORNERS[0])  # noqa: E731
    return [{"name": r["name"], "count": r["count"], "say": r["note"], "picture": draw(f"order-{n}", flat(r["name"]))} for n, r in enumerate(rows, 1)]


def _prints(design, draw):
    from .project_files import on_the_bed

    if not (made := design.prints()) or not made["pieces"]:
        return None
    return {"bed": [round(v) for v in made["bed"]], "rows": [
        {"name": name, "count": solid["count"], "say": say, "picture": draw(f"print-{n}", _shape(solid["glb"], instructions.CORNERS[0]))}
        for n, (name, solid, say) in enumerate(on_the_bed(design), 1)
    ]}


# ---- the steps and the wires ----


def _steps(design, draw):
    out = []
    for step in design.steps():
        if not (step["heading"].isdigit() or step["heading"] == "Done"):
            continue
        title, rest = (re.split(r"(?<=[.!?]) (?=[A-Z])", step["text"], maxsplit=1) + [""])[:2]
        say = " ".join(filter(None, [rest, step.get("more"), step.get("on_paper"), *(f"{note['title']} {note['text']}" for note in step.get("notes", ()))]))
        shot, view, _ = step["pictures"][0]
        name = f"step-{len(out) + 1}"
        if isinstance(shot, wiring_steps.Drawn):  # what stands under its close-ups goes with the words, where a phone can wrap it
            table, n = shot.table.map, shot.n
            draw(name, *(wiring_picture.picture(table, n, *TALL, dark, words=False).pixels(SHARP) for dark in (False, True)))
            say = " ".join([say, *(f"{words}." for words in wiring_words.captions(table, n)[:1] if ", " in words)])
        elif hasattr(shot, "pixels"):
            draw(name, *(shot.pixels(*TALL, dark, scale=SHARP) for dark in (False, True)))
        elif hasattr(shot, "drawn"):
            draw(name, *(shot.drawn(*(n * SHARP for n in ROOM), dark) for dark in (False, True)))
        else:
            draw(name, _shape(shot, view))
        out.append(_full(
            title=title.rstrip("."), say=say, picture=name, takes=[{"count": count, "name": what} for _, count, what in step["hardware"]],
            use=step.get("use"), careful=step.get("careful"),
        ))
    return out


def _wiring(design, draw):
    if not design.plans["wires"]:
        return None
    table = wiring_steps.of(design.plans["wires"]).map
    canvases = [wiring_picture.whole(table, ROOM[0], 1.8 * ROOM[0], dark) for dark in (False, True)]
    out = {"picture": draw("wiring", *(_trimmed(canvas.pixels(SHARP)) for canvas, _ in canvases))}
    if canvases[0][1]:
        out["closer"] = draw("wiring-closer", *(_trimmed(alone(ROOM[0], 1.4 * ROOM[0]).pixels(SHARP)) for _, alone in canvases))
    return {**out, "rows": [_full(text=row["text"], where=row["where"], color=row["colors"] and row["colors"][0][1]) for row in project_pages.wiring(design)]}


def _trimmed(pixels):
    """Without the empty room below."""
    rows = np.flatnonzero(pixels[..., 3].any(axis=1))
    return pixels[: rows[-1] + 1]
