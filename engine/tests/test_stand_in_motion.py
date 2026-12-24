"""A stand-in that moves with the motion moves with it, and nothing leaves Move without a word."""

import io
import json

import pytest

from nurb import db, engine_run, mcp_server, serve, showing
from nurb.engine_run import _build_in_process

PARTS = {
    "tray": "from nurb import *\n\n\n@part\ndef tray():\n    return Box(40, 40, 20) - Pos(0, 0, 3) * Box(36, 36, 20)\n",
    "lid": "from nurb import *\n\n\n@part\ndef lid():\n    return Pos(0, 30, 0) * Box(60, 56, 4)\n",
}
KEY = """from nurb import *


@assembly
def key(press=0.0):
    drive("press", through=(0, 4), step=1)
    {stem}
    desk = obstacle(Pos(0, 0, -30) * Box(90, 90, 4), "desk")
    return desk, obstacle(stem, "stem"), Pos(0, 0, 40 - press) * use("tray"), use("tray")
"""
STEM = "stem = Pos(0, 0, 9 - press) * (Box(4, 1, 6) + Box(1, 4, 6))"
HOLDS = """from nurb import *


@assembly
def holds(open_deg=0.0):
    pin = Axis((0, 0, 0), (1, 0, 0))
    lid = hinge(use("lid"), pin, through=(0, 90), at=open_deg)
    phone = (Pos(0, 32, 6) * Box(30, 44, 8)).rotate(pin, open_deg)
    return lid, obstacle(phone, "phone"), obstacle(Pos(0, 0, {shelf}) * Box(20, 8, 10), "shelf")
"""


@pytest.fixture
def make(tmp_path):
    (tmp_path / "parts").mkdir()

    def make(name, source, **overrides):
        for part, text in {**PARTS, name: source}.items():
            (tmp_path / "parts" / f"{part}.py").write_text(text)
        result = _build_in_process(tmp_path, name, overrides=overrides or None)
        assert not result["error"], result["error"]
        return result

    return make


def nodes(result):
    import trimesh

    return {n for n in trimesh.load(io.BytesIO(result["glb_bytes"]), file_type="glb").geometry if n.startswith("context")}


@pytest.mark.parametrize("stem", [
    STEM,
    # Joined where it stands, so no two positions share a shape or a place to read.
    "stem = Pos(0, 0, 9 - press) * Box(4, 1, 6) + Pos(0, 0, 9 - press) * Box(1, 4, 6)",
])
@pytest.mark.parametrize("press", [0.0, 3.0])
def test_a_stand_in_moves_with_the_drive_and_one_beside_it_stays(make, stem, press):
    result = make("key", KEY.format(stem=stem), press=press)
    track, = result["stats"]["_motion"]
    assert nodes(result) == {"context", "context@@3"}  # the desk, and the stem numbered after the two pieces
    assert track["pieces"] == [3, 0]
    assert track["matrices"][0] == track["matrices"][1]
    assert track["matrices"][0][-1][11] == pytest.approx(press - 4)
    assert "_still" not in result["stats"]


def test_a_stand_in_that_stands_still_keeps_the_one_mesh(make):
    result = make("key", KEY.format(stem="stem = Pos(0, 0, 9) * Box(4, 1, 6)"))
    assert nodes(result) == {"context"}
    assert result["stats"]["_motion"][0]["pieces"] == [0]


def test_what_changes_shape_is_left_out_by_name_and_the_rest_still_moves(make):
    result = make("key", KEY.format(stem="stem = Pos(60, 0, 0) * Cylinder(5, 9 - press)"))
    track, = result["stats"]["_motion"]
    assert track["pieces"] == [0] and "reshapes" not in track
    words, = result["stats"]["_still"]
    assert words.startswith("stem is not the same shape")
    assert mcp_server._motion_note(result["stats"], "", []).startswith("Left out of Move: stem")


def test_a_growing_round_thing_is_not_taken_for_one_that_moves(make):
    # Both corners of a cylinder are on its seam, so a wider one looks like one that slid.
    result = make("key", KEY.format(stem="stem = Pos(60, 0, 0) * Cylinder(5 + press, 9)"))
    assert result["stats"]["_motion"][0]["pieces"] == [0]
    assert "stem is not the same shape" in result["stats"]["_still"][0]


@pytest.mark.parametrize("open_deg", [0.0, 30.0])
def test_a_hinge_carries_the_stand_in_it_holds(make, open_deg):
    result = make("holds", HOLDS.format(shelf=200), open_deg=open_deg)
    track, = result["stats"]["_motion"]
    assert not result["findings"]  # the lid does not jam against what lies on it
    assert (track["positions"][0], track["positions"][-1]) == (0, 90)
    assert track["pieces"] == [0, 1] and track["param"] == "open_deg"
    assert nodes(result) == {"context", "context@@1"}


