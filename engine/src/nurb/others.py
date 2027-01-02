"""Other people's published projects: finding one, looking at it, and a copy of it in the library.

What is asked for goes over the private line, because only the app knows whether the site is open, and a press on Open can
build somebody else's code. The site is asked without a session, and never hears what tools somebody has or what they look
for: this computer goes through the newest projects itself.

The page can't load anything from another host. So the pictures come through here, and only ones a project named.
"""

import base64
import datetime
import functools
import hashlib
import io
import json
import re
import threading
import urllib.error
import urllib.parse
import urllib.request
import uuid

from . import cnc, cutter, db, laser, machines, owned, packing, pages, plain, private_line, project_files, published, published_plan, published_system, share, systems

TIMEOUT = 20
NAME = r"[a-z][a-z0-9-]{2,19}"
ENOUGH, PAGES = 12, 8  # projects that fit before one answer goes back, and pages of the site read for it at most
KEPT = 400  # addresses of pictures known at a time
OFFLINE = "nurb can’t reach nurb.app. Check your internet connection and try again."
GONE = "This project isn’t there any more. Whoever made it may have taken it down."
NEWER = "This project was made with a newer nurb. Update nurb, then open it again."
# Something larger than this nurb knows is from one that knows more.
LARGER = ("newer", "many", "big")
BROKEN = "This project didn’t arrive in one piece. Try again."

_pictures, _lock = {}, threading.Lock()  # {(project, a file's fingerprint or that of its address): (site, address)}


class _Stay(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *_):
        return None


_open = urllib.request.build_opener(_Stay).open


def _get(host, url, most, came=lambda bytes: None):
    """The bytes at an address, and `came` hears of each piece. Only https, except when the site itself is one on this computer."""
    if not url.startswith("https://") and not (host.startswith("http://") and urllib.parse.urlsplit(url).hostname in ("127.0.0.1", "localhost")):
        raise private_line.No(BROKEN, "address")
    try:
        with _open(urllib.request.Request(url, headers={"User-Agent": "nurb"}), timeout=TIMEOUT) as answer:
            data = bytearray()
            while len(data) <= most and (piece := answer.read(256 * 1024)):
                data += piece
                came(len(piece))
            data = bytes(data)
    except urllib.error.HTTPError as why:
        if why.code in (404, 410):
            # A link from before projects has no project behind it, and only this answer says so.
            raise private_line.No(GONE, "unknown" if why.code == 404 and _says(why) == "unknown" else "gone") from None
        raise private_line.No("nurb.app can’t show this right now. Try again in a few minutes.", "other") from None
    except OSError:
        raise private_line.No(OFFLINE, "offline") from None
    if len(data) > most:
        raise private_line.No(BROKEN, "big")
    return data


def _says(why):
    """The code of the site's no, or None."""
    try:
        said = json.loads(why.read(published.MB))
    except (OSError, ValueError):
        return None
    return said.get("code") if isinstance(said, dict) else None


def _ask(host, path):
    try:
        said = json.loads(_get(host, f"{host}/api/v1{path}", 4 * published.MB))
    except ValueError:
        said = None
    if not isinstance(said, dict):
        raise private_line.No(OFFLINE, "offline")  # a café's own page is an answer too
    return said


def _name(host, project, sha256, address):
    if isinstance(address, str):
        with _lock:
            _pictures.pop((project, sha256), None)
            _pictures[project, sha256] = host, address
            while len(_pictures) > KEPT:
                del _pictures[next(iter(_pictures))]


def named(host, whose, address):
    """A name of its own for each address, so a new picture never comes out of the page's cache as the old one."""
    name = hashlib.sha256(address.encode()).hexdigest()
    _name(host, whose, name, address)
    return name


def _maker(host, id, by):
    """Whoever made a project, with a name for their photo that `picture` knows. Without a photo the page has their letter."""
    by = by if isinstance(by, dict) else {}
    return {"name": _text(by.get("name")), "shown": _text(by.get("shown")) or _text(by.get("name")), "picture": named(host, id, by["picture"]) if isinstance(by.get("picture"), str) else None}


