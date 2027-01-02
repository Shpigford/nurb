"""How the pieces move in the steps of Assemble: each on a way on which it goes through nothing, and no move at all where there
is none. The way is played here from the numbers a page gets, with sums of its own, and held against everything every tenth of a
millimeter."""

import json
import pathlib
import shutil
import time

import manifold3d
import numpy as np
import once
import pytest
import trimesh

from nurb import builder, circuit, instructions, places, raster, ropes, step_moves, way_in, wiring_steps

ENGINE = pathlib.Path(__file__).parents[1]
MOST = 0.16  # mm: what `way_in` allows where something slides or springs, and the rounding of what is sent

MADE = "def cut(body, name):\n    return made(body, 'sheet', name, material='wood')\n"
SCREW = MADE + """
def screw(x, y, z, turn=(0, 0, 0)):
    return made(Pos(x, y, z) * Rot(*turn) * (Pos(0, 0, -10) * Cylinder(1.5, 20) + Pos(0, 0, 1) * Cylinder(3, 2)), "bought", "M3 x 20 mm screw")
"""
DESIGNS = {
    # A lid with a rim that reaches into its box.
    "lid": MADE + """
@assembly
def thing():
    base = Pos(0, 0, 10) * Box(60, 40, 20) - Pos(0, 0, 12) * Box(56, 36, 20)
    return [cut(base, "Base"), cut(Pos(0, 0, 21) * Box(60, 40, 2) + Pos(0, 0, 18) * Box(55.6, 35.6, 4), "Lid")]
""",
    # A table on a floor that is only shown.
    "table": SCREW + """
@assembly
def thing():
    top = Pos(0, 0, 45) * Box(100, 100, 10) - [Pos(x, y, 45) * Cylinder(1.6, 12) for x in (-40, 40) for y in (-20, 20)]
    legs = [cut(Pos(x, 0, 20) * Box(10, 80, 40) - [Pos(x, y, 35) * Cylinder(1.5, 12) for y in (-20, 20)], "Leg") for x in (-40, 40)]
    return [cut(top, "Top"), *legs, *[screw(x, y, 50) for x in (-40, 40) for y in (-20, 20)], obstacle(Pos(0, 0, -5) * Box(400, 400, 10), "Your floor")]
""",
    # A wheel on a shaft, free above it and yet only to get there from the side.
    "wheel": MADE + """
@assembly
def thing():
    block = Pos(0, 0, 30) * Box(40, 60, 60) + Pos(35, 0, 30) * Rot(0, 90, 0) * Cylinder(4, 40)
    return [cut(block, "Block"), cut(Pos(45, 0, 30) * Rot(0, 90, 0) * (Cylinder(25, 10) - Cylinder(4.1, 12)), "Wheel")]
""",
    # A drive whose edge goes under a lip before it folds down.
    "tilt": MADE + """
@assembly
def thing():
    tray = Pos(0, 0, 9) * Box(100, 46, 18) - Pos(0, 0, 13) * Box(92, 38, 18) + Pos(-43, 0, 17) * Box(6, 38, 2) - Pos(48, 0, 16) * Box(10, 38, 12)
    return [cut(tray, "Tray"), cut(Pos(0, 0, 9.4) * Box(91, 37, 10), "Drive")]
""",
    # A key that goes in from above and then along a slot.
    "corner": MADE + """
@assembly
def thing():
    plate = Pos(0, 0, 15) * Box(110, 40, 30) - Pos(20, 0, 27) * Box(24, 24, 40) - Pos(-8, 0, 12) * Box(80, 24, 10) - Pos(-8, 0, 25) * Box(80, 10, 30)
    return [cut(plate, "Plate"), cut(Pos(-34, 0, 0) * (Pos(0, 0, 12) * Box(22, 23, 9.2) + Pos(0, 0, 26) * Box(9, 9, 24) + Pos(0, 0, 40) * Cylinder(11, 6)), "Key")]
""",
    # A slider drawn a hair into the floor of its slot, which is shut at both ends.
    "film": MADE + """
@assembly
def thing():
    slot = Pos(0, 0, 10) * Box(80, 40, 20) - Pos(0, 0, 9) * Box(80, 24, 8) - Pos(0, 0, 16) * Box(80, 12, 10) + [Pos(x, 0, 10) * Cylinder(1.5, 18) for x in (-38, 38)]
    return [cut(slot, "Slot"), cut(Pos(0, 0, 8.98) * Box(30, 23, 8) + Pos(0, 0, 15) * Box(30, 11, 8), "Slider")]
""",
    # A pin in a base that nobody drilled, and a roof over it.
    "roof": MADE + """
@assembly
def thing():
    base = Pos(0, 0, 10) * Box(40, 40, 20) + Pos(-18, 0, 40) * Box(4, 40, 40) + Pos(0, 0, 60) * Box(40, 40, 4)
    return [cut(base, "Base"), made(Pos(0, 0, 18) * Cylinder(1.5, 20), "bought", "3 x 20 mm dowel pin")]
""",
    # A washer that has to go on before its screw.
    "washer": MADE + """
@assembly
def thing():
    plate, block = Pos(0, 0, 22) * Box(40, 40, 4) - Pos(0, 0, 22) * Cylinder(1.7, 10), Pos(0, 0, 10) * Box(40, 40, 20) - Pos(0, 0, 14) * Cylinder(1.4, 14)
    screw = made(Pos(0, 0, 25) * (Pos(0, 0, -8) * Cylinder(1.5, 16) + Pos(0, 0, 1) * Cylinder(3, 2)), "bought", "M3 x 16 mm screw")
    return [cut(block, "Block"), cut(plate, "Plate"), screw, made(Pos(0, 0, 24.5) * (Cylinder(4, 1) - Cylinder(1.6, 2)), "bought", "M3 washer")]
""",
    # Nobody gets that block in there.
    "shut": MADE + """
@assembly
def thing():
    return [cut(Box(40, 40, 40) - Box(30, 30, 30), "Shell"), cut(Box(20, 20, 20), "Block")]
""",
    # A buckle of nurb's own, whose two arms bend.
    "snap": """
@assembly
def thing():
    return [Rot(0, 90, 0) * Pos(0, 0, 1) * use("buckle_socket"), use("buckle_tongue")]
""",
}


