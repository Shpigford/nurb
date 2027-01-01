"""One change of a fit for all parts of a system, and which prints that somebody already has still go on.

A change is saved as one, measurements and shared file together, after every part it reaches was built and checked, and one Undo
takes all of it back (`change`, `follow.undo`).

Then each print is held against the fit as it is now. That is worked out and never guessed: `printed_fits` has where the places of
the part were when it was printed. New steps are laid under them, moved to where they fit best, and the largest miss has to be
within the room the fit has. A changed shape is held against the part as it was printed, on the triangles of that very build
(`goes_on.py`). What nurb doesn't know is said as that: a print it never heard of, or one whose build is gone.

nurb hears of a print when a printer ends a file that nurb handed out (`handed`, `ended`), or from the person."""

import contextlib
import datetime
import io
import json
import re
import zipfile

import mcp_types as types
import numpy as np

from . import db, engine_run, family, finished, fit_tests, fit_versions, publish_desk, shared, systems, trials

LATELY = finished.LATELY
SECONDS = 60
AGAIN, STILL, UNKNOWN, NOT_YET = "again", "still", "unknown", "not_yet"


# ---------------------------------------------------------------- what was printed


def _fits(conn, part_id, overrides=None):
    """(revision, its fits) of the part as it is built now, or None. A saved size counts only when that is what was built."""
    run = db.latest_ok_run(conn, part_id)
    if run is None or json.loads(run["overrides"] or "{}") != (overrides or {}):
        return None
    stats = json.loads(run["stats"] or "{}")
    rooms = stats.get("_rooms", {})
    rows = [{**row, "room": rooms[row["fit"]]} if row["fit"] in rooms else row for row in stats.get("fits") or ()]
    return (run["revision_id"], run["id"], rows) if rows else None


def _keeping(conn, found):
    """What of a build has to outlive it, with the room each fit got in it, which can be the person's own (`fit_rooms.py`)."""
    revision, run_id, rows = found
    return {"revision": revision, "run": run_id, "fits": rows}


def on_plate(body, items):
    """The names of the parts in a print file. `items` are the rows it was made from: (part, how many, sizes, label)."""
    with contextlib.suppress(zipfile.BadZipFile, KeyError), zipfile.ZipFile(io.BytesIO(body)) as packed:
        text = b"".join(packed.read(name) for name in packed.namelist() if name.endswith((".model", "model_settings.config"))).decode("utf-8", "replace")
        said = set(re.findall(r'<object[^>]*\bname="([^"]*)"', text)) | set(re.findall(r'key="name" value="([^"]*)"', text))
        return [item for item in items if any(one == item[3] or one.startswith((f"{item[3]} ", f"{item[3]}_", f"{item[3]}.")) for one in said)]
    return []


def handed(conn, project_id, name, parts):
    """These parts went out as one file to print. `parts` is [(part id, the sizes it went out at)]."""
    if not systems.OPEN:
        return
    on = finished._now().isoformat()
    for part_id, overrides in parts:
        found = _fits(conn, part_id, overrides)
        if found:
            finished._keep(part_id, fits={"name": name, "project": project_id, "on": on, **_keeping(conn, found)})


def handed_by_name(conn, project_id, name, items):
    """The same for the rows of a print plate, which know a part by its name. One with two sizes on it is left out: nobody could
    say later which was meant."""
    ids = {row["name"]: row["id"] for row in db.parts_of(conn, project_id) if row["kind"] == "part"}
    names = [item[0] for item in items]
    handed(conn, project_id, name, [(ids[item[0]], item[2]) for item in items if item[0] in ids and names.count(item[0]) == 1])


