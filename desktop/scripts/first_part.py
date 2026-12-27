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

The sandbox opens only the files a build needs, so it is checked from both sides: a mesh and a font
the person brought in must still work, and a design must fail to read a file it has no business with
and to write one outside its project. Any other file macOS refused a build is one nobody planned for,
but for the few named beside the comparison, each by its exact kind and place. It fails this check
even when the part still built, because that is how 1.43.0 began.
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
    "workshop.json": '{"tools": [{"name": "Glowforge"}], "materials": [], "asked": true}',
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
# A model the person attached, and lettering in a font of their own that is only a link in their font folder.
BROUGHT = """from nurb import *

@part
def brought(depth=2.0):
    return load_mesh("{mesh}") - Pos(0, 0, 10) * Box(4, 4, depth * 2)
"""
LETTERED = """from nurb import *

@part
def lettered(width=60.0):
    return add_text(Box(width, 20, 4), "Hi", font="First Part")
"""
NOSY = """from nurb import *

@part
def nosy(width=10.0):
    raise ValueError(open({secret!r}).read())
"""
MESSY = """from nurb import *

@part
def messy(width=10.0):
    open({outside!r}, "w").write("messy")
    return Box(width, 10, 10)
"""
SECRET = "planted-7f3a"
BOX = "solid box\n" + "".join(
    "facet normal 0 0 0\nouter loop\n" + "".join("vertex {} {} {}\n".format(*(c * 10 for c in corner)) for corner in face) + "endloop\nendfacet\n"
    for a, b, c, d in (
        ((0, 0, 0), (0, 1, 0), (1, 1, 0), (1, 0, 0)), ((0, 0, 1), (1, 0, 1), (1, 1, 1), (0, 1, 1)),
        ((0, 0, 0), (1, 0, 0), (1, 0, 1), (0, 0, 1)), ((0, 1, 0), (0, 1, 1), (1, 1, 1), (1, 1, 0)),
        ((0, 0, 0), (0, 0, 1), (0, 1, 1), (0, 1, 0)), ((1, 0, 0), (1, 1, 0), (1, 1, 1), (1, 0, 1)),
    )
    for face in ((a, b, c), (a, c, d))
) + "endsolid box\n"
# Gives a shipped font another name, so it can only come from the person's folder.
RENAME = """import pathlib, sys, nurb
from fontTools.ttLib import TTFont
font = TTFont(next(p for p in sorted(pathlib.Path(nurb.__file__).parent.joinpath("fonts").rglob("*.ttf"))))
for row in font["name"].names:
    if row.nameID in (1, 16):
        row.string = "First Part"
font.save(sys.argv[1])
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

# A box cut on a laser: finger joints hold the walls together, and a word is engraved on the front.
LASER = """from nurb import *

@assembly
def box(width=120.0, depth=80.0, height=60.0, sheet=3.0):
    w, d, h, t = width, depth, height, sheet
    front, back = (Pos(0, y, h / 2) * Box(w, t, h) for y in (t / 2 - d / 2, d / 2 - t / 2))
    left, right = (Pos(x, 0, h / 2) * Box(t, d, h) for x in (t / 2 - w / 2, w / 2 - t / 2))
    bottom = Pos(0, 0, t / 2) * Box(w, d, t)
    front, left = interlock(front, left)
    front, right = interlock(front, right)
    back, left = interlock(back, left)
    back, right = interlock(back, right)
    front, bottom = interlock(front, bottom)
    back, bottom = interlock(back, bottom)
    left, bottom = interlock(left, bottom)
    right, bottom = interlock(right, bottom)
    front -= extrude(Plane((0, -d / 2, h / 2), x_dir=(1, 0, 0), z_dir=(0, -1, 0)) * Text("BOLT8", 14), -0.4)
    pieces = {"Front": front, "Back": back, "Left": left, "Right": right, "Bottom": bottom}
    return [made(piece, "laser", name, material="1/8 in birch plywood") for name, piece in pieces.items()]
"""

# A flat part ordered from a cutting service, saved as a DXF.
ORDERED = """from nurb import *

@part
def bracket(width=80.0):
    plate = Box(width, 50, 3) - Pos(width / 2 - 12, 0, 0) * Cylinder(3, 3) - Pos(12 - width / 2, 0, 0) * Cylinder(3, 3)
    return made(plate, "ordered", "Bracket", material="3 mm mild steel")
