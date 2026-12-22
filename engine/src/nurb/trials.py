"""Full-quality size checks. Only the caller can promote a result to a revision."""

import math
import tempfile
import time

from . import db, engine_run, failures, materialize, requirements, spec, variants

# One requested point, two axes in both directions, four corners, then defaults.
SECONDS = 30
_active = {}


class Refused(ValueError):
    pass


class TimedOut(Refused):
    """The check never answered, which says nothing about the size."""


def unfinished(conn, part_ids, presets=False):
    """These parts were saved before their check finished. The background builder does the rest."""
    with db.transaction(conn):
        for part_id in part_ids:
            conn.execute(
                "INSERT INTO unfinished_checks VALUES (?, ?, ?) ON CONFLICT (part_id) DO UPDATE"
                " SET token=excluded.token, presets=MAX(presets, excluded.presets)", (part_id, db.new_id(), int(presets)),
            )
            row = conn.execute("SELECT project_id FROM parts WHERE id=?", (part_id,)).fetchone()
            db.changed("part", part_id, row["project_id"])


def owes(conn, part_id):
    return conn.execute("SELECT 1 FROM unfinished_checks WHERE part_id=?", (part_id,)).fetchone() is not None


def cancel(part_id):
    _active.pop(part_id, None)


def _parent(conn, part):
    project = part["project_id"]
    if engine_run.needs_approval(conn, project):
        raise engine_run.NeedsApproval(engine_run.NEEDS_APPROVAL)
    plan = requirements.snapshot(conn, part, {})
    return (
        (plan or {}).get("inputs") or requirements.input_digest(conn, part),
        plan,
    )


def _neighbors(params, values, locked):
    # Start with the controls the person moved. Counts cross a whole step.
    axes = [p for p in params if p["kind"] in ("int", "float") and p["name"] not in locked]
    axes.sort(key=lambda p: values.get(p["name"], p["default"]) == p["default"])
    pairs = []
    for row in axes[:2]:
        key = row["name"]
        value = values.get(key, row["default"])
        step = 1 if row["kind"] == "int" else max(0.1, abs(value) * 0.1)
        pair = []
        for other in (value - step, value + step):
            if not math.isfinite(other):
                continue
            if row["kind"] == "float":
                other = round(other, 8)
            if other != value:
                pair.append({key: other})
                yield values | pair[-1]
        pairs.append(pair)
    if len(pairs) == 2:
        for a in pairs[0]:
            for b in pairs[1]:
                yield values | a | b
    yield {}


def _sample(conn, part, values, plan, deadline, cancelled, source, variant, *, files=None, verify=None):
    # Materialize under the store lock so an edit cannot change the inputs
    # while this sample waits for the kernel. Never lend the worker the store.
    scratch = db.home() / "scratch"
    scratch.mkdir(parents=True, exist_ok=True, mode=0o700)
    with tempfile.TemporaryDirectory(dir=scratch) as folder:
        root = materialize.materialize(conn, part["project_id"], into=folder)
        if files:
            for (kind, name), text in files.items():
                db._check_name(name, kind)
                directory = root if kind == "module" else root / "parts"
                (directory / f"{name}.py").write_text(text, encoding="utf-8")
        if source is not None:
            (root / "parts" / f"{part['name']}.py").write_text(source, encoding="utf-8")
        if variant:
            # A replacement retains the named preset's printer and accepted findings.
            card = root / "parts" / f"{part['name']}.md"
            current = card.read_text(encoding="utf-8") if card.exists() else ""
            card.write_text(variants.save(current, variant, values), encoding="utf-8")
        result = engine_run.trial_build(
            root, part["name"], None if source is not None else values, bool(plan), deadline, cancelled
        )
    if cancelled():
        raise Refused("The part changed during the check. Check the new size again.")
    if result is None or result["timed_out"] or time.monotonic() >= deadline:
        raise TimedOut("The size check ran out of time. Try again.")
    sample = {"values": values}
    if result["glb_bytes"] is None:
        if files:
            # A chat edit's failure goes back to the agent, which needs the kernel's own words.
            message = ((result["error"] or "").strip() or "This size did not build.").splitlines()[-1][:240]
        else:
            message = failures.said(result.get("traceback") or result["error"])
        sample.update(rule="build", message=message)
    else:
        if verify:
            verify(result["stats"])
        if plan:
            results = requirements.evaluate(plan, result["values"], result["findings"])
            sample["requirements"] = results
            for check in results:
                if "metric" in check and check["status"] != "pass" and requirements.binds(check):
                    sample.update(rule=check["id"], message=next(requirements.notices([check]))["message"])
                    return sample
        if files:
            # A chat edit can still need print repairs. Only the protected brief gates it.
            return sample
        for finding in result["findings"]:
            if finding["severity"] == "fail":
                sample.update(rule=finding["rule"], message=finding["message"])
                break
    if source is not None and "rule" not in sample:
        # Rounding and expression defaults can make the saved source differ
        # from the preview. Both combinations must work before saving.
        actual = {p["name"]: p["value"] for p in result["params"]}
        if any(actual.get(k) != v for k, v in values.items()):
            sample["check_preview"] = True
    return sample


