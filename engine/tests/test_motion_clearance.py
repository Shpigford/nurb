"""Motion clearance: a pass that misses by a tenth of a millimetre is not clear.

The intersection-volume sweep calls two faces that kiss at zero volume clear, and in
plastic that pass rubs or seizes. These tests hold the sweep to the moving gap of the
fits table (0.3mm) with geometry whose answers are worked out by hand.

The hinge fixture is a flap hinged along the x axis, swinging up and over a ceiling
slab. Its far corner (y=30, z=2) sits on radius sqrt(30^2 + 2^2) = 30.0666 at
3.814 degrees above the flap, so its height at hinge angle t is
30.0666 * sin(t + 3.814), highest at t = 86.19. With the ceiling's underside at
30.0666 + 0.1 the closest pass is 0.1mm, and the gap first drops under 0.3 when that
height reaches 30.1666 - 0.3, at t = 79.58. Past the top, both tip corners sink away
again: the lower corner (y=30, z=0) is the last over the line, at
30 * sin(t) = 29.8666, so the gap is back over 0.3 at t = 180 - 84.59 = 95.41.
"""

import importlib
import math
import re

import pytest

from nurb import builder, checks

R = math.hypot(30, 2)
LEAN = math.degrees(math.atan2(2, 30))

CEILING_ASM = '''from nurb import *


@assembly
def rig(open_deg=0.0, spare=0.1, upto=180.0):
    flap = Pos(0, 15, 1) * Box(20, 30, 2)
    flap = hinge(flap, Axis((0, 0, 0), (1, 0, 0)), through=(0, upto), at=open_deg,
                 name="flap")
    under = {r!r} + spare
    ceiling = obstacle(Pos(0, 0, under + 1) * Box(20, 80, 2), "the ceiling")
    return flap, ceiling
'''.replace("{r!r}", repr(R))

SLIDE_ASM = '''from nurb import *


@assembly
def slide(x=0.0, spare=0.1):
    drive("x", through=(0, 20), step=1)
    block = Pos(x, 0, 0) * Box(2, 2, 2)
    block.label = "the block"
    post = Pos(10, 2 + spare, 0) * Box(2, 2, 2)
    post.label = "the post"
    return block, post
'''


@pytest.fixture
def project(tmp_path):
    (tmp_path / "parts").mkdir()
    return tmp_path


def motion(project, name, text, **overrides):
    path = project / "parts" / f"{name}.py"
    path.write_text(text)
    shape, _, _ = builder.build(path, overrides=overrides or None)
    return [f for f in checks.run(shape) if f.rule == "motion"]


def span(message):
    """The poses a finding says the gap is lost between."""
    lo, hi = re.search(r"needs from (?:\w+ = )?(-?[\d.]+) to (-?[\d.]+)", message).groups()
    return float(lo), float(hi)


def inside(said, edge, toward):
    """Each edge is bisected to a tenth on the side where the gap is lost, `toward` the
    pass from the true edge, and the message rounds it to one decimal."""
    lo, hi = sorted((edge, edge + toward * 0.1))
    return lo - 0.05 <= said <= hi + 0.05


FIRST = math.degrees(math.asin((R + 0.1 - 0.3) / R)) - LEAN  # 79.58
LAST = 180 - math.degrees(math.asin((R + 0.1 - 0.3) / 30))  # 95.41


def test_a_hinge_that_misses_by_a_tenth_is_a_warning_not_a_clear_pass(project):
    found = motion(project, "rig", CEILING_ASM)
    assert len(found) == 1
    graze = found[0]
    assert graze.severity == checks.WARN
    assert "flap passes" in graze.message and "the ceiling" in graze.message
    # The walk lands every 3 degrees; the nearest walked pose, 87, clears by
    # 30.1666 - 30.0666 * sin(90.81) = 0.103.
    expected = R + 0.1 - R * math.sin(math.radians(87 + LEAN))
    assert graze.value == pytest.approx(87.0)
    gap = float(re.search(r"passes ([\d.]+)mm", graze.message).group(1))
    assert gap == pytest.approx(expected, abs=0.005)
    # The spot is between the flap's tip and the ceiling, straight over the hinge.
    assert graze.where[2] == pytest.approx(R + 0.05, abs=0.05)
    assert abs(graze.where[1]) < 2


def test_where_the_gap_is_lost_and_found_again_is_bisected_to_a_tenth_of_a_degree(project):
    found = motion(project, "rig", CEILING_ASM)
    lo, hi = span(found[0].message)
    assert inside(lo, FIRST, +1)
    assert inside(hi, LAST, -1)


