"""Derive a measurement card from the actual support in the holder."""

import base64
import json

import pytest
import trimesh
from build123d import Box, Cylinder, Pos, Rot

from nurb import contacts, db, mcp_server, object_fit, objects, serve


def rails(stations, gap=22):
    base = Pos(0, 0, -2) * Box(120, 44, 4)
    for x in stations:
        for side in (-1, 1):
            base += Pos(x, side * (gap / 2 + 1), 4) * Box(10, 2, 8)
    return base


def device():
    return objects.Scan("case", trimesh.creation.box([100, 20, 12]).apply_translation([0, 0, 6]))


@pytest.mark.parametrize("pose, insert", [
    (Pos(3, 5, 8), "-Z"),
    (Rot(0, 0, 90), "-Z"),
    (Rot(0, 0, 180), "-Z"),
    (Rot(90, 0, 0), "Y"),
])
def test_rail_station_follows_the_original_object(pose, insert):
    row = contacts.supports(pose * rails([-18]), pose * device(), insert)[0]
    assert row["section"] == {"along": "x", "across": "y", "object": "case", "at_mm": 32}
    assert row["estimate_mm"] == 20
    assert row["opening_mm"] == 22


def test_do_not_guess_at_ambiguous_missing_or_unrelated_contacts():
    assert contacts.supports(rails([-25, 15]), device(), "-Z") == []
    assert contacts.supports(rails([]), device(), "-Z") == []
    assert contacts.supports(rails([-25], gap=38), device(), "-Z") == []
    assert contacts.supports(rails([-25]), Rot(0, 0, 8) * device(), "-Z") == []
    half = trimesh.creation.box([30, 20, 12])
    pieces = [half.copy().apply_translation([x, 0, 6]) for x in (-35, 35)]
    empty = objects.Scan("case", trimesh.util.concatenate(pieces))
    assert contacts.supports(rails([0]), empty, "-Z") == []


def test_lip_uses_its_inside_face_and_ignores_the_handle_side():
    body = trimesh.creation.cylinder(radius=36, height=100).apply_translation([0, 0, 50])
    handle = trimesh.creation.box([22, 10, 60]).apply_translation([42, 0, 40])
    cup = objects.Scan("cup", trimesh.util.concatenate([body, handle]))
    lip = Pos(0, 0, 9) * (Cylinder(41, 18) - Cylinder(38, 20))
    assert contacts.supports(lip, cup, "-Z") == []
    opposite = lip - Pos(-39, 0, 9) * Box(30, 42, 30)
    assert contacts.supports(opposite, cup, "-Z")[0]["section"]["at_mm"] == 18
    lip -= Pos(39, 0, 9) * Box(30, 42, 30)
    for pose, axis in [(Pos(), "-Z"), (Rot(180, 0, 0), "Z")]:
        row = contacts.supports(pose * lip, pose * cup, axis)[0]
        assert row["section"] == {"along": "z", "across": "y", "object": "cup", "at_mm": 18}
        assert row["opening_mm"] == 76
        assert row["estimate_mm"] == 72


SOURCE = '''from nurb import *

@part
def dock(at=32.0):
    gap = 22.0
    deck = Pos(0, 0, 2) * Box(120, 44, 4)
    for side in (-1, 1):
        deck += Pos(at - 50, side * (gap / 2 + 1), 8) * Box(10, 2, 8)
    return show_with(deck, Pos(0, 0, 4) * scanned("case"), insert="-Z", access={})
'''


