"""A thing somebody has, drawn with the places where a system of theirs can hold on. The designs are the ones of the guide page."""

import json
import pathlib
import re

import pytest
from test_asks import conn, project  # noqa: F401
from test_found import PAGE, size

from nurb import around, db, found, found_photo, guide, mcp_server, pages, systems

TOPIC = (pathlib.Path(around.__file__).parent / "topics/around-something.md").read_text(encoding="utf-8")
PANEL, TABLE, DRAWER, HOOK = re.findall(r"```python\n(from build123d.*?)```", TOPIC, re.S)
SIZES = {
    PANEL: {"slot_spacing": 40, "room_behind": 12, "sheet_thickness": 1.2, "slot_width": 6, "slot_length": 20},
    TABLE: {"table_thickness": 25},
    DRAWER: {"drawer_width": 296, "drawer_depth": 520, "drawer_height": 86},
}


@pytest.fixture(autouse=True)
def open_systems(monkeypatch):
    monkeypatch.setattr(systems, "OPEN", True)
    monkeypatch.setattr(found_photo, "fetch", lambda *_: None)
    monkeypatch.setattr(pages, "look", lambda rows, _: dict.fromkeys(rows, "found"))


def folder(tmp_path, source, **sizes):
    (tmp_path / "parts").mkdir()
    (tmp_path / "base.py").write_text(source, encoding="utf-8")
    (tmp_path / "measurements.toml").write_text("".join(f'[{name}]\nvalue = {mm}\nunit = "mm"\nhow = "x"\n' for name, mm in {**SIZES.get(source, {}), **sizes}.items()), encoding="utf-8")
    return tmp_path


@pytest.mark.parametrize("source, marks", [(PANEL, 3), (TABLE, 1), (DRAWER, 1)], ids=["panel", "table", "drawer"])
def test_a_panel_an_edge_and_a_drawer(tmp_path, source, marks):
    made = around.drawn(folder(tmp_path, source))
    assert made["wrong"] == [] and len(made["marks"]) == marks
    assert around._png(made, around.read(source, SIZES[source])["whole"], False)[:4] == b"\x89PNG"


def test_places_that_are_not_on_the_thing_are_found(tmp_path):
    assert "nothing of the thing" in " ".join(around.drawn(folder(tmp_path, PANEL, slot_spacing=60))["wrong"]), "the last ones are past its edge"


def test_an_edge_has_to_be_where_the_thing_is(tmp_path):
    assert "outside the drawing" in " ".join(around.drawn(folder(tmp_path, TABLE.replace("Pos(0, 20, -THICK", "Pos(0, 10, -THICK"), table_thickness=25))["wrong"])


def test_the_hook_of_the_guide_goes_into_the_panel_as_it_is_drawn_now(tmp_path):
    from nurb import goes_on

    for n, thick in enumerate((1.2, 2.0)):  # the second time from another copy, in the same build worker
        root = tmp_path / str(n)
        root.mkdir()
        folder(root, PANEL, **{**SIZES[PANEL], "sheet_thickness": thick})
        (root / "system.py").write_text(HOOK, encoding="utf-8")
        _, sources, numbers = systems._here(root)
        pair = goes_on.pair(systems.read(sources, numbers)["fits"]["hook"], root, sources, numbers)
        assert pair["gives"][0][:, 2].min() == pytest.approx(-thick - 0.3 - 2.4)


def test_nurb_says_the_numbers_itself():
    rows = around._rows(around.read(PANEL, SIZES[PANEL]), {})
    assert [(row["what"], row["value"]) for row in rows] == [("Slots", "81"), ("Side to side and up", "40 mm"), ("Behind it", "12 mm")]
    assert around._rows(around.read(TABLE, SIZES[TABLE]), {"table_thickness": (25, "guess")})[1]["value"] == "about 25 mm"
    twice = PANEL.replace('"places": [{', '"places": [{"what": "Round holes", "says": "A peg goes in", "takes": "slot", "first": [-140, -140, 0], "steps": {"x": "slot_spacing", "y": "slot_spacing"}, "count": [8, 8]}, {')
    assert [row["what"] for row in around._rows(around.read(twice, SIZES[PANEL]), {})] == ["Round holes", "Side to side and up", "Slots", "Behind it"], "the same distance once"
    with pytest.raises(around.Refused, match="Ask for that size first"):
        around.read(PANEL, {})


def test_the_thing_is_there_with_the_card_and_follows_what_they_type(conn, project):  # noqa: F811
    def call(tool, **args):
        said = mcp_server.dispatch(conn, tool, {"project_id": project, **args}, "")
        assert not said.is_error, said.content[0].text
        return said

    more = {name: size(name, name, (mm, "maker"), **({"decides_fit": True} if name == "sheet_thickness" else {})) for name, mm in SIZES[PANEL].items()}
    call("ask_found", products=[{"name": "Slotted panel", "about": "gray", "link": PAGE, "from": "maker", "sizes": list(more.values())}])
    said = call("show_base", source=PANEL)
    assert json.loads(said.content[0].text)["not_measured"] and said.content[1].mime_type == "image/png"
    part = db.draft_of(conn, project)
    before = around.of(conn, part)
    assert before["rows"][0]["value"] == "81" and before["need"] is None, "first the card, then its sizes"

    found.confirm(conn, project, found._cards(conn, project, mcp_server.ALL_CHATS)[0][0]["id"])
    asked = around.of(conn, part)
    assert asked["need"]["what"] == "sheet_thickness" and asked["need"]["guess_mm"] == 1.2
    mcp_server.answer_ask(conn, project, asked["need"]["id"], "a", "1.5")
    after = around.of(conn, part)
    assert after["need"] is None and after["picture"]["url"] != asked["picture"]["url"], "drawn anew with what they typed"
    assert around.picture(conn, project)[0]["thing"][0][:, 2].min() == pytest.approx(-1.5, abs=1e-5)


def test_nobody_hears_of_it_while_the_switch_is_closed(conn, monkeypatch):  # noqa: F811
    assert "show_base" in {tool.name for tool in mcp_server.offered()} and "around-something" in guide.topics()
    monkeypatch.setattr(systems, "OPEN", False)
    assert "show_base" not in {tool.name for tool in mcp_server.offered()} and "around-something" not in guide.topics()
