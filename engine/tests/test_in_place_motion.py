"""A print-in-place hinge moves in the app: what swings, how far, what it meets and the room it needs."""

import itertools
import json
import math
import pathlib
import threading
import time

import pytest
import trimesh
from build123d import Align, Axis, Box, Pos, Rot

from nurb import add_color, add_hinge, builder, engine_run, motion, print_in_place
from nurb.engine_run import _build_in_process
from nurb.inplace import JOINTS

REPO = pathlib.Path(__file__).parents[2]
FIXTURE = REPO / "docs" / "show-the-work" / "battery_box.py"
EXAMPLES = REPO / "engine" / "examples" / "hinges" / "parts"
BASE = (Align.CENTER, Align.CENTER, Align.MIN)


@pytest.fixture(autouse=True)
def recorded():
    token = JOINTS.set([])
    yield
    JOINTS.reset(token)


def leaves(leaf=30.0, thick=4.0):
    return Pos(0, -leaf / 2, 0) * Box(40, leaf, thick, align=BASE), Pos(0, leaf / 2, 0) * Box(40, leaf, thick, align=BASE)


def hinged(fixed, moving, through=(0, 180), y=0.0):
    return add_hinge(fixed, moving, Axis((0, y, 4), (1, 0, 0)), length=36, through=through)


def runs(track):
    at = 0
    for state, group in itertools.groupby(track["states"]):
        n = len(list(group))
        yield state, track["positions"][at], track["positions"][at + n - 1]
        at += n


@pytest.fixture(scope="module")
def battery_box():
    shape = builder.build(FIXTURE)[0]
    return shape, motion.swing(shape)[0]


def test_the_battery_box_closes_and_its_latch_is_not_a_jam(battery_box):
    shape, track = battery_box
    assert [state for state, *_ in runs(track)] == ["clear", "catch", "clear", "contact"]
    assert track["positions"][0] == 0 and track["positions"][-1] == 180
    catch, = track["marks"]
    assert catch["kind"] == "catch" and 178 < catch["at"] < 180
    # The catch is 0.6 deep, and the lid's arc adds a little on the way over it.
    assert 0.6 <= catch["depth"] <= 0.8
    assert track["sizes"][0] == pytest.approx(list(shape.bounding_box().size), abs=0.02)


def test_the_room_it_needs_is_what_the_exact_solids_pass_through(battery_box):
    shape, track = battery_box
    solids = shape.solids()
    lid, = track["bodies"]
    axis = Axis(track["origin"], track["axis"])
    boxes = [solids[lid].rotate(axis, t).bounding_box() for t in range(0, 181, 2)] + [solids[1 - lid].bounding_box()]
    for k, name in enumerate("XYZ"):
        room = max(getattr(b.max, name) for b in boxes) - min(getattr(b.min, name) for b in boxes)
        assert track["room"][k] == pytest.approx(room, abs=0.2)


def test_a_lid_that_meets_its_frame_stops_there_and_says_where():
    fixed, moving = leaves()
    # A post beside the hinge that the leaf's far edge comes down on.
    post = Pos(0, -20, 0) * Box(10, 4, 20, align=BASE)
    track, = motion.swing(print_in_place(*hinged(fixed + post, moving)))
    jam, = track["marks"]
    assert jam["kind"] == "jam" and track["positions"][-1] == jam["at"] < 180
    assert track["states"][-1] == "overlap"
    # The leaf's top face, 0 above the axis when it lies open, meets the post's near top edge.
    assert jam["at"] == pytest.approx(180 - math.degrees(math.atan2(16, 18)), abs=0.3)
    assert jam["where"][1] == pytest.approx(-18, abs=0.5) and jam["where"][2] == pytest.approx(20, abs=0.5)
    assert "stops at" in "\n".join(motion.said(track))


def test_a_deep_or_a_long_overlap_is_a_jam_and_a_small_bump_is_a_catch():
    def meets(depth, lo, hi):
        return lambda t: (depth, [0, 0, 0]) if lo < t < hi else None

    assert [m["kind"] for m in motion._walk(meets(0.6, 50, 52), 90, 1, None, short=8)[1]] == ["catch"]
    assert [m["kind"] for m in motion._walk(meets(2.0, 50, 52), 90, 1, None, short=8)[1]] == ["jam"]
    assert [m["kind"] for m in motion._walk(meets(0.6, 50, 70), 90, 1, None, short=8)[1]] == ["jam"]
    assert [m["kind"] for m in motion._walk(meets(0.6, 85, 99), 90, 1, None, short=8)[1]] == ["jam"]
    rows, _ = motion._walk(meets(0.6, 50, 52), -90, 1, None, short=8)
    assert rows[-1] == (-90, "clear")


