"""Labels: a person's names for spots on a part, and what a rebuild does to them."""

import json
import threading

import pytest

from nurb import db, mcp_server

BASE = "http://127.0.0.1:7373"

CUBE = """from nurb import *


@part
def cube(width=20.0):
    return Box(width, width, width)
"""


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    yield conn
    conn.close()


def call(conn, name, args):
    return mcp_server.dispatch(conn, name, args, BASE)


def payload(result):
    assert result.is_error is False, result.content[0].text
    return json.loads(result.content[0].text)


def a_cube(conn):
    project_id = db.create_project(conn, "cubes")
    payload(call(conn, "write_part_source", {"project_id": project_id, "part_name": "cube", "source": CUBE}))
    return project_id


def test_a_label_snaps_to_the_surface_and_names_the_way_it_faces(conn):
    project_id = a_cube(conn)
    # Two mm above the top face of a 20 mm cube centred on the origin.
    said = payload(call(conn, "set_label", {"project_id": project_id, "part_name": "cube", "name": "lid", "point": [0, 0, 12]}))
    assert said["point"] == [0, 0, 10]
    assert said["facing"] == "up"
    assert said["moved_to_surface_mm"] == 2.0

    [part] = payload(call(conn, "get_project", {"project_id": project_id}))["parts"]
    [label] = part["labels"]
    assert (label["name"], label["on_part"], label["off_mm"]) == ("lid", True, 0.0)
    assert "labels_off_note" not in part


def test_a_part_without_labels_says_nothing_about_them(conn):
    project_id = a_cube(conn)
    [part] = payload(call(conn, "get_project", {"project_id": project_id}))["parts"]
    assert "labels" not in part and "labels_note" not in part


def test_an_edit_that_moves_the_surface_away_flags_the_label(conn):
    project_id = a_cube(conn)
    payload(call(conn, "set_label", {"project_id": project_id, "part_name": "cube", "name": "lid", "point": [0, 0, 10]}))
    built = payload(call(conn, "edit_part_source", {
        "project_id": project_id, "part_name": "cube", "old_string": "width=20.0", "new_string": "width=10.0",
    }))
    [label] = built["labels"]
    assert label["on_part"] is False and label["off_mm"] == 5.0
    assert "lid" in built["labels_off_note"]

    # Moved onto the new top, it means the lid again.
    payload(call(conn, "set_label", {"project_id": project_id, "part_name": "cube", "name": "lid", "point": [0, 0, 5]}))
    [part] = payload(call(conn, "get_project", {"project_id": project_id}))["parts"]
    assert [(l["name"], l["on_part"]) for l in part["labels"]] == [("lid", True)]


def test_a_part_that_never_built_cannot_be_labelled(conn):
    project_id = db.create_project(conn, "cubes")
    db.create_part(conn, project_id, "cube", CUBE)
    result = call(conn, "set_label", {"project_id": project_id, "part_name": "cube", "name": "lid", "point": [0, 0, 10]})
    assert result.is_error and "not built yet" in result.content[0].text


def test_deleting_a_label_that_is_not_there_says_so(conn):
    project_id = a_cube(conn)
    result = call(conn, "delete_label", {"project_id": project_id, "part_name": "cube", "name": "lid"})
    assert result.is_error and "no label called lid" in result.content[0].text


