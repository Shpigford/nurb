"""What the app's publish screen works with: what of a design would go along, the page as others would see it, the words the
person types, and the last question in nurb's modal.

`packing` makes the files and talks to the site. Here they are kept while somebody types, because they take up to half a
minute. The words and photos are on disk, so they are still there after "Not now", without internet and after a restart.

Everything over HTTP here only reads what is on this computer or keeps a draft. What reaches the site goes over the private
line: `questions` are those of the modal, `answers` is what the app asks without it. The yes is to the list the person had
on the screen, by its fingerprint: when anything in it is another one by then, nothing is published.

Nothing leaves this computer before "Publish…" is pressed. Then the site gets the list, and the question can be read. The
files follow behind it, and a yes that comes sooner waits for them. "Not now" ends that.
"""

import base64
import contextlib
import hashlib
import io
import json
import re
import shutil
import threading
import urllib.parse
import zipfile
from dataclasses import dataclass, field

from . import __version__, db, engine_run, failures, fit_rooms, goes_with, others, packing, private_line, project_files, published, requirements, systems, typed
from .platform_support import patiently

FIELDS = {"title": str, "about": str, "news": str, "license": str, "built": bool, "photos": list, "left": list, "video": bool, "scan": str}


@dataclass
class Held:
    run: str
    gathered: object
    packed: object = None
    films: dict = field(default_factory=dict)  # {path: (the title in it, the video)}, which the page makes and hands over
    without: str | None = None  # why there is none, as the page says it: a key of WITHOUT


_held, _lock, _gathering = {}, threading.Lock(), threading.Lock()
_sending = threading.Lock()  # the yes waits here for what is on its way, so no file goes twice


# --- what would go along ------------------------------------------------------


def ready(conn, part, run, scan=None):
    """What of this build would go along. Made once for a build, and only for the design looked at last. `scan` is "in" or "out",
    as the person has it on the screen."""
    while not _gathering.acquire(blocking=False):  # a second page asking for the same waits, and not with the library
        with engine_run.store_released():
            _gathering.acquire()
            _gathering.release()
    try:
        if not typed.not_saved(conn, part, run):
            run, broke = engine_run.as_now(conn, part["id"], run)
            if run is None:
                raise project_files.Refused(failures.said(broke))
            # The page goes on showing the build with the person's own fit, and another one goes out.
            run = fit_rooms.run_for_others(conn, part, json.loads(run["overrides"]), run)
            if run["glb"] is None:
                raise project_files.Refused(failures.said(run["error"]))
        held = _held.get(part["id"])
        same = held and held.run == run["id"] and packing.unchanged(conn, held.gathered)
        if not same or held.gathered.scan and held.gathered.scan["in"] != (scan == "in"):
            gathered = packing.gather(conn, part, run, scan)
            with _lock:
                _held.clear()
                held = _held[part["id"]] = Held(run["id"], gathered, films=held.films if same else {})
    finally:
        _gathering.release()
    return {"run_id": held.run, "video": _filmed(held), **held.gathered.told()}


def held(part_id, run_id):
    found = _held.get(part_id)
    if not found or found.run != run_id:
        raise project_files.Refused("The design changed since you opened this. Open it again.")
    return found


def page(part_id, run_id):
    """The plan as the page shows it. Its pictures stay here, and `picture` hands them out."""
    one = held(part_id, run_id)
    with _gathering:
        return packing.add_plan(one.gathered)


def _entry(part_id, run_id, path):
    return next(((entry["kind"], data) for entry, data in held(part_id, run_id).gathered.entries if entry["path"] == path), (None, None))


def picture(part_id, run_id, path):
    """The design's own picture and those of its plan, the very files that would go along."""
    kind, data = _entry(part_id, run_id, path)
    return data if kind in ("picture", "step") else None


