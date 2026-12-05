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
    owner = shared.owners({r["name"]: r["source"] for r in parts if r["kind"] == "part"})
    rows = [r for r in parts if r["kind"] == "part" and r["source"] and r["name"] not in owner]
    # The order people read names in, numbers by value: bin_30x30 before bin_100x50.
    rows.sort(key=lambda r: [int(t) if t.isdigit() else t for t in re.split(r"(\d+)", r["name"])])
    return settings, rows, [r["name"] for r in parts if r["kind"] == "part"]


def choice(settings, row):
    """(count, on, variant) for one part: once, on, and at its defaults, until someone
    says otherwise. A variant deleted since it was chosen is the defaults again."""
    saved = settings["parts"].get(row["id"], {})
    variant = saved.get("variant")
    if variant is not None and variants.find(row["card_md"], variant) is None:
        variant = None
    return int(saved.get("count", 1)), bool(saved.get("on", True)), variant


def _values(conn, row, variant):
    """The overrides that build a part at `variant`, less any parameter it has lost."""
    if variant is None:
        return None
    found = variants.find(row["card_md"], variant, db.params_of(conn, row["id"]) or None)
    return found["values"] if found else None


def inputs(conn, project_id):
    """(settings, rows, chosen, names, database path): what the worker needs to lay
    the plate out, `chosen` being (part name, how many, overrides) for each part on it."""
    settings, rows, names = items(conn, project_id)
    chosen = [
        (r["name"], count, _values(conn, r, variant))
        for r in rows
        for count, on, variant in [choice(settings, r)]
        if on and count > 0
    ]
    database_path = str(conn.execute("PRAGMA database_list").fetchone()["file"])
    return settings, rows, chosen, names, database_path


def change(conn, project_id, parts=None, split=None):
    """Save how many of each part go on the plate, which are left off, which variant
    each prints at, and whether a set too big for one plate is split. `parts` maps a
    part id to {"count", "on", "variant"}, any of them, a variant of None being the
    part's defaults. Refuses with a sentence before saving anything."""
    settings, rows, _ = items(conn, project_id)
    by_id = {r["id"]: r for r in rows}
    for part_id, wanted in (parts or {}).items():
        if part_id not in by_id:
            raise PlateError(400, f"no part {part_id!r} on this plate")
        if not isinstance(wanted, dict):
            raise PlateError(400, "each part's choice must be an object with count and on")
        saved = settings["parts"].get(part_id, {})
        count = wanted.get("count", saved.get("count", 1))
        on = wanted.get("on", saved.get("on", True))
        if not isinstance(count, int) or isinstance(count, bool) or not 0 <= count <= 999:
            raise PlateError(400, "count must be a whole number from 0 to 999")
        if not isinstance(on, bool):
            raise PlateError(400, "on must be true or false")
        variant = wanted.get("variant", saved.get("variant"))
        if variant is not None and variants.find(by_id[part_id]["card_md"], variant) is None:
            raise PlateError(400, f"{by_id[part_id]['name']} has no variant called {variant!r}")
        settings["parts"][part_id] = {"count": count, "on": on, **({"variant": variant} if variant else {})}
    if split is not None:
        if not isinstance(split, bool):
            raise PlateError(400, "split must be true or false")
        settings["split"] = split
    db.set_plate(conn, project_id, settings)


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
                "part_id": r["id"],
                "name": r["name"],
                "count": count,
                "on": on,
                "variant": variant,
                "variants": [v["name"] for v in variants.of(r["card_md"])],
                "pieces": laid["pieces"].get(r["name"]),
                "too_big": r["name"] in laid["too_big"],
                "error": broken.get(r["name"]),
            }
            for r in rows
            for count, on, variant in [choice(settings, r)]
        ],
        "plates": [{"pieces": p["pieces"]} for p in laid["plates"]],
    }
