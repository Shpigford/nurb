"""A project keeps the programs for its boards: nothing of one is lost or mixed up, and none is ever run."""

import contextlib
import json
import sqlite3

import pytest

from nurb import circuit, db, engine_run, family, folder, materialize, mcp_server, programs, publication, requirements, saved_sizes, share, sync

CUBE = "from nurb import *\n\n\n@part\ndef cube(size=10.0):\n    return Box(size, size, size)\n"
# Running or importing this anywhere fails the test that holds it.
THIRSTY = 'import wiring\nfrom watering import Plant\n\nraise SystemExit("a program ran on the computer")\n'
WATERING = "class Plant:\n    pass\n"


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    with contextlib.closing(db.connect()) as conn:
        yield conn


def plant(conn, folder=True):
    project = db.create_project(conn, "Plant", folder=folder)
    part = db.create_part(conn, project, "cube", CUBE)
    ids = {name: db.create_part(conn, project, name, source, kind=db.CODE_KIND) for name, source in (("thirsty", THIRSTY), ("watering", WATERING))}
    return project, part, ids


def code(conn, project):
    return {row["name"]: row["source"] for row in db.programs_of(conn, project)}


def test_a_program_is_no_part_of_a_design(conn):
    project = db.create_project(conn, "Plant", folder=True)
    part = db.create_part(conn, project, "cube", CUBE)
    row = db.parts_of(conn, project)[0]

    def seen():
        return (
            materialize.digest(conn, project), requirements.input_digest(conn, row), family.version(conn, project), saved_sizes._files(conn, project, row["name"]),
            engine_run._build_key(conn, row, {}, None, None, None), [r["name"] for r in db.parts_of(conn, project)],
        )

    before = seen()
    program = db.create_part(conn, project, "thirsty", THIRSTY, kind=db.CODE_KIND)
    db.add_revision(conn, program, WATERING)
    assert seen() == before
    assert db.parts_of(conn, project)[0]["id"] == part


def test_a_build_never_finds_a_program(conn, tmp_path):
    project, part, _ = plant(conn)
    root = materialize.materialize(conn, project, into=tmp_path / "out")
    assert sorted(p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()) == ["measurements.toml", "parts/cube.py"]
    engine_run.run_build(conn, part)
    assert db.latest_run(conn, part)["status"] == "ok"


def test_a_message_takes_the_design_and_its_program_back_together(conn):
    project, part, ids = plant(conn)
    message = db.add_message(conn, project, "user", "make it bigger", {})
    db.add_revision(conn, part, CUBE.replace("10.0", "20.0"))
    db.add_revision(conn, ids["thirsty"], THIRSTY + "# later\n")
    later = db.create_part(conn, project, "buttons", WATERING, kind=db.CODE_KIND)

    said = mcp_server.rewind(conn, project, message, 1)

    assert said["restored"] == ["cube", "thirsty"] and said["made_later"] == ["buttons"]
    assert code(conn, project)["thirsty"] == THIRSTY and db.parts_of(conn, project)[0]["source"] == CUBE
    # Going back is a revision too, so it can be undone, and one made since is left alone.
    history = db.list_revisions(conn, ids["thirsty"])
    assert [r["note"] for r in history] == ["Restored rev 1", None, None]
    assert db.get_revision(conn, ids["thirsty"], history[1]["id"])["source"].endswith("# later\n")
    assert len(db.list_revisions(conn, later)) == 1


def test_going_back_over_a_program_alone_builds_nothing(conn, monkeypatch):
    project, _, ids = plant(conn)
    message = db.add_message(conn, project, "user", "water less", {})
    db.add_revision(conn, ids["thirsty"], WATERING)
    monkeypatch.setattr(mcp_server, "guard_files", lambda *_: pytest.fail("a program was checked by a build"))
    assert mcp_server.rewind(conn, project, message, 1)["rebuilding"] == []
    assert code(conn, project)["thirsty"] == THIRSTY


def test_out_to_a_folder_and_back(conn, tmp_path):
    project, _, _ = plant(conn)
    root = folder.checkout(conn, project, tmp_path / "Plant")
    assert (root / "code" / "thirsty.py").read_text(encoding="utf-8") == THIRSTY
    (root / "code" / "wiring.py").write_text(programs.wiring_py({"soil": "board.P1"}), encoding="utf-8")
    (root / "code" / "notes.txt").write_text("dry is 1.9 V", encoding="utf-8")

    back, parts = folder.import_folder(conn, root)

    assert parts == 1 and code(conn, back) == {"thirsty": THIRSTY, "watering": WATERING}
    assert [row["path"] for row in db.project_files_of(conn, back)] == ["code/notes.txt"]
    assert db.get_project(conn, back)["needs_approval"]


