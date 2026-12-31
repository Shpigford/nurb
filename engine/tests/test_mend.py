"""Small faults in a mesh are fixed, and what may be meant is never touched."""

import time

import numpy as np
import pytest
import trimesh

from nurb import load_mesh, mend, meshpart, scan, serve

BALL = trimesh.creation.icosphere(subdivisions=4, radius=50)


def mesh(points, faces):
    return mend.welded(trimesh.Trimesh(np.asarray(points, np.float32), faces, process=False))


def ball(faces=None, points=None):
    return mesh(BALL.vertices if points is None else points, BALL.faces if faces is None else faces)


def hollow(outer, turned=False):
    inner = trimesh.creation.icosphere(subdivisions=2, radius=20)
    inner.invert()
    out = trimesh.util.concatenate([outer, inner])
    if turned:
        out.invert()
    return mesh(out.vertices, out.faces)


def tube(top, bottom=True):
    """A cylinder of one thin skin, open at the top unless told."""
    body = trimesh.creation.cylinder(radius=20, height=80, sections=48)
    z = body.triangles_center[:, 2]
    return mesh(body.vertices, body.faces[(top | (z < 39.9)) & (bottom | (z > -39.9))])


def flap(tall, across=1):
    """The ball with a sheet of `across` triangles standing on one of its edges."""
    a, b, _ = BALL.faces[7]
    out = BALL.vertices[a] / 50
    tips = [BALL.vertices[a] + out * tall * (n + 1) / across + (n % 2) * 0.1 for n in range(across)]
    points = np.vstack([BALL.vertices, tips])
    new, last = [], (a, b)
    for n in range(across):
        new.append((*last, len(BALL.vertices) + n))
        last = (last[1], len(BALL.vertices) + n)
    return mesh(points, np.vstack([BALL.faces, new]))


def split_seam():
    left = BALL.triangles_center[:, 0] < 0
    both = np.intersect1d(BALL.faces[left], BALL.faces[~left])
    other = np.arange(len(BALL.vertices))
    other[both] = len(BALL.vertices) + np.arange(len(both))
    faces = BALL.faces.copy()
    faces[left] = other[faces[left]]
    return mesh(np.vstack([BALL.vertices, BALL.vertices[both] + 0.002]), faces)


def turned(which):
    faces = BALL.faces.copy()
    faces[which] = faces[which][:, ::-1]
    return ball(faces)


@pytest.mark.parametrize("broken, said", [
    (lambda: ball(BALL.faces[1:]), "One small hole closed."),
    (lambda: ball(np.delete(BALL.faces, [3, 900, 2000], axis=0)), "Three small holes closed."),
    (lambda: ball(np.vstack([BALL.faces, BALL.faces[:2]])), "Two double triangles removed."),
    (lambda: ball(np.vstack([BALL.faces, [[5, 5, 9]]])), "One empty triangle removed."),
    (lambda: flap(1.0), "One stray triangle removed."),
    (split_seam, "A split seam joined."),
    (lambda: turned([4, 80]), "Two triangles turned the right way."),
    (lambda: turned(slice(None)), "The surface turned right side out."),
])
def test_a_small_fault_is_fixed_and_said(broken, said):
    given = broken()
    before = given.vertices.tobytes(), given.faces.tobytes()
    fixed, told = mend.mended(given)
    assert told == said
    assert fixed.is_volume and fixed.volume == pytest.approx(BALL.volume, rel=1e-3)
    assert (given.vertices.tobytes(), given.faces.tobytes()) == before


def test_faults_are_fixed_together():
    faces = np.delete(flap(1.0).faces, [100, 2000], axis=0)
    faces[50] = faces[50][::-1]
    fixed, told = mend.mended(mesh(flap(1.0).vertices, faces))
    assert told == "Two small holes closed, one stray triangle removed and one triangle turned the right way."
    assert fixed.volume == pytest.approx(BALL.volume, rel=1e-3)


@pytest.mark.parametrize("sound", [
    ball,
    lambda: hollow(BALL),
    lambda: mesh(*(lambda two: (two.vertices, two.faces))(trimesh.util.concatenate([BALL, trimesh.creation.box([0.2] * 3, trimesh.transformations.translation_matrix((80, 0, 0)))]))),
])
def test_a_sound_mesh_is_the_same_object(sound):
    given = sound()
    assert mend.mended(given) == (given, None)


@pytest.mark.parametrize("turned", [False, True])
def test_a_hollow_space_stays_hollow(turned):
    given = hollow(ball(BALL.faces[1:]) if not turned else BALL, turned)
    fixed, _ = mend.mended(given)
    assert fixed.volume == pytest.approx(hollow(BALL).volume, rel=1e-3) and fixed.volume < 0.95 * BALL.volume


def test_nobody_guesses_whether_the_inside_is_hollow_when_both_face_in():
    outer = BALL.copy()
    outer.invert()
    with pytest.raises(mend.Broken, match="hollow"):
        mend.mended(hollow(outer))


def test_an_opening_that_may_be_meant_waits_for_a_yes():
    with pytest.raises(mend.Broken, match=r"opening 56\.\d mm across at the top \(x 0, y 0, z 40\)\. It may be meant") as said:
        mend.mended(tube(top=False))
    assert said.value.closes
    fixed, told = mend.mended(tube(top=False), close=True)
    assert told == "One opening closed." and fixed.is_volume
    assert fixed.volume == pytest.approx(tube(top=True).volume, rel=1e-6)


