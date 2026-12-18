"""Print exports that can verify a provisional fit."""

import json
import re
import tomllib

from . import db, requirements

PRINTED = ", reported to fit after printing"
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


def build_inputs(conn, part):
    """Only builds with a provisional clearance need a snapshot for chat feedback."""
    pid = part["project_id"]
    rows = conn.execute(
        "SELECT fit_origin FROM measurements WHERE project_id = ? AND provisional AND fit_family IS NOT NULL",
        (pid,),
    ).fetchall()
    if not rows:
        return None
    if any(row["fit_origin"] for row in rows):
        # The part can acquire its own material after the agent records the gap.
        with db.transaction(conn):
            reset_suggestions(conn, pid, db.get_project(conn, pid)["printer_toml"])
    return requirements.input_digest(conn, part)


def basis(conn, part, run, measurements, names):
    """The measured values a successful, unmodified build can confirm."""
    if (
        not names or run is None or run["status"] != "ok"
        or run["revision_id"] != part["current_revision_id"]
        or not default_values(run, json.loads(run["overrides"]))
    ):
        return None
    rows = {row["name"]: row for row in measurements}
    if not is_coupon(part) and (not single_fit(run, measurements) or not current_inputs(conn, part, run)):
        return None
    values = {}
    for name in names:
        row = rows.get(name)
        if row is None or row["unit"] != "mm" or row["value_changed_at"] > run["started_at"]:
            return None
        values[name] = [row["value"], row["value_changed_at"]]
        if row["fit_family"]:
            values[name].extend([row["fit_family"], row["fit_axis"]])
    return values


def current_inputs(conn, part, run):
    digest = json.loads(run["stats"]).get("_fit_inputs")
    return digest and digest == requirements.input_digest(conn, part)


def single_fit(run, measurements):
    stats = json.loads(run["stats"])
    names = stats.get("_measurements_read", [])
    fits = [m for m in measurements if m["name"] in names and (m["provisional"] or m["fit_family"])]
    if len(fits) == 1 and fits[0]["provisional"] and fits[0]["fit_family"] and not stats.get("fit_steps"):
        return fits[0]


def print_machine(conn, part, printer_toml):
    from .mcp_server import card_material

    profile, material, nozzle = machine(printer_toml)
    revision = db.get_revision(conn, part["id"], part["current_revision_id"])
    own = card_material(revision["card_md"]) if revision else None
    return profile, own or material, nozzle


def export_id(conn, part, run, measurements, names, printer_toml):
    if run is None or not run["fit_export"]:
        return None
    saved = json.loads(run["fit_export"])
    if not saved or saved.get("machine") != list(print_machine(conn, part, printer_toml)):
        return None
    if saved["values"] == basis(conn, part, run, measurements, names):
        return saved["id"]
    return None


def steps(run):
    """The measurement a stepped fit test printed and its values, or None."""
    stepped = json.loads(run["stats"]).get("fit_steps") if run is not None else None
    if not stepped:
        return None
    name, values = next(iter(stepped.items()))
    return name, values


def observe(conn, run, target, outcome, chosen=None):
    saved = json.loads(run["fit_export"])
    setup = saved["machine"]
    start = printed = selected = family = axis = measurement_id = None
    if target:
        measurement_id, family, axis = target["id"], target["fit_family"], target["fit_axis"]
        printed = target["value"]
        start = json.loads(target["fit_origin"])["value"] if target["fit_origin"] else printed
        # A correction only teaches a new start after the same design is printed again.
        if family and not target["fit_origin"]:
            prior = conn.execute(
                "SELECT start_mm FROM fit_observations WHERE measurement_id = ? AND revision_id = ?"
                " AND printer = ? AND material = ? AND nozzle = ? AND family = ? AND axis = ?"
                " AND outcome != 'fits' ORDER BY reported_at LIMIT 1",
                (measurement_id, run["revision_id"], *setup, family, axis),
            ).fetchone()
            if prior:
                start = prior["start_mm"]
        if outcome == "fits":
            selected = chosen[1] if chosen else printed
    return conn.execute(
        "INSERT INTO fit_observations (export_id, revision_id, measurement_id, printer, material, nozzle,"
        " family, axis, start_mm, selected_mm, stepped, reported_at, outcome, printed_mm)"
        " VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(export_id) DO NOTHING",
        (saved["id"], run["revision_id"], measurement_id, *setup, family, axis, start, selected,
         bool(chosen), db.now(), outcome, printed),
    ).rowcount


