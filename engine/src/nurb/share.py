"""A part as a link anyone can open, and the way back into a library.

nurb.app keeps a snapshot: the part's files at the values it was shared at, a picture,
and the source that rebuilds it. Opening the link in nurb copies that source into a new
part, so the person who opened it can change it like any part of their own. No account
sits on either end; the token handed back at upload is the only thing that can replace
or delete the link, and it stays in the sharer's database.
"""

import ast
import base64
import hashlib
import io
import json
import math
import os
import re
import urllib.error
import urllib.parse
import urllib.request
import uuid

from . import db, fit_tests, making, programs, sandbox, share_dependencies, systems
from .platform_support import portable_component, relative_file

# Overridable so a test, or a local copy of the site, can stand in for nurb.app.
HOST = os.environ.get("NURB_SHARE_HOST", "https://nurb.app").rstrip("/")
FORMAT = 1
# A part that calls made(). A nurb from before made() refuses it and says to update, where
# format 1 would land a part that fails every build.
MIXED = 2
# A design with electronics, and the programs its boards run. A nurb from before them says to update.
WIRED = 3
# One whose meshes lie in files beside it (see `published.whole`). Only a published project has those, never a link.
LARGE = 4
# One with leather, whatever else is in it. A nurb from before it has none of these words. A published one can have meshes
# beside it too.
LEATHER = 5
# One that says how it goes together with others (`systems.py`), whatever else is in it. A nurb from before has no such words.
# A published one can have meshes beside it too.
FITTED = 6
# The page of a whole project with many designs (`many_designs.py`). None of them is in it, each has a page of its own, so a nurb that
# would open only this file has to say that it needs an update.
MANY = 7
# One with words that nurb's functions have since 1.62, whatever else is in it: a nurb from before fails on them in every build.
# A published one can have meshes beside it too. A word that comes later needs a number of its own.
WORDS_62 = 8
NEW_WORDS = {"snap_arm": "opens", "snap_cover": "often", "snap_frame": "often", "cable_clip": "material"}
NEWEST = WORDS_62
WITH_MESHES = (LARGE, LEATHER, FITTED, WORDS_62)  # what can have files beside it
LEATHER_WORDS = {"leather", *(f"leather_{one}" for one in ("back", "bend", "edge", "fold", "gusset", "length", "loop", "mold", "pocket", "rivet", "snap", "stitch"))}
NEWER = "this link was shared from a newer nurb. Update nurb, then open it again."
# The files a share carries, and nothing else: the site refuses any other name.
FILES = ("part.json", "part.glb", "part.stl", "part.3mf", "part.png", "og.png")
# A link as a person pastes it, the app's own scheme, or the bare id.
LINK = re.compile(r"^(?:(?:https?://[^/\s]+)?/s/|nurb://open/)?([A-Za-z0-9]{10})/?$")
TIMEOUT = 60


class ShareError(Exception):
    """A sentence for the person: what went wrong with the link, and what to do."""


def share_id(text):
    """The id inside a link, or None when it is not a share link."""
    found = LINK.match((text or "").strip())
    return found.group(1) if found else None


def url_of(share):
    return f"{HOST}/s/{share}"


NOT_SHARED = "A fit test is for your own printer, so it can't be shared. Share the part it tests instead."


class Incomplete(ValueError):
    """An editable copy would be missing a dependency. `what` names it, as it stands in the code."""

    what = None


def fixed_source(name):
    # Only the generated loader is a fixed copy. A later edit can add controls.
    return f'from nurb import *\n@part\ndef {name}():\n    return load_mesh("meshes/snapshot.stl", units="mm")\n'


def fixed_copy(part, run):
    if json.loads(run["stats"]).get("making"):
        # A fixed copy is the prints alone, and the rest of it would be gone without a word.
        raise ValueError("This one has pieces that aren't printed, so it can only be shared whole, and something it needs can't be included.")
    # A version-one reader already knows how to open a mesh. The STL is filled
    # from the reviewed export, never from a project file with the same name.
    return {
        "format": FORMAT, "name": part["name"], "title": part["title"],
        "fixed": True, "source": fixed_source(part["name"]),
        "params": [], "modules": [], "parts": [], "measurements": [], "card_md": None,
        "files": [{"path": "meshes/snapshot.stl", "content": "", "executable": False}],
        "size_mm": json.loads(run["stats"]).get("bbox"),
        "checks": {key: sum(f.get("severity") == key for f in json.loads(run["findings"])) for key in ("fail", "warn")},
    }


