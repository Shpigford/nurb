"""Opening the pages a design takes its numbers from, after a build and in the background.

A design can come from a stranger, so nurb opens only links that an agent wrote on this computer,
or that stood in a project when the person approved it. Any other one, like one that came by sync,
is left alone and nothing is said. What it opens is public and https, at the first address and at
every one it is sent on to, and the address is checked at the moment of connecting. No cookies, no
name of anybody. What it reads is kept on this computer for a month, so a maker's site is asked once.
"""

import collections
import contextlib
import hashlib
import http.client
import ipaddress
import json
import pathlib
import re
import socket
import ssl
import subprocess
import sys
import threading
import time
import urllib.parse

from . import appcontainer, db, quotes, sandbox, with_engine
from .platform_support import kept_json, patiently

MOST_BYTES = 40_000_000
SECONDS = 60  # for all of it: a board's datasheet has 18 MB, and nobody waits for it
MOVES = 5
KEPT = {"ok": 30 * 86400, "closed": 86400}
AGAIN = 600  # seconds, after no internet
MOST_PAGES = 200
FEWEST_WORDS = 40  # a page with less text writes itself in the browser, where nurb can't read it
LINK = re.compile(r"https://[^\s\"'<>\\)\]}]+")
READER = pathlib.Path(__file__).with_name("page_text.py")


class Closed(Exception):
    """This page can't be read, now or tomorrow."""


class Later(Exception):
    """There is no internet, so nothing is known."""


# ---------------------------------------------------------------- one page


def _public(host):
    """An address of this host, once every one it has is a public one."""
    try:
        found = {ipaddress.ip_address(row[4][0].partition("%")[0]) for row in socket.getaddrinfo(host, 443, type=socket.SOCK_STREAM)}
    except (OSError, UnicodeError):
        raise Later(host) from None
    for address in found:
        inner = getattr(address, "ipv4_mapped", None) or getattr(address, "sixtofour", None) or address
        if not (address.is_global and inner.is_global) or address.is_multicast or address in ipaddress.ip_network("64:ff9b::/96"):
            raise Closed(f"{host} is not on the public internet")
    if not found:
        raise Later(host)
    return str(min(found, key=lambda a: (a.version, a)))


class _Line(http.client.HTTPSConnection):
    """Connects to the address that was checked, and to no other the name may lead to a moment later."""

    def __init__(self, host, address):
        super().__init__(host, 443, timeout=SECONDS, context=ssl.create_default_context())
        self.address = address

    def connect(self):
        self.sock = socket.create_connection((self.address, 443), self.timeout)
        self.sock = self._context.wrap_socket(self.sock, server_hostname=self.host)

    def cut(self):
        sock = self.sock
        if sock is not None:
            try:
                socket.socket.shutdown(sock, socket.SHUT_RDWR)
            except OSError:
                pass


def _bytes(url, most=None, seconds=None):
    ends = time.monotonic() + (seconds or SECONDS)
    for _ in range(MOVES + 1):
        at = urllib.parse.urlsplit(url)
        try:
            port = at.port
        except ValueError:
            port = -1
        if at.scheme != "https" or not at.hostname or port not in (None, 443) or at.username or at.password:
            raise Closed("only ordinary https pages are opened")
        host = at.hostname.encode("idna").decode() if not at.hostname.isascii() else at.hostname
        line = _Line(host, _public(host))
        # Each read has its own limit, and a page that trickles would never reach it.
        timer = threading.Timer(max(0.1, ends - time.monotonic()), line.cut)
        timer.daemon = True
        timer.start()
        try:
            path = urllib.parse.quote(urllib.parse.urlunsplit(("", "", at.path or "/", at.query, "")), safe="/%:=&?~#+!$,;'@()*[]")
            line.request("GET", path, headers={"User-Agent": "nurb (reads the numbers a design quotes)", "Accept": "*/*", "Accept-Encoding": "identity"})
            answer = line.getresponse()
            if answer.status in (301, 302, 303, 307, 308) and (to := answer.getheader("Location")):
                url = urllib.parse.urljoin(url, to)
                continue
            if answer.status != 200 or answer.getheader("Content-Encoding", "identity") != "identity":
                raise Closed(f"it answered {answer.status}")
            data = bytearray()
            while piece := answer.read(65536):
                data += piece
                if len(data) > (most or MOST_BYTES):
                    raise Closed("it is too big")
                if time.monotonic() > ends:
                    raise Closed("it takes too long")
            if answer.length or time.monotonic() > ends:  # cut off before its end
                raise Closed("it takes too long")
            return bytes(data)
        except (OSError, http.client.HTTPException, ValueError) as exc:
            if not _online():
                raise Later(host) from None
            raise Closed(type(exc).__name__) from None
        finally:
            timer.cancel()
            line.close()
    raise Closed("it sends you on and on")


def _online():
    try:
        socket.getaddrinfo("nurb.app", 443)
        return True
    except OSError:
        return False


def fetched(url, most=None, seconds=None):
    """What is at this address. Raises Closed or Later."""
    try:
        return _bytes(url, most, seconds)
    except Later:
        if _online():
            raise Closed("there is no such site") from None
        raise


def joined(page, link):
    """A link as it stands on that page, as a whole address, or None."""
    try:
        return urllib.parse.urljoin(page, link)
    except ValueError:
        return None


def apart(reader, data, seconds):
    """What this file of nurb's makes of these bytes, in a process of its own. Raises Closed."""
    try:
        if sys.platform == "win32" and sandbox.walled(wait=True):
            code, said = appcontainer.run([appcontainer.python()[0], "-P", str(reader)], data, seconds)
        else:
            code, said = with_engine.run(reader, data, seconds, alone="-P")
    except (subprocess.TimeoutExpired, OSError):
        raise Closed("it can't be read") from None
    if code:
        raise Closed("it can't be read")
    return said


