"""What the engine loads before somebody sees their library and opens a design. The CAD kernel takes longer than all the rest, and an import of it at
the top of one file would bring it back into every start without a word."""

import json
import os
import subprocess
import sys

KERNEL = "build123d", "nanocct", "trimesh", "scipy"
STARTS = """
import json, os, socket, sys, threading, time, traceback, urllib.request

class Kernel:
    def find_spec(self, name, path=None, target=None):
        if name in {kernel} and not brought:
            brought.append(name + ", brought by\\n" + "".join(traceback.format_list([f for f in traceback.extract_stack() if "nurb" in f.filename])[-6:]))

brought = []
sys.meta_path.insert(0, Kernel())
from nurb import board_finding, db, serve
board_finding.ports = board_finding.mounts = list
serve.load_kernel = lambda home: None  # what comes after the library

conn = db.connect()
project = db.create_project(conn, "Shelf", folder=True)
part = db.create_part(conn, project, "shelf", "from nurb import *\\n\\n@part\\ndef shelf(width=300.0):\\n    return Box(width, 200, 18)\\n")
revision = conn.execute("SELECT current_revision_id FROM parts WHERE id = ?", (part,)).fetchone()[0]
stats = dict(bbox=[300, 200, 18], assembles=True, making=dict(printed=0, rows=[dict(how="sheet", name="Shelf", count=1, material="plywood", size=[300, 200], thick=18)]))
conn.execute("INSERT INTO build_runs (id, revision_id, status, findings, inspect_report, stats, params, overrides, glb, started_at, finished_at)"
             " VALUES (?, ?, 'ok', '[]', '[]', ?, '[]', '{{}}', ?, ?, ?)", (db.new_id(), revision, json.dumps(stats), b"glTF", db.now(), db.now()))
conn.commit(); conn.close()
with socket.socket() as free:
    free.bind(("127.0.0.1", 0))
    port = free.getsockname()[1]

def look():
    get = lambda path: json.loads(urllib.request.urlopen(f"http://127.0.0.1:{{port}}{{path}}", timeout=20).read())
    said = dict(error="the serve never answered")
    try:
        until = time.monotonic() + 40
        while time.monotonic() < until:
            try:
                get("/health")
                break
            except OSError:
                time.sleep(0.1)
        said = dict(projects=len(get("/api/projects")["projects"]), cards=[p["name"] for p in get("/api/parts?view=cards")["parts"]], opened=len(get(f"/api/projects/{{project}}")["parts"]), brought=brought)
    except Exception as exc:
        said = dict(error=repr(exc))
    print("SAID" + json.dumps(said), flush=True)
    os._exit(0)

threading.Thread(target=look, daemon=True).start()
serve.run(port)
"""


def _python(code, tmp_path):
    env = {**os.environ, "HOME": str(tmp_path), "USERPROFILE": str(tmp_path), "XDG_CONFIG_HOME": str(tmp_path / "config"), "NURB_HOME": str(tmp_path / "nurb")}
    return subprocess.run([sys.executable, "-c", code], env=env, capture_output=True, text=True, timeout=120)


def test_the_library_and_a_project_are_there_before_the_kernel(tmp_path):
    ran = _python(STARTS.format(kernel=KERNEL), tmp_path)
    line = next((line for line in ran.stdout.splitlines() if line.startswith("SAID")), None)
    assert line, ran.stderr
    assert json.loads(line[4:]) == {"projects": 1, "cards": ["shelf"], "opened": 1, "brought": []}


def test_a_kernel_that_is_broken_stops_the_next_start(tmp_path):
    """The app repairs an engine that doesn't start, and one that starts without a kernel would never be repaired."""
    broken = (
        "import pathlib, sys\nsys.modules['build123d'] = None\nfrom nurb import serve\nserve.LIBRARY_SHOWN.set()\n"
        f"home = pathlib.Path({str(tmp_path / 'nurb')!r})\nhome.mkdir(exist_ok=True)\n"
    )
    ended = _python(broken + "serve.load_kernel(home)", tmp_path)
    assert ended.returncode == 1 and "build123d" in ended.stderr
    for _ in range(2):  # the app tries twice
        started = _python(broken + "serve.run(0)", tmp_path)
        assert started.returncode == 1 and "build123d" in started.stderr.splitlines()[-1]


def test_a_word_that_is_also_a_file_is_the_word():
    import pathlib

    import nurb
    from nurb import vocabulary

    files = {file.stem for file in pathlib.Path(nurb.__file__).parent.glob("*.py")}
    words = {name for name, value in vars(vocabulary).items() if not name.startswith("_") and callable(value)}
    assert nurb._BOTH == files & words
    # Also when that file was imported long before anybody asks for the word.
    asked = "import nurb.polish, nurb.assembly\nfrom nurb import assembly, polish\nassert assembly.__name__ == 'assembly' and polish.__name__ == 'polish' and callable(polish) and callable(assembly)"
    assert subprocess.run([sys.executable, "-c", asked], capture_output=True, timeout=120).returncode == 0