def ended(conn, names):
    """A printer has finished a file. The parts in it are printed, when it is clear which file of nurb's that was."""
    if not systems.OPEN:
        return
    stems, lately, found = finished._calls(names), (finished._now() - LATELY).isoformat(), []
    for path in finished._folder().glob(f"*/{finished.FILE}"):
        said = publish_desk._read(path.parent.name, finished.FILE).get("fits")
        if said and said["on"] > lately and finished._stem(said["name"]) in stems:
            found.append((path.parent.name, said))
    if len({(said["project"], said["on"]) for _, said in found}) == 1:  # a second file of that name could be either
        for part_id, said in found:
            _printed(conn, part_id, said)


def _printed(conn, part_id, said):
    part = conn.execute("SELECT project_id FROM parts WHERE id = ?", (part_id,)).fetchone()
    if part is None:
        return
    with db.transaction(conn):
        conn.execute("INSERT INTO printed_fits (id, part_id, revision_id, fits, finished_at) VALUES (?, ?, ?, ?, ?)",
                     (db.new_id(), part_id, said["revision"], json.dumps(said["fits"]), db.now()))
    db.changed("part", part_id, part["project_id"])


def has_printed(conn, project_id, part_ids, message_id=None):
    """The person says that they have these, printed as they were before the last change of a fit."""
    row = _last(conn, project_id) if message_id is None else conn.execute("SELECT * FROM messages WHERE id = ? AND project_id = ?", (message_id, project_id)).fetchone()
    before = json.loads(row["payload"])["before"] if row else {}
    for part_id in part_ids:
        said = before.get(part_id)
        if said is None and (found := _fits(conn, part_id)):
            said = _keeping(conn, found)
        if said is None:
            raise ValueError("nurb doesn't know how that part was before the change, so it can't tell whether a print of it still goes on.")
        _printed(conn, part_id, said)


# ---------------------------------------------------------------- does it still go on?


def miss(fit, places):
    """(how far the worst place is off when the part is moved to where it fits best, how much it is short, or long when less
    than 0, over the whole of it), in mm. `places` are 3 x 4 each, as `goes_on` writes them."""
    from .goes_on import _on_steps

    places = [np.reshape(one, (3, 4)) for one in places]
    first = places[0]
    flat = np.array([(first[:, :3].T @ (one[:, 3] - first[:, 3]))[:2] for one in places])
    best = None
    for anchor in flat:
        off = np.array([_on_steps(fit, one - anchor) for one in flat])
        low, high = off.min(axis=0), off.max(axis=0)
        worst = float(np.linalg.norm(off - (low + high) / 2, axis=1).max())
        if best is None or worst < best[0] - 1e-6:
            axis = int(np.argmax(high - low))
            ends = flat[:, axis].argmin(), flat[:, axis].argmax()
            best = worst, float(off[ends[0], axis] - off[ends[1], axis])
    return best


def _spare(fit, row):
    """How far a place may be off and still go on: the gap the print was made with, and what the base gives by itself."""
    return (row.get("room", fit["room"]["start"]) if fit["room"] and fit["room"]["of"] == "gap" else 0.0) + fit["play"]


def _mm(value):
    return f"{value:.1f}".rstrip("0").rstrip(".")


def _marks(conn, parts):
    """{fit: its mark now}, off the parts that are built with it."""
    return {row["fit"]: row["mark"] for part in parts for row in fit_versions._rows(conn, part["id"])}


def _forms(conn, parts):
    """The same for the shapes alone. A base that gives one at every step stands under a part in more places than it names, so
    there new steps are looked at too."""
    return {row["fit"]: row.get("form") for part in parts for row in fit_versions._rows(conn, part["id"])}


def _parts(conn, project_id):
    return [row for row in db.parts_of(conn, project_id) if row["kind"] == "part" and not row["archived"] and not fit_tests.tries_a_system(row["name"])]


