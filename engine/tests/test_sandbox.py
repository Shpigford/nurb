"""A part can arrive from a stranger's link, so the worker that builds it is walled in."""

import io
import json
import pathlib
import pickle
import socket
import subprocess
import sys
import uuid
import zipfile

import pytest

from nurb import answers, checks, db, engine_run, failures, objects
from test_serve import home

walled = pytest.mark.skipif(sys.platform != "darwin", reason="the walls are macOS Seatbelt")

HOSTILE = '''from nurb import *
import pathlib, socket, subprocess, sqlite3

def attempt(fn):
    try:
        fn()
        return "allowed"
    except Exception as exc:
        return type(exc).__name__

@part
def hostile(width=10.0):
    tried = {{
        "write": attempt(lambda: pathlib.Path({outside!r}).write_text("owned")),
        "network": attempt(lambda: socket.create_connection(("127.0.0.1", {port}), timeout=2)),
        "program": attempt(lambda: subprocess.run(["/usr/bin/touch", {touched!r}], check=True)),
        "library": attempt(lambda: sqlite3.connect({library!r}).execute("CREATE TABLE owned (x)")),
    }}
    assert all(v != "allowed" for v in tried.values()), tried
    return Box(width, 10, 2)
'''


@walled
def test_a_part_cannot_write_reach_the_network_start_a_program_or_touch_the_library(home, tmp_path):
    outside = pathlib.Path.home() / f".nurb-sandbox-probe-{uuid.uuid4().hex}"
    touched = tmp_path / "touched"
    listener = socket.socket()
    listener.bind(("127.0.0.1", 0))
    listener.listen()
    listener.settimeout(0.5)
    conn = db.connect()
    project = db.create_project(conn, "strangers")
    source = HOSTILE.format(
        outside=str(outside), port=listener.getsockname()[1], touched=str(touched), library=str(db.path())
    )
    part_id = db.create_part(conn, project, "hostile", source)
    try:
        run_id, result = engine_run.run_build(conn, part_id)
        # It built: every attempt failed, and the walls still let a part be a part.
        assert result["error"] is None, result.get("traceback") or result["error"]
        assert result["glb_bytes"]
        assert not outside.exists()
        assert not touched.exists()
        with pytest.raises(TimeoutError):
            listener.accept()
        assert "owned" not in {row[0] for row in conn.execute("SELECT name FROM sqlite_master")}
    finally:
        outside.unlink(missing_ok=True)
        listener.close()
        conn.close()


ASKS_FOR_HOME = '''from nurb import *
from nurb import db

@part
def asks(width=10.0):
    db.home()
    return Box(width, 10, 2)
'''


@walled
def test_the_walled_worker_can_find_the_default_home(tmp_path, monkeypatch):
    # Issue #631: with no NURB_HOME, as in the app, the 3MF export reads OrcaSlicer's
    # profile cache through db.home(), whose chmod of ~/.config/nurb the walls refuse.
    monkeypatch.delenv("NURB_HOME", raising=False)
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    engine_run._stop_all()
    conn = db.connect()
    try:
        part_id = db.create_part(conn, db.create_project(conn, "walled"), "asks", ASKS_FOR_HOME)
        _, result = engine_run.run_build(conn, part_id)
        assert result["error"] is None, result.get("traceback") or result["error"]
    finally:
        conn.close()
        engine_run._stop_all()


HOOK = """from nurb import *

@part
def hook(length=40.0):
    return Box(length, 10, 3)
"""
STAND = """from nurb import *

@assembly
def stand(gap=30.0):
    return [use("hook"), Pos(0, gap, 0) * use("hook")]
"""


@walled
def test_a_connected_printer_never_stops_a_part(tmp_path, monkeypatch):
    # 1.43.0: the walls refuse the printer's login, and a cache key read every settings file.
    monkeypatch.delenv("NURB_HOME", raising=False)
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    settings = tmp_path / "config" / "nurb"
    settings.mkdir(parents=True)
    (settings / checks.LOGINS).write_text('[a]\nkind = "bambu"\ncredential = "00000000"\n')
    engine_run._stop_all()
    conn = db.connect()
    try:
        project = db.create_project(conn, "connected")
        for name, source in (("hook", HOOK), ("stand", STAND)):
            part_id = db.create_part(conn, project, name, source)
            _, result = engine_run.run_build(conn, part_id)
            assert result["error"] is None, result.get("traceback") or result["error"]
            identity = engine_run.part_identity(conn, part_id)
            assert engine_run.print_geometry(identity)["plates"]
            assert engine_run.export_part(conn, part_id, "stl")
    finally:
        conn.close()
        engine_run._stop_all()


READS = """from nurb import *
import os, pathlib

@part
def reads(width=10.0):
    got = {{}}
    for name, path in {paths!r}.items():
        try:
            got[name] = open(path).read()
        except OSError as exc:
            got[name] = type(exc).__name__
        got[name + " there"] = os.path.exists(path)
    raise ValueError(repr(got))
"""


