"""A big assembly keeps what a change did not touch, and that changes nothing but the time.

The rack here is made up: a frame, shelves, tags with words on them and wheels that turn, about
the shape of the assemblies people make, small enough to build in a test.
"""

import importlib
import json
import pathlib
import shutil

import pytest

from nurb import builder, built_parts, checks, clashes, db, engine_run, saved_beds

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
    """What a new build worker knows: nothing."""
    for kept in (builder._facets, assembly._built, assembly._walked, clashes._pairs, checks._KEPT, engine_run._whole, engine_run._prints, engine_run._plate_shapes, engine_run._built_now, built_parts._written):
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
    made = engine_run._build_in_process(root, "rack", overrides=overrides)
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


@pytest.fixture
def disk(tmp_path_factory, monkeypatch):
    folder = tmp_path_factory.mktemp("scratch") / ".built"  # beside the projects, never in one
    monkeypatch.setattr(built_parts, "folder", folder)
    return folder


def test_a_cold_engine_reads_the_parts_back_and_answers_the_same(rack, disk, monkeypatch):
    first = outcome(rack)
    built_parts.keep(assembly._built)
    wrote = {f: f.stat().st_mtime_ns for f in disk.iterdir()}
    assert len(wrote) == len(assembly._built) == 7  # a plate, four tags, a wheel and a pin
    built_parts.keep(assembly._built)
    assert {f: f.stat().st_mtime_ns for f in disk.iterdir()} == wrote  # nothing new, so nothing written
    forget()
    built = counted(monkeypatch)
    assert outcome(rack) == first
    assert built == ["rack"]
    # And a change on top of what was read back is what a fresh start would give.
    forget()
    change = outcome(rack, {"first": "TWO"})
    assert built == ["rack", "rack", "tag"]
    forget()
    monkeypatch.setattr(built_parts, "folder", None)
    assert outcome(rack, {"first": "TWO"}) == change


VENT = """from nurb import *

@part
def vent(size=50.0):
    return Box(size, size, 3) - grille(40, 40, 5)
"""


def built_alone(root):
    """Every part built by itself, by a worker that is gone by now."""
    for name in (*PARTS, "vent"):
        assert engine_run._build_in_process(root, name)["error"] is None
        built_parts.keep(assembly._built, engine_run._built_now)
        forget()


def test_a_plate_and_an_assembly_start_from_the_builds_there_are(rack, disk, monkeypatch):
    (rack / "parts/vent.py").write_text(VENT)
    names = [*PARTS, "vent"]
    plate = lambda target=None: engine_run._plate_in_process(rack, [(name, 2) for name in names], names, split=True, target=target)  # noqa: E731
    built = counted(monkeypatch)

    def anew(work):
        """What it comes to with nothing kept, and again with what there is: the same. Returns what was built for that."""
        with monkeypatch.context() as without:
            without.setattr(built_parts, "folder", None)
            forget()
            right = work()
        forget()
        built.clear()
        assert work() == right
        return list(built)

    assert anew(plate) == names  # nobody built them yet
    built_alone(rack)
    assert anew(plate) == []
    assert anew(lambda: outcome(rack)) == ["rack", *["tag"] * 4], "only the tags, with other words on them than their own"

    wheel = rack / "parts/wheel.py"
    wheel.write_text(wheel.read_text().replace("Cylinder(1, 10)", "Cylinder(1.2, 10)"))
    assert anew(plate) == ["wheel"]
    (rack / "system.py").write_text(SHARED.replace("3.0", "4.0"))
    assert anew(plate) == names, "any of them may read the shared file"
    built_alone(rack)
    # A vent's web follows the nozzle of the printer that the plate is for.
    wide = {"bed": (256, 256, 256), "nozzle": 0.8, "profile": None}
    assert anew(lambda: plate(wide)) == names
    (rack / "printer.toml").write_text("min_wall = 1.9\n")
    assert anew(plate) == names


