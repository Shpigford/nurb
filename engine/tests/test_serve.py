"""The serving process and its routes.

Everything here runs the serve as a subprocess with NURB_HOME pointed at a tmp path, so
a developer's own database and their running serve are never in the picture.
"""

import contextlib
import http.client
import json
import os
import pathlib
import signal
import socket
import stat
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request

import pytest

import nurb

SERVE = [sys.executable, "-m", "nurb.serve"]
NOTCH = pathlib.Path(__file__).parents[1] / "examples" / "notch"


@pytest.fixture
def anyio_backend():
    return "asyncio"


@pytest.fixture
def home(tmp_path, monkeypatch):
    where = tmp_path / "home"
    where.mkdir()
    monkeypatch.setenv("NURB_HOME", str(where))
    yield where
    kill_serve(where)


def tool_names():
    """What an agent is offered: the file, and the tools that only an open switch adds."""
    from nurb import mcp_server

    return sorted(tool.name for tool in mcp_server.offered())


def free_port():
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        return probe.getsockname()[1]


def state_of(home):
    try:
        return json.loads((home / "serve.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def kill_serve(home):
    from nurb.serve import _state_alive

    state = state_of(home)
    # Windows os.kill(pid, 0) terminates the process. A pid-matching loopback
    # health response also avoids acting on an unrelated reused pid after a crash.
    if state and _state_alive(state):
        with contextlib.suppress(OSError):
            os.kill(state["pid"], 9)


def get(url, timeout=10):
    with urllib.request.urlopen(url, timeout=timeout) as resp:
        return resp.status, resp.headers, resp.read()


def post_mcp(url, body, token=None, query=""):
    request = urllib.request.Request(
        f"{url}/mcp{query}",
        data=json.dumps(body).encode(),
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream",
        },
    )
    if token:
        request.add_header("Authorization", f"Bearer {token}")
    with urllib.request.urlopen(request, timeout=60) as resp:
        return resp.status, json.loads(resp.read())


@contextlib.contextmanager
def serving(home, port=None, command=SERVE):
    """A serve on `port`, or on whatever it picks for itself when none is asked for."""
    command = list(command)
    env = {**os.environ, "NURB_HOME": str(home)}
    if os.name == "nt" and sys.prefix != sys.base_prefix and command[0] == sys.executable:
        # Match multiprocessing: bypass the venv redirector so Popen owns the
        # interpreter PID, while its imports still come from this environment.
        command[0] = sys._base_executable
        env["__PYVENV_LAUNCHER__"] = sys.executable
    log = home / "test-serve.log"
    with open(log, "w", encoding="utf-8") as sink:
        proc = subprocess.Popen(
            [*command, *(["--port", str(port)] if port else [])],
            env=env,
            stdout=sink,
            stderr=sink,
            start_new_session=os.name != "nt",  # a group of its own, as the app gives it
        )
    url = f"http://127.0.0.1:{port}" if port else None
    try:
        deadline = time.monotonic() + 60
        while time.monotonic() < deadline:
            if url is None:
                # A killed predecessor leaves its serve.json behind, so only the file
                # this process published names the port it is listening on.
                state = state_of(home)
                url = state["url"] if state and state["pid"] == proc.pid else None
            if url:
                with contextlib.suppress(Exception):
                    status, _, body = get(f"{url}/health", timeout=1)
                    if status == 200 and json.loads(body).get("pid") == proc.pid:
                        break
            assert proc.poll() is None, f"serve exited: {log.read_text()}"
            time.sleep(0.1)
        else:
            raise AssertionError(f"serve never answered /health: {log.read_text()}")
        yield url
    finally:
        proc.kill()
        proc.wait()


@pytest.mark.skipif(not hasattr(signal, "SIGUSR1"), reason="the app asks with SIGUSR1, which Windows lacks")
def test_a_serve_asked_for_its_stacks_writes_them_and_keeps_serving(home):
    """The app sends SIGUSR1 to a serve that stopped answering before replacing it,
    and the stacks it writes to stderr are the report's one record of what it was
    stuck in (NURB-DESKTOP-3)."""
    with serving(home) as url:
        os.kill(state_of(home)["pid"], signal.SIGUSR1)
        log = home / "test-serve.log"
        deadline = time.monotonic() + 10
        while "most recent call first" not in log.read_text() and time.monotonic() < deadline:
            time.sleep(0.05)
        assert "most recent call first" in log.read_text()
        assert get(f"{url}/health")[0] == 200


@contextlib.contextmanager
def held(file, alone):
    """Another program has the file open, as a virus scanner or a backup does: to read it, or for itself alone."""
    if not alone:
        with open(file, "rb"):
            yield
        return
    import ctypes

    kernel = ctypes.WinDLL("kernel32", use_last_error=True)
    kernel.CreateFileW.restype = ctypes.c_void_p
    handle = kernel.CreateFileW(str(file), 0x80000000, 0, None, 3, 0, None)  # GENERIC_READ, shared with nobody, OPEN_EXISTING
    assert handle != ctypes.c_void_p(-1).value, ctypes.get_last_error()
    try:
        yield
    finally:
        kernel.CloseHandle(ctypes.c_void_p(handle))


on_windows = pytest.mark.skipif(sys.platform != "win32", reason="only Windows keeps an open file from being deleted or replaced")


@on_windows
@pytest.mark.parametrize("alone", [False, True], ids=["read", "alone"])
def test_a_serve_starts_while_another_program_holds_its_files(home, alone):
    port, other = free_port(), free_port()
    with serving(home, port):  # killed, so it leaves its serve.json behind
        first = state_of(home)
    was = (home / "connect.json").read_bytes()
    with held(home / "serve.json", alone), held(home / "connect.json", alone):
        with pytest.raises(PermissionError):
            (home / "serve.json").unlink()
        with serving(home, other) as url:
            assert get(f"{url}/health")[0] == 200
            if not alone:
                assert (state_of(home)["port"], state_of(home)["token"]) == (other, first["token"])
    assert (home / "connect.json").read_bytes() == was
    with serving(home) as url:  # and nothing is lost for the next one
        again = state_of(home)
    assert (again["token"], again["port"]) == (first["token"], port)


@on_windows
@pytest.mark.parametrize("alone", [False, True], ids=["read", "alone"])
def test_a_file_that_is_held_for_a_moment_is_replaced_all_the_same(tmp_path, alone):
    from nurb import serve

    (tmp_path / "serve.json").write_text('{"url": "old"}')
    (tmp_path / "connect.json").write_text('{"token": "mine", "port": 7373}')
    let_go = threading.Event()
    ready = threading.Event()

    def hold():
        with held(tmp_path / "serve.json", alone), held(tmp_path / "connect.json", alone):
            ready.set()
            let_go.wait(0.6)

    def during(act):
        ready.clear()
        thread = threading.Thread(target=hold)
        thread.start()
        ready.wait()
        out = act()
        thread.join()
        return out

    assert during(lambda: serve.read_connect(tmp_path))["token"] == "mine"
    during(lambda: serve._write_connect(tmp_path, "mine", 7400))
    assert serve.read_connect(tmp_path)["port"] == 7400
    during(lambda: serve._publish(tmp_path, {"url": "new"}))
    assert state_of(tmp_path) == {"url": "new"}
    during(lambda: serve._withdraw(tmp_path))
    assert not (tmp_path / "serve.json").exists()


def test_a_home_keeps_its_token_and_port_across_serves(home):
    """A connect command the user pasted into an agent has to keep working after a
    restart, so the token and the port outlive the process that minted them."""
    asked = free_port()
    with serving(home, asked):
        first = state_of(home)
    assert first["port"] == asked

    with serving(home) as url:  # nothing asked for: it goes back where it was
        again = state_of(home)
    assert url == f"http://127.0.0.1:{asked}"
    assert (again["token"], again["port"]) == (first["token"], asked)

    moved = free_port()
    with serving(home, moved):
        third = state_of(home)
    assert (third["port"], third["token"]) == (moved, first["token"])
    saved = json.loads((home / "connect.json").read_text(encoding="utf-8"))
    assert saved == {"token": first["token"], "port": moved}
    if os.name != "nt":  # Windows file access follows ACLs, not POSIX mode bits.
        assert stat.S_IMODE((home / "connect.json").stat().st_mode) == 0o600


def test_an_engine_says_which_app_started_it(home, monkeypatch):
    """The app stops an engine that a crash left behind, and never one a person started."""
    with serving(home, free_port()):
        assert state_of(home)["app"] == 0
    monkeypatch.setenv("NURB_APP_PID", "4242")
    with serving(home, free_port()):
        assert state_of(home)["app"] == 4242


def test_health_says_when_the_engine_is_busy(home):
    """The app never replaces an engine that builds, or whose tools an AI used lately."""
    from nurb import db

    conn = db.connect()
    project = db.create_project(conn, "slow")
    db.create_part(conn, project, "slow", "from nurb import *\nimport time\n\n@part\ndef slow():\n    time.sleep(3)\n    return Box(9, 9, 9)\n")
    conn.close()
    with serving(home, free_port()) as url:
        def busy():
            return json.loads(get(f"{url}/health")[2])["busy"]
        deadline = time.monotonic() + 60
        for wanted in (True, False):
            while busy() != wanted:
                assert time.monotonic() < deadline, wanted
                time.sleep(0.1)
        for token, wanted in (("wrong", False), (state_of(home)["token"], True)):
            call = urllib.request.Request(f"{url}/mcp", data=b"{}", headers={"Authorization": f"Bearer {token}"})
            with pytest.raises(urllib.error.HTTPError):
                urllib.request.urlopen(call)
            assert busy() == wanted


def test_a_refusal_arrives_while_the_request_is_still_on_its_way(home):
    """It used to arrive as "connection reset", because the engine hung up on what it hadn't read."""
    def ask(path, size, headers):
        caller = http.client.HTTPConnection(host, int(port), timeout=10)
        try:
            caller.request("POST", path, body=b"x" * size, headers={"Connection": "close", **headers})
            answer = caller.getresponse()
            return answer.status, answer.read()
        finally:
            caller.close()

    with serving(home, free_port()) as url:
        host, port = url.removeprefix("http://").split(":")
        for size in (2, 3_000_000):
            for path, headers, status in (("/mcp", {"Authorization": "Bearer wrong"}, 401), ("/api/nope", {}, 404), ("/api/projects", {"Origin": "https://elsewhere.example"}, 403), ("/health", {"Host": "elsewhere.example"}, 400)):
                got, said = ask(path, size, headers)
                assert got == status and said, (path, size)
        # Nobody waits for the answer of a caller who never sends the rest.
        with socket.create_connection((host, int(port)), timeout=4) as caller:
            caller.sendall(b"POST /mcp HTTP/1.1\r\nHost: 127.0.0.1\r\nAuthorization: Bearer wrong\r\nContent-Length: 9\r\n\r\n")
            said = b""
            while b"bad token" not in said:
                said += caller.recv(1000)


def test_the_page_is_the_one_that_hangs_up(home):
    """A POST sent as the engine closes an idle connection is lost, and WebKit never sends it twice:
    "The laser file did not load. Load failed". And a connection kept for later is nobody using nurb."""
    from websockets.sync.client import connect

    with serving(home, free_port()) as url:
        host, port = url.removeprefix("http://").split(":")
        kept = http.client.HTTPConnection(host, int(port), timeout=10)

        def pages():
            kept.request("GET", "/health")
            return json.loads(kept.getresponse().read())["pages"]

        assert pages() == 0
        first = kept.sock
        time.sleep(6)  # past the five seconds uvicorn gives one by itself
        kept.request("POST", "/api/parts/none/laser", body="{}", headers={"Content-Type": "application/json"})
        assert kept.getresponse().read() and kept.sock is first
        with connect(f"ws://{host}:{port}/ws"):
            assert pages() == 1
        deadline = time.monotonic() + 10
        while pages():
            assert time.monotonic() < deadline
            time.sleep(0.05)


def test_checkout_writes_the_project_out_as_a_folder(home, tmp_path):
    """The way a user gets their parts as files, and the refusal that keeps a
    checkout from writing over a folder that already holds something."""
    from nurb import db, folder

    conn = db.connect()
    project_id, _ = folder.import_folder(conn, NOTCH)
    conn.close()

    target = tmp_path / "checked-out"
    with serving(home, free_port()) as url:
        answer = json.loads(post(f"{url}/api/projects/{project_id}/checkout", {"directory": str(target)})[2])
        assert answer["directory"] == str(target)
        assert sorted(answer["parts"]) == sorted(py.stem for py in (target / "parts").glob("*.py"))
        assert answer["parts"] and all((target / "parts" / f"{name}.py").is_file() for name in answer["parts"])

        with pytest.raises(urllib.error.HTTPError) as refused:
            post(f"{url}/api/projects/{project_id}/checkout", {"directory": str(target)})
        assert refused.value.code == 400
        assert "already has files in it" in json.loads(refused.value.read())["error"]

        with pytest.raises(urllib.error.HTTPError) as missing:
            post(f"{url}/api/projects/nosuchproject/checkout", {"directory": str(tmp_path / "nope")})
        assert missing.value.code == 404


def test_second_serve_prints_first_url(home):
    port = free_port()
    with serving(home, port):
        first = state_of(home)
        second = subprocess.run(
            [*SERVE, "--port", str(port)],
            env={**os.environ, "NURB_HOME": str(home)},
            capture_output=True,
            text=True,
            timeout=60,
        )
    assert second.returncode == 0, second.stderr
    assert f"http://127.0.0.1:{port}" in second.stdout
    assert state_of(home)["pid"] == first["pid"]


def test_glb_route_serves_latest_ok_build(home):
    from nurb import db, engine_run, folder

    conn = db.connect()
    project_id, _ = folder.import_folder(conn, NOTCH)
    part = conn.execute(
        "SELECT id FROM parts WHERE project_id = ? AND name = 'shelf_basic'", (project_id,)
    ).fetchone()["id"]
    run_id, _ = engine_run.run_build(conn, part)
    assert conn.execute("SELECT status FROM build_runs WHERE id = ?", (run_id,)).fetchone()[0] == "ok"
    conn.close()

    with serving(home, free_port()) as url:
        status, headers, body = get(f"{url}/glb/{project_id}/shelf_basic.glb")
        assert status == 200
        assert body[:4] == b"glTF"
        assert headers["Content-Type"] == "model/gltf-binary"
        assert headers["Cache-Control"] == "no-store"

        with pytest.raises(urllib.error.HTTPError) as never_built:
            get(f"{url}/glb/{project_id}/shelf_gridfinity.glb")
        assert never_built.value.code == 404



def test_the_workbench_read_side(home):
    """One boot, one build: the list, the detail, the picture and the page."""
    from nurb import db, engine_run, folder

    conn = db.connect()
    project_id, _ = folder.import_folder(conn, NOTCH)
    part = conn.execute(
        "SELECT id FROM parts WHERE project_id = ? AND name = 'shelf_basic'", (project_id,)
    ).fetchone()["id"]
    engine_run.run_build(conn, part)
    conn.close()

    with serving(home, free_port()) as url:
        listed = json.loads(get(f"{url}/api/projects")[2])["projects"]
        assert [p["id"] for p in listed] == [project_id]
        assert listed[0]["parts"] == 13
        assert listed[0]["last_built"] > listed[0]["created_at"]

        detail = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        shelf = next(p for p in detail["parts"] if p["name"] == "shelf_basic")
        assert shelf["revision"] == 1
        assert shelf["build"]["status"] == "ok"
        assert shelf["build"]["stale"] is False
        assert shelf["build"]["passed"] is True
        # The page reads the stored stats, not the transcript card's renamed ones.
        assert {"bbox", "volume", "ms"} <= shelf["build"]["stats"].keys()
        assert shelf["params"]
        assert {p["kind"] for p in shelf["params"]} <= {"float", "int", "bool", "str"}
        assert shelf["build"]["glb_url"].endswith(f"?run={shelf['build']['id']}")
        assert shelf["build"]["render_url"].endswith(f"?run={shelf['build']['id']}")

        with pytest.raises(urllib.error.HTTPError) as unknown:
            get(f"{url}/api/projects/nosuchproject")
        assert unknown.value.code == 404
        assert json.loads(unknown.value.read())["error"] == "no project"

        status, headers, body = get(f"{url}/render/{project_id}/shelf_basic.png")
        assert status == 200
        assert headers["Content-Type"] == "image/png"
        assert body[:8] == b"\x89PNG\r\n\x1a\n"

        with pytest.raises(urllib.error.HTTPError) as never_built:
            get(f"{url}/render/{project_id}/shelf_gridfinity.png")
        assert never_built.value.code == 404


def test_the_websocket_announces_builds_and_messages(home):
    """A write through a tool reaches a page that never asked for anything."""
    from websockets.sync.client import connect

    from nurb import db, folder

    conn = db.connect()
    project_id, _ = folder.import_folder(conn, NOTCH)
    db.approve_project(conn, project_id)  # a serve of its own, out of conftest's reach
    part = conn.execute(
        "SELECT id, current_revision_id FROM parts WHERE project_id = ? AND name = 'shelf_basic'",
        (project_id,),
    ).fetchone()
    source = conn.execute(
        "SELECT source FROM part_revisions WHERE id = ?", (part["current_revision_id"],)
    ).fetchone()["source"]
    conn.close()
    edited = source.replace("lip_height=5.0", "lip_height=5.5", 1)
    assert edited != source

    with serving(home, free_port()) as url:
        with connect(url.replace("http://", "ws://") + "/ws", open_timeout=10) as socket:
            status, answer = post_mcp(
                url,
                {
                    "jsonrpc": "2.0",
                    "id": 1,
                    "method": "tools/call",
                    "params": {
                        "name": "write_part_source",
                        "arguments": {
                            "project_id": project_id,
                            "part_name": "shelf_basic",
                            "source": edited,
                            "note": "thicker wall",
                        },
                    },
                },
                token=state_of(home)["token"],
            )
            assert status == 200 and answer["result"].get("isError") is not True

            kinds = set()
            deadline = time.monotonic() + 10
            while {"build", "message"} - kinds and time.monotonic() < deadline:
                event = json.loads(socket.recv(timeout=deadline - time.monotonic()))
                assert event["project_id"] == project_id
                kinds.add(event["kind"])
            assert {"build", "message"} <= kinds

        detail = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        # Each answer says which changes it has seen, so a page reads once for all that came together.
        for answer in (detail, *(json.loads(get(f"{url}/api/{path}")[2]) for path in ("projects", "parts?view=cards", f"projects/{project_id}/refit"))):
            assert answer["at"] >= event["at"]
        last = detail["messages"][-1]
        assert last["content"] == "thicker wall"
        assert last["payload"]["type"] == "build"
        assert [step["verb"] for step in last["payload"]["build"]["steps"]] == ["build"]
        assert last["payload"]["build"]["part_name"] == "shelf_basic"


@pytest.mark.skipif(sys.platform == "win32", reason="Windows has no SIGTERM: a kill there runs no handler, and the next serve reads the stale file as a dead predecessor")
def test_sigterm_removes_the_state_file(home):
    """uvicorn re-raises the signal after its shutdown, which would skip the cleanup
    that keeps a client from waiting on a port nobody listens to."""
    import signal

    with serving(home, free_port()) as url:
        pid = state_of(home)["pid"]
        os.kill(pid, signal.SIGTERM)
        # The serve is this test's child, so kill(0) would still answer for its
        # zombie; the port going quiet is the honest sign it is gone.
        deadline = time.monotonic() + 15
        while time.monotonic() < deadline:
            try:
                get(f"{url}/health", timeout=1)
            except Exception:
                break
            time.sleep(0.1)
        else:
            raise AssertionError("serve still answers after SIGTERM")
        # The listener closes before the cleanup that removes the file runs.
        while state_of(home) is not None and time.monotonic() < deadline:
            time.sleep(0.1)
        assert state_of(home) is None


def test_a_request_that_is_taken_back_halfway_is_no_error(home):
    """The page drops a request when somebody clicks on, and the app reports each traceback in the log."""
    log = home / "test-serve.log"
    with serving(home) as url:
        where = urllib.parse.urlsplit(url)
        for _ in range(3):
            with socket.create_connection((where.hostname, where.port), timeout=5) as line:
                line.sendall(f"POST /api/projects HTTP/1.1\r\nHost: {where.netloc}\r\nContent-Type: application/json\r\nContent-Length: 100\r\n\r\n{{".encode())
                time.sleep(0.3)
        assert get(f"{url}/health")[0] == 200
        time.sleep(0.3)
    assert "Traceback" not in log.read_text(encoding="utf-8")


@pytest.mark.skipif(sys.platform == "win32", reason="the app's job ends every process at once there")
def test_closing_nurb_during_a_build_is_no_crash_and_leaves_the_design_unbuilt(home):
    """The app ends the serve's whole process group. The build that ran is for the next start, not a failed design."""
    from nurb import db, reports

    conn = db.connect()
    project = db.create_project(conn, "p")
    for name in ("one", "two"):
        db.create_part(conn, project, name, f"import time\nfrom nurb import *\n\n\n@part\ndef {name}():\n    print('at work', flush=True)\n    time.sleep(60)\n    return Box(1, 1, 1)\n")
    log = home / "test-serve.log"
    with serving(home):
        pid, deadline = state_of(home)["pid"], time.monotonic() + 60
        while "at work" not in log.read_text(encoding="utf-8"):
            assert time.monotonic() < deadline, log.read_text(encoding="utf-8")
            time.sleep(0.1)
        os.killpg(pid, signal.SIGTERM)
        while "  stopped" not in log.read_text(encoding="utf-8"):
            assert time.monotonic() < deadline, log.read_text(encoding="utf-8")
            time.sleep(0.1)
    said = log.read_text(encoding="utf-8")
    assert reports.MARK not in said and said.count("at work") == 1, said
    assert conn.execute("SELECT COUNT(*) FROM build_runs").fetchone()[0] == 0
    conn.close()


def test_published_url_ignores_a_dead_predecessor(home, monkeypatch):
    from nurb import serve

    stale = {"url": "http://127.0.0.1:7001", "pid": 1}
    fresh = {"url": "http://127.0.0.1:7002", "pid": 2}
    states = iter((stale, stale, fresh))
    monkeypatch.setattr(serve, "_take_lock", lambda path: None)
    monkeypatch.setattr(serve, "read_state", lambda: next(states))
    monkeypatch.setattr(serve, "_state_alive", lambda state: state["pid"] == 2)
    monkeypatch.setattr(serve.time, "sleep", lambda seconds: None)

    assert serve._acquire_lock_or_url(home) == (None, fresh["url"])


def test_serve_takes_lock_after_exiting_predecessor_releases_it(home, monkeypatch):
    """A serve arriving while a stopping predecessor still holds serve.lock waits for
    the lock to clear instead of failing once the port is already closed (NURB-DESKTOP-5)."""
    import uvicorn
    from nurb import serve

    started = []
    monkeypatch.setattr(uvicorn.Server, "run", lambda self, sockets: started.extend(held.getsockname()[1] for held in sockets))

    holder = subprocess.Popen(
        [
            sys.executable,
            "-c",
            (
                "import pathlib, sys, time; "
                "from nurb.platform_support import take_lock; "
                "fd = take_lock(pathlib.Path(sys.argv[1])); "
                "assert fd is not None; "
                "print('locked', flush=True); "
                "time.sleep(0.4)"
            ),
            str(home / "serve.lock"),
        ],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    try:
        assert holder.stdout.readline().strip() == "locked"
        port = free_port()
        serve.run(port)
        assert started == [port]
    finally:
        holder.wait(timeout=10)


def test_acquire_lock_adopts_slow_starter_and_fails_on_genuine_hung_holder(home, monkeypatch):
    """A slow starter holding serve.lock past two seconds is adopted once it answers
    /health, while a holder that never publishes a port still fails honestly without
    breaking or unlinking the lock (NURB-DESKTOP-5)."""
    import pytest
    from nurb import serve

    fresh = {"url": "http://127.0.0.1:7002", "pid": 2}
    now = [0.0]
    monkeypatch.setattr(serve.time, "monotonic", lambda: now[0])
    monkeypatch.setattr(serve.time, "sleep", lambda seconds: now.__setitem__(0, now[0] + 0.5))
    monkeypatch.setattr(serve, "_take_lock", lambda path: None)
    monkeypatch.setattr(serve, "read_state", lambda: fresh if now[0] >= 3.0 else None)
    monkeypatch.setattr(serve, "_state_alive", lambda state: state["pid"] == 2)

    fd, url = serve._acquire_lock_or_url(home)
    assert fd is None and url == fresh["url"]

    # Genuine failure: lock stays held and no port ever becomes healthy.
    lock_file = home / serve.LOCK
    lock_file.write_bytes(b"")
    inode = lock_file.stat().st_ino
    now[0] = 0.0
    monkeypatch.setattr(serve, "read_state", lambda: None)
    with pytest.raises(SystemExit) as exc:
        serve._acquire_lock_or_url(home)
    assert "holds" in str(exc.value) and "published no port" in str(exc.value)
    assert lock_file.exists() and lock_file.stat().st_ino == inode


def test_a_message_stored_with_a_null_payload_still_loads(home):
    """A row whose payload is JSON null (NURB-DESKTOP-J) reads as a plain turn instead
    of failing the whole project."""
    from nurb import db, serve

    conn = db.connect()
    project_id = db.create_project(conn, "nulls")
    db.add_message(conn, project_id, "user", None, None)
    row = conn.execute("SELECT * FROM messages WHERE project_id = ?", (project_id,)).fetchone()
    assert row["payload"] == "null"
    shaped = serve._message(conn, row)
    numbers = db.message_numbers(conn, project_id)
    conn.close()

    assert shaped["agent"] is None and shaped["files"] == [] and shaped["payload"] is None
    assert numbers == {}


def test_messages_map_to_the_four_card_shapes(home):
    """The transcript's payloads, shaped without a serve in the picture."""
    from nurb import db, serve

    conn = db.connect()
    project_id = db.create_project(conn, "mapping")
    part_id = db.create_part(conn, project_id, "cube", "from nurb import *\n")
    revision_id = conn.execute(
        "SELECT current_revision_id FROM parts WHERE id = ?", (part_id,)
    ).fetchone()[0]
    run_id = db.new_id()
    with db.transaction(conn):
        conn.execute(
            "INSERT INTO build_runs (id, revision_id, status, findings, stats, started_at, finished_at)"
            " VALUES (?, ?, 'ok', ?, ?, '2026-01-01T00:00:00+00:00', '2026-01-01T00:00:02+00:00')",
            (
                run_id,
                revision_id,
                json.dumps([{"rule": "sliver", "severity": "warn", "message": "thin", "face": [1.0]}]),
                json.dumps({"bbox": [1.0, 2.0, 3.0], "volume": 6.0, "ms": 1500}),
            ),
        )
    db.set_measurement(conn, project_id, "shelf_gap", 12.5, "calipers")

    db.add_message(conn, project_id, "assistant", "thicker", {"tool": "run_build", "summary": "cube built", "run_id": run_id, "part_name": "cube"})
    db.add_message(conn, project_id, "assistant", None, {"tool": "pin_spec", "summary": "pinned", "type": "spec_pinned", "spec": {"part_name": "cube"}, "input": {}})
    db.add_message(conn, project_id, "assistant", None, {"tool": "record_measurement", "summary": "recorded shelf_gap = 12.5 mm", "measurement": "shelf_gap", "previous_value_mm": 12.0, "stale_parts": ["cube"]})
    db.add_message(conn, project_id, "assistant", None, {"tool": "create_project", "summary": "created project mapping"})

    rows = conn.execute(
        "SELECT * FROM messages WHERE project_id = ? ORDER BY sequence_number", (project_id,)
    ).fetchall()
    shaped = [serve._message(conn, row) for row in rows]
    conn.close()

    assert [m["payload"]["type"] for m in shaped] == ["build", "spec", "measurement", "step"]

    build = shaped[0]["payload"]["build"]
    assert build["status"] == "passed"
    assert build["revision"] == 1
    assert build["elapsed_s"] == 2.0
    assert build["stats"] == {"size_mm": [1.0, 2.0, 3.0], "volume_mm3": 6.0, "build_s": 1.5}
    assert "face" not in build["findings"][0]
    assert build["glb_url"] == f"/glb/{project_id}/cube.glb?run={run_id}"
    assert build["steps"][0] == {
        "id": run_id,
        "verb": "build",
        "object": "cube",
        "status": "done",
        "started_at": "2026-01-01T00:00:00+00:00",
        "elapsed_s": 2.0,
        "output": "cube built",
    }

    assert shaped[1]["payload"]["spec"] == {"part_name": "cube"}
    assert shaped[2]["payload"]["measurement"] == {
        "name": "shelf_gap",
        "value_mm": 12.5,
        "how": "calipers",
        "provisional": False,
        "previous_value_mm": 12.0,
        "stale_parts": ["cube"],
    }
    assert shaped[3]["payload"]["step"]["verb"] == "create"
    assert shaped[3]["payload"]["step"]["object"] == "mapping"


def test_a_failed_build_keeps_the_last_good_picture(home):
    """The geometry on screen outlives a broken edit, and says it is stale."""
    from nurb import db, serve

    conn = db.connect()
    project_id = db.create_project(conn, "fallback")
    part_id = db.create_part(conn, project_id, "cube", "from nurb import *\n")
    good_revision = conn.execute(
        "SELECT current_revision_id FROM parts WHERE id = ?", (part_id,)
    ).fetchone()[0]
    ok_run = db.new_id()
    with db.transaction(conn):
        conn.execute(
            "INSERT INTO build_runs (id, revision_id, status, findings, stats, glb, started_at, finished_at)"
            " VALUES (?, ?, 'ok', '[]', '{}', ?, '2026-01-01T00:00:00+00:00', '2026-01-01T00:00:01+00:00')",
            (ok_run, good_revision, b"glTF fake"),
        )
    broken_revision = db.add_revision(conn, part_id, "from nurb import *\nraise ValueError('boom')\n")
    with db.transaction(conn):
        conn.execute(
            "INSERT INTO build_runs (id, revision_id, status, error, findings, stats, started_at, finished_at)"
            " VALUES (?, ?, 'error', 'ValueError: boom', ?, '{}', '2026-01-01T00:00:02+00:00', '2026-01-01T00:00:03+00:00')",
            (
                db.new_id(),
                broken_revision,
                json.dumps([{"rule": "wall", "severity": "fail", "message": "thin", "face": [1.0]}]),
            ),
        )

    detail = serve._project(conn, project_id)
    (card,) = serve._all_parts(conn, cards=True)
    # A card has to know that not everything in it is printed.
    making = {"printed": 0, "rows": [{"how": "sheet", "name": "Seat", "count": 1}]}
    with db.transaction(conn):
        conn.execute("UPDATE build_runs SET stats = ?", (json.dumps({"making": making}),))
    assert serve._all_parts(conn, cards=True)[0]["build"]["stats"]["making"] == making

    # A design with a page on nurb.app says so, for the picture its project has and for what the project opens on.
    assert "published" not in card
    db.set_publication(conn, card["id"], "nurb.app", "abc")
    assert serve._all_parts(conn, cards=True)[0]["published"] and serve._project(conn, card["project_id"])["parts"][0]["published"]
    conn.close()

    build = next(p for p in detail["parts"] if p["name"] == "cube")["build"]
    assert card["build"]["status"] == "error"
    assert card["build"]["thumbnail_url"] == build["thumbnail_url"]
    assert "findings" not in card["build"] and "source" not in card
    assert build["status"] == "error"
    assert build["passed"] is False
    assert build["error"] == "boom"
    # The viewer glows the guilty triangles, so the detail keeps the face the
    # transcript's build card drops.
    assert build["findings"][0]["face"] == [1.0]
    assert build["glb_url"] == f"/glb/{project_id}/cube.glb?run={ok_run}"
    assert build["stale"] is True


def test_a_failed_build_keeps_the_price_of_the_shape_on_screen(home):
    """The slice is stored on the run it measured. After a failed build the page shows
    the last good run, so it must get that run's price, or it slices again on every open."""
    from nurb import db, serve

    conn = db.connect()
    project_id = db.create_project(conn, "priced")
    part_id = db.create_part(conn, project_id, "cube", "from nurb import *\n")
    good_revision = conn.execute(
        "SELECT current_revision_id FROM parts WHERE id = ?", (part_id,)
    ).fetchone()[0]
    ok_run = db.new_id()
    with db.transaction(conn):
        conn.execute(
            "INSERT INTO build_runs (id, revision_id, status, glb, started_at)"
            " VALUES (?, ?, 'ok', ?, '2026-01-01T00:00:00+00:00')",
            (ok_run, good_revision, b"glTF fake"),
        )
    db.set_run_result(conn, ok_run, "slice", {"seconds": 1200})
    broken_revision = db.add_revision(conn, part_id, "from nurb import *\nraise ValueError('boom')\n")
    with db.transaction(conn):
        conn.execute(
            "INSERT INTO build_runs (id, revision_id, status, error, started_at)"
            " VALUES (?, ?, 'error', 'ValueError: boom', '2026-01-01T00:00:02+00:00')",
            (db.new_id(), broken_revision),
        )

    part = conn.execute("SELECT * FROM parts WHERE id = ?", (part_id,)).fetchone()
    build = serve._part_build(conn, project_id, part, db.latest_run(conn, part_id))
    conn.close()

    assert build["status"] == "error"
    assert build["slice"] == {"seconds": 1200}


SLAB = """from nurb import *


@part
def slab(width=100.0, height=20.0, count=2):
    return Box(width, height, 5.0 * count)
"""


def post(url, payload, timeout=300):
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=timeout) as resp:
        return resp.status, resp.headers, resp.read()


def patch(url, payload, timeout=60):
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"},
        method="PATCH",
    )
    with urllib.request.urlopen(request, timeout=timeout) as resp:
        return resp.status, resp.headers, resp.read()