def bundle(conn, part, run, values):
    """What a share says about the part, and everything that rebuilds it elsewhere.

    The source carries the shared values as its defaults, so the copy someone opens is
    the part they saw rather than the one the sharer started from.
    """
    from . import edit

    if fit_tests.is_coupon(part):
        raise ValueError(NOT_SHARED)
    source = part["source"]
    if source == fixed_source(part["name"]):
        raise Incomplete("This part came from a fixed-size copy.")
    if values:
        source, _, _ = edit.apply_to_source(source, values, freeze=True)
    params = [
        {
            "name": p.get("name"),
            "kind": p.get("kind"),
            "value": values.get(p.get("name"), p.get("default")),
        }
        for p in json.loads(run["params"])
        if p.get("kind") in ("int", "float", "bool", "choice", "str", "color", "artwork", "layout")
    ]
    findings = json.loads(run["findings"])
    stats = json.loads(run["stats"])
    modules, parts, files, reads, issues = share_dependencies.collect(conn, part, source, stats.get("_measurements_read") or ())
    if issues:
        why = Incomplete(f"Cannot include {issues[0]}.")
        why.what = list(dict.fromkeys(issues))
        raise why
    if systems.OPEN and systems.files_with({m["name"]: m["source"] for m in modules}):
        from . import fit_versions, system_desk

        # Somebody else's file has their numbers, whatever the parts here were built with last.
        now = {} if system_desk.other(conn, part["project_id"]) else fit_versions.now(conn, part["project_id"])
        modules = [m | {"source": fit_versions.numbered(m["source"], now)} if not m["name"].startswith("base_") else m for m in modules]
    ways = stats.get("making")
    mixed = ways or any(making.says_so(one) for one in (source, *(m["source"] for m in modules), *(p["source"] for p in parts)))
    sources = [source, *(m["source"] for m in modules), *(p["source"] for p in parts)]
    code = {row["name"]: row["source"] for row in db.programs_of(conn, part["project_id"])}
    # Only what this design runs on its boards. wiring.py stays: it is written again from the wires.
    carried = list(dict.fromkeys(name for one in sources for name in programs.needed(one, code)))
    return {
        "format": WORDS_62 if any(map(_has_new_words, sources)) else FITTED if any(map(systems.used_in, sources)) else LEATHER if any(_has_leather(one) for one in sources) else WIRED if carried or any(_has_electronics(one) for one in sources) else MIXED if mixed else FORMAT,
        "name": part["name"],
        "title": part["title"],
        **({"making": ways} if ways else {}),
        "params": params,
        "size_mm": stats.get("finished_bbox", stats.get("bbox")),
        "hardware": [{k: row[k] for k in ("name", "count", "note") if k in row} for row in stats.get("hardware") or []],
        "print_settings": [line for line in stats.get("print_settings") or [] if isinstance(line, str)],
        "checks": {
            "fail": sum(1 for f in findings if f.get("severity") == "fail"),
            "warn": sum(1 for f in findings if f.get("severity") == "warn"),
        },
        "source": source,
        "card_md": part["card_md"],
        "modules": modules,
        "parts": parts,
        **({"programs": [{"name": name, "source": code[name]} for name in carried]} if carried else {}),
        "files": [
            {"path": row["path"], "content": base64.b64encode(row["content"]).decode(), "executable": bool(row["executable"])}
            for row in files
        ],
        "measurements": [
            {"name": row["name"], "value": row["value"], "unit": row["unit"], "how": how, "provisional": provisional}
            for row in db.measurements_of(conn, part["project_id"])
            if row["name"] in reads
            for how, provisional in [fit_tests.portable(dict(row))]
        ],
    }


def _has_electronics(source):
    """Does this source use the words of nurb.electronics, which an older nurb doesn't have?"""
    if "electronics" not in source:
        return False
    return any(
        isinstance(n, ast.ImportFrom) and (n.module == "nurb.electronics" or n.module == "nurb" and any(a.name == "electronics" for a in n.names))
        or isinstance(n, ast.Import) and any(a.name == "nurb.electronics" for a in n.names)
        for n in ast.walk(ast.parse(source))
    )


