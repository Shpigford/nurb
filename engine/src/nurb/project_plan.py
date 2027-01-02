"""The plan of a design for a page on a screen: what it takes, the cuts, the prints, every step and the wires, as words
and numbers, and the pictures beside them. It says what the PDFs say, from the same build and through the same code.

`plan` returns (what `plan.json` says, {the name of a picture: its PNG}). Each picture is clear where nothing is drawn,
so it lies on a light page and on a dark one. One with wires on it comes a second time for a dark page, as
"<name>-dark". They are drawn three times as fine as a phone shows them, in 256 colors at most.
"""

import concurrent.futures
import functools
import os
import re

import numpy as np

from . import cnc, cutlist, cutter, drawers, instructions, laser, ordered, progress, project_pages, published_plan, raster, sheets, wiring_picture, wiring_steps, wiring_words
from .canvas import Canvas, box

ROOM = 360, 252  # what a step's picture gets on a phone, in points
TALL = 360, 300  # one of the wiring, with a map and two close-ups
SHARP = 3
LONG = 12  # steps, from which on a plan has chapters
PAINT = {"ink": "#121821", "wood": "#e6cda5", "piece": "#d9b27c", "line": "#7a5a2c"}


def plan(design):
    jobs = {}  # {the name of a picture: what draws it}

    def draw(name, make, both=False):
        """`make` takes whether it is for a dark page. Only what has two looks is asked twice."""
        for dark in (False, True)[: 1 + both]:
            jobs[name + "-dark" * dark] = functools.partial(make, dark)
        return name

    shop = {group["title"]: group["rows"] for group in project_pages.shopping(design)}
    said = _full(
        nurb=1, need=[_full(name=row["name"], kind=KINDS.get(row["name"]), why=row["note"]) for row in shop.get("Tools", ())],
        home=[row["name"] for row in shop.get("Have at home", ())],
        # A count of 0 is "some".
        buy=[_full(name=row["name"], count=row["count"], note=row["note"] or re.sub(r"^https://(www\.)?", "", row["link"] or "").rstrip("/")) for title in ("Material", "Buy") for row in shop.get(title, ())],
        cuts=_cuts(design, draw), order=_order(design, shop.get("Have these made", ()), draw), prints=_prints(design, draw), steps=_steps(design, draw, [row["name"] for rows in shop.values() for row in rows]), wiring=_wiring(design, draw),
    )
    if chapters := _chapters(said.get("steps", ())):
        said["chapters"] = chapters
    pictures = _drawn(jobs)
    said["pictures"] = {name: _full(size=size, dark=f"{name}-dark" in pictures) for name, (_, size) in pictures.items() if not name.endswith("-dark")}
    return said, {name: data for name, (data, _) in pictures.items()}


def _chapters(steps):
    """Where each begins, for a long plan. What comes before the wires, like magnets that go in first, is one too: the first
    chapter of a plan starts at its first step."""
    starts = [{"title": step.pop("chapter"), "from": n} for n, step in enumerate(steps, 1) if "chapter" in step]
    if len(starts) < 2 or len(steps) < LONG:
        return []
    return starts if starts[0]["from"] == 1 else [{"title": "First", "from": 1}, *starts]


def _full(**said):
    """Without what is empty. A count of 0 says something."""
    return {key: value for key, value in said.items() if value or value == 0 and value is not False}


def _drawn(makes):
    """{name: (its PNG, its size in points)}, a few at a time as `instructions.drawn` does it, and says how far it is."""
    def one(name):
        pixels = makes[name]()
        return name, (png(pixels), [round(pixels.shape[1] / SHARP), round(pixels.shape[0] / SHARP)])

    out = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=min(4, os.cpu_count() or 1)) as pool:
        for done in concurrent.futures.as_completed([pool.submit(one, name) for name in makes]):
            name, picture = done.result()
            out[name] = picture
            progress.say("picturing", None, len(out), len(makes))
    return {name: out[name] for name in makes}


def png(pixels):
    """Flat colors take a quarter of the room with a palette, and nobody sees the difference."""
    from PIL import Image

    few = Image.fromarray(np.ascontiguousarray(pixels)).quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    return raster.encode_png(np.asarray(few.convert("RGB" if pixels.shape[2] == 3 else "RGBA")))


def seen(shot, view, dark, room=ROOM, tall=TALL, page=None):
    """A picture of the steps, without the words and the pool of shade that belong to paper. `page` is the color it will lie
    on, for one that isn't for every page."""
    size = [n * SHARP for n in room]
    if isinstance(shot, wiring_steps.Drawn):
        return wiring_picture.picture(shot.table.map, shot.n, *tall, dark, words=False).pixels(SHARP)
    if hasattr(shot, "pixels"):
        return shot.pixels(*tall, dark, scale=SHARP)
    if hasattr(shot, "drawn"):
        return shot.drawn(*size, dark)
    return drawers.call("pointed_out", *shot, view, *size, dark=dark, clear=True) if isinstance(shot, tuple) else drawers.call("frame", shot, view, *size, shadow=None, page=page)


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
            "sheets": [_full(picture=draw(f"sheet-{s['number']}", functools.partial(_board, s)), material=s["material"], size=cutlist.stock_words(made, s)["sheet_said"], left=s["left"] and s["left"]["size"], notes=s["notes"]) for s in shown["sheets"]],
            "rows": [_full(letter=p["letter"], name=p["name"], count=p["count"], size=p["size"], drawing=p["drawing"]) for p in shown["panels"]],
        })
    for tool, key in ((cnc, "bit"), (laser, "beam"), (cutter, "blade")):
        if not (made := design.plans[key]):
            continue
        shown, name = tool.shown(made), NAMES[tool]
        out.append({
            "tool": name, "unit": made["unit"],
            "sheets": [_full(picture=draw(f"{name}-{s['number']}", functools.partial(_flat, s)), material=s["material"], size=s["selected"], mirrored=s.get("mirrored"), notes=s["notes"]) for s in shown["sheets"]],
            "rows": [{"letter": p["letter"], "name": p["name"], "count": p["count"], "size": f"{p['about']} {made['unit']}"} for p in shown["pieces"]],
        })
    return out


