"""The pinned spec: what it refuses, how an amendment merges, what the tools record."""

import copy
import json

import pytest

from nurb import db, mcp_server, spec

BASE = "http://127.0.0.1:7373"

SPEC = {
    "part_name": "bracket",
    "summary": "A shelf bracket that hangs on a slat wall.",
    "params": [
        {"name": "width", "kind": "float", "default": 80.0, "description": "How wide it is."},
        {"name": "ribs", "kind": "int", "default": 3, "description": "How many ribs."},
    ],
    "dimensions": [
        {"name": "slat_width", "value_mm": 25.16, "how": "calipers", "source": "measured", "provisional": False},
        {"name": "wall", "value_mm": 2.0, "how": "four perimeters", "source": "doctrine", "provisional": False},
    ],
    "acceptance": [
        {"criterion": "No wall under the nozzle.", "check": "min_wall"},
        {"criterion": "It stands on the bed.", "check": "stability"},
    ],
    "conventions": {
        "expose_params": True,
        "parameter_style": "plain words the user said",
        "notes": ["The back face mates the wall."],
    },
}


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db")
    yield conn
    conn.close()


def call(conn, name, args):
    return mcp_server.dispatch(conn, name, args, BASE)


def payload(result):
    assert result.is_error is False, result.content[0].text
    return json.loads(result.content[0].text)


def message(result):
    return result.content[0].text


def new_project(conn):
    return payload(call(conn, "create_project", {}))["id"]


def test_a_missing_field_names_the_field():
    broken = copy.deepcopy(SPEC)
    del broken["dimensions"]
    assert any("dimensions" in problem for problem in spec.errors(broken))


def test_a_keyword_part_name_is_refused():
    broken = copy.deepcopy(SPEC)
    broken["part_name"] = "class"
    assert "part_name is a reserved Python keyword" in spec.errors(broken)


def test_a_keyword_parameter_name_is_refused():
    broken = copy.deepcopy(SPEC)
    broken["params"][1]["name"] = "lambda"
    assert "parameter 2 name is a reserved Python keyword" in spec.errors(broken)


def test_the_runtime_only_draft_parameter_is_refused():
    broken = copy.deepcopy(SPEC)
    broken["params"][1]["name"] = "draft"
    assert "parameter 2 name is reserved by the nurb runtime" in spec.errors(broken)


def test_a_duplicated_parameter_name_is_refused():
    broken = copy.deepcopy(SPEC)
    broken["params"][1]["name"] = "width"
    assert 'parameter name "width" is duplicated' in spec.errors(broken)


@pytest.mark.parametrize(
    "kind,default",
    [("float", True), ("float", "1"), ("int", 1.5), ("bool", "yes"), ("str", 3)],
)
def test_a_default_that_does_not_match_its_kind_is_refused(kind, default):
    broken = copy.deepcopy(SPEC)
    broken["params"][0]["kind"] = kind
    broken["params"][0]["default"] = default
    assert f'parameter "width" default does not match kind "{kind}"' in spec.errors(broken)


def test_a_good_spec_has_no_errors():
    assert spec.errors(SPEC) == []


def test_merge_replaces_in_place_and_appends():
    merged = spec.merge(
        SPEC,
        {
            "params": [
                {"name": "ribs", "kind": "int", "default": 5, "description": "How many ribs."},
                {"name": "depth", "kind": "float", "default": 40.0, "description": "How deep."},
            ]
        },
    )
    assert [p["name"] for p in merged["params"]] == ["width", "ribs", "depth"]
    assert merged["params"][1]["default"] == 5
    assert merged["dimensions"] == SPEC["dimensions"]
    assert merged["conventions"] == SPEC["conventions"]


def test_merge_keys_acceptance_by_check():
    merged = spec.merge(
        SPEC, {"acceptance": [{"criterion": "Nothing thinner than the nozzle.", "check": "min_wall"}]}
    )
    assert [a["check"] for a in merged["acceptance"]] == ["min_wall", "stability"]
    assert merged["acceptance"][0]["criterion"] == "Nothing thinner than the nozzle."