def read(url):
    """The text of this page. Raises Closed or Later."""
    text = apart(READER, fetched(url), SECONDS).decode("utf-8", "replace")
    if len(text.split()) < FEWEST_WORDS:
        raise Closed("it can't be read")
    return text


# ---------------------------------------------------------------- what is kept, and who may ask

_lock = threading.Lock()
_waiting = collections.OrderedDict()  # url -> the projects that want it
_held_back = {}  # url -> when to try again
_worker = None
_verdicts = {}


def _folder():
    return db.home() / "sources"


def _file(url):
    return _folder() / f"{hashlib.sha256(url.encode()).hexdigest()[:32]}.json"


def _write(file, value):
    file.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    scratch = file.with_suffix(".tmp")
    scratch.write_text(json.dumps(value), encoding="utf-8")
    patiently(lambda: scratch.replace(file))


def _load(file, otherwise, changing=False):
    value = kept_json(file, otherwise, changing)
    return value if isinstance(value, type(otherwise)) else otherwise


def _named(url):
    return hashlib.sha256(url.encode()).hexdigest()


def allow(text):
    """Somebody here wrote this, or said yes to it: the links in it may be opened."""
    links = {_named(link.rstrip(".,;:")) for link in LINK.findall(text or "")}
    if not links:
        return
    with _lock, contextlib.suppress(OSError):  # without it nurb only opens fewer links
        file = _folder() / "allowed.json"
        allowed = _load(file, [], changing=True)
        if new := links - set(allowed):
            _write(file, [*allowed, *sorted(new)][-5000:])


def may(link):
    """Whether somebody here wrote this link, or said yes to it."""
    return _named(link) in _load(_folder() / "allowed.json", [])


def allow_project(conn, project_id):
    """The person approved this project as it stands."""
    for row in [*db.parts_of(conn, project_id), *db.project_files_of(conn, project_id)]:
        if "source" in row.keys():
            allow(row["source"])
        elif row["path"].endswith(".py"):
            allow(bytes(row["content"]).decode("utf-8", "ignore"))


def looked(record, project_id):
    """{(link, quote): "found", "missing" or "closed"} for what is known, and asks for the rest in the background."""
    wanted = {(link, quote[0]) for kind in record["devices"].values() for _, link, *quote in kind["sources"] if quote and quotes.web(link)}
    if not wanted:
        return {}
    allowed, out = None, {}
    todo = list(wanted)
    while todo:
        link, quote = todo.pop()
        file, at = _file(link), _written(link)
        if at is not None:
            key = link, quote, at
            if key not in _verdicts:
                page = _load(file, {})
                _verdicts[key] = "closed" if page.get("state") != "ok" else "found" if quotes.stands(quote, page.get("text", "")) else "missing"
                while len(_verdicts) > 2000:
                    _verdicts.pop(next(iter(_verdicts)))
            out[link, quote] = _verdicts[key]
        if at is None or time.time() - at > KEPT["closed" if out[link, quote] == "closed" else "ok"]:
            if allowed is None:
                allowed = set(_load(_folder() / "allowed.json", []))
            if _named(link) in allowed and not _want(link, project_id, at):
                todo.append((link, quote))  # it came in this very moment
    return out


def look(rows, seconds):
    """The same for (link, quote) rows an agent on this computer just sent, waiting this long for the pages. What is missing from the answer nobody could look at."""
    allow(" ".join(link for link, _ in rows))
    record, ends = {"devices": {"it": {"sources": [("", *row) for row in rows]}}}, time.monotonic() + seconds
    while True:
        out = looked(record, "")
        with _lock:
            busy = any(link in _waiting for link, _ in rows)
        if not busy or time.monotonic() > ends:
            return looked(record, "") if not busy else out
        time.sleep(0.1)


def waiting(project_id):
    """How many pages are still being opened for this project."""
    with _lock:
        return sum(project_id in projects for projects in _waiting.values())


def _written(url):
    try:
        return _file(url).stat().st_mtime
    except OSError:
        return None


def _want(url, project_id, had):
    """Has this page opened, unless it was written since whoever asks looked for it, which was at `had`: then it says False, and nobody opens it twice."""
    global _worker
    with _lock:
        if url not in _waiting and _written(url) != had:
            return False
        if _held_back.get(url, 0) > time.monotonic():
            return True
        _waiting.setdefault(url, set()).add(project_id)
        if _worker is None:
            _worker = threading.Thread(target=_work, name="sources", daemon=True)
            _worker.start()
        return True


def _work():
    global _worker
    while True:
        with _lock:
            url = next(iter(_waiting), None)
            if url is None:
                _worker = None
                return
        try:
            try:
                _write(_file(url), {"url": url, "state": "ok", "text": read(url)})
            except Closed as exc:
                _write(_file(url), {"url": url, "state": "closed", "why": str(exc)})
            _make_room()
        except Exception:  # no internet, or a full disk. Nobody hears of it, and it is tried again
            _held_back[url] = time.monotonic() + AGAIN
        with _lock:
            projects = _waiting.pop(url, ())
        for project_id in filter(None, projects):
            db.changed("project", project_id, project_id)


def _make_room():
    kept = sorted((file for file in _folder().glob("*.json") if file.name != "allowed.json"), key=lambda file: -file.stat().st_mtime)
    for file in kept[MOST_PAGES:]:
        file.unlink(missing_ok=True)