@pytest.mark.parametrize("open_deg", [86.0, 120.0, 180.0])
def test_the_graze_does_not_depend_on_where_the_slider_sits(project, open_deg):
    """Posed inside the pass, or past it, the lid still brushes the ceiling on the way."""
    found = motion(project, "rig", CEILING_ASM, open_deg=open_deg)
    assert [f.severity for f in found] == [checks.WARN]
    lo, hi = span(found[0].message)
    assert inside(lo, FIRST, +1)
    assert inside(hi, LAST, -1)


def test_a_jam_reads_before_a_pass_that_rubs(project):
    """Every other part lists its failures first, and an assembly's findings do too:
    here the first hinge rubs and the second jams, and the jam still leads."""
    asm = CEILING_ASM.replace(
        "    return flap, ceiling",
        "    door = Pos(30, 15, 1) * Box(20, 30, 2)\n"
        "    door = hinge(door, Axis((30, 0, 0), (1, 0, 0)), through=(-30, 0), name=\"door\")\n"
        "    return flap, ceiling, door, obstacle(Pos(30, 15, -1.2) * Box(20, 30, 2), \"the ledge\")",
    )
    found = motion(project, "rig", asm)
    assert [f.severity for f in found] == [checks.FAIL, checks.WARN]
    assert "door jams" in found[0].message and "the ceiling" in found[1].message


def test_half_a_millimetre_to_spare_is_clearance(project):
    assert motion(project, "rig", CEILING_ASM, spare=0.5) == []


def test_closing_in_on_the_end_of_the_travel_is_the_stop_not_a_graze(project):
    """Declared to stop at 90, the flap is still under the gap when the walk ends:
    that is where it rests, the same way a door rests on its stop."""
    assert motion(project, "rig", CEILING_ASM, upto=90.0) == []


def test_contact_the_pose_already_has_is_the_joint_not_a_graze(project):
    """The flap rests on a slab it shares a hinge line with: zero gap at every pose,
    which is the knuckle, not something the motion brings it to."""
    from test_assembly import FLAP_ASM

    found = motion(project, "flap", FLAP_ASM)
    assert all(f.severity == checks.FAIL for f in found)
    assert len(found) == 2


def test_a_drive_that_slides_past_a_post_a_tenth_away_is_a_warning(project):
    found = motion(project, "slide", SLIDE_ASM)
    assert len(found) == 1
    graze = found[0]
    assert graze.severity == checks.WARN
    assert "the block passes" in graze.message and "the post" in graze.message
    # Side by side the faces are 0.1 apart, measured on the exact faces.
    gap = float(re.search(r"passes ([\d.]+)mm", graze.message).group(1))
    assert gap == pytest.approx(0.1, abs=1e-6)
    assert graze.where[1] == pytest.approx(1.05, abs=1e-6)
    # Before they overlap in x the nearest points are edge to edge, sqrt(dx^2 + 0.1^2),
    # so the gap first drops under 0.3 at x = 10 - 2 - sqrt(0.3^2 - 0.1^2).
    lo, hi = span(graze.message)
    edge = 2 + math.sqrt(0.08)  # 2.283 either side of the post's centre at x = 10
    assert inside(lo, 10 - edge, +1)
    assert inside(hi, 10 + edge, -1)


@pytest.mark.parametrize("x", [10.0, 20.0])
def test_a_drive_posed_beside_or_past_the_post_still_finds_the_pass(project, x):
    found = motion(project, "slide", SLIDE_ASM, x=x)
    assert [f.severity for f in found] == [checks.WARN]
    assert "the block passes 0.10mm from the post" in found[0].message


def test_a_drive_with_room_to_spare_is_clear(project):
    assert motion(project, "slide", SLIDE_ASM, spare=0.5) == []


def test_a_drive_poses_each_step_once_per_sweep(project):
    path = project / "parts" / "slide.py"
    path.write_text(SLIDE_ASM)
    shape, _, _ = builder.build(path)
    drive = shape._nurb_scene.drive
    pose = drive.repose
    calls = []

    def record(x):
        calls.append(x)
        return pose(x)

    drive.repose = record
    for _ in range(2):
        calls.clear()
        assert [f.rule for f in checks.run(shape) if f.rule != "not_printed"] == ["motion"]
        assert set(range(1, 21)) <= set(calls)
        assert len(calls) == len(set(calls))