def _face(host, by):
    """Their photo for nurb's modal, small and in the answer itself, or None."""
    from PIL import Image

    address = by.get("picture")
    if not isinstance(address, str):
        return None
    try:
        data, _ = _picture(host, address) or (None, None)
        shot = data and Image.open(io.BytesIO(data)).convert("RGB")
    except (private_line.No, OSError, ValueError, Image.DecompressionBombError):
        return None
    if not shot:
        return None
    shot.thumbnail((104, 104))
    out = io.BytesIO()
    shot.save(out, "JPEG", quality=88)
    return f"data:image/jpeg;base64,{base64.b64encode(out.getvalue()).decode()}"


def _text(value, most=200):
    return value[:most] if isinstance(value, str) else ""


def _id(value):
    if not isinstance(value, str) or not re.fullmatch(r"[A-Za-z0-9]{10}", value):
        raise private_line.No(GONE, "gone")
    return value


# --- what somebody can make ---------------------------------------------------


def kind(name):
    """What a tool is, whatever it is called: a table saw and "Saw" are both a saw."""
    said = name.casefold()
    if re.search(r"3d[ -]?printer", said):
        return "printer"
    for one, words in (("cnc", cnc.MACHINE), ("laser", laser.LASER), ("cutter", cutter.CUTTER)):
        if words.search(said):
            return one
    # A drill bit is no drill, and a hole saw goes on one.
    return next((one for one, words in (("saw", r"(?<!hole )saw\b(?! ?blade)"), ("drill", r"\bdrill\b(?! ?bit)")) if re.search(words, said)), said.strip())


def mine():
    """The kinds of tools somebody has said they have. Empty while nurb knows of none."""
    have = owned.read()
    return {kind(one["name"]) for one in have["tools"]} | ({"printer"} if owned.has_printer(have) or machines.read() else set())


def can(project, have):
    """Is every tool this project names one they have? One nurb doesn't know counts as missing, unless theirs is called the
    same. A project that says nothing of what it takes doesn't fit, because nobody knows."""
    return bool(project["tools"] or project["made_with"]) and {kind(one) for one in project["tools"]} <= have


def _means(project, words):
    said = " ".join([project["title"], *project.get("names", ()), project["made_with"], project["by"]["shown"], project["by"]["name"], *project["tools"]]).casefold()
    return all(word in said for word in words)


# --- finding ------------------------------------------------------------------


def inventor(said):
    """Who had the idea of a system, as the site says it, or None."""
    return (_text(said["invented"].get("by"), 100) if isinstance(said.get("invented"), dict) else "") or None


def _card(host, one):
    if not isinstance(one, dict) or not re.fullmatch(r"[A-Za-z0-9]{10}", str(one.get("id"))) or not _text(one.get("title")):
        return None
    tile = named(host, one["id"], one["picture"]) if isinstance(one.get("picture"), str) else None
    return {
        "id": one["id"], "title": _text(one["title"]), "by": _maker(host, one["id"], one.get("by")),
        "tools": [_text(tool) for tool in one.get("tools") or () if isinstance(tool, str)], "made_with": _text(one.get("made_with")),
        "picture": tile, "photo": one.get("is_photo") is True, **({"system": True, "invented": inventor(one["system"])} if systems.OPEN and isinstance(one.get("system"), dict) else {}), **_designs(host, one),
    }


def _designs(host, one):
    """Of a project with many designs: what they are called, so that looking for one finds the project, and the pictures of the first six."""
    said = one.get("set")
    if not isinstance(said, dict):
        return {}
    its = lambda key: [text for text in said.get(key) or () if isinstance(text, str)]  # noqa: E731
    return {"names": [_text(name) for name in its("names")][:500], "pictures": [there for address in its("pictures")[:6] if (there := named(host, one["id"], address))]}


