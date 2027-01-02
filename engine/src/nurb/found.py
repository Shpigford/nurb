"""A real product an agent looked up: the card "Is this the one?", and where each of its sizes is from.

A size somebody published is found, and that is not measured. It is kept with its page and as provisional until the person
says that this is their product, measures it, or a test print settles it. The one that decides the fit, the ones that pages
disagree on and the ones nobody publishes are asked for right after the yes. Its photo is in found_photo.py.

The number itself lies with the other measurements. The table `found` keeps beside it which product and page it is from,
and how far it is settled: found, yes, measured or tested. It never leaves this computer.
"""

import base64
import concurrent.futures
import json
import math
import re
import unicodedata
import urllib.parse

import mcp_types as types

from . import db, engine_run, found_photo, inches, pages
from .fit_tests import PRINTED, PROVENANCE

FOUND = "Found: "
SECONDS = 12  # for the pages, because the agent waits
# The best first: it is the one that counts while pages disagree.
SOURCES = {
    "maker_drawing": "the maker's drawing",
    "maker": "the maker's page",
    "standard": "the standard",
    "shop": "a shop",
    "other": "another website",
}
SEVERAL = {"shop": "shops", "other": "other websites"}
COUNTS = {2: "two", 3: "three", 4: "four"}
TESTED = re.compile(r"\b(?:test|tested|printed|print)\b", re.I)


def problem(products):
    """What the agent has to put right, or None."""
    for product in products:
        links = [product["link"], product.get("photo"), *(one["link"] for size in product["sizes"] for one in size["found"])]
        for link in filter(None, links):
            if urllib.parse.urlsplit(link).scheme != "https":
                return f"{link} is not an https link"
        names = [size["name"] for size in product["sizes"]]
        if len(set(names)) != len(names):
            return f"{product['name']} has two sizes of the same name"
        for size in product["sizes"]:
            if not size["found"] and not size.get("guess_mm"):
                return f"{size['name']} was not found, so it needs a guess_mm for somebody who can't measure it"
            for one in size["found"]:
                if not _says(one["quote"], one["value_mm"]):
                    return f"\"{one['quote']}\" doesn't say {one['value_mm']:g} mm, in mm, cm, inches or feet"
    return None


_NUMBER = re.compile(r"(?:(\d+)[\s-]+)?(\d+)\s*/\s*(\d+)|(\d+(?:[.,]\d+)?)|([½¼¾⅛⅜⅝⅞])")


def _says(quote, mm):
    """Whether one of the numbers in these words is this size."""
    for whole, over, under, plain, sign in _NUMBER.findall(quote):
        if plain:
            each = [float(plain.replace(",", "."))]
        elif sign:
            each = [unicodedata.numeric(sign)]
        else:
            each = [int(whole or 0) + int(over) / int(under)] if int(under) else []
        before = re.search(r"(\d+)\s*$", quote.split(sign)[0]) if sign else None  # 3½
        each += [each[0] + int(before[1])] if before else []
        if any(abs(one * unit - mm) <= max(0.06, 0.006 * mm) for one in each for unit in (1, 10, 25.4, 304.8)):
            return True
    return False


def _not_there(products):
    """The quotes that are not on their page, and the pages that nurb could not open."""
    rows = {(one["link"], one["quote"], *([one["page"]] if "page" in one else [])) for product in products for size in product["sizes"] for one in size["found"]}
    seen = pages.look(sorted(rows), SECONDS) if rows else {}
    return [row for row in seen if seen[row] in ("missing", "unseen")], sorted({link for (link, *_), what in seen.items() if what == "closed"})


def kept(product):
    """The product as the chat keeps it. Its photo's address is not in there."""
    return {
        **{key: product[key].strip() for key in ("name", "about", "link", "from")},
        "sizes": [
            {**{key: size[key] for key in ("name", "label", "measure")}, "found": sorted(size["found"], key=lambda one: list(SOURCES).index(one["from"])),
             "decides_fit": size.get("decides_fit") is True, "guess_mm": size.get("guess_mm")}
            for size in product["sizes"]
        ],
    }