def wired(shared):
    """Has this design electronics? Its format says so only as long as nothing else in it asks for a newer one."""
    return any(_has_electronics(one["source"]) for one in (shared, *(shared.get("modules") or ()), *(shared.get("parts") or ())))


def _has_leather(source):
    """Does this source call nurb's own words for leather? Not a function of its own by such a name."""
    return "leather" in source and any(call.func.id in LEATHER_WORDS for call in _calls(source))


def _has_new_words(source):
    """Does this source say a word to one of nurb's functions that a nurb before 1.62 doesn't take, or carry a job?"""
    if "nurb.jobs" in source and any(isinstance(n, ast.ImportFrom) and n.module == "nurb.jobs" or isinstance(n, ast.Import) and any(a.name == "nurb.jobs" for a in n.names) for n in ast.walk(ast.parse(source))):
        return True
    return any(word in source for word in NEW_WORDS) and any(said.arg == NEW_WORDS.get(call.func.id) for call in _calls(source) for said in call.keywords if said.arg)


def _calls(source):
    """The calls by a plain name that isn't a function of the design's own, so it is nurb's or the kernel's."""
    tree = list(ast.walk(ast.parse(source)))
    own = {n.name for n in tree if isinstance(n, ast.FunctionDef)}
    own |= {a.asname or a.name for n in tree if isinstance(n, ast.ImportFrom) and not (n.module or "").startswith("nurb") for a in n.names}
    return [n for n in tree if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id not in own]


def picture(glb):
    """The link preview: the part on the stage color, wide like every link card."""
    import numpy as np
    from PIL import Image

    from . import raster

    shot = Image.fromarray(raster.frame(glb, "iso", 1200, 630, ghost=False, shadow=raster.SHADOW, scene=True))
    ground = Image.new("RGBA", shot.size, (0xE5, 0xF0, 0xFB, 255))
    ground.alpha_composite(shot)
    return raster.encode_png(np.asarray(ground.convert("RGB")))


LONG = 1600  # pixels of a cutout's longer side, at least


def cutout(glb):
    """The thing by itself, for a page with a ground of its own, light or dark: nothing behind it and nothing under it,
    seen as every other, and cropped to it. A shown thing whose color the design gives belongs to it, like the pot of a plant
    that is watered. A plain one is only there to check against, and a desk or a wall is where it goes."""
    from . import in_use, raster
    from .instructions import PLACES

    # The longer side of what is drawn takes all but the margins of a square.
    side = math.ceil(LONG / (1 - 2 * raster.PAD))
    return raster.encode_png(raster.frame(glb, "iso", side, side, ghost=False, shadow=None, scene=True if in_use.told(glb) else lambda name: not PLACES.search(name), drawn_only=True))


MOVED = "This link has just become a page of its own. Open it once more."


def _request(method, url, body=None, headers=None, raw=False, moved=False):
    """`moved` asks for a link that has become a project to be refused."""
    request = urllib.request.Request(url, data=body, method=method, headers=headers or {})
    request.add_header("User-Agent", "nurb")
    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
            data = response.read()
            if moved and response.headers.get("Nurb-Project"):
                raise ShareError(MOVED)
            return data if raw else json.loads(data or b"{}")
    except urllib.error.HTTPError as exc:
        try:
            said = json.loads(exc.read()).get("error")
        except (ValueError, AttributeError):
            said = None
        raise ShareError(said or f"nurb.app answered {exc.code}") from None
    except (urllib.error.URLError, TimeoutError, OSError):
        raise ShareError("could not reach nurb.app. Check the internet connection and try again.") from None


def upload(files, existing=None):
    """Send the files to nurb.app. Returns {id, url, token}.

    With `existing` (a stored share row), the same link is replaced in place, so a link
    already sent to someone shows the newer part.
    """
    boundary = uuid.uuid4().hex
    body = io.BytesIO()
    for name, data in files.items():
        body.write(
            f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"; filename="{name}"\r\n'
            "Content-Type: application/octet-stream\r\n\r\n".encode()
        )
        body.write(data)
        body.write(b"\r\n")
    body.write(f"--{boundary}--\r\n".encode())
    headers = {"Content-Type": f"multipart/form-data; boundary={boundary}"}
    if existing is None:
        return _request("POST", f"{HOST}/api/shares", body.getvalue(), headers)
    headers["Authorization"] = f"Bearer {existing['token']}"
    return _request("PUT", f"{HOST}/api/shares/{existing['share_id']}", body.getvalue(), headers)


