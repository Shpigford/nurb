"""A project somebody publishes, as a list and its files: written, read, and refused. docs/people/PROTOCOL.md is what
this follows, and the site follows the same page. The projects in docs/people/fixtures hold the two together.

Nothing here talks to a server, opens the library or runs anything it reads. Standard library only, apart from
what `share.checked` brings.
"""

import ast
import base64
import gzip
import hashlib
import inspect
import io
import json
import math
import re
import struct
import tokenize
import xml.etree.ElementTree as ET
import xml.parsers.expat
import zipfile
import zlib
from dataclasses import dataclass

VERSION = 1
MB = 1024 * 1024
LICENSES = ("CC-BY-4.0", "CC-BY-NC-4.0")
KINDS = ("whole", "fixed")
# How a piece is made. What is bought is in `buy`.
HOWS = ("print", "sheet", "cnc", "laser", "cutter", "leather", "ordered")
# {kind of file: (what its path looks like, how many there may be)}
FILES = {
    "design": (r"design\.json", 1),
    "mesh": (r"design/[1-9][0-9]{0,2}\.(?:(?:stl|step|stp|obj|ply)\.gz|3mf|glb)", 60),
    "view": (r"view\.glb", 1),
    "picture": (r"picture\.png", 1),
    "social": (r"social\.png", 1),
    "photo": (r"photos/[1-8]\.jpg", 8),
    "film": (r"film(-dark)?\.mp4", 2),
    "stl": (r"files/{name}\.stl", 1000),
    "3mf": (r"files/{name}\.3mf", 1000),
    "dxf": (r"files/{name}\.dxf", 1000),
    "svg": (r"files/{name}\.svg", 1000),
    "cut-list": (r"files/{name}\.pdf", 1000),
    "steps": (r"files/{name}\.pdf", 1000),
    "true-size": (r"files/{name}\.pdf", 1000),
    "shopping": (r"files/{name}\.(pdf|txt)", 1000),
    "wiring": (r"files/{name}\.(pdf|png)", 1000),
    "board": (r"files/{name}\.zip", 1),
    "licenses": (r"code/LICENSES\.txt", 1),
    "plan": (r"plan\.json", 1),
    "step": (r"steps/[a-z0-9][a-z0-9-]{0,64}\.png", 500),
    "code": (r"code/[a-z][a-z0-9_]{0,79}\.py", 1000),
}
NEEDED = ("design", "view", "picture", "social")
NAME = r"[a-z0-9][a-z0-9_-]{0,79}"
LIST, FILE, DESIGN, PHOTO, WHOLE, MOST = MB, 40 * MB, 20 * MB, 5 * MB, 250 * MB, 1000
ROWS = 1000  # pieces, things to buy, and pieces a file is for
MESHES = {"stl", "step", "stp", "obj", "ply", "3mf", "glb"}
# The files of a circuit board: packed, and unpacked.
BOARD, BOARD_OPEN = MB, 8 * MB
# The video of the steps: square, so many pixels a side, pictures a second, and the fewest and most of those.
FILM, FILM_SIDE, FILM_RATE, FILM_LEAST, FILM_MOST = 15 * MB, 720, 30, 90, 2700
# An encoder's parameters are a few numbers.
FILM_SETS = 64
# How the colors of a video are to be read: as the page's own. And what an encoder makes them with, BT.709 or BT.601.
SRGB, MATRICES = 13, (1, 6)
# A mesh of the design in a file of its own: packed, unpacked, and all of them unpacked.
MESH, MESH_OPEN, MESHES_OPEN = 90 * MB, 200 * MB, 300 * MB
# What a 3MF or a list inside a file may grow to once it is unpacked.
UNPACKED = 200 * MB
CODE = 200_000
SIDE = 8000  # the longest side of a picture, in pixels
ID = re.compile(r"[A-Za-z0-9]{10}")
SHA = re.compile(r"[0-9a-f]{64}")
APP = re.compile(r"[0-9]{1,4}\.[0-9]{1,4}\.[0-9]{1,4}")
# Characters that show nothing, turn the text round or end a line where nobody sees it.
HIDDEN = re.compile("[\x00-\x09\x0b-\x1f\x7f-\x9f\u061c\u200b\u200e\u200f\u2028-\u202e\u2060-\u2069\ufeff\ufff9-\ufffb\ud800-\udfff]")

# What each refusal says to the person. The code is what the app and the site go by.
CODES = {
    "json": "The list can't be read.",
    "newer": "This was made with a newer nurb. Update nurb, then open it again.",
    "field": "Something in the list is missing or isn't what it should be.",
    "title": "Give it a title of 1 to 80 characters.",
    "about": "The description can have up to 2,000 characters.",
    "text": "The text has characters nobody can see. Type it again.",
    "license": "Choose one of the two licenses.",
    "source": "nurb can't tell which project this was opened from.",
    "kind": "nurb doesn't know this kind of file.",
    "path": "A file has a name that can't be used.",
    "twice": "Two files have the same name.",
    "missing": "A file that every project needs is missing.",
    "many": "There are too many files.",
    "big": "This is too big.",
    "piece": "A file is for a piece that isn't in the project.",
    "differs": "A file isn't the one in the list.",
    "type": "A file isn't what its name says.",
    "design": "The design can't be opened.",
    "inside": "The design has a file in it that can't be published.",
    "3mf": "A print file has something in it that can't be published.",
    "svg": "A drawing has something in it that can't be published.",
    "pdf": "A page has something in it that can't be published.",
    "photo": "A photo still says where or with what it was taken.",
    "code": "The code isn't the code in the design.",
    "notes": "The design still has notes in it.",
    "film": "The video isn't one that nurb made.",
    "plan": "The plan has something in it that can't be shown.",
}


class Refused(ValueError):
    """`code` is one of CODES, `where` the field or the file it is about."""

    def __init__(self, code, where=""):
        super().__init__(CODES[code])
        self.code, self.where = code, where


@dataclass(frozen=True)
class Read:
    said: dict  # the list, with only what this nurb knows
    ignored: tuple  # what it had besides, as JSON Pointers: "/mood" or "/files/2/color"
    mark: str  # the list's own fingerprint: a yes is to this


def fingerprint(data):
    return hashlib.sha256(data).hexdigest()


# --- writing ------------------------------------------------------------------


def write(said, files):
    """The list for these files, as the bytes to send. `said` is everything but `files`, `nurb` and the numbers, and `files`
    is [(entry without bytes and sha256, data)]. Refused when it breaks a rule, so nothing is sent that can't be taken."""
    entries = [{**entry, "bytes": len(data), "sha256": fingerprint(data)} for entry, data in files]
    raw = json.dumps({"nurb": VERSION, **said, "files": entries}, ensure_ascii=False, separators=(",", ":"), allow_nan=False).encode("utf-8", "surrogatepass")
    check(raw, {entry["path"]: data for entry, data in files})
    return raw


# --- the list -----------------------------------------------------------------


def _json(raw, code, where=""):
    """JSON as JavaScript reads it: every number is a double, and one too big for that is no number."""

    def never(_):
        raise ValueError

    def number(text):
        value = float(text)
        if not math.isfinite(value):
            raise ValueError
        return int(value) if value == int(value) and abs(value) < 2**53 else value

    try:
        return json.loads(raw.decode("utf-8"), parse_constant=never, parse_int=number, parse_float=number)
    except (ValueError, RecursionError):
        raise Refused(code, where) from None


