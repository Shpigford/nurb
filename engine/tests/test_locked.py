"""That a piece can never come out is only said when it's true. Here it has to come out of walls with a hole that it fits through, by a way that is known."""

import manifold3d
import numpy as np
import pytest

from nurb import _native, shadows, way_in

BOX = manifold3d.Manifold.cube
WHY = {1: "its ball can't get out", 2: "the hole is too small", 3: "it sits tight"}


def locked(piece, stands, gives=0.5):
    why, _ = shadows.native(piece).locked(shadows.native(stands), gives, 5000)
    return why


def pieces(rng):
    """A few boxes and maybe a cylinder, which are one piece together."""
    some = [BOX(tuple(rng.uniform(4, 30, 3)), True)]
    some += [BOX(tuple(rng.uniform(3, 20, 3)), True).translate(tuple(rng.uniform(-10, 10, 3))) for _ in range(rng.integers(0, 3))]
    if rng.random() < 0.5:
        some.append(manifold3d.Manifold.cylinder(rng.uniform(5, 40), rng.uniform(2, 8), circular_segments=24, center=True))
    turn = tuple(rng.uniform(-180, 180, 3))
    return [one.rotate(turn) for one in some]


def together(some):
    return manifold3d.Manifold.batch_boolean(some, manifold3d.OpType.Add)


@pytest.mark.parametrize("seed", [*range(60), 1097, 1300, 3130])  # the last ones went on for good once
def test_what_has_a_way_out_is_never_said_to_be_locked(seed):
    """A block with the whole way of the piece cut out of it and not a hair more: straight on, a turn, straight on another way, and out."""
    rng = np.random.default_rng(seed)
    some = pieces(rng)
    size = max(float(np.ptp(np.reshape(together(some).bounding_box(), (2, 3)), axis=0).max()), 10)
    poses, way = [(np.eye(3), np.zeros(3))], rng.normal(size=3)
    for _ in range(rng.integers(0, 4)):
        turn, at = poses[-1]
        way = way / np.linalg.norm(way)
        poses.append((turn, at + way * size * rng.uniform(0.1, 1)))
        axis, angle = rng.normal(size=3), rng.uniform(0, 1)
        poses += [(way_in.turned(axis, angle * part) @ turn, poses[-1][1]) for part in np.linspace(0, 1, 9)[1:]]
        way = way + rng.normal(size=3) * 0.7
    poses.append((poses[-1][0], poses[-1][1] + way / np.linalg.norm(way) * size * 9))
    there = lambda one, pose: one.transform(np.column_stack(pose))  # noqa: E731
    tunnel = together([manifold3d.Manifold.batch_hull([there(one, a), there(one, b)]) for a, b in zip(poses, poses[1:]) for one in some])
    block = BOX((size * 4,) * 3, True) - tunnel
    why = locked(together(some), block)
    assert not why, WHY[why]


@pytest.mark.parametrize("seed", range(60))
def test_what_lies_in_something_open_is_never_said_to_be_locked(seed):
    """A tray, a pipe or a box with a hole as large as the piece ever gets, of any size, with the piece anywhere in it."""
    rng = np.random.default_rng(seed)
    some = together(pieces(rng))
    some = some.translate(tuple(-np.reshape(some.bounding_box(), (2, 3)).mean(axis=0)))
    reach = float(np.linalg.norm(np.asarray(some.to_mesh().vert_properties)[:, :3], axis=1).max())
    room, wall = 2 * reach + rng.uniform(0.5, 1 + rng.choice([5, 60, 300]), 3), rng.uniform(0.5, 12)
    kind = rng.integers(0, 3)
    way = np.zeros(3)
    way[rng.integers(0, 3)] = rng.choice([-1, 1])
    hole = BOX(tuple(np.where(way != 0, 2000, room)), True).translate(tuple(way * 1000 * (kind == 0))) if kind < 2 else manifold3d.Manifold.cylinder(2000, reach + 0.2, circular_segments=48)
    if kind == 2:
        hole = hole.rotate((90 * abs(way[1]), 90 * abs(way[0]), 0)).translate(tuple(rng.uniform(-0.4, 0.4, 3) * (room - 2 * reach) * (way == 0)))
    block = BOX(tuple(room + 2 * wall), True) - BOX(tuple(room), True) - hole
    at = rng.uniform(-0.5, 0.5, 3) * (room - 2 * reach)
    why = locked(some.translate(tuple(at)), block)
    assert not why, WHY[why]