def scan(conn, part_id, run_id):
    """A picture of the scan that the screen asks about, in the gray of everything that is only shown."""
    from PIL import Image

    from . import in_use, objects, raster

    one = held(part_id, run_id).gathered
    path = one.scan and one.scan["paths"][0]
    row = path and next((row for row in db.project_files_of(conn, one.key.part["project_id"]) if row["path"] == path), None)
    if not row:
        return None
    with engine_run.store_released():
        mesh = objects.Scan("scan", objects._mesh_from_bytes(bytes(row["content"]))).shown().copy()
        mesh.metadata["sculpted"] = True
        shot = Image.fromarray(raster.frame(raster.Shot([(f"color-{in_use.GRAY[1:]}-0", mesh)]), raster.VIEW, 480, 400, shadow=None))
        out = io.BytesIO()
        shot.crop(shot.getbbox()).save(out, "PNG")
    return out.getvalue()


def look(part_id, run_id, path, number):
    """(how many pages, one of them as a PNG) of a file as it would go along: a PDF's pages and a picture. None for anything
    a page can't show, which the screen describes."""
    data = _entry(part_id, run_id, path)[1] or b""
    if data[:4] == b"\x89PNG":
        return 1, data
    if data[:4] != b"%PDF":
        return None
    import pypdfium2

    with pypdfium2.PdfDocument(data) as doc:
        out = io.BytesIO()
        doc[min(max(number, 1), len(doc)) - 1].render(scale=2).to_pil().save(out, "PNG")
        return len(doc), out.getvalue()


FILMS = ("film.mp4", "film-dark.mp4")


def add_film(part_id, run_id, path, title, data):
    """A video of it going together, for a light or a dark page. The web view makes it, and only what the site would take is kept."""
    if path not in FILMS:
        raise published.Refused("path", path)
    if len(data) > published.FILM:
        raise published.Refused("big", path)
    published.look("film", path, data)
    held(part_id, run_id).films[path] = title, data


def film(part_id, run_id, path):
    return held(part_id, run_id).films.get(path, (None, None))[1]


def _filmed(one):
    """The title that both videos have in them, or None as long as one is missing."""
    titles = {one.films[path][0] if path in one.films else None for path in FILMS}
    return titles.pop() if len(titles) == 1 else None


def files(part_id, run_id):
    """The files somebody makes it from, as one ZIP: what everybody could take, without the design itself."""
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as pack:
        for entry, data in held(part_id, run_id).gathered.entries:
            if entry["path"].startswith(("files/", "code/")):
                pack.writestr(entry["path"].removeprefix("files/"), data)
    return out.getvalue()


# --- the words ----------------------------------------------------------------


def _folder(part_id):
    if not part_id.isalnum():
        raise ValueError("not a design")
    return db.home() / "publishing" / part_id


def _read(part_id, name):
    try:
        return json.loads((_folder(part_id) / name).read_text("utf-8"))
    except (OSError, ValueError):
        return {}


def _write(part_id, name, said):
    folder = _folder(part_id)
    folder.mkdir(parents=True, exist_ok=True, mode=0o700)
    new = folder / f"{name}.new"
    new.write_text(json.dumps(said, ensure_ascii=False), "utf-8")
    patiently(lambda: new.replace(folder / name))


def draft(part_id):
    return _read(part_id, "words.json")


def keep(part_id, said):
    """Keeps what was typed, whatever it is. Returns what in it somebody may not want to show."""
    clean = {key: value for key, value in said.items() if key in FIELDS and isinstance(value, FIELDS[key])}
    photos = {path.stem for path in _folder(part_id).glob("*.jpg")}
    clean["photos"] = [name for name in clean.get("photos", ()) if name in photos][: packing.PHOTOS]
    clean["left"] = [text for text in clean.get("left", ()) if isinstance(text, str)][:200]
    _write(part_id, "words.json", clean)
    return [one for where in ("title", "about", "news") for one in packing.exposed(clean.get(where) or "", where)]


def add_photo(part_id, data):
    """Its name. What is kept is already what would go out: small, and without where it was taken."""
    small = packing.photo(data)
    name = hashlib.sha256(small).hexdigest()[:24]
    folder = _folder(part_id)
    folder.mkdir(parents=True, exist_ok=True, mode=0o700)
    (folder / f"{name}.jpg").write_bytes(small)
    return name