class _Fields:
    """Takes the fields a rule knows out of an object, and remembers what was left over."""

    def __init__(self):
        self.ignored = []

    def object(self, value, where, known):
        if not isinstance(value, dict):
            raise Refused("field", where)
        at = "/" + re.sub(r"[.\[\]]+", "/", where).strip("/") if where else ""
        self.ignored += [f"{at}/{key.replace('~', '~0').replace('/', '~1')}" for key in value if key not in known]
        return {key: value[key] for key in known if value.get(key) is not None}

    def list(self, value, where, most):
        if value is None:
            return []
        if not isinstance(value, list):
            raise Refused("field", where)
        if len(value) > most:
            raise Refused("many", where)
        return value


def _text(value, where, most, *, code="field", lines=False, empty=False):
    """Characters are counted as Unicode code points, so an emoji is as long for Python as for JavaScript."""
    if not isinstance(value, str):
        raise Refused(code, where)
    if HIDDEN.search(value) or not lines and "\n" in value:
        raise Refused("text", where)
    if len(value) > most or not empty and not value.strip():
        raise Refused(code, where)
    return value


def _number(value, where, low, high, *, whole=False):
    # 2.0 and 2 are the same number in JSON, and true is none.
    if type(value) not in (int, float) or not math.isfinite(value) or not low <= value <= high or whole and value != int(value):
        raise Refused("field", where)
    return int(value) if whole else value


def _sizes(value, where, counts):
    if not isinstance(value, list) or len(value) not in counts:
        raise Refused("field", where)
    return [_number(one, where, 0, 1_000_000) for one in value]


def read(raw):
    """A list the site hands out, with what this nurb knows of it. Kinds of files it doesn't know are left out, and a picture
    may be missing, because the site can have hidden it."""
    return _read(raw, sent=False)


def _read(raw, sent):
    from . import published_system

    if len(raw) > LIST:
        raise Refused("big", "list")
    data = _json(raw, "json")
    if not isinstance(data, dict):
        raise Refused("json")
    number = data.get("nurb")
    if type(number) not in (int, float) or number != int(number) or number < 1:
        raise Refused("field", "nurb")
    if number > VERSION:
        raise Refused("newer")
    take = _Fields()
    said = take.object(data, "", ("nurb", "title", "about", "news", "license", "from", "kind", "built", "size_mm", "tools", "pieces", "buy", "files", "for", "system", "needs", "app"))
    said["nurb"] = VERSION
    said["title"] = _text(said.get("title"), "title", 80, code="title")
    said["about"] = _text(said.get("about", ""), "about", 2000, code="about", lines=True, empty=True)
    if "news" in said:
        said["news"] = _text(said["news"], "news", 200)
    if said.get("license") not in LICENSES:
        raise Refused("license")
    if said.get("kind") not in KINDS:
        raise Refused("field", "kind")
    if not isinstance(said.setdefault("built", False), bool):
        raise Refused("field", "built")
    if not isinstance(said.get("app"), str) or not APP.fullmatch(said["app"]):
        raise Refused("field", "app")
    if "size_mm" in said:
        said["size_mm"] = _sizes(said["size_mm"], "size_mm", (3,))
    said["from"] = [_source(take, one, f"from[{n}]") for n, one in enumerate(take.list(said.get("from"), "from", 20))]
    if len({(one["id"], one["version"]) for one in said["from"]}) != len(said["from"]):
        raise Refused("source", "from")
    if "for" in said:
        said["for"] = published_system.belongs(take, said["for"])
    if "system" in said and (its := published_system.system(take, said.pop("system"), sent)):
        said["system"] = its
    if "needs" in said:
        said["needs"] = published_system.needs(take, said["needs"])
    said["tools"] = [_text(one, f"tools[{n}]", 60) for n, one in enumerate(take.list(said.get("tools"), "tools", 30))]
    said["pieces"] = [_piece(take, one, f"pieces[{n}]", sent) for n, one in enumerate(take.list(said.get("pieces"), "pieces", ROWS))]
    said["buy"] = [_bought(take, one, f"buy[{n}]") for n, one in enumerate(take.list(said.get("buy"), "buy", ROWS))]
    entries = [_entry(take, one, f"files[{n}]", sent) for n, one in enumerate(take.list(said.get("files"), "files", MOST + 1 + FILES["step"][1] + FILES["mesh"][1]))]
    said["files"] = [one for one in entries if one is not None]
    _together(said, sent)
    return Read(said, tuple(take.ignored), fingerprint(raw))


def _source(take, value, where):
    one = take.object(value, where, ("id", "version"))
    if not isinstance(one.get("id"), str) or not ID.fullmatch(one["id"]):
        raise Refused("source", where)
    return {"id": one["id"], "version": _number(one.get("version"), where, 1, 1_000_000, whole=True)}


def _piece(take, value, where, sent):
    one = take.object(value, where, ("name", "how", "count", "material", "size", "thick"))
    one["name"] = _text(one.get("name"), f"{where}.name", 100)
    one["count"] = _number(one.get("count"), f"{where}.count", 1, 10_000, whole=True)
    # A way to make things that came later is left out, and the page still names the piece.
    if one.get("how") not in HOWS and (sent or not isinstance(one.pop("how", None), str)):
        raise Refused("field", f"{where}.how")
    if "material" in one:
        one["material"] = _text(one["material"], f"{where}.material", 100)
    if "size" in one:
        one["size"] = _sizes(one["size"], f"{where}.size", (2, 3))
    if "thick" in one:
        one["thick"] = _number(one["thick"], f"{where}.thick", 0, 1_000_000)
    return one


def _bought(take, value, where):
    one = take.object(value, where, ("name", "count", "note"))
    one["name"] = _text(one.get("name"), f"{where}.name", 200)
    one["count"] = _number(one.get("count"), f"{where}.count", 0, 10_000, whole=True)  # 0 is "some", like glue
    one["note"] = _text(one.get("note", ""), f"{where}.note", 200, empty=True)
    return one


def _entry(take, value, where, sent):
    from . import published_plan

    if isinstance(value, dict) and not (isinstance(value.get("kind"), str) and value["kind"] in FILES):
        if sent or not isinstance(value.get("kind"), str):
            raise Refused("kind", where)
        take.ignored.append("/" + re.sub(r"[.\[\]]+", "/", where).strip("/"))
        return None
    one = take.object(value, where, ("path", "kind", "bytes", "sha256", "label", "note", "for", "number", "of", "unit", "paper", "copies"))
    if not isinstance(one.get("path"), str) or not re.fullmatch(FILES[one["kind"]][0].replace("{name}", NAME), one["path"]):
        raise Refused("path", where)
    if not isinstance(one.get("sha256"), str) or not SHA.fullmatch(one["sha256"]):
        raise Refused("field", f"{where}.sha256")
    one["bytes"] = _number(one.get("bytes"), f"{where}.bytes", 1, 2**53 - 1, whole=True)
    if one["bytes"] > {"photo": PHOTO, "design": DESIGN, "plan": published_plan.MOST, "step": published_plan.PICTURE, "board": BOARD, "film": FILM}.get(one["kind"], MESH if one["path"].endswith(".gz") else FILE):
        raise Refused("big", one["path"])
    for key, most in (("label", 100), ("note", 400)):
        if key in one:
            one[key] = _text(one[key], f"{where}.{key}", most)
    if "for" in one:
        one["for"] = [_text(name, f"{where}.for", 100) for name in take.list(one["for"], f"{where}.for", ROWS)]
    for key in ("number", "of", "copies"):
        if key in one:
            one[key] = _number(one[key], f"{where}.{key}", 1, 10_000, whole=True)
    if ("number" in one) != ("of" in one) or one.get("number", 1) > one.get("of", 1):
        raise Refused("field", f"{where}.number")
    if one.get("unit", "mm") not in ("mm", "in"):
        raise Refused("field", f"{where}.unit")
    if one.get("paper", "a4") not in ("letter", "a4"):
        raise Refused("field", f"{where}.paper")
    return one