# Only complete, direct reports. A question, a qualification or two different fits
# in the same message leave the conversation entirely to the agent.
REPORT = re.compile(
    r"(?:i printed it and )?(?:(?:it|this|that|the print|the part|the fit test) )?"
    r"(?:fits|(?:fits|fit)(?: perfectly| just right| great| well)|(?:(?:was|is|came out|it['’]s|that['’]s) )?too (tight|loose))[.!]?",
    re.IGNORECASE,
)


def feedback(conn, project, part_name, content):
    match = REPORT.fullmatch(content.strip())
    if not match or (project["folder"] and not part_name):
        return
    parts = [p for p in db.parts_of(conn, project["id"]) if p["kind"] == "part" and not p["archived"]
             and (not part_name or p["name"] == part_name)]
    if len(parts) != 1:
        return
    part = parts[0]
    if "fit test" in content.lower() and not is_coupon(part):
        return
    run = db.latest_run(conn, part["id"], summary=True)
    if not run or not run["fit_export"] or (is_coupon(part) and not current_inputs(conn, part, run)):
        return
    measurements = db.measurements_of(conn, project["id"])
    target = single_fit(run, measurements)
    names = json.loads(run["stats"]).get("_measurements_read", [])
    if not target or not export_id(conn, part, run, measurements, names, project["printer_toml"]):
        return
    outcome = match[1].lower() if match[1] else "fits"
    if not observe(conn, run, target, outcome) or outcome != "fits":
        return
    how = json.loads(target["fit_origin"])["how"] if target["fit_origin"] else target["how"]
    db.set_measurement(conn, project["id"], target["name"], target["value"],
                       how.removesuffix(", not printed yet") + PRINTED,
                       fit_family=target["fit_family"], fit_axis=target["fit_axis"])


def confirm(conn, project_id, measurements, names, chosen, run):
    """Record one report for this download and settle only the guesses it tested."""
    saved = json.loads(run["fit_export"])
    profile, material, nozzle = saved["machine"]
    guesses = [m for m in measurements if m["name"] in names and m["provisional"]]
    if not guesses:
        return
    # A plain "It fits" can cover several sizes. Never infer a stepped result from it.
    if chosen:
        target = next(m for m in guesses if m["name"] == chosen[0])
    else:
        fits = [m for m in guesses if m["fit_family"]] or guesses
        target = fits[0] if len(fits) == 1 else None
    with db.transaction(conn):
        if not observe(conn, run, target, "fits", chosen):
            return
        for row in guesses:
            how = json.loads(row["fit_origin"])["how"] if row["fit_origin"] else row["how"]
            prior = STARTED.sub("", how.removesuffix(PROVENANCE).removesuffix(", not printed yet"))
            value = row["value"]
            if chosen and chosen[0] == row["name"] and chosen[1] != value:
                if profile and not row["fit_family"]:
                    prior += f", started at {value:g} on {profile} in {material} with a {nozzle}mm nozzle"
                value = chosen[1]
            db.set_measurement(conn, project_id, row["name"], value, prior + PROVENANCE,
                               fit_family=row["fit_family"], fit_axis=row["fit_axis"])


def portable(row):
    """Keep the design value, leave the other workshop's result and project name behind."""
    how = str(row.get("how") or "from a shared part")
    confirmed = how.endswith((PROVENANCE, PRINTED))
    how = STARTED.sub("", how.removesuffix(PROVENANCE).removesuffix(PRINTED))
    legacy = " from the fit test in " in how and ", same printer, material and nozzle" in how
    if legacy or (how.startswith("Adjusted from ") and " mm after " in how and how.endswith(" mm nozzle")):
        return "from a shared part", True
    return how or "from a shared part", bool(row.get("provisional")) or confirmed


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


