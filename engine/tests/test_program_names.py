"""Renaming and deleting a program, and one name on two computers. Nothing is ever dropped."""

import itertools
import time

import pytest
import test_code_tools
from test_code_tools import call, conn, project, rules  # noqa: F401
from test_programs import two  # noqa: F401

from nurb import consent, db, mcp_server, programs, weeks

PLATE = 'from nurb import *\n\n\n@part\ndef cube(size=10.0):\n    """é runs thirsty"""\n    box = Box(size, size, size); runs(clue, "thirsty"); runs(board=x, program=\'thirsty\')\n    return box  # thirsty\n'
MAIN = "import time, watering\nimport watering as w, struct\nfrom watering import Plant as P, PULSE\n\n# watering\nPlant = watering.Plant\nsaid = 'watering'\n"


@pytest.fixture(autouse=True)
def no_builds(monkeypatch):
    monkeypatch.setattr(mcp_server.engine_run, "want_rebuild", lambda *_: None)


def code(conn, project, hidden=False):  # noqa: F811
    return {row["name"]: row["source"] for row in db.programs_of(conn, project, hidden)}


def of(conn, project, name):  # noqa: F811
    return next(row for row in db.programs_of(conn, project) if row["name"] == name)


def design(conn, project):  # noqa: F811
    return db.parts_of(conn, project)[0]


@pytest.fixture
def plant(conn, project):  # noqa: F811
    db.add_revision(conn, design(conn, project)["id"], PLATE)
    call(conn, "save_code", project, name="watering", source="PULSE = 2.0\nclass Plant: pass\n")
    call(conn, "save_code", project, name="thirsty", source=MAIN)
    return project


def test_a_new_name_goes_everywhere_the_old_one_was_meant(conn, plant):  # noqa: F811
    assert call(conn, "rename_code", plant, name="thirsty", new_name="drinks")["renamed"]
    # The words in a comment, a text and the design's description stay.
    assert design(conn, plant)["source"] == PLATE.replace('clue, "thirsty"', 'clue, "drinks"').replace("program='thirsty'", 'program="drinks"')
    call(conn, "rename_code", plant, name="watering", new_name="when")
    changed = code(conn, plant)["drinks"]
    assert changed == "import time, when as watering\nimport when as w, struct\nfrom when import Plant as P, PULSE\n\n# watering\nPlant = watering.Plant\nsaid = 'watering'\n"
    compile(changed, "drinks.py", "exec")
    assert set(code(conn, plant)) == {"drinks", "when"}


@pytest.mark.parametrize("new, why", [("board", "the board uses itself"), ("class", "a word of Python"), ("wiring", "from the wires"), ("cube", "already has"), ("watering", "already has")])
def test_a_name_it_cannot_have_changes_nothing(conn, plant, new, why):  # noqa: F811
    before = code(conn, plant)
    assert why in call(conn, "rename_code", plant, name="thirsty", new_name=new)
    assert code(conn, plant) == before and design(conn, plant)["source"] == PLATE


def test_when_the_text_cannot_tell_nothing_changes(conn, plant):  # noqa: F811
    db.add_revision(conn, design(conn, plant)["id"], PLATE + 'n = "thirsty"\nruns(clue, n)\n')
    for tool, more in (("rename_code", {"new_name": "drinks"}), ("delete_code", {})):
        assert "line 10 of cube" in call(conn, tool, plant, name="thirsty", **more)
    db.add_revision(conn, design(conn, plant)["id"], PLATE)
    db.add_revision(conn, of(conn, plant, "thirsty")["id"], MAIN + "__import__('water' + 'ing')\n")
    assert "line 8 of thirsty" in call(conn, "rename_code", plant, name="watering", new_name="when")
    assert set(code(conn, plant)) == {"thirsty", "watering"}