def test_the_workbench_names_renames_and_removes_a_spot(conn):
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import serve

    project_id = a_cube(conn)
    part_id = db.parts_of(conn, project_id)[0]["id"]
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")]))

    def shown():
        return client.get(f"/api/projects/{project_id}").json()["parts"][0]["labels"]

    assert client.post(f"/api/parts/{part_id}/labels", json={"name": " Front ", "point": [0, -10, 0]}).status_code == 200
    [label] = shown()
    assert (label["name"], label["facing"], label["on_part"]) == ("Front", "-Y", True)

    refused = client.post(f"/api/parts/{part_id}/labels", json={"name": "x", "point": [0, 0]})
    assert refused.status_code == 400 and "three numbers" in refused.json()["error"]

    client.post(f"/api/parts/{part_id}/labels", json={"name": "Top", "point": [0, 0, 10]})
    taken = client.patch(f"/api/parts/{part_id}/labels/Front", json={"name": "Top"})
    assert taken.status_code == 400 and "already has a label called Top" in taken.json()["error"]
    assert client.patch(f"/api/parts/{part_id}/labels/Front", json={"name": "Face"}).status_code == 200
    assert [l["name"] for l in shown()] == ["Face", "Top"]

    assert client.delete(f"/api/parts/{part_id}/labels/Face").status_code == 200
    assert [l["name"] for l in shown()] == ["Top"]
    assert client.delete(f"/api/parts/{part_id}/labels/Face").status_code == 404


def test_labels_go_with_their_part(conn):
    project_id = a_cube(conn)
    part_id = db.parts_of(conn, project_id)[0]["id"]
    payload(call(conn, "set_label", {"project_id": project_id, "part_name": "cube", "name": "lid", "point": [0, 0, 10]}))
    db.delete_part(conn, part_id)
    assert conn.execute("SELECT COUNT(*) FROM labels").fetchone()[0] == 0


def test_a_name_with_a_slash_can_be_renamed_and_removed(conn):
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import serve

    project_id = a_cube(conn)
    part_id = db.parts_of(conn, project_id)[0]["id"]
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")]))
    client.post(f"/api/parts/{part_id}/labels", json={"name": "1/4 hole", "point": [0, 0, 10]})
    assert client.patch(f"/api/parts/{part_id}/labels/1%2F4%20hole", json={"name": "3/8 hole"}).status_code == 200
    assert client.delete(f"/api/parts/{part_id}/labels/3%2F8%20hole").status_code == 200
    assert db.labels_of(conn, part_id) == []


def test_the_library_read_does_not_measure_labels(conn, monkeypatch):
    from nurb import labels, serve

    project_id = a_cube(conn)
    payload(call(conn, "set_label", {"project_id": project_id, "part_name": "cube", "name": "lid", "point": [0, 0, 10]}))
    monkeypatch.setattr(labels, "placed", lambda *a: pytest.fail("the library read measured labels"))
    serve._all_parts(conn)


def _cube_glb_with(extra_triangles):
    import numpy as np
    import trimesh

    box = trimesh.creation.box(extents=[20, 20, 20])
    verts = box.vertices
    faces = box.faces
    for tri in extra_triangles:
        n = len(verts)
        verts = np.vstack([verts, np.asarray(tri, dtype=float)])
        faces = np.vstack([faces, [[n, n + 1, n + 2]]])
    return trimesh.Scene([trimesh.Trimesh(vertices=verts, faces=faces, process=False)]).export(file_type="glb")


def test_a_degenerate_triangle_in_the_glb_does_not_break_labelling(conn):
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import labels, serve

    project_id = a_cube(conn)
    part_id = db.parts_of(conn, project_id)[0]["id"]
    run = db.latest_ok_run(conn, part_id)
    # Two vertices collapsed to one (as float32 GLB quantization does to tiny edges) makes
    # trimesh.triangles.closest_point divide 0/0 to NaN, which argmin picks over real faces.
    glb = _cube_glb_with([[[0.0, 0.0, 0.0], [0.0, 0.0, 0.0], [0.0, 10.0, 0.0]]])
    conn.execute("UPDATE build_runs SET glb = ? WHERE id = ?", (glb, run["id"]))
    labels._LOADED.pop(run["id"], None)

    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")]))

    placed = client.post(f"/api/parts/{part_id}/labels", json={"name": "Top", "point": [0.0, 5.0, 10.0]})
    assert placed.status_code == 200
    [label] = client.get(f"/api/projects/{project_id}").json()["parts"][0]["labels"]
    assert label["name"] == "Top"
    assert label["point"] == [0.0, 5.0, 10.0]
    assert label["facing"] == "up"
    assert (label["on_part"], label["off_mm"]) == (True, 0.0)