def test_a_part_of_a_system_is_read_back_in_any_folder(tmp_path, disk, monkeypatch):
    """It remembers its project's folder, to look at the shared file again."""
    cobble = pathlib.Path(__file__).parents[1] / "examples/cobble"
    first, second = tmp_path / "first", tmp_path / "second"
    shutil.copytree(cobble, first)
    for name in ("tray", "fit_test"):
        assert engine_run._build_in_process(first, name)["error"] is None
        built_parts.keep(assembly._built, engine_run._built_now)
    forget()
    shutil.move(first, second)
    built = counted(monkeypatch)
    for name in ("tray", "fit_test"):
        _, shape, _ = engine_run._solid(second, name, None, None, None, None, kept=True)
        assert shape._nurb_rooms[-1] == second
    assert built == []


def test_a_kept_part_is_for_its_own_source_and_its_own_nurb(rack, disk, monkeypatch):
    outcome(rack)
    built_parts.keep(assembly._built)
    path = rack / "parts/wheel.py"
    path.write_text(path.read_text().replace("Cylinder(1, 10)", "Cylinder(1.2, 10)"))
    forget()
    built = counted(monkeypatch)
    outcome(rack)
    assert built == ["rack", "wheel"]
    forget()
    built.clear()
    monkeypatch.setattr(engine_run, "_engine", lambda: "a newer nurb")
    outcome(rack)
    assert built.count("tag") == 4 and "plate" in built


def test_a_damaged_file_is_built_over(rack, disk):
    first = outcome(rack)
    built_parts.keep(assembly._built)
    for i, file in enumerate(sorted(disk.iterdir())):
        file.write_bytes(file.read_bytes()[: 200 * i])
    forget()
    assert outcome(rack) == first
    built_parts.keep(assembly._built)
    forget()
    assert outcome(rack) == first


def test_a_kept_file_can_only_hold_parts(tmp_path):
    """A part's own code can write in this folder. What it leaves there must not run."""
    import io
    import os
    import pickle

    class Bad:
        def __reduce__(self):
            return os.mkdir, (str(tmp_path / "ran"),)

    with pytest.raises(pickle.UnpicklingError):
        built_parts._Reader(io.BytesIO(pickle.dumps(Bad()))).load()
    for name in (b"cnurb.engine_run\ntempfile\n.", b"cbuiltins\neval\n.", b"cnurb.engine_run\nbuild\n."):
        with pytest.raises(pickle.UnpicklingError):
            built_parts._Reader(io.BytesIO(name)).load()
    assert not (tmp_path / "ran").exists()


def test_a_part_that_cannot_be_written_down_is_built_again(rack, disk, monkeypatch):
    """A gear's teeth are known by the kernel's own handles, which mean nothing in a file."""
    wheel = rack / "parts/wheel.py"
    wheel.write_text("from nurb import *\n\n@part\ndef wheel():\n    return gear(teeth=12, module=1.5, thickness=4, bore=4.4)\n")
    first = outcome(rack)
    built_parts.keep(assembly._built)
    forget()
    built = counted(monkeypatch)
    assert outcome(rack) == first
    assert built == ["rack", "wheel"]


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


def test_a_copy_of_the_project_uses_what_was_built_in_the_other(rack, tmp_path_factory, monkeypatch):
    """A size is checked in a throwaway copy of the folder. Built from nothing there, a big assembly ran out of time."""
    outcome(rack)
    copy = tmp_path_factory.mktemp("project.trials") / "copy"
    shutil.copytree(rack, copy)
    path = copy / "parts/rack.py"
    path.write_text(path.read_text().replace("lift=0.0", "lift=4.0"))
    built = counted(monkeypatch)
    kept = outcome(copy)
    assert built == ["rack"]
    # What says something else there is something else.
    (copy / "system.py").write_text(SHARED.replace("WALL = 3.0", "WALL = 4.0"))
    built.clear()
    thicker = outcome(copy)
    assert "plate" in built and thicker[0] != kept[0]
    forget()
    assert outcome(copy) == thicker
    (copy / "system.py").write_text(SHARED)
    forget()
    assert outcome(copy) == kept