def _together(said, sent):
    """What no entry can say by itself."""
    from . import published_plan, published_system

    files = said["files"]
    if sum(one["kind"] not in ("plan", "step", "mesh") for one in files) > MOST or any(sum(one["kind"] == kind for one in files) > FILES[kind][1] for kind in ("step", "mesh", "board")):
        raise Refused("many", "files")
    if sum(one["bytes"] for one in files if one["kind"] == "step") > published_plan.ALL:
        raise Refused("big", "steps")
    paths = [one["path"] for one in files]
    if len(set(paths)) != len(paths):
        raise Refused("twice", next(path for path in paths if paths.count(path) > 1))
    # One set of bytes is one kind of file, of one length: that is how the site keeps it.
    known = {}
    for one in files:
        if known.setdefault(one["sha256"], (one["kind"], one["bytes"])) != (one["kind"], one["bytes"]):
            raise Refused("differs", one["path"])
    if sum(one["bytes"] for one in files) > WHOLE:
        raise Refused("big", "files")
    have = {one["kind"] for one in files}
    for kind in NEEDED if sent else NEEDED[:1]:
        if kind not in have:
            raise Refused("missing", kind)
    names = {piece["name"] for piece in said["pieces"]}
    if sent and "step" in have and "plan" not in have and "system" not in said:
        raise Refused("missing", "plan")
    if sent and "film" in have:
        if "plan" not in have:
            raise Refused("missing", "plan")
        if "film.mp4" not in paths:
            raise Refused("missing", "film.mp4")
    if sent and "licenses" in have and "code" not in have:
        raise Refused("missing", "code")
    for one in files:
        if not set(one.get("for", ())) <= names:
            raise Refused("piece", one["path"])
    published_system.together(said, sent)


# --- the files ----------------------------------------------------------------


def check(raw, files):
    """Everything the site looks at in code, on a list and its files ({path: data}) before they are sent. Returns the Read."""
    out = _read(raw, sent=True)
    if set(files) != {one["path"] for one in out.said["files"]}:
        raise Refused("differs", next(iter(sorted(set(files) ^ {one["path"] for one in out.said["files"]}))))
    for one in out.said["files"]:
        same(one, files[one["path"]])
        look(one["kind"], one["path"], files[one["path"]])
    agree(out.said, files)
    return out


def same(entry, data):
    """Are these the bytes the list names? Asked again of everything that is downloaded."""
    if len(data) != entry["bytes"] or fingerprint(data) != entry["sha256"]:
        raise Refused("differs", entry["path"])


def look(kind, path, data):
    """One file by itself: is it what its name says, and is there nothing in it that has no business there?"""
    from . import published_plan

    if kind == "design":
        _design(data)
    elif kind == "mesh":
        try:
            _inside(path.removesuffix(".gz"), unpacked(path, data))
        except Refused as why:
            raise Refused("type" if why.code == "inside" else why.code, path) from None
    elif kind == "photo":
        _photo(data, path)
    elif kind == "code":
        _code(data, path)
    elif kind == "plan":
        published_plan.check(data)
    elif kind == "step":
        published_plan.picture(data, path)
    elif kind == "film":
        film(data, path)
    else:
        LOOKS[path.rsplit(".", 1)[1]](data, path)


def agree(said, files):
    """What only the whole says: the design is of the kind the list names, and the code is the code in the design."""
    from . import published_plan, published_system, share

    if "film.mp4" in files:
        if not published_plan.read(files["plan.json"]).get("steps"):
            raise Refused("film", "film.mp4")
        if "film-dark.mp4" in files and film(files["film-dark.mp4"], "film-dark.mp4") != film(files["film.mp4"], "film.mp4"):
            raise Refused("film", "film-dark.mp4")
    design = whole(files)
    if (design.get("fixed") is True) != (said["kind"] == "fixed"):
        raise Refused("design", "kind")
    # A design in the project's own file would still be handed out once its own page is down.
    many = (said.get("system") or {}).get("whole") == published_system.SET
    if many != (design["format"] == share.MANY) or many and (design["source"] or any(design.get(key) for key in ("modules", "parts", "programs", "files", "measurements"))):
        raise Refused("design", "design.json")
    programs = {f"code/{one['name']}.py": one["source"] for one in design.get("programs") or []}
    for one in said["files"]:
        if one["kind"] != "code":
            continue
        source = files[one["path"]].decode()
        ours = re.fullmatch(r"code/wiring(_[a-z0-9_]+)?\.py", one["path"]) and WIRING.fullmatch(source)
        if re.fullmatch(r"code/code(_[a-z0-9_]+)?\.py", one["path"]) and (starts := STARTS.fullmatch(source)):
            ours = f"code/{starts[1]}.py" in programs
        if not ours and programs.get(one["path"]) != source:
            raise Refused("code", one["path"])
    if "plan.json" not in files:
        published_system.agree(said)
    else:
        published_plan.agree(said, published_plan.check(files["plan.json"]), {one["path"]: struct.unpack(">II", files[one["path"]][16:24]) for one in said["files"] if one["kind"] == "step"})


def packed(data):
    """A mesh as it is sent. The same mesh gives the same bytes, and they say nothing about when they were made."""
    return gzip.compress(data, mtime=0)


def unpacked(path, data):
    """What is in a file beside `design.json`. Refused for more than one thing in it, a name or a time, and for too much."""
    if not path.endswith(".gz"):
        return data
    if data[:8] != b"\x1f\x8b\x08" + bytes(5):
        raise Refused("type", path)
    reader = zlib.decompressobj(31)
    try:
        out = reader.decompress(data, MESH_OPEN + 1)
    except zlib.error:
        raise Refused("type", path) from None
    if len(out) > MESH_OPEN:
        raise Refused("big", path)
    if not reader.eof or reader.unused_data:
        raise Refused("type", path)
    return out


def whole(files):
    """The design in `design.json`, with the meshes that lie beside it back in their places, as bytes. `files` is {path: data}."""
    design, open_ = json.loads(files["design.json"]), {}
    named = {one["file"] for one in design.get("files") or () if "file" in one}
    beside = {path for path in files if path.startswith("design/")}
    if odd := named ^ beside:
        raise Refused("design", min(odd))
    for path in sorted(named):
        open_[path] = unpacked(path, files[path])
        if sum(map(len, open_.values())) > MESHES_OPEN:
            raise Refused("big", path)
    for one in design.get("files") or ():
        if "file" in one:
            one["content"] = open_[one.pop("file")]
            if one.pop("bytes") != len(one["content"]):
                raise Refused("design", one["path"])
    return design


# What `programs.wiring_py` writes: names for pins, and nothing that does anything.
WIRING = re.compile(r"# Written by nurb from the wires in the design\. A change here is lost\.\nimport board\n\n([A-Z][A-Z0-9_]* = board\.[A-Za-z][A-Za-z0-9_]*\n)*")
# What `project_files` writes for a board to start with.
STARTS = re.compile(r"# Starts ([a-z][a-z0-9_]*)\.py, which is the program\.\nimport \1\n")
# What may be inside a design, besides its Python: meshes and drawings it reads, and plain tables.
INSIDE = {"stl", "3mf", "step", "stp", "obj", "ply", "glb", "svg", "png", "jpg", "jpeg", "py", "json", "csv", "txt", "toml"}


