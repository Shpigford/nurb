"""A part's saved sizes as people use them: made, renamed and deleted by name, and the small picture each has.

`variants` writes them into the card. Here is what goes with that: the check before one is saved, the revision that
puts it in the history, and the print plate's row, which is kept by name.
"""

import contextlib
import hashlib
import itertools
import json
import os
import threading
import time

from . import checks, db, engine_run, materialize, plate, shared, trials, variants

# A picture nobody asked for by hand may hold the build worker this long, going by the part's last build.
QUICK = 5
# About 80 MB of them.
PICTURES = 5000
_written = itertools.count()
_one = threading.Lock()
_none = set()


def save(conn, part, name, values, *, by="", new=False):
    """Save `values` under `name`. `by` is " by hand" for a person. With `new`, a name that is taken is refused.
    Returns what the check warned about, if anything."""
    name = variants.check_name(name)
    if new and (other := variants.taken(_card(conn, part), name)):
        raise variants.VariantError(f"There is already a {other}.")
    warning = trials.check(conn, part, values, variant=name)
    did = "Made" if variants.find(_card(conn, part), name) is None else "Saved"
    db.edit_card(conn, part["id"], lambda card: variants.save(card, name, values), note=f"{did} {name}{by}")
    return warning or {}


def rename(conn, part, old, new):
    """Call a saved size something else. Its print plate row and the chat's lines about it go along."""
    new = variants.check_name(new)
    with db.transaction(conn):
        db.edit_card(conn, part["id"], lambda card: variants.rename(card, old, new), note=f"Saved size {old} renamed to {new}")
        settings = db.plate_of(conn, part["project_id"])
        row = settings["parts"].pop(plate.key(part["id"], old), None)
        if row is not None:
            settings["parts"][plate.key(part["id"], new)] = row
            db.set_plate(conn, part["project_id"], settings)
        conn.execute(
            "UPDATE messages SET payload = json_set(payload, '$.change.variant', ?) WHERE project_id = ? AND part = ?"
            " AND json_extract(payload, '$.change.variant') = ?", (new, part["project_id"], part["name"], old))
        conn.execute(
            "UPDATE messages SET payload = json_set(payload, '$.name', ?) WHERE project_id = ?"
            " AND json_extract(payload, '$.type') = 'saved_size' AND json_extract(payload, '$.part_id') = ?"
            " AND json_extract(payload, '$.name') = ?", (new, part["project_id"], part["id"], old))
    return new


def delete(conn, part, name, *, by=""):
    with db.transaction(conn):
        found = variants.find(_card(conn, part), name, db.params_of(conn, part["id"]))
        run = db.latest_run(conn, part["id"], summary=True)
        on = found and run and json.loads(run["overrides"]) == found["values"]
        db.edit_card(conn, part["id"], lambda card: variants.delete(card, name), note=f"Deleted {name}{by}", own=bool(on))
        plate.forget(conn, part, name)


def _card(conn, part):
    return conn.execute("SELECT r.card_md FROM parts p JOIN part_revisions r ON r.id = p.current_revision_id WHERE p.id = ?",
                        (part["id"],)).fetchone()["card_md"]


def quick(conn, part):
    """Whether the part's last good build was short enough to do another one nobody waits for."""
    run = db.latest_ok_run(conn, part["id"])
    return run is not None and bool(run["finished_at"] and (db._when(run["finished_at"]) - db._when(run["started_at"])).total_seconds() <= QUICK)


def shape_key(conn, part, params, values):
    """What a picture of the part at `values` depends on: its design and the files it can read, not its card or its
    revision. Not another part either: each changed size would have every saved size of every part built and drawn again."""
    own = {p["name"]: p.get("default") for p in params}
    moved = sorted((k, float(v) if type(v) is int else v) for k, v in values.items() if k in own and v != own[k])
    said = [engine_run._engine(), part["id"], moved, _files(conn, part["project_id"], part["name"]), checks.settings_digest()]
    return hashlib.blake2b(json.dumps(said).encode(), digest_size=16).hexdigest()


_read = {}


def _files(conn, project_id, name):
    # A page asks this for every part of a project at once.
    at = (id(conn), conn.total_changes, conn.execute("PRAGMA data_version").fetchone()[0])
    if _read.get("at") != at:
        _read.clear()
        _read["at"] = at
    if project_id not in _read:
        rows = db.parts_of(conn, project_id)
        files = {row["path"]: bytes(row["content"]).decode(errors="replace") for row in db.project_files_of(conn, project_id) if row["path"].endswith(".py")}
        _read[project_id] = (
            materialize.says(conn, project_id, cards=False), {row["name"]: row["source"] or "" for row in rows if row["kind"] != "module"},
            {**{f"{row['name']}.py": row["source"] or "" for row in rows if row["kind"] == "module"}, **files}, {})
    said, parts, others, known = _read[project_id]
    if name not in known:
        left = shared.unread(name, parts, others) if name in parts else ()
        known[name] = materialize.together(one for (kind, which), one in said.items() if kind != "part" or which not in left)
    return known[name]


