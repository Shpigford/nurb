"""The stand that a design which drives gets by itself: under its body, clear of its wheels, and nothing where it couldn't hold it."""

import numpy as np
import pytest
from build123d import Cylinder

from nurb import Align, Box, Pos, Rot, Sphere, assembly, builder, circuit, moving, robot_stand
from nurb.electronics import chain, device, known, plug, runs, wire
from test_circuit import HERE  # noqa: F401
from test_moving import fails


@pytest.fixture(autouse=True)
def _open(monkeypatch):
    monkeypatch.setattr(moving, "OPEN", True)


def robot(turn=0.0, wide=70, long=100, belly=0.0, foot=True, sides=("left", "right"), eyes=None):
    """A plate 20 mm over the floor with a wheel at each side, looking along y, turned round z by `turn`."""

    @assembly
    def little_robot():
        at = Rot(0, 0, turn)
        plate = Pos(0, 0, 20) * Box(wide, long, 4, align=(Align.CENTER, Align.CENTER, Align.MIN))
        if belly:
            plate -= Pos(0, 0, 20) * Cylinder(200, belly)
        if foot:
            plate += Pos(0, -35, 10) * Sphere(10)
        body = at * plate
        body.label = "Body"
        things = {"robot": Pos(0, 0, 30) * Box(57, 95, 5), "cells": Pos(0, 0, 45) * Box(65, 71, 20), "head": Pos(0, 40, 60) * Box(12, 23, 22)}
        out = [device(known({"robot": "robot_board", "cells": "batteries_4", "head": "servo"}[name]), at * solid, called=name) for name, solid in things.items()]
        for n, side in enumerate(("left", "right"), 1):
            x = (wide / 2 + 9) * (-1 if side == "left" else 1)
            motor = device(known("gear_motor"), at * Pos(x * 0.5, 20, 27) * Box(30, 12, 10), called=side)
            wire((motor, "red"), (out[0], f"M{n}A"), "red")
            wire((motor, "white"), (out[0], f"M{n}B"), "white")
            out.append(motor)
            if side in sides:
                out.append(device(known("wheel"), at * Pos(x, 20, 32.5) * Rot(0, 90, 0) * Cylinder(32.5, 14), called=f"{side}_wheel"))
        wire((out[1], "red"), (out[0], "VIN"), "red")
        wire((out[1], "black"), (out[0], "VIN GND"), "black")
        plug(out[2], out[0], {"orange": "GP0", "red": "5V", "brown": "SERVO GND"}, signals={"orange": "head"})
        if eyes:
            out.append(device(known("distance"), Pos(0, 60 if eyes == "+Y" else -60, 40) * Box(25.4, 2, 25.4), called="eyes", front=eyes))
            chain(out[0], out[-1])
        runs(out[0], "drive")
        return [body, *out]

    return little_robot()


def boxes(shape):
    return np.array(shape._nurb_scene.circuit["stand"]["boxes"])


@pytest.mark.parametrize("turn", [0, 90, 30])
def test_it_carries_the_body_and_touches_no_wheel(turn):
    shape = robot(turn)
    scene = shape._nurb_scene
    stand = scene.stand.solid
    assert len(stand.solids()) == 1 and stand.is_valid
    assert fails(circuit.clean(scene.circuit)) == []
    for solid in scene.statics:
        meets = stand & solid
        assert meets is None or not meets.volume or meets.volume < 0.5, getattr(solid, "label", "")
    wheels = [s for s in scene.statics if (getattr(s, "_nurb_called", None) or "").endswith("_wheel")]
    assert len(wheels) == 2
    table = stand.bounding_box().min.Z
    assert all(wheel.bounding_box().min.Z - table == pytest.approx(10, abs=0.2) for wheel in wheels)
    assert all(wheel.distance_to(stand) > 4 for wheel in wheels)
    # Its middle is between the posts, so nothing tips. And it holds in front and behind.
    posts, walls = boxes(shape)[:4], boxes(shape)[4:6]
    assert (abs(posts[:, 5] - 20) < 0.1).all()
    assert posts[:, 0].min() < -15 and posts[:, 3].max() > 15 and posts[:, 1].min() < -20 and posts[:, 4].max() > 20
    assert (walls[:, 5] > 24).all() and len(boxes(shape)) >= 10


def test_it_is_the_first_thing_to_print_and_lies_flat():
    shape = robot()
    prints = builder.printing(shape._nurb_scene)
    assert [place for _, place in prints][0] == "stand"
    first = builder.print_set(shape, (220, 220, 250))[0]
    assert first.label == "Stand" and first.bounding_box().size.Z < 40


@pytest.mark.parametrize("how", [{"wide": 16, "long": 20, "foot": False}, {"belly": 60.0}])
def test_without_four_places_there_is_none_and_the_design_is_told(how):
    shape = robot(**how)
    if "stand" not in shape._nurb_scene.circuit:
        assert shape._nurb_scene.stand is None and "no_stand" in fails(circuit.clean(shape._nurb_scene.circuit))
        assert builder.printing(shape._nurb_scene) == []
    else:
        pytest.fail(str(shape._nurb_scene.circuit["stand"]))


