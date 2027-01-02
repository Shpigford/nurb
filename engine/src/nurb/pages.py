"""Opening the pages a design takes its numbers from: for an agent that reads them (read_page.py), and after a build in the
background, to find the words it quotes.

A design can come from a stranger, so nurb opens only links that an agent wrote on this computer,
or that stood in a project when the person approved it. Any other one, like one that came by sync,
is left alone and nothing is said. What it opens is public and https, at the first address and at
every one it is sent on to, and the address is checked at the moment of connecting. No cookies, no
name of anybody. What it reads is kept on this computer for a month, so a maker's site is asked once. Beside the words lies
the PDF or the picture itself, because most drawings have no words, and `looks.json` says which pages an agent has looked at.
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
MOST_KEPT = 400_000_000  # bytes of PDFs and pictures
FEWEST_WORDS = 40  # a web page with less text writes itself in the browser, where nurb can't read it
LINK = re.compile(r"https://[^\s\"'<>\\)\]}]+")
ATTACHED = "attached:"  # a PDF from the chat, in place of a link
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


def _asked(data, **what):
    return json.loads(apart(READER, json.dumps(what).encode() + b"\n" + data, SECONDS))


def read(url, seconds=None):
    """What is on this page, as page_text.py says it, and the file as `bytes` when it has pages to look at. Raises Closed or Later."""
    data = fetched(url, seconds=seconds)
    said = _asked(data)
    if said["kind"] != "page":
        return {**said, "bytes": data}
    if len(said["text"].split()) < FEWEST_WORDS:
        raise Closed("it can't be read")
    return said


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


def _keep(url, seconds=None):
    """Opens this page and keeps what is there, also that it is closed. Raises Later."""
    try:
        said = {"url": url, "state": "ok", **read(url, **({"seconds": seconds} if seconds else {}))}
    except Closed as exc:
        said = {"url": url, "state": "closed", "why": str(exc)}
    data = said.pop("bytes", None)
    _write(_file(url), said)
    if data is not None:
        _keep_bytes(url, data)
    _make_room()
    return said


def _keep_bytes(url, data):
    """After its record, because a file without one is cleared away."""
    file = _file(url).with_suffix(".bin")
    file.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    scratch = file.with_suffix(".part")
    scratch.write_bytes(data)
    patiently(lambda: scratch.replace(file))


def attach(data):
    """Keeps a PDF from the chat. Returns what stands for its link."""
    link = f"{ATTACHED}{hashlib.sha256(data).hexdigest()[:12]}"
    _write(_file(link), {"url": link, "state": "ok"})  # its words come when somebody asks
    _keep_bytes(link, data)
    _make_room()
    return link


def opened(link, seconds):
    """What is on this page for an agent that waits, from what is kept or from the page itself. Raises Closed or Later."""
    file = _file(link)
    at, said = _written(link), _load(file, {})
    there = said.get("state") == "ok" and (said.get("kind") == "page" or file.with_suffix(".bin").is_file())
    if there and "rows" not in said:
        said = {"url": link, "state": "ok", **_asked(file.with_suffix(".bin").read_bytes())}
        _write(file, said)
    elif link.startswith(ATTACHED):
        if not there:
            raise Closed("it is no longer on this computer")
    elif not there and not (said.get("state") == "closed" and time.time() - at < AGAIN) or time.time() - at > KEPT["ok"]:
        said = _keep(link, seconds)
    if said["state"] != "ok":
        raise Closed(said["why"])
    return said


def picture(link, page, area=None):
    """One page of a PDF that is kept, or a part of it, as page_text.py draws it."""
    try:
        data = _file(link).with_suffix(".bin").read_bytes()
    except OSError:
        raise Closed("it is no longer on this computer") from None
    said = _asked(data, look={"page": page, **({"area": area} if area else {})})
    with _lock, contextlib.suppress(OSError):
        file = _folder() / "looks.json"
        looks = _load(file, {}, changing=True)
        seen = looks.pop(_named(link), {})
        seen[str(page)] = (seen.get(str(page), "") + ("a" if area else "w"))[-9:]
        _write(file, dict([*looks.items(), (_named(link), seen)][-500:]))
    return said


def looks(link):
    """{page: how an agent on this computer has looked at it, "w" for the whole page and "a" for a part of it}"""
    return {int(page): how for page, how in _load(_folder() / "looks.json", {}).get(_named(link), {}).items()}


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


def foreign(conn, project_id, link):
    """Whether this link stands in a design that nobody on this computer wrote or approved, and nobody here sent it."""
    if may(link):
        return False
    bare = re.split(r"[?#]", link)[0]
    texts = [row["source"] or "" for row in (*db.parts_of(conn, project_id), *(one for one in db.programs_of(conn, project_id) if db.came_in(conn, one["id"])))]
    texts += [bytes(row["content"]).decode("utf-8", "ignore") for row in db.project_files_of(conn, project_id) if row["path"].endswith(".py")]
    if not any(bare in text for text in texts):
        return False
    return conn.execute("SELECT 1 FROM messages WHERE project_id IN (?, ?) AND role = 'user' AND instr(content, ?) > 0", (project_id, db.LIBRARY_CHAT, bare)).fetchone() is None


def allow_project(conn, project_id):
    """The person approved this project as it stands."""
    for row in [*db.parts_of(conn, project_id), *db.project_files_of(conn, project_id)]:
        if "source" in row.keys():
            allow(row["source"])
        elif row["path"].endswith(".py"):
            allow(bytes(row["content"]).decode("utf-8", "ignore"))


def looked(record, project_id):
    """{(link, quote): "found", "missing" or "closed"} for what is known, and asks for the rest in the background.

    What stands in a drawing has its page as a third, (link, quote, page), and nurb can't find it among the words. It is
    "drawn" once an agent here has looked at that page twice, one time at a part of it alone, and else "unseen"."""
    wanted = {(link, *quote) for kind in record["devices"].values() for _, link, *quote in kind["sources"] if quote and (quotes.web(link) or link.startswith(ATTACHED))}
    if not wanted:
        return {}
    allowed, out = None, {}
    todo = list(wanted)
    while todo:
        row = link, quote, *drawn = todo.pop()
        file, at = _file(link), _written(link)
        if at is not None:
            key = link, quote, at
            if key not in _verdicts:
                page = _load(file, {})
                _verdicts[key] = "closed" if page.get("state") != "ok" else "found" if quotes.stands(quote, page.get("text", "")) or quotes.stands(quote, "\n".join(page.get("rows", ()))) else "missing"
                while len(_verdicts) > 2000:
                    _verdicts.pop(next(iter(_verdicts)))
            out[row] = _verdicts[key]
            if drawn and out[row] == "missing":
                how = looks(link).get(drawn[0], "")
                out[row] = "drawn" if len(how) > 1 and "a" in how else "unseen"
        if at is None or time.time() - at > KEPT["closed" if out[row] == "closed" else "ok"]:
            if allowed is None:
                allowed = set(_load(_folder() / "allowed.json", []))
            if _named(link) in allowed and not _want(link, project_id, at):
                todo.append(row)  # it came in this very moment
    return out


def look(rows, seconds):
    """The same for (link, quote) rows, or (link, quote, page), an agent on this computer just sent, waiting this long for the pages. What is missing from the answer nobody could look at."""
    allow(" ".join(row[0] for row in rows))
    record, ends = {"devices": {"it": {"sources": [("", *row) for row in rows]}}}, time.monotonic() + seconds
    while True:
        out = looked(record, "")
        with _lock:
            busy = any(row[0] in _waiting for row in rows)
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
            _keep(url)
        except Exception:  # no internet, or a full disk. Nobody hears of it, and it is tried again
            _held_back[url] = time.monotonic() + AGAIN
        with _lock:
            projects = _waiting.pop(url, ())
        for project_id in filter(None, projects):
            db.changed("project", project_id, project_id)


def _make_room():
    newest = lambda kind: sorted((file for file in _folder().glob(kind) if file.name not in ("allowed.json", "looks.json")), key=lambda file: -file.stat().st_mtime)  # noqa: E731
    for file in newest("*.json")[MOST_PAGES:]:
        file.unlink(missing_ok=True)
    size = 0
    for n, file in enumerate(newest("*.bin")):
        size += file.stat().st_size
        if size > MOST_KEPT and n or not file.with_suffix(".json").is_file():
            file.unlink(missing_ok=True)
