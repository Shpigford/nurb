"""What a design says the things around it are made of: a color, and whether it is see-through."""

import io

import numpy as np
import pytest
import trimesh
from PIL import Image

from nurb import *  # noqa: F403
from nurb import raster
from nurb.builder import to_glb


def nodes(shape):
    scene = trimesh.load(io.BytesIO(to_glb(shape)), file_type="glb")
    return {name: scene.geometry[scene.graph[name][1]].metadata for name in scene.graph.nodes_geometry}


def table(paint):
    @part  # noqa: F405
    def block():
        return Box(10, 10, 10)  # noqa: F405

    @assembly  # noqa: F405
    def scene():
        glass = Pos(30, 0, 0) * Cylinder(8, 20)  # noqa: F405
        return [Box(10, 10, 10), obstacle(paint(glass), "A glass"), obstacle(Pos(-30, 0, 0) * Box(5, 5, 5), "A wall")]  # noqa: F405

    return scene()


def test_what_nobody_colored_stays_the_plain_thing_it_was():
    names = nodes(table(lambda glass: glass))
    assert [name for name in names if name.startswith("context")] == ["context"]
    assert not any("look" in told for told in names.values())


def test_a_colored_thing_is_a_node_of_its_own_that_older_readers_still_take_for_scenery():
    names = nodes(table(lambda glass: Pos(0, 0, 5) * add_color(glass, "#9CC3DC", clear=True)))  # noqa: F405
    assert names["context@@1"]["look"] == {"color": "#9cc3dc", "clear": True}
    assert names["context@@1"]["placed"][0]["name"] == "A glass"
    assert "look" not in names["context"]


def test_a_bought_thing_can_be_clear_and_nothing_else_is():
    names = nodes(table(lambda glass: glass))
    tube = nodes(made(add_color(Cylinder(4, 30), "#cfd8e0", clear=True), "bought", "Tube"))  # noqa: F405
    assert [told["look"] for told in tube.values()] == [{"clear": True}]
    assert not any("look" in told for told in names.values())


def test_only_a_whole_thing_is_clear():
    with pytest.raises(ValueError, match="whole thing"):
        add_color(Box(9, 9, 9), "#ffffff", Box(3, 3, 9), clear=True)  # noqa: F405


def test_the_picture_of_a_scene_has_the_things_in_their_colors():
    def green(shape):
        seen = np.asarray(Image.open(io.BytesIO(raster.render(to_glb(shape), 200, 150, view="iso"))).convert("RGB")).astype(int)
        return int(((seen[..., 1] > seen[..., 0] + 40) & (seen[..., 1] > seen[..., 2] + 40)).sum())

    assert green(table(lambda leaf: leaf)) == 0
    assert green(table(lambda leaf: add_color(leaf, "#30b040"))) > 200  # noqa: F405