# Every field a published design can have, and those of what is in its lists. Another one could hold anything, and nobody
# would see it. `share.land` reads past what it doesn't know, so an older nurb opens a design with a field that came later.
FIELDS = {
    "": ("format", "name", "title", "fixed", "making", "params", "size_mm", "hardware", "print_settings", "checks", "source", "card_md", "modules", "parts", "programs", "files", "measurements"),
    "making": ("printed", "rows", "along"),
    "making/rows": ("how", "name", "count", "material", "letter", "grain", "size", "thick"),
    "params": ("name", "kind", "value"),
    "hardware": ("name", "count", "note"),
    "checks": ("fail", "warn"),
    "modules": ("name", "kind", "source"),
    "parts": ("name", "title", "source", "card_md"),
    "programs": ("name", "source"),
    "files": ("path", "content", "executable", "file", "bytes"),
    "measurements": ("name", "value", "unit", "how", "provisional"),
}
# More than this many values take far more memory than the file, and no design has them.
VALUES = 300_000


def known(design, dropped=None):
    """The design with only the fields a published one can have. `dropped` collects where the others stood, like "/parts/0/memo"."""
    dropped = [] if dropped is None else dropped

    def kept(value, under, at):
        if isinstance(value, list) and under in FIELDS:
            return [kept(one, under, f"{at}/{n}") for n, one in enumerate(value)]
        if not isinstance(value, dict) or under not in FIELDS:
            return value
        dropped.extend(f"{at}/{key}" for key in value if key not in FIELDS[under])
        return {key: kept(one, f"{under}/{key}".lstrip("/"), f"{at}/{key}") for key, one in value.items() if key in FIELDS[under]}

    return kept(design, "", "")


def _design(data):
    from . import share

    if len(re.findall(rb"[,\[{]", re.sub(rb'"(?:[^"\\]|\\.)*"', b"", data, flags=re.DOTALL))) > VALUES:
        raise Refused("design", "design.json")
    shared = _json(data, "design", "design.json")
    if not isinstance(shared, dict) or isinstance(shared.get("format"), bool):
        raise Refused("design", "design.json")
    if type(shared.get("format")) in (int, float) and shared["format"] > share.NEWEST:
        raise Refused("newer", "design.json")
    try:
        json.dumps(shared, ensure_ascii=False).encode()  # half an emoji could not be saved
        files = share.checked(_without_meshes(shared))[4]
    except (share.ShareError, TypeError, AttributeError, KeyError, ValueError):
        raise Refused("design", "design.json") from None
    strange = []
    known(shared, strange)
    if strange:
        raise Refused("design", strange[0])
    if shared.get("fixed") is True:
        # The shape and what loads it. Anything else would be a design that says it is only a shape.
        more = any(shared.get(key) for key in ("modules", "parts", "programs", "measurements"))
        if more or shared["source"] != share.fixed_source(shared["name"]) or [path for path, _ in files] != ["meshes/snapshot.stl"]:
            raise Refused("design", "design.json")
        if files[0][1]:
            LOOKS["stl"](files[0][1], "design.json")
    beside = {one["path"] for one in shared.get("files") or () if "file" in one}
    for path, content in files:
        if path in beside:
            continue  # looked at as a file of its own
        try:
            _inside(path, content)
        except Refused:
            raise Refused("inside", path) from None
    if _noted(shared, files):
        raise Refused("notes", "design.json")


def _without_meshes(shared):
    """The design with nothing in place of each mesh that lies beside it, once what it says of them is right."""
    from . import share

    rows = []
    for one in shared.get("files") or ():
        if "file" in one:
            fine = shared["format"] in share.WITH_MESHES and "content" not in one and isinstance(one["file"], str) and re.fullmatch(FILES["mesh"][0], one["file"])
            if not fine or type(one.get("bytes")) is not int or one["bytes"] < 1 or one["file"].split(".")[1] != one["path"].rsplit(".", 1)[-1].lower():
                raise ValueError("a mesh")
            one = {"path": one["path"], "content": b"", "executable": one.get("executable", False)}
        elif "bytes" in one:
            raise ValueError("a mesh")
        rows.append(one)
    return shared | {"files": rows}


def _inside(path, content):
    kind = path.rsplit(".", 1)[-1].lower() if "." in path else ""
    if kind not in INSIDE or not content:
        raise Refused("inside")
    if kind == "stl" and content[:5].lower() == b"solid" and len(content) != _stl_size(content) or kind in ("step", "stp", "obj", "py", "json", "csv", "txt", "toml"):
        _words(content)
    elif kind == "ply":
        if content[:3] != b"ply":
            raise Refused("inside")
    elif kind in ("jpg", "jpeg"):
        _photo(content, path)
    elif kind == "svg":
        _svg(content, path, drawn=False)
    else:
        LOOKS[kind](content, path)


# --- notes --------------------------------------------------------------------

# What stands in place of how somebody measured something.
MEASURED = "from a published project"
# Ways a program reads its own explanations, so that taking them out could change what it does.
READS_ITSELF = re.compile(r"__doc__|co_consts|\b(getdoc|getsource|getsourcelines|getcomments|linecache|get_docstring)\b|\bhelp\(")


def without_notes(design):
    """The design as it is published. What a person or their agent wrote down for themselves stays at home: comments and
    explanations in the code, the card's text, the saved sizes with their names, and how something was measured. The
    line that explains a size stays, because nurb shows it beside that size. What the design builds is the same."""
    out = known(json.loads(json.dumps(design)))
    for one in (out, *(out.get("modules") or ()), *(out.get("parts") or ()), *(out.get("programs") or ())):
        one["source"] = quiet(one["source"])
        if "card_md" in one:
            one["card_md"] = _card(one["card_md"])
    for row in out.get("measurements") or ():
        row["how"] = MEASURED
    for one in out.get("files") or ():
        if one["path"].lower().endswith(".py"):
            one["content"] = base64.b64encode(quiet(base64.b64decode(one["content"]).decode()).encode()).decode()
        elif one["path"].lower().endswith(".png"):
            one["content"] = base64.b64encode(_plain_png(base64.b64decode(one["content"]))).decode()
    return out


def notes(design):
    """[{"what", "where", "text"}]: what `without_notes` leaves at home, for the person to see. `what` is "comment", "card",
    "sizes" or "measured", and `where` the part or file it is in."""
    from . import checks

    out = []
    for one in (design, *(design.get("modules") or ()), *(design.get("parts") or ()), *(design.get("programs") or ())):
        out += [{"what": "comment", "where": one["name"], "text": text} for text in _taken(one["source"])]
        card = one.get("card_md") or ""
        said = re.sub(r"<!-- AUTO.*?<!-- /AUTO -->|```toml.*?```", "", card, flags=re.S)
        if any(line.strip() and not line.startswith("#") for line in said.splitlines()):
            out.append({"what": "card", "where": one["name"], "text": re.sub(r"\n{3,}", "\n\n", said).strip()})
        try:
            saved = checks.settings_of(card).get("variants")
        except ValueError:
            saved = None
        if isinstance(saved, dict) and saved:
            out.append({"what": "sizes", "where": one["name"], "text": ", ".join(name.replace("_", " ") for name in saved)})
    for one in design.get("files") or ():
        if one["path"].lower().endswith(".py"):
            out += [{"what": "comment", "where": one["path"], "text": text} for text in _taken(base64.b64decode(one["content"]).decode())]
    return out + [{"what": "measured", "where": row["name"], "text": row["how"]} for row in design.get("measurements") or () if row.get("how") not in (None, "", MEASURED)]


def _taken(source):
    """The notes in Python, as they stand there. Comments on lines right after each other are one note."""
    source, spans = _marked(source)
    out, end = [], None  # where the last comment ended
    for first, last, kept in sorted(spans):
        text = source[first:last]
        if text.startswith("#"):
            if end is not None and not source[end:first].strip() and source[end:first].count("\n") == 1:
                out[-1] += "\n" + text
            else:
                out.append(text)
            end = last
            continue
        end = None
        if kept not in ("", "pass"):
            # The lines about sizes go along, so only the others are a note.
            stays = " ".join(kept.split())
            text = "\n".join(line for line in inspect.cleandoc(ast.literal_eval(text)).splitlines() if " ".join(line.split()) not in stays).strip()
        if text:
            out.append(text)
    return out


