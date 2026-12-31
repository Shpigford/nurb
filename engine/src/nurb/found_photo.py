"""The photo of a product somebody has, for the card that asks whether it is the one.

nurb fetches it itself, the way pages.py opens a page: only public https, no cookies, no name of anybody. What comes back is
read in a process of its own that has no network and no files (found_reader.py), and only what that process drew anew is
shown. The photo is somebody else's, so it lies in a folder of its own in nurb's home. It is never synced, and nothing that
copies, exports, shares or publishes a design may read it.
"""

import concurrent.futures
import contextlib
import io
import logging
import pathlib
import time

from PIL import Image

from . import db, pages

MOST_BYTES = 5_000_000
SECONDS = 12  # for all of it, because the agent waits
WIDE = 400  # a smaller one only when there is no other
MOST_TRIES = 4
READER = pathlib.Path(__file__).with_name("found_reader.py")


def _drawn(data):
    """The photo as a JPEG and how wide it is, or the addresses of the pictures a page names as its own."""
    said = pages.apart(READER, data, SECONDS)
    if said.startswith(b"\xff\xd8\xff"):
        with Image.open(io.BytesIO(said)) as image:  # nurb's own by now
            return said, max(image.size), []
    return None, 0, said.decode("utf-8", "replace").split("\n")


def fetch(photo, page):
    """The photo at `photo`, or else the one that `page` names as its own. None when there is none to be had."""
    todo, seen, small = [link for link in (photo, page) if link], set(), (0, None)
    until = time.monotonic() + SECONDS
    while todo and len(seen) < MOST_TRIES and (left := until - time.monotonic()) > 1:
        link = todo.pop(0)
        if link in seen:
            continue
        seen.add(link)
        with contextlib.suppress(pages.Closed, pages.Later):
            jpeg, wide, more = _drawn(pages.fetched(link, MOST_BYTES, left))
            if wide >= WIDE:
                return jpeg
            small = max(small, (wide, jpeg), key=lambda one: one[0])
            todo = [address for one in more if (address := pages.joined(link, one))] + todo
    return small[1]


def all_of(products):
    """The photo of each product, or None, side by side. An empty `photo` says that it should have none."""
    def one(product):
        try:
            return None if product.get("photo") == "" else fetch(product.get("photo"), product["link"])
        except Exception:
            logging.getLogger("nurb").exception("a product's photo could not be fetched")
    with concurrent.futures.ThreadPoolExecutor(len(products)) as several:
        return list(several.map(one, products))


def _file(card_id, n):
    return db.home() / "found" / f"{card_id}-{n}.jpg"


def keep(conn, card_id, photos):
    folder = db.home() / "found"
    folder.mkdir(parents=True, exist_ok=True, mode=0o700)
    # The photos of chats that are gone go too.
    for file in folder.glob("*.jpg"):
        if conn.execute("SELECT 1 FROM messages WHERE id = ?", (file.stem.rpartition("-")[0],)).fetchone() is None:
            file.unlink(missing_ok=True)
    for n, jpeg in enumerate(photos):
        if jpeg:
            _file(card_id, n).write_bytes(jpeg)


def of(card_id, n):
    """The photo as a JPEG, or None."""
    with contextlib.suppress(OSError):
        return _file(card_id, n).read_bytes()


def where(project_id, card_id, n):
    """Where the page gets it. Another computer of theirs has none."""
    return f"/api/projects/{project_id}/found/{card_id}/{n}.jpg" if _file(card_id, n).is_file() else None
