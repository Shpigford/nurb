"""Owned printers, in default-first order. Model keys stay portable between workshops."""

import re
import tomllib

from . import checks


def project_settings(text):
    """Keep the id on the profile line. Older engines reject unknown settings in synced projects."""
    block = tomllib.loads(text)
    choice = re.search(r'(?m)^profile = "[^"]+" # nurb-machine: ([a-zA-Z0-9_-]+)$', text)
    if choice:
        block["machine_id"] = choice[1]
    finer = re.search(FINER, text)
    if finer:
        block["finer_nozzle"] = float(finer[1])
    return block


# The nozzle small letters print with on a plate of their own, once somebody said yes to it.
# A comment for the same reason as the machine's id.
FINER = r"(?m)^# nurb-finer-nozzle: (0\.\d+)\n?"


def with_finer(text, nozzle):
    """printer.toml with that nozzle for small letters, or without one for None."""
    kept = re.sub(FINER, "", text or "")
    return (f"# nurb-finer-nozzle: {nozzle}\n" if nozzle else "") + kept or None


def machine_file():
    return checks.global_file().with_name("machines.toml")


def _name(profile, model, taken):
    label = model.get("label", profile)
    if profile == "bambu_x1c" and label == "Bambu Lab X1 Carbon":
        label = "X1C"
    elif model.get("brand") == "Bambu Lab":
        label = label.removeprefix("Bambu Lab ")
    name = label
    number = 2
    while name.casefold() in taken:
        suffix = f" {number}"
        name = label[:80 - len(suffix)] + suffix
        number += 1
    return name


def read():
    """Use stable, namespaced ids so a removed id never selects a sibling by profile.
    Migrate lazily on the first edit. Build workers can read a workshop but cannot write it.
    """
    path = machine_file()
    if path.is_file():
        return checks._read_toml(path, str(path))
    home = checks._read_toml(checks.global_file(), "config.toml")
    keys = [home.get("profile"), *(home.get("printers") or [])]
    if not any(keys):
        return {}
    models = checks.profiles()
    rows = {}
    for key in keys:
        if isinstance(key, str) and key in models and f"legacy-{key}" not in rows:
            rows[f"legacy-{key}"] = new(rows, key, models[key])
    return rows


def new(rows, profile, model):
    taken = {row["name"].casefold() for row in rows.values()}
    return {"profile": profile, "name": _name(profile, model, taken), "nozzle": "0.4"}


def find(rows, key):
    if not isinstance(key, str):
        return None
    if key in rows:
        return key
    if f"legacy-{key}" in rows:
        return f"legacy-{key}"
    return next((i for i, row in rows.items() if row["profile"] == key), None)


def resolve(block, rows=None):
    """Resolve an explicit choice, a portable profile or the workshop default."""
    rows = read() if rows is None else rows
    profile = block.get("profile")
    key = block.get("machine_id")
    if not isinstance(key, str) or key not in rows or rows[key]["profile"] != profile:
        key = find(rows, profile) if profile else next(iter(rows), None)
    row = rows.get(key, {})
    return {
        "profile": profile or row.get("profile"),
        "nozzle": str(block.get("nozzle") or row.get("nozzle", "0.4")),
        **({"machine_id": key, "name": row["name"]} if row else {}),
    }


def listed(models=None):
    if models is None:
        models = checks.profiles()
    result = []
    for key, row in read().items():
        profile = row["profile"]
        if profile in models:
            model = models[profile]
            result.append({
                "id": key, "profile": profile, "name": row["name"], "nozzle": row["nozzle"],
                "model": model.get("label", profile), "bed": model["bed"], "default": not result,
            })
    return result


def check_dimensions(choice, models):
    """Changing a name or moving between identical machines needs no new geometry."""
    model = models.get(choice["profile"])
    return (tuple(model["bed"]) if model else checks.Context().bed), choice["nozzle"]