def test_merge_removes_params_after_replacing_them():
    merged = spec.merge(
        SPEC,
        {
            "params": [{"name": "depth", "kind": "float", "default": 40.0, "description": "How deep."}],
            "remove_params": ["ribs", "depth"],
        },
    )
    assert [p["name"] for p in merged["params"]] == ["width"]


def test_merge_appends_notes():
    merged = spec.merge(SPEC, {"notes": ["Chamfer the bed edges."]})
    assert merged["conventions"]["notes"] == [
        "The back face mates the wall.",
        "Chamfer the bed edges.",
    ]
    assert SPEC["conventions"]["notes"] == ["The back face mates the wall."]


def test_a_pin_missing_a_field_is_refused_and_writes_nothing(conn):
    project_id = new_project(conn)
    args = {"project_id": project_id, **copy.deepcopy(SPEC)}
    del args["acceptance"]
    result = call(conn, "pin_spec", args)
    assert result.is_error is True
    assert "acceptance" in message(result)
    assert conn.execute("SELECT COUNT(*) FROM pinned_specs").fetchone()[0] == 0


def test_a_pin_with_a_keyword_param_is_refused(conn):
    project_id = new_project(conn)
    args = {"project_id": project_id, **copy.deepcopy(SPEC)}
    args["params"][0]["name"] = "width"
    args["params"][1] = {"name": "ribs", "kind": "int", "default": 1.5, "description": "How many."}
    result = call(conn, "pin_spec", args)
    assert message(result).startswith("Spec rejected: ")
    assert conn.execute("SELECT COUNT(*) FROM pinned_specs").fetchone()[0] == 0


def test_an_amend_changes_one_field_and_leaves_the_rest(conn):
    project_id = new_project(conn)
    pinned = payload(call(conn, "pin_spec", {"project_id": project_id, **copy.deepcopy(SPEC)}))
    amended = payload(
        call(
            conn,
            "amend_spec",
            {
                "project_id": project_id,
                "part_name": "bracket",
                "dimensions": [
                    {
                        "name": "slat_width",
                        "value_mm": 25.4,
                        "how": "calipers",
                        "source": "measured",
                        "provisional": False,
                    }
                ],
            },
        )
    )
    assert amended["note"] == "Spec updated."
    assert amended["spec"]["dimensions"][0]["value_mm"] == 25.4
    before = copy.deepcopy(pinned["spec"])
    after = copy.deepcopy(amended["spec"])
    before["dimensions"][0]["value_mm"] = after["dimensions"][0]["value_mm"]
    assert json.dumps(after, sort_keys=True) == json.dumps(before, sort_keys=True)


def test_an_amend_without_a_pinned_spec_is_refused(conn):
    project_id = new_project(conn)
    result = call(conn, "amend_spec", {"project_id": project_id, "part_name": "bracket"})
    assert (
        message(result)
        == 'No pinned spec for "bracket" to amend. pin_spec is for a new part.'
    )


def test_get_project_returns_the_newest_spec_and_the_one_for_a_part(conn):
    project_id = new_project(conn)
    call(conn, "pin_spec", {"project_id": project_id, **copy.deepcopy(SPEC)})
    other = copy.deepcopy(SPEC)
    other["part_name"] = "hook"
    call(conn, "pin_spec", {"project_id": project_id, **other})
    assert payload(call(conn, "get_project", {"project_id": project_id}))["spec"]["part_name"] == "hook"
    call(conn, "write_part_source", {"project_id": project_id, "part_name": "bracket", "source": SOURCE})
    seen = payload(call(conn, "get_project", {"project_id": project_id, "part_name": "bracket"}))
    assert seen["spec"]["part_name"] == "bracket"


def test_a_pin_records_the_spec_in_the_transcript(conn):
    project_id = new_project(conn)
    call(conn, "pin_spec", {"project_id": project_id, "note": "Settled the slat.", **copy.deepcopy(SPEC)})
    row = conn.execute(
        "SELECT content, payload FROM messages WHERE project_id = ? ORDER BY sequence_number DESC LIMIT 1",
        (project_id,),
    ).fetchone()
    recorded = json.loads(row["payload"])
    assert recorded["type"] == "spec_pinned"
    assert recorded["spec"]["part_name"] == "bracket"
    assert recorded["tool"] == "pin_spec"
    assert "note" not in recorded["input"]
    assert row["content"] == "Settled the slat."


