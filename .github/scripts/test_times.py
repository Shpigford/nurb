"""Write down what each test took in a complete round, for engine/tests/shares.py: `python3 .github/scripts/test_times.py <run id>`.

Worth doing when the parts of a round have grown uneven. Needs `gh`, and an `engine` run whose files are still there (seven days)."""
import collections, json, pathlib, re, statistics, subprocess, sys, tempfile

SLOW = 3.0  # seconds from which a test gets a line of its own, the others go by the mean of their file

out = pathlib.Path("engine/tests/times.json")
times = json.loads(out.read_text("utf-8")) if out.exists() else {}
with tempfile.TemporaryDirectory() as folder:
    subprocess.run(["gh", "run", "download", sys.argv[1], "--dir", folder, "--pattern", "times-*"], check=True)
    for system in ("linux", "win32"):
        took, before = collections.Counter(), times.get(system, times.get("linux", {})).get("tests", {})
        for file in pathlib.Path(folder).glob(f"times-{system}-*/times.jsonl"):
            part = collections.Counter()
            for line in file.read_text("utf-8").splitlines():
                name, _, seconds, *_ = json.loads(line)
                part[re.sub(r"@\w+$", "", name).removeprefix("tests/")] += seconds
            # One machine is up to 1.6 times as fast as another, and a test isn't long because it ran on a slow one.
            speed = statistics.median([part[n] / before[n] for n in part if n in before] or [1])
            print(f"{file.parent.name}: {sum(part.values()):.0f} s, {speed:.2f} times what was written down")
            took.update({n: t / speed for n, t in part.items()})
        if took:
            rest = collections.defaultdict(list)
            for name, seconds in took.items():
                if seconds < SLOW:
                    rest[name.split("::")[0]].append(seconds)
            times[system] = {"files": {f: round(sum(v) / len(v), 2) for f, v in sorted(rest.items())}, "tests": {n: round(s, 1) for n, s in sorted(took.items()) if s >= SLOW}}
out.write_text(json.dumps(times, indent=1, ensure_ascii=False) + "\n", "utf-8")