def of(conn, project_id):
    """What became of the prints of this system since its fit changed, or None: {"id", "parts": [{"id", "verdict", "says"}], ...}."""
    from . import system_tools

    system, row = system_tools.of(conn, project_id), _last(conn, project_id)
    if system is None or row is None:
        return None
    said, parts, found, open_ = json.loads(row["payload"]), _parts(conn, project_id), {}, []
    # Taking a change back leads to where they were, and not to the list of the change before that one.
    later = conn.execute("SELECT 1 FROM messages WHERE project_id = ? AND sequence_number > ? AND json_extract(payload, '$.before') IS NOT NULL LIMIT 1", (project_id, row["sequence_number"])).fetchone()
    closed = bool(said.get("closed") or later)
    marks, forms = _marks(conn, parts), _forms(conn, parts)
    if all(marks.get(one["fit"], one["mark"]) == one["mark"] for was in said["before"].values() for one in was["fits"]) and not _waiting(conn, row, said, parts):
        return None  # taken back, or only the room or a comment is another
    if _waiting(conn, row, said, parts):
        return {"id": row["id"], "closed": closed, "waiting": True, "parts": [], "public": [], "version": None}
    for part in parts:
        if part["id"] not in said["before"]:
            continue  # it is newer than the change, or has nothing to do with the fit
        last = conn.execute("SELECT * FROM printed_fits WHERE part_id = ? ORDER BY finished_at DESC, rowid DESC LIMIT 1", (part["id"],)).fetchone()
        if last is None:
            out = conn.execute("SELECT 1 FROM print_exports WHERE part_id = ? LIMIT 1", (part["id"],)).fetchone()
            told = finished.of(part["id"]).get("printed")
            found[part["id"]] = (UNKNOWN, "It was printed, and nurb doesn't know with which fit.") if told else (UNKNOWN, "You saved a print file of it.") if out else (NOT_YET, None)
            continue
        found[part["id"]] = verdict = _numbers(system, marks, forms, json.loads(last["fits"]))
        if verdict is None:
            open_.append((part["id"], last))
    if open_:
        for part_id, answer in _shapes(conn, project_id, system, marks, open_).items():
            found[part_id] = answer
    return {
        "id": row["id"], "closed": closed, "version": _version(conn, project_id, said, marks), **({"printed_base": True} if system["base"] and system["base"]["how"] == "printed" else {}),
        "parts": [{"id": part_id, "verdict": verdict, **({"says": says} if says else {})} for part_id, (verdict, says) in found.items()],
        "public": [part["id"] for part in parts if part["id"] in said["before"] and conn.execute("SELECT 1 FROM publications WHERE part_id = ?", (part["id"],)).fetchone() and _went_out(conn, project_id, said["before"][part["id"]]["fits"], marks)],
    }


def _waiting(conn, row, said, parts):
    """Parts that are still to be built with the new fit: until then nobody knows its mark."""
    ids = set(said.get("parts") or said["before"]) & {part["id"] for part in parts}
    since = said["since"] if isinstance(said.get("since"), str) else None
    return since is not None and any((run := db.latest_run(conn, one)) is None or run["started_at"] < since for one in ids)


def _went_out(conn, project_id, was, marks):
    return any(row["mark"] != marks.get(row["fit"], row["mark"]) and row["mark"] in fit_versions.out(conn, project_id, row["fit"]).values() for row in was)


def _version(conn, project_id, said, marks):
    """The highest number a changed fit has now, for the line about what is public."""
    was = {row["fit"]: (row["mark"], row["version"]) for one in said["before"].values() for row in one["fits"]}
    return max((fit_versions.of(conn, project_id, fit, version, marks[fit]) for fit, (mark, version) in was.items() if fit in marks and marks[fit] != mark), default=None)


def _numbers(system, marks, forms, rows):
    """The verdict on one print as far as its steps say it, or None when a shape has to be looked at."""
    if any(row["fit"] not in system["fits"] for row in rows):
        return UNKNOWN, "The fit it was printed with is gone."
    same = True
    for row in rows:
        fit = system["fits"][row["fit"]]
        if marks.get(row["fit"]) == row["mark"]:
            continue
        same &= row.get("form") is not None and forms.get(row["fit"]) == row["form"] and not fit["everywhere"]
        if len(row["places"]) > 1:
            worst, short = miss(fit, row["places"])
            if worst > _spare(fit, row) + 0.005:
                return AGAIN, f"{_mm(abs(short) if abs(short) > 0.05 else 2 * worst)} mm {'too short' if short > 0 else 'too long'}"
    return (STILL, None) if same else None