# A crank on a threaded post. The left one is its picture in a mirror.
CRANK = """
@assembly
def thing():
    return [use("post"), Pos(0, 0, 6) * use("arm")]
"""
POST = """
@part
def post():
    rod, _ = thread(20, 12, 3.0, 0.4)
    return Pos(0, 0, 3) * Box(40, 40, 6) + Pos(0, 0, 6) * %s
"""
ARM = """
@part
def arm():
    _, inside = thread(20, 10, 3.0, 0.4)
    return Pos(30, 0, 5) * Box(90, 30, 10) - %s
"""
DESIGNS |= {"crank": CRANK, "left": CRANK}
PARTS = {"crank": {"post": POST % "rod", "arm": ARM % "inside"}, "left": {"post": POST % "mirror(rod, about=Plane.YZ)", "arm": ARM % "mirror(inside, about=Plane.YZ)"}}


@pytest.fixture(scope="module")
def moves(tmp_path_factory):
    kept = {}

    def of(name):
        if name not in kept:
            root = tmp_path_factory.mktemp(name)
            (root / "parts").mkdir()
            for file in (ENGINE / "examples" / "snaps" / "parts").glob("buckle*.py") if name == "snap" else ():
                shutil.copy(file, root / "parts")
            for part, source in PARTS.get(name, {}).items():
                (root / "parts" / f"{part}.py").write_text("from nurb import *\n" + source)
            (root / "parts" / "thing.py").write_text("from nurb import *\n" + DESIGNS[name])
            shape, *_ = builder.build(root / "parts" / "thing.py")
            plan = instructions.assembly_plan(builder.to_glb(shape), "Thing", str.capitalize)
            told, numbers = step_moves.told(plan, places.ids(plan))
            kept[name] = json.loads(json.dumps(told)), numbers
        told, numbers = kept[name]
        return list(told["steps"].values()), told, numbers

    return of


def solids(told, numbers):
    out = []
    for thing in told["objects"]:
        shape = told["shapes"][thing["shape"]]
        (at, many), (first, faces) = shape["corners"], shape["triangles"]
        corners = np.frombuffer(numbers, "<u2", many * 3, at).reshape(-1, 3) / 65535 * shape["size"] + thing["at"]
        out.append((corners.astype(np.float32), np.frombuffer(numbers, "<u4" if shape.get("wide") else "<u2", faces * 3, first).reshape(-1, 3).astype(np.uint32)))
    return out


