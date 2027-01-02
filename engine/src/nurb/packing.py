"""A design packed as a published project, and the list of what goes along that the person sees before their yes.

`gather` makes everything of one build that would go along, and tells what stays at home and what somebody may not want to
show. `pack` puts the person's words to it, which is quick, and gives the list as the bytes to send and the files. The yes is
to exactly that. docs/people/PROTOCOL.md has the rules, and
`published` holds them. `offer`, `publish`, `call_off` and `take_down` then talk to the site through an `ask` that whoever
holds the session gives them, so nothing here ever sees a session, and no route or tool reaches this file.
"""

import ast
import base64
import concurrent.futures
import hashlib
import io
import json
import pathlib
import re
import threading
import uuid
import zipfile
from dataclasses import dataclass, field, replace

from . import (
    db,
    engine_run,
    fit_rooms,
    fit_versions,
    goes_with,
    in_use,
    light_view,
    making,
    og,
    plain,
    print_sizes,
    private_line,
    programs,
    progress,
    project_files,
    project_pages,
    published,
    published_plan,
    share,
    sketches,
    systems,
)
from .project_files import Refused

# How long the longer side of a photo is, in pixels: sharp across a computer's screen.
LONG = 2400
PHOTOS, PHOTO = 8, 3 * published.MB  # how many, and how big one may be once it is small
VIEW, ROOM = 25 * published.MB, 170 * published.MB  # what the 3D view and the meshes beside a design may take, so that the rest has room
# What a photo may have in pixels before it is made small. A phone's biggest has 200 million.
PIXELS = 250_000_000


# --- photos -------------------------------------------------------------------


def photo(data):
    """A photo as it is published: small, upright, and without where, when or with what it was taken."""
    from PIL import Image, ImageOps

    try:
        with Image.open(io.BytesIO(data)) as shot:
            if shot.format not in ("JPEG", "MPO", "PNG", "WEBP"):
                raise Refused("nurb can't use this kind of picture. Save it as a JPEG first.")
            if shot.width * shot.height > PIXELS:
                raise Refused("This photo is too big. Make it smaller first.")
            shot.draft("RGB", (LONG, LONG))  # a JPEG is read small at once, without all its pixels in memory
            colors = shot.info.get("icc_profile") if shot.mode == "RGB" else None
            shot = ImageOps.exif_transpose(shot)
            if "A" in shot.getbands() or "transparency" in shot.info:
                shot = shot.convert("RGBA")
                ground = Image.new("RGBA", shot.size, "white")
                ground.alpha_composite(shot)
                shot = ground
            shot = shot.convert("RGB")
            shot.thumbnail((LONG, LONG))
            # Only the pixels move over, so nothing that rode along in the file does.
            bare = Image.new("RGB", shot.size)
            bare.paste(shot)
    except (OSError, ValueError, SyntaxError, Image.DecompressionBombError) as why:
        raise why if isinstance(why, Refused) else Refused("nurb can't read this photo. Save it as a JPEG first.") from None
    for quality in (88, 75, 60):
        out = io.BytesIO()
        bare.save(out, "JPEG", quality=quality, optimize=True, **({"icc_profile": colors} if colors else {}))
        if out.tell() <= PHOTO:
            break
    published.look("photo", "photos/1.jpg", out.getvalue())
    return out.getvalue()


# --- what somebody may not want to show ---------------------------------------

EMAIL = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[A-Za-z]{2,}")
# With a country in front, or the way numbers are written in North America or, with a 0 in front, in most of Europe.
PHONE = re.compile(r"(?<![\w.])(?:\+\d[\d ()./-]{6,}\d|(?:\(\d{3}\) ?|\d{3}[-. ])\d{3}[-. ]\d{4}|0\d{1,4}[ /-]\d[\d -]{4,}\d)(?![\w])")
LOCAL = re.compile(r"(?<![\w.-])\d{3}-\d{4}(?![\w-])")
PASSWORD = re.compile(r"\b(?:password|passphrase|passcode|wi-?fi key|pin code)\b\s*(?:is|:|=)\s*(\S+)", re.IGNORECASE)
HOME = re.compile(r"(?:/Users/|/home/|[A-Za-z]:\\Users\\)([^/\\\s\"']+)")


def exposed(text, where, *, prose=True):
    """[{"what", "text", "where"}] for email addresses, phone numbers, passwords and folders with somebody's name. `text`
    is as it stands there, so it can be taken out. `prose` is for what a person wrote: 555-0134 in code is a sum."""
    found = [("email", m[0]) for m in EMAIL.finditer(text)] + [("phone", m[0].strip()) for m in PHONE.finditer(text)]
    if prose:
        found += [("phone", m[0]) for m in LOCAL.finditer(text) if not any(m[0] in said for _, said in found)]
    found += [("password", m[1]) for m in PASSWORD.finditer(text)] + [("name", m[0]) for m in HOME.finditer(text)]
    return [{"what": what, "text": said, "where": where} for what, said in dict.fromkeys(found)]


