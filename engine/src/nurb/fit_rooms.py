"""How much room each fit of a system gets on somebody's own printer, in their filament: one test print settles it for every part.

`SYSTEM` says where a fit starts. What a person found out by trying is theirs, for that printer, nozzle and filament, and lies in
the table `rooms`. A build gets it as `rooms.toml` beside the measurements, and `room()` reads it there. It never goes along with a
design: whatever leaves this computer is built inside `as_designed`, where nothing of it is there. A file to print is not such a
thing, it is for this very printer.

A test print has a few places, each with a little more room, and numbers from 1. The answer goes by the file that was printed, not by
the design as it is now, because a later test starts somewhere else."""

import contextlib
import contextvars
import functools
import hashlib
import json
import pathlib
import tomllib

from . import db, fit_tests, systems

FILENAME = "rooms.toml"
MOST_ROOM = 5.0

# Whatever is worked out in here is for anybody, so nobody's own fit is in it.
DESIGNED = contextvars.ContextVar("nurb_as_designed", default=False)
# In a build: {fit: the room it got}, {fit: the rooms it tries}, the part's file, and rooms to use in place of all others.
READ = contextvars.ContextVar("nurb_rooms_read", default=None)
TRIED = contextvars.ContextVar("nurb_rooms_tried", default=None)
PART = contextvars.ContextVar("nurb_rooms_part", default=None)
GIVEN = contextvars.ContextVar("nurb_rooms_given", default=None)


class Refused(ValueError):
    """Why an answer can't be kept, in a sentence for whoever gave it."""


def as_designed(work):
    """Everything this does is for other people: built at the room that SYSTEM starts with."""

    @functools.wraps(work)
    def inside(*args, **more):
        token = DESIGNED.set(True)
        try:
            return work(*args, **more)
        finally:
            DESIGNED.reset(token)

    return inside


def carried(work):
    """`work` for another thread, which knows as little of somebody's own fit as this one."""
    return functools.partial(contextvars.copy_context().run, work)


# ---------------------------------------------------------------- in a build


@contextlib.contextmanager
def recording(path):
    tokens = [(var, var.set(value)) for var, value in ((READ, {}), (TRIED, {}), (PART, pathlib.Path(path)))]
    try:
        yield
    finally:
        for var, token in tokens:
            var.reset(token)


@contextlib.contextmanager
def given(rooms):
    """These rooms and no others, {} for where each fit starts. Nothing of it is written down."""
    tokens = [(var, var.set(value)) for var, value in ((GIVEN, rooms), (READ, None), (TRIED, None))]
    try:
        yield
    finally:
        for var, token in tokens:
            var.reset(token)


def _mine(root, fit):
    """What the person found for this fit, in the material of the part that is being built, or None."""
    file = root / FILENAME
    if not file.is_file():
        return None
    from . import checks

    book, part = tomllib.loads(file.read_text(encoding="utf-8")), PART.get()
    own = checks.part_material(part) if part is not None and part.with_suffix(".md").is_file() else None
    return book.get("rooms", {}).get(own or book.get("material"), {}).get(fit)


def room(root, fit):
    """The room this fit gets in this build."""
    name, start = fit["name"], fit["room"]["start"]
    if (rooms := GIVEN.get()) is not None:
        return rooms.get(name, start)
    value = (_mine(root, name) or {"value": start})["value"]
    if (read := READ.get()) is not None:
        read[name] = value
    return value