def _advice(params, values, samples):
    baseline = variants.snapshot(params, {})
    target = baseline | values

    def distance(point):
        return math.hypot(*(
            v - target[k] if type(v) in (float, int) else int(v != target[k]) for k, v in point.items()
        ))

    passing = [baseline | s["values"] for s in samples if "rule" not in s]
    if not passing:
        return "Change the size or adjust the design."
    closest = min(passing, key=distance)
    changes = ", ".join(f"{k.replace('_', ' ')} {v}" for k, v in closest.items() if target[k] != v)
    return f"Try {changes}. That combination passed." if changes else "Reset to the saved values."


def check(conn, part, values, *, explore=False, source=None, deadline=None, variant=None, verify=None, seconds=SECONDS):
    """Always check the exact choice. Search nearby on failure or by explicit request."""
    deadline = min(deadline if deadline is not None else math.inf, time.monotonic() + seconds)
    params = db.params_of(conn, part["id"])
    locked = spec.locked(spec.current(conn, part["project_id"], part["name"]))
    parent = _parent(conn, part)
    key = part["id"]
    token = _active[key] = object()

    def cancelled():
        return _active.get(key) is not token

    def build(point, rewritten=None):
        result = _sample(conn, part, point, parent[1], deadline, cancelled, rewritten, variant if point else None,
                         verify=verify if rewritten is not None else None)
        if cancelled() or _parent(conn, part) != parent:
            raise Refused("The part changed during the check. Check the new size again.")
        return result

    samples = []
    try:
        for point in (values, *_neighbors(params, values, locked)):
            result = build(point, source if not samples else None)
            if result.pop("check_preview", False):
                result = build(point)
            samples.append(result)
            if not explore and "rule" not in result and len(samples) == 1:
                return None if variant else result
        first = samples[0]
        for sample in samples:
            if "rule" in sample:
                sample["advice"] = _advice(params, sample["values"], samples[:-1] if variant else samples)
        if not explore:
            # Named presets can still be kept for repair when the part itself
            # cannot build. Never promote one of those to the defaults.
            if (variant and not any(requirements.protected(parent[1]))
                    and first["rule"] == "build" and not samples[-1]["values"]
                    and samples[-1].get("rule") == "build"):
                return {"warning": "Saved for repair. These values and the defaults both failed to build."}
            raise Refused(f"Not saved. {first['message']} {first['advice']}")
        return {"revision_id": part["current_revision_id"], "samples": samples, "passed": "rule" not in first}
    finally:
        if _active.get(key) is token:
            cancel(key)


def guard_sources(conn, project, files, deadline=None, *, users=()):
    """Check the proposed files together before saving any revision, including a rewind.

    Returns the parts whose check ran out of time. That is no answer, so it never refuses:
    the caller saves, then marks them `unfinished`."""
    affected = {name for kind, name in files if kind == "part"} | set(users)
    late = set()
    if not affected:
        return late
    deadline = min(deadline if deadline is not None else math.inf, time.monotonic() + SECONDS)

    def state():
        rows = db.parts_of(conn, project)
        parts = {r["name"]: r for r in rows if r["kind"] == "part"}
        plans = {}
        for name in sorted(affected):
            part = parts.get(name) or dict(name=name, id=None, project_id=project, current_revision_id=None)
            plan = requirements.snapshot(conn, part, {})
            checks = list(requirements.protected(plan))
            if checks:
                plans[name] = dict(plan, items=checks)
        return [(r["id"], r["name"], r["current_revision_id"], r["archived"]) for r in rows], plans

    before = state()
    if not before[1]:
        return late
    for name, plan in before[1].items():
        if engine_run.needs_approval(conn, project):
            raise engine_run.NeedsApproval(engine_run.NEEDS_APPROVAL)
        try:
            result = _sample(conn, dict(name=name, project_id=project), {}, plan, deadline,
                             lambda: False, None, None, files=files)
        except TimedOut:
            result = {}
            late.add(name)
        if state() != before or engine_run.needs_approval(conn, project):
            raise Refused("The part changed during the check. Read it again before editing.")
        if "rule" in result:
            raise Refused(f"Not saved. {result['message']} Keep the fixed sizes or clarify which requirement can change.")
    return late


def restore(conn, part, revision_id, expected=None, deadline=None):
    old = db.get_revision(conn, part["id"], revision_id)
    current = part["current_revision_id"]
    late = set()
    if old and revision_id != current and expected in (None, current):
        source = db.restored_source(conn, part, old)
        late = guard_sources(conn, part["project_id"], {("part", part["name"]): source}, deadline)
    restored = db.restore_revision(conn, part["id"], revision_id, expected=expected or current)
    if late:
        unfinished(conn, [part["id"]])
    return restored