def photo(part_id, name):
    return next((path.read_bytes() for path in _folder(part_id).glob("*.jpg") if path.stem == name), None)


def public_picture(part_id):
    """What the version sent from this computer looks like. The site's own is on another host, which the page can't show."""
    try:
        return (_folder(part_id) / "sent.png").read_bytes()
    except OSError:
        return None


def pack(conn, part_id, run_id, keeps=(), without=None, system=None):
    """`system` is the id of the system whose page it stands on, where it stays. `without` is why no video goes along, when somebody would expect one. `keeps` are the projects the public version names, which an update has to go on naming. The list with the words as they are kept now: its fingerprint, which the yes will be to."""
    one, words = held(part_id, run_id), draft(part_id)
    if not packing.unchanged(conn, one.gathered):
        raise project_files.Refused("The design changed since you opened this. Open it again.")
    if words.get("license") is None:
        raise published.Refused("license", "license")
    photos = [shot for name in words.get("photos", ()) if (shot := photo(part_id, name))]
    with engine_run.store_released():
        page(part_id, run_id)
    sources = {(source["id"], source["version"]): source for source in one.gathered.sources}
    sources |= {(kept["id"], kept["version"]): kept for kept in keeps if kept["id"] not in {id for id, _ in sources}}
    belongs = None
    if system:
        from . import system_desk

        belongs, theirs = system_desk.belonging(conn, conn.execute("SELECT * FROM parts WHERE id = ?", (part_id,)).fetchone(), system)
        if theirs:
            sources = {key: one for key, one in sources.items() if key[0] != theirs["id"]} | {(theirs["id"], theirs["version"]): theirs}
    # A video says the name of the project, so one with another name in it stays here.
    films = {path: one.films[path][1] for path in FILMS} if words.get("video") is not False and _filmed(one) == (words.get("title") or "").strip() else {}
    one.without = None if films or words.get("video") is False else without
    one.packed = packing.pack(one.gathered, words, photos=photos, films=films, sources=list(sources.values()), app=__version__, also=belongs)
    return one.packed.mark


# --- the way to the site ------------------------------------------------------


# Why the page gets no video, in the question before the yes.
WITHOUT = {
    "late": [["The video isn’t done yet, so it doesn’t go along.", True], [" The page shows the picture.", False]],
    "failed": [["nurb couldn’t make the video, so it doesn’t go along.", True], [" The page shows the picture.", False]],
    "slow": [["No video goes along.", True], [" Making it would take long on this computer. The page shows the picture.", False]],
    "kind": [["The video doesn’t go along.", True], [" The site can’t take it yet. The page shows the picture.", False]],
    "refused": [["nurb.app didn’t take the video.", True], [" You can go on without it, and the page shows the picture.", False]],
}
MADE = 200  # that somebody built, at most on their page
OFFLINE = "nurb can’t reach nurb.app. Check your internet connection and try again."
UNKNOWN = "No answer came back, so nurb doesn’t know yet whether it arrived. The button at the top says it as soon as nurb can ask."


@contextlib.contextmanager
def _said(silence=OFFLINE):
    """The site's no, and no answer at all, as what the modal or the page says."""
    try:
        yield
    except packing.No as why:
        words = {"changed": "Changed on another computer. Open this again to see what’s public now.", "waiting": "An earlier version is still being checked. Wait for it, or call it off first."}
        raise private_line.No(words.get(why.code) or str(why), why.code or "other") from None
    except (published.Refused, project_files.Refused) as why:
        raise private_line.No(str(why), "refused") from None
    except OSError:
        raise private_line.No(silence, "offline") from None


def _card(title, address, png):
    """The thing the question is about, small enough to look at in the modal."""
    from PIL import Image

    shot = Image.open(io.BytesIO(png)).convert("RGBA")  # clear where nothing is, so it stands on the modal's own color
    shot.thumbnail((360, 360))
    out = io.BytesIO()
    shot.save(out, "PNG")
    return {"title": title, "address": address, "picture": f"data:image/png;base64,{base64.b64encode(out.getvalue()).decode()}"}