def test_a_numerical_sliver_triangle_does_not_produce_nan_in_snap():
    import numpy as np

    from nurb import labels

    # Positive area, yet ab is 1e-15 so d1 - d3 cancels to 0 in closest_point at x=50,
    # returning [inf, nan, nan] even though the triangle survives a zero-area filter.
    triangles = np.array(
        [
            [[0.0, 0.0, 0.0], [10.0, 0.0, 0.0], [0.0, 10.0, 0.0]],
            [[0.0, 0.0, 0.0], [1e-15, 0.0, 0.0], [0.0, 10.0, 0.0]],
        ],
        dtype=float,
    )
    at, normal, dist = labels._nearest(triangles, [50.0, 5.0, 0.0])
    assert at == pytest.approx([10.0, 0.0, 0.0], abs=1e-6)
    assert normal == pytest.approx([0.0, 0.0, 1.0], abs=1e-6)
    assert dist == pytest.approx(np.hypot(40.0, 5.0), abs=1e-6)


def test_a_mesh_with_only_degenerate_triangles_is_refused_for_labelling(conn):
    import numpy as np
    import trimesh
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import labels, serve

    project_id = a_cube(conn)
    part_id = db.parts_of(conn, project_id)[0]["id"]
    run = db.latest_ok_run(conn, part_id)
    only_degen = trimesh.Trimesh(
        vertices=np.array([[0.0, 0.0, 0.0], [0.0, 0.0, 0.0], [0.0, 10.0, 0.0]]),
        faces=np.array([[0, 1, 2]]),
        process=False,
    )
    glb = trimesh.Scene([only_degen]).export(file_type="glb")
    conn.execute("UPDATE build_runs SET glb = ? WHERE id = ?", (glb, run["id"]))
    labels._LOADED.pop(run["id"], None)

    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")]))

    refused = client.post(f"/api/parts/{part_id}/labels", json={"name": "Top", "point": [0.0, 5.0, 10.0]})
    assert refused.status_code == 400


def test_non_finite_label_coordinates_are_refused(conn):
    project_id = a_cube(conn)
    part_id = db.parts_of(conn, project_id)[0]["id"]
    for bad in ([float("nan"), 0.0, 0.0], [float("inf"), 0.0, 0.0], [0.0, float("-inf"), 0.0]):
        result = call(conn, "set_label", {"project_id": project_id, "part_name": "cube", "name": "lid", "point": bad})
        assert result.is_error
        with pytest.raises(ValueError):
            db.set_label(conn, part_id, "lid", bad, [0.0, 0.0, 1.0])


def plate(conn, centers, radius=3):
    source = f"""from nurb import *

@part
def plate():
    body = Box(80, 30, 6)
    for x in {centers}:
        body -= Pos(x, 0, 0) * Cylinder({radius}, 10)
    return body
"""
    pid = conn.execute("SELECT id FROM projects").fetchone()
    project = pid[0] if pid else db.create_project(conn, "plates")
    args = dict(project_id=project, part_name="plate")
    return args, payload(call(conn, "write_part_source", dict(args, source=source)))


def track(conn, centers=(0,)):
    args, _ = plate(conn, centers)
    payload(call(conn, "set_label", dict(args, point=[3, 0, 0], name="cable exit", role="hole")))
    return db.parts_of(conn, args["project_id"])[0]["id"]


def test_track_relocated_hole(conn):
    part = track(conn)
    db.rename_label(conn, part, "cable exit", "cord")
    _, built = plate(conn, [12], 4)
    [label] = built["labels"]
    assert label["on_part"] and label["name"] == "cord"
    assert label["point"] == pytest.approx([16, 0, 0], abs=0.01)
    assert label["diameter"] == 8
    assert label["role_id"] == db.labels_of(conn, part)[0]["id"]


