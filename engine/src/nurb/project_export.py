"""One reviewed export at a time. Project defaults and plate choices stay untouched."""

import io
import json
import pathlib
import subprocess
import zipfile

from . import checks, db, engine_run, plate, slicing, variants, workshop
from .platform_support import temporary_folder


def printers(project):
    """Use the workshop's own identities, including an imported project's model."""
    from . import machines, mcp_server

    current = mcp_server._printer_summary(project["printer_toml"])
    model = current["profile"] or workshop.default_printer()
    selected = current.get("machine_id") or model
    choices = {}
    for entry in machines.listed():
        choices[entry["id"]] = {k: entry[k] for k in ("profile", "name", "nozzle", "bed")}
    models = checks.profiles()
    if model in models and selected not in choices:
        choices[selected] = {"profile": model, "name": models[model].get("label", model),
                             "bed": models[model]["bed"], "nozzle": current["nozzle"]}
    for row in choices.values():
        block = models[row["profile"]]
        sizes = slicing.nozzle_sizes(block.get("slicer"), block.get("prusaslicer"))
        row["nozzles"] = [n for n in checks.NOZZLES if not sizes or n in sizes]
    return {
        "printers": choices, "materials": sorted(checks.SHRINK),
        "defaults": {"printer": selected if selected in choices else "",
                     **{k: v for k, v in current.items() if k in ("nozzle", "material", "process", "filament") and v}},
    }


def planning_context(conn, project):
    """Only default builds at the current revision are evidence for a default export."""
    choices = printers(project)
    sizes = {}
    for row in db.parts_of(conn, project["id"]):
        if row["kind"] != "part" or row["archived"] or not row["source"]:
            continue
        run = db.latest_run(conn, row["id"], row["current_revision_id"], summary=True)
        if run and run["status"] == "ok" and not json.loads(run["overrides"] or "{}"):
            sizes[row["name"]] = json.loads(run["stats"] or "{}").get("bbox")
        else:
            sizes[row["name"]] = None
    return {**choices, "default_dimensions_mm": sizes}


def options(conn, project):
    saved = conn.execute(
        "SELECT payload FROM messages WHERE project_id = ? AND role = 'assistant' "
        "AND json_extract(payload, '$.tool') = 'propose_export' ORDER BY sequence_number DESC LIMIT 1",
        (project["id"],),
    ).fetchone()
    return {**printers(project), "proposal": json.loads(saved[0]).get("proposal") if saved else None}


# "preset" lets one part clear a shared override, including after saving the setup.
ADVANCED = {
    "brim": ("brim_type", {"none": "no_brim", "outer": "outer_only", "inner": "inner_only", "both": "outer_and_inner"}),
    "seam": ("seam_position", {v: v for v in ("nearest", "aligned", "back", "random")}),
    "wall_generator": ("wall_generator", {"classic": "classic", "arachne": "arachne"}),
    "support_regions": ("support_critical_regions_only", {"critical": "1", "all": "0"}),
}


def advanced_settings(settings):
    return {
        field: values[settings[key]]
        for key, (field, values) in ADVANCED.items()
        if settings.get(key, "preset") != "preset"
    }


def validate(settings, choices):
    if not isinstance(settings, dict) or settings.keys() - {
        "printer", "material", "nozzle", "process", "filament", "walls", "infill", "layer", "supports", *ADVANCED
    }:
        raise ValueError("Choose print settings from the export panel.")
    key = settings.get("printer")
    if not isinstance(key, str) or key not in choices:
        raise ValueError("Choose a printer in the workshop.")
    machine = choices[key]
    if settings.get("nozzle") not in machine["nozzles"]:
        raise ValueError(f"Choose a nozzle available on {machine['name']}.")
    if settings.get("material") not in list(checks.SHRINK):
        raise ValueError("Choose a known material.")
    for name in ("process", "filament"):
        if name in settings and (not isinstance(settings[name], str) or len(settings[name]) > 256):
            raise ValueError(f"Choose a named {name} preset.")
    for name, low, high in (("walls", 1, 20), ("infill", 0, 100)):
        if name in settings and (type(settings[name]) is not int or not low <= settings[name] <= high):
            raise ValueError(f"Choose {name} between {low} and {high}.")
    if "supports" in settings and type(settings["supports"]) is not bool:
        raise ValueError("Turn supports on or off.")
    for name, (_, values) in ADVANCED.items():
        value = settings.get(name, "preset")
        if not isinstance(value, str) or (value != "preset" and value not in values):
            raise ValueError(f"Choose {name.replace('_', ' ')} from Advanced in Export.")
    if settings.get("support_regions", "preset") != "preset" and not settings.get("supports"):
        raise ValueError("Choose tree supports before selecting support regions.")
    if "layer" in settings:
        layer = settings["layer"]
        if type(layer) not in (float, int) or not 0.04 <= layer <= float(settings["nozzle"]) * .8:
            raise ValueError("Choose a layer height from 0.04 mm to 80% of the nozzle diameter.")
    return machine["profile"]


def propose(conn, project, args):
    choices = printers(project)["printers"]
    settings = args["settings"]
    validate(settings, choices)
    rows = {r["name"]: r for r in db.parts_of(conn, project["id"]) if r["kind"] == "part" and not r["archived"] and r["source"]}
    overrides = {}
    for change in args.get("overrides", []):
        name = change["part"]
        if name not in rows or name in overrides:
            raise ValueError(f"Choose {name} once from the project's active parts.")
        validate({**settings, **change["settings"]}, choices)
        overrides[name] = change["settings"]
    return {"settings": settings, "overrides": overrides, "summary": args["summary"],
            "revisions": {name: row["current_revision_id"] for name, row in rows.items()}}


