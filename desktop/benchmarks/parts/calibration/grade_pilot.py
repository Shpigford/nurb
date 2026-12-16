"""Score candidate challenges offline. No assignments, upload, or public rankings."""

import json
import os
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from build123d import import_brep, import_step
from nurb import db, engine_run
from nurb.benchmark import evaluate

import functional
import solids


# Extra samples stay outside the task text. A fixed default cannot pass.
CASES = {
    "bayonet": (solids.bayonet, {"travel": 42}, [{"travel": 24}, {"travel": 61.5}]),
    "lid": (solids.lid, {}, []),
    "duct": (solids.duct, {}, []),
    "rack": (solids.rack, {"count": 4, "diameter": 16}, [{"count": 7, "diameter": 11.5}, {"count": 2, "diameter": 24}]),
    "dovetail": (solids.dovetail, {}, []),
    "indexer": (solids.indexer, {}, []),
    "hinge": (solids.hinge, {}, []),
    "dock": (solids.dock, {"tilt": 20}, [{"tilt": 10}, {"tilt": 33.5}]),
    "vent": (solids.vent, {"width": 92}, [{"width": 73}, {"width": 122.5}]),
    "branch": (solids.branch, {"bore": 18}, [{"bore": 14}, {"bore": 23.5}]),
}


def matches(actual, target, case):
    if not actual.is_valid or len(actual.solids()) != 1 or abs(actual.volume - target.volume) >= 0.01:
        return False
    a, b = actual.bounding_box(), target.bounding_box()
    if (a.min - b.min).length >= 0.01 or (a.max - b.max).length >= 0.01:
        return False
    if case == "duct":
        # Coincident torus seams can make OCCT return the entire swept duct as
        # a difference after STEP exchange. Enclose its material to one micron.
        return (actual - solids.duct(0.001)).volume < 0.01 and (solids.duct(-0.001) - actual).volume < 0.01
    return (actual - target).volume < 0.01 and (target - actual).volume < 0.01


def score(case, parts, export, reader=import_step):
    by_function = case in functional.CASES
    reference, defaults, variations = (functional.CASES if by_function else CASES)[case]
    initial = None if by_function else reference()
    assembly = isinstance(initial, dict)
    if assembly:
        if len(parts) != len(initial) or {p["name"] for p in parts} != set(initial):
            return {"Separate parts named " + ", ".join(initial): False}
    elif len(parts) != 1:
        return {"One finished part": False}

    checks = {}
    for part in parts:
        name = part["name"]
        params = {p["name"]: p["default"] for p in part["params"]}
        for key, value in defaults.items():
            actual = params.get(key)
            checks[f"Adjustable {key} starts at {value}"] = (
                type(actual) in (int, float) and actual == value and (key != "count" or type(actual) is int)
            )
        for overrides in [{}, *variations]:
            label = ", ".join(f"{k}={v}" for k, v in overrides.items()) or "default"
            prefix = f"{name} · {label} · "
            check = prefix + ("One valid solid" if by_function else "shape and placement")
            if not overrides.keys() <= params.keys():
                checks[check] = False
                continue
            data = export(part["id"], overrides)
            if not data:
                checks[check] = False
                continue
            with TemporaryDirectory() as folder:
                path = Path(folder) / "candidate"
                path.write_bytes(data)
                shape = reader(path)
            if by_function:
                checks[check] = shape.is_valid and len(shape.solids()) == 1
                if checks[check]:
                    checks.update({prefix + k: v for k, v in reference(shape, **overrides).items()})
            else:
                target = initial[name] if assembly else reference(**overrides) if overrides else initial
                checks[check] = matches(shape, target, case)
    return checks


def grade(port, project, case):
    if case not in {"linkage", "pencup"}:
        return evaluate(port, project, case, score)

    # The STEP writer can drop both slot walls for a valid offset spline.
    # Keep the native surfaces and still build in the isolated engine worker.
    if not os.environ.get("NURB_HOME"):
        raise RuntimeError("Calibration requires a scratch library.")

    def native(case, parts, _export):
        names = {part["id"]: part["name"] for part in parts}

        def build(part_id, values):
            identity = str(db.path()), project, names[part_id]
            try:
                return engine_run._geometry_result(identity, "brep", overrides=values)["bytes"]
            except ValueError:
                return None

        return score(case, parts, build, import_brep)

    return evaluate(port, project, case, native)


if __name__ == "__main__":
    print(json.dumps(grade(int(sys.argv[1]), sys.argv[2], sys.argv[3])), flush=True)
