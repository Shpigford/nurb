"""Somebody's own system from nothing. A way that is on the screen has to go together, and the first set stands where its parts say."""

import contextlib
import json
import pathlib

import numpy as np
import pytest

from nurb import db, first_set, fit_rooms, folder, mcp_server, pick_joint, system_start, systems

EXAMPLES = pathlib.Path(__file__).parents[1] / "examples"

TILES = '''
from build123d import *
from nurb.systems import fit_at, room

SIDE = 40.0
HIGH = 8.0
SYSTEM = {
    "nurb": 1, "whole": "desk", "first": ["fit_test", "tile"], "base": {"name": "Tiles", "how": "printed", "part": "tile"},
    "fits": {"edge": {
        "says": "Drops in from above.", "gives": "tab", "takes": "tab_hole", "around": "edge",
        "steps": {"x": "SIDE", "y": "SIDE"}, "goes_in": "-z", "stays": "weight", "room": {"start": 0.3, "by": 0.1, "of": "gap"},
    }},
}

def _tab(gap, high):
    return extrude(Polygon((0, -5 - gap), (4 + gap, -7 - gap), (4 + gap, 7 + gap), (0, 5 + gap), align=None), high)

def tab():
    return _tab(0, HIGH)

def tab_hole(gap=None):
    return Pos(-0.01, 0, -1) * _tab(room("edge") if gap is None else gap, HIGH + 2)

def edge():
    return Pos(5, 0, HIGH / 2) * Box(10, SIDE, HIGH)
'''
TILE = '''
from system import *

def tile():
    body = Pos(SIDE / 2, SIDE / 2, HIGH / 2) * Box(SIDE, SIDE, HIGH) - Pos(0, 20, 0) * tab_hole() + Pos(SIDE, 20, 0) * tab()
    body = fit_at(body, "edge", "takes", (0, 20, 0))
    return fit_at(body, "edge", "gives", (SIDE, 20, 0))
'''
TWO = TILE + "\ndef pieces():\n    return [tile(), Pos(SIDE, 0, 0) * tile()]\n"

KEYS = '''
from build123d import *
from nurb.systems import fit_at, room

SYSTEM = {
    "nurb": 1, "whole": "desk", "first": ["tile"], "base": {"name": "Tiles", "how": "printed", "part": "tile"},
    "fits": {"key": {
        "says": "Held by a small key.", "gives": "key", "takes": "key_hole", "around": "edges", "comes": "gives", "turns": 2,
        "steps": {"x": 40, "y": 40}, "goes_in": "-z", "stays": "friction", "room": {"start": 0.15, "by": 0.05, "of": "gap"},
    }},
}

def _bow(gap, high):
    return Pos(0, 0, -5) * extrude(Polygon((-7 - gap, -6 - gap), (0, -2.5 - gap), (7 + gap, -6 - gap), (7 + gap, 6 + gap), (0, 2.5 + gap), (-7 - gap, 6 + gap), align=None), high)

def key():
    return _bow(0, 5)

def key_hole():
    return _bow(room("key"), 6)

def edges():
    return Pos(0, 0, -4) * Box(30, 30, 8)
'''
KEYED = '''
from system import *

def tile():
    body = Pos(20, 20, -4) * Box(40, 40, 8) - Pos(0, 20, 0) * key_hole() - Pos(40, 20, 0) * key_hole()
    return fit_at(body, "key", "takes", (0, 20, 0), count=(2, 1))

def pieces():
    return [tile(), Pos(40, 0, 0) * tile(), Pos(40, 20, 0) * fit_at(key(), "key", "gives", (0, 0, 0))]
'''


@pytest.fixture(autouse=True)
def opened(systems_open):
    pass


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    with contextlib.closing(db.connect()) as conn:
        yield conn