def test_the_file_with_the_pins_goes_out_and_is_not_taken_back(conn, tmp_path, monkeypatch):
    project, _, _ = plant(conn)
    boards = [{"device": "clue", "code": "thirsty", "signals": {"soil": "board.P1"}}]
    monkeypatch.setattr(circuit, "of_project", lambda conn, project: [{"part": "cube", "programs": boards}])
    root = folder.checkout(conn, project, tmp_path / "One")
    assert (root / "code" / "wiring.py").read_text(encoding="utf-8").endswith("import board\n\nSOIL = board.P1\n")

    boards.append({"device": "clue", "code": "watering", "signals": {"soil": "board.P2"}})
    root = folder.checkout(conn, project, tmp_path / "Two")
    assert sorted(p.name for p in (root / "code").iterdir()) == ["thirsty.py", "watering.py", "wiring_clue.py", "wiring_cube_clue.py"]
    back, _ = folder.import_folder(conn, root)
    assert code(conn, back) == {"thirsty": THIRSTY, "watering": WATERING} and not list(db.project_files_of(conn, back))


@pytest.mark.parametrize("why", ["a part imports it", "a part reads it", "its wiring.py is somebody's own", "its name is the board's", "it can't be read"])
def test_a_folder_that_is_not_for_a_board_imports_as_it_always_has(conn, tmp_path, why):
    root = tmp_path / "Old"
    (root / "parts").mkdir(parents=True)
    (root / "code").mkdir()
    name, content, cube = "helper", b"X = 1\n", CUBE
    if why == "a part imports it":
        cube = "from code.helper import X\n" + CUBE
    elif why == "a part reads it":
        cube = CUBE + '\nWORDS = open("code/helper.py").read()\n'
    elif why == "its wiring.py is somebody's own":
        (root / "code" / "wiring.py").write_bytes(b"PIN = 3\n")
    elif why == "its name is the board's":
        name = "boot"
    else:
        content = b"\xff\xfe"
    (root / "parts" / "cube.py").write_text(cube, encoding="utf-8")
    (root / "code" / f"{name}.py").write_bytes(content)

    project, _ = folder.import_folder(conn, root)

    assert code(conn, project) == {}
    assert {row["path"]: row["content"] for row in db.project_files_of(conn, project)}[f"code/{name}.py"] == content


def test_a_comment_about_the_code_is_not_an_import(conn, tmp_path):
    project, part, _ = plant(conn)
    db.add_revision(conn, part, '"""Holds the board. Reads nothing from the code."""\n' + CUBE)
    back, _ = folder.import_folder(conn, folder.checkout(conn, project, tmp_path / "Plant"))
    assert len(code(conn, back)) == 2


def test_a_file_of_the_same_name_is_never_written_over(conn, tmp_path):
    project, _, _ = plant(conn)
    db.add_project_file(conn, project, "code/thirsty.py", b"mine")
    with pytest.raises(ValueError, match="one of them would be lost"):
        folder.checkout(conn, project, tmp_path / "Plant")


@pytest.mark.parametrize("name", ["class", "import", "async", "wiring", "code", "main", "boot", "settings", "board", "time", "secrets", "usb_hid", "Thirsty", "../x", "a b", "con", ""])
def test_names_a_program_cannot_have(conn, name):
    project = db.create_project(conn, "Plant")
    with pytest.raises(ValueError):
        db.create_part(conn, project, name, WATERING, kind=db.CODE_KIND)


def test_a_part_moves_with_its_programs(conn):
    project, part, ids = plant(conn, folder=False)
    target = db.create_project(conn, "Balcony", folder=True)
    db.move_part(conn, part, target)
    assert [row["id"] for row in db.programs_of(conn, target)] == [ids["thirsty"], ids["watering"]] and code(conn, project) == {}


def test_a_part_leaves_a_project_with_a_copy_of_only_the_programs_it_runs(conn):
    project, part, _ = plant(conn)
    db.create_part(conn, project, "other", WATERING, kind=db.CODE_KIND)
    db.add_revision(conn, part, CUBE + '\n# as an assembly says it\ndef told(clue):\n    runs(clue, "thirsty")\n')
    target = db.create_project(conn, "Balcony", folder=True)
    db.move_part(conn, part, target)
    assert code(conn, target) == {"thirsty": THIRSTY, "watering": WATERING}
    assert set(code(conn, project)) == {"thirsty", "watering", "other"}