def values(size):
    """Its sizes in mm: one, several when pages disagree by more than rounding, or none."""
    out = []
    for one in size["found"]:
        if all(abs(one["value_mm"] - other) > max(0.1, 0.005 * other) for other in out):
            out.append(one["value_mm"])
    return out


def to_measure(size):
    return size["decides_fit"] or len(values(size)) != 1


def _sources(size):
    kinds = [one["from"] for one in size["found"]]
    return [f"{COUNTS[kinds.count(kind)]} {SEVERAL[kind]}" if kind in SEVERAL and kinds.count(kind) > 1 else SOURCES[kind] for kind in dict.fromkeys(kinds)]


def _and(words):
    return " and ".join([", ".join(words[:-1]), words[-1]] if len(words) > 1 else words)


def _first(text):
    return text[:1].upper() + text[1:]


def source(size):
    """Where it is from, for the line under its name."""
    if not size["found"]:
        return "I didn't find it, so please measure it"
    told = _sources(size)
    if len(values(size)) > 1:
        who = _first(_and(told)) if len(told) > 1 else _first(re.sub(r"^\w+ (?=shops|other)", "", told[0]))
        return f"{who} disagree, so please measure it"
    return f"From {_and(told)}" + (". The fit depends on it" if size["decides_fit"] else "")


def how(size):
    """The same for the list of measurements, with the page."""
    both = values(size)
    where = f"{_and(_sources(size))}, {size['found'][0]['link']}"
    return FOUND + (f"{' or '.join(f'{one:g}' for one in both)} mm, sources disagree, {where}" if len(both) > 1 else where)


def why(size):
    both = values(size)
    if not both:
        return "I didn't find this one."
    if len(both) > 1:
        return f"I found {' or '.join(f'{one:g}' for one in both)} mm."
    return f"The fit depends on it. {_first(_sources(size)[0])} says {both[0]:g} mm."


def state(row):
    """How far this measurement is settled: "found", "yes", "measured" or "tested"."""
    if row["how"].endswith((PROVENANCE, PRINTED)):
        return "tested"
    if row["how"].startswith(FOUND):
        return "found" if row["provisional"] else "yes"
    if row["provisional"]:
        return "found"
    return "tested" if TESTED.search(row["how"]) else "measured"


def of(conn, project_id):
    """{measurement: row of the table `found`}, each with its state as of now."""
    now = {row["name"]: state(row) for row in db.measurements_of(conn, project_id)}
    rows = [dict(row) for row in conn.execute("SELECT * FROM found WHERE project_id = ?", (project_id,))]
    with db.transaction(conn):
        for row in rows:
            if now.get(row["measurement"], row["state"]) != row["state"]:
                row["state"] = now[row["measurement"]]
                conn.execute("UPDATE found SET state = ? WHERE id = ?", (row["state"], row["id"]))
    return {row["measurement"]: row for row in rows}


def _now(size, row):
    """A confirmed product's size as it is on file today: ([mm], what is known about it)."""
    said = values(size)
    if row is None or row["unit"] != "mm":
        return said, "Not measured yet"
    mm, settled = float(row["value"]), state(row)
    if settled == "found":
        return (said, "Found, not measured yet") if row["how"].startswith(FOUND) else ([mm], "Not measured yet")
    if settled == "yes":
        return [mm], "Found, and you said it's this one"
    published = f". {_first(_sources(size)[0])} says {said[0]:g} mm" if len(said) == 1 and said[0] != mm else ""
    return [mm], ("Tested" if settled == "tested" else "You measured it") + published


def _at(one):
    """The page it is on. A browser opens a PDF right there."""
    return one["link"] + (f"#page={one['page']}" if "page" in one and "#" not in one["link"] else "")


def shown(card, on_file):
    """The card for the page, without its photos. `on_file` is {name: row} of the project's measurements."""
    yes = card["state"] == "yes"
    out = []
    for n, product in enumerate(card["products"]):
        rows = []
        for size in product["sizes"]:
            mm, note = _now(size, on_file.get(size["name"])) if yes and n == card["picked"] else (values(size), source(size))
            rows.append({"name": size["name"], "label": size["label"], "mm": mm, "note": note, "link": _at(size["found"][0]) if size["found"] else None, "open": len(mm) != 1})
        out.append({**{key: product[key] for key in ("name", "about", "link", "from")}, "sizes": rows})
    return {"type": "found", "state": card["state"], "picked": card["picked"], "products": out}