def delete(url, timeout=60):
    request = urllib.request.Request(url, method="DELETE")
    with urllib.request.urlopen(request, timeout=timeout) as resp:
        return resp.status, resp.headers, resp.read()


def a_slab():
    """A one-part project with one build: what every write route needs in place."""
    from nurb import db, engine_run

    conn = db.connect()
    project_id = db.create_project(conn, "slabs")
    part_id = db.create_part(conn, project_id, "slab", SLAB)
    run_id, _ = engine_run.run_build(conn, part_id)
    assert conn.execute("SELECT status FROM build_runs WHERE id = ?", (run_id,)).fetchone()[0] == "ok"
    conn.close()
    return project_id, part_id


def test_a_part_that_never_built_builds_from_the_stage(home):
    """The first build has no values to type, so an empty map is not a refusal."""
    from nurb import db

    conn = db.connect()
    project_id = db.create_project(conn, "slabs")
    part_id = db.create_part(conn, project_id, "slab", SLAB)
    conn.close()

    with serving(home, free_port()) as url:
        before = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        first = next(p for p in before["parts"] if p["name"] == "slab")
        assert first["build"] is None
        assert first["params"] == []

        answer = json.loads(post(f"{url}/api/parts/{part_id}/params", {"values": {}})[2])
        assert answer["build"]["status"] == "ok"

        after = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        built = next(p for p in after["parts"] if p["name"] == "slab")
        assert built["build"]["status"] == "ok"
        assert [p["name"] for p in built["params"]] == ["width", "height", "count"]


def test_the_plate_price_is_the_defaults_not_where_the_sliders_were_left(home):
    """The print plate prints each part at its defaults, so the price it adds up must
    be the defaults' run, not the slider drag that built last (issue #520)."""
    from nurb import db, engine_run, serve

    project_id, part_id = a_slab()
    conn = db.connect()
    defaults = db.latest_run(conn, part_id)
    db.set_run_result(conn, defaults["id"], "slice", {"kind": "slice", "seconds": 600, "grams": 5.0})
    dragged, _ = engine_run.run_build(conn, part_id, overrides={"width": 200.0})
    db.set_run_result(conn, dragged, "slice", {"kind": "slice", "seconds": 1800, "grams": 15.0})

    (part,) = db.parts_of(conn, project_id)
    entry = serve._part_entry(conn, project_id, part)
    assert entry["build"]["slice"]["seconds"] == 1800  # the panel still prices what is on screen
    assert entry["default_slice"]["seconds"] == 600
    conn.close()


def test_the_sliders_build_and_then_land_in_the_signature(home):
    from nurb import db

    project_id, part_id = a_slab()
    with serving(home, free_port()) as url:
        before = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        first = next(p for p in before["parts"] if p["name"] == "slab")
        assert first["overrides"] == {}
        assert before["printer"] is None
        assert before["printers"] == []  # nothing in the workshop yet

        # Exploring: a build at these values, with the source untouched.
        answer = json.loads(
            post(f"{url}/api/parts/{part_id}/params", {"values": {"width": 116, "count": 3}})[2]
        )
        assert answer["build"]["status"] == "ok"
        assert answer["build"]["id"] != first["build"]["id"]
        assert answer["build"]["slice"] is None

        # The viewer needs only geometry. A later picture request fills in this exact run.
        picture = url + answer["build"]["render_url"]
        with contextlib.closing(db.connect()) as conn:
            run = db.latest_run(conn, part_id)
            assert run["render"] is None
            assert get(url + answer["build"]["glb_url"])[2] == run["glb"]
            assert db.latest_run(conn, part_id)["render"] is None
            png = get(picture)[2]
            assert png.startswith(b"\x89PNG")
            assert db.latest_run(conn, part_id)["render"] == png

        detail = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        part = next(p for p in detail["parts"] if p["name"] == "slab")
        assert part["overrides"] == {"width": 116.0, "count": 3}
        assert part["revision"] == 1  # exploring writes no revision

        # Applying: the same values, now in the signature, as a new revision.
        applied = json.loads(
            post(f"{url}/api/parts/{part_id}/apply", {"values": {"width": 116, "count": 3}})[2]
        )
        assert applied["written"] == ["count", "width"]
        assert applied["skipped"] == []
        assert applied["revision"] == 2
        assert applied["build"]["status"] == "ok"

        conn = db.connect()
        try:
            revision = conn.execute(
                "SELECT * FROM part_revisions WHERE id = ?", (applied["revision_id"],)
            ).fetchone()
            assert revision["parent_id"] == first["revision_id"]
            assert "width=116.0" in revision["source"]
            assert "count=3" in revision["source"]
            assert revision["note"] == "Applied count, width by hand"
            run = conn.execute(
                "SELECT * FROM build_runs WHERE id = ?", (applied["build"]["id"],)
            ).fetchone()
            assert json.loads(run["overrides"]) == {}
            assert run["revision_id"] == applied["revision_id"]
        finally:
            conn.close()

        # A late drag from before Apply cannot preview over the new default.
        with pytest.raises(urllib.error.HTTPError) as stale:
            post(f"{url}/api/parts/{part_id}/params", {
                "values": {"width": 120}, "expected_revision_id": first["revision_id"],
            })
        assert stale.value.code == 409

        # The transcript shows the apply as a build, like any a tool ran.
        after = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        last = after["messages"][-1]
        assert last["payload"]["type"] == "build"
        assert last["payload"]["build"]["id"] == applied["build"]["id"]
        # Filed under the part, which is how a folder's per-part conversation finds it.
        assert last["part"] == "slab"
        assert next(p for p in after["parts"] if p["name"] == "slab")["source"].count("width=116.0") == 1

        # Applying nothing new writes no revision.
        again = json.loads(post(f"{url}/api/parts/{part_id}/apply", {"values": {"width": 116}})[2])
        assert again["written"] == []
        assert again["revision"] == 2


