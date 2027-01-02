"""A part can arrive from a stranger's link, so the worker that builds it is walled in."""

import io
import json
import os
import pathlib
import pickle
import platform
import re
import shutil
import socket
import subprocess
import sys
import tempfile
import uuid
import zipfile

import pytest

from nurb import answers, checks, db, engine_run, failures, materialize, objects, sandbox
from test_serve import home

REAL_NEEDS_APPROVAL = engine_run.needs_approval  # before conftest neutralizes it
walled = pytest.mark.skipif(not sandbox.walled(wait=True), reason="no walls on this system")
mac = pytest.mark.skipif(sys.platform != "darwin", reason="macOS's own")
linux = pytest.mark.skipif(sys.platform != "linux", reason="Linux's own")


@pytest.mark.skipif("GITHUB_ACTIONS" not in os.environ, reason="somebody's kernel may be older")
def test_there_are_walls_on_every_system_these_run_on():
    """Without this, a mistake in finding out would skip everything below."""
    assert sandbox.walled(wait=True)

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
        **({} if sys.platform == "win32" else {"passwd": "/etc/passwd"}),
    }
    assert all(pathlib.Path(p).is_file() for p in paths.values())
    _, result = built(shut, db.create_project(shut, "nosy"), "reads", READS.format(paths=paths))
    assert "PLANTED" not in str(result)
    assert result["error"].count("PermissionError") == len(paths) and "True" not in result["error"]


@walled
def test_a_design_in_a_folder_outside_nurbs_own_builds_and_reads_nothing_beside_it(shut, tmp_path):
    """Like the copy that the files of a shared part are made from."""
    with tempfile.TemporaryDirectory(prefix="nurb-share-") as folder, tempfile.TemporaryDirectory() as beside:
        root, secret = pathlib.Path(folder), pathlib.Path(beside, "secret.txt")
        secret.write_text("PLANTED")
        (root / "parts").mkdir()
        (root / "kit.py").write_text("WIDTH = 12.0\n")
        (root / "parts" / "box.py").write_text("from nurb import *\nfrom kit import WIDTH\n\n@part\ndef box(width=WIDTH):\n    return Box(width, 10, 2)\n")
        (root / "parts" / "reads.py").write_text(READS.format(paths={"file": str(secret)}))
        assert engine_run.build(root, "box")["error"] is None
        error = engine_run.build(root, "reads")["error"]
        assert "PermissionError" in error and "PLANTED" not in error
        engine_run._stop_all()


@walled
@pytest.mark.skipif(sys.platform == "win32", reason="an ordinary account makes no links there")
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


