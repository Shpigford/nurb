"""The parts that follow a changed measurement: all of them are built again and checked, as after a change of a shared file.

The value is saved at once and the parts are built one after another by the background builder, the open one first. It steps aside
for whatever somebody asks for, so a design with a hundred parts takes a while and never the computer. One line in the chat says how
far it is, and Undo puts the measurement back. What was built with the old value is taken back as it is, without a build."""

import json

from . import db, engine_run

KIND = "followed"
FAILED = """(b.status = 'error' OR EXISTS (SELECT 1 FROM json_each(b.findings) f WHERE json_extract(f.value, '$.severity') = 'fail'))"""


def changed(conn, project_id, name, before, chat=None):
    """Queue every part that reads this measurement and say so in the chat. `before` is its row as it was, or None for a first value:
    there is nothing to go back to then, so no line. `chat` is the one of the card that was answered, else it's the one that asked last."""
    from . import mcp_server, refit, system_tools

    now = row_of(conn, project_id, name)
    rows = list(db.parts_of(conn, project_id))
    reads = mcp_server._measurement_uses(rows, db.project_files_of(conn, project_id))
    ids = [row["id"] for row in rows if row["kind"] == "part" and not row["archived"] and now["name"] in reads.get(row["id"], ())]
    if not ids:
        return
    built = {row["part"] for row in _runs(conn, ids)}
    if built and before:
        old = [row["part"] for row in _runs(conn, ids) if row["failed"]]
        payload = {"type": KIND, "name": now["name"], "was": {key: before[key] for key in ("value", "unit", "how", "provisional", "fit_family", "fit_axis", "fit_origin")},
                   "value": now["value"], "unit": now["unit"], "since": now["value_changed_at"], "parts": [one for one in ids if one in built], "failed": old}
        system = system_tools.of(conn, project_id)
        if system and now["name"] in system["measured"]:
            payload["before"] = refit.before(conn, project_id)
        chat = chat or db.active_chat(conn, project_id)
        db.add_message(conn, project_id, "assistant", None, {"scoped": True, **payload}, part=chat["part"] if chat else None)
    engine_run.want_rebuild(ids, project_id)


def told(conn, row, payload):
    """The line as it stands now, for the page, and whether prints somebody has are to be looked at."""
    from . import refit, systems

    said = _told(conn, row, payload)
    last = refit._last(conn, row["project_id"]) if systems.OPEN and payload.get("before") else None
    return said | ({"prints": True} if last is not None and last["id"] == row["id"] else {})


def _told(conn, row, payload):
    from . import family, project_files

    if "changes" in payload:  # `refit.change`: measurements and the shared file as one
        return {"type": KIND, "id": row["id"], "project_id": row["project_id"], "changes": payload["changes"], "count": payload["checked_parts"], "done": payload["checked_parts"],
                "seconds": 0, "problems": [], "undone": bool(payload.get("undone")), "undo": not payload.get("undone") and _stands(conn, row["project_id"], payload)}
    if "shared_revisions" in payload:  # `family.save` built and checked all of them before it saved
        last = family.last_change(conn, row["project_id"])
        return {"type": KIND, "id": row["id"], "project_id": row["project_id"], "count": payload["checked_parts"], "done": payload["checked_parts"],
                "seconds": 0, "problems": [], "undone": False, "undo": bool(last) and last["id"] == row["id"]}

    after = {one["part"]: one for one in _runs(conn, payload["parts"], payload["since"])}
    there = {one["id"]: one for one in conn.execute("SELECT id, name, title FROM parts WHERE archived = 0 AND id IN (SELECT value FROM json_each(?))", (json.dumps(payload["parts"]),))}
    now = row_of(conn, row["project_id"], payload["name"])
    standing = bool(now) and now["value_changed_at"] == payload["since"]
    waiting = [one for one in there if one not in after] if standing else []
    return {
        "type": KIND, "id": row["id"], "project_id": row["project_id"], "name": payload["name"],
        "from": payload["was"]["value"], "to": payload["value"], "unit": payload["unit"],
        "count": len(there) if standing else len(after), "done": len(there) - len(waiting) if standing else len(after),
        "seconds": round(sum(one["ms"] or 0 for one in _runs(conn, waiting)) / 1000),
        "problems": [project_files.titled(there[one]) for one in there if one in after and after[one]["failed"] and one not in payload["failed"]],
        "undone": bool(payload.get("undone")), "undo": standing and not payload.get("undone"),
    }


