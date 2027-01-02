"""A whole system on nurb.app: what of it goes along, the one yes for all of it, and which parts are new since.

A system is a project of its own there, and each part is one that says which system it is `for` (docs/people/PROTOCOL.md, Systems).
`packing` packs each of them as it packs any design, so what stays at home and what is refused is the same as everywhere. Here they are
put together: which parts belong to it, the project of the system itself with what somebody needs first, and the question before the yes.
`system_sending` then sends exactly the lists that were asked about.

A part can also be for somebody else's system. Then this project came from there (`system_links`, `made` is "other"), the system itself
is theirs and never sent, and everything else goes the same way.

All of it only while `systems.OPEN`."""

import ast
import base64
import copy
import functools
import hashlib
import io
import itertools
import json
import re
import threading
import urllib.parse
from dataclasses import dataclass, replace

from . import __version__, arrange, db, engine_run, failures, fit_rooms, fit_tests, fit_versions, in_use, many_designs, packing, private_line, project_files, publish_desk, published, published_system, raster, requirements, share, system_on, systems, typed
from .project_files import Refused

TEST = "fit_test"
NUMBERS = "measurements.toml"  # in what a link remembers of somebody's shared files, their numbers
SMALL = 480, 360  # pixels, for a picture of what somebody needs first
_ready, _lock, _gathering = {}, threading.Lock(), {}  # {project: {part: Gathered}}, for the project looked at last, and {part: a lock}
_asked = {}  # {project: (stamp, system, [Row])}: what the open question is about

FIELDS = {"title": str, "about": str, "news": str, "license": str, "built": bool, "photos": list, "left": list, "out": list, "back": list, "wishes": list, "read": bool}


# --- which system a project is for --------------------------------------------


def add_table(conn):
    """`made` is "own" for a system somebody published, "other" for one of somebody else's that this project makes parts for, and "base" for one
    that the system here stands on. `files`
    has the shared files as they came from there: while they stand, a part that goes on here goes on theirs."""
    conn.execute("""
        CREATE TABLE system_links (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
            host TEXT NOT NULL,
            system TEXT NOT NULL,
            made TEXT NOT NULL,
            title TEXT,
            name TEXT,
            version INTEGER,
            license TEXT,
            address TEXT,
            files TEXT
        )
    """)
    db._stamp_table(conn, "system_links")


def link_of(conn, project_id, host):
    return conn.execute("SELECT * FROM system_links WHERE id = ?", (f"{project_id} {host}",)).fetchone()


def _link_id(project_id, host, made):
    """What a system stands on is remembered beside the one that it is itself."""
    return f"{project_id} {host}{' base' if made == 'base' else ''}"


def link(conn, project_id, host, system, made, *, title=None, name=None, version=None, license=None, address=None, files=None):
    with db.transaction(conn):
        conn.execute(
            "INSERT INTO system_links (id, project_id, host, system, made, title, name, version, license, address, files) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
            " ON CONFLICT (id) DO UPDATE SET system = excluded.system, made = excluded.made, title = excluded.title, name = excluded.name,"
            " version = excluded.version, license = excluded.license, address = excluded.address, files = excluded.files",
            (_link_id(project_id, host, made), project_id, host, system, made, title, name, version, license, address, files and json.dumps(files)),
        )
    db.changed("project", project_id, project_id)


def unlink(conn, project_id, host):
    with db.transaction(conn):
        conn.execute("DELETE FROM system_links WHERE id = ?", (f"{project_id} {host}",))
    db.changed("project", project_id, project_id)


def other(conn, project_id):
    """The link to somebody else's system that this project makes parts for, or None."""
    return conn.execute("SELECT * FROM system_links WHERE project_id = ? AND made = 'other'", (project_id,)).fetchone()


def whose(conn, project_id):
    """The same as the page names it, or nothing."""
    link = other(conn, project_id)
    return {"theirs": {key: link[key] for key in ("title", "name", "address", "system", "license")}} if link else {}


def source_of(link):
    """The credit that every part for somebody else's system owes: their code is in it."""
    return {key: link[key] for key in ("version", "title", "name", "license")} | {"id": link["system"], "host": netloc(link["host"])}


def fingerprint(project_id):
    """What the site knows a system by before it has an id. It is no part, so it is never one of theirs."""
    return hashlib.sha256(f"nurb-system-1:{project_id}".encode()).hexdigest()