def remove(existing):
    """Take the link down. A link nurb.app no longer has is already down."""
    try:
        _request(
            "DELETE",
            f"{HOST}/api/shares/{existing['share_id']}",
            headers={"Authorization": f"Bearer {existing['token']}"},
        )
    except ShareError as exc:
        if "no shared part" not in str(exc):
            raise


def fetch(link, projects=False):
    """The bundle behind a link someone was sent. An app that knows `projects` opens those with their credit and not here."""
    found = share_id(link)
    if found is None:
        raise ShareError("that is not a nurb share link. It looks like nurb.app/s/ and ten letters and numbers.")
    try:
        return _request("GET", f"{HOST}/s/{found}/part.json", moved=projects)
    except ShareError as exc:
        if "404" in str(exc) or "no shared part" in str(exc):
            raise ShareError("that link was taken down, or it was never shared.") from None
        raise


def mark(shared):
    """This exact bundle, for a yes that is to it and to nothing the link holds later."""
    return hashlib.sha256(json.dumps(shared, sort_keys=True).encode()).hexdigest()


def peek(link, projects=False):
    """What the app shows before opening a link: the part's name, its picture, and how
    many numbers come with it. Nothing is copied or built yet."""
    shared = fetch(link, projects)
    beside = any(isinstance(one, dict) and "file" in one for one in shared.get("files") or ())
    if shared.get("format") == LARGE or shared.get("format") in WITH_MESHES and beside:
        raise ShareError("this project is too large to open this way. Open it in the nurb app, under Find.")
    if shared.get("format") not in (FORMAT, MIXED, WIRED, LEATHER, FITTED, WORDS_62):
        raise ShareError(NEWER)
    png = _request("GET", f"{HOST}/s/{share_id(link)}/part.png", raw=True)
    return {
        "name": shared.get("name"),
        "title": shared.get("title"),
        "fixed": shared.get("fixed") is True,
        "params": len(shared.get("params") or []),
        "size_mm": shared.get("size_mm"),
        "mark": mark(shared),
        "walled": sandbox.walled(),
        "picture": "data:image/png;base64," + base64.b64encode(png).decode(),
    }