def undo(conn, project_id, message_id):
    """Put the measurement back, and with it every part. Refused once it changed again."""
    row = conn.execute("SELECT payload FROM messages WHERE id = ? AND project_id = ?", (message_id, project_id)).fetchone()
    said = json.loads(row["payload"] or "{}") if row else {}
    if said.get("type") == "system_made":
        from . import from_parts

        return from_parts.undo(conn, project_id, message_id, said)
    if said.get("shared_revisions"):
        from . import family

        family.settings(conn, project_id, {"undo": message_id})
        return
    if said.get("type") != KIND:
        raise LookupError("That change is no longer here.")
    if "changes" in said:
        return _undo_change(conn, project_id, message_id, said)
    now, was = row_of(conn, project_id, said["name"]), said["was"]
    if now is None or now["value_changed_at"] != said["since"] or said.get("undone"):
        raise ValueError("The measurement changed again since, so nurb can't take this one back.")
    with db.transaction(conn):
        db.set_measurement(conn, project_id, said["name"], was["value"], was["how"], was["unit"], bool(was["provisional"]), fit_family=was["fit_family"], fit_axis=was["fit_axis"])
        conn.execute("UPDATE measurements SET fit_origin = ? WHERE project_id = ? AND name = ?", (was["fit_origin"], project_id, said["name"]))
        conn.execute("UPDATE messages SET payload = json_set(payload, '$.undone', 1) WHERE id = ?", (message_id,))
    engine_run.want_rebuild(said["parts"], project_id)


def _stands(conn, project_id, said):
    """Whether nothing of a change was changed again since."""
    files = {row["id"]: row["current_revision_id"] for row in db.parts_of(conn, project_id) if row["kind"] == "module" and row["name"] in said["revisions"]}
    return sorted(files.values()) == sorted(said["revisions"].values()) and all((now := row_of(conn, project_id, name)) is not None and now["value_changed_at"] == at for name, at in said["since"].items())


def _undo_change(conn, project_id, message_id, said):
    """Measurements, shared file and builds go back together, checked like any other change."""
    from . import family

    if said.get("undone") or not _stands(conn, project_id, said):
        raise ValueError("The fit changed again since, so nurb can't take this one back.")
    files = {row["name"]: row["id"] for row in db.parts_of(conn, project_id) if row["kind"] == "module"}
    sources = {name: db.get_revision(conn, files[name], db.get_revision(conn, files[name], revision)["parent_id"])["source"] for name, revision in said["revisions"].items()}
    family.save(conn, project_id, sources, "Undid the change of the fit.", None, undo=True, sizes=said["was"], silent=True)
    with db.transaction(conn):
        conn.execute("UPDATE messages SET payload = json_set(payload, '$.undone', 1) WHERE id = ?", (message_id,))
    db.changed("project", project_id, project_id)


def row_of(conn, project_id, name):
    return conn.execute("SELECT * FROM measurements WHERE project_id = ? AND name = ?", (project_id, name)).fetchone()


def _runs(conn, ids, since=None):
    """The newest build of each part, or the first one since then: what came of it later is another story."""
    return conn.execute(
        f"SELECT x.part, {FAILED} AS failed, json_extract(b.stats, '$.ms') AS ms FROM"
        f" (SELECT r.part_id AS part, b.id AS id, {'MIN' if since else 'MAX'}(b.started_at) FROM build_runs b JOIN part_revisions r ON r.id = b.revision_id"
        f" WHERE r.part_id IN (SELECT value FROM json_each(?)) {'AND b.started_at >= ?' if since else ''} AND b.finished_at IS NOT NULL GROUP BY r.part_id) x"
        " JOIN build_runs b ON b.id = x.id",
        (json.dumps(ids), *([since] if since else [])),
    ).fetchall()