def deepest(told, numbers):
    """How far one piece is in another on the ways that are told, in mm, beyond where the design has it."""
    shapes, worst = solids(told, numbers), 0.0
    solid = lambda ids, part, give: manifold3d.Manifold.batch_boolean([manifold3d.Manifold(manifold3d.Mesh(vert_properties=np.asarray(bent(shapes[o][0], o, part, give), dtype=np.float32), tri_verts=shapes[o][1])) for o in ids], manifold3d.OpType.Add)  # noqa: E731
    for step in told["steps"].values():
        there = list(step.get("before", ()))
        for group in range(len(step.get("looks", ()))):
            for part in (parts := [part for part in step["parts"] if part["group"] == group]):
                about = np.array(part["about"])
                for a, b in zip(part["way"], part["way"][1:]) if there else ():
                    off, to = np.array(a["off"]), np.array(b["off"])
                    drawn = solid(part["objects"], part, 0)
                    for u in np.linspace(0, 1, max(2, int(np.linalg.norm(to - off) / 0.1))):
                        give, turn = a.get("give", 0) + (b.get("give", 0) - a.get("give", 0)) * u, np.eye(3)
                        if "turn" in a or "turn" in b:
                            turn = way_in.between(pose(a), pose(b), u).turn
                        put = np.column_stack([turn, about + off + (to - off) * u - turn @ about])
                        # What the design draws into each other is cut out once, and nothing else is let off.
                        shared = solid(part["objects"], part, round(give, 2)).transform(put) ^ (solid(there, part, round(give, 2)) - drawn)
                        while fits(shared, worst + 0.02):
                            worst += 0.02
            there += [o for part in parts for o in part["objects"]]
    return worst


def fits(shared, size):
    """Does a ball of this size fit into what two pieces share? A film between two faces has no room for one, however wide it is."""
    left = shared
    for angle, height in [(a, h) for h in np.linspace(-0.95, 0.95, 9) for a in np.arange(0, 6.28, 0.7) + h]:
        if left.is_empty():
            return False
        left = left ^ shared.translate(tuple(np.array([np.cos(angle) * (1 - height**2) ** 0.5, np.sin(angle) * (1 - height**2) ** 0.5, height]) * size / 2))
    return not left.is_empty() and left.volume() > 1e-9


def pose(row):
    turn = row.get("turn", [0, 0, 1, 0])
    return way_in.Pose(way_in.turned(turn[:3], turn[3]), np.array(row["off"]))


def bent(corners, thing, part, give):
    for gives in part.get("gives", ()) if give else ():
        for spring in gives["springs"] if thing in gives["objects"] else ():
            corners = way_in.given(corners, spring, give)
    return corners


@pytest.mark.parametrize("name, kinds", [("lid", ["set", "press"]), ("tilt", ["set", "tilt"]), ("corner", ["set", "corner"]), ("snap", ["set", "snap"]), ("wheel", ["set", "press"])])
def test_each_piece_gets_there_through_nothing(moves, name, kinds):
    steps, told, numbers = moves(name)
    assert [part["kind"] for step in steps for part in step["parts"]] == kinds
    assert deepest(told, numbers) < MOST
    for step in steps:
        for part in step["parts"]:
            assert part["way"][-1] == {"off": [0, 0, 0]} and np.linalg.norm(part["way"][0]["off"]) > 0.1 * told["whole"]


def test_what_cannot_get_there_does_not_move(moves):
    steps, told, _ = moves("shut")
    # It still gets its moment: it appears in its place, seen from a side of its own.
    [part] = steps[-1]["parts"]
    assert steps[-1]["still"] == "blocked" and part["kind"] == "there" and part["way"] == [{"off": [0, 0, 0]}] and steps[-1]["looks"]
    assert sorted(steps[-1]["before"] + part["objects"]) == sorted(told["end"])


