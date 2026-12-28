"""A size somebody typed on the page, saved at once.

The page says which size, what it was and what it is now. It never says which revision it saw: a size is put into
whatever the part is by then, so a change an agent makes at the same moment stays, and so does the size. Only when that
same size is no longer what the person saw is nothing written, and the answer says so. Undo is the same thing the other
way round, never an older revision brought back.
"""

import json
import math
import threading
import time

from . import checks, consent, db, edit, engine_run, family, materialize, shared, spec, trials, variants

# How often a save starts over because the part moved on under it, before it says so.
TRIES = 6
MOST_BUILDS = 6
# How long somebody waits for the nearest size that works, before the reason alone has to do.
NEAREST_SECONDS = 5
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


def sources(rows):
    """(the project's shared files, its parts that are in use) as {name: source}."""
    return (shared.Modules({r["name"]: r["source"] for r in rows if r["kind"] == "module"}),
            {r["name"]: r["source"] or "" for r in rows if r["kind"] == "part" and not r["archived"]})


def _shared(conn, part, name):
    """The shared setting a size of this part is, as {"file", "name", "plain", "parts"}, or None. `name` is the size's
    own, or "file.NAME" for one no size of the part stands for."""
    modules, parts = sources(db.parts_of(conn, part["project_id"]))
    file, dot, setting = name.partition(".")
    if dot:
        link = {"file": file, "name": setting, "plain": True} if file in modules else None
    else:
        link = shared.linked(parts.get(part["name"], ""), modules).get(name)
    return link and {**link, "parts": shared.changed_by(parts, modules, link["file"], link["name"])}


def shared_sizes(conn, part, project=None):
    """({size: its shared setting}, the shared settings that change this part and none of its sizes stands for).
    `project` is what `sources` said, from a caller that asks for many parts."""
    modules, parts = project or sources(db.parts_of(conn, part["project_id"]))
    if not modules.items or part["name"] not in parts:
        return {}, []
    links = {size: {**link, "parts": shared.changed_by(parts, modules, link["file"], link["name"])}
             for size, link in shared.linked(parts[part["name"]], modules).items()}
    direct = {(link["file"], link["name"]) for link in links.values() if link["plain"]}
    loose = []
    for file, text in modules.items:
        for setting in shared.panel_settings(text):
            using = shared.changed_by(parts, modules, file, setting["name"])
            if (file, setting["name"]) not in direct and part["name"] in using:
                loose.append({"name": f"{file}.{setting['name']}", "kind": setting["kind"], "default": setting["value"], "description": setting["note"],
                              "shared": {"file": file, "name": setting["name"], "plain": True, "parts": using}})
    return links, loose


def why_tied(conn, part, name):
    """Why a size can't be written into this part's own design, for whoever is looking at it. None when it can."""
    said = _name(name).capitalize()
    link = _shared(conn, part, name)
    if link and link["plain"]:
        count = len(link["parts"])
        return f"{said} is shared by {count} parts. Type it over the print button to change it in all of them." if count > 1 else (
            f"{said} comes from a file this project shares. Type it over the print button to change it.")
    if link:
        shared_name = _name(link["name"].lower())
        return f"{said} follows the shared {shared_name}, which is {_said(_setting(conn, part, link)[1])}. Change that one instead."
    return f"{said} is worked out from other sizes in this design. Ask for it in the chat."


def _setting(conn, part, link):
    """(the shared file's source, what the setting is now or None)"""
    row = next((r for r in db.parts_of(conn, part["project_id"]) if r["kind"] == "module" and r["name"] == link["file"]), None)
    source = row["source"] if row else ""
    return source, next((s["value"] for s in shared.settings(source) if s["name"] == link["name"]), None)


