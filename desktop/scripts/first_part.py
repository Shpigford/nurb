#!/usr/bin/env python3
"""Makes a first part with the engine a built Mac app carries, before that app is published.

    python3 desktop/scripts/first_part.py path/to/nurb.app

1.43.0 went out unable to build anything for people with a connected printer: the build worker
runs inside a macOS sandbox that refuses the file holding printer logins, and a new cache read
every settings file. CI has no Mac and the test Macs had no printer, so nothing saw it.

This installs the wheel, the lock and the uv from inside the app, the way the app does on a new
computer, into a throwaway home whose settings hold what a long-time user's do, a connected
printer above all. Then it makes a part, changes it, opens Print and exports it, and does the same with an
assembly of printed, cut and bought pieces, whose Assemble steps it opens too. It opens no
window and touches nothing outside its own folder. The printer's address is this computer, where
nothing answers.
"""

import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request

PROVISION = pathlib.Path(__file__).parents[1] / "src-tauri" / "src" / "provision.rs"
SETTINGS = {
    "config.toml": 'printers = ["bambu_x1c"]\nprofile = "bambu_x1c"\n',
    "machines.toml": '[legacy-bambu_x1c]\nprofile = "bambu_x1c"\nname = "X1C"\nnozzle = "0.4"\n',
    "printers.toml": '[bambu_x1c]\nlabel = "Garage X1C"\n',
    "hardware.toml": 'hardware = [{kind = "insert", size = "M4", length = 6, od = 6, hole = 5.6}]\n',
    "printer-connections.toml": '[legacy-bambu_x1c]\nkind = "bambu"\nhost = "127.0.0.1"\nserial = "TEST0000"\ncredential = "00000000"\nfingerprint = "00"\n',
}
HOOK = """from nurb import *

@part
def hook(length={length}):
    body = Box(length, 12, 4) - Pos(length / 2 - 8, 0, 0) * Cylinder(3, 4)
    return polish(body, body.edges().group_by(Axis.Z)[-1], 0.6)
"""
STAND = """from nurb import *

@assembly
def stand(gap=30.0):
    return [use("hook"), Pos(0, gap, 0) * use("hook")]
"""
# Printed, cut and bought pieces in one assembly, which Print, Assemble and every file have to tell apart.
RACK = """from nurb import *

@assembly
def rack(plywood={plywood}):
    def screw(x):
        return Pos(x, 0, plywood) * (Pos(0, 0, -1) * Cylinder(4, 2) + Pos(0, 0, -16) * Cylinder(2, 30))
    screws = [screw(x) for x in (-40, 40)]
    panel, rail = Pos(0, 0, plywood / 2) * Box(200, 90, plywood), Pos(0, 0, -20) * Box(200, 40, 40)
    for one in screws:
        panel, rail = panel - one, rail - one
    return [
        made(panel, "sheet", "Panel", material="18 mm plywood"), made(rail, "sheet", "Rail", material="18 mm plywood"),
        *(made(one, "bought", "#8 × 1-1/4 in wood screw") for one in screws), Pos(0, 0, plywood + 2) * use("hook"),
    ]
"""


