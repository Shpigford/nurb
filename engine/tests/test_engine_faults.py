"""What a build run has to survive, and what it has to remember.

Three invariants carried over from the v1 watcher, re-asserted against the v2 engine.
A kernel fault used to take the whole watcher down with it (issue #247); now the
spawned worker contains it, so the containment is asserted twice: once in process, and
once through a running `nurb serve` that has to still answer /health afterwards.
"""

import contextlib
import json
import os
import pathlib
import socket
import subprocess
import sys
import time
import urllib.request

import pytest

from nurb import db, engine_run, failures, folder, reports

SERVE = [sys.executable, "-m", "nurb.serve"]

# The same kernel call issue #247 named, reached directly: an adaptor with no curve
# dereferences null in `D0`. No Python traceback, no exception, just a dead process.
CRASHING = """from nurb import *
from nanocct.Geom2dAdaptor import Geom2dAdaptor_Curve
from nanocct.gp import gp_Pnt2d


@part
def bracket(width=40.0, draft=False):
    body = Box(width, 20, 5)
    Geom2dAdaptor_Curve().D0(0.0, gp_Pnt2d())
    return body
"""

CUBE = """from nurb import *


@part
def cube():
    return Box(10, 10, 10)
"""

PART = """from nurb import *


@part
def thing(width=40.0, depth=30.0, height=5.0):
    return Box(width, depth, height)
"""

CARD = """# thing

```toml
[part]
min_wall = 10.0

[variants.slim]
note = "Half width for the narrow rail."

[variants.slim.params]
width = 15.0

[variants.slim.part]
min_wall = 1.0
```
"""


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db")
    yield conn
    conn.close()


def run_row(conn, run_id):
    return conn.execute("SELECT * FROM build_runs WHERE id = ?", (run_id,)).fetchone()


def test_a_kernel_fault_is_an_error_and_the_next_build_still_runs(conn, capfd):
    """A segfault inside OCCT ends as one error row, not a dead process."""
    project_id = db.create_project(conn, "scratchpad")
    bracket = db.create_part(conn, project_id, "bracket", CRASHING)
    cube = db.create_part(conn, project_id, "cube", CUBE)

    run_id, result = engine_run.run_build(conn, bracket)
    row = run_row(conn, run_id)
    assert row["status"] == "error"
    assert "engine stopped" in row["error"], row["error"]
    assert result["glb_bytes"] is None
    # The crash is reported, and it happened in the part's own code, so no nurb
    # function is named: the builder under every part is not where it died.
    said = [json.loads(line.partition(reports.MARK)[2]) for line in capfd.readouterr().err.splitlines() if reports.MARK in line]
    crashed = [r for r in said if r["kind"] == "worker_crashed"]
    assert crashed and crashed[0]["tags"]["exitcode"] and "nurb_frame" not in crashed[0]["tags"]

    next_run, next_result = engine_run.run_build(conn, cube)
    assert run_row(conn, next_run)["status"] == "ok"
    assert next_result["glb_bytes"]


def test_two_builds_of_the_same_configuration_share_a_glb_hash(conn):
    """The rule an estimate hangs on. A rebuild that changed nothing must not read as
    a new shape, or the answer the user just paid a slicer for deletes itself."""
    project_id = db.create_project(conn, "scratchpad")
    thing = db.create_part(conn, project_id, "thing", PART)

    first = json.loads(run_row(conn, engine_run.run_build(conn, thing)[0])["stats"])["glb_hash"]
    again = json.loads(run_row(conn, engine_run.run_build(conn, thing)[0])["stats"])["glb_hash"]
    assert first == again

    run_id, _ = engine_run.run_build(conn, thing, overrides={"width": 15.0})
    assert json.loads(run_row(conn, run_id)["stats"])["glb_hash"] != first


