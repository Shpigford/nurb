"""A project's print plate: what goes on it, changing that, and laying it out.

The serve's routes and the agent's tools both come through here, so the page and the
agent always mean the same plate. The layout itself runs in the build worker
(`engine_run.plate_geometry`); this module reads and writes the store around it.
"""

import concurrent.futures
import json
import re
from dataclasses import dataclass, field

from . import checks, db, engine_run, goes_with, machines, making, part_names, shared, slicing, systems, variants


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
    from . import wholes  # which needs this file

    if (owner := wholes.owners(conn, project_id, active) if systems.OPEN else None) is None:
        owner = shared.owners({r["name"]: r["source"] for r in active})
    rows = [r for r in active if r["source"] and r["name"] not in owner]
    if any(making.says_so(r["source"]) for r in parts):
        rows = [r for r in rows if not _unprinted(conn, r)]
    # The order people read names in, numbers by value: bin_30x30 before bin_100x50.
    rows.sort(key=lambda r: [int(t) if t.isdigit() else t for t in re.split(r"(\d+)", r["name"])])
    # Pins and brackets are there in the number that the other parts take, until somebody says another one.
    settings[STARTS] = goes_with.counts(conn, project_id, rows, lambda row: choices(settings, row)) if systems.OPEN else {}
    return settings, rows, [r["name"] for r in active]


def _unprinted(conn, row):
    """Plywood, a caster or a steel plate, going by the part's last build."""
    run = db.latest_run(conn, row["id"], row["current_revision_id"], summary=True)
    return run is not None and run["status"] == "ok" and making.nothing_printed(json.loads(run["stats"] or "{}"))


def key(part_id, variant=None):
    """A row's key in the plate's settings: the part's id for its defaults, and the id,
    a slash and the variant's name for a variant. A part id is hex, so the first slash
    always ends it, whatever the variant is called."""
    return part_id if variant is None else f"{part_id}/{variant}"


def label(name, variant):
    """What a row's pieces are called on the plate and in the 3MF."""
    return name if variant is None else f"{name} ({variant})"


STARTS = "starts"  # beside the settings, and never saved with them: {part id: how many go on while nobody has said a number}


def _count_on(saved, start=1):
    return int(saved.get("count", start)), bool(saved.get("on", True))


def choices(settings, row):
    """[(variant, count, on)]: the part's rows on the plate. Its defaults always have a
    row, once and on until someone says otherwise; a variant has one once it is added.
    A variant deleted since takes its row off the plate with it."""
    saved = settings["parts"]
    rows = [(None, *_count_on(saved.get(row["id"], {}), settings.get(STARTS, {}).get(row["id"], 1)))]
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


@dataclass
class Plan:
    settings: dict
    rows: list
    names: list
    database: str
    printers: dict
    default: str
    groups: dict
    selection: str | None
    block: dict = field(default_factory=dict)  # the project's printer settings

    def assigned(self, row_key):
        saved = self.settings["parts"].get(row_key, {}).get("machine_id")
        return saved if saved in self.printers else self.default

    def target(self, machine_id):
        # Only the project printer inherits its nozzle override and saved presets.
        return self.printers[machine_id] if machine_id != self.default else None

    def finer(self, machine_id):
        """{"now", "size", "on"}: the nozzle this printer has on, the finer one for small letters,
        and whether they get a plate of their own with it. None when there is no finer one."""
        own = machine_id == self.default
        return _finer(machines.resolve(self.block) if own else self.printers[machine_id], self.block.get("filament") if own else None, self.settings)

    def filename(self, project_name, machine_id, index):
        stem = part_names.plain(project_name) or part_names.exported({"title": project_name, "name": "plate"})
        if len(self.printers) > 1 or (machine_id and machine_id != self.default):
            # Distinct display names can collapse to the same portable filename.
            taken = set() if self.default else {"project"}
            slug = "project"
            for mid, printer in self.printers.items():
                base = db.part_name_from(printer["name"]) or "printer"
                candidate, n = base, 1
                while candidate in taken:
                    n += 1
                    candidate = f"{base}_{n}"
                if mid == machine_id:
                    slug = candidate
                    break
                taken.add(candidate)
            stem += "_" + slug
        return f"{stem}_plate_{index + 1}" if self.settings["split"] and index != "all" else stem


def finer_nozzle(choice, filament=None):
    """The nozzle that draws small letters sharper on this printer: about half the one it has on,
    0.2 for a 0.4 on a Bambu and 0.25 on a Prusa. None when no slicer here has a preset for one,
    or when `filament`, the person's own preset, is a spool its maker keeps out of it."""
    model = checks.profiles().get(choice["profile"]) or {}
    now = float(choice["nozzle"])
    have = [s for s in slicing.nozzle_sizes(model.get("slicer"), model.get("prusaslicer")) or () if s in checks.NOZZLES and float(s) < now]
    # Of two as close, the coarser: it is faster and clogs less.
    size = min(have, key=lambda s: (round(abs(float(s) - now / 2), 3), -float(s)), default=None)
    if size and filament and not (model.get("slicer") and slicing.takes(model["slicer"], size, filament, model.get("slicer_app"))):
        return None
    return size


