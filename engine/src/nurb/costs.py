"""What the things on a list cost today, for the stage, the shopping list and the printed steps.

A price is never kept with a list and never written by an agent: it is in the record of the page it stands on (products.py), which
stays on this computer. A list only has the links: those an agent named with `look_up_prices`, and the page of a part that nurb
knows. So whatever copies, publishes or sends a design has no price to take along.
"""

import json
import math
import re
import threading
import time

from . import circuit, db, known_parts, pages, products, region, thing_names

WAIT = 240  # seconds until a list stops waiting for an agent that says nothing: the searches of the trials took 1 minute
OWN_SECONDS, SECONDS = 6, 15  # how long a tool waits for the pages
MOST_PAGES = 6  # of two calls with three
SIGNS = {"USD": "$", "EUR": "€", "GBP": "£"}
DOLLARS = {"AUD", "CAD", "HKD", "NZD", "SGD"}
ONCE = r"^solder\b(?!ing)|(?<!to )\bsolder\s*(,|$)"
# What else is bought for nearly every one of these, and a page that sells it: (its name, what its name or the line below has to say too, the page).
SUPPLIES = [(re.compile(name, re.I), re.compile(also, re.I), f"https://www.adafruit.com/product/{number}") for name, also, number in (
    (r"\bmicro\W?usb\b.*\bcable|\bcable\b.*\bmicro\W?usb\b", "", 592), (r"\bcr\W?1220\b", "", 380), (r"\bscd\W?40\b", "", 5187), (r"^soft tube\b", r"\b6 mm\b", 4545),
    (r"\bjumper wires?\b", r"\bsockets? to sockets?\b|\bfemale\W+(to )?female\b", 1950), (r"\bjumper wires?\b", r"^(?!.*\b(both ends|pins? to pins?|male\W+(to )?male)\b)", 1954),
    (r"\bhook-?up wire\b", r"\bsolid\b", 1311), (r"\bhook-?up wire\b", "", 3111), (ONCE, r"\blead.free\b", 2473), (ONCE, "", 1886),
    (r"\bheat.?shrink\b", "", 344), (r"\bwire stripper", "", 147), (r"\bwire cutter", "", 152), (r"^small (phillips|flat) screwdriver$", "", 3284),
)]
LASTS = re.compile(rf"\bhook-?up wire\b|{ONCE}|\bheat.?shrink\b|\bwire (?:stripper|cutter)", re.I)  # they are there for the next project too
SCREWS = re.compile(r"(?!.*\b(with|for)\b)[^,]*\bscrews?\s*(,|$)", re.I)  # and no switch with three of them
# "3 AA batteries" are three of them, and "470 ohm resistor", "9 volt battery" and "60 LED strip" are one.
MANY = re.compile(
    rf"^(\d{{1,3}})\s+(?!(?:{thing_names.UNIT}|amps?|mah|watts?|kohms?|mohms?|kg|g|lb|oz|ml|l|[mg]?hz|[kmg]hz|bit|mil|degrees?|dof|pins?|ways?|ports?|channels?|poles?|positions?|holes?|points?|keys?|digits?|segments?|turns?|cells?)\b)"
    r"(?!(?:leds?|lights?|pixels?)\s+(?:strips?|rings?|stick|panel|matrix|string|bar)\b)", re.I,
)
IN_PACKS = re.compile(rf"\bjumper wires?\b|^small (?:phillips|flat) screwdriver$|{LASTS.pattern}", re.I)  # a list counts them one by one or by color, and one pack, set or tool has all of them


# ---------------------------------------------------------------- the pages of a thing


def own_page(thing):
    """The page nurb itself has for a part it knows or a supply, or None."""
    if thing.get("known") == "lithium":
        return known_parts.lithium_page(thing["name"], thing.get("note") or "")
    if page := known_parts.PAGES.get(thing.get("known")):
        return page
    if thing.get("known"):
        return None
    return next((page for name, also, page in SUPPLIES if name.search(thing["name"]) and also.search(f"{thing['name']}, {thing.get('note') or ''}")), None)