def test_what_else_runs_says_is_no_name_of_a_program():
    design = 'runs(clue, "thirsty", most={"pump": (3, 7)}, says=SAYS, tries=("Lift it.", "It beeps."))\n'
    assert programs.run_by(design, "thirsty") and not programs.run_by(design, "watering")
    assert 'runs(clue, "drinks", most=' in programs.with_new_name(design, "thirsty", "drinks", True)
    assert programs.run_by('runs(clue, program="thirsty")', "thirsty")
    with pytest.raises(programs.Unsure):
        programs.run_by("runs(clue, **more)", "thirsty")


def test_only_a_program_nothing_uses_is_deleted_and_a_message_brings_it_back(conn, plant):  # noqa: F811
    message = db.add_message(conn, plant, "user", "start again", {})
    assert "cube still runs thirsty" in call(conn, "delete_code", plant, name="thirsty")
    assert "thirsty still imports watering" in call(conn, "delete_code", plant, name="watering")
    db.add_revision(conn, design(conn, plant)["id"], test_code_tools.CUBE)
    old = of(conn, plant, "thirsty")["id"]
    assert call(conn, "delete_code", plant, name="thirsty")["deleted"] == "thirsty"
    assert set(code(conn, plant)) == {"watering"} and code(conn, plant, hidden=True) == {f"thirsty_{old[:8]}": MAIN}
    assert "programs" in call(conn, "get_project", plant) and "no program called" in call(conn, "edit_code", plant, name="thirsty", old_string="a", new_string="b")

    mcp_server.guard_files, was = (lambda *_: None), mcp_server.guard_files
    try:
        assert mcp_server.rewind(conn, plant, message, 1)["restored"] == ["cube", "thirsty"]
    finally:
        mcp_server.guard_files = was
    assert of(conn, plant, "thirsty")["id"] == old and code(conn, plant)["thirsty"] == MAIN
    assert [r["note"] for r in db.list_revisions(conn, old)][:2] == ["Restored rev 1", "Deleted"]


def test_a_deleted_programs_name_is_free_and_stays_with_whoever_has_it(conn, project):  # noqa: F811
    call(conn, "save_code", project, name="thirsty", source="X = 1\n")
    message = db.add_message(conn, project, "user", "another one", {})
    first = of(conn, project, "thirsty")["id"]
    call(conn, "delete_code", project, name="thirsty")
    call(conn, "save_code", project, name="thirsty", source="X = 2\n")
    mcp_server.rewind(conn, project, message, 1)
    assert code(conn, project) == {"thirsty": "X = 2\n", f"thirsty_{first[:8]}": "X = 1\n"}


def test_going_back_over_a_new_name_keeps_the_new_name(conn, plant, monkeypatch):  # noqa: F811
    monkeypatch.setattr(mcp_server, "guard_files", lambda *_: None)
    message = db.add_message(conn, plant, "user", "call it drinks", {})
    call(conn, "rename_code", plant, name="thirsty", new_name="drinks")
    call(conn, "rename_code", plant, name="watering", new_name="when")
    db.add_revision(conn, design(conn, plant)["id"], test_code_tools.CUBE)
    mcp_server.rewind(conn, plant, message, 1)
    assert 'runs(clue, "drinks")' in design(conn, plant)["source"] and "when as watering" in code(conn, plant)["drinks"]


# ---------------------------------------------------------------- two computers, one name


IDS = {"studio": "b" * 32, "laptop": "a" * 32, "shed": "c" * 32}


@pytest.mark.parametrize("computers", [("studio", "laptop"), ("studio", "laptop", "shed")])
@pytest.mark.parametrize("same", [False, True])
def test_every_order_of_syncing_ends_the_same(two, monkeypatch, computers, same):  # noqa: F811
    on, synced, _ = two
    ends = []
    for n, order in enumerate(itertools.permutations(computers)):
        project = db.create_project(on("studio"), f"Plant {n}", folder=True)  # noqa: F811
        for name in ("studio", *computers, "studio"):
            synced(name)
        ids = {}
        for name in computers:
            ids[name] = db.create_part(on(name), project, "thirsty", "X = 1\n" if same else f"X = {name!r}\n", kind=db.CODE_KIND)
        for _ in range(2):
            for name in order:
                assert synced(name)["problems"] == []
        first = min(ids.values())
        want = {("thirsty" if i == first else f"thirsty_{i[:8]}", "X = 1\n" if same else f"X = {name!r}\n") for name, i in ids.items()}
        for name in order:
            assert set(code(on(name), project).items()) == want, (order, name)
        ends.append(len(want))
        db.delete_project(on("studio"), project)
        for name in (*computers, *computers):
            synced(name)
    assert set(ends) == {len(computers)}