def box(low, high):
    import trimesh

    it = trimesh.creation.box(bounds=[low, high])
    return np.asarray(it.vertices), np.asarray(it.faces)


def laid(weight, *more):
    """Posts under a plate 70 x 100 mm, 20 mm over the floor, with a wheel at each side."""
    pieces = {"plate": (*box((-35, -50, 20), (35, 50, 24)), True), "l": (*box((-52, -12, 0), (-38, 12, 32)), False), "r": (*box((38, -12, 0), (52, 12, 32)), False), **{str(n): (*it, True) for n, it in enumerate(more)}}
    return robot_stand.lay(pieces, ["l"], ["r"], weight)


def test_its_weight_sits_between_the_posts_or_there_is_no_stand():
    posts = np.array(laid((12, 0, 30))["boxes"])[:4]
    assert posts[:, 0].max() > 12 and posts[:, 3].min() < 12
    assert laid((41, 0, 60)) is None


def test_a_rib_thinner_than_a_spot_is_no_place_for_a_post():
    rib = (-30.4, -50, 10), (-29.6, -40, 20)
    for x0, y0, _, x1, y1, z1 in laid((0, 0, 30), box(*rib))["boxes"]:
        assert x1 <= rib[0][0] or x0 >= rib[1][0] or y1 <= rib[0][1] or y0 >= rib[1][1] or z1 <= rib[0][2]


def test_a_wheel_that_isnt_shown_is_said():
    record = circuit.clean(robot(sides=("left",))._nurb_scene.circuit)
    said = next(f for f in circuit.check(record)["findings"] if f["rule"] == "no_stand")
    assert "called=\"left_wheel\"" in said["plain"]


def test_left_is_the_robots_own_and_not_that_of_who_looks_at_it():
    """Three of the first four robots that an AI designed had it the other way round, and forward would have been backward."""
    assert "left_right" not in fails(circuit.clean(robot(eyes="+Y")._nurb_scene.circuit))
    assert "left_right" in fails(circuit.clean(robot(eyes="-Y")._nurb_scene.circuit))


def test_nothing_of_it_while_it_is_closed(monkeypatch):
    shape = robot()
    monkeypatch.setattr(moving, "OPEN", False)
    shape._nurb_scene.stand = None
    shape._nurb_scene.circuit.pop("stand")
    robot_stand.of(shape)
    assert shape._nurb_scene.stand is None and "stand" not in shape._nurb_scene.circuit


@pytest.mark.parametrize("broken", [{"boxes": []}, {"boxes": [[0, 0, 0, 1, 1, float("nan")]] * 6, "turn": 0}, {"boxes": [[0, 0, 0, -1, 1, 1]] * 6, "turn": 0}, {"boxes": [[0, 0, 0, 1, 1, 1]] * 6}, 3])
def test_a_record_with_a_broken_stand_is_refused(broken):
    record = robot()._nurb_scene.circuit
    with pytest.raises(ValueError):
        circuit.clean({**record, "stand": broken})


def plan_of(shape):
    from nurb import instructions, wiring_steps

    record = circuit.clean(shape._nurb_scene.circuit)
    return instructions.assembly_plan(builder.to_glb(shape), "Little robot", str.capitalize, wired=wiring_steps.of(record))


def test_assemble_ends_with_the_first_try():
    plan = plan_of(robot())
    steps = [step for step in plan if "first" in step]
    assert [step["first"]["is"] for step in steps] == ["stand", "wheels", "code", "drive"] and plan[-5:-1] == steps and plan[-1]["heading"] == "Done"
    assert [bool(step.get("code")) for step in plan].count(True) == 1 and steps[2]["code"]
    wheels = steps[1]
    assert [mark["side"] for mark in wheels["first"]["marks"]] == ["right", "left"] and "head looks" in wheels["more"]
    assert "GP20" in wheels["first"]["button"] and "battery holder" in wheels["first"]["switch"]
    for step in steps:
        for mark in step["first"]["marks"]:
            spots = [*mark["arrow"], *(mark[k] for k in ("battery", "button", "stand") if k in mark)]
            assert all(0 <= x <= mark["width"] and 0 <= y <= mark["height"] for x, y in spots)
    # Forward goes over the top toward where it looks: down on the picture, and to the middle.
    for mark in wheels["first"]["marks"]:
        (x0, y0), (x1, y1) = mark["arrow"][0], mark["arrow"][-1]
        assert y1 > y0 and (x1 > x0) == (mark["side"] == "right")
    assert "stand" in steps[0]["first"]["marks"][0] and "stand" not in steps[3]["first"]["marks"][0] and len(steps[3]["first"]["marks"][0]["tracks"]) == 2
