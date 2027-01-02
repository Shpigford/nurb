"""Write docs/people/fixtures/ anew: the test projects that the app's tests and the site's tests both read.

    cd engine && uv run python ../scripts/people_fixtures.py [bench hook fixed riser box plate sheath cup tiles gadget large yard]

Every design is made up here or one of engine/examples. Everything happens in a scratch library: no person's
settings, tools or parts are read. The refused ones and the races are written by hand and stay as they are.
"""

import base64
import io
import json
import os
import pathlib
import queued
import shutil
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "people" / "fixtures"

BENCH = '''from nurb import *


@assembly
def hall_bench(length=700.0, depth=280.0, height=420.0, plywood=18.0):
    """A low bench for a hallway, cut from one sheet of plywood.

    length: from end to end
    depth: from front to back
    height: from the floor to the top of the seat
    plywood: the real thickness of the sheet
    """
    t = plywood
    seat = Pos(0, 0, height - t / 2) * Box(length, depth, t)
    x = length / 2 - 60
    legs = [Pos(s * x, 0, (height - t) / 2) * Box(t, depth, height - t) for s in (-1, 1)]
    rail = Pos(0, 0, height - t - 60) * Box(2 * x - t, t, 120)
    screws = []

    def fix(at, first, second):
        """A countersunk screw through the first piece into the second."""
        head = at * Pos(0, 0, -1.5) * Cone(2, 4.5, 3)
        hole = at * Pos(0, 0, -t / 2) * Cylinder(2.3, t + 2)
        shank = at * Pos(0, 0, -25) * Cylinder(1.5, 50)
        screws.append(made(head + shank, "bought", "#8 × 2 in flat head wood screw"))
        return first - hole - head, second - shank

    for i, s in enumerate((-1, 1)):
        for y in (-90, 90):
            seat, legs[i] = fix(Pos(s * x, y, height), seat, legs[i])
        for z in (30, 90):
            legs[i], rail = fix(Pos(s * (x + t / 2), 0, height - t - z) * Rot(0, 90 * s, 0), legs[i], rail)
    pieces = [(seat, "Seat"), (legs[0], "Leg"), (legs[1], "Leg"), (rail, "Rail")]
    return [*(made(body, "sheet", name, material="3/4 in plywood") for body, name in pieces), *screws]
'''

HOOK = '''from nurb import *


@part
def coat_hook(width=24.0, reach=45.0, height=70.0, thick=8.0, draft=False):
    """A hook for a coat, with two screw holes. Prints on its side.

    width: from side to side
    reach: how far it stands out from the wall
    height: of the plate on the wall
    thick: of the plate and the arm
    """
    plate = Pos(0, thick / 2, height / 2) * Box(width, thick, height)
    arm = Pos(0, reach / 2, thick / 2) * Box(width, reach, thick)
    tip = Pos(0, reach - thick / 2, 12) * Box(width, thick, 24)
    body = plate + arm + tip
    for z in (30, 55):
        body -= Pos(0, thick / 2, z) * Rot(90, 0, 0) * Cylinder(2.3, thick + 2)
    return body
'''

DESK = {
    "_sizes.py": '''"""What the tray and its feet share."""

FOOT = 16.0
GAP = 0.25
''',
    "tray_foot.py": '''from nurb import *

from parts._sizes import FOOT


@part
def tray_foot(height=20.0):
    """A foot that plugs into the tray from below."""
    return Pos(0, 0, height / 2) * Box(FOOT + 8, FOOT + 8, height) + Pos(0, 0, height + 2) * Box(FOOT, FOOT, 4)
''',
    "desk_riser.py": '''from nurb import *

from parts._sizes import FOOT, GAP


@assembly
def desk_riser(width=140.0, depth=90.0):
    """A small tray on four feet, to lift something off the desk."""
    tray = Pos(0, 0, 26) * Box(width, depth, 12) - Pos(0, 0, 30) * Box(width - 8, depth - 8, 8)
    feet = []
    for x in (-1, 1):
        for y in (-1, 1):
            at = Pos(x * (width / 2 - 20), y * (depth / 2 - 20), 0)
            tray -= at * Pos(0, 0, 22) * Box(FOOT + 2 * GAP, FOOT + 2 * GAP, 4.4)
            feet.append(at * use("tray_foot"))
    tray.label = "Tray"
    return [tray, *feet]
''',
}


