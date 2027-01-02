"""What the engine hands the desktop app to send as a crash report, and what it never does."""

import json
import pathlib
import sqlite3

import pytest

from nurb import builder, checks, db, engine_run, failures, reports


def said(capfd):
    return [json.loads(line.partition(reports.MARK)[2]) for line in capfd.readouterr().err.splitlines() if reports.MARK in line]


def raised(tmp_path, innermost, code):
    """An exception whose stack runs part file -> a nurb helper -> `innermost`."""
    part = tmp_path / "parts" / "box.py"
    part.parent.mkdir(parents=True)
    space = {}
    exec(compile("def deepest():\n" + code, innermost, "exec"), space)
    exec(compile("def helper():\n    deepest()\n", str(reports.NURB / "helper_for_test.py"), "exec"), space)
    exec(compile("def box():\n    helper()\n", str(part), "exec"), space)
    try:
        space["box"]()
    except Exception as exc:
        return exc, part


def test_a_kernel_failure_inside_a_nurb_helper_is_reported(tmp_path, capfd):
    exc, part = raised(tmp_path, "/venv/build123d/topology/three_d.py", "    raise RuntimeError('BRep_API: command not done')\n")
    reports.build_failed(exc, part)
    [one] = said(capfd)
    assert one["kind"] == "helper_failed"
    assert one["tags"]["reason"] == "kernel"
    assert one["tags"]["error"] == "RuntimeError"
    assert one["tags"]["helper"].endswith(".helper") and one["tags"]["failed_in"].endswith(".deepest")
    assert "box" not in json.dumps(one), "nothing of the person's part goes in a report"


def test_a_bug_in_nurb_is_reported_and_a_refusal_is_not(tmp_path, capfd, monkeypatch):
    # linecache reads the helper's source to tell a written `raise` from Python raising.
    lines = {"bug.py": "def deepest():\n    None.volume\n", "refusal.py": "def deepest():\n    raise TypeError('pegs go on a solid')\n"}
    monkeypatch.setattr(reports.linecache, "getline", lambda name, n: lines[pathlib.Path(name).name].splitlines()[n - 1])
    for name in lines:
        exc, part = raised(tmp_path / name, str(reports.NURB / name), lines[name].partition("\n")[2])
        reports.build_failed(exc, part)
    assert [r["tags"]["reason"] for r in said(capfd)] == ["bug"]


def test_a_failure_in_the_parts_own_code_is_not_reported(tmp_path, capfd):
    part = tmp_path / "parts" / "box.py"
    part.parent.mkdir()
    space = {}
    exec(compile("def box():\n    raise RuntimeError('BRep_API: command not done')\n", str(part), "exec"), space)
    try:
        space["box"]()
    except RuntimeError as exc:
        reports.build_failed(exc, part)
    assert said(capfd) == []


def test_a_crash_names_the_functions_above_the_part_and_not_below(tmp_path, capfd):
    part = tmp_path / "scratch" / "p" / "parts" / "box.py"
    dump = "\n".join(
        [
            "Fatal Python error: Segmentation fault",
            "Current thread 0x1 (most recent call first):",
            '  File "/venv/build123d/topology/three_d.py", line 10 in fillet',
            f'  File "{reports.NURB / "recall.py"}", line 250 in step',
            f'  File "{reports.NURB / "polish.py"}", line 20 in polish',
            f'  File "{part}", line 5 in box',
            f'  File "{reports.NURB / "builder.py"}", line 30 in _build',
        ]
    )
    found = reports.crash_site(dump, tmp_path / "scratch")
    assert found["part"] == "line 5 of box.py"
    reports.worker_crashed(found, -11)
    [one] = said(capfd)
    assert one["tags"] == {"exitcode": -11, "nurb_frame": "nurb.polish.polish", "build123d_frame": "three_d.fillet"}


def test_a_fillet_too_large_is_the_designs_own_also_in_an_assembly(tmp_path, capfd):
    """An assembly's steps run through `recall.step`, and from then on those of every part in that worker (NURB-DESKTOP-27)."""
    parts = tmp_path / "parts"
    parts.mkdir()
    for name, kind, gives in (("shelf", "assembly", "[fillet(box.edges(), 9), Pos(0, 0, 30) * Box(3, 3, 3)]"), ("box", "part", "fillet(box.edges(), 9)")):
        (parts / f"{name}.py").write_text(f"from nurb import *\n\n@{kind}\ndef {name}():\n    box = Box(20, 20, 4)\n    return {gives}\n")
        with pytest.raises(ValueError, match="creating a fillet") as failed:
            builder.build(parts / f"{name}.py")
        assert "step" in [one.name for one in failed.traceback], "it ran through there"
        reports.build_failed(failed.value, parts / f"{name}.py")
    assert said(capfd) == []