def _abroad():
    """Whether the shops of nurb's own pages take another money than theirs."""
    return region.currency() not in (None, "USD")


def _pages(thing):
    """(its pages, those of them nurb chose). At home nurb's own comes first: its price is on the stage at once, and a page that an
    agent names later doesn't swap it for another. Abroad it is only for what no shop there has."""
    own, named = own_page(thing), thing.get("pages", ())
    links = [*named, own] if _abroad() else [own, *named]
    return list(dict.fromkeys(filter(None, links))), ({own} if own else set())


def _bought(thing):
    return thing["where"] == "get" and not SCREWS.match(thing["name"])


def unknown(things):
    """The names an agent has to look for: nurb has no page for them, or only one in another country's money."""
    return [one["name"] for one in things if _bought(one) and not one.get("pages") and (_abroad() or not own_page(one))]


def read(things, done=None):
    """Has the pages of these things read, those that nobody read today."""
    links, own = [], set()
    for one in things:
        if one.get("where", "get") == "get":
            mine, sure = _pages(one)
            links, own = links + mine, own | sure
    products.look(links, done, own)
    return links


def record(thing):
    links, own = _pages(thing)
    return products.best(links, region.currency(), thing, own)


def wait_for(links, seconds):
    ends = time.monotonic() + seconds
    while time.monotonic() < ends and any(map(products.looking, links)):
        time.sleep(0.05)


# ---------------------------------------------------------------- a list that waits for its agent

_lock = threading.Lock()
_waiting = {}  # a list's message -> (its project, the clock that ends it)


def expect(message, project):
    """An agent was asked for the pages of this list. It ends by itself, because one without a search may never answer."""
    clock = threading.Timer(WAIT, over, (message,))
    clock.daemon = True
    with _lock:
        _waiting[message] = project, clock
    clock.start()


def over(message):
    with _lock:
        project, clock = _waiting.pop(message, (None, None))
    if project:
        clock.cancel()
        db.changed("project", project, project)


def turn_over(project):
    """Its agent stopped working here, so nothing more comes."""
    with _lock:
        theirs = [message for message, (of, _) in _waiting.items() if of == project]
    for message in theirs:
        over(message)


def waits(message):
    with _lock:
        return message in _waiting


# ---------------------------------------------------------------- in words


def money(amount, currency, about=False):
    """"$4.50", "9.50 SEK", and with `about` "$74"."""
    here = region.currency()
    sign = "$" if currency == here and currency in DOLLARS else "US$" if currency == "USD" and here in DOLLARS else SIGNS.get(currency)
    small = amount < 1 and round(amount, 2) != amount  # a resistor for $0.015
    said = f"{amount:g}" if small else f"{round(amount):,}" if about and amount >= 10 or amount == int(amount) and currency in ("JPY", "KRW", "HUF", "IDR", "VND", "CLP", "COP") else f"{amount:,.2f}"
    return f"{sign}{said}" if sign else f"{said} {currency}"


def day(at):
    then, now = time.localtime(at), time.localtime()
    if then[:3] == now[:3]:
        return "today"
    return f"{time.strftime('%B', then)} {then.tm_mday}{f', {then.tm_year}' if then.tm_year != now.tm_year else ''}"


def _packs(price, many):
    return math.ceil(many / price["for"])


def _count(name):
    return int(found[1]) if (found := MANY.match(name)) and not IN_PACKS.search(name) else 1


def included(things):
    """{a thing, by its name and line: the one before it on the list whose pack has it too}: three colors of wire are one set, and one small
    screwdriver has both ends."""
    first, out = {}, {}
    for one in things:
        if _bought(one) and IN_PACKS.search(one["name"]) and (found := record(one)):
            if (other := first.setdefault(found["link"], one)) is not one:
                out[one["name"], one["note"]] = other["name"]
    return out