def test_a_small_round_opening_and_the_end_of_a_small_tube_wait_too():
    """A screw hole without its wall, and a straw on something large: small, and still drawn by somebody."""
    ring = [(np.cos(t), np.sin(t)) for t in np.linspace(0, 2 * np.pi, 12, endpoint=False)]
    straw = trimesh.creation.cylinder(radius=1.5, height=20, sections=5)
    straw = straw.submesh([np.flatnonzero(straw.triangles_center[:, 2] < 9.9)], append=True)
    from shapely.geometry import Polygon

    plate = trimesh.creation.extrude_polygon(Polygon([(-50, -50), (50, -50), (50, 50), (-50, 50)], [[(2 * x, 2 * y) for x, y in ring]]), 5)
    away = np.linalg.norm(plate.triangles_center[:, :2], axis=1) < 2.1
    without_wall = mesh(plate.vertices, plate.faces[~away])
    wide = np.linalg.norm(np.ptp(BALL.vertices, axis=0))
    assert 3 < mend.HOLE * wide
    straw.apply_scale([1, 1, 10])  # as long as the ball is wide, so its end is a small hole by size alone
    for one in (without_wall, mesh(straw.vertices, straw.faces)):
        with pytest.raises(mend.Broken, match="may be meant") as said:
            mend.mended(one)
        assert said.value.closes


def test_a_thin_sheet_of_real_size_is_kept_and_named():
    corner = np.array([[80, 0, 0], [95, 0, 0], [95, 20, 0], [80, 20, 0]])
    beside = mesh(np.vstack([BALL.vertices, corner]), np.vstack([BALL.faces, len(BALL.vertices) + np.array([[0, 1, 2], [0, 2, 3]])]))
    for one, wide in ((beside, "25 mm"), (flap(20.0, across=6), "mm")):
        with pytest.raises(mend.Broken, match=f"sheet without any thickness, .*{wide} across") as said:
            mend.mended(one)
        assert not said.value.closes


def test_a_hole_is_never_closed_through_something():
    """A peg stands in the hole, so any patch would cut it."""
    around = np.flatnonzero((BALL.faces == BALL.faces[0, 0]).any(axis=1))
    at = BALL.vertices[BALL.faces[0, 0]]
    peg = trimesh.creation.cylinder(radius=0.3, segment=[at * 0.9, at * 1.1], sections=6)
    given = trimesh.util.concatenate([trimesh.Trimesh(BALL.vertices, np.delete(BALL.faces, around, axis=0)), peg])
    with pytest.raises(mend.Broken, match="without cutting through the shape") as said:
        mend.mended(mesh(given.vertices, given.faces))
    assert not said.value.closes


def test_bodies_that_touch_along_an_edge_keep_their_shape():
    boxes = [trimesh.creation.box([10] * 3, trimesh.transformations.translation_matrix(at)) for at in ((0, 0, 0), (10, 10, 0))]
    given = trimesh.util.concatenate(boxes)
    fixed, told = mend.mended(mesh(given.vertices, given.faces))
    assert told is None and fixed.is_volume and fixed.volume == pytest.approx(2000)


def test_a_file_damaged_all_over_is_refused_at_once():
    rng = np.random.default_rng(0)
    big = trimesh.creation.icosphere(subdivisions=6, radius=50)
    given = mesh(big.vertices, big.faces[rng.random(len(big.faces)) > 0.2])
    started = time.perf_counter()
    with pytest.raises(mend.Broken, match="too many places"):
        mend.mended(given)
    assert time.perf_counter() - started < 10


def test_load_mesh_fixes_its_copy_and_a_build_says_so(tmp_path):
    (tmp_path / "meshes").mkdir()
    file = tmp_path / "meshes/ball.stl"
    ball(BALL.faces[1:]).export(file)
    before = file.read_bytes()
    opened = load_mesh(file)
    cut = opened - meshpart.Mesh(trimesh.creation.box([20, 200, 20]))
    assert cut.volume < opened.volume and file.read_bytes() == before
    assert meshpart.stats(cut)["meshes"] == [{"path": file.as_posix(), "mended": "One small hole closed."}]
    # The page gets it with a build, through the few facts the serve hands on.
    assert serve._build_stats(meshpart.stats(cut))["meshes"][0]["mended"] == "One small hole closed."
    ball().export(file)
    assert meshpart.stats(load_mesh(file))["meshes"] == [file.as_posix()]


def test_a_refusal_offers_the_next_step_inside_nurb(tmp_path):
    from nurb import failures

    file = tmp_path / "vase.stl"
    tube(top=False).export(file)
    with pytest.raises(ValueError) as said:
        load_mesh(file)
    person = failures.said(str(said.value))
    assert person.startswith("vase.stl has an opening") and person.endswith("Should nurb close it, or make a new part from its measurements?")
    assert "close_openings=True" in str(said.value) and "close_openings" not in person
    assert load_mesh(file, close_openings=True).trimesh.is_volume


def test_the_agent_reads_what_was_fixed_with_the_attachment(tmp_path):
    ball(BALL.faces[1:]).export(tmp_path / "ball.stl")
    tube(top=False).export(tmp_path / "vase.stl")
    ball().export(tmp_path / "sound.stl")
    assert '"One small hole closed."' in scan.describe(tmp_path / "ball.stl", "meshes/ball.stl")[0]
    assert 'load_mesh("meshes/vase.stl", close_openings=True)' in scan.describe(tmp_path / "vase.stl", "meshes/vase.stl")[0]
    assert "fault" not in scan.describe(tmp_path / "sound.stl", "meshes/sound.stl")[0]
