"""Offline score for docs/better-prints/BENDING.md. Never writes a profile."""

import json
import sys
from collections import defaultdict
from pathlib import Path
from statistics import median

from nurb.bending import ORIENTATIONS, WEIGHTS, interval, tip_mm


def score(calibration, holdout):
    seen = set()
    setup = None
    groups = defaultdict(list)
    for stage, rows in (("calibration", calibration), ("holdout", holdout)):
        for row in rows:
            if row.get("outcome") != "measured":
                raise ValueError("Failed study. Every print needs a reading without slip or fracture")
            specimen = row["id"]
            if not isinstance(specimen, str) or not specimen.strip() or specimen.strip() in seen:
                raise ValueError("Use a new specimen ID for every print")
            seen.add(specimen.strip())
            profile = row["setup"]
            if not isinstance(profile, str) or not profile.strip() or setup not in (None, profile):
                raise ValueError("Use one frozen setup ID throughout")
            setup = profile
            direction, grams, mm = row["orientation"], row["grams"], row["mm"]
            if direction not in ORIENTATIONS.values() or grams not in WEIGHTS:
                raise ValueError("Use flat or edge and 250 or 500 grams")
            if stage == "calibration" and grams != 500:
                raise ValueError("Calibrate at 500 grams")
            if type(mm) not in (int, float) or not 0.01 <= mm <= 5:
                raise ValueError("Failed study. Every strip needs a reading between 0.01 and 5 mm")
            groups[stage, direction, grams].append(mm)

    results = []
    for direction in ORIENTATIONS.values():
        trained = groups["calibration", direction, 500]
        if len(trained) != 5:
            raise ValueError("Need five calibration prints per orientation")
        modulus = median(tip_mm(500, 1) / mm for mm in trained)
        for grams in WEIGHTS:
            readings = groups["holdout", direction, grams]
            if len(readings) != 10:
                raise ValueError("Need ten holdouts per orientation and weight")
            low, high = interval(grams, modulus)
            center = tip_mm(grams, modulus)
            # A measured 1.80 against 1.50 is exactly on the inclusive boundary.
            errors = [round(abs(mm / center - 1), 12) for mm in readings]
            misses = sum(error > 0.20 for error in errors)
            worst = max(errors)
            results.append(dict(orientation=direction, grams=grams, interval_mm=[low, high],
                                misses=misses, worst_relative_error=worst,
                                passed=round(high, 12) <= 5 and misses <= 1 and worst <= 0.30))
    return dict(setup=setup, groups=results, passed=all(group["passed"] for group in results))


if __name__ == "__main__":
    data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    result = score(data["calibration"], data["holdout"])
    print(json.dumps(result, allow_nan=False))
    sys.exit(0 if result["passed"] else 1)