def test_track_ambiguous_split(conn):
    track(conn)
    _, built = plate(conn, [-10, 10])
    [label] = built["labels"]
    assert not label["on_part"] and "center" not in label


def test_track_deleted_and_reassign(conn):
    from nurb import serve
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    part = track(conn, (0, 20))
    args, built = plate(conn, [20])
    [lost] = built["labels"]
    assert not lost["on_part"]
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")]))
    url = f"/api/parts/{part}/labels"
    pick = dict(point=[23, 0, 0], name="cable exit", role="hole")
    assert client.post(url, json=dict(pick, run_id="old")).status_code == 400
    pick["run_id"] = db.latest_ok_run(conn, part)["id"]
    assert client.post(url, json=dict(pick, preview=True)).json() == {"role": "hole", "label": None, "through": False}
    assert client.post(url, json=pick).status_code == 200
    [label] = serve._project(conn, args["project_id"])["parts"][0]["labels"]
    assert label["on_part"] and label["role_id"] == lost["role_id"]
    assert label["center"] == [20, 0, 0]


def test_a_spot_goes_by_the_label_on_the_same_feature(conn):
    part = track(conn, (0, 20))
    run, rows = db.latest_ok_run(conn, part), db.labels_of(conn, part)
    from nurb import labels

    # Across the labelled hole, just outside its rim, in the next hole over, and on bare plate.
    spots = [[-3, 0, 1], [3.5, 0, 3], [17, 0, 0], [-30, 0, 3]]
    assert [labels.name_at(rows, run, spot)[0] for spot in spots] == ["cable exit", "cable exit", None, None]


def test_two_labels_on_one_flat_side_do_not_share_it(conn):
    from nurb import features, labels

    part = track(conn, (0, 20))
    db.set_label(conn, part, "scratch", (-10, 0, 3), (0, 0, 1))
    db.set_label(conn, part, "logo", (10, 0, 3), (0, 0, 1))
    run, rows = db.latest_ok_run(conn, part), db.labels_of(conn, part)
    # Beside each, beside neither, in the hole, and on the rim of the hole with no label.
    spots = [[-10, 1, 3], [10, 1, 3], [12, 8, 3], [-3, 0, 1], [20, 3.2, 3]]
    assert [labels.name_at(rows, run, spot)[0] for spot in spots] == ["scratch", "logo", None, "cable exit", None]
    db.set_label(conn, part, "top", (-25, 5, 3), (0, 0, 1), role=dict(features.hit(labels.catalogue(run), (-25, 5, 3))))
    assert labels.name_at(db.labels_of(conn, part), run, [12, 8, 3]) == ("top", False)


def test_a_click_through_a_labelled_hole_is_about_the_hole(conn):
    from nurb import labels

    part = track(conn, (0, 20))
    run, rows = db.latest_ok_run(conn, part), db.labels_of(conn, part)
    seen = lambda eye, spot: labels.name_at(rows, run, spot, eye)
    # A wall 50 mm behind the plate, seen straight and at a slant through the labelled hole.
    assert seen([0, 0, 90], [0, 0, -50]) == ("cable exit", True)
    assert seen([20, 0, 90], [-12, 0, -50]) == ("cable exit", True)
    # Through the hole with no label, past the plate's edge, and on the plate in front.
    assert seen([20, 0, 90], [20, 0, -50]) == (None, False)
    assert seen([90, 0, 90], [90, 0, -50]) == (None, False)
    assert seen([0, 0, 90], [-30, 0, 3]) == (None, False)


