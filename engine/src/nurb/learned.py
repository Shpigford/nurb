"""Bought things nurb had never heard of, once an agent has looked one up: a board, a sensor, a motor or a screen.

`save_component` sends the record that component() takes. nurb checks it without an AI: each number that protects something
against the words quoted for that very pin, those words against the page, and all of it against what nurb's own book says of
the chip. Then it is kept on this computer for the person's next project, and an agent gets it back as the component() to
write into a design. So the design has everything itself, and one that is shared needs nothing from here.

This list is never nurb's own. It holds numbers, short names and links, it can't make a rule of nurb's softer, and it can't
say what gets loaded onto a board: `runs_like` is the name of a board in nurb's book, and only that book has files. Only
the serve reads it, and only save_component writes it, so nothing gets in with somebody else's project.
"""

import datetime
import json
import os
import re
import tempfile
import urllib.parse

import numpy as np

from . import board_book, circuit, electronics, owned, pages, part_face, quotes, raster, read_page
from .canvas import Canvas, poly, wide
from .platform_support import kept_json, patiently

TOOL = "save_component"
MOST = 200
SECONDS = 25  # for all pages together. What is still being opened then counts as not looked at
TAKES = 3.6  # volts: no chip in nurb's book survives more on a pin
GUARDS = {"need": ("volts", "low", "high", "takes", "peak"), "supply": ("volts", "gives", "watts"), "io": ("volts", "high", "gives"), "out": ("volts",), "switch": ("limit", "peak")}
DOES = ("supply", "need", "ground", "io", "out", "back", "switch", "pad", "select")
MAY = ("same", "one_of", "either", "own", "address", "motor", "always")
FROM = {  # {where a source is from: how a person reads it}
    "photo": "Read on your photo", "printed": "Printed on it", "told": "You said so", "maker": "From its maker’s page", "chip_maker": "From the chip maker’s page",
    "shop": "From a shop’s page", "other": "From a web page",
}
YOURS = "the PDF they sent"
SEEN = ("photo", "printed", "told")  # there is no page to open


class Refused(ValueError):
    """What an agent has to change, in words it can act on."""


# ---------------------------------------------------------------- one record