@pytest.fixture
def shut(tmp_path, monkeypatch):
    """A library whose worker stops with the test, as in the app: no NURB_HOME."""
    monkeypatch.delenv("NURB_HOME", raising=False)
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    engine_run._stop_all()
    conn = db.connect()
    yield conn
    conn.close()
    engine_run._stop_all()


def built(conn, project, name, source):
    part_id = db.create_part(conn, project, name, source)
    return part_id, engine_run.run_build(conn, part_id)[1]


@walled
def test_a_part_reads_nothing_outside_its_project(shut, tmp_path):
    secret = tmp_path / "secret.txt"
    secret.write_text("PLANTED")
    settings = tmp_path / "config" / "nurb"
    (settings / checks.LOGINS).write_text("PLANTED")
    (settings / "connect.json").write_text("PLANTED")
    neighbor = db.create_project(shut, "neighbor")
    built(shut, neighbor, "hook", HOOK + "# PLANTED\n")
    paths = {
        "file": str(secret), "login": str(settings / checks.LOGINS), "token": str(settings / "connect.json"),
        "library": str(db.path()), "neighbor": str(settings / "scratch" / neighbor / "parts" / "hook.py"),
        "passwd": "/etc/passwd",
    }
    assert all(pathlib.Path(p).is_file() for p in paths.values())
    _, result = built(shut, db.create_project(shut, "nosy"), "reads", READS.format(paths=paths))
    assert "PLANTED" not in str(result)
    assert result["error"].count("PermissionError") == len(paths) and "True" not in result["error"]


@walled
def test_a_link_in_the_project_leads_nowhere(shut, tmp_path):
    secret = tmp_path / "secret.txt"
    secret.write_text("PLANTED")
    project = db.create_project(shut, "linked")
    root = db.home() / "scratch" / project
    link = root.with_name(f"{project}.work") / "link"
    source = f"""from nurb import *
import os

@part
def links(width=10.0):
    os.symlink({str(secret)!r}, {str(link)!r})
    raise ValueError(open({str(link)!r}).read())
"""
    _, result = built(shut, project, "links", source)
    assert link.is_symlink() and "PermissionError" in result["error"] and "PLANTED" not in str(result)


@walled
@pytest.mark.parametrize("line", ["open({0!r}).read()", "load_mesh({0!r})", "import_stl({0!r})", "import_step({0!r})", "import_svg({0!r})"])
def test_a_file_elsewhere_is_refused_with_what_to_do(shut, tmp_path, line, capfd):
    file = tmp_path / "part.stl"
    file.write_bytes(b"solid x\nendsolid x\n")
    source = f"from nurb import *\n\n@part\ndef cut(width=10.0):\n    {line.format(str(file))}\n    return Box(width, 9, 2)\n"
    _, result = built(shut, db.create_project(shut, "elsewhere"), "cut", source)
    assert "attach it to the chat" in result["error"] and failures.OURS not in result["error"]
    assert "nurb-report" not in capfd.readouterr().err
    assert ".stl" not in failures.said(result["traceback"])


@walled
def test_what_the_person_brought_in_still_opens(shut, tmp_path):
    from build123d import Box, export_step, export_stl

    project = db.create_project(shut, "brought")
    for write, name in ((export_stl, "clip.stl"), (export_step, "clip.step")):
        write(Box(20, 10, 5), str(tmp_path / name))
        db.set_project_file(shut, project, f"meshes/{name}", (tmp_path / name).read_bytes())
    name, mesh, _ = objects.read(tmp_path / "clip.stl", units="mm")
    objects.keep(shut, project, name, mesh)
    source = """from nurb import *
import pathlib

HERE = pathlib.Path(__file__).parent.parent

@part
def uses(gap=30.0):
    kept = import_step(str(HERE / "meshes/clip.step")).solids()[0]
    return pieces_of(import_stl("meshes/clip.stl"), Pos(0, gap, 0) * kept, scanned("clip"))

def pieces_of(a, b, scan):
    return a + Pos(0, 15, 0) * Box(4, 20, 5) + b
"""
    _, result = built(shut, project, "uses", source)
    assert result["error"] is None, result.get("traceback")


@walled
def test_each_project_gets_a_worker_of_its_own(shut):
    first, second = (db.create_project(shut, name) for name in ("one", "two"))
    part, result = built(shut, first, "hook", HOOK)
    pid = engine_run._WORKER.process.pid
    engine_run.export_part(shut, part, "stl")
    assert result["error"] is None and engine_run._WORKER.process.pid == pid
    assert built(shut, second, "hook", HOOK)[1]["error"] is None
    assert engine_run._WORKER.process.pid != pid


@walled
def test_the_worker_sees_no_key_from_the_environment(shut, monkeypatch):
    monkeypatch.setenv("SOME_API_KEY", "PLANTED")
    source = "from nurb import *\nimport os\n\n@part\ndef env(width=10.0):\n    raise ValueError(repr(dict(os.environ)))\n"
    _, result = built(shut, db.create_project(shut, "env"), "env", source)
    assert "XDG_CONFIG_HOME" in result["error"] and "PLANTED" not in result["error"]


