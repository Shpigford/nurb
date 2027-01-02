"""The pages of products in shops, each opened once and kept as one record: what it is called, its pictures, and what it costs.

Whoever designs names the pages, up to three of one product, the best first. nurb opens them side by side the way pages.py opens a
page: only links an agent wrote on this computer or that were approved here, only public https, no cookies, no name of anybody.
What came back is read in a process of its own (product_reader.py).

    {"link", "name", "photo", "pictures", "numbers", "sizes", "price": {"amount", "currency", "for", "stock"}, "why", "read", "tried"}

`why` says why there is no price, `read` when the page was read, and `tried` when it last couldn't be opened. The photo lies beside
the record, and whoever draws it says so with `change`. It is somebody else's. None of this is ever synced, shared, exported or
published, and a record nobody asked for in two months goes with its photo.
"""

import collections
import concurrent.futures
import hashlib
import json
import logging
import os
import pathlib
import re
import threading
import time

from . import db, pages
from .platform_support import kept_json, patiently

MOST_BYTES = 6_000_000
SECONDS = 8  # for one page: the slowest shop that answered took 3
AT_ONCE, FROM_ONE_SHOP, READ_AT_ONCE = 12, 3, 4
FRESH = 86400  # after that a page is read again when somebody looks
AGAIN = 600  # seconds, after no internet
UNUSED = 60 * 86400
READER = pathlib.Path(__file__).with_name("product_reader.py")

_lock = threading.Lock()  # for what is below, and for each change of a record
_asked, _held_back = set(), {}  # links being read, and link -> when to try again
_shops = collections.defaultdict(lambda: threading.Semaphore(FROM_ONE_SHOP))
_readers = threading.Semaphore(READ_AT_ONCE)


def _folder():
    return db.home() / "products"


def _file(link, kind="json"):
    return _folder() / f"{hashlib.sha256(link.encode()).hexdigest()[:32]}.{kind}"


def photo_file(link):
    """Where the photo of this product lies, when it has one."""
    return _file(link, "jpg")


def kept(link):
    """The record of this page, or None while nobody has read it."""
    found = kept_json(_file(link), {})
    return found if isinstance(found, dict) and found.get("link") == link else None


def every():
    """All records there are."""
    return [found for file in _folder().glob("*.json") if isinstance(found := kept_json(file, {}), dict)]


def keep_photo(link, jpeg):
    """Puts the photo beside its record, as a whole or not at all."""
    file = photo_file(link)
    scratch = file.with_suffix(".part")
    scratch.write_bytes(jpeg)
    patiently(lambda: scratch.replace(file))


def photo_named(key):
    """The photo with this name in its folder, or None."""
    try:
        return (_folder() / f"{key}.jpg").read_bytes()
    except OSError:
        return None


def change(link, **fields):
    """Puts these fields into the record, and leaves what others keep there. Without a record yet it begins one."""
    with _lock:
        now = {"link": link, "name": None, "photo": None, "pictures": [], "numbers": [], "sizes": [], "price": None, "why": None, **(kept(link) or {}), **fields}
        file = _file(link)
        file.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
        scratch = file.with_suffix(".tmp")
        scratch.write_text(json.dumps(now), encoding="utf-8")
        patiently(lambda: scratch.replace(file))
        return now


def _read(link):
    """Opens the page and keeps what it says. One that can't be opened keeps what it said before, with its day."""
    try:
        with _shops[link.split("/")[2]]:
            page = pages.fetched(link, MOST_BYTES, SECONDS)
        with _readers:
            said = json.loads(pages.apart(READER, link.encode() + b"\n" + page, SECONDS))
    except pages.Closed as exc:
        before = kept(link)
        change(link, **({"tried": time.time()} if before and before.get("read") else {"why": str(exc), "tried": time.time()}))
        return
    there = [whole for one in said["pictures"] if (whole := pages.joined(link, one)) and whole.startswith("https://")]
    change(link, **{**said, "pictures": there}, read=time.time(), tried=None)


