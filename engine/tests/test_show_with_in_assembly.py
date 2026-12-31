"""What show_with() puts beside a piece in an assembly is there like an obstacle(): drawn once, where its piece is, and never printed."""

import json

import pytest

from nurb import engine_run

HOOK = '''from nurb import *

@part
def hook():
    """Hook."""
    return Box(20, 40, 10)
'''
WALL = '''from nurb import *

@assembly
def wall(turn=30.0):
    """Tool wall."""
    hammer = Pos(0, 0, 30) * Box(10, 90, 12)
    hammer.label = "Your hammer"
    hook = use("hook")
    {end}
'''


def built(tmp_path, end, hook=HOOK):
    parts = tmp_path / "parts"
    parts.mkdir(exist_ok=True)
    (parts / "hook.py").write_text(hook)
    (parts / "wall.py").write_text(WALL.format(end=end))
    return engine_run._build_in_process(tmp_path, "wall")


def things(result):
    """Where the middle of each thing that is only shown is, in the picture's own rows."""
    from nurb import in_use

    assert result["error"] is None, result.get("traceback")
    loaded, out = in_use._open(result["glb_bytes"]), []
    for node in loaded.graph.nodes_geometry:
        mesh, at = in_use._triangles(loaded, node), 0
        for row in mesh.metadata.get("placed") or []:
            if row.get("kind") == "obstacle":
                points = mesh.triangles[at : at + row["faces"]].reshape(-1, 3)
                out.append((row["name"], tuple(((points.min(0) + points.max(0)) / 2).round(1))))
            at += row["faces"]
    return sorted(out)


OBSTACLE = 'return hook, obstacle(hammer, "Your hammer")'


@pytest.mark.parametrize("end", ["return show_with(hook, hammer)", "pieces = [hook]; pieces[-1] = show_with(pieces[-1], hammer); return pieces", "return show_with([hook], hammer)", "return show_with(hook, hammer), hammer"])
def test_it_is_the_same_as_an_obstacle(tmp_path, end):
    """The picture, the lists, the checks and what prints, so whatever keeps obstacles out of something keeps these out too."""
    with_it, plain = built(tmp_path, end), built(tmp_path, OBSTACLE)
    assert len(things(plain)) == 1 and with_it["glb_bytes"] == plain["glb_bytes"] and with_it["findings"] == plain["findings"]
    stats = [json.loads(json.dumps(one["stats"], default=str)) for one in (with_it, plain)]
    for one in stats:
        one.pop("ms", None)
    assert stats[0] == stats[1]


@pytest.mark.parametrize("end, where", [
    ("return Pos(100, 0, 0) * show_with(hook, hammer)", [(100, 0, 30)]),
    ("held = show_with(hook, hammer); return held, Pos(100, 0, 0) * held", [(0, 0, 30), (100, 0, 30)]),
    ("return hinge(show_with(hook, hammer), Axis.X, through=(0, 90), at=90)", [(0, -30, 0)]),
    ("drive('turn', through=(0, 90)); return Rot(turn + 60, 0, 0) * show_with(hook, hammer)", [(0, -30, 0)]),
    ("return show_with(hook, hammer) - Pos(10, 0, 0) * Box(5, 5, 50)", [(0, 0, 30)]),
])
def test_it_goes_where_its_piece_goes(tmp_path, end, where):
    assert things(built(tmp_path, end)) == [("Your hammer", at) for at in where]


def test_what_a_part_brings_itself_is_not_there_a_second_time(tmp_path):
    """A hook that shows a hammer in its own file, placed in an assembly that shows one."""
    own = HOOK.replace("return Box(20, 40, 10)", 'hammer = Pos(0, 0, 30) * Box(10, 90, 12); hammer.label = "Your hammer"; return show_with(Box(20, 40, 10), hammer)')
    assert things(built(tmp_path, "return show_with(hook, hammer)", own)) == [("Your hammer", (0, 0, 30))]
    assert things(built(tmp_path, "return hook", own)) == []


def test_a_check_that_only_a_part_has_is_refused_in_words(tmp_path):
    assert "individual part" in built(tmp_path, 'return show_with(hook, hammer, insert="-Z")')["error"]


@pytest.mark.parametrize("end", ['return show_with(hook, scanned("mug"))', 'return hook, obstacle(scanned("mug"), "Mug")'])
def test_a_scan_says_what_to_do_instead(tmp_path, end):
    import trimesh

    (tmp_path / "objects").mkdir()
    trimesh.creation.icosphere(radius=20).export(tmp_path / "objects" / "mug.stl")
    assert "a few plain solids" in built(tmp_path, end)["error"]