HOLES = {
    "chamfered": "chamfer((plate - Cylinder(4, 20)).edges().filter_by(GeomType.CIRCLE), 0.5)",
    "filleted": "fillet((plate - Cylinder(4, 20)).edges().filter_by(GeomType.CIRCLE), 1)",
    "counterbored": "plate - Cylinder(2, 20) - Pos(0, 0, 2) * Cylinder(4, 4)",
    "countersunk": "plate - Cylinder(2, 20) - Pos(0, 0, 2) * Cone(2, 5, 4)",
    "square": "plate - Box(8, 8, 20)",
    "slanted": "plate - Rot(0, 20, 0) * Cylinder(4, 40)",
    "across a chamfer": "chamfer((plate - Pos(26, 0, 0) * Box(40, 60, 20)).edges().filter_by(Axis.Y).group_by(Axis.Z)[-1], 3) - Cylinder(4, 20)",
    "across a rib": "plate + Pos(0, 0, 4) * Box(3, 40, 4) - Cylinder(4, 30)",
    "chamfered below a rib": "chamfer((plate + Pos(0, 0, 4) * Box(3, 40, 4) - Cylinder(4, 30)).edges().filter_by(GeomType.CIRCLE).group_by(Axis.Z)[0], 0.5)",
    "in a round wall": "Pos(0, 0, -17) * Rot(90, 0, 0) * (Cylinder(20, 40) - Cylinder(17, 50)) - Cylinder(4, 20)",
}


@pytest.mark.parametrize("cut", HOLES.values(), ids=HOLES)
def test_any_labelled_hole_is_named_from_the_outside(conn, cut):
    from nurb import labels

    code = f"""
from nurb import *
@part
def bore():
    plate = Box(40, 40, 6)
    return {cut}
"""
    project = db.create_project(conn, "bores")
    payload(call(conn, "write_part_source", {"project_id": project, "part_name": "bore", "source": code}))
    part = db.parts_of(conn, project)[0]["id"]
    run = db.latest_ok_run(conn, part)
    # On the wall of the hole, where a person's click lands.
    at, normal = labels.snap(run, [2, 0, 1])
    db.set_label(conn, part, "cable exit", at, normal)
    rows = db.labels_of(conn, part)
    assert json.dumps(labels.name_at(rows, run, [0, 0, -90], [1, 0, 90])) == '["cable exit", true]'
    assert labels.name_at(rows, run, labels.snap(run, [-2, 0, 1])[0], [1, 0, 90]) == ("cable exit", False)
    assert labels.name_at(rows, run, [15, 0, -90], [15, 0, 90]) == (None, False)


def test_a_spot_deep_in_a_hole_goes_to_its_label(conn):
    from nurb import labels

    project = db.create_project(conn, "cups")
    code = "from nurb import *\n@part\ndef cup():\n    return Box(40, 40, 60) - Pos(0, 0, 10) * Cylinder(8, 60)\n"
    payload(call(conn, "write_part_source", {"project_id": project, "part_name": "cup", "source": code}))
    part = db.parts_of(conn, project)[0]["id"]
    db.set_label(conn, part, "pencil hole", (8, 0, 28), (-1, 0, 0))
    run, rows = db.latest_ok_run(conn, part), db.labels_of(conn, part)
    # The answer goes out as JSON, which takes no numpy values.
    assert json.dumps(labels.name_at(rows, run, [0, 0, -20], [10, 0, 200])) == '["pencil hole", true]'
    assert labels.name_at(rows, run, [-8, 0, 28], [60, 0, 100]) == ("pencil hole", False)