def _exposed_code(source, where):
    """The same for Python: its texts, and what is given to a name like WIFI_PASSWORD."""
    found = []
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.Constant) and isinstance(node.value, str):
            found += exposed(node.value, where, prose=False)
        pairs = []
        if isinstance(node, (ast.Assign, ast.AnnAssign)):
            pairs = [(one, node.value) for one in (node.targets if isinstance(node, ast.Assign) else [node.target])]
        elif isinstance(node, ast.Dict):
            pairs = list(zip(node.keys, node.values))
        elif isinstance(node, ast.keyword):
            pairs = [(node, node.value)]
        for name, value in pairs:
            called = getattr(name, "id", None) or getattr(name, "attr", None) or getattr(name, "arg", None) or getattr(name, "value", None)
            if isinstance(called, str) and programs.SECRET.search(called) and isinstance(value, ast.Constant) and isinstance(value.value, (str, bytes)) and value.value:
                found.append({"what": "password", "text": value.value if isinstance(value.value, str) else value.value.decode(errors="replace"), "where": where})
    return [dict(one) for one in dict.fromkeys(tuple(one.items()) for one in found)]


# --- packing ------------------------------------------------------------------


class TooBig(Refused):
    """Says how big it is, how big it may be and what takes the most. `ask` is what somebody can hand to nurb's agent."""

    def __init__(self, bytes, most, files):
        size = lambda n: f"{max(1, round(n / published.MB))} MB"  # noqa: E731
        most_of_it = sorted(files, key=lambda one: -one[1])[:5]
        largest = f" The largest thing in it is the file “{most_of_it[0][0].rsplit('/', 1)[-1]}”, with {size(most_of_it[0][1])}." if most_of_it else ""
        super().__init__(f"This design is {size(bytes)}, and nurb.app takes up to {size(most)}.{largest}")
        self.ask = (
            f"I want to publish this design, but it is {size(bytes)} and nurb.app takes up to {size(most)}. These files in it take the most:\n"
            + "".join(f"- {path}: {size(n)}\n" for path, n in most_of_it)
            + "Make it small enough, and keep everything that gets made exactly the same. Where a file is only shown, or only there to check the fit, draw a simple shape of the same size in its place. "
            "If one can't go without changing what gets made, tell me before you change anything."
        )


@dataclass
class Gathered:
    """Everything of one build that would go along, before the person has said a word. Made once, since it takes seconds."""

    key: object = field(repr=False)  # the design as `project_files` read it, to ask whether it is still the same
    kind: str
    size: list | None
    entries: list = field(repr=False)  # [(what the list says of a file, its data)]
    pieces: list
    buy: list
    tools: list
    lost: list  # [(what there is no file for, why)]
    design: list = field(repr=False)  # what "Look" beside the design shows: [{"what", "name", "text"}]
    notes: list = field(repr=False)  # what stays at home: [{"what", "where", "text"}]
    exposed: list  # what somebody may not want to show in the design, see `exposed`
    fixed: str | None  # why it goes along as a shape only, as it's said to the person
    sources: list  # what it was made from, each owed its credit, see `sources_of`
    help: str | None = field(repr=False)  # what nurb's agent can be asked to do about that
    glb: bytes = field(repr=False)  # the way it is used, when what goes along is a lighter one
    page: object = field(default=None, repr=False)  # the plan and its pictures, or why there is none: see `_side_by_side`
    plan: dict | None = field(default=None, repr=False)  # how to make it, as `plan.json` says it, once `add_plan` made it
    scan: dict | None = None  # a scan that the design is built from: see `scan_of`
    sizes: object = field(default_factory=print_sizes.Sizes)  # which of its files are its saved sizes
    needs: list = field(default_factory=list)  # what it can't be used without, as the list says it: see `_needed`

    def asks(self):
        """Why this won't open with one click for others: [{"where", "what"}], see `plain`."""
        return plain.problems(published.whole({entry["path"]: data for entry, data in self.entries if entry["kind"] in ("design", "mesh")}))

    def told(self):
        """All of it for the page, without the files themselves."""
        return {
            "asks": self.asks(),
            "kind": self.kind, "size_mm": self.size, "pieces": self.pieces, "buy": self.buy, "tools": self.tools, "files": [{**entry, "bytes": len(data)} for entry, data in self.entries],
            # With `in_make` there is a file as soon as the person picks their machine there, so the page can take them to it.
            "lost": [{"what": what, "why": why, "in_make": why.endswith(project_files.NOT_PICKED)} for what, why in self.lost], "design": self.design, "notes": self.notes, "exposed": self.exposed, "fixed": self.fixed, "help": self.help, "sources": self.sources, "scan": self.scan, "needs": self.needs,
        }


@dataclass
class Packed:
    raw: bytes = field(repr=False)  # the list, to be sent exactly so
    files: dict = field(repr=False)  # {path: data}
    seen: str | None = None  # the mark of the list the person saw, when this is the one without some of its kinds
    dropped: tuple = ()  # those kinds
    refused: bool = False  # the site looked at the video and said no

    @property
    def mark(self):
        return published.fingerprint(self.raw)


# What it means for others, and never a piece of code. The agent hears which.
SHAPE = "Others can print it, but not change it: nurb can’t tell which of your sizes, parts or files the design needs."
CAME = "Others can print it, but not change it, because it came to you as a shape."
# The person's own scan stays at home, which is their choice and nothing to fix.
WITHOUT_SCAN = "They can print it, but not change it"
HELP = (
    "I want to publish this design so that others can change it. That doesn't work yet, because nurb can't tell from the code what these need:\n{}\n"
    "Change the code so that every measured size, part and file it uses is named in the code as a plain text, and bring in what is missing. Keep the shape and every size exactly the same."
)