def main(app):
    resources = app / "Contents" / "Resources" / "resources"
    uv = app / "Contents" / "MacOS" / "uv"
    [wheel] = resources.glob("nurb-*.whl")
    version = re.search(r'PYTHON_VERSION: &str = "([^"]+)"', PROVISION.read_text(encoding="utf-8"))[1]
    root = pathlib.Path(tempfile.mkdtemp(prefix="nurb-first-part-")).resolve()
    serve = None
    try:
        home = root / "home"
        config = home / ".config" / "nurb"
        config.mkdir(parents=True)
        for name, text in SETTINGS.items():
            (config / name).write_text(text, encoding="utf-8")
        (root / "no-slicers").mkdir()
        env = {
            "HOME": str(home), "PATH": "/usr/bin:/bin:/usr/sbin:/sbin", "TMPDIR": str(root), "LANG": "en_US.UTF-8",
            "UV_PYTHON_INSTALL_DIR": str(root / "python"), "UV_CACHE_DIR": str(root / "uv-cache"),
            "PYTHONUTF8": "1", "PYTHONUNBUFFERED": "1", "NURB_SLICER_APPLICATIONS": str(root / "no-slicers"),
        }
        python = root / "env" / "bin" / "python"
        for step in (
            ["python", "install", version, "--no-bin"],
            ["venv", root / "env", "--python", version, "--managed-python"],
            ["pip", "sync", "--python", python, resources / "requirements.lock"],
            ["pip", "install", "--no-deps", "--python", python, wheel],
        ):
            subprocess.run([uv, "--quiet", *step], env=env, check=True)

        log = root / "serve.log"
        with log.open("wb") as sink:
            serve = subprocess.Popen([python, "-m", "nurb.serve"], env=env, stdout=sink, stderr=sink, cwd=home)
        deadline = time.monotonic() + 180
        while True:
            try:  # serve.json is written a moment before the port answers
                url = json.loads((config / "serve.json").read_text())["url"]
                urllib.request.urlopen(url + "/api/projects", timeout=10).close()
                break
            except (OSError, ValueError):
                if serve.poll() is not None or time.monotonic() > deadline:
                    raise SystemExit(f"the engine did not start:\n{log.read_text(errors='replace')[-3000:]}")
                time.sleep(0.5)

        def ask(path, sent=None):
            request = urllib.request.Request(
                url + path, None if sent is None else json.dumps(sent).encode(), {"Content-Type": "application/json"}
            )
            try:
                with urllib.request.urlopen(request, timeout=300) as answer:
                    return answer.read()
            except urllib.error.HTTPError as refused:
                raise SystemExit(f"{path} answered {refused.code}: {refused.read().decode(errors='replace')[:3000]}")

        project = json.loads(ask("/api/projects", {"name": "First part"}))["id"]

        def built(name, does):
            """The part as the app would draw it, once it has built."""
            part = next(p for p in json.loads(ask(f"/api/projects/{project}"))["parts"] if p["name"] == name)
            build = part["build"]
            if not build or build["error"] or not build["glb_url"]:
                raise SystemExit(f"{does}: did not build: {json.dumps(build)[:3000]}")
            print(f"  {does}: ok", flush=True)
            return part["id"]

        def write(name, source, does):
            said = json.loads(ask(f"/api/projects/{project}/parts/{name}/source", {"source": source, "note": does}))
            if said.get("error"):
                raise SystemExit(f"{does}: {json.dumps(said)[:3000]}")
            return built(name, does)

        hook = write("hook", HOOK.format(length=60.0), "a first part")
        write("hook", HOOK.format(length=70.0), "a change to it")
        ask(f"/api/parts/{hook}/params", {"values": {"length": 80.0}})
        built("hook", "a new size")
        stand = write("stand", STAND, "an assembly")
        write("rack", RACK.format(plywood=18.0), "a mixed assembly")
        rack = write("rack", RACK.format(plywood=15.0), "a change to it")
        for part, name in ((hook, "the part"), (stand, "the assembly"), (rack, "the mixed assembly")):
            if not json.loads(ask(f"/api/parts/{part}/print", {}))["plates"]:
                raise SystemExit(f"Print for {name} has no plate")
            print(f"  Print for {name}: ok", flush=True)
            for fmt in ("3mf", "stl", "step"):
                if len(ask(f"/api/parts/{part}/export", {"format": fmt})) < 500:
                    raise SystemExit(f"the {fmt} of {name} is empty")
                print(f"  {fmt} of {name}: ok", flush=True)
        pieces = json.loads(ask(f"/api/parts/{rack}/print", {}))["pieces"]
        if [piece["name"] for piece in pieces] != ["hook"]:
            raise SystemExit(f"Make lays out more than the print: {pieces}")
        plan = json.loads(ask(f"/api/parts/{rack}/steps", {}))
        ready = [group["title"] for group in plan["steps"][0]["groups"]]
        if ready != ["Cut 2 panels", "Print 1 part", "Buy these"]:
            raise SystemExit(f"Assemble starts with {ready}")
        for part, name in ((stand, "the assembly"), (rack, "the mixed assembly")):
            step = json.loads(ask(f"/api/parts/{part}/steps", {}))["steps"][0]
            if not ask(step["pictures"][0]["url"]) or len(ask(f"/api/parts/{part}/instructions", {})) < 500:
                raise SystemExit(f"Assemble for {name} has no picture or no PDF")
            print(f"  Assemble and its PDF for {name}: ok", flush=True)
        if (faults := [line for line in log.read_text(errors="replace").splitlines() if "nurb-report: " in line]):
            raise SystemExit("the engine reported a fault of its own:\n" + "\n".join(faults))
    finally:
        if serve is not None and serve.poll() is None:
            serve.terminate()
            try:
                serve.wait(20)
            except subprocess.TimeoutExpired:
                serve.kill()
                serve.wait()
        shutil.rmtree(root, ignore_errors=True)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]).resolve())