def _board(sheet, dark):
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
    return c.pixels(SHARP)


def _flat(sheet, dark):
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
    return c.pixels(SHARP)


def _path(text):
    """The outlines `shown` gives a page, "M1 2L3 4Z", as the canvas takes them."""
    out = []
    for what, at in re.findall(r"([MLZ])([^MLZ]*)", text):
        out.append((what.lower().replace("z", "h"), tuple(map(float, at.split()))))
    return out


# ---- what is ordered and printed ----


def _order(design, rows, draw):
    made = {r["name"]: r for r in design.order[1]} if design.order else {}
    return [{"name": r["name"], "count": r["count"], "say": r["note"], "picture": draw(f"order-{n}", functools.partial(seen, ordered.laid([made[r["name"]]], design.together.glb), instructions.CORNERS[0]))} for n, r in enumerate(rows, 1)]


def _prints(design, draw):
    from .project_files import on_the_bed

    if not (made := design.prints()) or not made["pieces"]:
        return None
    return {"bed": [round(v) for v in made["bed"]], "rows": [
        {"name": name, "count": solid["count"], "say": say, "picture": draw(f"print-{n}", functools.partial(seen, solid["glb"], instructions.CORNERS[0]))}
        for n, (name, solid, say) in enumerate(on_the_bed(design), 1)
    ]}


# ---- the steps and the wires ----


def _steps(design, draw, names):
    # The steps write "#8 x 2 in" and the lists "#8 × 2 in". On one page a thing has one name.
    listed, out = {instructions.plain(name): name for name in names}, []
    for step in design.steps():
        if not (step["heading"].isdigit() or step["heading"] == "Done"):
            continue
        title, rest = (re.split(r"(?<=[.!?]) (?=[A-Z])", step["text"], maxsplit=1) + [""])[:2]
        title, rest = _headed(title.rstrip("."), rest)
        say = " ".join(filter(None, [step.get("wrong"), rest, step.get("more"), step.get("on_paper")]))
        shot, view, _ = step["pictures"][0]
        if isinstance(shot, wiring_steps.Drawn):  # what stands under its close-ups goes with the words, where a phone can wrap it
            say = once(say, wiring_words.captions(shot.table.map, shot.n)[0])
        elif isinstance(shot, wiring_steps.Goes):
            say = f"{say} {shot.under}"
        name = draw(f"step-{len(out) + 1}", functools.partial(seen, shot, view), both=hasattr(shot, "pixels") or hasattr(shot, "drawn"))
        out.append(_full(
            title=title, say=say, picture=name, takes=[{"count": count, "name": listed.get(what, what)} for _, count, what in step["hardware"]],
            use=step.get("use"), careful=step.get("careful"), notes=step.get("notes"), chapter=step.get("chapter"),
        ))
    return out


def _headed(title, rest):
    """A step with many pieces can have a first sentence that is too long for a heading. It ends early there and stands whole
    below, because a plan with one text over its limit would go out without any of its steps."""
    if len(title) <= published_plan.NAMED:
        return title, rest
    return title[: published_plan.NAMED - 1].rsplit(" ", 1)[0].rstrip(",") + "…", f"{title}. {rest}".strip()


def once(say, under):
    """What a wire's step says together with the words under its close-up, "GP4, between GP3 and GP5". After "Push it onto
    the pin next to GP4." those would name the same place twice."""
    if ", " not in under:
        return say
    name, at = under.split(", ", 1)
    said, found = re.subn(r"Push it onto the [^.]*\bpin\b[^.]*\.", lambda _: f"Push it onto the {name} pin, {at}.", say, count=1)
    return said if found else f"{say} {under}.".strip()


def _wiring(design, draw):
    if not design.plans["wires"]:
        return None
    table = wiring_steps.of(design.plans["wires"]).map
    whole = lambda dark: wiring_picture.whole(table, ROOM[0], 1.8 * ROOM[0], dark)  # noqa: E731
    out = {"picture": draw("wiring", lambda dark: _trimmed(whole(dark)[0]), both=True)}
    if whole(False)[1]:
        out["closer"] = draw("wiring-closer", lambda dark: _trimmed(whole(dark)[1](ROOM[0], 1.4 * ROOM[0])), both=True)
    return {**out, "rows": [_full(text=row["text"], where=row["where"], color=row["colors"] and row["colors"][0][1]) for row in project_pages.wiring(design)]}


def _trimmed(canvas):
    """Its pixels without the empty room below."""
    pixels = canvas.pixels(SHARP)
    rows = np.flatnonzero(pixels[..., 3].any(axis=1))
    return pixels[: rows[-1] + 1]