def test_a_chain_of_leaves_carries_what_hangs_off_it():
    a = Pos(0, -40, 0) * Box(40, 20, 4, align=BASE)
    b = Pos(0, -20, 0) * Box(40, 20, 4, align=BASE)
    c = Pos(0, 0, 0) * Box(40, 20, 4, align=BASE)
    a, b = hinged(a, b, y=-30)
    b, c = hinged(b, c, y=-10)
    first, second = motion.swing(print_in_place(a, b, c))
    assert (first["name"], first["bodies"]) == ("hinge_1", [1, 2])
    assert (second["name"], second["bodies"]) == ("hinge_2", [2])


def test_a_part_turned_after_it_was_hinged_swings_about_its_own_hinge():
    whole = Pos(5, 6, 7) * Rot(0, 0, 90) * print_in_place(*hinged(*leaves()))
    whole._nurb_hinges = getattr(whole, "_nurb_hinges", None)
    if whole._nurb_hinges is None:
        pytest.skip("build123d dropped the mark, so there is no motion to get wrong")
    track, = motion.swing(whole)
    assert track["axis"] == pytest.approx([0, 1, 0], abs=1e-6)
    assert track["origin"][0] == pytest.approx(5, abs=1e-3)


def test_a_body_moved_after_its_hinge_has_no_motion_to_show():
    fixed, moving = hinged(*leaves())
    assert motion.swing(print_in_place(fixed, Pos(0, 3, 0) * moving)) == []


def test_a_hinged_part_in_one_color_still_says_which_body_is_which():
    whole = add_color(print_in_place(*hinged(*leaves())), "#2a5bb8")
    scene = trimesh.load(trimesh.util.wrap_as_stream(builder.to_glb(whole)), file_type="glb")
    said = {name: mesh.metadata.get("body") for name, mesh in scene.geometry.items()}
    # Both start with the color, which is all a phone or a shared page reads.
    assert said == {"color-2a5bb8-0": 0, "color-2a5bb8-0~1": 1}


def test_the_build_carries_the_motion_and_tells_the_agent(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts/clamshell.py").write_text((EXAMPLES / "clamshell.py").read_text(encoding="utf-8"), encoding="utf-8")
    result = _build_in_process(tmp_path, "clamshell")
    track, = result["stats"]["_motion"]
    json.dumps(track)
    assert track["bodies"] == [1]
    assert any(line.startswith("  motion  hinge checked from 0 to 180 deg") for line in result["inspect"])


def test_a_newer_size_calls_off_the_motion_check_of_the_one_before(tmp_path, monkeypatch):
    """The first size's shape lands, its long sweep is dropped, and the worker takes the next size."""
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts/slow.py").write_text(
        "from nurb import *\n\n@assembly\ndef slow(turn=0.0):\n"
        "    gear = Cylinder(20, 5) - Pos(8, 0, 0) * Cylinder(4, 9)\n"
        "    post = Pos(30, 0, 0) * Box(4, 4, 5)\n"
        "    return post, hinge(gear, Axis.Z, (0, 360), at=turn, step=0.05), Pos(0, 23, 0) * Box(4, 4, 5)\n"
    )
    worker = engine_run._EngineWorker(tmp_path / "scratch")
    (tmp_path / "scratch").mkdir()
    shapes, done = [], {}

    def request(turn, attempt):
        return {"op": "build", "scratch_root": str(tmp_path), "part_name": "slow", "overrides": {"turn": turn},
                "early": True, "on_shape": shapes.append, "attempt": attempt}

    try:
        first = threading.Thread(target=lambda: done.update(a=worker.run(request(1.0, "one"), 100)))
        first.start()
        while not shapes and first.is_alive():
            time.sleep(0.02)
        assert shapes and first.is_alive(), done
        assert not worker.call_off("another")
        since = time.monotonic()
        assert worker.call_off("one")
        first.join(20)
        assert time.monotonic() - since < 3
        assert done["a"]["unwanted"] and done["a"]["glb_bytes"] is None
        assert not worker.call_off("one")  # nothing is running
        # A call that lands late is about a build that is over, never about the next one.
        worker.connection.send({"call_off": worker.trying[1]})
        (tmp_path / "parts/slow.py").write_text((tmp_path / "parts/slow.py").read_text().replace("0.05", "30"))
        after = worker.run(request(2.0, "two"), 100)
        assert after["glb_bytes"] and not after.get("unwanted") and after["stats"]["_motion"]
    finally:
        worker._stop()