def _scans(kept):
    return {path for path in kept if path.startswith("objects/") and path.endswith(".stl") and path.removesuffix(".stl") + ".step" not in kept}


def scan_of(conn, project_id, whole):
    """{"names": what their owner calls them, "paths"} of the scans that a design needs to be built, or None. A model from its maker
    lies in the same folder with its exact shape beside it, and is no scan."""
    from . import objects

    kept = {row["path"] for row in db.project_files_of(conn, project_id)}
    paths = [one["path"] for one in whole["files"] if one["path"] in _scans(kept)]
    return {"names": [objects.called(path.split("/", 1)[1].removesuffix(".stl")) for path in paths], "paths": paths} if paths else None


def has_scan(conn, project_id):
    """Whether a scan is kept with this project at all, which is quick to know."""
    kept = {row["path"] for row in db.project_files_of(conn, project_id)}
    return bool(_scans(kept))


@fit_rooms.as_designed
def gather(conn, part, run, scan=None):
    """What of this build would be published. `scan` is "in" once the person said that their scan may go along, and "out" when it may
    not: then the shape goes along without it. A design that can't go without it says so in its `scan`, and `pack` refuses it until they said yes. Called with the store's lock held, it lets go of it while it works. Refused, or
    published.Refused for notes that can't be taken out, says why there is nothing."""
    design = project_files.read(conn, part, run)
    row = next(one for one in db.parts_of(conn, part["project_id"]) if one["id"] == part["id"])
    fixed = help_ = None
    try:
        whole = share.bundle(conn, row, run, design.values)
    except share.Incomplete as why:
        fixed, help_ = (SHAPE, HELP.format("\n".join(f"- {one}" for one in why.what))) if why.what else (CAME, None)
        try:
            whole = share.fixed_copy(row, run)
        except ValueError as refused:
            raise Refused(str(refused)) from None
    except (ValueError, SyntaxError) as why:
        raise Refused(str(why)) from None
    # What a published project holds is agreed with the site, and an Arduino's program isn't in there yet.
    if any(sketches.is_one(one["source"]) for one in whole.get("programs") or ()):
        raise Refused("nurb can't publish a project with a program for an Arduino yet.")
    needs = goes_with.Needs(conn, part["project_id"]) if systems.OPEN else None
    if needs and not fixed:
        _bring(conn, part, whole, needs.of(part["name"], design.stats.get("fits") or []))
    scans = None if fixed else scan_of(conn, part["project_id"], whole)
    if scans:
        scans |= {"needed": bool(whole.get("making") or whole.get("programs") or share.wired(whole)), "in": scan == "in"}
        if not scans["in"] and not scans["needed"]:
            whole, fixed = share.fixed_copy(row, run), WITHOUT_SCAN
    design = project_files.for_anybody(design)
    glb = in_use.scene(run["glb"], row["source"], public=True)
    sources = sources_of(conn, row, whole)
    # Only for a part of a system: people choose there without nurb, and the page has a button for each.
    sizes = print_sizes.saved(row["card_md"], json.loads(run["params"] or "[]"), design.values) if systems.OPEN and design.stats.get("fits") else []
    with engine_run.store_released():
        gathered = _gathered(design, whole, fixed, help_, glb, sources, in_use.size(whole.get("size_mm"), row["source"], run["glb"]), sizes, needs)
        gathered.scan = scans
    if not unchanged(conn, gathered):
        raise Refused(project_files.CHANGED)
    return gathered


@fit_rooms.as_designed
def unchanged(conn, gathered):
    """Is the design still the one this was made from? Asked again before the yes."""
    return project_files.unchanged(conn, gathered.key)


def sources_of(conn, part, shared):
    """[{"host", "id", "version", "title", "name", "license"}] of what this design and the parts in it were opened from. Refused
    when somebody has to be asked first: a link says nothing about whether others may publish what it holds."""
    own = {row["share_id"] for row in conn.execute("SELECT share_id FROM shares")}
    ids = [part["id"], *(one["id"] for one in db.parts_of(conn, part["project_id"]) if one["name"] in {used["name"] for used in shared.get("parts") or ()})]
    out = {}
    for origin in filter(None, (db.origin_of(conn, id) for id in ids)):
        if origin["id"] in own:
            continue
        if origin["version"] is None or origin["license"] not in published.LICENSES:
            raise Refused(f"“{origin['title'] or part['name']}” came from a link, and a link doesn't say that you may publish it. Ask whoever sent it to publish it first, and open that.")
        out[origin["host"], origin["id"], origin["version"]] = dict(origin)
    theirs = _systems_in(conn, part, shared)
    return [*(one for one in out.values() if one["id"] not in theirs), *theirs.values()]


def _systems_in(conn, part, shared):
    """{id: the credit} of somebody else's systems whose shared files are in this design: the one it is for, or the one its own stands on."""
    from . import system_desk
    from .shared import imported

    uses = {one["name"] for one in shared.get("modules") or ()} | set(imported(part["source"] or ""))
    links = conn.execute("SELECT * FROM system_links WHERE project_id = ? AND made IN ('other', 'base')", (part["project_id"],)).fetchall()
    return {link["system"]: system_desk.source_of(link) for link in links if uses & set(json.loads(link["files"] or "{}"))}


SCAN_FIRST = "This design needs your scan. Say first whether it may go along."


