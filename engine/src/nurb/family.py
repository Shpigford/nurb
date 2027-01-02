"""Check a shared edit in isolation and publish the checked defaults together."""

import collections
import contextlib
import hashlib
import json
import pathlib
import sqlite3
import threading
import time

from . import checks, consent, crew, db, engine_run, materialize, part_names, requirements, shared, trials, variants
from .failures import said as failures_said


MOVED = "The project changed. Reset the changes and check the new settings."


def _title(part):
    return part_names.called(part)


class Blocked(trials.Refused):
    """Keep the exact part identifier for the agent and its display title for the panel."""

    def __init__(self, part, preset, reason):
        suffix = f" ({preset['name']})" if preset else ""
        super().__init__(f"Shared changes not saved. {part['name']}{suffix}: {reason}")
        title = _title(part)
        # A part's suggested remedy can refer to a field outside this editor.
        # Keep the full diagnostic for the agent and show the constraint here.
        sentence, stop, _ = reason.partition(". ")
        detail = (sentence[:1].upper() + sentence[1:] + stop.rstrip()).replace("_", " ")
        self.blocker = dict(part=title + suffix, reason=detail)
        self.message = reason
        self.part = part


def version(conn, project):
    rows = db.parts_of(conn, project)
    state = [(r["id"], r["kind"], r["name"], r["current_revision_id"], r["archived"], r["card_md"]) for r in rows]
    # Include measurements, printer and project files even in a family without a brief.
    inputs = requirements.input_digest(conn, dict(project_id=project, name=""))
    return hashlib.sha256(json.dumps([state, inputs]).encode()).hexdigest()


def last_change(conn, project):
    """Only offer undo while every edited file still has the accepted revision."""
    row = conn.execute(
        "SELECT id, payload FROM messages WHERE project_id=? AND role='assistant' "
        "AND json_extract(payload, '$.shared_revisions') IS NOT NULL ORDER BY sequence_number DESC LIMIT 1",
        (project,),
    ).fetchone()
    if not row:
        return None
    data = json.loads(row["payload"])
    revisions = data["shared_revisions"]
    modules = {r["name"]: r for r in db.parts_of(conn, project) if r["kind"] == "module"}
    if not revisions or any(name not in modules or modules[name]["current_revision_id"] != rev
                            for name, rev in revisions.items()):
        return None
    return dict(id=row["id"], revisions=revisions, count=data["checked_parts"], changes=data.get("shared_changes", []))


def settings(conn, project, sent, deadline=None):
    modules = {r["name"]: r for r in db.parts_of(conn, project) if r["kind"] == "module"}
    sources, edits = {}, {}
    undo = sent.get("undo")
    if undo:
        last = last_change(conn, project)
        if not last or last["id"] != undo or "changes" in sent:
            raise trials.Refused(MOVED)
        for name, rev in last["revisions"].items():
            key = modules[name]["id"]
            parent = db.get_revision(conn, key, rev)["parent_id"]
            previous = db.get_revision(conn, key, parent)
            if not previous:
                raise trials.Refused("The previous settings are no longer available.")
            sources[name] = previous["source"]
        note = "Undid the shared changes."
    else:
        changes = sent.get("changes", [sent])
        if not isinstance(changes, list) or not changes:
            raise ValueError("Choose a shared setting to change.")
        for change in changes:
            if not isinstance(change, dict) or not isinstance(change.get("name"), str):
                raise ValueError("Choose a named setting.")
            file, name = change.get("file"), change["name"]
            if not isinstance(file, str) or file not in modules:
                raise ValueError("Choose a shared file in this project.")
            source = sources.get(file, modules[file]["source"])
            sources[file] = shared.set_setting(source, name, change.get("value"))
            original = modules[file]["source"]
            before = next(s["value"] for s in shared.settings(original) if s["name"] == name)
            edits[file, name] = dict(file=file, name=name, before=before, value=change["value"])
    changed = [e for e in edits.values() if e["before"] != e["value"]]
    if not undo:
        labels = [f"{e['name'].lower().replace('_', ' ')} to {e['value']}" for e in changed]
        note = "Set " + ", ".join(labels) + "."
        sources = {e["file"]: sources[e["file"]] for e in changed}
    return save(conn, project, sources, note, deadline, expected=sent.get("version"), undo=bool(undo), edits=changed)


def _failures(plan, results, findings):
    """What is wrong with a build, as (rule, how far off, the sentence for it)."""
    return (trials._missed(results) if plan else []) + [(f["rule"], 0, f["message"]) for f in findings if f["severity"] == "fail"]