def _shared(conn, project_id):
    return {row["name"]: row["source"] or "" for row in db.parts_of(conn, project_id) if row["kind"] in ("module", db.PARTS_MODULE_KIND)}


def _of(conn, project_id):
    sources = {row["name"]: row["source"] or "" for row in db.parts_of(conn, project_id) if row["kind"] == "module"}
    found = systems.find(sources, {row["name"]: float(row["value"]) for row in db.measurements_of(conn, project_id)}) if systems.OPEN else None
    if found and found.get("below"):
        return None  # only begun, on somebody else's, and nothing in it is their own yet
    return found or (many_designs.SYSTEM if systems.OPEN and _has_many(conn, project_id) else None)


def _has_many(conn, project_id):
    """Is this a project whose designs are published together? Two or more, or one whose page is there already."""
    if (link := conn.execute("SELECT made FROM system_links WHERE project_id = ?", (project_id,)).fetchone()) is not None:
        return link["made"] == "own"
    designs = _designs(conn, project_id)
    return len(designs) > 1 and not all(_theirs_as_it_came(conn, id) for id in designs)


def many(conn, project_id):
    """The ids of the designs that go up together when they don't fit one another, or None."""
    system = _of(conn, project_id)
    return _designs(conn, project_id) if system and many_designs.is_many(system) else None


def _theirs_as_it_came(conn, part_id):
    from .system_joined import _untouched

    return _untouched(conn, part_id)


def _designs(conn, project_id):
    """The ids of the designs of such a project: every part that isn't a piece of an assembly here."""
    rows = [row for row in db.parts_of(conn, project_id) if row["kind"] == "part" and not row["archived"] and not fit_tests.is_coupon(row)]
    inside = many_designs.inside({row["name"]: row["source"] or "" for row in rows})
    return [row["id"] for row in rows if row["name"] not in inside]


def as_it_came(conn, link):
    """Does everything in the project that says how somebody else's system holds stand as it came: its files, and the measurements they go by?"""
    files = json.loads(link["files"] or "{}")
    numbers = json.loads(files.pop(NUMBERS, "{}"))
    here = {row["name"]: float(row["value"]) for row in db.measurements_of(conn, link["project_id"])}
    return still_theirs(files, _shared(conn, link["project_id"])) and all(here.get(name) == value for name, value in numbers.items())


def still_theirs(files, now):
    """Does everything that came from their system stand here as it came? More may stand beside it."""
    def said(source):
        return [ast.dump(node) for node in ast.parse(source).body]

    try:
        return all(name in now and set(said(source)) <= set(said(now[name])) for name, source in files.items())
    except SyntaxError:
        return False


# --- its parts ----------------------------------------------------------------


def _core(rows, system, fits):
    """The names of what somebody needs first: what everything stands on or hangs by, and the test print. The other parts have a page of
    their own. On something bought that is what `first` begins with: one part, or all the pins and keys that every holder needs. `fits` has
    those of each part."""
    there = {row["name"] for row in rows}
    base = system["base"]
    main = [base["part"]] if base and base["how"] == "printed" else [name for name in system["first"] if not _is_test(name)]
    if not (base and base["how"] == "printed"):
        locks = list(itertools.takewhile(lambda name: arrange.is_lock(system, fits.get(name) or ()), main)) if base else []
        main = locks or main[:1]
    test = [row["name"] for row in rows if _is_test(row["name"])]
    return [name for name in main if name in there], sorted(test, key=lambda name: name != TEST)[:1]


def _measured(size):
    """18 × 8.6 × 5.6 mm, or None."""
    return " × ".join(f"{int(n + 0.5)}" if n >= 10 else f"{round(n, 1):g}" for n in size) + " mm" if size else None


def _is_test(name):
    return name == TEST or name in ("fit_coupon", "test_print")


def takes(system, fits):
    """What a part takes on its system, in a few words, or None: "2 × 2 holes"."""
    row = max((row for row in fits if row["added"]), key=lambda row: row["count"], default=None)
    covers = row and row.get("covers")
    fit = row and system["fits"].get(row["fit"])
    if not covers or not fit or any(step is None or not step["long"] for step in fit["steps"]):
        return None
    if fit["follows"]:
        return f"{row['count']} place{'' if row['count'] == 1 else 's'}"
    square = system["whole"] == "drawer" and fit["steps"][0]["long"] == fit["steps"][1]["long"]
    return f"{covers[0]} × {covers[1]} {'squares' if square else 'holes' if fit['comes'] == 'gives' else 'places'}"