@pytest.fixture
def quick(monkeypatch):
    """A way is built right here, and not in a worker of its own."""
    def build(conn, project_id, source, pieces):
        import tempfile

        with tempfile.TemporaryDirectory() as here:
            return drawn(pathlib.Path(here), source, pieces)

    monkeypatch.setattr(pick_joint, "_build", build)


def drawn(root, source, pieces):
    (root / "parts").mkdir(exist_ok=True)
    (root / "system.py").write_text(source)
    (root / "pieces.py").write_text(pieces)
    return pick_joint.drawn(str(root))


def middles(answer):
    return [np.asarray(points).min(axis=0) for points, _, _ in answer["pieces"]]


# ---------------------------------------------------------------- the ways


def test_two_tiles_that_lock_are_drawn_apart_on_their_way_in(tmp_path):
    answer = drawn(tmp_path, TILES, TWO)
    assert "wrong" not in answer
    first, second = middles(answer)
    assert second[2] - first[2] > 8  # lifted clear of the other, and nowhere else
    assert abs(second[0] - first[0] - 40) < 0.1
    assert [tone for _, _, tone in answer["pieces"]] == list(pick_joint.TONES[:2])


def test_a_loose_key_is_lifted_and_the_tiles_stay_together(tmp_path):
    answer = drawn(tmp_path, KEYS, KEYED)
    assert "wrong" not in answer
    one, two, key = middles(answer)
    assert one[2] == two[2] and key[2] > one[2] + 5
    assert answer["pieces"][2][2] == pick_joint.TONES[2]


@pytest.mark.parametrize("old, new, says", [
    ("Pos(SIDE, 0, 0) * tile()]", "Pos(SIDE - 2, 0, 0) * tile()]", "are in each other"),
    ("Pos(SIDE, 0, 0) * tile()]", "Pos(SIDE + 3, 0, 0) * tile()]", "aren't together"),
    ("Pos(SIDE, 0, 0) * tile()]", "Pos(SIDE, 0, 0) * tile() - Pos(60, 30, 0) * Box(2, 2, 40)]", "piece 2 doesn't say where it uses a fit"),
    ("- Pos(0, 20, 0) * tab_hole()", "", "piece 1: edge"),
    ("return [tile(), ", "return [", "a list of 2 to 8 pieces"),
    ("def pieces", "def other", "no function pieces()"),
])
def test_what_does_not_go_together_is_never_shown(tmp_path, old, new, says):
    assert old in TWO
    answer = drawn(tmp_path, TILES, TWO.replace(old, new))
    assert "pieces" not in answer and any(says in why for why in answer["wrong"]), answer


def started(conn):
    project = db.create_project(conn, "Brave Mallet")
    db.create_draft_part(conn, project, "My own tiles")
    db.add_message(conn, project, "user", "I want my own tiles", {})
    return project


def call(conn, tool, project, **args):
    result = mcp_server.dispatch(conn, tool, {"project_id": project, **args}, "")
    return result.is_error, json.loads(mcp_server._text_of(result)) if not result.is_error else mcp_server._text_of(result)


def shown(conn, project):
    return pick_joint.of(conn, next(row for row in db.parts_of(conn, project) if row["kind"] == "part"))


NAMES = [{"name": "Puzzle edge", "says": "Drops in."}, {"name": "Loose key", "says": "A small key."}]


def test_the_names_are_there_first_and_each_picture_when_it_is_ready(conn, quick):
    project = started(conn)
    wrong, said = call(conn, "offer_joints", project, question="How should the tiles hold together?", ways=NAMES)
    assert not wrong and "A system of their own" in said["guide"]
    assert [way.get("picture") for way in shown(conn, project)["ways"]] == [None, None]
    assert not call(conn, "offer_joints", project, ways=[{**NAMES[0], "source": TILES, "pieces": TWO}])[0]
    ways = shown(conn, project)["ways"]
    assert ways[0]["picture"] and "picture" not in ways[1]
    # The same shapes under another name are no other way.
    _, said = call(conn, "offer_joints", project, ways=[{**NAMES[1], "source": TILES, "pieces": TWO}])
    assert said["shown"] is False and "the very same shapes as Puzzle edge" in said["wrong"][0]
    # A better idea takes the last free place.
    _, said = call(conn, "offer_joints", project, ways=[{"name": "Bow key", "says": "A key.", "source": KEYS, "pieces": KEYED}])
    assert said["shown"] and [way["name"] for way in shown(conn, project)["ways"]] == ["Puzzle edge", "Bow key"]
    assert not any(part["source"] for part in db.parts_of(conn, project))  # and nothing is saved by any of it


