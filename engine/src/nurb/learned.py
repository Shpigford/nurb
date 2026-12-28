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

from . import board_book, circuit, electronics, owned, pages, part_face, quotes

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
SEEN = ("photo", "printed", "told")  # there is no page to open


class Refused(ValueError):
    """What an agent has to change, in words it can act on."""


# ---------------------------------------------------------------- one record


def checked(given):
    """(the record as it is kept, what nurb couldn't check) of what an agent sent. Raises Refused with everything there is to fix."""
    name = " ".join(given["name"].split())
    sources = [{**one, "says": " ".join(one["says"].split()), **({"quote": one["quote"].strip()} if one.get("quote") else {})} for one in given["sources"]]
    fix = [f"The source \"{one['says']}\" is from a page, so it needs its link and a quote, the words with the number as they stand there." for one in sources if one["from"] not in SEEN and not (one.get("link") and one.get("quote"))]
    chip, book = chip_of(given.get("chip")), board_book.BOARDS.get(given.get("runs_like"))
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
    fix += _of_the_board(kind["pins"], given, chip, book)
    if fix:
        raise Refused("Not saved yet. Fix all of this and send it again:\n- " + "\n- ".join(fix))
    looked = _looked(sources)
    if wrong := [one for one in sources if looked.get((one.get("link"), one.get("quote"))) == "missing"]:
        raise Refused("Not saved yet. These words are not on their page. Open it again, and copy them letter by letter or leave the number out:\n- " + "\n- ".join(f"{one['link']}: \"{one['quote']}\"" for one in wrong))
    closed = [n for n, one in enumerate(sources) if one["from"] not in SEEN and looked.get((one["link"], one["quote"])) != "found"]
    out = {key: given[key] for key in ("pins", "unsure", "face", "runs_like", "chip", *MAY) if given.get(key) not in (None, [], "")}
    out.update(name=name, sources=sources, called=_short(given.get("called", ()), 80), facts=given.get("facts", []), open=given.get("open", []), unread=closed)
    if "face" in out:
        out["face"] = kind["face"]
    return out, [sources[n]["link"] for n in closed]


def _short(words, most):
    return [" ".join(word.split())[:most] for word in words if word.strip()]


def _component(name, given, sources):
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
        name, pins, sources=[(one["says"], one["link"], one["quote"]) if one.get("link") and one.get("quote") else (one["says"], FROM[one["from"]]) for one in sources],
        unsure=_short(given.get("unsure", ()), 160), face=given.get("face"), runs_like=given.get("runs_like"), **{key: given[key] for key in MAY if key in given},
    )


def _unquoted(pin, it, sources, chip, unsure):
    """What is wrong with where the numbers of one pin come from. A quote proves that words stand on a page and not what they are about, so an agent says that."""
    said = set()
    for one in sources:
        if pin in one.get("about", ()) or it["does"] == "io" and "io" in one.get("about", ()):
            said |= quotes.numbers(one["says"] if one["from"] in SEEN else one.get("quote", ""))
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
    out = [f"{pin}: the {book['name']} has no pin that its language calls {code}." for pin, code in coded.items() if code.removeprefix("board.") not in names]
    return out + [f"{pin}: by nurb's book {code} can't measure a voltage, so leave `analog` out." for pin, code in coded.items() if pins[pin].get("analog") and code.removeprefix("board.") in names and names[code.removeprefix("board.")] not in reads]


def _looked(sources):
    rows = [(one["link"], one["quote"]) for one in sources if one["from"] not in SEEN]
    return pages.look(rows, SECONDS) if rows else {}


# ---------------------------------------------------------------- what is kept


def _file():
    return owned._file().with_name("components.json")


def read():
    """{id: record}. A damaged file is an empty list."""
    try:
        kept = json.loads(_file().read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    return {name: one for name, one in kept.items() if isinstance(one, dict) and {"name", "pins", "sources"} <= one.keys()} if isinstance(kept, dict) else {}


def keep(record):
    """Remember it for the person's next project, under one name for good. Returns that name."""
    kept, name = read(), id_of(record)
    kept.pop(name, None)
    kept[name] = {**record, "day": datetime.date.today().isoformat()}
    _write(dict(list(kept.items())[-MOST:]))
    return name


def forget(hardware):
    """The person took it out of their list in Settings, where it has this name."""
    kept = read()
    if len(left := {key: one for key, one in kept.items() if one.get("hardware") != hardware}) < len(kept):
        _write(left)


def _write(kept):
    file = _file()
    file.parent.mkdir(parents=True, exist_ok=True)
    handle, scratch = tempfile.mkstemp(dir=file.parent, prefix=file.name, suffix=".tmp")  # only its owner can read it
    try:
        with os.fdopen(handle, "w", encoding="utf-8") as sink:
            json.dump(kept, sink, ensure_ascii=False, indent=1)
        os.replace(scratch, file)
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
    host = lambda link: urllib.parse.urlsplit(link).hostname or link  # noqa: E731
    closed = [host(one["sources"][n]["link"]) for n in one.get("unread", ()) if n < len(one["sources"])]
    return "\n\n".join(filter(None, [
        f"## {one['name']}",
        f"Looked up for this person on {one.get('day', 'an earlier day')}. It is not one of nurb's own, so `known()` doesn't have it: write this into `parts_used.py`, as it is. In `show_things_needed` it is `\"known\": \"{name}\"`, for its picture.",
        f"nurb couldn't open {circuit._and(list(dict.fromkeys(closed)))}, so nobody has checked what is quoted from there." if closed else "",
        f"```python\nfrom nurb.electronics import *\n\n{source(one)}\n```",
        "" if one.get("runs_like") or not one.get("chip") else "nurb can't put a program on it. It can be drawn, wired and put into a case, and another board runs the program.",
        "Something was wrong, or they told you more: `save_component` with the same name and only what changes.",
    ]))


def source(one):
    """The component() for a design, from the record."""
    said = lambda it: f"{it['does']}({', '.join(f'{key}={_value(value)}' for key, value in it.items() if key != 'does')})"  # noqa: E731
    rows = [(row["says"], row["link"], row["quote"]) if row.get("link") and row.get("quote") else (row["says"], FROM[row["from"]].lower()) for row in one["sources"]]
    called = re.sub(r"\W+", "_", part_face.short(one["name"]).upper()).strip("_")
    called = called if called[:1].isalpha() else f"THE_{called}"
    more = "".join(f"\n    {key}={_value(one[key])}," for key in ("runs_like", *MAY, "unsure", "face") if one.get(key))
    return (
        f"{called} = component({one['name']!r}, pins={{\n" + "".join(f"    {pin!r}: {said(it)},\n" for pin, it in one["pins"].items()) + "},"
        + "\n    sources=[\n" + "".join(f"        {row!r},\n" for row in rows) + f"    ],{more}\n)"
    )


def _value(value):
    return repr([tuple(one) if isinstance(one, list) else one for one in value] if isinstance(value, list) else value)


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