def test_the_write_routes_refuse_what_they_cannot_do(home):
    project_id, part_id = a_slab()
    with serving(home, free_port()) as url:
        for route in ("params", "apply", "export"):
            request = urllib.request.Request(
                f"{url}/api/parts/{part_id}/{route}",
                data=b"{not json",
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with pytest.raises(urllib.error.HTTPError) as bad:
                urllib.request.urlopen(request, timeout=30)
            assert bad.value.code == 400
            assert json.loads(bad.value.read())["error"] == "the request body must be JSON"

        with pytest.raises(urllib.error.HTTPError) as unknown:
            post(f"{url}/api/parts/nosuchpart/params", {"values": {}})
        assert unknown.value.code == 404
        assert json.loads(unknown.value.read())["error"] == "no such part"

        with pytest.raises(urllib.error.HTTPError) as nonsense:
            post(f"{url}/api/parts/{part_id}/params", {"values": {"nope": 1}})
        assert nonsense.value.code == 400
        assert "no parameter named nope" in json.loads(nonsense.value.read())["error"]

        with pytest.raises(urllib.error.HTTPError) as unformatted:
            post(f"{url}/api/parts/{part_id}/export", {"format": "obj"})
        assert unformatted.value.code == 400

        with pytest.raises(urllib.error.HTTPError) as unmade:
            post(f"{url}/api/projects/{project_id}/printer", {"profile": "nosuchprinter"})
        assert unmade.value.code == 400
        assert "no printer profile called" in json.loads(unmade.value.read())["error"]


def test_the_download_the_load_case_and_the_print_estimate(home):
    from nurb import db

    project_id, part_id = a_slab()
    with serving(home, free_port()) as url:
        expected = {
            "3mf": (b"PK", "model/3mf"),
            "stl": (None, "model/stl"),
            "step": (b"ISO-10303-21;", "application/step"),
            "glb": (b"glTF", "model/gltf-binary"),
            "gif": (b"GIF89a", "image/gif"),
        }
        for fmt, (magic, mime) in expected.items():
            status, headers, body = post(f"{url}/api/parts/{part_id}/export", {"format": fmt})
            assert status == 200
            assert headers["Content-Type"] == mime
            assert headers["Content-Disposition"] == f'attachment; filename="slab.{fmt}"'
            if magic:
                assert body[: len(magic)] == magic
            if fmt == "3mf":
                assert headers["X-Nurb-Print-Settings"]
            if fmt == "glb":
                conn = db.connect()
                try:
                    stored = db.latest_ok_run(conn, part_id)["glb"]
                finally:
                    conn.close()
                assert body == stored

        # No printer named yet, so the answer is a picker rather than a sentence.
        # Without a slicer installed there is no answer to give at all.
        estimate = json.loads(post(f"{url}/api/parts/{part_id}/slice", {}, timeout=600)[2])
        assert estimate["kind"] in ("choose", "slicer")
        if estimate["kind"] == "choose":
            assert estimate["profiles"] == []

        named = json.loads(
            post(f"{url}/api/projects/{project_id}/printer", {"profile": "bambu_x1c"})[2]
        )
        assert named["printer"]["name"] == "bambu_x1c"
        assert len(named["printer"]["bed"]) == 3
        conn = db.connect()
        try:
            assert 'profile = "bambu_x1c"' in db.get_project(conn, project_id)["printer_toml"]
        finally:
            conn.close()
        assert json.loads(get(f"{url}/api/projects/{project_id}")[2])["printer"] == named["printer"]

        estimate = json.loads(post(f"{url}/api/parts/{part_id}/slice", {}, timeout=600)[2])
        assert estimate["kind"] in ("slice", "slicer", "profile", "build")
        if estimate["kind"] == "slice":
            assert estimate["profile"] == "bambu_x1c"
            assert estimate["spoken"] and estimate["weight"]
            conn = db.connect()
            try:
                assert conn.execute(
                    "SELECT slice FROM build_runs WHERE id = ?", (estimate["run_id"],)
                ).fetchone()[0]
            finally:
                conn.close()


SWITCHED = """from nurb import *


@part
def switched(
    width=100.0,
    count=2,
    wall_thickness=2.0,
    solid=True,
    label="plate",
    finish: Literal["matte", "gloss"] = "matte",
):
    return Box(width, 20.0 + wall_thickness, 5.0 * count)
"""


def a_switched():
    """A part with one of every kind of parameter, built once."""
    from nurb import db, engine_run

    conn = db.connect()
    project_id = db.create_project(conn, "switches")
    part_id = db.create_part(conn, project_id, "switched", SWITCHED)
    engine_run.run_build(conn, part_id)
    conn.close()
    return project_id, part_id


def refused(url, payload):
    with pytest.raises(urllib.error.HTTPError) as bad:
        post(url, payload)
    return bad.value.code, json.loads(bad.value.read())["error"]


def test_a_value_that_is_not_the_kind_it_names_is_refused(home):
    """Typing is the whole guard here: JSON carries NaN, Infinity and "false", and
    every one of them builds something wrong or nothing at all."""
    project_id, part_id = a_switched()
    with serving(home, free_port()) as url:
        params = f"{url}/api/parts/{part_id}/params"
        # NaN reaches OCCT as a dimension it grinds on until the build deadline, and
        # is then stored as an override that no JSON reader will take back.
        assert refused(params, {"values": {"width": float("nan")}})[1] == (
            "width takes a number, not nan"
        )
        assert refused(params, {"values": {"width": float("inf")}})[0] == 400
        assert refused(params, {"values": {"count": float("inf")}})[0] == 400
        # An integer too large to be a float overflows the finite check rather than
        # failing it, and answered 500 until it was caught.
        assert refused(params, {"values": {"count": 10**400}})[0] == 400
        assert refused(params, {"values": {"solid": "false"}})[1] == (
            "solid is on or off, not 'false'"
        )
        assert refused(params, {"values": {"label": 3}})[1] == "label takes text, not 3"
        assert refused(params, {"values": {"label": "a\tb"}})[1] == (
            "label has a character that cannot be printed"
        )
        assert refused(params, {"values": {"label": "x" * 201}})[0] == 400
        assert refused(params, {"values": {"label": "a\ud800"}})[0] == 400

        assert refused(params, {"values": {"finish": "satin"}})[1] == (
            "finish is one of matte, gloss, not 'satin'"
        )

        # A switch the page did send as a switch still lands.
        answer = json.loads(post(params, {"values": {"solid": False, "count": 3}})[2])
        assert answer["build"]["status"] == "ok"

        # Nothing refused was stored, so the page still reads.
        detail = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        assert next(p for p in detail["parts"] if p["name"] == "switched")["overrides"] == {
            "solid": False,
            "count": 3,
        }


def test_typed_text_and_a_picked_choice_build_and_save(home):
    """The text box and the picker reach the part like a slider does, and Save as
    default writes them into the signature."""
    from nurb import db

    project_id, part_id = a_switched()
    with serving(home, free_port()) as url:
        values = {"label": "Biscuit's tag", "finish": "gloss"}
        answer = json.loads(post(f"{url}/api/parts/{part_id}/params", {"values": values})[2])
        assert answer["build"]["status"] == "ok"
        detail = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        shown = next(p for p in detail["parts"] if p["name"] == "switched")
        assert shown["overrides"] == values
        rows = {p["name"]: p for p in shown["params"]}
        assert rows["finish"]["kind"] == "choice" and rows["finish"]["options"] == ["matte", "gloss"]
        assert rows["label"]["kind"] == "str"

        applied = json.loads(post(f"{url}/api/parts/{part_id}/apply", {"values": values})[2])
        assert applied["written"] == ["finish", "label"]
        conn = db.connect()
        try:
            source = conn.execute(
                "SELECT source FROM part_revisions WHERE id = ?", (applied["revision_id"],)
            ).fetchone()["source"]
        finally:
            conn.close()
        assert 'label="Biscuit\'s tag"' in source and '= "gloss"' in source


def test_a_failed_build_keeps_the_sliders(home):
    """The parameters come off the newest build that reported any. A build that raised
    before the signature was read reports none, and losing them would mean a part that
    cannot be explored back out of its own bad edit."""
    from nurb import db

    project_id, part_id = a_slab()
    conn = db.connect()
    db.add_revision(conn, part_id, SLAB.replace("return Box", "raise ValueError('boom')\n    return Box"))
    conn.close()

    with serving(home, free_port()) as url:
        broken = json.loads(post(f"{url}/api/parts/{part_id}/params", {"values": {}})[2])
        assert broken["build"]["status"] == "error"

        detail = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        part = next(p for p in detail["parts"] if p["name"] == "slab")
        assert [p["name"] for p in part["params"]] == ["width", "height", "count"]

        again = json.loads(post(f"{url}/api/parts/{part_id}/params", {"values": {"width": 90}})[2])
        assert again["build"]["status"] == "error"


def test_a_slice_of_a_part_that_is_not_there_is_a_sentence(home):
    """Every route answers a missing part the same way, and none of them answer 500."""
    a_slab()
    with serving(home, free_port()) as url:
        with pytest.raises(urllib.error.HTTPError) as missing:
            post(f"{url}/api/parts/nosuchpart/slice", {})
        assert missing.value.code == 404
        assert json.loads(missing.value.read())["error"] == "no such part"


# A serve whose slicer takes five seconds and is found without one being installed.
SLOW_SLICER = [
    sys.executable,
    "-c",
    """
import pathlib, runpy, sys, time
from nurb import slicing
def run(model, target, *args, **kwargs):
    time.sleep(5)
    return (3600, 12.0), pathlib.Path(target)
slicing.app = lambda search=None, printer=None, nozzle=None: pathlib.Path("/slow/OrcaSlicer")
slicing.vendors = lambda exe: pathlib.Path("/slow")
slicing.machine = lambda bundle, name, nozzle="0.4": pathlib.Path("/slow/machine.json")
slicing.profiles_for = lambda *a, **k: (pathlib.Path("/slow/process.json"), pathlib.Path("/slow/pla.json"))
slicing.run = run
sys.argv = ["nurb.serve", *sys.argv[1:]]
runpy.run_module("nurb.serve", run_name="__main__")
""",
]


# The same, and it isn't done before the page has its answers.
HELD_SLICER = [*SLOW_SLICER[:2], SLOW_SLICER[2].replace("    time.sleep(5)", """
    import os
    home = pathlib.Path(os.environ["NURB_HOME"])
    (home / "slicing").touch()
    until = time.monotonic() + 60
    while not (home / "answered").exists() and time.monotonic() < until:
        time.sleep(0.05)
""")]


def page_answers_while_it_slices(url, home, project_id):
    """What somebody would notice: the page answers although the slicer isn't done, and it is quick as a rule. One slow answer is no
    fault of the slicer's, because a serve that has just started also loads the CAD kernel."""
    until = time.monotonic() + 60
    while not (home / "slicing").exists():
        assert time.monotonic() < until, "the slicer never started"
        time.sleep(0.05)
    waits = []
    for _ in range(5):
        started = time.monotonic()
        get(f"{url}/api/projects/{project_id}")
        waits.append(time.monotonic() - started)
    (home / "answered").touch()
    assert sorted(waits)[2] < 1, waits


def test_a_slice_in_flight_leaves_the_server_free(home):
    """Every build starts a slice, and a slicer can take minutes. A slider drag or a
    chat write that waits behind it looks like a frozen app (issue #296)."""
    import threading

    project_id, part_id = a_slab()
    with serving(home, free_port(), command=HELD_SLICER) as url:
        post(f"{url}/api/projects/{project_id}/printer", {"profile": "bambu_x1c"})
        sliced = {}
        slicing = threading.Thread(
            target=lambda: sliced.update(json.loads(post(f"{url}/api/parts/{part_id}/slice", {})[2]))
        )
        slicing.start()
        page_answers_while_it_slices(url, home, project_id)
        slicing.join()
        assert sliced["kind"] == "slice" and sliced["seconds"] == 3600


def call_mcp(url, home, name, arguments):
    """One tool call over HTTP, as a connected agent makes it: (is_error, text)."""
    status, answer = post_mcp(
        url,
        {"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": name, "arguments": arguments}},
        token=state_of(home)["token"],
    )
    assert status == 200, answer
    result = answer["result"]
    return result.get("isError") is True, result["content"][0]["text"]


def test_an_agent_slices_and_exports_what_the_app_does(home, tmp_path):
    """A connected agent reads the print time the app would show, without holding the
    serve while the slicer runs, and writes the same files the download menu gives."""
    import threading

    project_id, _ = a_slab()
    with serving(home, free_port(), command=HELD_SLICER) as url:
        post(f"{url}/api/projects/{project_id}/printer", {"profile": "bambu_x1c"})
        part = {"project_id": project_id, "part_name": "slab"}
        _, before = call_mcp(url, home, "get_project", part)
        assert "print" not in json.loads(before)["parts"][0]["last_build"]

        sliced = {}
        slicing = threading.Thread(target=lambda: sliced.update(answer=call_mcp(url, home, "slice_part", part)))
        slicing.start()
        page_answers_while_it_slices(url, home, project_id)
        slicing.join()
        failed, text = sliced["answer"]
        assert not failed, text
        assert json.loads(text)["seconds"] == 3600 and json.loads(text)["grams"] == 12.0

        # Kept, so the next read has it without slicing again.
        _, after = call_mcp(url, home, "get_project", part)
        price = json.loads(after)["parts"][0]["last_build"]["print"]
        assert price["seconds"] == 3600 and price["spoken"] and "bambu_x1c" in price["settings"]

        out = tmp_path / "out"
        out.mkdir()
        failed, text = call_mcp(url, home, "export_part", {**part, "format": "stl", "folder": str(out)})
        assert not failed, text
        [saved] = json.loads(text)["files"]
        assert saved["path"] == str(out / "slab.stl") and "geometry only" in saved["print_settings"]
        failed, text = call_mcp(url, home, "export_part", {**part, "format": "stl", "folder": str(out)})
        assert json.loads(text)["files"][0]["path"] == str(out / "slab 2.stl")  # never over the first
        assert (out / "slab.stl").read_bytes() == (out / "slab 2.stl").read_bytes()
        failed, text = call_mcp(url, home, "export_part", {**part, "format": "gif", "folder": str(out)})
        assert not failed, text
        assert json.loads(text)["files"] == [{"path": str(out / "slab.gif")}]
        assert (out / "slab.gif").read_bytes()[:6] == b"GIF89a"

        failed, text = call_mcp(url, home, "export_plate", {"project_id": project_id, "folder": str(out)})
        assert not failed, text
        [plate_file] = json.loads(text)["files"]
        assert plate_file["path"].endswith(".3mf") and pathlib.Path(plate_file["path"]).stat().st_size > 0

        failed, text = call_mcp(url, home, "export_plate", {"project_id": project_id, "plate": 2, "folder": str(out)})
        assert failed and "there is 1 plate" in text
        failed, text = call_mcp(url, home, "export_part", {**part, "folder": "relative/dir"})
        assert failed and "full path" in text


def test_slice_loads_the_current_filament_assignments(home):
    from nurb import db, engine_run

    source = """
from nurb import *

@part
def tile(inlay: FilamentColor = "#fedcba"):
    body = add_color(Box(25, 25, 4), "#123456")
    return add_color(body, inlay, Pos(10, 0, 0) * Box(5, 10, 4))
"""
    conn = db.connect()
    project_id = db.create_project(conn, "tiles")
    part_id = db.create_part(conn, project_id, "tile", source)
    engine_run.run_build(conn, part_id)
    conn.close()
    script = SLOW_SLICER[2].replace(
        "    time.sleep(5)",
        """
    import zipfile
    assert model.suffix == ".3mf"
    assert kwargs["colors"] == ["#123456", "#aabbcc"]
    with zipfile.ZipFile(model) as bundle:
        assignments = bundle.read("Metadata/model_settings.config")
    assert b'<metadata key="extruder" value="2"/>' in assignments
""",
    )
    with serving(home, free_port(), command=[*SLOW_SLICER[:2], script]) as url:
        post(f"{url}/api/projects/{project_id}/printer", {"profile": "bambu_x1c"})
        post(f"{url}/api/parts/{part_id}/params", {"values": {"inlay": "#aabbcc"}})
        sliced = json.loads(post(f"{url}/api/parts/{part_id}/slice", {})[2])
        assert sliced["kind"] == "slice", sliced
        assert sliced["seconds"] == 3600


def test_a_refused_multi_filament_slice_falls_back_to_one_filament(home):
    """Bambu Studio refuses multi-filament slices on a two-nozzle H2C. The panel still
    gets a number, from the STL, rather than an error."""
    from nurb import db, engine_run

    source = """
from nurb import *

@part
def tile():
    return add_color(add_color(Box(25, 25, 4), "#123456"), "#fedcba", Pos(10, 0, 0) * Box(5, 10, 4))
"""
    conn = db.connect()
    project_id = db.create_project(conn, "tiles")
    part_id = db.create_part(conn, project_id, "tile", source)
    engine_run.run_build(conn, part_id)
    conn.close()
    script = SLOW_SLICER[2].replace(
        "    time.sleep(5)",
        """
    if model.suffix == ".3mf":
        raise slicing.Unavailable("the slicer refused this model: Found G-code in unprintable area")
    assert kwargs["colors"] is None
""",
    )
    with serving(home, free_port(), command=[*SLOW_SLICER[:2], script]) as url:
        post(f"{url}/api/projects/{project_id}/printer", {"profile": "bambu_x1c"})
        sliced = json.loads(post(f"{url}/api/parts/{part_id}/slice", {})[2])
        assert sliced["kind"] == "slice", sliced
        assert sliced["seconds"] == 3600


def test_a_colored_part_still_gets_a_single_filament_estimate_where_only_an_stl_slices(home):
    """PrusaSlicer is only handed an STL, and a colored part must not dead-end there."""
    from nurb import db, engine_run

    source = """
from nurb import *

@part
def tile():
    return add_color(add_color(Box(25, 25, 4), "#123456"), "#fedcba", Pos(10, 0, 0) * Box(5, 10, 4))
"""
    conn = db.connect()
    project_id = db.create_project(conn, "tiles")
    part_id = db.create_part(conn, project_id, "tile", source)
    engine_run.run_build(conn, part_id)
    identity = engine_run.part_identity(conn, part_id)
    conn.close()
    data, filename, colors, tuned = engine_run.slice_geometry(identity, multicolor=False)
    assert filename.endswith(".stl") and colors is None and data
    # The estimate carries what the 3MF download embeds.
    assert tuned["settings"]["sparse_infill_pattern"] == "gyroid"


# A serve whose export is slow and whose slicer is instant, which is a cold build
# worker: a fresh one imports the CAD kernel before it can hand back an STL.
SLOW_EXPORT = [
    sys.executable,
    "-c",
    """
import pathlib, runpy, sys, time
from nurb import engine_run, slicing
def slow(real):
    def run(*args, **kwargs):
        time.sleep(5)
        return real(*args, **kwargs)
    return run
engine_run.export_geometry = slow(engine_run.export_geometry)
engine_run.slice_geometry = slow(engine_run.slice_geometry)
def run(model, target, *args, **kwargs):
    return (3600, 12.0), pathlib.Path(target)
slicing.app = lambda search=None, printer=None, nozzle=None: pathlib.Path("/slow/OrcaSlicer")
slicing.vendors = lambda exe: pathlib.Path("/slow")
slicing.machine = lambda bundle, name, nozzle="0.4": pathlib.Path("/slow/machine.json")
slicing.profiles_for = lambda *a: (pathlib.Path("/slow/process.json"), pathlib.Path("/slow/pla.json"))
slicing.run = run
sys.argv = ["nurb.serve", *sys.argv[1:]]
runpy.run_module("nurb.serve", run_name="__main__")
""",
]


def test_the_stl_a_slice_needs_is_exported_off_the_server_lock(home):
    """The slicer is not the only slow half of a slice. The STL it eats comes out of
    the build worker, and a worker that is not warm yet imports the CAD kernel first,
    which is seconds. Held under the server lock that is the same frozen app the
    slicer used to cause (issue #296), one step earlier."""
    import threading

    project_id, part_id = a_slab()
    with serving(home, free_port(), command=SLOW_EXPORT) as url:
        post(f"{url}/api/projects/{project_id}/printer", {"profile": "bambu_x1c"})
        sliced = {}
        exporting = threading.Thread(
            target=lambda: sliced.update(json.loads(post(f"{url}/api/parts/{part_id}/slice", {})[2]))
        )
        exporting.start()
        time.sleep(1.5)  # the export is under way
        started = time.monotonic()
        get(f"{url}/api/projects/{project_id}")
        assert time.monotonic() - started < 2
        exporting.join()
        assert sliced["kind"] == "slice" and sliced["seconds"] == 3600


def test_a_download_in_flight_leaves_the_server_free(home):
    """Download is the other route that waits on the build worker, and a cold one
    imports the CAD kernel first. The file can take its time; the rest of the app
    cannot wait for it."""
    import threading

    project_id, part_id = a_slab()
    with serving(home, free_port(), command=SLOW_EXPORT) as url:
        downloaded = {}
        downloading = threading.Thread(
            target=lambda: downloaded.update(
                {"status": post(f"{url}/api/parts/{part_id}/export", {"format": "stl"})[0]}
            )
        )
        downloading.start()
        time.sleep(1.5)  # the export is under way
        started = time.monotonic()
        get(f"{url}/api/projects/{project_id}")
        assert time.monotonic() - started < 2
        downloading.join()
        assert downloaded["status"] == 200


NAPPER = """import time

from nurb import *


@part
def napper(width=10.0, nap=0.0):
    time.sleep(nap)
    return Box(width, width, width)
"""


def test_a_build_in_flight_leaves_the_server_free(home):
    """A build can take a minute, and the app reads the library the whole time: the
    rail, the part page, the chat. Two builds of the same values share one, so the
    second waits on the first, and neither may hold up a read while it waits."""
    import threading

    from nurb import db, engine_run

    conn = db.connect()
    project_id = db.create_project(conn, "naps")
    part_id = db.create_part(conn, project_id, "napper", NAPPER)
    engine_run.run_build(conn, part_id)
    conn.close()

    with serving(home, free_port()) as url:
        built = []

        def build():
            built.append(json.loads(post(f"{url}/api/parts/{part_id}/params", {"values": {"nap": 6.0}})[2]))

        building = [threading.Thread(target=build) for _ in range(2)]
        for thread in building:
            thread.start()
        time.sleep(1.5)  # both builds are under way
        for path in ("/api/projects", f"/api/projects/{project_id}"):
            started = time.monotonic()
            get(f"{url}{path}")
            assert time.monotonic() - started < 2, path
        for thread in building:
            thread.join()
        assert [answer["build"]["status"] for answer in built] == ["ok", "ok"]

        # The agent builds through a tool, under the same lock.
        call = {
            "jsonrpc": "2.0",
            "id": 1,
            "method": "tools/call",
            "params": {
                "name": "write_part_source",
                "arguments": {
                    "project_id": project_id,
                    "part_name": "napper",
                    "source": NAPPER.replace("nap=0.0", "nap=6.0"),
                },
            },
        }
        tool = threading.Thread(target=lambda: built.append(post_mcp(url, call, token=state_of(home)["token"])))
        tool.start()
        time.sleep(1.5)
        started = time.monotonic()
        get(f"{url}/api/projects")
        assert time.monotonic() - started < 2
        tool.join()
        status, answer = built[-1]
        assert status == 200 and not answer["result"].get("isError"), answer