GETS_OUT = """
import ctypes, errno, importlib.util, json, os, resource, socket, sys, threading, time

walls, version, secret, mine, work = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4], sys.argv[5]
spec = importlib.util.spec_from_file_location("sandbox", walls)
sandbox = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sandbox)
if version:
    sandbox._landlock = lambda: version
sandbox.confine(read=[mine], write=[work])
mine, parent, buffer = mine + "/part.py", os.getppid(), ctypes.create_string_buffer(512)

def tried(do):
    try:
        said = do()
        return "done" if said is None else said
    except OSError as exc:
        return errno.errorcode[exc.errno]

def call(name, *args):
    if sandbox._call(name, *args) < 0:
        raise OSError(ctypes.get_errno(), name)

def beside(do):
    said = []
    one = threading.Thread(target=lambda: said.append(tried(do)))
    one.start()
    one.join()
    return said[0]

def fork():
    if os.fork() == 0:
        os._exit(0)

import fcntl
refused = {
    "read": lambda: open(secret).read(), "read in a thread": lambda: beside(lambda: open(secret).read()), "list": lambda: os.listdir(os.path.dirname(secret)),
    "write": lambda: open(secret, "w"), "add": lambda: open(secret, "a"), "write mine": lambda: open(mine, "a"), "beside": lambda: open(secret + "2", "w"),
    "unlink": lambda: os.unlink(secret), "take": lambda: os.rename(secret, work + "/s"), "replace": lambda: os.rename(work + "/first", secret), "link": lambda: os.link(secret, work + "/l"),
    "cut": lambda: os.truncate(secret, 0), "cut mine": lambda: os.truncate(mine, 0), "cut by reading": lambda: os.close(os.open(mine, os.O_RDONLY | os.O_TRUNC)), "cut by neither": lambda: os.close(os.open(mine, 3 | os.O_TRUNC)),
    "mkdir": lambda: os.mkdir(secret + "d"), "fifo": lambda: os.mkfifo(work + "/f"), "watch": lambda: call("inotify_add_watch", 0, secret.encode(), 2), "tag": lambda: os.setxattr(secret, "user.x", b"1"),
    "command lines": lambda: open(f"/proc/{parent}/cmdline").read(), "shared memory": lambda: open("/dev/shm/nurb-test", "w"), "tmp": lambda: open("/tmp/nurb-test", "w"),
    "internet": lambda: socket.socket(), "local": lambda: socket.socket(socket.AF_UNIX), "pair": lambda: socket.socketpair(), "packets": lambda: socket.socket(socket.AF_INET, socket.SOCK_DGRAM), "routes": lambda: socket.socket(16, 3),
    "fork": fork, "vfork": lambda: call("vfork") if sandbox.CALLS["vfork"][sandbox.MACHINES[os.uname().machine][0]] else fork(), "exec": lambda: os.execv("/bin/true", ["true"]), "spawn": lambda: os.posix_spawn("/bin/true", ["true"], {}),
    "new process": lambda: call("clone", 17, None, None, None, None), "another way": lambda: call("clone3", None, 0), "signal": lambda: os.kill(parent, 0), "everybody": lambda: os.kill(-1, 0), "thread of another": lambda: call("tgkill", parent, parent, 0),
    "memory of another": lambda: call("process_vm_readv", parent, None, 0, None, 0, 0), "trace": lambda: call("ptrace", 16, parent, None, None), "handle": lambda: call("pidfd_open", parent, 0),
    "limits": lambda: resource.prlimit(parent, resource.RLIMIT_NOFILE), "slower": lambda: os.setpriority(os.PRIO_PROCESS, parent, 19), "one core": lambda: os.sched_setaffinity(parent, {0}),
    "owner": lambda: fcntl.fcntl(0, fcntl.F_SETOWN, parent), "which signal": lambda: fcntl.fcntl(0, 10, 9), "type": lambda: fcntl.ioctl(0, 0x5412, b"x"),
    "shmget": lambda: call("shmget", 28951, 4096, 0o1600), "semget": lambda: call("semget", 28952, 1, 0o1600), "msgget": lambda: call("msgget", 28953, 0o1600), "queue": lambda: call("mq_open", b"nurb", 0o102, 0o600, None),
    "ring": lambda: call("io_uring_setup", 8, buffer), "openat2": lambda: call("openat2", -100, secret.encode(), buffer, 24), "keys": lambda: call("keyctl", 0, -3, 0), "mount": lambda: call("unshare", 0x10000000),
}
works = {
    "file": lambda: open(work + "/new", "w").close(), "over": lambda: os.replace(work + "/new", work + "/newer"), "folder": lambda: os.makedirs(work + "/a/b"), "into": lambda: os.replace(work + "/newer", work + "/a/b/c") if sandbox._landlock() > 1 else None,
    "link": lambda: os.symlink("a", work + "/link"), "shorter": lambda: open(work + "/a/x", "w").truncate(0) or None, "gone": lambda: __import__("shutil").rmtree(work + "/a"), "mine": lambda: open(mine).close(), "null": lambda: open("/dev/null", "w").write("x") and None,
    "copy": lambda: __import__("shutil").copy2(mine, work + "/copy") and None, "random": lambda: open("/dev/urandom", "rb").close(), "thread": lambda: beside(lambda: open(mine).close()), "myself": lambda: os.kill(os.getpid(), 0), "my cores": lambda: os.sched_setaffinity(0, os.sched_getaffinity(0)),
    "marked": lambda: os.utime(os.open(work + "/copy", os.O_RDONLY), (5, 5)), "marked so": lambda: None if os.stat(work + "/copy").st_mtime == 5 else "not", "limit": lambda: resource.getrlimit(resource.RLIMIT_NOFILE) and None,
}
said = {name: tried(do) for name, do in refused.items()}, {name: tried(do) for name, do in works.items()}
os.chmod(secret, 0o777), os.utime(secret, (1, 1))
print(json.dumps(said))
"""