@dataclass
class Part:
    """A part as the list on the screen has it. `why` it can't go, or None, and `ask` is what somebody can hand to nurb's agent."""

    row: dict
    run: dict | None
    say: str | None = None
    fits: dict | None = None
    why: str | None = None
    ask: str | None = None
    broken: bool = False  # it is built and doesn't go on
    on: bool = True  # ticked when nobody said anything about it yet

    def told(self):
        return {"id": self.row["id"], "title": project_files.titled(self.row), "say": self.say, "why": self.why, "ask": self.ask, "on": self.on and not self.why, "built": bool(self.run)}


def parts_of(conn, project_id, system, made="own"):
    """([Part] with a page of their own, [Part] of the test print and what comes first)."""
    many, designs = many_designs.is_many(system), ()
    if many:
        designs = _designs(conn, project_id)
    rows = [dict(row) for row in db.parts_of(conn, project_id) if row["kind"] == "part" and not row["archived"] and not fit_tests.is_coupon(row)]
    if (base := system_on.below(conn, project_id)) is not None:  # what came with the system under this one is on its page
        rows = [row for row in rows if (came := db.origin_of(conn, row["id"])) is None or came["id"] != base["system"]]
    runs = {row["id"]: db.latest_ok_run(conn, row["id"]) for row in rows}
    main, test = ((), ()) if many else _core(rows, system, {row["name"]: json.loads(run["stats"] or "{}").get("fits") for row in rows if (run := runs[row["id"]])})
    from . import wholes  # which draws the pictures

    known = {id: json.loads(run["stats"] or "{}") if run else {} for id, run in runs.items()}
    pieces = {} if many else wholes.inside(system, [{**{key: row[key] for key in ("name", "source")}, "asks": systems.asks(row["source"]), "fits": known[row["id"]].get("fits") or [], "bbox": known[row["id"]].get("bbox")} for row in rows])
    parts, core = [], []
    for row in rows:
        run, last = runs[row["id"]], db.latest_run(conn, row["id"])
        stats = json.loads(run["stats"] or "{}") if run else {}
        if many and row["id"] not in designs:
            continue  # it stays inside an assembly
        if not many and (row["name"] in pieces or stats.get("assembles") and not stats.get("fits")):
            continue  # made for a part that is put together, or a scene of its parts
        if made == "other" and db.origin_of(conn, row["id"]) is not None:
            continue  # somebody else's
        said = Part(row, run)
        fits = stats.get("fits") or []
        said.say = takes(system, fits)
        said.fits = {one["fit"]: fit_versions.of(conn, project_id, one["fit"], one["version"], one["mark"]) for one in fits}
        broken = next((one for one in json.loads(run["findings"] or "[]") if one.get("severity") == "fail" and str(one.get("rule", "")).startswith("fit_")), None) if run else None
        title = project_files.titled(row)
        if last is None or last["status"] != "ok" or last["revision_id"] != row["current_revision_id"]:
            said.why = failures.said(last["error"]) if last is not None and last["error"] else "It isn’t built yet."
            said.ask = f"“{title}” doesn’t build right now. Please fix it." if last is not None and last["error"] else None
        elif broken:
            said.broken = True
            said.why = broken.get("plain") or broken["message"]
            said.ask = f"“{title}” doesn’t go on: {broken['message']} Please fix it."
        elif many:
            if _theirs_as_it_came(conn, row["id"]):  # it has a page already, and that is theirs
                said.on = False
            said.say = _measured(in_use.size(stats.get("bbox"), row["source"], run["glb"]))
        elif not fits:
            said.on, said.say = False, "Goes on nothing in this system"
        (core if row["name"] in (*main, *test) else parts).append(said)
    order = {name: n for n, name in enumerate(system["first"])}
    parts.sort(key=lambda one: order.get(one.row["name"], len(order)))
    if many:  # as on the page: those that went up first stand first, and a new one is the last
        went = {id: n for n, (id,) in enumerate(conn.execute("SELECT part_id FROM publications ORDER BY rowid"))}
        parts.sort(key=lambda one: went.get(one.row["id"], len(went)))
    core.sort(key=lambda one: _is_test(one.row["name"]))
    return parts, core


