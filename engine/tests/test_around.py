"""A thing somebody has, drawn with the places where a system of theirs can hold on, and what they hang there. The designs are nurb's own
ready things and the ones of the guide page."""

import json
import pathlib
import re

import pytest
from test_asks import conn, project  # noqa: F401
from test_found import PAGE, size

from nurb import around, around_ready, db, first_set, found, found_photo, guide, mcp_server, pages, pick_joint, systems

TOPIC = (pathlib.Path(around.__file__).parent / "topics/around-something.md").read_text(encoding="utf-8")
OWN = re.findall(r"```python\n(.*?)```", TOPIC, re.S)[-1]
WAYS = {kind: way for kind, way in around_ready.WAYS.items() if kind != "drawer"}
PANEL = around_ready.source("panel", "Slotted panel", PAGE)
BOARD = {"kind": "panel", "name": "Pegboard", "count": [23, 32], "sizes": {"sheet_thickness": 6.35, "slot_width": 6.35, "slot_length": 6.35, "slot_spacing": 25.4, "slot_spacing_up": 25.4}}
CRATE = {"kind": "crate", "name": "Wooden crate", "sizes": {"rim_thickness": 12}}


@pytest.fixture(autouse=True)
def open_systems(monkeypatch):
    monkeypatch.setattr(systems, "OPEN", True)
    monkeypatch.setenv("NURB_SYSTEMS", "1")
    monkeypatch.setattr(found_photo, "fetch", lambda *_: None)
    monkeypatch.setattr(pages, "look", lambda rows, _: dict.fromkeys(rows, "found"))


def guesses(kind):
    return {name: mm for name, (mm, _, _) in around_ready.KINDS[kind][1].items()}


def folder(root, source, sizes):
    (root / "parts").mkdir(parents=True)
    (root / "base.py").write_text(source, encoding="utf-8")
    (root / "measurements.toml").write_text("".join(f'[{name}]\nvalue = {mm}\nunit = "mm"\nhow = "x"\n' for name, mm in sizes.items()), encoding="utf-8")
    return root


def section(way):
    return re.findall(r"```python\n(.*?)```", TOPIC.split(f"(`{way}`)\n")[1].split("\n#### ")[0].split("\n### ")[0].split("\n**A drawer**")[0], re.S)


def call(conn, project, tool, **args):  # noqa: F811
    said = mcp_server.dispatch(conn, tool, {"project_id": project, **args}, "")
    assert not said.is_error, said.content[0].text
    return said


@pytest.mark.parametrize("kind", around_ready.KINDS)
def test_each_thing_nurb_draws_by_itself_and_its_hook(tmp_path, kind):
    root = folder(tmp_path / "a", around_ready.source(kind, "Thing", count=[6, 5], between=True), guesses(kind))
    made = around.drawn(root)
    assert made["wrong"] == [] and made["marks"]
    assert around._png(made, "wall", False)[:4] == b"\x89PNG"
    if kind in WAYS:
        source, pieces = pick_joint.tried()[WAYS[kind]]
        (root / "system.py").write_text(source, encoding="utf-8")
        (root / "pieces.py").write_text(pieces, encoding="utf-8")
        answer = pick_joint.drawn(root)
        assert "wrong" not in answer, answer["wrong"]
        assert [tone for *_, tone in answer["pieces"]] == [*pick_joint.TONES[:2]], "the thing they have is gray"


def test_a_round_hole_and_a_thicker_sheet(tmp_path):
    for n, sizes in enumerate(({"slot_width": 6, "sheet_thickness": 1.2}, {"sheet_thickness": 9, "room_behind": 9})):
        base, sizes = around_ready.source("panel", "Panel", one=("slot_length",)) if n == 0 else PANEL, guesses("panel") | sizes
        root = folder(tmp_path / str(n), base, sizes)  # the second time from another copy, in the same build worker
        source, pieces = pick_joint.tried()["slot_hook"]
        (root / "system.py").write_text(pick_joint._sized(source, around_ready.fitting("slot_hook", base, sizes)), encoding="utf-8")
        (root / "pieces.py").write_text(pieces, encoding="utf-8")
        answer = pick_joint.drawn(root)
        assert "wrong" not in answer, answer["wrong"]