def test_a_declared_snap_in_an_assembly_clicks_and_a_bare_bump_still_jams(tmp_path):
    """The same slide past the same hook: once with the hook a snap, once a plain bump."""
    (tmp_path / "parts").mkdir()
    arm = "from nurb import *\n\n@part\ndef clip():\n    arm, _ = snap_arm(30, depth=0.6)\n    return Pos(-5, 0, 3) * Box(10, 20, 6) + arm\n"
    (tmp_path / "parts/clip.py").write_text(arm)
    (tmp_path / "parts/bump.py").write_text(
        arm.replace("def clip", "def bump").replace("snap_arm(30, depth=0.6)", "snap_arm(30, depth=0.6, on_this_part=False)"))
    kinds = {}
    for name in ("clip", "bump"):
        (tmp_path / "parts/slide.py").write_text(
            "from nurb import *\n\n@assembly\ndef slide(travel=0.0):\n    drive('travel', (0, 12), step=0.5)\n"
            f"    return use('{name}'), Pos(36 - travel, 2 + 0.05 + 2, 3) * Box(2, 4, 6)\n")
        result = _build_in_process(tmp_path, "slide")
        assert not result["error"], result["error"]
        track, = result["stats"]["_motion"]
        kinds[name] = ([m["kind"] for m in track["marks"]], [f["severity"] for f in result["findings"] if f["rule"] == "motion"], track["states"])
        if name == "clip":
            # Built, or left, with the hook buried in the block: a snap only passes, it never rests there.
            stuck = _build_in_process(tmp_path, "slide", overrides={"travel": 6.5})
            assert [f["severity"] for f in stuck["findings"] if f["rule"] == "motion"] == ["fail"]
            slide = tmp_path / "parts/slide.py"
            slide.write_text(slide.read_text().replace("(0, 12)", "(0, 7)"))
            short = _build_in_process(tmp_path, "slide")
            assert [f["severity"] for f in short["findings"] if f["rule"] == "motion"] == ["fail"]
            track, = short["stats"]["_motion"]
            assert [m["kind"] for m in track["marks"]] == ["jam"] and track["states"][-1] == "overlap"
            assert track["marks"][0]["at"] == pytest.approx(5.19, abs=0.1)
    assert kinds["clip"][0] == ["catch"] and "fail" not in kinds["clip"][1] and "catch" in kinds["clip"][2]
    assert kinds["bump"][0] == ["jam"] and "fail" in kinds["bump"][1]


@pytest.mark.parametrize("turn", [30, 45])
def test_a_latch_is_as_deep_whichever_way_the_hinge_points(battery_box, turn):
    """The same box turned on the bed says the same thing about its latch."""
    shape, track = battery_box
    turned = Rot(0, 0, turn) * shape
    turned._nurb_hinges = shape._nurb_hinges
    again, = motion.swing(turned)
    (was,), (now,) = track["marks"], again["marks"]
    assert now["kind"] == "catch"
    assert now["depth"] == pytest.approx(was["depth"], abs=0.03) and now["at"] == pytest.approx(was["at"], abs=0.3)


def test_a_loose_body_is_left_out_and_said_so():
    fixed, moving = leaves()
    peg = Pos(0, 20, 6) * Box(4, 4, 4, align=BASE) + Pos(0, 20, 0) * Box(2, 2, 6, align=BASE)
    moving -= Pos(0, 20, -1) * Box(3, 3, 8, align=BASE)
    track, = motion.swing(print_in_place(*hinged(fixed, moving), peg))
    assert track["loose"] == 1 and not track["marks"]
    assert "1 loose body left out" in "\n".join(motion.said(track))


def test_an_open_shape_beside_a_hinge_does_not_cost_the_other_checks(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts/rig.py").write_text(
        "from nurb import *\nfrom build123d import Shell\n\n@assembly\ndef rig(swing=0.0):\n"
        "    cup = Shell(Pos(60, 0, 0) * Box(10, 10, 10).faces().sort_by(Axis.Z)[:-1])\n"
        "    return Box(20, 20, 4), hinge(Pos(0, 21, 0) * Box(20, 20, 4), Axis((0, 10.5, 2), (1, 0, 0)), (0, 90), at=swing), cup\n")
    result = _build_in_process(tmp_path, "rig")
    assert not [f for f in result["findings"] if f["rule"] == "check"], result["findings"]
    assert result["stats"]["_motion"][0]["room"][2] > 20


def test_only_a_size_being_tried_can_be_called_off():
    """A share or a download at the same size gives no attempt, so nothing can name it."""
    worker = engine_run._EngineWorker()
    worker.trying = (None, 3)
    assert not worker.call_off(None) and not worker.call_off("late")
