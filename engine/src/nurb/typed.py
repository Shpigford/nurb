"""A size somebody typed on the page, saved at once.

The page says which size, what it was and what it is now. It never says which revision it saw: a size is put into
whatever the part is by then, so a change an agent makes at the same moment stays, and so does the size. Only when that
same size is no longer what the person saw is nothing written, and the answer says so. Undo is the same thing the other
way round, never an older revision brought back.
"""

import json
import math
import threading

from . import db, edit, engine_run, spec, trials, variants

# How often a save starts over because the part moved on under it, before it says so.
TRIES = 6
MOST_BUILDS = 6
_saving = {}


def _name(name):
    return name.replace("_", " ")


def _said(value):
    return edit._said(value)


def _held(conn, part, variant, params):
    """{setting: value} as the part stands now, in the saved set of sizes named or in its own defaults."""
    row = conn.execute("SELECT source, card_md FROM part_revisions WHERE id=?", (part["current_revision_id"],)).fetchone()
    sizes = edit._sizes(row["source"])
    if variant is None:
        return row, sizes
    found = variants.find(row["card_md"], variant, params)
    return row, None if found is None else variants.snapshot(params, found["values"])


def _made_here(conn, part, change):
    """The saved change this one takes back, when it is in the chat as it was made."""
    rows = conn.execute(
        "SELECT payload FROM messages WHERE project_id=? AND part=? AND role='event' AND json_extract(payload, '$.change') IS NOT NULL"
        " ORDER BY sequence_number DESC LIMIT 200", (part["project_id"], part["name"]))
    for row in rows:
        payload = json.loads(row["payload"])
        made = payload["change"]
        if made["variant"] == change["variant"] and made["name"] == change["name"] and made["from"] == change["to"] and made["to"] == change["from"]:
            return payload
    return None


def _newest_plan(conn, part):
    row = conn.execute("SELECT id FROM pinned_specs WHERE project_id=? AND json_extract(spec, '$.part_name')=?"
                       " ORDER BY created_at DESC, rowid DESC LIMIT 1", (part["project_id"], part["name"])).fetchone()
    return row and row["id"]


def save(conn, part_of, *args, **kwargs):
    # A second save of the same part waits for the first, or each would call the other's check off.
    with engine_run._taken(_saving.setdefault(part_of()["id"], threading.Lock())):
        return _save(conn, part_of, *args, **kwargs)


def _save(conn, part_of, name, value, was, *, variant=None, trying=None, undo=False):
    """Save one size. `part_of` reads the part's row and `trying` types what else is on the page and not saved.

    Returns {"revision_id", "change"} or {"refused", "why"}: "check" is a size that breaks something, "moved" one that
    is no longer what the person saw, "tied" one the part works out from something else, and "slow" no answer in time.
    """
    for _ in range(TRIES):
        part = part_of()
        params = db.params_of(conn, part["id"])
        row, held = _held(conn, part, variant, params)
        if held is None:
            return {"refused": f"{variant} is not on this part any more.", "why": "moved"}
        if name not in held:
            return {"refused": f"This part has no size called {_name(name)} any more.", "why": "moved"}
        now = held[name]
        source = row["source"]
        if variant is None:
            source, _, skipped = edit.apply_to_source(source, {name: value})
            if skipped:
                return {"refused": f"{_name(name).capitalize()} {skipped[0][1]}", "why": "tied"}
        if now != was and now != value:
            return {"refused": f"{_name(name).capitalize()} is {_said(now)} now, so nothing was changed.", "why": "moved", "now": now}
        if now == value:
            return {"revision_id": part["current_revision_id"], "change": None}
        change = {"name": name, "from": now, "to": value, "variant": variant}
        # One number of a pair is said with the other: 3 × 2 to 4 × 2.
        beside = held.get({"x": f"{name[:-1]}y", "y": f"{name[:-1]}x"}.get(name[-1])) if name[-2:] in ("_x", "_y") else None
        if type(beside) is int and type(now) is int:
            change["beside"] = beside
        made = _made_here(conn, part, change) if undo else None
        # What was there before was fine to have, whatever its checks said.
        there = made and conn.execute("SELECT 1 FROM part_revisions WHERE part_id=? AND source=?" + (" AND id=?" if variant else ""),
                                      (part["id"], source, *([made.get("revision")] if variant else []))).fetchone()
        try:
            if variant is None:
                trial = trials.check(conn, part, {name: value}, source=source, known=True, anyway=bool(there))
            else:
                trials.check(conn, part, held | {name: value}, variant=variant, known=True, anyway=bool(there), standing=held)
        except trials.Overtaken:
            continue
        except trials.TimedOut:
            return {"refused": "Checking this size took too long.", "why": "slow"}
        except trials.Refused as exc:
            return {"refused": exc.message or str(exc), "why": "check"}
        now_row, now_held = _held(conn, part_of(), variant, params)
        if tuple(now_row) != tuple(row) or now_held != held:
            continue
        # A layout is a drawing in letters, which says nothing as a before and after.
        drawn = any(p["name"] == name and p["kind"] == "layout" for p in params)
        did = f"{_name(name).capitalize()} " + ("changed" if drawn else f"{_said(now)} to {_said(value)}")
        # The size, the plan that follows it and the line that can undo it land together, whatever happens next.
        with db.transaction(conn):
            plan = plans = None
            if variant is None:
                before = _newest_plan(conn, part)
                mine = made and made.get("plans")
                if mine and mine[1] == before:
                    # The plan followed that size, and nothing has touched it since.
                    plan = json.loads(conn.execute("SELECT spec FROM pinned_specs WHERE id=?", (mine[0],)).fetchone()["spec"])
                    spec.pin(conn, part["project_id"], plan)
                else:
                    plan = spec.follow(conn, part["project_id"], part["name"], {name: value}, trial.get("requirements", []))
                plans = [before, _newest_plan(conn, part)] if plan else None
                revision_id = db.add_revision(conn, part["id"], source, card_md=row["card_md"], note=f"Applied {_name(name)} by hand")
            else:
                revision_id = db.edit_card(conn, part["id"], lambda card: variants.save(card, variant, held | {name: value}),
                                           note=f"Applied {_name(name)} in {variant} by hand")
            payload = {"tool": "apply_params", "part_name": part["name"], "change": change | ({"undo": True} if undo else {}), "revision": revision_id, **({"plans": plans} if plans else {})}
            message_id = db.add_message(conn, part["project_id"], "event",
                                        f"{'Undone' if undo else 'Saved'} by hand{f' in {variant}' if variant else ''}: {did}.", payload, part=part["name"])
            if plan:
                # The last plan card in the conversation reads as the current plan.
                db.add_message(conn, part["project_id"], "assistant", None,
                               {"tool": "apply_params", "summary": f"updated the plan for {part['name']}", "type": "spec_pinned", "spec": plan}, part=part["name"])
        overrides = held | {name: value} if variant else trying(part_of()) if trying else None
        run_id, _ = engine_run.run_build(conn, part["id"], overrides=overrides or None)
        run = conn.execute("SELECT status, findings FROM build_runs WHERE id=?", (run_id,)).fetchone()
        with db.transaction(conn):
            conn.execute("UPDATE messages SET payload=json_set(payload, '$.run_id', ?, '$.summary', ?) WHERE id=?",
                         (run_id, f"{part['name']} built: {run['status']}, {len(json.loads(run['findings']))} findings", message_id))
        db.changed("message", message_id, part["project_id"])
        return {"revision_id": revision_id, "change": change}
    return {"refused": "The part kept changing, so this size was not saved.", "why": "slow"}