def checked(given):
    """(the record as it is kept, what nurb couldn't check) of what an agent sent. Raises Refused with everything there is to fix."""
    name = " ".join(given["name"].split())
    sources = [{**one, "says": " ".join(one["says"].split()), **({"quote": one["quote"].strip()} if one.get("quote") else {})} for one in given["sources"]]
    fix = [f"The source \"{one['says']}\" is from a page, so it needs its link." for one in sources if one["from"] not in SEEN and not one.get("link")]
    chip, book = chip_of(given.get("chip")), board_book.BOARDS.get(given.get("runs_like"))
    # Every chip in the book works with 3.3 V, so nobody has to look that up.
    given = {**given, "pins": {pin: {"volts": 3.3, **it} if chip and isinstance(it, dict) and it.get("does") == "io" else it for pin, it in (given.get("pins") or {}).items()}}
    try:
        kind = _component(name, given, sources).record
    except (ValueError, TypeError) as why:
        raise Refused(f"{why}. read_guide(topic=\"electronics\") has what each pin takes.") from None
    for one in sources:
        if lost := [p for p in one.get("about", ()) if p not in kind["pins"] and p != "io"]:
            fix.append(f"\"{one['says']}\" is about {circuit._and(lost)}, which is not among the pins.")
    unsure = " ".join(kind["unsure"])
    for pin, it in kind["pins"].items():
        fix += _unquoted(pin, it, sources, chip, unsure)
        if chip and it["does"] in ("io", "out") and max(it["volts"], it.get("high", 0)) > TAKES:
            fix.append(f"{pin}: nurb's book says that no pin of the {given['chip']} takes more than {TAKES} V. What a page says can't change that. Describe it with the chip's own 3.3 V.")
    if any("?" in piece.get("names", ()) for piece in kind.get("face", {}).get("pieces", ())) and not given.get("open"):
        fix.append('There is a "?" on the face, so ask for it in `open`: what it is, and why nobody can read it. A pin that doesn\'t matter has the name "" instead.')
    fix += _of_the_board(kind["pins"], given, chip, book)
    numbered = {}
    for pin, it in kind["pins"].items():
        if "no" in it and numbered.setdefault(it["no"], pin) != pin:
            fix.append(f"{pin} and {numbered[it['no']]} can't both be pin {it['no']}. Look at the drawing again, at that corner alone.")
    if fix:
        raise Refused("Not saved yet. Fix all of this and send it again:\n- " + "\n- ".join(fix))
    looked = _looked(sources)
    state = lambda one: looked.get(_row(one)) if one.get("quote") and one["from"] not in SEEN else "found"  # noqa: E731
    if wrong := [one for one in sources if state(one) == "missing"]:
        raise Refused("Not saved yet. These words are not on their page. Open it again with read_page, and copy them letter by letter, give the page when they stand in a drawing there, or leave the number out:\n- " + "\n- ".join(f"{one['link']}: \"{one['quote']}\"" for one in wrong))
    if wrong := [one for one in sources if state(one) == "unseen"]:
        raise Refused("Not saved yet. What you read in a drawing you read twice: read_page with its page, and then with area for the drawing alone. Hold each pin against what you wrote, in the other direction, from its number to its name:\n- " + "\n- ".join(f"{one['link']}, page {one['page']}: \"{one['quote']}\"" for one in wrong))
    _held_against_its_file(kind["pins"] if given["pins"] else {}, [one["link"] for one in sources if one.get("link")], unsure)
    closed = [n for n, one in enumerate(sources) if state(one) not in ("found", "drawn")]
    out = {key: given[key] for key in ("pins", "unsure", "face", "runs_like", "chip", *MAY) if given.get(key) not in (None, [], "")}
    out.update(name=name, sources=sources, called=_short(given.get("called", ()), 80), facts=given.get("facts", []), open=given.get("open", []), unread=closed)
    if "face" in out:
        out["face"] = kind["face"]
    return out, [sources[n]["link"] for n in closed]


def _row(one):
    return (one["link"], one["quote"], *([one["page"]] if "page" in one else []))


def _held_against_its_file(pins, links, unsure):
    """A pin read wrong can destroy a part, so its number is held against the table in the same file, and nobody gives up on a drawing unseen."""
    if (not pins or any("no" in it for it in pins.values())) and (shut := read_page.unseen(links)):
        raise Refused("Not saved yet. The pins are drawn there and you have not looked:\n- " + "\n- ".join(f"read_page(link=\"{link}\", page={page})" for link, page in shut))
    if wrong := [row for row in read_page.against(pins, links) if not re.search(rf"(?<![\w+-]){re.escape(row[0])}(?![\w+-])", unsure)]:
        raise Refused(
            "Not saved yet. The table in the same file says something else, so one of the two was read wrong. Look at both again, larger. When the file really disagrees with itself, take what the drawing says and name the pin in `unsure`:\n- "
            + "\n- ".join(f"{pin}: you have pin {no}, and the table on page {page} has {circuit._and([str(n) for n in numbers[:6]])}" for pin, no, numbers, page in wrong)
        )


def _short(words, most):
    return [" ".join(word.split())[:most] for word in words if word.strip()]


def _component(name, given, sources):
    """The same thing as component() makes. With no pin at all, for one nobody says anything about, a pretend one is only there to have the rest checked."""
    pins = {}
    for pin, it in given["pins"].items():
        if not isinstance(it, dict) or it.get("does") not in DOES:
            raise ValueError(f"{pin}: say what the pin does, one of {', '.join(DOES)}, like {{\"does\": \"ground\"}}")
        does, more = it["does"], {key: value for key, value in it.items() if key != "does"}
        try:
            pins[pin] = getattr(electronics, does)(**more)
        except TypeError as why:
            raise ValueError(f"{pin}: {str(why).replace('_pin', does)}") from None
    return electronics.component(
        name, pins or {"-": electronics.pad()}, sources=[_source(one) for one in sources],
        unsure=_short(given.get("unsure", ()), 160), face=given.get("face"), runs_like=given.get("runs_like"), **{key: given[key] for key in MAY if key in given},
    )