def test_an_assembly_inside_one_stays_with_its_folder(rack, tmp_path_factory):
    """It names the files it placed, whose cards are read later, and a copy's are gone by then."""
    (rack / "parts/room.py").write_text('from nurb import *\n\n@assembly\ndef room():\n    return [use("rack"), Pos(200, 0, 0) * use("pin")]\n')
    copy = tmp_path_factory.mktemp("project.trials") / "copy"
    shutil.copytree(rack, copy)
    for root in (copy, rack):
        shape = builder.build(root / "parts/room.py")[0]
        assert {pathlib.Path(i.path).parent.parent for i in shape._nurb_scene.instances} == {root}


def test_however_many_pieces_one_assembly_has_they_are_all_kept(rack, disk, monkeypatch):
    monkeypatch.setattr(assembly, "_KEPT", 2)
    first = outcome(rack)
    built = counted(monkeypatch)
    assert outcome(rack) == first
    assert built == ["rack"]
    # What a slider left behind goes.
    for word in "ABCDEF":
        outcome(rack, {"first": word})
    assert len(assembly._built) <= 7 + 2 + 1  # what the last one used, two more, and its own new tag


def test_values_that_are_equal_and_not_the_same_make_their_own_part(rack, disk):
    (rack / "parts/tag.py").write_text("from nurb import *\n\n@part\ndef tag(legend=1):\n    return add_text(Box(40, 12, 2), str(legend), size=6)\n")
    (rack / "parts/rack.py").write_text('from nurb import *\n\n@assembly\ndef rack():\n    return [Pos(0, i * 20, 0) * use("tag", legend=v) for i, v in enumerate((1, 1.0, True))]\n')
    volumes = {round(s.volume, 3) for s in builder.build(rack / "parts/rack.py")[0].children}
    assert len(volumes) == 3