def look(links, done=None, own=()):
    """Reads in the background, side by side, which of these pages nobody read today, and calls `done` after each. Returns how many.
    `own` are those that nurb itself names, which nobody has to allow."""
    with _lock:
        todo = [link for link in dict.fromkeys(links) if link not in _asked and _held_back.get(link, 0) < time.monotonic() and not _today(link) and (link in own or pages.may(link))]
        _asked.update(todo)

    def one(link):
        try:
            _read(link)
        except Exception as exc:
            _held_back[link] = time.monotonic() + AGAIN
            if not isinstance(exc, pages.Later):
                logging.getLogger("nurb").exception("a product's page could not be read")
        finally:
            with _lock:
                _asked.discard(link)
            if done:
                done()

    def all_of():
        with concurrent.futures.ThreadPoolExecutor(AT_ONCE) as several:
            list(several.map(one, todo))
        _make_room()

    for link in links:
        _used(link)
    if todo:
        threading.Thread(target=all_of, name="products", daemon=True).start()
    return len(todo)


def looking(link):
    """Whether this page is being read."""
    with _lock:
        return link in _asked


def _today(link):
    found = kept(link)
    return found is not None and time.time() - max(found.get("read") or 0, found.get("tried") or 0) < FRESH


# ---------------------------------------------------------------- whether it is the thing

MODEL = re.compile(r"(?<![\w.,])(?=(?:[\w-]*\d){2})(?=[\w-]*[A-Za-z])[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*|(?<![\w.,×-])\d{3,6}(?=\s*(?:[),;]|$))")
VALUE = re.compile(r"\d[\d-]*(?:x\d+)?(?:mm|cm|m|in|ft|v|ma|a|mah|w|k|r|ohms?|[uµμ]?f|nf|pf|awg|g|ml|hz|khz|mhz|ghz|pin|way|pack|pcs|leds?)?", re.I)
# What a page sells besides the thing, or in its place: (what nurb calls it, how a page says it, how a list does that means it).
MORE = [(called, re.compile(there, re.I), re.compile(listed or there, re.I)) for called, there, listed in (
    ("a kit", r"\b(?:kits?|bundle|bausatz|lernset)\b", r"\b(?:kits?|sets?|bundle|assortment|colou?rs|pack)\b"),
    ("a case", r"\b(?:case|enclosure|housing)\b|gehäuse\b", r"\b(?:case|enclosure|housing|box|holder)\b"),
    ("a holder", r"\b(?:holders?|mount|bracket)\b|(?<!sc)halter(?:ung)?\b", r"\b(?:holders?|mount|bracket|box|case|clip)\b"),
    ("a cable", r"\b(?:cables?|cord)\b|kabel\b", r"\b(?:cables?|cord|wires?|leads?)\b"),
    ("an adapter", r"\badapt[eo]r\b", r"\b(?:adapt[eo]r|supply|charger|jack|socket|plug|converter|terminals?)\b"),
)]
BESIDE = re.compile(r"\s(?:with|for|mit|für|incl|inkl|inklusive|including|w/)\b", re.I)
PICO = re.compile(r"\bpico\b(?:\s*(?P<two>2))?\s*(?P<radio>w(?!\w*t))?|\bpico(?P<two_>2)?(?P<radio_>w)?\b", re.I)
PINS = re.compile(r"\bpico\s*2?\s*w?h\b|\bheaders?\b|\bpins?\b|stiftleiste", re.I)
NO_PINS = re.compile(r"\b(?:without|no|ohne|sans)\s+(?:\w+\s+)?(?:headers?|pins?|stiftleiste\w*)", re.I)


FOR = re.compile(r"\s(?:for|für|pour|para|compatible with|kompatibel mit)\b", re.I)


def _flat(text):
    return re.sub(r"[^a-z0-9]", "", text.casefold())


