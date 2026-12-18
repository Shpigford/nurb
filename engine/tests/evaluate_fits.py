"""Score a frozen fit rule against later blinded prints. Never opens a library."""

import json
import math
import sys
from collections import defaultdict
from pathlib import Path

from nurb.fit_tests import recommendation


def score(history, holdout):
    seen = set()
    groups = defaultdict(list)
    misses = defaultdict(list)

    def group(row):
        identity = row["export_id"]
        if not identity or identity in seen:
            raise ValueError("Every print needs a distinct export_id across both sets")
        seen.add(identity)
        key = tuple(row[k] for k in ("printer", "material", "nozzle", "family", "axis", "start_mm"))
        if not all(key) or not math.isfinite(row["start_mm"]):
            raise ValueError("Each print needs a complete setup, fit and start")
        return key

    for row in history:
        key = group(row)
        outcome = row.get("outcome", "fits")
        if outcome == "fits":
            groups[key].append(row["selected_mm"])
        elif outcome in ("tight", "loose"):
            misses[key].append((outcome, row["printed_mm"]))
        else:
            raise ValueError("Expected fits, tight or loose")
    if not holdout:
        raise ValueError("No held-out prints")
    baseline = proposed = regressions = changed = 0
    for row in holdout:
        start = row["start_mm"]
        key = group(row)
        candidate = recommendation(groups[key], row["family"], misses[key]) or start
        printed, fits = set(row["printed_mm"]), set(row["fit_mm"])
        if not {start, candidate} <= printed or not fits <= printed:
            raise ValueError("Print both starts and report only steps actually printed")
        baseline += start not in fits
        proposed += candidate not in fits
        regressions += start in fits and candidate not in fits
        changed += start != candidate
    return dict(prints=len(holdout), changed=changed, baseline_misses=baseline,
                candidate_misses=proposed, regressions=regressions)


if __name__ == "__main__":
    data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    print(json.dumps(score(data["history"], data["holdout"])))