def with_pictures(conn, part, params):
    """The part's saved sizes for the page, each with where its picture is, and the part's own beside them."""
    found = variants.of(part["card_md"], params)
    if not found or not params:
        return {"variants": found}

    def url(values):
        return f"/thumbnail/{part['project_id']}/{part['name']}.png?sizes={shape_key(conn, part, params, values)}&from=8"  # see `serve._thumbnail_url`

    return {"variants": [{**v, "thumbnail_url": url(v["values"])} for v in found], "own_thumbnail_url": url({})}


def _file(key, dark):
    return db.home() / "pictures" / f"{key}{'-dark' if dark else ''}-8.png"  # what `raster` draws changed


def kept(key, dark):
    """A small picture that was drawn before, by what it is of: a saved size (`shape_key`), or a build by its id."""
    with contextlib.suppress(OSError):
        return _file(key, dark).read_bytes()


def keep(key, dark, png, instead=None):
    """Keep it. `instead` is how the names begin of those it takes the place of."""
    file = _file(key, dark)
    with contextlib.suppress(OSError):  # a full disk costs the next visit its head start and nothing else
        file.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
        part = file.with_suffix(f".{os.getpid()}.{threading.get_ident()}.part")
        part.write_bytes(png)
        part.replace(file)
        for old in file.parent.glob(f"{instead}-*") if instead else ():
            if old != file and old.stem.endswith("-dark-8") == dark and old.suffix == ".png":
                old.unlink(missing_ok=True)
        if next(_written) % 256 == 0:
            for old in sorted(file.parent.iterdir(), key=lambda f: -f.stat().st_mtime)[PICTURES:]:
                old.unlink()


def shape(conn, project_id, name, key):
    """The shape behind a picture: from a build that is there, or built aside where that is quick. None where neither
    is, and that size has its picture once somebody opens it."""
    part = next((p for p in db.parts_of(conn, project_id) if p["name"] == name and p["kind"] == "part"), None)
    if part is None:
        return None
    built = conn.execute(
        "SELECT glb FROM build_runs WHERE id = (SELECT id FROM (SELECT b.id, b.stats, b.started_at FROM build_runs b"
        " JOIN part_revisions r ON r.id = b.revision_id WHERE r.part_id = ? AND b.status = 'ok' AND b.glb IS NOT NULL"
        " ORDER BY b.started_at DESC LIMIT 100) WHERE instr(stats, ?) ORDER BY started_at DESC LIMIT 1)", (part["id"], key)).fetchone()
    if built:
        return built["glb"]
    params = db.params_of(conn, part["id"])
    values = next((v for v in ({}, *(v["values"] for v in variants.of(part["card_md"], params)))
                   if shape_key(conn, part, params, v) == key), None)
    if values is None or key in _none or engine_run.needs_approval(conn, project_id) or not quick(conn, part):
        return None
    # One at a time, so a build somebody waits for is behind one of these at most.
    with engine_run._taken(_one), materialize.trial_folder(project_id) as folder:
        root = materialize.materialize(conn, project_id, into=folder)
        made = engine_run.trial_build(root, name, values or None, False, time.monotonic() + 30, lambda: False)
    if made and made["glb_bytes"] is None and not made["timed_out"]:
        _none.add(key)
    return made and made["glb_bytes"]


def build_aside(conn, part, name):
    """A stored build at a saved size nobody has opened, for its row in the history and its card in the chat. It counts
    as older than the one on the page, so the page stays where it is. Returns the run at that size, or None."""
    part = next(p for p in db.parts_of(conn, part["project_id"]) if p["id"] == part["id"])
    revision = db.get_revision(conn, part["id"], part["current_revision_id"])
    found = variants.find(part["card_md"], name, db.params_of(conn, part["id"]))

    def there():
        at = db._run_at(db._runs_by_sizes(conn, part["id"]), revision, {"now": {"params": found["values"]}})
        return at and conn.execute(f"SELECT {db.RUN_SUMMARY} FROM build_runs WHERE id = ?", (at,)).fetchone()

    if (run := there()) or not quick(conn, part):
        return run
    engine_run.build_aside(conn, part, found["values"])
    return there()