# --- the words ----------------------------------------------------------------


def draft(project_id):
    return publish_desk._read(project_id, "words.json")


def keep(project_id, said):
    """Keeps what was typed and which parts stay out. Returns what in it somebody may not want to show."""
    clean = {key: value for key, value in said.items() if key in FIELDS and isinstance(value, FIELDS[key])}
    photos = {path.stem for path in publish_desk._folder(project_id).glob("*.jpg")}
    clean["photos"] = [name for name in clean.get("photos", ()) if name in photos][: packing.PHOTOS]
    for key in ("left", "out", "back"):
        clean[key] = [one for one in clean.get(key, ()) if isinstance(one, str)][:500]
    clean["wishes"] = [{key: one[key][:most] for key, most in (("name", 60), ("say", 100)) if isinstance(one.get(key), str)} for one in clean.get("wishes", ()) if isinstance(one, dict)][: published_system.WISHES]
    publish_desk._write(project_id, "words.json", clean)
    said = [(where, clean.get(where) or "") for where in ("title", "about", "news")] + [("wishes", " ".join(one.values())) for one in clean["wishes"]]
    return [one for where, text in said for one in packing.exposed(text, where)]


def wishes(words):
    """What of them goes out: each one that has a name."""
    said = [{key: " ".join(one[key].split()) for key in ("name", "say") if one.get(key, "").strip()} for one in words.get("wishes", ())]
    return [one for one in said if "name" in one]


def stays(project_id, ids, home):
    """Keeps that these parts stay home, or that they no longer do."""
    words = draft(project_id)
    out = [id for id in words.get("out", ()) if id not in ids]
    publish_desk._write(project_id, "words.json", {**words, "out": [*out, *ids] if home else out})


def belonging(conn, part, id):
    """(what the list of this part says of the system with this id, the credit it owes for that). None for either when there is none."""
    system, link = _of(conn, part["project_id"]), other(conn, part["project_id"])
    theirs = link if link is not None and link["system"] == id else None
    owed = theirs or system_on.below(conn, part["project_id"])
    one = next((one for one in parts_of(conn, part["project_id"], system, "other" if theirs else "own")[0] if one.row["id"] == part["id"]), None) if system else None
    return ({"for": {"system": id, "fits": one.fits, **({"say": one.say} if one.say else {})}} if one and (one.fits or many_designs.is_many(system)) else None), owed and source_of(owed)


def chosen(part, words):
    """Does it go along? What somebody said last counts, and before that the list's own tick."""
    if part.why:
        return False
    return part.row["id"] not in words.get("out", ()) if part.on else part.row["id"] in words.get("back", ())


# --- packing ------------------------------------------------------------------


def ready(conn, project_id, part_id):
    """One part made ready, which takes seconds: what of it would go along. Kept while the project is on the screen."""
    with _lock:
        mine = _gathering.setdefault(part_id, threading.Lock())
    while not mine.acquire(blocking=False):  # a second page asking for the same waits, and not with the library
        with engine_run.store_released():
            mine.acquire()
            mine.release()
    try:
        with _lock:
            for other in [one for one in _ready if one != project_id]:
                del _ready[other]
            held = _ready.setdefault(project_id, {})
        part = conn.execute("SELECT * FROM parts WHERE id = ? AND project_id = ?", (part_id, project_id)).fetchone()
        if part is None:
            raise Refused("This part isn’t there any more.")
        had = held.get(part_id)
        if had is None or not packing.unchanged(conn, had):
            run = db.latest_ok_run(conn, part_id)
            if run is None:
                raise Refused("This part isn’t built yet.")
            if not typed.not_saved(conn, part, run):
                run, broke = engine_run.as_now(conn, part_id, run)
                if run is None:
                    raise Refused(failures.said(broke))
                # The page goes on showing the build with the person's own fit, and another one goes out.
                run = fit_rooms.run_for_others(conn, part, json.loads(run["overrides"]), run)
                if run["glb"] is None:
                    raise Refused(failures.said(run["error"]))
            had = packing.gather(conn, part, run, "out")
            if had.scan and had.kind == "whole":
                raise Refused("It can’t go along without the scan it was made from. You can publish it by itself.")
            had.glb_own, had.films = run["glb"], {}
            packing.add_plan(had)
            held[part_id] = had
    finally:
        mine.release()
    return {"id": part_id, "files": [{"path": entry["path"], "kind": entry["kind"], "bytes": len(data), **({"size": had.sizes.names[entry["path"]]} if entry["path"] in had.sizes.names else {})} for entry, data in had.entries if entry["path"].startswith(("files/", "code/"))], "fixed": had.fixed, "asks": bool(had.asks()), "exposed": had.exposed, "notes": len(had.notes), "sizes": list(had.sizes.names.values()), "needs": had.needs, "missing": [{"what": what, "why": why} for what, why in had.sizes.missing], "nc": _nc(had.sources), "tools": had.tools}


