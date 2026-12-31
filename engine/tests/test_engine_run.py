"""A build that starts from rows and ends in a build_runs row."""

import io
import json
import pathlib
import sys
import time

import pytest

from nurb import db, engine_run, folder

NOTCH = pathlib.Path(__file__).parents[1] / "examples" / "notch"

BROKEN = """from nurb import *


@part
def broken(width=10.0):
    return Box(width, width, 0)
"""

REFUSING = """from nurb import *


@part
def picky(width=10.0):
    reject("too small", param="width")
"""

EXITING = """from nurb import *


raise SystemExit("user source exited")
"""

SLEEPING = """from nurb import *


@part
def sleeping():
    import time
    time.sleep(60)
    return Box(10, 10, 10)
"""

CUBE = """from nurb import *


@part
def cube():
    return Box(10, 10, 10)
"""


@pytest.fixture
def conn(tmp_path):
    conn = db.connect(tmp_path / "x.db")
    yield conn
    conn.close()


def part_id(conn, project_id, name):
    return conn.execute(
        "SELECT id FROM parts WHERE project_id = ? AND name = ?", (project_id, name)
    ).fetchone()["id"]


def run_row(conn, run_id):
    return conn.execute("SELECT * FROM build_runs WHERE id = ?", (run_id,)).fetchone()


@pytest.mark.parametrize("tolerance,expected", [(0.1, [0.1]), (0.3, [0.3, 0.1])])
def test_mesh_check_reuses_only_a_matching_viewer_mesh(tmp_path, monkeypatch, tolerance, expected):
    from nurb import builder

    (tmp_path / "parts").mkdir()
    (tmp_path / "parts/cube.py").write_text(CUBE)
    calls = []
    triangulate = builder._triangulate

    def record(shape, tolerance, *args):
        calls.append(tolerance)
        return triangulate(shape, tolerance, *args)

    monkeypatch.setattr(builder, "_triangulate", record)
    result = engine_run._build_in_process(tmp_path, "cube", tolerance=tolerance, defer_render=True)
    assert result["glb_bytes"] and not result["findings"]
    assert calls == expected


def test_a_part_builds_and_is_recorded(conn, monkeypatch, tmp_path):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    project_id, _ = folder.import_folder(conn, NOTCH)
    run_id, result = engine_run.run_build(conn, part_id(conn, project_id, "shelf_basic"))

    row = run_row(conn, run_id)
    assert row["status"] == "ok"
    assert row["error"] is None
    assert len(row["glb"]) > 0
    assert "bbox" in json.loads(row["stats"])
    assert isinstance(json.loads(row["findings"]), list)
    assert result["glb_bytes"] == row["glb"]


def test_a_part_that_reads_measurements_builds(conn, monkeypatch, tmp_path):
    """`measured()` walks up from the part file, so it proves the scratch folder is whole."""
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    project_id, _ = folder.import_folder(conn, NOTCH)
    run_id, _ = engine_run.run_build(conn, part_id(conn, project_id, "mount_akrobin_rail"))
    assert run_row(conn, run_id)["status"] == "ok"


def test_a_raising_part_reports_the_users_own_frame(conn, monkeypatch, tmp_path):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    project_id = db.create_project(conn, "scratchpad")
    part = db.create_part(conn, project_id, "broken", BROKEN)
    run_id, result = engine_run.run_build(conn, part)

    row = run_row(conn, run_id)
    assert row["status"] == "error"
    assert row["glb"] is None
    first = row["error"].splitlines()[:2]
    assert first[0] == "Traceback (most recent call last):"
    assert first[1].startswith('  File "')
    assert 'parts/broken.py"' in first[1].replace("\\", "/")


def test_a_raising_part_still_offers_its_sliders(conn, monkeypatch, tmp_path):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    project_id = db.create_project(conn, "scratchpad")
    part = db.create_part(conn, project_id, "broken", BROKEN)
    run_id, result = engine_run.run_build(conn, part)

    assert [p["name"] for p in result["params"]] == ["width"]
    assert json.loads(run_row(conn, run_id)["params"]) == result["params"]


def test_a_refused_part_has_no_traceback(conn, monkeypatch, tmp_path):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    project_id = db.create_project(conn, "scratchpad")
    part = db.create_part(conn, project_id, "picky", REFUSING)
    run_id, result = engine_run.run_build(conn, part)

    assert run_row(conn, run_id)["error"] == "too small"
    assert "traceback" not in result
    assert result["params"]


