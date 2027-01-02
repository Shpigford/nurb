"""Computers syncing through one folder: both cases of every merge rule."""

import contextlib
import json
import os
import sqlite3
import threading
import time

import pytest

from nurb import db, sync

SOURCE = "from nurb import *\n\n\n@part\ndef {name}(size=10.0):\n    return Box(size, size, size)\n"


class Computer:
    def __init__(self, root, folder, monkeypatch):
        self.home = root
        self.home.mkdir()
        self.monkeypatch = monkeypatch
        self.conn = db.connect(root / "nurb.db")
        with self:
            sync.set_folder(folder)

    def __enter__(self):
        self.monkeypatch.setenv("NURB_HOME", str(self.home))
        return self.conn

    def __exit__(self, *exc):
        return False

    def sync(self):
        with self:
            return sync.sync(self.conn)


@pytest.fixture
def folder(tmp_path):
    synced = tmp_path / "synced"
    synced.mkdir()
    return synced


@pytest.fixture
def computers(tmp_path, folder, monkeypatch):
    made = []

    def make(name):
        made.append(Computer(tmp_path / name, folder, monkeypatch))
        return made[-1]

    yield make
    for computer in made:
        computer.conn.close()


@pytest.fixture
def pair(computers, folder):
    return computers("studio"), computers("laptop"), folder


def library(conn):
    return {
        table: [tuple(row) for row in conn.execute(f"SELECT * FROM {table} ORDER BY {key}")]
        for table, (key, _) in db.SYNCED.items()
    }


def both_ways(studio, laptop):
    studio.sync()
    laptop.sync()
    studio.sync()


def tick():
    # Stamps are milliseconds; two edits in the same one would tie.
    time.sleep(0.005)


def current_source(conn):
    return [
        r[0]
        for r in conn.execute("SELECT r.source FROM parts p JOIN part_revisions r ON r.id = p.current_revision_id")
    ]


def count(conn, table):
    return conn.execute(f"SELECT count(*) FROM {table}").fetchone()[0]


def test_libraries_made_apart_end_up_identical(pair):
    studio, laptop, _ = pair
    shelf = db.create_project(studio.conn, "Shelf", folder=True)
    db.create_part(studio.conn, shelf, "bracket", SOURCE.format(name="bracket"))
    db.set_measurement(studio.conn, shelf, "wall", 25.16, "calipers")
    db.add_message(studio.conn, shelf, "user", "make it taller", {})
    hook = db.create_project(laptop.conn, "Hook")
    db.create_part(laptop.conn, hook, "hook", SOURCE.format(name="hook"))

    both_ways(studio, laptop)

    assert library(studio.conn) == library(laptop.conn)
    assert {r["name"] for r in studio.conn.execute("SELECT name FROM parts")} == {"bracket", "hook"}
    assert laptop.sync()["computers"] == [sync.computer_name()]


def test_a_quiet_sync_rewrites_nothing(pair):
    studio, laptop, folder = pair
    db.create_project(studio.conn, "Shelf", folder=True)
    both_ways(studio, laptop)
    laptop.sync()
    written = {p.name: p.stat().st_mtime_ns for p in folder.glob("*.nurblib")}

    both_ways(studio, laptop)

    assert {p.name: p.stat().st_mtime_ns for p in folder.glob("*.nurblib")} == written


def test_builds_stay_on_the_computer_that_made_them(pair):
    studio, laptop, folder = pair
    shelf = db.create_project(studio.conn, "Shelf", folder=True)
    part = db.create_part(studio.conn, shelf, "bracket", SOURCE.format(name="bracket"))
    revision = studio.conn.execute("SELECT current_revision_id FROM parts WHERE id = ?", (part,)).fetchone()[0]
    studio.conn.execute(
        "INSERT INTO build_runs (id, revision_id, status, glb, started_at) VALUES ('r1', ?, 'ok', ?, ?)",
        (revision, b"x" * 100_000, db.now()),
    )

    both_ways(studio, laptop)

    assert count(laptop.conn, "build_runs") == 0
    assert all(p.stat().st_size < 100_000 for p in folder.glob("*.nurblib"))
    assert current_source(laptop.conn) == [SOURCE.format(name="bracket")]


