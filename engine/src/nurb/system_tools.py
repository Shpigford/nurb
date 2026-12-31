"""What an agent gets for systems, all of it only while `systems.OPEN`: the tool check_fit, what a shared file with a SYSTEM is
held against before it is saved, and the fits in get_project."""

import mcp_types as types

from . import db, engine_run, fit_versions, materialize, systems

SECONDS = 90

TOOL = types.Tool.model_validate({
    "name": "check_fit",
    "title": "Check how a system goes together",
    "description": "Hold the two shapes of each fit in SYSTEM against each other, without any part: whether one goes into the other, gets there the way SYSTEM says, holds, and goes on in all its turns. Lists the parts that use each fit. Every build of a part checks the part itself, so call this only after you wrote or changed a fit and no part uses it yet, or to find out whether a problem is the fit's or the part's. Read read_guide(topic=\"systems\") first.",
    "inputSchema": {
        "type": "object", "additionalProperties": False, "required": ["project_id"],
        "properties": {"project_id": {"type": "string", "description": "From list_projects or create_project."}},
    },
    "annotations": {"readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False},
})


def _files(conn, project_id):
    return {row["name"]: row["source"] or "" for row in db.parts_of(conn, project_id) if row["kind"] == "module"}


def _numbers(conn, project_id):
    return {row["name"]: float(row["value"]) for row in db.measurements_of(conn, project_id)}


def of(conn, project_id):
    """The system of a project, or None. While it is closed there is none."""
    return systems.find(_files(conn, project_id), _numbers(conn, project_id)) if systems.OPEN else None


def _together(conn, project_id, files):
    """{fit: [what is wrong with its two shapes]}, from the build worker, because it runs the project's code."""
    if engine_run.needs_approval(conn, project_id):
        raise engine_run.ask_first()
    with materialize.trial_folder(project_id) as folder:
        root = materialize.materialize(conn, project_id, into=folder)
        for name, source in files.items():
            (root / f"{name}.py").write_text(source, encoding="utf-8", newline="\n")
        with engine_run._worker_for({"op": "fits", "scratch_root": str(root), "quiet": True}) as run:
            return run(SECONDS)


def _said(answer):
    if "fits" in answer:
        return {name: {"fits": not wrong, **({"wrong": wrong} if wrong else {})} for name, wrong in answer["fits"].items()}
    return {"note": "nurb couldn't check the shapes just now. A build of a part checks them too."}


def before_saving(conn, project_id, name, before, source):
    """What to add to the answer when this shared file is saved, or Unreadable with why it isn't. {} for one that has nothing to
    do with a system."""
    if not systems.OPEN or not systems.files_with({name: source}):
        return {}
    files = {**_files(conn, project_id), name: source}
    systems.read(files, _numbers(conn, project_id))
    fit_versions.kept(before, source)
    answer = _together(conn, project_id, {name: source})
    if "unreadable" in answer:
        raise systems.Unreadable(answer["unreadable"])
    return {"system": _said(answer)}


def fits(conn, project_id):
    """The fits as get_project tells them, None without a system. One that can't be read says why."""
    files = _files(conn, project_id)
    if not systems.OPEN or not systems.files_with(files):
        return None
    try:
        system = systems.read(files, _numbers(conn, project_id))
    except systems.Unreadable as why:
        return {"problem": str(why)}
    used, now = {}, fit_versions.now(conn, project_id)
    for part in db.parts_of(conn, project_id):
        if part["kind"] == "part" and not part["archived"]:
            for row in fit_versions._rows(conn, part["id"]):
                used.setdefault(row["fit"], {}).setdefault(row["side"], []).append(part["name"])
    return {
        "whole": system["whole"], "base": system["base"], "first": system["first"],
        "fits": {
            name: {
                "says": fit["says"], "steps_mm": [step and round(step["long"], 3) for step in fit["steps"]], "goes_in": fit["goes_in"], "stays": fit["stays"],
                **({"room_mm": fit["room"]["start"]} if fit["room"] else {}), "version": now.get(name, fit["version"]),
                "parts": {side: list(dict.fromkeys(parts)) for side, parts in used.get(name, {}).items()},
            }
            for name, fit in system["fits"].items()
        },
        "note": "Read read_guide(topic=\"systems\") before you add a part to it. A new part takes its fit from the shared file and says with fit_at where it uses it.",
    }


def check(conn, project_id):
    """What check_fit answers."""
    told = fits(conn, project_id)
    if told is None or "problem" in told:
        return told or {"note": "This project has no SYSTEM in a shared file. read_guide(topic=\"systems\") says how one is written."}
    answer = _together(conn, project_id, {})
    if "unreadable" in answer:
        return {"problem": answer["unreadable"]}
    said = _said(answer)
    return {"fits": {name: {**fit, **(said.get(name) or said)} for name, fit in told["fits"].items()}}