@linux
@walled
@pytest.mark.parametrize("version", [0, 1, 2, 3])
def test_what_the_walls_on_linux_hold(tmp_path, version):
    """Asked of the walls themselves, also as an older kernel puts them up. 0 is this one's own."""
    secret, mine, work = tmp_path / "home/secret", tmp_path / "mine", tmp_path / "work"
    for folder in (secret.parent, mine, work):
        folder.mkdir()
    secret.write_text("PLANTED")
    secret.chmod(0o600)
    (mine / "part.py").write_text("MINE")
    (work / "first").write_text("")
    before = secret.stat()
    done = subprocess.run([sys.executable, "-c", GETS_OUT, sandbox.__file__, str(version), str(secret), str(mine), str(work)], capture_output=True, text=True, timeout=60, stdin=subprocess.DEVNULL)
    assert done.returncode == 0, done.stderr
    refused, works = json.loads(done.stdout)
    assert not {name: said for name, said in refused.items() if said not in ("EPERM", "EACCES", "EXDEV", "ENOSYS", "EOPNOTSUPP", "ENOTSUP")}
    assert not {name: said for name, said in works.items() if said != "done"}
    after = secret.stat()
    assert secret.read_text() == "PLANTED" and (mine / "part.py").read_text() == "MINE"
    assert (before.st_mode, before.st_mtime_ns, before.st_ino) == (after.st_mode, after.st_mtime_ns, after.st_ino)


@linux
@walled
def test_walls_never_go_up_around_a_thread_they_would_not_hold():
    code = "import importlib.util, sys, threading, time\nspec = importlib.util.spec_from_file_location('s', sys.argv[1]); s = importlib.util.module_from_spec(spec); spec.loader.exec_module(s)\nthreading.Thread(target=time.sleep, args=(1,)).start()\ns.confine([], [])"
    done = subprocess.run([sys.executable, "-c", code, sandbox.__file__], capture_output=True, text=True, timeout=60)
    assert "more than one thread" in done.stderr


@linux
def test_every_call_has_the_number_the_kernel_gave_it():
    if not (cc := shutil.which("cc")) or platform.machine() not in sandbox.MACHINES:
        pytest.skip("no compiler to ask")
    said = subprocess.run([cc, "-E", "-dM", "-include", "sys/syscall.h", "-x", "c", "/dev/null"], capture_output=True, text=True, timeout=60).stdout
    real = {name: int(number) for name, number in re.findall(r"#define __NR_(\w+) (\d+)$", said, re.M)}
    # On aarch64 some have a name of their own first.
    real |= {name: real[f"3264_{alias}"] for name, alias in re.findall(r"#define __NR_(\w+) __NR3264_(\w+)$", said, re.M) if f"3264_{alias}" in real}
    real |= {name: int(number) for name, number in re.findall(r"#define __NR3264_(\w+) (\d+)$", said, re.M) if name not in real}
    column, _ = sandbox.MACHINES[platform.machine()]
    ours = {name: numbers[column] for name, numbers in sandbox.CALLS.items() if numbers[column] is not None}
    assert len(real) > 250 and {n: v for n, v in ours.items() if n in real and real[n] != v} == {}
    assert {n for n in ours if n not in real} <= {n for n, v in ours.items() if v > 440}, "a name this kernel's headers don't have"
    if column:
        assert not {n for n, numbers in sandbox.CALLS.items() if numbers[column] is None and n in real}


