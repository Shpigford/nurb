"""Somebody else's program goes on no board before the person said yes to exactly what will run."""

import contextlib
import pathlib
import re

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


def test_anything_nobody_here_made_out_of_it_asks_again(conn, opened):
    db.approve_project(conn, opened)
    yes(conn, opened)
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
    said = pathlib.Path(mcp_server.__file__).read_text(encoding="utf-8")
    assert set(re.findall(r"consent\.(\w+)", said)) == {"from_here"}


def edit(conn, project, name, old, new):
    out = mcp_server.dispatch(conn, "edit_code", {"project_id": project, "name": name, "old_string": old, "new_string": new}, "http://x")
    assert not out.is_error, out.content


def test_what_ones_own_agent_makes_of_it_needs_no_other_yes(conn, opened, monkeypatch):
    monkeypatch.setenv("NURB_ELECTRONICS", "1")
    db.approve_project(conn, opened)
    edit(conn, opened, "watering", "2.0", "3.0")
    assert ask(conn, opened) == "code", "there was no yes to build on"
    yes(conn, opened)
    edit(conn, opened, "watering", "3.0", "1.0")
    edit(conn, opened, "watering", "1.0", "1.5")
    assert ask(conn, opened) is None
    # Another computer's version lands by a sync, which writes it past the agent's tools.
    change(conn, opened, "watering", "PULSE = 900.0\n")
    assert ask(conn, opened) == "code"
    edit(conn, opened, "watering", "900.0", "901.0")
    assert ask(conn, opened) == "code", "made out of what nobody said yes to"
    row = next(r for r in db.programs_of(conn, opened) if r["name"] == "watering")
    assert not mcp_server.dispatch(conn, "restore_revision", {"project_id": opened, "part_name": "watering", "revision": 5}, "http://x").is_error
    assert ask(conn, opened) == ("code" if "900" in next(r["source"] for r in db.programs_of(conn, opened) if r["id"] == row["id"]) else None)
    yes(conn, opened)
    edit(conn, opened, "watering", next(r["source"] for r in db.programs_of(conn, opened) if r["id"] == row["id"]).strip(), "import usb_hid")
    assert ask(conn, opened) == "keyboard", "that one is always said out loud"


def test_a_file_of_theirs_that_nothing_ran_before_asks(conn, opened, monkeypatch):
    monkeypatch.setenv("NURB_ELECTRONICS", "1")
    db.approve_project(conn, opened)
    yes(conn, opened)
    edit(conn, opened, "watering", "PULSE", "import other\nPULSE")
    assert ask(conn, opened) == "code"


def test_wires_moved_here_ask_nothing_and_ones_from_elsewhere_do(conn, opened):
    db.approve_project(conn, opened)
    yes(conn, opened)
    cube = db.parts_of(conn, opened)[0]
    moved = {"soil": "board.P2"}
    with consent.from_here(conn, opened):
        db.add_revision(conn, cube["id"], CUBE + "# the wire goes to 2\n")
    assert ask(conn, opened, moved) is None
    db.add_revision(conn, cube["id"], CUBE + "# by a sync\n")
    assert ask(conn, opened, moved) == "code"
    assert ask(conn, opened) is None, "the very wires they said yes to"


def test_a_yes_doesnt_cover_wires_that_arrived_and_arent_built_yet(conn, opened, monkeypatch):
    from nurb import circuit

    db.approve_project(conn, opened)
    monkeypatch.setattr(circuit, "of_project", lambda conn, project: [{"stale": True}])
    yes(conn, opened)
    assert ask(conn, opened) is None and ask(conn, opened, {"soil": "board.P2"}) == "code"