def _save_shared(conn, part, link, name, value, was, trying, undo, attempt=None):
    """Save a size several parts share: every one of them is checked first, and all change or none does. None when the
    project moved on meanwhile."""
    said = _name(link["name"].lower())
    source, now = _setting(conn, part, link)
    if now is None:
        return {"refused": f"There is no shared {said} any more.", "why": "moved"}
    if now != was and now != value:
        return {"refused": f"{said.capitalize()} is {_said(now)} now, so nothing was changed.", "why": "moved", "now": now}
    if now == value:
        return {"revision_id": part["current_revision_id"], "change": None}
    try:
        new = shared.set_setting(source, link["name"], value)
    except ValueError:
        return {"refused": f"{said.capitalize()} has to be a whole number.", "why": "tied"}
    edits = [dict(file=link["file"], name=link["name"], before=now, value=value)]
    try:
        family.save(conn, part["project_id"], {link["file"]: new}, f"{'Put' if undo else 'Set'} {said} {'back ' if undo else ''}to {_said(value)}.",
                    None, edits=edits, typed=True, attempt=attempt)
    except (trials.Stopped, engine_run.Unwanted):
        return {"refused": "Stopped.", "why": "stopped"}
    except family.Blocked as exc:
        here = exc.part["id"] == part["id"]
        return {"refused": exc.message if here else f"{family._title(exc.part)}: {exc.message[:1].upper()}{exc.message[1:]}", "why": "check"}
    except trials.Refused as exc:
        if str(exc) == family.MOVED:
            return None
        return {"refused": str(exc), "why": "check"}
    change = {"name": name, "from": now, "to": value, "variant": None, "shared": {k: link[k] for k in ("file", "name", "parts")}}
    count = len(link["parts"])
    where = f" in {count} parts" if count > 1 else ""
    if overrides := trying(part) if trying else None:
        engine_run.run_build(conn, part["id"], overrides=overrides)
    run = db.latest_run(conn, part["id"], summary=True)
    db.add_message(conn, part["project_id"], "event", f"{'Undone' if undo else 'Saved'} by hand: {said.capitalize()} {_said(now)} to {_said(value)}{where}.",
                   {"tool": "apply_params", "part_name": part["name"], "change": change | ({"undo": True} if undo else {}),
                    "revision": part["current_revision_id"], **({"run_id": run["id"]} if run else {})}, part=part["name"])
    return {"revision_id": part["current_revision_id"], "change": change}


def saving(part_id):
    """Whether a size of this part is being saved now. Its check goes on whatever the page shows meanwhile."""
    lock = _saving.get(part_id)
    return lock is not None and lock.locked()


def save(conn, part_of, *args, typed=(), **kwargs):
    # A second save of the same part waits for the first, or each would call the other's check off.
    with engine_run._taken(_saving.setdefault(part_of()["id"], threading.Lock())):
        answer = _save(conn, part_of, *args, **kwargs)
        # What else was typed and is not saved came along with this build, and is no more saved than before.
        if answer.get("change") and typed:
            tried(conn, db.latest_run(conn, part_of()["id"], summary=True)["id"], typed)
        return answer


def _save(conn, part_of, name, value, was, *, variant=None, trying=None, undo=False, attempt=None):
    """Save one size. `part_of` reads the part's row and `trying` types what else is on the page and not saved.

    Returns {"revision_id", "change"} or {"refused", "why"}: "check" is a size that breaks something, "moved" one that
    is no longer what the person saw, "tied" one the part works out from something else, "slow" no answer in time, and
    "stopped" that somebody stopped `attempt`.

    A size is built once: the build that is checked is on the page as soon as it has a shape, and it is the one stored.
    """
    for _ in range(TRIES):
        part = part_of()
        link = _shared(conn, part, name) if variant is None else None
        if link and link["plain"]:
            if answer := _save_shared(conn, part, link, name, value, was, trying, undo, attempt):
                return answer
            continue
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
            if link:
                return {"refused": why_tied(conn, part, name), "why": "tied", "follows": f"{link['file']}.{link['name']}"}
            if skipped:
                return {"refused": why_tied(conn, part, name), "why": "tied"}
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
        # What else is on the page and not saved is not in the build that is checked, so that needs one of its own.
        others = trying(part) if trying and variant is None else None
        shown = held | {name: value} if variant else {name: value}
        run_id, on_shape = (None, None) if others else engine_run.announcing(conn, part, shown)
        # Everything the build reads that a save of another size, an agent or Settings can change meanwhile.
        inputs = lambda: (materialize.digest(conn, part["project_id"]), checks.settings_digest())  # noqa: E731
        before_it, built, kept = inputs(), [], False
        checking = dict(known=True, anyway=bool(there), seconds=engine_run.BUILD_TIMEOUT_SECONDS, made=built, attempt=attempt, on_shape=on_shape)
        try:
            if variant is None:
                trial = trials.check(conn, part, {name: value}, source=source, **checking)
            else:
                trials.check(conn, part, shown, variant=variant, standing=held, **checking)
            now_row, now_held = _held(conn, part_of(), variant, params)
            if tuple(now_row) != tuple(row) or now_held != held:
                continue
            kept = bool(run_id) and inputs() == before_it
        except trials.Overtaken:
            continue
        except trials.TimedOut:
            return {"refused": "Checking this size took too long.", "why": "slow"}
        except (trials.Stopped, engine_run.Unwanted):
            return {"refused": "Stopped.", "why": "stopped"}
        except trials.Refused as exc:
            if run_id and built and built[0]:
                # It stays on the page for as long as somebody looks at it, with what is wrong with it.
                for param in built[0]["params"]:
                    param["default"] = now if param["name"] == name and variant is None else param["default"]
                engine_run.store_checked(conn, part["id"], built[0], shown, run_id, again=False)
                engine_run.SHAPES.pop(run_id, None)
                tried(conn, run_id, [name])
            return {"refused": exc.message or str(exc), "why": "check"}
        finally:
            if run_id and not kept:
                engine_run.drop_shape(run_id, part["project_id"])
        # A layout is a drawing in letters, which says nothing as a before and after.
        drawn = any(p["name"] == name and p["kind"] == "layout" for p in params)
        did = f"{_name(name).capitalize()} " + ("changed" if drawn else f"{_said(now)} to {_said(value)}")
        # The size, the plan that follows it and the line that can undo it land together, whatever happens next.
        try:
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
                    with consent.from_here(conn, part["project_id"]):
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
                if kept:
                    engine_run.store_checked(conn, part["id"], built[0], shown if variant else None, run_id)
        except BaseException:
            if run_id:
                engine_run.drop_shape(run_id, part["project_id"])  # nothing was saved, so the page goes back
            raise
        if kept:
            engine_run.SHAPES.pop(run_id, None)  # the same shape is in the store now, under the same id
        else:
            overrides = shown if variant else trying(part_of()) if trying else None
            run_id, _ = engine_run.run_build(conn, part["id"], overrides=overrides or None)
        run = conn.execute("SELECT status, findings FROM build_runs WHERE id=?", (run_id,)).fetchone()
        with db.transaction(conn):
            conn.execute("UPDATE messages SET payload=json_set(payload, '$.run_id', ?, '$.summary', ?) WHERE id=?",
                         (run_id, f"{part['name']} built: {run['status']}, {len(json.loads(run['findings']))} findings", message_id))
        db.changed("message", message_id, part["project_id"])
        return {"revision_id": revision_id, "change": change}
    return {"refused": "The part kept changing, so this size was not saved.", "why": "slow"}