# A part, its labels, and clicks in its holes: where from, what they meet, and the name.
IN_LINE = {
    "a port into a named bay": (
        "Box(40, 30, 20) - Pos(0, 0, 2) * Box(36, 26, 20) - Pos(0, -14, 2) * Box(9, 10, 5)",
        {"port": (4.5, -14, 2), "bay": (-10, 5, -8)},
        [((0, -90, 40), (0, 3, -8), "port"), ((0, 0, 90), (5, 5, -8), "bay"), ((0, 40, 30), (0, -15, 1), "port")],
    ),
    "two ports level with the floor": (
        "Box(80, 60, 30) - Pos(0, 0, 3) * Box(74, 54, 30) - Pos(10, -28, -9) * Box(14, 10, 6) - Pos(28, -28, -9) * Box(14, 10, 6)",
        {"usb": (3, -28.5, -9), "power": (21, -28.5, -9)},
        [((x, -200, 60), (x + 1, -20, -12), name) for x, name in ((4, "usb"), (14.5, "usb"), (22, "power"), (33, "power"))]
        # The far wall, the floor and a side wall.
        + [((0, -60, 200), spot, None) for spot in ((-20, 27, 5), (-30, 20, -12), (-37, 10, 0), (10, 0, -12))],
    ),
    "a wide hole in a small box": (
        "Box(40, 30, 30) - Pos(0, 0, 2) * Box(36, 26, 30) - Pos(0, -14, 2) * Rot(90, 0, 0) * Cylinder(8, 10)",
        {"cable": (8, -14, 2)},
        [((0, -200, 20), (0, 13, 1), "cable"), ((0, -60, 200), (5, 13, 5), None), ((0, -60, 200), (-18, 0, 5), None)],
    ),
    "a long slanted hole": (
        "Box(60, 60, 30) - Rot(0, 50, 0) * Cylinder(3, 200)",
        {"slant": (0, 3, 0)},
        [((179, 0, 150), (3, 2.9, 3), "slant"), ((-179, 0, -150), (-3, 2.9, -3), "slant")],
    ),
    "two holes in line": (
        "Box(40, 30, 30) - Pos(0, 0, 5) * Box(50, 20, 30) - Pos(0, 0, 5) * Rot(90, 0, 0) * Cylinder(4, 60)",
        {"front": (4, -12.5, 5), "back": (4, 12.5, 5)},
        [((2, -200, 5), (-4, 12, 5), "front"), ((0, -200, 5), (3.6, 12, 5), "front"), ((2, 200, 5), (-4, -12, 5), "back")],
    ),
    "a bearing seat and its shaft": (
        "Box(60, 60, 12) - Pos(0, 0, 4) * Cylinder(11, 8) - Cylinder(5, 20)",
        {"seat": (11, 0, 3), "shaft": (5, 0, -3)},
        [((0, 0, 90), (8.5, 0, 0), "seat"), ((20, 0, 90), (-5, 0, -2), "shaft")],
    ),
    "two holes that cross": (
        "Box(40, 40, 40) - Cylinder(4, 60) - Rot(0, 90, 0) * Cylinder(4, 60)",
        {"down": (0, 4, 15), "across": (15, 4, 0)},
        [((25, 0, 150), (-3.5, 0, -18), "down"), ((150, 0, 25), (-18, 0, -3.5), "across")],
    ),
}


@pytest.mark.parametrize("shape, named, clicks", IN_LINE.values(), ids=IN_LINE)
def test_a_click_is_about_the_hole_it_goes_in_at(conn, shape, named, clicks):
    from nurb import labels

    project = db.create_project(conn, "lines")
    code = f"from nurb import *\n@part\ndef lined():\n    return {shape}\n"
    payload(call(conn, "write_part_source", {"project_id": project, "part_name": "lined", "source": code}))
    part = db.parts_of(conn, project)[0]["id"]
    run = db.latest_ok_run(conn, part)
    for name, spot in named.items():
        db.set_label(conn, part, name, *labels.snap(run, spot))
    rows = db.labels_of(conn, part)
    assert [labels.name_at(rows, run, spot, eye)[0] for eye, spot, _ in clicks] == [name for *_, name in clicks]