def test_what_is_wrong_with_a_drawing_is_said(tmp_path):
    sizes = {"groove_width": 6}
    assert around.drawn(folder(tmp_path / "a", OWN, sizes))["wrong"] == []
    assert "nothing of the thing" in " ".join(around.drawn(folder(tmp_path / "b", OWN.replace('"steps": {"x": 0}', '"first": [0, 60, 0]'), sizes))["wrong"])
    edge = around_ready.source("edge", "Table")
    moved = edge.replace("return Pos(0, deep / 2, -THICK / 2) * Box(long, deep, THICK)\n", "return Pos(0, deep / 2 - (10 if long < 100 else 0), -THICK / 2) * Box(long, deep, THICK)\n")
    assert "outside the drawing" in " ".join(around.drawn(folder(tmp_path / "c", moved, guesses("edge")))["wrong"])


def test_nurb_says_the_numbers_itself():
    rows = around._rows(around.read(PANEL, guesses("panel")), {})
    assert [(row["what"], row["value"]) for row in rows] == [("Holes", "80"), ("Side to side and up", "40 mm"), ("Thickness", "1.5 mm"), ("Behind it", "12 mm")]
    assert around._rows(around.read(around_ready.source("edge", "Table"), guesses("edge")), {"edge_thickness": (25, "guess")})[1]["value"] == "about 25 mm"
    twice = around._rows(around.read(around_ready.source("panel", "Panel", between=True), guesses("panel")), {})
    assert [row["what"] for row in twice] == ["Holes", "Side to side and up", "Holes between", "Thickness", "Behind it"], "the same distance once"
    with pytest.raises(around.Refused, match="Ask for that size first"):
        around.read(PANEL, {})


def test_one_call_draws_a_thing_without_a_maker_and_asks_for_two_sizes(conn, project):  # noqa: F811
    said = json.loads(call(conn, project, "show_base", ready=CRATE, ask=["rim_thickness", "crate_height"]).content[0].text)
    assert "End your turn" in said["next"]
    part = db.draft_of(conn, project)
    shown = around.of(conn, part)
    assert shown["need"]["guess_mm"] == 12 and "upper edge" in shown["need"]["measure"]
    mcp_server.answer_ask(conn, project, shown["need"]["id"], "a", "9.5")
    then = around.of(conn, part)
    assert then["picture"]["url"] != shown["picture"]["url"] and then["need"]["guess_mm"] == 220
    mcp_server.answer_ask(conn, project, then["need"]["id"], "b")
    assert around.of(conn, part)["need"] is None
    refused = mcp_server.dispatch(conn, "show_base", {"project_id": project, "ready": CRATE, "ask": ["rim_thickness"]}, "")
    assert refused.is_error and "measured rim_thickness already" in refused.content[0].text
    call(conn, project, "show_base", ready={**CRATE, "sizes": {"rim_thickness": 30}})
    assert around.sizes(conn, project)["rim_thickness"] == (9.5, "known"), "a guess never takes the place of what they measured"


def test_a_round_hole_is_one_size_and_the_ready_hook_fits_what_they_measured(conn, project):  # noqa: F811
    call(conn, project, "show_base", ready=BOARD, ask=["slot_width", "slot_length", "slot_spacing"])
    assert [ask["name"] for _, ask, _ in mcp_server._asks(conn, project)] == ["slot_width", "slot_spacing"]
    assert around.of(conn, db.draft_of(conn, project))["need"]["what"] == "How wide one hole is"
    for (ask_id, _, _), mm in zip(mcp_server._asks(conn, project), ("6.2", "25")):
        mcp_server.answer_ask(conn, project, ask_id, ask_id, mm)
    ways = [{"name": "Drops in", "says": "Quick.", "tried": "slot_hook"}, {"name": "Turns", "says": "Holds."}]
    assert json.loads(call(conn, project, "offer_joints", question="How?", ways=ways).content[0].text)["drawn"] == "Drops in"
    source = json.loads(pick_joint._row(conn, project)["payload"])["ways"][0]["source"]
    assert "DROP = 1.9" in source and "IN = 12.0" in source and "slot_spacing_up" not in source
    call(conn, project, "show_base", ready=BOARD)
    assert "ROUND = True" in around._source(conn, project), "again with the first guesses: what they measured is still one round hole"
    assert around_ready.same("panel", {"slot_width": 2.6}, {"slot_length": 25.4}) == {}, "a slot stays one when only its width is said again"