def test_card_and_answer_stay_with_one_contact(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect()
    project = db.create_project(conn, "Desk")

    def call(tool, **args):
        result = mcp_server.dispatch(conn, tool, dict(project_id=project, **args), "")
        assert not result.is_error, result.content[0].text
        return json.loads(result.content[0].text)

    path = tmp_path / "case.stl"
    device().mesh.export(path)
    call("add_object", path=str(path))

    def write(source):
        return call("write_part_source", part_name="dock", source=source)

    first = write(SOURCE)
    assert "marked section" in first["fit_note"]
    [(old_id, card, _)] = mcp_server._open_asks(conn, project)
    assert first["asked"] == [card["name"]]
    assert "32 mm" in card["measure"]
    original = mcp_server._object_mesh(conn, db.get_project(conn, project), "case")
    png, _ = object_fit.diagram(original, "x", "y", 32)
    assert base64.b64decode(card["diagram"]) == png
    visible = next(m["payload"]["ask"] for m in serve._project(conn, project)["messages"] if m["id"] == old_id)
    assert visible["diagram"] == card["diagram"]
    assert visible["name"] == "case width"
    write(SOURCE + "\n")
    assert [q[0] for q in mcp_server._open_asks(conn, project)] == [old_id]

    moved = SOURCE.replace("32.0", "40.0")
    write(moved)
    [(new_id, other, _)] = mcp_server._open_asks(conn, project)
    assert card["diagram"] != other["diagram"] and card["name"] != other["name"]
    with pytest.raises(LookupError):
        mcp_server.answer_ask(conn, project, old_id, "stale", size="20")
    answer = mcp_server.answer_ask(conn, project, new_id, "fresh", size="20", how="calipers")
    assert "Case width at 40 mm" in answer["say"]
    assert other["measure"] in db.measurements_of(conn, project)[0]["how"]
    fixed = moved.replace("gap = 22.0", f'gap = measured("{other["name"]}") + 1')
    result = write(fixed)
    assert result["stats"]["object_fit"]["spans"][0]["state"] == "checked"
    assert "asked" not in result and "fit_note" not in result
    assert write(fixed.replace("40.0", "32.0"))["asked"] == [card["name"]]
    conn.close()


@pytest.mark.parametrize("pose, insert", [(Pos(), "-Z"), (Rot(180, 0, 0), "Z"), (Rot(90, 0, 0), "Y")])
def test_pin_above_short_guides_is_excluded_from_the_caliper_span(pose, insert):
    body = device().mesh
    pin = trimesh.creation.box([4, 10, 2]).apply_translation([-18, 14, 10])
    scan = objects.Scan("case", trimesh.util.concatenate([body, pin]))
    row = contacts.supports(pose * rails([-18]), pose * scan, insert)[0]
    assert row["section"] == {"along": "z", "across": "y", "object": "case", "at_mm": 8}
    assert row["estimate_mm"] == 20
    assert row["clearance"]["gaps_mm"] == [1, 1]
    assert "8 mm from the base" in row["question"]
    # Narrowing a guide must not make the pin the new measurement target.
    tight = contacts.supports(pose * rails([-18], gap=19), pose * scan, insert)[0]
    assert tight["name"] == row["name"] and tight["clearance"]["status"] == "overlap"
    # The same pin intersects the guides lower down. Never hide a collision.
    pin.apply_translation([0, 0, -4])
    blocked = objects.Scan("case", trimesh.util.concatenate([body, pin]))
    rows = contacts.supports(pose * rails([-18]), pose * blocked, insert)
    assert not rows or rows[0]["clearance"]["status"] == "overlap"


def test_skip_an_alternate_view_when_an_unrelated_bulge_hides_one_contact():
    pin = trimesh.creation.box([4, 10, 2]).apply_translation([-18, 14, 10])
    other = trimesh.creation.box([8, 6, 10]).apply_translation([30, 12, 6])
    scan = objects.Scan("case", trimesh.util.concatenate([device().mesh, pin, other]))
    assert contacts.supports(rails([-18]), scan, "-Z") == []


def with_stops(offset=0):
    dock = rails([-18])
    dock += Pos(-52, 0, 4) * Box(2, 6, 8)
    for y in (-7, 7):
        dock += Pos(52 + (offset if y > 0 else 0), y, 3) * Box(2, 4, 6)
    return dock


@pytest.mark.parametrize("pose, insert", [(Pos(), "-Z"), (Rot(0, 0, 90), "-Z"), (Rot(90, 0, 0), "Y")])
def test_split_end_stops_get_an_independent_section(pose, insert):
    width, depth = contacts.supports(pose * with_stops(), pose * device(), insert)
    assert depth["section"] == {"along": "z", "across": "x", "object": "case", "at_mm": 6}
    assert depth["name"] != width["name"] and depth["axis"] != width["axis"]
    assert depth["opening_mm"] == pytest.approx(102)
    assert depth["estimate_mm"] == 100
    assert depth["clearance"]["gaps_mm"] == [1, 1]


def test_offset_or_missing_foot_cannot_confirm_end_spacing():
    [width] = contacts.supports(with_stops(offset=1), device(), "-Z")
    assert width["label"] == "case width"
    foot = trimesh.creation.box([6, 4, 9]).apply_translation([52, -7, 4.5])
    one_foot = objects.Scan("case", trimesh.util.concatenate([device().mesh, foot]))
    [width] = contacts.supports(with_stops(), one_foot, "-Z")
    assert width["label"] == "case width"


def test_depth_card_is_independent_of_width_and_tracks_stop_height(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect()
    project = db.create_project(conn, "Holder")

    def call(tool, **args):
        result = mcp_server.dispatch(conn, tool, dict(project_id=project, **args), "")
        assert not result.is_error, result.content[0].text
        return json.loads(result.content[0].text)

    def write(source):
        return call("write_part_source", part_name="dock", source=source)

    path = tmp_path / "case.stl"
    device().mesh.export(path)
    call("add_object", path=str(path))
    source = SOURCE.replace("    return show_with", """    depth = 102.0
    deck += Pos(-depth/2-1, 0, 8) * Box(2, 6, 8)
    for y in (-7, 7):
        deck += Pos(depth/2+1, y, 7) * Box(2, 4, 6)
    return show_with""")
    result = write(source)
    width, depth = result["asked"]
    assert depth == "case_width_x_at_z_6_mm"
    questions = [ask for _, ask, _ in mcp_server._open_asks(conn, project)]
    assert len({q["diagram"] for q in questions}) == 2
    for name, value in [(width, 20), ("base_depth", 102.5)]:
        call("record_measurement", name=name, value_mm=value, how="at contact", provisional=False)
    bound = source.replace("gap = 22.0", f'gap = measured("{width}") + 2')
    bound = bound.replace("access={}", f'access={{}}, spans={{"{depth}": "base_depth"}}')
    result = write(bound)
    w, d = result["stats"]["object_fit"]["spans"]
    assert w["state"] == "checked" and d["state"] == "blocked"
    assert not result["passed"] and not mcp_server._open_asks(conn, project)
    fixed = bound.replace("depth = 102.0", 'depth = measured("base_depth") + 1')
    result = write(fixed)
    assert result["passed"] and "asked" not in result
    w, d = result["stats"]["object_fit"]["spans"]
    assert d["state"] == "checked" and d["extra_mm"] == 1
    moved = fixed.replace("y, 7) * Box(2, 4, 6)", "y, 6) * Box(2, 4, 4)")
    assert write(moved)["asked"] == ["case_width_x_at_z_4_mm"]
    conn.close()