def _around(middle, by, count):
    least = systems.LEAST_ROOM
    values = [middle + (n - count // 2) * by for n in range(count)]
    lift = max(0.0, least - values[0])
    return [round(one + lift, 3) for one in values]


def steps(root, fit, count):
    """The rooms a test print tries, from the least: around where the fit starts, or further on once all of them were wrong."""
    name, spare = fit["name"], fit["room"]
    middle = spare["start"] if GIVEN.get() is not None else (_mine(root, name) or {"tries": spare["start"]})["tries"]
    values = _around(middle, spare["by"], count)
    if (tried := TRIED.get()) is not None:
        first = 1 + sum(len(one["values"]) for other, one in tried.items() if other != name)
        tried[name] = {"fit": name, "values": values, "first": first, "of": spare["of"], "by": spare["by"], "says": fit["says"], "start": spare["start"]}
    return values


def made_for(stats):
    """The numbers of a test print that others get which its system's files are made for, one for each fit. [] when a build doesn't say."""
    out = []
    for one in stats.get("room_steps") or ():
        if "start" not in one or (values := _around(one["start"], one["by"], len(one["values"]))).count(round(one["start"], 3)) != 1:
            return []
        out.append(one["first"] + values.index(round(one["start"], 3)))
    return out


def bent(root, fit):
    """The fit as this build is held against it: a catch that somebody chose larger gives way by that much more, as they felt."""
    if not fit["room"] or fit["room"]["of"] != "catch":
        return fit
    with given(None):  # only asked, and not a use of it
        more = (_mine(root, fit["name"]) or {"value": fit["room"]["start"]})["value"] - fit["room"]["start"]
    return {**fit, "bends": fit["bends"] + more} if more > 0 else fit


def loose(shape):
    """A test print may have the piece to try with lying loose beside it. Anywhere else two pieces are one that came apart."""
    from .inplace import print_in_place

    if shape is None or not TRIED.get() or any(hasattr(shape, name) for name in ("_nurb_in_place", "_nurb_pieces", "_nurb_scene")) or not hasattr(shape, "solids"):
        return shape
    solids = shape.solids()
    return print_in_place(*solids) if len(solids) > 1 else shape


def keep(shape):
    """Put what this build read and tried on its shape."""
    from .meshpart import ROOT

    if shape is not None and (READ.get() or TRIED.get()):
        shape._nurb_rooms = dict(READ.get() or {}), list((TRIED.get() or {}).values()), ROOT.get()


def tell(stats, rooms):
    """And from there into the build's numbers."""
    read, tried, _ = rooms or ({}, [], None)
    if read:
        stats["_rooms"] = {name: round(value, 4) for name, value in read.items()}
    if tried:
        stats["room_steps"] = tried


# ------------------------------ a test print against what it says

SAME = 0.3  # how much of what differs between two rooms has to be the way the number says


def check(shape, records):
    """(findings, rows) for a test print. A number that stands beside another room than nurb thinks costs somebody a print and every
    part after it, so each place is held against the shape at its own room, and each number against its place."""
    from . import goes_on

    _, tried, root = shape._nurb_rooms
    found, rows, part = [], [], goes_on._part(shape)
    if part is None:
        return [], []
    for one in tried:
        mine = [spec for spec in records if spec["fit"]["name"] == one["fit"]]
        if not mine or "pair" not in mine[0]:
            found.append(_wrong(one, f"the test steps {one['fit']} and never says where. Call fit_at at each of its {len(one['values'])} places, in the order of room_steps"))
            continue
        fit = mine[0]["fit"]
        side, shapes = _tried_shapes(root, fit, one)
        around = goes_on._of(getattr(goes_on._module(pathlib.Path(root).resolve(), fit["file"]), fit["around"])()) if side == "takes" and fit["around"] else None
        mine = [spec for spec in mine if spec["side"] == side]
        places = [goes_on._moved(goes_on._matrix(spec["at"]), x, y) for spec in mine for x, y in spec["places"]]
        if len(places) != len(one["values"]):
            found.append(_wrong(one, f"{one['fit']} is tried in {len(one['values'])} rooms, and fit_at names {len(places)} places for \"{side}\". Name each of them once, in the order of room_steps"))
            continue
        for n, place in enumerate(places):
            if (why := _place(part, side, shapes, n, place, around)) is not None:
                found.append(_wrong(one, f"number {one['first'] + n} has to be {fit[side]}() with {one['values'][n]:g} mm, and {why}", place[:, 3]))
                break
        else:
            found += _numbers(shape, one, places)
            if one["of"] == "gap" and side == "takes":
                for place in places[:1]:
                    held = goes_on._Side(fit, side, place[:, :3], mine[0]["pair"])
                    held.places = [place]
                    found += [finding for finding in goes_on._goes_on(part, held) if finding.rule == "fit_blocked"]
    return found, rows


def _wrong(one, message, where=None):
    from . import goes_on

    return goes_on._finding("fit_unclear", True, f"The test print of {one['fit']}: {message}.", "The numbers on this test print don't match its places yet.", None, where)


def _tried_shapes(root, fit, one):
    """(the side that has the room in it, its solid at each room of the test and at one more)."""
    from . import goes_on

    module, by_side = goes_on._module(pathlib.Path(root).resolve(), fit["file"]), {}
    values = [*one["values"], one["values"][-1] + one["by"]]
    for side in systems.SIDES:
        solids = []
        for value in values:
            with given({one["fit"]: value}):
                solids.append(goes_on._of(getattr(module, fit[side])()))
        by_side[side] = solids
    changes = [side for side, solids in by_side.items() if abs(solids[0].volume() - solids[-1].volume()) > 1e-4]
    if len(changes) != 1:
        raise systems.Unreadable(f"{one['fit']}: room(\"{one['fit']}\") has to be in {fit['gives']}() or in {fit['takes']}(), in the one that is printed for this person, and it is in {'both, so it counts twice' if changes else 'neither, so a test would change nothing'}")
    return changes[0], by_side[changes[0]]


def _place(part, side, shapes, n, place, around=None):
    """What is wrong at one place, or None: between its own room and the next one the part has to look like its own."""
    mine, other = shapes[n], shapes[n + 1]
    more = other - mine
    if around is not None:
        more ^= around  # a mouth that goes over an edge is open further than the part goes
    more, less = more.transform(place), (mine - other).transform(place)
    solid = lambda zone: (part ^ zone).volume() / zone.volume() if zone.volume() > 1e-4 else None  # noqa: E731
    where_more, where_less = solid(more), solid(less)
    if side == "takes":
        if (part ^ mine.transform(place)).volume() > 0.5 and (where_less is None or where_less > SAME):
            return "the part fills some of that"
        if where_more is not None and where_more < SAME:
            return "its hole is larger"
    else:
        if where_less is not None and where_less < SAME or (part ^ mine.transform(place)).volume() < 0.9 * mine.volume():
            return "some of that is missing"
        if where_more is not None and where_more > 1 - SAME:
            return "it is larger"
    return None


def _numbers(shape, one, places):
    """Each place has its own number nearest to it, or a finding."""
    import numpy as np

    written = getattr(getattr(shape, "_nurb_written", None), "words", ())
    said = [(words.says, np.array(words.at)) for words in written if words.says.isdigit()]
    wanted = [str(one["first"] + n) for n in range(len(places))]
    if missing := [number for number in wanted if number not in {says for says, _ in said}]:
        return [_wrong(one, f"it has no number {' and no '.join(missing)} on it. Write {wanted[0]} to {wanted[-1]} beside the places with add_text")]
    for number, place in zip(wanted, places):
        nearest = min(said, key=lambda one: np.linalg.norm(one[1] - place[:, 3]))[0]
        if nearest != number:
            return [_wrong(one, f"the number nearest to place {number} is {nearest}. Put each number right beside its own place", place[:, 3])]
    return []


# ---------------------------------------------------------------- in the library


def add_table(conn):
    # The id is made of everything the room is for, so two computers of one person have one row.
    conn.execute("""
        CREATE TABLE rooms (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
            fit TEXT NOT NULL,
            printer TEXT NOT NULL,
            material TEXT NOT NULL,
            nozzle TEXT NOT NULL,
            value REAL NOT NULL,
            tries REAL NOT NULL,
            outcome TEXT NOT NULL,
            export_id TEXT,
            before TEXT,
            created_at TEXT NOT NULL
        )
    """)
    db._stamp_table(conn, "rooms")


def run_for_others(conn, part, values, run):
    """The build that may leave this computer: this one, or one at the rooms SYSTEM starts with when somebody's own are in it. The page
    goes on showing theirs."""
    from . import engine_run

    if not toml(conn, part["project_id"]):
        return run
    # Also a test print, which tries sizes around what somebody found, and a part without a fit: its build was one in their project.
    key = as_designed(engine_run._key_now)(conn, engine_run._part_row(conn, part["id"]), values or None)
    if json.loads(run["stats"]).get("_build_key") == key:
        return run
    made = conn.execute("SELECT * FROM build_runs WHERE revision_id = ? AND status = 'ok' AND json_extract(stats, '$._for_others') = ? LIMIT 1", (run["revision_id"], key)).fetchone()
    if made is not None:
        return made
    run_id = as_designed(engine_run.build_aside)(conn, part, values or None)
    run_id = run_id[0] if isinstance(run_id, tuple) else run_id
    with db.transaction(conn):
        conn.execute("UPDATE build_runs SET stats = json_set(stats, '$._for_others', ?) WHERE id = ?", (key, run_id))
    return conn.execute("SELECT * FROM build_runs WHERE id = ?", (run_id,)).fetchone()


def _machine(conn, project_id, part=None):
    project = db.get_project(conn, project_id)
    if project is None:
        return "", "pla", "0.4"
    printer, material, nozzle = fit_tests.print_machine(conn, part, project["printer_toml"]) if part is not None else fit_tests.machine(project["printer_toml"])
    return printer or "", material, str(nozzle)


def toml(conn, project_id):
    """What a build of this project gets, or "" while nobody has tried anything on its printer. Every filament is in it, because a
    part can have one of its own."""
    if DESIGNED.get():
        return ""
    rows = conn.execute("SELECT * FROM rooms WHERE project_id = ? ORDER BY material, fit", (project_id,)).fetchall()
    if not rows:
        return ""
    from .materialize import toml_string

    printer, material, nozzle = _machine(conn, project_id)
    mine = [row for row in rows if (row["printer"], row["nozzle"]) == (printer, nozzle)]
    return "\n".join([f"material = {toml_string(material)}", *(
        line for row in mine for line in ("", f"[rooms.{toml_string(row['material'])}.{toml_string(row['fit'])}]", f"value = {row['value']!r}", f"tries = {row['tries']!r}")
    )]) + "\n" if mine else ""


def value(conn, project_id, fit, machine):
    """What somebody found for this fit on that printer, or None."""
    row = conn.execute("SELECT value FROM rooms WHERE project_id = ? AND fit = ? AND printer = ? AND material = ? AND nozzle = ?", (project_id, fit, *machine)).fetchone()
    return row["value"] if row else None


def _built(conn, project_id):
    """[(part, the numbers of its newest build at its own sizes)] of the parts that are not put away."""
    out = []
    for part in db.parts_of(conn, project_id):
        if part["kind"] == "part" and not part["archived"] and part["current_revision_id"]:
            run = conn.execute("SELECT stats FROM build_runs WHERE revision_id = ? ORDER BY started_at DESC LIMIT 1", (part["current_revision_id"],)).fetchone()
            out.append((part, json.loads(run["stats"]) if run else {}))
    return out


def out_of_date(conn, project_id):
    """The parts whose newest build has another room than they would get now, and what is put together from them."""
    from . import shared

    starts = _starts(conn, project_id)
    built, ids = _built(conn, project_id), {}
    for part, stats in built:
        machine = _machine(conn, project_id, part) if stats.get("_rooms") or stats.get("room_steps") else None
        for fit, had in (stats.get("_rooms") or {}).items():
            now = value(conn, project_id, fit, machine)
            if abs((starts.get(fit, had) if now is None else now) - had) > 1e-4:
                ids[part["name"]] = part["id"]
        for tried in stats.get("room_steps") or ():
            row = conn.execute("SELECT tries FROM rooms WHERE project_id = ? AND fit = ? AND printer = ? AND material = ? AND nozzle = ?", (project_id, tried["fit"], *machine)).fetchone()
            middle = row["tries"] if row else starts.get(tried["fit"])
            if middle is not None and _around(middle, tried["by"], len(tried["values"])) != tried["values"]:
                ids[part["name"]] = part["id"]
    while more := {part["name"]: part["id"] for part, _ in built if part["name"] not in ids and set(shared.placed(part["source"] or "")) & ids.keys()}:
        ids |= more
    return list(ids.values())


def _system(conn, project_id):
    files = {row["name"]: row["source"] or "" for row in db.parts_of(conn, project_id) if row["kind"] == "module"}
    return systems.find(files, {row["name"]: float(row["value"]) for row in db.measurements_of(conn, project_id)})


def _starts(conn, project_id):
    system = _system(conn, project_id)
    return {name: fit["room"]["start"] for name, fit in system["fits"].items() if fit["room"]} if system else {}


def _first_printer(conn, project_id):
    """Somebody can print the test before they set up a printer in nurb. The answer is for that printer as soon as nurb knows it."""
    rows = conn.execute("SELECT * FROM rooms WHERE project_id = ? AND printer = ''", (project_id,)).fetchall()
    printer = _machine(conn, project_id)[0] if rows else ""
    if not printer or conn.execute("SELECT 1 FROM rooms WHERE project_id = ? AND printer = ?", (project_id, printer)).fetchone():
        return
    with db.transaction(conn):
        for row in map(dict, rows):
            conn.execute("DELETE FROM rooms WHERE id = ?", (row["id"],))
            row |= {"id": _id(project_id, row["fit"], (printer, row["material"], row["nozzle"])), "printer": printer}
            conn.execute(f"INSERT INTO rooms ({', '.join(row)}) VALUES ({', '.join('?' * len(row))})", tuple(row.values()))
    db.changed("project", project_id, project_id)


def refresh(conn, project_id, always=False):
    """Build again what has the room of another printer or filament, or an older answer. Quick for a project without any."""
    from . import engine_run

    _first_printer(conn, project_id)
    if always or conn.execute("SELECT 1 FROM rooms WHERE project_id = ? LIMIT 1", (project_id,)).fetchone():
        engine_run.want_rebuild(out_of_date(conn, project_id), project_id)


def refresh_all(conn):
    """After a start, or when another computer's answers came in."""
    for (project_id,) in conn.execute("SELECT DISTINCT project_id FROM rooms").fetchall():
        refresh(conn, project_id)


# ------------------------------ the question and its answer


def printed(conn, part):
    """What to remember with a file to print: which rooms are in it, and which it tries."""
    run = db.latest_run(conn, part["id"], summary=True)
    stats = json.loads(run["stats"]) if run else {}
    return {key: stats[name] for key, name in (("rooms", "_rooms"), ("room_steps", "room_steps")) if stats.get(name)}


def _asked(conn, part, stats):
    """[(what is tried of one fit, the machine it was printed on, that file's id)]. It goes by the newest file. Without one, or once
    all of its places were wrong, there is only the build as it is now, and no id."""
    machine = _machine(conn, part["project_id"], part)
    row = conn.execute(
        "SELECT id, metadata FROM print_exports WHERE part_id = ? AND json_extract(metadata, '$.room_steps') IS NOT NULL ORDER BY rowid DESC LIMIT 1", (part["id"],)
    ).fetchone()
    said = json.loads(row["metadata"]) if row else {}
    # A file from before there was a printer in nurb went to the one that is there now.
    if row and (said["machine"][0] or machine[0], said["machine"][1], str(said["machine"][2])) != machine:
        said = {}
    wrong = {one["fit"] for one in conn.execute("SELECT fit FROM rooms WHERE export_id = ? AND outcome != 'fits'", (row["id"],))} if said else ()
    held = {one["fit"]: one for one in said.get("room_steps") or () if one["fit"] not in wrong}
    return [(held.get(one["fit"], one), machine, row["id"] if one["fit"] in held else None) for one in stats.get("room_steps") or ()]


def question(conn, part, stats):
    """What the page asks beside a test print, or None for any other part."""
    if not systems.OPEN or not stats or not stats.get("room_steps"):
        return None
    out = []
    for one, machine, export_id in _asked(conn, part, stats):
        row = conn.execute("SELECT * FROM rooms WHERE id = ?", (_id(part["project_id"], one["fit"], machine),)).fetchone()
        chosen = None
        if row and row["outcome"] == "fits":
            chosen = next((one["first"] + n for n, tried in enumerate(one["values"]) if abs(tried - row["value"]) < 1e-4), None)
        out.append({"fit": one["fit"], "says": one["says"], "of": one["of"], "first": one["first"], "count": len(one["values"]), "chosen": chosen, "export_id": export_id})
    return {"fits": out}


def test_of(conn, project_id):
    """(the test print of this system, the numbers of its build), or None."""
    return next(((part, stats) for part, stats in _built(conn, project_id) if stats.get("room_steps")), None)


def settled(conn, project_id):
    """What the overview says of the person's own fit, or None for a system without any room, or while its test print has no build:
    {"test": the test print's name or None, "state", "here": this printer and filament, "others": those that are settled besides}.
    "state" is "fits", "answer" when a file of the test went out and nobody said a number, "again" when none of them was right, or "new"."""
    if not _starts(conn, project_id):
        return None
    test = test_of(conn, project_id)
    if test is None and any(fit_tests.tries_a_system(part["name"]) and not stats for part, stats in _built(conn, project_id)):
        return None
    here = _machine(conn, project_id, test and test[0])
    rows = {}
    for row in conn.execute("SELECT * FROM rooms WHERE project_id = ? ORDER BY created_at DESC", (project_id,)):
        rows.setdefault((row["printer"], row["material"], row["nozzle"]), {})[row["fit"]] = row["outcome"]
    tried = [(one["fit"], export_id) for one, _, export_id in _asked(conn, *test)] if test else []
    said, fits = rows.get(here, {}), lambda outcomes: bool(tried) and all(outcomes.get(fit) == "fits" for fit, _ in tried)  # noqa: E731
    state = "new"
    if fits(said):
        state = "fits"
    elif any(export_id and said.get(fit) != "fits" for fit, export_id in tried):
        state = "answer"
    elif any(said.get(fit, "fits") != "fits" for fit, _ in tried):
        state = "again"
    return {"test": test and test[0]["name"], "state": state, "here": _called(here), "others": [_called(machine) for machine, outcomes in rows.items() if machine != here and fits(outcomes)]}


def _called(machine):
    """A printer as its owner calls it, and None for one that is gone or was never chosen."""
    from . import checks, machines

    printer, material, nozzle = machine
    return {"printer": machines.read().get(printer, {}).get("name") or checks.profiles().get(printer, {}).get("label"), "material": material, "nozzle": nozzle}


def numbered(glb):
    """A test print the way it lies in front of somebody who tries it: from above, its long side across, its numbers to read."""
    import numpy as np
    from PIL import Image

    from . import raster

    low, high = raster._split(glb)[0].bounds
    wide, deep = (high - low)[:2]
    view = (0.0, -0.75, 1.0) if wide >= deep else (0.75, 0.0, 1.0)
    pixels = raster.frame(glb, view, 1800, 1800, ghost=False, shadow=None, sharp=2)
    image = Image.fromarray(pixels)
    return raster.encode_png(np.asarray(image.crop(image.getbbox())))


def _id(project_id, fit, machine):
    return hashlib.sha256(json.dumps([project_id, fit, *machine]).encode()).hexdigest()[:32]


FIELDS = ("value", "tries", "outcome", "export_id")


def answer(conn, part, stats, fit, said, export_id=None):
    """Keep what somebody felt: the number of the place that is right, or "tight" or "loose" for all of them. Every part of the
    system follows, for this printer and filament."""
    one, machine, newest = next((asked for asked in _asked(conn, part, stats) if fit in (None, asked[0]["fit"])), (None, None, None))
    if one is None:
        raise Refused("This part doesn't test that fit.")
    if export_id and export_id != newest:
        raise Refused("There is a newer test print. Go by the numbers on that one.")
    values, by = one["values"], one["by"]
    middle = values[len(values) // 2]
    if said in ("tight", "loose"):
        more = (said == "tight") == (one["of"] == "gap")
        middle = values[-1] + by * (len(values) // 2 + 1) if more else values[0] - by * (len(values) // 2 + 1)
        middle = _around(min(middle, MOST_ROOM), by, len(values))[len(values) // 2]
        if abs(middle - values[len(values) // 2]) < 1e-4:
            raise Refused("nurb can't go any further that way with this shape. Tell nurb in the chat how it feels, and it changes the shape.")
        row = {"value": middle, "tries": middle, "outcome": said, "export_id": newest}
    elif type(said) is int and one["first"] <= said < one["first"] + len(values):
        row = {"value": values[said - one["first"]], "tries": middle, "outcome": "fits", "export_id": newest}
    else:
        raise Refused(f"The numbers on it are {one['first']} to {one['first'] + len(values) - 1}.")
    key = _id(part["project_id"], one["fit"], machine)
    with db.transaction(conn):
        was = conn.execute("SELECT * FROM rooms WHERE id = ?", (key,)).fetchone()
        before = json.dumps({name: was[name] for name in FIELDS} if was else None)
        conn.execute(
            "INSERT INTO rooms (id, project_id, fit, printer, material, nozzle, value, tries, outcome, export_id, before, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
            " ON CONFLICT(id) DO UPDATE SET value = excluded.value, tries = excluded.tries, outcome = excluded.outcome, export_id = excluded.export_id, before = excluded.before, created_at = excluded.created_at",
            (key, part["project_id"], one["fit"], *machine, *(row[name] for name in FIELDS), before, db.now()),
        )
    refresh(conn, part["project_id"])
    db.changed("project", part["project_id"], part["project_id"])
    what = f"number {said} {'holds' if one['of'] == 'catch' else 'fits'}" if row["outcome"] == "fits" else f"all of them are too {said}" if one["of"] == "gap" else f"all of them {'go on too hard' if said == 'tight' else 'hold too little'}"
    return {"id": key, "fit": one["fit"], "outcome": row["outcome"], "event": f"On the test print, {what}.", "value_mm": round(row["value"], 3), "parts": len(following(conn, part["project_id"], one["fit"], machine))}


def following(conn, project_id, fit, machine):
    """The parts that have this fit's room in them on that printer, without the test print."""
    return [part["name"] for part, stats in _built(conn, project_id) if fit in (stats.get("_rooms") or {}) and not stats.get("room_steps") and _machine(conn, project_id, part) == tuple(machine)]


def undo(conn, room_id):
    """Take one answer back. Only the last one can be."""
    row = conn.execute("SELECT * FROM rooms WHERE id = ?", (room_id,)).fetchone()
    if row is None or row["before"] is None:
        raise Refused("That answer was taken back already.")
    before = json.loads(row["before"])
    with db.transaction(conn):
        if before is None:
            conn.execute("DELETE FROM rooms WHERE id = ?", (room_id,))
        else:
            conn.execute(f"UPDATE rooms SET {', '.join(f'{name} = ?' for name in FIELDS)}, before = NULL WHERE id = ?", (*(before[name] for name in FIELDS), room_id))
    refresh(conn, row["project_id"], always=True)
    db.changed("project", row["project_id"], row["project_id"])
    return {"undone": True}