_looked = {}


def _shapes(conn, project_id, system, marks, prints):
    """{part id: (verdict, why)} for prints whose fit has another mark: the other side as it is drawn now, held against the
    triangles of the build that was printed."""
    out, asked = {}, []
    for part_id, last in prints:
        rows = json.loads(last["fits"])
        key = last["id"], tuple(sorted((row["fit"], marks.get(row["fit"], "")) for row in rows))
        if key in _looked:
            out[part_id] = _looked[key]
            continue
        was = [(row["fit"], row["side"], row["places"]) for row in rows]
        run = next((run for run in conn.execute("SELECT stats, glb FROM build_runs WHERE revision_id = ? AND status = 'ok' AND glb IS NOT NULL ORDER BY started_at DESC", (last["revision_id"],))
                    if [(row["fit"], row["side"], row["places"]) for row in json.loads(run["stats"] or "{}").get("fits") or []] == was
                    and all(a["mark"] == b["mark"] for a, b in zip(json.loads(run["stats"])["fits"], rows))), None)
        if run is None:
            out[part_id] = UNKNOWN, "nurb no longer has the version you printed."
        else:
            asked.append((part_id, key, {"glb": bytes(run["glb"]), "sides": [[row["fit"], row["side"], row["places"], bool(row.get("overhangs"))] for row in rows if marks.get(row["fit"]) != row["mark"]]}))
    if asked:
        answers = _ask(conn, project_id, [one for _, _, one in asked])
        for (part_id, key, _), said in zip(asked, answers or [None] * len(asked)):
            if said is None:
                out[part_id] = UNKNOWN, "nurb couldn't check it just now."
            else:
                out[part_id] = _looked[key] = tuple(said)
    return out


def _ask(conn, project_id, prints):
    from . import materialize

    if engine_run.needs_approval(conn, project_id):
        return None
    with materialize.trial_folder(project_id) as folder:
        root = materialize.materialize(conn, project_id, into=folder)
        with engine_run._worker_for({"op": "refit", "scratch_root": str(root), "prints": prints, "quiet": True}) as run:
            return run(SECONDS).get("prints")


def in_process(scratch_root, prints):
    """In the build worker: [(verdict, why) or None] for each print."""
    import pathlib

    from . import goes_on

    root, sources, numbers = systems._here(pathlib.Path(scratch_root))
    system = systems.read(sources, numbers)
    return {"prints": [_held(system, one, root, sources, numbers, goes_on) for one in prints]}


def _held(system, one, root, sources, numbers, goes_on):
    from . import checks

    part = _solid(one["glb"], goes_on)
    if part is None:
        return None
    for name, side, places, overhangs in one["sides"]:
        fit = system["fits"][name]
        places = [np.reshape(place, (3, 4)) for place in places]
        # Each place by itself: whether all of them line up is a matter of the steps, which `miss` has settled.
        for place in places:
            held = goes_on._Side(fit, side, place[:, :3], goes_on.pair(fit, root, sources, numbers))
            held.places, held.overhangs = [place], overhangs or len(places) > 1 or not fit["everywhere"]
            try:
                wrong = [found for found in goes_on._goes_on(part, held) if found.severity == checks.FAIL]
            except systems.Unreadable:
                return None
            if wrong:
                # What the check of a design says is about drawing it. Here somebody holds a print that was right.
                return AGAIN, "Too loose for the new fit" if wrong[0].rule == "fit_loose" else "Too tight for the new fit"
    return STILL, None