def test_the_newer_edit_shows_and_the_older_stays_in_history(pair):
    studio, laptop, _ = pair
    shelf = db.create_project(studio.conn, "Shelf", folder=True)
    part = db.create_part(studio.conn, shelf, "bracket", SOURCE.format(name="bracket"))
    both_ways(studio, laptop)

    db.add_revision(studio.conn, part, SOURCE.format(name="bracket") + "# studio\n")
    tick()
    db.add_revision(laptop.conn, part, SOURCE.format(name="bracket") + "# laptop\n")
    both_ways(studio, laptop)

    for computer in (studio, laptop):
        assert current_source(computer.conn) == [SOURCE.format(name="bracket") + "# laptop\n"]
        assert count(computer.conn, "part_revisions") == 3
    assert library(studio.conn) == library(laptop.conn)


def test_views_saved_on_two_computers_both_stay(pair):
    studio, laptop, _ = pair
    part = db.create_part(studio.conn, db.create_project(studio.conn, "Box"), "box", SOURCE.format(name="box"))
    both_ways(studio, laptop)
    db.save_view(studio.conn, part, "Latch", (0, 0, 1), (1, -1, 1), 40, "agent")
    tick()
    db.save_view(laptop.conn, part, "Hinge", (0, 9, 1), (1, 1, 1), 40, "person")
    db.rename_part(laptop.conn, part, "tackle_box")
    both_ways(studio, laptop)
    for computer in (studio, laptop):
        assert {v["name"] for v in db.views_of(computer.conn, part)} == {"Latch", "Hinge"}
    db.delete_view(laptop.conn, part, "Latch", "person")
    both_ways(studio, laptop)
    assert [v["name"] for v in db.views_of(studio.conn, part)] == ["Hinge"]


def test_work_inside_a_part_does_not_undo_a_change_to_the_part(pair):
    studio, laptop, _ = pair
    shelf = db.create_project(studio.conn, "Shelf", folder=True)
    part = db.create_part(studio.conn, shelf, "bracket", SOURCE.format(name="bracket"))
    both_ways(studio, laptop)

    taller = SOURCE.format(name="bracket") + "# taller\n"
    db.add_revision(studio.conn, part, taller)
    db.rename_project(studio.conn, shelf, "Garage shelf")
    tick()
    # The laptop has not heard yet, and works inside the same part and project.
    db.set_label(laptop.conn, part, "lip", (0, 0, 1), (0, 0, 1))
    db.add_message(laptop.conn, shelf, "user", "add a hook", {})
    both_ways(studio, laptop)

    for computer in (studio, laptop):
        assert current_source(computer.conn) == [taller]
        assert computer.conn.execute("SELECT name FROM projects").fetchone()[0] == "Garage shelf"
        assert count(computer.conn, "labels") == 1
        assert count(computer.conn, "messages") == 1
    assert library(studio.conn) == library(laptop.conn)


def test_a_retitle_elsewhere_keeps_the_newer_source(pair):
    studio, laptop, _ = pair
    shelf = db.create_project(studio.conn, "Shelf", folder=True)
    part = db.create_part(studio.conn, shelf, "bracket", SOURCE.format(name="bracket"))
    both_ways(studio, laptop)

    taller = SOURCE.format(name="bracket") + "# taller\n"
    db.add_revision(studio.conn, part, taller)
    tick()
    # The laptop has not heard of the edit, and retitles the part.
    db.rename_part(laptop.conn, part, "bracket", title="Wall bracket")
    laptop.sync()
    studio.sync()
    laptop.sync()

    for computer in (studio, laptop):
        assert current_source(computer.conn) == [taller]
        assert computer.conn.execute("SELECT title FROM parts").fetchone()[0] == "Wall bracket"
    assert library(studio.conn) == library(laptop.conn)