def test_a_thread_turns_round_its_own_axis_and_a_left_hand_one_the_other_way(moves):
    """A crank has its thread at one end, and was turned round its middle."""
    for name, hand in (("crank", 1), ("left", -1)):
        steps, told, numbers = moves(name)
        [arm] = steps[-1]["parts"]
        assert arm["kind"] == "thread" and arm["pitch"] == 3 * hand and np.allclose(arm["about"][:2], (0, 0), atol=0.05)
        # A quarter turn out, by the sum a page does, and still in nothing.
        off = np.array([0, 0, 0.75])
        turn = way_in.turned((0, 0, 1), 2 * np.pi * off[2] / arm["pitch"])
        post, crank = (manifold3d.Manifold(manifold3d.Mesh(vert_properties=corners, tri_verts=faces)) for corners, faces in solids(told, numbers))
        about = np.array(arm["about"])
        assert (crank.transform(np.column_stack([turn, about + off - turn @ about])) ^ post).volume() < 1 < (crank.transform(np.column_stack([turn.T, about + off - turn.T @ about])) ^ post).volume()


def test_the_film_is_there_at_once_and_gets_better():
    """Nobody waits for the piece that takes longest."""
    box = lambda x: trimesh.creation.box((10, 10, 10), transform=trimesh.transformations.translation_matrix((x, 0, 5)))  # noqa: E731
    a, b = ("a", box(0)), ("b", box(20))
    steps = [{"puts": step_moves.Puts([], {0: [a]}, {0: np.array([0, 0, 1.0])}, first=True)}, {"puts": step_moves.Puts([a], {1: [b]}, {1: np.array([0, 0, 1.0])}, hold={0: [a]})}, {"whole": step_moves.Puts([a, b])}]
    heard = []
    told, _ = step_moves.told(steps, ["1", "2", "done"], so_far=heard.append)
    first = heard[0][0]["steps"]
    assert [step["still"] for step in first.values()] == ["looking"] * 2 and all(part["kind"] == "there" for step in first.values() for part in step["parts"])
    assert [step["parts"][0]["kind"] for step in told["steps"].values()] == ["set", "set"] and not any("still" in step for step in told["steps"].values())


@pytest.mark.parametrize("name", ["film", "roof"])
def test_a_film_or_a_pin_in_a_solid_block_is_no_way_through_a_wall(moves, name):
    assert [step["still"] for step in moves(name)[0] if "still" in step] in (["blocked"], ["drawn"])


def test_a_washer_goes_on_before_its_screw(moves):
    steps, told, numbers = moves("washer")
    kinds = [(part["group"], part["name"]) for part in steps[-1]["parts"] if part["name"].startswith("M3")]
    assert [name for _, name in sorted(kinds)] == ["M3 washer", "M3 x 16 mm screw"] and deepest(told, numbers) < MOST


def test_a_spring_gives_way_only_where_it_has_to(moves):
    [part] = moves("snap")[0][-1]["parts"]
    gives = [row.get("give", 0) for row in part["way"]]
    assert gives[0] == gives[-1] == 0 and 0.5 < max(gives) <= 1 and [len(one["springs"]) for one in part["gives"]] == [2]


def test_a_wheel_comes_from_the_side_of_its_shaft(moves):
    off = np.array(moves("wheel")[0][-1]["parts"][0]["way"][0]["off"])
    assert off[0] > 15 and abs(off[1]) + abs(off[2]) < 1e-6


def test_all_that_moves_is_in_the_picture_and_four_screws_are_one_shape(moves):
    steps, told, numbers = moves("table")
    screws = [part for step in steps for part in step["parts"] if part["kind"] == "screw"]
    assert len(screws) == 4 and len({told["objects"][o]["shape"] for part in screws for o in part["objects"]}) == 1 and all(part["way"][0]["off"][2] > 20 for part in screws)
    shapes = solids(told, numbers)
    for step in steps:
        for part in step["parts"]:
            low, high = np.array(step["looks"][part["group"]]["box"])
            for row in part["way"]:
                at = np.concatenate([shapes[o][0] for o in part["objects"]]) + np.array(row["off"])
                assert (at > low - 0.2).all() and (at < high + 0.2).all()
    # The floor is only there to look at, and the page has one of its own.
    assert told["box"][0][2] == pytest.approx(0, abs=0.1) and told["box"][1][0] < 60