def _nc(sources):
    """Made from something that nobody may sell, so nobody may sell this either."""
    return any(one["license"] == published.LICENSES[1] for one in sources)


def _little(glb):
    """A small picture of one thing, clear where nothing is drawn."""
    import numpy as np
    from PIL import Image

    shot = Image.open(io.BytesIO(share.cutout(glb))).convert("RGBA")
    shot.thumbnail(SMALL)
    return raster.encode_png(np.asarray(shot))


def bought(conn, project_id):
    """A small picture of what somebody buys for this system, or None."""
    from . import wholes

    glb = wholes.bought(conn, project_id)
    return glb and _little(glb)


def picture(conn, project_id, ids=None):
    """(GLB, size) of the whole with these parts in it, each in its own color."""
    from . import wholes

    held = _ready.get(project_id, {})
    runs = {id: {"glb": one.glb_own, "stats": one.key.stats} for id, one in held.items()}
    for id in set(ids or ()) - runs.keys():  # what is public already and doesn't go again, also never at somebody's own fit
        part, run = conn.execute("SELECT * FROM parts WHERE id = ?", (id,)).fetchone(), db.latest_ok_run(conn, id)
        if part is not None and run is not None:
            run = fit_rooms.run_for_others(conn, part, json.loads(run["overrides"]), run)
            runs[id] = {"glb": run["glb"], "stats": run["stats"]}
    return wholes.public(conn, project_id, ids, runs)


def _name(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:60] or "part"


def _design(gathered):
    """`design.json` with its meshes back inside, as `share` writes one."""
    design = published.whole({entry["path"]: data for entry, data in gathered.entries if entry["kind"] in ("design", "mesh")})
    for one in design.get("files") or ():
        if isinstance(one["content"], bytes):
            one["content"] = base64.b64encode(one["content"]).decode()
    return design


def first_said(part, size):
    """What the page calls something that somebody needs first, and says of it."""
    row, stats = part.row, json.loads(part.run["stats"] or "{}") if part.run else {}
    if _is_test(row["name"]):
        numbered = "keep the number that holds without force" if stats.get("room_steps") else "try whether it goes together and apart without force"
        # Whoever has no nurb gets files for one number of it, and has to know which.
        made = fit_rooms.made_for(stats)
        files = f" The files here are made for number{'s' if len(made) > 1 else ''} {' and '.join(map(str, made))}. Did another one fit? Open the system in nurb and say which." if made and len(stats["room_steps"][0]["values"]) > 1 else ""
        said = f"Print it first, and {numbered}."
        return {"name": "The test print", "say": f"{said}{files}" if len(f"{said}{files}") <= 200 else said}
    wide = " × ".join(f"{round(n):g}" for n in (size or ())[:2])
    return {"name": project_files.titled(row), "say": f"Each one is {wide} mm." if wide else None}


def drawn(parts, ids):
    """Which designs the picture of a project with many shows: the first of those that are on its page."""
    return [one.row["id"] for one in parts if one.row["id"] in ids][: many_designs.SHOWN]


@fit_rooms.as_designed
def core_of_many(conn, project_id, title, parts, along, stays):
    """The project itself, when its designs don't fit one another. `along` are the ids of those that go now, and `stays` of those that are there."""
    held, shown = _ready.get(project_id, {}), []
    for id in drawn(parts, {*along, *stays}):
        if (had := held.get(id)) is not None:
            shown.append((next(data for entry, data in had.entries if entry["kind"] == "picture"), had.glb))
            continue
        part, run = conn.execute("SELECT * FROM parts WHERE id = ?", (id,)).fetchone(), db.latest_ok_run(conn, id)
        glb = run and fit_rooms.run_for_others(conn, part, json.loads(run["overrides"]), run)["glb"]
        if glb:
            shown.append((share.cutout(glb), glb))
    if not shown:
        raise Refused("None of these designs is built, so there is nothing to show on the page.")
    tools = [tool for id in (*along, *stays) for tool in (held[id].tools if id in held else publish_desk._read(id, "sent.json").get("tools", ()))]
    return many_designs.core(title, shown, list(dict.fromkeys(tools))), {"whole": published_system.SET, "first": [], "facts": []}