# A serve with PrusaSlicer and nothing else, so a Prusa takes Prusa's route.
PRUSA_ONLY = [
    sys.executable,
    "-c",
    """
import pathlib, runpy, sys
from nurb import slicing
def run(model, target, exe, presets, settings=None, timeout=None, arrange=True):
    assert presets[0][0] == "Original Prusa MK4S 0.4 nozzle"
    return (1800, 9.0), pathlib.Path(target)
slicing.app = lambda search=None, printer=None, nozzle=None: None
slicing.prusaslicer = lambda: pathlib.Path("/prusa/PrusaSlicer")
slicing.prusa_presets = lambda exe, preset, *a: ((preset, {}), ("0.20mm SPEED @MK4S 0.4", {}), ("Generic PLA @MK4S", {}))
slicing.prusa_run = run
sys.argv = ["nurb.serve", *sys.argv[1:]]
runpy.run_module("nurb.serve", run_name="__main__")
""",
]


def test_a_prusa_slices_in_prusaslicer_and_anything_else_says_what_it_needs(home):
    """With PrusaSlicer alone, a Prusa gets its numbers and a Bambu gets a sentence
    naming the slicer that would give them, not a crash (#263)."""
    project_id, part_id = a_slab()
    with serving(home, free_port(), command=PRUSA_ONLY) as url:
        post(f"{url}/api/projects/{project_id}/printer", {"profile": "prusa_mk4s"})
        sliced = json.loads(post(f"{url}/api/parts/{part_id}/slice", {})[2])
        assert sliced["kind"] == "slice" and sliced["seconds"] == 1800
        assert sliced["settings"] == "prusa_mk4s 0.4 nozzle / 0.20mm SPEED @MK4S 0.4 / Generic PLA @MK4S / gyroid 10%, 3 walls"

        post(f"{url}/api/projects/{project_id}/printer", {"profile": "bambu_x1c"})
        other = json.loads(post(f"{url}/api/parts/{part_id}/slice", {})[2])
        assert other["kind"] == "profile" and "OrcaSlicer" in other["error"]


def test_a_refusal_about_a_broken_part_is_one_sentence(home):
    """A run's error is the user's traceback. The build card has room for it; a
    download that cannot happen gets the last line of it."""
    from nurb import db

    _, part_id = a_slab()
    conn = db.connect()
    db.add_revision(conn, part_id, SLAB.replace("return Box", "raise ValueError('boom')\n    return Box"))
    conn.close()

    with serving(home, free_port()) as url:
        for route, payload in (
            ("export", {"format": "glb"}),
            ("export", {"format": "stl"}),
        ):
            code, said = refused(f"{url}/api/parts/{part_id}/{route}", payload)
            assert code == 409
            # One line, the user's own words, and no path out of the scratch folder.
            assert "\n" not in said and said.endswith("boom"), (route, payload, said)


def test_the_transcript_names_a_parameter_the_way_the_slider_does(home):
    """The person reading it owns a printer; wall_thickness is a name from a signature."""
    from nurb import db

    project_id, part_id = a_switched()
    with serving(home, free_port()) as url:
        applied = json.loads(
            post(f"{url}/api/parts/{part_id}/apply", {"values": {"wall_thickness": 3.0}})[2]
        )
        assert applied["written"] == ["wall_thickness"]  # the page matches these to sliders

        detail = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        assert detail["messages"][-1]["content"] == (
            "Saved by hand: Wall thickness 2 to 3."
        )
        conn = db.connect()
        try:
            note = conn.execute(
                "SELECT note FROM part_revisions WHERE id = ?", (applied["revision_id"],)
            ).fetchone()["note"]
        finally:
            conn.close()
        assert note == "Applied wall thickness by hand"
        row = json.loads(get(f"{url}/api/parts/{part_id}/revisions")[2])["revisions"][0]
        assert row["change"] == row["group_change"] == "Wall thickness 2 to 3"


def simple_post(url, origin=None):
    """A POST the way a page on the web can send one: no preflight, so no CORS."""
    request = urllib.request.Request(
        url, data=b"{}", headers={"Content-Type": "text/plain"}, method="POST"
    )
    if origin:
        request.add_header("Origin", origin)
    with urllib.request.urlopen(request, timeout=30) as resp:
        return resp.status


def test_a_page_on_the_web_may_not_write_however_it_sends_it(home):
    with serving(home, free_port()) as url:
        with pytest.raises(urllib.error.HTTPError) as refused:
            simple_post(f"{url}/api/projects", "https://evil.example")
        assert refused.value.code == 403
        assert refused.value.read() == b"this page may not change the workbench"
        assert json.loads(get(f"{url}/api/projects")[2])["projects"] == []

        # Another local port is another origin: a dev server, a notebook, a home-lab page.
        port = url.rsplit(":", 1)[1]
        for other in ("http://localhost:3000", "http://127.0.0.1:8888"):
            with pytest.raises(urllib.error.HTTPError) as refused:
                simple_post(f"{url}/api/projects", other)
            assert refused.value.code == 403

        assert simple_post(f"{url}/api/projects", "tauri://localhost") == 200
        assert simple_post(f"{url}/api/projects", "http://localhost:1420") == 200
        assert simple_post(f"{url}/api/projects", url) == 200
        assert simple_post(f"{url}/api/projects", f"http://localhost:{port}") == 200
        assert simple_post(f"{url}/api/projects") == 200
        assert len(json.loads(get(f"{url}/api/projects")[2])["projects"]) == 5

        # Reads were never the concern; CORS already withholds those answers.
        request = urllib.request.Request(
            f"{url}/api/projects", headers={"Origin": "https://evil.example"}
        )
        with urllib.request.urlopen(request, timeout=30) as resp:
            assert resp.status == 200


def test_a_project_is_made_named_or_not(home):
    with serving(home, free_port()) as url:
        named = json.loads(post(f"{url}/api/projects", {"name": "Shelf"})[2])
        assert named["name"] == "Shelf"

        # A name that is not a name would otherwise land in the list as str(dict).
        with pytest.raises(urllib.error.HTTPError) as refused:
            post(f"{url}/api/projects", {"name": {"a": 1}})
        assert refused.value.code == 400
        assert json.loads(refused.value.read())["error"] == "name must be what to call the project"

        unnamed = json.loads(post(f"{url}/api/projects", {})[2])
        assert unnamed["name"] and unnamed["name"] != "Shelf"
        assert unnamed["id"] != named["id"]

        listed = json.loads(get(f"{url}/api/projects")[2])["projects"]
        assert {p["id"] for p in listed} == {named["id"], unnamed["id"]}


def test_a_folder_is_imported_and_a_folder_without_parts_is_refused(home, tmp_path):
    with serving(home, free_port()) as url:
        imported = json.loads(post(f"{url}/api/import", {"path": str(NOTCH)})[2])
        assert imported["name"] == "notch"
        assert imported["parts"] == 13

        listed = json.loads(get(f"{url}/api/projects")[2])["projects"]
        assert [(p["id"], p["parts"]) for p in listed] == [(imported["id"], 13)]

        empty = tmp_path / "nothing"
        empty.mkdir()
        with pytest.raises(urllib.error.HTTPError) as refused:
            post(f"{url}/api/import", {"path": str(empty)})
        assert refused.value.code == 400
        assert json.loads(refused.value.read())["error"] == f"no parts/ in {empty}"

        gone_path = tmp_path / "missing"
        with pytest.raises(urllib.error.HTTPError) as gone:
            post(f"{url}/api/import", {"path": str(gone_path)})
        assert gone.value.code == 400
        assert json.loads(gone.value.read())["error"] == f"no folder at {gone_path}"

        # A typed path carries a tilde, and the answer names the folder it expands to.
        with pytest.raises(urllib.error.HTTPError) as tilde:
            post(f"{url}/api/import", {"path": "~/no-such-nurb-folder"})
        assert tilde.value.code == 400
        assert json.loads(tilde.value.read())["error"] == (
            f"no folder at {pathlib.Path.home() / 'no-such-nurb-folder'}"
        )


def test_renaming_a_project_keeps_its_parts_where_they_are(home):
    """The name is a label, so a rename moves nothing: the parts and the folder stay."""
    with serving(home, free_port()) as url:
        imported = json.loads(post(f"{url}/api/import", {"path": str(NOTCH)})[2])

        renamed = json.loads(patch(f"{url}/api/projects/{imported['id']}", {"name": "  Notch shelf  "})[2])
        assert renamed["name"] == "Notch shelf"
        assert renamed["parts"] == imported["parts"]

        listed = json.loads(get(f"{url}/api/projects")[2])["projects"]
        assert [(p["id"], p["name"]) for p in listed] == [(imported["id"], "Notch shelf")]
        assert NOTCH.is_dir() and (NOTCH / "parts").is_dir()

        with pytest.raises(urllib.error.HTTPError) as blank:
            patch(f"{url}/api/projects/{imported['id']}", {"name": "   "})
        assert blank.value.code == 400
        assert json.loads(blank.value.read())["error"] == "name must be what to call the project"

        # A runaway name once filled a sidebar row with nothing but an ellipsis.
        for send in (
            lambda: patch(f"{url}/api/projects/{imported['id']}", {"name": "x" * 101}),
            lambda: post(f"{url}/api/projects", {"name": "x" * 101}),
        ):
            with pytest.raises(urllib.error.HTTPError) as long:
                send()
            assert long.value.code == 400
            assert json.loads(long.value.read())["error"] == "name can be at most 100 characters"
        assert len(json.loads(get(f"{url}/api/projects")[2])["projects"]) == 1

        with pytest.raises(urllib.error.HTTPError) as gone:
            patch(f"{url}/api/projects/nosuchproject", {"name": "Shelf"})
        assert gone.value.code == 404
        assert json.loads(gone.value.read())["error"] == "no project"


def test_deleting_a_project_takes_its_parts_with_it(home):
    from nurb import db

    project_id, part_id = a_slab()
    with serving(home, free_port()) as url:
        request = urllib.request.Request(f"{url}/api/projects/{project_id}", method="DELETE")
        with urllib.request.urlopen(request, timeout=30) as resp:
            assert resp.status == 200

        assert json.loads(get(f"{url}/api/projects")[2])["projects"] == []
        with pytest.raises(urllib.error.HTTPError) as again:
            urllib.request.urlopen(
                urllib.request.Request(f"{url}/api/projects/{project_id}", method="DELETE"),
                timeout=30,
            )
        assert again.value.code == 404
        assert json.loads(again.value.read())["error"] == "no project"

    conn = db.connect()
    try:
        assert conn.execute("SELECT COUNT(*) FROM parts WHERE id = ?", (part_id,)).fetchone()[0] == 0
        assert conn.execute("SELECT COUNT(*) FROM build_runs").fetchone()[0] == 0
    finally:
        conn.close()


def test_the_chat_column_can_write_both_sides_of_a_turn(home):
    """A driver stores what the user asked and what it answered, in order."""
    from nurb import db

    conn = db.connect()
    project_id = db.create_project(conn, "turns")
    conn.close()

    with serving(home, free_port()) as url:
        route = f"{url}/api/projects/{project_id}/messages"
        status, _, body = post(route, {"role": "user", "content": "make it taller"})
        assert status == 201
        said = json.loads(body)
        assert said["role"] == "user"
        assert said["content"] == "make it taller"

        assert post(route, {"role": "assistant", "content": "raised the shelf"})[0] == 201

        detail = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        assert [(m["role"], m["content"]) for m in detail["messages"]] == [
            ("user", "make it taller"),
            ("assistant", "raised the shelf"),
        ]
        # A plain turn draws no card: the column keys the bubble off the role.
        assert [m["payload"] for m in detail["messages"]] == [None, None]

        with pytest.raises(urllib.error.HTTPError) as bad_role:
            post(route, {"role": "system", "content": "hello"})
        assert bad_role.value.code == 400

        with pytest.raises(urllib.error.HTTPError) as empty:
            post(route, {"role": "user", "content": "  "})
        assert empty.value.code == 400

        with pytest.raises(urllib.error.HTTPError) as unknown:
            post(f"{url}/api/projects/nope/messages", {"role": "user", "content": "hi"})
        assert unknown.value.code == 404


def test_a_message_sent_twice_is_said_once(home):
    """The app and a phone both resend after a lost answer, under the id they made."""
    from nurb import db

    conn = db.connect()
    project_id = db.create_project(conn, "turns")
    other = db.create_project(conn, "other")
    conn.close()
    with serving(home, free_port()) as url:
        route = f"{url}/api/projects/{project_id}/messages"
        sent = {"id": "a" * 32, "role": "user", "content": "a door wedge", "agent": "codex"}
        first = json.loads(post(route, sent)[2])
        assert (first["id"], first["agent"], first["drafted"]) == ("a" * 32, "codex", True)
        again = json.loads(post(route, sent)[2])
        assert (again["id"], again["drafted"], again["repeated"]) == ("a" * 32, False, True)
        detail = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        assert [m["content"] for m in detail["messages"]] == ["a door wedge"]
        assert len(detail["parts"]) == 1
        with pytest.raises(urllib.error.HTTPError) as elsewhere:
            post(f"{url}/api/projects/{other}/messages", sent)
        assert elsewhere.value.code == 409


def test_a_reply_says_which_model_wrote_it_and_a_line_of_nurbs_own_says_that(home):
    from nurb import db

    conn = db.connect()
    project_id = db.create_project(conn, "turns")
    db.add_message(conn, project_id, "assistant", "Checked 2 parts.", {"scoped": True})
    db.add_message(conn, project_id, "assistant", "Raise the gables", {"scoped": True, "tool": "edit_part_source"})
    conn.close()
    with serving(home, free_port()) as url:
        post(f"{url}/api/projects/{project_id}/messages",
             {"role": "assistant", "content": "It's ready.", "agent": "codex", "model": "6.3 Astra"})
        own, note, reply = json.loads(get(f"{url}/api/projects/{project_id}")[2])["messages"]
        assert own["by_app"] and "model" not in own
        assert "by_app" not in note and note["payload"]["tool"] == "edit_part_source"
        assert (reply["agent"], reply["model"], "by_app" in reply) == ("codex", "6.3 Astra", False)


def test_a_reply_stays_with_its_question_when_the_part_grows_into_a_project(home):
    from nurb import db

    conn = db.connect()
    project_id = db.create_project(conn, "birdhouse")
    with serving(home, free_port()) as url:
        route = f"{url}/api/projects/{project_id}/messages"

        def say(role, content):
            return json.loads(post(route, {"role": role, "content": content, "agent": "codex", "chat_id": None})[2])

        say("user", "a birdhouse")
        db.create_part(conn, project_id, "roof", "x = 1")
        asked = db.asked(conn, project_id)
        assert db.get_project(conn, project_id)["folder"] and asked["part"]
        assert say("assistant", "It's ready.")["part"] == asked["part"]
        # The Overview's own conversation is still the Overview's.
        assert say("user", "make them all thicker")["project_chat"]
        assert say("assistant", "Done.")["project_chat"]
    conn.close()


def test_a_project_asked_for_twice_is_made_once(home):
    """A phone names the part it starts, and resends when the answer was lost."""
    with serving(home, free_port()) as url:
        made = json.loads(post(f"{url}/api/projects", {"id": "b" * 32, "folder": False})[2])
        assert made["id"] == "b" * 32
        assert json.loads(post(f"{url}/api/projects", {"id": "b" * 32, "folder": False})[2]) == made
        assert len(json.loads(get(f"{url}/api/projects")[2])["projects"]) == 1
        with pytest.raises(urllib.error.HTTPError) as odd:
            post(f"{url}/api/projects", {"id": "../up"})
        assert odd.value.code == 400


def test_an_agents_own_conversation_comes_over_once(home):
    from nurb import db

    conn = db.connect()
    project_id = db.create_project(conn, "old chat")
    conn.close()
    with serving(home, free_port()) as url:
        route = f"{url}/api/projects/{project_id}/messages/import"
        chat = {
            "session": "s1",
            "agent": "codex",
            "messages": [{"role": "user", "content": "a hook"}, {"role": "assistant", "content": "made it"}],
        }
        assert json.loads(post(route, chat)[2]) == {"added": 2}
        assert json.loads(post(route, chat)[2]) == {"added": 0}
        detail = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        assert [(m["role"], m["content"], m["agent"]) for m in detail["messages"]] == [
            ("user", "a hook", "codex"),
            ("assistant", "made it", "codex"),
        ]
        # Nothing lands from a conversation that is half wrong.
        bad = {"session": "s2", "agent": "codex", "messages": [{"role": "user", "content": "hi"}, {"role": "system", "content": "x"}]}
        with pytest.raises(urllib.error.HTTPError) as refused:
            post(route, bad)
        assert refused.value.code == 400
        assert len(json.loads(get(f"{url}/api/projects/{project_id}")[2])["messages"]) == 2


def test_the_first_prompt_puts_a_new_part_in_the_library(home):
    from nurb import db

    conn = db.connect()
    loose = db.create_project(conn, "Feisty Chamfer")
    conn.close()
    with serving(home, free_port()) as url:
        route = f"{url}/api/projects/{loose}/messages"
        said = json.loads(post(route, {"role": "user", "content": "I want to create a door stopper for the back door, wedge shaped"})[2])
        # A part's own container keeps its one conversation unnamed.
        assert said["part"] is None
        assert said["drafted"] is True
        post(route, {"role": "assistant", "content": "on it"})
        post(route, {"role": "user", "content": "make it 30 tall"})

        parts = [p for p in json.loads(get(f"{url}/api/parts")[2])["parts"] if p["project_id"] == loose]
        assert [(p["title"], p["source"], p["build"]) for p in parts] == [
            ("I want to create a door stopper for…", None, None)
        ]
        assert db.DRAFT_NAMES.match(parts[0]["name"])
        (card,) = json.loads(get(f"{url}/api/parts?view=cards")[2])["parts"]
        assert card["source"] is None and card["build"] is None
        detail = json.loads(get(f"{url}/api/projects/{loose}?part={parts[0]['name']}")[2])
        assert detail["parts"][0]["revision"] is None


def test_a_new_part_in_a_folder_is_asked_for_and_files_its_turns(home):
    from nurb import db

    conn = db.connect()
    shelves = db.create_project(conn, "shelves", folder=True)
    db.create_part(conn, shelves, "new_part", SLAB.replace("slab", "new_part"))
    conn.close()
    with serving(home, free_port()) as url:
        route = f"{url}/api/projects/{shelves}/messages"
        # The folder's own conversation starts no part.
        assert json.loads(post(route, {"role": "user", "content": "about the whole set"})[2])["part"] is None
        said = json.loads(post(route, {"role": "user", "content": "a bin, 40 wide", "new_part": True})[2])
        bin_ = said["part"]
        assert db.DRAFT_NAMES.match(bin_)
        assert said["drafted"] is True
        parts = {p["name"]: p for p in json.loads(get(f"{url}/api/projects/{shelves}")[2])["parts"]}
        assert parts[bin_]["title"] == "a bin, 40 wide"
        assert parts[bin_]["source"] is None
        # A quick model's short name replaces the prompt's opening words, but only on a draft.
        titled = f"{url}/api/projects/{shelves}/draft/title"
        assert json.loads(post(titled, {"part": bin_, "title": "Storage Bin"})[2]) == {"named": True}
        assert json.loads(post(titled, {"part": "new_part", "title": "Not A Draft"})[2]) == {"named": False}
        parts = {p["name"]: p for p in json.loads(get(f"{url}/api/projects/{shelves}")[2])["parts"]}
        assert parts[bin_]["title"] == "Storage Bin"
        assert parts["new_part"]["title"] is None


def test_a_reply_stays_with_its_question_when_a_second_part_makes_a_project(home):
    """The agent's turn began on a part on its own, so nothing it says after that has a chat id."""
    from nurb import db

    conn = db.connect()
    project = db.create_project(conn, "New part")
    db.create_part(conn, project, "slab", SLAB)
    with serving(home, free_port()) as url:
        route = f"{url}/api/projects/{project}/messages"
        post(route, {"role": "user", "content": "a clicker", "chat_id": None})
        db.create_part(conn, project, "star", SLAB.replace("slab", "star"))
        assert json.loads(post(route, {"role": "assistant", "content": "Made both.", "chat_id": None})[2])["part"] == "slab"
        # A question to the whole project is answered there.
        post(route, {"role": "user", "content": "same color", "chat_id": None})
        said = json.loads(post(route, {"role": "assistant", "content": "Done.", "chat_id": None})[2])
        assert said["project_chat"] and said["part"] is None
    conn.close()


