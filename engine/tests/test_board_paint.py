"""What is printed on a bought part goes along with its shape into every view, and into nothing that measures or prints."""

import io

import pytest
import trimesh
from build123d import Box, Circle, Pos, Rot

from nurb import board_paint, builder, inside, instructions, known_parts
from nurb.assembly import assembly, obstacle
from nurb.color import add_color
from nurb.electronics import component, device, known, need, true_shape

CLUE = known("clue")
AT = Pos(0, 0, 30) * Rot(90, 0, 0)
EYES = [(Pos(-6, 2) * Circle(4), "#ffffff"), (Pos(6, 2) * Circle(4), "#ffffff"), (Pos(-6, 2) * Circle(1.5), "#e8848c")]


def built(*pieces):
    @assembly
    def thing():
        return [one() for one in pieces]

    return thing()


def nodes(glb):
    scene = trimesh.load(io.BytesIO(glb), file_type="glb", process=False)
    return {name: scene.geometry[scene.graph[name][1]] for name in scene.graph.nodes_geometry}


def test_a_board_wears_its_print_and_its_screen_in_an_assembly_and_nothing_measures_them():
    shape = built(lambda: device(CLUE, AT * true_shape(CLUE, screen=EYES), called="clue", front="-Y"))
    glb = builder.to_glb(shape)
    paint = {name: mesh for name, mesh in nodes(glb).items() if "-paint@" in name}
    gold, eyes = paint["color-c9a45c-paint@@0"], paint["color-ffffff-paint@@0"]
    assert gold.metadata["sculpted"]  # no view outlines each letter
    # The eyes are in front of the glass, look at the person and sit where they were put, 0.4 mm left of the board's middle.
    assert eyes.bounds[1][1] < -3.2 and (eyes.face_normals[:, 1] < -0.99).all()
    assert eyes.bounds.mean(axis=0)[0] == pytest.approx(0.6, abs=1.2)
    assert len(glb) < 150_000

    leaves, _ = instructions._leaves(glb)
    assert list(leaves) == ["0"] and len(leaves["0"]["paint"]) == len(paint)  # one thing, and only its solid is measured
    assert not any("-paint" in name for name, _ in leaves["0"]["meshes"])
    placed, _ = inside._pieces(glb)
    assert {name.split("@")[0] for name, _ in placed["0"].shows} == {"color-ffffff-paint", "color-e8848c-paint"}
    assert inside._frames(shape._nurb_scene.circuit | {"devices": {"clue": {**shape._nurb_scene.circuit["devices"]["clue"], "piece": "0"}}}, placed)["clue"].face


def test_every_known_part_can_be_painted():
    for name in known_parts.names():
        if "face" in (kind := known(name)).record:
            assert all(len(mesh.faces) for _, mesh, _ in board_paint.meshes(true_shape(kind))), name


def test_the_print_stays_with_a_new_color_and_goes_with_a_cut():
    shape = true_shape(CLUE)
    colored = Pos(5, 0, 0) * add_color(Pos(0, 0, 10) * shape, "#ffffff", Pos(0, 0, 14) * Box(4, 4, 1))
    (_, before, _), (_, after, _) = board_paint.meshes(shape)[0], board_paint.meshes(colored)[0]
    assert (after.bounds - before.bounds)[0].tolist() == pytest.approx([5, 0, 10], abs=1e-3)
    assert board_paint.meshes(shape - Box(10, 10, 10)) == []


def test_only_a_part_with_a_screen_shows_something():
    with pytest.raises(ValueError, match="screen goes with a part that has one"):
        true_shape(known("motion"), screen=EYES)
    with pytest.raises(ValueError, match="flat"):
        true_shape(CLUE, screen=[(Box(2, 2, 2), "#ffffff")])


def test_an_agent_hears_of_a_board_it_drew_itself_and_of_nothing_nurb_does_not_know():
    mine = component("Some other board", pins={"USB": need(5.0)}, sources=[("It runs on 5 V", "printed on it")])
    own = component("My CLUE", pins={"USB": need(5.0)}, runs="clue_nrf52840_express", sources=[("It runs on 5 V", "printed on it")])
    shape = built(
        lambda: device(CLUE, Box(51, 42, 2), called="drawn"), lambda: device(own, Pos(80, 0, 0) * Box(51, 42, 2), called="again"),
        lambda: device(CLUE, Pos(0, 0, 60) * true_shape(CLUE), called="real"), lambda: device(mine, Pos(0, 0, 90) * Box(20, 20, 2), called="other"),
        lambda: obstacle(Pos(0, 80, 0) * Box(51, 42, 2), "Your CLUE"), lambda: obstacle(Pos(0, 160, 0) * Box(51, 42, 2), "The CLUE's USB cable"),
    )
    found = known_parts.drawn_by_hand(shape)
    assert found == [("drawn", "clue"), ("again", "clue"), ("Your CLUE", "clue")]
    assert 'known("clue")' in known_parts.by_hand_note(found) and known_parts.by_hand_note([("x", "no such part")]) is None


def test_scenery_with_a_true_shape_is_one_thing_in_the_steps():
    glb = builder.to_glb(built(lambda: Box(10, 10, 10), lambda: obstacle(Pos(0, 0, 40) * true_shape(CLUE), "Your CLUE")))
    drawn = [mesh for name, mesh in nodes(glb).items() if name.startswith("context")]
    assert any(mesh.metadata.get("sculpted") for mesh in drawn)
    _, things = instructions._leaves(glb)
    assert sum(len(mesh.faces) for thing in things for _, mesh in thing["meshes"]) < sum(len(mesh.faces) for mesh in drawn)
