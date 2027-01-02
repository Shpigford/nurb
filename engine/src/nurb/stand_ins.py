"""What goes in the parts of a system, drawn for the pictures: the offer on the publish screen, and the one change with one Undo.

A holder without its tool tells nobody what it is for. The agent draws the tool with `show_with`, which is never printed, and sends all
parts at once. Each is built as it was and as it would be, and nothing is saved unless every one of them comes out the same to a
hundredth, also in its saved sizes. What can be empty, like a bin, the agent names, and nurb doesn't offer it again."""

import json
import pathlib
import time

import mcp_types as types

from . import arrange, consent, db, engine_run, family, from_parts, in_use, many_designs, materialize, publish_desk, requirements, system_desk, trials

KEPT = "empty.json"  # in the system's folder: the parts that are meant to be shown empty

TOOL = types.Tool.model_validate({
    "name": "draw_in_use", "title": "Draw what goes in several parts",
    "description": "Give several parts of a system what they are shown with, like the hammer in its holder, for the pictures only. All of it is one change with one Undo. Each part is built before and after, and what gets printed must stay the same in all of them, or nothing is saved. "
                   "Name in `stays_empty` what is good to see empty, like a bin or a shelf, and nurb doesn't ask about it again. read_guide(topic=\"systems\") says how to draw them.",
    "inputSchema": {"type": "object", "additionalProperties": False, "required": ["project_id"], "properties": {
        "project_id": {"type": "string", "description": "From list_projects or create_project."},
        "parts": {"type": "array", "minItems": 1, "maxItems": 60, "description": "Each part that gets something to show, with only that added.", "items": {"type": "object", "additionalProperties": False, "required": ["name"], "properties": {
            "name": {"type": "string"}, "source": {"type": "string", "description": "The part as a whole."}, "edits": {"type": "array", "items": from_parts._EDIT, "description": "Or changes to it, in order."}}}},
        "stays_empty": {"type": "array", "items": {"type": "string"}, "maxItems": 200, "description": "Names of parts that are meant to be shown empty."},
    }},
    "annotations": {"readOnlyHint": False, "destructiveHint": False, "idempotentHint": False, "openWorldHint": False},
})


def shows(glb, source):
    """Does a build show something with the part, other than the wall or the desk it is on?"""
    return b'"context' in in_use._head(glb) and bool(in_use.beside({"glb": glb, "source": source}, whole=False))


def empty(system, conn, project_id, parts):
    """The ids of those `system_desk.Part` that hold something and are shown without it."""
    meant = set(publish_desk._read(project_id, KEPT).get("parts", ()))
    out = []
    for one in parts:
        if one.run is None or one.why or not one.fits or one.row["id"] in meant:
            continue
        fits = json.loads(one.run["stats"] or "{}").get("fits") or []
        if arrange.is_lock(system, fits) or (system["base"] or {}).get("part") == one.row["name"] or any(not row["added"] for row in fits if (system["fits"].get(row["fit"]) or {}).get("follows")):
            continue  # a pin, what all of it stands on, and a bracket hold no tool
        if not shows(bytes(one.run["glb"]), one.row["source"]):
            out.append(one.row["id"])
    return out


def leave_empty(conn, project_id, ids):
    kept = publish_desk._read(project_id, KEPT).get("parts", [])
    publish_desk._write(project_id, KEPT, {"parts": [*kept, *(id for id in ids if id not in kept)]})
    db.changed("project", project_id, project_id)


def _wrong(was, made, source):
    """Why this can't be saved, or None."""
    if made["glb_bytes"] is None or was["glb_bytes"] is None:
        return f"it doesn't build: {(made['error'] or was['error'] or '').strip().splitlines()[-1][:300]}"
    had = {(one["rule"], one["message"]) for one in was["findings"]}
    if wrong := next((one for one in made["findings"] if one["severity"] == "fail" and (one["rule"], one["message"]) not in had), None):
        return wrong["message"]
    if was["stats"].get("fits") != made["stats"].get("fits"):
        return "it goes on in another way now. Add only what it is shown with"
    if not shows(made["glb_bytes"], source):
        return "nothing is shown with it. Return show_with(part, tool) as the last thing, with a name on the tool and no color"
    one, other = from_parts._solid(was["glb_bytes"]), from_parts._solid(made["glb_bytes"])
    if one is None or other is None:
        return None if all(was["stats"].get(key) == made["stats"].get(key) for key in ("volume", "bbox")) else "what gets printed comes out different"
    apart = from_parts.differs(one, other)
    return apart and f"what gets printed comes out different, by {apart[0]:g} mm at {tuple(apart[1])}"


