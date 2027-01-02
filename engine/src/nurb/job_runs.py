"""The jobs of a design, played in the build worker: behind its walls, because the code that says what goes in came with the design.

One request builds the design at some sizes, asks each of its jobs what goes in, and plays the cases it is told to. It gives back
plain numbers and words. Which sizes are tried is decided in `trying`, in the serve.

A kind of job is a module named in `KINDS`, with a word in `jobs` that gives back `Plan("its name", {...})`, a number VERSION that goes up
when it would answer differently, and seven functions:

    plain(said)                        the plan as numbers and text, which JSON can hold, or ValueError in one sentence
    shape(build, plan, fine)           what it needs of the design. `build` is a `Build`, and `fine` asks for a closer look at the same
    worth(plan, shape)                 a cheap sum first: {"state": "run"}, or with "why" "safe" (a limit that holds by far), "enough" (a wish
                                       that a run could hardly grant any better, like something that bends by nothing) or "cant"
    known(shape, plan)                 its cases with an obvious answer: None, or what went wrong in a sentence
    cases(plan, when)                  a list for "first", "search" and "last". Always the same one, because it is asked for again
    run(shape, plan, cases, fine, stop, hands, show)
                                       an outcome for each case, or None once `stop()` is true. The same with any number of `hands`
                                       It is asked for the first few cases and then for the rest, and has to say the same as for all at once
    judge(plan, cases, first, chosen)  over the outcomes of the design as it is and, when there is one, of better sizes, in the same cases.
                                       {"holds": True, False or None for can't tell, "search": bool, "may_say": "number", "compare" or "yes_no",
                                       "first": {...}, "chosen": {...}}, where each of the two has "wrong" and "runs", [(a name, which case)] to look at

`judge` and `cases` run in the serve too, so a kind loads the CAD kernel only inside the others. An outcome is {"goals": [...]}, and "out" with
a reason when nothing else counts. A goal is {"name", "kind", "ok", "off"} and where it has them "number", "unit", "why" and "at". `kind` is
"must", "least", "most" or "no_more" (not worse than in the first design), `ok` is None for can't tell, and `off` is how far from yes. With
`show` an outcome also has "show", one of these, all numbers little endian in base64:

    {"ways": {"a_second", "count", "things": [{"called", "parts"}], "pieces": [the number of each piece that moves], "rows": float32, 7 for each
        thing and then each piece in each picture: where its middle is and how it is turned, NaN while it isn't there}}, and where they say
        something "trail": False for no line along the way and "marks": [[x, y, z]] for where it jams at the end
    {"corners": {"points": float32, 3 each, "faces": uint32, 3 each, "loads": [{"shift": float32, 3 for each point in mm, "pull": float32, one each}]}}
        is the design itself as it bends. The page draws the first and the chosen one with one scale, and says how much too large
    {"level": {"corner": [x, y], "side", "tall", "wide", "rows": float32, the height of the water in each cell and then its depth, NaN where none is}}

"runs" of a kind that says yes or no are called "worked" and "failed", and the page says how many there were of each, by "worked" and "of".
Where a kind only compares ("may_say": "compare") they are called "first" and "chosen".
"""

import importlib
import pathlib
import time
from dataclasses import dataclass
from types import SimpleNamespace

KINDS = ("playing", "touching", "watering", "sliding", "carrying")


@dataclass
class Build:
    """A design at one size, for a kind to look at."""

    solid: object  # what its function gave back, where it was drawn
    context: object  # its printer, its material and which side it prints on, a `checks.Context`
    sizes: dict

    @property
    def scene(self):
        """What is on a hinge and what stands still, for an assembly."""
        return getattr(self.solid, "_nurb_scene", None)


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


def run_in_process(scratch_root, part_name, overrides=None, when="first", fine=False, only=None, hands=1, pick=None, few=None, show=False, check=False, **_):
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
    build = Build(shape, engine_run._context(root, path, None, params)[0], sizes)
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
                raise ValueError(f"{job.name}() has to return play(...) or another word for a job")
            kind = kind_of(plan.kind)
            said |= {"kind": plan.kind, "version": kind.VERSION}
            plan = said["plan"] = kind.plain(plan.said)
            stage = kind.shape(build, plan, fine)
            worth = kind.worth(plan, stage)
            # What is only better or worse than the first design has to run to say so, also where it is on the safe side by itself.
            settled = worth["state"] != "run"
            if settled and not (worth["state"] != "cant" and getattr(kind, "COMPARES", False) and (overrides or show)):
                said |= worth
                continue
            if check and (wrong := kind.known(stage, plan)):
                said |= {"state": "cant", "why": wrong}
                continue
            cases = kind.cases(plan, when)
            if pick is not None:
                cases = [cases[n] for n in pick if n < len(cases)]
            outcomes = kind.run(stage, plan, cases[:few], fine, stop, hands, show)
            if few and outcomes and cases[few:] and sum(all(goal["ok"] for goal in one["goals"]) and not one.get("out") for one in outcomes) >= few - 1:
                rest = kind.run(stage, plan, cases[few:], fine, stop, hands, show)
                outcomes = rest and outcomes + rest
        except Exception as exc:
            said |= {"state": "cant", "why": f"{'' if isinstance(exc, ValueError) else type(exc).__name__ + ': '}{exc}"[:500]}
            continue
        if outcomes is None:
            return {"unwanted": True}
        said |= {"state": "ran", "outcomes": outcomes, **({"settled": True, "why": worth.get("why", "")} if settled else {})}
    return {"jobs": answers, "sizes": {k: v for k, v in sizes.items() if type(v) in (int, float)}, "built": built, "took": time.perf_counter() - began}