def find(about):
    """The newest projects from `next` on that fit: `words` to look for, and `mine` for only what their tools can make. `next`
    in the answer goes on from there, and is None at the end."""
    host, following = about["host"], about.get("next")
    words, have = _text(about.get("words")).casefold().split(), mine() if about.get("mine") else None
    fit = []
    for _ in range(PAGES):
        said = _ask(host, "/projects" + (f"?next={urllib.parse.quote(following, safe='')}" if following else ""))
        cards = [card for one in said.get("projects") or () if (card := _card(host, one))]
        fit += [card for card in cards if (have is None or can(card, have)) and _means(card, words)]
        following = said.get("next") if isinstance(said.get("next"), str) else None
        if not following or len(fit) >= ENOUGH:
            break
    return {"projects": fit, "next": following}


def _project(host, id, version=None):
    """(what the site tells of it, its list as nurb reads it)."""
    said = _ask(host, f"/projects/{id}" + (f"/versions/{version}" if version else ""))
    if said.get("shown") is not True or not isinstance(said.get("list"), dict):
        raise private_line.No(GONE, "gone")
    try:
        return said, published.read(json.dumps(said["list"]).encode()).said
    except published.Refused as why:
        raise private_line.No(NEWER if why.code in LARGER else BROKEN, why.code) from None


def _file(host, said, entry, came=lambda bytes: None):
    address = (said.get("addresses") or {}).get(entry["sha256"])
    if not isinstance(address, str):
        raise private_line.No(BROKEN, "missing")
    data = _get(host, address, entry["bytes"], came)
    try:
        published.same(entry, data)
    except published.Refused:
        raise private_line.No(BROKEN, "differs") from None
    return data


def look(about):
    """One project before somebody opens it: what it is, who made it, and its plan. A project without a plan, or with one
    from a newer nurb, is told by its list."""
    host, id = about["host"], _id(about.get("id"))
    said, listed = _project(host, id)
    files = {one["path"]: one for one in listed["files"]}
    plan = None
    if entry := files.get("plan.json"):
        try:
            plan = published_plan.read(_file(host, said, entry))
        except published.Refused:
            pass
    shown = next((one for one in listed["files"] if one["kind"] == "photo"), None) or files.get("picture.png")
    pictures = {path: one["sha256"] for path, one in files.items() if one["kind"] == "step"}
    for sha256 in [*pictures.values(), *([shown["sha256"]] if shown else [])]:
        _name(host, said["id"], sha256, (said.get("addresses") or {}).get(sha256))
    by, have = said.get("by") if isinstance(said.get("by"), dict) else {}, mine()
    # The plan says itself which of its tools is a saw. Bits and glue have no kind, and are never said to be here.
    needs = {one["name"]: one.get("kind") for one in plan.get("need", ())} if plan else {name: kind(name) for name in listed.get("tools") or ()}
    return {
        "id": _id(said.get("id")), "version": said.get("version"), "title": listed["title"], "about": listed.get("about") or "",
        "by": _maker(host, _id(said.get("id")), by),
        # The page of whoever made it, for the browser. The name goes into an address, so nothing else may be in it.
        "page": f"{host}/@{by['name']}" if re.fullmatch(NAME, _text(by.get("name"))) else None,
        "tools": listed.get("tools") or [], "pieces": listed.get("pieces") or [], "buy": listed.get("buy") or [], "plan": plan,
        "picture": shown and shown["sha256"], "photo": bool(shown and shown["kind"] == "photo"), "pictures": pictures,
        "have": [name for name, what in needs.items() if what in have],
        **({"system": listed["system"], "parts": _parts(host, id)} if systems.OPEN and "system" in listed else {}),
    }


def _parts(host, id):
    from . import system_open  # which needs this file

    return system_open.shown(host, id)


@functools.lru_cache(maxsize=200)
def _picture(host, address):
    data = _get(host, address, 8 * published.MB)
    known = next((media for head, media in ((b"\x89PNG", "image/png"), (b"\xff\xd8\xff", "image/jpeg"), (b"RIFF", "image/webp")) if data.startswith(head)), None)
    return (data, known) if known else None