def test_a_module_cannot_be_built(conn, monkeypatch, tmp_path):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    project_id = db.create_project(conn, "scratchpad")
    part = db.create_part(conn, project_id, "system", "VALUE = 1", kind="module")
    with pytest.raises(ValueError, match="module"):
        engine_run.run_build(conn, part)


def test_a_part_name_cannot_be_a_path(tmp_path):
    with pytest.raises(ValueError, match="not a part name"):
        engine_run.build(tmp_path, "../x")


def test_system_exit_is_an_error_and_the_warm_worker_survives(conn, monkeypatch, tmp_path):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    project_id = db.create_project(conn, "scratchpad")
    exiting = db.create_part(conn, project_id, "exiting", EXITING)
    cube = db.create_part(conn, project_id, "cube", CUBE)

    run_id, result = engine_run.run_build(conn, exiting)
    worker_pid = engine_run._WORKER.process.pid
    assert run_row(conn, run_id)["status"] == "error"
    assert result["error"] == "SystemExit: user source exited"

    next_run, next_result = engine_run.run_build(conn, cube)
    assert engine_run._WORKER.process.pid == worker_pid
    assert run_row(conn, next_run)["status"] == "ok"
    assert next_result["glb_bytes"]


def test_a_timed_out_build_is_killed_and_the_next_build_recovers(conn, monkeypatch, tmp_path):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    project_id = db.create_project(conn, "scratchpad")
    sleeping = db.create_part(conn, project_id, "sleeping", SLEEPING)
    cube = db.create_part(conn, project_id, "cube", CUBE)

    started = time.monotonic()
    run_id, result = engine_run.run_build(conn, sleeping, timeout=0.1)
    # Killed at the deadline rather than after the part's 60 s sleep. Killing and
    # replacing the worker took 2.5 s on a busy Windows runner, so the bound is loose.
    assert time.monotonic() - started < 15
    assert run_row(conn, run_id)["status"] == "error"
    assert "deadline" in result["error"]

    next_run, next_result = engine_run.run_build(conn, cube)
    assert run_row(conn, next_run)["status"] == "ok"
    assert next_result["glb_bytes"]


def test_materialization_runs_inside_the_timed_worker(conn, monkeypatch, tmp_path):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    project_id = db.create_project(conn, "scratchpad")
    cube = db.create_part(conn, project_id, "cube", CUBE)
    captured = {}

    def timed_worker(request, timeout):
        captured.update(request)
        captured["timeout"] = timeout
        return engine_run._empty_result("build exceeded the deadline", timed_out=True)

    engine_run._stop_all()  # so the worker in hand is this one, not a project left warm by another test
    monkeypatch.setattr(engine_run._WORKER, "run", timed_worker)
    run_id, result = engine_run.run_build(conn, cube, timeout=1)

    assert run_row(conn, run_id)["status"] == "error"
    assert "deadline" in result["error"]
    assert captured["scratch_root"] is None
    assert captured["database_path"] == str(tmp_path / "x.db")
    assert captured["project_id"] == project_id
    assert 0 < captured["timeout"] <= 1


def _alive_worker_pids():
    workers = [engine_run._WORKER, *engine_run._PARKED.values()]
    return {w.process.pid for w in workers if w.process is not None and w.process.is_alive()}


SIZED = "from nurb import *\n\n\n@part\ndef cube(width=10.0):\n    return Box(width, width, width)\n"


def _sized(conn, name):
    return db.create_part(conn, db.create_project(conn, name), "cube", SIZED)


def _change(conn, part, w):
    # A new size each time, so the build really runs rather than being served from the cache.
    engine_run.run_build(conn, part, {"width": w})
    return engine_run._WORKER.process.pid


def test_going_back_to_a_project_keeps_its_worker_warm(conn, monkeypatch, tmp_path):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    engine_run._stop_all()
    a, b = _sized(conn, "A"), _sized(conn, "B")
    pa = _change(conn, a, 11)
    pb = _change(conn, b, 12)
    assert pb != pa  # each project builds in its own worker
    # Going back and forth reuses the warm workers rather than starting them again.
    assert _change(conn, a, 13) == pa
    assert _change(conn, b, 14) == pb
    engine_run._stop_all()


