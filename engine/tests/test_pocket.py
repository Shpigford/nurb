"""The engine requests the maximum even when the model only considered the body."""

import json

import pytest
import trimesh
from build123d import Box, Pos, Rot

from nurb import builder, db, mcp_server, pocket, show_with

SOURCE = '''from nurb import *

@part
def cup():
    bore = measured("body") + 0.6
    base = Cylinder(42, 25) - Pos(0, 0, 3) * Cylinder(bore / 2, 25)
    can = Pos(0, 0, 40.5) * Cylinder(measured("body") / 2, 100)
    return show_with(base, can, insert="-Z", access={})
'''


@pytest.fixture
def replay(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect()
    project = db.create_project(conn, "Can")

    def call(tool, **args):
        if "source" in args or tool in {"read_findings", "run_build"}:
            args["part_name"] = "cup"
        response = mcp_server.dispatch(conn, tool, dict(project_id=project, **args), "")
        assert not response.is_error, response.content[0].text
        return json.loads(response.content[0].text)

    path = tmp_path / "can.stl"
    trimesh.creation.cylinder(radius=37, height=100).export(path)
    call("add_object", path=str(path))
    call("record_measurement", name="body", value_mm=73.4, how="Across the label", provisional=False)
    yield conn, project, call
    conn.close()


def span(result):
    assert result["status"] == "ok", result.get("error")
    [row] = result["stats"]["object_fit"]["spans"]
    return row


def test_maximum_is_requested_once_and_checked_against_the_real_opening(replay, monkeypatch):
    conn, project, call = replay
    first = call("write_part_source", source=SOURCE)
    assert first["asked"] == ["cup_max_diameter"]
    assert span(first)["state"] == "unconfirmed"
    assert "unconfirmed" in call("read_findings")["fit_note"]
    assert any(f["rule"] == "opening" for f in first["findings"])
    call("run_build")
    call("write_part_source", source=SOURCE + "\n")
    [(ask_id, ask, _)] = mcp_server._open_asks(conn, project)
    assert "rim" in ask["measure"]
    queued = []
    monkeypatch.setattr(mcp_server.engine_run, "want_rebuild", lambda ids, pid: queued.extend(ids))
    mcp_server.answer_ask(conn, project, ask_id, "real", size="74.2", how="calipers")
    assert queued == [mcp_server._part(conn, project, "cup")["id"]]
    assert span(call("run_build"))["state"] == "blocked"
    generous = SOURCE.replace("+ 0.6", "+ 1.5")
    assert span(call("write_part_source", source=generous))["state"] == "unused"
    tight = SOURCE.replace('measured("body") + 0.6', 'measured("cup_max_diameter") - 0.2')
    result = call("write_part_source", source=tight)
    assert span(result)["state"] == "blocked"
    assert not result["passed"] and any(f["rule"] == "opening" and f["severity"] == "fail" for f in result["findings"])
    fixed = call("write_part_source", source=tight.replace("- 0.2", "+ 0.6"))
    assert span(fixed)["state"] == "checked"
    assert "fit_note" not in fixed and fixed["passed"]
    assert not mcp_server._open_asks(conn, project)


def test_a_guess_is_never_confirmation_and_does_not_keep_asking(replay):
    conn, project, call = replay
    call("write_part_source", source=SOURCE)
    [(ask_id, _, _)] = mcp_server._open_asks(conn, project)
    mcp_server.answer_ask(conn, project, ask_id, "guess")
    guessed = SOURCE.replace('measured("body") +', 'measured("cup_max_diameter") +')
    result = call("write_part_source", source=guessed)
    assert span(result)["state"] == "unconfirmed"
    assert span(result)["measured_mm"] is None
    assert not mcp_server._open_asks(conn, project)


def test_binding_a_known_maximum_retires_the_automatic_question(replay):
    conn, project, call = replay
    call("write_part_source", source=SOURCE)
    call("record_measurement", name="rim", value_mm=74.2, how="Widest including both rims", provisional=False)
    bound = SOURCE.replace('measured("body") +', 'measured("rim") +').replace('access={}', 'access={}, spans={"diameter": "rim"}')
    result = call("write_part_source", source=bound)
    assert span(result)["state"] == "checked"
    assert not mcp_server._open_asks(conn, project)


@pytest.mark.parametrize("pose, axis, keys", [(Rot(), "-Z", ["X", "Y"]), (Rot(90, 0, 0), "Y", ["X", "Z"])])
def test_square_pocket_is_not_a_diameter_and_tracks_the_final_pose(pose, axis, keys):
    holder = Box(50, 50, 20) - Pos(0, 0, 3) * Box(42, 42, 20)
    item = Pos(0, 0, 13) * Box(40, 40, 40)
    spans = list(pocket._opening(builder.to_mesh(pose * holder), builder.to_mesh(pose * item), axis))
    assert [s[0] for s in spans] == keys
    assert [s[-1] for s in spans] == pytest.approx([42, 42])
    assert not list(pocket._opening(builder.to_mesh(Box(60, 60, 2)), builder.to_mesh(item), "-Z"))


def test_spans_require_an_insertion_and_transverse_axes():
    for args in ({}, {"insert": "-Z"}):
        with pytest.raises(ValueError, match="axes"):
            show_with(Box(2, 2, 2), Box(1, 1, 1), spans={"Z": "height"}, **args)