def _stood(conn, part, plan):
    """What failed at the part's own sizes (None) and at each saved one, where a build of them is stored."""
    params, found = db.params_of(conn, part["id"]), {}
    for preset in (None, *variants.of(part["card_md"], params)):
        run = engine_run.stood(conn, part, params, preset and preset["values"])
        request = run and run["stats"].get("_request") or {}
        if run and (not plan or {**request.get("plan", {}), "overrides": {}} == plan | {"overrides": {}}):
            found[preset and preset["name"]] = _failures(plan, request.get("results", []), run["findings"])
    return found


def _trial(root, part, plan, deadline, before=None, attempt=None, stood={}, failed=None):
    """The part's default build, or None, whether everything it saves was checked in time, and what failed that did so
    before. `before` is the project as it is now: what already failed there refuses nothing. `stood` is what is known of
    that from builds that are stored. With the list `failed` nothing is refused: each failure goes in there and the sizes
    after it are checked too."""
    name, old = part["name"], []

    def last(result):
        return (result["error"] or "Build failed").strip().splitlines()[-1][:300].removeprefix("ValueError: ")

    def let_through(preset, reason, was):
        old.append({"part": name, **({"variant": preset["name"]} if preset else {}), "reason": reason, **({"before": was} if was != reason else {})})

    def refuse(blocked, result):
        if failed is None:
            raise blocked
        failed.append(blocked)
        return result

    def failures(result):
        return _failures(plan, requirements.evaluate(plan, result["values"], result["findings"]) if plan else [], result["findings"])

    def build(preset=None):
        values = preset["values"] if preset else None

        def tried(at):
            made = engine_run.trial_build(at, name, values, bool(plan), deadline, lambda: False, check_mates=True,
                                          project_id=part["project_id"], attempt=attempt)
            if made and made.get("unwanted"):
                raise trials.Stopped("Stopped.")
            return made

        result = tried(root)
        if not result or result["timed_out"] or time.monotonic() >= deadline:
            return None
        built = result["glb_bytes"] is not None
        wrong = failures(result) if built else []
        if before and (wrong or not built):
            had = stood.get(preset and preset["name"])
            # A stored build is enough to let an old failure through. Before anything is refused, it is built as it was.
            if had is None or not built or trials._new_trouble(had, wrong):
                was = tried(before)
                if not was or was["timed_out"] or time.monotonic() >= deadline:
                    return None
                if was["glb_bytes"] is None:
                    # It was broken before this, so there is nothing to hold it to. What it says now is still its result.
                    let_through(preset, wrong[0][2] if wrong else last(result), last(was))
                    return result
                had = failures(was)
            if built:
                if new := trials._new_trouble(had, wrong):
                    raise Blocked(part, preset, new)
                said = {message for _, _, message in had}
                # One that says something else now can be worse, so that is the one to name.
                rule, _, reason = next((one for one in wrong if one[2] not in said), wrong[0])
                let_through(preset, reason, reason if reason in said else next(message for which, _, message in had if which == rule))
                return result
        if not built:
            blocked = Blocked(part, preset, last(result))
            blocked.message = failures_said(result.get("traceback") or result["error"])
            return refuse(blocked, result)
        if wrong:
            return refuse(Blocked(part, preset, wrong[0][2]), result)
        return result

    default = build()
    if not default:
        return None, False, old
    # A file that fails at its imports names no parameters, and without them every saved size would be the default again.
    params = default["params"] if default["glb_bytes"] is not None else default["params"] or None
    presets = [build(preset) for preset in variants.of(part["card_md"], params)]
    return default, None not in presets, old


ALONE = 3  # seconds a project's own worker is at it before it gets help, which takes about as long to start


def _side_by_side(parts, look, attempt):
    """{part id: what `look` says of it}, by as many workers as this computer has room for. The first refusal ends it all."""
    todo, said, refused, over = collections.deque(parts), {}, [], threading.Event()

    def work():
        while todo and not refused:
            try:
                part = todo.popleft()
            except IndexError:  # somebody else took the last one
                return
            try:
                said[part["id"]] = look(part)
            except BaseException as exc:
                refused.append(exc)
                engine_run.stop(attempt)

    def help():
        with engine_run.beside():
            work()

    def hire():
        if over.wait(ALONE):
            return
        helpers = [threading.Thread(target=help, daemon=True) for _ in range(min(len(todo), crew.size()))]
        for one in helpers:
            one.start()
        for one in helpers:
            one.join()

    hiring = threading.Thread(target=hire, daemon=True)
    hiring.start()
    work()
    over.set()
    with engine_run.store_released():
        hiring.join()
    if refused:
        raise refused[0]
    return said


def _not_working(blockers):
    """What the chat says about sizes that fail after the save, or None. They may have failed before the change as well,
    and the project as it was is gone by now, so it blames no change."""
    if not blockers:
        return None
    if len(blockers) == 1:
        return f"{blockers[0]['part']} does not work with the shared files as they are now. {blockers[0]['reason']}"
    # One broken import fails every size with the same words, and those are said once.
    reasons = {}
    for blocker in blockers:
        reasons.setdefault(blocker["reason"], []).append(blocker["part"])
    return "These do not work with the shared files as they are now:\n\n" + "\n".join(
        f"- {', '.join(parts)}: {reason}" for reason, parts in reasons.items())


