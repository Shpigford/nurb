"""The width at one point alone cannot tell how far a seated object can move."""

import json

import pytest
import trimesh
from build123d import Box, Cylinder, Pos, Rot

from nurb import clearance, contacts, db, mcp_server, objects


def stepped():
    low = trimesh.creation.box([100, 16, 6]).apply_translation([0, 0, 3])
    high = trimesh.creation.box([100, 20, 6]).apply_translation([0, 0, 9])
    return objects.Scan("case", trimesh.util.concatenate([low, high]))


def guides(height, opening=21):
    deck = Pos(0, 0, -2) * Box(120, 44, 4)
    for side in (-1, 1):
        deck += Pos(0, side * (opening / 2 + 1), height / 2) * Box(10, 2, height)
    return deck


@pytest.mark.parametrize("pose, insert", [(Pos(), "-Z"), (Rot(180, 0, 0), "Z"), (Rot(0, 90, 90), "-X")])
def test_raise_low_guides_without_changing_the_measurement(pose, insert):
    scan = pose * stepped()
    first = contacts.supports(pose * guides(4), scan, insert)[0]
    observed = first["clearance"]
    assert observed["status"] == "loose" and observed["play_mm"] == 5
    trial = observed["trial"]
    assert trial["length_mm"] == 10 and trial["height_mm"] > 6
    revised = contacts.supports(pose * guides(trial["height_mm"]), scan, insert)[0]
    assert revised["name"] == first["name"]
    assert revised["opening_mm"] == first["opening_mm"]
    assert revised["clearance"]["gaps_mm"] == [0.5, 0.5]
    assert revised["clearance"]["status"] == "estimated"
    assert "trial" not in revised["clearance"]


def test_one_side_can_collide_even_if_the_opening_is_wide_enough():
    part = guides(10)
    gap = contacts.supports(part, Pos(0, 1, 0) * stepped(), "-Z")[0]["clearance"]
    assert gap["gaps_mm"] == [1.5, -0.5]
    assert gap["status"] == "overlap"
    assert "play_mm" not in gap
    tight = contacts.supports(guides(10, 19.9), stepped(), "-Z")[0]["clearance"]
    assert tight["status"] == "tight" and "play_mm" not in tight


def test_shorten_guides_around_a_shoulder_and_preserve_the_center():
    narrow = trimesh.creation.box([100, 20, 12]).apply_translation([0, 0, 6])
    shoulder = trimesh.creation.box([10, 24, 12]).apply_translation([8, 0, 6])
    item = objects.Scan("case", trimesh.util.concatenate([narrow, shoulder]))
    first = contacts.supports(guides(8), item, "-Z")[0]
    assert first["clearance"]["status"] == "overlap"
    trial = first["clearance"]["trial"]
    assert trial["length_mm"] == 5
    assert trial["height_mm"] == 8


def test_no_trial_when_the_object_is_narrow_at_every_height():
    sample = contacts.supports(guides(10, 25), stepped(), "-Z")[0]["clearance"]
    assert sample["status"] == "loose" and "trial" not in sample


def test_a_handle_in_the_open_side_does_not_set_the_gap():
    body = trimesh.creation.cylinder(radius=36, height=100, sections=128).apply_translation([0, 0, 50])
    handle = trimesh.creation.box([22, 10, 60]).apply_translation([42, 0, 40])
    cup = objects.Scan("cup", trimesh.util.concatenate([body, handle]))
    lip = Pos(0, 0, 9) * (Cylinder(41, 18) - Cylinder(38, 20))
    lip -= Pos(39, 0, 9) * Box(30, 42, 30)
    span = contacts.supports(lip, cup, "-Z")[0]
    assert span["clearance"]["play_mm"] == pytest.approx(4, abs=0.05)
    assert "trial" not in span["clearance"]
    span["state"] = "unconfirmed"
    assert "recorded size" in clearance.check(span, 80)
    assert span["clearance"]["status"] == "uncertain"


@pytest.mark.parametrize("state", ["unconfirmed", "blocked", "unused"])
def test_do_not_suggest_preserving_an_unverified_or_blocked_opening(state):
    span = contacts.supports(guides(4), stepped(), "-Z")[0]
    assert span["clearance"]["trial"]
    span["state"] = state
    clearance.check(span, 22 if state == "blocked" else 20)
    assert "extra_mm" not in span
    assert "trial" not in span.get("clearance", {})
    if state == "blocked":
        assert "clearance" not in span


def test_closed_opening_surplus_needs_a_confirmed_size():
    span = {"label": "width", "state": "unconfirmed", "opening_mm": 25}
    assert clearance.check(span, 20) is None
    assert "extra_mm" not in span
    span["state"] = "checked"
    assert "5 mm" in clearance.check(span, 20)
    assert span["extra_mm"] == 5


def test_rebuild_resolves_play_but_keeps_the_measurement(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect()
    project = db.create_project(conn, "Desk")

    def call(tool, **params):
        result = mcp_server.dispatch(conn, tool, dict(project_id=project, **params), "")
        assert not result.is_error, result.content[0].text
        return json.loads(result.content[0].text)

    path = tmp_path / "case.stl"
    stepped().mesh.export(path)
    call("add_object", path=str(path))
    name = "case_width_y_at_x_50_mm"
    call("record_measurement", name=name, value_mm=20, how="outside width", provisional=False)
    source = f'''from nurb import *

@part
def dock(height=4.0):
    gap = measured("{name}") + 1
    deck = Pos(0, 0, 2) * Box(120, 44, 4)
    for side in (-1, 1):
        deck += Pos(0, side * (gap / 2 + 1), 4 + height / 2) * Box(10, 2, height)
    return show_with(deck, Pos(0, 0, 4) * scanned("case"), insert="-Z", access={{}})
'''
    first = call("write_part_source", part_name="dock", source=source)
    [span] = first["stats"]["object_fit"]["spans"]
    assert span["state"] == "checked" and span["measured_mm"] == 20
    assert span["extra_mm"] == 1 and span["clearance"]["play_mm"] == 5
    assert any("side play" in f["message"] for f in first["findings"])
    note = call("read_findings", part_name="dock")["fit_note"]
    assert "clearance.trial" in note and "Keep the opening at 21 mm" in note
    height = span["clearance"]["trial"]["height_mm"]
    final = call("write_part_source", part_name="dock", source=source.replace("height=4.0", f"height={height}"))
    assert final["passed"] and "fit_note" not in final and "asked" not in final
    [span] = final["stats"]["object_fit"]["spans"]
    assert span["measured_mm"] == 20 and span["clearance"]["play_mm"] == 1
    conn.close()