def draw(conn, project_id, sent, deadline):
    """[{"part", "why"}] of those that can't be saved. Empty, and all of them are."""
    if engine_run.needs_approval(conn, project_id):
        raise engine_run.ask_first()
    rows, before = from_parts._parts(conn, project_id), family.version(conn, project_id)
    if strange := [name for name in sent if name not in rows]:
        raise from_parts.Refused(f"There is no part called {strange[0]} here.")
    sources = {name: from_parts._changed(rows[name]["source"], one, name) for name, one in sent.items()}
    good, left, owed = {}, [], []
    with materialize.trial_folder(project_id) as folder:
        now = materialize.materialize(conn, project_id, into=pathlib.Path(folder) / "before")
        root = materialize.materialize(conn, project_id, into=pathlib.Path(folder) / "after")
        for name, text in sources.items():
            (root / "parts" / f"{name}.py").write_text(text, encoding="utf-8", newline="\n")
        for name, text in sources.items():
            was = from_parts._stored(conn, rows[name]) or from_parts._built(now, rows[name], None, deadline)
            made = from_parts._built(root, rows[name], None, deadline)
            why = _wrong(was, made, text)
            if why is None and (size := from_parts._presets(now, root, rows[name], made, deadline, False, owed)) is not None:
                why = f"its saved size {size} comes out different"
            if why:
                left.append({"part": name, "why": why})
            good[name] = made
    if left:
        return left
    with db.transaction(conn):
        if family.version(conn, project_id) != before:
            raise trials.Refused(family.MOVED)
        was, revisions = {}, {}
        with consent.from_here(conn, project_id):
            for name, text in sources.items():
                key = rows[name]["id"]
                was[key] = rows[name]["current_revision_id"]
                revisions[key] = db.add_revision(conn, key, text, rows[name]["card_md"], note="Drew what goes in it")
        for name, made in good.items():
            row = engine_run._part_row(conn, rows[name]["id"])
            tracked = [label for label in db.labels_of(conn, row["id"]) if label["role"]]
            engine_run.record_build(conn, row, made, db.now(), None, tracked, requirements.snapshot(conn, row, {}), requirements.input_digest(conn, row))
        trials.unfinished(conn, owed, presets=True)
        # The line in the chat and its Undo are those of parts that became a system.
        db.add_message(conn, project_id, "assistant", None, {
            "type": from_parts.KIND, "shown": True, "scoped": True, "revisions": revisions, "was": was, "created": None, "new": [], "parts": list(revisions), "changed": [], "left": [],
        }, part=db.chat_for_undo(conn, project_id))
    db.changed("project", project_id, project_id)
    return []


def draw_in_use(conn, args, base_url, deadline=None):
    from . import mcp_server

    project = mcp_server._project(conn, args["project_id"])
    if (system := system_desk._of(conn, project["id"])) is None or many_designs.is_many(system):
        raise mcp_server.Refused("This project is no system. Give a single part what it is shown with by edit_part_source.")
    sent, bare = {one["name"]: one for one in args.get("parts") or ()}, args.get("stays_empty") or []
    ids = {row["name"]: row["id"] for row in db.parts_of(conn, project["id"]) if row["kind"] == "part"}
    if strange := [name for name in bare if name not in ids]:
        raise mcp_server.Refused(f"There is no part called {strange[0]} here.")
    if not sent and not bare:
        raise mcp_server.Refused("Send `parts` with what each is shown with, or `stays_empty`.")
    if sent:
        try:
            left = draw(conn, project["id"], sent, deadline or time.monotonic() + mcp_server.TOOL_TIMEOUT_SECONDS - mcp_server.TOOL_SAFETY_SECONDS)
        except (from_parts.Refused, trials.Refused) as why:
            raise mcp_server.Refused(f"Nothing was saved. {why}") from None
        if left:
            return mcp_server._ok({"saved": False, "not_yet": left, "note": "Nothing was saved, so that all of it stays one change. Correct these and send all parts again."})
    leave_empty(conn, project["id"], [ids[name] for name in bare])
    return mcp_server._ok({"saved": True, "parts": list(sent), "stays_empty": bare, "note": "The page shows this as one line with Undo. Say in one sentence what you drew, and which parts you left empty."})


HANDLERS = {"draw_in_use": draw_in_use}