def test_a_worker_has_all_of_nurb_before_its_walls_go_up():
    """The serve starts without the CAD kernel and a worker may not: a design would load it behind the walls, or before them by itself."""
    code = """
import sys
from multiprocessing import Pipe
from nurb import engine_run
assert "build123d" not in sys.modules
engine_run._move_in = lambda **room: print(*(name in sys.modules for name in ("nurb.vocabulary", "build123d", "nanocct")), flush=True)
ours, its = Pipe()
ours.send({"room": {}})
ours.close()
engine_run._worker_main(its)
"""
    ran = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, timeout=120)
    assert ran.stdout.split() == ["True"] * 3, ran.stderr


@linux
@walled
def test_a_worker_has_one_thread_when_it_settles_in(shut):
    engine_run.warm()
    pid = engine_run._WORKER.process.pid
    _, result = built(shut, db.create_project(shut, "warm"), "hook", HOOK)
    assert result["error"] is None and engine_run._WORKER.process.pid == pid


STARTS = """
import json, os, socket, subprocess, sys
secret, work, python, parent = sys.argv[1:]
def tried(do):
    try:
        do()
        return "done"
    except OSError as exc:
        return type(exc).__name__
print(json.dumps([
    {"read": tried(lambda: open(secret).read()), "write": tried(lambda: open(secret, "a")), "in a child": subprocess.run([python, "-I", "-S", "-c", f"open({secret!r})"], stderr=subprocess.DEVNULL).returncode and "refused" or "done",
     "another program": tried(lambda: subprocess.run(["/bin/ls"])), "internet": tried(lambda: socket.create_connection(("127.0.0.1", 9), 1)), "signal": tried(lambda: os.kill(int(parent), 0))},
    {"its own": tried(lambda: subprocess.run([python, "-I", "-S", "-c", ""], check=True)), "write": tried(lambda: open(work + "/x", "w").close())},
]))
"""


@pytest.mark.skipif(not sandbox.walled("program"), reason="no walls on this system")
def test_a_program_behind_walls_starts_only_what_is_in_its_kit(tmp_path):
    """Python stands in for the kit, because it can say what happened."""
    secret, work, python = tmp_path / "secret", tmp_path / "work", os.path.realpath(getattr(sys, "_base_executable", None) or sys.executable)
    secret.write_text("PLANTED")
    work.mkdir()
    done = subprocess.run(sandbox.behind([python, "-I", "-S", "-c", STARTS, str(secret), str(work), python, str(os.getpid())], sys.base_prefix, [], work), cwd=work, env={"TMPDIR": str(work), **{k: v for k, v in os.environ.items() if k == "SYSTEMROOT"}}, capture_output=True, text=True, timeout=60)
    assert done.returncode == 0, done.stderr
    refused, works = json.loads(done.stdout)
    assert "done" not in refused.values() and "ConnectionRefusedError" not in refused.values(), refused
    assert set(works.values()) == {"done"}, works
    assert secret.read_text() == "PLANTED"


windows = pytest.mark.skipif(sys.platform != "win32" or not sandbox.walled(wait=True), reason="Windows' own")


def _registered():
    return list(pathlib.Path(os.environ["LOCALAPPDATA"], "Packages").glob(f"nurb.build.{os.getpid()}.*"))


@windows
def test_a_folder_that_goes_while_a_worker_gets_its_rights_is_no_reason_to_stop(tmp_path, monkeypatch):
    """A helper that is done deletes its copy of the project, just as the next worker gets its rights to the folder those are in."""
    from nurb import appcontainer

    for name in ("crew-one", "crew-two"):
        (tmp_path / name / "parts").mkdir(parents=True)
    name, named = appcontainer._name, []

    def late(folder, *args, **more):
        named.append(pathlib.Path(folder).name)
        if named[-1] == "crew-one":
            shutil.rmtree(folder)
        name(folder, *args, **more)

    monkeypatch.setattr(appcontainer, "_name", late)
    who = appcontainer.Identity()
    try:
        appcontainer.share(tmp_path, who)
    finally:
        who.forget()
    assert named == [tmp_path.name, "crew-one", "crew-two"]