def test_a_photo_from_the_chat_is_what_find_photos_sees(home):
    import base64
    import io

    from PIL import Image

    from nurb import db, mcp_server

    conn = db.connect()
    project_id = db.create_project(conn, "turns")
    conn.close()

    def jpeg(color):
        buf = io.BytesIO()
        Image.new("RGB", (64, 64), color).save(buf, "JPEG")
        return base64.b64encode(buf.getvalue()).decode()

    with serving(home, free_port()) as url:
        route = f"{url}/api/projects/{project_id}/attachments"
        sheet = "scan-views-" + "a" * 32 + ".jpg"
        picture = jpeg("blue")
        assert post(route, {"name": sheet, "mime": "image/jpeg", "data": picture})[0] == 201
        with urllib.request.urlopen(f"{url}/api/projects/{project_id}/scan-views/{sheet}") as opened:
            assert opened.read() == base64.b64decode(picture)
            assert opened.headers["Cache-Control"] == "no-store"
        for name in ("first.jpg", "second.jpg", "third.jpg", "fourth.jpg"):
            sent = {"name": name, "mime": "image/jpeg", "data": jpeg("red")}
            assert post(route, sent)[0] == 201

        for project, name in ((project_id, "first.jpg"), ("other", sheet)):
            with pytest.raises(urllib.error.HTTPError) as missing:
                urllib.request.urlopen(f"{url}/api/projects/{project}/scan-views/{name}")
            assert missing.value.code == 404

        for bad in (
            {"name": "../escape.jpg", "mime": "image/jpeg", "data": jpeg("red")},
            {"name": "notes.txt", "mime": "text/plain", "data": jpeg("red")},
            {"name": "x.jpg", "mime": "image/jpeg", "data": "not base64!"},
        ):
            with pytest.raises(urllib.error.HTTPError) as refused:
                post(route, bad)
            assert refused.value.code == 400

    conn = db.connect()
    result = mcp_server.dispatch(conn, "find_photos", {"project_id": project_id, "query": "bracket"}, "http://x")
    conn.close()
    # The newest come back when no name matches: that is what was just attached.
    assert [photo["name"] for photo in json.loads(result.content[0].text)["photos"]] == [
        "fourth.jpg",
        "third.jpg",
        "second.jpg",
    ]


def test_an_attached_mesh_comes_back_as_a_picture_and_its_size(home, tmp_path):
    """The app's way to show an agent a 3MF or STL, since Claude cannot open one."""
    import base64

    from build123d import Box, Mesher

    target = tmp_path / "bracket.3mf"
    mesher = Mesher()
    mesher.add_shape(Box(20, 30, 40))
    mesher.write(str(target))

    with serving(home, free_port()) as url:
        status, _, body = post(f"{url}/api/mesh", {"path": str(target)})
        assert status == 200
        seen = json.loads(body)
        assert '"bracket.3mf": 20 x 30 x 40 mm' in seen["text"]
        assert base64.b64decode(seen["png"]).startswith(b"\x89PNG")

        broken = tmp_path / "broken.3mf"
        broken.write_text("not a zip")
        for sent in ({"path": str(broken)}, {"path": str(tmp_path / "gone.stl")}, {}):
            with pytest.raises(urllib.error.HTTPError) as refused:
                post(f"{url}/api/mesh", sent)
            assert refused.value.code == 400


def test_an_attached_mesh_can_come_as_bytes_from_another_computer(home, tmp_path):
    """A computer using this one's engine has the file, so it sends what is in it."""
    import base64

    import trimesh

    from nurb import db

    conn = db.connect()
    project_id = db.create_project(conn, "graft")
    conn.close()
    target = tmp_path / "clip.stl"
    trimesh.creation.box([10, 20, 30]).export(target, file_type="stl")
    data = base64.b64encode(target.read_bytes()).decode()

    with serving(home, free_port()) as url:
        seen = json.loads(post(f"{url}/api/mesh", {"filename": "clip.stl", "data": data, "project": project_id})[2])
        assert '"clip.stl": 10 x 20 x 30 mm' in seen["text"]
        assert seen["kept"] == "meshes/clip.stl"
        for sent in ({"filename": "../clip.stl", "data": data}, {"filename": ".", "data": data}, {"filename": "clip.stl", "data": "%%"}):
            with pytest.raises(urllib.error.HTTPError) as refused:
                post(f"{url}/api/mesh", sent)
            assert refused.value.code == 400


def test_an_attached_mesh_is_kept_with_its_project_once(home, tmp_path):
    """Kept under meshes/, so a part can open it with load_mesh now and in later chats."""
    import trimesh

    from nurb import db

    conn = db.connect()
    project_id = db.create_project(conn, "graft")
    conn.close()
    first = tmp_path / "Holster v2.STL"
    trimesh.creation.box([10, 20, 30]).export(first, file_type="stl")
    second = tmp_path / "other" / "Holster v2.STL"
    second.parent.mkdir()
    trimesh.creation.box([5, 5, 5]).export(second, file_type="stl")

    with serving(home, free_port()) as url:
        seen = json.loads(post(f"{url}/api/mesh", {"path": str(first), "project": project_id})[2])
        assert seen["kept"] == "meshes/Holster-v2.stl"
        assert 'load_mesh("meshes/Holster-v2.stl")' in seen["text"]
        # The same file again is the same kept copy; a different one never replaces it.
        again = json.loads(post(f"{url}/api/mesh", {"path": str(first), "project": project_id})[2])
        assert again["kept"] == "meshes/Holster-v2.stl"
        other = json.loads(post(f"{url}/api/mesh", {"path": str(second), "project": project_id})[2])
        assert other["kept"] == "meshes/Holster-v2-2.stl"
        # One letter's case apart is one file on the disk a build writes to, so it is taken.
        lower = tmp_path / "lower" / "holster v2.stl"
        lower.parent.mkdir()
        trimesh.creation.box([7, 7, 7]).export(lower, file_type="stl")
        cased = json.loads(post(f"{url}/api/mesh", {"path": str(lower), "project": project_id})[2])
        assert cased["kept"] == "meshes/holster-v2-3.stl"
        # Keeping is on top of describing, so a project the store lacks still gets the words.
        stray = json.loads(post(f"{url}/api/mesh", {"path": str(first), "project": "nope"})[2])
        assert stray["kept"] is None and "not stored" in stray["text"]

    conn = db.connect()
    assert db.mesh_paths(conn, project_id) == [
        "meshes/Holster-v2-2.stl",
        "meshes/Holster-v2.stl",
        "meshes/holster-v2-3.stl",
    ]
    conn.close()


def test_a_turn_remembers_the_files_sent_with_it(home):
    from nurb import db

    conn = db.connect()
    project_id = db.create_project(conn, "turns")
    conn.close()

    with serving(home, free_port()) as url:
        route = f"{url}/api/projects/{project_id}/messages"
        # A photo alone is a legitimate message, so no words is fine with a file.
        assert post(route, {"role": "user", "content": "", "files": ["hook.jpg"]})[0] == 201
        assert post(route, {"role": "user", "content": "taller"})[0] == 201

        detail = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        assert [(m["content"], m["files"]) for m in detail["messages"]] == [
            ("", ["hook.jpg"]),
            ("taller", []),
        ]

        with pytest.raises(urllib.error.HTTPError) as not_names:
            post(route, {"role": "user", "content": "hi", "files": "hook.jpg"})
        assert not_names.value.code == 400

        # A photo keeps its small picture, in the order of the files; anything else gets null.
        thumb = "data:image/jpeg;base64,AAAA"
        sent = {"role": "user", "content": "", "files": ["hook.jpg", "notes.pdf"], "thumbnails": [thumb, None]}
        assert post(route, sent)[0] == 201
        detail = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        assert detail["messages"][-1]["thumbnails"] == [thumb, None]
        assert detail["messages"][0]["thumbnails"] == []

        for bad in ([thumb], ["https://example.com/a.jpg", None], [thumb, 7]):
            with pytest.raises(urllib.error.HTTPError) as refused:
                post(route, {**sent, "thumbnails": bad})
            assert refused.value.code == 400


def test_a_part_file_from_a_folder_is_captured_as_a_revision(home):
    from nurb import db

    project_id, part_id = a_slab()
    changed = SLAB.replace("width=100.0", "width=140.0")
    with serving(home, free_port()) as url:
        before = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        first = next(p for p in before["parts"] if p["name"] == "slab")

        written = json.loads(
            post(
                f"{url}/api/projects/{project_id}/parts/slab/source",
                {"source": changed, "note": "from the folder"},
            )[2]
        )
        assert written["changed"] is True
        assert written["status"] == "ok"

        conn = db.connect()
        try:
            rows = conn.execute(
                "SELECT * FROM part_revisions WHERE part_id = ? ORDER BY created_at", (part_id,)
            ).fetchall()
            assert len(rows) == 2
            assert rows[-1]["parent_id"] == first["revision_id"]
            assert rows[-1]["source"] == changed
            assert rows[-1]["note"] == "from the folder"
            run = conn.execute(
                "SELECT * FROM build_runs WHERE revision_id = ?", (rows[-1]["id"],)
            ).fetchone()
            assert run["status"] == "ok"
        finally:
            conn.close()

        # The same source again is a no-op, not a revision.
        same = json.loads(
            post(f"{url}/api/projects/{project_id}/parts/slab/source", {"source": changed})[2]
        )
        assert same["changed"] is False
        conn = db.connect()
        try:
            assert conn.execute(
                "SELECT COUNT(*) FROM part_revisions WHERE part_id = ?", (part_id,)
            ).fetchone()[0] == 2
        finally:
            conn.close()


def test_a_saved_port_outside_the_range_is_forgotten(tmp_path):
    from nurb import serve

    # A hand-edited or truncated connect.json must fall back to the port walk, not
    # reach socket.bind, which raises OverflowError for a port above 65535.
    (tmp_path / serve.CONNECT).write_text('{"token": "t", "port": 99999}')
    saved = serve.read_connect(tmp_path)
    assert saved["port"] is None
    assert saved["token"] == "t"
    (tmp_path / serve.CONNECT).write_text('{"token": "t", "port": true}')
    assert serve.read_connect(tmp_path)["port"] is None


def a_container_and_two_folders():
    """One invisible container holding one part, and two folders that hold their own."""
    from nurb import db

    conn = db.connect()
    container = db.create_project(conn, "drab flange 1")
    part_id = db.create_part(conn, container, "hook", SLAB.replace("slab", "hook"))
    shelves = db.create_project(conn, "shelves", folder=True)
    shelf_id = db.create_part(conn, shelves, "shelf", SLAB.replace("slab", "shelf"))
    spares = db.create_project(conn, "spares", folder=True)
    db.create_part(conn, spares, "shelf", SLAB.replace("slab", "shelf"))
    conn.close()
    return container, part_id, shelves, shelf_id, spares


def test_the_part_is_the_unit(home):
    from nurb import db

    container, part_id, shelves, shelf_id, spares = a_container_and_two_folders()
    conn = db.connect()
    alone = db.create_project(conn, "alone")
    alone_part = db.create_part(conn, alone, "peg", SLAB.replace("slab", "peg"))
    conn.close()
    with serving(home, free_port()) as url:
        listed = {row["id"]: row for row in json.loads(get(f"{url}/api/projects")[2])["projects"]}
        assert listed[container]["folder"] is False
        assert listed[shelves]["folder"] is True
        assert json.loads(get(f"{url}/api/projects/{container}")[2])["folder"] is False

        # A new project is a container unless it says otherwise.
        made = json.loads(post(f"{url}/api/projects", {"name": "one part"})[2])
        assert made["folder"] is False
        asked = json.loads(post(f"{url}/api/projects", {"name": "a folder", "folder": True})[2])
        assert asked["folder"] is True

        # A turn of the chat says which part it was about, and can be read back alone.
        about = json.loads(
            post(f"{url}/api/projects/{container}/messages", {"role": "user", "content": "taller", "part": "hook"})[2]
        )
        assert about["part"] == "hook"
        loose = json.loads(
            post(f"{url}/api/projects/{container}/messages", {"role": "user", "content": "hello"})[2]
        )
        assert loose["part"] is None
        whole = json.loads(get(f"{url}/api/projects/{container}")[2])["messages"]
        assert [m["content"] for m in whole] == ["taller", "hello"]
        only = json.loads(get(f"{url}/api/projects/{container}?part=hook")[2])["messages"]
        assert [m["content"] for m in only] == ["taller"]

        with pytest.raises(urllib.error.HTTPError) as unknown:
            post(f"{url}/api/projects/{container}/messages", {"role": "user", "content": "x", "part": "nope"})
        assert unknown.value.code == 400
        assert json.loads(unknown.value.read())["error"] == "no part called nope in this project"

        # Every part in the store, which is what the library's one grid draws.
        library = json.loads(get(f"{url}/api/parts")[2])["parts"]
        assert {(p["name"], p["project_id"], p["project_name"], p["folder"]) for p in library} == {
            ("hook", container, "drab flange 1", False),
            ("shelf", shelves, "shelves", True),
            ("shelf", spares, "spares", True),
            ("peg", alone, "alone", False),
        }
        hook = next(p for p in library if p["id"] == part_id)
        assert hook["revision"] == 1 and hook["build"] is None
        assert hook["source"].startswith("from nurb import *")

        # The container becomes a folder the moment it is worth naming.
        promoted = json.loads(post(f"{url}/api/projects/{container}/folder", {"name": "Hooks"})[2])
        assert (promoted["id"], promoted["name"], promoted["folder"]) == (container, "Hooks", True)

        moved = json.loads(post(f"{url}/api/parts/{part_id}/project", {"project_id": shelves})[2])
        assert moved == {"id": part_id, "project_id": shelves}
        after = json.loads(get(f"{url}/api/projects/{shelves}")[2])
        assert sorted(p["name"] for p in after["parts"]) == ["hook", "shelf"]
        assert [m["content"] for m in after["messages"]] == ["taller", "hello"]

        with pytest.raises(urllib.error.HTTPError) as taken:
            post(f"{url}/api/parts/{shelf_id}/project", {"project_id": spares})
        assert taken.value.code == 409
        assert "already has a part called shelf" in json.loads(taken.value.read())["error"]

        with pytest.raises(urllib.error.HTTPError) as nopart:
            post(f"{url}/api/parts/nosuchpart/project", {"project_id": spares})
        assert nopart.value.code == 404
        with pytest.raises(urllib.error.HTTPError) as noproject:
            post(f"{url}/api/parts/{shelf_id}/project", {"project_id": "nosuchproject"})
        assert noproject.value.code == 404

        # Deleting a part in a folder leaves the folder; the folder is the user's.
        gone = json.loads(delete(f"{url}/api/parts/{shelf_id}")[2])
        assert gone == {"deleted": shelf_id, "project_id": shelves, "project_deleted": False}
        assert [p["name"] for p in json.loads(get(f"{url}/api/projects/{shelves}")[2])["parts"]] == ["hook"]

        # A part alone in its container takes the invisible container with it.
        gone = json.loads(delete(f"{url}/api/parts/{alone_part}")[2])
        assert gone == {"deleted": alone_part, "project_id": alone, "project_deleted": True}
        assert alone not in {row["id"] for row in json.loads(get(f"{url}/api/projects")[2])["projects"]}

        with pytest.raises(urllib.error.HTTPError) as nopart:
            delete(f"{url}/api/parts/{alone_part}")
        assert nopart.value.code == 404


def test_photo_scan_previews_then_adds_only_new_hardware(home):
    with serving(home, free_port()) as url:
        path = f"{url}/api/hardware"
        insert = {"kind": "insert", "size": "M3", "length": 4, "od": 5}
        screw = {"kind": "screw", "size": "m4", "length": 8}
        rows = [
            insert, screw, None, {"kind": "nut", "size": "unknown"},
            {"status": "unsupported", "label": "Breadboard"},
            {**screw, "head": "flat", "status": "clarify", "reason": "Which length?"},
            {**screw, "kind": "Screw"},
            {**screw, "head": "flat", "length": True},
            {**screw, "head": "flat", "length": 0.001},
            {**screw, "head": "flat", "name": "fake"},
            {"kind": "bearing", "size": "608zz"},
            {"kind": "bearing", "size": "608"},
        ]
        scan = json.loads(post(f"{path}/import", {"items": rows})[2])
        assert scan["skipped"] == 8 and scan["duplicates"] == 1
        assert [q["label"] for q in scan["unsupported"]] == ["Breadboard"]
        assert len(scan["clarify"]) == 7
        assert any(q["reason"] == "Which length?" for q in scan["clarify"])
        first, second, bearing = scan["additions"]
        assert bearing["size"] == "608"
        assert second["name"] == "M4 × 8 mm flat-head screw"
        assert json.loads(get(path)[2])["hardware"] == []
        # Another save while the review was open must win, including its measured hole.
        post(path, {**insert, "hole": 4.3})
        result = json.loads(post(f"{path}/import", {"items": [first, second], "save": True})[2])
        assert result["additions"] == [second] and result["duplicates"] == 1
        saved, added = json.loads(get(path)[2])["hardware"]
        assert saved["hole"] == 4.3 and added == second


def test_chat_and_settings_share_imperial_washers(home):
    project_id, _ = a_slab()
    with serving(home, free_port()) as url:
        item = {"kind": "washer", "style": "lock", "size": "1/4"}
        failed, text = call_mcp(url, home, "save_hardware", {"project_id": project_id, **item})
        assert not failed, text
        path = f"{url}/api/hardware"
        (saved,) = json.loads(get(path)[2])["hardware"]
        assert saved["name"] == "1/4 lock washer"
        assert json.loads(post(path + "/import", {"items": [item], "save": True})[2])["duplicates"] == 1
        assert json.loads(delete(f"{path}/{urllib.parse.quote(saved['name'], safe='')}")[2])["hardware"] == []


def test_the_workshop_holds_the_hardware(home):
    """Hardware is saved once for the computer, named from its numbers, and every
    project's payload carries it so a part's list can mark what is missing."""
    project_id, _ = a_slab()
    with serving(home, free_port()) as url:
        assert json.loads(get(f"{url}/api/hardware")[2]) == {"hardware": []}
        (saved,) = json.loads(post(f"{url}/api/hardware", {"kind": "insert", "size": "m3", "length": 4, "od": 5})[2])["hardware"]
        assert saved["name"] == "M3 × 4 mm heat-set insert" and saved["hole"] == 4.6
        with pytest.raises(urllib.error.HTTPError) as wrong:
            post(f"{url}/api/hardware", {"kind": "bolt", "size": "M3"})
        assert wrong.value.code == 400
        assert [h["name"] for h in json.loads(get(f"{url}/api/projects/{project_id}")[2])["hardware"]] == [saved["name"]]
        gone = json.loads(delete(f"{url}/api/hardware/{urllib.parse.quote(saved['name'])}")[2])
        assert gone == {"hardware": []}
        with pytest.raises(urllib.error.HTTPError) as again:
            delete(f"{url}/api/hardware/{urllib.parse.quote(saved['name'])}")
        assert again.value.code == 404


def test_a_font_parameter_reaches_the_page_as_a_font_choice(home, tmp_path):
    """The panel draws a Font parameter as a font picker, so the part's params have to
    carry the flag that says it is one, not only its 43 names."""
    from nurb import starters

    tags = tmp_path / "tags"
    (tags / "parts").mkdir(parents=True)
    (tags / "parts" / "name_tag.py").write_text(starters.source("name_tag"), encoding="utf-8")
    with serving(home, free_port()) as url:
        project_id = json.loads(post(f"{url}/api/import", {"path": str(tags)})[2])["id"]
        # Linux and Windows have no sandbox, so an imported folder waits to be approved.
        post(f"{url}/api/projects/{project_id}/approve", {})
        def name_tag():
            parts = json.loads(get(f"{url}/api/projects/{project_id}")[2])["parts"]
            return next(p for p in parts if p["name"] == "name_tag")

        post(f"{url}/api/parts/{name_tag()['id']}/params", {"values": {}})
        part = name_tag()
        params = {p["name"]: p for p in part["params"]}
        assert params["font"]["kind"] == "choice" and params["font"].get("font") is True
        assert "font" not in params["style"]


