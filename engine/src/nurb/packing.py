"""A design packed as a published project, and the list of what goes along that the person sees before their yes.

`gather` makes everything of one build that would go along, and tells what stays at home and what somebody may not want to
show. `pack` puts the person's words to it, which is quick, and gives the list as the bytes to send and the files. The yes is
to exactly that. docs/people/PROTOCOL.md has the rules, and
`published` holds them. `offer`, `publish`, `call_off` and `take_down` then talk to the site through an `ask` that whoever
holds the session gives them, so nothing here ever sees a session, and no route or tool reaches this file.
"""

import ast
import base64
import hashlib
import io
import json
import pathlib
import re
import uuid
from dataclasses import dataclass, field

from . import (
    db,
    engine_run,
    making,
    og,
    plain,
    programs,
    project_files,
    project_pages,
    published,
    share,
    sketches,
)
from .project_files import Refused

# How long the longer side of a photo is, in pixels: sharp across a computer's screen.
LONG = 2400
PHOTOS, PHOTO = 8, 3 * published.MB  # how many, and how big one may be once it is small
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
    fixed: str | None  # why it goes along as a shape only

    def asks(self):
        """Why this won't open with one click for others: [{"where", "what"}], see `plain`."""
        return plain.problems(json.loads(next(data for entry, data in self.entries if entry["kind"] == "design")))

    def told(self):
        """All of it for the page, without the files themselves."""
        return {
            "asks": self.asks(),
            "kind": self.kind, "size_mm": self.size, "pieces": self.pieces, "buy": self.buy, "tools": self.tools, "files": [{**entry, "bytes": len(data)} for entry, data in self.entries],
            # With `in_make` there is a file as soon as the person picks their machine there, so the page can take them to it.
            "lost": [{"what": what, "why": why, "in_make": why.endswith(project_files.NOT_PICKED)} for what, why in self.lost], "design": self.design, "notes": self.notes, "exposed": self.exposed, "fixed": self.fixed,
        }


@dataclass
class Packed:
    raw: bytes = field(repr=False)  # the list, to be sent exactly so
    files: dict = field(repr=False)  # {path: data}

    @property
    def mark(self):
        return published.fingerprint(self.raw)


def gather(conn, part, run):
    """What of this build would be published. Called with the store's lock held, it lets go of it while it works. Refused, or
    published.Refused for notes that can't be taken out, says why there is nothing."""
    design = project_files.read(conn, part, run)
    row = next(one for one in db.parts_of(conn, part["project_id"]) if one["id"] == part["id"])
    fixed = None
    try:
        whole = share.bundle(conn, row, run, design.values)
    except share.Incomplete as why:
        fixed = " ".join(str(why).split())
        try:
            whole = share.fixed_copy(row, run)
        except ValueError as refused:
            raise Refused(str(refused)) from None
    except (ValueError, SyntaxError) as why:
        raise Refused(str(why)) from None
    # What a published project holds is agreed with the site, and an Arduino's program isn't in there yet.
    if any(sketches.is_one(one["source"]) for one in whole.get("programs") or ()):
        raise Refused("nurb can't publish a project with a program for an Arduino yet.")
    glb = run["glb"]
    with engine_run.store_released():
        gathered = _gathered(design, whole, fixed, glb)
    if not unchanged(conn, gathered):
        raise Refused(project_files.CHANGED)
    return gathered


def unchanged(conn, gathered):
    """Is the design still the one this was made from? Asked again before the yes."""
    return project_files.unchanged(conn, gathered.key)


def pack(gathered, said, *, photos=(), sources=(), app):
    """That, with what the person says: `title`, `license`, and maybe `about`, `news` and `built`. `photos` come from `photo`,
    and `sources` are the projects it was made from. published.Refused says what is missing or not right."""
    entries, view = list(gathered.entries), next(data for entry, data in gathered.entries if entry["kind"] == "view")
    entries[3:3] = [({"path": "social.png", "kind": "social"}, og.card(view, said.get("title") or "", gathered.size)), *(({"path": f"photos/{n}.jpg", "kind": "photo"}, data) for n, data in enumerate(photos, 1))]
    words = {key: said[key] for key in ("title", "about", "news", "license", "built") if said.get(key) not in (None, "")}
    size = {"size_mm": gathered.size} if gathered.size else {}
    raw = published.write({**words, "from": list(sources), "kind": gathered.kind, **size, "tools": gathered.tools, "pieces": gathered.pieces, "buy": gathered.buy, "app": app}, entries)
    return Packed(raw, {entry["path"]: data for entry, data in entries})


