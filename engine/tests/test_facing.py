"""The side a design is seen from. The same scenes, with the same answers, are in packages/ui/src/viewer/facing.test.ts."""

import pathlib

import numpy as np
import pytest
import trimesh

from nurb import *  # noqa: F403
from nurb import facing, instructions, mcp_server, raster
from nurb.builder import to_glb


def boxes(*rows):
    """Triangles of boxes, each (size, middle)."""
    return np.concatenate([trimesh.creation.box(size, trimesh.transformations.translation_matrix(at)).triangles for size, at in rows]) if rows else np.zeros((0, 3, 3))


THING = ((100, 30, 80), (0, 0, 40))
WALL_BEHIND, WALL_BEFORE = ((200, 6, 160), (0, 20, 50)), ((200, 6, 160), (0, -20, 50))
SCENES = {
    "nothing around it": ([], 1),
    "a lamp in front of a wall": ([WALL_BEHIND], 1),
    "a shelf in a corner": ([WALL_BEHIND, ((6, 200, 160), (-60, 0, 50))], 1),
    "a corner on the other side": ([WALL_BEHIND, ((6, 200, 160), (60, 0, 50))], 0),
    "on a desk with a pot before it": ([((300, 200, 4), (0, 0, -2)), ((40, 40, 50), (0, -60, 25))], 1),
    "its wall on the side nurb looks from": ([WALL_BEFORE], -1),
}


@pytest.mark.parametrize("scene", SCENES)
def test_the_camera_goes_round_only_when_it_would_see_the_wall(scene):
    around, front = SCENES[scene]
    view, share = facing.seen(boxes(THING), boxes(*around), raster.VIEW)
    if front == 1:
        assert view.tolist() == raster.VIEW.tolist() and share > 0.6
    elif front == 0:  # still from the front, past the other wall
        assert view.tolist() == [-0.7, -0.75, 0.6] and share > 0.9
    else:
        assert view.tolist() == [-0.7, 0.75, 0.6] and share > 0.9


def test_a_thing_nobody_can_see_from_any_side_is_said_to_the_agent():
    walls = [((200, 6, 160), (0, y, 50)) for y in (-60, 60)] + [((6, 200, 160), (x, 0, 50)) for x in (-90, 90)] + [((200, 200, 6), (0, 0, 130))]
    view, share = facing.seen(boxes(THING), boxes(*walls), raster.VIEW)
    assert view.tolist() == raster.VIEW.tolist() and share < facing.HIDDEN


def design(y, clear=False):
    @assembly  # noqa: F405
    def lamp():
        body = Pos(0, 0, 40) * Box(100, 30, 80)  # noqa: F405
        return [body, obstacle(add_color(Pos(0, y, 50) * Box(200, 6, 160), "#c5bbae", clear=clear), "Hallway wall")]  # noqa: F405

    return to_glb(lamp())


def test_pictures_and_pages_go_round_together(monkeypatch):
    usual, faced = design(20), design(-20)
    assert facing.of(usual, raster.VIEW)[0].tolist() == raster.VIEW.tolist()
    assert instructions._eyes(usual) is instructions.CORNERS
    assert instructions._eyes(faced)[0].tolist() == [-0.7, 0.75, 0.6] and len(instructions._eyes(faced)) == len(instructions.CORNERS)
    # The card shows the thing, and somebody who asks for a side by name still gets that one.
    seen = []
    draw = raster._frame
    monkeypatch.setattr(raster, "_frame", lambda *args, **more: seen.append(np.round(args[5], 2).tolist()) or draw(*args, **more))
    for glb in (usual, faced):
        raster.render(glb, 64, 48, view="iso")
    raster.render(faced, 64, 48, view="under")
    assert seen == [[0.7, -0.75, 0.6], [-0.7, 0.75, 0.6], [0.7, -0.75, -0.6]]
    assert mcp_server._hidden_note(faced) == {} == mcp_server._hidden_note(None)
    nothing = trimesh.exchange.gltf.export_glb(trimesh.Scene())
    assert mcp_server._hidden_note(nothing) == {} and instructions._eyes(nothing) is instructions.CORNERS, "an empty design is saved like any other"
    assert facing.of(design(-20, clear=True), raster.VIEW)[0].tolist() == raster.VIEW.tolist(), "one looks through glass"


def test_an_arm_points_where_somebody_sees_it_point():
    from nurb import wiring_arm

    servo = [("servo", trimesh.creation.box((11.8, 23, 20)).apply_translation((0, 0, -14))), ("shaft", trimesh.creation.cylinder(2.3, 4).apply_translation((0, 0, -2)))]
    said = {}
    for way, at in {"front": (0, -40, 2), "right": (40, 0, 2)}.items():
        lid = [("lid", trimesh.creation.box((20, 100, 4) if way == "front" else (100, 20, 4)).apply_translation(at))]
        arm = wiring_arm.Arm(servo, lid, (0, 0, 1), "one side", False)
        said[way] = [arm.points(lid, view) for view in (raster.VIEW, (-0.7, 0.75, 0.6))]
    assert said == {"front": ["to the front", "to the back"], "right": ["to the right", "to the left"]}


def test_the_three_copies_have_the_same_numbers():
    root = pathlib.Path(__file__).parents[2]
    for other in ("packages/ui/src/viewer/facing.ts", "functions/s/[id]/index.js"):
        text = (root / other).read_text(encoding="utf-8")
        for name in ("RAYS", "HIDDEN", "BETTER", "EVEN", "NEAR"):
            assert f"const {name} = {getattr(facing, name):g}" in text, (other, name)
