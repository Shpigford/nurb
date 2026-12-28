"""GitHub's machines are shared with the owner's other projects, so every workflow keeps to the same few rules."""

import re
import subprocess
import sys
from pathlib import Path

import pytest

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


def test_quick_tests_follow_the_change():
    changed = "engine/src/nurb/typed.py\nengine/tests/test_gears.py\nengine/src/nurb/topics/electronics.md\nengine/src/nurb/gone.py\nREADME.md\n"
    picked = subprocess.run([sys.executable, ".github/scripts/quick_tests.py"], cwd=ROOT, input=changed, capture_output=True, text=True, check=True).stdout.split()
    assert "tests/test_can_do.py" in picked, "a new guide needs a place on the list of what nurb can do"
    assert {"tests/test_typed_size.py", "tests/test_gears.py", "tests/test_version.py"} <= set(picked)
    assert len(picked) < 14