def test_a_strangers_program_stays_a_strangers(conn, tmp_path):
    project, part, ids = plant(conn)
    assert not db.came_in(conn, ids["thirsty"])
    back, _ = folder.import_folder(conn, folder.checkout(conn, project, tmp_path / "Plant"))
    db.approve_project(conn, back)
    program = db.programs_of(conn, back)[0]
    db.add_revision(conn, program["id"], WATERING, note="Water less")
    assert db.came_in(conn, program["id"])
    # Also as a copy in another project.
    moving = db.parts_of(conn, back)[0]
    db.add_revision(conn, moving["id"], CUBE + '\ndef told(clue):\n    runs(clue, "thirsty")\n')
    target = db.create_project(conn, "Balcony", folder=True)
    db.move_part(conn, moving["id"], target)
    assert [db.came_in(conn, row["id"]) for row in db.programs_of(conn, target)] == [True]


def test_a_different_program_of_the_same_name_stops_the_move(conn):
    project, part, _ = plant(conn, folder=False)
    target = db.create_project(conn, "Balcony", folder=True)
    db.create_part(conn, target, "thirsty", "X = 1\n", kind=db.CODE_KIND)
    with pytest.raises(ValueError, match="different program called thirsty"):
        db.move_part(conn, part, target)
    assert len(code(conn, project)) == 2 and code(conn, target) == {"thirsty": "X = 1\n"}


def test_a_deleted_project_takes_its_programs_along(conn):
    project, part, ids = plant(conn, folder=False)
    db.delete_part(conn, part)
    assert db.get_project(conn, project) is None
    assert conn.execute("SELECT COUNT(*) FROM part_revisions WHERE part_id = ?", (ids["thirsty"],)).fetchone()[0] == 0


@pytest.fixture
def two(tmp_path, monkeypatch):
    """Two computers and the folder they share. `on(name)` is that computer's library, `synced(name)` syncs it."""
    synced = tmp_path / "synced"
    synced.mkdir()
    conns = {}

    def on(name):
        monkeypatch.setenv("NURB_HOME", str(tmp_path / name))
        if name not in conns:
            conns[name] = db.connect(tmp_path / name / "nurb.db")
            sync.set_folder(synced)
        return conns[name]

    yield on, lambda name: sync.sync(on(name)), synced
    for conn in conns.values():
        conn.close()


def version(snapshots):
    found = set()
    for file in snapshots.glob("*.nurblib"):
        with contextlib.closing(sqlite3.connect(file)) as raw:
            found.add(raw.execute("PRAGMA user_version").fetchone()[0])
    return found


def test_programs_sync_with_their_history(two):
    on, synced, snapshots = two
    project, _, ids = plant(on("studio"))
    db.add_revision(on("studio"), ids["thirsty"], THIRSTY + "# later\n", note="Water less")
    synced("studio")
    assert synced("laptop")["problems"] == []
    assert code(on("laptop"), project) == code(on("studio"), project)
    assert [r["note"] for r in db.list_revisions(on("laptop"), ids["thirsty"])] == ["Water less", None]
    db.add_revision(on("laptop"), ids["thirsty"], WATERING)
    synced("laptop")
    synced("studio")
    assert code(on("studio"), project)["thirsty"] == WATERING
    db.delete_project(on("studio"), project)
    synced("studio")
    synced("laptop")
    assert db.get_project(on("laptop"), project) is None


def test_only_a_library_with_a_program_asks_the_other_computer_to_update(two):
    on, synced, snapshots = two
    empty = db.create_project(on("studio"), "Shelf", folder=True)
    db.create_part(on("studio"), empty, "cube", CUBE)
    synced("studio")
    assert version(snapshots) == {len(db.MIGRATIONS)}
    project, _, _ = plant(on("studio"))
    synced("studio")
    # What 1.45.2 reads as "runs a newer nurb".
    assert version(snapshots) == {len(db.MIGRATIONS) + sync.WITH_PROGRAMS}
    db.delete_project(on("studio"), project)
    synced("studio")
    assert version(snapshots) == {len(db.MIGRATIONS)}


def test_a_program_made_on_two_computers_is_there_twice_on_both(two):
    on, synced, _ = two
    project = db.create_project(on("studio"), "Plant", folder=True)
    synced("studio")
    synced("laptop")
    db.create_part(on("studio"), project, "thirsty", THIRSTY, kind=db.CODE_KIND)
    db.create_part(on("laptop"), project, "thirsty", WATERING, kind=db.CODE_KIND)
    synced("studio")
    assert synced("laptop")["problems"] == [] and synced("studio")["problems"] == []
    assert sorted(code(on("studio"), project).values()) == sorted([THIRSTY, WATERING])
    assert code(on("studio"), project) == code(on("laptop"), project)


def test_a_synced_program_rebuilds_nothing(two, monkeypatch):
    on, synced, _ = two
    project, part, ids = plant(on("studio"))
    synced("studio")
    synced("laptop")
    engine_run.run_build(on("laptop"), part)
    on("studio")
    db.add_revision(on("studio"), ids["thirsty"], WATERING)
    synced("studio")
    monkeypatch.setattr(engine_run, "want_rebuild", lambda *_: pytest.fail("a program rebuilt a part"))
    synced("laptop")
    assert code(on("laptop"), project)["thirsty"] == WATERING