def _finer(choice, filament, settings):
    size = finer_nozzle(choice, filament)
    return size and {"now": choice["nozzle"], "size": size, "on": settings["finer"]}


def finer_of(conn, project_id):
    """`Plan.finer` for the project's own printer, which is what a part's Print view is for."""
    block = machines.project_settings(db.get_project(conn, project_id)["printer_toml"] or "")
    return _finer(machines.resolve(block), block.get("filament"), db.plate_of(conn, project_id))


def _printer_row(conn, project_id):
    rows = machines.read()
    return rows, machines.resolve(machines.project_settings(db.get_project(conn, project_id)["printer_toml"] or ""), rows).get("machine_id")


def offers_finer(conn, project_id):
    """Whether the page may still offer it: never again for a printer somebody said no for."""
    settings = db.plate_of(conn, project_id)
    rows, key = _printer_row(conn, project_id)
    return not settings["finer"] and not settings["declined"] and not (key and rows[key].get("offer_finer") is False)


def only_bolder(conn, project_id):
    """Whether letters too small for the nozzle have no other way left: no finer nozzle for this printer, or a no to it."""
    finer = finer_of(conn, project_id)
    return finer is None or not finer["on"] and not offers_finer(conn, project_id)


def decline_finer(conn, project_id):
    """No, for this printer in every project. A printer that is not in the workshop has only this project to keep it."""
    from . import workshop

    rows, key = _printer_row(conn, project_id)
    if key:
        workshop.edit_machine(key, {"offer_finer": False})
    else:
        db.set_plate(conn, project_id, {**db.plate_of(conn, project_id), "declined": True})


def inputs(conn, project_id, machine_id=None):
    """Group active rows by physical printer. An unowned project profile has no id."""
    settings, rows, names = items(conn, project_id)
    try:
        printers = {m["id"]: m for m in machines.listed()}
        if machine_id is not None and machine_id not in printers:
            raise PlateError(400, "Unknown printer. Choose an id from list_printers.")
        block = machines.project_settings(db.get_project(conn, project_id)["printer_toml"] or "")
        default = machines.resolve(block).get("machine_id", "")
        if default in printers:
            # Fit suggestions must reflect the same project overrides the worker applies.
            printers[default]["bed"] = checks.printer(None, block=block).bed
    except ValueError as exc:
        raise PlateError(409, str(exc)) from None
    database = str(conn.execute("PRAGMA database_list").fetchone()["file"])
    plan = Plan(settings, rows, names, database, printers, default, {}, machine_id, block)
    for row in rows:
        for variant, count, on in choices(settings, row):
            assigned = plan.assigned(key(row["id"], variant))
            if on and count and machine_id in (None, assigned):
                plan.groups.setdefault(assigned, []).append(
                    (row["name"], count, _values(conn, row, variant), label(row["name"], variant))
                )
    # Moving the first row must not swap the beds under the pointer.
    plan.groups = {mid: plan.groups[mid] for mid in ("", *printers) if mid in plan.groups}
    return plan


def change(conn, project_id, parts=None, split=None, finer=None):
    """Save how many of each row go on the plate, which are left off, whether a set too big
    for one plate is split, and whether small letters get a plate for a finer nozzle. `parts` maps a row's `key` to {"count", "on", "machine_id"},
    in any combination, which adds a variant's row when it has none; None takes a variant's
    row off. Refuses with a sentence before saving anything."""
    settings, rows, _ = items(conn, project_id)
    by_id = {r["id"]: r for r in rows}
    printers = machines.read()
    for row_key, wanted in (parts or {}).items():
        part_id, _, variant = row_key.partition("/")
        if part_id not in by_id:
            raise PlateError(400, f"no part {part_id!r} on this plate")
        row = by_id[part_id]
        if variant and variants.find(row["card_md"], variant) is None:
            raise PlateError(400, f"{row['name']} has no saved size called {variant!r}")
        if wanted is None:
            if not variant:
                raise PlateError(400, f"{row['name']} at its defaults stays listed: set its count to 0 or leave it off instead")
            settings["parts"].pop(row_key, None)
            continue
        if not isinstance(wanted, dict):
            raise PlateError(400, "each row's choice must be an object with count and on")
        saved = settings["parts"].get(row_key, {})
        start = settings[STARTS].get(part_id, 1) if not variant else 1
        count = wanted.get("count", saved.get("count", start))
        on = wanted.get("on", saved.get("on", True))
        if not isinstance(count, int) or isinstance(count, bool) or not 0 <= count <= 999:
            raise PlateError(400, "count must be a whole number from 0 to 999")
        if not isinstance(on, bool):
            raise PlateError(400, "on must be true or false")
        machine_id = wanted.get("machine_id", saved.get("machine_id"))
        if "machine_id" not in wanted and machine_id not in printers:
            machine_id = None
        if machine_id is not None and (not isinstance(machine_id, str) or machine_id not in printers):
            raise PlateError(400, "Unknown printer. Choose an id from list_printers.")
        # Taken off or moved to another printer, its number still follows the others.
        settings["parts"][row_key] = {**({"count": count} if "count" in wanted or "count" in saved or variant else {}), "on": on}
        if machine_id:
            settings["parts"][row_key]["machine_id"] = machine_id
    if split is not None:
        if not isinstance(split, bool):
            raise PlateError(400, "split must be true or false")
        settings["split"] = split
    if finer is not None:
        if not isinstance(finer, bool):
            raise PlateError(400, "finer must be true or false")
        block = machines.project_settings(db.get_project(conn, project_id)["printer_toml"] or "")
        choice, spool = machines.resolve(block), block.get("filament")
        if finer and finer_nozzle(choice, spool) is None:
            raise PlateError(409, (
                f"{spool} does not print through a finer nozzle, or its slicer has no preset for it." if spool
                else f"No slicer on this computer has a preset for this printer with a nozzle finer than {choice['nozzle']} mm."
            ))
        settings["finer"] = finer
    db.set_plate(conn, project_id, {key: value for key, value in settings.items() if key != STARTS})


