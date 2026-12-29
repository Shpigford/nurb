"""Tests what a change touches, and nothing else: `npm run check:changed [-- --since <commit>] [--all]`.

It compares with where this branch left main, or with the last state that was all green here, so a second run after a small fix is
short. Engine tests are picked by what each one runs and reads (engine/tests/picked.py), those of the pages by their imports. What
failed before runs first. Two minutes of engine tests, the likeliest ones; it says how many it left out, and --all runs those too."""

import argparse
import concurrent.futures
import json
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile
import time

ROOT = pathlib.Path(__file__).resolve().parents[1]
ENGINE = ROOT / "engine"
PYTHON = ENGINE / ".venv" / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
SECONDS = 120  # of engine tests, as one process would take on GitHub's machines
ELSEWHERE = {"relay/": "relay", "study/": "study", "functions/": "functions", "ios/": "ios/bin/test", "android/": "android: ./gradlew test", "video/": "video"}


def git(*args, **more):
    return subprocess.run(["git", "-C", str(ROOT), *args], capture_output=True, text=True, check=True, **more).stdout.strip()


def snapshot():
    """The files as they are now, new ones too, as a tree of git's. The index stays as it is."""
    with tempfile.TemporaryDirectory() as folder:
        env = {**os.environ, "GIT_INDEX_FILE": f"{folder}/index"}
        git("read-tree", "HEAD", env=env)
        git("add", "-A", env=env)
        return git("write-tree", env=env)


def exists(tree):
    return subprocess.run(["git", "-C", str(ROOT), "cat-file", "-e", f"{tree}^{{tree}}"], capture_output=True).returncode == 0


def engine_tests(files, since, before, everything):
    """(what runs, what is left out, all that are known), the likeliest first and as many as fit into SECONDS."""
    sys.path.insert(0, str(ENGINE / "tests"))
    import picked

    known = picked.Map()
    score = picked.picked(files, since, None, known)
    return *picked.fit(score, known, before, None if everything else SECONDS), list(known.tests)


def run(name, command, cwd, only=None):
    began = time.time()
    ran = subprocess.run([str(c) for c in command], cwd=cwd, env={**os.environ, **({"NURB_TEST_ONLY": str(only)} if "engine" in name else {})}, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors="replace")
    ok = ran.returncode in (0, 5) if "pytest" in command else ran.returncode == 0  # 5: none of them is left
    print(f"{'ok    ' if ok else 'FAILED'} {name}  {time.time() - began:.0f} s", flush=True)
    if not ok:
        print("\n".join(ran.stdout.splitlines()[-60:]), flush=True)
    return ok, ran.stdout


def pages(files, everything):
    """One list of steps for each package, each step a name, a command and its folder."""
    npx = "npx.cmd" if os.name == "nt" else "npx"
    under = lambda folder: [f for f in files if f.startswith(folder) and (ROOT / f).exists() and f.endswith((".ts", ".tsx", ".css", ".json"))]  # noqa: E731
    ui, workbench, desktop = (any(f.startswith(folder) for f in files) for folder in ("packages/ui/", "packages/workbench/", "desktop/src/"))
    lock = any(f in ("package.json", "package-lock.json") or f.startswith(("desktop/package", "desktop/ts", "desktop/vite", "desktop/tests/")) for f in files)
    steps = []
    for folder, touched in (("packages/ui", ui or lock), ("packages/workbench", ui or workbench or lock), ("desktop", ui or workbench or desktop or lock)):
        if not touched:
            continue
        steps.append((f"{folder} types", [npx, "tsc", "--noEmit"], ROOT / folder))
        if folder == "desktop":
            steps.append(("desktop tests", ["node", "--test", *(f"tests/{p.name}" for p in sorted((ROOT / "desktop/tests").glob("*.test.ts")))], ROOT / "desktop"))
            continue
        sources = [ROOT / f for f in under("packages/ui/src/") + (under("packages/workbench/src/") if folder != "packages/ui" else [])]
        settings = [f for f in files if f.startswith(f"{folder}/") and not f.startswith(f"{folder}/src/")]
        gone = [f for f in files if f.startswith("packages/") and not (ROOT / f).exists()]
        whole = everything or lock or settings or gone or not sources
        steps.append((f"{folder} tests", [npx, "vitest", *(["run"] if whole else ["related", "--run", "--passWithNoTests", *sources]), "--maxWorkers=6"], ROOT / folder))
    return steps


