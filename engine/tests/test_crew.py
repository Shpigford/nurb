"""The parts of a big assembly made by several processes, and ahead of time: the same result, and nobody in the way."""

import json
import threading
import time
import warnings

import pytest

from nurb import answers, crew, db, engine_run
from test_big_assembly import PARTS, stored  # noqa: F401


@pytest.fixture(autouse=True)
def alone(monkeypatch):
    engine_run._stop_all()
    engine_run._warmed = engine_run._open_part = None
    monkeypatch.setattr(crew, "memory", lambda: (64, 48))  # whatever else runs beside the tests
    yield
    engine_run._stop_all()


def forget(project):
    """What an update leaves of the kept parts: nothing."""
    import shutil

    engine_run._stop_all()
    shutil.rmtree(db.home() / "scratch" / f"{project}.work", ignore_errors=True)


def result(conn, part):
    run = db.latest_run(conn, part)
    return run["glb"], run["findings"], run["inspect_report"], {k: v for k, v in json.loads(run["stats"]).items() if k not in ("ms", "_build_key", "_shape", "_card")}


@pytest.fixture
def pieces(monkeypatch):
    """Every part a helper made, as (name, what it answered)."""
    made, run = [], engine_run._EngineWorker.run

    def seen(self, request, timeout):
        out = run(self, request, timeout)
        if request.get("op") == "piece":
            made.append((request["part_name"], out.get("made")))
        return out

    monkeypatch.setattr(engine_run._EngineWorker, "run", seen)
    return made


def again(conn, part):
    """The same part built from nothing."""
    conn.execute("DELETE FROM build_runs")
    _, made = engine_run.run_build(conn, part)
    assert made["error"] is None
    return result(conn, part)


def test_helpers_change_nothing_but_the_time(stored, monkeypatch, pieces):  # noqa: F811
    conn, project, part = stored
    monkeypatch.setattr(crew, "size", lambda: 0)
    engine_run.run_build(conn, part)
    one = result(conn, part)
    assert pieces == []
    forget(project)
    monkeypatch.setattr(crew, "size", lambda: 2)
    assert again(conn, part) == one
    assert pieces and all(name == made for name, made in pieces) and {name for name, _ in pieces} <= set(PARTS)


def test_a_helper_that_dies_costs_nothing_but_time(stored, monkeypatch):  # noqa: F811
    conn, project, part = stored
    monkeypatch.setattr(crew, "size", lambda: 0)
    engine_run.run_build(conn, part)
    one = result(conn, part)
    forget(project)
    monkeypatch.setattr(crew, "size", lambda: 2)
    settle = engine_run._EngineWorker._settle

    def dying(self, root):
        settle(self, root)
        if self is not engine_run._WORKER:
            self.ending = True
            self.process.kill()

    monkeypatch.setattr(engine_run._EngineWorker, "_settle", dying)
    assert again(conn, part) == one


def test_a_part_that_does_not_build_says_so_with_helpers_too(stored, monkeypatch):  # noqa: F811
    conn, _, part = stored
    monkeypatch.setattr(crew, "size", lambda: 2)
    wheel = next(p for p in db.parts_of(conn, stored[1]) if p["name"] == "wheel")
    db.add_revision(conn, wheel["id"], PARTS["wheel"].replace("return Cylinder", "raise ValueError('no such wheel')\n    return Cylinder"))
    _, made = engine_run.run_build(conn, part)
    assert made["glb_bytes"] is None and "no such wheel" in made["error"]


def test_an_assembly_that_measures_a_part_gets_the_real_one(stored, monkeypatch):  # noqa: F811
    """On the dry run a missing part is a block, whose size may lead somewhere the real one doesn't."""
    conn, project, part = stored
    monkeypatch.setattr(crew, "size", lambda: 2)
    source = """from nurb import *

@assembly
def rack():
    plate = use("plate")
    wide = plate.bounding_box().size.X
    return [plate, Pos(0, 0, 30) * use("plate", wide=wide - 10), Pos(0, 0, 60) * use("pin"), Pos(0, 0, 90) * use("wheel")]
"""
    db.add_revision(conn, part, source)
    _, made = engine_run.run_build(conn, part)
    assert made["error"] is None and made["stats"]["bbox"][0] == 80
    helped = result(conn, part)
    forget(project)
    monkeypatch.setattr(crew, "size", lambda: 0)
    assert again(conn, part) == helped