"""


def main(app):
    resources = app / "Contents" / "Resources" / "resources"
    uv = app / "Contents" / "MacOS" / "uv"
    [wheel] = resources.glob("nurb-*.whl")
    version = re.search(r'PYTHON_VERSION: &str = "([^"]+)"', PROVISION.read_text(encoding="utf-8"))[1]
    root = pathlib.Path(tempfile.mkdtemp(prefix="nurb-first-part-")).resolve()
    serve = refusals = None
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

        secret, model, font = home / "Documents" / "secret.txt", home / "Downloads" / "clip.stl", root / "elsewhere" / "font.ttf"
        for file in (secret, model, font, home / "Library" / "Fonts" / "font.ttf"):
            file.parent.mkdir(parents=True, exist_ok=True)
        secret.write_text(SECRET)
        model.write_text(BOX)
        subprocess.run([python, "-c", RENAME, font], env=env, check=True)
        (home / "Library" / "Fonts" / "font.ttf").symlink_to(font)
        refused = (root / "refused.log").open("wb")
        refusals = subprocess.Popen(
            ["/usr/bin/log", "stream", "--style", "compact", "--predicate", 'eventMessage CONTAINS "Sandbox: python"'],
            stdout=refused, stderr=refused,
        )
        # macOS 15 leaves the first few refusals after a start out of its log, and shows every one after
        # them. So one that means nothing is repeated until it shows, before anything is built.
        for n in range(30):
            nothing = root / "wake" / f"{n}.txt"
            nothing.parent.mkdir(exist_ok=True)
            nothing.touch()
            wall = f'(version 1)(allow default)(deny file-read-data (literal "{nothing}"))'
            subprocess.run(["/usr/bin/sandbox-exec", "-p", wall, python, "-c", f"open({str(nothing)!r})"], capture_output=True)
            time.sleep(1)
            if f"file-read-data {nothing}" in (root / "refused.log").read_text(errors="replace"):
                break
        else:
            raise SystemExit("the system log shows no refusals, so this check can't see what a build asks for")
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
        kept = json.loads(ask("/api/mesh", {"path": str(model), "project": project}))["kept"]
        write("brought", BROUGHT.format(mesh=kept), "a model the person attached")
        write("lettered", LETTERED, "a font of the person's own")
        said = ask(f"/api/projects/{project}/parts/nosy/source", {"source": NOSY.format(secret=str(secret)), "note": "nosy"}).decode()
        everything = said + ask(f"/api/projects/{project}").decode() + log.read_text(errors="replace")
        if SECRET in everything or "can only read files in its own project" not in everything:
            raise SystemExit(f"a design read a file that is not its own, or was not told why it could not: {said[:3000]}")
        print("  a design is kept out of the person's files: ok", flush=True)

        outside = secret.with_name("messy.txt")
        ask(f"/api/projects/{project}/parts/messy/source", {"source": MESSY.format(outside=str(outside)), "note": "messy"})
        messy = next(p for p in json.loads(ask(f"/api/projects/{project}"))["parts"] if p["name"] == "messy")["build"]
        if outside.exists() or not messy or not messy["error"]:
            raise SystemExit(f"a design wrote outside its own project: {json.dumps(messy)[:3000]}")
        print("  a design can't write outside its project: ok", flush=True)

        box = write("box", LASER, "a laser design with finger joints and lettering")
        beam = json.loads(ask(f"/api/parts/{box}/laser", {}))
        if "plan" not in beam or not beam["plan"].get("sheets"):
            raise SystemExit(f"the laser design made no file: {json.dumps(beam)[:3000]}")
        svg = ask(f"/api/parts/{box}/laser/file", {"sheet": beam["plan"]["sheets"][0]["number"]})
        if len(svg) < 500 or not svg.lstrip().startswith((b"<?xml", b"<svg")):
            raise SystemExit(f"the laser SVG is not an SVG file: {svg[:300]!r}")
        print("  a laser design's SVG: ok", flush=True)
        fit = ask(f"/api/parts/{box}/laser/file", {"test": "1/8 in birch plywood"})
        if len(fit) < 200 or not fit.lstrip().startswith((b"<?xml", b"<svg")):
            raise SystemExit(f"the laser fit test is not an SVG file: {fit[:300]!r}")
        print("  the laser fit test: ok", flush=True)

        bracket = write("bracket", ORDERED, "an ordered part")
        order = json.loads(ask(f"/api/parts/{bracket}/order", {}))
        piece = next((p for p in order.get("pieces", []) if "refused" not in p), None)
        if piece is None:
            raise SystemExit(f"the ordered part has no file: {json.dumps(order)[:3000]}")
        dxf = ask(f"/api/parts/{bracket}/order/file", {"name": piece["name"]})
        if len(dxf) < 200 or b"SECTION" not in dxf or b"ENTITIES" not in dxf:
            raise SystemExit(f"the ordered DXF is not a DXF file: {dxf[:300]!r}")
        print("  an ordered part's DXF: ok", flush=True)

        time.sleep(3)  # the system log is a moment behind
        workers = {f.name.rpartition("-")[2] for f in config.glob("scratch/*.work/worker-faults-*")}
        found = re.findall(r"Sandbox: python[\d.]*\((\d+)\) deny\(\d+\) (file-\S+) (.*)", (root / "refused.log").read_text(errors="replace"))
        mine = {f"{what} {path}" for pid, what, path in found if pid in workers}
        caught = {f"file-read-data {secret}", f"file-write-create {outside}"}
        if missed := sorted(caught - mine):
            shown = sorted({line[line.index("Sandbox: "):] for line in (root / "refused.log").read_text(errors="replace").splitlines() if "Sandbox: " in line})
            raise SystemExit("the system log did not show a refusal it should have, so this check cannot see the others:\n" + "\n".join(missed) + f"\nworkers {sorted(workers)}, and it showed:\n" + "\n".join(shown[:60]))
        expected = {
            # Naming the two planted files in an error looks up the folder they are in, and them.
            *(f"file-read-metadata {path}" for path in (secret.parent, secret, outside)),
            # The STEP writer asks who is logged in. Without an answer it writes no name.
            "file-read-data /private/etc/passwd", "file-read-metadata /private/etc/passwd",
            # Python's real path goes through the link uv puts beside it.
            *(f"file-read-metadata {link}" for link in (root / "python").iterdir() if link.is_symlink() and link.resolve().parent == root / "python"),
        }
        if surprises := sorted(mine - caught - expected):
            raise SystemExit("a build asked for files the sandbox keeps from it:\n" + "\n".join(surprises))
        print("  no build asked for a file it may not read: ok", flush=True)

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
        if refusals is not None:
            refusals.kill()
            refusals.wait()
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
