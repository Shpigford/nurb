"""Two constructions for one brief. Only a normal source write can keep one."""

import ast
import math
import re
import secrets
import subprocess
import tempfile
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from pathlib import Path

from . import checks, db, edit, engine_run, machines, materialize, requirements, slicing, spec, trials

# The serve owns the store lock. Keep at most one pair per part, never in SQLite.
_pending = {}
_busy = threading.Lock()
_NO_DRILL = re.compile(r"\b(?:no[- ]|without |avoid |do not |don['’]t |can(?:not|['’]t) )drill(?:ing)?\b", re.I)


@dataclass
class Offer:
    expires: float
    parent: tuple
    turn: str | None
    chat: str | None
    choices: dict


def _turn(conn, project):
    row = conn.execute(
        "SELECT id, part, content FROM messages WHERE project_id=? AND role='user' ORDER BY sequence_number DESC LIMIT 1",
        (project,),
    ).fetchone()
    return tuple(row) if row else (None, None, "")


def _parent(conn, project, name):
    if engine_run.needs_approval(conn, project):
        raise engine_run.NeedsApproval(engine_run.NEEDS_APPROVAL)
    rows = db.parts_of(conn, project)
    part = next((r for r in rows if r["name"] == name), None)
    if part and (part["kind"] != "part" or part["archived"]):
        raise trials.Refused("Choose an active part or a new name.")
    if not part:
        part = dict(project_id=project, name=name, id=None, current_revision_id=None)
    # Proposed sources may import siblings the current source has never used.
    revisions = [(r["id"], r["name"], r["current_revision_id"], r["archived"]) for r in rows]
    files = (checks.global_file(), machines.machine_file(), checks.user_printers_file())
    settings = tuple(f.read_bytes() if f.is_file() else None for f in files)
    return (requirements.snapshot(conn, part, {}), requirements.input_digest(conn, part),
            revisions, settings)


def _build(path, deadline):
    worker = engine_run._EngineWorker(scratch=path.parent.parent)
    try:
        return worker.run(dict(scratch_root=str(path.parent.parent), part_name=path.stem,
                               measure=True, comparison=True), max(0, deadline - time.monotonic()))
    finally:
        worker._stop()


def _estimates(root, material, results, deadline):
    """Use one stock or user preset for both STLs. Never compare partial readings."""
    if not all(r.get("stl") for r in results):
        return {}
    settings = results[0]["settings"]
    if settings != results[1]["settings"]:
        return {}
    try:
        _, profile = checks.slicer_name(root)
        preset = checks.profiles().get(profile, {}).get("prusaslicer")
        prusa = slicing.prusaslicer(preferred=checks.slicer_app(root)) if preset and not any(checks.presets(root)) else None
        if prusa:
            printer = slicing.prusa_nozzle(preset, checks.nozzle(root))
            presets = slicing.prusa_presets(prusa, printer, filament=(material or "PLA").upper())
        else:
            kit, _ = slicing.kit(root, material)
            if not kit:
                return {}
        readings = []
        with tempfile.TemporaryDirectory() as folder:
            for index, result in enumerate(results):
                model = Path(folder) / f"trial{index}.stl"
                model.write_bytes(result["stl"])
                target = model.with_suffix(".gcode")
                remaining = deadline - time.monotonic()
                if remaining <= 0:
                    return {}
                if prusa:
                    totals, _ = slicing.prusa_run(model, target, prusa, presets, settings=settings, timeout=remaining)
                else:
                    totals, _ = slicing.run(model, target, *kit, settings=settings, timeout=remaining)
                readings.append(totals)
        return {key: pair for key, pair in zip(("seconds", "grams"), zip(*readings))
                if all(v is not None and math.isfinite(v) and v > 0 for v in pair)}
    except (slicing.Unavailable, ValueError, OSError, subprocess.TimeoutExpired):
        return {}


def _evaluate(candidates, results, plan):
    passing = []
    rejected = []
    for candidate, result in zip(candidates, results):
        if result["glb_bytes"] is None:
            rejected.append((result["error"] or "The design did not build.")[:240])
            continue
        reason = next((f["message"] or f["rule"] for f in result["findings"] if f["severity"] == "fail"), None)
        measurements = []
        if not reason and plan:
            measurements = requirements.evaluate(plan, result["values"], result["findings"])
            reason = next((m["criterion"] for m in measurements if "metric" in m and m["status"] != "pass"), None)
        if reason:
            rejected.append(str(reason)[:240])
            continue
        row = {k: candidate[k] for k in ("method", "tradeoff", "requires_drilling")}
        row["size_mm"] = result["stats"]["bbox"]
        row["requirements"] = measurements
        passing.append((row, candidate["source"], result))
    return passing, rejected


def _construction(source):
    tree = ast.parse(source)
    fn = edit._part_function(tree, "design")
    fn.args.defaults = []
    fn.args.kw_defaults = []
    return ast.dump(tree)


def _rank(passing, priority, estimates):
    for key, values in estimates.items():
        for (row, _, _), value in zip(passing, values):
            row[key] = value
    if len(passing) < 2:
        return passing
    # Compare misses as fractions of their tolerances, never add mm to counts.
    def miss(row):
        return max((m["difference"] / m["tolerance"] for m in row["requirements"]
                    if m.get("tolerance") and m["status"] == "pass"), default=0)

    def score(item):
        row = item[0]
        return (row[priority] if priority in estimates else 0, miss(row), row.get("grams", 0), row.get("seconds", 0))

    passing.sort(key=score)
    if priority == "fit" and miss(passing[0][0]) + 0.01 < miss(passing[1][0]):
        return passing[:1]
    if priority in estimates and passing[0][0][priority] < passing[1][0][priority] * 0.95:
        return passing[:1]
    return passing