def forget(conn, part, variant):
    """Take a deleted variant's row off its project's plate, so a variant saved later
    under the same name starts off the plate rather than with the old row's count. The
    settings change too, which tells a page showing the plate to lay it out again."""
    settings = db.plate_of(conn, part["project_id"])
    if settings["parts"].pop(key(part["id"], variant), None) is not None:
        db.set_plate(conn, part["project_id"], settings)


# One layout at a time runs off the caller's thread, so a caller with a deadline (an
# agent's tool call) can stop waiting without stopping the layout. The worker keeps
# building, and its cache has the parts when the next read comes.
_laying = concurrent.futures.ThreadPoolExecutor(max_workers=1, thread_name_prefix="plate")


def lay_out(project_id, plan, wait=None):
    """Share one deadline across all beds. A timed-out job still warms the shape cache."""
    def build():
        return {
            mid: engine_run.plate_geometry(
                plan.database, project_id, chosen, plan.names, split=plan.settings["split"], target=plan.target(mid), finer=plan.finer(mid)
            )
            for mid, chosen in plan.groups.items()
        }

    job = _laying.submit(build)
    try:
        with engine_run.store_released():
            return job.result(timeout=wait)
    except concurrent.futures.TimeoutError:
        return None
    except ValueError as exc:
        raise PlateError(409, str(exc)) from None


def summary(plan, layouts):
    """Present one row list and machine-local plate numbers to both clients."""
    only = next(iter(layouts.values())) if len(layouts) == 1 else {}
    items = []
    for row in plan.rows:
        variants_here = [v["name"] for v in variants.of(row["card_md"])]
        for variant, count, on in choices(plan.settings, row):
            row_key = key(row["id"], variant)
            mid = plan.assigned(row_key)
            if plan.selection is not None and mid != plan.selection:
                continue
            laid = layouts.get(mid, {})
            name = label(row["name"], variant)
            size = laid.get("oversize", {}).get(name)
            items.append({
                "key": row_key, "part_id": row["id"], "name": row["name"],
                "variant": variant, "variants": variants_here, "count": count, "on": on,
                "machine_id": mid,
                "pieces": laid.get("pieces", {}).get(name),
                "too_big": bool(size),
                # Its price is for the usual nozzle, so it says nothing about this print.
                "finer": any(piece["name"] == name for p in laid.get("plates", []) if p["finer"] for piece in p["pieces"]),
                "fits": [
                    m["name"] for other, m in plan.printers.items()
                    if other != mid and all(a <= b + 1e-6 for a, b in zip(size, m["bed"]))
                ] if size else [],
                "error": next((b["error"] for b in laid.get("broken", []) if b["name"] == name), None),
            })
    return {
        # The small pieces a finer nozzle prints sharper, by printer, whether or not they have their plate.
        "finer": {mid: laid["finer"] for mid, laid in layouts.items() if laid["finer"]},
        "bed": only.get("bed"), "arranger": only.get("arranger"),
        "split": plan.settings["split"], "settings": plan.settings,
        "printers": list(plan.printers.values()), "project_machine_id": plan.default,
        "needed": sum(layout["needed"] for layout in layouts.values() if any(p["pieces"] for p in layout["plates"])),
        "items": items,
        "plates": [
            {"machine_id": mid, "index": i, "bed": laid["bed"], "arranger": laid["arranger"], "pieces": p["pieces"], "nozzle": p["nozzle"], "tower": p["tower"], "crowded": p["crowded"]}
            for mid, laid in layouts.items() for i, p in enumerate(laid["plates"])
        ],
    }
