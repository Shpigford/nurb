"""A request is evidence only for the inputs and spec revision that were built."""

import hashlib
import json
import math

from . import callouts, db, features, fit_rooms, shared

UNITS = {
    "x": "mm", "y": "mm", "z": "mm", "volume": "mm3", "solids": "count", "findings": "count",
    "bore_diameter": "mm", "hole_count": "count",
}
RELATIONS = {"center_spacing": 2, "centered": 2, "equal_spacing": 3, "fixed_gap": 2}
UNITS.update(dict.fromkeys(RELATIONS, "mm"))
ROLE_COUNTS = {"bore_diameter": 1, "hole_count": 1, **RELATIONS}


def _fixed(p):
    return p["metric"] in RELATIONS or p.get("locked") or p["source"] in ("measured", "standard")


def protected(plan):
    """Ordinary acceptance checks can report a miss while a part is being designed."""
    for item in (plan or {}).get("items", []):
        p = item.get("predicate")
        if p and _fixed(p):
            yield item


def binds(check):
    """Whether a miss refuses values the person chose. A size they asked for is where the
    part started, and the slider offers it, so moving it is their new request. A count
    and a fixed size still hold."""
    return check["unit"] == "count" or _fixed(check)


def errors(items):
    from .checks import RULES

    seen = set()
    for item in items:
        p = item.get("predicate")
        if not p:
            continue
        key, metric = p["id"], p["metric"]
        if key in seen:
            yield f"duplicate criterion id {key}"
        seen.add(key)
        if p["unit"] != UNITS[metric]:
            yield f"{key} needs {UNITS[metric]}"
        if not all(math.isfinite(p[k]) for k in ("target", "tolerance")):
            yield f"{key} needs finite numbers"
        if UNITS[metric] == "count" and (p["target"] % 1 or p["tolerance"]):
            yield f"{key} needs an integer count and zero tolerance"
        roles = p.get("roles", [])
        if len(roles) != ROLE_COUNTS.get(metric, 0) or len(set(roles)) != len(roles):
            yield f"{key} needs {ROLE_COUNTS.get(metric, 0)} distinct feature label IDs"
        if metric in ("centered", "equal_spacing") and p["target"] != 0:
            yield f"{key} needs a zero offset target"
        if metric == "findings":
            if p.get("rule") not in RULES:
                yield f"{key} needs a named print rule"
        elif "rule" in p:
            yield f"{key} only findings take a rule"


def snapshot(conn, part, overrides):
    project = part["project_id"]
    row = conn.execute(
        "SELECT id, spec FROM pinned_specs WHERE project_id=? AND json_extract(spec,'$.part_name')=?"
        " ORDER BY created_at DESC, rowid DESC LIMIT 1", (project, part["name"])
    ).fetchone()
    if not row:
        return None
    from . import spec

    brief = json.loads(row["spec"])
    items = brief.get("acceptance", [])
    fixed = set(spec.locked(brief))
    params = {p["name"] for p in brief.get("params", [])}
    for dim in brief.get("dimensions", []):
        name = dim["name"]
        if name in fixed and name in params and not dim.get("callout") and "value_mm" in dim:
            items.append(dict(criterion=f'{name.replace("_", " ").capitalize()} stays at {dim["value_mm"]:g} mm.',
                              predicate=dict(id=f"locked_{name}", metric="parameter", parameter=name,
                                             target=dim["value_mm"], tolerance=0, unit="mm",
                                             source=dim.get("source", "measured"), locked=True)))
        if key := dim.get("callout"):
            size = callouts.find(conn, project, key)
            items.append(dict(criterion=f'{name.replace("_", " ").capitalize()} parameter from the drawing',
                              predicate=dict(id=f"drawing_{key}", metric="parameter", parameter=name,
                                             target=dim["value_mm"], tolerance=size["tolerance_mm"],
                                             unit="mm", source="standard") if size else None))
    if not any(item.get("predicate") for item in items):
        return {"spec_id": row["id"], "items": items}
    plan = dict(version=1, part_id=part["id"], revision=part["current_revision_id"], spec_id=row["id"],
                inputs=input_digest(conn, part), overrides=overrides or {}, items=items)
    ids = {key for item in items for key in (item.get("predicate") or {}).get("roles", [])}
    if ids:
        plan["roles"] = {r["id"]: json.loads(r["role"]) for r in db.labels_of(conn, part["id"])
                         if r["id"] in ids and r["role"]}
    return plan


def own_digest(conn, part):
    """Of the code and the card of a part and of every part in it, without what the project shares. More can be added to it."""
    project = part["project_id"]
    digest = hashlib.sha256()
    parts = {r["name"]: r for r in db.parts_of(conn, project) if r["kind"] == "part"}
    pending, seen = [part["name"]], set()
    while pending:
        name = pending.pop()
        if name in seen or name not in parts:
            continue
        seen.add(name)
        sibling = parts[name]
        digest.update(json.dumps([sibling["current_revision_id"], sibling["card_md"]]).encode())
        pending.extend(shared.placed(sibling["source"]))
        pending.extend(shared.cut(sibling["source"]))
    return digest