def _noted(shared, files):
    rows = [shared, *(shared.get("modules") or ()), *(shared.get("parts") or ()), *(shared.get("programs") or ())]
    if any(one.get("card_md") is not None and _card(one["card_md"]) != one["card_md"] for one in rows):
        return True
    if any(row.get("how") != MEASURED for row in shared.get("measurements") or ()):
        return True
    return any(quiet(text) != text for text in [one["source"] for one in rows] + [content.decode() for path, content in files if path.lower().endswith(".py")])


def quiet(source):
    """Python without its comments and explanations, line by line as it was. Refused when that would change what it does."""
    source, spans = _marked(source)
    out = source
    for first, last, kept in sorted(spans, reverse=True):
        line, end = out.rfind("\n", 0, first) + 1, out.find("\n", last)
        end = len(out) if end < 0 else end
        if kept:
            out = out[:first] + kept + out[last:]
        elif not out[line:first].strip() and not out[last:end].strip():
            out = out[:line] + out[end + 1 :]
        else:
            out = out[:first].rstrip(" \t") + out[last:]
    out = out.lstrip("\n")
    if out == source:
        return out
    try:
        same = _does(ast.parse(out)) == _does(ast.parse(source))
    except (SyntaxError, ValueError, RecursionError, MemoryError):
        same = False
    if not same or out != source and READS_ITSELF.search(source):
        raise Refused("notes")
    return out


def _marked(source):
    """(the source with plain line ends, [(where a note starts, where it ends, what stays of it)])."""
    source = source.replace("\r\n", "\n").replace("\r", "\n")
    try:
        tree = ast.parse(source)
        starts = [0]
        for line in source.split("\n"):
            starts.append(starts[-1] + len(line) + 1)
        # The tree counts in UTF-8 bytes, and the tokens in characters.
        at = lambda row, col: starts[row - 1] + len(source[starts[row - 1] : starts[row] - 1].encode()[:col].decode())
        comments = [one for one in tokenize.generate_tokens(io.StringIO(source).readline) if one.type == tokenize.COMMENT]
        stays = _notices(comments)
        spans = [(starts[one.start[0] - 1] + one.start[1], starts[one.end[0] - 1] + one.end[1], "") for one in comments if one.start[0] not in stays]
        spans += [(at(node.lineno, node.col_offset), at(node.end_lineno, node.end_col_offset), kept) for node, kept in _explained(tree)]
        return source, spans
    except (SyntaxError, ValueError, IndexError, tokenize.TokenError, RecursionError, MemoryError):
        raise Refused("notes") from None


# Somebody else's code comes with whose it is and what may be done with it, and that has to stay with it.
WHOSE = re.compile(r"copyright|\(c\)|©", re.IGNORECASE)
TERMS = re.compile(r"licen[sc]e", re.IGNORECASE)


def _notices(comments):
    """The lines of every comment that names a copyright and a license: lines at the edge of the file, one right after the other."""
    blocks = []
    for one in comments:
        if one.start[1]:
            continue
        if blocks and blocks[-1][-1].start[0] == one.start[0] - 1:
            blocks[-1].append(one)
        else:
            blocks.append([one])
    said = lambda block: "\n".join(one.string for one in block)
    return {one.start[0] for block in blocks if WHOSE.search(said(block)) and TERMS.search(said(block)) for one in block}


def _bodies(tree):
    for node in ast.walk(tree):
        for field in ("body", "orelse", "finalbody"):
            if isinstance(getattr(node, field, None), list):
                yield node, field, getattr(node, field)


def _prose(node):
    """A text that stands alone, however it is put together, does nothing: only something it calls or looks up could."""
    if not isinstance(node, ast.Expr):
        return False
    inside = list(ast.walk(node.value))
    acts = (ast.Call, ast.Await, ast.Yield, ast.YieldFrom, ast.NamedExpr, ast.Attribute, ast.Subscript, ast.ListComp, ast.SetComp, ast.DictComp, ast.GeneratorExp)
    return any(isinstance(one, ast.Constant) and isinstance(one.value, (str, bytes)) for one in inside) and not any(isinstance(one, acts) for one in inside)


def _explained(tree):
    """Each text that stands there for a reader alone, with what stays of it."""
    from .registry import docs_in

    for owner, field, body in _bodies(tree):
        for n, node in enumerate(body):
            if not _prose(node):
                continue
            kept = ""
            if n == 0 and isinstance(owner, ast.FunctionDef) and isinstance(getattr(node.value, "value", None), str) and any(isinstance(one, ast.Name) and one.id in ("part", "assembly") for one in owner.decorator_list):
                sizes = docs_in(inspect.cleandoc(node.value.value), {one.arg for one in (*owner.args.args, *owner.args.kwonlyargs)} - {"draft"})
                lines = [f"{name}: {text}" for name, text in sizes.items() if "\\" not in text and '"' not in text]
                kept = '"""' + ("\n" + " " * node.col_offset).join(lines) + '"""' if lines else ""
            yield node, kept or ("pass" if n == 0 and all(map(_prose, body)) else "")


def _does(tree):
    """What is left to run, to compare two sources by."""
    for owner, field, body in list(_bodies(tree)):
        setattr(owner, field, [one for one in body if not _prose(one) and not isinstance(one, ast.Pass)])
    return ast.dump(tree)


def _card(text):
    """Of a card only what the checks and the print go by, and never a sentence."""
    from . import checks

    try:
        found = checks.settings_of(text)
    except ValueError:
        return None
    settings, rows = set(vars(checks.Context())) - {"accepted", "teeth"}, []
    for table, known in (("printer", settings), ("part", settings), ("accepted", {*checks.RULES, *checks.ACROSS})):
        have, kept = found.get(table), []
        for key, value in have.items() if isinstance(have, dict) else ():
            number = type(value) in (int, float) and math.isfinite(value)
            row = isinstance(value, list) and all(type(one) in (int, float) and math.isfinite(one) for one in value)
            named = table != "accepted" and key == "material" and isinstance(value, str) and value.lower() in checks.SHRINK
            if key in known and (number or table != "accepted" and (row or isinstance(value, bool) or named)):
                kept.append(f"{key} = {json.dumps(value.lower() if named else value)}")
        if kept:
            rows += [f"[{table}]", *kept]
    return "```toml\n" + "\n".join(rows) + "\n```\n" if rows else None


def _plain_png(data):
    """A picture without the texts and the camera's data that can ride in it."""
    out, at = [data[:8]], 8
    while at + 12 <= len(data):
        end = at + 12 + struct.unpack(">I", data[at : at + 4])[0]
        if data[at + 4 : at + 8] not in TOLD:
            out.append(data[at:end])
        at = end
    return b"".join(out)


def _words(data):
    try:
        text = data.decode("utf-8")
    except UnicodeDecodeError:
        raise Refused("type") from None
    if "\0" in text:
        raise Refused("type")
    return text


def _code(data, path):
    try:
        if len(_words(data)) > CODE:
            raise Refused("big", path)
    except Refused as why:
        raise Refused(why.code, path) from None


def _txt(data, path):
    try:
        _words(data)
    except Refused:
        raise Refused("type", path) from None


def _stl_size(data):
    return 84 + 50 * struct.unpack("<I", data[80:84])[0] if len(data) >= 84 else -1


def _stl(data, path):
    if len(data) < 134 or len(data) != _stl_size(data):
        raise Refused("type", path)