def test_a_delete_reaches_the_other_computer_and_stays_deleted(pair):
    studio, laptop, _ = pair
    shelf = db.create_project(studio.conn, "Shelf", folder=True)
    part = db.create_part(studio.conn, shelf, "bracket", SOURCE.format(name="bracket"))
    db.set_label(studio.conn, part, "lip", (0, 0, 1), (0, 0, 1))
    both_ways(studio, laptop)

    db.delete_project(laptop.conn, shelf)
    both_ways(studio, laptop)

    for computer in (studio, laptop):
        assert count(computer.conn, "parts") == 0
        assert count(computer.conn, "labels") == 0


@pytest.mark.parametrize("folder_part", [True, False])
@pytest.mark.parametrize("delete_last", [True, False])
def test_a_delete_and_an_edit_made_apart_keep_the_newer(pair, folder_part, delete_last):
    studio, laptop, _ = pair
    # A part on its own lives in a hidden project that deleting the part deletes.
    project = db.create_project(studio.conn, "Shelf", folder=folder_part)
    part = db.create_part(studio.conn, project, "bracket", SOURCE.format(name="bracket"))
    db.add_revision(studio.conn, part, SOURCE.format(name="bracket") + "# deeper\n")
    db.set_label(studio.conn, part, "lip", (0, 0, 1), (0, 0, 1))
    both_ways(studio, laptop)

    taller = SOURCE.format(name="bracket") + "# taller\n"
    edit = lambda: db.add_revision(studio.conn, part, taller)  # noqa: E731
    delete = lambda: db.delete_part(laptop.conn, part)  # noqa: E731
    first, last = (edit, delete) if delete_last else (delete, edit)
    first()
    tick()
    last()
    both_ways(studio, laptop)

    for computer in (studio, laptop):
        if delete_last:
            assert current_source(computer.conn) == []
        else:
            # Back whole: every revision and the label, not just the newest edit.
            assert current_source(computer.conn) == [taller]
            assert count(computer.conn, "part_revisions") == 3
            assert count(computer.conn, "labels") == 1
    assert library(studio.conn) == library(laptop.conn)


def test_renaming_a_part_after_it_was_deleted_brings_it_back_buildable(pair):
    studio, laptop, _ = pair
    shelf = db.create_project(studio.conn, "Shelf", folder=True)
    part = db.create_part(studio.conn, shelf, "bracket", SOURCE.format(name="bracket"))
    both_ways(studio, laptop)

    db.delete_part(laptop.conn, part)
    tick()
    db.rename_part(studio.conn, part, "bracket", title="Wall bracket")
    both_ways(studio, laptop)

    for computer in (studio, laptop):
        assert current_source(computer.conn) == [SOURCE.format(name="bracket")]


def test_a_delete_passed_along_by_a_third_computer_keeps_its_own_time(computers):
    a, b, c = computers("a"), computers("b"), computers("c")
    shelf = db.create_project(a.conn, "Shelf", folder=True)
    part = db.create_part(a.conn, shelf, "bracket", SOURCE.format(name="bracket"))
    for computer in (a, b, c, a, b):
        computer.sync()

    db.delete_part(a.conn, part)
    tick()
    db.add_revision(c.conn, part, SOURCE.format(name="bracket") + "# after\n")
    a.sync()
    tick()
    b.sync()  # learns of the delete after c's edit was made
    for computer in (c, a, b, c):
        computer.sync()

    for computer in (a, b, c):
        assert count(computer.conn, "parts") == 1


def test_an_older_copy_cannot_bring_back_what_was_deleted(computers):
    a, b = computers("a"), computers("b")
    shelf = db.create_project(a.conn, "Shelf", folder=True)
    a.sync()
    b.sync()
    b.sync()  # b's copy now holds Shelf
    db.delete_project(a.conn, shelf)
    a.sync()

    c = computers("c")  # reads a's copy and b's stale one, in either order
    c.sync()

    assert count(c.conn, "projects") == 0