def pack(gathered, said, *, photos=(), films=None, sources=None, app, also=None):
    """That, with what the person says: `title`, `license`, and maybe `about`, `news` and `built`. `photos` come from `photo`,
    `films` are the videos for a light and a dark page by their paths, and `sources` are the projects it was made from, when they are others than the design itself knows: an update keeps those
    its public version names. `also` is what the list says of a system, see `system_desk`. published.Refused says what is missing or not right."""
    if gathered.scan and gathered.kind == "whole" and not gathered.scan["in"]:
        raise Refused(SCAN_FIRST)
    add_plan(gathered)
    owed = [*gathered.sources, *(sources or ())]
    sources = [{"id": one["id"], "version": one["version"]} for one in (gathered.sources if sources is None else sources)]
    if said.get("license") == published.LICENSES[0] and any(one.get("license") == published.LICENSES[1] for one in owed):
        raise Refused("You made this from a project that nobody may sell, so nobody may sell this either. Choose “Anything but selling it”.")
    entries = list(gathered.entries)
    own = any(entry["kind"] == "social" for entry, _ in entries)  # a project with many designs brings one that shows them
    entries[3:3] = [*(() if own else [({"path": "social.png", "kind": "social"}, og.card(gathered.glb, said.get("title") or "", gathered.size, f"Invented by {idea['by']}" if (idea := ((also or {}).get("system") or {}).get("invented")) else None))]), *(({"path": f"photos/{n}.jpg", "kind": "photo"}, data) for n, data in enumerate(photos, 1)), *(({"path": path, "kind": "film"}, data) for path, data in (films or {}).items())]
    words = {key: said[key] for key in ("title", "about", "news", "license", "built") if said.get(key) not in (None, "")}
    size = {"size_mm": gathered.size} if gathered.size else {}
    raw = published.write({**words, "from": sources, "kind": gathered.kind, **size, "tools": gathered.tools, "pieces": gathered.pieces, "buy": gathered.buy, **(also or {}), **({"needs": gathered.needs} if gathered.needs else {}), "app": app}, entries)
    return Packed(raw, {entry["path"]: data for entry, data in entries})


def without(packed, *kinds, refused=False):
    """The same without these kinds of files, for a site that doesn't know them yet, or that `refused` the video. None when it has none."""
    said = json.loads(packed.raw)
    kept = [one for one in said["files"] if one["kind"] not in kinds]
    if len(kept) == len(said["files"]):
        return None
    raw = json.dumps({**said, "files": kept}, ensure_ascii=False, separators=(",", ":"), allow_nan=False).encode()
    files = {one["path"]: packed.files[one["path"]] for one in kept}
    published.check(raw, files)
    return Packed(raw, files, packed.seen or packed.mark, (*packed.dropped, *kinds), refused)


def _timeless(path, data):
    """The same design gives the same files, so an update can say what is new. And nobody has to know at what time, in which
    time zone, somebody made them."""
    if path.endswith(".pdf"):  # with as many characters as before, because a PDF counts them
        data = re.sub(rb"\(D:\d{14}[^)]*\)", lambda m: b"(D:20000101000000Z".ljust(len(m[0]) - 1) + b")", data)
        return re.sub(rb"/ID\s*\[<[0-9A-Fa-f]+>\s*<[0-9A-Fa-f]+>\]", lambda m: re.sub(rb"(?<=<)[0-9A-Fa-f]+", lambda n: b"0" * len(n[0]), m[0]), data)
    if path.endswith(".3mf"):
        out, ids = io.BytesIO(), {}
        named = lambda m: ids.setdefault(m[0], str(uuid.UUID(int=len(ids) + 1)).encode())  # noqa: E731
        with zipfile.ZipFile(io.BytesIO(data)) as was, zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as now:
            for one in was.infolist():
                now.writestr(zipfile.ZipInfo(one.filename), re.sub(rb"[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}", named, was.read(one)), zipfile.ZIP_DEFLATED)
        return out.getvalue()
    return data


def add_plan(gathered):
    """How to make it, for the project's page, with a picture for each step. A design whose plan nurb can't make goes along without one,
    and its page shows the lists. What a page has no room for is told in `lost`."""
    if gathered.plan is not None:
        return gathered.plan
    try:
        plan, pictures = gathered.page.result()
        gathered.page = None
        plan.pop("buy", None)  # it stands in the list
        if gathered.fixed:
            plan.pop("wiring", None)
        plan, bare = _with_room(plan, pictures)
        files = {"plan.json": json.dumps(plan, ensure_ascii=False, separators=(",", ":"), allow_nan=False).encode()}
        files |= {path: pictures[_picture(path)] for path in sorted(published_plan.files(plan))}
        for path, data in files.items():
            published.look("plan" if path == "plan.json" else "step", path, data)
    except Exception as why:  # whatever goes wrong there, everything else of the project is good
        print(f"a project without its plan: {type(why).__name__}: {why} {getattr(why, 'where', '')}", flush=True)
        gathered.lost.append(("The plan on the page", "This design has more in it than the page can show. It still shows the files, and what to buy." if isinstance(why, published.Refused) else "nurb couldn't make it for this design. The page still shows the files, and what to buy."))
        gathered.plan = {}
        return gathered.plan
    if bare:
        gathered.lost.append(("Some pictures on the page", f"It has room for {published_plan.PICTURES}, so {bare} of its lines come without one."))
    gathered.entries += [({"path": path, "kind": "plan" if path == "plan.json" else "step"}, data) for path, data in files.items()]
    # A project is found by its tools, and they are ones its plan names.
    gathered.tools = [one["name"] for one in plan.get("need", ()) if one["name"] in FOUND_BY][:30]
    gathered.plan = plan
    return plan