@pytest.mark.parametrize("says, builds", [
    ("'''Goes on the plate.'''  # like plate\n", False),  # said to people, and no code can read that
    ("ON = 'plate'\n", True),  # a word in the code is enough to be careful
    ("SYSTEM = {'first': ['plate']}\n", False),  # what nurb reads as text
    ("SYSTEM = {'first': ['plate']}\nFIRST = SYSTEM['first']\n", True),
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


@pytest.mark.parametrize("files, pin, builds", [
    ({"try_out.py": "HERE = '/parts/plate.py'\n"}, "", False),  # a script of somebody's own beside the parts, which none of them names
    ({"try_out.py": "HERE = '/parts/plate.py'\n"}, "from try_out import HERE\n", True),
    ({"tools/__init__.py": "", "tools/more.py": "from tools.deep import X\n", "tools/deep.py": "X = 'plate'\n"}, "from tools.more import X\n", True),
    ({"tools/__init__.py": "X = 'plate'\n"}, "import tools\n", True),
])
def test_a_shared_file_counts_for_the_parts_that_name_it(rack, monkeypatch, files, pin, builds):
    for path, said in files.items():
        (rack / path).parent.mkdir(exist_ok=True)
        (rack / path).write_text(said)
    path = rack / "parts/pin.py"
    path.write_text(pin + path.read_text())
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


def test_the_first_build_of_a_new_worker_is_used_again(stored):
    """Looking up the kernel's version once counted as reading outside the project, and such a build is never used again."""
    conn, _, part = stored
    engine_run._stop_all()
    engine_run.run_build(conn, part)
    assert engine_run.stored_build(conn, dict(id=part)) is not None


@pytest.mark.parametrize("make, tight", [
    (lambda b: b.Box(60, 40, 3) - [b.Pos(i * 9 - 25, 0, 0) * b.Cylinder(1 + i, 9) for i in range(6)], True),
    (lambda b: b.Cone(7, 1, 12), True),
    (lambda b: b.chamfer((b.Box(30, 30, 5) - b.Cylinder(6.5, 9)).edges(), 0.4), True),
    (lambda b: b.Cylinder(20, 5), False),
    (lambda b: b.Sphere(5), False),
    (lambda b: b.Box(9, 9, 2) - b.Cylinder(0.1, 9), False),
    (lambda b: b.Cone(6, 0.5, 0.2), True),
    (lambda b: b.Box(20, 20, 6) - b.Pos(0, 0, 2.86) * b.Cone(4.4, 5.08, 0.28) - b.Cylinder(4.4, 9), True),
    (lambda b: b.Box(9, 9, 2) - b.Cylinder(0.3, 9), True),
], ids=["holes", "cone", "chamfers", "wide", "ball", "pinhole", "flat cone", "countersink", "smallest"])
def test_a_finer_mesh_is_left_out_only_where_it_is_the_same(make, tight):
    import build123d as b
    import numpy as np

    shape = make(b)
    assert builder._angle_decides(shape) == tight
    if tight:
        coarse, fine = (builder._facet(shape, t, 0.1) for t in (builder.COARSE, 0.01))
        assert np.array_equal(coarse.points, fine.points) and np.array_equal(coarse.faces, fine.faces)


def test_two_projects_with_a_part_of_one_name_keep_their_own(rack, tmp_path_factory, disk):
    """One process and one folder of kept parts here, which is more than they ever share."""
    other = tmp_path_factory.mktemp("other")
    shutil.copytree(rack, other, dirs_exist_ok=True)
    wheel = other / "parts/wheel.py"
    wheel.write_text(wheel.read_text().replace("Cylinder(1, 10)", "Cylinder(1.6, 10)"))
    mine, theirs = outcome(rack), outcome(other)
    built_parts.keep(assembly._built)
    assert mine[0] != theirs[0]
    assert outcome(rack) == mine and outcome(other) == theirs
    for forgotten in (rack, other):
        forget()  # and read back from the folder
        assert outcome(forgotten) == (mine if forgotten == rack else theirs)
    forget()
    shutil.rmtree(disk)
    assert outcome(other) == theirs


def test_the_page_hears_what_the_engine_is_doing(stored, monkeypatch):
    conn, project, part = stored
    heard = []
    monkeypatch.setattr(db, "listeners", [lambda kind, row, of: kind == "progress" and heard.append((row, of, engine_run.PROGRESS.get((of, row))))])
    engine_run.run_build(conn, part)
    assert {(row, of) for row, of, _ in heard} == {("rack", project)}
    said = [what for *_, what in heard if what]
    # How many of its parts are still to be made, and then none.
    left = [(w["done"], w["total"]) for w in said if w["doing"] == "updating"]
    assert left[0] == (4, 4) and left[-1][0] == 0 and left == sorted(left, reverse=True)
    assert {"updating", "turning"} <= {w["doing"] for w in said}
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


def test_a_shape_a_design_draws_anew_is_meshed_once(tmp_path, monkeypatch):
    """A cable that the assembly draws itself is a new shape in every build, of the same curves."""
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "desk.py").write_text(
        "from nurb import *\n\n@assembly\ndef desk(wide=60.0):\n"
        "    path = Spline((0, 0, 20), (20, 10, 30), (40, 0, 20))\n"
        "    cable = sweep(Plane(path @ 0, z_dir=path % 0) * Circle(2), path=path)\n"
        "    return [Box(wide, 40, 4), Pos(0, 0, 10) * cable]\n")
    build = lambda wide: engine_run._build_in_process(tmp_path, "desk", overrides={"wide": wide})  # noqa: E731
    meshed, mesh = [], builder._facet
    monkeypatch.setattr(builder, "_facet", lambda *a: meshed.append(1) or mesh(*a))
    forget()
    build(60.0)
    first = len(meshed)
    kept = build(61.0)
    assert kept["error"] is None and len(meshed) - first < first  # the board, and not the cable again
    forget()
    fresh = build(61.0)
    assert (kept["glb_bytes"], kept["findings"], kept["inspect"]) == (fresh["glb_bytes"], fresh["findings"], fresh["inspect"])
