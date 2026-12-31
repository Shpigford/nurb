"""ios/bin/e2e deletes projects and stops an engine, so it may only ever do that to the one it started.

The real script runs here up to where the phone would come in, in a folder of its own with pretend tools, a pretend desktop app and
pretend engines. A second engine stands for somebody else's: the installed app's, or another checkout's."""

import json
import os
import pathlib
import shutil
import subprocess
import sys
import time

import pytest

pytestmark = pytest.mark.skipif(sys.platform == "win32", reason="ios/bin/e2e is a bash script for a Mac")

SCRIPT = pathlib.Path(__file__).resolve().parents[2] / "ios/bin/e2e"

# <folder> <the app's process>: holds the folder's lock, says where it is in serve.json, and writes down what it is asked.
ENGINE = r"""
import fcntl, http.server, json, os, pathlib, sys
home, app = pathlib.Path(sys.argv[1]), int(sys.argv[2])
home.mkdir(parents=True, exist_ok=True)
lock = open(home / "serve.lock", "w")
fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)

class Answer(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        with open(home / "asked", "a") as asked:
            asked.write(f"{self.command} {self.path}\n")
        self.send_response(200)
        self.end_headers()
        self.wfile.write(json.dumps({"pid": os.getpid(), "projects": [{"id": n, "name": n} for n in ("notch", "vase", "hook")]}).encode())
        if self.path == "/api/projects" and "SWAP" in os.environ:
            (home / "serve.json").write_text(os.environ["SWAP"])
    do_DELETE = do_POST = do_GET
    log_message = lambda *_: None

server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Answer)
state = {"port": server.server_port, "pid": os.getpid(), "url": f"http://127.0.0.1:{server.server_port}", "app": app}
(home / "new").write_text(json.dumps(state))
os.replace(home / "new", home / "serve.json")
server.serve_forever()
"""


def program(path, body):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(f"#!/bin/bash\n{body}\n", encoding="utf-8")
    path.chmod(0o755)


def running(pid):
    said = subprocess.run(["ps", "-o", "stat=", "-p", str(pid)], capture_output=True, text=True).stdout.strip()
    return bool(said) and not said.startswith("Z")


class Desk:
    def __init__(self, folder):
        self.root, self.out, self.started = folder / "checkout", folder / "out", []
        self.own, self.other = self.out / "data/home", folder / "somebody-else"
        self.own.mkdir(parents=True)
        (folder / "engine.py").write_text(ENGINE, encoding="utf-8")
        self.engine = [sys.executable, str(folder / "engine.py")]
        self.tools = folder / "tools"
        (self.root / "ios/bin").mkdir(parents=True)
        shutil.copy(SCRIPT, self.root / "ios/bin/e2e")
        for name in ("ios/bin/outside", "ios/bin/tap"):
            program(self.root / name, "exec sleep 60")
        (self.root / "relay").mkdir()
        program(self.tools / "npx", "exec sleep 60")
        for name in ("xcrun", "curl", "axe"):
            program(self.tools / name, "exit 0")
        # What the window answers comes back through the app's log.
        program(self.tools / "nc", 'cat >/dev/null; echo "[page] up" >>"$NURB_E2E_DIR/desktop.log"')

    def start(self, home, app=0):
        process = subprocess.Popen([*self.engine, str(home), str(app)], stdin=subprocess.DEVNULL)
        self.started.append(process)
        until = time.monotonic() + 20
        while not (home / "serve.json").exists():
            assert process.poll() is None and time.monotonic() < until
            time.sleep(0.02)
        return process, json.loads((home / "serve.json").read_text())

    def run(self, app, **env):
        """The script, with a desktop app that does this."""
        program(self.root / "desktop/src-tauri/target/debug/bundle/macos/nurb.app/Contents/MacOS/nurb", app)
        env = {**os.environ, "PATH": f"{self.tools}{os.pathsep}{os.environ['PATH']}", "NURB_E2E_DIR": str(self.out), "NURB_E2E_ON": "no-phone", **env}
        env.pop("NURB_E2E_HOME", None)
        return subprocess.run([self.root / "ios/bin/e2e"], env=env, stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=60)

    def asked(self, home):
        return (home / "asked").read_text().splitlines() if (home / "asked").exists() else []


@pytest.fixture
def desk(tmp_path):
    desk = Desk(tmp_path)
    yield desk
    for process in desk.started:
        process.kill()
        process.wait()


def test_an_old_serve_json_is_never_believed(desk):
    other, state = desk.start(desk.other)
    (desk.own / "serve.json").write_text(json.dumps(state))
    done = desk.run("sleep 1")
    assert done.returncode == 1 and "the desktop app ended" in done.stderr
    assert not (desk.own / "serve.json").exists()
    assert desk.asked(desk.other) == [] and other.poll() is None


@pytest.mark.parametrize(
    "change, why",
    [
        ({"pid": 1}, "serve.json names 1"),
        ({}, "was not started by this run"),
        ({"app": "$$"}, "does not use"),  # all of it is right but the folder
    ],
)
def test_an_engine_of_somebody_else_is_left_alone(desk, change, why):
    other, state = desk.start(desk.other)
    said = json.dumps({**state, **change}).replace('"$$"', "'$$'")
    done = desk.run(f"echo '{said}' >'{desk.own}/serve.json'; sleep 2")
    assert done.returncode == 1 and why in done.stderr
    assert set(desk.asked(desk.other)) == {"GET /health"} and other.poll() is None


def test_its_own_engine_is_emptied_and_stopped(desk):
    other, _ = desk.start(desk.other)
    done = desk.run(f"'{desk.engine[0]}' '{desk.engine[1]}' '{desk.own}' $$ & wait")
    assert done.returncode != 0  # there are no example parts to go on with
    assert [line for line in desk.asked(desk.own) if "DELETE" in line] == ["DELETE /api/projects/vase", "DELETE /api/projects/hook"], done.stderr
    ended(json.loads((desk.own / "serve.json").read_text())["pid"])
    assert desk.asked(desk.other) == [] and other.poll() is None


def test_it_looks_again_before_it_deletes(desk):
    other, state = desk.start(desk.other)
    done = desk.run(f"'{desk.engine[0]}' '{desk.engine[1]}' '{desk.own}' $$ & echo $! >'{desk.out}/engine'; wait", SWAP=json.dumps(state))
    assert done.returncode == 1 and "so DELETE /api/projects/vase was not sent" in done.stderr
    ended(int((desk.out / "engine").read_text()))
    assert set(desk.asked(desk.other)) == {"GET /health"} and other.poll() is None


def test_an_engine_that_an_earlier_run_left_is_named_and_not_stopped(desk):
    left, state = desk.start(desk.own)
    done = desk.run("sleep 1")
    assert done.returncode == 1 and f"kill {left.pid}" in done.stderr
    assert json.loads((desk.own / "serve.json").read_text()) == state
    assert desk.asked(desk.own) == [] and left.poll() is None


def ended(pid):
    until = time.monotonic() + 10
    while running(pid):
        assert time.monotonic() < until, "the engine of this run is still there"
        time.sleep(0.05)