def shown(thing, message=None, things=()):
    """What stands under a thing's name: {"price": …}, None while there is none, and nothing for what nobody buys."""
    if not _bought(thing):
        return {}
    found = None if waits(message) and thing["name"] in unknown([thing]) else record(thing)
    if found is None:
        return {"price": None}
    price, many = found["price"], _count(thing["name"])
    packs = _packs(price, many)
    each = packs * price["for"]
    return {"price": {"says": money(price["amount"] * packs, price["currency"]), "for": f"for {each}" if each > 1 else None, "sold_out": price["stock"] == "out",
                      "link": found["link"], "page": found["name"], "read": day(found["read"]), "with": included(things).get((thing["name"], thing["note"]))}}


def looking(things, message=None):
    """Whether a price may still come, so that the page can say so."""
    return waits(message) or any(products.looking(link) and products.kept(link) is None for one in things if _bought(one) for link in _pages(one)[0])


def _sum(rows, left, screws=False):
    """The line under a list: `rows` is [(record, how many, whether it lasts)], `left` the names without a price."""
    sums, lasts, seen = {}, {}, set()
    for found, many, stays in rows:
        if (stays or found.get("packed")) and found["link"] in seen:
            continue  # three colors of wire are in one set
        seen.add(found["link"])
        price, into = found["price"], lasts if stays else sums
        into[price["currency"]] = into.get(price["currency"], 0) + price["amount"] * _packs(price, many)
    if not rows:
        return None
    told = lambda those: circuit._and([money(amount, currency, about=True) for currency, amount in sorted(those.items(), key=lambda one: one[0] != region.currency())])  # noqa: E731
    line = f"About {told(sums or lasts)} to buy, without shipping{' and the screws' if screws else ''}."
    if sums and lasts:
        line += f" About {told(lasts)} more for wire, solder and their tools, if they aren't there yet: they last for many projects."
    return f"{line} Prices from {day(min(found['read'] for found, _, _ in rows))}.{f' Not counted: {circuit._and(left)}.' if left else ''}"


def told(things, message=None):
    """The same for the first list, or None while it is looking and when there is no price at all."""
    if looking(things, message):
        return None
    those = [(one, record(one)) for one in things if _bought(one)]
    rows = [({**found, "packed": IN_PACKS.search(one["name"])}, _count(one["name"]), bool(LASTS.search(one["name"]))) for one, found in those if found]
    return _sum(rows, [one["name"] for one, found in those if not found], any(one["where"] == "get" and SCREWS.match(one["name"]) for one in things))


# ---------------------------------------------------------------- the list of a finished design


def _thing(row, first):
    """A bought row of a design as a thing with pages: the one of the first list that it is, or the part nurb knows by that name."""
    from . import needed

    one = max(first or (), key=lambda one: needed._alike(one, row["name"]), default=None)
    if one and needed._alike(one, row["name"]) > 0 and one["where"] == "get":
        return {**one, "name": MANY.sub("", one["name"])}
    return {"name": row["name"], "note": "", "where": "get", **({"known": known} if (known := known_parts.called(row["name"])) else {})}


def of_rows(rows, first, done=None):
    """The rows of what a design takes, each bought one with its price, and whether one may still come."""
    things = [_thing(row, first) if row["how"] == "bought" and not row.get("have") and not row.get("board") and not SCREWS.match(row["name"]) else None for row in rows]
    read(list(filter(None, things)), done)
    out = []
    for row, thing in zip(rows, things):
        if thing and _pages(thing)[0]:
            found = record(thing)
            row = {**row, "price": found and {**found["price"], "link": found["link"], "page": found["name"], "read": found["read"], "packed": bool(IN_PACKS.search(row["name"])), "home": region.currency()}}
        out.append(row)
    return out, looking(list(filter(None, things)))