def other_materials(conn, project_id, material):
    """A project-wide change must suit every part that reads it."""
    from .mcp_server import _measurement_uses, card_material

    parts = db.parts_of(conn, project_id)
    different = [p["id"] for p in parts if p["kind"] == "part" and not p["archived"]
                 and card_material(p["card_md"]) not in (None, material)]
    if not different:
        return set()
    uses = _measurement_uses(parts, db.project_files_of(conn, project_id))
    return {name for part_id in different for name in uses[part_id]}


def reset_suggestions(conn, project_id, printer_toml):
    """A chosen starting point belongs to its setup until edited or printed."""
    rows = conn.execute(
        "SELECT * FROM measurements WHERE project_id = ? AND provisional AND fit_origin IS NOT NULL",
        (project_id,),
    ).fetchall()
    if not rows:
        return False
    setup = machine(printer_toml)
    excluded = other_materials(conn, project_id, setup[1])
    reset = False
    for row in rows:
        origin = json.loads(row["fit_origin"])
        if origin["machine"] != list(setup) or row["name"] in excluded:
            db.set_measurement(conn, project_id, row["name"], origin["value"], origin["how"], provisional=True,
                               fit_family=row["fit_family"], fit_axis=row["fit_axis"])
            reset = True
    return reset


def reconcile(conn):
    """Sync and restart can change the resolved setup without a printer edit."""
    projects = conn.execute(
        "SELECT DISTINCT p.id, p.printer_toml FROM projects p JOIN measurements m ON m.project_id = p.id"
        " WHERE m.fit_origin IS NOT NULL AND m.provisional"
    ).fetchall()
    return {pid for pid, printer in projects if reset_suggestions(conn, pid, printer)}


def recommendation(values, family, misses=()):
    """Three agreeing prints. A miss can veto a value but never supply one."""
    if len(values) < 3 or len(set(values)) != 1:
        return None
    value = values[0]
    for outcome, printed in misses:
        if (outcome == "tight" and value <= printed) or (outcome == "loose" and value >= printed):
            return None
    return value if value >= (0.3 if family == "moving" else 0.1) else None


def comparable(conn, key, m):
    rows = conn.execute(
        "SELECT o.selected_mm, o.printed_mm, o.outcome, p.name FROM fit_observations o"
        " JOIN measurements m ON m.id = o.measurement_id JOIN projects p ON p.id = m.project_id"
        " WHERE o.printer = ? AND o.material = ? AND o.nozzle = ?"
        " AND o.family = ? AND o.axis = ? AND o.start_mm = ? ORDER BY o.reported_at DESC",
        (*key, m["fit_family"], m["fit_axis"], m["value"]),
    ).fetchall()
    successes = [row for row in rows if row["outcome"] == "fits"]
    misses = [(row["outcome"], row["printed_mm"]) for row in rows if row["outcome"] != "fits"]
    value = recommendation([row["selected_mm"] for row in successes], m["fit_family"], misses)
    if value is not None and value != m["value"]:
        return {"value_mm": value, "start_mm": m["value"], "project": successes[0]["name"], "count": len(successes),
                "family": m["fit_family"], "axis": m["fit_axis"], "printer": key[0], "material": key[1], "nozzle": key[2]}


def printed_before(conn, project_id):
    """Optional matches for existing measurements, including older fit tests."""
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
    excluded = other_materials(conn, project_id, key[1])
    for m in db.measurements_of(conn, project_id):
        if not m["provisional"] or m["unit"] != "mm" or m["fit_origin"] or m["name"] in excluded:
            continue
        if m["fit_family"]:
            offer = comparable(conn, key, m)
        else:
            offer = found.get(round(float(m["value"]), 3))
        if offer and offer["value_mm"] != m["value"]:
            offers[m["name"]] = {**offer, "printer": key[0], "material": key[1], "nozzle": key[2]}
            offers[m["name"]].pop("at", None)
    return offers