PLATE = '''from nurb import *


@part
def shelf_plate(width=100.0, height=60.0, thickness=3.0):
    """A steel plate with four holes, ordered from a cutting service."""
    plate = Pos(0, 0, thickness / 2) * Box(width, height, thickness)
    for x in (-1, 1):
        for y in (-1, 1):
            plate -= Pos(x * (width / 2 - 12), y * (height / 2 - 12), 0) * Cylinder(3.25, 20)
    return made(plate, "ordered", "Shelf plate", material="mild steel")
'''

GADGET = '''from nurb import *
from nurb.electronics import *

PICO, AIR = known("pico"), known("air")


@assembly
def freshness():
    """A small stand with a sensor that says how warm and how damp the room is."""
    pico = device(PICO, Pos(0, 12, 6) * true_shape(PICO), called="pico", front="+Z", top="+Y")
    air = device(AIR, Pos(0, -27, 6) * true_shape(AIR), called="air", front="+Z", top="+Y")
    charger = device(known("charger"), called="charger")
    chain(pico, air)
    plug(charger, pico, {"USB": "USB", "GND": "USB GND"})
    runs(pico, "room_air", says={"fine": "The air in the room is fine.", "damp": "The air is damp, so open a window.", "check_air_plug": "The temperature sensor doesn't answer. Its plug may be loose."})
    return [use("stand"), pico, air]
'''

STAND = '''from nurb import *


@part
def stand(width=60.0, depth=70.0, thick=3.0):
    return Box(width, depth, thick)
'''

ROOM_AIR = '''"""Says every ten seconds how the air in the room is."""
import time

import air

while True:
    said = air.read()
    if said is None:
        print("state: check_air_plug")
    else:
        print("state:", "damp" if said[1] > 65 else "fine")
    time.sleep(10)
'''


def main():
    scratch = pathlib.Path(tempfile.mkdtemp(prefix="nurb-people-"))
    (scratch / "none").mkdir()
    os.environ.update(HOME=str(scratch), XDG_CONFIG_HOME=str(scratch / "config"), NURB_HOME=str(scratch / "home"), NURB_SLICER_APPLICATIONS=str(scratch / "none"))
    try:
        for name in sys.argv[1:] or PROJECTS:
            PROJECTS[name]()
    finally:
        shutil.rmtree(scratch, ignore_errors=True)


def build(name, source, *, helpers=(), programs=(), kind="part"):
    """A design built in the scratch library: (connection, part, run, stats, findings)."""
    from nurb import db, engine_run

    conn = db.connect()
    project = db.create_project(conn, name, folder=bool(helpers))
    for file, text in helpers:
        db.create_part(conn, project, file, text, kind=db.PARTS_MODULE_KIND if file[0] == "_" else "module" if file == "system" else "part")
    for file, text in programs:
        db.create_part(conn, project, file, text, kind=db.CODE_KIND)
    part = db.create_part(conn, project, name, source)
    run, told = engine_run.run_build(conn, part)
    if told["error"]:
        raise SystemExit(f"{name}: {told['error']}")
    run = conn.execute("SELECT * FROM build_runs WHERE id = ?", (run,)).fetchone()
    for found in json.loads(run["findings"]):
        print(name, found["severity"], found["message"])
    return conn, next(row for row in db.parts_of(conn, project) if row["id"] == part), run, json.loads(run["stats"]), json.loads(run["findings"])


def save(name, title, built, said, files, design=None, plan=False):
    from nurb import og, published, share

    conn, part, run, _, _ = built
    design = design or share.bundle(conn, part, run, {})
    design = published.without_notes(design)
    size = design["size_mm"]
    files = [
        ({"path": "design.json", "kind": "design"}, json.dumps(design, ensure_ascii=False).encode()),
        ({"path": "view.glb", "kind": "view"}, run["glb"]),
        ({"path": "picture.png", "kind": "picture"}, share.picture(run["glb"])),
        ({"path": "social.png", "kind": "social"}, og.card(run["glb"], title, size)),
        *files,
    ]
    if plan:
        from nurb import project_files

        page, pictures = project_files.as_page(project_files.for_anybody(project_files.read(conn, part, run)))
        if name == "gadget":  # what a longer plan has
            page["chapters"] = [{"title": "The wires", "from": 1}, {"title": "The code", "from": 7}, {"title": "Put it together", "from": 8}]
            page["steps"][6]["notes"] = [{"title": "What if no drive shows up?", "text": "Then the board has no CircuitPython yet. Put it on first, and try again."}]
        # What to buy stands in the list, once.
        said["buy"] = [{"note": "", **row} for row in page.pop("buy", [])]
        files.append(({"path": "plan.json", "kind": "plan"}, json.dumps(page, ensure_ascii=False, separators=(",", ":")).encode()))
        files += [({"path": f"steps/{one}.png", "kind": "step"}, data) for one, data in pictures.items()]
    said = {"title": title, "license": "CC-BY-4.0", "from": [], "kind": "whole", "built": False, "size_mm": size, "app": "1.49.0", **said}
    to = OUT / name
    # The videos come from nurb's page, which has the only encoder.
    files += [({"path": path, "kind": "film"}, (to / path).read_bytes()) for path in ("film.mp4", "film-dark.mp4") if (to / path).exists()]
    raw = published.write(said, files)
    shutil.rmtree(to, ignore_errors=True)
    for path, data in [("list.json", raw), *((entry["path"], data) for entry, data in files)]:
        (to / path).parent.mkdir(parents=True, exist_ok=True)
        (to / path).write_bytes(data)
    print(name, sum(len(data) for _, data in files), "bytes")