def on_paper(rows):
    """{"title", "text"} for the first page of the steps somebody prints at home, or None. A page that goes up never asks for it."""
    priced = [row for row in rows if row.get("price")]
    if not priced:
        return None
    left = [row["name"] for row in rows if row["how"] == "bought" and not row.get("have") and not row.get("price")]
    many = lambda row: 1 if row["price"]["packed"] else max(1, row["count"])  # noqa: E731
    each, seen = [], set()
    for row in priced:
        if not row["price"]["packed"] or row["price"]["link"] not in seen:
            each.append(f"{row['name']}: {money(row['price']['amount'] * _packs(row['price'], many(row)), row['price']['currency'])}")
        seen.add(row["price"]["link"])
    total = _sum([({"price": row["price"], **row["price"]}, many(row), bool(LASTS.search(row["name"]))) for row in priced], left)
    return {"title": "What it costs", "text": f"{total} {'; '.join(each)}."}


# ---------------------------------------------------------------- the tool look_up_prices

ASK = (
    "Now look up the pages of what is in look_up: search for all of them at once, side by side and never one after the other, in shops that deliver there, and then call look_up_prices once with up to 3 pages for each. "
    "These searches don't count among your three. The person sees the list meanwhile. When you can't search the web, call it with no things, and say no price."
)
RULES = (
    "nurb opens each page itself and takes a price only when it stands there for this very product. The page of this one product, never a list of results, a category, a marketplace or a price comparison. Small packs. "
    "Smaller electronics shops let nurb read their pages. Amazon, eBay, DigiKey, Mouser, Farnell, RS, Walmart, Home Depot and Best Buy don't. Only links you saw in a search or opened."
)


def asks(things):
    """For the agent that just showed a list: what it has to look up and where they buy, or nothing."""
    names = unknown(things)
    where = f"They buy in the country {region.country()}, in {region.currency()}." if region.currency() else "nurb doesn't know where they live, so take shops of the country their language suggests, or else US ones."
    return {"look_up": names, "where_they_buy": where} if names else {}


class Refused(ValueError):
    """What the agent has to put right."""


def name_pages(conn, message, given):
    """Puts the pages an agent named into the list. Returns its things."""
    payload = json.loads(conn.execute("SELECT payload FROM messages WHERE id = ?", (message,)).fetchone()["payload"])
    there = {one["name"].casefold(): one for one in payload["things"] if one["where"] == "get"}
    for one in given:
        if one["name"].strip().casefold() not in there:
            raise Refused(f"{one['name']} isn't among the things to get. These are: {'; '.join(row['name'] for row in there.values())}")
        if wrong := next((link for link in one["pages"] if not link.startswith("https://")), None):
            raise Refused(f"{wrong} is not an https link")
    pages.allow(" ".join(link for one in given for link in one["pages"]))
    for one in given:
        there[one["name"].strip().casefold()]["pages"] = list(dict.fromkeys([*one["pages"], *there[one["name"].strip().casefold()].get("pages", ())]))[:MOST_PAGES]
    with db.transaction(conn):
        conn.execute("UPDATE messages SET payload = ? WHERE id = ?", (json.dumps(payload), message))
    return payload["things"]


def keep_pages(before, things):
    """What was named for a thing on the list before goes along with it."""
    there = {(one["name"].casefold(), one["note"].casefold()): one["pages"] for one in before if one.get("pages")}
    for one in things:
        if one["where"] == "get" and (named := there.get((one["name"].casefold(), one["note"].casefold()))):
            one["pages"] = named


def why_not(thing):
    """Why this thing has no price, for the agent: what nurb found on each of its pages."""
    links, own = _pages(thing)
    return "; ".join(f"{link}: {'nurb could not read it' if one is None else one['why'] or products.another(thing, one)}" for link in links for one in [products.kept(link)]) or "nobody named a page"
