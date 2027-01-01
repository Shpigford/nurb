"""How many test processes start on a computer that other checkouts use too."""

import subprocess
import sys

import places
import pytest

pytestmark = pytest.mark.skipif(sys.platform == "win32", reason="places are for Macs and Linux")


@pytest.fixture(autouse=True)
def own_places(monkeypatch, tmp_path):
    monkeypatch.delenv("CI", raising=False)
    monkeypatch.setattr(places.tempfile, "gettempdir", lambda: str(tmp_path))
    monkeypatch.setattr(places.os, "cpu_count", lambda: 8)
    monkeypatch.setattr(places, "_busy", lambda: 0)
    monkeypatch.setattr(places, "_held", [])
    yield
    for place in places._held:
        places.os.close(place)


def test_what_another_run_holds_is_not_free_until_it_ends(tmp_path):
    code = f"""if True:
        import sys, tempfile, os; sys.path.insert(0, {str(places.pathlib.Path(places.__file__).parent)!r}); os.environ.pop('CI', None)
        import places; places.tempfile.gettempdir = lambda: {str(tmp_path)!r}; places.os.cpu_count = lambda: 8; places._busy = lambda: 0
        print(places.take(3), flush=True); sys.stdin.read()"""
    other = subprocess.Popen([sys.executable, "-c", code], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
    try:
        assert other.stdout.readline() == "3\n"
        assert places.take(9) == 1, "four places for eight cores, and three are taken"
    finally:
        other.kill()
        other.wait()
    places.os.close(places._held.pop())
    assert places.take(9) == 4


def test_nobody_waits_and_a_busy_computer_gets_one(monkeypatch):
    monkeypatch.setattr(places, "_busy", lambda: 40)
    assert places.take() == 1


def test_github_keeps_its_own_count(monkeypatch):
    monkeypatch.setenv("CI", "true")
    assert places.take() is None