SLOW = "from nurb import *\nimport time\n\n@part\ndef {0}():\n    time.sleep({1})\n    return Box(9, 9, 9)\n"


@pytest.fixture
def slow(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    monkeypatch.setattr(crew, "size", lambda: 2)
    conn = db.connect()
    project = db.create_project(conn, "slow")
    for i in range(6):
        db.create_part(conn, project, f"p{i}", SLOW.format(f"p{i}", 0.6))
    part = db.create_part(conn, project, "all", "from nurb import *\n\n@assembly\ndef all(lift=0.0):\n    return [Pos(i * 20, 0, lift if i == 5 else 0) * use(f\"p{i}\") for i in range(6)]\n")
    yield conn, project, part
    conn.close()


def test_a_build_with_helpers_stops_at_once(slow):
    conn, _, part = slow
    ended = []

    def build():
        mine = db.connect()
        try:
            engine_run.run_build(mine, part, attempt="stop me")
        except engine_run.Unwanted:
            ended.append(time.monotonic())
        finally:
            mine.close()

    thread = threading.Thread(target=build)
    thread.start()
    wait_for(lambda: engine_run._WORKER.crew.making)
    began = time.monotonic()
    engine_run.stop("stop me")
    thread.join(10)
    assert ended and ended[0] - began < 3 and not engine_run._WORKER.crew.waiting


def test_what_is_warmed_steps_aside_and_is_used(slow, monkeypatch):
    """Somebody opens an assembly after an update and changes a value while nurb is still getting it ready."""
    conn, project, part = slow
    engine_run.run_build(conn, part)
    forget(project)
    hushed = []
    monkeypatch.setattr(crew, "quiet", lambda process, on: hushed.append(on))
    engine_run.want_warm(part)
    done = []

    def warm():
        mine = db.connect()
        done.append(engine_run.warm_open(mine))
        mine.close()

    thread = threading.Thread(target=warm)
    thread.start()
    wait_for(lambda: engine_run._WORKER.crew.making)
    assert True in hushed and False not in hushed
    _, made = engine_run.run_build(conn, part, overrides={"lift": 3.0})
    assert made["error"] is None and made["stats"]["bbox"][2] == 12 and hushed[-1] is False
    thread.join(10)
    # It was called off, so it is still to be done, and then there is nothing left.
    assert done == [True] and engine_run._open_part == part
    assert engine_run.warm_open(conn) is True and engine_run._open_part is None
    engine_run.want_warm(part)
    assert engine_run.warm_open(conn) is False


def test_a_build_of_an_older_nurb_counts_again_once_this_one_comes_to_the_same(stored, monkeypatch):  # noqa: F811
    conn, project, part = stored
    engine_run.run_build(conn, part)
    runs = conn.execute("SELECT COUNT(*) FROM build_runs").fetchone()[0]
    forget(project)
    monkeypatch.setattr(crew, "quiet", lambda *a: None)
    monkeypatch.setattr(engine_run, "_engine", lambda: "a newer nurb")
    assert engine_run.stored_build(conn, dict(id=part)) is None
    events = []
    monkeypatch.setattr(db, "listeners", [lambda *event: events.append(event)])
    engine_run.want_warm(part)
    assert engine_run.warm_open(conn)
    # Nothing new is stored and no page hears of anything.
    assert engine_run.stored_build(conn, dict(id=part)) is not None
    assert conn.execute("SELECT COUNT(*) FROM build_runs").fetchone()[0] == runs and events == []


def older(conn, part, project, monkeypatch, **was):
    """The stored build as an older nurb left it, which knew less, and this nurb with nothing in its memory."""
    forget(project)
    monkeypatch.setattr(crew, "quiet", lambda *a: None)
    conn.execute("UPDATE build_runs SET stats=json_set(stats, '$._build_key', 'of an older one', '$.new_in_this_one', 1), slice='{\"grams\": 4}', started_at='2026-01-02T03:04:05.000006+00:00', finished_at='2026-01-02T03:04:07+00:00'")
    for column, value in was.items():
        conn.execute(f"UPDATE build_runs SET {column}=?", (value,))
    engine_run._warmed = None
    engine_run.want_warm(part)


def seen(conn, project, part):
    from nurb import serve

    return next(p for p in serve._project(conn, project)["parts"] if p["id"] == part)


def get_ready(conn):
    """What nurb does with the assembly somebody opened: again, until there is nothing left to do."""
    engine_run._missed, turns = None, 0
    while engine_run.warm_open(conn):
        turns += 1
        assert turns < 9, "it never comes to an end"
    if engine_run._missed:
        # Seen on GitHub's Windows machines about once in thirty rounds, and nobody knows why yet. This says it.
        warnings.warn(f"a build ahead of time came to nothing the first time: {engine_run._missed[2]}", stacklevel=2)
    return turns


def test_a_newer_nurb_says_what_the_older_one_missed_and_nothing_else_moves(stored, monkeypatch):  # noqa: F811
    conn, project, part = stored
    first, _ = engine_run.run_build(conn, part)
    conn.execute("INSERT INTO shares (part_id, share_id, token, run_id, shared_at) VALUES (?, 's', 't', ?, '2026-01-03')", (part, first))
    missed = conn.execute("SELECT findings FROM build_runs").fetchone()[0]
    older(conn, part, project, monkeypatch, findings='[{"rule": "gone", "severity": "fail", "message": "only the older one says this"}]')
    was, revisions = seen(conn, project, part), conn.execute("SELECT COUNT(*) FROM part_revisions").fetchone()[0]
    events = []
    monkeypatch.setattr(db, "listeners", [lambda *event: events.append(event)])
    assert get_ready(conn)
    now = seen(conn, project, part)
    assert [f["rule"] for f in now["build"]["findings"]] == [f["rule"] for f in json.loads(missed)] and was["build"]["findings"][0]["rule"] == "gone"
    # The page loads no picture anew, and nothing says that something was built or changed.
    for same in ("glb_url", "render_url", "thumbnail_url", "finished_at", "slice", "stale", "shown_revision"):
        assert now["build"][same] == was["build"][same], same
    assert now["build"]["slice"] == {"grams": 4} and now["share"]["current"] and was["share"]["current"] and now["revision"] == was["revision"]
    assert conn.execute("SELECT COUNT(*) FROM part_revisions").fetchone()[0] == revisions
    # The older answer stays for the card in the chat that is about it, and the new one is a build of this nurb.
    assert json.loads(conn.execute("SELECT findings FROM build_runs WHERE id=?", (first,)).fetchone()[0])[0]["rule"] == "gone"
    assert engine_run.stored_build(conn, dict(id=part)) is not None and [kind for kind, *_ in events] == ["build"]
    # Once is enough.
    engine_run._warmed = None
    engine_run.want_warm(part)
    get_ready(conn)
    assert len(events) == 1 and conn.execute("SELECT COUNT(*) FROM build_runs WHERE revision_id=(SELECT current_revision_id FROM parts WHERE id=?)", (part,)).fetchone()[0] == 2


def test_another_shape_is_drawn_anew_and_priced_anew(stored, monkeypatch):  # noqa: F811
    conn, project, part = stored
    engine_run.run_build(conn, part)
    glb = conn.execute("SELECT glb FROM build_runs").fetchone()[0]
    notes = 20 + int.from_bytes(glb[12:16], "little")
    for at, priced in ((notes - 1, True), (len(glb) - 1, False)):  # a note about the shape, and the shape itself
        conn.execute("DELETE FROM build_runs WHERE stats LIKE '%_again%'")
        older(conn, part, project, monkeypatch, glb=glb[:at] + bytes([glb[at] ^ 1]) + glb[at + 1:])
        was = seen(conn, project, part)["build"]
        assert get_ready(conn)
        now = seen(conn, project, part)["build"]
        assert now["glb_url"] != was["glb_url"] and now["finished_at"] == was["finished_at"] and (now["slice"] is not None) == priced


@pytest.mark.parametrize("came", [
    {"unwanted": True, "glb_bytes": None},
    {"glb_bytes": None, "error": "the CAD engine stopped during the build"},
    {"outside": True},
    {"findings": [{"rule": "check", "label": "the check itself failed", "severity": "fail", "message": "it broke", "where": None, "face": None}]},
])
def test_what_comes_to_nothing_once_does_not_leave_the_older_answer(stored, monkeypatch, capfd, came):  # noqa: F811
    conn, project, part = stored
    engine_run.run_build(conn, part)
    older(conn, part, project, monkeypatch, findings='[{"rule": "gone", "severity": "fail", "message": "only the older one says this"}]')
    real, asked = engine_run._on_worker, []

    def once(*a):
        asked.append(1)
        return {**real(*a), **(came if len(asked) == 1 else {})}

    monkeypatch.setattr(engine_run, "_on_worker", once)
    while engine_run.warm_open(conn):
        pass
    assert len(asked) == 2 and "gone" not in [f["rule"] for f in seen(conn, project, part)["build"]["findings"]]
    assert ("so once more" in capfd.readouterr().err) != ("unwanted" in came)


def test_what_changed_meanwhile_or_does_not_build_is_left_alone(stored, monkeypatch):  # noqa: F811
    conn, project, part = stored
    engine_run.run_build(conn, part)
    runs = lambda: conn.execute("SELECT COUNT(*) FROM build_runs").fetchone()[0]  # noqa: E731
    real = engine_run._on_worker
    older(conn, part, project, monkeypatch)
    monkeypatch.setattr(engine_run, "_on_worker", lambda *a: {**real(*a), "glb_bytes": None, "error": "it broke"})
    # Once more, and then no more.
    assert [engine_run.warm_open(conn) for _ in range(3)] == [True, True, False] and runs() == 1

    def edited(*a):
        result = real(*a)
        source = conn.execute("SELECT r.source FROM parts p JOIN part_revisions r ON r.id=p.current_revision_id WHERE p.id=?", (part,)).fetchone()[0]
        db.add_revision(conn, part, source + "\n# changed\n")
        return result

    older(conn, part, project, monkeypatch)
    monkeypatch.setattr(engine_run, "_on_worker", edited)
    assert engine_run.warm_open(conn) and runs() == 1


def test_an_old_answer_waits_for_memory_and_is_not_forgotten(stored, monkeypatch):  # noqa: F811
    conn, project, part = stored
    engine_run.run_build(conn, part)
    older(conn, part, project, monkeypatch)
    monkeypatch.setattr(crew, "memory", lambda: (8, 1))
    assert engine_run.warm_open(conn) is False and engine_run._open_part == part
    monkeypatch.setattr(crew, "memory", lambda: (8, 5))
    assert engine_run.warm_open(conn) and engine_run._open_part is None


def test_a_quiet_process_becomes_an_ordinary_one_again():
    import os
    import subprocess
    import sys

    process = subprocess.Popen([sys.executable, "-c", "import time; time.sleep(30)"])
    try:
        if sys.platform == "linux":
            level = lambda: os.sched_getscheduler(process.pid)  # noqa: E731
        elif sys.platform == "darwin":
            level = lambda: int(subprocess.run(["ps", "-o", "pri=", "-p", str(process.pid)], capture_output=True, text=True).stdout)  # noqa: E731
        else:
            level = lambda: None  # noqa: E731
        before = level()
        crew.quiet(process, True)
        quiet = level()
        crew.quiet(process, False)
        if sys.platform == "darwin":
            # A busy Mac takes a point or two off by itself; being quiet takes most of it.
            assert quiet < before / 2 < level()
        else:
            assert quiet == level() == before  # on Linux there would be no way back
        started = os.getpriority(os.PRIO_PROCESS, process.pid) if sys.platform != "win32" else None
        crew.lower(process)
        if started is not None:
            # Tests run under `nice` too, and nobody can raise a process above where it started.
            assert os.getpriority(os.PRIO_PROCESS, process.pid) == max(started, 10)
    finally:
        process.kill()
        process.wait()


def test_only_an_assembly_somebody_may_build_is_warmed(stored, monkeypatch):  # noqa: F811
    conn, project, part = stored
    monkeypatch.setattr(engine_run, "_on_worker", lambda *a: pytest.fail("it ran"))
    plate = next(p for p in db.parts_of(conn, project) if p["name"] == "plate")
    for one in (plate["id"], part, "gone"):  # a part, an assembly that was never built, and nothing
        engine_run.want_warm(one)
        assert engine_run.warm_open(conn) is False


def test_a_worker_can_only_ask_for_parts_of_its_own_project(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "pin.py").write_text("")
    fine = {"file": "f", "part_name": "pin", "overrides": {"a": 1, "b": (1.0, "x")}, "draft": False, "hinged": True, "scratch_root": "/elsewhere"}
    assert answers.pieces([fine], tmp_path) == [{k: v for k, v in fine.items() if k != "scratch_root"}]
    for shapeless in ([{}], ["pin"], [None]):
        with pytest.raises(answers.Garbled):
            answers.pieces(shapeless, tmp_path)
    for wrong in ({"part_name": "../pin"}, {"part_name": "other"}, {"overrides": {"a": object()}}, {"overrides": [1]}, {"file": 3}):
        with pytest.raises(answers.Garbled):
            answers.pieces([fine | wrong], tmp_path)


def test_a_file_saved_while_a_helper_works_never_gets_into_the_old_part(tmp_path, monkeypatch):
    """The part reads the shared file late. What was made of the new one must not be kept as made of the old one."""
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    monkeypatch.setattr(crew, "size", lambda: 2)
    conn = db.connect()
    project = db.create_project(conn, "late")
    shared = db.create_part(conn, project, "system", "TALL = 5.0\n", kind="module")
    late = "from nurb import *\nimport pathlib\nimport time\n\n@part\ndef {0}():\n    time.sleep(1.5)\n    said = (pathlib.Path(__file__).parent.parent / 'system.py').read_text()\n    return Box(9, 9, float(said.split('=')[1]))\n"
    for name in "abcd":
        db.create_part(conn, project, name * 2, late.format(name * 2))
    part = db.create_part(conn, project, "all", "from nurb import *\n\n@assembly\ndef all():\n    return [Pos(i * 20, 0, 0) * use(n) for i, n in enumerate(('aa', 'bb', 'cc', 'dd'))]\n")

    def stopped():
        mine = db.connect()
        try:
            engine_run.run_build(mine, part, attempt="first")
        except engine_run.Unwanted:
            pass
        finally:
            mine.close()

    thread = threading.Thread(target=stopped)
    thread.start()
    wait_for(lambda: len(engine_run._WORKER.crew.making) == 2)
    engine_run.call_off("first")
    db.add_revision(conn, shared, "TALL = 7.0\n")
    _, made = engine_run.run_build(conn, part)
    thread.join(20)
    assert made["error"] is None and made["stats"]["bbox"][2] == 7
    db.add_revision(conn, shared, "TALL = 5.0\n")
    engine_run._stop_all()  # so it can only come from the kept parts
    _, made = engine_run.run_build(conn, part)
    assert made["stats"]["bbox"][2] == 5
    conn.close()
    engine_run._stop_all()
    wait_for(lambda: not list((tmp_path / "scratch").glob("*.trials/crew-*")))


def test_the_dry_run_leaves_what_a_file_keeps_for_itself_alone(stored, monkeypatch):  # noqa: F811
    conn, project, part = stored
    monkeypatch.setattr(crew, "size", lambda: 2)
    db.add_revision(conn, part, """from nurb import *
import itertools
import random

COUNT = itertools.count(1)
DICE = random.Random(4)

@assembly
def rack():
    names = ("plate", "pin", "wheel", "tag")
    return [Pos(0, DICE.random() * 50, next(COUNT) * 30) * use(name) for name in names]
""")
    engine_run.run_build(conn, part)
    first = result(conn, part)
    # Every part is there now, so there is no dry run.
    assert again(conn, part) == first


def test_a_part_that_cannot_be_handed_over_is_made_once(stored, monkeypatch, pieces):  # noqa: F811
    """A gear knows its teeth by the kernel's own handles, which mean nothing in a file."""
    conn, project, part = stored
    monkeypatch.setattr(crew, "size", lambda: 2)
    wheel = next(p for p in db.parts_of(conn, project) if p["name"] == "wheel")
    db.add_revision(conn, wheel["id"], "from nurb import *\n\n@part\ndef wheel():\n    return gear(teeth=12, module=1.5, thickness=4, bore=4.4)\n")
    _, made = engine_run.run_build(conn, part)
    assert made["error"] is None
    conn.execute("DELETE FROM build_runs")
    pieces.clear()
    alone = set(engine_run._WORKER.crew.alone)
    plate = next(p for p in db.parts_of(conn, project) if p["name"] == "plate")
    db.add_revision(conn, plate["id"], PARTS["plate"].replace("holes=4", "holes=3"))
    _, made = engine_run.run_build(conn, part)
    assert made["error"] is None and "wheel" not in {name for name, _ in pieces} and engine_run._WORKER.crew.alone == alone


def test_a_helper_cannot_get_helpers(slow):
    """The code of a part runs in there, and it can say whatever nurb's own code can."""
    conn, project, part = slow
    ask = "from nurb import *\n\n@part\ndef p0():\n    from nurb import engine_run\n    more = engine_run._ask({'crew': [dict(file=str(i), part_name='p1', overrides={}, draft=False, hinged=False) for i in range(9)]})\n    return Box(9, 9, 9 if more is False else 1)\n"
    row = next(p for p in db.parts_of(conn, project) if p["name"] == "p0")
    db.add_revision(conn, row["id"], ask)
    engine_run.run_build(conn, part)
    assert len(crew._hired) <= 2 and not any(helper.crew.helpers for helper in crew._hired)


def test_helpers_that_are_told_to_go_make_room_at_once():
    gone = threading.Event()

    class Helper:  # one that takes long to end
        def run(self, request, timeout):
            gone.wait(10)
            return {}

        def end(self):
            pass

        _stop = end

    first, second = crew.Crew(Helper), crew.Crew(Helper)
    before = threading.active_count()
    parts = [{"file": str(i), "folder": None} for i in range(4)]
    try:
        first.want(parts, 2)
        assert len(crew._hired) == 2
        wait_for(lambda: len(first.making) == 2)
        old = first.helpers
        first.leave()
        second.want(parts, 2)
        assert len(second.helpers) == 2
        second.leave()
        # The same crew again, for the same parts: it waits for nothing the old helpers had in hand.
        first.want(parts, 2)
        assert len(first.helpers) == 2 and not {*first.helpers} & {*old}
        wait_for(lambda: len(first.making) == 2)
        assert len(first.waiting) == 2
    finally:
        first.leave()
        second.leave()
        gone.set()
    wait_for(lambda: threading.active_count() <= before)


def test_a_helper_ended_while_it_starts_is_not_waited_for(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "p.py").write_text(SLOW.format("p", 30))
    helper, said = engine_run._EngineWorker(), []
    ask = {"op": "piece", "scratch_root": str(tmp_path), "part_name": "p", "overrides": {}, "draft": False, "hinged": False}
    thread = threading.Thread(target=lambda: said.append(helper.run(ask, 240)))
    thread.start()
    wait_for(lambda: helper.trying[1])  # it was asked, and can't have begun
    helper.end()
    thread.join(10)
    assert said and said[0]["error"]


@pytest.mark.parametrize("total, free, cores, helpers", [
    (8, 6, 8, 3), (8, 3.9, 8, 0), (16, 12, 8, 7), (15.8, 12, 12, 9), (16, 4, 8, 1), (16, 2, 8, 0), (128, 100, 16, 15), (64, 60, 4, 3), (0, 0, 16, 0),
])
def test_helpers_fit_the_memory_there_is(monkeypatch, total, free, cores, helpers):
    monkeypatch.setattr(crew, "memory", lambda: (total, free))
    monkeypatch.setattr(crew.os, "cpu_count", lambda: cores)
    monkeypatch.setattr(crew, "_hired", set())
    assert crew.size() == helpers


def test_helpers_that_are_there_have_their_memory_already(monkeypatch):
    monkeypatch.setattr(crew, "memory", lambda: (64, 5))
    monkeypatch.setattr(crew.os, "cpu_count", lambda: 16)
    monkeypatch.setattr(crew, "_hired", {1, 2})
    assert crew.size() == 4


REAL = crew.memory


def test_this_computer_says_how_much_memory_it_has():
    total, free = REAL()
    assert 1 < total < 5000 and 0 <= free <= total


def test_nothing_is_got_ready_when_memory_is_tight(stored, monkeypatch):  # noqa: F811
    conn, _, part = stored
    engine_run.run_build(conn, part)
    monkeypatch.setattr(crew, "memory", lambda: (16, 2.5))
    monkeypatch.setattr(engine_run, "_on_worker", lambda *a: pytest.fail("it ran"))
    engine_run.want_warm(part)
    engine_run._warmed = None
    assert engine_run.warm_open(conn) is False


def wait_for(there, seconds=20):
    until = time.monotonic() + seconds
    while not there():
        assert time.monotonic() < until
        time.sleep(0.02)