def questions(library):
    """`library` gives the connection, with the store's lock held."""

    def publish(about):
        """What a yes would publish. For that the list goes to the site first, where only its owner sees it: it says what the
        page would leave out."""
        part_id, host, mark = about["part"], about["host"], about["mark"]
        with library() as conn, _said():
            one = _held.get(part_id)
            if not one or not one.packed or mark not in (one.packed.mark, one.packed.seen) or not packing.unchanged(conn, one.gathered):
                raise private_line.No("Something has changed since you saw this. Close this and look again.", "stale")
            if any(source["host"] != urllib.parse.urlsplit(host).netloc.lower() for source in one.gathered.sources):
                raise private_line.No("A part of this was opened from another site, so its credit can't come along here.", "source")
            told = packing.project_of(conn, private_line.ask, host, part_id)
            waiting, after = told.get("waiting"), told["latest"]
            if waiting and waiting["state"] == "draft" and waiting["mark"] != one.packed.mark:
                packing.call_off(conn, private_line.ask, host, part_id, told["id"], waiting["version"])  # nobody said yes to that one
            # A site that doesn't know a video or a circuit board's files yet refuses the whole list. The rest can go.
            whole = one.packed
            for kinds in ((), ("film",), ("board",), ("film", "board")):
                if not (rest := packing.without(whole, *kinds) if kinds else whole):
                    continue
                try:
                    version = packing.offer(conn, private_line.ask, host, part_id, rest, told["id"], after)
                except packing.No as why:
                    if why.code != "kind":
                        raise
                    no = why
                else:
                    one.packed = rest
                    break
            else:
                raise no
            mark = one.packed.mark
            if version["state"] != "draft":
                raise private_line.No("This is being checked already.", "checking")
            built = after and packing._asked(private_line.ask, "GET", f"/projects/{told['id']}/builds").get("builds")
        said = published.read(one.packed.raw).said
        joins = _joins(library, said, host)
        lines = (
            [
                [["A program checks it first.", True], [" Until it’s done, everybody sees the old one.", False]],
                [["If it’s fine, everybody sees the new one,", True], [f" with your name, {about['shown']}.", False]],
                *([[["The old one stays with those who built it.", True], [" Their photos say which version it was.", False]]] if built else []),
            ]
            if after
            else [
                [["A program checks it first,", True], [" usually in less than a minute. If it isn’t sure, a person looks.", False]],
                [["If it’s fine, everybody can see it,", True], [" and your new profile with it." if about.get("new") else f" with your name, {about['shown']}.", False]],
                [["You can take it down any time.", True], [" Copies people already have stay with them.", False]],
            ]
        )
        if why := ("refused" if one.packed.refused else "kind") if "film" in one.packed.dropped else one.without:
            lines.append(WITHOUT[why])
        if "board" in one.packed.dropped:
            lines.append([["The circuit board’s files don’t go along.", True], [" The site can’t take them yet. People get them by opening your project in nurb.", False]])
        if version["ignored"]:
            lines.append([["Not everything will show.", True], [" The page doesn’t know some things from this nurb yet.", False]])
        shows = {
            "account": True, "title": "Update the page?" if after else f"Add “{said['title']}” to {named(joins)} page?" if joins else f"Publish “{said['title']}”?",
            # Its own address comes from the site, once it is public.
            "about": _card(said["title"], _plain(told.get("address")) or about["page"], one.packed.files["picture.png"]), "after": None, "before": lines,
            "buttons": [{"act": "leave", "label": "Not now", "look": "plain"}, {"act": "yes", "label": "Update it" if after else "Add it" if joins else "Publish it", "busy": "Updating…" if after else "Publishing…", "look": "accent", "empty": True}],
        }
        return shows, {"project": told["id"], "version": version["version"], "mark": mark, "ignored": version["ignored"], "part": part_id, "host": host, "after": after, "about": about}

    def files(that, stop):
        one = _held.get(that["part"])
        with _sending, _said():
            if not one or not one.packed or one.packed.mark != that["mark"]:
                raise private_line.No("Something has changed since you saw this. Close this and look again.", "stale")
            if not stop.is_set():
                packing.send(private_line.ask, one.packed, that["project"], that["version"], stop)

    def behind(that, stop):
        try:
            files(that, stop)
        except private_line.No as why:
            if why.code != "film":  # said with the yes, which sends the rest too
                raise

    def published_(that, act, words, stop, thing):
        part_id, host = that["part"], that["host"]
        try:
            files(that, stop)  # what is still missing, also after an error behind the question
        except private_line.No as why:
            one = _held.get(part_id)
            if why.code != "film" or not (rest := packing.without(one.packed, "film", refused=True)):
                raise
            one.packed = rest
            shows, exactly = publish(that["about"])
            that.update(exactly)  # the next yes is to the list without it
            return shows
        if stop.is_set():
            return
        with library() as conn, _said(UNKNOWN):
            packing.publish(conn, private_line.ask, host, part_id, that["project"], that["version"], that["mark"], "page" if "for" in json.loads(_held[part_id].packed.raw) else None)
            part = conn.execute("SELECT * FROM parts WHERE id = ?", (part_id,)).fetchone()
            one = _held.get(part_id)
            left = {"scan": "out"} if one and one.gathered.scan and one.gathered.kind == "fixed" else {}
            _write(part_id, "sent.json", {"host": host, "project": that["project"], "version": that["version"], "design": design_of(conn, part), "comes": comes(conn, part), **({"about": json.loads(one.packed.raw).get("about") or ""} if one and one.packed else {}), **({"film": True} if one and one.packed and "film.mp4" in one.packed.files else {}), **left})
        _write(part_id, "words.json", {key: value for key, value in draft(part_id).items() if key not in ("news", "scan")})
        one = _held.get(part_id)
        if one and one.packed and one.packed.mark == that["mark"]:
            (_folder(part_id) / "sent.png").write_bytes(one.packed.files["picture.png"])

    def down(about):
        part_id, host = about["part"], about["host"]
        with library() as conn, _said():
            project = db.publication_of(conn, part_id, host)
            told = project and packing._asked(private_line.ask, "GET", f"/projects/{project}")
            if not told or told["state"] in ("down", "removed"):
                raise private_line.No("It isn’t public any more.", "gone")
            run = db.latest_ok_run(conn, part_id)
            glb = run and run["glb"]
            of = ((told.get("list") or {}).get("for") or {}).get("system")
            system = of and conn.execute("SELECT l.title, l.project_id, p.name FROM system_links l JOIN projects p ON p.id = l.project_id WHERE l.system = ? AND l.host = ?", (of, host)).fetchone()
        title = (told.get("list") or {}).get("title") or "this"
        from . import share

        shows = {
            "account": True, "title": f"Take “{title}” down?" if title != "this" else "Take it down?", "about": _card(title, _plain(told.get("address")) or about["page"], share.cutout(glb)) if glb else None,
            "before": [
                *([[[f"It leaves {named(system['title'] or draft(system['project_id']).get('title') or system['name'])} page at once.", True], [" Everything else there stays up.", False]]] if system else []),
                [["The page is gone at once." if not system else "Its own page is gone too.", True], [" If it’s open somewhere, it can stay on that screen for five minutes.", False]],
                [["Copies people already have stay with them.", True]],
                [["Nothing changes on this computer.", True], [" You can publish it again later.", False]],
            ],
            "buttons": [{"act": "leave", "label": "Leave it up", "look": "plain"}, {"act": "yes", "label": "Take it down", "look": "ink", "empty": True}],
        }
        return shows, {"project": project, "part": part_id, "host": host, **({"system": system["project_id"]} if system else {})}

    def taken_down(that, act, words, stop, thing):
        with library() as conn, _said(UNKNOWN):
            packing.take_down(conn, private_line.ask, that["host"], that["part"], that["project"])
            if "system" in that:  # it isn't offered as a new one from then on
                from . import system_desk

                system_desk.stays(that["system"], [that["part"]], True)
        _write(that["part"], "sent.json", {"host": that["host"], "down": True})

    return {"publish": (publish, published_, behind), "take-down": (down, taken_down)}


