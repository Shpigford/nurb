"""What an agent points at on the stage: held against the build, sent to open pages, and never kept."""

import json
import pathlib

import pytest
from test_serve import SLAB, call_mcp, free_port, home, post, serving  # noqa: F401

from nurb import db, mcp_server, showing

BASE = "http://127.0.0.1:7373"
CUBE = "from nurb import *\n\n\n@part\ndef cube(width=20.0):\n    return Box(width, width, width)\n"
CASE = """from nurb import *


@part
def case(leaf=30.0):
    base = Pos(0, -leaf / 2 - 0.5, 0) * Box(40, leaf, 4, align=(Align.CENTER, Align.CENTER, Align.MIN))
    lid = Pos(0, leaf / 2 + 0.5, 0) * Box(40, leaf, 4, align=(Align.CENTER, Align.CENTER, Align.MIN))
    return print_in_place(*add_hinge(base, lid, Axis((0, 0, 4), (1, 0, 0)), length=36, through=(0, 180)))
"""


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    showing.SENT.clear()
    yield conn
    conn.close()


def made(conn, name, source):
    project = db.create_project(conn, name)
    result = mcp_server.dispatch(conn, "write_part_source", {"project_id": project, "part_name": name, "source": source}, BASE)
    assert not result.is_error, mcp_server._text_of(result)
    return project, json.loads(mcp_server._text_of(result))


def show(conn, project, part="cube", say="This is the top.", **args):
    result = mcp_server.dispatch(conn, "show", {"project_id": project, "part_name": part, "say": say, **args}, BASE)
    said = mcp_server._text_of(result)
    return (said, None) if result.is_error else (json.loads(said), next(reversed(showing.SENT.values())))


def test_a_spot_is_on_the_surface_and_looked_at_from_outside(conn):
    project, _ = made(conn, "cube", CUBE)
    said, sent = show(conn, project, at=[0, 0, 10.4])
    assert said["shown"] and sent["say"] == "This is the top." and sent["at"] == [0, 0, 10]
    assert sent["from"][2] > 0 and sent["cut"] is None and sent["motion"] is None
    _, sent = show(conn, project, at=[0, 0, -10])
    assert sent["from"][2] < 0


@pytest.mark.parametrize("args, why", [
    ({}, "Say where to look"),
    ({"at": [0, 0, 30]}, "nearest surface is 20.0 mm away"),
    ({"at": [0, 0, float("inf")]}, "Every number"),
    ({"at": [0, 0, 10**400]}, "Every number"),
    ({"piece": "gear"}, "not an assembly"),
    ({"motion": {"position": 90}}, "Nothing on this part was checked while moving"),
    ({"cut": {"axis": "x", "position": 40}}, "misses the part, which runs from -10.0 to 10.0"),
    ({"at": [5, 0, 0], "cut": {"axis": "x", "position": 0}}, "in the half this cut takes away"),
    ({"from": [0, 0, 0]}, "cannot be zero"),
    ({"at": [0, 0, 10], "say": "x" * 121}, "longer than the maximum 120 characters"),
])
def test_what_cannot_be_shown_says_why(conn, args, why):
    project, _ = made(conn, "cube", CUBE)
    said, sent = show(conn, project, **args)
    assert why in said and sent is None and not showing.SENT


def test_a_cut_goes_through_the_spot_and_opens_toward_the_camera(conn):
    project, _ = made(conn, "cube", CUBE)
    _, sent = show(conn, project, at=[4, 0, 0], cut={"axis": "x"})
    assert sent["cut"] == {"axis": "x", "mm": 4, "up": 14, "away": 1} and sent["from"][0] > 0
    # Looked at along the cut there would be nothing to see, so the camera leans round.
    _, sent = show(conn, project, at=[4, 0, 0], cut={"axis": "x"}, **{"from": [0, -1, 0]})
    assert abs(sent["from"][0]) > 0.4
    _, sent = show(conn, project, at=[4, 0, 0], cut={"axis": "x"}, **{"from": [-1, -1, 0]})
    assert sent["cut"]["away"] == -1


def test_a_cut_with_no_spot_is_pointed_at_where_it_cuts(conn):
    project, _ = made(conn, "cube", CUBE)
    for axis, place in (("x", 6), ("x", -6), ("y", 6), ("z", -6)):
        _, sent = show(conn, project, cut={"axis": axis, "position": place})
        assert sent["at"]["xyz".index(axis)] == place and sent["cut"]["mm"] == place