def test_a_swap_made_on_one_computer_arrives_whole(pair):
    studio, laptop, _ = pair
    shelf = db.create_project(studio.conn, "Shelf", folder=True)
    part = db.create_part(studio.conn, shelf, "bracket", SOURCE.format(name="bracket"))
    other = db.create_part(studio.conn, shelf, "hook", SOURCE.format(name="hook"))
    db.set_label(studio.conn, part, "lip", (0, 0, 1), (0, 0, 1))
    db.set_label(studio.conn, part, "edge", (1, 0, 0), (1, 0, 0))
    both_ways(studio, laptop)

    db.rename_label(studio.conn, part, "edge", "spare")
    db.rename_label(studio.conn, part, "lip", "edge")
    db.rename_label(studio.conn, part, "spare", "lip")
    db.rename_part(studio.conn, part, "spare")
    db.rename_part(studio.conn, other, "bracket")
    db.rename_part(studio.conn, part, "hook")
    said = both_ways(studio, laptop) or laptop.sync()

    assert said["problems"] == []
    assert library(studio.conn) == library(laptop.conn)
    assert sorted(tuple(r) for r in laptop.conn.execute("SELECT name, x FROM labels")) == [("edge", 0.0), ("lip", 1.0)]


def test_the_same_measurement_taken_on_both_keeps_the_newer(pair):
    studio, laptop, _ = pair
    shelf = db.create_project(studio.conn, "Shelf", folder=True)
    both_ways(studio, laptop)

    db.set_measurement(studio.conn, shelf, "wall", 25.0, "ruler")
    tick()
    db.set_measurement(laptop.conn, shelf, "wall", 25.16, "calipers")
    both_ways(studio, laptop)

    for computer in (studio, laptop):
        assert [tuple(r) for r in computer.conn.execute("SELECT name, value FROM measurements")] == [("wall", 25.16)]
    assert library(studio.conn) == library(laptop.conn)


@pytest.mark.parametrize("settle", ["rename", "delete"])
def test_a_part_named_on_both_computers_asks_for_a_rename(pair, settle):
    studio, laptop, _ = pair
    shelf = db.create_project(studio.conn, "Shelf", folder=True)
    both_ways(studio, laptop)
    db.create_part(studio.conn, shelf, "bracket", SOURCE.format(name="bracket"))
    mine = db.create_part(laptop.conn, shelf, "bracket", SOURCE.format(name="bracket"))

    studio.sync()
    said = laptop.sync()

    assert said["problems"] == ["A part called bracket was made in Shelf on two computers. Rename one of them and it will sync."]

    if settle == "rename":
        db.rename_part(laptop.conn, mine, "bracket_tall")
    else:
        db.delete_part(laptop.conn, mine)
    both_ways(studio, laptop)

    assert library(studio.conn) == library(laptop.conn)
    assert laptop.sync()["problems"] == []


def test_an_edit_after_merging_a_row_from_a_fast_clock_still_goes_out(pair):
    studio, laptop, _ = pair
    hook = db.create_project(laptop.conn, "Hook", folder=True)
    db.create_project(studio.conn, "Bin", folder=True)
    # The studio's clock runs far ahead, so its row outstamps anything the laptop writes.
    studio.conn.execute("INSERT INTO syncing VALUES ('test')")
    studio.conn.execute("UPDATE projects SET updated_at = '2999-01-01T00:00:00.000Z' WHERE name = 'Bin'")
    studio.conn.execute("DELETE FROM syncing")
    studio.conn.execute("UPDATE changes SET n = n + 1")
    both_ways(studio, laptop)
    laptop.sync()

    # A rename adds no row and moves no stamp past the future one.
    db.rename_project(laptop.conn, hook, "Hook, renamed")
    laptop.sync()
    studio.sync()

    assert {r[0] for r in studio.conn.execute("SELECT name FROM projects")} == {"Bin", "Hook, renamed"}


def test_a_cloned_computer_gets_its_own_id(pair, monkeypatch):
    studio, laptop, _ = pair
    with studio:
        mine = sync.settings()["device"]
        monkeypatch.setattr(sync, "_machine", lambda: 12345)
        assert sync.settings()["device"] != mine


def test_a_half_arrived_snapshot_waits_and_the_rest_still_merge(pair):
    studio, laptop, folder = pair
    db.create_project(studio.conn, "Shelf", folder=True)
    studio.sync()
    (folder / ("e" * 32 + ".nurblib")).write_bytes(b"SQLite format 3\x00" + b"\x00" * 200)
    (folder / "studio (conflicted copy).nurblib").write_bytes(b"junk")

    said = laptop.sync()

    assert said["problems"] == [f"The copy in {'e' * 32}.nurblib has not finished arriving. Sync tries it again next time."]
    assert laptop.conn.execute("SELECT name FROM projects").fetchone()[0] == "Shelf"


