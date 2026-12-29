"""The files for a Shaper Origin, read by libraries that did not write them: every color and depth is what Shaper's
chart says, each piece is the size it is in the design, and they get onto a stick whole."""

import json
import re
import xml.etree.ElementTree as ET

import pytest

from nurb import cnc, instructions, origin, owned, sheets, sticks
from test_cnc import NOTHING, build, cut, one, plan, router  # noqa: F401
from test_laser import seen

DEPTH = "{http://www.shapertools.com/namespaces/shaper}cutDepth"


def held(bit=6.35):
    return {**NOTHING, "tools": [{"name": "Shaper Origin", "bit": f"{bit} mm"}]}


def looks(sheet):
    """[(fill, line, depth)] in the order they are drawn."""
    return [(p.get("fill"), p.get("stroke"), p.get(DEPTH)) for p in ET.fromstring(sheet["file"])]


# A pocket with a deeper one in it, a groove hardly wider than the bit, and holes for the bit, a small bit and a drill.
ALL = """
@part
def one():
    plate = Box(200, 140, 18) - Pos(-50, 0, 9) * Box(70, 90, 2 * 4) - Pos(-50, 0, 9) * Box(30, 40, 2 * 10)
    plate -= Pos(30, 0, 9) * Box(7.5, 100, 2 * 6)
    plate -= Pos(70, 40) * Cylinder(10, 40) + Pos(70, 0) * Cylinder(2.2, 40) + Pos(70, -40) * Cylinder(1.5, 40)
    return made(plate, "cnc", "Plate", material="18 mm plywood")
"""


def test_each_cut_has_its_color_and_its_own_depth(build):  # noqa: F811
    found = build("one", ALL)
    (sheet,) = plan(found, held())["sheets"]
    assert looks(sheet) == [
        ("#000000", "#000000", "18mm"),
        ("#7F7F7F", "none", "4mm"), ("#FFFFFF", "#000000", "6mm"), ("#7F7F7F", "none", "10mm"),
        *2 * [("#FFFFFF", "#000000", "18mm")], ("none", "#0068FF", None),
    ]
    assert b'width="220mm" height="160mm"' in sheet["file"]
    size, marks = seen(sheet["file"])
    assert size == pytest.approx([220, 160], abs=0.01) and marks[0][1].bounds == pytest.approx((10, 10, 210, 150), abs=0.02)
    notes = " ".join(cnc.shown(plan(found, held()))["sheets"][0]["notes"])
    assert "4.4 mm holes need a 3 mm bit" in notes and "3 mm holes are blue guides" in notes
    # Any other router still takes one depth in a file.
    with pytest.raises(sheets.Refused, match="a file carries one depth"):
        plan(found, router())


@pytest.mark.parametrize("name", ["stool", "drawer", "holder"])
def test_every_piece_is_one_file_and_what_the_bit_leaves_is_the_design(name, build):  # noqa: F811
    plan_ = plan(build(name), held(6.0))
    assert sorted(s["pieces"][0]["letter"] for s in plan_["sheets"]) == [r["letter"] for r in plan_["rows"]]
    for sheet in plan_["sheets"]:
        ((piece, left, pockets),) = cut(sheet, 6.0)
        row = piece["row"]
        whole = cnc._area([row["outline"], *row["openings"], *(cnc.outlines.ring(r) for r in row["rounds"])])
        assert left.geom_type == "Polygon" and left.area == pytest.approx(whole.area(), rel=0.03) and len(pockets) == len(row["engraved"])


@pytest.mark.parametrize(("was", "now", "why"), [
    (b'cutDepth="18mm"', b'cutDepth="12mm"', "."),
    (b'cutDepth="4mm"', b'cutDepth="5mm"', "another depth"),
    (b"#7F7F7F", b"#FFFFFF", "looks like something else"),
    (b'width="220mm"', b'width="230mm"', "."),
])
def test_a_file_that_says_something_else_is_refused(was, now, why, build):  # noqa: F811
    (sheet,) = plan(build("one", ALL), held())["sheets"]
    assert was in sheet["file"]
    with pytest.raises(sheets.Refused, match=why):
        cnc.proved(sheet["file"].replace(was, now, 1), sheet)


def test_too_thick_for_it_is_said(build):  # noqa: F811
    with pytest.raises(sheets.Refused, match="43 mm deep at most"):
        plan(build("one", one("Box(200, 200, 50)", "50 mm oak")), held())
    # It moves over the wood, so no piece is too long.
    assert plan(build("one", one("Box(3000, 200, 18)")), held())["sheets"]