def bench():
    from PIL import Image, ImageDraw

    from nurb import cutlist, owned, sheets

    built = build("hall_bench", BENCH)
    owned.add(tools=[{"name": "Circular saw", "blade": "1/8 in"}, {"name": "Drill"}], materials=[{"name": "3/4 in plywood", "sheet": "4 x 8 ft", "thickness": "18 mm"}])
    plan = sheets.made(built[3], built[4], built[2]["glb"], owned.read())
    photo = Image.new("RGB", (480, 320), "#c9d6df")
    draw = ImageDraw.Draw(photo)
    for box in ((80, 120, 400, 140), (110, 140, 122, 250), (358, 140, 370, 250), (122, 140, 358, 190)):
        draw.rectangle(box, fill="#b98a55")
    shot = io.BytesIO()
    photo.save(shot, "JPEG", quality=80)
    piece = lambda name, count, size: {"name": name, "how": "sheet", "count": count, "material": "3/4 in plywood", "size": size, "thick": 18}
    said = {
        "about": "Two people can sit on it and pull their shoes on.\nI had half a sheet of plywood left.", "built": True, "license": "CC-BY-NC-4.0", "tools": ["Saw", "Drill"],
        "pieces": [piece("Seat", 1, [700, 280]), piece("Leg", 2, [402, 280]), piece("Rail", 1, [562, 120])],
        "buy": [{"name": "#8 × 2 in flat head wood screw", "count": 8, "note": ""}],
    }
    cut = lambda paper, called: ({"path": f"files/cut-list-{paper}.pdf", "kind": "cut-list", "label": f"Cut list, {called}", "note": "For a 4 × 8 ft sheet and a 1/8 in blade", "for": ["Seat", "Leg", "Rail"], "paper": paper}, cutlist.pdf(plan, "Hall bench", paper))
    save("bench", "Hall bench", built, said, [
        ({"path": "photos/1.jpg", "kind": "photo"}, shot.getvalue()), cut("letter", "US Letter"), cut("a4", "A4"),
        ({"path": "files/shopping.txt", "kind": "shopping", "label": "Shopping list"}, "1 sheet of 3/4 in plywood, 4 × 8 ft\n8 #8 × 2 in flat head wood screws\n".encode()),
    ], plan=True)


HOOK_SAID = {"tools": ["3D printer"], "pieces": [{"name": "Coat hook", "how": "print", "count": 1, "size": [24, 45, 70]}], "buy": [{"name": "#8 × 1-1/4 in wood screw", "count": 2, "note": "Into a stud"}]}


def hook():
    from nurb import engine_run

    built = build("coat_hook", HOOK)
    identity = engine_run.part_identity(built[0], built[1]["id"])
    save("hook", "Coat hook 🧥", built, {**HOOK_SAID, "about": "Prints on its side, so it doesn’t snap."}, [
        ({"path": f"files/coat-hook.{kind}", "kind": kind, "for": ["Coat hook"], "copies": 1}, engine_run.export_geometry(identity, kind)[0]) for kind in ("stl", "3mf")
    ], plan=True)