def _source(one):
    link, page = one.get("link"), [one["page"]] if "page" in one else []
    if link and link.startswith(pages.ATTACHED):  # a design that goes to somebody else has nothing of that name
        return one["says"], f"{YOURS}{f', page {page[0]}' if page else ''}"
    return (one["says"], *((link, one["quote"], *page) if one.get("quote") and link else (link or FROM[one["from"]].lower(),)))


def _unquoted(pin, it, sources, chip, unsure):
    """What is wrong with where the numbers of one pin come from. A quote proves that words stand on a page and not what they are about, so an agent says that."""
    said = set()
    for one in sources:
        if pin in one.get("about", ()) or it["does"] == "io" and "io" in one.get("about", ()):
            said |= quotes.numbers(one["says"] if one["from"] in SEEN else one.get("quote", "") if one.get("link") else "")
    if re.search(rf"(?<![\w+-]){re.escape(pin)}(?![\w+-])", unsure):
        return []
    lost = []
    for field in GUARDS.get(it["does"], ()):
        if field not in it or field in ("volts", "high") and it["does"] == "io" and chip:  # that stands in nurb's own book
            continue
        measures, size = quotes.FIELDS[field]
        number = measures, f"{it[field] * size:.6g}"
        if number not in said and quotes.show(number) not in lost and it[field]:
            lost.append(quotes.show(number))
    return [f"{pin}: nobody quotes {circuit._and(lost)} for it. Name {pin} in `about` of the source that says so, or say in `unsure` that nobody publishes it."] if lost else []


def chip_of(text):
    """The chip in nurb's book that these words name, or None: "ESP32-S3R8" is esp32s3."""
    plain = re.sub(r"[^a-z0-9]", "", (text or "").lower())
    return next((chip for chip in sorted(board_book.CHIPS, key=len, reverse=True) if chip in plain and not (chip == "esp32" and re.search(r"esp32[a-z]\d", plain))), None)


def _of_the_board(pins, given, chip, book):
    """A board a program goes on: it runs like one of nurb's book, with the same chip, and every name in code is one of that board's."""
    like, coded = given.get("runs_like"), {pin: it["code"] for pin, it in pins.items() if "code" in it}
    if not like:
        return [f"{circuit._and(coded)} {'has' if len(coded) == 1 else 'have'} a name in code, and only a board that runs_like one of nurb's has those. Leave `code` out."] if coded else []
    if book is None:
        near = board_book.find(like)
        return [f"runs_like is the id of a board in nurb's book, and {like!r} is none.{f' Did you mean {circuit._and(near)}?' if near else ''}"]
    if book["chip"] != chip:
        return [f"runs_like: the {book['name']} has another chip, {book['chip']}, and this one has {given.get('chip') or 'none you named'}. Its program would not run."]
    names, reads = board_book.names(like), board_book.measures(like)
    out = []
    for pin, code in coded.items():
        if code.removeprefix("board.") not in names:
            number = re.search(r"\d+$", code)
            same = [f"board.{its}" for its, (leg, *_) in book["pins"].items() if number and re.fullmatch(rf"\D*0*{int(number[0])}", leg)]
            out.append(f"{pin}: the {book['name']} has no pin that its language calls {code}.{f' The chip pin with that number is {circuit._and(same)} there.' if same else ''}")
    return out + [f"{pin}: by nurb's book {code} can't measure a voltage, so leave `analog` out." for pin, code in coded.items() if pins[pin].get("analog") and code.removeprefix("board.") in names and names[code.removeprefix("board.")] not in reads]


def _looked(sources):
    rows = [_row(one) for one in sources if one["from"] not in SEEN and one.get("quote")]
    return pages.look(rows, SECONDS) if rows else {}


# ---------------------------------------------------------------- what is kept


def _file():
    return owned._file().with_name("components.json")


def read(changing=False):
    """{id: record}. A damaged file is an empty list."""
    kept = kept_json(_file(), {}, changing)
    return {name: one for name, one in kept.items() if isinstance(one, dict) and {"name", "pins", "sources"} <= one.keys()} if isinstance(kept, dict) else {}


