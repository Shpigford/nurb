"""The rough shape an agent draws while it plans: checked, shown, and never kept."""

import contextlib
import io
import json

import pytest
from test_serve import SLAB, call_mcp, free_port, get, home, post, post_mcp, serving, state_of  # noqa: F401

from nurb import db, sketch

CELL = {"kind": "cylinder", "label": "Battery", "at": [0, 0, 25], "diameter": 14.5, "length": 50}
LID = {"kind": "plate", "label": "Lid", "at": [0, 0, 52], "size": [70, 36, 2]}
GRID = [{"count": 4, "step": [16, 0, 0]}, {"count": 2, "step": [0, 16, 0]}]


def test_a_repeat_stands_where_its_steps_put_it():
    (cells,) = sketch.checked([{**CELL, "repeat": GRID}])["shapes"]
    at = sketch.offsets(cells)
    assert len(at) == 8 and at[0] == [0, 0, 0] and at[-1] == [48, 16, 0]
    low, high = sketch.bounds({"shapes": [cells], "motion": None})
    assert [round(h - l, 1) for l, h in zip(low, high)] == [62.5, 30.5, 50]


@pytest.mark.parametrize(
    "shape, size",
    [
        ({**CELL, "axis": "x"}, [50, 14.5, 14.5]),
        ({**CELL, "axis": "y"}, [14.5, 50, 14.5]),
        ({**LID, "rotate": [0, 90, 0]}, [2, 36, 70]),
        ({"kind": "ball", "label": "Knob", "at": [5, 5, 5], "diameter": 10}, [10, 10, 10]),
        ({**CELL, "kind": "tube", "inner": 10}, [14.5, 14.5, 50]),
    ],
)
def test_each_shape_takes_the_room_it_says(shape, size):
    low, high = sketch.bounds(sketch.checked([shape]))
    assert [round(h - l, 1) for l, h in zip(low, high)] == size


def test_a_turned_shape_stands_where_build123d_would_put_it():
    from build123d import Box, Pos, Rot

    box = (Pos(1, 2, 3) * Rot(20, 30, 40) * Box(10, 20, 30)).bounding_box()
    low, high = sketch.bounds(sketch.checked([{"kind": "box", "label": "A", "at": [1, 2, 3], "size": [10, 20, 30], "rotate": [20, 30, 40]}]))
    assert low == pytest.approx(list(box.min), abs=1e-4) and high == pytest.approx(list(box.max), abs=1e-4)


@pytest.mark.parametrize(
    "shapes, motion, said",
    [
        ([CELL] * 500, None, "500 shapes is too many: a sketch takes up to 40"),
        ([{**CELL, "repeat": [{"count": 100, "step": [1, 0, 0]}, {"count": 5, "step": [0, 1, 0]}]}], None, "up to 400"),
        ([{**LID, "size": [70, 0, 2]}], None, "between 0 and 2000 mm"),
        ([LID, {**LID, "at": [5000, 0, 0]}], None, "the most is 2000 mm"),
        ([{"kind": "box", "label": "Body", "at": [0, 0, 0]}], None, 'shape 1 ("Body") is a box, so it needs a size'),
        ([{**CELL, "kind": "tube", "inner": 20}], None, "inner diameter smaller"),
        ([LID], {"kind": "hinge", "moves": ["Door"], "at": [0, 0, 0], "axis": "x"}, "The labels are: Lid"),
        ([LID], {"kind": "hinge", "moves": ["Lid"]}, "a point on its pin"),
        ([LID], {"kind": "slide", "moves": ["Lid"]}, "needs travel"),
        ([{**LID, "at": [float("inf"), 0, 0]}], None, "Every number"),
        ([LID], {"kind": "slide", "moves": ["Lid"], "travel": [float("nan"), 0, 0]}, "Every number"),
        ([LID], {"kind": "slide", "moves": ["Lid"], "travel": [1e300, 0, 0]}, "Every number"),
        ([{**LID, "rotate": [float("inf"), 0, 0]}], None, "Every number"),
    ],
)
def test_a_bad_list_is_refused_in_words_to_act_on(shapes, motion, said):
    with pytest.raises(sketch.Refused) as refused:
        sketch.checked(shapes, motion)
    assert said in str(refused.value)


def test_a_phone_gets_a_picture_with_nothing_behind_it():
    from PIL import Image

    drawn = sketch.put("p", sketch.checked([CELL, LID], {"kind": "hinge", "moves": ["Lid"], "at": [0, 18, 52], "axis": "x", "angle": -110}))
    light, dark = (Image.open(io.BytesIO(sketch.picture(drawn["id"], dark))) for dark in (False, True))
    assert light.size == (640, 480) and light.getpixel((0, 0))[3] == 0
    assert light.tobytes() != dark.tobytes()
    sketch.put("p", sketch.checked([LID]))
    assert sketch.picture(drawn["id"]) is None


def test_a_sketch_ends_with_its_turn_unless_it_waits_for_an_answer(monkeypatch):
    lid = sketch.checked([LID])

    def left(turn, parts=(), asking=(), over=None):
        sketch.put("p", lid, over=over, turn="t1")
        sketch.end_turn(turn, set(parts), asking)
        return sketch.of("p", over) is not None

    # Stopped or failed.
    assert not left("t1")
    # Finished with a question about a part nobody has written.
    assert left("t1", asking=["p"])
    # A later turn about the same part ends it too, and one about another part does not.
    assert not left("t2", parts=["p"])
    assert left("t2", parts=["q"])
    # A mark says what is about to change, and nobody may be there to take it back.
    sketch.put("p", lid, over="rev")
    monkeypatch.setattr(sketch.time, "monotonic", lambda: 1e9)
    assert sketch.of("p", "rev") is None