def _glb(data, path):
    """One file with everything in it: a picture or a buffer behind an address would be fetched by whoever looks."""
    try:
        magic, version, size, length, kind = struct.unpack("<4sIII4s", data[:20])
        if (magic, version, size, kind) != (b"glTF", 2, len(data), b"JSON") or 20 + length > size:
            raise ValueError
        told = json.loads(data[20 : 20 + length].decode("utf-8"))
        rest = data[20 + length :]
        if rest:
            length, kind = struct.unpack("<I4s", rest[:8])
            if kind != b"BIN\0" or len(rest) != 8 + length:
                raise ValueError
        if any("uri" in one for key in ("buffers", "images") for one in told.get(key, ())) or told.get("extensionsRequired"):
            raise ValueError
    except (struct.error, ValueError, TypeError, AttributeError, RecursionError):
        raise Refused("type", path) from None


TOLD = {b"tEXt", b"zTXt", b"iTXt", b"eXIf", b"tIME"}


def _png(data, path):
    at, chunks = 8, []
    while at + 12 <= len(data):
        chunks.append(data[at + 4 : at + 8])
        at += 12 + struct.unpack(">I", data[at : at + 4])[0]
    if data[:8] != b"\x89PNG\r\n\x1a\n" or at != len(data) or chunks[:1] != [b"IHDR"] or chunks[-1] != b"IEND":
        raise Refused("type", path)
    if TOLD & set(chunks):
        raise Refused("photo", path)
    if max(struct.unpack(">II", data[16:24])) > SIDE:
        raise Refused("big", path)
    return set(chunks)


def _jpeg(data):
    """The numbers of a JPEG's segments up to its picture, and its longest side."""
    if data[:2] != b"\xff\xd8" or data[-2:] != b"\xff\xd9":
        raise Refused("type")
    at, found, side = 2, [], 0
    while at + 4 <= len(data):
        if data[at] != 0xFF:
            raise Refused("type")
        mark, size = data[at + 1], struct.unpack(">H", data[at + 2 : at + 4])[0]
        found.append(mark)
        if mark in (0xC0, 0xC1, 0xC2) and size >= 7:
            side = max(struct.unpack(">HH", data[at + 5 : at + 9]))
        if mark == 0xDA:
            if not side:
                raise Refused("type")
            return found, side
        at += 2 + size
    raise Refused("type")


def _photo(data, path):
    try:
        marks, side = _jpeg(data)
    except (Refused, struct.error):
        raise Refused("type", path) from None
    # E0 is the JPEG's own head and E2 its colors. The others hold the place, the camera, the editor and comments.
    if any(0xE1 <= mark <= 0xEF and mark != 0xE2 or mark == 0xFE for mark in marks):
        raise Refused("photo", path)
    if side > SIDE:
        raise Refused("big", path)


# --- 3MF ----------------------------------------------------------------------

PAUSES = "Metadata/Prusa_Slicer_custom_gcode_per_print_z.xml"
SETTINGS = "Metadata/model_settings.config"
BLANK = "Metadata/Slic3r_PE.config"
ENTRIES = re.compile(r"\[Content_Types\]\.xml|_rels/\.rels|3D/[A-Za-z0-9_-]+\.model|3D/Objects/[A-Za-z0-9_-]+\.model|3D/_rels/[A-Za-z0-9_.-]+\.rels")


def _3mf(data, path):
    """Shapes, colors and which filament: never a printer's settings or commands. A pause to put something in is the one exception."""
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            rows = archive.infolist()
            names = [row.filename for row in rows]
            if len({name.casefold() for name in names}) != len(names) or not any(name.startswith("3D/") and name.endswith(".model") for name in names):
                raise ValueError
            if any(row.flag_bits & 1 or row.compress_type not in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED) for row in rows) or sum(row.file_size for row in rows) > UNPACKED:
                raise ValueError
            if (PAUSES in names) != (BLANK in names) or len(names) > 1000:
                raise ValueError
            _tight(data, archive)
            for name in names:
                body = archive.read(name)
                if name == BLANK:
                    if body.strip(b" \t\r\n"):
                        raise ValueError
                    continue
                if not name.endswith(".model") and len(body) > MB:
                    raise ValueError
                _xml(body)
                text = body.decode("utf-8")
                if name.endswith(".rels"):
                    # What belongs together inside the file. An address would lead out of it.
                    if any("TargetMode" in one.attrib or ":" in one.get("Target", "") for one in ET.fromstring(text).iter()):
                        raise ValueError
                elif name == PAUSES:
                    _pauses(ET.fromstring(text))
                elif name == SETTINGS:
                    _slots(ET.fromstring(text))
                elif not ENTRIES.fullmatch(name):
                    raise ValueError
    except (ValueError, zipfile.BadZipFile, zlib.error, EOFError, OSError, NotImplementedError, RuntimeError, struct.error, ET.ParseError, xml.parsers.expat.ExpatError):
        raise Refused("3mf" if data[:4] == b"PK\x03\x04" else "type", path) from None


# What a manufacturer makes a circuit board from, as `board_files` writes it: shapes, holes and which layer it is. No comment
# and no text of anybody's, because nobody would see it.
GERBER = re.compile(r"%(?:TF\.(?:GenerationSoftware,nurb,nurb|Part,Single|FileFunction,[A-Za-z0-9,]{1,40}|FilePolarity,(?:Positive|Negative))|FSLAX46Y46|MOMM|LPD|ADD[0-9]{2,4}C,[0-9]{1,3}\.[0-9]{3})\*%|G01\*|G3[67]\*|D[0-9]{2,4}\*|X-?[0-9]{1,10}Y-?[0-9]{1,10}D0[123]\*|M02\*")
DRILL = re.compile(r"M48|; #@! TF\.FileFunction,Plated,1,2,PTH|FMAT,2|METRIC|T[0-9]{1,2}(?:C[0-9]{1,2}\.[0-9]{3})?|%|G90|G05|X-?[0-9]{1,4}\.[0-9]{3}Y-?[0-9]{1,4}\.[0-9]{3}|M30")
LAYERS = {f"board.{one}" for one in ("GTL", "GBL", "GTS", "GBS", "GTO", "GBO", "GKO")}
HOLES = "board.drl"


def _board(data, path):
    """The eight files of a board with two layers, and nothing beside them."""
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            rows = archive.infolist()
            if sorted(row.filename for row in rows) != sorted({*LAYERS, HOLES}) or sum(row.file_size for row in rows) > BOARD_OPEN:
                raise ValueError
            if any(row.flag_bits & 1 or row.compress_type not in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED) for row in rows):
                raise ValueError
            _tight(data, archive)
            for row in rows:
                known, end = (DRILL, "M30") if row.filename == HOLES else (GERBER, "M02*")
                *lines, last = archive.read(row).decode("ascii").split("\n")
                if last or not lines or lines[-1] != end or not all(known.fullmatch(line) for line in lines):
                    raise ValueError
    except (ValueError, zipfile.BadZipFile, zlib.error, EOFError, OSError, NotImplementedError, RuntimeError, struct.error):
        raise Refused("type", path) from None


def _tight(data, archive):
    """One file right after the other and then the directory, each called the same in both places, so that no two programs
    find different things in it."""
    at = 0
    for row in sorted(archive.infolist(), key=lambda row: row.header_offset):
        mark, _, flags, method, *_, long, extra = struct.unpack("<4sHHHHHIIIHH", data[at : at + 30])
        if row.header_offset != at or mark != b"PK\x03\x04" or flags & 0b1001 or method != row.compress_type or data[at + 30 : at + 30 + long].decode() != row.orig_filename:
            raise ValueError
        at += 30 + long + extra + row.compress_size
    if at != archive.start_dir or archive.comment:
        raise ValueError