def fixed():
    """The same hook as its shape alone, the way a design is shared that can't come along whole."""
    from nurb import engine_run, share

    built = build("coat_hook", HOOK)
    stl = engine_run.export_geometry(engine_run.part_identity(built[0], built[1]["id"]), "stl")[0]
    design = share.fixed_copy(built[1], built[2])
    design["files"][0]["content"] = base64.b64encode(stl).decode()
    save("fixed", "Coat hook, shape only", built, {**HOOK_SAID, "kind": "fixed"}, [({"path": "files/coat-hook.stl", "kind": "stl", "for": ["Coat hook"]}, stl)], design)


def riser():
    from nurb import document, instructions

    built = build("desk_riser", DESK["desk_riser.py"], helpers=[(name[:-3], text) for name, text in DESK.items() if name != "desk_riser.py"])
    steps = instructions.assembly_plan(built[2]["glb"], "Desk riser", lambda name: name.replace("_", " ").capitalize())
    said = {
        "about": "Lifts a small speaker off the desk.", "tools": ["3D printer"], "from": [{"id": "k3F9xQ2mPa", "version": 2}, {"id": "Zb7TqW4nHc", "version": 1}],
        "pieces": [{"name": "Tray", "how": "print", "count": 1, "size": [140, 90, 12]}, {"name": "Tray foot", "how": "print", "count": 4, "size": [24, 24, 24]}],
    }
    save("riser", "Desk riser", built, said, [({"path": "files/steps.pdf", "kind": "steps", "label": "How it goes together", "for": ["Tray", "Tray foot"]}, document.pdf(instructions.drawn(steps, "Desk riser")))])


def box():
    from nurb import laser, owned

    built = build("bolt_box", (ROOT / "engine/src/nurb/starter_parts/bolt_box.py").read_text(encoding="utf-8"))
    owned.add(tools=[{"name": "Laser cutter", "takes": "15 x 12 in"}])
    plan = laser.made(built[3], built[4], built[2]["glb"], owned.read())
    names = ["Bottom", "Front", "Back", "Left", "Right"]
    said = {"tools": ["Laser cutter"], "pieces": [{"name": name, "how": "laser", "count": 1, "material": "1/8 in birch plywood", "thick": 3} for name in names], "buy": [{"name": "Wood glue", "count": 1, "note": ""}]}
    as_bytes = lambda one: one if isinstance(one, bytes) else one.encode()
    save("box", "Bolt box", built, said, [
        ({"path": f"files/sheet-{n}.svg", "kind": "svg", "label": f"Laser file, sheet {n}", "note": "The width of the cut is a guess: try it first", "number": n, "of": len(plan["sheets"]), "unit": "in"}, as_bytes(sheet["file"]))
        for n, sheet in enumerate(plan["sheets"], 1)
    ])


def plate():
    from nurb import ordered, owned, true_size

    built = build("shelf_plate", PLATE)
    unit, (row,) = ordered.made(built[3], built[4], built[2]["glb"], owned.read())
    page = true_size.pdf(row, row["outer"], row["inner"], "Shelf plate", ordered.line(row, unit), "letter")
    said = {"pieces": [{"name": "Shelf plate", "how": "ordered", "count": 1, "material": "mild steel", "size": [100, 60], "thick": 3}]}
    save("plate", "Shelf plate", built, said, [
        ({"path": "files/shelf-plate.dxf", "kind": "dxf", "for": ["Shelf plate"], "unit": unit, "copies": 1}, row["file"] if isinstance(row["file"], bytes) else row["file"].encode()),
        ({"path": "files/shelf-plate-on-paper.pdf", "kind": "true-size", "label": "At true size", "for": ["Shelf plate"], "paper": "letter"}, page),
    ])


def sheath():
    """Leather, with every file nurb makes for it."""
    from nurb import owned, project_files

    built = build("knife_sheath", (ROOT / "engine/examples/leather/parts/knife_sheath.py").read_text(encoding="utf-8"))
    owned.add(tools=[{"name": "Glowforge Pro"}])
    design = project_files.for_anybody(project_files.read(*built[:3]))
    files = [one for one in project_files.make(design)[0] if one.kind in ("true-size", "dxf", "svg", "steps")]
    pieces = [{"name": row["name"], "how": "leather", "count": len(row["pieces"]), "material": row["material"], "size": [round(v, 1) for v in row["size"]], "thick": round(row["thick"], 2)} for row in design.plans["leather"]["rows"]]
    save("sheath", "Knife sheath", built, {"pieces": pieces}, [({"path": one.path, "kind": one.kind, "label": one.label, "note": one.note, **one.about}, one.data) for one in files], plan=True)


