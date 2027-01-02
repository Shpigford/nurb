"""Many parts built by nurb itself, several at once: the same results as one by one, nothing old, and nobody in the way."""

import json
import threading
import time

import pytest

from nurb import crew, db, engine_run, serve

SHARED = "WIDE = 9.0\n"
PART = """from nurb import *
from system import WIDE
import time

@part
def {0}(tall={1}.0):
    time.sleep({2})
    return Box(WIDE, 20, tall) - Cylinder(2, 90)
"""
WHOLE = """from nurb import *

@assembly
def whole():
    return [Pos(0, i * 30, 0) * use(f"p{i}") for i in range(3)]
"""


@pytest.fixture
def library(tmp_path, monkeypatch):
    """What builds them, and the project: (conn, project, the parts by name, how to start)."""
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    monkeypatch.setattr(crew, "memory", lambda: (64, 48))  # whatever else runs beside the tests
    monkeypatch.setattr(engine_run, "_REBUILD", [])
    engine_run._stop_all()
    conn = db.connect()
    project = db.create_project(conn, "many")
    db.create_part(conn, project, "system", SHARED, kind="module")
    wake, stop, threads = threading.Event(), threading.Event(), []

    def start():
        threads.append(threading.Thread(target=serve.build_unbuilt, args=(wake, stop), daemon=True))
        threads[0].start()
        wake.set()

    def add(name, source):
        return db.create_part(conn, project, name, source)

    yield conn, project, add, start, wake
    stop.set()
    wake.set()
    engine_run._stop_all()
    for thread in threads:
        thread.join(30)
    until(lambda: not engine_run._BESIDE)
    assert not crew._hired
    conn.close()


def until(true, seconds=60):
    end = time.monotonic() + seconds
    while not true():
        assert time.monotonic() < end, "it never came"
        time.sleep(0.02)


def runs(conn):
    """What each part says of itself, by name, and how often it was built."""
    out = {}
    for row in conn.execute("SELECT p.name, b.* FROM build_runs b JOIN part_revisions r ON r.id = b.revision_id JOIN parts p ON p.id = r.part_id ORDER BY b.started_at"):
        stats = {k: v for k, v in json.loads(row["stats"]).items() if k not in engine_run.NOT_SAID}
        out.setdefault(row["name"], []).append((row["status"], row["glb"], row["render"], row["findings"], row["inspect_report"], row["params"], stats))
    return out


def test_parts_side_by_side_come_out_like_one_by_one(library, monkeypatch):
    conn, project, add, start, wake = library
    for i in range(6):
        add(f"p{i}", PART.format(f"p{i}", 5 + i, 0.3))
    add("whole", WHOLE)
    add("broken", "from nurb import *\n\n@part\ndef broken():\n    raise ValueError('no such thing')\n")
    monkeypatch.setattr(crew, "size", lambda: 3)
    most, run = [], engine_run._EngineWorker.run

    def seen(self, request, timeout):
        most.append((self.helper, request["part_name"], len(engine_run._BESIDE)))
        return run(self, request, timeout)

    monkeypatch.setattr(engine_run._EngineWorker, "run", seen)
    start()
    until(lambda: len(runs(conn)) == 8 and not engine_run.building())
    together = runs(conn)
    assert all(len(of) == 1 for of in together.values()), "each is built once"
    assert max(n for *_, n in most) == 3 and {True, False} == {helped for helped, *_ in most}
    # An assembly is for the project's own worker, which has the parts at hand.
    assert [helped for helped, name, _ in most if name == "whole"] == [False]
    assert together["broken"][0][0] == "error"

    monkeypatch.setattr(crew, "size", lambda: 0)
    conn.execute("DELETE FROM build_runs")
    engine_run.want_rebuild([p["id"] for p in db.parts_of(conn, project) if p["kind"] == "part"], project)
    for part in [p for p in db.parts_of(conn, project) if p["kind"] == "part"]:
        engine_run.run_build(conn, part["id"])
    alone = runs(conn)
    for name in together:
        assert together[name][0] == alone[name][-1], name


def test_a_shared_file_saved_meanwhile_is_in_every_part(library, monkeypatch):
    """Helpers keep their copy of the project for as long as nothing changes in it, and no longer."""
    conn, project, add, start, wake = library
    ids = [add(f"p{i}", PART.format(f"p{i}", 5 + i, 0.5)) for i in range(5)]
    monkeypatch.setattr(crew, "size", lambda: 3)
    start()
    until(lambda: len(engine_run._BESIDE) == 2 and len(runs(conn)) >= 1)
    shared = next(p for p in db.parts_of(conn, project) if p["name"] == "system")
    db.add_revision(conn, shared["id"], "WIDE = 12.0\n")
    engine_run.want_rebuild(ids, project)
    until(lambda: len(runs(conn)) == 5 and not engine_run.queued() and not engine_run.building())
    assert {name: of[-1][-1]["bbox"][0] for name, of in runs(conn).items()} == {f"p{i}": 12 for i in range(5)}


def test_what_somebody_asks_for_does_not_wait_for_them(library, monkeypatch):
    conn, project, add, start, wake = library
    for i in range(6):
        add(f"p{i}", PART.format(f"p{i}", 5 + i, 2))
    monkeypatch.setattr(crew, "size", lambda: 3)
    start()
    until(lambda: len(engine_run._BESIDE) == 3)
    mine = add("mine", PART.format("mine", 30, 0))
    _, made = engine_run.run_build(conn, mine)
    assert made["error"] is None and len(runs(conn)) < 6


def test_somebody_who_asks_for_the_very_part_gets_it_from_the_projects_own_worker(library, monkeypatch):
    conn, project, add, start, wake = library
    ids = {f"p{i}": add(f"p{i}", PART.format(f"p{i}", 5 + i, 1)) for i in range(6)}
    monkeypatch.setattr(crew, "size", lambda: 2)
    aside, run = [], engine_run._EngineWorker.run

    def seen(self, request, timeout):
        if self.helper:
            aside.append(request["part_name"])
        return run(self, request, timeout)

    monkeypatch.setattr(engine_run._EngineWorker, "run", seen)
    start()
    until(lambda: aside)
    name = aside[0]
    _, made = engine_run.run_build(conn, ids[name])
    assert made["error"] is None and made["glb_bytes"]
    until(lambda: len(runs(conn)) == 6 and not engine_run.building())
    assert all(len(of) == 1 for of in runs(conn).values()), "nobody built it again after that"


def test_what_takes_too_long_on_one_core_is_for_the_projects_own_worker(library, monkeypatch):
    conn, project, add, start, wake = library
    for i in range(4):
        add(f"p{i}", PART.format(f"p{i}", 5 + i, 0.2))
    monkeypatch.setattr(crew, "size", lambda: 2)
    run = engine_run._EngineWorker.run
    late = lambda self, request, timeout: engine_run._empty_result("too long", timed_out=True) if self.helper else run(self, request, timeout)  # noqa: E731
    monkeypatch.setattr(engine_run._EngineWorker, "run", late)
    start()
    until(lambda: len(runs(conn)) == 4 and not engine_run.building())
    assert all([one[0] for one in of] == ["ok"] for of in runs(conn).values())
