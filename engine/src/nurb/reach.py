"""Whether a screwdriver gets to every screw of a design with electronics, and whether something holds each board, asked of the same steps that Assemble shows.

Working those out takes a few seconds, so it happens beside the build and not in it: the first question starts it, and
the answer says that nurb is still looking.
"""

import collections
import hashlib
import json
import threading

from . import db

KEPT = 64
_lock, _kept, _waiting, _worker = threading.Lock(), collections.OrderedDict(), collections.OrderedDict(), None


def looked(conn, part, stats, record):
    """(the findings, the tools of all steps), or None while nurb is still looking. A build that is on no page any more has neither."""
    global _worker
    run = db.latest_ok_run(conn, part["id"])
    if run is None or not run["glb"] or json.loads(run["stats"]).get("glb_hash") != stats.get("glb_hash"):
        return [], []
    key = hashlib.sha256(json.dumps([stats.get("glb_hash"), record], sort_keys=True).encode()).hexdigest()
    with _lock:
        if key in _kept:
            return _kept[key]
        _waiting[part["id"]] = key, bytes(run["glb"]), stats.get("hardware") or [], record, part["project_id"]
        if _worker is None:
            _worker = threading.Thread(target=_work, name="reach", daemon=True)
            _worker.start()
    return None


def _work():
    global _worker
    while True:
        with _lock:
            if not _waiting:
                _worker = None
                return
            part_id, job = next(iter(_waiting.items()))
        key, glb, hardware, record, project_id = job
        try:
            found = shut(glb, hardware, record)
        except Exception as exc:  # no steps for it, which Assemble says itself
            print(f"no look at what holds it: {type(exc).__name__}: {exc}", flush=True)
            found = [], []
        with _lock:
            _kept[key] = found
            while len(_kept) > KEPT:
                _kept.popitem(last=False)
            if _waiting.get(part_id) is job:
                del _waiting[part_id]
        db.changed("project", project_id, project_id)


def shut(glb, hardware, record):
    """(what is wrong, the tools of all steps)."""
    from . import instructions, step_tools, wiring_steps

    wired = wiring_steps.of(record)
    steps = instructions.assembly_plan(glb, "", lambda name: name.replace("_", " "), hardware=hardware, wired=wired)
    return [
        {"rule": "screw_shut", "severity": "warn", "where": [], "plain": f"No screwdriver gets to {'the screw' if one['many'] == 1 else f'''{one['many']} screws'''} at the {one['holds']}: {one['by']} in the way when {'it goes' if one['many'] == 1 else 'they go'} in."}
        for step in steps if (one := step.get("shut"))
    ] + [
        {"rule": "board_loose", "severity": "warn", "where": [], "plain": f"Nothing holds {one['what']} in {one['in']}: {'they' if one['what'].endswith('s') else 'it'} can slide about or fall out."}
        for step in steps if (one := step.get("loose"))
    ] + [
        {"rule": "place_open", "severity": "warn", "where": [], "plain": f"The design doesn't show what {what} is stuck to."} for what in dict.fromkeys(wired.nowhere)
    ], step_tools.among(steps)
