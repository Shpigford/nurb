"""Evidence for a blind second look. The reviewer can flag a problem, never supply code or values."""

import base64
import hashlib
import hmac
import json
import re
import secrets

from . import db, edit, engine_run, photo_readings, raster, requirements, spec

_KEY = secrets.token_bytes()
STALE = "The part changed during review. I left the newer version alone."
NOTES = {
    "missing_slot": "I couldn’t find the requested slot in the finished views. Check the opening before you make the part.",
    "reversed": "The opening may face the wrong way. Which side should it open toward?",
    "missing_hole": "I couldn’t find the requested hole in the finished views. Check it before you make the part.",
    "unclear": "I couldn’t confirm the requested shape from the finished views. Please check it before you make the part.",
    "size": "The requested size still needs checking. I left the dimensions alone.",
    "match": "",
}


def _current(conn, project, turn, name, key, agent):
    user = db.asked(conn, project)
    if not user or user["id"] != turn or not isinstance(agent, str) or not agent or json.loads(user["payload"]).get("agent") != agent:
        return
    part = next((p for p in db.parts_of(conn, project) if p["name"] == name and p["kind"] == "part"), None)
    if user["part"] and user["part"] != name:
        return
    if not part or part["archived"] or engine_run.needs_approval(conn, project):
        return
    run = db.latest_run(conn, part["id"], part["current_revision_id"])
    if not run or run["status"] != "ok" or json.loads(run["overrides"]):
        return
    # Never review a last-good mesh or adopt a later slider edit as the agent's work.
    write = conn.execute(
        "SELECT 1 FROM messages WHERE project_id=? AND sequence_number>? "
        "AND json_extract(payload,'$.tool') IN ('write_part_source','edit_part_source') "
        "AND json_extract(payload,'$.run_id')=?", (project, user["sequence_number"], run["id"]),
    ).fetchone()
    if not write or key != requirements.review_key(run["id"], requirements.review_inputs(conn, part)):
        return
    stats = json.loads(run["stats"])
    checks = requirements.current(conn, part, run, stats)
    if any("id" in check and check["status"] == "unevaluated" for check in checks):
        return
    readings = json.loads(user["payload"]).get("photo_readings")
    observations = [{"photos": readings}] if readings else photo_readings.latest(conn, db.get_project(conn, project), name)
    evidence = dict(brief=user["content"], observations=observations, bbox_mm=stats.get("finished_bbox", stats.get("bbox")),
                    volume_mm3=stats.get("volume"), checks=checks, views=raster.CAPTIONS,
                    print_failures=[f["rule"] for f in json.loads(run["findings"]) if f["severity"] == "fail"])
    stamp = hashlib.sha256(json.dumps([agent, turn, key, evidence], sort_keys=True).encode()).hexdigest()
    return part, run, evidence, stamp


def _correction(conn, part, run, evidence):
    """Only one literal overall size explicitly requested in this message."""
    misses = [c for c in evidence["checks"] if c["status"] != "pass"]
    if len(misses) != 1 or misses[0].get("source") != "asked":
        return
    miss = misses[0]
    axis = {"x": ("width", "wide"), "y": ("depth", "deep"), "z": ("height", "high")}.get(miss["metric"])
    if not axis:
        return
    name, adjective = axis
    target = miss["target"]
    brief = (evidence["brief"] or "").strip().lower()
    stated = re.fullmatch(
        rf"(?:(?:set|change|make|resize) )?(?:(?:it|the|this|the part|the {part['name']}) )?"
        rf"(?:{name} (?:to )?|to )?(\d+(?:\.\d+)?)\s*mm( {adjective})?[.!]?", brief,
    )
    if not stated or (name not in brief and not stated[2]) or float(stated[1]) != target or target <= 0:
        return
    if name in spec.locked(spec.current(conn, part["project_id"], part["name"])):
        return
    params = json.loads(run["params"])
    if not any(p["name"] == name and p["kind"] == "float" and p["default"] == miss["actual"] for p in params):
        return
    try:
        values = edit.typed_values(params, {name: target}, part["name"])
        source, written, _ = edit.apply_to_source(part["source"], values)
    except (ValueError, edit.EditError):
        return
    if written and float(f"{target:.6g}") == target:
        return name, values, source