def keep(record):
    """Remember it for the person's next project, under one name for good. Returns that name."""
    kept, name = read(changing=True), id_of(record)
    kept.pop(name, None)
    kept[name] = {**record, "day": datetime.date.today().isoformat()}
    _write(dict(list(kept.items())[-MOST:]))
    return name


def drop(name):
    """It has another name now."""
    kept = read(changing=True)
    if kept.pop(id_of({"name": name}), None):
        _write(kept)


def forget(hardware):
    """The person took it out of their list in Settings, where it has this name."""
    kept = read(changing=True)
    if len(left := {key: one for key, one in kept.items() if one.get("hardware") != hardware}) < len(kept):
        _write(left)


def _write(kept):
    file = _file()
    file.parent.mkdir(parents=True, exist_ok=True)
    handle, scratch = tempfile.mkstemp(dir=file.parent, prefix=file.name, suffix=".tmp")  # only its owner can read it
    try:
        with os.fdopen(handle, "w", encoding="utf-8") as sink:
            json.dump(kept, sink, ensure_ascii=False, indent=1)
        patiently(lambda: os.replace(scratch, file))
    except BaseException:
        os.unlink(scratch)
        raise


def id_of(record):
    return re.sub(r"[^a-z0-9]+", "_", record["name"].lower()).strip("_")[:60] or "thing"


def find(words):
    """[id] of what was looked up for this person and can be meant by these words, the likeliest first."""
    kept = read()
    if words in kept:
        return [words]
    asked, rank = board_book.words(words), []
    for name, one in kept.items():
        has = board_book.words(" ".join([one["name"], name, one.get("chip", ""), *one.get("called", ())]))
        if (share := len(asked & has) / max(1, len(asked))) > 0.5:
            rank.append((-share, name))
    return [name for _, name in sorted(rank)[:5]]


def index():
    """The list for an agent, or nothing."""
    return "\n".join(f"- `{name}`: {one['name']}{f', which they call {circuit._and(one["called"])}' if one.get('called') else ''}" for name, one in read().items())


def page(name):
    """What an agent reads of one: read_guide(topic="electronics-parts/<id>")."""
    one = read()[name]
    host = lambda link: YOURS if link.startswith(pages.ATTACHED) else urllib.parse.urlsplit(link).hostname or link  # noqa: E731
    closed = [host(one["sources"][n]["link"]) for n in one.get("unread", ()) if n < len(one["sources"])]
    return "\n\n".join(filter(None, [
        f"## {one['name']}",
        f"Looked up for this person on {one.get('day', 'an earlier day')}. It is not one of nurb's own, so `known()` doesn't have it{": write this into `parts_used.py`, as it is" if one["pins"] else ""}. In `show_things_needed` it is `\"known\": \"{name}\"`, for its picture.",
        f"nurb couldn't open {circuit._and(list(dict.fromkeys(closed)))}, so nobody has checked what is quoted from there." if closed else "",
        f"```python\nfrom nurb.electronics import *\n\n{source(one)}\n```" if one["pins"] else NO_PINS,
        f"Its size, {one['face']['size'][0]:g} x {one['face']['size'][1]:g} mm, is a guess. Ask for it before you make a case." if _guessed(one) else "",
        "" if one.get("runs_like") or not one.get("chip") else "nurb can't put a program on it. It can be drawn, wired and put into a case, and another board runs the program.",
        "Something was wrong, or they told you more: `save_component` with the same name and only what changes.",
    ]))


NO_PINS = "Nobody says what its pins can take, so nothing is wired to it. It can be drawn and put into a case: made(Box(...), \"bought\", its name)."


def _guessed(one):
    return any(re.search(r"width|height|size|length", word) and "screen" not in word for word in one.get("face", {}).get("guessed", ()))


