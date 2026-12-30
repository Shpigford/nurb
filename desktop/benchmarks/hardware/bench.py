"""Run the desktop scanner on real photographs or score a previous run offline."""

import argparse
import hashlib
import json
import os
import re
import subprocess
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from nurb.workshop import HARDWARE_KINDS, review_hardware

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
RUST = ROOT / "desktop/src-tauri"
CASES = HERE / "cases.jsonl"
CACHE = ROOT / ".context/tmp/hardware-bench"


def read(path):
    return [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines()]


def check(cases):
    ids = set()
    for case in cases:
        key = case["id"]
        if not key or key in ids or not re.fullmatch("[0-9a-f]{64}", case["sha256"]):
            raise ValueError(f"Duplicate ID or invalid case: {key}")
        ids.add(key)
        expected = case["expected"]
        if (not case["group"] or (case["group"] == "unrelated" and expected)
                or len(review_hardware(expected, [])["additions"]) != len(expected)
                or set(case.get("clarify", [])) - (set(HARDWARE_KINDS) - {"other"})):
            raise ValueError(f"Invalid answer key: {key}")
    if not ids:
        raise ValueError("No cases")


def fetch(cases, cache):
    """Cache only hash-verified images. Extract embedded JPEGs from manuals losslessly."""
    cache.mkdir(parents=True, exist_ok=True)
    sources = defaultdict(list)
    paths = {}
    for case in cases:
        digest = case["sha256"]
        url = case["url"]
        path = cache / (digest + (".png" if url.lower().endswith(".png") else ".jpg"))
        paths[case["id"]] = str(path.resolve())
        if not path.exists() or hashlib.sha256(path.read_bytes()).hexdigest() not in (digest, case.get("alternate")):
            sources[url].append((case, path))

    def download(url):
        data = subprocess.check_output(["curl", "--proto", "=https", "-fsSL", "--retry", "2", "--max-time", "90", "--", url])
        for case, path in sources[url]:
            image = data
            if "offset" in case:
                start = case["offset"]
                image = data[start:start + case["length"]]
            if hashlib.sha256(image).hexdigest() not in (case["sha256"], case.get("alternate")):
                raise ValueError(f"Source changed. Inspect and re-annotate {case['id']} before running.")
            path.write_bytes(image)

    with ThreadPoolExecutor(max_workers=5) as pool:
        list(pool.map(download, sources))
    return paths


def fingerprint(manifest):
    inputs = [manifest, RUST / "src/hardware/labels.txt", RUST / "src/hardware.rs",
              ROOT / "engine/src/nurb/hardware.json"]
    return hashlib.sha256(b"".join(path.read_bytes() for path in inputs)).hexdigest()[:16]


def run(cases, args):
    paths = fetch(cases, args.cache / "photos")
    out = (args.cache / args.agent / fingerprint(args.cases)).resolve()
    out.mkdir(parents=True, exist_ok=True)
    predictions = out / "predictions.jsonl"
    finished = {row["id"] for row in read(predictions) if "items" in row} if predictions.exists() else set()
    pending = [dict(id=c["id"], path=paths[c["id"]], chat=c.get("chat")) for c in cases if c["id"] not in finished]
    print(f"{len(pending)} scans pending. Results in {predictions}", flush=True)
    if pending:
        (out / "pending.jsonl").write_text("".join(json.dumps(row) + "\n" for row in pending), encoding="utf-8")
        env = dict(os.environ, NURB_BENCH_DIR=str(out), NURB_BENCH_AGENT=args.agent, NURB_BENCH_JOBS=str(args.jobs),
                   NURB_HOME=str(out / "home"), NURB_DESKTOP_DATA=str(out / "data"), XDG_CONFIG_HOME=str(out / "config"))
        # Compiled in this computer's queue. The scans themselves mostly wait for an agent, so they don't hold a place in it.
        subprocess.run([ROOT / "scripts/queue.sh", "build", "-m", "40", "cargo", "test", "--lib", "--no-run"], cwd=RUST, env=env, check=True)
        subprocess.run(["cargo", "test", "--lib", "hardware::benchmark::live", "--", "--ignored", "--nocapture"],
                       cwd=RUST, env=env, check=True)
    return predictions


def identity(row):
    return tuple(sorted((key, value.casefold() if isinstance(value, str) else value)
                        for key, value in row.items() if key not in ("name", "count")))