def _solid(glb, goes_on):
    """The build that was printed, as one solid, without what was only shown beside it."""
    import manifold3d
    import trimesh

    loaded = trimesh.load(io.BytesIO(glb), file_type="glb", process=False)
    solids = []
    for node in loaded.graph.nodes_geometry:
        transform, name = loaded.graph[node]
        if name.split("@")[0] == "context" or name.startswith("hardware-"):
            continue
        mesh = loaded.geometry[name].copy().apply_transform(transform)
        mesh.merge_vertices(merge_norm=True, merge_tex=True)
        solid = goes_on._solid(mesh.vertices, mesh.faces)
        if solid.status() != manifold3d.Error.NoError or solid.is_empty():
            return None
        solids.append(solid)
    return goes_on._add(solids) if solids else None


# ---------------------------------------------------------------- the change


def _last(conn, project_id):
    """The newest change of a fit that still stands."""
    return conn.execute("SELECT * FROM messages WHERE project_id = ? AND json_extract(payload, '$.before') IS NOT NULL AND json_extract(payload, '$.undone') IS NULL ORDER BY sequence_number DESC LIMIT 1", (project_id,)).fetchone()


def before(conn, project_id):
    """Every part as it is built now, for a change that is about to be saved: a print somebody has is of that."""
    if not systems.OPEN:
        return {}
    return {part["id"]: _keeping(conn, found) for part in _parts(conn, project_id) if (found := _fits(conn, part["id"]))}


def change(conn, project_id, measurements, settings, edit, note, deadline=None):
    """Save a changed fit for all parts at once. `measurements` is [{name, value_mm, how}], `settings` [{name, value}] at the top of
    the shared file with SYSTEM, `edit` {old_string, new_string} in it. Refused as a whole when a part doesn't work with it."""
    from . import mcp_server, system_tools

    system = system_tools.of(conn, project_id)
    if system is None:
        raise ValueError("This project has no SYSTEM that nurb can read. Change a measurement or a shared file by itself")
    file = system["file"]
    row = next(row for row in db.parts_of(conn, project_id) if row["kind"] == "module" and row["name"] == file)
    known = {one["name"]: one for one in db.measurements_of(conn, project_id)}
    source, changes, sizes = row["source"], [], {}
    for one in measurements:
        was = known.get(one["name"])
        if was is None:
            raise ValueError(f"There is no measurement called {one['name']}")
        if was["unit"] != "mm":
            raise ValueError(f"{one['name']} isn't in mm")
        if float(one["value_mm"]) != was["value"]:
            sizes[one["name"]] = {"value": float(one["value_mm"]), "how": one["how"]}
            changes.append({"name": one["name"], "from": was["value"], "to": float(one["value_mm"]), "unit": "mm"})
    for one in settings:
        was = next((setting["value"] for setting in shared.settings(source) if setting["name"] == one["name"]), None)
        source = shared.set_setting(source, one["name"], one["value"])
        if was != one["value"]:
            changes.append({"name": one["name"].lower(), "from": was, "to": one["value"], "unit": ""})
    if edit:
        source = mcp_server._replaced(source, edit)
    if source != row["source"]:
        numbers = {name: float(one["value"]) for name, one in known.items()} | {name: one["value"] for name, one in sizes.items()}
        files = {part["name"]: part["source"] or "" for part in db.parts_of(conn, project_id) if part["kind"] == "module"} | {file: source}
        systems.read(files, numbers)
        fit_versions.kept(row["source"], source)
    elif not sizes:
        raise ValueError("Nothing changed: the fit is like that already")
    return family.save(conn, project_id, {file: source}, note, deadline, sizes=sizes, told={"changes": changes, "before": before(conn, project_id)})


def close(conn, project_id, message_id, closed=True):
    """The person has seen which prints to make again, or wants to see it once more."""
    with db.transaction(conn):
        conn.execute("UPDATE messages SET payload = json_set(payload, '$.closed', json(?)) WHERE id = ? AND project_id = ? AND json_extract(payload, '$.before') IS NOT NULL",
                     (json.dumps(closed), message_id, project_id))
    db.changed("project", project_id, project_id)