def for_page(conn, row, card):
    """The card of this message as the page draws it."""
    out = shown(card, {one["name"]: one for one in db.measurements_of(conn, row["project_id"])})
    for n, product in enumerate(out["products"]):
        product["photo"] = found_photo.where(row["project_id"], row["id"], n)
    return out


def in_words(products):
    """The card for a phone, which has none, and for whoever reads the chat without pictures."""
    first, *others = products
    lines = [f"**Is this the one?** {first['name']}, {first['about']}", ""]
    for size in first["sizes"]:
        both = values(size)
        lines.append(f"- {size['label']}: {' or '.join(f'{one:g}' for one in both) + ' mm' if both else 'not found'}. {source(size)}.")
    if others:
        lines += ["", f"Or is it {' or '.join(one['name'] for one in others)}?"]
    return "\n".join([*lines, "", "Say yes, or what's different."])


# ---------------------------------------------------------------- asking and answering

ASKED_NOTE = (
    "Look at the photo: when it shows another product, or several, call this again with a better photo, or with photo empty for none. "
    "The person sees the card with the photo, the sizes and where each is from, and presses yes or says what's different. So "
    "do not repeat it or ask again: say in one sentence which size the fit depends on and why, and end your turn without building. If they "
    "also have to measure something of their own, ask for it now with ask_measurement. After a yes nurb writes the sizes "
    "down under these names and asks them itself to measure what is unsure, and then you hear of all of it at once: read "
    "it with read_measurements. If they answer in words instead, like \"yes\" on a phone, call this again with only confirmed."
)
FOUND_NOTE = (
    "Sizes that begin with \"Found\" and are provisional are not measured. Before the final print, the one that decides the fit "
    "has to be measured or tested: read_guide(topic=\"fit-tests\") and offer a small test print of just that spot."
)


def _cards(conn, project_id, part=None):
    """The cards of a conversation, with what is on them. `part` is as in mcp_server, and None is every chat."""
    from . import mcp_server as server

    rows = conn.execute(
        "SELECT id, part, payload, sequence_number FROM messages WHERE project_id = ?"
        " AND json_extract(payload, '$.type') = 'found' ORDER BY sequence_number, created_at",
        (project_id,),
    ).fetchall()
    return [(row, json.loads(row["payload"])) for row in rows if part is server.ALL_CHATS or server._question_owner(row) == part]


def _open(conn, project_id, part):
    return [(row, card) for row, card in _cards(conn, project_id, part) if card["state"] == "open"]


def _settle(conn, card_id, **fields):
    with db.transaction(conn):
        row = conn.execute("SELECT project_id, payload FROM messages WHERE id = ?", (card_id,)).fetchone()
        conn.execute("UPDATE messages SET payload = ? WHERE id = ?", (json.dumps({**json.loads(row["payload"]), **fields}), card_id))
    db.changed("message", card_id, row["project_id"])


def close(conn, project_id, part, before=math.inf):
    """The conversation went on without an answer."""
    for row, _ in _open(conn, project_id, part):
        if row["sequence_number"] < before:
            _settle(conn, row["id"], state="dropped", told=True)


def waiting(conn, project_id, part):
    """For the agent: the products on the card that waits, or nothing."""
    cards = _open(conn, project_id, part)
    return {"is_this_the_one": [one["name"] for one in cards[-1][1]["products"]]} if cards else {}


def said(conn, project_id, part):
    """The yes that the agent has not heard of, for the message with the measured sizes."""
    lines = [(row["id"], card["line"]) for row, card in _cards(conn, project_id, part) if card.get("line") and not card.get("told")]
    for card_id, _ in lines:
        _settle(conn, card_id, told=True)
    return [line for _, line in lines]


