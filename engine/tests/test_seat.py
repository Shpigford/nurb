"""Where a board goes in its box, and what holds it: measured on shapes, never guessed."""

import json
import pathlib

import manifold3d
import numpy as np
import trimesh

from nurb import circuit, engine_run, instructions, reach, seat, wiring_steps

UP = np.array([0.0, 0.0, 1.0])
WIRED = pathlib.Path(__file__).parent / "wired"


def block(x, y, z, at=(0, 0, 0)):
    return manifold3d.Manifold.cube((x, y, z), True).translate(at)


def rod(r, tall, at):
    return manifold3d.Manifold.cylinder(tall, r, r, 24, True).translate(at)


FLOOR, LID = block(80, 80, 2, (0, 0, -1)), block(80, 80, 2, (0, 0, 12))
BOARD = block(50, 20, 2, (0, 0, 3))
WALLS = FLOOR + block(50, 2, 6, (0, 11.5, 3)) + block(50, 2, 6, (0, -11.5, 3)) + block(2, 20, 6, (26.5, 0, 3)) + block(2, 20, 6, (-26.5, 0, 3)) + block(40, 10, 2, (0, 0, 1))
NEAR = block(80, 80, 2, (0, 0, 6))  # a lid that reaches down to the board


def test_what_holds_a_board_is_measured():
    found = seat.held(BOARD, WALLS, [WALLS, NEAR], UP)
    assert (found["how"], found["by"], found["loose"]) == ("walls", 1, False)
    assert seat.words(found, False, "the lid", True) == "It fits between the little walls there. The lid holds it in once the box is closed."

    corners = [(x, y) for x in (-22, 22) for y in (-8, 8)]
    holed = BOARD
    for x, y in corners:
        holed -= rod(1.3, 6, (x, y, 3))
    posts = FLOOR + block(40, 10, 2, (0, 0, 1))
    for x, y in corners:
        posts += rod(1.0, 5, (x, y, 2.5))
    found = seat.held(holed, posts, [posts, NEAR], UP)
    assert (found["how"], found["many"], found["loose"]) == ("pins", 4, False)
    assert seat.words(found, True, "the back", False) == "They go onto the four little pins. The back holds them in a few steps from now."

    edge = block(50, 2, 20, (0, 0, 10))
    rails = FLOOR + sum((block(4, 2, 16, (x, y, 8)) for x in (-22, 22) for y in (-2.4, 2.4)), manifold3d.Manifold()) + block(2, 6, 16, (26.5, 0, 8)) + block(2, 6, 16, (-26.5, 0, 8))
    found = seat.held(edge, rails, [rails, block(80, 80, 2, (0, 0, 22))], UP)
    assert (found["how"], found["many"], found["loose"]) == ("slots", 2, False)
    assert seat.words(found, False, None, False) == "It slides into the two slots."


def test_a_board_that_can_fall_out_or_slide_about_is_loose():
    assert seat.held(BOARD, WALLS, [WALLS], UP)["loose"], "nothing is over it"
    assert seat.held(BOARD, FLOOR, [FLOOR, NEAR], UP)["loose"], "nothing is beside it"
    found = seat.held(BOARD, WALLS, [WALLS, LID], UP)
    assert found["loose"], "the lid is 7 mm away"
    assert "nurb sees nothing that holds it there" in seat.words(found, False, None, False)


def test_a_clip_clicks_and_what_only_goes_in_from_below_comes_from_there():
    clips = WALLS + block(50, 3, 1, (0, 10.5, 5)) + block(50, 3, 1, (0, -10.5, 5))
    found = seat.held(BOARD, clips, [clips], UP)
    assert found["how"] == "clip" and not found["loose"] and seat.words(found, False, None, False) == "Press it in until it clicks."
    deck = block(80, 80, 2, (0, 0, 5)) + block(50, 2, 6, (0, 11.5, 3)) + block(50, 2, 6, (0, -11.5, 3)) + block(2, 20, 6, (26.5, 0, 3)) + block(2, 20, 6, (-26.5, 0, 3))
    assert seat.held(BOARD, deck, [deck, block(80, 80, 2, (0, 0, 0.5))], UP)["way"].tolist() == [0, 0, -1]


def rows(*boxes, color="FFFFFF"):
    out = []
    for size, at in boxes:
        mesh = trimesh.creation.box(size)
        mesh.apply_translation(at)
        out.append((f"color-{color}-0", mesh))
    return out


def test_both_pictures_look_from_one_place_and_the_spot_is_seen():
    case = rows(((80, 80, 2), (0, 0, -1)), ((80, 2, 30), (0, 39, 15)), ((80, 2, 30), (0, -39, 15)), ((2, 80, 30), (39, 0, 15)), ((2, 80, 30), (-39, 0, 15)))
    board = rows(((30, 20, 2), (10, 20, 1)), color="1010F0")
    eye = seat.Eye(case, UP)
    eye.spots.append(board)
    before, after = seat.Spot(eye, case, board, []).drawn(300, 330).astype(int), seat.Spot(eye, case, board).drawn(300, 330).astype(int)
    blue = lambda picture: (picture[..., 2] > 100) & (picture[..., 0] < 60) & (picture[..., 3] > 0)  # noqa: E731
    marked = lambda picture: (picture[..., 0] - picture[..., 2] > 40) & (picture[..., 3] > 0)  # noqa: E731
    in_place = blue(after)
    assert in_place.sum() > 300 and blue(before).sum() > 300
    assert (blue(before) & in_place).sum() < in_place.sum() * 0.1, "the board doesn't cover its own spot"
    assert (marked(before) & in_place).sum() > in_place.sum() * 0.8, "and the spot is marked right there"
    # The box itself is at the same place in both.
    still = ~(blue(before) | blue(after) | marked(before))
    assert (np.abs(before - after).max(axis=2)[still] < 60).mean() > 0.98


def built(name, folder):
    found = engine_run._build_in_process(WIRED / folder, name, {}, defer_render=True)
    assert found["error"] is None, found["error"]
    return found, circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))


def test_each_step_into_a_box_shows_the_spot_and_the_thing_in_it():
    found, record = built("street_light", "street")
    plan = instructions.assembly_plan(found["glb_bytes"], "street_light", lambda name: name.replace("_", " "), hardware=found["stats"].get("hardware") or [], wired=wiring_steps.of(record))
    steps = {step["text"]: step for step in plan}
    switch = steps["Put the door switch into the street case. Fasten it with double-sided tape."]
    assert [label for *_, label in switch["pictures"]] == ["Where it goes", "In its place"], "and no picture of the tape from behind"
    into = [step for step in plan if any(isinstance(shot, seat.Spot) for shot, *_ in step["pictures"])]
    assert len(into) == 5
    assert all(instructions.picture(step, n, 200, 220).shape == (220, 200, 4) for step in into[:2] for n in (0, 1))


def test_the_agent_hears_of_a_board_that_nothing_holds():
    found, record = built("street_light", "street")
    loose = [one for one in reach.shut(found["glb_bytes"], [], record) if one["rule"] == "board_loose"]
    assert [one["plain"] for one in loose] == ["Nothing holds the Pico in the tub: it can slide about or fall out."]
    assert "board_loose" in circuit.WAYS_OUT
    found, record = built("freezer_alarm", "magnet")
    assert not [one for one in reach.shut(found["glb_bytes"], found["stats"].get("hardware") or [], record) if one["rule"] == "board_loose"]