def _gathered(design, whole, fixed, glb):
    if fixed:
        whole["files"][0]["content"] = base64.b64encode(engine_run.export_geometry(design.identity, "stl", overrides=design.values or None)[0]).decode()
    notes = published.notes(whole)
    whole = published.without_notes(whole)
    data = json.dumps(whole, ensure_ascii=False, allow_nan=False).encode()
    if len(data) > published.DESIGN:
        raise Refused("This design is too big to publish: with its meshes and pictures it can have 20 MB. A mesh with fewer triangles helps.")
    made, lost = project_files.make(design)
    pieces, buy, tools = _lists(design, made)
    names = {one["name"] for one in pieces}
    entries = [({"path": "design.json", "kind": "design"}, data), ({"path": "view.glb", "kind": "view"}, glb), ({"path": "picture.png", "kind": "picture"}, share.picture(glb))]
    code = {f"code/{one['name']}.py": one["source"].encode() for one in whole.get("programs") or ()}
    if texts := _licenses(whole.get("programs") or ()):
        entries.append(({"path": "code/LICENSES.txt", "kind": "licenses", "label": "Licenses", "note": "For the code in here that somebody else wrote."}, texts.encode()))
    # The card for links and the photos come later, and there has to be room for them.
    most, room = published.MOST - 1 - PHOTOS, published.WHOLE - 2 * published.MB - PHOTOS * PHOTO - sum(len(data) for _, data in entries)
    for file in made:
        if fixed and file.kind in ("code", "wiring"):
            continue  # a shape has no boards
        about = {key: value for key, value in file.about.items() if key != "for"}
        if on := [name for name in file.about.get("for", ()) if name in names]:
            about["for"] = on
        # The programs go without their comments, as they are in the design.
        data = code.get(file.path, file.data)
        try:
            published.look(file.kind, file.path, data)
        except published.Refused as why:
            print(f"left out of a project: {file.path}: {why.code}", flush=True)
            lost.append((file.label, "This file didn't pass nurb's own check."))
            continue
        if len(entries) == most or len(data) > min(room, published.FILE):
            lost.append((file.label, "There's no room for it. A project can have 60 files and 100 MB."))
            continue
        room -= len(data)
        entries.append(({"path": file.path, "kind": file.kind, "label": file.label, "note": file.note, **about}, data))
    shown = _shown(whole)
    risks = [one for part in shown for one in (_exposed_code(part["text"], part["name"]) if part["what"] in ("part", "helper", "code") else exposed(part["text"], part["name"], prose=False))]
    return Gathered(design, "fixed" if fixed else "whole", whole.get("size_mm"), entries, pieces, buy, tools, lost, shown, notes, risks, fixed)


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
TOOL = {"print": "3D printer", "sheet": "Saw", "cnc": "CNC machine", "laser": "Laser cutter", "cutter": "Cutting machine"}


def _lists(design, made):
    """(pieces, buy, tools) for the page. A size stands only where a checked plan says it."""
    sized = {}
    if plan := design.plans["cut"]:
        for one in plan["panels"]:
            sized.setdefault(one["name"], []).append(one)
    pieces = []
    for row in (design.stats.get("making") or {}).get("rows", ()):
        if row["how"] not in published.HOWS:
            continue
        piece = {"name": row["name"][:100], "how": row["how"], "count": row["count"], "material": row["material"][:100]}
        if row["how"] == "sheet" and len(plans := sized.get(row["name"], ())) == 1:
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
        if group["title"] == "Buy":
            buy = [{"name": row["name"][:200], "count": max(1, row["count"] or 1), "note": (row["note"] or "")[:200]} for row in group["rows"]]
        elif group["title"] == "Tools":
            tools += [row["name"] for row in group["rows"] if row["name"] in ("Drill", "Soldering iron")]
    return pieces[:300], buy[:300], tools[:30]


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
    known = db.publication_of(conn, part_id, host)
    if known and not old_link:
        try:
            told = _asked(ask, "GET", f"/projects/{known}")
            if told["state"] not in ("down", "removed"):
                return told
        except No as why:
            if why.status not in (404, 410):
                raise
    made = _asked(ask, "POST", "/projects", {"design": fingerprint(part_id), **({"old_link": old_link} if old_link else {})})
    db.set_publication(conn, part_id, host, made["id"])
    return _asked(ask, "GET", f"/projects/{made['id']}")


def offer(conn, ask, host, part_id, packed, project, after):
    """Send the list and the files the site doesn't have. `after` is the version that was public when the person began.
    Returns the version as the site has it, waiting for the yes. Asked again after a lost answer, it is the same version."""
    key = db.press_of(conn, part_id, host, packed.mark, after, str(uuid.uuid4()))
    told = _asked(ask, "POST", f"/projects/{project}/versions?after={after}", packed.raw, key)
    if told["state"] == "gone":
        # Somebody called it off meanwhile. Making it again takes a press of its own.
        db.end_press(conn, part_id, host)
        raise No(410, {"code": "gone", "error": "This was called off on another computer."})
    by = {published.fingerprint(data): data for data in packed.files.values()}
    for sha256 in told["missing"]:
        _asked(ask, "PUT", f"/projects/{project}/files/{sha256}", by[sha256])
    return {**told, "missing": []}


def publish(conn, ask, host, part_id, project, version, mark):
    """The person's yes to the list with this mark."""
    told = _asked(ask, "POST", f"/projects/{project}/versions/{version}/publish", {"mark": mark})
    db.end_press(conn, part_id, host)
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
