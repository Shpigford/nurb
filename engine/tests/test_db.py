"""The store itself: schema, pragmas, and the few row helpers everything else uses."""

import contextlib
import json
import os
import pathlib
import shutil
import sqlite3
import stat
import time

import pytest

from nurb import db, folder, materialize


def tables(conn):
    return {r["name"] for r in conn.execute("SELECT name FROM sqlite_master WHERE type = 'table'")}


def test_connect_creates_the_schema(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        assert {
            "projects",
            "parts",
            "part_revisions",
            "build_runs",
            "measurements",
            "project_files",
            "messages",
            "pinned_specs",
        } <= tables(conn)
    finally:
        conn.close()


def test_pragmas_are_set(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        assert conn.execute("PRAGMA journal_mode").fetchone()[0] == "wal"
        assert conn.execute("PRAGMA foreign_keys").fetchone()[0] == 1
    finally:
        conn.close()


def test_migrating_twice_is_a_no_op(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    conn.close()
    conn = db.connect(tmp_path / "x.db")
    try:
        assert conn.execute("PRAGMA user_version").fetchone()[0] == len(db.MIGRATIONS)
        assert "projects" in tables(conn)
    finally:
        conn.close()


def test_an_update_keeps_the_library_as_the_older_nurb_left_it(tmp_path, monkeypatch):
    """An older nurb can't open a library that a newer one has changed, so the copy is the only way back."""
    file, last = tmp_path / "nurb.db", db.MIGRATIONS[-1]
    copies = lambda: sorted(tmp_path.glob("library-before-*"))  # noqa: E731
    monkeypatch.setattr(db, "MIGRATIONS", db.MIGRATIONS[:-1])
    old = db.connect(file)
    db.create_project(old, "Garage")
    assert copies() == [], "a new library has nothing to keep"
    before = old.execute("PRAGMA user_version").fetchone()[0]
    monkeypatch.setattr(db, "MIGRATIONS", [*db.MIGRATIONS, last])
    # The older one is still open, so its last words are only in the WAL.
    db.connect(file).close()
    old.close()
    [kept] = copies()
    with contextlib.closing(sqlite3.connect(kept)) as copy:
        assert copy.execute("PRAGMA user_version").fetchone()[0] == before
        assert copy.execute("SELECT name FROM projects").fetchall() == [("Garage",)] and copy.execute("PRAGMA integrity_check").fetchone()[0] == "ok"
    stamp = kept.stat().st_mtime_ns
    db.connect(file).close()
    assert copies() == [kept] and kept.stat().st_mtime_ns == stamp


def test_the_last_two_copies_stay_and_a_full_disk_never_keeps_anybody_out(tmp_path, monkeypatch):
    file, last = tmp_path / "nurb.db", db.MIGRATIONS[-1]
    for n, name in enumerate(("1.0.0", "1.1.0")):
        (tmp_path / f"library-before-{name}.db").write_text("x")
        os.utime(tmp_path / f"library-before-{name}.db", (n, n))
    monkeypatch.setattr(db, "MIGRATIONS", db.MIGRATIONS[:-1])
    db.connect(file).close()
    monkeypatch.setattr(db, "MIGRATIONS", [*db.MIGRATIONS, last])
    replace = os.replace
    monkeypatch.setattr(db.os, "replace", lambda *_: (_ for _ in ()).throw(OSError(28, "No space left on device")))
    probe = tmp_path / "full"
    probe.mkdir()
    shutil.copy(file, probe / "nurb.db")
    with contextlib.closing(db.connect(probe / "nurb.db")) as conn:
        assert conn.execute("PRAGMA user_version").fetchone()[0] == len(db.MIGRATIONS)
    assert [f.name for f in probe.glob("library-before-*")] == []
    monkeypatch.setattr(db.os, "replace", replace)
    db.connect(file).close()
    assert len(list(tmp_path.glob("library-before-*"))) == 2 and not (tmp_path / "library-before-1.0.0.db").exists()


def test_a_newer_schema_is_refused(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    conn.close()
    conn = db.connect(tmp_path / "x.db")
    try:
        conn.execute(f"PRAGMA user_version = {len(db.MIGRATIONS) + 1}")
        conn.commit()
        with pytest.raises(RuntimeError, match="newer nurb"):
            db.migrate(conn)
    finally:
        conn.close()


def test_part_names_are_checked(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        project = db.create_project(conn, "p")
        with pytest.raises(ValueError, match="not a part name"):
            db.create_part(conn, project, "Bad-Name", "x = 1")
        with pytest.raises(ValueError, match="not a part name"):
            db.create_part(conn, project, "_hidden", "x = 1")
        with pytest.raises(ValueError, match="not a part name"):
            db.create_part(conn, project, "shelf\n", "x = 1")
        assert db.create_part(conn, project, "helper", "x = 1", kind="module")
    finally:
        conn.close()


def test_reads_stay_fresh_and_can_be_followed_by_a_write(tmp_path):
    path = tmp_path / "x.db"
    reader = db.connect(path)
    writer = db.connect(path)
    try:
        db.create_project(reader, "first")
        assert reader.execute("SELECT count(*) FROM projects").fetchone()[0] == 1

        db.create_project(writer, "second")
        assert reader.execute("SELECT count(*) FROM projects").fetchone()[0] == 2
        db.create_project(reader, "third")
        assert writer.execute("SELECT count(*) FROM projects").fetchone()[0] == 3
    finally:
        reader.close()
        writer.close()


def test_multi_statement_helpers_remain_atomic(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        project = db.create_project(conn, "p")
        conn.execute(
            "CREATE TRIGGER refuse_current_revision BEFORE UPDATE OF current_revision_id ON parts"
            " BEGIN SELECT RAISE(ABORT, 'refused'); END"
        )
        with pytest.raises(sqlite3.IntegrityError, match="refused"):
            db.create_part(conn, project, "shelf", "x = 1")
        assert conn.execute("SELECT count(*) FROM parts").fetchone()[0] == 0
        assert conn.execute("SELECT count(*) FROM part_revisions").fetchone()[0] == 0
    finally:
        conn.close()


def test_default_state_permissions_are_private(monkeypatch, tmp_path):
    monkeypatch.delenv("NURB_HOME", raising=False)
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    root = tmp_path / "config" / "nurb"
    root.mkdir(parents=True, mode=0o777)
    root.chmod(0o777)
    log = root / "serve.log"
    log.write_text("old log")
    log.chmod(0o666)

    conn = db.connect()
    try:
        # The state always exists and is usable. The mode bits are asserted only
        # where the OS expresses privacy that way: on Windows os.chmod toggles just
        # the read-only flag, so 0o777 stays 0o777 whatever nurb asks for, and the
        # access-control list inherited from the config directory is what actually
        # keeps it private. Asserting the bits there checks an API that never
        # promised them.
        for path in (root / "nurb.db", root / "nurb.db-wal", root / "nurb.db-shm"):
            assert path.exists()
        if os.name != "nt":
            assert stat.S_IMODE(root.stat().st_mode) == 0o700
            assert stat.S_IMODE(log.stat().st_mode) == 0o600
            for path in (root / "nurb.db", root / "nurb.db-wal", root / "nurb.db-shm"):
                assert stat.S_IMODE(path.stat().st_mode) == 0o600
    finally:
        conn.close()


def test_home_repairs_scratch_once(monkeypatch, tmp_path):
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path))
    root = tmp_path / "nurb"
    profiles = root / "scratch" / "slicer-profiles"
    profiles.mkdir(parents=True)
    preset = profiles / "preset.json"
    preset.touch(mode=0o600)
    old = root / "scratch" / "part.py"
    old.touch()
    old.chmod(0o644)
    changed = []
    real_chmod = pathlib.Path.chmod

    def chmod(self, mode, **kwargs):
        changed.append(self)
        return real_chmod(self, mode, **kwargs)

    monkeypatch.setattr(pathlib.Path, "chmod", chmod)
    assert db.home() == root
    if os.name != "nt":
        assert stat.S_IMODE(old.stat().st_mode) == 0o600
        assert preset not in changed

    changed.clear()
    monkeypatch.setattr(pathlib.Path, "rglob", lambda *_: pytest.fail("walked scratch again"))
    assert db.path() == root / "nurb.db"
    assert not changed


@pytest.mark.skipif(os.name == "nt", reason="POSIX mode bits")
def test_replaced_home_at_same_path_is_hardened(monkeypatch, tmp_path):
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path))
    root = db.home()
    root.rename(tmp_path / "previous")
    root.mkdir()
    log = root / "serve.log"
    log.touch()
    log.chmod(0o644)

    assert db.home() == root
    assert stat.S_IMODE(log.stat().st_mode) == 0o600


def test_scratch_file_removed_mid_walk_is_not_an_error(monkeypatch, tmp_path):
    # A build deletes its .work files while another request walks scratch to fix
    # their modes, so a file can vanish between the listing and its chmod.
    monkeypatch.delenv("NURB_HOME", raising=False)
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    work = tmp_path / "config" / "nurb" / "scratch" / "abc" / ".work"
    work.mkdir(parents=True)
    doomed = work / "render.png"
    doomed.write_bytes(b"png")
    doomed.chmod(0o644)
    real_chmod = pathlib.Path.chmod

    def chmod(self, mode, **kwargs):
        if self == doomed:
            self.unlink()
        return real_chmod(self, mode, **kwargs)

    monkeypatch.setattr(pathlib.Path, "chmod", chmod)
    assert db.home() == tmp_path / "config" / "nurb"


def test_scratch_file_being_deleted_on_windows_is_not_an_error(monkeypatch, tmp_path):
    # On Windows a file another thread is deleting answers chmod with "Access is
    # denied" until the delete finishes (Sentry NURB-DESKTOP-E).
    monkeypatch.delenv("NURB_HOME", raising=False)
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    meshes = tmp_path / "config" / "nurb" / "scratch" / "abc" / "meshes"
    meshes.mkdir(parents=True)
    doomed = meshes / "part.stl"
    doomed.write_bytes(b"stl")
    doomed.chmod(0o644)
    real_chmod = pathlib.Path.chmod

    def chmod(self, mode, **kwargs):
        if self == doomed:
            raise PermissionError(13, "Access is denied", str(self))
        return real_chmod(self, mode, **kwargs)

    monkeypatch.setattr(pathlib.Path, "chmod", chmod)
    monkeypatch.setattr(db, "_WINDOWS", False)
    with pytest.raises(PermissionError):
        db.home()
    monkeypatch.setattr(db, "_WINDOWS", True)
    assert db.home() == tmp_path / "config" / "nurb"


def test_explicit_home_keeps_shared_permissions(monkeypatch, tmp_path):
    root = tmp_path / "shared"
    root.mkdir(mode=0o770)
    root.chmod(0o770)
    database = root / "nurb.db"
    database.touch()
    database.chmod(0o660)
    monkeypatch.setenv("NURB_HOME", str(root))

    conn = db.connect()
    conn.close()
    # Same reasoning as the private-state test: on Windows these chmod calls ask for
    # bits the OS does not keep, so the only honest assertion is that connecting did
    # not damage a shared home's own access list.
    if os.name != "nt":
        assert stat.S_IMODE(root.stat().st_mode) == 0o770
        assert stat.S_IMODE(database.stat().st_mode) == 0o660


def test_measurement_dependencies_accept_quoted_v1_names():
    source = '''width = measured ("shelf depth")
again = measured(name='rail\\'s width')
duplicate = measured(name="shelf depth")
# measured("comment")
example = 'measured("string")'
'''
    assert db.measurement_names(source) == ["shelf depth", "rail's width"]


def test_measurement_dependencies_fail_safely_on_invalid_python():
    assert db.measurement_names('width = measured(name="shelf depth"') == []


def test_a_revision_chains_and_repoints(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        project = db.create_project(conn, "p")
        part = db.create_part(conn, project, "shelf", "one")
        first = conn.execute("SELECT current_revision_id FROM parts WHERE id = ?", (part,)).fetchone()[0]
        second = db.add_revision(conn, part, "two", note="edited")
        row = conn.execute("SELECT * FROM part_revisions WHERE id = ?", (second,)).fetchone()
        assert row["parent_id"] == first
        assert row["source"] == "two"
        current = conn.execute("SELECT current_revision_id FROM parts WHERE id = ?", (part,)).fetchone()[0]
        assert current == second
    finally:
        conn.close()


def test_value_changed_at_tracks_the_value_only(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        project = db.create_project(conn, "p")
        db.set_measurement(conn, project, "pitch", 25.16, "calipers")
        first = db.measurements_of(conn, project)[0]["value_changed_at"]

        db.set_measurement(conn, project, "pitch", 25.16, "calipers, twice")
        row = db.measurements_of(conn, project)[0]
        assert row["value_changed_at"] == first
        assert row["how"] == "calipers, twice"

        db.set_measurement(conn, project, "pitch", 25.2, "calipers, twice")
        row = db.measurements_of(conn, project)[0]
        assert row["value_changed_at"] != first
        assert row["value"] == 25.2
    finally:
        conn.close()


def test_a_fresh_database_has_the_attachments_table(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        assert conn.execute("PRAGMA user_version").fetchone()[0] == len(db.MIGRATIONS)
        assert "attachments" in tables(conn)
        columns = {row["name"] for row in conn.execute("PRAGMA table_info(project_files)")}
        assert "executable" in columns
        runs = {row["name"] for row in conn.execute("PRAGMA table_info(build_runs)")}
        assert "slice" in runs
    finally:
        conn.close()


def test_an_old_database_migrates_forward(tmp_path):
    raw = sqlite3.connect(tmp_path / "old.db")
    raw.executescript(db.MIGRATIONS[0])
    raw.execute(
        "INSERT INTO projects (id, name, created_at) VALUES ('project', 'old', 'now')"
    )
    raw.execute(
        "INSERT INTO project_files (id, project_id, path, content)"
        " VALUES ('launcher', 'project', 'viewer.command', X'23')"
    )
    raw.execute("PRAGMA user_version = 1")
    raw.commit()
    raw.close()

    conn = db.connect(tmp_path / "old.db")
    try:
        assert conn.execute("PRAGMA user_version").fetchone()[0] == len(db.MIGRATIONS)
        assert "attachments" in tables(conn)
        columns = {row["name"] for row in conn.execute("PRAGMA table_info(project_files)")}
        assert "executable" in columns
        runs = {row["name"] for row in conn.execute("PRAGMA table_info(build_runs)")}
        assert "slice" in runs
        launcher = conn.execute(
            "SELECT executable FROM project_files WHERE id = 'launcher'"
        ).fetchone()
        assert launcher["executable"] == 1
        for out in (
            folder.checkout(conn, "project", tmp_path / "checkout"),
            materialize.materialize(conn, "project", into=tmp_path / "scratch"),
        ):
            # The file is written out either way. The exec bit is asserted only where
            # the OS has one; on Windows the `executable` column above is the fact,
            # and there is no per-file exec bit to carry onto disk.
            assert (out / "viewer.command").is_file()
            if os.name != "nt":
                assert stat.S_IMODE((out / "viewer.command").stat().st_mode) & 0o111
    finally:
        conn.close()


def _one_run(conn):
    """A project, a part and one recorded build, with no engine involved."""
    project = db.create_project(conn, "p")
    part = db.create_part(conn, project, "shelf", "one")
    revision = conn.execute(
        "SELECT current_revision_id FROM parts WHERE id = ?", (part,)
    ).fetchone()[0]
    run_id = db.new_id()
    conn.execute(
        "INSERT INTO build_runs (id, revision_id, status, started_at) VALUES (?, ?, 'ok', ?)",
        (run_id, revision, db.now()),
    )
    return project, part, run_id


def test_a_run_carries_its_slice(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        project, _, run_id = _one_run(conn)
        heard = []
        db.listeners.append(lambda *event: heard.append(event))
        try:
            db.set_run_result(conn, run_id, "slice", {"seconds": 1200})
        finally:
            db.listeners.pop()
        row = conn.execute("SELECT slice FROM build_runs WHERE id = ?", (run_id,)).fetchone()
        assert json.loads(row["slice"]) == {"seconds": 1200}
        assert heard == [("build", run_id, project)] * 1

        with pytest.raises(ValueError, match="not 'glb'"):
            db.set_run_result(conn, run_id, "glb", {})
        with pytest.raises(ValueError, match="no build run"):
            db.set_run_result(conn, "nosuchrun", "slice", {})
    finally:
        conn.close()


def test_a_new_printer_choice_drops_the_print_times_priced_for_the_old_one(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        project, _, run_id = _one_run(conn)
        db.set_run_result(conn, run_id, "slice", {"seconds": 1200})
        db.set_printer(conn, project, 'nozzle = "0.6"\n')
        row = conn.execute("SELECT slice FROM build_runs WHERE id = ?", (run_id,)).fetchone()
        assert row["slice"] is None
    finally:
        conn.close()


def test_a_fresh_run_carries_none(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        _, _, run_id = _one_run(conn)
        row = conn.execute("SELECT slice FROM build_runs WHERE id = ?", (run_id,)).fetchone()
        assert row["slice"] is None
    finally:
        conn.close()


def test_the_printer_is_named_once_on_the_project(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        project = db.create_project(conn, "p")
        heard = []
        db.listeners.append(lambda *event: heard.append(event))
        try:
            db.set_printer(conn, project, 'profile = "bambu_x1c"\n')
        finally:
            db.listeners.pop()
        assert db.get_project(conn, project)["printer_toml"] == 'profile = "bambu_x1c"\n'
        assert heard == [("project", project, project)]
        with pytest.raises(ValueError, match="no project"):
            db.set_printer(conn, "nosuchproject", "")
    finally:
        conn.close()


def test_a_database_that_predates_project_files_migrates_forward(tmp_path):
    # Schema 2 databases from before project_files joined the first migration.
    raw = sqlite3.connect(tmp_path / "older.db")
    raw.executescript(db.MIGRATIONS[0].replace("CREATE TABLE project_files", "CREATE TABLE project_files_gone"))
    raw.executescript(db.MIGRATIONS[1])
    raw.execute("PRAGMA user_version = 2")
    raw.commit()
    raw.close()

    conn = db.connect(tmp_path / "older.db")
    try:
        assert conn.execute("PRAGMA user_version").fetchone()[0] == len(db.MIGRATIONS)
        columns = {row["name"] for row in conn.execute("PRAGMA table_info(project_files)")}
        assert {"path", "content", "executable"} <= columns
    finally:
        conn.close()


def test_a_database_that_predates_folders_migrates_forward(tmp_path):
    """The part is the unit now, so what already exists has to stay a folder."""
    raw = sqlite3.connect(tmp_path / "old.db")
    before = next(i for i, step in enumerate(db.MIGRATIONS) if "ADD COLUMN folder" in step)
    for step in db.MIGRATIONS[:before]:
        raw.executescript(step)
    for project, parts in (("many", ("a", "b")), ("one", ("solo",)), ("empty", ())):
        raw.execute(
            "INSERT INTO projects (id, name, created_at) VALUES (?, ?, 'now')", (project, project)
        )
        for name in parts:
            raw.execute(
                "INSERT INTO parts (id, project_id, name, kind, created_at)"
                " VALUES (?, ?, ?, 'part', 'now')",
                (f"{project}-{name}", project, name),
            )
    raw.execute(f"PRAGMA user_version = {before}")
    raw.commit()
    raw.close()

    conn = db.connect(tmp_path / "old.db")
    try:
        assert conn.execute("PRAGMA user_version").fetchone()[0] == len(db.MIGRATIONS)
        folders = dict(conn.execute("SELECT id, folder FROM projects"))
        assert folders == {"many": 1, "one": 0, "empty": 1}
        columns = {row["name"] for row in conn.execute("PRAGMA table_info(messages)")}
        assert "part" in columns
        # The sync columns that database carried are dropped on the way forward.
        columns = {row["name"] for row in conn.execute("PRAGMA table_info(parts)")}
        assert "visibility" not in columns and "public_url" not in columns
        columns = {row["name"] for row in conn.execute("PRAGMA table_info(projects)")}
        assert "backup" not in columns and "upgrade" not in columns
    finally:
        conn.close()


def test_promoting_a_container_hands_its_conversation_to_its_part(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        project_id = db.create_project(conn, "drab flange 1")
        db.create_part(conn, project_id, "bracket", "x = 1\n")
        db.add_message(conn, project_id, "user", "make it taller", None)
        db.add_message(conn, project_id, "assistant", "done", None, part="bracket")

        db.promote_to_folder(conn, project_id, "Shelf")
        rows = conn.execute("SELECT part FROM messages WHERE project_id = ?", (project_id,)).fetchall()
        assert [row["part"] for row in rows] == ["bracket", "bracket"]

        # Once it is a folder, an unnamed row is the folder's own conversation.
        db.add_message(conn, project_id, "user", "about the whole folder", None)
        db.promote_to_folder(conn, project_id, "Shelves")
        rows = conn.execute("SELECT part FROM messages WHERE project_id = ?", (project_id,)).fetchall()
        assert [row["part"] for row in rows] == ["bracket", "bracket", None]
    finally:
        conn.close()


def test_a_project_is_a_container_until_it_is_promoted(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        project_id = db.create_project(conn, "drab flange 1")
        assert db.get_project(conn, project_id)["folder"] == 0

        assert db.promote_to_folder(conn, project_id, "  Shelf brackets  ") == "Shelf brackets"
        row = db.get_project(conn, project_id)
        assert (row["folder"], row["name"]) == (1, "Shelf brackets")

        with pytest.raises(ValueError, match="needs a name"):
            db.promote_to_folder(conn, project_id, "   ")
        with pytest.raises(ValueError, match="no project"):
            db.promote_to_folder(conn, "nosuchproject", "Shelf brackets")
    finally:
        conn.close()


def test_a_second_part_turns_its_container_into_a_folder_named_for_the_set(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        project_id = db.create_project(conn, "Peppy Calibration Cube")
        db.create_part(conn, project_id, "vise_body", "from nurb import *\n")
        db.create_part(conn, project_id, "helper", "x = 1", kind="module")
        db.add_message(conn, project_id, "user", "make me a vise", None)
        assert db.get_project(conn, project_id)["folder"] == 0

        db.create_part(conn, project_id, "vise_jaw", "from nurb import *\n")
        row = db.get_project(conn, project_id)
        assert (row["folder"], row["name"]) == (1, "Vise")
        # The chat stays with the part it was opened from, where the person will look for it.
        assert [r["part"] for r in conn.execute("SELECT part FROM messages")] == ["vise_body"]

        # A folder keeps its name, the person's or this one, as more parts land.
        db.rename_project(conn, project_id, "Bench vise")
        db.create_part(conn, project_id, "knob", "from nurb import *\n")
        assert db.get_project(conn, project_id)["name"] == "Bench vise"
    finally:
        conn.close()


def test_a_project_is_called_what_its_design_is(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    piece = "from nurb import *\n\n@part\ndef {0}():\n    return Box(1, 1, 1)\n"
    design = 'from nurb import *\n\n@assembly\ndef {0}():\n    return use("basil_base"), use("pot_clip")\n'
    called = lambda project: db.get_project(conn, project)["name"]  # noqa: E731
    try:
        for named, expected in ((None, "Basil waterer"), ("For Mom", "For Mom")):
            project = db.create_project(conn, "Peppy Calibration Cube")
            for name in ("basil_base", "pot_clip"):
                db.create_part(conn, project, name, piece.format(name))
            assert called(project) == "Basil base"
            if named:
                db.rename_project(conn, project, named)
            made = db.create_part(conn, project, "basil_waterer", design.format("basil_waterer"))
            assert called(project) == expected
            # Named back by the person, it stays, whatever happens to the design.
            db.rename_project(conn, project, "Basil base")
            db.add_revision(conn, made, design.format("basil_waterer") + "# bigger\n")
            assert called(project) == "Basil base"
        # An agent that starts with the design itself, and one that fills in a draft.
        project = db.create_project(conn, "Peppy Calibration Cube")
        draft = db.create_part(conn, project, "new_part", "")
        db.create_part(conn, project, "basil_base", piece.format("basil_base"))
        db.rename_project(conn, project, "Basil base")
        db.adopt_draft(conn, draft, "basil_waterer", design.format("basil_waterer"))
        assert called(project) == "Basil waterer"
    finally:
        conn.close()


def test_a_set_shares_its_leading_words_or_takes_its_first_part_name():
    assert db.folder_name(["vise_body", "vise_jaw", "vise"]) == "Vise"
    assert db.folder_name(["cable_clip_small", "cable_clip_large"]) == "Cable clip"
    assert db.folder_name(["hook", "shelf"]) == "Hook"


def test_the_upgrade_folds_a_container_that_already_holds_a_set(tmp_path):
    # Set up the old schema so migrations after the fold also run for the first time.
    fold = next(i for i, step in enumerate(db.MIGRATIONS) if callable(step))
    conn = sqlite3.connect(tmp_path / "x.db", autocommit=True)
    conn.row_factory = sqlite3.Row
    for sql in db.MIGRATIONS[:fold]:
        conn.executescript(sql)
    conn.execute(f"PRAGMA user_version = {fold}")
    try:
        project_id = db.create_project(conn, "Peppy Calibration Cube")
        db.create_part(conn, project_id, "vise_body", "from nurb import *\n")
        db.create_part(conn, project_id, "vise_jaw", "from nurb import *\n")
        alone = db.create_project(conn, "Jolly Raft")
        db.create_part(conn, alone, "hook", "from nurb import *\n")
        # As a nurb before the fold left it.
        conn.execute("UPDATE projects SET folder = 0, name = 'Peppy Calibration Cube'")
        db.migrate(conn)

        row = db.get_project(conn, project_id)
        assert (row["folder"], row["name"]) == (1, "Vise")
        assert db.get_project(conn, alone)["folder"] == 0
    finally:
        conn.close()


def test_moving_a_loose_part_takes_its_whole_chat_and_its_measurements(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        loose = db.create_project(conn, "drab flange 1")
        target = db.create_project(conn, "target", folder=True)
        part_id = db.create_part(conn, loose, "clip", 'from nurb import *\nspan = measured("span")\n')
        db.set_measurement(conn, loose, "span", 40, "calipers")
        db.set_measurement(conn, loose, "gap", 3, "calipers")
        db.set_measurement(conn, target, "gap", 5, "ruler")
        db.add_message(conn, loose, "user", "make a clip", {})

        db.move_part(conn, part_id, target)

        # The folder's own number wins a clash, because the folder owns its measurements.
        values = {row["name"]: row["value"] for row in db.measurements_of(conn, target)}
        assert values == {"gap": 5.0, "span": 40.0}
        moved = conn.execute(
            "SELECT content, part FROM messages WHERE project_id = ?", (target,)
        ).fetchall()
        assert [(row["content"], row["part"]) for row in moved] == [("make a clip", "clip")]
    finally:
        conn.close()


def test_moving_an_assembly_takes_its_parts_and_leaves_the_others_what_they_need(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        home, target = (db.create_project(conn, name, folder=True) for name in ("home", "target"))
        source = "from nurb import *\n\n@{}\ndef {}():\n    return {}\n".format
        ids = {}
        for name, kind, returned in (
            ("screw", "part", "Box(1, 1, measured('long'))"), ("lid", "part", "Box(9, 9, 1)"), ("hinge", "assembly", "[use('screw')]"),
            ("chest", "assembly", "[use('lid'), use('hinge')]"), ("shelf", "assembly", "[use('screw')]"), ("spare", "part", "Box(1, 1, 1)"),
        ):
            ids[name] = db.create_part(conn, home, name, source(kind, name, returned))
        db.set_measurement(conn, home, "long", 12, "calipers")

        # A part of that name is there already, so nothing moves at all.
        taken = db.create_part(conn, target, "screw", source("part", "screw", "Box(2, 2, 2)"))
        with pytest.raises(ValueError, match="already has a part called screw"):
            db.move_design(conn, ids["chest"], target)
        assert {row["name"]: row["id"] for row in db.parts_of(conn, home)} == ids
        assert [row["id"] for row in db.parts_of(conn, target)] == [taken]
        db.delete_part(conn, taken)

        copies = db.move_design(conn, ids["chest"], target)

        there = {row["name"]: row["id"] for row in db.parts_of(conn, target)}
        assert set(there) == {"chest", "lid", "hinge", "screw"}
        # The shelf still needs its screw, so the chest got one of its own.
        assert {row["name"]: row["id"] for row in db.parts_of(conn, home)} == {name: ids[name] for name in ("screw", "shelf", "spare")}
        assert copies == {ids["screw"]: there["screw"]} and (there["chest"], there["lid"]) == (ids["chest"], ids["lid"])
        assert [row["name"] for row in db.measurements_of(conn, target)] == ["long"]
    finally:
        conn.close()


def test_a_moved_assembly_keeps_its_conversation_its_shared_files_its_fit_tests_and_its_credit(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        home, target, other = (db.create_project(conn, name, folder=True) for name in ("home", "target", "other"))
        source = "from nurb import *\n{}\n@{}\ndef {}():\n    return {}\n".format
        for project, wall in ((home, 2), (other, 3)):
            db.create_part(conn, project, "sizes", f"from more import x\nwall = {wall}\nlong = measured('long')\n", kind="module")
        db.create_part(conn, home, "more", "x = 1\n", kind="module")
        db.set_measurement(conn, home, "long", 12, "calipers")
        ids = {name: db.create_part(conn, home, name, source(top, kind, name, returned)) for name, kind, top, returned in (
            ("pin", "part", "", "Box(1, 1, 5)"), ("lid", "part", "from sizes import wall", "Box(9, 9, wall)"),
            ("lid_fit_test", "part", "", "cut_from('lid', Box(5, 5, 5))"), ("chest", "assembly", "", "[use('lid'), use('pin')]"),
            ("shelf", "assembly", "", "[use('pin')]"),
        )}
        db.add_origin(conn, ids["pin"], {"host": "nurb.app", "id": "abc", "name": "Tom"})
        db.add_message(conn, target, "user", "before", {})
        for text, part in (("1", "chest"), ("2", "lid"), ("3", "shelf"), ("4", "chest"), ("5", "lid")):
            db.add_message(conn, home, "user", text, {}, part=part)

        def said(project):
            return [row["content"] for row in conn.execute("SELECT content FROM messages WHERE project_id = ? ORDER BY sequence_number", (project,))]

        # The other project's file of that name says something else, so the lid would come out thicker there.
        with pytest.raises(ValueError, match="different shared file called sizes"):
            db.move_design(conn, ids["chest"], other)
        assert said(home) == ["1", "2", "3", "4", "5"] and len(db.parts_of(conn, home)) == 7

        copies = db.move_design(conn, ids["chest"], target)
        assert said(target) == ["before", "1", "2", "4", "5"] and said(home) == ["3"]
        assert {row["name"] for row in db.parts_of(conn, target)} == {"chest", "lid", "lid_fit_test", "pin", "sizes", "more"}
        assert {row["name"] for row in db.parts_of(conn, home)} == {"pin", "shelf", "sizes", "more"}
        assert [row["name"] for row in db.measurements_of(conn, target)] == ["long"]
        assert db.origin_of(conn, copies[ids["pin"]])["name"] == "Tom"
    finally:
        conn.close()


def test_moving_a_part_out_of_a_folder_takes_the_measurements_it_reads(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        home = db.create_project(conn, "home", folder=True)
        target = db.create_project(conn, "target", folder=True)
        part_id = db.create_part(conn, home, "clip", 'from nurb import *\nspan = measured("span")\n')
        db.set_measurement(conn, home, "span", 40, "calipers")
        db.set_measurement(conn, home, "wall", 80, "tape")

        db.move_part(conn, part_id, target)

        assert [row["name"] for row in db.measurements_of(conn, target)] == ["span"]
        assert [row["name"] for row in db.measurements_of(conn, home)] == ["span", "wall"]
    finally:
        conn.close()


def test_moving_a_part_carries_the_scans_it_reads(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        source = 'from nurb import *\n\n@part\ndef holder(w=1.0):\n    s = scanned("phone")\n    return Box(1, 1, 1)\n'
        loose = db.create_project(conn, "container")
        part_id = db.create_part(conn, loose, "holder", source)
        db.add_project_file(conn, loose, "objects/phone.stl", b"solid x\nendsolid x\n")
        folder_a = db.create_project(conn, "Folder", folder=True)
        db.move_part(conn, part_id, folder_a)
        assert [r["path"] for r in db.project_files_of(conn, folder_a)] == ["objects/phone.stl"]

        # Out of a folder, only the scans this part reads go with it.
        db.add_project_file(conn, folder_a, "objects/drill.stl", b"solid y\nendsolid y\n")
        folder_b = db.create_project(conn, "Other", folder=True)
        db.move_part(conn, part_id, folder_b)
        assert [r["path"] for r in db.project_files_of(conn, folder_b)] == ["objects/phone.stl"]
    finally:
        conn.close()


def test_moving_a_part_takes_its_history_and_its_chat(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        home = db.create_project(conn, "home", folder=True)
        target = db.create_project(conn, "target", folder=True)
        part_id = db.create_part(conn, home, "hook", "from nurb import *\n")
        other_id = db.create_part(conn, home, "shelf", "from nurb import *\n")
        db.add_revision(conn, part_id, "from nurb import *\n# two\n")
        db.add_message(conn, home, "user", "about the hook", {}, part="hook")
        db.add_message(conn, home, "user", "about the shelf", {}, part="shelf")
        db.add_message(conn, home, "user", "about nothing", {})
        db.add_message(conn, target, "user", "already here", {})

        assert db.move_part(conn, part_id, target) == home

        assert db.get_project(conn, target) is not None
        assert [row["name"] for row in db.parts_of(conn, target)] == ["hook"]
        assert [row["name"] for row in db.parts_of(conn, home)] == ["shelf"]
        revisions = conn.execute(
            "SELECT COUNT(*) FROM part_revisions WHERE part_id = ?", (part_id,)
        ).fetchone()[0]
        assert revisions == 2

        moved = conn.execute(
            "SELECT content, sequence_number FROM messages WHERE project_id = ?"
            " ORDER BY sequence_number",
            (target,),
        ).fetchall()
        assert [row["content"] for row in moved] == ["already here", "about the hook"]
        assert [row["sequence_number"] for row in moved] == [1, 2]
        left = conn.execute(
            "SELECT content FROM messages WHERE project_id = ? ORDER BY sequence_number", (home,)
        ).fetchall()
        assert [row["content"] for row in left] == ["about the shelf", "about nothing"]

        # A later turn in the target still gets a number nothing else holds.
        db.add_message(conn, target, "user", "and now", {}, part="hook")
        numbers = [
            row["sequence_number"]
            for row in conn.execute(
                "SELECT sequence_number FROM messages WHERE project_id = ?", (target,)
            )
        ]
        assert sorted(numbers) == [1, 2, 3]

        db.create_part(conn, target, "shelf", "from nurb import *\n")
        with pytest.raises(ValueError, match="already has a part called shelf"):
            db.move_part(conn, other_id, target)
        assert db.get_project(conn, home) is not None
        with pytest.raises(ValueError, match="no part"):
            db.move_part(conn, "nosuchpart", target)
        with pytest.raises(ValueError, match="no project"):
            db.move_part(conn, other_id, "nosuchproject")
    finally:
        conn.close()


def test_renaming_a_part_carries_its_transcript_and_its_function(tmp_path):
    """The name is the file's name, so the turns about the part follow it, and the
    @part function takes the new name so the source agrees with the part."""
    conn = db.connect(tmp_path / "x.db")
    project_id, _ = folder.import_folder(conn, pathlib.Path(__file__).parents[1] / "examples" / "demo")
    part = conn.execute("SELECT id FROM parts WHERE name = 'bracket'").fetchone()
    db.add_message(conn, project_id, "user", "make it taller", {}, part="bracket")

    assert db.part_name_from("  Shelf Bracket! ") == "shelf_bracket"
    db.rename_part(conn, part["id"], "shelf_bracket")

    row = conn.execute(
        "SELECT parts.name, part_revisions.source, part_revisions.note FROM parts"
        " JOIN part_revisions ON part_revisions.id = parts.current_revision_id WHERE parts.id = ?",
        (part["id"],),
    ).fetchone()
    assert row["name"] == "shelf_bracket"
    assert "def shelf_bracket(" in row["source"] and "def bracket(" not in row["source"]
    assert row["note"] == "Renamed from bracket"
    assert conn.execute("SELECT part FROM messages WHERE project_id = ?", (project_id,)).fetchone()["part"] == "shelf_bracket"

    with pytest.raises(ValueError, match="can't be a part name"):
        db.rename_part(conn, part["id"], "9lives")
    conn.close()


def test_renaming_a_part_rewrites_the_assemblies_that_use_it(tmp_path):
    """use() opens parts/{name}.py, so a caller left saying the old name stops building."""
    from nurb import builder

    src = tmp_path / "src"
    (src / "parts").mkdir(parents=True)
    (src / "parts" / "hook.py").write_text(
        "from nurb import *\n\n@part\ndef hook(width=20.0):\n    return Box(width, 40, 4)\n"
    )
    (src / "parts" / "on_the_wall.py").write_text(
        "from nurb import *\n\n@assembly\ndef on_the_wall():\n    return use(\"hook\"), use('hook', width=30.0)\n"
    )
    conn = db.connect(tmp_path / "x.db")
    project_id, _ = folder.import_folder(conn, src)
    part = conn.execute("SELECT id FROM parts WHERE name = 'hook'").fetchone()
    db.rename_part(conn, part["id"], "hook_bracket")

    out = tmp_path / "out"
    materialize.materialize(conn, project_id, into=out)
    caller = (out / "parts" / "on_the_wall.py").read_text()
    assert 'use("hook_bracket")' in caller and "use('hook_bracket', width=30.0)" in caller
    shape, _, _ = builder.build(out / "parts" / "on_the_wall.py")
    assert shape.volume > 0
    conn.close()


def test_a_rename_keeps_the_title_exactly_as_typed(tmp_path):
    """"Drill Bits" is the same part name as drill_bits, but it is still what the person
    asked to see, so it saves even when the file's name does not move."""
    conn = db.connect(tmp_path / "x.db")
    project_id, _ = folder.import_folder(conn, pathlib.Path(__file__).parents[1] / "examples" / "demo")
    part = conn.execute("SELECT id FROM parts WHERE name = 'bracket'").fetchone()
    db.rename_part(conn, part["id"], db.part_name_from("Bracket"), title="Bracket")
    row = conn.execute("SELECT name, title FROM parts WHERE id = ?", (part["id"],)).fetchone()
    assert (row["name"], row["title"]) == ("bracket", "Bracket")
    db.rename_part(conn, part["id"], db.part_name_from("Shelf Bracket"), title="Shelf Bracket")
    row = conn.execute("SELECT name, title FROM parts WHERE id = ?", (part["id"],)).fetchone()
    assert (row["name"], row["title"]) == ("shelf_bracket", "Shelf Bracket")
    conn.close()


def test_a_draft_part_has_no_revision_and_a_free_name(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    project_id = db.create_project(conn, "shelves", folder=True)
    first, name = db.create_draft_part(conn, project_id, "a bin")
    assert db.DRAFT_NAMES.match(name)
    _, second = db.create_draft_part(conn, project_id, None)
    assert db.DRAFT_NAMES.match(second) and second != name
    row = conn.execute("SELECT current_revision_id, title FROM parts WHERE id = ?", (first,)).fetchone()
    assert (row["current_revision_id"], row["title"]) == (None, "a bin")
    # The newest draft is the one being described; an older one was walked away from.
    assert db.draft_of(conn, project_id)["name"] == second
    conn.close()


def test_adopting_an_old_draft_leaves_project_chat_alone(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    project = db.create_project(conn, "shelves", folder=True)
    draft, name = db.create_draft_part(conn, project, "a bin")
    db.add_message(conn, project, "user", "a bin", {}, part=name)
    db.add_message(conn, project, "assistant", "making a bin", {})
    db.add_message(conn, project, "user", "change the whole set", {"scoped": True})
    db.adopt_draft(conn, draft, "bin", "from nurb import *")
    rows = conn.execute("SELECT part FROM messages ORDER BY sequence_number")
    assert [row["part"] for row in rows] == ["bin", "bin", None]
    conn.close()


def test_a_draft_never_takes_a_deleted_parts_name(tmp_path, monkeypatch):
    conn = db.connect(tmp_path / "x.db")
    project_id = db.create_project(conn, "shelves", folder=True)
    draws = iter([7, 7, 8])
    monkeypatch.setattr(db.random, "randrange", lambda _: next(draws))
    gone, was = db.create_draft_part(conn, project_id, "a bin")
    db.add_message(conn, project_id, "user", "a bin", {}, part=was)
    db.delete_part(conn, gone)
    _, name = db.create_draft_part(conn, project_id, "a lid")
    assert (was, name) == ("new_part_7", "new_part_8")
    conn.close()


def test_a_draft_is_titled_by_the_opening_words():
    assert db.draft_title("  a hook   for the shed ") == "a hook for the shed"
    assert db.draft_title("one two three four five six seven eight, nine ten") == "one two three four five six seven eight…"
    assert db.draft_title("") is None


def test_moving_a_part_carries_the_artwork_it_reads(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        home = db.create_project(conn, "home", folder=True)
        target = db.create_project(conn, "target", folder=True)
        part_id = db.create_part(conn, home, "tag", 'from nurb import *\nadd_artwork(Box(9, 9, 2), "logo")\n')
        db.add_project_file(conn, home, "artwork/logo.svg", b"<svg/>")
        db.add_project_file(conn, home, "artwork/other.svg", b"<svg/>")

        db.move_part(conn, part_id, target)

        assert [row["path"] for row in db.project_files_of(conn, target)] == ["artwork/logo.svg"]
    finally:
        conn.close()


def test_the_index_behind_the_models_is_no_new_version(tmp_path):
    """An older nurb refuses a library of a newer version, and an index is no reason for that."""
    file = tmp_path / "x.db"
    with contextlib.closing(db.connect(file)) as conn:
        version = conn.execute("PRAGMA user_version").fetchone()[0]
        conn.execute("DROP INDEX build_runs_behind_glb")  # as an older nurb leaves it
    with contextlib.closing(db.connect(file)) as conn:
        assert conn.execute("PRAGMA user_version").fetchone()[0] == version == len(db.MIGRATIONS)
        plan = " ".join(row["detail"] for row in conn.execute(f"EXPLAIN QUERY PLAN {db._SUMMARY}?", ("run",)))
        assert "COVERING INDEX build_runs_behind_glb" in plan
        # Somebody else is writing. Opening a library that has the index doesn't wait for them.
        conn.execute("BEGIN IMMEDIATE")
        began = time.monotonic()
        db.connect(file).close()
        assert time.monotonic() - began < 2  # a lock would take the whole busy_timeout, and then fail
        conn.execute("ROLLBACK")


def test_builds_from_the_old_kernel_are_dropped_so_the_library_rebuilds(tmp_path):
    """OCCT 8 shapes some parts differently, so a 0.11 run must not stand in for a 0.15 build."""
    conn = db.connect(tmp_path / "x.db")
    try:
        project = db.create_project(conn, "p")
        part = db.create_part(conn, project, "bracket", "from nurb import *\n")
        revision = conn.execute("SELECT current_revision_id FROM parts WHERE id = ?", (part,)).fetchone()[0]
        conn.execute(
            "INSERT INTO build_runs (id, revision_id, status, started_at) VALUES ('old', ?, 'ok', 'then')",
            (revision,),
        )
        # As a library from before the kernel changed has it.
        conn.execute("DROP TABLE kernel_rebuild")
        conn.execute("DROP TABLE unfinished_checks")
        conn.execute("DROP TABLE views")
        conn.execute("DROP TABLE origins")
        conn.execute("DROP TABLE publications")
        conn.execute("DROP TABLE publish_presses")
        conn.execute("DROP TABLE own_boards")
        conn.execute("DROP TABLE places")
        conn.execute("DROP TABLE on_hand")
        conn.execute("DROP TABLE fit_versions")
        conn.execute("DROP TABLE found")
        conn.execute("DROP TABLE rooms")
        conn.execute("DROP TABLE printed_fits")
        conn.execute("DROP TABLE system_links")
        # Thirteen migrations that add tables and one that only changes data came since, so roll back past all fourteen.
        conn.execute(f"PRAGMA user_version = {len(db.MIGRATIONS) - 14}")
        conn.commit()
    finally:
        conn.close()

    conn = db.connect(tmp_path / "x.db")
    try:
        assert conn.execute("SELECT COUNT(*) FROM build_runs").fetchone()[0] == 0
        assert conn.execute("SELECT COUNT(*) FROM part_revisions").fetchone()[0] == 1
    finally:
        conn.close()


def test_a_project_is_written_out_anew_without_taking_its_folders_away(tmp_path):
    """Windows deletes no folder that anything has open. So the ones that are needed again stay, and nothing else does."""
    conn = db.connect(tmp_path / "x.db")
    try:
        project = db.create_project(conn, "p")
        part = db.create_part(conn, project, "shelf", "one")
        db.add_project_file(conn, project, "art/logos/a.svg", b"<svg/>")
        root = materialize.materialize(conn, project, into=tmp_path / "scratch")
        folders = [root / "parts", root / "art", root / "art" / "logos"]
        (root / "parts" / "gone.py").write_text("old")
        (root / "parts" / "__pycache__").mkdir()
        (root / "parts" / "__pycache__" / "shelf.pyc").write_text("old")
        (root / "art" / "old").mkdir()
        (root / "art" / "old" / "b.svg").write_text("old")
        (root / "left.toml").write_text("old")
        before = [f.stat().st_ino for f in folders]
        db.add_revision(conn, part, "two")
        materialize.materialize(conn, project, into=root)
        assert [f.stat().st_ino for f in folders] == before
        assert {f.relative_to(root).as_posix() for f in root.rglob("*")} == {"parts", "parts/shelf.py", "art", "art/logos", "art/logos/a.svg", "measurements.toml"}
        assert (root / "parts" / "shelf.py").read_text() == "two"
    finally:
        conn.close()


@pytest.mark.skipif(os.name == "nt", reason="an ordinary account makes no links there")
def test_a_link_in_place_of_a_folder_is_taken_away_and_never_followed(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    try:
        project = db.create_project(conn, "p")
        db.create_part(conn, project, "shelf", "one")
        theirs = tmp_path / "theirs"
        theirs.mkdir()
        (theirs / "mine.py").write_text("keep")
        root = tmp_path / "scratch"
        root.mkdir()
        (root / "parts").symlink_to(theirs)
        materialize.materialize(conn, project, into=root)
        assert not (root / "parts").is_symlink() and [f.name for f in theirs.iterdir()] == ["mine.py"]
    finally:
        conn.close()