def tried(conn, run_id, names):
    """Remember which sizes of a build were typed or picked and may never be saved: only somebody looking at the part
    right now has any use for them."""
    if names:
        with db.transaction(conn):
            conn.execute("UPDATE build_runs SET stats=json_set(stats, '$._typed', json(?)) WHERE id=?", (json.dumps(sorted(set(names))), run_id))


def _standing(conn, part, run, but=()):
    """What a build was made at: {size: the saved value it stands on}, from the saved set of sizes it is on but for the
    sizes in `but`, or from the part's own."""
    params = variants.settable(json.loads(run["params"]) or db.params_of(conn, part["id"]))
    own = {p["name"]: p["default"] for p in params}
    now = own | {k: v for k, v in json.loads(run["overrides"]).items() if k in own}
    card = conn.execute("SELECT card_md FROM part_revisions WHERE id=?", (part["current_revision_id"],)).fetchone()["card_md"]
    for found in variants.of(card, params):
        base = own | {k: v for k, v in found["values"].items() if k in own}
        if base != own and all(now[k] == v for k, v in base.items() if k not in but):
            return now, base
    return now, own


def not_saved(conn, part, run):
    """The sizes of a build that were typed or picked and that the part does not have."""
    names = json.loads(run["stats"]).get("_typed") if run is not None and '"_typed"' in run["stats"] else None
    if not names:
        return []
    now, base = _standing(conn, part, run, names)
    return [name for name in names if name in base and now[name] != base[name]]


def only_tried(conn, part, run):
    """Every size of a build that is saved nowhere, whichever way it got there."""
    if run is None or run["overrides"] == "{}":
        return []
    now, base = _standing(conn, part, run)
    return [name for name in base if now[name] != base[name]]


# Parts whose saved sizes are still to be brought back, with the build that has to be the newest one still.
_owed = {}