def test_what_a_hinge_holds_is_checked_against_the_rest(make):
    result = make("holds", HOLDS.format(shelf=45))
    finding, = result["findings"]
    assert finding["message"].startswith("phone jams against shelf")
    # What it met is kept, and must not answer for the same solids standing in other roles.
    apart = HOLDS.format(shelf=45).replace(".rotate(pin, open_deg)", "")
    assert make("holds", apart)["findings"][0]["message"].startswith("lid jams against phone")


@pytest.mark.parametrize(("body", "said"), [
    ('drive("at", through=(0, 4))\n    return use("tray"), Pos(5 + at, 0, 0) * use("tray")', "overlap already"),
    ('drive("at", through=(0, 4))\n    return use("tray"), Pos(60, 0, 0) * use("tray")', "nothing that can be shown moves"),
    ('drive("at", through=(0, 50), step=0.01)\n    return use("tray"), Pos(60 + at, 0, 0) * use("tray")', "larger step"),
    ('lid = hinge(use("lid"), Axis.X, through=(0, 90), at=at)\n    return lid, obstacle(Pos(90, at, 0) * Box(5, 5, 5), "stay")', "stay also changes with at"),
])
def test_a_motion_that_cannot_be_shown_says_why(make, body, said):
    result = make("moves", f"from nurb import *\n\n\n@assembly\ndef moves(at=0.0):\n    {body}\n")
    assert any(said in words for words in result["stats"]["_still"])


@pytest.mark.parametrize(("name", "source", "told"), [
    ("press", "@assembly", True), ("open_deg", "@assembly", True), ("door_travel_mm", "@assembly", True),
    ("press", "@assembly drive(", False), ("press", "@part", False), ("press_fit", "@assembly", False), ("opening", "@assembly", False),
])
def test_a_pose_nobody_declared_as_a_motion_is_asked_about(name, source, told):
    note = mcp_server._motion_note({}, source, [{"name": name, "default": 0.0}])
    assert (note is not None and f'drive("{name}"' in note) is told


def test_only_what_moves_counts_toward_what_move_can_hold(make):
    many = 'drive("at", through=(0, 40), step=1)\n    return [Pos(50 * i, 0, 0) * use("tray") for i in range(110)] + [Pos(0, 90 + at, 0) * use("tray")]'
    result = make("moves", f"from nurb import *\n\n\n@assembly\ndef moves(at=0.0):\n    {many}\n")
    assert result["stats"]["_motion"][0]["pieces"] == [110]


def test_an_assembly_that_moves_by_itself_says_it_stands_still_inside_another(make):
    make("key", KEY.format(stem=STEM))
    result = make("desk", 'from nurb import *\n\n\n@assembly\ndef desk():\n    return use("key"), Pos(0, 90, 0) * use("tray")\n')
    assert "key moves when it is opened by itself" in result["stats"]["_still"][0]


def test_a_print_in_place_hinge_that_joins_nothing_says_so(tmp_path):
    from nurb import Box, Pos, inplace, print_in_place
    from build123d import Vector

    token = inplace.JOINTS.set([dict(knuckles=[("fixed", (0, 0, 0)), ("moving", (90, 0, 0))], origin=Vector(), axis=Vector(1, 0, 0), reach=1, through=(0, 90))])
    try:
        whole = print_in_place(Box(5, 5, 5), Pos(10, 0, 0) * Box(5, 5, 5))
    finally:
        inplace.JOINTS.reset(token)
    assert whole._nurb_hinges == [] and "1 of the 1 hinges" in whole._nurb_still[0]


def test_the_page_hides_the_size_and_the_agent_points_at_the_stand_in_where_it_went(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect()
    project = db.create_project(conn, "keys")
    for name, source in PARTS.items():
        db.create_part(conn, project, name, source)
    part = db.create_part(conn, project, "key", KEY.format(stem=STEM))
    engine_run.run_build(conn, part)
    row = next(r for r in db.parts_of(conn, project) if r["id"] == part)
    entry = serve._part_entry(conn, project, row)
    assert entry["params"][0]["pose"] is True
    assert "_still" not in entry["build"]["stats"]
    run = db.latest_run(conn, part)
    track = json.loads(run["stats"])["_motion"][0]
    at = {frame: {n: t for n, t, _ in showing._meshes(run, track, frame)}["context@@3"][..., 2].max() for frame in (0, len(track["positions"]) - 1)}
    first, last = at.values()
    assert first - last == pytest.approx(4)

    # A run from before had neither the motion nor a word about it, so it is built again once.
    monkeypatch.setattr(engine_run, "_REBUILD", [])
    engine_run.rebuild_still(conn)
    assert engine_run.take_rebuild() is None
    stats = {k: v for k, v in json.loads(run["stats"]).items() if k != "_motion"}
    conn.execute("UPDATE build_runs SET stats = ? WHERE id = ?", (json.dumps(stats), run["id"]))
    engine_run.rebuild_still(conn)
    assert engine_run.take_rebuild() == part
    conn.close()
