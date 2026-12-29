"""Whether a design that was built before is still good (once.py, outline.py)."""

import json
import os
import subprocess
import sys

import outline
import pytest


@pytest.fixture
def small(tmp_path):
    """A repository with two modules, a design, and a map of who used what."""
    source = tmp_path / outline.SOURCE
    source.mkdir(parents=True)
    (tmp_path / "engine/tests").mkdir()
    (source / "one.py").write_text("LIMIT = 3\n\ndef ran():\n    return LIMIT\n\ndef idle():\n    return 0\n")
    (source / "two.py").write_text("from . import one\n\ndef asks():\n    return one.LIMIT\n")
    (tmp_path / "design").mkdir()
    (tmp_path / "design/part.py").write_text("x = 1\n")
    (tmp_path / "read.json").write_text("{}")
    return tmp_path


def test_a_kept_build_counts_only_while_all_it_used_says_the_same(small):
    used = [f"{outline.SOURCE}/one.py::ran", "read.json", "absent.json", "design/"]
    total = lambda: outline.total(used, ["design"], small, small / "cache")  # noqa: E731
    first = total()

    def after(file, old, new):
        path = small / file
        text = path.read_text() if path.exists() else None
        path.write_text(new if old is None else text.replace(old, new))
        try:
            return total() == first
        finally:
            path.unlink() if text is None else path.write_text(text)

    one = f"{outline.SOURCE}/one.py"
    assert total() == first
    assert after(one, "return 0", "return 1"), "a function that never ran"
    assert after(one, "def idle", "def new():\n    return 2\n\ndef idle"), "a new one that nobody calls"
    assert not after(one, "return LIMIT", "return LIMIT + 1")
    assert not after(one, "LIMIT = 3", "LIMIT = 4")
    assert not after(f"{outline.SOURCE}/two.py", "from . import one", "from . import one\none.LIMIT = 9"), "runs when nurb is imported"
    assert not after("design/part.py", "x = 1", "x = 2")
    assert not after("design/new.txt", None, "")
    assert not after("read.json", "{}", "[]")
    assert not after("absent.json", None, "{}")
    assert total() == first


def test_a_design_is_built_once_for_all_runs(tmp_path):
    """In processes of their own, like two runs after another."""
    code = "import sys, time; sys.path.insert(0, 'tests'); import once; r = once.build(once.ROOT / 'engine/tests/wired/tab', 'lid_tab'); print(r['error'], len(r['glb_bytes']))"
    folder = tmp_path / "all"
    said = []
    for run in "ab":
        (tmp_path / run).mkdir()
        env = {**os.environ, "TMPDIR": str(folder), "NURB_TEST_ONCE": str(tmp_path / run), "CI": ""}
        folder.mkdir(exist_ok=True)
        said.append(subprocess.run([sys.executable, "-c", code], cwd=outline.ROOT / "engine", env=env, capture_output=True, text=True, check=True).stdout)
        kept = list(folder.glob("nurb-tests-*/builds/*/*.json"))
        if sys.platform != "win32":
            assert len(kept) == 1
    assert said[0] == said[1] and said[0].startswith("None ")
    if sys.platform != "win32":
        used = json.loads(kept[0].read_text())
        assert "engine/src/nurb/builder.py::glb_with_mesh" in used and "engine/tests/wired/tab/parts/lid_tab.py" in used
