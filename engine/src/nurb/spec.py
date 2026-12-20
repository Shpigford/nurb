"""The pinned build spec: what it must contain, how an amendment merges into it."""

import copy
import json
import pathlib
import re

import jsonschema

from . import db, requirements

TOOLS_FILE = pathlib.Path(__file__).with_name("tools.json")

PYTHON_KEYWORDS = frozenset(
    """False None True and as assert async await break class continue def del elif else
    except finally for from global if import in is lambda nonlocal not or pass raise
    return try while with yield""".split()
)


def _spec_schema():
    """The pin_spec schema without the fields that address the call rather than the spec."""
    for entry in json.loads(TOOLS_FILE.read_text(encoding="utf-8")):
        if entry["name"] == "pin_spec":
            schema = copy.deepcopy(entry["inputSchema"])
            for field in ("project_id", "note"):
                schema["properties"].pop(field, None)
            schema["required"] = [name for name in schema["required"] if name not in ("project_id", "note")]
            # A new pin needs a criterion. An amendment may retire the last one.
            schema["properties"]["acceptance"].pop("minItems")
            return schema
    raise RuntimeError("tools.json has no pin_spec")


SPEC_SCHEMA = _spec_schema()

KIND_CHECK = {
    "float": lambda value: isinstance(value, float),
    "int": lambda value: isinstance(value, int) and not isinstance(value, bool),
    "bool": lambda value: isinstance(value, bool),
    "str": lambda value: isinstance(value, str),
}


def settle_numbers(spec):
    """A float parameter's whole numbers written as floats. JSON says 14 where a model
    means 14.0, and refusing that only bought a retry; the float is what the slider reads."""
    for param in spec.get("params") or []:
        if param.get("kind") != "float":
            continue
        for field in ("default", "min", "max"):
            value = param.get(field)
            if isinstance(value, int) and not isinstance(value, bool):
                param[field] = float(value)
    return spec


def _where(error):
    return "".join(
        f"[{step}]" if isinstance(step, int) else f".{step}" for step in error.absolute_path
    ).lstrip(".")


def errors(spec):
    """Everything wrong with a spec, schema first, then what the schema cannot say."""
    found = []
    validator = jsonschema.Draft202012Validator(SPEC_SCHEMA)
    for error in sorted(validator.iter_errors(spec), key=lambda e: list(e.absolute_path)):
        where = _where(error)
        found.append(f"{where}: {error.message}" if where else error.message)
    if found:
        return found

    found.extend(requirements.errors(spec["acceptance"]))
    if spec.get("part_name") in PYTHON_KEYWORDS:
        found.append("part_name is a reserved Python keyword")
    params = spec.get("params") or []
    seen = set()
    for param in params:
        name = param.get("name")
        if name in seen:
            found.append(f'parameter name "{name}" is duplicated')
        seen.add(name)
    for i, param in enumerate(params, start=1):
        name = param.get("name")
        if name in PYTHON_KEYWORDS:
            found.append(f"parameter {i} name is a reserved Python keyword")
        elif name == "draft":
            found.append(f"parameter {i} name is reserved by the nurb runtime")
        kind = param.get("kind")
        check = KIND_CHECK.get(kind)
        if check and not check(param.get("default")):
            found.append(f'parameter "{name}" default does not match kind "{kind}"')
    defaults = {p["name"]: p["default"] for p in params}
    for d in spec["dimensions"]:
        name = d["name"]
        if d.get("locked") or (_fixed(d) and name in defaults and not d.get("callout")):
            if type(defaults.get(name)) not in (float, int) or defaults[name] != d["value_mm"]:
                found.append(f'{name} is fixed at {d["value_mm"]:g} mm and needs a matching numeric default')
    return found


def _replace_by_key(existing, incoming, key):
    """Incoming items replace matching ones in place; the rest land at the end."""
    merged = list(existing)

    def identity(item):
        if key == "check" and item.get("predicate"):
            return ("id", item["predicate"]["id"])
        return item.get(key)

    by_key = {identity(item): i for i, item in enumerate(merged)}
    for item in incoming:
        at = by_key.get(identity(item))
        if at is None:
            by_key[identity(item)] = len(merged)
            merged.append(item)
        else:
            merged[at] = item
    return merged