def picture(project, sha256):
    """(bytes, media type) of a picture that a search or a look named, or None."""
    with _lock:
        found = _pictures.get((project, sha256))
    try:
        return _picture(*found) if found else None
    except private_line.No:
        return None


# --- opening ------------------------------------------------------------------


def questions(library):
    """`library` gives the connection, with the store's lock held."""

    coming = {}  # {a project: how much of it is here, of how much}

    def take(about):
        """A copy in the library, of the very version they looked at. It builds at once when its code is plain and this system
        opens such a one with a click. Otherwise the part asks "Trust and build" first, as after a link."""
        if about.get("how"):
            from . import system_open

            return system_open.take(library, about, coming)
        host, id, version = about["host"], _id(about.get("id")), about.get("version")
        if type(version) is not int:
            raise private_line.No(GONE, "gone")
        said, listed = _project(host, id, version)
        if (listed.get("system") or {}).get("whole") == published_system.SET:  # its own file has none of its designs
            from . import system_open

            return system_open.take(library, about | {"how": system_open.ALL}, coming)
        try:
            # The meshes of a large design lie beside it.
            files, wanted = {}, [one for one in listed["files"] if one["kind"] in ("design", "mesh")]
            coming[id] = here = {"got": 0, "all": sum(one["bytes"] for one in wanted)}
            for one in wanted:
                files[one["path"]] = data = _file(host, said, one, lambda bytes: here.update(got=here["got"] + bytes))
                published.look(one["kind"], one["path"], data)
            design = published.whole(files)
            if (design.get("fixed") is True) != (listed["kind"] == "fixed"):
                raise published.Refused("design", "kind")
            by = said.get("by") if isinstance(said.get("by"), dict) else {}
            origin = {"host": urllib.parse.urlsplit(host).netloc.lower(), "id": said["id"], "version": version, "title": listed["title"], "name": by.get("shown") or by.get("name"), "license": listed["license"]}
            at_once = plain.one_click(design)
            with library() as conn:
                # Called what it was called where they found it, and not by its maker's working name.
                project_id, name = share.land(conn, design | {"title": listed["title"]}, origin)
                db.rename_project(conn, project_id, listed["title"])
                if at_once:
                    db.open_behind_walls(conn, project_id)
                    pages.allow_project(conn, project_id)
        except published.Refused as why:
            raise private_line.No(NEWER if why.code in LARGER else BROKEN, why.code) from None
        except share.ShareError as why:
            raise private_line.No(str(why), "refused") from None
        finally:
            coming.pop(id, None)
        return {"project_id": project_id, "part": name}

    def where(about):
        """The page of a project somebody opened, to say there how it went."""
        said = _ask(about["host"], f"/projects/{_id(about.get('id'))}")
        address = said.get("address")
        if said.get("shown") is not True or not isinstance(address, str) or not address.startswith(f"{about['host']}/@"):
            raise private_line.No(GONE, "gone")
        return {"address": address}

    def maker(about):
        """Who made a project, for somebody who wants to follow them."""
        by = _ask(about["host"], f"/projects/{_id(about.get('id'))}").get("by")
        by = by if isinstance(by, dict) else {}
        if not re.fullmatch(NAME, _text(by.get("name"))):
            raise private_line.No(GONE, "gone")
        return {"name": by["name"], "shown": _text(by.get("shown")) or by["name"], "picture": _face(about["host"], by)}

    def card(about):
        """The same project for a window that asks something about it."""
        said, listed = _project(about["host"], _id(about.get("id")))
        return _about(about["host"], said, listed)

    return {"find": find, "found": look, "take": take, "coming": lambda about: coming.get(about.get("id")), "where": where, "maker": maker, "other": card}


