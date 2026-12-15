"""One scan workflow for clients with images and clients that only read text."""

import base64
import io
import json

import pytest
import trimesh
from build123d import Box, Pos, Rot
from PIL import Image

from nurb import Mesh, checks, db, mcp_server, object_fit, objects, serve, show_with


def test_profile_question_and_answer_drive_the_verified_build(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect()
    project = db.create_project(conn, "Case stand")

    def call(tool, **args):
        return mcp_server.dispatch(conn, tool, {"project_id": project, **args}, "")

    # A wider head must not set the front guide spacing.
    case = trimesh.creation.box([40, 20, 12])
    head = trimesh.creation.box([20, 34, 15]).apply_translation([30, 0, 1.5])
    path = tmp_path / "case.stl"
    trimesh.util.concatenate([case, head]).export(path)
    assert not call("add_object", path=str(path)).is_error
    section = dict(object="case", along="x", across="y", at_mm=12)
    result = call("profile_object", **section)
    data = json.loads(result.content[0].text)
    assert "widest span" in data["note"]
    assert data["span_mm"] == 20 and data["outside_mm"] == 34
    assert data["sections_mm"][-1][1] == 34
    chart = result.content[1].data
    image = Image.open(io.BytesIO(base64.b64decode(chart))).convert("RGBA")
    assert image.getpixel((240, 228)) == (255, 132, 92, 255)
    assert not image.getpixel((0, 0))[3]

    ask = dict(name="case_width", measure="Across the case 12 mm up from the narrow end.",
               why="Sets the opening.", unit="mm", guess_mm=data["span_mm"])
    question = call("ask_measurement", **ask, section=section)
    assert not question.is_error
    assert "leading rim" in json.loads(question.content[0].text)["fit_note"]
    for bad in ({"at_mm": 100}, {"across": "x"}, {"object": "unknown"}):
        assert call("ask_measurement", **ask, section={**section, **bad}).is_error
    [(ask_id, card, _)] = mcp_server._open_asks(conn, project)

    def visible_card():
        return next(m["payload"]["ask"] for m in serve._project(conn, project)["messages"] if m["id"] == ask_id)

    assert visible_card()["diagram"] == card["diagram"] == chart
    mcp_server.answer_ask(conn, project, ask_id, "reply", size="21.5", how="calipers")
    assert "diagram" not in visible_card()
    assert ask["measure"] in db.measurements_of(conn, project)[0]["how"]
    source = '''from nurb import *

@part
def stand():
    width = measured("case_width") + 1.2
    base = Pos(-10, 0, 2) * Box(32, width + 6, 4)
    for side in (-1, 1):
        base += Pos(-10, side * (width / 2 + 1.5), 6) * Box(32, 3, 6)
    return show_with(base, Pos(0, 0, 4) * scanned("case"), insert="-Z",
                     access={"buttons": Pos(20, 18, 16) * Box(10, 12, 12)})
'''
    built = json.loads(call("write_part_source", part_name="stand", source=source).content[0].text)
    assert built["status"] == "ok" and built["passed"], built
    assert built["stats"]["bbox"][1] == 28.7
    assert built["stats"]["object_fit"] == {"insert": "-Z", "access": ["buttons"]}
    seated = source.replace('insert="-Z",', '')
    again = json.loads(call("write_part_source", part_name="stand", source=seated).content[0].text)
    assert again["stats"]["object_fit"]["insert"] is None
    assert "without a travel check" in again["fit_note"]
    assert "access_box" not in again["fit_note"]
    slide = source[:source.index(',\n                     access=')] + ")\n"
    missing = json.loads(call("write_part_source", part_name="stand", source=slide).content[0].text)
    assert missing["stats"]["object_fit"] == {"insert": "-Z", "access": None}
    assert "access_box" in missing["fit_note"] and "without a travel check" not in missing["fit_note"]
    stored = json.loads(call("read_findings", part_name="stand").content[0].text)
    assert stored["fit_note"] == missing["fit_note"]
    none = slide.replace('insert="-Z"', 'insert="-Z", access={}')
    explicit = json.loads(call("write_part_source", part_name="stand", source=none).content[0].text)
    assert explicit["stats"]["object_fit"]["access"] == []
    assert "fit_note" not in explicit
    proxy = slide.replace('scanned("case")', 'Pos(0, 0, 6) * Box(40, 20, 12)')
    reference = json.loads(call("write_part_source", part_name="stand", source=proxy).content[0].text)
    assert "objects" not in reference["stats"]
    assert "measured reference" in reference["fit_note"]
    conn.close()


def test_empty_sections_do_not_invent_a_width():
    a = trimesh.creation.box([10, 10, 10])
    both = trimesh.util.concatenate([a, a.copy().apply_translation([0, 0, 20])])
    data, _ = object_fit.profile(both, "z", "x")
    assert [15, None] in data["sections_mm"]
    with pytest.raises(ValueError, match="empty"):
        object_fit.diagram(both, "z", "x", 15)


@pytest.mark.parametrize("axis", ["X", "Y", "Z", "-X", "-Y", "-Z"])
def test_thin_lip_blocks_travel_only_on_the_way_in(axis):
    direction = objects._direction(axis)

    def lip():
        return Pos(*(-direction * 15.3)) * Box(*(6 - 5.8 * abs(direction)))

    item = Box(8, 8, 8)
    assert not checks.run(show_with(lip(), item), only=["object"])
    found = checks.run(show_with(lip(), item, insert=axis), only=["object"])
    assert len(found) == 1 and found[0].severity == "fail"
    assert "way in and out" in found[0].message
    assert abs(found[0].where["XYZ".index(axis[-1])]) == pytest.approx(15.4)
    opposite = axis[1:] if axis.startswith("-") else "-" + axis
    assert not checks.run(show_with(lip(), item, insert=opposite), only=["object"])


def test_mesh_holder_does_not_claim_an_unchecked_path():
    lip = Mesh(Pos(0, 0, 10) * Box(10, 10, 1))
    item = Box(6, 6, 6)
    part = show_with(lip, item, insert="-Z", access={"plug": Pos(0, 0, 9) * Box(3, 3, 3)})
    found = checks.run(part, only=["object"])
    assert any("way in and out" in f.said for f in found)
    assert any("plug" in f.said for f in found)


def test_contact_is_allowed_but_the_operating_space_must_remain_free():
    base = Box(40, 40, 4)
    item = Pos(0, 0, 7) * Box(20, 20, 10)
    free = Pos(16, 0, 5) * Box(6, 6, 6)
    button = Pos(12, 0, 2) * Box(2, 4, 4)
    part = show_with(base, item, insert="-Z", access={"button": button, "handle": free})
    found = checks.run(part, only=["object"])
    assert len(found) == 1 and "button" in found[0].said and found[0].severity == "fail"
    with pytest.raises(ValueError, match="direction"):
        show_with(Box(1, 1, 1), item, insert="up")
    with pytest.raises(ValueError, match="solids"):
        show_with(Box(1, 1, 1), item, access={"button": "right side"})


@pytest.mark.parametrize("depth, blocked", [(50, False), (80, True)])
@pytest.mark.parametrize("mesh", [False, True])
def test_standing_remote_can_slide_in_but_the_lips_can_block_fingers(depth, blocked, mesh):
    remote = objects.Scan("remote", trimesh.creation.box([40, 140, 14]))
    remote = Rot(90, 0, 0) * Pos(0, 73, 15) * remote
    buttons = remote.access_box("Z", center=(20, 87), size=(38, 68), depth=22, inset=2)
    assert tuple(buttons.bounding_box().min) == pytest.approx((-19, -44, 56))
    holder = Pos(0, -15, 1.5) * Box(46, 30, 3)
    for x in (-17, 17):
        holder += Pos(x, -25, 3 + depth / 2) * Box(10, 3, depth)
    if mesh:
        holder = Mesh(holder)
    volume = holder.volume
    part = show_with(holder, remote, insert="-Z", access={"buttons": buttons})
    found = checks.run(part, only=["object"])
    assert part.volume == pytest.approx(volume)
    assert len(found) == int(blocked)
    if blocked:
        assert found[0].severity == "fail" and "buttons" in found[0].message
        assert abs(found[0].where[0]) > 12  # On one of the lips, not in the open notch.


def test_negative_face_uses_original_low_corner_and_rejects_invalid_spaces():
    scan = objects.Scan("case", trimesh.creation.box([30, 20, 10]).apply_translation([2, 4, 6]))
    plug = scan.access_box("-X", center=(3, 6), size=(10, 4), depth=8)
    assert tuple(plug.bounding_box().min) == pytest.approx((-21, -8, 5))
    for bad in ({"center": (21, 4)}, {"face": "top"}, {"size": (2, 0)}, {"depth": float("nan")}, {"inset": 31}):
        with pytest.raises(ValueError):
            scan.access_box(**{**dict(face="-X", center=(3, 6), size=(10, 4), depth=8), **bad})


@pytest.mark.parametrize("expression", ['scale(scanned("case"), by=0.98)', 'scanned("case").scaled(0.98)'])
def test_resizing_a_scan_explains_how_to_use_measured_dimensions(tmp_path, expression):
    from nurb import engine_run

    (tmp_path / "objects").mkdir()
    (tmp_path / "parts").mkdir()
    trimesh.creation.box([40, 20, 12]).export(tmp_path / "objects/case.stl")
    (tmp_path / "parts/tray.py").write_text(f'''from nurb import *

@part
def tray():
    return show_with(Box(40, 20, 3), {expression})
''')
    result = engine_run._build_in_process(tmp_path, "tray")
    assert "adjust the holder" in result["error"]
    assert "measured()" in result["traceback"]
    assert result["glb_bytes"] is None
