"""A system of one's own that stands on somebody else's: a holder on Cobble, with blocks that go into it."""

import json

import pytest
from test_joining import ben  # noqa: F401  (a fixture)
from test_others import site  # noqa: F401  (a fixture)
from test_plate import conn  # noqa: F401  (a fixture)
from test_system_desk import COBBLE, cobble, library, worker  # noqa: F401  (fixtures)
from test_system_open import cobble as public  # noqa: F401  (a fixture)
from test_system_open import take

from nurb import db, engine_run, mcp_server, private_line, serve, system_desk, system_on, system_open, system_start, systems, wholes

OWN = '''from build123d import *
from nurb.systems import fit_at, room

WIDE = 24.0

SYSTEM = {
    "nurb": 1, "whole": "desk", "first": ["holder"], "base": None,
    "fits": {
        "slot": {
            "says": "A block drops into the holder.", "gives": "block", "takes": "block_hole", "around": "wall", "comes": "gives",
            "steps": {"x": "WIDE"}, "goes_in": "-z", "stays": "weight", "room": {"start": 0.3, "by": 0.05, "of": "gap"},
        },
    },
}


def block():
    return Pos(0, 0, -5) * Box(14 - 2 * room("slot"), 14 - 2 * room("slot"), 10)


def block_hole():
    return Pos(0, 0, -4.5) * Box(14, 14, 11)


def wall():
    return Pos(0, 0, -8) * Box(WIDE, WIDE, 16)
'''
HOLDER = '''from nurb import *
from nurb.systems import fit_at
from base_cobble import FLOOR, STEP, stand
from system import WIDE, block_hole


@part
def holder():
    body = Pos(2 * STEP, STEP, 12) * Box(4 * STEP - 2, 2 * STEP - 2, 24)
    for n in (0, 1):
        body -= Pos(28 + n * WIDE, STEP, 24) * block_hole()
    body = stand(body, 4, 2)
    return fit_at(body, "slot", "takes", (28, STEP, 24), count=(2, 1))
'''
BLOCK = '''from nurb import *
from nurb.systems import fit_at
from system import block


@part
def bit_block():
    return fit_at(Pos(0, 0, 9) * Box(20, 20, 18) + block(), "slot", "gives", (0, 0, 0))
'''


@pytest.fixture
def begun(systems_open, public, site, conn, monkeypatch):  # noqa: F811
    monkeypatch.setattr(mcp_server.engine_run, "needs_approval", lambda conn, project_id: False)
    return take(site, conn, public[0], "base")["project_id"], public[0]


def test_it_begins_as_a_project_of_its_own_on_what_came(begun, site, conn):  # noqa: F811
    project, theirs = begun
    rows = {row["name"]: row for row in db.parts_of(conn, project)}
    assert set(rows) == {"base_cobble", "tile", "cobble_fit_test"} and db.get_project(conn, project)["name"] == "My system on Cobble"
    assert "from base_cobble import" in rows["tile"]["source"] and "def cobble_fit_test(" in rows["cobble_fit_test"]["source"]
    link = system_on.below(conn, project)
    assert (link["system"], link["title"], link["version"]) == (theirs, "Cobble", 1) and system_desk.other(conn, project) is None
    assert serve._project(conn, project)["stands_on"] == "Cobble"  # beside its first chat
    # Nothing in it is their own yet, so it is no system to show or to publish.
    assert wholes.of(conn, project) is None and system_desk._of(conn, project) is None
    assert system_start.told(conn, db.get_project(conn, project))["new_system"]["file"] == "base_cobble.py"
    _, told = engine_run.run_build(conn, rows["tile"]["id"])
    assert told["error"] is None and {row["fit"] for row in told["stats"]["fits"]} == {"cobble.edge", "cobble.foot"}
    # Another way to make parts for theirs stays a project of its own.
    assert take(site, conn, theirs, "make")["project_id"] != project