def finish(conn, part_id):
    """The check a save did not wait for. The part's own page reports its defaults. A saved
    size has no page of its own until it is picked, so a failing one is said in the chat."""
    owed = conn.execute("SELECT token, presets FROM unfinished_checks WHERE part_id=?", (part_id,)).fetchone()
    if owed is None:
        return
    part = conn.execute(
        "SELECT p.*, r.source, r.card_md FROM parts p JOIN part_revisions r ON r.id=p.current_revision_id WHERE p.id=?",
        (part_id,),
    ).fetchone()
    said = None
    try:
        if part is None or part["archived"]:
            return _settle(conn, part_id, owed["token"])
        engine_run.run_build(conn, part_id)
        if owed["presets"]:
            with materialize.trial_folder(part["project_id"]) as folder:
                root = materialize.materialize(conn, part["project_id"], into=folder)
                failed = []
                _, done, _ = _trial(root, part, requirements.snapshot(conn, part, {}),
                                    time.monotonic() + engine_run.BUILD_TIMEOUT_SECONDS, failed=failed)
                said = _not_working([blocked.blocker for blocked in failed])
                if not done:
                    slow = f"Some sizes of {_title(part)} take too long to check. Pick each one to see it before you print it."
                    said = f"{said}\n\n{slow}" if said else slow
    except sqlite3.OperationalError:
        # Another writer held the database, so nothing was recorded and the check is still owed.
        raise
    except Exception:
        _settle(conn, part_id, owed["token"], part)
        raise
    _settle(conn, part_id, owed["token"], part, said)


def _settle(conn, part_id, token, part=None, said=None):
    """A newer edit may have left its own check owing while this one ran, and that one stays."""
    with db.transaction(conn):
        mine = conn.execute("DELETE FROM unfinished_checks WHERE part_id=? AND token=?", (part_id, token)).rowcount
        if mine and part is not None:
            if said:
                project = part["project_id"]
                db.add_message(conn, project, "assistant", said, {"scoped": True})
                # In a project the line above is on its Overview, and this is about one part.
                if db.get_project(conn, project)["folder"]:
                    db.add_message(conn, project, "assistant", said, {"scoped": True}, part=part["name"])
            db.changed("part", part_id, part["project_id"])


def check(conn, project, files, users, deadline, known=False, attempt=None, sizes=None, old=None):
    """Return a check to run inside the write transaction, the results that are ready, and
    the parts that ran out of time. Running out of time is no answer, so it never refuses. With
    `known`, neither does what already failed before the change, which goes into the list `old`. `sizes` are measurements that change with it."""
    def snapshot():
        if engine_run.needs_approval(conn, project):
            raise engine_run.ask_first()
        return version(conn, project), checks.settings_digest(), {p["id"]: requirements.snapshot(conn, p, {}) for p in users}

    before = snapshot()
    plans = before[-1]
    attempt = attempt or db.new_id()
    defaults, late = {}, []
    if users:
        with materialize.trial_folder(project) as folder:
            root = materialize.materialize(conn, project, into=pathlib.Path(folder) / "after")
            now = materialize.materialize(conn, project, into=pathlib.Path(folder) / "before") if known else None
            for (kind, name), source in files.items():
                db._check_name(name, kind)
                target = root if kind == "module" else root / "parts"
                (target / f"{name}.py").write_text(source, encoding="utf-8")
            if sizes:
                rows = [dict(row) | ({"value": sizes[row["name"]]["value"]} if row["name"] in sizes else {}) for row in db.measurements_of(conn, project)]
                (root / "measurements.toml").write_text(materialize.measurements_toml(rows), encoding="utf-8")
            # A piece before what places it, so the one it does not work for is named.
            stood = {p["id"]: _stood(conn, p, plans[p["id"]]) for p in users} if known else {}

            def look(part):
                return _trial(root, part, plans[part["id"]], deadline, now, attempt, stood.get(part["id"], {}))

            places = [p for p in users if shared.placed(p["source"])]
            tried = _side_by_side([p for p in users if p not in places], look, attempt)
            tried |= {p["id"]: look(p) for p in places}  # an assembly has helpers of its own
            for part in users:
                built, done, failing = tried[part["id"]]
                if old is not None:
                    old += failing
                if built:
                    defaults[part["id"]] = built
                if not done:
                    late.append(part["id"])

    def validate():
        if before != snapshot():
            raise trials.Refused(MOVED)

    return validate, defaults, late


