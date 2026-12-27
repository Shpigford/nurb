"""Group and Main: older parts still load with them, and what else the annotation says still counts."""

from nurb import *
from nurb.builder import describe


def test_an_older_parts_tags_leave_its_choices_and_colors_alone():
    @part
    def tag(
        text: Annotated[str, Main] = "NURB",
        width: Annotated[float, Group("Size")] = 40.0,
        style: Annotated[Literal["raised", "flush"], Group("Text"), Main] = "raised",
        text_color: Annotated[FilamentColor, Group("Colors")] = "#ffffff",
        font: Annotated[Font, Group("Text")] = "Standard",
    ):
        return Box(width, 10, 2)

    rows = {row["name"]: row for row in describe(tag._nurb, tag._nurb.params)}
    assert {name: row["kind"] for name, row in rows.items()} == {"text": "str", "width": "float", "style": "choice", "text_color": "color", "font": "choice"}
    assert rows["style"]["options"] == ["raised", "flush"] and tag._nurb.fonts == {"font"}
