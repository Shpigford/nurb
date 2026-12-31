"""A fit gets a new version when something new would no longer go together with what is out there, and only then."""

import contextlib
import pathlib

import pytest

from nurb import db, fit_versions, systems

COBBLE = pathlib.Path(__file__).parents[1] / "examples" / "cobble"


@pytest.fixture(autouse=True)
def opened(monkeypatch):
    monkeypatch.setattr(systems, "OPEN", True)


def fit(**more):
    return {"says": "Drops in.", "gives": "tab", "takes": "hole", "steps": {"x": 20, "y": 20}, **more}


def source(fits=None):
    said = {"nurb": 1, "whole": "desk", "base": None, "first": [], "fits": fits or {"edge": fit()}}
    return f"SYSTEM = {said!r}\ndef tab(): pass\ndef hole(): pass\n"


def read(text):
    return systems.read({"system": text}, {})


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    with contextlib.closing(db.connect()) as conn:
        yield conn


def test_a_fit_gets_a_new_number_only_once_it_is_out(conn, monkeypatch):
    project = db.create_project(conn, "Cobble")
    part = db.create_part(conn, project, "cup", "from nurb import *\n")
    looks = {"mark": "a", "version": 1}
    monkeypatch.setattr(fit_versions, "_rows", lambda conn, id: [{"fit": "foot", **looks}] if id == part else [])
    now = lambda: fit_versions.now(conn, project)["foot"]  # noqa: E731
    assert now() == 1
    looks["mark"] = "b"  # still being invented
    assert now() == 1
    fit_versions.handed_out(conn, project, [part])
    fit_versions.handed_out(conn, project, [part])
    assert now() == 1 and fit_versions.out(conn, project, "foot") == {1: "b"}
    looks["mark"] = "c"
    assert now() == 2
    fit_versions.handed_out(conn, project, [part])
    looks["mark"] = "b"  # taken back, so it goes together with the first ones again
    assert now() == 1
    looks["mark"] = "d"
    assert now() == 3
    # A design that came with a number goes on from there.
    looks.update(mark="z", version=7)
    assert fit_versions.of(conn, project, "edge", 7, "z") == 7


def test_nothing_is_written_down_while_it_is_closed(conn, monkeypatch):
    monkeypatch.setattr(systems, "OPEN", False)
    monkeypatch.setattr(fit_versions, "_rows", lambda conn, id: [{"fit": "foot", "mark": "a", "version": 1}])
    project = db.create_project(conn, "Cobble")
    fit_versions.handed_out(conn, project, ["one"])
    assert conn.execute("SELECT COUNT(*) FROM fit_versions").fetchone()[0] == 0


def test_the_number_goes_into_the_copy_that_goes_out():
    text = (COBBLE / "system.py").read_text(encoding="utf-8").replace("two tiles", "two tiles 🧩")
    out = fit_versions.numbered(text, {"foot": 3, "edge": 1})
    fits = systems.read({"system": out}, {})["fits"]
    assert (fits["edge"]["version"], fits["foot"]["version"]) == (1, 3)
    assert out.replace('"version": 3', '"version": 1') == text
    bare = source({"edge": fit(says="Fällt ein.")})
    assert read(fit_versions.numbered(bare, {"edge": 2}))["fits"]["edge"]["version"] == 2
    assert fit_versions.numbered("WALL = 2.0\n", {"edge": 2}) == "WALL = 2.0\n"


def test_an_agent_writes_no_number():
    was = source({"edge": fit(version=2)})
    fit_versions.kept(was, was + "# more\n")
    fit_versions.kept(None, source())
    for before, after in ((was, source({"edge": fit(version=3)})), (was, source()), (None, was)):
        with pytest.raises(systems.Unreadable, match="nurb counts it"):
            fit_versions.kept(before, after)