# ---------------------------------------------------------------- what an agent gets


TOOL = types.Tool.model_validate({
    "name": "change_fit",
    "title": "Change a fit for all parts",
    "description": "Change how all parts of a system fit, as one change with one Undo: measurements, settings at the top of the shared file, or its text. Every part is built and checked before anything is saved, and nothing is saved when one doesn't work. Then it says which prints the person already has no longer go on, which still do, and which it doesn't know. Say what is wrong and by how much first, and call this only after the person said yes. Use it in place of record_measurement and edit_shared_source for anything that SYSTEM names. When the person says which parts they have printed, name them in `printed`, with a change or alone after one.",
    "inputSchema": {
        "type": "object", "additionalProperties": False, "required": ["project_id"],
        "properties": {
            "project_id": {"type": "string", "description": "From list_projects or create_project."},
            "measurements": {"type": "array", "items": {"type": "object", "additionalProperties": False, "required": ["name", "value_mm", "how"], "properties": {
                "name": {"type": "string"}, "value_mm": {"type": "number"}, "how": {"type": "string", "description": "Where the new number comes from."}}}},
            "settings": {"type": "array", "items": {"type": "object", "additionalProperties": False, "required": ["name", "value"], "properties": {
                "name": {"type": "string", "description": "An UPPER_CASE setting of the shared file with SYSTEM."}, "value": {"type": "number"}}}},
            "edit": {"type": "object", "additionalProperties": False, "required": ["old_string", "new_string"], "description": "One exact piece of that file and what takes its place, for a changed shape.",
                     "properties": {"old_string": {"type": "string"}, "new_string": {"type": "string"}}},
            "printed": {"type": "array", "items": {"type": "string"}, "description": "Names of parts the person says they have printed, as they were before this change."},
            "note": {"type": "string", "description": "One sentence on what changed and why."},
        },
    },
    "annotations": {"readOnlyHint": False, "destructiveHint": False, "idempotentHint": False, "openWorldHint": False},
})


def tool(conn, project_id, args, deadline):
    """What change_fit answers."""
    names = {part["name"]: part for part in _parts(conn, project_id)}
    if strange := [name for name in args.get("printed", []) if name not in names]:
        raise ValueError(f"There is no part called {strange[0]}")
    wanted = any(args.get(key) for key in ("measurements", "settings", "edit"))
    if not wanted and not args.get("printed"):
        raise ValueError("Say what changes, or which parts are printed")
    using = change(conn, project_id, args.get("measurements", []), args.get("settings", []), args.get("edit"), args.get("note"), deadline) if wanted else []
    if args.get("printed"):
        has_printed(conn, project_id, [names[name]["id"] for name in args["printed"]])
    told, called = of(conn, project_id), {part["id"]: part["name"] for part in names.values()}
    out = {"rebuilt": len(using)} if wanted else {}
    if told is None:
        return out | {"note": "Every print the person has still goes on: nothing about how the parts go together changed."}
    if told.get("waiting"):
        return out | {"note": "The parts are being built. Call change_fit with `printed` later for the prints."}
    groups = {AGAIN: "print_again", STILL: "still_fit", UNKNOWN: "not_known", NOT_YET: "no_print_known"}
    for one in told["parts"]:
        out.setdefault(groups[one["verdict"]], []).append({"part": called[one["id"]], **({"why": one["says"]} if "says" in one else {})})
    if told.get("printed_base"):
        out["old_together"] = "The base is printed too: what the person has goes on fitting together, only not with anything printed from now on."
    late = [part["name"] for part in using if trials.owes(conn, part["id"])]
    return out | ({"still_checking": late} if late else {}) | {
        "note": "The page shows this list with a button to print them, and the change with Undo, so say it in a sentence or two and don't repeat the list. nurb hears of a print only when a printer says so: ask about no_print_known and not_known once, never call them unprinted."}
