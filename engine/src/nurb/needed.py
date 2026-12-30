"""What an electronics project takes, on the stage before any part of it exists: what the person has, what they have
to get, and what is in every house.

The agent sends a short list, and it is kept as the chat's own line about it, so it is still there after a restart
and until the first shape. Nothing here says that somebody owns a thing on a guess: each one names where that is
known from, their own words, a photo they sent or what is saved in Settings.
"""

import json
import re

import numpy as np

from . import board_book, circuit, electronics, learned, own_board, part_face, raster, step_tools
from .canvas import Canvas, bend, box, mix, poly, ring

TOOL = "show_things_needed"
MOST = 16
HAVE, GET, HOUSE = "have", "get", "house"
WHERE = {HAVE: "they have it", GET: "to get", HOUSE: "in every house"}
COUNTS = ("", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten")
MAINS = re.compile(r"\b(mains|live wire|(1[012]0|2[2-4]0)\s?-?v(olts?|ac)?)\b", re.I)
FINISHED = re.compile(r"\b(charger|adapter|power supply|power bank|smart plug|plug pack)\b", re.I)
PHOTO = re.compile(r"\.(jpe?g|png|heic|heif|webp)$", re.I)
SCALE, WIDEST, TALLEST, LEAST = 3.6, 236.0, 152.0, 84.0  # px to a mm, and the room one picture gets, in px
BESIDE = 108.0  # how high one of nurb's own drawings gets, so a glass is no bigger than the boards


class Refused(ValueError):
    """A list that can't go on the stage, in words the agent can act on."""


def checked(things, said, photos, saved):
    """[(thing as it is kept)], and what nurb sees wrong with the faces. `said` is what the person wrote in this chat,
    `photos` whether they sent one, `saved` the names in Settings, each with its whole name."""
    if not 0 < len(things) <= MOST:
        raise Refused(f"Show 1 to {MOST} things. Leave out what comes with something else.")
    heard, known = _plain(" \n ".join(said)), {_plain(name): _plain(whole) for name, whole in saved}
    out, wrong = [], []
    for thing in things:
        name, where = " ".join(thing["name"].split()), thing["where"]
        if not re.search(r"\w", name):
            raise Refused("Give each thing the name to ask for in the shop.")
        if electronics.LOOSE.search(name) and "power bank" not in name.lower():
            raise Refused(f"{name}: nurb doesn't help with loose lithium cells or homemade battery packs. Use a USB power bank, or a finished holder for AA or AAA batteries.")
        if MAINS.search(name) and not FINISHED.search(name):
            raise Refused(f"{name}: nurb doesn't help with mains wiring. Use a finished USB charger or power supply, or a smart plug, and say so to the person.")
        if wrong_length := _wrong_length(thing):
            raise Refused(wrong_length)
        if where == HAVE and not learned.read().get(thing.get("known"), {}).get("theirs"):
            _known(name, _plain(f"{name} {thing['note']}"), _plain(thing.get("known_from", "")), heard, known, photos)
        if face := learned.face(thing.get("known")):
            thing = {**{key: value for key, value in thing.items() if key != "known"}, "face": face}
        if part := thing.get("known") or _numbered(thing):
            try:
                kind = electronics.known(part).record
            except ValueError as why:
                raise Refused(f"{name}: {why}") from None
            thing = {**thing, **({"face": kind["face"]} if "face" in kind and "face" not in thing else {})}
        row = {"name": name, "note": " ".join(thing["note"].split()), "where": where, **({"known": part} if part else {})}
        if "face" in thing:
            try:
                row["face"] = part_face.clean(thing["face"])
            except ValueError as why:
                raise Refused(f"{name}: {why}") from None
            wrong += [f"{name}: {one}" for one in _face(row).wrong]
        elif "drawing" in thing:
            row["drawing"] = _drawn_as(thing["drawing"], name)
        if where == GET and SCREWS.match(name):
            row["note"] = "Wait: the design says which ones"
        out.append(row)
    if FEEDS.search(heard) and ANIMAL.search(heard) and any(map(_board, out)) and not any(one.get("known") == "clock" for one in out):
        raise Refused('An animal\'s food never depends on a board that forgets the time when the power fails. Put the clock on the list, "known": "clock", and its coin battery CR1220: read_guide(topic="electronics-parts/clock").')
    return [*out, *_tools(out, saved)], wrong


def _tools(things, saved):
    """The screwdrivers this takes that the agent didn't list. nurb's wires go under slotted screws and its boxes close with Phillips screws."""
    listed = [one["name"] for one in things]
    takes = [
        (step_tools.PHILLIPS, "For the small screws", any(re.search(r"\bscrews?\b(?! (board|terminal))", name, re.I) for name in listed) or any(one.get("known") == "buckaroo" for one in things)),
        (step_tools.FLAT, "For the screws that hold the wires", any(piece["piece"] == "terminal" and piece.get("kind") == "screw" for one in things if one.get("known") for piece in electronics.known(one["known"]).record.get("face", {}).get("pieces", ()))),
        (step_tools.CUTTER, "To cut the wires", any(re.search(rf"{SOLDER}|\bhook-?up wire\b", name, re.I) for name in listed)),
        (step_tools.STRIPPER, "To bare the ends of the wires", any(re.search(r"\bhook-?up wire\b", name, re.I) for name in listed)),
    ]
    has = lambda name: any(step_tools.IS.search(whole) and step_tools.same(name, whole) for _, whole in saved)  # noqa: E731
    return [{"name": name, "note": note, "where": HAVE if has(name) else GET} for name, note, needs in takes if needs and not any(step_tools.same(name, one) for one in listed)]


FEEDS = re.compile(r"\b(feed|feeds|fed|feeder|feeding)\b")
ANIMAL = re.compile(r"\b(cats?|dogs?|fish|fishes|guppy|guppies|birds?|hamsters?|rabbits?|bunny|bunnies|chickens?|hens?|turtles?|pets?|animals?|horses?|goats?|mice|mouse|rats?|parrots?|tank|aquarium)\b")
BOARD = re.compile(r"\b(pico|clue)\b", re.I)


def _board(thing):
    """Whether a program goes on it."""
    return bool(BOARD.search(thing["name"])) or thing.get("known") in board_book.BOARDS


SOLDER = r"^solder\b(?!ing)|(?<!to )\bsolder\s*(,|$)"
SCREWS = re.compile(r"(?!.*\b(with|for)\b)[^,]*\bscrews?\s*(,|$)", re.I)  # and no switch with three of them
# What else is bought for nearly every one of these, and what it costs where the parts are.
ALSO = [(r"\bmicro\W?usb\b.*\bcable|\bcable\b.*\bmicro\W?usb\b", 2.95), (r"\bcr\W?1220\b", 0.95), (r"\bscd\W?40\b", 44.95), (r"\bscrewdriver\b(?!.*\bset\b)", 1.50), (r"\bhex key", 12.50), (r"^soft tube\b", 1.50), (JUMPERS := r"\bjumper wires?\b", 1.95),
        *(LASTS := [(r"\bhook-?up wire\b", 19.95), (SOLDER, 9.25), (r"\bheat.?shrink\b", 4.95), (r"\bwire stripper", 6.95), (r"\bwire cutter", 7.25)])]  # six rolls of wire, 50 g of solder and a pack of tubes, read a day after the others


def _numbered(thing):
    """The part nurb knows by the number a shop has it under, or by a name only it has, when the agent only wrote that."""
    from . import known_parts

    name = thing["name"]
    found = next((known_parts.by_number()[number] for number in re.findall(known_parts.NUMBER, f"{name} {thing['note']}") if number in known_parts.by_number()), None)
    if found or thing["where"] == HAVE:
        return found
    if SMALL_CABLE.search(name) and not OTHER_ENDS.search(re.sub(r"\b4-pin\b", "", name)):
        return "cable"
    if known_parts.going_online.OPEN and re.search(r"\bpico wh\b", name, re.I):
        return "pico_w"
    return "pico" if re.search(r"\bpico (w?h)\b", name, re.I) and not re.search(r"\b(for|board|cable)\b", name, re.I) else "co2" if re.search(r"\bscd\W?41\b", name, re.I) else None


def words(things):
    """What stands under the first list, for the person: what it costs together, and that it takes a computer once."""
    from . import known_parts

    total, once, unknown, out = 0.0, 0.0, [], []
    screws = any(one["where"] == GET and SCREWS.match(one["name"]) for one in things)
    for one in things:
        if one["where"] != GET or SCREWS.match(one["name"]):
            continue
        each = next((price for pattern, price in ALSO if re.search(pattern, one["name"], re.I)), None) or (known_parts.PRICES | known_parts.BARE).get(one.get("known"))
        if any(re.search(pattern, one["name"], re.I) for pattern, _ in LASTS):
            once += each
        elif each is None:
            unknown.append(one["name"])
        else:
            total += each * (int(many[1]) if (many := MANY.match(one["name"])) and not re.search(JUMPERS, one["name"], re.I) else 1)  # those come 20 in a pack
    listed = " and ".join([", ".join(unknown[:-1]), unknown[-1]] if len(unknown) > 1 else unknown)
    if total:
        out.append(f"About ${round(total)} to buy, without shipping{' and the screws' if screws else ''}. Prices from {known_parts.READ}, in US dollars.{f' Not counted, because nurb has no price: {listed}.' if unknown else ''}")
    elif unknown:
        out.append(f"nurb has no price for {listed}.")
    if once:
        out.append(f"About ${round(once)} more for wire, solder and their tools, if they aren't there yet. They last for many projects.")
    if screws:
        out.append("Wait with the screws: their size and number come with the design. Order everything then, and you order once.")
    if any(map(_board, things)):
        micro = not any(one.get("known") in board_book.BOARDS for one in things)  # those nurb describes by hand all have that plug
        out.append(f"You also need a computer with a USB port, once, to put the code on. The {'micro ' if micro else ''}USB cable for it has to carry data, and not only charge.")
    return out


def _drawn_as(drawing, name):
    """Loose wires are what an agent says of any cable, and somebody in a shop looks for a plug."""
    if drawing != "wires":
        return drawing
    return "jumper_wires" if re.search(r"\bjumper", name, re.I) else "plug_to_sockets" if re.search(r"\bcable\b", name, re.I) else drawing


def _plain(text):
    return " ".join(re.sub(r"(?<!\d)\.|\.(?!\d)|[^\w.]+", " ", str(text).casefold()).split())


def _words(text):
    return {word.removesuffix("s") for word in text.split() if len(word) > 2}


def _known(name, about, source, heard, known, photos):
    if source == "photo" and photos:
        return
    told = known.get(source) or (source if len(source) > 2 and f" {source} " in f" {heard} " else "")
    if _words(told) & _words(about):  # "I have a glass" says nothing about a pump
        return
    raise Refused(
        f'{name}: nothing says that they have it. known_from is their own words in this chat, exactly, or a name from the saved list in get_project or ask_tools, or "photo" for one they sent. It has to name this thing. '
        'Otherwise its where is "get", or "house" for a thing every home has.'
    )


def groups(things):
    """The rows of the stage: [{title, things}], and nothing for a row that is empty."""
    board = [(n, one) for n, one in enumerate(things) if own_board.OPEN and ON_BOARD.search(one["name"])]
    by = {where: [(n, one) for n, one in enumerate(things) if one["where"] == where and (n, one) not in board] for where in (HAVE, GET, HOUSE)}
    count = len(by[GET])
    get = "What it takes" if not by[HAVE] else "One thing to get" if count == 1 else f"{COUNTS[count] if count < len(COUNTS) else count} things to get"
    if board:
        get = "What plugs in"
    return [*([{"title": "For the board", "things": board}] if board else []), *({"title": title, "things": by[where]} for where, title in ((HAVE, "You have these"), (GET, get), (HOUSE, "From around the house")) if by[where])]


# A circuit board of their own, and what is soldered onto it, as somebody or a shop calls these.
ON_BOARD = re.compile(r"\b(your|own) (circuit )?boards?\b|\bcircuit boards?\b(?=, \d|$)|\brows? of 20 sockets\b|\bstrips? of 40 pins\b|\bfemale header\b|\bpin header\b", re.I)


def latest(conn, part):
    """(message id, things) last shown for a part that has no shape yet, or None."""
    row = conn.execute(
        "SELECT id, payload FROM messages WHERE project_id = ? AND json_extract(payload, '$.tool') = ? AND json_extract(payload, '$.for_part') = ?"
        " AND json_extract(payload, '$.things') IS NOT NULL ORDER BY sequence_number DESC LIMIT 1",
        (part["project_id"], TOOL, part["id"]),
    ).fetchone()
    return (row["id"], json.loads(row["payload"])["things"]) if row else None


def last_shown(conn, project_id):
    """The newest list in a project, or None. The agent that designs is often another one than showed it."""
    row = conn.execute(
        "SELECT payload FROM messages WHERE project_id = ? AND json_extract(payload, '$.tool') = ? AND json_extract(payload, '$.things') IS NOT NULL ORDER BY sequence_number DESC LIMIT 1",
        (project_id, TOOL),
    ).fetchone()
    return json.loads(row["payload"])["things"] if row else None


# ---------------------------------------------------------------- the first list against the design

LONG = re.compile(r"(\d+(?:\.\d+)?)\s*(mm|cm|m)\b|[x×]\s*(\d+(?:\.\d+)?)\b", re.I)
SMALL_CABLE = re.compile(r"\b(qwiic|stemma|small)\b.*\bcables?\b", re.I)
OTHER_ENDS = re.compile(r"\b(sockets?|pins?|headers?|jumpers?|usb)\b", re.I)
MANY = re.compile(r"^(\d+)\s+(?!mm|cm|m\b)")
DRAW_IT = (
    "The person has seen that list and may order from it. Make the design match it where that does the job. What holds or feeds something belongs in the design, so that it has a step and stays on the list: "
    'made(Pos(...) * Box(40, 20, 1), "bought", "Double-sided tape") between the two it joins, a screw or a battery the same way, each one by itself and with the name of one: eight times "AA battery" and never "8 AA batteries". '
    'What still differs, say in your last message, plainly and with the reason: "The cable is longer now: 300 mm instead of 100, because the sensor sits outside." A thing that only the first list has stays open, and nobody is sent shopping, until the design has it or says left_out("its name on the list", "the reason, for the person").'
)


def _lengths(text):
    """The lengths a text names, in mm: 300 for "300 mm", 10 for "M3 × 10"."""
    return {float(a or c) * {"cm": 10, "m": 1000}.get((unit or "").lower(), 1) for a, unit, c in LONG.findall(text)}


# What people call it, and what a shop does: {how nurb draws both}.
SOCKET_ROW, PIN_STRIP = (re.compile(words, re.I) for words in (r"\brows? of 20 sockets\b|\bfemale header\b", r"\bstrips? of 40 pins\b|\bpin header\b"))


def _alike(one, name):
    """How surely this thing of the first list is the one the design calls `name`: 0 is not at all."""
    if any(kind.search(one["name"]) and kind.search(name) for kind in (SOCKET_ROW, PIN_STRIP)):
        return 1.0
    text, into = f"{one['name']} {one['note']}", _words(_plain(name))
    if one.get("known") not in (None, "cable"):  # the cable comes in lengths, each with a number of its own
        text += f" {electronics.known(one['known']).record['name']}"  # "Beeper" is what the design calls a buzzer
    if re.search(r"\bcable\b", name, re.I) and "charger" not in name.lower() and "charger" in text.lower() and not re.search(r"\bcable\b", text, re.I):
        return 0.0  # who has a charger may still need the cable
    numbers = {n for n in re.findall(r"\d{3,}", LONG.sub(" ", text))}
    if numbers & set(re.findall(r"\d{3,}", LONG.sub(" ", name))):
        return 2.0
    mine = {w for w in _words(_plain(MANY.sub("", one["name"]).split(",")[0])) if not w[0].isdigit()}
    share = len(mine & into) / len(mine) if mine else 0.0
    return share + 0.1 * bool(_lengths(text) & _lengths(name)) if share >= 0.5 else 0.0


def theirs(first, rows):
    """Those bought rows with `have` on each that the list says somebody has already, under whatever name the design
    has for it. Nobody is sent to buy the board they started from."""
    def has(name):
        one = max(first, key=lambda one: _alike(one, name))
        return one["where"] == HAVE and _alike(one, name) > 0

    return [{**row, "have": True} if row["how"] == "bought" and has(row["name"]) else row for row in rows]


def changes(first, stats, tools=None):
    """What differs between the list somebody saw first and what the design takes now, in words, or None. A build
    without its own list of what to buy says nothing. `tools` are those of its steps, or None while nurb still works them out."""
    rows = [(row["name"], row["count"]) for row in (stats.get("making") or {}).get("rows", ()) if row["how"] == "bought"]
    if not rows:
        return None
    shown = (((stats.get("_circuit") or {}).get("looks")) or {}).get("shown", ())
    gone, met = [], {}
    lists = [one["name"] for one in first]
    for one in (one for one in first if not step_tools.IS.search(one["name"])):  # a tool that nothing needs any more harms nobody
        name, _ = max(((name, _alike(one, name)) for name in (*(name for name, _ in rows), *shown)), key=lambda it: it[1])
        if _alike(one, name):
            met.setdefault(name, []).append(one)
        else:
            gone.append(one["name"])
    other = []
    for name, count in rows:
        for one in (ones := met.get(name, [])):
            was, now = _lengths(f"{one['name']} {one['note']}"), _lengths(name)
            if was and now and not was & now:
                other.append(f"{one['name']}: the design has {name}")
        said = [MANY.match(one["name"]) for one in ones]
        takes = count * int(each[1]) if (each := MANY.match(name)) else count
        if said and all(said) and (was := sum(int(it[1]) for it in said)) != takes:
            other.append(f"{ones[0]['name']}: the design takes {takes}, not {was}")
    new = [name for name, _ in rows if not any(_alike(one, name) for one in first)]  # "Small screws" may be two kinds
    more = [tool for tool in tools or () if not any(step_tools.same(tool, name) for name in lists)]
    new += more
    found = {key: value for key, value in (("only_on_the_first_list", gone), ("only_in_the_design", new), ("different", other)) if value}
    keys = [tool for tool in more if "hex key" in tool.lower()]
    return {**found, "note": DRAW_IT + (f" The steps need a {' and a '.join(keys)}, which few people have: take Phillips screws of the same size, and call them so." if keys else "")} if found else None


def list_of(conn, part):
    """The list that was shown for this design, or None: its own, or the last one before it was begun. The agent often
    makes the whole thing as another part than the one it showed the list for."""
    row = conn.execute(
        "SELECT json_extract(payload, '$.things') AS things FROM messages WHERE project_id = ? AND json_extract(payload, '$.tool') = ? AND json_extract(payload, '$.things') IS NOT NULL"
        " AND (json_extract(payload, '$.for_part') = ? OR created_at <= ?) ORDER BY sequence_number DESC LIMIT 1",
        (part["project_id"], TOOL, part["id"], part["created_at"]),
    ).fetchone()
    return json.loads(row["things"]) if row else None


def lost(conn, part, stats, record):
    """A finding for each thing of the first list that is nowhere in the design, unless the design says why not."""
    first = list_of(conn, part)
    found = changes(first, stats) if first else None
    if found and len(found.get("only_on_the_first_list", ())) > len(first) / 2:
        return []  # half a case, or a design that is only begun
    told = [one["name"] for one in record.get("left_out", ())]
    return [
        {"rule": "list_lost", "severity": "warn", "where": [], "plain": f"{one['name']} ({one['note']}): it was on the first list, and the design has no place for it."}
        for one in first or () if found and one["name"] in found.get("only_on_the_first_list", ()) and not any(_alike(one, name) for name in told)
    ]


def not_needed(record, names):
    """What the design left out on purpose, without anything that it does take: its words would have somebody leave it in the shop."""
    return [one for one in record.get("left_out", ()) if not any(_alike({**one, "note": ""}, name) for name in names)]


def _wrong_length(thing):
    """The small cable comes in the lengths nurb knows, and an agent knows another from habit."""
    text = f"{thing['name']} {thing['note']}"
    if thing["where"] == HAVE or not (thing.get("known") == "cable" or SMALL_CABLE.search(thing["name"]) and not OTHER_ENDS.search(thing["name"])):
        return None
    sold = {length: electronics.known("cable", mm=length).record["name"] for length in (300, 500)}
    return None if not _lengths(text) or _lengths(text) & set(sold) else f"{thing['name']}: nurb's small cable is {' or '.join(sold.values())}, and the design will take one of these. Name that one, or no length."


def of(conn, part):
    """What the page draws for this part, or None."""
    found = latest(conn, part)
    if found is None:
        return None
    message, things = found
    return {"id": message, "words": words(things), "groups": [
        {"title": group["title"], "things": [
            {"name": one["name"], "note": one["note"], "url": f"/api/needed/{message}/{n}.png", **dict(zip(("width", "height"), size(one)))} for n, one in group["things"]
        ]} for group in groups(things)
    ]}


# ---------------------------------------------------------------- the pictures


def _face(thing):
    if "face" in thing:
        return part_face.of({"name": thing["name"], "pins": {}, "face": thing["face"]})
    word = part_face.short(thing["name"]) or thing["name"]
    word = word if len(word) <= 18 else word[:17].rstrip() + "…"
    return part_face.of({"name": word, "pins": {}, "face": part_face.clean({"size": [44, 28], "color": "gray", "corner": 3, "thick": 8, "pieces": [{"piece": "word", "says": word, "at": [22, 15.2], "high": min(3.4, 38 / len(word) / 0.56)}]})})


def _drawing(thing):
    """nurb's own drawing of a thing, (its extent, how it is drawn), or None for one with a face: the one the agent
    named, or by its name, the same as in the list of Assemble."""
    if "face" in thing:
        return None
    name = electronics.known(thing["known"]).record["name"] if thing.get("known") else thing["name"]
    if RESISTOR.search(thing["name"]):
        return _by_name(f"{thing['name']} {thing.get('note', '')}")
    return next((what for pattern, what in ENDS if re.search(pattern, name, re.I)), None) or DRAWINGS.get(thing.get("drawing")) or _by_name(name) or _by_name(thing["name"])


def _extent(thing):
    """(x, y, w, h of what is drawn, whether it lies on its side), in mm."""
    if drawing := _drawing(thing):
        return (*drawing[0], False)
    pts = [p for item in _face(thing).items for p in item.points]
    x, y = min(p[0] for p in pts), min(p[1] for p in pts)
    w, h = max(p[0] for p in pts) - x, max(p[1] for p in pts) - y
    return x, y, w, h, h > 1.6 * w


def _scale(thing, w, h):
    high = BESIDE if _drawing(thing) else TALLEST
    return min(max(min(SCALE, WIDEST / w, high / h), LEAST / max(w, h)), WIDEST / w, high / h)


def size(thing):
    """How big its picture is on the page, in px."""
    *_, w, h, side = _extent(thing)
    w, h = (h, w) if side else (w, h)
    k = _scale(thing, w, h)
    return round(w * k) + 4, round(h * k) + 4


def picture(thing, dark=False, scale=2.0):
    """PNG bytes on nothing."""
    x, y, w, h, side = _extent(thing)
    k = _scale(thing, *((h, w) if side else (w, h)))
    canvas = Canvas(*size(thing))
    with canvas.moved(*((0, -k, k, 0, 2 - y * k, 2 + (w + x) * k) if side else (k, 0, 0, k, 2 - x * k, 2 - y * k))):
        if drawing := _drawing(thing):
            drawing[1](canvas, dark)
        else:
            face = _face(thing)
            for item in face.items:
                item.paint(canvas)
            if dark and not face.light:
                canvas.line(face.outline, "#56616f", 0.45)
    return raster.encode_png(np.asarray(canvas.pixels(scale)))


def _oval(x, y, rx, ry):
    return [(what, tuple(v * (rx if i % 2 == 0 else ry) + (x if i % 2 == 0 else y) for i, v in enumerate(at))) for what, at in ring(0, 0, 1)]


METAL, METAL_EDGE, GLASS_EDGE = "#c3c9d0", "#7d868f", "#8fa3b5"


def _cable(dark):
    return "#59626d" if dark else "#16191d"


def _tube(c, dark):
    end = [("m", (4, 17)), ("c", (-2, 30, 14, 34, 30, 33))]
    for i in range(3):
        for color, width in ((GLASS_EDGE, 5.4), ("#e4edf4", 4.4)):
            c.line(_oval(24, 20 - i * 3.2, 21, 9), color, width)
    for color, width in ((GLASS_EDGE, 5.4), ("#e4edf4", 4.4)):
        c.line(end, color, width)


def _screws(c, dark, many=4):
    for n in range(many):
        with c.moved(1, 0, 0, 1, 5 + 13 * n, 1):
            c.fill(box(-1.7, 3.4, 3.4, 13, 0.3), "#aab1b9")
            c.line(box(-1.7, 3.4, 3.4, 13, 0.3), METAL_EDGE, 0.2)
            for k in range(7):
                c.line(poly([(-1.7, 5 + k * 1.5), (1.7, 5.7 + k * 1.5)], False), METAL_EDGE, 0.35)
            c.fill(box(-3.2, 0, 6.4, 3.4, 0.8), METAL)
            c.line(box(-3.2, 0, 6.4, 3.4, 0.8), METAL_EDGE, 0.25)


def _usb_cable(c, dark):
    ink = _cable(dark)
    c.line([("m", (20, 8)), ("c", (40, 8, 34, 26, 52, 26)), ("c", (70, 26, 66, 8, 84, 8))], ink, 2.6)
    c.line(poly([(1, 8), (8, 8)], False), METAL, 5, flat=True)
    c.line(poly([(10, 8), (20, 8)], False), ink, 7)
    c.line(poly([(99, 8), (109, 8)], False), METAL, 7.4, flat=True)
    c.line(poly([(86, 8), (96, 8)], False), ink, 9)


def _glass(c, dark):
    c.fill(poly([(4.2, 14), (37.8, 14), (35.6, 50), (6.4, 50)]), "#7cc4f2", 0.95)
    body = bend([(3.4, 4), (5.8, 52), (36.2, 52), (38.6, 4)], 3) + [("h", ())]
    c.fill(body, "#dfeaf3", 0.3)
    c.line(body, GLASS_EDGE, 1)


def _dish(c, dark):
    body = [("m", (2, 2)), ("l", (74, 2)), ("l", (69, 17)), ("c", (68.6, 18.2, 67.4, 19, 66, 19)), ("l", (10, 19)), ("c", (8.6, 19, 7.4, 18.2, 7, 17)), ("h", ())]
    c.fill(body, "#a9b7a2")
    c.fill(poly([(2, 2), (74, 2), (73, 5.2), (3, 5.2)]), "#bcc8b6")
    c.line(body, "#7f8e78", 0.8)


def _charger(c, dark):
    for x in (8, 17.6):
        c.fill(box(x, 26, 2.4, 9, 0.4), "#aab4be")
    c.fill(box(1, 1, 26, 28, 4), "#eef1f4")
    c.line(box(1, 1, 26, 28, 4), "#a4adb6", 0.5)
    c.fill(box(8.5, 7.5, 11, 4.4, 0.6), "#59616a")


def _battery_box(c, dark):
    c.fill(box(1, 1, 60, 34, 3), "#2b3036")
    c.line(box(1, 1, 60, 34, 3), "#59616a", 0.6)
    for y in (4, 19):
        c.fill(box(5, y, 50, 13, 2), "#c9a45c")
        c.fill(box(5, y, 38, 13, 2), "#3a424c")
        c.fill(box(5, y, 50, 3.6, 1.5), "#ffffff", 0.14)
        c.fill(box(55, y + 4, 2, 5, 0.6), METAL)
    for y, color in ((13, "#e0382b"), (22, _cable(dark))):
        c.line([("m", (61, y)), ("c", (70, y, 68, y + 9, 78, y + 9))], color, 1.7)


def _cell(c, dark):
    """One AA battery, lying."""
    c.fill(box(56, 6.4, 2.6, 6.2, 0.8), METAL)
    c.fill(box(1, 1, 55, 17, 2.4), "#3a9a4a")
    c.fill(box(45, 1, 11, 17, 2.4), "#c9a45c")
    c.fill(box(1.6, 3, 53.6, 3, 1.4), "#ffffff", 0.22)
    c.text(38, 13.4, "+", 11, "#ffffff")


def _power_bank(c, dark):
    c.fill(box(1, 1, 64, 34, 6), "#dfe4ea")
    c.line(box(1, 1, 64, 34, 6), "#a4adb6", 0.6)
    c.fill(box(58, 12, 3.4, 12, 0.7), "#59616a")
    for n in range(4):
        c.fill(ring(9 + n * 4, 28, 0.9), "#35b56a" if n < 3 else "#a4adb6")


def _wires(c, dark):
    for n, color in enumerate(("red", "black", "yellow", "green")):
        core, edge = part_face.wire_colors(color)
        if dark and color == "black":
            edge = "#97a3b1"
        y = 5 + n * 7
        path = [("m", (8, y)), ("c", (26, y - 6, 40, y + 7, 58, y))]
        c.line(poly([(2, y), (8, y)], False), "#d9975a", 1.4, flat=True)
        c.line(poly([(58, y), (64, y)], False), "#d9975a", 1.4, flat=True)
        c.line(path, edge, 3)
        c.line(path, core, 2.4)


def _strands(c, dark, colors, left, right):
    """Wires between two ends, each drawn by its own function at the height of its wire."""
    for n, color in enumerate(colors):
        core, edge = part_face.wire_colors(color)
        if dark and color == "black":
            edge = "#97a3b1"
        y = 5 + n * 7
        close = 12 + (n - 1) * 3.4 if left == "box" else 11 + (n - (len(colors) - 1) / 2) * 3 + (len(colors) - 3) * 3.5  # wires of one plug start side by side
        ends = [close if end in ("plug", "box") else y for end in (left, right)]
        path = [("m", (12, ends[0])), ("c", (28, ends[0] - 4, 44, ends[1] + 4, 60, ends[1]))]
        c.line(path, edge, 2.6)
        c.line(path, core, 2)
        for end, x, out, at in ((left, 12, -1, ends[0]), (right, 60, 1, ends[1])):
            if end not in ("plug", "box"):
                c.fill(box(min(x, x + out * 10), at - 1.9, 10, 3.8, 0.4), "#2b3036" if not dark else "#59626d")
            if end == "pin":
                c.line(poly([(x + out * 10, at), (x + out * 15, at)], False), "#c9a45c", 1.1, flat=True)
    tall = len(colors) * 3 + 3
    if left == "box":
        c.fill(box(-3, 5.4, 15, 13.2, 0.6), "#2b3036" if not dark else "#59626d")
        for y in (8.6, 12, 15.4):
            c.fill(box(-3, y - 1.2, 9, 2.4, 0.2), "#0f1215")
            c.line(poly([(-1.6, y), (6, y)], False), "#c9a45c", 0.9, flat=True)
    for end, x in ((left, 3), (right, 60)):
        if end == "plug":
            c.fill(box(x, 11 + (len(colors) - 3) * 3.5 - tall / 2, 9, tall, 0.8), "#f4f1e8")
            c.line(box(x, 11 + (len(colors) - 3) * 3.5 - tall / 2, 9, tall, 0.8), "#a4adb6", 0.4)


def _plug_to_sockets(c, dark):
    _strands(c, dark, ("black", "red", "white"), "plug", "socket")


def _plug_to_plug(c, dark):
    _strands(c, dark, ("black", "red", "blue", "yellow"), "plug", "plug")


def _plug_to_pins(c, dark):
    _strands(c, dark, ("black", "red", "blue", "yellow"), "plug", "pin")


def _servo_adapter(c, dark):
    """A black box with three pins in it, for the plug of a servo, and three single pins."""
    _strands(c, dark, ("black", "red", "white"), "box", "pin")


def _jumper_wires(c, dark, many=3):
    _strands(c, dark, ("red", "black", "blue", "yellow")[:many], "pin", "socket")


def _servo_arms(c, dark, many=3):
    """The three from the bag of a servo, black as in the steps: with one side, with two, and like a cross."""
    body, edge, hole = ("#59626d", "#97a3b1", "#23282e") if dark else ("#34393f", "#16191d", "#c3c9d0")
    for n, ends in enumerate(([(0, -19)], [(0, -15), (0, 15)], [(0, -15), (0, 15), (-9, 0), (9, 0)])[:many]):
        with c.moved(1, 0, 0, 1, (5, 18, 36)[n], 22):
            for color, more in ((edge, 0.5), (body, 0)):
                for x, y in ends:
                    c.line(poly([(0, 0), (x, y)], False), color, 4.2 + more)
                c.fill(ring(0, 0, 3.6 + more / 2), color)
            for x, y in ends:
                for k in (0.45, 0.65, 0.85):
                    c.fill(ring(x * k, y * k, 0.6), hole)
            c.fill(ring(0, 0, 1.3), hole)


def _light_strip(c, dark):
    c.fill(box(1, 1, 100, 13, 1), "#f1f2f0")
    c.line(box(1, 1, 100, 13, 1), "#a4adb6", 0.4)
    for n in range(6):
        x = 6 + n * 16.4
        c.fill(box(x, 4, 7, 7, 0.8), "#d5dade")
        c.fill(ring(x + 3.5, 7.5, 2.5), "#f3d68a")
        c.fill(box(x + 10.4, 3.4, 2.6, 2.4), "#c9a45c")
        c.fill(box(x + 10.4, 9.2, 2.6, 2.4), "#c9a45c")


def _led(c, dark):
    for x, long in ((7, 30), (13, 25)):
        c.line(poly([(x, 17), (x, long)], False), METAL_EDGE, 1.3, flat=True)
    dome = [("m", (4, 16)), ("l", (4, 8)), ("c", (4, 0, 16, 0, 16, 8)), ("l", (16, 16)), ("h", ())]
    c.fill(dome, "#e0382b", 0.85)
    c.fill(box(6, 5, 2, 8, 1), "#ffffff", 0.4)
    c.fill(box(2.6, 15, 14.8, 3.2, 0.7), "#c42d22")


STRIPES = ("#1b1b1b", "#7a4a21", "#d23a2a", "#ee8a1d", "#f0cf2f", "#3c9a4e", "#2f6fd0", "#8a4fb5", "#8d949c", "#f4f4f0")  # 0 to 9, black to white
RESISTOR = re.compile(r"^(?!.*\bled\b).*\bresistors?\b", re.I)


def stripes(name):
    """The three colors that say how many ohms a resistor has, 330 as orange, orange, brown, or none when its name doesn't tell."""
    return tuple(STRIPES[n] for n in circuit.stripes(name))


def _resistor(c, dark, colors=()):
    """With its stripes, which are how somebody finds the right one in a drawer: a gold one at the end stands a little apart."""
    c.line(poly([(0, 10), (60, 10)], False), METAL_EDGE, 1.3, flat=True)
    c.fill(box(16, 5, 28, 10, 4.4), "#dcc59a")
    c.line(box(16, 5, 28, 10, 4.4), "#a88f5f", 0.4)
    for x, color in zip((21, 25.5, 30), colors):
        c.fill(box(x, 5.3, 2.4, 9.4), color)
    if colors:
        c.fill(box(37, 5.3, 2.4, 9.4), "#c39a3a")


def _button(c, dark):
    for x in (2, 17):
        for y in (4.4, 15.6):
            c.fill(box(x - 1.5, y, 7, 2.4, 0.3), METAL)
    c.fill(box(3, 3, 17, 17, 1.6), "#2b3036")
    c.line(box(3, 3, 17, 17, 1.6), "#59616a", 0.4)
    c.fill(ring(11.5, 11.5, 5.4), "#8f98a3")
    c.fill(ring(11.5, 11.5, 4.5), "#aab1b9")


def _speaker(c, dark):
    for r, color in ((19, "#59616a"), (17, "#23282e"), (12.5, "#30363d"), (6, "#4a5057")):
        c.fill(ring(20, 20, r), color)
    c.line(ring(20, 20, 14.8), "#4a5057", 0.8)


def _magnets(c, dark):
    for x in (12, 36):
        c.fill([("m", (x - 10, 8)), ("l", (x - 10, 13)), ("c", (x - 10, 19, x + 10, 19, x + 10, 13)), ("l", (x + 10, 8)), ("h", ())], "#a5adb6")
        c.fill(_oval(x, 8, 10, 4.6), "#d3d8dd")
        c.line(_oval(x, 8, 10, 4.6), METAL_EDGE, 0.4)


def _jar(c, dark):
    c.fill(box(3, 9, 36, 44, 5), "#dfeaf3", 0.35)
    c.line(box(3, 9, 36, 44, 5), GLASS_EDGE, 1)
    c.fill(box(5, 2, 32, 8, 1.5), "#b9c0c8")
    c.line(box(5, 2, 32, 8, 1.5), METAL_EDGE, 0.5)


def _tape(c, dark):
    c.fill(ring(20, 20, 18), "#d8c9a6")
    c.line(ring(20, 20, 18), "#a89568", 0.6)
    c.line(ring(20, 20, 14.5), mix("#d8c9a6", "#a89568", 0.5), 0.4)
    c.fill(ring(20, 20, 10.5), "#a89568")
    c.fill(ring(20, 20, 9.4), "#1c222b" if dark else "#e5f0fb")


DRAWINGS = {  # what it is: (x, y, w, h of the drawing, how it is drawn). tools.json lists the same names
    "tube": ((-1, 0.5, 50, 36), _tube), "screws": ((1, 0.5, 47, 17.5), _screws), "usb_cable": ((0.5, 3, 109, 25), _usb_cable),
    "glass": ((2.5, 3, 37, 50), _glass), "saucer": ((1, 1, 74, 19), _dish), "charger": ((0.5, 0.5, 27, 35), _charger),
    "battery_box": ((0.5, 0.5, 78, 35), _battery_box), "power_bank": ((0.5, 0.5, 65, 35), _power_bank), "wires": ((1.5, 1.5, 63, 28), _wires),
    "plug_to_sockets": ((2, 2, 69, 20), _plug_to_sockets), "plug_to_plug": ((2, 5, 68, 19), _plug_to_plug), "jumper_wires": ((-4, 2, 75, 20), _jumper_wires),
    "light_strip": ((0.5, 0.5, 101, 14), _light_strip), "led": ((2, 1, 16, 30), _led), "resistor": ((0, 2, 60, 16), _resistor), "button": ((0, 2, 23, 19), _button),
    "speaker": ((0.5, 0.5, 39, 39), _speaker), "magnets": ((1.5, 3, 45, 15.5), _magnets), "jar": ((2, 1.5, 38, 52), _jar), "tape": ((1.5, 1.5, 37, 37), _tape),
}


def _coin(c, dark):
    c.fill(ring(15, 15, 14), METAL)
    c.line(ring(15, 15, 14), METAL_EDGE, 0.5)
    c.line(ring(15, 15, 11.6), METAL_EDGE, 0.3)
    c.fill(box(9.5, 14, 11, 2, 0.3), METAL_EDGE)
    c.fill(box(14, 9.5, 2, 11, 0.3), METAL_EDGE)


def _screwdriver(c, dark):
    c.fill(box(26, 9, 30, 2.4), METAL)
    c.line(box(26, 9, 30, 2.4), METAL_EDGE, 0.3)
    c.fill(poly([(56, 9), (61, 9.6), (61, 10.8), (56, 11.4)]), METAL_EDGE)
    c.fill(box(1, 4.6, 26, 11.2, 4), "#e0482b")
    for y in (7.4, 10.2, 13):
        c.line(poly([(5, y), (21, y)], False), "#a8311a", 0.9)


def _hex_key(c, dark):
    c.line([("m", (4, 24)), ("l", (4, 9)), ("c", (4, 5.5, 6.5, 4, 9, 4)), ("l", (58, 4))], METAL_EDGE, 4.4, flat=True)
    c.line([("m", (4, 24)), ("l", (4, 9)), ("c", (4, 5.5, 6.5, 4, 9, 4)), ("l", (58, 4))], METAL, 3.2, flat=True)
    c.line([("m", (9, 3.4)), ("l", (58, 3.4))], "#eef1f4", 0.7, flat=True)


def _drill_bit(c, dark):
    c.fill(box(2, 6, 20, 4), METAL)
    c.fill(poly([(22, 5.4), (58, 5.4), (63, 8), (58, 10.6), (22, 10.6)]), METAL_EDGE)
    for x in range(24, 56, 7):
        c.line(poly([(x, 10.2), (x + 5, 5.8)], False), "#eef1f4", 1.2)


def _wrench(c, dark):
    c.fill(box(9, 6.6, 42, 5.8, 1), METAL)
    for x in (9, 51):
        c.fill(ring(x, 9.5, 8), METAL)
        c.line(ring(x, 9.5, 8), METAL_EDGE, 0.4)
        c.fill(ring(x, 9.5, 3.8), METAL_EDGE)


def _hookup(c, dark, color="red"):
    """A coil of wire from the roll, in its color, with a bare end."""
    core, edge = part_face.wire_colors(color)
    edge = "#97a3b1" if dark and color == "black" else edge
    end = [("m", (45, 17)), ("c", (46, 28, 52, 30, 60, 30))]
    c.line(poly([(60, 30), (66, 30)], False), "#d9975a", 1.6, flat=True)
    for i in range(3):
        for ink, width in ((edge, 3.2), (core, 2.5)):
            c.line(_oval(25, 20 - i * 2.8, 20, 10), ink, width)
    for ink, width in ((edge, 3.2), (core, 2.5)):
        c.line(end, ink, width)


def _solder(c, dark):
    """A small roll of solder with its end hanging out."""
    c.fill(_oval(20, 32, 18, 6), "#59616a")
    c.fill(box(6, 9, 28, 22, 1), METAL)
    for y in range(11, 31, 3):
        c.line([("m", (6, y)), ("c", (12, y + 3, 28, y + 3, 34, y))], METAL_EDGE, 0.5)
    c.fill(_oval(20, 8, 18, 6), "#8f98a3")
    c.line(_oval(20, 8, 18, 6), "#59616a", 0.6)
    c.fill(_oval(20, 8, 6, 2), "#2b3036")
    c.line([("m", (34, 24)), ("c", (44, 24, 42, 34, 52, 33))], METAL_EDGE, 1.9)
    c.line([("m", (34, 24)), ("c", (44, 24, 42, 34, 52, 33))], METAL, 1.3)


def _shrink(c, dark):
    """Three pieces of heat-shrink tube."""
    for n in range(3):
        y = 5 + n * 9
        c.fill(box(2, y - 3, 46, 6, 1), _cable(dark))
        c.fill(box(4, y - 2, 42, 1.3, 0.6), "#ffffff", 0.22)
        c.fill(_oval(48, y, 1.6, 3), "#97a3b1" if dark else "#59626d")
        c.fill(_oval(48, y, 0.9, 2.1), "#0b0d10")


def _iron(c, dark):
    c.line([("m", (3, 10)), ("c", (-6, 10, -4, 22, 6, 22))], _cable(dark), 2)
    c.fill(box(2, 5, 27, 10, 4), "#434f60" if not dark else "#627187")
    c.fill(box(6, 6.4, 19, 2, 1), "#ffffff", 0.2)
    c.fill(box(28, 6.4, 5, 7.2, 1), "#8292a6")
    c.fill(box(33, 8, 20, 4, 0.5), METAL)
    c.line(box(33, 8, 20, 4, 0.5), METAL_EDGE, 0.3)
    c.fill(poly([(53, 8.2), (62, 9.6), (62, 10.4), (53, 11.8)]), METAL_EDGE)


def _stripper(c, dark):
    for y, way in ((8, 1), (16, -1)):
        c.line([("m", (30, 12)), ("c", (22, y + way, 14, y - 3 * way, 3, y - 4 * way))], "#e0482b", 5)
        c.fill(poly([(29, 12 - 3.4 * way), (55, 12 - 2.6 * way), (57, 12 - 0.4 * way), (29, 12 - 0.2 * way)]), METAL)
        c.line(poly([(29, 12 - 3.4 * way), (55, 12 - 2.6 * way), (57, 12 - 0.4 * way), (29, 12 - 0.2 * way)]), METAL_EDGE, 0.3)
    for x in (38, 43, 48):
        c.fill(ring(x, 12, 1.1), "#2b3036")
    c.fill(ring(30, 12, 2.4), METAL_EDGE)


def _cutter(c, dark):
    """Short jaws that meet in a flat edge, and no holes in them."""
    for way in (1, -1):
        c.line([("m", (30, 12)), ("c", (22, 12 + 5 * way, 14, 12 + 1 * way, 3, 12 + 9 * way))], "#434f60" if not dark else "#627187", 5)
        jaw = poly([(29, 12 - 5 * way), (37, 12 - 5 * way), (46, 12 - 0.3 * way), (29, 12 - 0.3 * way)])
        c.fill(jaw, METAL)
        c.line(jaw, METAL_EDGE, 0.5)
    c.fill(ring(30, 12, 2.4), METAL_EDGE)


# A cable with the small plug at one end, however an agent words it: it always has four wires.
SMALL_TO = r"^(?!.*\b(?:three|3)\b)(?=.*\bcables?\b)(?=.*\b(?:qwiic|stemma|small)\b).*(?:{})"

# What a thing on either list looks like by its name, when nothing else says it: the first that fits.
def _own_board(c, dark):
    c.fill(box(0.5, 0.5, 60, 46, 2), "#2b8a58")
    c.line(box(0.5, 0.5, 60, 46, 2), "#1b5a39", 0.4)
    c.line(box(1.5, 18.5, 51, 21, 1), "#ffffff", 0.3)
    for x, y in ((3.4, 3.4), (57.6, 3.4), (3.4, 43.6), (57.6, 43.6)):
        c.fill(ring(x, y, 2.05), "#d9a441")
        c.fill(ring(x, y, 1.35), "#161b22" if dark else "#e8f0fa")
    for x, y in [(2.9 + 2.54 * n, y) for y in (20.1, 37.9) for n in range(20)] + [(x + 2.54 * n, 7.4) for x in (15, 26.4) for n in range(3)]:
        c.fill(ring(x, y, 0.8), "#d9a441")
        c.fill(ring(x, y, 0.45), "#0b0d10")
    for x in (13, 24.4):
        c.line(box(x, 1.8, 9.2, 14, 1), "#ffffff", 0.3)


def _sockets(c, dark):
    c.fill(box(0.5, 0.5, 51, 8.5, 0.6), "#20252c")
    c.line(box(0.5, 0.5, 51, 8.5, 0.6), "#7c8798" if dark else "#000000", 0.3)
    for n in range(20):
        x = 1.8 + 2.54 * n
        c.line(poly([(x - 0.6, 2), (x + 0.6, 2)], False), "#8b97a6", 0.7)
        c.line(poly([(x, 9), (x, 12.2)], False), "#c39a3a", 0.7)


def _strip(c, dark):
    for n in range(40):
        x = 1.8 + 2.54 * n
        c.line(poly([(x, 0.5), (x, 12)], False), "#c39a3a", 0.75)
    c.fill(box(0.5, 6.4, 101.6, 2.6, 0.3), "#20252c")
    c.line(box(0.5, 6.4, 101.6, 2.6, 0.3), "#7c8798" if dark else "#000000", 0.3)


BY_NAME = [
    (SOCKET_ROW.pattern, ((0, 0, 52, 12.8), _sockets)), (PIN_STRIP.pattern, ((0, 0, 102.6, 12.5), _strip)), (r"\b(your|own) (circuit )?boards?\b|\bcircuit board(?=, \d|$)", ((0, 0, 61, 47), _own_board)),
    *(ENDS := [(r"\bservo\b.*\bcable|\b5515\b", ((-4, 2, 81, 20), _servo_adapter)), (r"\b17261\b|\bcable\b.*\bfour (single )?sockets\b|" + SMALL_TO.format(r"sockets?\b|female"), ((2, 1, 69, 28), lambda c, dark: _strands(c, dark, ("black", "red", "blue", "yellow"), "plug", "socket"))), (r"\b17912\b|\bcable\b.*\bfour (single )?pins\b|" + SMALL_TO.format(r"(?:(?<!-)\bpins\b)|\bmale"), ((2, 1, 75, 28), _plug_to_pins))]),  # how these end is known
    (r"\bsoldering iron", ((-5, 3, 69, 21), _iron)), (r"\bwire stripper", ((0, 1, 59, 22), _stripper)), (r"\bwire cutter", ((0, 1, 48, 22), _cutter)), (r"\bheat.?shrink", ((1, 1, 50, 26), _shrink)), (r"^solder\b", ((1, 1, 53, 38), _solder)),
    *((rf"\bhook-?up wire\b.*\b{color}\b", ((3, 2, 65, 31), lambda c, dark, color=color: _hookup(c, dark, color))) for color in ("red", "black", "yellow", "green", "blue", "white", "orange", "purple", "brown", "gray")), (r"\bhook-?up wire", DRAWINGS["wires"]),
    (r"\bscrewdriver", ((0, 3, 62, 14), _screwdriver)), (r"\bhex key", ((0, 0, 60, 26), _hex_key)), (r"\bdrill bit", ((0, 3, 65, 10), _drill_bit)), (r"\bwrench", ((0, 0, 60, 19), _wrench)), (r"\bjumper", DRAWINGS["jumper_wires"]), (r"\bcharger|power supply|adapter", DRAWINGS["charger"]), (r"\bscrews?\b", DRAWINGS["screws"]), (r"\bservo arm", ((0.5, 1.5, 47, 38.5), _servo_arms)),
    (r"\busb\b.*\bcable", DRAWINGS["usb_cable"]),
    (r"^(?!.*(socket|pin\b|pins\b(?! at))).*\b(qwiic|stemma)\b.*\bcable|^(?!.*\b(sockets?|pins|usb)\b).*\bsmall\b.*\bcables?\b", DRAWINGS["plug_to_plug"]), (r"\bcable\b", DRAWINGS["plug_to_sockets"]), (r"^(?!.*(holder|box|case|pack)).*\bAAA?\b.*\bbatter(y|ies)\b", ((0.5, 0.5, 58.6, 18), _cell)), (r"\bcoin (battery|cell)|\bcr\W?1220", ((0.5, 0.5, 29, 29), _coin)), (r"\bbatter", DRAWINGS["battery_box"]), (r"\b(tube|hose)\b", DRAWINGS["tube"]), (r"\bmagnets?\b", DRAWINGS["magnets"]),
    (r"\btape\b", DRAWINGS["tape"]),
]


def _by_name(name):
    if RESISTOR.search(name):
        return (0, 2, 60, 16), lambda c, dark: _resistor(c, dark, stripes(name))
    return next((what for pattern, what in BY_NAME if re.search(pattern, name, re.I)), None)


# What the list counts beside its picture is drawn as often as it says, up to four, and any more of it once.
WIDE = {_screws: lambda many: (1, 0.5, 13 * many - 5, 17.5), _jumper_wires: lambda many: (-4, 2, 75, 7 * many - 1)}


class Named:
    """nurb's own drawing of a thing by its name, at whatever size it is asked for."""

    def __init__(self, name, many=1):
        self.what = _by_name(name)
        if self.what and self.what[1] in WIDE:
            draw, many = self.what[1], many if many <= 4 else 1
            self.what = WIDE[draw](many), lambda c, dark: draw(c, dark, many)

    def pixels(self, width, height, dark=False, scale=2.0):
        canvas = Canvas(width, height)
        if self.what:
            (x, y, w, h), draw = self.what
            k = min((width - 4) / w, (height - 4) / h)
            with canvas.moved(k, 0, 0, k, width / 2 - (x + w / 2) * k, height / 2 - (y + h / 2) * k):
                draw(canvas, dark)
        return canvas.pixels(scale)