@pytest.mark.parametrize("side", [(0, 1, 0), (0, -1, 0)])
def test_a_piece_is_seen_from_the_side_its_words_name(side):
    """"Take the penguin, its open side towards you." showed its face."""
    box = trimesh.creation.box((40, 40, 60))
    puts = step_moves.Puts([], {0: [("box", box)]}, {0: np.array(side, dtype=float)}, first=True)
    told, _ = step_moves.told([{"puts": puts}, {"whole": step_moves.Puts([("box", box)])}], ["1", "done"])
    [look] = told["steps"]["1"]["looks"]
    assert np.dot(look["toward"], side) > 0.3


def test_the_step_somebody_is_at_is_looked_at_first(monkeypatch):
    box = lambda x: (str(x), trimesh.creation.box((10, 10, 10), transform=trimesh.transformations.translation_matrix((20 * x, 0, 5))))  # noqa: E731
    boxes, up = [box(x) for x in range(5)], np.array([0, 0, 1.0])
    steps = [{"heading": "Parts"}] + [{"puts": step_moves.Puts(boxes[:n], {n: [boxes[n]]}, {n: up}, first=n == 0, hold={i: [boxes[i]] for i in range(n)})} for n in range(5)] + [{"whole": step_moves.Puts(boxes)}]
    real, looked, heard = step_moves._parts, [], []
    monkeypatch.setattr(step_moves, "_parts", lambda puts, *more: looked.append(next(iter(puts.pieces))) or real(puts, *more))
    ids = ["parts", *"01234", "done"]
    # They open the fourth step, and go back to the second once that is known.
    step_moves.told(steps, ids, so_far=lambda some: heard.append([i for i, step in some[0]["steps"].items() if "still" not in step]), open_at=lambda: ids.index("1" if 3 in looked else "3"))
    assert looked == [3, 1, 2, 4, 0]
    assert heard[:3] == [[], ["3"], ["1", "3"]]  # and hear of each at once
    looked.clear(), heard.clear()
    # Or they stay at the first step, and then go on to one whose way was found meanwhile and not told yet.
    step_moves.told(steps, ids, so_far=lambda some: heard.append([i for i, step in some[0]["steps"].items() if "still" not in step]), open_at=lambda: ids.index("1" if len(looked) > 2 else "0"))
    assert looked == [0, 1, 2, 3, 4] and heard == [[], ["0"], ["0", "1", "2"]]


def test_a_film_of_long_thin_triangles_takes_no_time():
    """What two faces that lie on each other share. At a slant each sliver is near all others, and this one took minutes, a real one hours."""
    rows, n = np.arange(30_000), 30_001
    along, thick = np.linspace(0, 13, n), 1e-5 * (1 + 0.5 * np.sin(np.arange(n)))
    points = np.concatenate([np.column_stack([along, np.full(n, y), z]) for y, z in ((0.0, 0 * thick), (170.0, 0 * thick), (170.0, thick), (0.0, thick))])
    faces = [np.column_stack(three) for a, b in ((0, 1), (1, 2), (2, 3), (3, 0)) for i, j in [(rows + a * n, rows + b * n)] for three in ((i, j, j + 1), (i, j + 1, i + 1))]
    faces += [np.array([[0, 3 * n, 2 * n], [0, 2 * n, n], [n - 1, 2 * n - 1, 3 * n - 1], [n - 1, 3 * n - 1, 4 * n - 1]])]
    film = manifold3d.Manifold(manifold3d.Mesh64(points, np.concatenate(faces).astype(np.uint64)))
    assert film.num_tri() > 200_000 and film.volume() == pytest.approx(13 * 170 * 1e-5, rel=0.01)
    slant = lambda it: it.rotate((45, 0, 0)).rotate((0, 0, 40))  # noqa: E731
    began = time.monotonic()
    assert not way_in._holds(slant(film), way_in.SLIDES)
    assert time.monotonic() - began < 20
    # A post that stands in such a film is still found.
    assert way_in._holds(slant(film + manifold3d.Manifold.cube((0.3, 0.3, 0.6), True).translate((6, 80, 0))), way_in.SLIDES)