def input_digest(conn, part):
    project = part["project_id"]
    digest = own_digest(conn, part)
    # Include shared inputs even when they change without a new part revision.
    for query in (
        "SELECT printer_toml FROM projects WHERE id=?",
        "SELECT name, current_revision_id FROM parts WHERE project_id=? AND kind NOT IN ('part', 'code') ORDER BY name",
        "SELECT name, value, unit, how, provisional, value_changed_at FROM measurements WHERE project_id=? ORDER BY name",
        "SELECT id, path, updated_at, length(content) FROM project_files WHERE project_id=? ORDER BY path",
    ):
        for record in conn.execute(query, (project,)):
            digest.update(json.dumps(tuple(record)).encode())
    if rooms := fit_rooms.toml(conn, project):
        digest.update(rooms.encode())
    return digest.hexdigest()


def review_inputs(conn, part, plan=None):
    """Bind a tool result to its run even without a measurable requirement."""
    plan = plan or snapshot(conn, part, {}) or {}
    inputs = plan.get("inputs") or input_digest(conn, part)
    if "roles" in plan:
        return inputs, plan["spec_id"], plan["roles"]
    return inputs, plan.get("spec_id")


def review_key(run_id, inputs):
    return hashlib.sha256(json.dumps([run_id, inputs]).encode()).hexdigest()


def measure(shape):
    from . import builder, checks
    from .meshpart import Mesh, mesh_rules
    from .orient import finished

    shape = finished(shape)
    box = builder.own_box(shape)
    size = box.size
    values = dict(x=size.X, y=size.Y, z=size.Z, volume=shape.volume,
                  center=list(box.center()))
    if isinstance(shape, Mesh):
        values["rules"] = list(mesh_rules())
        if shape.trimesh.is_volume:
            values["solids"] = len(shape.bodies())
        else:
            values.pop("volume")
    else:
        values["solids"] = len(shape.solids())
        values["rules"] = list(checks.RULES) if getattr(shape, "_nurb_scene", None) is None else []
    if (held := checks.beyond_print(shape)) is not None:
        values["rules"] = list(held)  # a rule that never ran has nothing to say
    return values


def evaluate(plan, values, findings):
    results = []
    for item in plan["items"]:
        p = item.get("predicate")
        result = dict(criterion=item["criterion"], status="unevaluated")
        results.append(result)
        if not p:
            continue
        result.update(p)
        actual = values.get(p["metric"])
        if p["metric"] in ROLE_COUNTS:
            refs = [plan.get("roles", {}).get(key) for key in p["roles"]]
            actual = features.measure(values.get("features", []), p["metric"], refs, values.get("center"))
        if p["metric"] == "parameter":
            actual = values.get("parameters", {}).get(p["parameter"])
        if p["metric"] == "findings":
            rules = [f["rule"] for f in findings]
            checked = p["rule"] in values.get("rules", ()) and "solids" not in rules
            if not {"card", "check"}.intersection(rules) and (p["rule"] in rules or checked):
                actual = rules.count(p["rule"])
        if actual is None or not math.isfinite(actual):
            continue
        delta = abs(actual - p["target"])
        passed = delta <= p["tolerance"] + 1e-9
        result.update(actual=actual, difference=delta, status="pass" if passed else "fail")
    return results


def current(conn, part, run, stats):
    saved = stats.pop("_request", None)
    # The store lock is released during a build. The caller may hold an old row.
    latest = conn.execute("SELECT * FROM parts WHERE id=?", (part["id"],)).fetchone()
    plan = snapshot(conn, latest, json.loads(run["overrides"])) if latest else None
    if "bending" in stats:
        from . import bending

        if not latest or run["status"] != "ok" or stats.get("_bending_inputs") != input_digest(conn, latest):
            stats.pop("bending")
        else:
            printer = db.get_project(conn, latest["project_id"])["printer_toml"]
            stats["bending"] = bending.reviewed(stats["bending"], printer)
    review = stats.pop("_review", None)
    if review and latest and latest["current_revision_id"] == run["revision_id"] and review["key"] == review_key(run["id"], review_inputs(conn, latest, plan)):
        stats["review"] = review["verdict"]
    if not plan:
        return []
    # A new lock must take effect even before a rebuild. A pinned diameter
    # protects every opening driven by that same parameter.
    holes = stats.get("hole_controls", [])
    if holes:
        for item in protected(plan):
            predicate = item["predicate"]
            if predicate["metric"] != "bore_diameter":
                continue
            ref = plan.get("roles", {}).get(predicate["roles"][0])
            match = features.resolve(stats.get("_features", []), ref)
            locked = {h["param"] for h in holes if not match or h["center"] == match["center"]}
            for hole in holes:
                if hole["param"] in locked:
                    hole["editable"] = False
    if saved and "revision" in plan and saved["plan"] == plan and run["status"] == "ok" and run["revision_id"] == plan["revision"]:
        return saved["results"]
    return evaluate(plan, {}, [])


def notices(results):
    for result in results:
        if result["status"] == "pass":
            continue
        failed = result["status"] == "fail"
        message = result["criterion"]
        if failed:
            unit = {"mm": " mm", "mm3": " mm³", "count": ""}[result["unit"]]
            message += (f" Measured {result['actual']:.10g}{unit}, requested {result['target']:g}"
                        f" ± {result['tolerance']:g}{unit}. Off by {result['difference']:.10g}{unit}.")
        yield dict(rule="requirement", label="Request missed" if failed else "Request unchecked",
                   severity="fail" if failed else "warn", message=message, where=None, face=None)