def _passes(checks, findings):
    return bool(checks) and all(c["status"] == "pass" for c in checks) and not any(f["severity"] == "fail" for f in findings)


def review(conn, project, turn, name, sent):
    state = _current(conn, project, turn, name, sent.get("review_key"), sent.get("agent"))
    if not state or ("stamp" in sent and sent["stamp"] != state[3]):
        # In the chat of one part the agent made another: that one is not looked at here, and nobody changed it.
        if (user := db.asked(conn, project)) and user["part"] and user["part"] != name:
            return {"note": ""}
        # A build that failed has its own message, and nobody changed anything.
        part = next((p for p in db.parts_of(conn, project) if p["name"] == name), None)
        run = part and db.latest_run(conn, part["id"], part["current_revision_id"])
        return {"note": "" if run and run["status"] == "error" else STALE}
    part, run, evidence, stamp = state
    if "stamp" not in sent:
        png = run["render"]
        if not png:
            with engine_run.store_released():
                png = raster.composite(run["glb"])
        return dict(stamp=stamp, evidence=evidence, png=base64.b64encode(png).decode("ascii"))

    verdict = sent.get("verdict")
    if not isinstance(verdict, str) or verdict not in NOTES:
        return {"note": NOTES["unclear"]}
    note = NOTES[verdict]
    missed = [c for c in evidence["checks"] if c["status"] == "fail"]
    if verdict == "match" and (missed or evidence["print_failures"]):
        verdict = "unclear"
        if not missed:
            note = "The shape looks right, but the print checks still report a problem."
    if missed:
        note = " ".join(filter(None, [note if verdict != "size" else "", next(requirements.notices(missed))["message"]]))
    correction = _correction(conn, part, run, evidence) if verdict == "size" and sent.get("repair") is True else None
    if correction:
        param, values, source = correction
        # A stop during the trial must leave no pending write. Only the still-live
        # runner can return the ticket, and any change invalidates it.
        ticket = hmac.new(_KEY, stamp.encode(), "sha256").hexdigest()
        if "ticket" not in sent:
            database = conn.execute("PRAGMA database_list").fetchone()["file"]
            plan = requirements.snapshot(conn, part, {})
            trial = engine_run._build_project(database, project, name, values, None, 12, part["current_revision_id"], measure=True)
            if trial["glb_bytes"] and _passes(requirements.evaluate(plan, trial["values"], trial["findings"]), trial["findings"]):
                return {"ticket": ticket}
            return {"note": note}
        if sent["ticket"] != ticket:
            return {"note": STALE}
        revision = db.add_revision(conn, part["id"], source, card_md=part["card_md"], note=f"Corrected {param} after review")
        run_id, result = engine_run.run_build(conn, part["id"], timeout=20)
        latest = conn.execute("SELECT * FROM parts WHERE id=?", (part["id"],)).fetchone()
        run = db.latest_run(conn, part["id"], revision) if latest else None
        if not run or latest["current_revision_id"] != revision or run["id"] != run_id:
            return {"note": STALE}
        checks = requirements.current(conn, latest, run, result["stats"])
        if not _passes(checks, result["findings"]):
            return {"note": f"I changed the {param}, but the new build didn’t pass verification. Check it before you make the part."}
        actual = next(c["actual"] for c in checks if c["id"] == missed[0]["id"])
        note = f"I corrected the {param}. The rebuilt part measures {actual:g} mm there and passed the checks."
        verdict = "corrected"
        part = latest

    # Keep the outcome on this exact run, never the next revision or a public share.
    with db.transaction(conn):
        saved = dict(key=requirements.review_key(run["id"], requirements.review_inputs(conn, part)), verdict=verdict)
        conn.execute("UPDATE build_runs SET stats=json_set(stats,'$._review',json(?)) WHERE id=?", (json.dumps(saved), run["id"]))
    db.changed("build", run["id"], project)
    return {"note": note}