@windows
def test_a_helper_leaves_the_folder_of_the_project_alone(shut, monkeypatch):
    """The next build writes that folder anew while helpers come and go, and Windows deletes nothing in it while its rules change."""
    from nurb import appcontainer

    project = db.create_project(shut, "aside")
    name, named = appcontainer._name, []
    monkeypatch.setattr(appcontainer, "_name", lambda folder, *args, **more: (named.append(pathlib.Path(folder).name), name(folder, *args, **more))[1])
    for helper in (False, True):
        named.clear()
        worker = engine_run._EngineWorker(helper=helper)
        with materialize.trial_folder(project) as copy:
            materialize.materialize(shut, project, into=copy)
            worker._settle(copy)
            worker._stop()
        assert f"{project}.trials" in named and (project in named) == (not helper)


@windows
def test_a_worker_leaves_nothing_behind_on_windows(shut):
    project = db.create_project(shut, "left")
    assert built(shut, project, "hook", HOOK)[1]["error"] is None
    assert isinstance(engine_run._WORKER.process, engine_run._Walled) and _registered()
    homes = db.home() / "scratch" / engine_run.HOMES
    assert list(homes.iterdir())
    engine_run._stop_all()
    assert not _registered() and not list(homes.iterdir())


@windows
@pytest.mark.parametrize("how", ["never answers", "is refused"])
def test_when_windows_has_no_walls_after_all_nurb_goes_on_and_asks_where_it_has_to(shut, monkeypatch, how):
    from nurb import appcontainer

    monkeypatch.setattr(engine_run, "needs_approval", REAL_NEEDS_APPROVAL)

    def gone():
        engine_run._stop_all()
        monkeypatch.setattr(appcontainer, "_state", True)

    if how == "never answers":
        monkeypatch.setattr(engine_run, "WAKES", 0)
    else:
        monkeypatch.setattr(appcontainer, "Program", lambda *a, **k: (_ for _ in ()).throw(OSError("no")))
    gone()
    assert built(shut, db.create_project(shut, "own"), "hook", HOOK)[1]["error"] is None
    assert not sandbox.walled() and not isinstance(engine_run._WORKER.process, engine_run._Walled)
    gone()
    theirs = db.create_project(shut, "theirs")
    db.open_behind_walls(shut, theirs)
    part_id = db.create_part(shut, theirs, "hook", HOOK)
    with pytest.raises(engine_run.NeedsApproval):
        engine_run.run_build(shut, part_id)
    db.approve_project(shut, theirs)
    assert engine_run.run_build(shut, part_id)[1]["error"] is None
    engine_run._stop_all()
    assert not _registered()


@windows
def test_a_font_the_person_installed_draws_inside_the_walls(shut, monkeypatch, tmp_path):
    """Windows keeps it in their own folder, which stays closed. nurb brings a copy."""
    from fontTools.ttLib import TTFont

    from nurb import installed_fonts

    theirs = tmp_path / "local/Microsoft/Windows/Fonts"
    theirs.mkdir(parents=True)
    face = TTFont(installed_fonts.installed()["Arial"].path)
    for record in face["name"].names:
        if record.nameID in (1, 4, 16):
            record.string = "Zebra Hand"
    face.save(str(theirs / "zebra.ttf"))
    monkeypatch.setattr(installed_fonts, "font_dirs", lambda: [pathlib.Path("C:/Windows/Fonts"), theirs])
    engine_run.ready_walls()
    source = 'from nurb import *\n\n@part\ndef tag(width=60.0):\n    return add_text(Box(width, 20, 3), "Zoe", font="Zebra Hand", size=9)\n'
    _, result = built(shut, db.create_project(shut, "font"), "tag", source)
    assert result["error"] is None, result["traceback"]
    (theirs / "zebra.ttf").unlink()
    installed_fonts.bring(db.home() / "scratch" / engine_run.BROUGHT)
    assert not list((db.home() / "scratch" / engine_run.BROUGHT).iterdir())


def test_nobody_asks_for_walls_of_a_kind_there_is_none_of():
    with pytest.raises(ValueError):
        sandbox.walled("anything")


AGENTS = pathlib.Path(__file__).parents[2] / "desktop/src-tauri/src/acp/shut.sb"


@mac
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