def test_a_ball_fits_only_in_the_plastic_and_not_in_the_hole_of_a_ring():
    rng, ring = np.random.default_rng(1), manifold3d.Manifold.cylinder(1, 4, 4, 180) - manifold3d.Manifold.cylinder(3, 3.9, 3.9, 180, True)
    assert way_in._holds(ring, 0.08) and not way_in._holds(ring, 0.12)
    corners = np.asarray(ring.to_mesh().vert_properties, dtype=float)[:, :3][np.asarray(ring.to_mesh().tri_verts)]
    assert way_in._inside(np.array([3.95, 0, 0.5]), corners) and not way_in._inside(np.array([0, 0, 0.5]), corners)
    near = [(way_in._nearest(at, corners), np.linalg.norm(trimesh.triangles.closest_point(corners, np.repeat(at[None], len(corners), axis=0)) - at, axis=1).min()) for at in rng.uniform(-5, 5, (20, 3))]
    assert np.allclose(*zip(*near))


def test_a_straight_move_misses_nothing_thin():
    """Looked at every now and then, a thin sheet falls between two looks. All that is passed through at once doesn't."""
    cube = manifold3d.Manifold.cube((10, 10, 1), True)
    sheet = manifold3d.Manifold.cube((30, 30, 0.2), True).translate((0, 0, 23.217))
    room = way_in.Room(cube, [sheet, manifold3d.Manifold.cube((30, 30, 5), True).translate((0, 0, -4))])
    got = room.goes(way_in.HOME, way_in.Pose(way_in.NONE, np.array([0, 0, 60.0])))
    assert got * 60 == pytest.approx(23.217 - 0.1 - 0.5 + way_in.SLIDES, abs=0.05)
    # A ring over a post is passed through by neither.
    ring = manifold3d.Manifold.cylinder(4, 12, 12, 48) - manifold3d.Manifold.cylinder(4, 6, 6, 48)
    assert way_in.swept(ring, np.array([0, 0, 30.0])).volume() == pytest.approx(ring.volume() * 34 / 4, rel=1e-3)
    assert way_in.swept(ring, np.array([40.0, 0, 0])).volume() == pytest.approx(ring.volume() + 4 * 40 * 24, rel=0.1)


@pytest.mark.parametrize("seed", range(12))
def test_how_far_something_gets_is_where_the_solids_meet(seed):
    """A lump that is turned anyhow, on its way through a room with other lumps, against cuts of the exact solids every half millimeter."""
    rng = np.random.default_rng(seed)
    lump = lambda size: (manifold3d.Manifold.cube(tuple(rng.uniform(2, size, 3)), True) + manifold3d.Manifold.cylinder(size, size / 4, size / 6, 20, True)).rotate(tuple(rng.uniform(0, 360, 3)))  # noqa: E731
    piece, stands = lump(12), [lump(20).translate(tuple(at)) for at in rng.uniform(-40, 40, (9, 3)) if np.linalg.norm(at) > 25]
    room = way_in.Room(piece, stands)
    for way in rng.normal(size=(6, 3)):
        way = way / np.linalg.norm(way)
        pose = way_in.Pose(way_in.turned(rng.normal(size=3), rng.uniform(0, 3)), np.zeros(3))
        deep = lambda far: max((room.at(way_in.Pose(pose.turn, way * far)) ^ one).volume() for one in stands)  # noqa: B023, E731
        if deep(0) > 0:
            continue
        got = room.goes(pose, way_in.Pose(pose.turn, way * 70)) * 70
        assert max(deep(far) for far in np.arange(0, got - way_in.SLIDES, 0.5)) < 0.5 and (got == 70 or deep(min(got + 0.3, 70)) > 0)
        assert room.fits(way_in.Pose(pose.turn, way * max(got - 0.01, 0))) and (got == 70 or not room.fits(way_in.Pose(pose.turn, way * (got + 0.01))))


def test_a_piece_is_pushed_out_of_what_it_is_in():
    """Out of a wall, out of a corner, and a board that stands across an edge nobody would see from its corners."""
    cube, wall = manifold3d.Manifold.cube((10, 10, 10), True), manifold3d.Manifold.cube((4, 60, 60), True).translate((6, 0, 0))
    floor, bar = manifold3d.Manifold.cube((60, 60, 4), True).translate((0, 0, -6.2)), manifold3d.Manifold.cube((60, 1.5, 1.5), True).translate((0, 0, 1.4))
    for piece, stands in ((cube, [wall]), (cube, [wall, floor]), (manifold3d.Manifold.cube((40, 40, 2), True), [bar])):
        room = way_in.Room(piece, [])
        room.stands = stands
        assert not room.fits(way_in.HOME)
        [out] = room.pushes([way_in.HOME])
        assert room.fits(out) and np.linalg.norm(out.off) < 4