@pytest.mark.parametrize("ahead", [1, -1])
def test_another_nurb_version_waits_for_an_update(pair, ahead):
    studio, laptop, folder = pair
    db.create_project(studio.conn, "Shelf", folder=True)
    studio.sync()
    snapshot = next(folder.glob("*.nurblib"))
    with sqlite3.connect(snapshot) as raw:
        raw.execute(f"PRAGMA user_version = {len(db.MIGRATIONS) + ahead}")

    said = laptop.sync()

    name = sync.computer_name()
    assert said["problems"] == [
        f"{name} runs a newer nurb. Update nurb on this computer to sync with it."
        if ahead > 0
        else f"{name} runs an older nurb. Update nurb there, or remove {snapshot.name} from the sync folder."
    ]
    assert count(laptop.conn, "projects") == 0


def test_an_upgrade_rewrites_the_snapshot_with_nothing_new_to_say(pair):
    studio, laptop, folder = pair
    db.create_project(studio.conn, "Shelf", folder=True)
    studio.sync()
    # As the last version left it: its snapshot and its note of what it pushed.
    snapshot = next(folder.glob("*.nurblib"))
    # Closed, not just committed: on Windows an open handle stops the rewrite's rename.
    with contextlib.closing(sqlite3.connect(snapshot, autocommit=True)) as raw:
        raw.execute(f"PRAGMA user_version = {len(db.MIGRATIONS) - 1}")
    with studio:
        saved = sync.settings()
        saved["pushed"] = saved["pushed"][0]
        sync._save(saved)

    assert studio.sync()["problems"] == []

    assert laptop.sync()["problems"] == []
    assert count(laptop.conn, "projects") == 1


def test_parts_started_on_two_computers_in_one_project_both_arrive(pair):
    studio, laptop, _ = pair
    shelf = db.create_project(studio.conn, "Shelf", folder=True)
    both_ways(studio, laptop)
    _, here = db.create_draft_part(studio.conn, shelf, "a bin")
    db.add_message(studio.conn, shelf, "user", "a bin", {}, part=here)
    _, there = db.create_draft_part(laptop.conn, shelf, "a lid")
    db.add_message(laptop.conn, shelf, "user", "a lid", {}, part=there)

    both_ways(studio, laptop)

    assert studio.sync()["problems"] == [] and laptop.sync()["problems"] == []
    for conn in (studio.conn, laptop.conn):
        turns = dict(conn.execute("SELECT part, content FROM messages WHERE project_id = ?", (shelf,)).fetchall())
        assert turns == {here: "a bin", there: "a lid"}


def test_a_computer_gone_quiet_for_a_month_stops_asking_for_attention(pair):
    studio, laptop, folder = pair
    db.create_project(studio.conn, "Shelf", folder=True)
    studio.sync()
    snapshot = next(folder.glob("*.nurblib"))
    with sqlite3.connect(snapshot) as raw:
        raw.execute(f"PRAGMA user_version = {len(db.MIGRATIONS) - 1}")

    assert len(laptop.sync()["problems"]) == 1

    # The same file, last written long ago: a Mac that was replaced, never updated.
    old = time.time() - sync.RETIRED - 60
    os.utime(snapshot, (old, old))
    said = laptop.sync()
    assert (said["problems"], said["computers"]) == ([], [])

    # Its copy still merges when it can, it just is not named.
    with sqlite3.connect(snapshot) as raw:
        raw.execute(f"PRAGMA user_version = {len(db.MIGRATIONS)}")
    os.utime(snapshot, (old - 1, old - 1))
    said = laptop.sync()
    assert (said["problems"], said["computers"]) == ([], [])
    assert count(laptop.conn, "projects") == 1


def test_a_missing_folder_says_so(pair, tmp_path):
    studio, _, folder = pair
    folder.rename(tmp_path / "moved")

    assert studio.sync()["problems"] == [f"The sync folder {folder.resolve()} is missing. Choose it again, or choose another."]