def test_the_same_fault_is_reported_once(capfd):
    reports.report("helper_refused", helper="nurb.crown.crown", refusal="test-once")
    reports.report("helper_refused", helper="nurb.crown.crown", refusal="test-once")
    assert len(said(capfd)) == 1


def test_a_library_that_rebuilt_on_a_new_kernel_is_counted_once(tmp_path, capfd):
    conn = db.connect(tmp_path / "x.db")
    try:
        project = db.create_project(conn, "p")
        kept = db.create_part(conn, project, "kept", "from nurb import *\n")
        grew = db.create_part(conn, project, "grew", "from nurb import *\n")
        broke = db.create_part(conn, project, "broke", "from nurb import *\n")
        current = {p: conn.execute("SELECT current_revision_id FROM parts WHERE id = ?", (p,)).fetchone()[0] for p in (kept, grew, broke)}
        for name, part in (("a", kept), ("b", grew), ("c", broke)):
            conn.execute(
                "INSERT INTO build_runs (id, revision_id, status, stats, findings, started_at) VALUES (?, ?, 'ok', '{\"volume\": 100.0}', '[]', 'then')",
                (name, current[part]),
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
        for name, part, status, volume, findings in (("d", kept, "ok", 100.0, "[]"), ("e", grew, "ok", 103.0, '[{"rule": "min_wall"}]'), ("f", broke, "error", None, "[]")):
            conn.execute(
                "INSERT INTO build_runs (id, revision_id, status, stats, findings, started_at) VALUES (?, ?, ?, ?, ?, 'now')",
                (name, current[part], status, json.dumps({"volume": volume} if volume else {}), findings),
            )
        conn.commit()
        reports.kernel_rebuild(conn)
        reports.kernel_rebuild(conn)
        [one] = said(capfd)
        assert one["kind"] == "kernel_rebuild"
        assert one["tags"] == {"parts": 3, "broke": 1, "changed_volume": 1, "changed_findings": 1, "unbuilt": 0}
    finally:
        conn.close()


def test_a_sibling_part_failing_under_use_is_the_persons_and_not_reported(tmp_path, capfd):
    from nurb import builder, failures
    from nurb.engine_run import _user_traceback

    parts = tmp_path / "parts"
    parts.mkdir()
    (parts / "stand.py").write_text("from nurb import *\nfrom system import missing\n\n@part\ndef stand(size=10.0):\n    return Box(size, size, size)\n")
    (parts / "desk.py").write_text("from nurb import *\n\n@assembly\ndef desk():\n    return use('stand')\n")
    try:
        builder.build(parts / "desk.py")
    except ImportError as exc:
        reports.build_failed(exc, parts / "desk.py")
        said_to_person = failures.said(_user_traceback(exc, parts / "desk.py"))
    assert said(capfd) == []
    assert said_to_person == failures.MISTAKE


def test_a_kernel_failure_under_a_helper_a_sibling_called_is_still_reported(tmp_path, capfd):
    # part -> use() -> the sibling's own code -> a nurb helper -> the kernel
    parts = tmp_path / "parts"
    parts.mkdir()
    space = {}
    exec(compile("def below_stand():\n    raise RuntimeError('BRep_API: command not done')\n", "/venv/build123d/topology/three_d.py", "exec"), space)
    exec(compile("def helper():\n    below_stand()\n", str(reports.NURB / "helper_for_test.py"), "exec"), space)
    exec(compile("def stand():\n    helper()\n", str(parts / "stand.py"), "exec"), space)
    exec(compile("def use():\n    stand()\n", str(reports.NURB / "assembly_for_test.py"), "exec"), space)
    exec(compile("def desk():\n    use()\n", str(parts / "desk.py"), "exec"), space)
    try:
        space["desk"]()
    except RuntimeError as exc:
        reports.build_failed(exc, parts / "desk.py")
    [one] = said(capfd)
    assert one["tags"]["reason"] == "kernel"
    assert one["tags"]["helper"].endswith(".helper") and one["tags"]["failed_in"].endswith(".below_stand")


def test_a_file_nurb_may_not_read_is_nurbs_fault_and_is_said_so(tmp_path, monkeypatch, capfd):
    monkeypatch.setattr(reports, "_sent", set())
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "a.py").write_text("from nurb import *\n\n@part\ndef a(size=10.0):\n    return Box(size, 10, 3)\n")

    def refused(*_):
        return pathlib.Path(tmp_path / "gone" / "secret-name").stat()

    monkeypatch.setattr(engine_run, "_keep", refused)
    result = [engine_run._build_in_process(tmp_path, "a") for _ in range(2)][0]
    assert failures.said(result["traceback"]) == failures.FAULT
    assert failures.OURS in result["traceback"], "the agent is told not to work around it"
    [one] = said(capfd)
    assert one["tags"]["reason"] == "system" and one["tags"]["error"] == "FileNotFoundError"
    assert "secret-name" not in json.dumps(one) and str(tmp_path) not in json.dumps(one)