def test_only_one_that_goes_together_can_be_picked_and_then_it_is_kept(conn, quick, monkeypatch):
    project = started(conn)
    call(conn, "offer_joints", project, question="How?", ways=NAMES)
    call(conn, "offer_joints", project, ways=[{**NAMES[0], "source": TILES, "pieces": TWO}])
    assert "no way called Loose key to pick" in call(conn, "offer_joints", project, picked="Loose key")[1]
    monkeypatch.setattr(mcp_server.system_tools, "_together", lambda *_: {"fits": {"edge": []}})
    assert not call(conn, "offer_joints", project, picked="puzzle edge")[0]
    assert next(row for row in db.parts_of(conn, project) if row["name"] == "system")["source"] == TILES
    # Whoever still draws hears that it's over.
    assert "has picked Puzzle edge already" in call(conn, "offer_joints", project, ways=[{**NAMES[1], "source": KEYS, "pieces": KEYED}])[1]
    assert call(conn, "get_project", project)[1]["new_system"]["picked"] == "Puzzle edge"  # the next answer can come to another agent
    assert not call(conn, "name_system", project, name="Cobble")[0]
    assert "new_system" not in call(conn, "get_project", project)[1]
    row = db.get_project(conn, project)
    assert row["folder"] and row["name"] == "Cobble"
    assert [part["name"] for part in db.parts_of(conn, project)] == ["system"]
    asked = db.asked(conn, project)
    assert asked["part"] is None and asked["scoped"]  # what they said is in the system's own chat
    assert first_set.of(conn, project, True)["picked"]
    # The placeholder went with it, and its name is still no name for a part.
    assert "is a placeholder" in call(conn, "write_part_source", project, part_name="new_part_910674", source="x")[1]


def test_with_the_switch_off_nothing_of_it_is_there(conn, monkeypatch):
    project = started(conn)
    monkeypatch.setattr(systems, "OPEN", False)
    assert not {"offer_joints", "ask_fit", "name_system"} & {tool.name for tool in mcp_server.offered()}
    assert call(conn, "offer_joints", project, question="How?", ways=NAMES) == (True, "unknown tool offer_joints")
    assert shown(conn, project) is None and first_set.of(conn, project, True) is None


# ---------------------------------------------------------------- the first set


def row(fit, side, *at, turn=((1, 0, 0), (0, 1, 0), (0, 0, 1)), count=1):
    place = np.column_stack([np.array(turn, dtype=float), at]).ravel().tolist()
    return {"fit": fit, "side": side, "places": [place], "count": count}


def test_parts_stand_where_their_fits_meet():
    system = {"whole": "desk", "base": {"part": "tile"}, "first": ["fit_test", "tile", "cup"]}
    stats = {
        "tile": {"bbox": [80, 80, 8], "fits": [row("edge", "takes", 0, 20, 0), row("edge", "gives", 80, 20, 0), row("foot", "takes", 10, 10, 8)]},
        "cup": {"bbox": [40, 40, 90], "fits": [row("foot", "gives", 10, 10, 0)]},
    }
    placed = first_set._placed(system, stats)
    assert [name for name, _ in placed] == ["tile", "tile", "cup"]
    assert placed[1][1][:3, 3].tolist() == [80, 0, 0]
    assert placed[2][1][2, 3] == 8  # on top of a tile