def source(one):
    """The component() for a design, from the record."""
    said = lambda it: f"{it['does']}({', '.join(f'{key}={_value(value)}' for key, value in it.items() if key != 'does')})"  # noqa: E731
    rows = [_source(row) for row in one["sources"]]
    called = re.sub(r"\W+", "_", part_face.short(one["name"]).upper()).strip("_")
    called = called if called[:1].isalpha() else f"THE_{called}"
    more = "".join(f"\n    {key}={_value(one[key])}," for key in ("runs_like", *MAY, "unsure", "face") if one.get(key))
    return (
        f"{called} = component({one['name']!r}, pins={{\n" + "".join(f"    {pin!r}: {said(it)},\n" for pin, it in one["pins"].items()) + "},"
        + "\n    sources=[\n" + "".join(f"        {row!r},\n" for row in rows) + f"    ],{more}\n)"
    )


def _value(value):
    return repr([tuple(one) if isinstance(one, list) else one for one in value] if isinstance(value, list) else value)


# ---------------------------------------------------------------- on the stage

PIXELS, WIDEST, TALLEST = 14.0, 520.0, 780.0  # px to a mm at most, and the room its drawing gets
NAMES = 1.5  # mm


def of(conn, part):
    """What the page shows of the thing looked up last for a part without a shape, or None when a list of what it takes came after it."""
    row = conn.execute(
        "SELECT id, payload FROM messages WHERE project_id = ? AND json_extract(payload, '$.for_part') = ? AND (json_extract(payload, '$.things') IS NOT NULL OR json_extract(payload, '$.learned') IS NOT NULL) ORDER BY sequence_number DESC LIMIT 1",
        (part["project_id"], part["id"]),
    ).fetchone()
    if row is None or not (one := json.loads(row["payload"]).get("learned")):
        return None
    width, height = _room(one)[4:]
    known = not one["open"]
    return {
        "title": "nurb knows this one now" if known else "What I found out", "rows": _rows(one, known),
        **({"under": f"Next time just say “{one['called'][0]}”, in any project."} if known and one.get("called") else {}),
        "open_title": "What I don’t know yet", "open": [{"what": it["what"], "value": "?", "note": it["why"]} for it in one["open"]],
        "picture": {"url": f"/api/looked-up/{row['id']}.png", "width": width, "height": height, "says": f"Drawing of the {one['name']}"},
    }


def _rows(one, known):
    """What was found, each with where it is from. Once nurb knows the thing, only what nobody could check says so."""
    def row(what, value, *sources):
        note = ""
        if sources:
            whose = FROM[one["sources"][sources[0]]["from"]]
            if "page" in one["sources"][sources[0]]:
                whose = f"Read off the drawing on page {one['sources'][sources[0]]['page']} of its datasheet"
            note = f"{whose}. nurb couldn’t open it to check" if sources[0] in one["unread"] else "" if known else whose
        return {"what": what, "value": value, **({"note": note} if note else {})}

    about = lambda ok: [n for n, it in enumerate(one["sources"]) if ok(it)]  # noqa: E731
    names = [name for piece in one.get("face", {}).get("pieces", ()) if piece["piece"] in part_face.WIRED and piece["piece"] != "usb" for name in piece["names"] if name]
    out = [row("Its chip", one["chip"], *about(lambda it: _in(one["chip"], it)))] if one.get("chip") else []
    lost = names.count("?")
    photo = {"note": "Names read on your photo"} if not known and about(lambda it: it["from"] == "photo" and it.get("about")) else {}
    if names:
        out.append({"what": "Holes for wires", "value": f"{len(names) - lost} of {len(names)}" if lost or one.get("chip") else str(len(names)), **photo})
    needs = [(pin, it) for pin, it in one["pins"].items() if it["does"] == "need" and ("volts" in it or "high" in it)]
    if needs:
        pin, it = needs[0]
        volts = f"{it['low']:g} to {it['high']:g}" if "low" in it and "high" in it and "volts" not in it else f"{it.get('volts', it.get('high')):g}"
        out.append(row("Runs on", f"{'USB, ' if re.search('usb|vbus', pin, re.I) else ''}{volts} volts", *about(lambda it: pin in it.get("about", ()))))
    if "face" in one and not any("size" in it for it in one["open"]):
        size = f"{max(one['face']['size']):g} × {min(one['face']['size']):g} mm"
        out.append({"what": "Its size", "value": f"about {size}", "note": "A guess. nurb asks you before it makes a case"} if _guessed(one) else {"what": "Its size", "value": size})
    for fact in one["facts"]:
        out.append({"what": fact["what"], "value": fact["value"], **({} if known else {"note": FROM[fact["from"]]})})
    return out


