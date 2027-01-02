"""The photo of a certain product on the first list, from the page it was looked up on.

`products.py` has opened that page and kept the pictures it names for this one product. nurb fetches the first that will do the
way pages.py opens a page: only public https, no cookies, no name of anybody, and drawn anew in a process that has no network and no
files. What comes out is made into one size here, so that all of them lie on the same tile. A photo is shown only when the page is
surely about the very thing on the list: a kit, a pack or another version has its own looks, and a wrong photo sends somebody to buy
the wrong thing.

It is somebody else's photo. It lies beside its record in nurb's home, and only the page on this computer's own screen gets it. Nothing
that prints, shares, exports, publishes, syncs or sends to a phone may ask this file: tests/test_product_photos.py holds that.
"""

import concurrent.futures
import contextlib
import hashlib
import io
import logging
import pathlib
import re
import threading
import time

from PIL import Image, ImageChops

from . import pages, products, thing_names

MOST_BYTES = 5_000_000
READER = pathlib.Path(__file__).with_name("found_reader.py")  # the one that draws a photo anew, with no network and no files
SECONDS = 10
WIDE, HIGH = 124, 88  # of the tile, in px on the page
SHARP = 3
LEAST = 200  # px, of a photo that has anything to show
AGAIN = 86400  # before a page without a photo that will do is asked again
WHITE = 244  # the ground of a shop's photo is seldom all white

_lock = threading.Lock()
_asked, _held_back = set(), {}  # links whose photo is fetched, and link -> when to try again


# ---------------------------------------------------------------- whether it is this very thing

BUNDLE = re.compile(r"\b(kits?|bundles?|combos?|packs?|sets?|lots?|assort\w*|collection|refurbished|used|replacement|compatible|clone|(?:\d+) ?(?:pcs|pieces|x))\b", re.I)
VERSION = re.compile(r"\b(pro|plus|max|mini|micro|nano|lite|zero|ultra|se|xl|w|h|wh|rev\.? ?\w|v ?\d[\d.]*|mk ?\d|gen ?\d|(?<![\d.])\d(?![\d.])|pre-?soldered|soldered|headers?|antenna|external|waterproof|outdoor|deluxe|advanced|basic)\b", re.I)
ASIDE = re.compile(r"\s+[-–—|•:]\s+|\s*[,;(|]|\s+(?:for|with|from|by)\s", re.I)
SMALL = {"the", "and", "for", "with", "from", "board", "module", "breakout", "product", "original", "official", "genuine", "new", "small"}


def _words(text):
    """The words of a name in one way of writing: "SCD-41" and "SCD41" are the same."""
    return {re.sub(r"[^a-z0-9]", "", word) for word in re.findall(r"[a-z0-9][a-z0-9-]*", text.casefold())} - {""}


MAKERS = {"studio", "electronics", "industries", "systems", "semiconductor", "technology", "technologies", "instruments"}  # the second word of many of them


def _maker(words):
    """The words at the front that only say who makes it, when a model follows: shops leave them out. "Seeed" of "Seeed XIAO ESP32C3"."""
    model = lambda word: bool(re.search(r"\d", word) and re.search(r"[a-z]", word)) and not re.fullmatch(thing_names.SIZED, word)  # noqa: E731
    if len(words) < 2 or model(words[0]) or not any(map(model, words[1:])):
        return set()
    return {words[0]} | ({words[1]} & MAKERS)


def same(name, called):
    """Whether a page that calls its product `called` is surely about the thing a list calls `name`. What makes it another product for a
    price (products.another) does here too, and what only looks different comes on top: a pack, soldered pins, another antenna."""
    if not called or products.another({"name": name}, {"name": called, "numbers": [*_words(called)]}) or BUNDLE.search(called) and not BUNDLE.search(name):
        return False
    mine, theirs = _words(name), _words(called)
    first = ASIDE.split(name.strip(), maxsplit=1)[0]
    asked = {word for word in _words(first) if len(word) > 1 and word not in SMALL} | {word for word in mine if re.search(r"\d", word) and re.search(r"[a-z]", word) and not re.fullmatch(thing_names.SIZED, word)}
    asked -= _maker([re.sub(r"[^a-z0-9]", "", word) for word in re.findall(r"[a-z0-9][a-z0-9-]*", first.casefold())])
    flat = re.sub(r"[^a-z0-9]", "", called.casefold())
    if not asked or not all(word in theirs or len(word) > 4 and word in flat or word.removesuffix("s") in theirs for word in asked):
        return False
    version = lambda text: {re.sub(r"[\s.-]", "", found.casefold()) for found in VERSION.findall(ASIDE.split(text.strip(), maxsplit=1)[0])}  # noqa: E731
    return version(called) <= version(name) | mine


# ---------------------------------------------------------------- one photo