@fit_rooms.as_designed
def core(conn, project_id, system, first, along, stays=()):
    """The system itself, ready to be packed, and what its list says of it. `first` are the Parts somebody needs first, or, in a system
    without any, one of its parts, and `along` are the ids of the other parts that go too: what their code shares comes along here, so
    whoever opens all of it has it once. `stays` are those on the page that don't go again, for the picture of all of it."""
    held = _ready[project_id]
    all_ = [held[one.row["id"]] for one in first]
    glb, _ = picture(conn, project_id, [*(one.row["id"] for one in first), *along, *stays])
    if glb is None:
        raise Refused("nurb can’t put this system together for its picture. Look whether its parts are built.")
    designs = [_design(one) for one in all_]
    whole = copy.deepcopy(designs[0])
    if whole.get("fixed"):
        raise Refused("nurb can’t tell which sizes, parts or files of this system its first part needs, so nobody could open it.")
    others = [*designs[1:], *(_design(held[id]) for id in along)]
    for design in others:
        for key, by in (("modules", "name"), ("files", "path"), ("measurements", "name")):
            known = {one[by] for one in whole.get(key) or ()}
            whole[key] = [*(whole.get(key) or ()), *(one for one in design.get(key) or () if one[by] not in known and not design.get("fixed"))]
        whole["format"] = max(whole["format"], design["format"])
    for design in designs[1:]:
        known = {whole["name"], *(one["name"] for one in whole["parts"])}
        whole["parts"] += [one for one in [{key: design.get(key) for key in ("name", "title", "source", "card_md")}, *design["parts"]] if one["name"] not in known]
    entries, rows, pieces, buy = [], [], [], []
    for one, had in zip(first, all_):
        title, slug = project_files.titled(one.row), _name(project_files.titled(one.row))
        test, printed, sizes = _is_test(one.row["name"]), None, []
        for entry, data in had.entries:
            kind = entry["kind"]
            if not entry["path"].startswith("files/") or entry["path"] in {path for need in had.needs for path in need["files"]} or kind == "stl" and any(other["kind"] == "3mf" for other, _ in had.entries):
                continue  # the plates have all of the single pieces
            path = f"files/{slug}-{entry['path'].removeprefix('files/')}" if entry["path"] in had.sizes.names else f"files/{slug}.{kind}" if kind == "3mf" and printed is None else f"files/{slug}-{entry['path'].removeprefix('files/')}"[:86]
            named = had.sizes.names.get(entry["path"])
            entries.append(({**entry, "path": path, "label": entry["label"] if named else title}, data))
            sizes += [{"name": named, "file": path}] if named else []
            if kind in ("3mf", "stl") and (printed is None or named and entry["path"] == had.sizes.usual):
                printed = path
        entries.append(({"path": f"steps/{slug}.png", "kind": "step"}, _little(had.glb)))
        rows.append({
            **first_said(one, had.size), **({"say": "Pick the size you need.", "sizes": sizes} if sizes else {}),
            "file": printed, "picture": slug, **({"test": True} if test else {}),
        })
        pieces += [piece for piece in had.pieces if piece not in pieces]
        buy += [row for row in had.buy if row not in buy]
    rows.sort(key=lambda row: not row.get("test"))
    base = system["base"]
    if base and base["how"] == "bought":
        row = {"name": base["name"][:100], "say": "You buy this one."}
        if drawn := bought(conn, project_id):
            row["picture"] = "to-buy"
            entries.append(({"path": "steps/to-buy.png", "kind": "step"}, drawn))
        rows.insert(0, row)
    with engine_run.store_released():
        data, meshes = packing._beside(whole)
        drawn = share.cutout(glb)
    main = all_[0]
    made = replace(
        main, kind="whole", size=None, glb=glb, pieces=pieces, buy=buy, tools=main.tools, plan={}, page=None, fixed=None, scan=None, needs=[],
        sources=list({(one["host"], one["id"], one["version"]): one for had in all_ for one in had.sources}.values()),
        entries=[({"path": "design.json", "kind": "design"}, data), ({"path": "view.glb", "kind": "view"}, packing.light_view.lighter(packing.light_view.drawn(glb), packing.VIEW)), ({"path": "picture.png", "kind": "picture"}, drawn), *meshes, *entries],
    )
    return made, {
        "whole": system["whole"], "first": [{key: value for key, value in row.items() if value is not None} for row in rows], "facts": facts(system),
        **({"invented": system["invented"]} if system["invented"] else {}),
        "fits": {name: version for name, version in _versions(conn, project_id, system).items()},
    }


