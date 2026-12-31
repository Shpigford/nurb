"""GitHub's machines are shared with the owner's other projects, so every workflow keeps to the same few rules."""

import json
import re
import subprocess
import sys
import types
from pathlib import Path

import pytest
import shares

ROOT = Path(__file__).parents[2]
WORKFLOWS = sorted((ROOT / ".github/workflows").glob("*.yml"))
ON_PULLS = [w for w in WORKFLOWS if "\n  pull_request:" in w.read_text("utf-8")]


@pytest.mark.parametrize("workflow", ON_PULLS, ids=lambda w: w.stem)
def test_a_closed_pull_request_ends_its_runs(workflow):
    text = workflow.read_text("utf-8")
    types = re.search(r"\n  pull_request:\n    types: \[(.*)\]", text)
    assert types and "closed" in types[1], "without `closed`, the runs of a merged pull request go on"
    # The ref of a merged pull request is main, so a group by ref would end main's round instead.
    assert re.search(r"\n  group: \S+-\$\{\{ github\.event\.pull_request\.number \|\| ", text)
    assert "\n  cancel-in-progress: ${{ github.event_name == 'pull_request' }}" in text
    assert "github.event.action != 'closed'" in text, "the run that ends the others does nothing itself"


@pytest.mark.parametrize("workflow", ON_PULLS, ids=lambda w: w.stem)
def test_macs_and_windows_wait_for_the_label(workflow):
    text = workflow.read_text("utf-8")
    if re.search(r"windows-20|macos-\d|xcode-", text):
        assert "'full-round'" in text and "labeled" in text


@pytest.mark.parametrize("workflow", WORKFLOWS, ids=lambda w: w.stem)
def test_a_push_counts_only_on_main(workflow):
    text = workflow.read_text("utf-8")
    assert "\n  push:" not in text or "\n  push:\n    branches: [main]\n" in text


@pytest.mark.parametrize("workflow", WORKFLOWS, ids=lambda w: w.stem)
def test_nothing_waits_for_hours(workflow):
    text = workflow.read_text("utf-8")
    assert text.count("timeout-minutes:") >= text.count("runs-on:"), "a job without a time limit"
    assert "actions/checkout" not in text or "\n  GIT_HTTP_LOW_SPEED_TIME:" in text


@pytest.mark.parametrize("workflow", WORKFLOWS, ids=lambda w: w.stem)
def test_nothing_that_only_loads_holds_a_release(workflow):
    """A server of GitHub's or somebody else's goes silent or slow now and then. Every step that loads has a limit of its own."""
    text = workflow.read_text("utf-8")
    steps = re.split(r"\n      - ", text)[1:]
    for step in steps:
        if "uses: " in step:
            assert "timeout-minutes: " in step, step
        for line in step.splitlines():
            if re.search(r"(run: |^ +)(npm ci|uv sync|cargo install|gh release download|sdkmanager)", line):
                raise AssertionError(f"without .github/scripts/again.py: {line}")
    checkouts = [step for step in steps if "uses: actions/checkout@" in step]
    assert len(checkouts) in (0, 3), "a checkout has three tries, and the other jobs take them by their names"


def test_a_command_that_hangs_or_fails_runs_again(tmp_path):
    again, log = ROOT / ".github/scripts/again.py", tmp_path / "log"
    program = f"import pathlib, sys, time; p = pathlib.Path({str(log)!r}); n = len(p.read_text()) if p.exists() else 0; p.write_text('x' * (n + 1)); "

    def run(seconds, then):
        log.unlink(missing_ok=True)
        done = subprocess.run([sys.executable, again, str(seconds), sys.executable, "-c", program + then], capture_output=True, text=True, timeout=60)
        return done.returncode, len(log.read_text())

    assert run(30, "sys.exit(0)") == (0, 1)
    assert run(30, "sys.exit(0 if n else 7)") == (0, 2)
    assert run(30, "sys.exit(7)") == (7, 3)
    assert run(3, "time.sleep(0 if n else 50)") == (0, 2)


def test_quick_tests_follow_the_change():
    changed = "engine/src/nurb/typed.py\nengine/tests/test_gears.py\nengine/src/nurb/topics/electronics.md\nengine/src/nurb/gone.py\nREADME.md\n"
    picked = subprocess.run([sys.executable, ".github/scripts/quick_tests.py"], cwd=ROOT, input=changed, capture_output=True, text=True, check=True).stdout.split()
    assert "tests/test_can_do.py" in picked, "a new guide needs a place on the list of what nurb can do"
    assert {"tests/test_typed_size.py", "tests/test_gears.py", "tests/test_version.py"} <= set(picked)
    assert len(picked) < 14


def test_quick_tests_also_bring_what_ran_the_change(tmp_path):
    only = tmp_path / "only.json"
    ask = [sys.executable, ".github/scripts/quick_tests.py", "HEAD", str(only)]
    files = subprocess.run(ask, cwd=ROOT, input="engine/src/nurb/printers.toml\n", capture_output=True, text=True, check=True).stdout.split()
    runs, known = json.loads(only.read_text("utf-8"))
    assert any("::" in test for test in runs), "no name leads from this file to a test"
    assert {test.split("::")[0].removeprefix("engine/") for test in runs} == set(files) and len(known) > 1000


def test_only_a_change_that_touches_very_much_takes_more_machines(tmp_path):
    """The first one waits for none of the others, so a small change is through as soon as ever."""
    times = json.loads(shares.FILE.read_text("utf-8"))["linux"]["tests"]
    slow = [f"engine/tests/{name}" for name in sorted(times, key=times.get, reverse=True)]
    assert shares.machines(["engine/tests/test_version.py"], []) == 1
    assert 1 < shares.machines(slow[:40], slow) <= shares.machines(slow, slow) == 6
    only = tmp_path / "only.json"
    only.write_text(json.dumps([slow, slow]), "utf-8")
    said = subprocess.run([sys.executable, ".github/scripts/quick_tests.py", "--machines", str(only)], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    assert said.strip() == "6"
    assert "PYTHONHASHSEED=0 python3 .github/scripts/quick_tests.py" in (ROOT / ".github/scripts/quick.sh").read_text("utf-8"), "without it the machines pick different tests"


def test_every_test_runs_on_one_machine():
    """However many machines there are: none is left out, none runs twice, and what shares an expensive setup stays together."""
    mark = lambda name: types.SimpleNamespace(args=[name])  # noqa: E731
    items = [types.SimpleNamespace(nodeid=f"tests/test_{file}.py::test_{n}", get_closest_marker=lambda _, file=file: mark(file) if file == "shop" else None) for file in ("serve_read_only", "shop", "gears", "new") for n in range(40)]
    times = {"files": {"test_gears.py": 2.0}, "tests": {"test_gears.py::test_3": 30.0}}
    parts = shares.split(items, 7, times)
    names = [item.nodeid for part in parts for item in part]
    assert sorted(names) == sorted(item.nodeid for item in items)
    assert [n for n, part in enumerate(parts) if any("serve_read_only" in item.nodeid for item in part)] == [0]
    assert sum(any("shop" in item.nodeid for item in part) for part in parts) == 1
    here = {path.name for path in Path(__file__).parent.glob("test_*.py")}
    assert shares.SAME_ON_WINDOWS <= here, "a file that is gone or has another name"