def _about(host, said, listed):
    from . import publish_desk  # which needs this file

    by = said.get("by") if isinstance(said.get("by"), dict) else {}
    shown = _text(by.get("shown")) or _text(by.get("name"))
    entry = next((one for one in listed["files"] if one["path"] == "picture.png"), None)
    return publish_desk._card(listed["title"], f"Designed by {shown}" if shown else None, _file(host, said, entry)) | ({"by": {"shown": shown, "picture": _face(host, by)}} if shown else {})


def first(shown):
    return shown.split(" ")[0]


# --- how it went --------------------------------------------------------------

HOW = (("worked", "It worked"), ("changed", "With a change"), ("didnt", "It didn’t"))


def windows():
    """What somebody says of a project they built, for its page. A press there makes it public, so nurb's modal has it."""
    from . import publish_desk

    def made(about):
        host, id = about["host"], _id(about.get("id"))
        said, listed = _project(host, id)
        by = said.get("by") if isinstance(said.get("by"), dict) else {}
        mine, shown = by.get("name") == about["page"].rpartition("@")[2], _text(by.get("shown")) or _text(by.get("name"))
        whose = "your" if mine else f"{first(shown)}’s"

        def shows():
            own = [*packing._asked(private_line.ask, "GET", "/me/projects")["projects"], *packing._asked(private_line.ask, "GET", "/me/made")["builds"]]
            open_ = any(one.get("shown") is True or one.get("state") == "public" for one in own)
            return _made(whose, _about(host, said, listed), open_)

        def told():
            with publish_desk._said():
                return shows()

        return told, {"id": id, "version": said["version"], "host": host, "whose": whose}

    def say(that, act, words, stop, thing):
        again = lambda problem: _made(that["whose"], None, True) | {"kept": True, "problem": problem, "fields": _fields(that["whose"], words)}  # noqa: E731
        if words["how"] not in dict(HOW):
            return again("Pick one of the three first.")
        try:
            photo = packing.photo(base64.b64decode(words["photo"])) if words["photo"] else None
        except (published.Refused, project_files.Refused, ValueError) as why:
            return again(str(why))
        sha256 = photo and published.fingerprint(photo)
        body = {"version": that["version"], "how": words["how"], "note": words["note"].strip(), "photo": {"bytes": len(photo), "sha256": sha256} if photo else None}
        # The same words said twice, after an answer that got lost, are one thing said.
        key = str(uuid.uuid5(uuid.NAMESPACE_URL, json.dumps([that["host"], that["id"], body, datetime.date.today().isoformat()], sort_keys=True)))
        try:
            with publish_desk._said():
                told = packing._asked(private_line.ask, "POST", f"/projects/{that['id']}/builds", body, key)
                if told.get("missing") and not stop.is_set():
                    packing._asked(private_line.ask, "PUT", f"/builds/{told['id']}/files/{sha256}", photo)
        except private_line.No as why:
            return again(str(why))
        return {
            "account": True, "title": "Thank you!", "before": [[[f"A program checks it first. Then it’s on {that['whose']} page and on your profile. If it isn’t sure, a person looks, and you get an email.", False]]],
            "buttons": [{"act": "leave", "label": "Close", "look": "ink"}],
        }

    return {"made": (made, say)}


def _fields(whose, had):
    return [
        {"name": "how", "label": "How did it go?", "kind": "choice", "choices": HOW, "value": had.get("how")},
        {"name": "note", "label": "In your words, if you like", "kind": "area", "most": 500, "value": had.get("note"), "optional": True},
        {"name": "photo", "label": "Add a photo", "kind": "photo", "note": "No children’s faces, please.", "value": had.get("photo"), "optional": True},
    ]


def _made(whose, card, open_):
    return {
        "account": True, "title": "How did it go?", "about": card, "fields": _fields(whose, {}),
        "after": [[[f"A program checks it first. Then everybody can see it on {whose} page, and on your profile{'' if open_ else ', which goes public with it'}.", False]]],
        "buttons": [{"act": "leave", "label": "Not now", "look": "plain"}, {"act": "yes", "label": f"Put it on {whose} page", "busy": "Sending…", "look": "accent"}],
    }
