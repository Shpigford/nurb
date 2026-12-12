"""A project's print plate: what goes on it, changing that, and laying it out.

The serve's routes and the agent's tools both come through here, so the page and the
agent always mean the same plate. The layout itself runs in the build worker
(`engine_run.plate_geometry`); this module reads and writes the store around it.
"""

import concurrent.futures
import re

from . import db, engine_run, shared, variants


class PlateError(Exception):
    """A sentence for the person or the agent, and the HTTP status that goes with it."""

    def __init__(self, status, said):
        super().__init__(said)
        self.status = status
        self.said = said


def items(conn, project_id):
    """(settings, rows, names): what goes on the project's plate, in the order the
    library lists the parts, and every part the project has. A part inside an assembly
    prints as part of it, so only the assembly is on the list; a part with nothing
    written yet has nothing to print."""
    if db.get_project(conn, project_id) is None:
        raise PlateError(404, "no project")
    settings = db.plate_of(conn, project_id)
    parts = db.parts_of(conn, project_id)
    active = [r for r in parts if r["kind"] == "part" and not r["archived"]]
    owner = shared.owners({r["name"]: r["source"] for r in active})
    rows = [r for r in active if r["source"] and r["name"] not in owner]
    # The order people read names in, numbers by value: bin_30x30 before bin_100x50.
    rows.sort(key=lambda r: [int(t) if t.isdigit() else t for t in re.split(r"(\d+)", r["name"])])
    return settings, rows, [r["name"] for r in active]


def key(part_id, variant=None):
    """A row's key in the plate's settings: the part's id for its defaults, and the id,
    a slash and the variant's name for a variant. A part id is hex, so the first slash
    always ends it, whatever the variant is called."""
    return part_id if variant is None else f"{part_id}/{variant}"


def label(name, variant):
    """What a row's pieces are called on the plate and in the 3MF."""
    return name if variant is None else f"{name} ({variant})"


def _count_on(saved):
    return int(saved.get("count", 1)), bool(saved.get("on", True))


def choices(settings, row):
    """[(variant, count, on)]: the part's rows on the plate. Its defaults always have a
    row, once and on until someone says otherwise; a variant has one once it is added.
    A variant deleted since takes its row off the plate with it."""
    saved = settings["parts"]
    rows = [(None, *_count_on(saved.get(row["id"], {})))]
    for v in variants.of(row["card_md"]):
        entry = saved.get(key(row["id"], v["name"]))
        if entry is not None:
            rows.append((v["name"], *_count_on(entry)))
    return rows


def _values(conn, row, variant):
    """The overrides that build a part at `variant`, less any parameter it has lost."""
    if variant is None:
        return None
    found = variants.find(row["card_md"], variant, db.params_of(conn, row["id"]) or None)
    return found["values"] if found else None


def inputs(conn, project_id):
    """(settings, rows, chosen, names, database path): what the worker needs to lay
    the plate out, `chosen` being (part name, how many, overrides, label) for each row
    on it."""
    settings, rows, names = items(conn, project_id)
    chosen = [
        (r["name"], count, _values(conn, r, variant), label(r["name"], variant))
        for r in rows
        for variant, count, on in choices(settings, r)
        if on and count > 0
    ]
    database_path = str(conn.execute("PRAGMA database_list").fetchone()["file"])
    return settings, rows, chosen, names, database_path


def change(conn, project_id, parts=None, split=None):
    """Save how many of each row go on the plate, which are left off, and whether a set
    too big for one plate is split. `parts` maps a row's `key` to {"count", "on"},
    either or both, which adds a variant's row when it has none; None takes a variant's
    row off. Refuses with a sentence before saving anything."""
    settings, rows, _ = items(conn, project_id)
    by_id = {r["id"]: r for r in rows}
    for row_key, wanted in (parts or {}).items():
        part_id, _, variant = row_key.partition("/")
        if part_id not in by_id:
            raise PlateError(400, f"no part {part_id!r} on this plate")
        row = by_id[part_id]
        if variant and variants.find(row["card_md"], variant) is None:
            raise PlateError(400, f"{row['name']} has no variant called {variant!r}")
        if wanted is None:
            if not variant:
                raise PlateError(400, f"{row['name']} at its defaults stays listed: set its count to 0 or leave it off instead")
            settings["parts"].pop(row_key, None)
            continue
        if not isinstance(wanted, dict):
            raise PlateError(400, "each row's choice must be an object with count and on")
        saved = settings["parts"].get(row_key, {})
        count = wanted.get("count", saved.get("count", 1))
        on = wanted.get("on", saved.get("on", True))
        if not isinstance(count, int) or isinstance(count, bool) or not 0 <= count <= 999:
            raise PlateError(400, "count must be a whole number from 0 to 999")
        if not isinstance(on, bool):
            raise PlateError(400, "on must be true or false")
        settings["parts"][row_key] = {"count": count, "on": on}
    if split is not None:
        if not isinstance(split, bool):
            raise PlateError(400, "split must be true or false")
        settings["split"] = split
    db.set_plate(conn, project_id, settings)


def forget(conn, part, variant):
    """Take a deleted variant's row off its project's plate, so a variant saved later
    under the same name starts off the plate rather than with the old row's count. The
    settings change too, which tells a page showing the plate to lay it out again."""
    settings = db.plate_of(conn, part["project_id"])
    if settings["parts"].pop(key(part["id"], variant), None) is not None:
        db.set_plate(conn, part["project_id"], settings)


EMPTY = {"bed": None, "arranger": None, "needed": 0, "too_big": [], "broken": [], "pieces": {}, "plates": []}

# One layout at a time runs off the caller's thread, so a caller with a deadline (an
# agent's tool call) can stop waiting without stopping the layout. The worker keeps
# building, and its cache has the parts when the next read comes.
_laying = concurrent.futures.ThreadPoolExecutor(max_workers=1, thread_name_prefix="plate")


def lay_out(project_id, read, wait=None):
    """The plate laid out from `read` (what `inputs` returned), or None when it took
    longer than `wait` seconds and is still being worked out. An empty plate lays out
    as nothing, without a trip to the worker."""
    settings, _, chosen, names, database_path = read
    if not chosen:
        return EMPTY
    job = _laying.submit(engine_run.plate_geometry, database_path, project_id, chosen, names, split=settings["split"])
    try:
        with engine_run.store_released():
            return job.result(timeout=wait)
    except concurrent.futures.TimeoutError:
        return None
    except ValueError as exc:
        raise PlateError(409, str(exc)) from None


def summary(read, laid):
    """The plate as words and numbers: each part's choice and how it fared, and what is
    on each plate. What the page draws it from and what the agent reads."""
    settings, rows, _, _, _ = read
    broken = {b["name"]: b["error"] for b in laid["broken"]}
    return {
        "bed": laid["bed"],
        "arranger": laid["arranger"],
        "split": settings["split"],
        # As saved, so a page can tell a layout of these settings from a change since.
        "settings": settings,
        "needed": laid["needed"],
        "items": [
            {
                "key": key(r["id"], variant),
                "part_id": r["id"],
                "name": r["name"],
                "variant": variant,
                "variants": [v["name"] for v in variants.of(r["card_md"])],
                "count": count,
                "on": on,
                "pieces": laid["pieces"].get(label(r["name"], variant)),
                "too_big": label(r["name"], variant) in laid["too_big"],
                "error": broken.get(label(r["name"], variant)),
            }
            for r in rows
            for variant, count, on in choices(settings, r)
        ],
        "plates": [{"pieces": p["pieces"]} for p in laid["plates"]],
    }