def test_a_screw_whose_head_touches_what_its_thread_is_in_comes_out():
    """The head leaves a film of overlap that made the thread look thinner than it is, and then nothing got out."""
    bar = manifold3d.Manifold.cube((54, 10, 3), True)
    screw = manifold3d.Manifold.cylinder(6, 1, 1, 48).translate((0, 0, -4.5)) + manifold3d.Manifold.cylinder(2, 2, 2, 48).translate((0, 0, 1.4999))
    assert way_in.drive(way_in.Room(screw, [bar]), np.array([0, 0, 1.0]), 20)


def test_a_page_bends_a_spring_as_nurb_does():
    """The same numbers are held against the page's sum in packages/ui/src/viewer/steps/way.test.ts."""
    for row in json.loads((ENGINE / "tests" / "springs_given.json").read_text(encoding="utf-8")):
        assert np.allclose(way_in.given(np.array(row["points"]), row["spring"], row["share"]), row["bent"], atol=1e-5)


def test_a_page_goes_on_from_a_picture_without_a_jump():
    """What `eyes` says of a picture puts each corner on the very pixel where that picture has it."""
    corners = [[x, y, z] for x in (0, 60) for y in (0, 40) for z in (0, 20)]
    box, lid = (trimesh.Trimesh(np.array(corners, dtype=float) + (0, 0, up), trimesh.convex.convex_hull(np.array(corners, dtype=float)).faces, process=False) for up in (0, 45))
    whole, two = raster.Shot([("part", box), ("part", lid)]), (raster.Shot([("part", box)]), raster.Shot([("part", lid)]))
    view = np.array([0.7, -0.75, 0.6])
    eyes = step_moves.eyes([{"puts": 1, "pictures": [(whole, view, "")]}, {"puts": 1, "pictures": [(two, view, ""), (two, view, "")]}, {"pictures": [(whole, view, "")]}], "abc")
    assert set(eyes) == {"a", "b"} and len(eyes["b"]) == 2
    points = np.vstack([box.vertices, lid.vertices])
    for eye, (width, height), there in (
        (eyes["a"][0], instructions.STEP_PICTURE, raster.along(whole, view, *instructions.STEP_PICTURE, points)),
        (eyes["b"][0], instructions.SEVERAL, raster._camera(points, view, *instructions.SEVERAL)[0](points)[0]),
    ):
        toward = np.array(eye["toward"])
        right = np.cross((0, 0, 1), toward) / np.linalg.norm(np.cross((0, 0, 1), toward))
        off = points - eye["middle"]
        seen = np.stack([width / 2 + off @ right * height / eye["tall"], height / 2 - off @ np.cross(toward, right) * height / eye["tall"]], axis=1)
        assert np.abs(seen - there).max() < 0.5