def test_the_workshop_holds_the_printers_and_names_the_default(home):
    """A printer is a fact about the workshop, so it is added once and every project
    with no printer.toml of its own prints on it."""
    project_id, _ = a_slab()
    with serving(home, free_port()) as url:
        empty = json.loads(get(f"{url}/api/printers")[2])
        assert empty["printers"] == []
        # Every shipped profile, counted from the list itself so adding a printer does
        # not also mean editing this number.
        from nurb.checks import profiles

        assert [p["name"] for p in empty["catalogue"]] == list(profiles())
        first = empty["catalogue"][0]
        assert first["name"] == "bambu_x1c"
        assert first["label"] == "Bambu Lab X1 Carbon"
        assert first["brand"] == "Bambu Lab"
        assert len(first["bed"]) == 3
        # Brands come out grouped, because that is the order the file lists them in.
        brands = [entry["brand"] for entry in empty["catalogue"]]
        assert brands == sorted(brands, key=brands.index)

        added = json.loads(post(f"{url}/api/printers", {"profile": "bambu_p1s"})[2])
        assert [p["profile"] for p in added["printers"]] == ["bambu_p1s"]
        assert added["printers"][0]["default"] is True
        assert added["printers"][0]["label"] == "Bambu Lab P1S"

        two = json.loads(post(f"{url}/api/printers", {"profile": "prusa_mk4s"})[2])
        assert [p["profile"] for p in two["printers"]] == ["bambu_p1s", "prusa_mk4s"]
        assert [p["default"] for p in two["printers"]] == [True, False]

        # The project never named a machine, so it prints on the workshop's.
        detail = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        assert detail["printer"]["name"] == "bambu_p1s"
        assert detail["printers"] == ["bambu_p1s", "prusa_mk4s"]

        # Which slicer a file opens in follows the printer the page asks about.
        asked = json.loads(get(f"{url}/api/printers?printer=prusa_mk4s")[2])
        assert "opener" in asked and isinstance(asked["slicers"], list)

        moved = json.loads(post(f"{url}/api/printers/default", {"profile": "prusa_mk4s"})[2])
        assert [p["profile"] for p in moved["printers"]] == ["prusa_mk4s", "bambu_p1s"]
        assert moved["printers"][0]["default"] is True

        gone = json.loads(delete(f"{url}/api/printers/prusa_mk4s")[2])
        assert [p["profile"] for p in gone["printers"]] == ["bambu_p1s"]
        assert gone["printers"][0]["default"] is True

        # A project may still disagree, and may go back to the workshop's answer.
        named = json.loads(
            post(f"{url}/api/projects/{project_id}/printer", {"profile": "prusa_xl"})[2]
        )
        assert named["printer"]["name"] == "prusa_xl"
        # The spool and the nozzle are the project's, so they outlive a change of machine.
        made = json.loads(
            post(f"{url}/api/projects/{project_id}/printer", {"material": "ASA", "nozzle": "0.6"})[2]
        )
        assert (made["printer"]["name"], made["printer"]["material"], made["printer"]["nozzle"]) == ("prusa_xl", "asa", "0.6")
        cleared = json.loads(
            post(f"{url}/api/projects/{project_id}/printer", {"profile": None})[2]
        )
        assert cleared["printer"]["name"] == "bambu_p1s"
        assert (cleared["printer"]["material"], cleared["printer"]["nozzle"]) == ("asa", "0.6")
        with pytest.raises(urllib.error.HTTPError) as unknown:
            post(f"{url}/api/projects/{project_id}/printer", {"nozzle": "0.7"})
        assert unknown.value.code == 400 and "0.6" in json.loads(unknown.value.read())["error"]

        # Taking a machine off the bench takes it off every project that named it.
        post(f"{url}/api/printers", {"profile": "prusa_xl"})
        post(f"{url}/api/projects/{project_id}/printer", {"profile": "prusa_xl"})
        delete(f"{url}/api/printers/prusa_xl")
        detail = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        assert detail["printer"]["name"] == "bambu_p1s"
        assert detail["printers"] == ["bambu_p1s"]

        with pytest.raises(urllib.error.HTTPError) as unknown:
            post(f"{url}/api/printers", {"profile": "nosuchprinter"})
        assert unknown.value.code == 400
        assert "bambu_p1s" in json.loads(unknown.value.read())["error"]

        with pytest.raises(urllib.error.HTTPError) as absent:
            delete(f"{url}/api/printers/prusa_mk4s")
        assert absent.value.code == 404

        with pytest.raises(urllib.error.HTTPError) as unowned:
            post(f"{url}/api/printers/default", {"profile": "prusa_mk4s"})
        assert unowned.value.code == 400
        assert "Add it first" in json.loads(unowned.value.read())["error"]


def test_custom_printers_bed_overrides_and_custom_slicers_over_http(home, tmp_path):
    """Issue #658: full CRUD for custom printers, customized built-in beds and custom slicers."""
    with serving(home, free_port()) as url:
        # Create a custom printer via HTTP
        created = json.loads(
            post(f"{url}/api/printers/custom", {"label": "Bench CoreXY", "bed": [270, 270, 270]})[2]
        )
        key = created["profile"]
        assert key == "custom_bench_corexy"
        assert created["printers"][0]["profile"] == key
        assert created["printers"][0]["custom"] is True
        assert created["printers"][0]["bed"] == [270.0, 270.0, 270.0]

        # Edit the custom printer's bed and label via PATCH
        req = urllib.request.Request(
            f"{url}/api/printers/{key}",
            data=json.dumps({"label": "Bench CoreXY XL", "bed": [280, 280, 300]}).encode(),
            headers={"Content-Type": "application/json", "Origin": url},
            method="PATCH",
        )
        with urllib.request.urlopen(req) as resp:
            edited = json.loads(resp.read())
        assert edited["printers"][0]["label"] == "Bench CoreXY XL"
        assert edited["printers"][0]["bed"] == [280.0, 280.0, 300.0]

        # Add a custom slicer and assign it to a built-in printer with a custom bed
        fake_slicer = tmp_path / "MySlicer.app"
        fake_slicer.mkdir()
        added_slicer = json.loads(
            post(f"{url}/api/slicers", {"label": "My Slicer", "path": str(fake_slicer)})[2]
        )
        slicer_id = added_slicer["slicer"]
        assert any(s["name"] == slicer_id and s["custom"] for s in added_slicer["slicers"])

        post(f"{url}/api/printers", {"profile": "snapmaker_u1"})
        req = urllib.request.Request(
            f"{url}/api/printers/snapmaker_u1",
            data=json.dumps({"bed": [275, 275, 270], "slicer_app": slicer_id}).encode(),
            headers={"Content-Type": "application/json", "Origin": url},
            method="PATCH",
        )
        with urllib.request.urlopen(req) as resp:
            customized = json.loads(resp.read())
        u1 = next(p for p in customized["printers"] if p["profile"] == "snapmaker_u1")
        assert u1["customized"] is True
        assert u1["bed"] == [275.0, 275.0, 270.0]
        assert u1["default_bed"] == [270.0, 270.0, 270.0]
        assert u1["slicer_app"] == slicer_id

        # Opener for snapmaker_u1 resolves to the custom slicer
        asked = json.loads(get(f"{url}/api/printers?printer=snapmaker_u1")[2])
        assert asked["opener"]["name"] == slicer_id
        assert asked["opener"]["label"] == "My Slicer"
        assert asked["opener"]["custom"] is True

        # Reset returns snapmaker_u1 to shipped defaults
        reset = json.loads(post(f"{url}/api/printers/snapmaker_u1/reset", {})[2])
        u1_reset = next(p for p in reset["printers"] if p["profile"] == "snapmaker_u1")
        assert u1_reset["customized"] is False
        assert u1_reset["bed"] == [270.0, 270.0, 270.0]
        assert u1_reset["slicer_app"] is None

        # Delete custom slicer and custom printer
        gone_slicer = json.loads(delete(f"{url}/api/slicers/{slicer_id}")[2])
        assert not any(s["name"] == slicer_id for s in gone_slicer["slicers"])
        gone_printer = json.loads(delete(f"{url}/api/printers/{key}")[2])
        assert not any(p["profile"] == key for p in gone_printer["printers"])


def test_unbuilt_parts_build_in_the_background_after_an_import(tmp_path, monkeypatch):
    """A library an import just filled gets its pictures without anyone opening a part."""
    import threading
    import time

    import shutil

    from nurb import db, folder, serve

    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect()
    project = tmp_path / "shop"
    shutil.copytree(pathlib.Path(__file__).parents[1] / "examples" / "demo", project)
    # A shared module is source the parts import, never something to build on its own.
    (project / "system.py").write_text("WALL = 2.0\n", encoding="utf-8")
    project_id, count = folder.import_folder(conn, project)
    # An import carries someone else's code, so it waits for the person; once trusted,
    # the background builder fills it without anyone opening a part.
    assert serve.next_unbuilt(conn) is None
    db.approve_project(conn, project_id)
    first = serve.next_unbuilt(conn)
    assert first is not None
    assert serve.next_unbuilt(conn, skip=[first[1]]) != first

    wake, stop = threading.Event(), threading.Event()
    wake.set()
    worker = threading.Thread(target=serve.build_unbuilt, args=(wake, stop), daemon=True)
    worker.start()
    deadline = time.monotonic() + 240
    while serve.next_unbuilt(conn) is not None and time.monotonic() < deadline:
        time.sleep(0.5)
    stop.set()
    wake.set()
    worker.join(timeout=30)

    assert serve.next_unbuilt(conn) is None
    built = conn.execute(
        "SELECT COUNT(*) FROM parts JOIN build_runs ON build_runs.revision_id = parts.current_revision_id"
        " WHERE parts.project_id = ? AND parts.kind = 'part'",
        (project_id,),
    ).fetchone()[0]
    assert built == count
    modules = conn.execute(
        "SELECT COUNT(*) FROM parts JOIN build_runs ON build_runs.revision_id = parts.current_revision_id"
        " WHERE parts.kind = 'module'"
    ).fetchone()[0]
    assert modules == 0
    conn.close()


def test_library_thumbnail_is_one_view_on_a_transparent_ground(tmp_path, monkeypatch):
    """The card's picture is the part alone, so the card's own ground shows through."""
    import io

    from PIL import Image
    from starlette.testclient import TestClient

    from nurb import db, engine_run, folder, raster, serve

    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect(check_same_thread=False)
    project_id, _ = folder.import_folder(conn, pathlib.Path(__file__).parents[1] / "examples" / "demo")
    part = conn.execute("SELECT id, name FROM parts WHERE kind = 'part'").fetchone()
    run_id, _ = engine_run.run_build(conn, part["id"])

    from starlette.applications import Starlette

    _, routes, _ = serve._routes(conn, __import__("threading").Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/thumbnail")]))
    response = client.get(f"/thumbnail/{project_id}/{part['name']}.png?run={run_id}")
    assert response.status_code == 200
    image = Image.open(io.BytesIO(response.content)).convert("RGBA")
    assert image.size == (640, 480)
    assert image.getpixel((0, 0))[3] == 0
    dark = client.get(f"/thumbnail/{project_id}/{part['name']}.png?run={run_id}&theme=dark")
    assert dark.status_code == 200 and dark.content != response.content
    # Both are there from then on, also after the next start.
    monkeypatch.setattr(raster, "render", lambda *a, **k: pytest.fail("drawn again"))
    for theme, drawn in (("", response), ("&theme=dark", dark)):
        assert client.get(f"/thumbnail/{project_id}/{part['name']}.png?run={run_id}{theme}").content == drawn.content
    assert client.get(f"/thumbnail/{project_id}/{part['name']}.png?run=nope").status_code == 404
    conn.close()


def test_the_project_panel_reads_and_tunes_the_system(tmp_path, monkeypatch):
    """Settings are the plain numbers in a shared file, pieces are its functions, and
    a shared edit publishes checked builds and a measurement queues its users."""
    import threading

    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import db, engine_run, serve

    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect(check_same_thread=False)
    project_id = db.create_project(conn, "shelf", folder=True)
    db.create_part(
        conn, project_id, "system",
        'from nurb import *\nWALL = 2.0  # every wall\nCOUNT = 3  # Number of slots\n_EPS = 1e-4\nDERIVED = WALL * 2\n\n'
        'def slab(w):\n    return Box(w, w, WALL)\n',
        kind="module",
    )
    db.set_measurement(conn, project_id, "rail_width", 20.0, "calipers")
    db.create_part(conn, project_id, "bin_a", 'from nurb import *\nfrom system import slab\n\n@part\ndef bin_a(w=20.0):\n    return slab(w)\n')
    db.create_part(conn, project_id, "lid", 'from nurb import *\nimport system\n\n@part\ndef lid(w=measured("rail_width")):\n    return Box(w, w, 1)\n')
    while engine_run.take_rebuild():
        pass
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if "/api/projects" in getattr(r, "path", "")]))

    system = client.get(f"/api/projects/{project_id}/system").json()
    [file] = system["files"]
    assert file["used_by"] == ["bin_a", "lid"]
    assert [(s["name"], s["value"], s["kind"], s["note"]) for s in file["settings"]] == [
        ("WALL", 2.0, "float", "every wall"),
        ("COUNT", 3, "int", "Number of slots"),
    ]
    assert file["pieces"] == [{"name": "slab", "used_by": ["bin_a"]}]
    assert system["measurements"][0]["used_by"] == ["lid"]

    assert "whole number" in client.post(
        f"/api/projects/{project_id}/settings", json={"file": "system", "name": "COUNT", "value": 2.5}
    ).json()["error"]
    after = client.post(f"/api/projects/{project_id}/settings", json={"file": "system", "name": "WALL", "value": 3.0}).json()
    assert after["files"][0]["settings"][0]["value"] == 3.0
    assert engine_run.take_rebuild() is None
    for part in db.parts_of(conn, project_id):
        if part["kind"] == "part":
            assert db.latest_run(conn, part["id"])["status"] == "ok"

    fixed = client.patch(f"/api/projects/{project_id}/measurements/rail_width", json={"value_mm": 21.5}).json()
    assert fixed["measurements"][0]["value_mm"] == 21.5
    names = {r["id"]: r["name"] for r in db.parts_of(conn, project_id)}
    assert names[engine_run.take_rebuild()] == "lid" and engine_run.take_rebuild() is None
    conn.close()


def test_a_fit_test_confirms_only_the_measurements_used_for_its_current_print_file(tmp_path, monkeypatch):
    import threading

    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import db, engine_run, fit_tests, serve

    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect(check_same_thread=False)
    project_id = db.create_project(conn, "stand")
    db.set_measurement(conn, project_id, "puck_fit", 56.2, "snug fit table", provisional=True)
    coupon = db.create_part(
        conn, project_id, "stand_fit_test",
        'from nurb import *\n@part\ndef stand_fit_test(d=measured("puck_fit")):\n    return Box(d, d, 1)\n',
    )
    db.create_part(
        conn, project_id, "plate",
        'from nurb import *\n@assembly\ndef plate():\n    return use("stand_fit_test")\n',
    )
    while engine_run.take_rebuild():
        pass
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if "/api/" in getattr(r, "path", "")]))
    project = f"/api/projects/{project_id}"
    download = f"/api/parts/{coupon}/export"
    confirm = f"/api/parts/{coupon}/confirm-fit"

    def state():
        return client.get(project).json()

    def export_id():
        parts = {part["name"]: part for part in state()["parts"]}
        return parts["stand_fit_test"]["fit_export_id"]

    parts = {part["name"]: part for part in state()["parts"]}
    assert parts["plate"]["measures"] == parts["stand_fit_test"]["measures"] == ["puck_fit"]
    assert client.post(confirm, json={"export_id": "guessed"}).status_code == 409

    engine_run.run_build(conn, coupon)
    exported = client.post(download, json={"format": "stl"})
    assert exported.status_code == 200, exported.text
    original = export_id()
    assert original

    modified = client.post(download, json={"format": "stl", "values": {"d": 56.7}})
    assert modified.status_code == 200, modified.text
    assert modified.content != exported.content
    assert export_id() is None
    assert client.post(confirm, json={"export_id": original}).status_code == 409

    assert client.post(download, json={"format": "stl"}).status_code == 200
    before_edit = export_id()
    assert before_edit and before_edit != original
    db.set_measurement(conn, project_id, "puck_fit", 56.4, "tighter fit", provisional=True)
    assert export_id() is None
    assert client.post(confirm, json={"export_id": before_edit}).status_code == 409
    assert state()["measurements"][0]["provisional"]

    engine_run.run_build(conn, coupon)
    assert client.post(download, json={"format": "stl"}).status_code == 200
    printed = export_id()
    assert printed
    assert client.post(confirm, json={"export_id": printed}).status_code == 200
    assert client.post(confirm, json={"export_id": printed}).status_code == 200
    [m] = state()["measurements"]
    assert (m["value_mm"], m["provisional"], m["how"]) == (56.4, False, "tighter fit" + fit_tests.PROVENANCE)
    assert engine_run.take_rebuild() is None

    edited = client.patch(f"{project}/measurements/puck_fit", json={"value_mm": 56.9})
    assert edited.status_code == 200
    assert state()["measurements"][0]["provisional"]
    assert not state()["measurements"][0]["how"].endswith(fit_tests.PROVENANCE)
    assert engine_run.take_rebuild() is not None
    while engine_run.take_rebuild():
        pass
    conn.close()


def test_a_stepped_fit_test_records_the_step_that_fit_and_offers_it_to_the_next_project(tmp_path, monkeypatch):
    import threading

    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import db, engine_run, fit_tests, serve

    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    conn = db.connect(check_same_thread=False)
    project_id = db.create_project(conn, "dock")
    db.set_printer(conn, project_id, 'profile = "bambu_x1c"\nmaterial = "PETG"\n')
    db.set_measurement(conn, project_id, "slot_fit", 0.2, "snug, fit table, not printed yet", provisional=True)
    db.set_measurement(conn, project_id, "mic_width", 30.0, "guessed", provisional=True)
    coupon = db.create_part(
        conn, project_id, "dock_fit_test",
        "from nurb import *\n@part\ndef dock_fit_test():\n"
        "    w = measured(\"mic_width\")\n"
        "    return Part() + [Pos(i * 12, 0, 0) * Box(10, w + c, 2) for i, c in enumerate(fit_steps(\"slot_fit\"))]\n",
    )
    reader = db.create_part(
        conn, project_id, "dock", 'from nurb import *\n@part\ndef dock(c=measured("slot_fit")):\n    return Box(10, 10, 10 + c)\n',
    )
    while engine_run.take_rebuild():
        pass
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if "/api/" in getattr(r, "path", "")]))
    confirm = f"/api/parts/{coupon}/confirm-fit"

    def part():
        return {p["name"]: p for p in client.get(f"/api/projects/{project_id}").json()["parts"]}["dock_fit_test"]

    assert part()["measures"] == ["mic_width", "slot_fit"]
    engine_run.run_build(conn, coupon)
    assert part()["fit_steps"] == {"name": "slot_fit", "values": [0.1, 0.2, 0.3, 0.4, 0.5]}
    assert client.post(f"/api/parts/{coupon}/export", json={"format": "stl"}).status_code == 200
    printed = part()["fit_export_id"]
    assert printed
    db.set_printer(conn, project_id, 'profile = "bambu_a1"\nmaterial = "petg"\n')
    assert part()["fit_export_id"] is None
    assert client.post(confirm, json={"export_id": printed, "value_mm": 0.4}).status_code == 409
    db.set_printer(conn, project_id, 'profile = "bambu_x1c"\nmaterial = "petg"\n')
    assert client.post(confirm, json={"export_id": printed}).status_code == 400
    assert client.post(confirm, json={"export_id": printed, "value_mm": 0.25}).status_code == 400
    assert client.post(confirm, json={"export_id": printed, "value_mm": 0.4}).status_code == 200
    rows = {m["name"]: m for m in client.get(f"/api/projects/{project_id}/system").json()["measurements"]}
    assert (rows["slot_fit"]["value_mm"], rows["slot_fit"]["provisional"]) == (0.4, False)
    assert rows["slot_fit"]["how"] == "snug, fit table, started at 0.2 on bambu_x1c in petg with a 0.4mm nozzle" + fit_tests.PROVENANCE
    assert (rows["mic_width"]["value_mm"], rows["mic_width"]["provisional"]) == (30.0, False)
    queued = {engine_run.take_rebuild(), engine_run.take_rebuild(), engine_run.take_rebuild()}
    assert queued == {coupon, reader, None}

    # The next project on the same printer and material starts from 0.2 too, and is offered 0.4.
    later = db.create_project(conn, "amp mount")
    db.set_printer(conn, later, 'profile = "bambu_x1c"\nmaterial = "petg"\n')
    db.set_measurement(conn, later, "rail_fit", 0.2, "snug, fit table, not printed yet", provisional=True)
    db.set_measurement(conn, later, "rail_gap", 0.3, "moving, fit table, not printed yet", provisional=True)
    [offered, plain] = sorted(client.get(f"/api/projects/{later}/system").json()["measurements"], key=lambda m: m["name"])
    assert offered["printed_before"] == {"value_mm": 0.4, "project": "Dock", "printer": "bambu_x1c", "material": "petg", "nozzle": "0.4"}
    assert plain["printed_before"] is None
    # The machine is the one the fit was printed on, not whatever that project says now.
    db.set_printer(conn, project_id, 'profile = "bambu_p1s"\n')
    assert client.get(f"/api/projects/{later}/system").json()["measurements"][0]["printed_before"]["value_mm"] == 0.4
    # Another nozzle is another fit.
    db.set_printer(conn, later, 'profile = "bambu_x1c"\nmaterial = "petg"\nnozzle = "0.6"\n')
    assert all(m["printed_before"] is None for m in client.get(f"/api/projects/{later}/system").json()["measurements"])
    # A fit confirmed before nozzles could be chosen was printed on a 0.4.
    old = db.create_project(conn, "old")
    db.set_measurement(conn, old, "rail_fit", 0.35, "snug, started at 0.2 on bambu_x1c in petg" + fit_tests.PROVENANCE)
    db.set_printer(conn, later, 'profile = "bambu_x1c"\nmaterial = "petg"\nnozzle = "0.4"\n')
    assert client.get(f"/api/projects/{later}/system").json()["measurements"][0]["printed_before"]["value_mm"] == 0.35
    db.set_printer(conn, later, 'profile = "bambu_x1c"\nmaterial = "petg"\nnozzle = "0.6"\n')
    assert all(m["printed_before"] is None for m in client.get(f"/api/projects/{later}/system").json()["measurements"])
    # Another material is another fit.
    db.set_printer(conn, later, 'profile = "bambu_x1c"\nmaterial = "asa"\n')
    assert all(m["printed_before"] is None for m in client.get(f"/api/projects/{later}/system").json()["measurements"])

    # Once the stepped value is settled, a later guess the same print tests confirms plainly.
    db.set_measurement(conn, project_id, "mic_width", 30.5, "corrected", provisional=True)
    engine_run.run_build(conn, coupon)
    assert client.post(f"/api/parts/{coupon}/export", json={"format": "stl"}).status_code == 200
    again = part()["fit_export_id"]
    assert client.post(confirm, json={"export_id": again}).status_code == 200
    rows = {m["name"]: m for m in client.get(f"/api/projects/{project_id}/system").json()["measurements"]}
    assert (rows["mic_width"]["provisional"], rows["slot_fit"]["value_mm"]) == (False, 0.4)
    while engine_run.take_rebuild():
        pass
    conn.close()