def test_the_steps_are_for_the_tool_in_the_hand(build):  # noqa: F811
    found = build("stool")
    plan_ = plan(found, held())
    steps = instructions.assembly_plan(found["glb_bytes"], "Stool", lambda name: name, routed=plan_)
    said = {step["heading"]: step["text"] for step in steps if "heading" in step}
    assert "ShaperTape" in said["Shaper Origin"] and "“C Leg x2 - Stool.svg”" in said["Cut Leg"] and "Place the file again for the second one." in said["Cut Leg"]
    assert not re.search(r"CNC|CAM|tabs|clear of the bit", json.dumps([said["Shaper Origin"], said["Cut Leg"], said["Cut Top"]]))


def test_file_names_fit_a_stick():
    sheet = {"pieces": [{"row": {"letter": "A", "name": 'Shelf 1/2" <long> name that never ends at all', "pieces": [1, 2, 3]}}]}
    name = origin.filename(sheet, "Bookcase: the big one.")
    assert not set(name) & set('\\/:*?"<>|') and name.startswith("A Shelf 1 2 long") and " x3 - Bookcase the big one.svg" in name


def test_sticks_come_from_the_systems_list():
    mac = "\n".join([
        "/dev/disk3s1s1 on / (apfs, sealed, local, read-only, journaled)", "/dev/disk6s1 on /Volumes/MY STICK (msdos, local, nodev, nosuid, noowners)",
        "/dev/disk7s1 on /Volumes/BIG (exfat, local, nodev)", "/dev/disk8s1 on /Volumes/SHUT (msdos, local, read-only)", "/dev/disk0s1 on /Volumes/EFI (msdos, local)"])
    assert [(s.name, s.fat, s.read_only) for s in sticks._mac(mac)] == [("MY STICK", True, False), ("BIG", False, False), ("SHUT", True, True)]
    linux = "/dev/sda1 /boot/efi vfat rw 0 0\n/dev/sdb1 /media/me/MY\\040STICK vfat rw,nosuid 0 0\n/dev/sdc1 /run/media/me/BIG exfat rw 0 0\n"
    assert [(s.path, s.fat) for s in sticks._linux(linux)] == [("/media/me/MY STICK", True), ("/run/media/me/BIG", False)]


def test_saving_on_a_stick(tmp_path, monkeypatch):
    monkeypatch.setattr(sticks, "sticks", lambda: [sticks.Stick(str(tmp_path), "MINE", True)])
    (tmp_path / "A.svg").write_bytes(b"old")
    (tmp_path / "theirs.txt").write_bytes(b"theirs")
    assert sticks.save(str(tmp_path), [("A.svg", b"new"), ("B.svg", b"b")]) == "MINE"
    assert {p.name: p.read_bytes() for p in tmp_path.iterdir()} == {"A.svg": b"new", "B.svg": b"b", "theirs.txt": b"theirs"}
    with pytest.raises(sticks.NotSaved, match="isn’t plugged in"):
        sticks.save(str(tmp_path / "else"), [("A.svg", b"")])
    monkeypatch.setattr(sticks, "sticks", lambda: [sticks.Stick(str(tmp_path), "BIG", False)])
    with pytest.raises(sticks.NotSaved, match="FAT32"):
        sticks.save(str(tmp_path), [("A.svg", b"")])
    assert (tmp_path / "A.svg").read_bytes() == b"new"


def test_the_router_they_pick_stays_picked(monkeypatch, tmp_path):
    monkeypatch.setattr(owned, "_file", lambda: tmp_path / "workshop.json")
    owned.add(tools=[{"name": "X-Carve", "takes": "30 x 30 in"}, {"name": "Shaper Origin"}, {"name": "Drill"}])
    first = cnc.machine_of(owned.read())
    assert first["name"] == "X-Carve" and first["choice"] == ["X-Carve", "Shaper Origin"]
    owned.cut_with("Shaper Origin")
    owned.add(tools=[{"name": "Jigsaw"}])  # anything else they save leaves it
    assert cnc.machine_of(owned.read())["origin"]
    with pytest.raises(ValueError, match="no longer on the list"):
        owned.cut_with("Drill")
    owned.change("tools", "Shaper Origin", None)
    last = cnc.machine_of(owned.read())
    assert last["name"] == "X-Carve" and last["choice"] is None