def _next_to(model, page):
    """Another model of the same family in the page's name, like the ESP32S3 beside an ESP32C3: two in one, or not this one."""
    for other in (_flat(word) for word in MODEL.findall(page)):
        same = next((n for n, (a, b) in enumerate(zip(model, other)) if a != b), min(len(model), len(other)))
        if same >= 4 and model not in other and other not in model:
            return other
    return None


def another(thing, record):
    """Why this page sells another product than `thing` of a list ({"name", "note"}), or None. In doubt it is another one: the price of
    a kit, a case for it or the next version is no price of the thing."""
    listed, page = f"{thing['name']} {thing.get('note') or ''}", record["name"] or ""
    for model in MODEL.findall(thing["name"]):
        if not VALUE.fullmatch(model) or model.isdigit():
            word = model.replace("-", "").lower()
            # A shop calls the holder of a CR2032 one for 20 mm cells, which is what the first two digits say.
            cell = re.fullmatch(r"cr(\d\d)\d\d", word) if re.search(r"\bholder\b", listed, re.I) else None
            if not any(word in one if not word.isdigit() else word == one for one in [*record["numbers"], *([word] if cell and f"{cell[1]}mm" in record["numbers"] else [])]):
                return f"its page never names {model}"
            if not word.isdigit() and word in _flat(page):
                if word not in _flat(FOR.split(page, maxsplit=1)[0]):
                    return f"it is something for the {model}"
                if other := _next_to(word, page):
                    return f"its page also names {other}"
    if (mine := PICO.search(listed)) and (theirs := PICO.search(page)):
        which = lambda found: (bool(found["two"] or found["two_"]), bool(found["radio"] or found["radio_"]))  # noqa: E731
        pins = lambda text: bool(PINS.search(NO_PINS.sub("", text)))  # noqa: E731
        if which(mine) != which(theirs):
            return "it is another Pico"
        if pins(listed) != pins(page) and (pins(page) or not NO_PINS.search(listed)) and (pins(listed) or NO_PINS.search(listed)):
            return "it has its pins on" if pins(page) else "it comes without its pins"
    sold = BESIDE.split(page, maxsplit=1)[0]
    return next((f"it is {called}" for called, there, meant in MORE if there.search(sold) and not meant.search(listed)), None)


# ---------------------------------------------------------------- which of its pages counts


def best(links, currency=None, thing=None, own=()):
    """The record whose price counts: in their own money, then one that has it there, then the order of whoever named the pages,
    and never the cheapest. None while a page that would come before it is read for the first time, so no price is swapped for another.
    With `thing` only pages that sell that very thing count; those in `own` were looked at by hand."""
    found = []
    for n, link in enumerate(links):
        one = kept(link)
        if one is None and looking(link):
            found.append(((False, False, n), None))
        elif one and one["price"] and (thing is None or link in own or not another(thing, one)):
            found.append(((currency is not None and one["price"]["currency"] != currency, one["price"]["stock"] == "out", n), one))
    return min(found, key=lambda row: row[0])[1] if found else None


def pictured(links, currency=None, thing=None, own=()):
    """The record whose photo counts: the one of the price when that has a photo, and else the first page that has one."""
    those = [one for one in map(kept, links) if one and (thing is None or one["link"] in own or not another(thing, one))]
    return next((one for one in (best(links, currency, thing, own), *those) if one and one["photo"]), None)


# ---------------------------------------------------------------- nothing stays forever


def _used(link):
    """Somebody looks at it. The time of the file says when that was last, and the record says when it was read."""
    try:
        if time.time() - _file(link).stat().st_mtime > FRESH:
            os.utime(_file(link))
    except OSError:
        pass


def _make_room():
    with _lock:
        for file in _folder().glob("*.json"):
            if time.time() - file.stat().st_mtime > UNUSED:
                file.unlink()
                file.with_suffix(".jpg").unlink(missing_ok=True)
