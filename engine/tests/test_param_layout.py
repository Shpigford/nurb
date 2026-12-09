"""Group and Main: where a parameter sits in the panel, read off its own annotation."""

from nurb import *
from nurb.builder import describe


def rows(fn):
    return {row["name"]: row for row in describe(fn._nurb, fn._nurb.params)}


def test_tags_reach_the_rows_beside_a_choice_and_a_color():
    @part
    def tag(
        text: Annotated[str, Main] = "NURB",
        width: Annotated[float, Group("Size")] = 40.0,
        style: Annotated[Literal["raised", "flush"], Group("Text"), Main] = "raised",
        text_color: Annotated[FilamentColor, Group("Colors")] = "#ffffff",
        hole=4.0,
    ):
        return Box(width, 10, 2)

    got = rows(tag)
    assert got["text"]["main"] is True and "group" not in got["text"]
    assert got["width"]["group"] == "Size" and "main" not in got["width"]
    # The tags ride along with what the annotation already meant.
    assert got["style"]["kind"] == "choice" and got["style"]["options"] == ["raised", "flush"]
    assert got["style"]["group"] == "Text" and got["style"]["main"] is True
    assert got["text_color"]["kind"] == "color" and got["text_color"]["group"] == "Colors"
    assert "group" not in got["hole"] and "main" not in got["hole"]


def test_an_untagged_part_has_rows_exactly_as_before():
    @part
    def plain(width=10.0, color: FilamentColor = "#000000", style: Literal["a", "b"] = "a"):
        return Box(width, 10, 2)

    for row in rows(plain).values():
        assert "group" not in row and "main" not in row
    assert rows(plain)["color"]["kind"] == "color"


def test_the_part_entry_carries_the_tags(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    from nurb import db, engine_run, serve

    source = """from nurb import *


@part
def tag(text: Annotated[str, Main] = "Hi", width: Annotated[float, Group("Size")] = 30.0, depth=4.0):
    return Box(width, 10, depth)
"""
    conn = db.connect()
    project_id = db.create_project(conn, "tags")
    part_id = db.create_part(conn, project_id, "tag", source)
    engine_run.run_build(conn, part_id)
    row = next(r for r in db.parts_of(conn, project_id) if r["id"] == part_id)
    params = {p["name"]: p for p in serve._part_entry(conn, project_id, row)["params"]}
    conn.close()
    assert params["text"]["main"] is True
    assert params["width"]["group"] == "Size"
    assert "group" not in params["depth"] and "main" not in params["depth"]


def test_a_font_keeps_its_picker_inside_a_group():
    from nurb.text import FONTS

    first = next(iter(FONTS))

    @part
    def label(font: Annotated[Font, Group("Text")] = first):
        return Box(10, 10, 2)

    row = rows(label)["font"]
    assert row["kind"] == "choice" and row["group"] == "Text"
    assert label._nurb.fonts == {"font"}