def test_which_programs_a_design_needs():
    have = {"thirsty": THIRSTY, "watering": WATERING, "other": ""}
    assert programs.needed('runs(clue, "thirsty")', have) == ["thirsty", "watering"]
    assert programs.needed('runs(clue, program="gone")', have) == []
    assert programs.needed("runs(clue, name)", have) == []
    assert programs.needed("def broken(", have) == []


@pytest.mark.parametrize("source, said", [("def x(:\n", "line 1"), ("x = " + "(" * 5000, "nested|line 1"), ("#" * (programs.LIMIT + 1), "characters long"), ("a\0b", "null")], ids=["syntax", "nested", "long", "null"])
def test_a_program_that_cannot_be_read_says_why(source, said):
    with pytest.raises(ValueError, match=said):
        programs.parse(source)


RUNS = CUBE.replace("    return", '    runs(None, "thirsty")\n    return') + "\n\ndef runs(board, name):\n    pass\n"


def shared(conn, project, part):
    run_id, _ = engine_run.run_build(conn, part)
    run = conn.execute("SELECT * FROM build_runs WHERE id = ?", (run_id,)).fetchone()
    row = next(r for r in db.parts_of(conn, project) if r["id"] == part)
    return json.loads(json.dumps(share.bundle(conn, row, run, {})))


def test_a_share_carries_the_programs_the_design_runs_and_no_other(conn, monkeypatch):
    project, part, ids = plant(conn)
    db.create_part(conn, project, "other", "PASSWORD = 1\n", kind=db.CODE_KIND)
    # Nothing in this design runs one, so what is shared is what it always was.
    plain = shared(conn, project, part)
    assert plain["format"] == 1 and "programs" not in plain

    db.add_revision(conn, part, RUNS)
    sent = shared(conn, project, part)
    assert sent["format"] == 3 and [p["name"] for p in sent["programs"]] == ["thirsty", "watering"]
    review = publication.manifest(sent)
    assert review["helpers"] == ["thirsty", "watering"]
    sent["programs"][0]["source"] += "#"
    assert publication.manifest(sent)["digest"] != review["digest"]
    sent["programs"][0]["source"] = THIRSTY

    landed, name = share.land(conn, sent)
    assert code(conn, landed) == {"thirsty": THIRSTY, "watering": WATERING}
    # It waits for the person, as everything a stranger sent does. A build of it later still runs no program.
    assert db.get_project(conn, landed)["needs_approval"] and all(db.came_in(conn, row["id"]) for row in db.programs_of(conn, landed))
    db.approve_project(conn, landed)
    opened = next(r for r in db.parts_of(conn, landed) if r["name"] == name)
    assert engine_run.run_build(conn, opened["id"])[1]["error"] is None

    # What a nurb that knows formats 1 and 2 says.
    monkeypatch.setattr(share, "WIRED", 2)
    with pytest.raises(share.ShareError, match="Update nurb"):
        share.land(conn, sent)


@pytest.mark.parametrize("programs_sent", [
    [{"name": "boot", "source": "X = 1"}], [{"name": "wiring", "source": "X = 1"}], [{"name": "../../x", "source": "X = 1"}], [{"name": "thirsty"}],
    [{"name": "thirsty", "source": ""}] * 2, [{"name": "thirsty", "source": "#" * (programs.LIMIT + 1)}], ["thirsty"], {"name": "thirsty"},
])
def test_a_strange_program_in_a_link_opens_nothing(conn, programs_sent):
    with pytest.raises(share.ShareError, match="does not recognise"):
        share.land(conn, {"format": 3, "name": "cube", "source": CUBE, "programs": programs_sent})
    assert conn.execute("SELECT COUNT(*) FROM projects").fetchone()[0] == 0


def test_a_design_with_electronics_asks_an_older_nurb_to_update():
    assert share._has_electronics("from nurb import *\nfrom nurb.electronics import *\n")
    assert not share._has_electronics('from nurb import *\n"""A box for electronics."""\n')


@pytest.mark.parametrize("board, module, there", [
    ("feather_m0_express", "watchdog", False), ("feather_m0_express", "analogio", True), ("clue_nrf52840_express", "watchdog", True), ("clue_nrf52840_express", "rp2pio", False),
    ("raspberry_pi_pico", "rp2pio", True), ("raspberry_pi_pico", "json", True), (None, "rp2pio", True), ("another", "rp2pio", True),
])
def test_a_program_takes_only_what_its_board_has_built_in(board, module, there):
    found = programs.check("blink", {"blink": f"import {module}\n"}, board=board)
    assert ([f["rule"] for f in found] == []) == there