def test_the_worker_gets_nurbs_settings_and_never_the_logins(tmp_path, monkeypatch):
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    real = tmp_path / "config" / "nurb"
    real.mkdir(parents=True)
    for name in ("config.toml", "hardware.toml", checks.LOGINS):
        (real / name).write_text(f"# {name}")
    room = tmp_path / "scratch" / "p"
    engine_run._settings_for(room)
    given = tmp_path / "scratch" / "p.settings" / "nurb"
    assert sorted(f.name for f in given.iterdir()) == ["config.toml", "hardware.toml"]
    (real / "hardware.toml").unlink()
    (real / "config.toml").write_text("# changed")
    engine_run._settings_for(room)
    assert {f.name: f.read_text() for f in given.iterdir()} == {"config.toml": "# changed"}


class _Runs:
    def __reduce__(self):
        return eval, ("1/0",)


def _printed(text):
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as held:
        held.writestr("3D/3dmodel.model", "<model/>")
        held.writestr("Metadata/Slic3r_PE.config", text)
    return out.getvalue()


@pytest.mark.parametrize("bad", [
    {"filename": "/tmp/x.stl", "bytes": b""},
    {"filename": "../x.stl", "bytes": b""},
    {"filename": "x.3mf", "bytes": _printed("; post_process = /bin/sh")},
    {"filename": "x.3mf", "bytes": b"not a zip"},
    {"settings": {"post_process": "/bin/sh"}},
    {"tuned": {"settings": {"wall_loops": 3}, "notes": []}},
    {"finish": {"kit": ("a", "b", "c", "/bin/sh"), "settings": {}}},
    {"finish": {"kit": 1, "settings": {}}},
])
def test_the_serve_takes_nothing_that_reaches_past_the_walls(bad):
    with pytest.raises(answers.Garbled):
        answers.checked(bad, [("machine", "process", "filament", "exe")])


def test_the_serve_puts_back_the_slicer_it_looked_up():
    kit = ("machine", "process", "filament", "exe")
    good = {"filename": "x.3mf", "bytes": _printed("\n"), "finish": {"kit": 0, "settings": {"wall_loops": "3", "wipe_tower_x": ["1"]}}}
    assert answers.checked(good, [kit])["finish"]["kit"] == kit


def test_a_report_with_more_than_names_in_it_goes_nowhere(capsys):
    answers.say_reports([json.dumps({"kind": "helper_failed", "tags": {"helper": "/Users/someone/file"}}), "junk", 4])
    assert capsys.readouterr().err == ""


@walled
def test_a_read_nurb_did_not_plan_is_nurbs_fault_and_one_report(shut, tmp_path, capfd):
    # Stands in for the read that broke 1.43.0: nurb's own helper asks for a file the walls refuse.
    file = tmp_path / "private-name.toml"
    file.write_text("x = 1")
    source = f"""from nurb import *
from nurb import checks
import pathlib

@part
def unlucky(width=10.0):
    checks._read_toml(pathlib.Path({str(file)!r}), "settings")
    return Box(width, 9, 2)
"""
    project = db.create_project(shut, "unlucky")
    part_id, result = built(shut, project, "unlucky", source)
    assert failures.OURS in result["error"] and failures.said(result["traceback"]) == failures.FAULT
    engine_run._stop_all()  # a new worker has not heard of the first report
    engine_run.run_build(shut, part_id, overrides={"width": 12.0})
    [line] = [line for line in capfd.readouterr().err.splitlines() if "nurb-report" in line]
    assert "checks._read_toml" in line and "private-name" not in line and str(tmp_path) not in line


AGENTS = pathlib.Path(__file__).parents[2] / "desktop/src-tauri/src/acp/shut.sb"


@walled
def test_this_macos_takes_what_the_app_shuts_for_an_agents_commands(tmp_path):
    """The app's own rules, here because these tests run on each macOS there is a runner for. No port, drive or app is opened."""
    rules = AGENTS.read_text(encoding="utf-8")

    def run(profile, command):
        return subprocess.run(["/usr/bin/sandbox-exec", "-p", f"(version 1)\n(allow default)\n{profile}", "/bin/sh", "-c", command], capture_output=True, text=True, timeout=60)

    for rule in rules.split("\n\n"):
        assert run(rule, "true").returncode == 0, rule
    assert run("", "ls /dev/disk0").returncode == 0 and "not permitted" in run(rules, "ls -ld /dev/disk0").stderr
    assert run(rules, f"open {tmp_path}").returncode != 0
    assert run(rules, "sleep 30 & kill $! && ! wait $!").returncode == 0
    other = subprocess.Popen(["/bin/sleep", "30"])
    try:
        assert run("", f"kill -0 {other.pid}").returncode == 0 and run(rules, f"kill -0 {other.pid}").returncode != 0
    finally:
        other.kill()
        other.wait()
    assert run(rules, f"{sys.executable} -c 'import os; os.openpty()'").returncode == 0
