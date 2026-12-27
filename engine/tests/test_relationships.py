"""Relationships measure the proposed solid before the write becomes part of history."""

import pytest

from nurb import db, engine_run, spec
from test_plate import client, conn  # noqa: F401
from test_spec import SPEC, call, new_project, payload, requested

PLATE = """from nurb import *

@part
def bracket(width=80.0, shift=0.0, middle=0.0):
    center = width / 2
    plate = Pos(center, 8, 0) * Box(width, 24, 6)
    for x in (-30, middle, 30):
        plate -= Pos(center + shift + x, 8, 0) * Cylinder(3, 10)
    return plate
"""


def rule(metric, roles, target=0):
    item = requested(id=metric, metric=metric, roles=roles, target=target, tolerance=0.01)
    item["criterion"] = {
        "centered": "Keep the mounting holes centered.",
        "center_spacing": "Keep the mounting holes 60 mm apart.",
        "equal_spacing": "Keep the three holes evenly spaced.",
        "fixed_gap": f"Leave {target} mm to the edge.",
    }[metric]
    return item


def brief(width=80.0, **change):
    return dict(SPEC, summary="A mounting plate with three holes.",
                params=[dict(name=k, kind="float", default=v, description=k)
                        for k, v in (("width", width), ("shift", 0.), ("middle", 0.))],
                dimensions=[dict(name="width", value_mm=width, source="asked", how="User", provisional=False)],
                **change)


@pytest.fixture
def plate(conn):  # noqa: F811
    address = dict(project_id=new_project(conn), part_name="bracket")
    payload(call(conn, "write_part_source", dict(address, source=PLATE)))
    for name, x in (("left", 13), ("middle", 43), ("right", 73), ("edge", 80)):
        payload(call(conn, "set_label", dict(address, name=name, point=[x, 8, 0],
                                            role="face" if name == "edge" else "hole")))
    part, = db.parts_of(conn, address["project_id"])
    ids = {row["name"]: row["id"] for row in db.labels_of(conn, part["id"])}
    return address, part, [ids[k] for k in ("left", "middle", "right", "edge")]


def test_centered_resize(conn, plate, client):  # noqa: F811
    address, part, (left, mid, right, _) = plate
    pair = [left, right]
    checks = [rule("centered", pair), rule("center_spacing", pair, 60), rule("equal_spacing", [left, mid, right])]
    payload(call(conn, "pin_spec", dict(brief(acceptance=checks), **address)))
    url = f"/api/parts/{part['id']}"
    results = payload(call(conn, "run_build", address))["requirements"]
    assert [r["actual"] for r in results] == [0, 60, 0]
    assert client.post(url + "/variants", json=dict(name="Wide", values=dict(width=100))).status_code == 200
    response = client.post(url + "/apply", json=dict(values=dict(width=100)))
    assert response.status_code == 200, response.text
    results = response.json()["build"]["requirements"]
    assert [r["actual"] for r in results] == [0, 60, 0]
    assert results == payload(call(conn, "read_findings", address))["requirements"]
    assert [r["status"] for r in results] == ["pass"] * 3
    restored = payload(call(conn, "restore_revision", dict(address, revision=1)))
    assert [r["actual"] for r in restored["requirements"]] == [0, 60, 0]


@pytest.mark.parametrize("route", ["variants", "apply"])
def test_bad_positions_never_save(conn, plate, client, route):  # noqa: F811
    address, part, (left, mid, right, _) = plate
    checks = [rule("centered", [left, right]), rule("equal_spacing", [left, mid, right])]
    payload(call(conn, "pin_spec", dict(brief(acceptance=checks), **address)))
    for key, reason in [("middle", "evenly"), ("shift", "centered")]:
        response = client.post(f"/api/parts/{part['id']}/{route}", json=dict(name="Bad", values={key: 2}))
        assert response.status_code == 409 and reason in response.text, response.text
    assert db.parts_of(conn, address["project_id"])[0] == part


@pytest.mark.parametrize("source", ["measured", "asked"])
def test_impossible_gap(conn, plate, source):  # noqa: F811
    address, part, (left, _, right, edge) = plate
    plan = brief(acceptance=[rule("centered", [left, right]), rule("center_spacing", [left, right], 60),
                             rule("fixed_gap", [right, edge], 17)])
    plan["dimensions"][0].update(source=source, locked=source == "asked")
    payload(call(conn, "pin_spec", dict(plan, **address)))
    result = payload(call(conn, "run_build", address))
    assert result["requirements"][2]["actual"] == 7
    assert result["set_by_plan"] == ["width"]
    edit = dict(address, old_string="width=80.0", new_string="width=100.0")
    refused = call(conn, "edit_part_source", edit)
    assert refused.is_error and "80 mm" in refused.content[0].text, refused.content
    assert call(conn, "write_part_source", dict(address, source=PLATE.replace("80.0", "100.0"))).is_error
    assert call(conn, "save_variant", dict(address, name="Wide", values={"width": 100})).is_error
    assert db.parts_of(conn, address["project_id"])[0] == part
    payload(call(conn, "amend_spec", dict(address, acceptance=[rule("fixed_gap", [right, edge], 7)])))
    assert all(r["status"] == "pass" for r in payload(call(conn, "run_build", address))["requirements"])