def test_a_build_landing_on_a_variant_is_judged_by_that_variants_settings(conn):
    """Overrides sitting exactly on a card variant get that variant's settings, and one
    step off puts the base part's rules back."""
    project_id = db.create_project(conn, "scratchpad")
    thing = db.create_part(conn, project_id, "thing", PART, card_md=CARD)

    def rules(overrides):
        return [f["rule"] for f in engine_run.run_build(conn, thing, overrides=overrides)[1]["findings"]]

    assert "min_wall" in rules(None)  # the base card demands 10mm of a 5mm plate
    assert "min_wall" not in rules({"width": 15.0})  # the slim variant allows 1mm
    assert "min_wall" in rules({"width": 14.0})


MISSING_PACKAGE = """from nurb import *
import nonexistent_third_party_cad_pkg


@part
def thing():
    return Box(10, 10, 10)
"""


def test_a_missing_third_party_package_explains_nurbs_runtime_packages(conn):
    """Issue #448: when a part imports a package nurb does not ship, the build error
    says which packages are available instead of letting the next agent churn probing."""
    project_id = db.create_project(conn, "scratchpad")
    thing = db.create_part(conn, project_id, "thing", MISSING_PACKAGE)

    run_id, result = engine_run.run_build(conn, thing)
    row = run_row(conn, run_id)
    assert row["status"] == "error"
    assert "ModuleNotFoundError" in row["error"]
    assert "no package installer" in row["error"]
    assert "nurb (build123d)" in row["error"]
    assert "no package installer" in result["error"]
    # The app shows the person the last line, so the real error stays there.
    assert row["error"].strip().split("\n")[-1].startswith("ModuleNotFoundError")
    assert result["error"].strip().split("\n")[-1].startswith("ModuleNotFoundError")


def test_import_hint_recognizes_binary_abi_mismatches_and_ignores_ordinary_name_errors():
    abi = ImportError("dlopen(/project/shapely/_geometry.cpython-311-darwin.so): incompatible architecture")
    hint = engine_run._import_hint(abi)
    assert hint is not None
    assert "compiled extensions built for another Python version" in hint
    assert "nurb (build123d)" in hint

    ordinary = ImportError("cannot import name 'missing' from 'math'")
    assert engine_run._import_hint(ordinary) is None


# --- the same containment, through a running serve ----------------------------


def free_port():
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        return probe.getsockname()[1]


def state_of(home):
    return json.loads((home / "serve.json").read_text(encoding="utf-8"))


def get(url, timeout=10):
    with urllib.request.urlopen(url, timeout=timeout) as resp:
        return resp.status, resp.read()


def post_mcp(url, body, token):
    request = urllib.request.Request(
        f"{url}/mcp",
        data=json.dumps(body).encode(),
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream",
            "Authorization": f"Bearer {token}",
        },
    )
    with urllib.request.urlopen(request, timeout=300) as resp:
        return resp.status, json.loads(resp.read())


@contextlib.contextmanager
def serving(home, port):
    log = home / "test-serve.log"
    with open(log, "w", encoding="utf-8") as sink:
        proc = subprocess.Popen(
            [*SERVE, "--port", str(port)],
            env={**os.environ, "NURB_HOME": str(home)},
            stdout=sink,
            stderr=sink,
        )
    url = f"http://127.0.0.1:{port}"
    try:
        deadline = time.monotonic() + 60
        while time.monotonic() < deadline:
            with contextlib.suppress(Exception):
                if get(f"{url}/health", timeout=1)[0] == 200:
                    break
            assert proc.poll() is None, f"serve exited: {log.read_text()}"
            time.sleep(0.1)
        else:
            raise AssertionError(f"serve never answered /health: {log.read_text()}")
        yield url
    finally:
        proc.kill()
        proc.wait()