def cup():
    """A part of a system, which says where it goes on. An older nurb has no words for that."""
    cobble = ROOT / "engine/examples/cobble"
    built = build("pen_cup", (cobble / "parts/pen_cup.py").read_text(encoding="utf-8"), helpers=[("system", (cobble / "system.py").read_text(encoding="utf-8"))])
    save("cup", "Pen cup", built, {"tools": ["3D printer"], "pieces": [{"name": "Pen cup", "how": "print", "count": 1, "size": [38, 38, 95]}]}, [])


def tiles():
    """A system: what somebody needs first in it, with pictures of its own and no plan. Its parts are projects of their own, like `cup`."""
    from PIL import Image

    from nurb import db, engine_run, share

    cobble = ROOT / "engine/examples/cobble"
    read = lambda name: (cobble / name).read_text(encoding="utf-8")  # noqa: E731
    built = build("tile", read("parts/tile.py"), helpers=[("system", read("system.py")), ("fit_test", read("parts/fit_test.py"))])
    conn, tile, run, _, _ = built
    test = next(row for row in db.parts_of(conn, tile["project_id"]) if row["name"] == "fit_test")
    tested, told = engine_run.run_build(conn, test["id"])
    if told["error"]:
        raise SystemExit(told["error"])
    tested = conn.execute("SELECT * FROM build_runs WHERE id = ?", (tested,)).fetchone()
    design = share.bundle(conn, tile, run, {})
    design["parts"].append({key: test[key] for key in ("name", "title", "source", "card_md")})
    files, pictures = [], []
    for name, row, glb in (("fit-test", test, tested["glb"]), ("tile", tile, run["glb"])):
        files.append(({"path": f"files/{name}.3mf", "kind": "3mf"}, engine_run.export_geometry(engine_run.part_identity(conn, row["id"]), "3mf")[0]))
        shot = Image.open(io.BytesIO(share.cutout(glb))).convert("RGBA")
        shot.thumbnail((480, 360))
        out = io.BytesIO()
        shot.save(out, "PNG", optimize=True)
        pictures.append(({"path": f"steps/{name}.png", "kind": "step"}, out.getvalue()))
    said = {
        "about": "Tiles that lock together on your desk, and things that stand on them.", "tools": ["3D printer"], "pieces": [{"name": "Tile", "how": "print", "count": 1, "size": [84, 84, 8]}],
        "system": {
            "whole": "desk",
            "first": [
                {"name": "The test print", "say": "Keep the number that holds without force.", "file": "files/fit-test.3mf", "picture": "fit-test", "test": True},
                {"name": "The tile", "say": "Each one is 80 × 80 mm.", "count": 6, "file": "files/tile.3mf", "sizes": [{"name": "80 × 80 mm", "file": "files/tile.3mf"}], "picture": "tile"},
                {"name": "A mat for under the tiles", "say": "You buy this one.", "link": "https://shop.example.com/mat"},
            ],
            "facts": [{"name": "Grid", "say": "80 mm tiles, a hole every 20 mm"}],
            "invented": {"by": "Ada Hoyt", "link": "https://video.example.com/watch?v=1", "label": "The video", "license": "Cobble has the MIT license, © 2023 Ada Hoyt"},
            "wishes": [{"name": "A headphone stand", "say": "Tall enough that the cable hangs free."}, {"name": "A place for a watch"}],
            "fits": {"edge": 1, "foot": 1},
        },
    }
    save("tiles", "Cobble", built, said, [*files, *pictures], design)


