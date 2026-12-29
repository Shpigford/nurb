"""Where a board goes in its box, and what holds it: measured on shapes, never guessed."""

import json
import pathlib

import manifold3d
import numpy as np
import once
import pytest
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


def test_what_goes_on_first_is_what_holds_it():
    """A servo's lid and the arm over it stop it at the same height, and the lid is on long before the arm."""
    over = block(20, 60, 2, (0, 0, 6))
    assert [seat.held(BOARD, WALLS, others, UP)["by"] for others in ([NEAR, over, WALLS], [over, NEAR, WALLS], [LID, over, WALLS])] == [0, 0, 1]


def test_which_way_the_lights_face():
    """For somebody who looks into the open back of a box that hangs on a wall, and into one that lies on the table."""
    back, down = np.array([0.0, 1.0, 0.0]), np.array([0.0, 0.0, -1.0])
    assert seat.facing(down, back) == "The side with the lights faces down, as in the picture."
    assert seat.facing(-back, back) == "The side with the lights faces into the box, away from you."
    assert seat.facing(np.array([-1.0, 0, 0]), back) == "The side with the lights faces right, as in the picture.", "from behind, left and right change places"
    assert seat.facing(UP, UP) == "The side with the lights faces out of the box, towards you."
    assert seat.facing(np.array([0.7, 0, 0.7]), UP) == "", "at a slant, the picture says it"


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


def test_lights_that_look_to_the_side_shine_on_the_picture():
    """From behind and from the side a stick with lights is a plain board. Where one looks at them, nothing is added."""
    case = rows(((80, 80, 2), (0, 0, -1)), ((80, 2, 30), (0, 39, 15)))
    stick = rows(((40, 3, 12), (0, 0, 8)), color="1010F0")
    eye = seat.Eye(case, UP)
    eye.spots.append(stick)
    lit = lambda shines, *more: seat.Spot(eye, case, stick, *more, shines=shines).drawn(300, 330).astype(int)  # noqa: E731
    yellow = lambda picture: (picture[..., 0] > 200) & (picture[..., 1] - picture[..., 2] > 60) & (picture[..., 3] > 0)  # noqa: E731
    for more in ((), ([],)):
        plain, down, up = (yellow(lit(way, *more)) for way in (None, [0, -1, 0], [0, 1, 0]))
        assert not plain.any() and down.sum() > 300 and up.sum() > 300
        assert np.argwhere(down)[:, 0].mean() > np.argwhere(up)[:, 0].mean() + 10, "on the side that has them"
        assert not yellow(lit([0, 0, 1], *more)).any()


def built(name, folder):
    found = once.build(WIRED / folder, name)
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
    loose = [one for one in reach.shut(found["glb_bytes"], [], record)[0] if one["rule"] == "board_loose"]
    assert [one["plain"] for one in loose] == ["Nothing holds the Pico in the tub: it can slide about or fall out."]
    assert "board_loose" in circuit.WAYS_OUT
    found, record = built("freezer_alarm", "magnet")
    assert not [one for one in reach.shut(found["glb_bytes"], found["stats"].get("hardware") or [], record)[0] if one["rule"] == "board_loose"]


def jar(folder="jar", name="cookie_jar_alarm", **values):
    found = once.build(WIRED / folder, name, values)
    assert found["error"] is None, found["error"]
    record = circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))
    plan = instructions.assembly_plan(found["glb_bytes"], "Cookie jar alarm", lambda name: name.replace("_", " "), hardware=[], wired=wiring_steps.of(record))
    return plan, [one["plain"] for one in reach.shut(found["glb_bytes"], [], record)[0] if one["rule"] == "place_open"]