def test_a_click_through_a_hole_half_hidden_by_the_front_of_the_part(conn):
    """The front rim is the edge nearest on screen, and the click is about the hole in the back."""
    from nurb import labels

    project = db.create_project(conn, "hidden")
    code = "from nurb import *\n@part\ndef deep():\n    return Box(80, 40, 60) - Pos(0, 0, 3) * Box(74, 34, 60) - Pos(0, 20, 8) * Rot(90, 0, 0) * Cylinder(6, 9)\n"
    payload(call(conn, "write_part_source", {"project_id": project, "part_name": "deep", "source": code}))
    part = db.parts_of(conn, project)[0]["id"]
    run = db.latest_ok_run(conn, part)
    eye, rim = [0, -150, 110], [0, -17.4, 30]
    past = [0, 1550, -910]
    # Nobody named the hole yet, so a name beside the rim is not about it.
    db.set_label(conn, part, "Front lip", *labels.snap(run, (0, -18, 30)))
    assert labels.name_at(db.labels_of(conn, part), run, rim, eye, past) == (None, False)
    assert labels.name_at(db.labels_of(conn, part), run, rim, eye) == ("Front lip", False)
    db.set_label(conn, part, "Cable hole", *labels.snap(run, (6, 18.5, 8)))
    assert labels.name_at(db.labels_of(conn, part), run, rim, eye, past) == ("Cable hole", True)


def test_the_hole_in_the_floor_of_a_small_box_is_not_the_box(conn):
    from nurb import labels

    project = db.create_project(conn, "boxes")
    code = "from nurb import *\n@part\ndef case():\n    return Box(40, 30, 20) - Pos(0, 0, 2) * Box(36, 26, 20) - Pos(8, 4, 0) * Cylinder(2.25, 40)\n"
    payload(call(conn, "write_part_source", {"project_id": project, "part_name": "case", "source": code}))
    part = db.parts_of(conn, project)[0]["id"]
    run = db.latest_ok_run(conn, part)
    # Named from above on its rim, and then on its wall.
    for spot in ([10.25, 4, -8], [10.25, 4, -9]):
        db.set_label(conn, part, "screw hole", *labels.snap(run, spot))
        rows = db.labels_of(conn, part)
        assert labels.name_at(rows, run, [10.25, 4, -8], [8, 4, 90]) == ("screw hole", False)
        assert labels.name_at(rows, run, [5.4, 4, -8], [8, 4, 90]) == ("screw hole", False)
        assert labels.name_at(rows, run, [18, -4.5, 4.9], [-17, 25.25, -43.75]) == ("screw hole", True)
        # The floor, an inner wall, the top rim and the outside.
        for other in ([-8, 4, -8], [18, 0, 0], [-19, 14, 10], [1.6, -15, 1.8]):
            assert labels.name_at(rows, run, other, [0, 0, 90]) == (None, False)


def test_a_blind_hole_is_named_and_a_tray_is_not():
    from nurb import Box, Cylinder, Pos, builder, openings

    def found(shape):
        points, faces, _ = builder._triangulate(shape, 0.1)
        return openings.find([[tuple(points[i]) for i in face] for face in faces])

    [hole] = found(Box(40, 40, 6) - Pos(0, 0, 2) * Cylinder(4, 6))
    assert hole.near([0, 0, -1], 2) == pytest.approx(0, abs=1e-6)
    # A bearing seat and its shaft hole share a name. A pen hole is a hole.
    seat, shaft = found(Box(60, 60, 12) - Pos(0, 0, 4) * Cylinder(11, 8) - Cylinder(5, 20))
    assert seat.kin == [shaft] and shaft.kin == [seat]
    assert len(found(Box(60, 60, 60) - Pos(0, 0, 10) * Cylinder(13, 60))) == 1
    # A small cup with a drain is a pocket and a hole.
    cup, drain = found(Box(30, 30, 30) - Pos(0, 0, 3) * Box(24, 24, 30) - Cylinder(3, 60))
    assert not cup.kin and not drain.kin
    tray = Box(80, 60, 40) - Pos(0, 0, 3) * Box(74, 54, 40)
    assert found(tray) == []
    # The drain in its floor is a hole, and the tray around it still is not.
    [drain] = found(tray - Cylinder(5, 60))
    assert drain.near([0, 0, -20], 5.1) == pytest.approx(5, abs=0.1) and drain.near([6, 0, -20], 2) == pytest.approx(1, abs=0.1)
    assert drain.near([37, 0, 0], 2) == float("inf")
    assert found(Box(40, 40, 6) + Pos(0, 0, 6) * Cylinder(4, 8)) == []


