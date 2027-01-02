"""What an electronics project takes, on the stage before any part of it exists: what the person has, what they have
to get, and what is in every house.

The agent sends a short list, and it is kept as the chat's own line about it, so it is still there after a restart
and until the first shape. Nothing here says that somebody owns a thing on a guess: each one names where that is
known from, their own words, a photo they sent or what is saved in Settings.
"""

import hashlib
import json
import re

import numpy as np

from . import __version__, board_book, db, electronics, learned, own_board, part_face, part_pictures, product_photos, raster, step_tools, thing_names
from .canvas import Canvas

TOOL = "show_things_needed"
MOST = 16
HAVE, GET, HOUSE = "have", "get", "house"
WHERE = {HAVE: "they have it", GET: "to get", HOUSE: "in every house"}
COUNTS = ("", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten")
MAINS = re.compile(r"\b(mains|live wire|(1[012]0|2[2-4]0)\s?-?v(olts?|ac)?)\b", re.I)
FINISHED = re.compile(r"\b(charger|adapter|power supply|power bank|smart plug|plug pack)\b", re.I)
PHOTO = re.compile(r"\.(jpe?g|png|heic|heif|webp)$", re.I)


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
            thing = {**{key: value for key, value in thing.items() if key != "known"}, "face": face, "looked_up": True}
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
            if thing.get("looked_up"):
                row["looked_up"] = True
            if "known" not in row and (row.get("looked_up") or not part_pictures.named(name)):
                wrong += [f"{name}: {one}" for one in part_face.of({"name": name, "pins": {}, "face": row["face"]}).wrong]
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
    found = known_parts.numbered(name, thing["note"])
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


def read(things):
    """A list as it is kept, without what an older nurb took for another thing. It read "100 nF" and "100 ohm" as the number of
    a part it knows, and kept the capacitor as a gear motor with its picture and its price."""
    from . import known_parts

    return [{key: value for key, value in one.items() if key not in ("known", "face")} if known_parts.misread(one.get("known"), one["name"], one["note"]) else one for one in things]


def latest(conn, part):
    """(message id, things) last shown for a part that has no shape yet, or None."""
    row = conn.execute(
        "SELECT id, payload FROM messages WHERE project_id = ? AND json_extract(payload, '$.tool') = ? AND json_extract(payload, '$.for_part') = ?"
        " AND json_extract(payload, '$.things') IS NOT NULL ORDER BY sequence_number DESC LIMIT 1",
        (part["project_id"], TOOL, part["id"]),
    ).fetchone()
    return (row["id"], read(json.loads(row["payload"])["things"])) if row else None


def last_shown(conn, project_id):
    """The newest list in a project, or None. The agent that designs is often another one than showed it."""
    row = conn.execute(
        "SELECT payload FROM messages WHERE project_id = ? AND json_extract(payload, '$.tool') = ? AND json_extract(payload, '$.things') IS NOT NULL ORDER BY sequence_number DESC LIMIT 1",
        (project_id, TOOL),
    ).fetchone()
    return read(json.loads(row["payload"])["things"]) if row else None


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
    from . import known_parts

    if any(kind.search(one["name"]) and kind.search(name) for kind in (SOCKET_ROW, PIN_STRIP)):
        return 1.0
    text, into = f"{one['name']} {one['note']}", _words(_plain(name))
    if one.get("known") not in (None, "cable"):  # the cable comes in lengths, each with a number of its own
        text += f" {electronics.known(one['known']).record['name']}"  # "Beeper" is what the design calls a buzzer
    if re.search(r"\bcable\b", name, re.I) and "charger" not in name.lower() and "charger" in text.lower() and not re.search(r"\bcable\b", text, re.I):
        return 0.0  # who has a charger may still need the cable
    if known_parts.shop_numbers(text) & known_parts.shop_numbers(name):
        return 2.0
    mine = {w for w in _words(_plain(MANY.sub("", one["name"]).split(",")[0])) if not w[0].isdigit()}
    share = len(mine & into) / len(mine) if mine else 0.0
    return share + 0.1 * bool(_lengths(text) & _lengths(name)) + 0.1 * bool(known_parts.values(text) & known_parts.values(name)) if share >= 0.5 else 0.0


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
    return read(json.loads(row["things"])) if row else None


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


def _version(thing):
    """The app keeps a picture for a year under its address, so what is drawn anew needs another one."""
    return hashlib.sha256(json.dumps([__version__, thing], sort_keys=True).encode()).hexdigest()[:12]


def _product(thing):
    """(the names a page may have for it, its pages) of a certain product, whose photo says more than a drawing. None for what nurb draws by its name."""
    links, part = thing.get("pages"), thing.get("known")
    if not links or (part in part_pictures.KNOWN or "face" not in thing if part else thing_names.kind(thing["name"]) and not thing.get("looked_up")):
        return None
    return [thing["name"], *([electronics.known(part).record["name"]] if part else [])], links


def _photo(thing):
    """{"photo": where the page gets the photo of this very product, None while it may still come}, and nothing for a thing without one.
    The photo is somebody else's and only for the screen of this computer, so no other picture of a thing is ever made from it."""
    if not (product := _product(thing)):
        return {}
    if found := product_photos.of(*product):
        return {"photo": {"url": product_photos.address(found), "width": found["photo"]["width"], "height": found["photo"]["height"]}}
    return {"photo": None} if any(map(product_photos.coming, product_photos.hoped(*product))) else {}


def of(conn, part):
    """What the page draws for this part, or None."""
    found = latest(conn, part)
    if found is None:
        return None
    message, things = found
    product_photos.look([link for one in things if (product := _product(one)) for link in product_photos.hoped(*product)], lambda: db.changed("project", part["project_id"], part["project_id"]))
    return {"id": message, "words": words(things), "groups": [
        {"title": group["title"], "things": [
            {"name": one["name"], "note": one["note"], **({"url": f"/api/needed/{message}/{n}.png?v={_version(one)}", "width": found.size[0], "height": found.size[1]} if (found := shown(one)) else {}), **_photo(one)} for n, one in group["things"]
        ]} for group in groups(things)
    ]}


# ---------------------------------------------------------------- the pictures


def shown(thing):
    """The picture of a thing, or None for one that nobody has a picture of, which then stands there with its name alone. What it
    is called decides, the same as in the list of Assemble. What the agent wrote of its looks comes after that, and only when
    somebody would know the thing by it. What the agent picked among nurb's drawings counts only for a name that tells nurb
    nothing: it said "wires" of solder, because solder wasn't among them."""
    if part := thing.get("known"):
        return part_pictures.known(part) or (part_pictures.board(thing["face"], thing["name"]) if "face" in thing else part_pictures.named(electronics.known(part).record["name"]))
    face = thing.get("face")
    told = face and part_pictures.tells(face)
    if thing.get("looked_up") and told:
        return part_pictures.board(face, thing["name"])
    if found := part_pictures.named(thing["name"]):
        return found
    if told:
        return part_pictures.board(face, thing["name"])
    return None if thing_names.kind(thing["name"]) else part_pictures.drawn(thing.get("drawing"), thing["name"])


def picture(thing, dark=False, scale=2.0):
    """PNG bytes on nothing, or None."""
    found = shown(thing)
    return found and raster.encode_png(np.asarray(found.pixels(*found.size, dark, scale)))


class Named:
    """nurb's own drawing of a thing by its name, at whatever size it is asked for, and nothing for one without."""

    def __init__(self, name, many=1):
        from . import known_parts

        self.what = part_pictures.known(known_parts.numbered(name), name) or part_pictures.named(name, many)
        self.rather = self.what is not None and self.what.kind in part_pictures.RATHER

    def pixels(self, width, height, dark=False, scale=2.0):
        return self.what.pixels(width, height, dark, scale, among=True) if self.what else Canvas(width, height).pixels(scale)