def test_neither_goes_on_a_board_until_somebody_chose_and_then_everywhere(two):  # noqa: F811
    on, synced, _ = two
    project = db.create_project(on("studio"), "Plant", folder=True)  # noqa: F811
    synced("studio"), synced("laptop")
    a = db.create_part(on("studio"), project, "thirsty", "PULSE = 2\n", kind=db.CODE_KIND)
    b = db.create_part(on("laptop"), project, "thirsty", "PULSE = 20\n", kind=db.CODE_KIND)
    synced("studio"), synced("laptop"), synced("studio")
    here = on("studio")
    first, second = sorted([a, b])
    sources = {a: "PULSE = 2\n", b: "PULSE = 20\n"}
    other = f"thirsty_{second[:8]}"
    assert code(here, project) == {"thirsty": sources[first], other: sources[second]}
    assert ("fail", "two_versions") in rules(programs.check("thirsty", code(here, project)))
    assert consent.bundle(here, project, "thirsty", {})["ask"] == "which"
    with pytest.raises(ValueError, match="which one counts"):
        consent.give(here, project, "thirsty", {}, consent.bundle(here, project, "thirsty", {})["hash"])

    db.choose_program(here, project, "thirsty", other)
    assert code(here, project) == {"thirsty": sources[second]} and len(code(here, project, hidden=True)) == 1
    synced("studio"), synced("laptop"), synced("studio")
    for name in ("studio", "laptop"):
        assert code(on(name), project) == {"thirsty": sources[second]}, name
        assert programs.check("thirsty", code(on(name), project)) == []


@pytest.mark.parametrize("rename_first", [True, False])
def test_a_rename_here_and_an_edit_there(two, rename_first):  # noqa: F811
    on, synced, _ = two
    project = db.create_project(on("studio"), "Plant", folder=True)  # noqa: F811
    program = db.create_part(on("studio"), project, "thirsty", "X = 1\n", kind=db.CODE_KIND)
    synced("studio"), synced("laptop")
    renaming, editing = ("studio", "laptop") if rename_first else ("laptop", "studio")
    db.rename_program(on(renaming), program, "drinks") if rename_first else db.add_revision(on(editing), program, "X = 2\n")
    time.sleep(0.01)  # a stamp counts in milliseconds
    db.add_revision(on(editing), program, "X = 2\n") if rename_first else db.rename_program(on(renaming), program, "drinks")
    for _ in range(2):
        synced("studio"), synced("laptop")
    for name in ("studio", "laptop"):
        assert code(on(name), project) == {"drinks": "X = 2\n" if rename_first else "X = 1\n"}, name
        # Whichever text is in force, the other one is in its history.
        assert {row["source"] for row in on(name).execute("SELECT source FROM part_revisions WHERE part_id = ?", (program,))} == {"X = 1\n", "X = 2\n"}


def test_the_agent_chooses_what_the_person_said(conn, project):  # noqa: F811
    db.create_part(conn, project, "thirsty", "X = 1\n", kind=db.CODE_KIND)
    db.create_part(conn, project, "thirsty_0123abcd", "X = 2\n", kind=db.CODE_KIND)
    assert "choose one of thirsty, thirsty_0123abcd" in call(conn, "choose_code", project, name="thirsty", keep="water")
    assert call(conn, "choose_code", project, name="thirsty", keep="thirsty_0123abcd")["passed"]
    assert code(conn, project) == {"thirsty": "X = 2\n"}
    assert "nothing to choose" in call(conn, "choose_code", project, name="thirsty", keep="thirsty")


