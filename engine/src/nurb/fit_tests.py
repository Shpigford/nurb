"""Print exports that can verify a provisional fit."""

import json
import re
import tomllib

from . import db

PROVENANCE = ", confirmed by a printed fit test"
# Where a stepped fit test started, kept in `how` so a later project on the same printer,
# material and nozzle can be offered the value that start turned into.
# The machine is written with it, because a project's printer can change later. A row
# written before nozzles could be chosen has no nozzle, and was printed on a 0.4.
STARTED = re.compile(r", started at (-?[0-9.]+) on (\S+) in (\S+)(?: with a (\S+)mm nozzle)?$")


def is_coupon(part):
    return part["name"].endswith("_fit_test")


def default_values(run, values):
    defaults = {param["name"]: param["default"] for param in json.loads(run["params"])}
    return all(name in defaults and defaults[name] == value for name, value in values.items())


def basis(part, run, measurements, names):
    """The measured values a successful, unmodified coupon build can confirm."""
    if (
        not is_coupon(part) or not names or run is None or run["status"] != "ok"
        or run["revision_id"] != part["current_revision_id"]
        or not default_values(run, json.loads(run["overrides"]))
    ):
        return None
    rows = {row["name"]: row for row in measurements}
    values = {}
    for name in names:
        row = rows.get(name)
        if row is None or row["unit"] != "mm" or row["value_changed_at"] > run["started_at"]:
            return None
        values[name] = [row["value"], row["value_changed_at"]]
    return values


def export_id(part, run, measurements, names, printer_toml):
    if run is None or not run["fit_export"]:
        return None
    saved = json.loads(run["fit_export"])
    if not saved or saved.get("machine") != list(machine(printer_toml)):
        return None
    if saved["values"] == basis(part, run, measurements, names):
        return saved["id"]
    return None


def steps(run):
    """The measurement a stepped fit test printed and its values, or None."""
    stepped = json.loads(run["stats"]).get("fit_steps") if run is not None else None
    if not stepped:
        return None
    name, values = next(iter(stepped.items()))
    return name, values


def confirm(conn, project_id, measurements, names, chosen=None, printer_toml=None):
    """Clear the provisional flag on what the print tested. `chosen` is the (name, value)
    the person picked from a stepped test, written as that measurement's value."""
    profile, material, nozzle = machine(printer_toml)
    with db.transaction(conn):
        for row in measurements:
            if row["name"] in names and row["provisional"]:
                prior = STARTED.sub("", row["how"].removesuffix(PROVENANCE).removesuffix(", not printed yet"))
                value = row["value"]
                if chosen and chosen[0] == row["name"] and chosen[1] != value:
                    if profile:
                        prior += f", started at {value:g} on {profile} in {material} with a {nozzle}mm nozzle"
                    value = chosen[1]
                db.set_measurement(conn, project_id, row["name"], value, prior + PROVENANCE)


def machine(printer_toml):
    """(printer, material, nozzle) a project prints with, resolved the way the checks and
    the slicer do: the project's printer.toml, then the workshop's config for the
    material. Unset material is PLA, unset nozzle follows the machine."""
    from . import checks, machines

    try:
        block = machines.project_settings(printer_toml or "")
    except tomllib.TOMLDecodeError:
        block = {}
    try:
        home = checks._read_toml(checks.global_file(), str(checks.global_file()))
        choice = machines.resolve(block)
    except ValueError:
        home, choice = {}, machines.resolve(block, {})
    material = block.get("material") or home.get("material") or "pla"
    return choice.get("machine_id") or choice["profile"], str(material).lower(), choice["nozzle"]


def printed_before(conn, project_id):
    """For each provisional value here, a value a stepped fit test turned the same start
    into, in another project on the same printer, material and nozzle: name -> offer."""
    rows = conn.execute("SELECT id, name, printer_toml FROM projects").fetchall()
    here = next((row for row in rows if row["id"] == project_id), None)
    if here is None:
        return {}
    key = machine(here["printer_toml"])
    if key[0] is None:
        return {}
    found = {}
    for row in rows:
        if row["id"] == project_id:
            continue
        for m in db.measurements_of(conn, row["id"]):
            started = STARTED.search(m["how"].removesuffix(PROVENANCE)) if m["how"].endswith(PROVENANCE) else None
            if started is None or m["provisional"]:
                continue
            # Before machines, fit tests recorded the model key alone.
            if started.group(2) not in (key[0], key[0].removeprefix("legacy-")):
                continue
            if (started.group(3), started.group(4) or "0.4") != key[1:]:
                continue
            start = round(float(started.group(1)), 3)
            if start not in found or m["value_changed_at"] > found[start]["at"]:
                found[start] = {"value_mm": float(m["value"]), "project": row["name"], "at": m["value_changed_at"]}
    offers = {}
    for m in db.measurements_of(conn, project_id):
        offer = found.get(round(float(m["value"]), 3))
        if m["provisional"] and offer and offer["value_mm"] != m["value"]:
            offers[m["name"]] = {"value_mm": offer["value_mm"], "project": offer["project"], "printer": key[0], "material": key[1], "nozzle": key[2]}
    return offers
