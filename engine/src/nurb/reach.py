"""Whether a screwdriver gets to every screw of a design with electronics, and whether something holds each board, asked of the same steps that Assemble shows.

Working those out takes seconds, and much longer on a busy computer, so it happens beside the build and not in it: the
first question starts it, and the answer says that nurb is still looking. `read_findings` waits for it.
"""

import collections
import hashlib
import json
import threading
import traceback

from . import db, progress

KEPT = 64
WAIT = 50.0  # seconds an agent's question waits: some of them give up on a tool after a minute
_lock, _kept, _waiting, _worker = threading.Condition(), collections.OrderedDict(), collections.OrderedDict(), None


BLIND = {"rule": "not_looked", "severity": "warn", "where": [], "plain": "nurb couldn't look whether a screwdriver gets to every screw and something holds each board. That is a fault in nurb, and Assemble may show no steps for this design."}


class Outdated(Exception):
    """The design has changed since, and nobody needs the answer any more."""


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
        if part["id"] not in _waiting or _waiting[part["id"]][0] != key:  # asking again changes nothing
            _waiting[part["id"]] = key, bytes(run["glb"]), stats.get("hardware") or [], record, part["project_id"]
            _waiting.move_to_end(part["id"])
        if _worker is None:
            _worker = threading.Thread(target=_work, name="reach", daemon=True)
            _worker.start()
    return None


def looking(part_id):
    return part_id in _waiting


def wait(part_id):
    """Until nurb has looked at this part as it is now, or `WAIT` is over."""
    with _lock:
        _lock.wait_for(lambda: part_id not in _waiting, WAIT)


def _work():
    """What changed last comes first, and a design that has changed since is dropped."""
    from . import instructions

    global _worker
    while True:
        with _lock:
            if not _waiting:
                _worker = None
                return
            part_id, job = next(reversed(_waiting.items()))
        key, glb, hardware, record, project_id = job

        def go_on(said):
            if said and _waiting.get(part_id) is not job:
                raise Outdated

        try:
            with progress.heard(go_on):
                found = shut(glb, hardware, record)
        except Outdated:
            continue
        except instructions.Nothing:
            found = [], []
        except Exception:  # a fault of nurb's. Nobody may take silence for fine
            traceback.print_exc()
            found = [BLIND], []
        with _lock:
            _kept[key] = found
            while len(_kept) > KEPT:
                _kept.popitem(last=False)
            if _waiting.get(part_id) is job:
                del _waiting[part_id]
            _lock.notify_all()
        db.changed("project", project_id, project_id)


def shut(glb, hardware, record):
    """(what is wrong, the tools of all steps)."""
    from . import instructions, step_tools, wiring_steps

    wired = wiring_steps.Table(record, drawn=False)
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