def test_a_part_that_is_a_tile_itself_stands_beside_the_others():
    system = {"whole": "desk", "base": {"part": "tile"}, "first": ["tile", "cup"]}
    fits = [row("edge", "takes", 0, 20, 0), row("edge", "gives", 40, 20, 0)]
    stats = {"tile": {"bbox": [40, 40, 8], "fits": fits}, "cup": {"bbox": [40, 40, 90], "fits": fits}}
    import trimesh

    box = lambda *size: first_set._solid(trimesh.creation.box(bounds=[[0, 0, 0], size]))  # noqa: E731
    placed = first_set._placed(system, stats, {"tile": box(40, 40, 8), "cup": box(40, 40, 90)})
    taken = {at[0, 3] for name, at in placed if name == "tile"}
    assert next(at[0, 3] for name, at in placed if name == "cup") not in taken


def test_it_is_there_only_until_the_test_is_answered(conn, monkeypatch):
    project, _ = folder.import_folder(conn, EXAMPLES / "cobble")
    assert first_set.of(conn, project, True) is None  # it has a tray already, which is none of the first
    db.delete_part(conn, next(part["id"] for part in db.parts_of(conn, project) if part["name"] == "tray"))
    assert [one["name"] for one in first_set.of(conn, project, True)["parts"]] == ["tile", "fit_test", "pen_cup"]
    tried = [{"fit": "edge", "values": [0.1, 0.2, 0.3, 0.4, 0.5], "first": 1, "of": "gap", "by": 0.1, "says": "Drops in."}]
    test = next(part for part in db.parts_of(conn, project) if part["name"] == "fit_test")
    with db.transaction(conn):
        conn.execute("INSERT INTO build_runs (id, revision_id, status, stats, started_at) VALUES ('r', ?, 'ok', ?, ?)", (test["current_revision_id"], json.dumps({"room_steps": tried}), db.now()))
    assert first_set.of(conn, project, True)["test"] == "fit_test"
    monkeypatch.setattr(fit_rooms, "refresh", lambda *_, **__: None)
    assert not call(conn, "ask_fit", project)[0]
    assert call(conn, "ask_fit", project, number=3)[1]["kept"]["room_mm"] == 0.3
    assert first_set.of(conn, project, True) is None


def test_a_system_with_nothing_to_settle_is_only_begun_while_its_parts_are_made(conn, monkeypatch):
    project, _ = folder.import_folder(conn, EXAMPLES / "cobble")
    db.delete_part(conn, next(part["id"] for part in db.parts_of(conn, project) if part["name"] == "tray"))
    system = fit_rooms._system(conn, project)
    monkeypatch.setattr(fit_rooms, "_system", lambda *_: {**system, "fits": {name: {**fit, "room": None} for name, fit in system["fits"].items()}})
    assert first_set.of(conn, project, True) is not None
    with db.transaction(conn):
        for n, part in enumerate(part for part in db.parts_of(conn, project) if part["kind"] == "part"):
            conn.execute("INSERT INTO build_runs (id, revision_id, status, stats, started_at) VALUES (?, ?, 'ok', ?, ?)", (f"r{n}", part["current_revision_id"], json.dumps({"bbox": [1, 1, 1]}), db.now()))
    assert first_set.of(conn, project, True) is None


# ---------------------------------------------------------------- the ways the guide has


def test_a_shape_that_cant_be_read_again_is_never_said_to_fit(tmp_path):
    # A hole that ends flush with the face it opens at: once cut and read again, the plate was another solid with a fifth less in it.
    source, pieces = pick_joint.tried()["magnet_foot"]
    flush = source.replace(" + Pos(0, 0, 0.5) * Box(wide, wide, 1)", "")
    assert flush != source and "1 mm past the face" in drawn(tmp_path, flush, pieces)["wrong"][0]