def _joins(library, said, host):
    """The name of somebody else's system that this is a part for, or None."""
    of = (said.get("for") or {}).get("system")
    with library() as conn:
        row = of and conn.execute("SELECT title FROM system_links WHERE system = ? AND host = ? AND made = 'other' LIMIT 1", (of, host)).fetchone()
    return row["title"] if row else None


def named(name):
    """Cobble’s, Pegs’"""
    return f"{name}’" if name.endswith("s") else f"{name}’s"


def _plain(address):
    return address.split("://")[-1] if address else None


def _changed(conn, part_id, host, told):
    """Is the design another one than what everybody sees? Only this computer knows which design it sent. Of a version sent
    from another one nurb says nothing."""
    sent = _read(part_id, "sent.json")
    if sent.get("host") != host or sent.get("project") != told["id"] or sent.get("version") != told["latest"]:
        return False
    part = conn.execute("SELECT * FROM parts WHERE id = ?", (part_id,)).fetchone()
    if not part or sent["design"] == design_of(conn, part):
        return False
    # A shared file is in the design of every part, and a change in it is one only for those that come out another way.
    return sent.get("comes") is None or sent["comes"] != comes(conn, part)


def design_of(conn, part):
    """What a part is made of, to know whether it has to go again. What it can't be used without goes along with it."""
    return _with_needs(fit_rooms.as_designed(requirements.input_digest)(conn, part), conn, part)