SOURCE = """from nurb import *


@part
def bracket(width=80.0):
    return Box(width, width, width)
"""


def test_a_whole_number_for_a_float_parameter_is_read_as_a_float():
    sent = copy.deepcopy(SPEC)
    sent["params"][0].update(kind="float", default=14, min=8, max=25)
    settled = spec.settle_numbers(sent)
    assert spec.errors(settled) == []
    assert [type(settled["params"][0][f]) for f in ("default", "min", "max")] == [float, float, float]


def requested(**changes):
    predicate = dict(id="width", metric="x", target=50, tolerance=0.1, unit="mm", source="asked")
    return dict(criterion="The bracket is 50 mm wide.", check="width", predicate={**predicate, **changes})


@pytest.mark.parametrize("bad", [
    dict(unit="mm3"), dict(tolerance=-1), dict(id=" "), dict(source="guess"),
    dict(metric="findings", unit="count", tolerance=0, rule="imaginary"),
    dict(metric="solids", unit="count", target=1.5, tolerance=0),
    dict(metric="center_spacing", roles=["same", "same"]),
    dict(metric="bore_diameter"),
    dict(metric="hole_count", roles=["one", "two"], unit="count", tolerance=0),
])
def test_bad_predicates_refused_on_pin_and_amend(conn, bad):
    project = new_project(conn)
    args = dict(SPEC, project_id=project)
    assert call(conn, "pin_spec", dict(args, acceptance=[requested(**bad)])).is_error
    payload(call(conn, "pin_spec", args))
    assert call(conn, "amend_spec", dict(project_id=project, part_name="bracket",
                                         acceptance=[requested(**bad)])).is_error
    assert spec.current(conn, project) == SPEC


SOURCE = """from nurb import *
@part
def bracket(width=48.0):
    return Box(width, 20, 10)
"""


def test_request_against_real_build(conn):
    from nurb import engine_run, serve

    project = new_project(conn)
    address = dict(project_id=project, part_name="bracket")
    items = [
        requested(),
        requested(id="mass", metric="volume", unit="mm3", target=9600),
        requested(id="pieces", metric="solids", unit="count", target=1, tolerance=0),
        requested(id="walls", metric="findings", rule="min_wall", unit="count", target=0, tolerance=0),
        dict(criterion="Looks good", check="x == 48"),
    ]
    payload(call(conn, "pin_spec", dict(SPEC, **address, acceptance=items)))
    part = db.create_part(conn, project, "bracket", SOURCE)

    def view():
        return serve._project(conn, project)["parts"][0]["build"]

    def read():
        return payload(call(conn, "read_findings", address))["requirements"]

    built = payload(call(conn, "run_build", address))
    assert built["passed"], built
    assert built["requirements"] == read() == view()["requirements"]
    miss, *others = read()
    assert miss["actual"] == 48 and miss["difference"] == 2
    assert [r["status"] for r in others] == ["pass", "pass", "pass", "unevaluated"]
    assert view()["passed"] and "Off by 2 mm" in view()["findings"][-2]["message"]
    assert "_request" not in view()["stats"]
    payload(call(conn, "amend_spec", dict(address, acceptance=[requested(target=48)])))
    assert read()[0]["status"] == view()["requirements"][0]["status"] == "unevaluated"
    engine_run.run_build(conn, part)
    assert read()[0]["status"] == "pass"
    db.create_part(conn, project, "shared", "size = 10", kind="module")
    assert read()[0]["status"] == "unevaluated"
    engine_run.run_build(conn, part, {"width": 48.101})
    assert read()[0]["status"] == "fail"
    engine_run.run_build(conn, part)
    assert read()[0]["status"] == "pass"
    db.add_revision(conn, part, "broken(")
    assert view()["requirements"][0]["status"] == "unevaluated"
    engine_run.run_build(conn, part)
    assert view()["glb_url"] and view()["stale"] and view()["status"] == "error"
    assert all(item["status"] == "unevaluated" for item in read() + view()["requirements"])