def test_release_and_restore(conn, plate, client):  # noqa: F811
    address, part, (left, _, right, _) = plate
    project = address["project_id"]
    shifted = PLATE.replace("shift=0.0", "shift=3.0")
    payload(call(conn, "write_part_source", dict(address, source=shifted)))
    old = db.parts_of(conn, project)[0]["current_revision_id"]
    message = db.add_message(conn, project, "user", "Center them", {})
    payload(call(conn, "write_part_source", dict(address, source=PLATE)))
    check = rule("centered", [left, right])
    payload(call(conn, "pin_spec", dict(brief(acceptance=[check]), **address)))
    url = f"/api/parts/{part['id']}/revisions/{old}/restore"
    assert client.post(url, json={}).status_code == 409
    assert call(conn, "restore_revision", dict(address, revision=2)).is_error
    assert call(conn, "restore_to_message", dict(project_id=project, message=db.message_numbers(conn, project)[message])).is_error
    assert call(conn, "write_part_source", dict(address, source=shifted)).is_error
    assert len(db.list_revisions(conn, part["id"])) == 3
    payload(call(conn, "amend_spec", dict(address, remove_criteria=["centered"])))
    assert spec.current(conn, project)["acceptance"] == []
    payload(call(conn, "write_part_source", dict(address, source=shifted)))
    assert db.parts_of(conn, project)[0]["source"] == shifted
    assert db.get_revision(conn, part["id"], old)["source"] == shifted
    assert client.post(url, json={}).status_code == 200


def test_locked_extent_checks_first_write_and_actual_shape(conn):  # noqa: F811
    address = dict(project_id=new_project(conn), part_name="bracket")
    plan = brief(acceptance=[requested(metric="x", target=80, locked=True)])
    plan["dimensions"][0].update(locked=True)
    payload(call(conn, "pin_spec", dict(plan, **address)))
    wrong = PLATE.replace("Box(width,", "Box(width + 10,")
    assert call(conn, "write_part_source", dict(address, source=wrong)).is_error
    assert not db.parts_of(conn, address["project_id"])
    payload(call(conn, "write_part_source", dict(address, source=PLATE)))
    assert call(conn, "pin_spec", dict(brief(), **address)).is_error
    assert call(conn, "amend_spec", dict(address, remove_params=["width"])).is_error
    assert call(conn, "write_part_source", dict(address, source=wrong)).is_error


def test_helper_setting_and_rewind(conn, plate, client):  # noqa: F811
    address, part, (left, _, right, _) = plate
    project = address["project_id"]
    module = db.create_part(conn, project, "sizes", "PITCH = 58.0", kind="module")
    source = "from sizes import PITCH\n" + PLATE.replace("-30, middle, 30", "-PITCH/2, middle, PITCH/2")
    db.add_revision(conn, part["id"], source)
    message = db.add_message(conn, project, "user", "Widen the pattern", {})
    db.add_revision(conn, module, "PITCH = 60.0")
    checks = [rule("center_spacing", [left, right], 60)]
    payload(call(conn, "pin_spec", dict(brief(acceptance=checks), **address)))
    assert payload(call(conn, "run_build", address))["requirements"][0]["status"] == "pass"
    response = client.post(f"/api/projects/{project}/settings", json=dict(file="sizes", name="PITCH", value=58))
    assert response.status_code == 409 and "58 mm" in response.text, response.text
    result = call(conn, "edit_shared_source", dict(project_id=project, name="sizes", old_string="60", new_string="58"))
    assert result.is_error and "58 mm" in result.content[0].text
    response = client.post(f"/api/projects/{project}/messages/{message}/restore", json={})
    assert response.status_code == 409 and "58 mm" in response.text
    assert len(db.list_revisions(conn, module)) == 2


def test_lost_role_and_changed_brief_cannot_authorize_a_write(conn, plate, monkeypatch):  # noqa: F811
    address, part, (left, _, right, _) = plate
    project = address["project_id"]
    checks = [rule("fixed_gap", [left, right], 54)]
    plan = brief(acceptance=checks)
    payload(call(conn, "pin_spec", dict(plan, **address)))
    original = engine_run.trial_build

    def change(*args, **kwargs):
        result = original(*args, **kwargs)
        spec.pin(conn, project, plan)
        return result

    monkeypatch.setattr(engine_run, "trial_build", change)
    edit = dict(address, source=PLATE.replace("80.0", "100.0"))
    result = call(conn, "write_part_source", edit)
    assert result.is_error and "changed during" in result.content[0].text
    monkeypatch.setattr(engine_run, "trial_build", original)
    db.delete_label(conn, part["id"], "left")
    assert call(conn, "write_part_source", edit).is_error
    current = db.parts_of(conn, project)[0]
    assert current["current_revision_id"] == part["current_revision_id"]
    assert current["source"] == part["source"]


def test_rewind_checks_parts_helper_but_skips_unrelated_brief(conn, client):  # noqa: F811
    project = new_project(conn)
    helper = db.create_part(conn, project, "_sizes", "WIDTH = 90", kind=db.PARTS_MODULE_KIND)
    source = "from parts._sizes import WIDTH\n" + PLATE.replace("width=80.0", "width=WIDTH")
    db.create_part(conn, project, "bracket", source)
    message = db.add_message(conn, project, "user", "Change the width", {})
    db.add_revision(conn, helper, "WIDTH = 80")
    plan = brief(acceptance=[requested(target=80, locked=True)])
    spec.pin(conn, project, plan)
    url = f"/api/projects/{project}/messages/{message}/restore"
    refused = client.post(url, json={})
    assert refused.status_code == 409 and "90 mm" in refused.text, refused.text
    spec.pin(conn, project, dict(plan, acceptance=[requested(target=90, locked=True)]))
    db.create_part(conn, project, "later", PLATE.replace("bracket", "later"))
    spec.pin(conn, project, dict(plan, part_name="later", acceptance=[requested(target=40, locked=True)]))
    response = client.post(url, json={})
    assert response.status_code == 200 and response.json()["made_later"] == ["later"], response.text
    while engine_run.take_rebuild():
        pass