def checked(shared):
    """What a shared bundle holds, once everything in it is something nurb knows: (name, modules, parts, programs,
    files, measurements). A ShareError says why it can't be opened. Nothing is written and nothing in it runs."""
    if not isinstance(shared, dict) or shared.get("format") not in (FORMAT, MIXED, WIRED, LARGE, LEATHER, FITTED, MANY, WORDS_62):
        raise ShareError(NEWER)
    name, source = shared.get("name"), shared.get("source")
    if not isinstance(name, str) or not db.PART_NAME.match(name) or not portable_component(name) or not isinstance(source, str):
        raise ShareError("this shared part is missing its source, so there is nothing to open.")
    if name.endswith("_fit_test"):
        raise ShareError(NOT_SHARED)
    strange = ShareError("this shared part carries a file nurb does not recognise, so it was not opened.")
    # Checked before anything is written: whatever passes here must also build, or the
    # person is left with a part in their library that fails on every build.
    modules = shared.get("modules") or []
    names = [m.get("name") if isinstance(m, dict) else None for m in modules]
    for module, module_name in zip(modules, names):
        kind = module.get("kind") if isinstance(module, dict) else None
        if (
            not isinstance(module_name, str)
            or not module_name.isidentifier()
            or not portable_component(module_name)
            or kind not in ("module", db.PARTS_MODULE_KIND)
            or (kind == db.PARTS_MODULE_KIND and not module_name.startswith("_"))
            or not isinstance(module.get("source"), str)
        ):
            raise strange
    parts = shared.get("parts") or []
    for placed in parts:
        if (
            not isinstance(placed, dict)
            or not isinstance(placed.get("name"), str)
            or not db.PART_NAME.match(placed["name"])
            or not portable_component(placed["name"])
            or not isinstance(placed.get("source"), str)
        ):
            raise strange
    names += [p["name"] for p in parts]
    if len({n.casefold() for n in names}) != len(names) or name.casefold() in {n.casefold() for n in names}:
        raise strange
    # A stranger's code for a board. It is kept as text like the rest, and nurb runs none of it.
    code = shared.get("programs") or []
    if not isinstance(code, list):
        raise strange
    for program in code:
        if (
            not isinstance(program, dict)
            or programs.name_problem(program.get("name"))
            or not portable_component(program["name"])
            or not isinstance(program.get("source"), str)
            or len(program["source"]) > programs.LIMIT
        ):
            raise strange
    if len({program["name"] for program in code}) != len(code):
        raise strange
    files = []
    paths = set()
    for entry in shared.get("files") or []:
        if not isinstance(entry, dict) or not isinstance(entry.get("path"), str) or not isinstance(entry.get("content"), (str, bytes)):
            raise strange
        try:
            path = relative_file(entry["path"])
        except ValueError:
            raise strange from None
        if path.as_posix().casefold() in {p.as_posix().casefold() for p in paths}:
            raise strange
        # What import_folder models rather than stores: a link carrying one was made by
        # hand, and a planted printer.toml would drive every build unseen.
        # Shared links must respect those reserved names on case-insensitive filesystems too.
        if (
            path.as_posix().casefold() in ("printer.toml", "measurements.toml")
            or (len(path.parts) == 1 and path.suffix.casefold() == ".py" and path.stem.isidentifier())
            or (len(path.parts) == 2 and path.parts[0].casefold() == "parts" and path.suffix.casefold() in (".py", ".md"))
        ):
            raise strange
        try:
            content = entry["content"] if isinstance(entry["content"], bytes) else base64.b64decode(entry["content"], validate=True)
        except ValueError:
            raise strange from None
        paths.add(path)
        files.append((path.as_posix(), content))  # nothing from a stranger is runnable
    path_keys = {path.as_posix().casefold() for path in paths}
    if any(parent.as_posix().casefold() in path_keys for path in paths for parent in path.parents):
        raise strange
    rows = shared.get("measurements") or []
    for row in rows:
        if (
            not isinstance(row, dict)
            or not isinstance(row.get("name"), str)
            or isinstance(row.get("value"), bool)
            or not isinstance(row.get("value"), (int, float))
            or not math.isfinite(row["value"])
        ):
            raise ShareError("this shared part carries a measurement nurb cannot read, so it was not opened.")
    return name, modules, parts, code, files, rows


def host():
    """Where links live. An id means something only together with it."""
    return urllib.parse.urlsplit(HOST).netloc.lower()


def land(conn, shared, origin=None, origins=None):
    """A shared bundle as a new part in this library. `origin` is what is known of where it is from (see
    `db.add_origin`), and `origins` the same for parts of it that are from somewhere else, by their names. Returns (project id, part name)."""
    if isinstance(shared, dict) and shared.get("format") == MANY:
        raise ShareError("this project has many designs, and this link opens only one. Open it in the nurb app, under Find.")
    name, modules, parts, code, files, rows = checked(shared)
    with db.transaction(conn):
        project_id = db.create_project(conn, name, needs_approval=True)
        for path, content in files:
            db.add_project_file(conn, project_id, path, content)
        for module in modules:
            db.create_part(conn, project_id, module["name"], module["source"], kind=module["kind"])
        for program in code:
            db.create_part(conn, project_id, program["name"], program["source"], kind=db.CODE_KIND, note=db.CAME_IN)
        for row in rows:
            # Again on the way in, for a link shared before fit tests stayed behind.
            how, provisional = fit_tests.portable(row)
            db.set_measurement(
                conn,
                project_id,
                row["name"],
                float(row["value"]),
                how,
                unit=str(row.get("unit") or "mm"),
                provisional=provisional,
            )
        source = {"title": shared.get("title") or name, **(origin or {})}
        for entry in [*parts, shared]:
            db.add_origin(conn, _add_part(conn, project_id, entry), {**source, **(origins or {}).get(entry["name"], {})})
    return project_id, name


def _add_part(conn, project_id, entry):
    card = entry.get("card_md") if isinstance(entry.get("card_md"), str) else None
    part_id = db.create_part(conn, project_id, entry["name"], entry["source"], card_md=card)
    title = entry.get("title")
    if isinstance(title, str) and title.strip():
        conn.execute("UPDATE parts SET title = ? WHERE id = ?", (title.strip()[: db.NAME_LIMIT], part_id))
    return part_id