def test_measurement_metadata_edits_keep_units_and_validate_provenance(tmp_path, monkeypatch):
    import threading

    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import db, serve

    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect(check_same_thread=False)
    project = db.create_project(conn, "stand")
    db.set_measurement(conn, project, "width", 2, "ruler", unit="in", provisional=True)
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if "/api/projects" in getattr(r, "path", "")]))
    url = f"/api/projects/{project}/measurements/width"
    assert client.patch(url, json={"how": 123}).status_code == 400
    assert client.patch(url, json={"provisional": "no"}).status_code == 400
    assert client.patch(url, json={"provisional": False, "how": "steel ruler"}).status_code == 200
    [m] = db.measurements_of(conn, project)
    assert (m["value"], m["unit"], m["how"], m["provisional"]) == (2, "in", "steel ruler", False)
    conn.close()


def test_a_written_part_link_survives_reopen_in_its_originating_conversation(tmp_path, monkeypatch):
    import threading

    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import db, serve

    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect(check_same_thread=False)
    project = db.create_project(conn, "stand")
    db.create_part(conn, project, "stand", "from nurb import *")
    turn = db.add_message(conn, project, "user", "Make a test piece", {})
    coupon = db.create_part(conn, project, "coupon", "from nurb import *")
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    app = Starlette(routes=[r for r in routes if "/api/projects" in getattr(r, "path", "")])
    url = f"/api/projects/{project}"
    assert TestClient(app).post(f"{url}/part-links", json={"part_name": "coupon", "turn_id": turn}).status_code == 200
    db.add_message(conn, project, "user", "Follow-up question", {}, part="stand")
    db.rename_part(conn, coupon, "sizing_ring")
    reopened = TestClient(app).get(url, params={"part": "stand"}).json()["messages"]
    assert [m["id"] for m in reopened[:1]] == [turn]
    assert reopened[1]["payload"] == {"type": "part_written", "part_id": coupon}
    assert reopened[2]["content"] == "Follow-up question"
    assert TestClient(app).get(url, params={"part": "sizing_ring"}).json()["messages"] == []
    conn.close()


def test_a_build_that_hits_a_locked_database_is_tried_again(tmp_path, monkeypatch):
    """An import holding the write lock past the busy timeout must not leave a part
    on Not built yet until restart (#291)."""
    import sqlite3
    import threading
    import time

    from nurb import db, engine_run, serve

    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect()
    project_id = db.create_project(conn, "shop")
    db.create_part(conn, project_id, "cube", "from nurb import *\n\n@part\ndef cube(size=10.0):\n    return Box(size, size, size)\n")

    holder = sqlite3.connect(tmp_path / "scratch.db", autocommit=True)
    waiter = sqlite3.connect(tmp_path / "scratch.db", autocommit=True, timeout=0)
    holder.execute("BEGIN IMMEDIATE")
    try:
        waiter.execute("BEGIN IMMEDIATE")
    except sqlite3.OperationalError as exc:
        locked = exc
    holder.close()
    waiter.close()

    real_run_build = engine_run.run_build
    calls = []

    def run_build(conn, part_id, **kwargs):
        calls.append(part_id)
        if len(calls) == 1:
            raise locked
        return real_run_build(conn, part_id, **kwargs)

    monkeypatch.setattr(engine_run, "run_build", run_build)
    wake, stop = threading.Event(), threading.Event()
    wake.set()
    worker = threading.Thread(target=serve.build_unbuilt, args=(wake, stop), daemon=True)
    worker.start()
    deadline = time.monotonic() + 120
    while serve.next_unbuilt(conn) is not None and time.monotonic() < deadline:
        time.sleep(0.2)
    stop.set()
    wake.set()
    worker.join(timeout=30)

    assert len(calls) == 2
    assert serve.next_unbuilt(conn) is None


def test_a_3mf_downloads_when_the_slicer_lacks_the_printer(home):
    """The slicer's reason runs to several lines, and a header holds only one (#301)."""
    project_id, part_id = a_slab()
    with serving(home, free_port()) as url:
        post(f"{url}/api/projects/{project_id}/printer", {"profile": "prusa_mk4s"})
        status, headers, body = post(f"{url}/api/parts/{part_id}/export", {"format": "3mf"})
        assert status == 200
        assert body[:2] == b"PK"
        assert headers["X-Nurb-Print-Settings"]


def test_an_assembly_keeps_its_parts_inside_it(home):
    from nurb import db

    conn = db.connect()
    towel = db.create_project(conn, "towel", folder=True)
    db.create_part(conn, towel, "arm", SLAB.replace("slab", "arm"))
    db.create_part(conn, towel, "roller", SLAB.replace("slab", "roller"))
    db.create_part(conn, towel, "loose", SLAB.replace("slab", "loose"))
    db.create_part(
        conn,
        towel,
        "holder",
        'from nurb import *\n\n@assembly\ndef holder():\n'
        '    return use("arm"), Pos(0, 50, 0) * use("arm"), use("roller"), use("not_a_part")\n',
    )
    conn.close()
    with serving(home, free_port()) as url:
        library = {p["name"]: p for p in json.loads(get(f"{url}/api/parts")[2])["parts"]}
        assert library["holder"]["uses"] == ["arm", "roller"]
        assert library["holder"]["assembly"] is None
        assert library["arm"]["assembly"] == "holder" and library["roller"]["assembly"] == "holder"
        assert library["loose"]["assembly"] is None and library["loose"]["uses"] == []

        # The rail counts every part, the ones inside the holder included.
        listed = {row["id"]: row for row in json.loads(get(f"{url}/api/projects")[2])["projects"]}
        assert listed[towel]["parts"] == 4

        page = {p["name"]: p for p in json.loads(get(f"{url}/api/projects/{towel}")[2])["parts"]}
        assert page["arm"]["assembly"] == "holder" and page["holder"]["uses"] == ["arm", "roller"]


@contextlib.contextmanager
def fake_nurb_app():
    """nurb.app's share API, enough of it to hold shares in memory: what the site's
    functions/ does, minus R2."""
    import email.parser
    import http.server
    import secrets
    import threading

    shares = {}

    class Handler(http.server.BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def answer(self, status, body):
            data = json.dumps(body).encode()
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def files(self):
            body = self.rfile.read(int(self.headers["Content-Length"]))
            head = f"Content-Type: {self.headers['Content-Type']}\r\n\r\n".encode()
            message = email.parser.BytesParser().parsebytes(head + body)
            return {part.get_param("name", header="content-disposition"): part.get_payload(decode=True) for part in message.get_payload()}

        def owned(self, share):
            return share in shares and self.headers.get("Authorization") == f"Bearer {shares[share]['token']}"

        def do_POST(self):
            share = secrets.token_hex(5)
            shares[share] = {"token": "t-" + share, "files": self.files()}
            self.answer(201, {"id": share, "token": "t-" + share, "url": f"/s/{share}"})

        def do_PUT(self):
            share = self.path.rsplit("/", 1)[-1]
            if not self.owned(share):
                return self.answer(403, {"error": "only the copy of nurb that shared this part can change it"})
            shares[share]["files"] = self.files()
            self.answer(200, {"id": share})

        def do_DELETE(self):
            share = self.path.rsplit("/", 1)[-1]
            if share not in shares:
                return self.answer(404, {"error": "no shared part at that link"})
            if not self.owned(share):
                return self.answer(403, {"error": "only the copy of nurb that shared this part can change it"})
            del shares[share]
            self.answer(200, {"deleted": share})

        def do_GET(self):
            share = self.path.split("/")[2]
            if share not in shares:
                return self.answer(404, {"error": "no shared part at that link"})
            name = self.path.split("/")[3]
            if name != "part.json":
                data = shares[share]["files"][name]
                self.send_response(200)
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                return self.wfile.write(data)
            self.answer(200, json.loads(shares[share]["files"]["part.json"]))

    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        yield f"http://127.0.0.1:{server.server_address[1]}", shares
    finally:
        server.shutdown()


def test_a_shared_part_is_a_link_that_updates_opens_elsewhere_and_comes_down(home, monkeypatch):
    """Share at the slider values, see the link fall behind a newer build, bring it up
    to date under the same link, open it as someone else's copy, and take it down."""
    from nurb import share

    project_id, part_id = a_slab()
    with fake_nurb_app() as (host, shares):
        monkeypatch.setenv("NURB_SHARE_HOST", host)
        with serving(home, free_port()) as url:
            _, _, body = post(f"{url}/api/parts/{part_id}/share", {"values": {"count": 3}})
            shared = json.loads(body)["share"]
            assert shared["current"] is True
            (link,) = shares
            assert shared["url"] == f"{host}/s/{link}"
            files = shares[link]["files"]
            assert sorted(files) == sorted(share.FILES)
            assert files["part.glb"][:4] == b"glTF" and files["part.3mf"][:2] == b"PK"
            assert files["part.png"][:4] == files["og.png"][:4] == b"\x89PNG"
            meta = json.loads(files["part.json"])
            # The copy someone opens is the part they saw, not the sharer's starting point.
            assert "count=3" in meta["source"]
            assert {"name": "count", "kind": "int", "value": 3} in meta["params"]
            assert meta["size_mm"] == [100.0, 20.0, 15.0]

            post(f"{url}/api/parts/{part_id}/params", {"values": {"count": 4}})
            part = json.loads(get(f"{url}/api/projects/{project_id}")[2])["parts"][0]
            assert part["share"]["current"] is False

            _, _, body = post(f"{url}/api/parts/{part_id}/share", {"values": {"count": 4}})
            assert json.loads(body)["share"]["current"] is True
            assert list(shares) == [link]
            assert "count=4" in json.loads(shares[link]["files"]["part.json"])["source"]

            # What the app shows before anything is copied.
            _, _, body = post(f"{url}/api/shares/peek", {"link": f"nurb://open/{link}"})
            peeked = json.loads(body)
            assert peeked["name"] == "slab" and peeked["params"] == 3
            assert peeked["size_mm"] == [100.0, 20.0, 20.0]
            assert peeked["picture"].startswith("data:image/png;base64,")

            _, _, body = post(f"{url}/api/shares/open", {"link": f"nurb://open/{link}"})
            opened = json.loads(body)
            assert opened["project_id"] != project_id and opened["part"] == "slab"
            copy = json.loads(get(f"{url}/api/projects/{opened['project_id']}")[2])["parts"][0]
            assert "count=4" in copy["source"]
            assert copy["share"] is None

            delete(f"{url}/api/parts/{part_id}/share")
            assert shares == {}
            part = json.loads(get(f"{url}/api/projects/{project_id}")[2])["parts"][0]
            assert part["share"] is None

            with pytest.raises(urllib.error.HTTPError) as gone:
                post(f"{url}/api/shares/open", {"link": f"{host}/s/{link}"})
            assert gone.value.code == 400
            assert "taken down" in json.loads(gone.value.read())["error"]


def test_a_shared_assembly_brings_the_parts_it_places(home, monkeypatch):
    """An assembly builds its siblings, so a copy without them fails every build."""
    from nurb import db, engine_run

    conn = db.connect()
    towel = db.create_project(conn, "towel")
    db.create_part(conn, towel, "arm", SLAB.replace("slab", "arm"))
    db.create_part(conn, towel, "roller", 'from nurb import *\n\n@assembly\ndef roller():\n    return use("arm")\n')
    db.create_part(conn, towel, "loose", SLAB.replace("slab", "loose"))
    holder = db.create_part(
        conn, towel, "holder", 'from nurb import *\n\n@assembly\ndef holder():\n    return use("roller"), Pos(0, 50, 0) * use("arm")\n'
    )
    run_id, _ = engine_run.run_build(conn, holder)
    assert conn.execute("SELECT status FROM build_runs WHERE id = ?", (run_id,)).fetchone()[0] == "ok"
    conn.close()
    with fake_nurb_app() as (host, shares):
        monkeypatch.setenv("NURB_SHARE_HOST", host)
        with serving(home, free_port()) as url:
            post(f"{url}/api/parts/{holder}/share", {"values": {}})
            (link,) = shares
            meta = json.loads(shares[link]["files"]["part.json"])
            # Placed through another assembly too, and nothing the holder does not place.
            assert [p["name"] for p in meta["parts"]] == ["roller", "arm"]

            opened = json.loads(post(f"{url}/api/shares/open", {"link": link})[2])
    conn = db.connect()
    copy = {row["name"]: row for row in db.parts_of(conn, opened["project_id"])}
    assert sorted(copy) == ["arm", "holder", "roller"]
    run_id, _ = engine_run.run_build(conn, copy["holder"]["id"])
    assert conn.execute("SELECT status FROM build_runs WHERE id = ?", (run_id,)).fetchone()[0] == "ok"
    conn.close()


def test_deleting_a_shared_part_takes_its_link_down(home, monkeypatch):
    """The token dies with the row, so the link has to go first or it stays up forever."""
    project_id, part_id = a_slab()
    with fake_nurb_app() as (host, shares):
        monkeypatch.setenv("NURB_SHARE_HOST", host)
        with serving(home, free_port()) as url:
            post(f"{url}/api/parts/{part_id}/share", {"values": {}})
            assert len(shares) == 1
            delete(f"{url}/api/parts/{part_id}")
            assert shares == {}

            project_id, part_id = a_slab()
            post(f"{url}/api/parts/{part_id}/share", {"values": {}})
            assert len(shares) == 1
            delete(f"{url}/api/projects/{project_id}")
            assert shares == {}


def test_a_share_link_is_read_in_every_form_a_person_has_it():
    from nurb import share

    for text in ("https://nurb.app/s/SckGVebnAF", "nurb.app/s/SckGVebnAF".join(["https://", ""]), "nurb://open/SckGVebnAF", " SckGVebnAF/ "):
        assert share.share_id(text) == "SckGVebnAF", text
    for text in ("", "https://nurb.app/", "SckGVebnA", "https://nurb.app/s/SckGVebnAF/part.json", "javascript:alert(1)"):
        assert share.share_id(text) is None, text


def test_a_shared_part_from_a_newer_nurb_or_with_a_strange_file_is_refused(home):
    from nurb import db, share

    conn = db.connect()
    with pytest.raises(share.ShareError, match="newer nurb"):
        share.land(conn, {"format": share.NEWEST + 1, "name": "slab", "source": SLAB})
    with pytest.raises(share.ShareError, match="does not recognise"):
        share.land(conn, {"format": 1, "name": "slab", "source": SLAB, "modules": [{"name": "../evil", "kind": "module", "source": ""}]})
    hostile = [
        {"modules": [{"name": "system", "kind": "parts_module", "source": ""}]},
        {"modules": [{"name": "system", "kind": "module", "source": ""}] * 2},
        {"modules": [{"name": "system", "kind": "module", "source": 5}]},
        {"measurements": [{"name": "pitch", "value": float("inf"), "how": "x"}]},
        {"measurements": [{"name": "pitch", "value": "12", "how": "x"}]},
        {"parts": [{"name": "../arm", "source": SLAB}]},
        {"parts": [{"name": "slab", "source": SLAB}]},
        {"parts": [{"name": "arm", "source": None}]},
    ]
    for extra in hostile:
        with pytest.raises(share.ShareError):
            share.land(conn, {"format": 1, "name": "slab", "source": SLAB, **extra})
    # A refusal leaves nothing half made in the library.
    assert conn.execute("SELECT COUNT(*) FROM projects").fetchone()[0] == 0
    conn.close()


def test_a_part_that_defaults_to_nan_still_reads_as_json(home):
    """NURB-DESKTOP-8: a part with a NaN default built, and then every read of its
    project failed, because JSON has no NaN. The page reads null in its place."""
    import threading

    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import db, mcp_server, serve

    conn = db.connect(check_same_thread=False)
    project_id = db.create_project(conn, "odd")
    source = 'from nurb import *\n\n\n@part\ndef cube(width=10.0, tweak=float("nan")):\n    return Box(width, width, width)\n'
    result = mcp_server.dispatch(conn, "write_part_source", {"project_id": project_id, "part_name": "cube", "source": source}, "http://x")
    assert result.is_error is False, result.content[0].text
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")]))

    for url in (f"/api/projects/{project_id}", "/api/parts"):
        response = client.get(url)
        assert response.status_code == 200, url
        assert "NaN" not in response.text
    params = {p["name"]: p for p in client.get(f"/api/projects/{project_id}").json()["parts"][0]["params"]}
    assert params["tweak"]["default"] is None and params["width"]["default"] == 10.0
    conn.close()


@pytest.mark.parametrize("material", ["asa", "tpu"])
def test_a_part_with_its_own_material_slices_in_it(home, material):
    """The part slices in its own material while the project stays in PETG."""
    from nurb import db

    project_id, part_id = a_slab()
    conn = db.connect()
    db.set_printer(conn, project_id, 'profile = "bambu_x1c"\nmaterial = "petg"\n')
    conn.close()
    script = SLOW_SLICER[2].replace("    time.sleep(5)\n", "").replace(
        "slicing.profiles_for = lambda *a: (",
        f"slicing.profiles_for = lambda *a: a[2] == {material.upper()!r} and (",
    )
    with serving(home, free_port(), command=[*SLOW_SLICER[:2], script]) as url:
        status, _, body = post(f"{url}/api/parts/{part_id}/material", {"material": material})
        assert status == 200, body
        assert json.loads(body)["material"] == material
        project = json.loads(get(f"{url}/api/projects/{project_id}")[2])
        assert material in project["printer"]["materials"]
        assert project["printer"]["material"] == "petg"
        assert project["parts"][0]["material"] == material
        sliced = json.loads(post(f"{url}/api/parts/{part_id}/slice", {})[2])
        assert sliced["kind"] == "slice", sliced
        with pytest.raises(urllib.error.HTTPError) as refused:
            post(f"{url}/api/parts/{part_id}/material", {"material": "wood"})
        assert refused.value.code == 400
        status, _, body = post(f"{url}/api/parts/{part_id}/material", {"material": None})
        assert json.loads(body)["material"] is None


def test_a_drawing_sent_as_bytes_from_another_computer_is_kept(home):
    """An app that uses this engine from another computer has no path to give."""
    import base64

    from nurb import db
    from test_artwork import ring_png

    conn = db.connect()
    project_id = db.create_project(conn, "badge")
    names = lambda: [row["path"] for row in db.project_files_of(conn, project_id)]  # noqa: E731
    with serving(home, free_port()) as url:
        send = lambda png, **more: post(f"{url}/api/projects/{project_id}/artwork", {"filename": "ring.png", "data": base64.b64encode(png).decode(), **more})  # noqa: E731
        assert json.loads(send(ring_png())[2])["name"] == "ring"
        # Another drawing under that name is a new one, unless it is said to replace it.
        assert json.loads(send(ring_png(line=12))[2])["name"] == "ring_2"
        assert json.loads(send(ring_png(line=12), replace=True)[2])["name"] == "ring"
        assert names() == ["artwork/ring.png", "artwork/ring_2.png"]
        with pytest.raises(urllib.error.HTTPError) as refused:
            send(_blank_png())
        assert refused.value.code == 400
        assert "no drawing in it" in json.loads(refused.value.read())["error"]


def _blank_png():
    import io

    from PIL import Image

    out = io.BytesIO()
    Image.new("RGB", (64, 64), "white").save(out, "PNG")
    return out.getvalue()


def test_part_chats_follow_renames_and_never_cross_projects(home):
    from nurb import db

    conn = db.connect()
    project = db.create_project(conn, "shelves", folder=True)
    other = db.create_project(conn, "other", folder=True)
    foreign = db.create_part(conn, other, "slab", SLAB)
    hook, bin_id = db.new_id(), db.new_id()
    with serving(home, free_port()) as url:
        route = f"{url}/api/projects/{project}/messages"

        def say(chat, text, **fields):
            status, _, body = post(route, {"role": "user", "content": text, "chat_id": chat, **fields})
            assert status == 201, body
            return json.loads(body)["part"]

        db.add_message(conn, project, "user", "older conversation", {})
        draft = say(hook, "hook", new_part=True)
        second = say(bin_id, "bin", new_part=True)
        assert say(None, "all mounts") is None
        assert say(None, "done", role="assistant") is None
        assert say(hook, "taller") == draft
        db.adopt_draft(conn, hook, "slab", SLAB)
        assert say(hook, "done", role="assistant") == "slab"
        assert say(bin_id, "wider") == second
        with pytest.raises(urllib.error.HTTPError) as refused:
            post(route, {"role": "user", "content": "wrong", "chat_id": foreign})
        assert refused.value.code == 404
        with pytest.raises(urllib.error.HTTPError) as refused:
            post(route, {"role": "user", "content": "duplicate", "new_part": True, "chat_id": hook})
        assert refused.value.code == 409
        messages = json.loads(get(f"{url}/api/projects/{project}")[2])["messages"]
        assert [m["part"] for m in messages] == [None, "slab", second, None, None, "slab", "slab", second]
        assert [m["content"] for m in messages if m["project_chat"]] == ["all mounts", "done"]
        link = f"{url}/api/projects/{project}/part-links"
        assert post(link, {"part_name": "slab", "turn_id": messages[3]["id"]})[0] == 200
        linked = json.loads(get(f"{url}/api/projects/{project}")[2])["messages"][-1]
        assert linked["project_chat"] and linked["payload"]["part_id"] == hook
        say(None, "What changed on the slab?")
        failed, text = call_mcp(url, home, "read_project_chat", {"project_id": project, "part_name": "slab"})
        assert not failed, text
        assert [m["content"] for m in json.loads(text)["messages"]] == ["hook", "taller", "done"]
        step = json.loads(get(f"{url}/api/projects/{project}")[2])["messages"][-1]
        assert step["project_chat"] and "taller" not in json.dumps(step)
    conn.close()


def test_machines_migrate_duplicate_select_edit_and_remove(home):
    from nurb import checks

    config = checks.global_file()
    config.parent.mkdir(parents=True, exist_ok=True)
    config.write_text('printers = ["bambu_x1c", "bambu_a1_mini"]\nprofile = "bambu_x1c"\n')
    pid, _ = a_slab()
    with serving(home, free_port()) as url:
        bench = f"{url}/api/printers"
        project = f"{url}/api/projects/{pid}"
        initial = json.loads(get(bench)[2])["machines"]
        assert [(p["name"], p["default"]) for p in initial] == [("X1C", True), ("A1 mini", False)]
        first, second = [json.loads(post(bench, {"profile": "bambu_a1"})[2])["id"] for _ in range(2)]
        assert first != second
        assert [p["name"] for p in json.loads(get(bench)[2])["machines"][-2:]] == ["A1", "A1 2"]
        post(f"{project}/printer", {"machine_id": second, "process": "Strong"})
        patch(f"{bench}/{second}", {"name": "Garage", "nozzle": "0.6"})
        chosen = json.loads(get(project)[2])["printer"]
        assert (chosen["id"], chosen["label"], chosen["nozzle"], chosen["process"]) == (second, "Garage", "0.6", None)
        post(f"{bench}/default", {"id": first})
        delete(f"{bench}/{first}")
        assert json.loads(get(project)[2])["printer"]["id"] == second
        delete(f"{bench}/{second}")
        assert json.loads(get(project)[2])["printer"]["id"] == initial[0]["id"]


def test_same_model_connections_and_removal_use_machine_ids(home):
    command = [sys.executable, "-c", """
import asyncio, sys
from nurb import bambu, serve

async def reports(config):
    yield bambu.status({"gcode_state": "FINISH"}), "test"
    await asyncio.Event().wait()

bambu.reports = reports
serve.main(int(sys.argv[-1]))
"""]
    with serving(home, free_port(), command) as url:
        bench = f"{url}/api/printers"
        first, second = [json.loads(post(bench, {"profile": "bambu_h2c"})[2])["id"] for _ in range(2)]
        for key in (first, second):
            post(f"{bench}/{key}/connect", {"host": "127.0.0.1", "serial": key, "code": "test"})
        rows = json.loads(post(f"{bench}/{second}/connect", {"disconnect": True})[2])["machines"]
        assert [(p["name"], bool(p["status"])) for p in rows] == [("H2C", True), ("H2C 2", False)]
        remaining = json.loads(delete(f"{bench}/{second}")[2])["machines"]
        assert [(p["id"], p["status"]["state"]) for p in remaining] == [(first, "finished")]


def test_a_slice_in_flight_cannot_restore_a_previous_machines_estimate(home):
    from concurrent.futures import ThreadPoolExecutor

    pid, part_id = a_slab()
    with serving(home, free_port(), command=SLOW_SLICER) as url:
        bench = f"{url}/api/printers"
        post(bench, {"profile": "bambu_a1"})
        second = json.loads(post(bench, {"profile": "bambu_a1"})[2])["id"]
        with ThreadPoolExecutor(max_workers=1) as pool:
            pending = pool.submit(post, f"{url}/api/parts/{part_id}/slice", {})
            time.sleep(1.5)
            post(f"{url}/api/projects/{pid}/printer", {"machine_id": second})
            assert "settings changed" in json.loads(pending.result()[2])["error"]
        _, result = call_mcp(url, home, "get_project", {"project_id": pid})
        assert "print" not in json.loads(result)["parts"][0]["last_build"]


def test_rebuild_retires_all_plate_glbs_and_removal_resets_only_the_printer(home):
    from nurb import db, machines, workshop

    workshop.add_workshop_printer("bambu_x1c")
    workshop.add_workshop_printer("bambu_a1_mini")
    big, mini = [m["id"] for m in machines.listed()]
    conn = db.connect()
    pid = db.create_project(conn, "Slabs", folder=True)
    db.create_part(conn, pid, "slab", SLAB)
    conn.close()
    with serving(home, free_port()) as url:
        args = {"project_id": pid, "part_name": "lid"}
        source = SLAB.replace("def slab", "def lid")
        failed, text = call_mcp(url, home, "write_part_source", {**args, "source": source})
        assert not failed, text
        failed, text = call_mcp(url, home, "set_plate", {
            "project_id": pid, "parts": [{"part_name": "lid", "machine_id": mini, "count": 2}],
        })
        assert not failed, text
        path = f"{url}/api/projects/{pid}/plate"
        before = json.loads(get(path)[2])
        assert {p["machine_id"] for p in before["plates"]} == {big, mini}
        for p in before["plates"]:
            assert get(url + p["glb_url"])[0] == 200
        failed, text = call_mcp(url, home, "write_part_source", {**args, "source": source.replace("100.0", "80.0")})
        assert not failed, text
        for p in before["plates"]:
            with pytest.raises(urllib.error.HTTPError) as exc:
                get(url + p["glb_url"])
            assert exc.value.code == 404
        delete(f"{url}/api/printers/{mini}")
        after = json.loads(get(path)[2])
        assert [p["machine_id"] for p in after["plates"]] == [big]
        assert list(after["settings"]["parts"].values()) == [{"count": 2, "on": True}]


def test_library_transcript_never_starts_a_part(home):
    from nurb import db, mcp_server

    with serving(home, free_port()) as url:
        route = f"{url}/api/projects/library/messages"
        assert json.loads(get(f"{url}/api/library/messages")[2]) == []
        for role, text in [("user", "Which printers?"), ("assistant", "Two A1s")]:
            saved = json.loads(post(route, {"role": role, "content": text, "chat_id": None})[2])
            assert not saved["drafted"] and saved["part"] is None
        with pytest.raises(urllib.error.HTTPError) as bad:
            post(route, {"role": "user", "content": "clip", "new_part": True})
        assert bad.value.code == 400
        assert json.loads(get(f"{url}/api/projects")[2])["projects"] == []
        assert json.loads(get(f"{url}/api/parts?view=cards")[2])["parts"] == []
    with serving(home, free_port()) as url:
        assert [m["content"] for m in json.loads(get(f"{url}/api/library/messages")[2])] == ["Which printers?", "Two A1s"]
    with contextlib.closing(db.connect()) as conn:
        assert db.get_project(conn, db.LIBRARY_CHAT) is None
        assert mcp_server.list_projects(conn, {}, "") == mcp_server._ok({"projects": []})


def test_library_handoff_identifies_only_its_own_creation(home):
    from websockets.sync.client import connect

    origin = "1" * 32
    call = {"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": "create_project", "arguments": {}}}
    with serving(home, free_port()) as url:
        token = state_of(home)["token"]
        with connect(url.replace("http://", "ws://") + "/ws", open_timeout=10) as socket:
            post_mcp(url, call, token)
            _, answer = post_mcp(url, call, token, f"?library={origin}")
            created = json.loads(answer["result"]["content"][0]["text"])["id"]
            for _ in range(8):
                event = json.loads(socket.recv(timeout=3))
                if event["kind"] == "library_project":
                    assert event == {"kind": "library_project", "id": origin, "project_id": created, "at": event["at"]}
                    return
            pytest.fail("no library handoff")