def test_a_file_the_part_names_is_the_parts_own_mistake(tmp_path, capfd):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "a.py").write_text("from nurb import *\n\n@part\ndef a(size=10.0):\n    open('/nowhere/at/all')\n")
    result = engine_run._build_in_process(tmp_path, "a")
    assert failures.said(result["traceback"]) == failures.MISTAKE
    assert said(capfd) == []


def test_only_settings_a_shape_can_follow_are_in_the_digest(tmp_path, monkeypatch):
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path))
    folder = tmp_path / "nurb"
    folder.mkdir()
    (folder / "hardware.toml").write_text("hardware = []\n")
    before = checks.settings_digest()
    (folder / checks.LOGINS).write_text("[a]\n")
    assert checks.settings_digest() == before
    (folder / "hardware.toml").write_text("hardware = [1]\n")
    assert checks.settings_digest() != before
    # One that can't be read matches nothing, so no kept shape is used and nothing fails.
    (folder / "machines.toml").mkdir()
    assert checks.settings_digest() != checks.settings_digest()


def test_parts_that_failed_for_no_fault_of_theirs_are_built_again(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setattr(engine_run, "_REBUILD", [])
    conn = db.connect(tmp_path / "x.db")
    project = db.create_project(conn, "p")
    errors = {
        "refused": f"PermissionError: [Errno 1] Operation not permitted: '/home/{checks.LOGINS}'",
        "closed": "the CAD engine stopped during the build (exit code -15)",
        "wrong": "NameError: name 'Bx' is not defined",
    }
    ids = {}
    for name, error in errors.items():
        ids[name] = db.create_part(conn, project, name, "x")
        conn.execute(
            "INSERT INTO build_runs (id, revision_id, status, error, started_at)"
            " SELECT ?, current_revision_id, 'error', ?, ? FROM parts WHERE id = ?",
            (db.new_id(), error, db.now(), ids[name]),
        )
    engine_run.rebuild_refused(conn)
    assert engine_run._REBUILD == [ids["refused"], ids["closed"]]
    conn.close()


@pytest.mark.parametrize("call, says", [
    ("magnet('6x3', (0, 0, 5))", "magnet() needs where it goes first"),
    ("fasten(Plane.XY, 'M3', depth=5)", "fasten() needs where it goes first"),
    ("add_color(body - Box(99, 99, 99), '#ff0000')", "nothing left of the part"),
    ("add_color(Rectangle(5, 5), '#ff0000', body)", "this part is flat"),
    ("add_color(body, '#ff0000', body.solids())", "the region is one solid"),
    ("add_text(body, 'hi', body.faces())", "one flat face"),
    ("add_text(body, 'hi', Rectangle(5, 5) - Rectangle(9, 9))", "face= is empty"),
    ("print_in_place(body, None)", "takes solids"),
    ("measured('width', 30.0)", "takes the name and nothing else"),
    ("sdf.noise(5, seed=1.5)", "seed is a whole number"),
    ("show_with(body, None)", "not a NoneType"),
])
def test_the_wrong_thing_handed_to_a_helper_is_refused_with_a_sentence_and_is_no_fault_of_nurbs(tmp_path, capfd, call, says):
    part = tmp_path / "parts" / "box.py"
    part.parent.mkdir()
    part.write_text(f"from nurb import *\nfrom nurb import sdf\n\n\n@part\ndef box():\n    body = Box(10, 10, 10)\n    {call}\n    return body\n")
    with pytest.raises((ValueError, LookupError)) as raised:
        builder.build(part)
    assert says in str(raised.value)
    reports.build_failed(raised.value, part)
    assert said(capfd) == []


def test_a_mistake_in_a_file_that_a_part_uses_is_not_reported(tmp_path, capfd):
    part = tmp_path / "parts" / "whole.py"
    part.parent.mkdir()
    part.write_text("from nurb import *\n\n\n@assembly\ndef whole():\n    return use('leg')\n")
    (part.parent / "leg.py").write_text("from nurb import *\n\n\n@part\ndef leg():\nreturn Box(1, 1, 1)\n")
    with pytest.raises(IndentationError) as raised:
        builder.build(part)
    reports.build_failed(raised.value, part)
    assert said(capfd) == []