def unlock(conn, project_id, plan):
    """A size from a page fixes nothing in a plan until somebody confirmed, measured or tested it, whatever the agent calls it."""
    open_ones = {row["name"] for row in db.measurements_of(conn, project_id) if row["provisional"] and row["how"].startswith(FOUND)}
    for size in plan["dimensions"]:
        if size["name"] in open_ones and size.get("source") != "asked":
            size.update(source="found", provisional=False)
            size.pop("locked", None)


def ask(conn, args, base_url):
    """The tool ask_found."""
    from . import around, mcp_server as server

    pid = server._project(conn, args["project_id"])["id"]
    part = server._ask_part(conn, pid)
    if meant := (args.get("confirmed") or "").strip().casefold():
        cards = _open(conn, pid, part)
        if not cards:
            raise server.Refused("No card waits for a yes. read_measurements has the sizes that are written down.")
        row, card = cards[-1]
        names = [one["name"] for one in card["products"]]
        picked = next((n for n, name in enumerate(names) if name.casefold() == meant), 0 if len(names) == 1 else None)
        if picked is None:
            raise server.Refused(f"confirmed has to be one of these: {'; '.join(names)}")
        asked = confirm(conn, pid, row["id"], picked, told=True)
        return server._ok({"confirmed": names[picked], "asked": asked, "note": f"{server.ASK_NOTE if asked else 'The sizes are written down: read_measurements.'} {FOUND_NOTE}"})
    given = args.get("products")
    if not given:
        raise server.Refused("Give products, the best match first, or confirmed when they said yes in words.")
    for product in given:
        for size in product["sizes"]:
            size["name"] = server._measurement_name(conn, pid, size["name"])
    if wrong := problem(given):
        raise server.Refused(wrong)
    if around.names(conn, pid) and any(len(ask := [size["name"] for size in kept(one)["sizes"] if to_measure(size)]) > around.MOST_ASKED for one in given):
        raise server.Refused(f"They would have to measure {', '.join(ask)}, and {around.MOST_ASKED} is the most before there is something to choose from. Keep the ones that decide the hook, and leave out the others that nobody publishes: nurb goes on with your guess, or work them out from what is published and give that with its source.")
    if any(row["sequence_number"] > server._last_said(conn, pid) for row in server._tool_cards(conn, pid, part)):
        raise server.Refused("The person has the card about their tools to answer first. End your turn, and call this after it.")
    best = given[0]["name"].strip(), given[0]["link"].strip()
    for _, card in _cards(conn, pid, part):
        if card["state"] == "yes" and best == _which(card["products"][card["picked"]]):
            raise server.Refused("They already said that this is the one, so don't ask again: read_measurements has its sizes.")
        if card["state"] == "different" and best in map(_which, card["products"]):
            raise server.Refused("They already said that this isn't quite it. Go by what they said is different.")
    with engine_run.store_released(), concurrent.futures.ThreadPoolExecutor(1) as beside:
        photos = beside.submit(found_photo.all_of, given)
        missing, closed = _not_there(given)
        photos = photos.result()
    if missing:
        raise server.Refused("These words are not on their page: " + "; ".join(f'"{quote}" on {link}' for link, quote, *_ in missing) + ". When they stand in a drawing there, look at it with read_page, the page and then the drawing alone with area, and give its page. Else quote what the page itself says, take the page that has the number, or leave it out: with found empty they measure it.")
    close(conn, pid, part)
    products = [kept(one) for one in given]
    card_id = server._record(conn, pid, "ask_found", in_words(products), f"asked whether it is {best[0]}", {"type": "found", "state": "open", "picked": 0, "products": products})
    found_photo.keep(conn, card_id, photos)
    db.changed("message", card_id, pid)
    said = server._ok({
        "asked": [one["name"] for one in products], "photos_of": [one["name"] for one, jpeg in zip(products, photos, strict=True) if jpeg],
        "they_measure_after_a_yes": [size["name"] for size in products[0]["sizes"] if to_measure(size)],
        **({"could_not_check": closed, "check_note": "nurb couldn't open these. If you didn't read the number on that very page, call this again without it."} if closed else {}),
        "note": ASKED_NOTE,
    })
    said.content += [types.ImageContent(type="image", data=base64.b64encode(jpeg).decode("ascii"), mime_type="image/jpeg") for jpeg in photos if jpeg]
    return said