def test_a_computer_whose_copy_is_gone_drops_off_the_list(pair):
    studio, laptop, folder = pair
    studio.sync()
    assert laptop.sync()["computers"] == [sync.computer_name()]
    with studio:
        (folder / f"{sync.settings()['device']}.nurblib").unlink()

    assert laptop.sync()["computers"] == []


def test_settings_choose_a_folder_and_sync_through_it(tmp_path, monkeypatch):
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import serve

    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(check_same_thread=False)
    db.create_project(conn, "Shelf", folder=True)
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if "/api/sync" in getattr(r, "path", "")]))
    folder = tmp_path / "synced"
    folder.mkdir()

    assert client.get("/api/sync").json()["folder"] is None
    refused = client.post("/api/sync/folder", json={"folder": str(tmp_path / "nowhere")})
    assert refused.status_code == 400
    assert "is not a folder on this computer" in refused.json()["error"]

    chosen = client.post("/api/sync/folder", json={"folder": str(folder)}).json()
    assert chosen["folder"] == str(folder.resolve()) and chosen["synced_at"]
    assert len(list(folder.glob("*.nurblib"))) == 1
    assert client.post("/api/sync").json()["problems"] == []

    assert client.post("/api/sync/folder", json={"folder": None}).json()["folder"] is None