def test_a_kernel_fault_does_not_take_the_serve_down(tmp_path, monkeypatch):
    home = tmp_path / "home"
    home.mkdir()
    monkeypatch.setenv("NURB_HOME", str(home))
    project = tmp_path / "faulty"
    (project / "parts").mkdir(parents=True)
    (project / "parts" / "bracket.py").write_text(CRASHING, encoding="utf-8")

    conn = db.connect()
    project_id, _ = folder.import_folder(conn, project)
    db.approve_project(conn, project_id)  # a serve of its own, out of conftest's reach
    conn.close()

    with serving(home, free_port()) as url:
        status, answer = post_mcp(
            url,
            {
                "jsonrpc": "2.0",
                "id": 1,
                "method": "tools/call",
                "params": {
                    "name": "run_build",
                    "arguments": {"project_id": project_id, "part_name": "bracket"},
                },
            },
            state_of(home)["token"],
        )
        assert status == 200
        assert "engine stopped" in json.dumps(answer["result"])
        assert get(f"{url}/health")[0] == 200

    conn = db.connect(home / "nurb.db")
    try:
        row = conn.execute(
            "SELECT status, error FROM build_runs ORDER BY started_at DESC LIMIT 1"
        ).fetchone()
    finally:
        conn.close()
    assert row["status"] == "error"
    assert "engine stopped" in row["error"]


def test_a_report_from_inside_the_worker_reaches_the_serves_stderr(conn, capfd):
    """Windows starts the worker without the serve's stderr, so a report travels back with the result."""
    project_id = db.create_project(conn, "scratchpad")
    part = db.create_part(
        conn,
        project_id,
        "probe",
        "from nurb import *\nfrom nurb import reports\n\n\n@part\ndef probe(w=10.0):\n"
        "    reports.report('helper_refused', helper='nurb.test.probe', refusal='worker')\n"
        "    return Box(w, w, w)\n",
    )
    _, result = engine_run.run_build(conn, part)
    assert result["glb_bytes"] and "reports" not in result
    lines = [line for line in capfd.readouterr().err.splitlines() if line.startswith(reports.MARK)]
    assert [json.loads(line.partition(reports.MARK)[2])["tags"] for line in lines] == [{"helper": "nurb.test.probe", "refusal": "worker"}]


DIES_IN_POLISH = """import sys
from nurb import *


@part
def cube(width=10.0):
    import faulthandler
    sys.modules["nurb.polish"]._chamfer = faulthandler._sigsegv
    body = Box(width, 10, 10)
    return polish(body, body.edges(), True)
"""


# The same where build123d's own chamfer runs through `recall.step`, as in every worker that has built an assembly.
DIES_BELOW_RECALL = DIES_IN_POLISH.replace('sys.modules["nurb.polish"]._chamfer = faulthandler._sigsegv', """from build123d.topology import three_d
    from nurb import recall
    dies = eval(compile("lambda *a, **k: faulthandler._sigsegv()", three_d.__file__, "eval"), {"faulthandler": faulthandler})
    three_d.Mixin3D.chamfer = recall._kept("chamfer", dies, True, True)""")


@pytest.mark.parametrize("source", [DIES_IN_POLISH, DIES_BELOW_RECALL], ids=["polish", "below recall"])
def test_a_design_whose_polish_takes_the_kernel_down_is_built_with_its_edges_sharp(conn, capfd, source):
    """polish() leaves out an edge that can't be done, and for the person it is the same when the kernel dies on it."""
    part = db.create_part(conn, db.create_project(conn, "p"), "cube", source)
    run_id, result = engine_run.run_build(conn, part)
    assert run_row(conn, run_id)["status"] == "ok", result["error"]
    assert result["stats"]["volume"] == pytest.approx(1000)
    assert reports.MARK not in capfd.readouterr().err


def test_the_worker_outlives_a_fault_in_the_compiled_part(conn):
    project_id = db.create_project(conn, "p")
    source = "from nurb import *\nfrom nurb import _native\n\n\n@part\ndef {}(width=10.0):\n    {}\n    return Box(width, 10, 10)\n"
    good, bad = (db.create_part(conn, project_id, name, source.format(name, line)) for name, line in (("good", "pass"), ("bad", "_native.go_wrong(True)")))
    assert engine_run.run_build(conn, good)[1]["error"] is None
    worker = engine_run._WORKER.process.pid
    run_id, _ = engine_run.run_build(conn, bad)
    assert failures.said(run_row(conn, run_id)["error"]) == failures.FAULT
    assert engine_run._WORKER.process.pid == worker and engine_run._WORKER.process.is_alive()