# ---------------------------------------------------------------- History


@pytest.fixture
def client(conn):  # noqa: F811
    import threading

    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import serve

    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    return TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")]))


def test_a_programs_versions_stand_in_the_history_of_the_design_that_runs_it(conn, plant, client):  # noqa: F811
    part = design(conn, plant)["id"]
    call(conn, "edit_code", plant, name="watering", old_string="2.0", new_string="1.0", note="Waters for 1 second")
    other = db.create_part(conn, plant, "lid", test_code_tools.CUBE.replace("cube", "lid"))
    rows = client.get(f"/api/parts/{part}/revisions").json()["revisions"]
    # Newest first, the design's own among them, each with whose it is.
    assert [(row.get("program"), row["change"]) for row in rows if row.get("program")] == [
        ("watering", "Code: waters for 1 second"), ("watering", "Code: watering, first version"), ("thirsty", "Code: thirsty, first version")]
    # The two of watering were made for one message, so they stay together. The design's own two came before.
    assert rows[0]["group"] == rows[1]["group"] and len(rows) == 5 and not any(row.get("program") for row in rows[3:])
    # A design that runs none has none, and the program is nobody else's to restore.
    assert not any(row.get("program") for row in client.get(f"/api/parts/{other}/revisions").json()["revisions"])
    first = rows[1]["id"]
    assert client.get(f"/api/parts/{other}/revisions/{first}").status_code == 404
    assert client.post(f"/api/parts/{other}/revisions/{first}/restore", json={}).status_code == 404

    view = client.get(f"/api/parts/{part}/revisions/{first}").json()
    assert (view["program"], view["source"], "can_compare" in view) == ("watering", "PULSE = 2.0\nclass Plant: pass\n", False)
    before = design(conn, plant)["current_revision_id"]
    back = client.post(f"/api/parts/{part}/revisions/{first}/restore", json={"expected_revision_id": before})
    assert back.status_code == 200 and back.json()["program"] == "watering"
    assert "2.0" in code(conn, plant)["watering"] and design(conn, plant)["current_revision_id"] == before
    assert client.post(f"/api/parts/{part}/revisions/{first}/restore", json={}).status_code == 400  # it says that already


def test_a_new_name_is_one_row_in_history(conn, plant, client):  # noqa: F811
    part = design(conn, plant)["id"]
    said = lambda: [row["change"] for row in client.get(f"/api/parts/{part}/revisions").json()["revisions"] if "renamed" in (row["change"] or "")]  # noqa: E731
    call(conn, "rename_code", plant, name="watering", new_name="when", note="A better word")
    assert said() == ["Code: when renamed from watering"]
    call(conn, "rename_code", plant, name="thirsty", new_name="drinks")
    assert said() == ["thirsty renamed to drinks", "Code: when renamed from watering"]


@pytest.mark.parametrize("ours", [True, False])
def test_a_program_stays_this_computers_after_a_new_name_and_a_step_back(conn, plant, ours):  # noqa: F811
    """Where no walls hold a program, the pretend week runs only what was written here. What nurb rewrites is as much ours as it was."""
    row = of(conn, plant, "thirsty")
    program, first, message = row["id"], row["current_revision_id"], db.add_message(conn, plant, "user", "Before", {})

    def only_the_first():
        weeks._written().unlink(missing_ok=True)
        if ours:
            weeks.wrote(program, MAIN)

    def now():
        source = code(conn, plant)["thirsty"]
        assert "when as watering" in source
        return weeks.written_here(program, source)

    assert weeks.written_here(program, MAIN)  # as save_code leaves it
    only_the_first()
    call(conn, "rename_code", plant, name="watering", new_name="when")
    assert now() is ours
    for back in (lambda: db.restore_program(conn, program, first), lambda: db.rewind_project(conn, plant, message)):
        db.add_revision(conn, program, "X = 1\n")
        only_the_first()
        back()
        assert now() is ours
