"""Which tests a change touches (picked.py)."""

import subprocess

import outline
import picked
import pytest
from test_once import small  # noqa: F401

MODULE = '''"""What it is."""
from .other import thing

LIMIT = 3
DOUBLE = LIMIT * 2

@rule("a")
def judge(x=LIMIT):
    def inner():
        return DOUBLE
    return inner()

class Box:
    sides = 4
    def area(self):
        return self.sides

if LIMIT:
    def late():
        return 1
'''


@pytest.mark.parametrize("old, new, functions, names", [
    ("return DOUBLE", "return 7", {"judge"}, set()),
    ("return self.sides", "return 5", {"Box.area"}, set()),
    ("return 1", "return 2", {"late"}, {"late"}),
    ("LIMIT = 3", "LIMIT = 4", set(), {"LIMIT", "DOUBLE", "late"}),
    ("sides = 4", "sides = 6", set(), {"Box", "sides"}),
    ('@rule("a")', '@rule("b")', {"judge"}, {"judge"}),
    ('"""What it is."""', '"""Something else."""', set(), set()),
    ("class Box:", "def fresh():\n    return 1\n\nclass Box:", {"fresh"}, set()),
])
def test_a_change_is_told_by_what_it_is_in(old, new, functions, names):
    assert old in MODULE
    assert picked.changed_names(MODULE, MODULE.replace(old, new, 1)) == (functions, names)


def test_a_change_brings_the_tests_that_use_it(small, monkeypatch):
    monkeypatch.setattr(picked, "ROOT", small)
    git = lambda *args: subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@t", *args], cwd=small, check=True, capture_output=True)  # noqa: E731
    git("init", "-q")
    git("add", "-A")
    git("commit", "-qm", "x")
    one, two = f"{outline.SOURCE}/one.py", f"{outline.SOURCE}/two.py"
    tests = {f"engine/tests/test_a.py::{name}": used for name, used in {
        "runs": {f"{one}::ran"}, "idles": {f"{one}::idle"}, "asks": {f"{two}::asks"}, "reads": {"read.json"}, "lists": {"design/"}}.items()}
    picked.write(tests, small / "map.gz")
    known = picked.Map(small / "map.gz")
    assert known.tests.keys() == tests.keys()

    def brings(file, old, new):
        path = small / file
        text = path.read_text() if path.exists() else None
        path.write_text(new if old is None else text.replace(old, new))
        score = picked.picked([file], "HEAD", None, known)
        path.unlink() if text is None else path.write_text(text)
        return {test.split("::")[1] for test in score if "::" in test}

    assert brings(one, "return 0", "return 1") == {"idles"}
    assert brings(one, "LIMIT = 3", "LIMIT = 4") == {"runs", "asks"}, "whoever speaks of it, in other modules too"
    assert brings("read.json", "{}", "[]") == {"reads"}
    assert brings("design/new.py", None, "") == {"lists"}