def _picture(path):
    return path.removeprefix("steps/").removesuffix(".png")


def _with_room(plan, pictures):
    """(the plan with as many pictures as a page has room for, how many of its lines lost theirs). The dark ones go first, because a
    page can show the light one, then those of the single prints, and those of the steps last. No step ever goes."""
    def fit():
        used = published_plan.named(plan)
        plan["pictures"] = {name: one for name, one in plan["pictures"].items() if name in used}
        files = published_plan.files(plan)
        return len(files) <= published_plan.PICTURES and sum(len(pictures[_picture(path)]) for path in files) <= published_plan.ALL

    if fit():
        return plan, 0
    for one in plan["pictures"].values():
        one.pop("dark", None)
    bare = 0
    for rows in (plan.get("prints", {}).get("rows", ()), plan.get("order", ()), plan.get("steps", ())):
        for row in reversed(rows):
            if fit():
                return plan, bare
            bare += row.pop("picture", None) is not None
    return plan, bare


# What is worth most to somebody who builds it. The single pieces come last, because the print files have all of them.
WORTH = ("code", "licenses", "board", "steps", "shopping", "cut-list", "wiring", "svg", "dxf", "true-size", "3mf", "stl")


def _gathered(design, whole, fixed, help_, glb, sources, size, sizes=(), needs=None):
    if fixed:
        whole["files"][0]["content"] = base64.b64encode(engine_run.export_geometry(design.identity, "stl", overrides=design.values or None)[0]).decode()
    notes = published.notes(whole)
    whole = published.without_notes(whole)
    data, meshes = _beside(whole)
    picture, page, (made, lost) = _side_by_side(design, glb)
    pieces, buy, tools = _lists(design, made)
    made, its = print_sizes.added(design, made, sizes, design.stats.get("bbox") or ())
    lost += its.missing
    along, needed = _needed(design, needs, its) if needs else ([], [])
    made += along
    names = {one["name"] for one in pieces}
    entries = [({"path": "design.json", "kind": "design"}, data), ({"path": "view.glb", "kind": "view"}, light_view.lighter(light_view.drawn(glb), VIEW)), ({"path": "picture.png", "kind": "picture"}, picture.result()), *meshes]
    code = {f"code/{one['name']}.py": one["source"].encode() for one in whole.get("programs") or ()}
    if texts := _licenses(whole.get("programs") or ()):
        entries.append(({"path": "code/LICENSES.txt", "kind": "licenses", "label": "Licenses", "note": "For the code in here that somebody else wrote."}, texts.encode()))
    shown = _shown(whole)
    risks = [one for part in shown for one in (_exposed_code(part["text"], part["name"]) if part["what"] in ("part", "helper", "code") else exposed(part["text"], part["name"], prose=False))]
    gathered = Gathered(design, "fixed" if fixed else "whole", size, entries, pieces, buy, tools, lost, shown, notes, risks, fixed, sources, help_, glb, page)
    before = len(entries)
    add_plan(gathered)
    # The card for links, the photos and both videos come later, and there has to be room for them.
    count = published.MOST - PHOTOS - 2 - sum(entry["kind"] not in ("mesh", "plan", "step") for entry, _ in entries) - 1
    room = published.WHOLE - 2 * published.MB - PHOTOS * PHOTO - 2 * published.FILM - sum(len(data) for _, data in entries)
    taken, bare = {}, []
    for at, file in sorted(enumerate(made), key=lambda one: (WORTH.index(one[1].kind), one[0])):
        if fixed and file.kind in ("code", "wiring", "board"):
            continue  # a shape has no boards
        about = {key: value for key, value in file.about.items() if key != "for"}
        if on := [name for name in file.about.get("for", ()) if name in names]:
            about["for"] = on
        # The programs go without their comments, as they are in the design.
        data = _timeless(file.path, code.get(file.path, file.data))
        try:
            published.look(file.kind, file.path, data)
        except published.Refused as why:
            print(f"left out of a project: {file.path}: {why.code}", flush=True)
            lost.append((file.label, "This file didn't pass nurb's own check."))
            continue
        if len(taken) == count or len(data) > min(room, published.FILE):
            bare.append((file, len(data)))
            continue
        room -= len(data)
        taken[at] = {"path": file.path, "kind": file.kind, "label": file.label, "note": file.note, **about}, data
    lost += _bare(bare, any(entry["kind"] == "3mf" for entry, _ in taken.values()))
    entries[before:before] = [taken[at] for at in sorted(taken)]
    there = {entry["path"] for entry, _ in taken.values()}
    gathered.sizes = replace(its, names={path: name for path, name in its.names.items() if path in there})
    gathered.needs = [{**one, "files": [path for path in one["files"] if path in there]} for one in needed]
    return gathered