def nearest(conn, part, name, value, was, *, grid=None, variant=None):
    """The size closest to `value`, on the way there from `was`, that was built and passed. None when none did in time."""
    params = db.params_of(conn, part["id"])
    row, held = _held(conn, part, variant, params)
    if held is None or type(was) not in (int, float) or type(value) not in (int, float) or held.get(name) != was or value == was:
        return None
    whole = next((p["kind"] == "int" for p in params if p["name"] == name), False)
    far = abs(value - was)
    step = 1 if whole else grid or (1.0 if far >= 10 else 0.1 if far >= 1 else 0.01)
    while far / step > 2 ** MOST_BUILDS:
        step *= 2
    low, high = sorted((was, value))
    first = math.floor(low / step) + 1
    points = [round(n * step, 6) for n in range(first, math.ceil(high / step)) if low < n * step < high]
    if value < was:
        points.reverse()  # from what works to what does not
    best, bottom, top, off = None, 0, len(points) - 1, 0
    while bottom <= top:
        middle = (bottom + top) // 2
        point = int(points[middle]) if whole else points[middle]
        try:
            if variant is None:
                source, _, _ = edit.apply_to_source(row["source"], {name: point})
                trials.check(conn, part, {name: point}, source=source, known=True, advise=False)
            else:
                trials.check(conn, part, held | {name: point}, variant=variant, known=True, advise=False, standing=held)
        except trials.Overtaken:
            # Another build called it off, like the preview of this same size. That is no answer about the point.
            now = conn.execute("SELECT current_revision_id FROM parts WHERE id=?", (part["id"],)).fetchone()
            off += 1
            if off > TRIES or now is None or now["current_revision_id"] != part["current_revision_id"]:
                return None
        except trials.TimedOut:
            return None
        except trials.Refused:
            top = middle - 1
        else:
            best, bottom = point, middle + 1
    return best


def keep(conn, part, source):
    """Why an agent's source can't replace this part's, or None: it puts back a size the person changed while the agent
    worked. Said once for each change, because after that the agent knows."""
    said = conn.execute("SELECT COALESCE(MAX(sequence_number), 0) FROM messages WHERE project_id=? AND role='user'", (part["project_id"],)).fetchone()[0]
    rows = conn.execute(
        "SELECT id, payload FROM messages WHERE project_id=? AND part=? AND role='event' AND sequence_number>?"
        " AND json_extract(payload, '$.change') IS NOT NULL AND json_extract(payload, '$.told') IS NULL ORDER BY sequence_number",
        (part["project_id"], part["name"], said)).fetchall()
    if not rows:
        return None
    now, new = edit._sizes(part["source"] or ""), edit._sizes(source)
    first, lost = {}, []
    for row in rows:
        change = json.loads(row["payload"])["change"]
        if change["variant"] is None:
            first.setdefault(change["name"], change["from"])
    for name, was in first.items():
        if now.get(name) != was and new.get(name) == was:
            lost.append(f"{name} from {_said(was)} to {_said(now[name])}")
    if not lost:
        return None
    with db.transaction(conn):
        for row in rows:
            conn.execute("UPDATE messages SET payload=json_set(payload, '$.told', 1) WHERE id=?", (row["id"],))
    return (f"Not saved. While you were working the person changed {' and '.join(lost)}, and your source puts "
            f"{'them' if len(lost) > 1 else 'it'} back. Read the part again and keep what they set.")