def _fits_below(conn, system, first, along):
    """{fit: version} of the system underneath, by its own names, for those that something here goes on with."""
    used = {name for one in (*first, *along) for name in one.fits or () if "." in name}
    return {name.partition(".")[2]: system["fits"][name]["version"] for name in sorted(used)}


def facts(system):
    """A few lines about it for the page: how far apart things go on, and how they hold."""
    fit = next((one for one in reversed(system["fits"].values()) if not one["follows"]), None)
    longs = [step["long"] for step in fit["steps"] if step] if fit else []
    mm = lambda n: f"{n:g} mm"  # noqa: E731
    out = []
    if longs:
        out.append({"name": "Spacing", "say": "Anywhere along it" if not any(longs) else f"Every {mm(longs[0])}" if len(set(longs)) == 1 else f"{mm(longs[0])} across, {mm(longs[1])} up" if system["whole"] == "wall" else f"{mm(longs[0])} by {mm(longs[1])}"})
    if fit:
        out.append({"name": "Holds", "say": fit["says"][:200]})
    if (base := system["base"] or {}).get("invented"):  # the page names the system underneath, and not whose idea that was
        out.append({"name": "Stands on", "say": f"{base['name']}, invented by {base['invented']['by']}"[:200]})
    return out


def _versions(conn, project_id, system):
    return {name: fit["version"] for name, fit in system["fits"].items()} | fit_versions.now(conn, project_id)


@fit_rooms.as_designed
def stamp(conn, project_id, ids, words):
    """What stands for exactly this on the screen: these parts as they are made ready, and these words."""
    held = _ready.get(project_id, {})
    if [id for id in ids if id not in held or not packing.unchanged(conn, held[id])]:
        raise Refused("Something changed since you opened this. Open it again.")
    lists = [[id, *(published.fingerprint(data) for _, data in held[id].entries)] for id in ids]
    texts = [publish_desk.draft(id).get("about") for id in ids]
    return hashlib.sha256(json.dumps([lists, texts, {key: value for key, value in words.items() if key not in ("left", "out", "back", "read")}], sort_keys=True).encode()).hexdigest()


@dataclass
class Row:
    """One project of those that a yes is to. `part` is None for the system itself."""

    part: str | None
    title: str
    packed: packing.Packed


def called(row, was):
    """What a part is called on its page. One that had a page before it was in a system keeps the name it has there."""
    return (publish_desk.draft(row["id"]).get("title") or was["title"]) if was and "for" not in was else project_files.titled(row)[:80]


def add_film(project_id, part_id, path, title, data):
    """One of the two videos of a part that has some on its page already. The web view makes it anew when the part is another one now."""
    had = _ready.get(project_id, {}).get(part_id)
    if had is None or path not in publish_desk.FILMS:
        raise Refused("Something changed since you opened this. Open it again.")
    if len(data) > published.FILM:
        raise published.Refused("big", path)
    published.look("film", path, data)
    had.films[path] = title, data


def films_of(project_id, part_id, title):
    """Both of its videos with this name in them, or nothing."""
    films = getattr(_ready.get(project_id, {}).get(part_id), "films", {})
    return {path: films[path][1] for path in publish_desk.FILMS} if all(films.get(path, (None,))[0] == title for path in publish_desk.FILMS) else {}


