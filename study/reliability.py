"""Publish only counts from the private study audits and the public benchmarks report."""
import csv
import json
import sys
from pathlib import Path


def add(table, model, passes, trials):
    cell = table.setdefault(model, {"wins": 0, "seen": 0})
    cell["wins"] += passes
    cell["seen"] += trials


def build(private, report):
    study, benchmarks = {}, {}
    for batch in "GCLHNM":
        with (private / f"runs-{batch}.csv").open() as source:
            for row in csv.DictReader(source):
                if row["status"] not in ("eligible", "held", "missing"):
                    raise ValueError("Unfinished audit")
                add(study, row["model"], int(row["status"] == "eligible"), 1)
    for line in report.read_text().splitlines():
        if not line.startswith("| ") or line.startswith("| harness "):
            continue
        fields = [value.strip() for value in line.strip("|").split("|")]
        trials, rate = int(fields[4]), float(fields[10])
        # The report prints pass@1 to two decimals. Only accept unambiguous counts.
        passes, = [n for n in range(trials + 1) if abs(n / trials - rate) <= .005001]
        add(benchmarks, fields[2], passes, trials)
    if not benchmarks or not study:
        raise ValueError("Missing data")
    return {"study": study, "benchmarks": benchmarks}


if __name__ == "__main__":
    print(json.dumps(build(*map(Path, sys.argv[1:])), sort_keys=True, indent=2))
