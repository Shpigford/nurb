"""A big assembly keeps what a change did not touch, and that changes nothing but the time.

The rack here is made up: a frame, shelves, tags with words on them and wheels that turn, about
the shape of the assemblies people make, small enough to build in a test.
"""

import importlib
import json
import pathlib

import pytest

from nurb import builder, checks, db, engine_run, saved_beds

assembly = importlib.import_module("nurb.assembly")  # `nurb.assembly` is the decorator

SHARED = "GAP = 30.0\nWALL = 3.0\n"
PARTS = {
    "plate": """from nurb import *
from system import WALL

@part
def plate(wide=80.0, holes=4):
    body = Box(wide, 60, WALL)
    for i in range(holes):
        body -= Pos(-30 + i * 60 / max(1, holes - 1), 0, 0) * Cylinder(4, 10)
    return add_color(body, "#222222", Pos(0, 25, 1) * Box(40, 6, 1))
""",
    "tag": """from nurb import *

@part
def tag(legend="ONE"):
    body = Box(26, 12, 2)
    return add_text(body, legend, size=6)
""",
    "wheel": """from nurb import *

@part
def wheel(size=9.0):
    return Cylinder(size, 4) - Cylinder(2.2, 10) - Pos(6, 0, 0) * Cylinder(1, 10)
""",
    "pin": """from nurb import *

@part
def pin():
    return Cylinder(1.8, 12)
""",
}
RACK = """from nurb import *
from system import GAP

@assembly
def rack(shelves=4, first="ONE", turned=0, lift=0.0):
    out = [Pos(0, 0, i * GAP + (lift if i == shelves - 1 else 0)) * use("plate") for i in range(shelves)]
    for i in range(shelves):
        out.append(Pos(-20, -31, i * GAP) * Rot(90, 0, 0) * use("tag", legend=first if i == 0 else f"N{i}"))
    for i in range(2):
        at = Pos(10 + i * 24, -36, 12)
        out.append(at * Rot(90, 0, 0) * use("pin"))
        wheel = at * Rot(90, 0, 0) * use("wheel")
        out.append(hinge(wheel, axis=Axis((10 + i * 24, -36, 12), (0, -1, 0)), through=(0, 360), at=turned * 36, name=f"wheel {i}", step=36))
    return out
"""


def forget():
    for kept in (builder._facets, assembly._built, assembly._walked, checks._KEPT, engine_run._whole, engine_run._prints):
        kept.clear()


@pytest.fixture
def rack(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "system.py").write_text(SHARED)
    for name, source in {**PARTS, "rack": RACK}.items():
        (tmp_path / "parts" / f"{name}.py").write_text(source)
    forget()
    yield tmp_path
    forget()


def outcome(root, overrides=None):
    """Everything a build and a print of the rack hand over."""
    made = engine_run._build_in_process(root, "rack", overrides=overrides, defer_render=True)
    assert made["error"] is None
    bed = engine_run._print_in_process(root, "rack", overrides=overrides)
    stats = {k: v for k, v in made["stats"].items() if k != "ms"}
    return made["glb_bytes"], made["findings"], made["inspect"], json.dumps(stats), bed


CHANGES = [None, {"first": "TWO"}, {"turned": 3}, {"lift": 4.0}, {"shelves": 3}, {"first": "TWO", "turned": 3}, None]


def test_what_is_kept_gives_the_same_answer_as_starting_over(rack):
    kept = [outcome(rack, change) for change in CHANGES]
    for change, was in zip(CHANGES, kept):
        forget()
        assert outcome(rack, change) == was, change


def test_an_edit_to_any_file_a_part_reads_shows(rack):
    outcome(rack)
    for file, old, new in (
        ("parts/plate.py", "Cylinder(4, 10)", "Cylinder(5, 10)"),
        ("system.py", "WALL = 3.0", "WALL = 4.0"),
        ("parts/rack.py", "12)\n", "14)\n"),
    ):
        path = rack / file
        path.write_text(path.read_text().replace(old, new))
        kept = outcome(rack)
        forget()
        assert outcome(rack) == kept, file


