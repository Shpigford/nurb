"""The stand that a design which drives gets by itself: under its body, clear of its wheels, and nothing where it couldn't hold it."""

import numpy as np
import pytest
from build123d import Cylinder

from nurb import Align, Box, Pos, Rot, Sphere, assembly, builder, circuit, moving, robot_stand
from nurb.electronics import device, known, plug, runs, wire
from test_circuit import HERE  # noqa: F401
from test_moving import fails


@pytest.fixture(autouse=True)
def _open(monkeypatch):
    monkeypatch.setattr(moving, "OPEN", True)


def robot(turn=0.0, wide=70, long=100, belly=0.0, foot=True, sides=("left", "right")):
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
    assert (posts[:, 5] == pytest.approx(20)).all() if turn != 30 else (abs(posts[:, 5] - 20) < 0.1).all()
    assert posts[:, 0].min() < -15 and posts[:, 3].max() > 15 and posts[:, 1].min() < -20 and posts[:, 4].max() > 20
    assert (walls[:, 5] > 24).all() and len(boxes(shape)) >= 10


def test_it_is_the_first_thing_to_print_and_lies_flat():
    shape = robot()
    prints = builder.printing(shape._nurb_scene)
    assert [place for _, place in prints][0] == "stand" and len(prints) == 2
    first = builder.print_set(shape, (220, 220, 250))[0]
    assert first.label == "stand" and first.bounding_box().size.Z < 40


@pytest.mark.parametrize("how", [{"wide": 16, "long": 20, "foot": False}, {"belly": 60.0}])
def test_without_four_places_there_is_none_and_the_design_is_told(how):
    shape = robot(**how)
    if "stand" not in shape._nurb_scene.circuit:
        assert shape._nurb_scene.stand is None and "no_stand" in fails(circuit.clean(shape._nurb_scene.circuit))
        assert len(builder.printing(shape._nurb_scene)) == 1
    else:
        pytest.fail(str(shape._nurb_scene.circuit["stand"]))


def test_a_wheel_that_isnt_shown_is_said():
    record = circuit.clean(robot(sides=("left",))._nurb_scene.circuit)
    said = next(f for f in circuit.check(record)["findings"] if f["rule"] == "no_stand")
    assert "called=\"left_wheel\"" in said["plain"]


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