def _bring(conn, part, whole, names):
    """The parts that this one can't be used without come along in its design, so nurb can say there too that it needs them. One that can't
    come leaves the design as it was."""
    for row in db.parts_of(conn, part["project_id"]):
        if row["name"] not in names or row["name"] in {one["name"] for one in whole["parts"]} or (run := db.latest_ok_run(conn, row["id"])) is None:
            continue
        try:
            theirs = share.bundle(conn, row, run, {})
        except (share.Incomplete, ValueError, SyntaxError):
            continue
        if scan_of(conn, part["project_id"], theirs):
            continue
        there = {whole["name"], *(one["name"] for one in whole["parts"])}
        whole["parts"] = [*whole["parts"], *(one for one in [{key: theirs[key] for key in ("name", "title", "source", "card_md")}, *theirs["parts"]] if one["name"] not in there)]
        for key, by in (("modules", "name"), ("files", "path"), ("measurements", "name")):
            there = {one[by] for one in whole[key]}
            whole[key] = [*whole[key], *(one for one in theirs[key] if one[by] not in there)]
        whole["format"] = max(whole["format"], theirs["format"])


def _needed(design, needs, sizes):
    """(print files with exactly the parts that this one can't be used without, and what the list says of them): one of it for each number
    that its sizes take, the usual size first. People who print a holder from its own page have its pins then, whatever becomes of the
    system's page."""
    paths, name = [sizes.usual, *(path for path in sizes.names if path != sizes.usual)] if sizes.names else [None], design.part["name"]
    groups = {}
    for path in paths:
        wanted = needs.of(name, sizes.fits.get(path, design.stats.get("fits") or []))
        groups.setdefault(tuple(wanted.items()), []).append(path)
    files, out = [], []
    for wanted, its in groups.items():
        if not wanted:
            continue
        told, paths = needs.told(dict(wanted)), []
        try:
            plates = goes_with.printed(design.identity, dict(wanted))
        except ValueError as why:  # it still says what it needs
            print(f"no print file for what {name} needs: {why}", flush=True)
            plates = []
        for n, data in enumerate(plates, 1):
            words = goes_with.said(told)
            path = f"files/needed-{print_sizes.called(words)}{f'-plate-{n}' if len(plates) > 1 else ''}.3mf"
            paths.append(path)
            files.append(project_files.File(path, "3mf", f"{words}{f', plate {n}' if len(plates) > 1 else ''}"[:100], project_files._short(f"{design.title} can’t be used without these. Open it in your slicer and pick your own printer."), data, {"unit": "mm"}))
        out.append({"parts": told, "files": paths, **({"sizes": its} if len(groups) > 1 else {})})
    return files, out


def _bare(files, printed):
    """[(what, why)] for the files that found no room. Many single pieces are one line."""
    size = lambda bytes: f"{round(bytes / published.MB)} MB"  # noqa: E731
    there = " It’s in the print files." if printed else ""
    pieces = [one for one in files if one[0].kind == "stl" and one[1] <= published.FILE]
    out = [(file.label, f"It’s {size(bytes)}, and nurb.app takes files of up to {size(published.FILE)}.{there if file.kind == 'stl' else ''}" if bytes > published.FILE else "nurb.app has no room for it with everything else in this project.") for file, bytes in files if (file, bytes) not in pieces]
    if pieces:
        out.append(("One piece by itself" if len(pieces) == 1 else f"{len(pieces)} of the pieces by themselves", f"nurb.app has no room for them.{' All of them are in the print files.' if printed else ''}"))
    return out


def _side_by_side(design, glb):
    """(the design's own picture, the plan for the page, its files). The first two are futures that are done, because what is wrong
    with the plan is said where the plan is used. The files and the page need the steps and the prints, which are made once for both."""
    tell, counts, lock = engine_run._telling({"project_id": design.part["project_id"], "part_name": design.part["name"]}), {}, threading.Lock()

    def counted(who):
        """One number for the pictures of the files and of the page: two that take turns would jump."""
        def hear(what):
            with lock:
                if what and what["doing"] == "picturing":
                    counts[who] = what["done"], what["total"]
                    what = what | {"done": sum(done for done, _ in counts.values()), "total": sum(total for _, total in counts.values())}
                if what:
                    tell(what)
                elif sum(done for done, _ in counts.values()) == sum(total for _, total in counts.values()):
                    tell(None)
        return hear

    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        picture = pool.submit(share.cutout, glb)
        concurrent.futures.wait([pool.submit(design.steps), pool.submit(fit_rooms.carried(design.prints))])  # what is wrong with one is said where it's used
        page = pool.submit(fit_rooms.carried(project_files.as_page), design, counted("page"))
        with progress.heard(counted("files")):
            made = project_files.make(design)
    return picture, page, made


BESIDE = 256 * 1024  # a smaller mesh stays inside, also in a large design