def test_the_stage_gets_the_sketch_until_a_build_takes_its_place(home):  # noqa: F811
    from websockets.sync.client import connect

    with serving(home, free_port()) as url:
        project = json.loads(call_mcp(url, home, "create_project", {"name": "Battery box"})[1])["id"]
        read = lambda: json.loads(get(f"{url}/api/projects/{project}")[2])["parts"][0]  # noqa: E731
        with connect(url.replace("http://", "ws://") + "/ws", open_timeout=10) as socket:
            failed, said = call_mcp(url, home, "sketch_part", {"project_id": project, "shapes": [{**CELL, "repeat": GRID}, LID]})
            assert not failed and json.loads(said)["size_mm"][2] == 53
            kinds = set()
            while "sketch" not in kinds:
                kinds.add(json.loads(socket.recv(timeout=5))["kind"])
        part = read()
        assert part["title"] == "Battery box" and part["source"] is None and part["build"] is None
        assert [s["label"] for s in part["sketch"]["shapes"]] == ["Battery", "Lid"]
        assert part["revision"] in (None, 0)
        picture = f"{url}/thumbnail/{project}/{part['name']}.png?run={part['sketch']['id']}"
        assert get(picture)[2][:4] == b"\x89PNG"

        failed, said = call_mcp(url, home, "sketch_part", {"project_id": project, "shapes": [CELL] * 500})
        assert failed and "up to 40" in said
        assert read()["sketch"]["id"] == part["sketch"]["id"]

        # A turn that finished with a question leaves it, and a stopped one does not.
        post(f"{url}/api/projects/{project}/turn-ended", {"completed": True})
        assert read()["sketch"]
        post(f"{url}/api/projects/{project}/turn-ended", {"completed": False})
        assert read()["sketch"] is None

        call_mcp(url, home, "sketch_part", {"project_id": project, "shapes": [CELL]})
        broken = SLAB.replace("return ", "return nothing + ")
        call_mcp(url, home, "write_part_source", {"project_id": project, "part_name": "slab", "source": broken})
        assert read()["id"] == part["id"] and read()["sketch"], "no shape has taken its place yet"
        # A turn that finishes on a build that failed leaves the person that, not a sketch.
        post(f"{url}/api/projects/{project}/turn-ended", {"completed": True})
        assert read()["sketch"] is None
        call_mcp(url, home, "write_part_source", {"project_id": project, "part_name": "slab", "source": SLAB})
        built = read()
        assert built["build"]["glb_url"] and built["sketch"] is None
        assert len(json.loads(get(f"{url}/api/parts/{part['id']}/revisions")[2])["revisions"]) == 2

        # The same outline marks what is about to change, until the change lands.
        call_mcp(url, home, "sketch_part", {"project_id": project, "part_name": "slab", "shapes": [LID]})
        assert read()["sketch"]["shapes"][0]["label"] == "Lid"
        call_mcp(url, home, "edit_part_source", {"project_id": project, "part_name": "slab", "old_string": "width=100", "new_string": "width=90"})
        assert read()["sketch"] is None

        failed, said = call_mcp(url, home, "sketch_part", {"project_id": project, "part_name": "hook", "shapes": [LID]})
        assert failed and "hook is not a part yet" in said


def test_the_librarys_sketch_lands_on_the_part_it_started(home):  # noqa: F811
    def mcp(name, **arguments):
        call = {"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": name, "arguments": arguments}}
        return json.loads(post_mcp(url, call, state_of(home)["token"], f"?library={'1' * 32}")[1]["result"]["content"][0]["text"])

    with serving(home, free_port()) as url:
        post(f"{url}/api/projects/library/messages", {"role": "user", "content": "Make a cable clip", "id": "a" * 32})
        project = mcp("create_project")["id"]
        mcp("sketch_part", project_id=project, shapes=[LID])
        read = lambda: json.loads(get(f"{url}/api/projects/{project}")[2])["parts"]  # noqa: E731
        (part,) = read()
        assert part["title"] == "Make a cable clip" and part["sketch"]
        ended = lambda **said: post(f"{url}/api/projects/library/turn-ended", said)  # noqa: E731
        ended(turn="b" * 32, completed=False)
        assert read()[0]["sketch"], "a later request about something else"
        ended(turn="a" * 32, completed=True)
        assert read()[0]["sketch"], "it asked something first"
        ended(turn="a" * 32, completed=False)
        assert read()[0]["sketch"] is None


def test_a_project_does_not_borrow_another_parts_stage(home):  # noqa: F811
    from nurb import mcp_server

    with contextlib.closing(db.connect()) as conn:
        desk = db.create_project(conn, "Desk", folder=True)
        db.create_part(conn, desk, "shelf", SLAB.replace("slab", "shelf"))
        result = mcp_server.dispatch(conn, "sketch_part", {"project_id": desk, "shapes": [LID]}, "http://x")
        assert result.is_error and "part_name" in result.content[0].text