def _which(product):
    return product["name"], product["link"]


def confirm(conn, project_id, card_id, picked=0, told=False, **answer):
    """The yes: writes down the sizes of that product and asks for the ones to measure. Returns their names. `told` says that
    the agent knows of it already."""
    from . import mcp_server as server

    row = conn.execute("SELECT part, payload FROM messages WHERE id = ?", (card_id,)).fetchone()
    card = json.loads(row["payload"])
    product, asked, answers = card["products"][picked], [], []
    unit = inches.written_in(db.said_in(conn, project_id)) or "mm"
    have = {one["name"]: one for one in db.measurements_of(conn, project_id)}
    with db.transaction(conn):
        for size in product["sizes"]:
            before = have.get(size["name"])
            # What somebody measured stays, whatever a page says.
            if before is not None and not before["provisional"] and not before["how"].startswith(FOUND):
                continue
            measure, both = to_measure(size), values(size)
            if both:
                answers.append(server._keep_answer(conn, project_id, row, size["name"], both[0], how(size), measure))
                conn.execute(
                    "INSERT OR REPLACE INTO found (id, project_id, name, measurement, state, link, says, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    (db.new_id(), project_id, product["name"], size["name"], "found" if measure else "yes", size["found"][0]["link"], source(size), db.now()),
                )
            if measure:
                server._retire_asks(conn, project_id, lambda ask, at, name=size["name"]: ask["name"] == name)
                question = {"name": size["name"], "label": size["label"], "measure": size["measure"], "why": why(size), "unit": unit,
                            "guess_mm": both[0] if both else size["guess_mm"], "state": "open", **({"found": how(size)} if both else {})}
                # Ordinary size cards, so that a phone has them too.
                db.add_message(conn, project_id, "assistant", None, {
                    "tool": "ask_measurement", "summary": f"asked for {size['name']}", "type": "ask", "ask": question, **({"scoped": True} if card.get("scoped") else {}),
                }, part=row["part"])
                asked.append(size["name"])
        _settle(conn, card_id, state="yes", picked=picked, told=told, line=f"Yes, it's the {product['name']}." if picked else "Yes, that's it.", **answer)
    server._rebuild_answers(conn, project_id, answers)
    return asked


def answer(conn, project_id, card_id, answer_id, picked=None, different=None):
    """The person's answer to that card. The first one wins, and the same one sent again gets the same reply."""
    from . import mcp_server as server

    with db.transaction(conn):
        row, card = next((one for one in _cards(conn, project_id, server.ALL_CHATS) if one[0]["id"] == card_id), (None, None))
        if row is None:
            raise LookupError("That question is no longer here.")
        if card.get("answer_id") == answer_id:
            return {"say": card.get("say")}
        if card["state"] != "open":
            raise LookupError("That question was already answered.")
        if different is not None:
            say = f"Something's different: {different}"
            _settle(conn, card_id, state="different", told=True, answer_id=answer_id, say=say)
            return {"say": say}
        if not 0 <= picked < len(card["products"]):
            raise ValueError("There is no such product on the card.")
        confirm(conn, project_id, card_id, picked, answer_id=answer_id)
        part = server._question_owner(row) if db.get_project(conn, project_id)["folder"] else server.ALL_CHATS
        asks = server._asks(conn, project_id, part)
        if any(ask["state"] == "open" for _, ask, _ in asks):
            return {"say": None}  # it goes along with the last size
        measured = [(ask_id, ask) for ask_id, ask, _ in asks if ask.get("line") and not ask.get("told")]
        say = "\n".join([*said(conn, project_id, part), *(ask["line"] for _, ask in measured)])
        for ask_id, _ in measured:
            server._settle_ask(conn, ask_id, told=True)
        _settle(conn, card_id, say=say)
    server._rebuild_answers(conn, project_id, [ask for _, ask in measured])
    return {"say": say}