def evaluate(cases, predictions):
    actual = {}
    for row in predictions:
        key = row["id"]
        if key in actual and "items" in actual[key]:
            raise ValueError(f"Multiple successful responses for {key}")
        actual[key] = row
    if actual.keys() - {c["id"] for c in cases}:
        raise ValueError("Predictions contain unknown cases")

    counts = Counter()
    groups = defaultdict(Counter)
    coverage = {kind: Counter(expected=0, matched=0, saved=0, questions=0) for kind in HARDWARE_KINDS if kind != "other"}
    gaps = Counter()
    failures = []
    for case in cases:
        key = case["id"]
        row = actual.get(key, {})
        error = row.get("error") or ("" if isinstance(row.get("items"), list) else "Missing result")
        review = review_hardware([] if error else row["items"], [])
        added = review["additions"]
        expected = {identity(item): item for item in review_hardware(case["expected"], [])["additions"]}
        found = {identity(item): item for item in added}
        for i, item in expected.items():
            coverage[item["kind"]].update(expected=1, matched=int(i in found))
        for item in added:
            coverage[item["kind"]]["saved"] += 1
        for kind in case.get("clarify", []):
            coverage[kind]["questions"] += 1
        missing = [expected[i] for i in expected.keys() - found.keys()]
        extra = [found[i] for i in found.keys() - expected.keys()]
        # Count unverified sizes/models conservatively, separately from a wrong head or style.
        dimensions = ("size", "length", "od", "hole")
        unverified = [item for item in extra if not any(
            all(item.get(k) == target.get(k) for k in dimensions) for target in expected.values()
        )]
        questions = {q["kind"] for q in review["clarify"]}
        labels = [q["label"].lower() for q in review["unsupported"]]
        gaps.update(labels)
        absent = [k for k in case.get("clarify", []) if k not in questions]
        unsupported = [k for k in case.get("unsupported", []) if not any(k in label for label in labels)]
        repeated = review_hardware(added, added)["additions"]
        metrics = Counter(cases=1, expected=len(expected), matched=len(expected) - len(missing), saved=len(added),
                          unverified=len(unverified), duplicates=len(repeated) + len(added) - len(found),
                          filtered=review["duplicates"], unrelated=int(bool(added) and case["group"] == "unrelated"),
                          errors=int(bool(error)), questions=len(case.get("clarify", [])), missed_questions=len(absent),
                          unsupported=len(case.get("unsupported", [])), missed_unsupported=len(unsupported))
        counts.update(metrics)
        groups[case["group"]].update(metrics)
        if error or missing or extra or repeated or absent or unsupported:
            failures.append(dict(id=key, error=error, missed=missing, extra=extra, repeated=repeated,
                                 missed_questions=absent, missed_unsupported=unsupported))
    recall = counts["matched"] / counts["expected"] if counts["expected"] else 1
    precision = counts["matched"] / counts["saved"] if counts["saved"] else 1
    passed = recall >= .95 and precision >= .99 and not any(counts[k] for k in ("unverified", "duplicates", "unrelated", "errors"))
    return dict(passed=passed, recall=recall, precision=precision, counts=counts, groups=groups,
                by_kind=coverage, unsupported_labels=gaps.most_common(), failures=failures)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cases", type=Path, default=CASES)
    parser.add_argument("--cache", type=Path, default=CACHE)
    actions = parser.add_subparsers(dest="action", required=True)
    actions.add_parser("fetch")
    live = actions.add_parser("run", help="Send the photos to a signed-in agent. Uses your account quota.")
    live.add_argument("agent", choices=["claude", "codex", "antigravity"])
    live.add_argument("--jobs", type=int, choices=range(1, 5), default=1)
    actions.add_parser("score").add_argument("predictions", type=Path)
    args = parser.parse_args()
    cases = read(args.cases)
    check(cases)
    print(f"{len(cases)} cases, {len(set(c['sha256'] for c in cases))} photos")
    if args.action == "fetch":
        fetch(cases, args.cache / "photos")
        return
    path = run(cases, args) if args.action == "run" else args.predictions
    result = evaluate(cases, read(path))
    report = path.with_suffix(".report.json")
    report.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Recall {result['recall']:.1%}, precision {result['precision']:.1%}", dict(result["counts"]))
    covered = sum(bool(record["expected"]) for record in result["by_kind"].values())
    print(f"Positive examples for {covered} of {len(result['by_kind'])} scannable types")
    print("PASS" if result["passed"] else "FAIL", report)
    return int(not result["passed"])


if __name__ == "__main__":
    raise SystemExit(main())