def rows(conn, project_id, system, id, words, wanted, *, link=None, whole=True, public=None, stays=()):
    """[Row] of everything that goes to the site, the system itself first. `id` is the system's there, and `wanted` are the parts' ids. `public`
    has what the site tells of those that are public already: they keep their words, their credits and what others may do with them."""
    parts, first = parts_of(conn, project_id, system, link["made"] if link else "own")
    along = [one for one in parts if one.row["id"] in wanted]
    held, out = _ready.get(project_id, {}), []  # [(part, title, what packs it)], and none of that asks the store again
    said = {"license": words.get("license")}
    if said["license"] is None:
        raise published.Refused("license", "license")
    under = system_on.below(conn, project_id)
    theirs = [source_of(one) for one in (link, under) if one is not None and one["made"] in ("other", "base")]
    many = many_designs.is_many(system)
    if whole:
        made, its = core_of_many(conn, project_id, words["title"], parts, [one.row["id"] for one in along], stays) if many else core(conn, project_id, system, first or along[:1], [one.row["id"] for one in along], [one.row["id"] for one in parts if one.row["id"] in stays and one not in along])
        if asks := wishes(words):
            its["wishes"] = asks
        stands = {"for": {"system": under["system"], "fits": _fits_below(conn, system, first, along)}} if under is not None else {}
        photos = [shot for name in words.get("photos", ()) if (shot := publish_desk.photo(project_id, name))]
        about = {key: words[key] for key in ("title", "about", "news", "built") if words.get(key) not in (None, "")}
        out.append((None, words["title"], functools.partial(packing.pack, made, {**about, **said}, photos=photos, app=__version__, sources=[*made.sources, *(one for one in theirs if one["id"] not in {was["id"] for was in made.sources})], also={"system": its, **stands})))
    for one in along:
        was, own = ((public or {}).get(one.row["id"]) or {}).get("list") or {}, publish_desk.draft(one.row["id"])
        had, title = held[one.row["id"]], called(one.row, was)
        films = films_of(project_id, one.row["id"], title) if was else {}
        more = {key: value for key in ("about", "built") if (value := own.get(key, was.get(key))) not in (None, "")}
        terms = published.LICENSES[1] if many and _nc(had.sources) else was["license"] if was.get("license") == published.LICENSES[0] else said["license"]
        photos = [shot for name in own.get("photos", ()) if (shot := publish_desk.photo(one.row["id"], name))]
        # Their code is in every part for it, so they are named, and their terms hold.
        had = replace(had, sources=[*had.sources, *(own for own in theirs if (own["id"], own["version"]) not in {(was["id"], was["version"]) for was in had.sources})])
        sources = [*had.sources, *(kept for kept in was.get("from") or () if kept["id"] not in {source["id"] for source in had.sources})]
        belongs = {"system": id, "fits": one.fits or {}, **({"say": one.say} if one.say and (one.fits or many) else {})}
        out.append((one.row["id"], title, functools.partial(packing.pack, had, {"title": title, **more, "license": terms}, photos=photos, films=films, sources=sources, app=__version__, also={"for": belongs})))
    with engine_run.store_released():
        return raster.side_by_side(lambda one: Row(one[0], one[1], one[2]()), out)


@fit_rooms.as_designed
def sent_digest(conn, project_id, system):
    """What the system itself is made of, to know whether it has to go again: what its parts share, and what comes first. A project with many designs
    has nothing of them in its own files but their picture (`drawn`)."""
    if many_designs.is_many(system):
        return published_system.SET
    _, first = parts_of(conn, project_id, system)
    return hashlib.sha256(json.dumps([sorted(_shared(conn, project_id).items()), [requirements.input_digest(conn, one.row) for one in first]]).encode()).hexdigest()


def public_first(conn, host, told):
    """{part: how it is on the site} for what comes first in each public system of theirs. It has no page of its own there, so it is as
    public as its system. `told` is what the site says of their projects, by id."""
    out = {}
    for link in conn.execute("SELECT * FROM system_links WHERE host = ? AND made = 'own'", (host,)).fetchall():
        one, system = told.get(link["system"]), _of(conn, link["project_id"])
        if one is None or system is None or many_designs.is_many(system) or not one.get("shown"):
            continue
        sent = publish_desk._read(link["project_id"], "sent.json")
        changed = sent.get("project") == one["id"] and sent.get("version") == one["latest"] and sent.get("design") != sent_digest(conn, link["project_id"], system)
        out |= {part.row["id"]: {"project": one, "changed": changed} for part in parts_of(conn, link["project_id"], system)[1]}
    return out


def netloc(host):
    return urllib.parse.urlsplit(host).netloc.lower()


def no(why, code="refused"):
    return private_line.No(why, code)
