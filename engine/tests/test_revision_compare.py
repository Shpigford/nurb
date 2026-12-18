import base64
import io

import pytest
import trimesh

from nurb import db
from test_revisions import call, client, conn, history, payload, runs, write


def plate(x, diameter, height, width="48"):
    return f"""from nurb import *

@part
def plate(offset={x}.0, diameter={diameter}.0, height={height}.0):
    return Box({width}, 32, height) - Pos(offset, 0, 0) * Cylinder(diameter / 2, 24)
"""


@pytest.fixture
def pair(conn):
    project = db.create_project(conn, "bracket")
    for source in [plate(-8, 6, 4), plate(8, 6, 4), plate(8, 8, 7)]:
        write(conn, project, source, "plate")
    part, = db.parts_of(conn, project)
    c, b, a = db.list_revisions(conn, part["id"])
    return dict(project_id=project, part_name="plate"), f"/api/parts/{part['id']}/revisions/{a['id']}", b["id"], c["id"]


def test_moved_hole(conn, client, pair):
    args, url, b, c = pair
    count = runs(conn)
    result = client.get(f"{url}/compare/{b}").json()
    scene = trimesh.load(io.BytesIO(base64.b64decode(result.pop("glb"))), file_type="glb")
    assert scene.geometry["color-e87833-removed"].bounds[:, 0] == pytest.approx([5, 11])
    assert scene.geometry["color-168da3-added"].bounds[:, 0] == pytest.approx([-11, -5])
    assert result["removed"]["mm3"] == pytest.approx(113.1, rel=0.01)
    assert result["restorable"] == {}
    assert payload(call(conn, "list_revisions", dict(args, revision=1, compare_to=2)))["comparison"] == result
    assert count == runs(conn)


def test_missing(conn, history, client):
    project, part = history
    now, failed, earlier, first = db.list_revisions(conn, part)
    url = f"/api/parts/{part}/revisions"
    for a, b in ((failed, now), (first, failed)):
        response = client.get(f"{url}/{a['id']}/compare/{b['id']}")
        assert response.status_code == 409
        assert "No saved shape" in response.json()["error"]


@pytest.mark.parametrize("mcp", [False, True])
def test_diameter_only(conn, client, pair, mcp):
    args, url, b, c = pair
    result = client.get(f"{url}/compare/{c}").json()
    assert result["restorable"] == {"diameter": 6}
    request = dict(parameter="diameter", comparison_key=result["comparison_key"])
    if mcp:
        payload(call(conn, "restore_revision", dict(args, revision=1, **request)))
    else:
        request["expected_revision_id"] = c
        response = client.post(f"{url}/reapply", json=request)
        assert response.status_code == 200, response.text
    part, = db.parts_of(conn, args["project_id"])
    assert part["source"] == plate(8, 6, 7)
    assert call(conn, "restore_revision", dict(args, revision=1, parameter="diameter",
                                               comparison_key=result["comparison_key"])).is_error


def test_refuses_changed_inputs(conn, client, pair):
    args, url, b, c = pair
    key = client.get(f"{url}/compare/{c}").json()["comparison_key"]
    conn.execute("UPDATE projects SET printer_toml='changed' WHERE id=?", (args["project_id"],))
    request = dict(parameter="diameter", comparison_key=key, expected_revision_id=c)
    assert client.post(f"{url}/reapply", json=request).status_code == 409
    assert db.parts_of(conn, args["project_id"])[0]["current_revision_id"] == c


def test_coupled(conn):
    project = db.create_project(conn, "coupled")
    for d in [6, 8]:
        write(conn, project, plate(0, d, 4, "diameter * 5"), "plate")
    args = dict(project_id=project, part_name="plate", revision=1)
    assert payload(call(conn, "list_revisions", dict(args, compare_to=2)))["comparison"]["restorable"] == {}
    assert call(conn, "restore_revision", dict(args, parameter="diameter")).is_error
    payload(call(conn, "restore_revision", args))


def test_shared_cutter_is_not_an_independent_hole(conn):
    project = db.create_project(conn, "shared")
    for d in [6, 8]:
        write(conn, project, f"""from nurb import *
@part
def plate(diameter={d}.0):
    bit = Cylinder(diameter / 2, 12)
    return Box(48, 32, 4) - Pos(-8, 0, 0) * bit - Pos(8, 0, 7) * bit
""", "plate")
    args = dict(project_id=project, part_name="plate", revision=1, compare_to=2)
    result = payload(call(conn, "list_revisions", args))["comparison"]
    assert len(result["before"]["holes"]) == 1
    assert result["restorable"] == {}


def test_reject_when_old_size_breaks_through_edge(conn):
    project = db.create_project(conn, "narrow")
    for x, d in [(0, 14), (19, 6)]:
        write(conn, project, plate(x, d, 4), "plate")
    args = dict(project_id=project, part_name="plate", revision=1)
    key = payload(call(conn, "list_revisions", dict(args, compare_to=2)))["comparison"]["comparison_key"]
    refused = call(conn, "restore_revision", dict(args, parameter="diameter", comparison_key=key))
    assert refused.is_error and "no longer fits" in refused.content[0].text
    assert db.parts_of(conn, project)[0]["source"] == plate(19, 6, 4)


def test_empty_mesh_never_falls_back(conn, history, client):
    project, part = history
    write(conn, project, cube_empty_source())
    empty, current, *_ = db.list_revisions(conn, part)
    response = client.get(f"/api/parts/{part}/revisions/{empty['id']}/compare/{current['id']}")
    assert response.status_code == 409
    assert "shape" in response.json()["error"]


def cube_empty_source():
    return "from nurb import *\n@part\ndef cube():\n    return Box(10,10,10) - Box(20,20,20)\n"
