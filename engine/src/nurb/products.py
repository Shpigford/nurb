"""The pages of products in shops, each opened once and kept as one record: what it is called, its pictures, and what it costs.

Whoever designs names the pages, up to three of one product, the best first. nurb opens them side by side the way pages.py opens a
page: only links an agent wrote on this computer or that were approved here, only public https, no cookies, no name of anybody.
What came back is read in a process of its own (product_reader.py).

    {"link", "name", "photo", "pictures", "sizes", "price": {"amount", "currency", "for", "stock"}, "why", "read", "tried"}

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
        now = {"link": link, "name": None, "photo": None, "pictures": [], "sizes": [], "price": None, "why": None, **(kept(link) or {}), **fields}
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


def look(links, done=None):
    """Reads in the background, side by side, which of these pages nobody read today, and calls `done` after each. Returns how many."""
    with _lock:
        todo = [link for link in dict.fromkeys(links) if link not in _asked and _held_back.get(link, 0) < time.monotonic() and not _today(link) and pages.may(link)]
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


# ---------------------------------------------------------------- which of its pages counts


def best(links, currency=None):
    """The record whose price counts: in their own money, then one that has it there, then the order of whoever named the pages,
    and never the cheapest. None while a page that would come before it is read for the first time, so no price is swapped for another."""
    found = []
    for n, link in enumerate(links):
        one = kept(link)
        if one is None and looking(link):
            found.append(((False, False, n), None))
        elif one and one["price"]:
            found.append(((currency is not None and one["price"]["currency"] != currency, one["price"]["stock"] == "out", n), one))
    return min(found, key=lambda row: row[0])[1] if found else None


def pictured(links, currency=None):
    """The record whose photo counts: the one of the price when that has a photo, and else the first page that has one."""
    return next((one for one in (best(links, currency), *map(kept, links)) if one and one["photo"]), None)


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