def _xml(data):
    """Clean XML in UTF-8, without a type or entities of its own. Read piece by piece, since a model can be big."""

    def never(*_):
        raise ValueError

    def declared(_, encoding, __):
        if encoding and encoding.lower() != "utf-8":
            raise ValueError

    if b"\0" in data or not data.lstrip()[:1] == b"<":
        raise ValueError
    reader = xml.parsers.expat.ParserCreate()
    reader.StartDoctypeDeclHandler, reader.EntityDeclHandler, reader.XmlDeclHandler = never, never, declared
    reader.Parse(data, True)


def _pauses(root):
    """<code> elements whose command is M601 and nothing else, and one <mode>. Read as XML, so how it is spelled doesn't matter."""
    if root.tag != "custom_gcodes_per_print_z" or not root.findall("code"):
        raise ValueError
    for one in root:
        if one.tag not in ("code", "mode") or len(one) or one.tag == "code" and (one.get("gcode"), one.get("type")) != ("M601", "1"):
            raise ValueError


def _slots(root):
    """Which filament a body prints on, and how solid a region is."""
    for one in root.iter():
        if one.tag not in ("config", "object", "part", "metadata") or one.tag == "metadata" and one.get("key") not in ("name", "extruder", "wall_loops", "sparse_infill_density"):
            raise ValueError


# --- SVG ----------------------------------------------------------------------

SVG = "{http://www.w3.org/2000/svg}"
NODES = 100_000
SHAPES = {"svg", "g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "text", "tspan", "title", "desc"}
NEVER = {"script", "foreignobject", "iframe", "object", "embed", "audio", "video", "image", "feimage", "a", "link", "handler", "listener", "set", "animate", "animatemotion", "animatetransform", "discard"}


def _svg(data, path, drawn=True):
    """`drawn` for one of nurb's own files, which are shapes and text. A drawing somebody put into a design may have more,
    as long as nothing in it runs, moves or fetches."""
    try:
        text = _words(data)
        if re.search(r"<!|<\?(?!xml\s)", re.sub(r"<!--.*?-->", "", text, flags=re.DOTALL)):
            raise ValueError
        _xml(data)
        root = ET.fromstring(text)
        nodes = list(root.iter())
        # nurb names the SVG language once, and nothing else. In a drawing a web page can't be hidden.
        if root.tag != SVG + "svg" or len(nodes) > NODES or drawn and text.count("xmlns") != 1 or re.search(r"xmlns(?::[\w.-]+)?\s*=\s*[\"'][^\"']*xhtml", text, re.IGNORECASE):
            raise ValueError
        for node in nodes:
            name = node.tag.rsplit("}", 1)[-1]
            if drawn and (not node.tag.startswith(SVG) or name not in SHAPES) or name.lower() in NEVER:
                raise ValueError
            if name.lower() == "style" and re.search(r"@|animation|transition", node.text or "", re.IGNORECASE):
                raise ValueError
            _style(node.text if name.lower() == "style" else "")
            for key, value in node.attrib.items():
                key = key.rsplit("}", 1)[-1].lower()
                if key == "style" and re.search(r"animation|transition", value, re.IGNORECASE):
                    raise ValueError
                if key.startswith("on") or key == "srcset" or key in ("href", "src") and not value.startswith("#") or drawn and key == "style":
                    raise ValueError
                _style(value)
    except (Refused, ValueError, ET.ParseError, xml.parsers.expat.ExpatError, RecursionError):
        raise Refused("svg" if data.lstrip()[:1] == b"<" else "type", path) from None


def _style(text):
    if text and re.search(r"@import|\\|image-set\(|src\(|url\((?!#)", re.sub(r"[\s\"']", "", text), re.IGNORECASE):
        raise ValueError


# --- DXF ----------------------------------------------------------------------

LINES = {"LINE", "ARC", "CIRCLE", "LWPOLYLINE"}


def _dxf(data, path):
    """Pairs of a number and a value. What is drawn is lines, arcs, circles and outlines, and nothing else."""
    try:
        rows = _words(data).replace("\r\n", "\n").rstrip("\n").split("\n")
        if len(rows) % 2:
            raise ValueError
        if not all(re.fullmatch(r"\s*[+-]?[0-9]{1,9}\s*", rows[n]) for n in range(0, len(rows), 2)):
            raise ValueError
        tags = [(int(rows[n]), rows[n + 1].strip()) for n in range(0, len(rows), 2)]
        tags = [tag for tag in tags if tag[0] != 999]  # a comment, which every reader skips
        if not tags or tags[0] != (0, "SECTION") or tags[-1] != (0, "EOF"):
            raise ValueError
        section = None
        for before, (code, value) in zip([(None, None), *tags], tags):
            if before == (0, "SECTION") and code == 2:
                section = value
            elif section == "ENTITIES" and code == 0 and value not in LINES | {"ENDSEC", "SECTION", "EOF"} or section == "BLOCKS" and code == 0 and value not in ("BLOCK", "ENDBLK", "ENDSEC", "SECTION", "EOF"):
                raise ValueError
    except (Refused, ValueError):
        raise Refused("type", path) from None


# --- PDF ----------------------------------------------------------------------

LINK = b"(https://nurb.app)"
ACTS = {b"/JavaScript", b"/JS", b"/OpenAction", b"/AA", b"/Launch", b"/EmbeddedFile", b"/EmbeddedFiles", b"/Filespec", b"/SubmitForm", b"/ImportData", b"/GoToR", b"/GoToE", b"/RichMedia", b"/Movie", b"/Sound", b"/Rendition", b"/AcroForm", b"/XFA", b"/ObjStm", b"/XRef", b"/Encrypt", b"/EF", b"/FS", b"/AF", b"/FileAttachment"}
WORD = re.compile(rb"[\0\t\n\f\r ]+|%[^\r\n]*|<<|>>|<[0-9A-Fa-f\s]*>|/[^\0\t\n\f\r ()<>\[\]{}/%]*|[\[\]]|[^\0\t\n\f\r ()<>\[\]{}/%]+")
STRING = re.compile(rb"[()\\]")


def _pdf(data, path):
    """Read from the first byte to the last, so that nothing is anywhere a reader could find it and this doesn't. It has to be as
    plain as nurb writes them: one table of objects, no packed ones, nothing that acts, and no link but the one to nurb.app."""
    try:
        if not re.match(rb"%PDF-1\.[0-7]\s", data):
            raise ValueError
        words, starts = _pdf_words(data)
        for n, word in enumerate(words):
            if word[:1] == b"/" and (b"#" in word or word in ACTS):
                raise ValueError
            # "/S /URI" says what kind of thing a link is, and "/URI (...)" where it goes.
            # What an action or a group is. Going to an address is the one action there is.
            if word == b"/S" and words[n + 1] not in (b"/URI", b"/Transparency"):
                raise ValueError
            if word == b"/URI" and words[n + 1] not in (LINK, b">>") and words[n + 1][:1] != b"/":
                raise ValueError
        if words.count(b"xref") != 1 or words.count(b"trailer") != 1 or words.count(b"startxref") != 1 or b"/Prev" in words:
            raise ValueError
        at = words.index(b"xref") + 1
        while words[at] != b"trailer":
            first, count = int(words[at]), int(words[at + 1])
            for n in range(count):
                where, _, used = words[at + 2 + 3 * n : at + 5 + 3 * n]
                if used not in (b"n", b"f") or used == b"n" and starts.get(int(where)) != first + n:
                    raise ValueError
            at += 2 + 3 * count
        if data[int(words[words.index(b"startxref") + 1]) :][:4] != b"xref":
            raise ValueError
    except (ValueError, IndexError):
        raise Refused("pdf" if data[:5] == b"%PDF-" else "type", path) from None


def _pdf_words(data):
    """(every word outside the streams, {where an object starts: its number})."""
    at, words, starts, places = 0, [], {}, []
    while at < len(data):
        if data[at : at + 1] == b"(":
            end, deep = at + 1, 1
            while deep:
                found = STRING.search(data, end)
                if not found:
                    raise ValueError
                end = found.end() + (found[0] == b"\\")
                deep += {b"(": 1, b")": -1}.get(found[0], 0)
            word = data[at:end]
        else:
            found = WORD.match(data, at)
            if not found:
                raise ValueError
            word, end = found[0], found.end()
        if word[:1] not in b"\0\t\n\f\r %":
            words.append(word)
            places.append(at)
            if word == b"obj":
                starts[places[-3]] = int(words[-3])
            elif word == b"stream":
                # Its length stands in the words just before it, as a number and not as a pointer to one.
                since = len(words) - words[::-1].index(b"obj")
                here = words[since:]
                length = here[here.index(b"/Length") + 1]
                if here.count(b"/Length") != 1 or here[here.index(b"/Length") + 3 : here.index(b"/Length") + 4] == [b"R"]:
                    raise ValueError
                end += 2 if data[end : end + 2] == b"\r\n" else 1
                end += int(length)
                if not re.match(rb"\s{0,2}endstream\b", data[end : end + 12]):
                    raise ValueError
        at = end
    return words, starts


# --- the video of the steps ---------------------------------------------------


def _box(kind, *inside):
    data = b"".join(inside)
    return struct.pack(">I", len(data) + 8) + kind + data


def _u32(*numbers):
    return struct.pack(f">{len(numbers)}I", *numbers)


def film_head(side, sps, pps, sizes, keys, matrix=1):
    """Everything before the pictures of a video, as `head` in packages/ui/src/viewer/video/mp4.ts writes it. It follows from
    these numbers alone, so whoever compares has looked at every byte: there is no room for a time, a name or anything else."""
    count, even = len(sizes), _u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000)
    high = b"\xfd\xf8\xf8\0" if sps[1] == 100 else b""
    avcc = _box(b"avcC", b"\1", sps[1:4], b"\xff\xe1", struct.pack(">H", len(sps)), sps, b"\1", struct.pack(">H", len(pps)), pps, high)
    colr = _box(b"colr", b"nclx", struct.pack(">3H", 1, SRGB, matrix), b"\0")
    avc1 = _box(b"avc1", bytes(6), b"\0\1", bytes(16), struct.pack(">2H", side, side), _u32(0x480000, 0x480000, 0), b"\0\1", bytes(32), struct.pack(">2H", 24, 0xFFFF), avcc, colr)

    def moov(first):
        table = _box(
            b"stbl", _box(b"stsd", _u32(0, 1), avc1), _box(b"stts", _u32(0, 1, count, 1)), _box(b"stss", _u32(0, len(keys), *keys)),
            _box(b"stsc", _u32(0, 1, 1, count, 1)), _box(b"stsz", _u32(0, 0, count, *sizes)), _box(b"stco", _u32(0, 1, first)),
        )
        media = _box(
            b"mdia", _box(b"mdhd", _u32(0, 0, 0, FILM_RATE, count), struct.pack(">2H", 0x55C4, 0)), _box(b"hdlr", _u32(0, 0), b"vide", bytes(13)),
            _box(b"minf", _box(b"vmhd", _u32(1, 0, 0)), _box(b"dinf", _box(b"dref", _u32(0, 1), _box(b"url ", _u32(1)))), table),
        )
        track = _box(b"trak", _box(b"tkhd", _u32(3, 0, 0, 1, 0, count), bytes(16), even, _u32(side * 65536, side * 65536)), media)
        return _box(b"moov", _box(b"mvhd", _u32(0, 0, 0, FILM_RATE, count, 0x10000), b"\1\0", bytes(10), even, bytes(24), _u32(2)), track)

    start = _box(b"ftyp", b"isom", _u32(0x200), b"isomiso2avc1mp41")
    before = len(start) + len(moov(0)) + 8
    return start + moov(before) + _u32(sum(sizes) + 8) + b"mdat"