def test_sync_knows_every_table_and_every_unique_key(tmp_path):
    conn = db.connect(tmp_path / "nurb.db")
    tables = {
        r[0]
        for r in conn.execute("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
    }
    assert tables - {"deleted", "syncing", "changes", "build_runs", "fit_observations", "print_exports", "kernel_rebuild", "unfinished_checks", "publish_presses", "places", "on_hand", "found"} == set(db.SYNCED)
    for table in db.SYNCED:
        # An edit to a column the trigger does not watch would never reach the others.
        trigger = conn.execute("SELECT sql FROM sqlite_master WHERE name = ?", (f"{table}_updated",)).fetchone()[0]
        watched = trigger.split(" OF ")[1].split(" ON ")[0].split(", ")
        fields = [r[1] for r in conn.execute(f"PRAGMA table_info({table})") if r[1] not in ("updated_at", "touched_at")]
        assert watched == fields, table
        for index in conn.execute(f"PRAGMA index_list({table})"):
            if index["unique"] and index["origin"] == "u":
                columns = {r["name"] for r in conn.execute(f"PRAGMA index_info({index['name']})")}
                assert set(sync.NATURAL_KEYS[table]) == columns


def test_a_clashing_rename_chain_reports_the_clash_instead_of_failing_the_merge(pair):
    studio, laptop, _ = pair
    shelf = db.create_project(studio.conn, "Shelf", folder=True)
    a = db.create_part(studio.conn, shelf, "foo", SOURCE.format(name="foo"))
    b = db.create_part(studio.conn, shelf, "bar", SOURCE.format(name="bar"))
    both_ways(studio, laptop)

    # Studio shifts foo -> baz and bar -> foo, plus an unrelated part; laptop made baz too.
    db.rename_part(studio.conn, a, "baz")
    db.rename_part(studio.conn, b, "foo")
    db.create_part(studio.conn, shelf, "hook", SOURCE.format(name="hook"))
    db.create_part(laptop.conn, shelf, "baz", SOURCE.format(name="baz"))

    studio.sync()
    said = laptop.sync()

    assert any("A part called baz was made in Shelf on two computers." in p for p in said["problems"])
    assert not any("UNIQUE constraint failed" in p for p in said["problems"])
    assert "hook" in {r[0] for r in laptop.conn.execute("SELECT name FROM parts")}


def test_synced_module_and_measurement_edits_queue_rebuilds(pair):
    from nurb import engine_run

    studio, laptop, _ = pair
    shelf = db.create_project(studio.conn, "Shelf", folder=True)
    part = db.create_part(studio.conn, shelf, "bracket", SOURCE.format(name="bracket"))
    mod = db.create_part(studio.conn, shelf, "system", "WALL = 2.0\n", kind="module")
    db.set_measurement(studio.conn, shelf, "wall", 25.0, "calipers")
    both_ways(studio, laptop)

    # Laptop already built this revision, so next_unbuilt alone would not pick it up again.
    rev = laptop.conn.execute("SELECT current_revision_id FROM parts WHERE id = ?", (part,)).fetchone()[0]
    laptop.conn.execute(
        "INSERT INTO build_runs (id, revision_id, status, started_at) VALUES ('r1', ?, 'ok', ?)",
        (rev, db.now()),
    )
    while engine_run.take_rebuild() is not None:
        pass

    db.add_revision(studio.conn, mod, "WALL = 3.0\n")
    studio.sync()
    laptop.sync()
    assert engine_run.take_rebuild() == part

    db.set_measurement(studio.conn, shelf, "wall", 26.0, "calipers")
    studio.sync()
    laptop.sync()
    assert engine_run.take_rebuild() == part


def test_corrupt_sync_settings_recover(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    (tmp_path / "sync.json").write_text("{not json", encoding="utf-8")

    saved = sync.settings()

    assert saved["device"] and saved.get("folder") is None


def test_pre_migration_rows_lose_to_post_migration_edits(tmp_path):
    # Existing rows get epoch timestamps during _stamp_tables so upgrading a second
    # computer later cannot clobber edits already made on the first.
    conn = db.connect(tmp_path / "nurb.db")
    conn.execute("PRAGMA foreign_keys = OFF")
    conn.close()
    raw = sqlite3.connect(tmp_path / "old.db", autocommit=True)
    raw.row_factory = sqlite3.Row
    stamping = next(i for i, step in enumerate(db.MIGRATIONS) if callable(step) and "_stamp_tables" in step.__code__.co_names)
    for i, sql in enumerate(db.MIGRATIONS[:stamping], start=1):
        if callable(sql):
            sql(raw)
        else:
            raw.executescript(sql)
        raw.execute(f"PRAGMA user_version = {i}")
    raw.execute("INSERT INTO projects (id, name, folder, created_at) VALUES ('p1', 'Old', 1, ?)", (db.now(),))
    raw.close()

    upgraded = db.connect(tmp_path / "old.db")
    row = upgraded.execute("SELECT updated_at, touched_at FROM projects WHERE id = 'p1'").fetchone()
    upgraded.close()
    assert row["updated_at"] == "1970-01-01T00:00:00.000Z"
    assert row["touched_at"] == "1970-01-01T00:00:00.000Z"


def test_synced_share_stays_current_until_part_moves_on(pair):
    from nurb import serve

    studio, laptop, _ = pair
    shelf = db.create_project(studio.conn, "Shelf", folder=True)
    part = db.create_part(studio.conn, shelf, "bracket", SOURCE.format(name="bracket"))
    studio.conn.execute(
        "INSERT INTO shares (part_id, share_id, token, run_id, shared_at) VALUES (?, 'abc1234567', 'tok', 'studio_run', ?)",
        (part, db.now()),
    )
    both_ways(studio, laptop)

    rev = laptop.conn.execute("SELECT current_revision_id FROM parts WHERE id = ?", (part,)).fetchone()[0]
    laptop.conn.execute(
        "INSERT INTO build_runs (id, revision_id, status, started_at) VALUES ('laptop_run', ?, 'ok', ?)",
        (rev, db.now()),
    )
    run = db.latest_run(laptop.conn, part)
    assert serve._share_of(laptop.conn, part, run)["current"] is True

    tick()
    new_rev = db.add_revision(laptop.conn, part, SOURCE.format(name="bracket") + "# edited\n")
    laptop.conn.execute(
        "INSERT INTO build_runs (id, revision_id, status, started_at) VALUES ('laptop_run_2', ?, 'ok', ?)",
        (new_rev, db.now()),
    )
    assert serve._share_of(laptop.conn, part, db.latest_run(laptop.conn, part))["current"] is False


def test_evicted_icloud_placeholder_prompts_keep_downloaded(pair):
    studio, _, folder = pair
    (folder / f".{'a' * 32}.nurblib.icloud").write_bytes(b"placeholder")

    said = studio.sync()

    assert said["problems"] == [
        "Some synced files are only in iCloud. Right-click the sync folder in Finder and choose Keep Downloaded."
    ]


def test_unreadable_sync_folder_reports_a_problem(pair, monkeypatch):
    studio, _, _ = pair

    def refused(self):
        raise PermissionError(13, "Permission denied")

    monkeypatch.setattr(sync.pathlib.Path, "iterdir", refused)

    said = studio.sync()

    assert any("Could not read the sync folder" in p for p in said["problems"])


def test_quiet_restart_does_not_rewrite_snapshot(pair):
    studio, _, folder = pair
    db.create_project(studio.conn, "Shelf", folder=True)
    studio.sync()
    written = {p.name: p.stat().st_mtime_ns for p in folder.glob("*.nurblib")}

    sync._states.clear()
    studio.sync()

    assert {p.name: p.stat().st_mtime_ns for p in folder.glob("*.nurblib")} == written


def test_cannot_choose_nurb_home_as_sync_folder(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    with pytest.raises(ValueError, match="outside nurb's own data folder"):
        sync.set_folder(tmp_path)


def test_library_conversation_stays_on_this_computer(pair):
    studio, laptop, folder = pair
    with studio as conn:
        db.add_message(conn, db.LIBRARY_CHAT, "user", "My printers?", {})
        real = db.create_project(conn, "Library")
        db.add_message(conn, real, "user", "Make a clip", {})
    studio.sync()
    with contextlib.closing(sqlite3.connect(next(folder.glob("*.nurblib")))) as snapshot:
        assert snapshot.execute("SELECT id FROM projects").fetchall() == [(real,)]
        assert snapshot.execute("SELECT content FROM messages").fetchall() == [("Make a clip",)]


def test_fit_description_syncs_but_print_observations_stay_local(pair):
    studio, laptop, folder = pair
    conn = studio.conn
    pid = db.create_project(conn, "Stand")
    db.set_measurement(conn, pid, "gap", 0.2, "table", provisional=True, fit_family="snug", fit_axis="x")
    db.create_part(conn, pid, "stand_fit_test", SOURCE.format(name="stand_fit_test"))
    revision = db.parts_of(conn, pid)[0]["current_revision_id"]
    conn.execute("INSERT INTO fit_observations (export_id, revision_id, material, nozzle, stepped, reported_at)"
                 " VALUES ('local-print', ?, 'pla', '0.4', 0, ?)", (revision, db.now()))
    both_ways(studio, laptop)
    [gap] = db.measurements_of(laptop.conn, pid)
    assert (gap["fit_family"], gap["fit_axis"]) == ("snug", "x")
    assert count(laptop.conn, "fit_observations") == 0
    assert all(b"local-print" not in snapshot.read_bytes() for snapshot in folder.glob("*.nurblib"))


def test_synced_suggestion_is_invalid_on_a_different_default_nozzle(pair):
    studio, laptop, _ = pair
    conn = studio.conn
    pid = db.create_project(conn, "Stand", 'profile = "bambu_a1"')
    db.set_measurement(conn, pid, "gap", 0.3, "Fit tests suggested 0.3 mm", provisional=True, fit_family="snug", fit_axis="x")
    origin = {"machine": ["bambu_a1", "pla", "0.6"], "value": 0.2, "how": "table"}
    conn.execute("UPDATE measurements SET fit_origin = ?", (json.dumps(origin),))
    studio.sync()
    laptop.sync()
    [gap] = db.measurements_of(laptop.conn, pid)
    assert (gap["value"], gap["how"], gap["fit_origin"]) == (0.2, "table", None)


def test_feature_reference_syncs_without_a_build(pair):
    from nurb import Box, features

    studio, laptop, _ = pair
    pid = db.create_project(studio.conn, "Stand")
    part = db.create_part(studio.conn, pid, "stand", SOURCE.format(name="stand"))
    ref = features.pick(features.catalogue(Box(10, 10, 10)), [0, 0, 5])
    db.set_label(studio.conn, part, "seat", [0, 0, 5], [0, 0, 1], ref)
    both_ways(studio, laptop)
    [label] = db.labels_of(laptop.conn, part)
    assert json.loads(label["role"]) == ref
    assert db.latest_ok_run(laptop.conn, part) is None