def test_opening_a_second_project_has_a_worker_ready_for_it(conn, monkeypatch, tmp_path):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setattr(engine_run.crew, "memory", lambda: (64, 32))
    engine_run._stop_all()
    a, b = _sized(conn, "A"), _sized(conn, "B")
    of = lambda part: conn.execute("SELECT project_id FROM parts WHERE id = ?", (part,)).fetchone()[0]  # noqa: E731
    pa = _change(conn, a, 11)
    engine_run.warm(of(a))
    assert engine_run._WORKER.process.pid == pa  # its own is there already
    engine_run.warm(of(b))
    ready = engine_run._WORKER.process.pid
    engine_run.warm(of(b))
    assert ready != pa and _change(conn, b, 12) == ready
    assert _change(conn, a, 13) == pa  # and the first project kept its own
    # Without the memory for another, nothing is got ready.
    monkeypatch.setattr(engine_run.crew, "memory", lambda: (8, 1))
    engine_run.warm(of(_sized(conn, "C")))
    assert engine_run._WORKER.process.pid == pa
    engine_run._stop_all()


def test_only_a_few_workers_stay_warm_and_the_oldest_stops(conn, monkeypatch, tmp_path):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    engine_run._stop_all()
    pids = [_change(conn, _sized(conn, name), 11) for name in ("one", "two", "three", "four")]
    assert len(set(pids)) == 4  # four projects, four workers
    live = _alive_worker_pids()
    assert len(live) == engine_run.WARM_WORKERS  # only a few stay warm
    assert pids[0] not in live  # the oldest stopped
    assert pids[-1] in live  # the one in hand is alive
    engine_run._stop_all()


def test_a_big_idle_worker_stops_before_the_oldest(conn, monkeypatch, tmp_path):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    engine_run._stop_all()
    a, b = _sized(conn, "big"), _sized(conn, "small")
    big = _change(conn, a, 11)
    monkeypatch.setattr(engine_run, "_rss_bytes", lambda pid: 2_000_000_000 if pid == big else 40_000_000)
    _change(conn, b, 12)  # the big worker is parked, then stopped for holding too much
    assert big not in _alive_worker_pids()
    engine_run._stop_all()


def test_exports_carry_the_bytes_of_the_format_they_name(conn, monkeypatch, tmp_path):
    """One build's worth of geometry, three ways out of the worker."""
    import zipfile

    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    project_id = db.create_project(conn, "scratchpad")
    part = db.create_part(conn, project_id, "cube", CUBE)

    body, filename, note = engine_run.export_part(conn, part, "stl")
    assert filename == "cube.stl"
    assert note is None
    # An STL is either "solid" or an 80-byte header and a triangle count.
    assert body[:5] == b"solid" or len(body) == 84 + 50 * int.from_bytes(body[80:84], "little")

    body, filename, _ = engine_run.export_part(conn, part, "step")
    assert filename == "cube.step"
    assert body[:13] == b"ISO-10303-21;"

    body, filename, note = engine_run.export_part(conn, part, "3mf")
    assert filename == "cube.3mf"
    with zipfile.ZipFile(io.BytesIO(body)) as bundle:
        assert "3D/3dmodel.model" in bundle.namelist()
    # No printer named in this project, so the note says what the file is missing.
    assert note is None or note.startswith("geometry only:") or "wall" in note

    with pytest.raises(ValueError, match="does not export"):
        engine_run.export_part(conn, part, "obj")


def test_an_export_of_a_broken_part_is_a_sentence(conn, monkeypatch, tmp_path):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    project_id = db.create_project(conn, "scratchpad")
    part = db.create_part(conn, project_id, "broken", BROKEN)
    with pytest.raises(ValueError) as refused:
        engine_run.export_part(conn, part, "stl")
    assert "Traceback" not in str(refused.value)


def test_overrides_reach_the_exported_geometry(conn, monkeypatch, tmp_path):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    project_id = db.create_project(conn, "scratchpad")
    part = db.create_part(
        conn, project_id, "slab", "from nurb import *\n\n\n@part\ndef slab(width=10.0):\n    return Box(width, 10, 10)\n"
    )
    plain, _, _ = engine_run.export_part(conn, part, "stl")
    wider, _, _ = engine_run.export_part(conn, part, "stl", overrides={"width": 40.0})
    assert plain != wider