def test_requirement_inputs_and_identity(conn):
    from nurb import requirements

    project = new_project(conn)
    spec.pin(conn, project, dict(SPEC, acceptance=[requested()]))
    sibling = db.create_part(conn, project, "parent", "first")
    part = db.create_part(conn, project, "bracket", 'cut_from("parent")')

    def snapshot():
        return requirements.snapshot(conn, mcp_server._part(conn, project, "bracket"), {})

    original = snapshot()
    db.add_revision(conn, sibling, "second")
    changed = snapshot()
    assert original != changed
    db.edit_card(conn, part, lambda _: "changed settings")
    card = snapshot()
    assert changed != card
    db.set_printer(conn, project, "bed = [12, 12, 12]")
    assert card != snapshot()
    db.rename_part(conn, part, "support")
    assert spec.current(conn, project, "support")["acceptance"] == [requested()]
    assert spec.current(conn, project, "bracket") is None
    other = new_project(conn)
    db.move_part(conn, part, other)
    assert spec.current(conn, other, "support")["acceptance"] == [requested()]


def test_mesh_cavity_and_unsupported_rules():
    from nurb import Box, Mesh, requirements

    values = requirements.measure(Mesh(Box(20, 20, 20)) - Mesh(Box(10, 10, 10)))
    assert values["solids"] == 1
    items = [requested(metric="findings", rule=rule, unit="count", tolerance=0, target=0)
             for rule in ("min_wall", "stability")]
    assert [r["status"] for r in requirements.evaluate({"items": items}, values, [])] == ["pass", "unevaluated"]


def test_replace_and_retire_by_id(conn):
    project = new_project(conn)
    address = dict(project_id=project, part_name="bracket")
    payload(call(conn, "pin_spec", dict(SPEC, **address, acceptance=[requested(), requested(id="second")])))
    change = dict(requested(target=51), check="different")
    result = payload(call(conn, "amend_spec", dict(address, acceptance=[change], remove_criteria=["second"])))
    assert result["spec"]["acceptance"] == [change]


def test_tracked_hole_checks(conn):
    from nurb import requirements, serve

    address = dict(project_id=new_project(conn), part_name="bracket")
    source = """from nurb import *
@part
def bracket():
    return Box(80, 30, 6) - Pos(-24, 0, 0) * Cylinder(3, 10) - Pos(24, 0, 0) * Cylinder(3, 10)
"""
    payload(call(conn, "write_part_source", dict(address, source=source)))
    for x, name in [(-21, "left"), (27, "right")]:
        payload(call(conn, "set_label", dict(address, point=[x, 0, 0], name=name, role="hole")))
    [part] = payload(call(conn, "get_project", dict(project_id=address["project_id"])))["parts"]
    ids = [label["role_id"] for label in part["labels"]]
    items = [
        requested(id="pitch", metric="center_spacing", roles=ids),
        requested(id="bore", metric="bore_diameter", roles=ids[:1], target=6),
        requested(id="pattern", metric="hole_count", roles=ids[:1], unit="count", tolerance=0, target=2),
    ]
    payload(call(conn, "pin_spec", dict(SPEC, **address, acceptance=items)))
    pitch, bore, count = payload(call(conn, "run_build", address))["requirements"]
    assert (pitch["actual"], pitch["difference"], pitch["status"]) == (48, 2, "fail")
    assert bore["actual"] == 6 and bore["status"] == count["status"] == "pass"
    items[-1]["predicate"]["target"] = 4
    payload(call(conn, "amend_spec", dict(address, acceptance=items[-1:])))
    payload(call(conn, "run_build", address))
    view = serve._project(conn, address["project_id"])["parts"][0]["build"]
    count = next(r for r in view["requirements"] if r["id"] == "pattern")
    assert (count["actual"], count["target"], count["status"]) == (2, 4, "fail")

    row = mcp_server._part(conn, address["project_id"], "bracket")
    digest = requirements.input_digest(conn, row)
    payload(call(conn, "set_label", dict(address, point=[0, 0, 3], name="top", role="face")))
    assert requirements.input_digest(conn, row) == digest
    assert payload(call(conn, "read_findings", address))["requirements"][0]["status"] == "fail"
    payload(call(conn, "delete_label", dict(address, name="left")))
    assert payload(call(conn, "read_findings", address))["requirements"][0]["status"] == "unevaluated"
    assert payload(call(conn, "run_build", address))["requirements"][0]["status"] == "unevaluated"
