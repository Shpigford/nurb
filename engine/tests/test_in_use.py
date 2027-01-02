"""A design shown the way it is used: upright on its bit of wall, with what it holds in gray, and printed as before."""

import contextlib
import io
import json
import re

import numpy as np
import pytest
import trimesh
from PIL import Image

from nurb import back, db, engine_run, in_use, inside, project_files, raster, share

WALL = 'IN_USE = {"up": "+Y", "on": "wall"}\n'
HOOK = """from nurb import *

{line}
@part
def hook(tool={tool}):
    body = Box(60, 80, 6, align=(Align.CENTER, Align.CENTER, Align.MIN)) + Pos(0, 0, 25) * Box(20, 14, 40)
    held = Pos(0, 7 + tool / 2, 30) * Box({wide}, tool, 20)
    held.label = "Your tool"
    return show_with(body, {held})
"""


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    with contextlib.closing(db.connect()) as conn:
        yield conn


def built(conn, line=WALL, tool=20, wide=50, held="held"):
    source = HOOK.format(line=line, tool=tool, wide=wide, held=held)
    project = db.create_project(conn, "Hook")
    db.set_project_file(conn, project, "objects/tool.stl", trimesh.creation.icosphere(2, 12).export(file_type="stl"))
    run, told = engine_run.run_build(conn, db.create_part(conn, project, "hook", source))
    assert told["error"] is None, told["error"]
    return conn.execute("SELECT * FROM build_runs WHERE id = ?", (run,)).fetchone(), source


def meshes(glb):
    loaded = trimesh.load(io.BytesIO(glb), file_type="glb", process=False)
    return {name: loaded.geometry[name] for name in loaded.geometry}


def test_the_line_says_what_it_can_and_nothing_else():
    assert in_use.said("x = 1") is None and in_use.said(WALL) == {"up": "+Y", "on": "wall"} and in_use.said('IN_USE = {"on": "desk"}') == {"up": "+Z", "on": "desk"}
    for wrong in ('IN_USE = {"up": "up"}', 'IN_USE = {"on": "ceiling"}', 'IN_USE = {"tilt": 3}', "IN_USE = dict(up=1)", "IN_USE = 3"):
        with pytest.raises(ValueError, match="plain line"):
            in_use.said(wrong, strict=True)
        assert in_use.said(wrong) is None
    assert in_use.said('IN_USE = {"on": "wall", "back": "+X"}')["back"] == "+X" and in_use.said('IN_USE = {"up": "+X", "back": "-X"}') is None
    for up in in_use.WAYS:  # a rotation, never a mirror, with that side up
        assert np.linalg.det(in_use.turn(up)) == pytest.approx(1) and np.allclose(in_use.turn(up) @ in_use.WAYS[up], (0, 0, 1))
    assert in_use.size([60, 80, 45], WALL) == [60, 45, 80] and in_use.size([60, 80, 45], "") == [60, 80, 45]


def test_a_hook_hangs_and_its_tool_is_gray(conn):
    run, source = built(conn)
    whole, shown = meshes(run["glb"]), meshes(in_use.scene(run["glb"], source))
    assert np.allclose(np.ptp(whole["part"].bounds, axis=0), (60, 80, 45), atol=0.1) and np.allclose(np.ptp(shown["part"].bounds, axis=0), (60, 45, 80), atol=0.1)
    assert shown["part"].is_winding_consistent and shown["part"].volume == pytest.approx(whole["part"].volume)
    tool, wall = shown["context@@1000"], shown["context@@999"]
    assert tool.metadata["look"] == {"color": in_use.GRAY} and tool.metadata["beside"] == "thing" and wall.metadata["beside"] == "place"
    # The bit of wall is right behind the plate, and looks at whoever stands in front.
    assert wall.bounds[0][1] == pytest.approx(shown["part"].bounds[1][1], abs=0.1) and (wall.face_normals @ (0, -1, 0) > 0.99).all()
    # The app stands the very same coordinates up by itself.
    assert meshes(in_use.for_app(run["glb"], source))["part"].bounds.tolist() == whole["part"].bounds.tolist()