@pytest.mark.parametrize("way", [name for name, (source, _) in pick_joint.tried().items() if not pick_joint._from_base(source)])  # the others are in test_around
def test_each_way_of_the_guide_goes_together_as_it_stands(tmp_path, way):
    source, pieces = pick_joint.tried()[way]
    answer = drawn(tmp_path, source, pieces)
    assert "wrong" not in answer, answer["wrong"]


def test_the_shapes_of_the_guide_are_words_a_design_may_use():
    from nurb import plain, system_shapes

    assert set(systems.SHAPES) == set(system_shapes.__all__) <= set(systems.__all__)
    assert set(systems.SHAPES) <= plain._vocabulary("nurb.systems")


def test_one_tried_way_is_there_with_the_names_and_only_one(conn, quick):
    project = started(conn)
    two = [{**NAMES[0], "tried": "puzzle_edge"}, {**NAMES[1], "tried": "loose_key"}]
    assert "Only one of them" in call(conn, "offer_joints", project, question="How?", ways=two)[1]
    assert "no size called WIDE" in call(conn, "offer_joints", project, question="How?", ways=[{**two[0], "sizes": {"WIDE": 5}}, NAMES[1]])[1]
    assert not pick_joint._row(conn, project)
    _, said = call(conn, "offer_joints", project, question="How?", ways=[{**two[0], "sizes": {"SIDE": 90}}, NAMES[1]])
    assert said["drawn"] == "Puzzle edge" and "Draw Loose key" in said["next"]
    held = json.loads(pick_joint._row(conn, project)["payload"])["ways"]
    assert "SIDE = 90.0" in held[0]["source"] and not held[1].get("pictures")


def test_a_word_somebody_forgot_to_import_costs_no_try():
    source = '"""Tiles."""\nSYSTEM = {}\ndef tab():\n    return wedge(1, 2, 3, room("edge"))\n'
    assert pick_joint.complete(source).splitlines()[:3] == ['"""Tiles."""', "from build123d import *", "from nurb.systems import room, wedge"]
    whole = "from build123d import *\nfrom nurb.systems import room\nx = room\n"
    assert pick_joint.complete(whole) == whole
    own = "from build123d import *\ndef foot():\n    return Box(1, 1, 1)\nx = foot()\n"
    assert pick_joint.complete(own) == own


def test_what_is_wrong_says_the_move_that_puts_it_right(tmp_path):
    off = TWO.replace("Pos(SIDE, 0, 0) * tile()]", "Pos(SIDE + 3, 0, 0) * tile()]")
    assert "Move piece 2 by 3 mm along -x" in drawn(tmp_path, TILES, off)["wrong"][0]


def test_a_snap_is_tried_by_how_far_it_catches(tmp_path):
    source, pieces = pick_joint.tried()["side_click"]
    assert "how far it catches" in drawn(tmp_path, source.replace('"of": "catch"', '"of": "gap"'), pieces)["wrong"][0]


def test_what_somebody_owns_stays_gray_however_small_it_is():
    class Solid:
        def __init__(self, size):
            self.size = size

        def volume(self):
            return self.size

    # A thin panel that a loose pin and a holder both hold on to.
    assert pick_joint._tones([Solid(1), Solid(50), Solid(1)], [(2, 0, None), (2, 1, None), (0, 1, None)]) == [pick_joint.TONES[0], pick_joint.TONES[1], pick_joint.TONES[2]]


def test_a_phone_reads_the_ways_in_words(conn):
    ways = system_start.in_words({"tool": "offer_joints", "question": "How should they hold?", "ways": [{"name": "Loose key", "says": "Flat edges."}]})
    assert "**How should they hold?**" in ways and "**Loose key:** Flat edges." in ways
    assert "Which number" in system_start.in_words({"tool": "ask_fit", "asks": "fit_test"})
    assert system_start.in_words({"tool": "ask_fit", "answered": True}) is None and system_start.in_words({"tool": "get_project"}) is None