def compare(conn, args, deadline):
    project, name = args["project_id"], args["part_name"]
    db._check_name(name, "part")
    key = db.home(), project, name
    turn, chat, prompt = _turn(conn, project)
    parent = _parent(conn, project, name)
    brief = spec.current(conn, project, name) or {}
    words = [prompt or "", brief.get("summary", ""), *(a["criterion"] for a in brief.get("acceptance", []))]
    words.extend(brief.get("conventions", {}).get("notes", []))
    no_drill = args["no_drilling"] or any(_NO_DRILL.search(text) for text in words)
    candidates = [c for c in args["designs"] if not (no_drill and c["requires_drilling"])]
    if len({c["method"].strip().casefold() for c in candidates}) != len(candidates):
        raise trials.Refused("Use different methods. For sizes of one design use run_build with trial_values.")
    if not _busy.acquire(blocking=False):
        raise trials.Refused("Another comparison is running. Wait for it to finish.")
    try:
        _pending.pop(key, None)
        if not candidates:
            return {"options": [], "next": "Both methods need drilling. Find a drill-free method."}
        deadline = min(deadline if deadline is not None else math.inf, time.monotonic() + trials.SECONDS)
        if deadline <= time.monotonic():
            raise trials.Refused("The comparison timed out. Try again.")
        scratch = db.home() / "scratch"
        scratch.mkdir(parents=True, exist_ok=True, mode=0o700)
        with tempfile.TemporaryDirectory(dir=scratch) as folder:
            paths = []
            for i, candidate in enumerate(candidates):
                root = materialize.materialize(conn, project, into=Path(folder) / str(i))
                path = root / "parts" / f"{name}.py"
                path.write_text(candidate["source"], encoding="utf-8")
                paths.append(path)
            with engine_run.store_released():
                with ThreadPoolExecutor(max_workers=len(paths)) as pool:
                    results = list(pool.map(lambda path: _build(path, deadline), paths))
                passing, rejected = _evaluate(candidates, results, parent[0])
                if len(passing) == 2:
                    (_, a, first), (_, b, second) = passing
                    if first["stats"]["glb_hash"] == second["stats"]["glb_hash"] or _construction(a) == _construction(b):
                        raise trials.Refused("These are the same design. Compare sizes with run_build and trial_values.")
                materials = {r["material"] for _, _, r in passing}
                if len(materials) > 1:
                    raise trials.Refused("The designs use different materials. Match them before comparing.")
                material = next(iter(materials), None)
                estimates = _estimates(root, material, [r for _, _, r in passing], deadline) if len(passing) == 2 else {}
    finally:
        _busy.release()
    if _parent(conn, project, name) != parent or _turn(conn, project)[0] != turn:
        raise trials.Refused("The request or part changed. Compare again.")
    if any(r["timed_out"] for r in results):
        raise trials.Refused("The comparison timed out. Simplify the designs and try again.")
    ranked = _rank(passing, args["priority"], estimates)
    options, choices = [], {}
    for row, source, _ in ranked:
        token = secrets.token_hex(12)
        options.append(dict(row, design_id=token))
        choices[token] = (source, row["method"], row["requires_drilling"])
    if choices:
        if len(_pending) >= 16:
            _pending.pop(next(iter(_pending)))
        _pending[key] = Offer(time.monotonic() + 900, parent, turn, chat, choices)
    steps = ["Neither passed. Explain the conflict or revise the designs.",
             "One winner. For a requested build use write_part_source with its design_id.",
             "Give both tradeoffs in chat and wait for the person's choice. Then use write_part_source with its design_id."]
    return dict(options=options, rejected=rejected, material=material, next=steps[len(options)])


def _matches(reply, choices, token):
    # The agent may clarify a choice, but a question or an ambiguous reply never selects a part.
    words = set(re.findall(r"\w+", reply.casefold()))
    if "?" in reply or words.intersection({"neither", "cancel", "stop", "not", "don", "wait"}):
        return False
    names = [set(re.findall(r"\w+", label.casefold())) for _, label, _ in choices.values()]
    hits = []
    for i, key in enumerate(choices):
        aliases = ({"first", "1"}, {"second", "2"})[i]
        if words & (aliases | (names[i] - names[1 - i])):
            hits.append(key)
    if not hits and _NO_DRILL.search(reply):
        hits = [key for key, (_, _, drilling) in choices.items() if not drilling]
    return hits == [token]


def selected(conn, project, name, token, external_choice=None, *, consume=False):
    key = db.home(), project, name
    offer = _pending.get(key)
    if not offer or token not in offer.choices:
        raise trials.Refused("That option is unavailable. Compare the designs again.")
    source, _, drilling = offer.choices[token]
    _, active, _ = _turn(conn, project)
    if time.monotonic() >= offer.expires or _parent(conn, project, name) != offer.parent or offer.chat != active:
        _pending.pop(key)
        raise trials.Refused("The comparison expired or the part changed. Compare again.")
    replies = [r[0] or "" for r in conn.execute(
        "SELECT content FROM messages WHERE project_id=? AND part IS ? AND role='user'"
        " AND sequence_number > (SELECT sequence_number FROM messages WHERE id=?) ORDER BY sequence_number",
        (project, active, offer.turn),
    )]
    # An external MCP conversation has no transcript here, even for a part with old desktop messages.
    if not replies and external_choice:
        replies = [external_choice]
    if drilling and any(_NO_DRILL.search(reply) for reply in replies):
        raise trials.Refused("This design needs drilling. Only use a drill-free option.")
    if len(offer.choices) > 1 and (offer.turn or replies):
        if not replies or not _matches(replies[-1], offer.choices, token):
            raise trials.Refused("Wait for the person to choose the named option or its number in this chat.")
    if consume:
        del _pending[key]
    return source