def test_the_first_robot():
    found = once.build(ENGINE / "examples" / "electronics" / "robot", "floor_robot", {"look": "Cat"})
    record = circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))
    plan = instructions.assembly_plan(found["glb_bytes"], "Robot", lambda name: name.replace("_", " "), hardware=found["stats"].get("hardware") or [], wired=wiring_steps.of(record))
    ids = places.ids(plan)
    told, _ = step_moves.told(plan, ids)
    by = {step["text"].split(".")[0]: told["steps"][i] for i, step in zip(ids, plan) if i in told["steps"]}
    kinds = lambda text: [part["kind"] for part in by[text]["parts"]]  # noqa: E731
    assert kinds("Put the robot board into the robot base") == ["set"] + ["screw"] * 4 and kinds("Put the left motor into the motor deck") == ["press", "stick"]
    # nurb's own wires are lines beside the things: away while something moves that has them or would meet them, and there once it sits.
    assert not any(o["color"] in ("#e0382b", "#f4f5f7") and o.get("limp") for o in told["objects"] if "color" in o)
    wires = lambda text: by[text]["wires"]  # noqa: E731
    first, second = wires("Put the left motor into the motor deck"), wires("Put the right motor into the motor deck")
    assert first["during"] == [] and len(first["after"]) == 2 and len(second["during"]) == 2 and len(second["after"]) == 4
    board, servo = wires("Put the robot board into the robot base"), wires("Put the servo into the robot base")
    assert board["during"] == [] and len(board["after"]) == 10 > len(servo["during"]) and len(servo["after"]) == 10
    assert len(told["laid"]) == 10 and {*wires("Add the cat head")["after"]} == {*told["laid"]}
    # The eyes come last, so until then their cable lies otherwise, and never with its end in the air where they will be.
    eyes = {*told["laid"]} - {*wires("Put the left wheel on the left motor from the side")["after"]}
    assert len(eyes) == 4 and {*wires("Put the distance sensor in the face holder")["after"]} == {*told["laid"]}
    assert all(row["color"].startswith("#") and row["r"] > 0 and len(row["points"]) > 5 for row in told["wires"])
    # They lie on the screws of the board too, and not in them.
    screws = way_in.solid([m for step in plan if step["text"].startswith("Put the robot board into") for item in step["puts"].items for m in item.get("meshes") or [item["mesh"]]])
    assert not screws.is_empty() and all(ropes.clear(np.array(told["wires"][n]["points"]), told["wires"][n]["r"], screws) for n in board["after"])
    assert by["Put the left wheel on the left motor from the side"]["parts"][0]["way"][0]["off"][0] > 10
    # What is taken with its underside up is laid down from above all the same, and not up through the table.
    deck, plate = by["Take the motor deck, the side for the wake pin towards you"], by["Take the battery plate, the side for the batteries towards you"]
    assert deck["looks"][0]["over"] and deck["parts"][0]["way"][0]["off"][2] < 0 and not plate["looks"][0]["over"] and plate["parts"][0]["way"][0]["off"][2] > 0
    assert by["Fasten the front foot to the box"]["looks"][0]["over"] and not by["Put the left motor into the motor deck"]["looks"][-1]["over"]
    # The cells lie in a holder that is drawn as one block, and nobody can say how they get into that.
    assert {text: step["still"] for text, step in by.items() if "still" in step and step["still"] != "nothing"} == {"Put the batteries on the battery plate": "drawn"}


def test_a_process_of_its_own_finds_the_same_and_ends_when_nobody_wants_it():
    found = once.build(ENGINE / "examples" / "electronics" / "robot", "floor_robot", {"look": "Cat"})
    record = circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))
    plan = instructions.assembly_plan(found["glb_bytes"], "Robot", lambda name: name.replace("_", " "), hardware=found["stats"].get("hardware") or [], wired=wiring_steps.of(record))
    ids, heard = places.ids(plan), []

    def nobody(done, total):
        raise step_moves.Outdated

    with pytest.raises(step_moves.Outdated):
        step_moves.beside(plan, ids, nobody)
    # Wires and what is only shown are known by ids, which are others in another process.
    some = []
    last = step_moves.beside(plan, ids, lambda *far: heard.append(far), so_far=some.append)
    assert last == step_moves.told(plan, ids) and heard
    # The film is there before it is known how the wires lie, which can take half a minute.
    first, _ = step_moves.first(plan, ids)
    assert "wires" not in first and "wires" in last[0] and all(first["steps"].keys() == one["steps"].keys() for one, _ in [*some, last])


def test_what_was_worked_out_is_kept_and_a_damaged_file_is_not_believed(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    found = {"steps": {"a": {"still": "blocked"}}}, b"12345678"
    assert step_moves.find("one") is None
    step_moves.keep("one", found)
    assert step_moves.find("one") == found and step_moves.find("two") is None
    [file] = (tmp_path / "moves").iterdir()
    whole = file.read_bytes()
    for at in range(0, len(whole), 3):  # any byte can go wrong
        file.write_bytes(whole[:at] + bytes([whole[at] ^ 0x55]) + whole[at + 1 :])
        assert step_moves.find("one") in (None, found)
    file.write_bytes(file.read_bytes()[:40])
    assert step_moves.find("one") is None