def gadget():
    from nurb import board_files, circuit, programs, project_files, published

    sys.path.insert(0, str(ROOT / "engine" / "tests"))
    from test_own_board import record

    ready = ROOT / "engine/src/nurb/ready"
    code = [("room_air", ROOM_AIR), ("air", (ready / "air/air.py").read_text(encoding="utf-8")), ("chain", (ready / "shared/chain.py").read_text(encoding="utf-8")), ("words", (ready / "shared/words.py").read_text(encoding="utf-8"))]
    built = build("freshness", GADGET, helpers=[("stand", STAND)], programs=code)
    told = circuit.of_part(built[0], built[1], built[3])
    files = [(name, text) for name, text in code if name in programs.needed(GADGET, dict(code))]
    files.append(("code", project_files.STARTER.format("room_air")))
    files.append((programs.WIRING, programs.wiring_py(told["programs"][0]["signals"])))
    said = {
        "about": "Tells you when to open a window.", "tools": ["3D printer"], "pieces": [{"name": "Stand", "how": "print", "count": 1, "size": [60, 70, 3]}],
        "buy": [{"name": "Raspberry Pi Pico H, with its pins already on", "count": 1, "note": ""}, {"name": "Temperature and humidity sensor, Adafruit AHT20", "count": 1, "note": "4566"}],
    }
    # The programs as they are in the design, without their comments. The wiring says itself who wrote it.
    save("gadget", "Room air", built, said, [({"path": f"code/{name}.py", "kind": "code"}, (text if name in (programs.WIRING, "code") else published.quiet(text)).encode()) for name, text in files] + [
        ({"path": "code/LICENSES.txt", "kind": "licenses", "label": "Licenses"}, b"room_air.py\n\nMIT No Attribution\n\nCopyright 2026 Ordinary Systems LLC\n"),
        ({"path": "files/circuit-board.zip", "kind": "board", "label": "Circuit board", "note": "60 × 46 mm, 2 layers, 1.6 mm thick.", "unit": "mm"}, board_files.saved(record(size=(60, 46)), "Room air", 1)),
    ], plan=True)


def large():
    """The hook with two meshes beside its design, as a design too large to have them inside is sent. One has two names."""
    import json

    from nurb import published, share

    hook = OUT / "hook"
    listed, mesh = json.loads((hook / "list.json").read_text(encoding="utf-8")), (hook / "files/coat-hook.stl").read_bytes()
    step = b"ISO-10303-21;\nHEADER;\nENDSEC;\nDATA;\n#1=CARTESIAN_POINT('',(0.,0.,0.));\nENDSEC;\nEND-ISO-10303-21;\n"
    beside = {"design/1.stl.gz": mesh, "design/2.step.gz": step}
    names = {"objects/coat_hook.stl": "design/1.stl.gz", "objects/the_same.stl": "design/1.stl.gz", "objects/coat_hook.step": "design/2.step.gz"}
    design = json.loads((hook / "design.json").read_text(encoding="utf-8")) | {"format": share.LARGE}
    design["files"] = [{"path": path, "executable": False, "file": file, "bytes": len(beside[file])} for path, file in names.items()]
    files = [({"path": "design.json", "kind": "design"}, json.dumps(design, ensure_ascii=False).encode())]
    files += [({"path": path, "kind": kind}, (hook / path).read_bytes()) for path, kind in (("view.glb", "view"), ("picture.png", "picture"), ("social.png", "social"))]
    files += [({"path": path, "kind": "mesh"}, published.packed(data)) for path, data in beside.items()]
    raw = published.write({key: listed[key] for key in ("license", "from", "kind", "built", "size_mm", "app", "tools", "pieces", "buy")} | {"title": "Coat hook with its meshes"}, files)
    for path, data in [("list.json", raw), *((entry["path"], data) for entry, data in files)]:
        out = OUT / "large" / path
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_bytes(data)


def yard():
    """A project with many designs that don't fit one another: its words and its picture, and no design in its own file."""
    from nurb import many_designs, og, published, share

    its = [OUT / name for name in ("hook", "cup")]
    drawn = many_designs.picture([share.cutout((one / "view.glb").read_bytes()) for one in its])
    said = {
        "title": "Things for a shed", "about": "What I printed for the shed so far.", "license": "CC-BY-4.0", "from": [], "kind": "whole", "built": True, "tools": ["3D printer"], "pieces": [], "buy": [],
        "system": {"whole": "set", "first": [], "facts": [], "fits": {}}, "app": "1.62.0",
    }
    files = [
        ({"path": "design.json", "kind": "design"}, json.dumps(many_designs.design(said["title"]), ensure_ascii=False).encode()),
        ({"path": "view.glb", "kind": "view"}, many_designs.view([(one / "view.glb").read_bytes() for one in its])),
        ({"path": "picture.png", "kind": "picture"}, drawn),
        ({"path": "social.png", "kind": "social"}, og.card(None, said["title"], drawn=drawn)),
    ]
    raw = published.write(said, files)
    for path, data in [("list.json", raw), *((entry["path"], data) for entry, data in files)]:
        out = OUT / "yard" / path
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_bytes(data)


PROJECTS = {"large": large, "bench": bench, "hook": hook, "fixed": fixed, "riser": riser, "box": box, "plate": plate, "sheath": sheath, "cup": cup, "tiles": tiles, "gadget": gadget, "yard": yard}


if __name__ == "__main__":
    queued.again()
    main()