def _in(chip, it):
    plain = lambda text: re.sub(r"[^a-z0-9]", "", (text or "").lower())  # noqa: E731
    return plain(chip) in plain(f"{it['says']} {it.get('quote')}")


def _face(one):
    if "face" not in one and not one["pins"]:  # nothing is known of its looks
        word = part_face.short(one["name"])[:24]
        one = {**one, "face": part_face.clean({"size": [44, 28], "color": "gray", "corner": 3, "pieces": [{"piece": "word", "says": word, "at": [22, 15.2], "high": min(3.4, 38 / len(word) / 0.56)}]})}
    return part_face.of({key: one[key] for key in ("name", "pins", "face", "motor", "same") if key in one})


def _room(one):
    """(its face, the left top corner of what is drawn, px to a mm, width, height)."""
    found, sides = _face(one), {it.get("size") for it in one["open"]}
    pts = [p for item in found.items for p in item.points]
    x, y = min(p[0] for p in pts), min(p[1] for p in pts)
    w, h = max(p[0] for p in pts) - x, max(p[1] for p in pts) - y
    beside = max((wide(says, NAMES) for says, *_ in found.outside), default=-1.4) + 1.4  # names that are printed on the other side only
    x, w = x - beside, w + 2 * beside
    room = 0.13 * max(w, h)  # for the line with the "?" beside it
    if "high" in sides:
        x, w = x - room, w + room
    if "wide" in sides:
        h += room
    k = min(PIXELS, WIDEST / w, TALLEST / h)
    return found, x, y, k, round(w * k) + 12, round(h * k) + 12


def picture(one, dark=False):
    """PNG bytes on nothing: the thing from the front, a "?" at each name nobody could read and beside each size nobody knows."""
    found, x, y, k, width, height = _room(one)
    canvas, ink, paper = Canvas(width, height), "#eef1f4" if dark else "#15181c", "#15181c" if dark else "#ffffff"
    with canvas.moved(k, 0, 0, k, 6 - x * k, 6 - y * k):
        for n, item in enumerate(found.items):
            item.paint(canvas)
            if n == 0 and dark and not found.light:
                canvas.line(found.outline, "#56616f", 1.5 / k)
        for says, px, py, align in found.outside:
            canvas.text(px, py, says, NAMES, ink, anchor=align)
        thick, far = 1.5 / k, 0.07 * max(found.w, found.h)
        for side in {it["size"] for it in one["open"] if "size" in it}:
            ends = [(x + far * 0.9, 0), (x + far * 0.9, found.h)] if side == "high" else [(0, found.h + far), (found.w, found.h + far)]
            tick = far * 0.22
            canvas.line(poly(ends)[:2], ink, thick, flat=True, dash=[4 / k, 4 / k])
            for px, py in ends:
                canvas.line(poly([(px - tick, py), (px + tick, py)] if side == "high" else [(px, py - tick), (px, py + tick)])[:2], ink, thick)
            part_face.asked(canvas, (ends[0][0] + ends[1][0]) / 2, (ends[0][1] + ends[1][1]) / 2, min(far * 0.8, 18 / k), paper, ink)
    return raster.encode_png(np.asarray(canvas.pixels(2.0)))


def last(conn, project_id, name):
    """What was sent of this thing in this project before, or what is kept of it."""
    row = conn.execute(
        "SELECT json_extract(payload, '$.learned') AS it FROM messages WHERE project_id = ? AND json_extract(payload, '$.tool') = ? AND lower(json_extract(payload, '$.learned.name')) = lower(?) ORDER BY sequence_number DESC LIMIT 1",
        (project_id, TOOL, name),
    ).fetchone()
    return json.loads(row["it"]) if row else read().get(id_of({"name": name}), {})


def face(name):
    """Its picture for the first list, or None."""
    return read().get(name, {}).get("face")