def test_a_tool_is_whole_and_only_a_pole_is_cut_off(conn):
    run, source = built(conn)
    x0, y0, x1, y1 = in_use.told(in_use.scene(run["glb"], source))["window"]
    drill, its = built(conn, wide=250)
    told = in_use.told(in_use.scene(drill["glb"], its))
    assert not told["cut"] and np.asarray(Image.open(io.BytesIO(share.cutout(in_use.scene(drill["glb"], its)))).convert("RGBA"))[:, 3:-3, 3].max(axis=0).min() > 200, "nobody knows half a drill"
    huge, its = built(conn, wide=3000)
    told = in_use.told(in_use.scene(huge["glb"], its))
    a0, b0, a1, b1 = told["window"]
    assert {0, 2} <= set(told["cut"]) and a1 - a0 < 6 * (x1 - x0), "a long thing is cut off on both sides"
    picture = np.asarray(Image.open(io.BytesIO(share.cutout(in_use.scene(huge["glb"], its)))).convert("RGBA"))
    assert picture[:, 0, 3].max() < 60 and picture[:, -1, 3].max() < 60, "and fades out there"


def test_the_size_on_the_page_is_as_it_hangs(conn):
    """The plate is 60 wide, 80 tall and 6 thick, and the hook stands 45 off it."""
    run, source = built(conn)
    assert in_use.size((60, 80, 45), source, run["glb"]) == [60, 45, 80]
    # Modeled standing with its back to the side: what goes away from the wall is its depth.
    turned = source.replace(WALL, 'IN_USE = {"up": "+Z", "on": "wall", "back": "-X"}\n').replace("return show_with(body, held)", "return Rot(0, 0, 90) * Rot(90, 0, 0) * body")
    run, told = engine_run.run_build(conn, db.create_part(conn, db.create_project(conn, "Turned"), "hook", turned))
    row = conn.execute("SELECT * FROM build_runs WHERE id = ?", (run,)).fetchone()
    assert told["error"] is None and [round(v) for v in json.loads(row["stats"])["bbox"]] == [45, 60, 80]
    assert [round(v) for v in in_use.size((45, 60, 80), turned, row["glb"])] == [60, 45, 80]


def test_what_covers_the_thing_is_see_through(conn):
    run, source = built(conn)
    assert not in_use.of(run["glb"], source).clear
    run, source = built(conn, wide=120, held="Pos(0, -30, 25) * held, Pos(0, 0, 60) * Box(120, 140, 20)")
    use = in_use.of(run["glb"], source)
    assert use.clear and all(mesh.metadata["look"]["clear"] for name, mesh in meshes(in_use.scene(run["glb"], source)).items() if name.startswith("context"))


def test_a_scan_is_in_the_app_and_never_in_public(conn):
    run, source = built(conn, held='Pos(0, 20, 30) * scanned("tool")')
    beside = lambda glb: {mesh.metadata["beside"] for name, mesh in meshes(glb).items() if name.startswith("context")}  # noqa: E731
    assert beside(in_use.scene(run["glb"], source)) == {"thing", "place"} and beside(in_use.scene(run["glb"], source, public=True)) == {"place"}


def test_a_design_that_says_nothing_stays_as_it_is(conn):
    project = db.create_project(conn, "Box")
    source = "from nurb import *\n@part\ndef box():\n    return Box(60, 40, 20)\n"
    run, _ = engine_run.run_build(conn, db.create_part(conn, project, "box", source))
    glb = conn.execute("SELECT glb FROM build_runs WHERE id = ?", (run,)).fetchone()["glb"]
    assert in_use.scene(glb, source) is glb and in_use.for_app(glb, source) is glb


def solids(*boxes):
    """Triangles of boxes, each as (from, to)."""
    return np.concatenate([trimesh.creation.box(bounds=ends).triangles for ends in boxes])


# A plate on a rail behind it, x to the wall: its slot is wider inside than at its mouth. And the hook in front of it.
SLOTTED = [((-10, 0, 0), (-4, 40, 50)), ((-4, 0, 0), (0, 8, 50)), ((-4, 32, 0), (0, 40, 50)), ((-2, 8, 0), (0, 12, 50)), ((-2, 28, 0), (0, 32, 50))]
HOOK_OUT = ((-40, 15, 0), (-10, 25, 10))


