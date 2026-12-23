"""A part can arrive from a stranger's link, so the worker that builds it is walled in."""

import pathlib
import socket
import sys
import uuid

import pytest

from nurb import checks, db, engine_run
from test_serve import home

pytestmark = pytest.mark.skipif(sys.platform != "darwin", reason="the walls are macOS Seatbelt")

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


def test_the_walled_worker_can_find_the_default_home(tmp_path, monkeypatch):
    # Issue #631: with no NURB_HOME, as in the app, the 3MF export reads OrcaSlicer's
    # profile cache through db.home(), whose chmod of ~/.config/nurb the walls refuse.
    monkeypatch.delenv("NURB_HOME", raising=False)
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    engine_run._WORKER._stop()
    conn = db.connect()
    try:
        part_id = db.create_part(conn, db.create_project(conn, "walled"), "asks", ASKS_FOR_HOME)
        _, result = engine_run.run_build(conn, part_id)
        assert result["error"] is None, result.get("traceback") or result["error"]
    finally:
        conn.close()
        engine_run._WORKER._stop()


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


def test_a_connected_printer_never_stops_a_part(tmp_path, monkeypatch):
    # 1.43.0: the walls refuse the printer's login, and a cache key read every settings file.
    monkeypatch.delenv("NURB_HOME", raising=False)
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    settings = tmp_path / "config" / "nurb"
    settings.mkdir(parents=True)
    (settings / checks.LOGINS).write_text('[a]\nkind = "bambu"\ncredential = "00000000"\n')
    engine_run._WORKER._stop()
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
        engine_run._WORKER._stop()


def test_the_serve_reads_a_worker_reply_as_plain_values(tmp_path):
    import numpy as np

    from nurb import answers, nest

    bed = nest.Bed(size=(200.0, 200.0), room=(-1.0, -1.0, 1.0, 1.0), corners=())
    said = {"glb_bytes": b"glb", "stats": {"bbox": [np.float64(1.5), 2, np.int64(3)]},
            "bed": bed, "params": [{"name": "w", "value": 10.0}], "set": {1, 2}, "none": None}
    back = answers.read(answers.write(said))
    assert back["stats"]["bbox"] == [1.5, 2, 3] and all(type(v) in (float, int) for v in back["stats"]["bbox"])
    assert back["bed"] == bed and back["set"] == {1, 2} and back["glb_bytes"] == b"glb"


def test_the_serve_refuses_a_reply_that_would_run_code():
    import pickle

    from nurb import answers

    class Runs:
        def __reduce__(self):
            return (eval, ("1/0",))

    for bad in (pickle.dumps({"stats": Runs()}), pickle.dumps(Runs()), b"not a pickle"):
        with pytest.raises(answers.Garbled):
            answers.read(bad)
