"""How a wire lies: as long as it is, on what is below it, and in nothing."""

import json
import pathlib

import manifold3d
import numpy as np
import once
import pytest

from nurb import circuit, inside, instructions, ropes, way_in, wiring_steps

ENGINE = pathlib.Path(__file__).parents[1]
Solid = manifold3d.Manifold


def box():
    """An open box with a floor 2 mm thick, and a rib across it."""
    return Solid.cube((80, 50, 30)).translate((-40, -25, 0)) - Solid.cube((76, 46, 40)).translate((-38, -23, 2)) + Solid.cube((3, 50, 8)).translate((0, -25, 0))


def test_a_loose_wire_falls_over_the_rib_and_lies_on_the_floor():
    way = np.array([[-38, 0, 20], [-34, 0, 20], [30, 0, 22]], dtype=float)
    [lies] = ropes.lie([way], [(2, 0)], box(), 0.75)
    long = lambda points: np.linalg.norm(np.diff(points, axis=0), axis=1).sum()  # noqa: E731
    assert np.allclose(lies[0], way[0]) and abs(long(lies) - long(way)) < 3
    assert (ropes.tube(lies[2:], 0.75) ^ box()).volume() < 0.5
    assert 2 < lies[-1][2] < 4 and lies[np.abs(lies[:, 0] - 1.5).argmin()][2] > 8.7  # on the floor at its end, and over the rib


def test_no_wire_is_squeezed_through_the_floor():
    """Far too much of it in a flat box: it once came out below, where nobody looked for it."""
    shut = box() + Solid.cube((80, 50, 2)).translate((-40, -25, 9))
    ways = [np.array([[-36, y, 5], [-32, y, 5], [32, y, 5], [36, y, 5]], dtype=float) for y in (-6, -3, 0, 3, 6)]
    for lies in ropes.lie(ways, [(2, 2)] * 5, shut - Solid.cube((8, 50, 4)).translate((-2, -20, 3)), 0.75, more=60):
        assert lies is None or lies[:, 2].min() > 2 and lies[:, 2].max() < 9


def test_one_that_starts_in_a_wall_is_not_drawn():
    assert ropes.lie([np.array([[-60, 0, 10], [-50, 0, 10], [10, 0, 10]], dtype=float)], [(2, 2)], box(), 0.75) == [None]


@pytest.fixture(scope="module")
def robot():
    found = once.build(ENGINE / "examples" / "electronics" / "robot", "floor_robot", {"look": "Cat"})
    return found, circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))


def test_every_wire_of_the_robot_starts_on_its_part_and_is_in_nothing(robot):
    import trimesh

    found, record = robot
    placed, _ = inside._pieces(found["glb_bytes"])
    solids = {place: way_in.solid([(name, trimesh.Trimesh(t.reshape(-1, 3), np.arange(len(t) * 3).reshape(-1, 3), process=False)) for name, t in piece.parts]) for place, piece in placed.items()}
    rows, ways = inside.kept(record, found["glb_bytes"])["cables"], inside.lying(record, found["glb_bytes"])
    assert len(rows) == 10 and all(way is not None for way in ways)
    for row, way in zip(rows, ways):
        for end, there in zip(row["ends"], (way[0], way[-1])):
            assert Solid.sphere(0.1, 8).translate(tuple(there)).min_gap(solids[record["devices"][end]["piece"]], 5) < 0.3, row["ends"]
        for place, solid in solids.items():
            shared = ropes.tube(way[2:-2], row["r"]) ^ solid
            assert max((way_in._thick(one) for one in shared.decompose() if one.volume() > 1e-4), default=0) < 0.13, (row["ends"], placed[place].name)
    # The motors' wires come out at the back of them, and not beside the shaft.
    assert all(abs(way[0][0]) < 4 for row, way in zip(rows, ways) if {"left", "right"} & set(row["ends"]))


def test_nobody_waits_for_a_wire_before_its_picture_is_drawn(robot, monkeypatch):
    found, record = robot
    laid, real = [], ropes.lie
    monkeypatch.setattr(ropes, "lie", lambda *args, **more: laid.append(1) or real(*args, **more))
    plan = instructions.assembly_plan(found["glb_bytes"], "Robot", lambda name: name.replace("_", " "), hardware=found["stats"].get("hardware") or [], wired=wiring_steps.of(record))
    assert not laid
    step = next(step for step in plan if step["text"].startswith("Put the left motor"))
    assert (instructions.picture(step, 0, 700, 520) != 0).any() and laid
