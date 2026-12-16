"""Grade the scratch engine's STEP exports. Never import the candidate here."""

import json
import sys
from http.client import HTTPConnection
from pathlib import Path
from tempfile import TemporaryDirectory

from build123d import GeomType, Pos, import_step

from .benchmark_shapes import FIXED_POSITION, LABELS, VARIANTS, reference


def grade(case, shape, value=None):
    if len(shape.solids()) != 1 or not shape.is_valid or shape.volume <= 0:
        return {"One valid solid": False}
    if value is None and case in VARIANTS:
        value = VARIANTS[case][1]
    expected = reference(case, value)
    bounds = shape.bounding_box()
    if case not in FIXED_POSITION:
        shape = Pos(expected.bounding_box().center() - bounds.center()) * shape
    target = expected.bounding_box()
    actual = shape.bounding_box()
    envelope = (target.min - actual.min).length < 0.01 and (target.max - actual.max).length < 0.01
    # Check both directions. Equal volumes alone would accept a misplaced hole.
    same = envelope and abs(shape.volume - expected.volume) < 0.01
    if same:
        same = (shape - expected).volume < 0.01 and (expected - shape).volume < 0.01
    if case == "tray":
        return {f"{value} compartments · {22 * value + 2} mm wide, openings and walls to size": same}
    if case == "plate":
        return {"80 × 40 × 4 mm": envelope, "Two 5 mm through holes, 60 mm apart, no extra cuts": same}
    if case == "bracket":
        label = "Only the two holes moved 4 mm right"
        if not same and envelope:
            axes = [f.axis_of_rotation for f in shape.faces() if f.geom_type == GeomType.CYLINDER]
            if len(axes) == 2 and all(abs(a.direction.Z) > 0.99999 for a in axes):
                left, right = sorted(round(a.position.X, 3) for a in axes)
                if (left, right) != (-22, 30):
                    label = f"Hole centers at X = {left:g} and {right:g} mm. Expected −22 and 30 mm."
        return {"Bracket stayed in place": envelope, label: same}
    return {"Outside dimensions and placement" if case in FIXED_POSITION else "Outside dimensions": envelope,
            LABELS[case]: same}


def score(case, parts, export):
    if len(parts) != 1:
        return {"One finished part": False}
    part = parts[0]
    checks = {}
    values = [None]
    key = label = ""
    if case in VARIANTS:
        key, *values = VARIANTS[case]
        default = next((p.get("default") for p in part["params"] if p["name"] == key), None)
        numeric = type(default) is int or (key != "count" and type(default) is float)
        label = key.replace("_", " ")
        checks[f"Adjustable {label} starts at {values[0]}"] = numeric and default == values[0]
    for index, value in enumerate(values):
        # Always build the saved default first, even if the last preview used overrides.
        overrides = {key: value} if index else {}
        prefix = f"{label.capitalize()} {value} · " if key else ""
        data = export(part["id"], overrides)
        if data is None:
            checks[prefix + "Builds as a solid"] = False
            continue
        with TemporaryDirectory() as folder:
            path = Path(folder) / "candidate.step"
            path.write_bytes(data)
            result = grade(case, import_step(path), value)
            for check, passed in result.items():
                name = check if case == "tray" and "compartments" in check else prefix + check
                checks[name] = passed
    return checks


def evaluate(port, project, case, grader=score):
    def request(path, body=None):
        conn = HTTPConnection("127.0.0.1", port, timeout=90)
        try:
            conn.request("GET" if body is None else "POST", path, json.dumps(body) if body else None,
                         {"Content-Type": "application/json"})
            response = conn.getresponse()
            if body and response.status in (400, 409):
                return None
            if response.status != 200:
                raise RuntimeError(f"Engine returned {response.status}")
            return response.read()
        finally:
            conn.close()

    def export(part_id, values):
        return request(f"/api/parts/{part_id}/export", {"format": "step", "values": values})

    parts = json.loads(request(f"/api/projects/{project}"))["parts"]
    return grader(case, parts, export)


if __name__ == "__main__":
    print(json.dumps(evaluate(int(sys.argv[1]), sys.argv[2], sys.argv[3])), flush=True)