def merge(base, input):
    """The amended spec: named entries replaced, new ones appended, notes accumulated."""
    merged = copy.deepcopy(base)
    if input.get("summary"):
        merged["summary"] = input["summary"]
    for field, key in (("params", "name"), ("dimensions", "name"), ("acceptance", "check")):
        incoming = input.get(field) or []
        if incoming:
            merged[field] = _replace_by_key(merged.get(field) or [], copy.deepcopy(incoming), key)
    retired = set(input.get("remove_criteria") or [])
    if retired:
        merged["acceptance"] = [item for item in merged["acceptance"] if item.get("predicate", {}).get("id") not in retired]
    drop = set(input.get("remove_params") or [])
    if drop:
        merged["params"] = [p for p in (merged.get("params") or []) if p.get("name") not in drop]
    notes = input.get("notes") or []
    if notes:
        conventions = merged.setdefault("conventions", {})
        conventions["notes"] = list(conventions.get("notes") or []) + list(notes)
    return merged


def _newest_first(conn, project_id):
    rows = conn.execute(
        "SELECT spec FROM pinned_specs WHERE project_id = ? ORDER BY created_at DESC, rowid DESC",
        (project_id,),
    )
    for row in rows:
        yield json.loads(row["spec"])


def current(conn, project_id, part_name=None):
    """The newest pinned spec for the project, or for one part of it."""
    return next((s for s in _newest_first(conn, project_id) if part_name is None or s.get("part_name") == part_name), None)


def by_part(conn, project_id):
    plans = {}
    for plan in _newest_first(conn, project_id):
        plans.setdefault(plan["part_name"], plan)
    return plans


def _fixed(dimension):
    if dimension.get("locked"):
        return True
    if dimension.get("source"):
        return dimension["source"] in ("measured", "standard")
    # Old plans recorded only prose. Match the precedence of SpecCard's labels.
    how = dimension.get("how", "").lower()
    if re.search(r"\b(calipers?|measured|ruler|tape)\b", how):
        return True
    if re.search(r"\b(user|stated|asked|said|told)\b", how):
        return False
    return bool(re.search(r"\b(standard|spec|published|listing|datasheet|nominal)\b", how))


def locked(plan):
    return [d["name"] for d in (plan or {}).get("dimensions", []) if _fixed(d)]


def follow(conn, project_id, part_name, values, results):
    """Saved defaults are the person's new request, so the asked sizes they moved follow
    them. A fixed size never moves here: its check refused the save first."""
    brief = current(conn, project_id, part_name)
    if not brief:
        return
    moved = {r["id"]: round(r["actual"], 3) for r in results
             if r["status"] == "fail" and not requirements.binds(r)}
    changed = False
    for d in brief["dimensions"]:
        value = values.get(d["name"])
        if type(value) in (float, int) and not _fixed(d) and not d.get("callout") and d["value_mm"] != value:
            brief["summary"] = brief["summary"].replace(f"{d['value_mm']:g} mm", f"{value:g} mm", 1)
            d["value_mm"] = value
            changed = True
    for item in brief["acceptance"]:
        p = item.get("predicate")
        if p and p["id"] in moved:
            item["criterion"] = item["criterion"].replace(f"{p['target']:g}", f"{moved[p['id']]:g}", 1)
            p["target"] = moved[p["id"]]
            changed = True
    if changed:
        pin(conn, project_id, brief)
        return brief


def pin(conn, project_id, spec):
    spec_id = db.new_id()
    with db.transaction(conn):
        conn.execute(
            "INSERT INTO pinned_specs (id, project_id, spec, created_at) VALUES (?, ?, ?, ?)",
            (spec_id, project_id, json.dumps(spec), db.now()),
        )
    db.changed("project", spec_id, project_id)
    return spec_id