def prepare(conn, project, sent):
    fmt, selected = sent.get("format"), sent.get("parts")
    if fmt not in ("3mf", "step", "stl") or not isinstance(selected, list) or not selected:
        raise ValueError("Choose a format and at least one part.")
    settings = sent.get("settings")
    if len(selected) > 1 and not (fmt == "3mf" and settings):
        raise ValueError("Choose a printer to arrange a combined 3MF.")
    profile = validate(settings, printers(project)["printers"]) if settings is not None else None
    if settings and fmt != "3mf":
        raise ValueError("Only a 3MF can carry print settings.")
    rows = {r["id"]: r for r in db.parts_of(conn, project["id"]) if r["kind"] == "part"}
    items, seen = [], set()
    for pick in selected:
        if not isinstance(pick, dict) or not isinstance(pick.get("id"), str):
            raise ValueError("Choose a part from this project.")
        row = rows.get(pick["id"])
        if not row or row["archived"] or not row["source"] or row["current_revision_id"] != pick.get("revision"):
            raise ValueError("The project changed. Reopen Export to review the parts.")
        variant = pick.get("variant")
        if variant is not None and (not isinstance(variant, str) or not variants.find(row["card_md"], variant)):
            raise ValueError(f"Choose a saved size of {row['name']}.")
        key = plate.key(row["id"], variant)
        if key in seen:
            raise ValueError("Choose each saved size only once.")
        seen.add(key)
        items.append((row["name"], 1, plate._values(conn, row, variant), plate.label(row["name"], variant)))
    path = str(conn.execute("PRAGMA database_list").fetchone()["file"])
    config = None
    if settings:
        block = {"profile": profile, **{k: settings[k] for k in ("material", "nozzle", "process", "filament") if settings.get(k)}}
        config = "".join(f"{k} = {json.dumps(v, ensure_ascii=False)}\n" for k, v in block.items())
    return dict(database_path=path, project_id=project["id"], items=items, fmt=fmt,
                part_names=[r["name"] for r in rows.values()], settings=settings, export_config=config)


def build(scratch_root, project_id, items, fmt, part_names, settings):
    """Runs on the build worker, in the fresh materialization for this request."""
    root = scratch_root
    if len(items) > 1:
        result = engine_run._plate_in_process(root, items, part_names, fmt="3mf", plate="all", strict=True)
    else:
        name, _, values, _ = items[0]
        result = engine_run._export_in_process(root, name, fmt, overrides=values, batch=True, strict=bool(settings))
    if settings and not result["finish"]:
        raise ValueError(result["note"] or "The slicer could not embed those settings.")
    return result


def render(request, estimate=False):
    """The slicer runs outside the worker. Never silently substitute bare geometry."""
    from .printsettings import SUPPORTS

    timeout = engine_run.BUILD_TIMEOUT_SECONDS
    result = engine_run._on_worker({"op": "project_file", "scratch_root": None, **request}, timeout * len(request["items"]))
    if result.get("error"):
        raise ValueError(result["error"])
    finish = result["finish"]
    if not finish:
        return result["bytes"]
    settings = request["settings"]
    tuned = finish["settings"]
    if tuned.get("spiral_mode") == "1" and ("walls" in settings or "infill" in settings or settings.get("supports")):
        raise ValueError("Keep the vase's single wall, no infill and no supports.")
    if "supports" in settings:
        if settings["supports"]:
            tuned.update(SUPPORTS)
        elif tuned.get("enable_support") == "1":
            raise ValueError("This part asks for supports. Keep its support settings.")
        else:
            tuned["enable_support"] = "0"
    for key, field in (("layer", "layer_height"), ("walls", "wall_loops"), ("infill", "sparse_infill_density")):
        if key in settings:
            tuned[field] = str(settings[key]) + ("%" if key == "infill" else "")
    advanced = advanced_settings(settings)
    if advanced.get("brim_type") == "no_brim":
        tuned.pop("brim_width", None)
    tuned.update(advanced)
    if estimate:
        with temporary_folder() as scratch:
            model = pathlib.Path(scratch) / "parts.3mf"
            model.write_bytes(result["bytes"])
            try:
                (seconds, grams), _ = slicing.run(
                    model, model.with_suffix(".gcode"), *finish["kit"], settings=tuned,
                    colors=finish["colors"], timeout=timeout,
                )
            except (slicing.Unavailable, subprocess.TimeoutExpired) as exc:
                raise ValueError(f"Could not estimate this print: {exc}") from None
            if seconds is None or grams is None:
                raise ValueError("The slicer did not return a complete estimate.")
            return {"seconds": seconds, "grams": grams}
    data, _ = engine_run._with_settings(result["bytes"], result["filename"], finish, timeout, required=True)
    if advanced:
        # A successful CLI exit alone cannot tell us whether a fork kept each option.
        try:
            with zipfile.ZipFile(io.BytesIO(data)) as archive:
                config = json.loads(archive.read("Metadata/project_settings.config"))
        except (KeyError, ValueError, zipfile.BadZipFile):
            config = {}
        if not isinstance(config, dict) or not advanced.items() <= config.items():
            raise ValueError("The slicer did not keep all advanced settings. Reset them in Export or use another slicer.")
    return data