@pytest.mark.parametrize("lay", [
    lambda root: engine_run._plate_in_process(root, [("knob", 1)], ["knob"]),
    lambda root: engine_run._print_in_process(root, "knob"),
    lambda root: engine_run._copies_in_process(root, "knob"),
], ids=["project plate", "print view", "copies"])
def test_a_plate_follows_the_saved_hardware(tmp_path, monkeypatch, lay):
    """An insert's pocket is cut for the size in Settings, which is outside the project."""
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    saved = tmp_path / "config" / "nurb" / "hardware.toml"
    saved.parent.mkdir(parents=True)
    root = tmp_path / "project"
    (root / "parts").mkdir(parents=True)
    (root / "parts" / "knob.py").write_text("""from nurb import *

@part
def knob():
    return Box(20, 20, 12) - fasten(Pos(0, 0, 6) * Rot(180, 0, 0), "M4")
""")
    made = []
    for hole in (5.6, 6.4, 5.6):
        saved.write_text(f'hardware = [{{kind = "insert", size = "M4", length = 6, od = 6, hole = {hole}}}]\n')
        out = lay(root)
        made.append(out["template"] if "template" in out else out["plates"][0]["glb"])
    assert made[0] != made[1] and made[0] == made[2]


def counted(monkeypatch):
    built = []
    build = builder.build
    monkeypatch.setattr(builder, "build", lambda path, *a, **k: built.append(pathlib.Path(path).stem) or build(path, *a, **k))
    return built


def test_only_what_changed_is_built_and_meshed_again(rack, monkeypatch):
    outcome(rack)
    built, meshed = counted(monkeypatch), []
    facet = builder._facet
    monkeypatch.setattr(builder, "_facet", lambda *a: meshed.append(a[1]) or facet(*a))
    outcome(rack, {"first": "TWO"})
    # Print starts from the shape that was checked, so the rack ran once. The new tag is its
    # plate and its letters, at the page's tolerance and the motion check's.
    assert built == ["rack", "tag"]
    assert 2 <= len(meshed) <= 4
    # A part the wheel never reads is somebody else's business.
    built.clear()
    path = rack / "parts/wheel.py"
    path.write_text(path.read_text().replace("Cylinder(1, 10)", "Cylinder(1.2, 10)"))
    outcome(rack)
    assert built == ["rack", "wheel"]


@pytest.mark.parametrize("says, builds", [
    ("# plate is what this goes on\n", True),  # it only talks about it, and a word is enough to be careful
    ("import importlib\n", True),
    ("NAME = 'pla' + 'te'\nimport pathlib\nREAD = (pathlib.Path(__file__).parent.parent / 'parts' / (NAME + '.py')).read_text()\n", True),
    ("# nothing\n", False),
])
def test_a_part_that_may_read_another_is_built_again_with_it(rack, monkeypatch, says, builds):
    pin = rack / "parts/pin.py"
    pin.write_text(says + pin.read_text())
    outcome(rack)
    built = counted(monkeypatch)
    plate = rack / "parts/plate.py"
    plate.write_text(plate.read_text().replace("holes=4", "holes=3"))
    outcome(rack)
    assert ("pin" in built) == builds


@pytest.fixture
def stored(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect()
    project = db.create_project(conn, "racks")
    db.create_part(conn, project, "system", SHARED, kind="module")
    for name, source in PARTS.items():
        db.create_part(conn, project, name, source)
    yield conn, project, db.create_part(conn, project, "rack", RACK)
    conn.close()


def test_the_page_hears_what_the_engine_is_doing(stored, monkeypatch):
    conn, project, part = stored
    heard = []
    monkeypatch.setattr(db, "listeners", [lambda kind, row, of: kind == "progress" and heard.append((row, of, engine_run.PROGRESS.get((of, row))))])
    engine_run.run_build(conn, part)
    assert {(row, of) for row, of, _ in heard} == {("rack", project)}
    said = [what for *_, what in heard if what]
    assert [(w["name"], w["done"], w["total"]) for w in said if w["doing"] == "building"][:1] == [("plate", 1, 4)]
    assert {"building", "turning"} <= {w["doing"] for w in said}
    assert all(1 <= w["done"] <= w["total"] for w in said if w["done"])
    assert heard[-1][2] is None and not engine_run.PROGRESS


def test_a_print_view_is_kept_across_restarts_and_only_for_the_same_nurb(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    made = {"bed": [256, 256], "pieces": [{"name": "a", "up": [0, 0, 1]}], "plates": [{"pieces": [0], "colors": [None], "glb": b"one"}, {"pieces": [], "colors": [], "glb": b"two"}]}
    assert saved_beds.find("k") is None
    saved_beds.keep("k", made)
    assert saved_beds.find("k") == made and saved_beds.find("other") is None
    monkeypatch.setattr(engine_run, "_engine", lambda: "a newer nurb")
    assert saved_beds.find("k") is None
    monkeypatch.undo()
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    monkeypatch.setattr(saved_beds, "ROOM", 1)
    saved_beds.keep("j", made)  # over the limit alone, and still what was asked for last
    assert saved_beds.find("j") == made and saved_beds.find("k") is None