def test_the_shape_says_which_side_is_against_the_wall():
    assert in_use.back_of(solids(*SLOTTED, HOOK_OUT)) == (0, 1)
    turned = solids(*SLOTTED, HOOK_OUT) @ np.array([[0, 1, 0], [-1, 0, 0], [0, 0, 1]])
    assert in_use.back_of(turned) == (1, 1)
    plate = ((-6, 0, 0), (0, 40, 50))
    assert in_use.back_of(solids(plate, HOOK_OUT)) == (0, 1)
    assert in_use.back_of(solids(plate), [np.array((-1, 0, 0))]) == (0, -1), "screws say it best"
    shell = [plate, ((-40, 0, 0), (-6, 2, 50)), ((-40, 38, 0), (-6, 40, 50))]
    for unsure in ([((0, 0, 0), (60, 40, 20))], [plate], shell):
        assert in_use.back_of(solids(*unsure)) is None
    # A slot in a holder as large in front as behind is a slot. In a rack that stands on the floor it was the gap round a dial.
    box = lambda deep: solids(*SLOTTED, ((-deep, 0, 0), (-10, 40, 50)))  # noqa: E731
    assert in_use.back_of(box(60)) == (0, 1) and in_use.back_of(box(230)) is None


def test_every_triangle_is_asked_at_once_and_says_what_each_ray_says():
    """`far` looks along an axis at all of them together, `inside._hits` at each by itself."""
    triangles = np.concatenate([trimesh.creation.icosphere(2, 12).triangles, solids(*SLOTTED, HOOK_OUT)])
    points = np.random.default_rng(1).uniform(-20, 30, (200, 3))
    for axis, sign in in_use.SIDES:
        hits = inside._hits(points, sign * np.eye(3)[axis], triangles)
        assert np.allclose(back.far(points, axis, sign, triangles), np.where(hits > 0.2, hits, np.inf).min(axis=1))


def test_a_holder_is_seen_from_the_front(conn):
    source = "from nurb import *\n{}@part\ndef holder():\n    return Pos(-3, 0, 0) * Box(6, 40, 50) + Pos(-20, 0, 0) * Box(30, 10, 10)\n"
    project = db.create_project(conn, "Holder")
    run, _ = engine_run.run_build(conn, db.create_part(conn, project, "holder", source.format("")))
    glb = conn.execute("SELECT glb FROM build_runs WHERE id = ?", (run,)).fetchone()["glb"]
    shown = in_use.scene(glb, source.format(""))
    assert in_use.told(shown)["from"] == [-0.7, -0.75, 0.6] and [m.bounds.tolist() for m in meshes(shown).values()] == [m.bounds.tolist() for m in meshes(glb).values()]
    picture = np.asarray(Image.open(io.BytesIO(raster.render(shown, 320, 240, "iso"))).convert("RGBA"))
    assert not np.array_equal(picture, np.asarray(Image.open(io.BytesIO(raster.render(glb, 320, 240, "iso"))).convert("RGBA")))
    # On a wall its bit of wall is behind it, and the design can say another side.
    wall = lambda line: meshes(in_use.scene(glb, source.format(line)))["context@@999"].bounds[:, 0]  # noqa: E731
    assert wall('IN_USE = {"on": "wall"}\n') == pytest.approx([0.02, 0.02], abs=0.01) and wall('IN_USE = {"on": "wall", "back": "-X"}\n') == pytest.approx([-35.02, -35.02], abs=0.01)


def test_the_print_files_do_not_turn(conn):
    line, _ = built(conn)
    without, _ = built(conn, line="")
    one, two = (engine_run.export_geometry(engine_run.part_identity(conn, conn.execute("SELECT r.part_id FROM build_runs b JOIN part_revisions r ON r.id = b.revision_id WHERE b.id = ?", (run["id"],)).fetchone()["part_id"]), "stl")[0] for run in (line, without))
    assert one == two


