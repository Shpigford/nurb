"""Somebody else's program goes on no board before the person said yes to exactly what will run."""

import contextlib
import pathlib

import pytest

from nurb import consent, db, engine_run, mcp_server, share

SIGNALS = {"soil": "board.P1"}
CUBE = "from nurb import *\n\n\n@part\ndef cube(size=10.0):\n    return Box(size, size, size)\n"
CODE = [{"name": "thirsty", "source": "import wiring\nimport watering\n"}, {"name": "watering", "source": "PULSE = 2.0\n"}, {"name": "other", "source": "X = 1\n"}]


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    # The suite answers "no" for every project; here the project's own mark counts.
    monkeypatch.setattr(engine_run, "needs_approval", lambda conn, project: bool(db.get_project(conn, project)["needs_approval"]))
    with contextlib.closing(db.connect()) as conn:
        yield conn


@pytest.fixture
def opened(conn):
    return share.land(conn, {"format": 3, "name": "cube", "source": CUBE, "programs": CODE})[0]


def ask(conn, project, signals=SIGNALS):
    return consent.bundle(conn, project, "thirsty", signals)["ask"]


def yes(conn, project, signals=SIGNALS):
    consent.give(conn, project, "thirsty", signals, consent.bundle(conn, project, "thirsty", signals)["hash"])


def change(conn, project, name, source):
    db.add_revision(conn, next(row["id"] for row in db.programs_of(conn, project) if row["name"] == name), source)


def test_two_yeses_and_then_none(conn, opened):
    assert ask(conn, opened) == "project"
    with pytest.raises(ValueError, match="Approve the project first"):
        yes(conn, opened)
    db.approve_project(conn, opened)
    assert ask(conn, opened) == "code"
    yes(conn, opened)
    assert ask(conn, opened) is None
    assert sorted(consent.bundle(conn, opened, "thirsty", SIGNALS)["files"]) == ["thirsty.py", "watering.py", "wiring.py"]


def test_any_change_to_what_runs_asks_again(conn, opened):
    db.approve_project(conn, opened)
    yes(conn, opened)
    assert ask(conn, opened, {"soil": "board.P2"}) == "code"
    change(conn, opened, "other", "X = 2\n")  # nothing here runs it
    assert ask(conn, opened) is None
    change(conn, opened, "watering", "PULSE = 200.0\n")
    assert ask(conn, opened) == "code"
    change(conn, opened, "watering", "PULSE = 2.0\n")  # the very files they said yes to
    assert ask(conn, opened) is None


def test_a_yes_to_what_is_no_longer_there_is_refused(conn, opened):
    db.approve_project(conn, opened)
    seen = consent.bundle(conn, opened, "thirsty", SIGNALS)["hash"]
    change(conn, opened, "watering", "PULSE = 200.0\n")
    with pytest.raises(ValueError, match="changed while you were looking"):
        consent.give(conn, opened, "thirsty", SIGNALS, seen)
    assert ask(conn, opened) == "code"


def test_ones_own_program_asks_only_as_a_keyboard(conn):
    project = db.create_project(conn, "Plant")
    for program in CODE:
        db.create_part(conn, project, program["name"], program["source"], kind=db.CODE_KIND)
    assert ask(conn, project) is None
    change(conn, project, "watering", "import usb_hid\n")
    assert ask(conn, project) == "keyboard"
    yes(conn, project)
    assert ask(conn, project) is None


def test_a_yes_that_cannot_be_read_is_none(conn, opened):
    db.approve_project(conn, opened)
    yes(conn, opened)
    consent._file().write_text("{broken", encoding="utf-8")
    assert ask(conn, opened) == "code"
    yes(conn, opened)
    assert ask(conn, opened) is None


def test_no_tool_can_say_yes():
    assert "consent" not in pathlib.Path(mcp_server.__file__).read_text(encoding="utf-8")