def main():
    ask = argparse.ArgumentParser(prog="npm run check:changed --", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument("--since", help="compare with this commit, whatever was green here before")
    ask.add_argument("--all", action="store_true", help="every test the change touches, however long that takes")
    ask.add_argument("--list", action="store_true", help="only say what would run")
    said = ask.parse_args()

    place = pathlib.Path(git("rev-parse", "--path-format=absolute", "--git-path", "nurb-checked.json"))
    start, now = git("merge-base", "HEAD", "origin/main"), snapshot()
    kept = json.loads(place.read_text("utf-8")) if place.exists() else {}
    failed = [test for test in kept.get("failed", []) if (ROOT / test.split("::")[0]).exists()]
    since = said.since or start
    # What was green counts only for the same start, because taking main in brings other people's changes along.
    if not said.since and not said.all and kept.get("start") == start and exists(kept.get("green", "none")):
        since = kept["green"]
    files = git("diff", "--name-only", "--no-renames", since, now).splitlines()
    if not files and not failed:
        print("Nothing changed since the last green run.")
        return 0

    steps, left, only = pages(files, said.all), [], None
    waiting = [test for test in kept.get("left", []) if kept.get("start") == start and since == kept.get("green")]
    if said.all:
        failed += waiting
    if failed or any(f.startswith(("engine/", "site/", ".github/", "docs/", "desktop/", "packages/", "functions/", "scripts/")) or "/" not in f for f in files):
        tests, left, known = engine_tests(files, since, failed, said.all)
        left = sorted({*left, *waiting} - {*tests})
        if tests:
            only = pathlib.Path(tempfile.mkdtemp(prefix="nurb-changed-"), "only.json")
            only.write_text(json.dumps([tests, known]), encoding="utf-8")
            their = sorted({t.removeprefix("engine/").split("::")[0] for t in tests})
            steps.insert(0, (f"{len(tests)} engine tests", [PYTHON, "-m", "pytest", "-q", "-n", "auto", "--dist", "worksteal", "--no-header", "-p", "no:warnings", *their], ENGINE))
    if any(f.startswith("scripts/") for f in files):
        steps.append(("scripts", [sys.executable, "-m", "unittest", "discover", "-s", "scripts"], ROOT))
    if any(f.startswith("desktop/src-tauri/") and f.endswith((".rs", ".toml", ".lock", ".json", ".sb")) for f in files):
        steps.append(("desktop core", ["sh", "-c", ". ./scripts/dev-env.sh && cd desktop/src-tauri && exec cargo test --locked"], ROOT))
    if said.list:
        for name, command, _ in steps:
            print(name, *(tests if "engine" in name else [" ".join(map(str, command))]), sep="\n  ")
        return 0

    print(f"{len(files)} files changed since {'the last green run' if since == kept.get('green') else since[:9]}")
    with concurrent.futures.ThreadPoolExecutor(2) as pool:
        done = list(pool.map(lambda step: run(*step, only), steps))
    if only:
        shutil.rmtree(only.parent)
    broken = [line.split(" - ")[0].split(" ", 1)[1] for (name, *_), (_, out) in zip(steps, done, strict=True) if "engine" in name for line in out.splitlines() if line.startswith(("FAILED ", "ERROR "))]
    green = all(ok for ok, _ in done)
    if left:
        print(f"{len(left)} less likely engine tests are left out: npm run check:changed -- --all")
    for folder, where in ELSEWHERE.items():
        if any(f.startswith(folder) for f in files):
            print(f"not tested here: {folder} ({where})")
    if not said.since:
        # After a failure the next run compares with the same state as this one, and what failed goes first.
        place.write_text(json.dumps({"start": start, "green": now if green else since if since != start else None, "failed": [f"engine/{t}" for t in broken], "left": left}), encoding="utf-8")
    return 0 if green else 1


if __name__ == "__main__":
    sys.exit(main())