def test_what_was_found_with_little_give_is_not_said_of_more():
    """A block that a hole is 2 mm too small for, asked with 0.5 mm on each side and then with 1.5."""
    stands = shadows.native(BOX((60, 60, 60), True) - BOX((50, 50, 50), True) - manifold3d.Manifold.cylinder(90, 9, circular_segments=96, center=True))
    ball = shadows.native(manifold3d.Manifold.sphere(10, 96))
    assert [bool(ball.locked(stands, gives, 5000)[0]) for gives in (0.5, 1.5, 0.5, 1.5)] == [True, False, True, False]


@pytest.mark.parametrize("seed", range(12))
def test_how_deep_a_point_is(seed):
    """Against the sums that look at every triangle."""
    rng = np.random.default_rng(seed)
    solid = together(pieces(rng)) - manifold3d.Manifold.sphere(5, 24)
    mesh = solid.to_mesh()
    corners = np.asarray(mesh.vert_properties, dtype=float)[:, :3][np.asarray(mesh.tri_verts)]
    # On a grid, where lines go right through corners and along sides, and anywhere.
    points = np.concatenate([rng.integers(-16, 16, (60, 3)).astype(float), rng.uniform(-16, 16, (60, 3)), corners[rng.integers(0, len(corners), 30), 0] + [0, 0, -3.0]])
    want = np.array([way_in._nearest(p, corners) * (1 if way_in._inside(p, corners) else -1) for p in points])
    assert np.frombuffer(shadows.native(solid).depths(points)) == pytest.approx(want, abs=1e-9)


def test_a_hollow_holds_what_is_all_in_it():
    hollow, open_ = (BOX((20, 20, 20), True) - BOX((16, 16, 16), True) - hole for hole in (manifold3d.Manifold(), BOX((1, 1, 90), True)))
    inside, beside, through = BOX((4, 4, 4), True), BOX((4, 4, 4), True).translate((30, 0, 0)), BOX((4, 4, 24), True)
    assert [shadows.native(hollow).holds(shadows.native(one)) for one in (inside, beside, through)] == [True, False, False]
    assert not shadows.native(open_).holds(shadows.native(inside))


def test_it_says_the_same_however_often_and_in_whatever_order_it_is_asked():
    """What stands there keeps what was found about its holes for the next piece."""
    case = BOX((60, 60, 60), True) - BOX((50, 50, 50), True) - BOX((90, 12, 12), True)
    some = [BOX((8, 8, 8), True), BOX((20, 20, 20), True), BOX((20, 20, 20), True).translate((9, 9, 9)), BOX((30, 30, 3), True), BOX((30, 10, 10), True)]
    alone = [locked(one, case) for one in some]
    assert [bool(why) for why in alone] == [False, True, True, True, False]
    rng, stands = np.random.default_rng(1), shadows.native(case)
    for n in rng.integers(0, len(some), 40):
        assert shadows.native(some[n]).locked(stands, 0.5, 5000)[0] == alone[n]


def test_nothing_and_odd_things_are_no_reason_to_stop():
    nothing, flat = _native.Solid(np.zeros((0, 3)), np.zeros((0, 3), np.uint32)), _native.Solid(np.eye(3), np.array([[0, 1, 2]], np.uint32))
    block = shadows.native(BOX((5, 5, 5), True))
    for a in (nothing, flat, block):
        for b in (nothing, flat, block):
            assert a.locked(b, 0.5, 1000)[0] == 0
    assert np.frombuffer(nothing.depths(np.zeros((1, 3)))).tolist() == [-np.inf]