def _with_needs(digest, conn, part):
    """The same digest for a part that needs no other one, as every nurb has made it."""
    if not systems.OPEN or not (needed := goes_with.Needs(conn, part["project_id"]).of(part["name"])):
        return digest
    theirs = [[name, many, *next([row["current_revision_id"], row["card_md"], row["title"]] for row in db.parts_of(conn, part["project_id"]) if row["name"] == name)] for name, many in sorted(needed.items())]
    return hashlib.sha256(json.dumps([digest, theirs]).encode()).hexdigest()


def comes(conn, part):
    """What a part comes out as, whatever its shared files say, with its own code and card and those of the parts in it. None while nurb
    hasn't built it as it is now."""
    if (built := engine_run.stored_build(conn, part)) is None:
        return None
    said = {key: value for key, value in built["stats"].items() if key not in engine_run.NOT_SAID}
    return _with_needs(hashlib.sha256(json.dumps([requirements.own_digest(conn, part).hexdigest(), published.fingerprint(built["glb_bytes"]), built["params"], said], sort_keys=True).encode()).hexdigest(), conn, part)


_scans = {}  # {(host, project, version): the meshes beside its design, which are scans and models from makers}


def _public_scans(host, told):
    """The paths of the scans in the version everybody sees, or None when nobody can tell now."""
    known = host, told["id"], told["latest"]
    if known not in _scans:
        try:
            said, listed = others._project(host, told["id"])
            if said["version"] != told["latest"]:
                return None
            entry = next(one for one in listed["files"] if one["path"] == "design.json")
            design = json.loads(others._file(host, said, entry)) if listed["kind"] == "whole" else {}
        except (private_line.No, StopIteration, ValueError, KeyError):
            return None
        _scans[known] = [one["path"] for one in design.get("files") or () if one["path"].startswith("objects/") and one["path"].endswith(".stl")]
    return _scans[known]


def _ours(conn, host):
    return {row["project"]: row["part_id"] for row in conn.execute("SELECT project, part_id FROM publications WHERE host = ? ORDER BY rowid", (host,))}


def _shown(host, id, address):
    """The name for a picture on the site, for the page: it comes through `others.picture`."""
    return others.named(host, id, address) if isinstance(address, str) else None


def _name_of(conn, project_id):
    """What they called a whole project on its publish screen, or how it is called here."""
    row = db.get_project(conn, project_id) if project_id else None
    return row and (_read(project_id, "words.json").get("title") or row["name"])


