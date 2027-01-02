"""The jobs of a design, played in the build worker: behind its walls, because the code that says what goes in came with the design.

One request builds the design at some sizes, asks each of its jobs what goes in, and plays the cases it is told to. It gives back
plain numbers and words. Which sizes are tried is decided in `trying`, in the serve.
"""

import importlib
import pathlib
import time
from types import SimpleNamespace

KINDS = ("playing",)


def has(source):
    """Whether a design has a job. This is all that a design without one is asked."""
    return "nurb.jobs" in (source or "")


def kind_of(name):
    if name not in KINDS:
        raise ValueError(f"nurb has no kind of job called {name!r}")
    return importlib.import_module(f"nurb.{name}")


def _design(path, overrides):
    """(the jobs, the sizes, the shape), from what this worker has built already where it can."""
    from . import builder, engine_run

    with builder.recording(path):
        design = builder.load(path)
    root = path.parent.parent
    held = engine_run._whole.get(engine_run._whole_key(root, path, overrides))
    built = held or builder.build(path, overrides=overrides)
    return getattr(design, "_nurb_jobs", []), built[1], built[0]


def _too_big(root, path, shape, params):
    """A reason why this size is out whatever it does, asked before it is played. An assembly's pieces print one by one, and the
    checks of the winner look at them."""
    from . import checks, engine_run

    if getattr(shape, "_nurb_scene", None) is not None or getattr(shape, "_nurb_pieces", None):
        return None
    found = checks.run(shape, engine_run._context(root, path, None, params)[0], only=("build_volume",))
    return next((one.message for one in found if one.severity == "fail"), None)


def run_in_process(scratch_root, part_name, overrides=None, when="first", fine=False, only=None, hands=1, pick=None, show=False, check=False, **_):
    from . import builder, engine_run

    root = pathlib.Path(scratch_root)
    path = root / "parts" / f"{part_name}.py"
    stop = lambda: bool(engine_run._unwanted and engine_run._unwanted())  # noqa: E731
    began = time.perf_counter()
    try:
        jobs, params, shape = _design(path, overrides)
        if overrides and (why := _too_big(root, path, shape, params)):
            return {"out": why}
    except Exception as exc:
        return {"out": f"{type(exc).__name__}: {exc}"[:300]}
    sizes = {row["name"]: row["value"] for row in params}
    built, answers = time.perf_counter() - began, []
    for job in jobs:
        if only and job.name not in only:
            continue
        said = {"name": job.name, "goal": job.goal, "vary": {name: list(ends) for name, ends in job.vary.items()}}
        answers.append(said)
        try:
            with builder.recording(path):
                plan = job.plan(SimpleNamespace(**sizes))
            if not hasattr(plan, "kind"):
                raise ValueError(f"{job.name}() has to return play(...)")
            kind = kind_of(plan.kind)
            said |= {"kind": plan.kind, "version": kind.VERSION}
            plan = said["plan"] = kind.plain(plan.said)
            stage = kind.shape(shape, plan, fine)
            worth = kind.worth(plan, stage)
            if worth["state"] != "run":
                said |= worth
                continue
            if check and (wrong := kind.known(stage, plan)):
                said |= {"state": "cant", "why": wrong}
                continue
            cases = kind.cases(plan, when)
            if pick is not None:
                cases = [cases[n] for n in pick]
            outcomes = kind.run(stage, plan, cases, fine, stop, hands, show)
        except Exception as exc:
            said |= {"state": "cant", "why": f"{'' if isinstance(exc, ValueError) else type(exc).__name__ + ': '}{exc}"[:500]}
            continue
        if outcomes is None:
            return {"unwanted": True}
        said |= {"state": "ran", "outcomes": outcomes}
    return {"jobs": answers, "sizes": {k: v for k, v in sizes.items() if type(v) in (int, float)}, "built": built, "took": time.perf_counter() - began}