def _beside(whole):
    """(`design.json`, [(entry, data)] of the meshes beside it). A design that fits has all of it inside, so that every nurb
    can open it. Otherwise each mesh lies beside it once, packed, however many names it has."""
    raw = lambda design: json.dumps(design, ensure_ascii=False, allow_nan=False).encode()  # noqa: E731
    data = raw(whole)
    if len(data) <= published.DESIGN:
        return data, []
    files = [dict(one) for one in whole["files"]]
    sizes = [(one["path"], len(one["content"]) * 3 // 4) for one in files]
    beside, entries = {}, []
    for one in sorted(files, key=lambda one: -len(one["content"])):
        ending = one["path"].rsplit(".", 1)[-1].lower()
        if len(one["content"]) < BESIDE or ending not in published.MESHES:
            continue
        content = base64.b64decode(one.pop("content"))
        known = ending, published.fingerprint(content)
        if known not in beside:
            packs = ending not in ("3mf", "glb")
            beside[known] = f"design/{len(beside) + 1}.{ending}" + ".gz" * packs
            sent = published.packed(content) if packs else content
            if len(content) > published.MESH_OPEN or len(sent) > (most := published.MESH if packs else published.FILE):
                # What it may have unpacked, as far as this one tells.
                raise TooBig(len(content), min(published.MESH_OPEN, most * len(content) // len(sent)), sizes)
            entries.append(({"path": beside[known], "kind": "mesh"}, sent))
        one |= {"file": beside[known], "bytes": len(content)}
    data = raw(whole | {"format": max(whole["format"], share.LARGE), "files": files})
    once = {one["file"]: one["bytes"] for one in files if "file" in one}
    if len(data) > published.DESIGN or len(entries) > published.FILES["mesh"][1]:
        raise TooBig(len(data) + sum(once.values()), published.DESIGN + sum(once.values()), sizes)
    if sum(once.values()) > published.MESHES_OPEN or sum(len(sent) for _, sent in entries) > ROOM:
        raise TooBig(sum(once.values()), published.MESHES_OPEN, sizes)
    return data, entries


def _licenses(code):
    """The whole license texts of code somebody else wrote and nurb ships, once each, under the names of the programs they are
    for. A program is theirs as long as it carries their notice, also when the person changed the rest of it."""
    out = []
    for text in sorted((pathlib.Path(__file__).parent / "ready").glob("*/LICENSE")):
        notice = {line for path in text.parent.glob("*.py") for line in published.quiet(path.read_text(encoding="utf-8")).splitlines() if line.startswith("#")}
        if names := [f"{one['name']}.py" for one in code if notice and notice <= set(one["source"].splitlines())]:
            out.append(f"{', '.join(names)}\n\n{text.read_text(encoding='utf-8').strip()}\n")
    return "\n\n".join(out)


def _shown(design):
    """The design in readable pieces, with everything in it that somebody could read."""
    out = [{"what": "part", "name": design.get("title") or design["name"], "text": design["source"]}]
    out += [{"what": "part", "name": one.get("title") or one["name"], "text": one["source"]} for one in design.get("parts") or ()]
    out += [{"what": "helper", "name": one["name"], "text": one["source"]} for one in design.get("modules") or ()]
    out += [{"what": "code", "name": one["name"], "text": one["source"]} for one in design.get("programs") or ()]
    for one in design.get("files") or ():
        data = base64.b64decode(one["content"])
        code = one["path"].lower().endswith(".py")
        readable = code or one["path"].lower().endswith((".txt", ".json", ".csv", ".toml", ".svg"))
        out.append({"what": "helper" if code else "file", "name": one["path"], "text": data.decode() if readable else "", "bytes": len(data)})
    if rows := design.get("measurements"):
        out.append({"what": "measurements", "name": "Measurements", "text": "\n".join(f"{one['name']}: {one['value']:g} {one['unit']}" for one in rows)})
    return out


# What it takes to make a piece that way. None of it says what the person has.
TOOL = {"print": "3D printer", "sheet": "Saw", "cnc": "CNC router", "laser": "Laser cutter", "cutter": "Cutting machine"}

FOUND_BY = {*TOOL.values(), "Drill", "Soldering iron"}


def _lists(design, made):
    """(pieces, buy, tools) for the page. A size stands only where a checked plan says it."""
    sized = {}
    for one in [*((design.plans["cut"] or {}).get("panels") or ()), *((design.plans["leather"] or {}).get("rows") or ())]:
        sized.setdefault(one["name"], []).append(one)
    pieces = []
    for row in (design.stats.get("making") or {}).get("rows", ()):
        if row["how"] not in published.HOWS:
            continue
        piece = {"name": row["name"][:100], "how": row["how"], "count": row["count"], "material": row["material"][:100]}
        if row["how"] in ("sheet", "leather") and len(plans := sized.get(row["name"], ())) == 1:
            piece |= {"size": [round(v, 1) for v in plans[0]["size"]], "thick": round(plans[0]["thick"], 2)}
        pieces.append(piece)
    if not making.nothing_printed(design.stats):
        # One STL for each different piece, and how many of it.
        for file in made:
            if file.kind == "stl":
                pieces.append({"name": file.about["for"][0][:100], "how": "print", "count": file.about.get("copies", 1)})
    tools = list(dict.fromkeys(TOOL[one["how"]] for one in pieces if one["how"] in TOOL))
    buy = []
    for group in project_pages.shopping(design):
        if group["title"] in ("Material", "Buy"):
            link = lambda row: re.sub(r"^https://(www\.)?", "", row["link"] or "").rstrip("/")  # noqa: E731
            buy += [{"name": row["name"][:200], "count": row["count"] or 0, "note": (row["note"] or link(row))[:200]} for row in group["rows"]]
        elif group["title"] == "Tools":
            tools += [row["name"] for row in group["rows"] if row["name"] in ("Drill", "Soldering iron")]
    return pieces[: published.ROWS], buy[: published.ROWS], tools[:30]


# --- the site -----------------------------------------------------------------


class No(Exception):
    """The site said no. `code` is what the app goes by, `answer` all it said."""

    def __init__(self, status, answer):
        super().__init__(answer.get("error") or "nurb.app said no.")
        self.status, self.code, self.answer = status, answer.get("code"), answer


def _asked(ask, method, path, body=None, key=None):
    """`ask(method, path, body, key)` gives (status, answer). `body` is bytes, or a dict to send as JSON, and `key` goes
    along as the Idempotency-Key. It raises OSError when there is no answer, and then nobody knows what happened."""
    with engine_run.store_released():
        status, answer = ask(method, path, body, key)
    if not 200 <= status < 300:
        raise No(status, answer)
    return answer


def fingerprint(part_id):
    """What the site knows a design by before it has an id: the same on all of a person's computers, and shown to nobody."""
    return hashlib.sha256(f"nurb-design-1:{part_id}".encode()).hexdigest()


def project_of(conn, ask, host, part_id, old_link=None):
    """The project this design is on that host, as the site tells it now. A new one when there is none, or it was taken down."""
    told = None if old_link else _there(conn, ask, host, part_id)
    return told or _asked(ask, "GET", f"/projects/{_made(conn, ask, host, part_id, old_link)}")


def project_id_of(conn, ask, host, part_id):
    """Only its id."""
    told = _there(conn, ask, host, part_id)
    return told["id"] if told else _made(conn, ask, host, part_id)


def make_places(conn, ask, host, part_ids):
    """A project for each of these that has none yet, in this order, with one request."""
    new = [id for id in part_ids if not db.publication_of(conn, id, host)][:100]
    if len(new) > 1:
        for id, project in zip(new, _asked(ask, "POST", "/projects", {"designs": [fingerprint(id) for id in new]})["ids"], strict=True):
            db.set_publication(conn, id, host, project)
            yield id, project


def _there(conn, ask, host, part_id):
    if not (known := db.publication_of(conn, part_id, host)):
        return None
    try:
        told = _asked(ask, "GET", f"/projects/{known}")
    except No as why:
        if why.status not in (404, 410):
            raise
        return None
    return told if told["state"] not in ("down", "removed") else None


def _made(conn, ask, host, part_id, old_link=None):
    made = _asked(ask, "POST", "/projects", {"design": fingerprint(part_id), **({"old_link": old_link} if old_link else {})})
    db.set_publication(conn, part_id, host, made["id"])
    return made["id"]


def offer(conn, ask, host, part_id, packed, project, after):
    """Send the list. `after` is the version that was public when the person began. Returns the version as the site has it,
    waiting for its files and the yes. Asked again after a lost answer, it is the same version."""
    key = db.press_of(conn, part_id, host, packed.mark, after, str(uuid.uuid4()))
    told = _asked(ask, "POST", f"/projects/{project}/versions?after={after}", packed.raw, key)
    if told["state"] == "gone":
        # Somebody called it off meanwhile. Making it again takes a press of its own.
        db.end_press(conn, part_id, host)
        raise No(410, {"code": "gone", "error": "This was called off on another computer."})
    return told


TRIES, PAUSE = 20, 3  # for a file whose connection broke, and seconds between them: a laptop was closed, or the train went through a tunnel


def send(ask, packed, project, version, stop, missing=None, far=None):
    """The files the site doesn't have yet for this version: `missing`, when it has just said so. Once `stop` is set, no other one begins. One
    that broke off is sent again: the site knows each by its bytes, so nothing is there twice, and nothing shows before the yes. `far` goes to the app in place of how far it is."""
    if missing is None:
        waits = _asked(ask, "GET", f"/projects/{project}").get("waiting") or {}
        if waits.get("version") != version or waits["state"] != "draft":
            return
        missing = waits["missing"]
    by = {published.fingerprint(data): data for data in packed.files.values()}

    def one(sha256):
        for left in reversed(range(TRIES)):
            if stop.is_set():
                return
            try:
                return _asked(ask, "PUT", f"/projects/{project}/files/{sha256}", by[sha256])
            except OSError:
                if not left:
                    raise
                stop.wait(PAUSE)

    # A wired project has more than forty files, and each takes the site most of a second.
    everything, still = sum(map(len, by.values())), sum(len(by[one]) for one in missing)
    private_line.together(one, missing, far or {"round": uuid.uuid4().hex, "before": everything - still, "all": everything})


def publish(conn, ask, host, part_id, project, version, mark, yes=None):
    """The person's yes to the list with this mark. `yes` says that they saw the page of a part for a system."""
    told = _asked(ask, "POST", f"/projects/{project}/versions/{version}/publish", {"mark": mark, **({"yes": yes} if yes else {})})
    db.end_press(conn, part_id, host)
    fit_versions.handed_out(conn, conn.execute("SELECT project_id FROM parts WHERE id = ?", (part_id,)).fetchone()[0], [part_id])
    return told


def call_off(conn, ask, host, part_id, project, version):
    """No to a version that waits. `already_public` means that it was faster."""
    told = _asked(ask, "DELETE", f"/projects/{project}/versions/{version}")
    db.end_press(conn, part_id, host)
    return told


def take_down(conn, ask, host, part_id, project):
    told = _asked(ask, "DELETE", f"/projects/{project}")
    db.end_press(conn, part_id, host)
    db.drop_publication(conn, part_id, host)
    return told