def tiled(jpeg):
    """That photo on a tile of one size, or None for one that can't be the product's. What lies on white is cut out to its edges and gets
    the same air as all others, and any other ground goes to the edges of the tile."""
    with Image.open(io.BytesIO(jpeg)) as image:
        image = image.convert("RGB")
    w, h = image.size
    if min(w, h) < LEAST or max(w, h) > 3.2 * min(w, h):  # a strip that wide is a shop's name
        return None
    size = WIDE * SHARP, HIGH * SHARP
    gray = image.convert("L")
    rim = [*gray.crop((0, 0, w, 2)).tobytes(), *gray.crop((0, h - 2, w, h)).tobytes(), *gray.crop((0, 0, 2, h)).tobytes(), *gray.crop((w - 2, 0, w, h)).tobytes()]
    if sum(value >= WHITE for value in rim) < 0.9 * len(rim):
        k = max(size[0] / w, size[1] / h)
        image = image.resize((round(w * k), round(h * k)), Image.LANCZOS)
        x, y = (image.width - size[0]) // 2, (image.height - size[1]) // 2
        out = image.crop((x, y, x + size[0], y + size[1]))
    else:
        there = ImageChops.difference(gray, Image.new("L", image.size, 255)).point(lambda value: 255 if value > 255 - WHITE else 0).getbbox()
        if there is None or (there[2] - there[0]) * (there[3] - there[1]) < 0.01 * w * h:
            return None  # nothing but white
        image = image.crop(there)
        k = min((size[0] - 20 * SHARP) / image.width, (size[1] - 14 * SHARP) / image.height)
        image = image.resize((max(1, round(image.width * k)), max(1, round(image.height * k))), Image.LANCZOS)
        out = Image.new("RGB", size, "white")
        out.paste(image, ((size[0] - image.width) // 2, (size[1] - image.height) // 2))
    done = io.BytesIO()
    out.save(done, "JPEG", quality=88, optimize=True)
    return done.getvalue()


NOT_IT = re.compile(r"logo|placeholder|no[-_]?image|no[-_]?photo|coming[-_]?soon|default[-_.]|blank\.|spacer", re.I)


def _shared(link, picture):
    """Whether another product of that shop has the very same picture: then it is the shop's and not the product's."""
    return any(one.get("link") != link and picture in one.get("pictures", ()) and one.get("name") != (products.kept(link) or {}).get("name") for one in products.every())


def _fetch(link):
    """Puts the photo of this page's product beside its record, or writes down that it has none that will do."""
    for picture in products.kept(link)["pictures"]:
        if NOT_IT.search(picture) or _shared(link, picture):
            continue
        jpeg = b""
        for address in dict.fromkeys((picture, re.sub(r"(?<!:)//+", "/", picture))):  # one shop writes a slash too many into all of them
            with contextlib.suppress(pages.Closed):
                jpeg = pages.apart(READER, pages.fetched(address, MOST_BYTES, SECONDS), SECONDS)
                break
        if jpeg.startswith(b"\xff\xd8\xff") and (tile := tiled(jpeg)):
            products.keep_photo(link, tile)
            products.change(link, photo={"link": picture, "width": WIDE, "height": HIGH}, photo_tried=None)
            return
    products.change(link, photo=None, photo_tried=time.time())


def _wanting(link):
    one = products.kept(link)
    return bool(one and one["pictures"] and not one["photo"] and time.time() - (one.get("photo_tried") or 0) > AGAIN)


def look(links, done=None):
    """Fetches in the background what photos these pages have and nobody has yet, and calls `done` after each."""
    with _lock:
        todo = [link for link in dict.fromkeys(links) if link not in _asked and _held_back.get(link, 0) < time.monotonic() and pages.may(link) and _wanting(link)]
        _asked.update(todo)

    def one(link):
        try:
            _fetch(link)
        except pages.Later:
            _held_back[link] = time.monotonic() + products.AGAIN
        except Exception:
            logging.getLogger("nurb").exception("a product's photo could not be fetched")
            products.change(link, photo_tried=time.time())
        finally:
            with _lock:
                _asked.discard(link)
            if done:
                done()

    def all_of():
        with concurrent.futures.ThreadPoolExecutor(4) as several:
            list(several.map(one, todo))

    if todo:
        threading.Thread(target=all_of, name="photos", daemon=True).start()
    return len(todo)


def address(record):
    """Where the page gets it: a new photo has a new address, because the page keeps what it has."""
    file = products.photo_file(record["link"])
    return f"/api/products/{file.stem}.jpg?v={hashlib.sha256(record['photo']['link'].encode()).hexdigest()[:8]}"


def coming(link):
    """Whether its page is being read or its photo fetched."""
    with _lock:
        return link in _asked or products.looking(link)


def hoped(names, links):
    """Those of these pages that are surely about the thing, or that nobody has read yet."""
    return [link for link in links if not (one := products.kept(link)) or not one.get("read") or any(same(name, one["name"]) for name in names)]


def of(names, links, currency=None):
    """The record whose photo belongs to the thing with one of these names, or None."""
    sure = [link for link in hoped(names, links) if products.kept(link)]
    return products.pictured(sure, currency) if sure else None