def test_the_steps_end_with_what_it_is_for(conn):
    from nurb import instructions, project_files, step_moves

    source = HOOK.format(line=WALL, tool=20, wide=600, held="held").replace("    held = ", "    body -= wall_screw_hole(Pos(0, 32, 6) * Rot(180, 0, 0), depth=6)\n    held = ")
    part = db.create_part(conn, db.create_project(conn, "Screwed"), "hook", source)
    run, told = engine_run.run_build(conn, part)
    assert told["error"] is None, told["error"]
    row = conn.execute("SELECT * FROM build_runs WHERE id = ?", (run,)).fetchone()
    steps = project_files.together(conn, conn.execute("SELECT * FROM parts WHERE id = ?", (part,)).fetchone(), row).steps()
    assert [step["heading"] for step in steps][-3:] == ["1", "2", "Done"] and steps[-2]["text"] == "Put your tool in its place."
    # Nobody has to get it, in any list.
    assert "tool" not in repr([steps[0]["needs"], [(step["uses"], [name for *_, name in step["hardware"]]) for step in steps]]).lower()
    # One print on a screw has a film, which ends with it, on the wall and upright.
    film, _ = step_moves.first(steps, [str(n) for n in range(len(steps))])
    beside = [film["objects"][n].get("beside") for n in film["end"]]
    assert all(re.fullmatch("#[0-9a-f]{6}", one["color"]) for one in film["objects"] if "color" in one)
    assert beside.count("thing") == 1 and beside.count("place") == 1 and "parts" in film["steps"][str(len(steps) - 2)]
    low, high = film["box"]
    assert high[2] - low[2] == pytest.approx(80 * 1.3 + 0.24 * 40, abs=12), "its plate stands"
    # While the long tool goes on, all of the hook is in the picture too, and only part of the tool.
    [look] = film["steps"][str(len(steps) - 2)]["looks"]
    plate = [[round(end, 1) for end in ends] for ends in zip(*(mesh.bounds[:, 2] for _, mesh in steps[-2]["puts"].before if "beside" not in mesh.metadata))]
    first, last = look["box"]
    assert first[2] <= min(plate[0]) + 0.1 and last[2] >= max(plate[1]) - 0.1 and last[0] - first[0] < 500
    assert step_moves.ROOM == in_use.ROOM
    # The end is the page's own picture: the long tool is cut off.
    assert steps[-1]["pictures"][0][0].used["cut"] and instructions.picture(steps[-1], 0, 300, 240, False)[:, 0, 3].max() < 60


STAND = '''from nurb import *

{line}
@assembly
def stand():
    foot = made(Pos(0, 0, 9) * Box(200, 160, 18), "sheet", "Foot", material="plywood")
    post = made(Pos(0, 0, 118) * Box(18, 60, 200), "sheet", "Post", material="plywood")
    glued(foot, post, glue="wood glue")
    return [foot, post, obstacle(Pos(0, 0, 239) * Box(150, 60, 42){name})]
'''


@pytest.mark.parametrize("name, says", [(', "Your headphones"', "Put your headphones in their place."), ("", "Put what it holds in its place.")])
def test_a_design_of_wood_ends_with_it_too(conn, name, says):
    def steps(line):
        project = db.create_project(conn, "Stand")
        part = db.create_part(conn, project, "stand", STAND.format(line=line, name=name))
        engine_run.run_build(conn, part)
        found = db.latest_ok_run(conn, part)
        return project_files.together(conn, conn.execute("SELECT * FROM parts WHERE id = ?", (part,)).fetchone(), found).steps()

    said = [step["text"] for step in steps('IN_USE = {"on": "desk"}\n')]
    assert said[-2:] == [says, "Compare yours with this picture."] and not any("eadphones" in text for text in said[:-2]), said
    # Without the line it is only there to look at, as it always was.
    assert not any("Put " in step["text"] for step in steps("")), "nobody said how it is used"


def test_a_scan_that_hides_the_thing_is_drawn_see_through():
    """A mug in its holder covers most of it, and its picture has both."""
    holder, mug = trimesh.creation.box((60, 60, 20)), trimesh.creation.icosphere(subdivisions=3, radius=45)
    glb = trimesh.Scene()
    glb.add_geometry(holder, node_name="part", geom_name="part")
    mug.metadata["placed"] = [{"kind": "shown", "name": "mug", "scan": True, "faces": len(mug.faces)}]
    glb.add_geometry(mug, node_name="context", geom_name="context")
    glb = glb.export(file_type="glb")
    shown = in_use.scene(glb, "")
    look = next(mesh for mesh in meshes(shown).values() if mesh.metadata.get("sculpted"))
    assert look.metadata["look"]["clear"]
    assert np.asarray(Image.open(io.BytesIO(raster.render(shown, 320, 240, "iso"))).convert("RGBA"))[..., 3].any()