def test_a_revision_is_built_once_when_two_callers_race(conn, monkeypatch, tmp_path):
    """The request that wrote the revision and the background builder both reach for
    it, and the kernel ran twice (#334)."""
    import threading

    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    project_id = db.create_project(conn, "shop")
    db.create_part(conn, project_id, "cube", CUBE)
    part = part_id(conn, project_id, "cube")

    builds = []

    def slow_build(database_path, pid, part_name, overrides, profile, timeout, revision_id=None, measure=False, **_):
        builds.append(part_name)
        time.sleep(0.5)
        return engine_run._empty_result(None)

    monkeypatch.setattr(engine_run, "_build_project", slow_build)

    def build():
        own = db.connect(tmp_path / "x.db")
        try:
            engine_run.run_build(own, part)
        finally:
            own.close()

    threads = [threading.Thread(target=build) for _ in range(2)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join(timeout=30)

    assert builds == ["cube"]
    revision = conn.execute(
        "SELECT current_revision_id FROM parts WHERE id = ?", (part,)
    ).fetchone()[0]
    runs = conn.execute(
        "SELECT COUNT(*) FROM build_runs WHERE revision_id = ?", (revision,)
    ).fetchone()[0]
    assert runs == 1


def test_a_build_records_the_revision_it_was_asked_for(tmp_path, monkeypatch):
    """A build lets go of the serve's lock while it waits for the worker, and an edit
    can land in that wait. The run is filed under the revision the build read, so
    that is the source it has to build, not whatever is current by then."""
    import threading

    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    project_id = db.create_project(conn, "cubes")
    sized = "from nurb import *\n\n\n@part\ndef cube(width={}):\n    return Box(width, width, width)\n"
    part = db.create_part(conn, project_id, "cube", sized.format("10.0"))
    first = conn.execute("SELECT current_revision_id FROM parts WHERE id = ?", (part,)).fetchone()[0]
    lock, built = threading.Lock(), []

    def build():
        with lock, engine_run.holding(lock):
            built.append(engine_run.run_build(conn, part))

    engine_run._WORKER_LOCK.acquire()  # the worker is busy with somebody else's build
    try:
        building = threading.Thread(target=build)
        building.start()
        time.sleep(0.5)
        assert lock.acquire(timeout=5), "the build held the store lock while it waited"
        try:
            db.add_revision(conn, part, sized.format("30.0"))
        finally:
            lock.release()
    finally:
        engine_run._WORKER_LOCK.release()
    building.join()
    run_id, result = built[0]
    assert run_row(conn, run_id)["revision_id"] == first
    assert [p["default"] for p in result["params"]] == [10.0]
    conn.close()


def test_opening_a_model_warms_once_and_never_waits_for_a_build(monkeypatch):
    from types import SimpleNamespace

    started = []

    def start():
        started.append(True)
        worker.process = object()

    worker = SimpleNamespace(process=None, _start=start)
    monkeypatch.setattr(engine_run, "_WORKER", worker)
    with engine_run._WORKER_LOCK:
        engine_run.warm()
    assert not started
    engine_run.warm()
    engine_run.warm()
    assert started == [True]


@pytest.mark.skipif(sys.platform == "win32", reason="a link needs a right there that most accounts don't have")
def test_a_settings_folder_that_is_a_link_builds(conn, monkeypatch, tmp_path):
    """People who keep their settings in a repository have ~/.config as a link, and no design of theirs built on a Mac."""
    (tmp_path / "dotfiles").mkdir()
    (tmp_path / "config").symlink_to(tmp_path / "dotfiles")
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "config" / "nurb"))
    part = db.create_part(conn, db.create_project(conn, "p"), "cube", CUBE)
    run_id, result = engine_run.run_build(conn, part)
    assert run_row(conn, run_id)["status"] == "ok", result["error"]


@pytest.fixture
def waiting(conn, monkeypatch, tmp_path):
    """A design whose build has to wait, and `meanwhile`, which does something to it before its turn."""
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    project_id = db.create_project(conn, "p")
    part, built = db.create_part(conn, project_id, "cube", CUBE), engine_run._build_project

    def meanwhile(act):
        def later(*args, **kwargs):
            monkeypatch.setattr(engine_run, "_build_project", built)
            act()
            return built(*args, **kwargs)

        monkeypatch.setattr(engine_run, "_build_project", later)
        return part

    return meanwhile


def test_a_design_named_while_its_build_waited_is_built(conn, waiting):
    part = waiting(lambda: conn.execute("UPDATE parts SET name = 'brick'"))
    run_id, _ = engine_run.run_build(conn, part)
    assert run_row(conn, run_id)["status"] == "ok"


def test_a_design_moved_while_its_build_waited_is_no_failed_build(conn, waiting):
    other = db.create_project(conn, "other", folder=True)
    part = waiting(lambda: db.move_part(conn, conn.execute("SELECT id FROM parts").fetchone()["id"], other))
    with pytest.raises(engine_run.Unwanted, match="moved"):
        engine_run.run_build(conn, part)
    assert conn.execute("SELECT COUNT(*) FROM build_runs").fetchone()[0] == 0
    run_id, _ = engine_run.run_build(conn, part)
    assert run_row(conn, run_id)["status"] == "ok"