def test_track_flat_and_slot():
    from nurb import Box, Cylinder, Pos, features

    def model(x, height):
        slot = Box(10, 6, 20) + Pos(5, 0, 0) * Cylinder(3, 20) + Pos(-5, 0, 0) * Cylinder(3, 20)
        return features.catalogue(Box(60, 40, height) - Pos(x, 0, 0) * slot)

    old, new = model(0, 4), model(5, 6)
    for point, kind, expected in [([0, 3, 0], "slot", [5, 3, 0]), ([18, 0, 2], "face", [18, 0, 3])]:
        ref = features.pick(old, point)
        assert ref["kind"] == kind
        assert features.relocate(ref, features.resolve(new, ref), point).tolist() == expected


def test_deleted_hole_does_not_attach_to_a_later_replacement(conn):
    track(conn)
    plate(conn, [])
    _, built = plate(conn, [24])
    assert not built["labels"][0]["on_part"]


def test_track_translated_pattern_and_reject_cross_drill():
    from nurb import Box, Cylinder, Pos, Rot, features

    body = Box(80, 30, 8) - Pos(-10, 0, 0) * Cylinder(2, 20) - Pos(10, 0, 0) * Cylinder(4, 20)
    ref = features.pick(features.catalogue(body), [14, 0, 0])
    moved = features.catalogue(Pos(15, 0, 0) * body)
    assert features.resolve(moved, ref)["center"] == [25, 0, 0]
    assert features.measure(moved, "bore_diameter", [ref]) == 8
    crossed = features.catalogue(body - Rot(0, 90, 0) * Cylinder(2, 100))
    assert features.measure(crossed, "bore_diameter", [ref]) is None


def test_legacy_point_survives_upgrade(tmp_path, monkeypatch):
    from contextlib import closing

    path = tmp_path / "legacy.db"
    with monkeypatch.context() as patch:
        before = next(i for i, step in enumerate(db.MIGRATIONS) if callable(step) and "_add_label_roles" in step.__code__.co_names)
        patch.setattr(db, "MIGRATIONS", db.MIGRATIONS[:before])
        with closing(db.connect(path)) as old:
            part = db.create_part(old, db.create_project(old, "cube"), "cube", CUBE)
            old.execute("INSERT INTO labels (id,part_id,name,x,y,z,nx,ny,nz,created_at)"
                        " VALUES (?,?, 'lid',0,0,10,0,0,1,?)", (db.new_id(), part, db.now()))
    with closing(db.connect(path)) as upgraded:
        [row] = db.labels_of(upgraded, part)
        assert row["role"] is None and row["name"] == "lid" and row["z"] == 10


def test_scenery_cannot_replace_a_missing_surface():
    import trimesh

    from nurb import labels

    scene = trimesh.Scene()
    scene.add_geometry(trimesh.creation.box(extents=[20, 20, 10]), geom_name="part")
    scene.add_geometry(trimesh.creation.box(extents=[4, 4, 20]), geom_name="context")
    run = dict(id=db.new_id(), glb=scene.export(file_type="glb"))
    assert labels.snap(run, [0, 0, 10])[0] == [0, 0, 5]


def test_labels_stay_private_on_export(conn, tmp_path):
    from nurb import folder, share

    part = track(conn)
    [label] = db.labels_of(conn, part)
    project = conn.execute("SELECT project_id FROM parts WHERE id=?", (part,)).fetchone()[0]
    [row] = db.parts_of(conn, project)
    bundle = share.bundle(conn, row, db.latest_ok_run(conn, part), {})
    assert all(key not in json.dumps(bundle) for key in (label["id"], label["name"], "_features"))
    folder.checkout(conn, project, tmp_path / "copy")
    copied, _ = folder.import_folder(conn, tmp_path / "copy")
    assert not db.labels_of(conn, db.parts_of(conn, copied)[0]["id"])