def test_a_part_outside_everywhere_the_hinge_reaches_is_never_measured(monkeypatch):
    """The swept box is worked out once, so a far part costs nothing at any pose.

    `from nurb import assembly` would fetch the decorator, so the module comes by name.
    """
    from build123d import Axis, Box, Pos

    assembly = importlib.import_module("nurb.assembly")

    flap = Pos(0, 15, 1) * Box(20, 30, 2)
    near = Pos(0, 0, -3) * Box(20, 80, 2)  # under the hinge, inside its reach
    far = Pos(0, 0, 40) * Box(20, 80, 2)  # above radius 30.07, outside it
    for s, name in ((flap, "flap"), (near, "near"), (far, "far")):
        s.label = name
    scene = assembly.Scene(
        hinges=[assembly.Hinge(flap, Axis((0, 0, 0), (1, 0, 0)), 0, 180, 0, "flap", 30)],
        obstacles=[near, far],
    )
    seen = []
    hits, nears = assembly._hits, assembly._Travel.nears
    monkeypatch.setattr(assembly, "_hits", lambda m, o, *more: seen.extend(x.label for x in o) or hits(m, o, *more))
    monkeypatch.setattr(
        assembly._Travel, "nears", lambda self, t, pairs: seen.extend(self.rest[j].label for _, j in pairs) or nears(self, t, pairs)
    )
    assembly.sweep(scene)
    assert "near" in seen
    assert "far" not in seen


def test_a_drive_pair_whose_swept_boxes_stay_apart_is_dropped_once(project, monkeypatch):
    assembly = importlib.import_module("nurb.assembly")
    asked = []
    hits = assembly._drive_hits
    monkeypatch.setattr(
        assembly, "_drive_hits", lambda s, pairs, m, *snaps: asked.append(list(pairs)) or hits(s, pairs, m, *snaps)
    )
    motion(project, "slide", SLIDE_ASM.replace("Pos(10, 2 + spare, 0)", "Pos(10, 50, 0)"))
    assert asked == []  # the only pair never comes near, so nothing is ever intersected


DRAWER = '''from nurb import *


@assembly
def drawer(travel=0.0):
    drive("travel", through=(0, 20), step=1)
    stop = obstacle(Pos(20, 0, 0) * Box(4, 30, 6), "stop")
    return stop, Pos(travel, 0, 0) * use("tray")
'''

TRAY = '''from nurb import *


@part
def tray():
    return Box(20, 24, 6) - Pos(0, 0, 2) * Box(16, 20, 6)
'''


@pytest.mark.parametrize(("start", "hit"), [(0, 8.0625), (8, 8.0625), (9, 9)])
def test_drawer_jump_is_the_first_overlapping_sample(project, start, hit):
    from nurb.engine_run import _build_in_process

    (project / "parts/drawer.py").write_text(DRAWER)
    (project / "parts/tray.py").write_text(TRAY)
    result = _build_in_process(project, "drawer", overrides={"travel": start})
    assert not result["error"]
    if start == 9:
        assert "overlap already" in result["findings"][0]["message"]
        return
    track, = result["stats"]["_motion"]
    assert track["pieces"] == [0]  # the obstacle has no piece index
    assert track["positions"][-1] == hit
    assert track["states"][-1] == "overlap"
    assert track["matrices"][0][-1][3] == hit - start
    assert f"First sampled overlap at travel = {hit}" in result["findings"][0]["message"]
    assert track["positions"][-2] == 8
    assert track["states"][-2] == "touch"


def test_preview_distinguishes_a_near_miss_from_a_joint(project):
    from nurb.engine_run import _build_in_process

    (project / "parts/slide.py").write_text(SLIDE_ASM)
    track, = _build_in_process(project, "slide")["stats"]["_motion"]
    assert track["states"][10] == "near"
    assert track["states"][0] == track["states"][-1] == "clear"
    (project / "parts/rig.py").write_text(CEILING_ASM)
    hinge, = _build_in_process(project, "rig")["stats"]["_motion"]
    assert hinge["axis"] == [1, 0, 0]
    assert hinge["states"][hinge["positions"].index(87)] == "near"


def test_reverse_drawer_stops_on_the_overlap_side(project):
    from nurb.engine_run import _build_in_process

    (project / "parts/drawer.py").write_text(DRAWER.replace("Pos(20,", "Pos(0,"))
    (project / "parts/tray.py").write_text(TRAY)
    result = _build_in_process(project, "drawer", overrides={"travel": 20})
    track, = result["stats"]["_motion"]
    assert track["positions"][:2] == [11.9375, 12]
    assert track["states"][:2] == ["overlap", "touch"]
    assert track["matrices"][0][0][3] == -8.0625


def test_a_hinge_resting_on_its_stop_reports_contact(project):
    from nurb.engine_run import _build_in_process

    (project / "parts/rig.py").write_text(CEILING_ASM)
    result = _build_in_process(project, "rig", overrides={"spare": 0.0, "upto": 90 - LEAN})
    track, = result["stats"]["_motion"]
    assert track["states"][-1] == "contact"
    assert not result["findings"]


def test_exactly_the_moving_gap_is_enough(project):
    """A dial drawn 0.3 mm off its panel measures a hair less at some angles, and was told that it rubs."""
    assert motion(project, "slide", SLIDE_ASM, spare=0.3 - 1e-6) == []
    assert "passes 0.28mm" in motion(project, "slide", SLIDE_ASM, spare=0.28)[0].message