def test_only_a_build_of_what_the_part_is_now_is_shown(conn):
    project, _ = made(conn, "cube", CUBE)
    broken = CUBE.replace("return ", "return nothing + ")
    mcp_server.dispatch(conn, "write_part_source", {"project_id": project, "part_name": "cube", "source": broken}, BASE)
    assert "Call run_build first" in show(conn, project, at=[0, 0, 10])[0]


def test_a_hinge_is_shown_only_where_its_swing_was_checked(conn):
    project, built = made(conn, "case", CASE)
    assert "call show" in built["show_note"]
    said, sent = show(conn, project, "case", "Half open.", motion={"position": 90})
    part = db.parts_of(conn, project)[0]
    track = json.loads(db.latest_run(conn, part["id"])["stats"])["_motion"][sent["motion"]["track"]]
    assert abs(track["positions"][sent["motion"]["frame"]] - 90) < 2
    assert "clear" in said["build_found"][0]
    # Upright, the lid is where the check stood it: the pointer is in it and a cut goes through it.
    assert 10 < sent["at"][2] < 25
    _, sent = show(conn, project, "case", motion={"position": 90}, cut={"axis": "z", "position": 20})
    assert sent["cut"]["mm"] == 20 and sent["at"][2] == 20
    assert "nearest surface" in show(conn, project, "case", at=[0, 20, 20], motion={"position": 0})[0]
    assert "was checked from 0 to" in show(conn, project, "case", motion={"position": 270})[0]
    assert "What moves: hinge" in show(conn, project, "case", motion={"position": 10, "name": "drawer"})[0]


def test_the_battery_boxs_latch_is_pointed_at_where_it_catches(conn):
    source = (pathlib.Path(__file__).parents[2] / "docs" / "show-the-work" / "battery_box.py").read_text(encoding="utf-8")
    name = source.split("@part\ndef ")[1].split("(")[0]
    project, built = made(conn, name, source)
    run = db.latest_run(conn, db.parts_of(conn, project)[0]["id"])
    mark = json.loads(run["stats"])["_motion"][0]["marks"][0]
    said, sent = show(conn, project, name, "The latch catches here.", motion={"position": mark["at"]})
    assert sent["at"] == pytest.approx(mark["where"]) and "push past each other by 0.6" in said["build_found"][0]


def test_a_piece_of_an_assembly_is_found_by_name_where_it_stands(conn):
    project = db.create_project(conn, "pair")
    write = lambda name, source: mcp_server.dispatch(conn, "write_part_source", {"project_id": project, "part_name": name, "source": source}, BASE)  # noqa: E731
    write("cube", CUBE)
    result = write("pair", 'from nurb import *\n\n\n@assembly\ndef pair():\n    return [use("cube"), Pos(50, 0, 0) * use("cube")]\n')
    assert not result.is_error, mcp_server._text_of(result)
    _, sent = show(conn, project, "pair", piece="cube")
    assert sent["piece"] == 0 and sent["at"] == [0, 0, 0]
    _, sent = show(conn, project, "pair", piece="cube", at=[50, 0, 10])
    assert sent["piece"] == 1 and sent["at"] == [50, 0, 10]
    assert "The pieces are: cube" in show(conn, project, "pair", piece="lid")[0]


def test_open_pages_get_it_and_hear_when_the_turn_is_over(home):  # noqa: F811
    from websockets.sync.client import connect

    with serving(home, free_port()) as url:
        project = json.loads(call_mcp(url, home, "create_project", {"name": "Slab"})[1])["id"]
        post(f"{url}/api/projects/{project}/messages", {"role": "user", "content": "Where is the top?", "id": "a" * 32})
        call_mcp(url, home, "write_part_source", {"project_id": project, "part_name": "slab", "source": SLAB})
        with connect(url.replace("http://", "ws://") + "/ws", open_timeout=10) as socket:
            def heard(kind):
                while (event := json.loads(socket.recv(timeout=5)))["kind"] != kind:
                    pass
                return event

            failed, said = call_mcp(url, home, "show", {"project_id": project, "part_name": "slab", "say": "The top.", "from": [0, 0, 1]})
            assert not failed, said
            sent = heard("show")["show"]
            assert sent["say"] == "The top." and sent["turn"] == "a" * 32 and sent["run_id"]
            post(f"{url}/api/projects/{project}/turn-ended", {"turn": "a" * 32, "completed": True})
            assert heard("show_over")["id"] == "a" * 32
            post(f"{url}/api/projects/{project}/turn-ended", {"turn": "a" * 32, "completed": False})
            assert heard("show_stopped")["id"] == "a" * 32