def let_go(conn, part_of, only=None):
    """Back to what is saved, once nobody looks at the part any more. Only sizes that were typed or picked go; one left
    unsaved by an older nurb was left there on purpose, and the page says so. True when there was one.

    What was built at those sizes before is taken back as it is. Where it has to be built nobody waits for it: it steps
    aside, and the background builder brings it back later (`owed`), unless the part has a newer build than `only` by then."""
    with engine_run._taken(_saving.setdefault(part_of()["id"], threading.Lock())):
        part = part_of()
        run = db.latest_run(conn, part["id"], summary=True)
        names = not_saved(conn, part, run)
        if not names or only not in (None, run["id"]):
            return False
        now, base = _standing(conn, part, run, names)
        own = {p["name"]: p["default"] for p in json.loads(run["params"]) or db.params_of(conn, part["id"])}
        settled = {k: base[k] if k in names else v for k, v in now.items()}
        overrides = {k: v for k, v in settled.items() if base != own or v != own[k]} or None
    # Not under that lock, or a size typed on this part meanwhile would wait for all of it.
    try:
        with engine_run.own_work():
            engine_run.run_build(conn, part["id"], overrides=overrides, attempt=db.new_id())
    except engine_run.Unwanted:
        _owed[part["id"]] = run["id"]
        db.changed("part", part["id"], part["project_id"])  # which wakes the background builder
        return False
    return True


def owed():
    """The next part whose saved sizes are to be brought back, as (part id, the build it is about), or None."""
    return _owed.popitem() if _owed else None


def left_over(conn):
    """The parts an app that closed left at a size nobody saved."""
    return [row["id"] for row in conn.execute(
        "SELECT p.id FROM parts p WHERE p.archived=0 AND p.kind='part' AND (SELECT instr(b.stats, '\"_typed\"') FROM build_runs b"
        " JOIN part_revisions r ON r.id=b.revision_id WHERE r.part_id=p.id ORDER BY b.started_at DESC LIMIT 1)")]


def nearest(conn, part, name, value, was, *, grid=None, variant=None):
    """The size closest to `value`, on the way there from `was`, that was built and passed. None when none did in time."""
    params = db.params_of(conn, part["id"])
    row, held = _held(conn, part, variant, params)
    link = _shared(conn, part, name) if variant is None else None
    link = link if link and link["plain"] else None
    if link:
        text, now = _setting(conn, part, link)
        held = {name: now}
    until = time.monotonic() + NEAREST_SECONDS
    if held is None or type(was) not in (int, float) or type(value) not in (int, float) or held.get(name) != was or value == was:
        return None
    whole = isinstance(was, int) if link else next((p["kind"] == "int" for p in params if p["name"] == name), False)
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
            if link:
                files = {("module", link["file"]): shared.set_setting(text, link["name"], point)}
                rows = {r["id"]: r for r in db.parts_of(conn, part["project_id"])}
                key = next(r["id"] for r in rows.values() if r["kind"] == "module" and r["name"] == link["file"])
                from .mcp_server import importers

                _, _, late = family.check(conn, part["project_id"], files, importers(conn, part["project_id"], key), until, True)
                if late:
                    return best
            elif variant is None:
                source, _, _ = edit.apply_to_source(row["source"], {name: point})
                trials.check(conn, part, {name: point}, source=source, known=True, advise=False, deadline=until)
            else:
                trials.check(conn, part, held | {name: point}, variant=variant, known=True, advise=False, standing=held, deadline=until)
        except trials.Overtaken:
            # Another build called it off, like the preview of this same size. That is no answer about the point.
            now = conn.execute("SELECT current_revision_id FROM parts WHERE id=?", (part["id"],)).fetchone()
            off += 1
            if off > TRIES or now is None or now["current_revision_id"] != part["current_revision_id"]:
                return None
        except trials.TimedOut:
            # What was built by now is the closest there is to offer.
            return best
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
        if change["variant"] is None and not change.get("shared"):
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


def keep_shared(conn, project, file, before, source):
    """The same for a shared file: why an agent's version can't replace it, or None."""
    rows = conn.execute(
        "SELECT id, payload FROM messages WHERE project_id=?1 AND role='event' AND json_extract(payload, '$.change.shared.file')=?2"
        " AND json_extract(payload, '$.told') IS NULL AND sequence_number > (SELECT COALESCE(MAX(sequence_number), 0) FROM messages"
        " WHERE project_id=?1 AND role='user') ORDER BY sequence_number", (project, file)).fetchall()
    now, new = ({s["name"]: s["value"] for s in shared.settings(text)} for text in (before, source))
    first = {}
    for row in rows:
        change = json.loads(row["payload"])["change"]
        first.setdefault(change["shared"]["name"], change["from"])
    lost = [f"{name} from {_said(was)} to {_said(now[name])}" for name, was in first.items() if name in now and now[name] != was and new.get(name) == was]
    if not lost:
        return None
    with db.transaction(conn):
        for row in rows:
            conn.execute("UPDATE messages SET payload=json_set(payload, '$.told', 1) WHERE id=?", (row["id"],))
    return (f"Not saved. While you were working the person changed {' and '.join(lost)}, and your source puts "
            f"{'them' if len(lost) > 1 else 'it'} back. Read the shared file again and keep what they set.")