def test_a_product_is_drawn_from_guesses_first_and_then_from_its_page(conn, project):  # noqa: F811
    call(conn, project, "show_base", ready={"kind": "panel", "name": "Slotted panel", "count": [6, 5]})
    part = db.draft_of(conn, project)
    guessed = around.of(conn, part)["picture"]["url"]
    product = lambda sizes: {"name": "Slotted panel", "about": "gray", "link": PAGE, "from": "maker", "sizes": sizes}  # noqa: E731
    many = [size(name, name, guess_mm=5) for name in ("sheet_thickness", "slot_width", "slot_length", "room_behind")]
    refused = mcp_server.dispatch(conn, "ask_found", {"project_id": project, "products": [product(many)]}, "")
    assert refused.is_error and "3 is the most" in refused.content[0].text
    call(conn, project, "ask_found", products=[product([size("sheet_thickness", "Thickness", (1.2, "maker"), decides_fit=True), size("slot_spacing", "Spacing", (25.4, "maker"))])])
    before = around.of(conn, part)
    assert before["picture"]["url"] != guessed and before["rows"][1]["value"] == "25.4 mm" and before["need"] is None, "first the card, then its sizes"

    found.confirm(conn, project, found._cards(conn, project, mcp_server.ALL_CHATS)[0][0]["id"])
    asked = around.of(conn, part)
    assert asked["need"]["guess_mm"] == 1.2
    mcp_server.answer_ask(conn, project, asked["need"]["id"], "a", "2.5")
    assert around.of(conn, part)["need"] is None
    assert around.picture(conn, project)[0]["thing"][0][:, 2].min() == pytest.approx(-2.5, abs=1e-5), "drawn anew with what they typed"


@pytest.mark.parametrize("kind", ["panel", "bar", "crate", "edge"])
def test_from_a_picked_way_to_the_first_set_on_the_real_thing(conn, project, kind):  # noqa: F811
    call(conn, project, "show_base", ready={"kind": kind, "name": "Thing"})
    names = [{"name": "Drops in", "says": "Quick."}, {"name": "Turns", "says": "Holds."}]
    wrong = mcp_server.dispatch(conn, "offer_joints", {"project_id": project, "question": "How?", "ways": [{**names[0], "tried": "rod_hook"}, names[1]]}, "")
    assert wrong.is_error and "it needs" in wrong.content[0].text
    said = json.loads(call(conn, project, "offer_joints", question="How?", ways=[{**names[0], "tried": WAYS[kind]}, names[1]]).content[0].text)
    assert said["drawn"] == "Drops in" and "Around something they have" in said["guide"] and "loose_key" not in said["guide"]
    call(conn, project, "offer_joints", picked="Drops in")
    call(conn, project, "name_system", name="Nook")
    _, pieces, test = section(WAYS[kind])
    hook = pieces.replace("from system import *", "from nurb import *\nfrom system import *").replace("def holder():", "@part\ndef hook():").split("def pieces")[0].replace("return fit_at(", "return Rot(0, -90, 0) * fit_at(")
    for name, source in (("fit_test", test), ("hook", hook)):
        said = json.loads(call(conn, project, "write_part_source", part_name=name, source=source).content[0].text)
        run = db.latest_run(conn, mcp_server._part(conn, project, name)["id"])
        assert run["status"] == "ok", said
        assert not [one for one in json.loads(run["findings"]) if one["severity"] == "fail" or one["rule"].startswith("fit_")], json.loads(run["findings"])[0]
    begun = first_set.of(conn, project, True)
    assert begun["test"] == "fit_test" and [one["name"] for one in begun["parts"]] == ["fit_test", "hook"]
    drawn, _ = first_set.shot(conn, project)
    assert [tone for *_, tone in drawn] == [first_set.BASE, first_set.PART], "their own part on the gray thing"


def test_a_step_file_or_a_scan_can_be_the_thing(tmp_path):
    import trimesh

    root = folder(tmp_path, OWN.replace("    return Pos(0, 0, -10) * Box(500, 24, 20)", '    return load_mesh("thing.stl")').replace("from nurb import measured", "from nurb import load_mesh, measured"), {"groove_width": 6})
    mesh = trimesh.creation.box((500, 24, 20))
    mesh.apply_translation((0, 0, -10))
    mesh.export(root / "thing.stl")
    assert around.drawn(root)["wrong"] == []


def test_nobody_hears_of_it_while_the_switch_is_closed(conn, monkeypatch):  # noqa: F811
    assert "show_base" in {tool.name for tool in mcp_server.offered()} and "around-something" in guide.topics()
    monkeypatch.setattr(systems, "OPEN", False)
    assert "show_base" not in {tool.name for tool in mcp_server.offered()} and "around-something" not in guide.topics()