def test_what_goes_out_names_both_and_owes_the_credit(begun, conn):  # noqa: F811
    project, theirs = begun
    db.create_part(conn, project, "system", system_on.based(conn, project, OWN), kind="module")
    system = system_desk._of(conn, project)
    assert system["base"] == {"name": "Cobble", "how": "system", "id": theirs, "version": 1} and list(system["fits"]) == ["slot", "cobble.edge", "cobble.foot"]
    ids = {name: db.create_part(conn, project, name, source) for name, source in (("holder", HOLDER), ("bit_block", BLOCK))}
    for id in ids.values():
        _, told = engine_run.run_build(conn, id)
        assert told["error"] is None, told["error"]
        assert not [one for one in told["findings"] if one["rule"].startswith("fit_")], told["findings"]
    parts, first = system_desk.parts_of(conn, project, system)
    assert [(one.row["name"], one.fits) for one in (*first, *parts)] == [("holder", {"cobble.foot": 1, "slot": 1}), ("bit_block", {"slot": 1})]
    for id in ids.values():
        system_desk.ready(conn, project, id)
    words = {"title": "Bitstand", "license": "CC-BY-4.0", "built": True}
    whole, block = (json.loads(row.packed.raw) for row in system_desk.rows(conn, project, system, "S" * 10, words, [ids["bit_block"]]))
    assert whole["for"] == {"system": theirs, "fits": {"foot": 1}} and whole["system"]["fits"] == {"slot": 1, "cobble.edge": 1, "cobble.foot": 1}
    # Published by itself, away from the system, it owes the same.
    had = system_desk._ready[project][ids["holder"]]
    assert [(one["id"], one["host"], one["license"]) for one in had.sources] == [(theirs, system_desk.netloc(system_on.below(conn, project)["host"]), "CC-BY-4.0")]
    assert whole["from"] == block["from"] == [{"id": theirs, "version": 1}] and block["for"]["system"] == "S" * 10
    # Theirs may not be sold, so neither may this.
    conn.execute("UPDATE system_links SET license = 'CC-BY-NC-4.0' WHERE project_id = ?", (project,))
    with pytest.raises(ValueError, match="nobody may sell"):
        system_desk.rows(conn, project, system, "S" * 10, words, [ids["bit_block"]])


def test_their_file_goes_by_another_name_everywhere():
    assert system_on._imports("from system import A, B\nimport other\n", "system", "base_x") == "from base_x import A, B\nimport other\n"
    assert system_on._imports("import system\n\nsystem.A\n", "system", "base_x") == "import base_x as system\n\nsystem.A\n"
    assert system_on._imports("import system as s\n", "system", "base_x") == "import base_x as s\n"
    assert [system_on.short(one) for one in ("Cobble", "My Desk!", "42 grid", "Ü")] == ["cobble", "my_desk", "s42_grid", "s"]


def test_a_third_system_on_top_is_refused_in_words(begun, public, site, conn, monkeypatch):  # noqa: F811
    real = system_open._fetched
    monkeypatch.setattr(system_open, "_fetched", lambda *args: (lambda said, listed, design: (said, listed, {**design, "modules": [*design["modules"], {"name": "base_oak", "source": "A = 1\n"}]}))(*real(*args)))
    before = conn.execute("SELECT count(*) FROM projects").fetchone()[0]
    with pytest.raises(private_line.No, match="stands on another system itself"):
        take(site, conn, public[0], "base")
    assert conn.execute("SELECT count(*) FROM projects").fetchone()[0] == before


def test_a_part_that_came_with_the_base_means_its_foot(tmp_path):
    fits = {"file": "system", "fits": {"foot": 1, "cobble.foot": 2}}
    (tmp_path / "tile.py").write_text("from base_cobble import stand\n")
    (tmp_path / "holder.py").write_text("from base_cobble import stand\nfrom system import wall\n")
    assert systems._named(fits, "foot", str(tmp_path / "tile.py")) == "cobble.foot" and systems._named(fits, "foot", str(tmp_path / "holder.py")) == "foot"


def test_one_foot_means_the_file_that_asks():
    fits = {"fits": {"foot": 1, "cobble.foot": 2, "cobble.edge": 3}}
    named = lambda name, asks: systems._named(fits, name, asks)  # noqa: E731
    assert (named("foot", "holder"), named("foot", "base_cobble"), named("edge", "tile"), named("cobble.foot", "holder"), named("lid", "x")) == ("foot", "cobble.foot", "cobble.edge", "cobble.foot", "lid")