def save(conn, project, sources, note, deadline, *, expected=None, undo=False, edits=None, typed=False, old=None, attempt=None, sizes=None, told=None, silent=False):
    """Check every part a change of shared files reaches, then save all of it or nothing. `typed` is a size typed on
    a part's page, where a refusal is said beside it, and an old failure is no reason for one. Nor is it with `old`,
    for an agent's edit of a shared file: one old failure in a big project would hold back every edit of a file that part
    imports. It is a list that takes those failures, for the answer. Shared settings and fits keep the stricter rule, that every part passes. `sizes` are measurements that
    change as part of it, {name: {"value", "how"}}, and `told` is what the line in the chat has to say (`follow.py`)."""
    from . import refit
    from .mcp_server import _measurement_uses, importers

    if deadline is None:
        deadline = time.monotonic() + engine_run.BUILD_TIMEOUT_SECONDS
    rows = {r["name"]: r for r in db.parts_of(conn, project) if r["kind"] == "module"}
    files = {("module", name): text for name, text in sources.items()
             if name not in rows or rows[name]["source"] != text}
    if expected is not None and expected != version(conn, project):
        raise trials.Refused(MOVED)
    if not files and not sizes:
        return []
    users = {}
    if sizes:
        parts = list(db.parts_of(conn, project))
        uses = _measurement_uses(parts, db.project_files_of(conn, project))
        users = {part["id"]: part for part in parts if part["kind"] == "part" and not part["archived"] and set(sizes) & set(uses[part["id"]])}
    held = refit.before(conn, project) if told is None and not undo else {}
    for _, name in files:
        key = rows[name]["id"] if name in rows else None
        for part in importers(conn, project, key, new_module=None if key else name):
            users[part["id"]] = part
    try:
        validate, defaults, late = check(conn, project, files, list(users.values()), deadline, typed or old is not None, attempt, sizes, old)
        with db.transaction(conn):
            validate()
            revisions, was = {}, {row["name"]: dict(row) for row in db.measurements_of(conn, project) if row["name"] in (sizes or ())}
            for name, size in (sizes or {}).items():
                db.set_measurement(conn, project, name, size["value"], size["how"], was[name]["unit"], size.get("provisional", False), fit_family=was[name]["fit_family"], fit_axis=was[name]["fit_axis"])
            # An undo brings back what may have come from another computer.
            with contextlib.nullcontext() if undo else consent.from_here(conn, project):
                for (_, name), source in files.items():
                    if name in rows:
                        revisions[name] = db.add_revision(conn, rows[name]["id"], source, note=note)
                    else:
                        db.create_part(conn, project, name, source, kind="module")
            for key, part in users.items():
                conn.execute("DELETE FROM unfinished_checks WHERE part_id=?", (key,))
                if key not in defaults:
                    continue
                plan = requirements.snapshot(conn, part, {})
                tracked = [r for r in db.labels_of(conn, key) if r["role"]]
                if engine_run._reusable(conn, part, defaults[key]):
                    engine_run._name_build(conn, part, defaults[key], None)
                engine_run.record_build(conn, part, defaults[key], db.now(), None, tracked, plan,
                                        requirements.input_digest(conn, part))
            if told is not None:
                since = {row["name"]: row["value_changed_at"] for row in db.measurements_of(conn, project) if row["name"] in was}
                db.add_message(conn, project, "assistant", None, {
                    "type": "followed", "scoped": True, "revisions": revisions, "since": since, "checked_parts": len(users) - len(late),
                    "was": {name: {key: row[key] for key in ("value", "how", "provisional")} for name, row in was.items()}, **told,
                }, part=db.chat_for_undo(conn, project))
            elif revisions and not silent and (users or undo):  # nothing uses it yet, so there is nothing to tell a person
                summary = note or "Updated the shared design."
                count = len(users) - len(late)
                checked = f"Checked {count} part{'s' if count != 1 else ''}."
                if late:
                    checked += f" Still checking {len(late)}."
                db.add_message(conn, project, "assistant", f"{summary} {checked}" if edits is not None else None,
                               dict(scoped=True, shared_revisions={} if undo else revisions, checked_parts=count, shared_changes=edits or [], **({"before": held} if held else {})))
            trials.unfinished(conn, late, presets=True)
    except trials.Refused as exc:
        # A shared file that an agent wrote and nurb refused is its own to correct, and nothing somebody has to read about.
        if edits and db.get_project(conn, project) and not typed:
            message = str(exc)
            if isinstance(exc, Blocked):
                attempted = ", ".join(f"{e['name'].replace('_', ' ').lower()} {e['value']}" for e in edits)
                message = f"Could not save {attempted} for {exc.blocker['part']}. {exc.blocker['reason']}"
            db.add_message(conn, project, "assistant", message, {"scoped": True})
        raise
    return list(users.values())