def _sent_picture(id):
    try:
        return public_picture(id) if id else None
    except ValueError:
        return None


def _inline(png):
    return f"data:image/png;base64,{base64.b64encode(png).decode()}" if png else None


def _from_site(one):
    """The drawing of something that waits, as only its owner gets it. None from a site that can't say."""
    try:
        said = packing._asked(private_line.ask, "GET", f"/projects/{one['id']}/versions/{one['waiting']['version']}/picture").get("picture")
    except (packing.No, OSError):
        return None
    head = "data:image/png;base64,"
    return said if isinstance(said, str) and said.startswith(head) and re.fullmatch(r"[A-Za-z0-9+/]+={0,2}", said[len(head):]) else None


def answers(library):
    """What the app asks without the modal. The page draws its button and the cards from these."""

    def state(about):
        part_id, host = about["part"], about["host"]
        with library() as conn, _said():
            project, sent = db.publication_of(conn, part_id, host), _read(part_id, "sent.json")
            if sent.get("host") != host:
                sent = {}
            if not project:
                return {"project": None, "down": bool(sent.get("down"))}
            try:
                told = packing._asked(private_line.ask, "GET", f"/projects/{project}")
            except packing.No as why:
                if why.status not in (404, 410):
                    raise
                return {"project": None, "down": False}
            changed = _changed(conn, part_id, host, told)
            part = conn.execute("SELECT * FROM parts WHERE id = ?", (part_id,)).fetchone()
            scans = bool(part) and packing.has_scan(conn, part["project_id"])
        left = {"left_scan": True} if sent.get("scan") == "out" and sent.get("version") == told["latest"] else {}
        # What the page has today is where the question about a scan starts.
        scan = {"scans": _public_scans(host, told)} if scans and told.get("shown") else {}
        return {"project": told, "changed": changed, "down": told["state"] == "down", **scan, **left}

    def card(about):
        """What waits to be published, for somebody who creates their profile first."""
        one = _held.get(about["part"])
        if not one or not one.packed or one.packed.mark != about["mark"]:
            return None
        return _card(published.read(one.packed.raw).said["title"], None, one.packed.files["picture.png"])

    def call_off(about):
        with library() as conn, _said():
            packing.call_off(conn, private_line.ask, about["host"], about["part"], about["project"], about["version"])

    def mine(about):
        """{a design's id: how it is on the site} for the marks in the library."""
        from . import system_desk

        with library() as conn, _said():
            ours, linked = _ours(conn, about["host"]), conn.execute("SELECT 1 FROM system_links WHERE host = ? AND made = 'own'", (about["host"],)).fetchone()
            if not ours and not linked:
                return {}
            told = {one["id"]: one for one in packing._asked(private_line.ask, "GET", "/me/projects")["projects"]}
            marks = {ours[id]: {"project": one, "changed": _changed(conn, ours[id], about["host"], one)} for id, one in told.items() if id in ours}
            # A project with many designs is public as a whole, also when some of them stay home.
            whole = {row["project_id"]: {"project": one, "changed": False} for row in conn.execute("SELECT project_id, system FROM system_links WHERE host = ? AND made = 'own'", (about["host"],)) if (one := told.get(row["system"])) is not None and "set" in one and one["shown"]}
            return marks | system_desk.public_first(conn, about["host"], told) | whole

    def page(about):
        """The person's own page: what they say about themselves, and each project that is public or on its way there. `part` is
        its design, when that is in this library."""
        host, projects = about["host"], []
        with library() as conn, _said():
            me, ours = packing._asked(private_line.ask, "GET", "/me"), _ours(conn, host)
            told = packing._asked(private_line.ask, "GET", "/me/projects")["projects"]
            there = {one["id"] for one in told if one["shown"]}
            here = {row["system"]: row["project_id"] for row in conn.execute("SELECT project_id, system FROM system_links WHERE host = ? AND made = 'own'", (host,)) if db.get_project(conn, row["project_id"])}
            order = {id: n for n, id in enumerate(ours)}  # as they went up, which is how they stand on the page
            on = lambda id: sorted((one for one in reversed(told) if one.get("of") == id and one["shown"] and one.get("picture")), key=lambda one: order.get(one["id"], len(order)))  # noqa: E731
            waits = lambda one: (one.get("waiting") or {}) if not one["shown"] else {}  # noqa: E731
            whole = {row["id"]: here[id] for id in here if id not in there for row in db.parts_of(conn, here[id])}  # of a project that waits itself
            first = {one["id"]: [its for its in told if its is not one and (waits(its).get("for") == one["id"] or one["id"] in here and whole.get(ours.get(its["id"])) == here[one["id"]])] for one in told if waits(one)}
            under = {its["id"] for some in first.values() for its in some}
            for one in told:
                if one.get("of") in there and one["shown"] or one["id"] in under:
                    continue  # it stands on the page of its project, which has the one card, or waits together with it
                if one["state"] in ("down", "removed") or not (one["latest"] or one.get("waiting")):
                    continue
                part = ours.get(one["id"])
                projects.append({
                    "project": one, "part": part, "changed": bool(part) and _changed(conn, part, host, one),
                    "title": one.get("title") or _name_of(conn, here.get(one["id"])) or waits(one).get("title"), "picture": _shown(host, one["id"], one.get("picture")), "photo": one.get("is_photo") is True, "on": one.get("on"),
                    "designs": (one.get("set") or {}).get("designs") or len(first.get(one["id"], ())) or None, "here": here.get(one["id"]),
                    "pictures": [{"of": its["id"], "name": name} for its in on(one["id"])[:6] if (name := _shown(host, its["id"], its["picture"]))] if "set" in one else [],
                })
        # Nobody else can load the picture of what waits. What was sent from here is kept here, and the rest the site shows its owner.
        alone = [one for one in projects if waits(one["project"]) and not one["picture"]]
        for one in alone:
            one["own"] = _inline(_sent_picture(one["here"] or one["part"]))
        far = [one for one in alone if not one["own"]][:24]
        for one, png in zip(far, private_line.together(lambda one: _from_site(one["project"]), far), strict=True):
            one["own"] = png
        # The newest first, as on the page itself. What has no day yet stands before it.
        projects.sort(key=lambda one: one["on"] or "9", reverse=True)
        return {"about": me.get("about") or "", "words": me.get("words_waiting"), "projects": projects}

    def me(about):
        """The picture beside their name, when they have chosen one, and the names of those they follow."""
        with library(), _said():
            me = packing._asked(private_line.ask, "GET", "/me")
        return {"picture": _shown(about["host"], "me", me.get("picture")), "waiting": me.get("picture_waiting"), "follows": [name for name in me.get("follows") or () if isinstance(name, str)]}

    def builds(about):
        """What others made from all of their projects, the newest first. `next` leads on."""
        following = about.get("next")
        with library(), _said():
            told = packing._asked(private_line.ask, "GET", "/me/builds" + (f"?next={urllib.parse.quote(following, safe='')}" if isinstance(following, str) else ""))
        return {"builds": [{**one, "photo": _shown(about["host"], one["id"], one.get("photo"))} for one in told["builds"]], "next": told.get("next")}

    def made(about):
        """What they built themselves, their own projects too, and also what others can't see yet."""
        found, following = [], ""
        with library(), _said():
            while following is not None and len(found) < MADE:
                told = packing._asked(private_line.ask, "GET", "/me/made" + (f"?next={urllib.parse.quote(following, safe='')}" if following else ""))
                found += [{**one, "photo": _shown(about["host"], one["id"], one.get("photo"))} for one in told["builds"]]
                following = told.get("next")
        return {"builds": found}

    return {"state": state, "card": card, "call-off": call_off, "mine": mine, "me": me, "page": page, "builds": builds, "made": made}


def forget(part_id):
    """The design is gone, and so are the words about it."""
    shutil.rmtree(_folder(part_id), ignore_errors=True)