def _pictures(sps):
    """(wide, tall, what is said of the colors) by the parameters that a player goes by. The colors are (the range, 1 for full, then the primaries, the curve and the matrix), or None."""
    plain = sps[4:].replace(b"\0\0\3", b"\0\0")
    bits, at = "".join(f"{one:08b}" for one in plain), 0

    def u(n):
        nonlocal at
        at += n
        return int(bits[at - n : at], 2)

    def ue():
        nonlocal at
        zeros = bits.index("1", at) - at
        if zeros > 16:
            raise ValueError
        at += zeros
        return u(zeros + 1) - 1

    ue()
    if sps[1] == 100 and (ue(), ue(), ue(), u(1), u(1)) != (1, 0, 0, 0, 0):  # 4:2:0 with 8 bits, and nothing scaled
        raise ValueError
    ue()
    order = ue()
    if order == 0:
        ue()
    elif order != 2:
        raise ValueError
    ue(), u(1)
    wide, tall, whole = (ue() + 1) * 16, (ue() + 1) * 16, u(1)
    u(1)
    if not whole:
        raise ValueError
    cut = (ue(), ue(), ue(), ue()) if u(1) else (0, 0, 0, 0)
    colors = None
    if u(1):  # what else there is to say
        if u(1) and u(8) == 255:
            u(32)
        if u(1):
            u(1)
        if u(1) and (u(3), (full := u(1)), u(1))[2]:
            colors = full, u(8), u(8), u(8)
    return wide - 2 * (cut[0] + cut[1]), tall - 2 * (cut[2] + cut[3]), colors


def film(data, path):
    """A video exactly as nurb writes one. The number of its pictures."""
    try:
        at = data.index(b"avcC") + 4
        long = struct.unpack(">H", data[at + 6 : at + 8])[0]
        sps = data[at + 8 : at + 8 + long]
        end = at + 8 + long
        pps = data[end + 3 : end + 3 + struct.unpack(">H", data[end + 1 : end + 3])[0]]
        at = data.index(b"stsz") + 12
        count = struct.unpack(">I", data[at : at + 4])[0]
        if not FILM_LEAST <= count <= FILM_MOST:
            raise ValueError
        sizes = struct.unpack(f">{count}I", data[at + 4 : at + 4 + 4 * count])
        if max(len(sps), len(pps)) > FILM_SETS or sps[0] & 31 != 7 or pps[0] & 31 != 8 or sps[1] not in (66, 77, 100):
            raise ValueError
        wide, tall, colors = _pictures(sps)
        if (wide, tall) != (FILM_SIDE, FILM_SIDE) or colors not in [(0, 1, SRGB, one) for one in MATRICES]:
            raise ValueError
        start = at = data.index(b"mdat", data.index(b"stco")) + 4
        keys = []
        for number, size in enumerate(sizes, 1):
            stop, kinds = at + size, set()
            while at < stop:
                long = struct.unpack(">I", data[at : at + 4])[0]
                if long < 2:
                    raise ValueError
                kinds.add(data[at + 4] & 31)
                at += 4 + long
            if at != stop or kinds not in ({1}, {5}):
                raise ValueError
            if kinds == {5}:
                keys.append(number)
        if at != len(data) or keys[:1] != [1] or data[:start] != film_head(FILM_SIDE, sps, pps, sizes, keys, colors[3]):
            raise ValueError
    except (ValueError, IndexError, struct.error):
        raise Refused("film", path) from None
    return count


LOOKS = {"stl": _stl, "3mf": _3mf, "dxf": _dxf, "svg": _svg, "pdf": _pdf, "png": _png, "glb": _glb, "txt": _txt, "zip": _board}