def test_a_library_turn_is_kept_with_the_part_it_makes(home):
    """The part's own chat opens with the request and ends with the answer, once each."""

    def mcp(name, **arguments):
        call = {"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": name, "arguments": arguments}}
        answer = json.loads(post_mcp(url, call, token, f"?library={'1' * 32}")[1]["result"]["content"][0]["text"])
        return answer

    def said(project):
        return [
            (m["role"], m["content"], bool(m.get("from_library")))
            for m in json.loads(get(f"{url}/api/projects/{project}")[2])["messages"]
            if m["role"] != "event" and m["content"]
        ]

    with serving(home, free_port()) as url:
        token = state_of(home)["token"]
        library = f"{url}/api/projects/library/messages"
        post(library, {"role": "user", "content": "Which printers?"})
        post(library, {"role": "assistant", "content": "Two."})
        ask = {"role": "user", "content": "Make a cable clip", "id": "a" * 32, "agent": "claude"}
        post(library, ask)
        post(library, {"role": "assistant", "content": "I'll make that.", "agent": "claude"})
        project = mcp("create_project")["id"]
        # A draft at once, named by the request, before anything is written.
        (part,) = json.loads(get(f"{url}/api/projects/{project}")[2])["parts"]
        assert part["title"] == "Make a cable clip" and part["source"] is None
        assert said(project) == [("user", "Make a cable clip", True), ("assistant", "I'll make that.", True)]
        post(library, {"role": "assistant", "content": "How thick is the cable?", "agent": "claude"})
        assert said(project)[-1] == ("assistant", "How thick is the cable?", True)

        # The person answers in the part. Its agent is told what the library chat said, once.
        route = f"{url}/api/projects/{project}/messages"
        answer = json.loads(post(route, {"role": "user", "content": "6 mm"})[2])
        assert answer["library"]["turn"] == "a" * 32
        assert [m["content"] for m in answer["library"]["said"]] == [
            "Make a cable clip", "I'll make that.", "How thick is the cable?"
        ]
        # The library may still be on its message, which a part waits for even with nothing new said.
        assert json.loads(post(route, {"role": "user", "content": "and red"})[2])["library"] == {"turn": "a" * 32, "said": []}
        # What the library says after that is new to the part's agent at the next message.
        post(library, {"role": "assistant", "content": "Waiting for the size.", "agent": "claude"})
        later = json.loads(post(route, {"role": "user", "content": "and flat"})[2])["library"]["said"]
        assert [m["content"] for m in later] == ["Waiting for the size."]

        # Or in the library, and that turn is kept too, ahead of what it wrote.
        post(library, {"role": "user", "content": "6 mm", "agent": "claude"})
        mcp("write_part_source", project_id=project, part_name="cable_clip", source=SLAB.replace("slab", "cable_clip"))
        mcp("edit_part_source", project_id=project, part_name="cable_clip", old_string="width=100", new_string="width=101")
        post(library, {"role": "assistant", "content": "Done.", "agent": "claude"})
        assert [row for row in said(project) if row[2]][4:] == [("user", "6 mm", True), ("assistant", "Done.", True)]
        # A chat about something else goes nowhere, and a repeat of a message adds nothing.
        post(library, ask)
        post(library, {"role": "user", "content": "What's printing?"})
        post(library, {"role": "assistant", "content": "Nothing."})
        assert len([row for row in said(project) if row[2]]) == 6
        rows = json.loads(get(f"{url}/api/parts/{part['id']}/revisions")[2])["revisions"]
        assert {row["prompt"] for row in rows} == {"6 mm"}

        # A second part makes it a project. The new part hears about it, and the first only once.
        post(library, {"role": "user", "content": "Add a hook"})
        mcp("write_part_source", project_id=project, part_name="hook", source=SLAB.replace("slab", "hook"))
        assert ("Add a hook", "hook") in [
            (m["content"], m["part"]) for m in json.loads(get(f"{url}/api/projects/{project}")[2])["messages"]
        ]
        assert ("Add a hook", "cable_clip") not in [
            (m["content"], m["part"]) for m in json.loads(get(f"{url}/api/projects/{project}")[2])["messages"]
        ]
        mcp("edit_part_source", project_id=project, part_name="cable_clip", old_string="width=101", new_string="width=102")
        mcp("edit_part_source", project_id=project, part_name="hook", old_string="width=100", new_string="width=101")
        post(library, {"role": "assistant", "content": "Added."})
        kept = [(m["part"], m["content"]) for m in json.loads(get(f"{url}/api/projects/{project}")[2])["messages"]
                if m.get("from_library")][6:]
        assert sorted(kept) == [("cable_clip", "Add a hook"), ("cable_clip", "Added."), ("hook", "Add a hook"), ("hook", "Added.")]


def test_a_library_turn_in_a_project_keeps_to_the_part_it_is_about(home):
    """A new part's request comes before its first version, a size card goes to the part it
    is for, and the turn of another part's own agent is not taken over."""
    from nurb import db

    with contextlib.closing(db.connect()) as conn:
        desk = db.create_project(conn, "Desk", folder=True)
        tray = db.create_part(conn, desk, "tray", SLAB.replace("slab", "tray"))

    def mcp(tool, query="", /, **arguments):
        call = {"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": tool, "arguments": arguments}}
        return post_mcp(url, call, token, query)[1]["result"]

    size = dict(project_id=desk, unit="mm", guess_mm=5, measure="Across.", why="It has to fit.")
    with serving(home, free_port()) as url:
        token = state_of(home)["token"]
        post(f"{url}/api/projects/{desk}/messages", {"role": "user", "content": "Make a tray", "chat_id": tray})
        post(f"{url}/api/projects/library/messages", {"role": "user", "content": "Add a pen cup"})
        library = f"?library={'2' * 32}"
        mcp("write_part_source", library, project_id=desk, part_name="cup", source=SLAB.replace("slab", "cup"))
        mcp("ask_measurement", library, name="pen_width", **size)
        mcp("ask_measurement", name="tray_width", **size)
        read = json.loads(get(f"{url}/api/projects/{desk}")[2])
        cup = next(p["id"] for p in read["parts"] if p["name"] == "cup")
        (row,) = json.loads(get(f"{url}/api/parts/{cup}/revisions")[2])["revisions"]
        assert row["prompt"] == "Add a pen cup"
        asked = {m["payload"]["ask"]["name"]: m["part"] for m in read["messages"] if (m["payload"] or {}).get("type") == "ask"}
        assert asked == {"pen_width": "cup", "tray_width": "tray"}


def test_legacy_printer_actions_never_use_a_display_name_as_the_profile(home):
    from nurb import db

    with contextlib.closing(db.connect()) as conn:
        pid = db.create_project(conn, "Workshop")
    with serving(home, free_port()) as url:
        path = f"{url}/api/printers"
        x1 = json.loads(post(path, {"profile": "bambu_x1c"})[2])["id"]
        a1 = json.loads(post(path, {"profile": "bambu_a1"})[2])["id"]
        renamed = json.loads(patch(f"{path}/{a1}", {"name": "bambu_x1c"})[2])
        legacy = renamed["printers"][1]["name"]
        assert legacy == "bambu_a1"
        assert renamed["machines"][1]["name"] == "bambu_x1c"
        assert json.loads(get(path)[2])["printer_discovery"] is True
        moved = json.loads(post(f"{path}/default", {"profile": legacy})[2])
        assert moved["machines"][0]["id"] == a1
        left = json.loads(delete(f"{path}/{legacy}")[2])
        assert [m["id"] for m in left["machines"]] == [x1]
        post(path, {"profile": "bambu_x1c"})
        assert len(json.loads(get(path)[2])["printers"]) == 1
        with pytest.raises(urllib.error.HTTPError, match="409"):
            delete(f"{path}/bambu_x1c")
        assert len(json.loads(get(path)[2])["machines"]) == 2
        project = f"{url}/api/projects/{pid}/printer"
        with pytest.raises(urllib.error.HTTPError, match="409"):
            post(project, {"profile": "bambu_x1c"})
        assert json.loads(post(project, {"machine_id": x1})[2])["printer"]["id"] == x1


def test_photo_readings_stay_with_the_message_and_out_of_dimensions(home):
    from nurb import db

    conn = db.connect()
    project = db.create_project(conn, "clips", folder=True)
    part = db.create_part(conn, project, "slab", SLAB)
    other = db.create_project(conn, "elsewhere")
    conn.close()
    with serving(home, free_port()) as url:
        route = f"{url}/api/projects/{project}"
        sent = {"role": "user", "content": "copy this clip", "agent": "claude", "files": ["clip.jpg"], "chat_id": part}
        message = json.loads(post(route + "/messages", sent)[2])
        reading = {"index": 0, "sha256": "b" * 64, "opening": "left", "reader": "claude-v1"}
        body = {"id": message["id"], "readings": [reading]}
        for bad in ({"mm": 15}, {"opening": "left 15 mm"}, {"index": -1}, {"index": 1}, {"index": False}):
            with pytest.raises(urllib.error.HTTPError):
                post(route + "/photo-readings", {**body, "readings": [{**reading, **bad}]})
        with pytest.raises(urllib.error.HTTPError):
            post(f"{url}/api/projects/{other}/photo-readings", body)
        for _ in range(2):
            assert post(route + "/photo-readings", body)[0] == 200
        with pytest.raises(urllib.error.HTTPError):
            post(route + "/photo-readings", {**body, "readings": [{**reading, "opening": "right"}]})
        assert json.loads(get(route)[2])["messages"][0]["photo_readings"] == [reading]
        post(route + "/messages", {"role": "user", "chat_id": part, "content": "No, it opens to the right."})
        drawing = json.loads(post(route + "/messages", {
            **sent, "content": "Make it taller", "files": ["part.step", "drawing.pdf"],
        })[2])
        with pytest.raises(urllib.error.HTTPError):
            post(route + "/photo-readings", {**body, "id": drawing["id"]})
        post(route + "/messages", {"role": "user", "content": "It opens down", "chat_id": None})

    conn = db.connect()
    db.rename_part(conn, part, "hook")
    conn.close()
    with serving(home, free_port()) as url:
        args = {"project_id": project, "part_name": "hook"}
        failed, text = call_mcp(url, home, "get_project", args)
        assert not failed, text
        detail = json.loads(text)
        assert detail["measurements"] == []
        assert detail["photo_readings"] == [{"part": "hook", "photos": [reading], "user_opening": "right"}]
        post(f"{url}/api/projects/{project}/messages", sent)
        assert "photo_readings" not in json.loads(call_mcp(url, home, "get_project", args)[1])


def test_two_serves_that_start_in_the_same_moment_have_a_port_each():
    from nurb import serve

    first, one = serve._take_port(None)
    second, two = serve._take_port(None, remembered=first)
    with one, two:
        assert second != first
        with pytest.raises(SystemExit, match=f"port {first} is in use"):
            serve._take_port(first)
    with serve._take_port(first)[1]:
        pass  # free again, and the home that remembers it comes back to it