def test_what_sticks_to_somebody_s_own_jar_says_so_and_shows_it():
    """The jar is only shown and nobody buys it, but the box, the switch and its magnet end on it, and so does the last picture."""
    plan, open_ = jar()
    said = [step["text"] for step in plan]
    at = said.index("Stick the box on your glass jar with removable foam mounting tape.")
    assert said[at + 1:at + 3] == ["Stick the door switch on your glass jar with removable foam mounting tape.", "Stick the magnet on your wooden lid, right above the door switch, with removable foam mounting tape."]
    assert said[at + 3] == "Plug the USB charger into the Pico." and open_ == []
    assert not any("tape" in text for text in said[:at]), "the tape waits until the box gets there"
    assert all(len(step["pictures"]) == 2 for step in plan[at:at + 3]), "the tape on its back, and then where it goes"
    blue = lambda step: (np.abs(instructions.picture(step, 0, 300, 300)[..., :3].astype(int) - (0x8A, 0xAC, 0xC4)).max(axis=2) < 25).sum()  # noqa: E731
    assert blue(plan[-1]) > 2000, "the jar is in the last picture"


def test_the_agent_hears_of_tape_and_a_magnet_that_go_nowhere():
    plan, open_ = jar(shown=False)
    assert open_ == ["The design doesn't show what the magnet of the door switch is stuck to.", "The design doesn't show what the box is stuck to.", "The design doesn't show what the door switch is stuck to."]
    assert "place_open" in circuit.WAYS_OUT
    assert any("The design doesn’t show what it goes on." in (step.get("more") or "") for step in plan)


@pytest.mark.parametrize("bought", [False, True])
def test_a_switch_on_the_box_and_a_magnet_on_a_tab_of_the_lid(bought):
    """The same jar as another agent drew it: a printed tab a hair over the box carries the magnet, which can be a bought thing too."""
    plan, open_ = jar("tab", bought=bought)
    said = [step["text"] for step in plan]
    at = said.index("Stick the box on the cookie jar with lid with double-sided mounting tape.")
    assert said[at + 1:at + 4] == [
        "Stick the door switch on the box with double-sided mounting tape.", "Stick the lid tab on the wooden lid with double-sided mounting tape.",
        "Stick the magnet on the lid tab, right beside the door switch, with double-sided mounting tape.",
    ]
    assert not any("tab" in text for text in said[:at]) and open_ == []
    name = "Magnet included with door contact" if bought else "Magnet that came with the door switch"
    assert name in plan[at + 3]["uses"] and name in [row["name"] for row in plan[0]["needs"]["things"]], "it is on the list, so a step has it"


def test_a_jar_that_stands_on_the_foot_of_the_box():
    """And as a third one drew it: the box stands on the table, the jar on the box, and only the magnet is taped, to the lid."""
    plan, open_ = jar("foot", name="cookie_guard_on_jar")
    said = [step["text"] for step in plan]
    at = said.index("Put the box on your table.")
    assert said[at + 1:at + 4] == ["Stand your cookie jar on the guard base.", "Stick the magnet on the wooden lid, right beside the door switch, with double-sided tape.", "Plug the USB charger into the Pico."]
    assert open_ == [] and not any("the its" in text for text in said)


def test_a_jar_stands_on_the_tray_and_the_tray_waits_for_what_is_under_it():
    """The tray of a scale touched the jar and passed for a clip that holds the box to it: it came before the spacer under it, and the jar before its screws."""
    found, record = built("scale_tray", "scale")
    plan = instructions.assembly_plan(found["glb_bytes"], "scale_tray", lambda name: name.replace("_", " "), hardware=[], wired=wiring_steps.of(record))
    said = [step["text"] for step in plan]
    at = lambda start: next(n for n, text in enumerate(said) if text.startswith(start))  # noqa: E731
    order = [at("Put the box on your table"), at("Put the spacer on the load cell."), at("Screw the tray to the load cell and the spacer with 2"), at("Stand your cookie jar on the tray")]
    assert order == sorted(order) and not any("to the box" in text or "Hang the box" in text for text in said), said
    assert not [one for one in reach.shut(found["glb_bytes"], [], record)[0] if one["rule"] == "screw_shut"]


def test_a_sign_on_its_own_sensor_is_pushed_into_the_soil():
    """Potting soil is no pot, and a sign that stands on its sensor hangs on nothing."""
    found, record = built("plant_face", "soil_face")
    said = [step["text"] for step in instructions.assembly_plan(found["glb_bytes"], "plant_face", lambda name: name.replace("_", " "), hardware=[], wired=wiring_steps.of(record))]
    assert "Push the soil sensor into the potting soil." in said and not any("Hang" in text for text in said), said
