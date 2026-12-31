"""The trial worker builds real solids but cannot publish them."""

import json

import pytest

from nurb import db, engine_run, spec, trials
from test_plate import call, client, conn  # noqa: F401
from test_spec import SPEC, requested

SOURCE = """from nurb import *

@part
def bracket(width=20.0, count=2, draft=False):
    if not draft and width < 20 and count > 2:
        reject("The holes leave no wall.")
    if width in (21.37, 21.38001):
        reject("The slot disappears.")
    return Box(width, 10, 4)
"""


@pytest.fixture
def part(conn):  # noqa: F811
    project = db.create_project(conn, "Spacers")
    part_id = db.create_part(conn, project, "bracket", SOURCE)
    engine_run.run_build(conn, part_id)
    return db.parts_of(conn, project)[0]


def explore(conn, part, **values):
    failed, data = call(conn, "run_build", dict(project_id=part["project_id"], part_name="bracket", trial_values=values))
    assert not failed, data
    return data


def test_coupled_trial_leaves_no_trace(conn, part):  # noqa: F811
    changes = conn.total_changes
    samples = explore(conn, part)["samples"]
    assert len(samples) == 10 and samples[-1]["values"] == {}
    assert all("rule" not in s for s in samples if len(s["values"]) < 2)
    assert [s["values"] for s in samples if "rule" in s] == [{"width": 18, "count": 3}]
    assert conn.total_changes == changes


@pytest.mark.parametrize("route", ["checked/apply", "checked/variants", "apply", "variants"])
def test_save_checks_before_writing(conn, part, client, route):  # noqa: F811
    url = f"/api/parts/{part['id']}/{route}"
    response = client.post(url, json={"name": "Small", "values": {"width": 18, "count": 3}})
    assert response.status_code == 409 and "Try count 2" in response.text
    unchanged = db.parts_of(conn, part["project_id"])[0]
    assert unchanged["current_revision_id"] == part["current_revision_id"]
    assert unchanged["card_md"] == part["card_md"]
    saved = client.post(url, json={"name": "Small", "values": {"width": 18, "count": 2}})
    assert saved.status_code == 200, saved.text


def test_frozen_count(conn, part, client):  # noqa: F811
    target = requested(id="pieces", metric="solids", unit="count", target=2, tolerance=0)
    target["criterion"] = "Two pieces"
    args = dict(SPEC, project_id=part["project_id"], acceptance=[target])
    failed, result = call(conn, "pin_spec", args)
    assert not failed, result
    report = explore(conn, part, count=2)
    point = report["samples"][0]
    assert not report["passed"] and point["rule"] == "pieces"
    assert point["requirements"][0]["actual"] == 1
    values = dict(name="Two", values={"count": 2})
    response = client.post(f"/api/parts/{part['id']}/variants", json=values)
    assert response.status_code == 409 and "Two pieces" in response.text
    failed, error = call(conn, "save_variant", dict(values, project_id=part["project_id"], part_name="bracket"))
    assert failed and "Two pieces" in error
    assert not db.parts_of(conn, part["project_id"])[0]["card_md"]


@pytest.mark.parametrize("route", ["checked/apply", "checked/variants"])
def test_asked_size_moves_with_the_slider(conn, part, client, route):  # noqa: F811
    # Issue #787: "a 20 mm cube" pins a 20 mm check, and the slider stays free, so
    # saving 22 is the person's new request. Only a locked or measured size refuses it.
    target = requested(target=20)
    args = dict(SPEC, project_id=part["project_id"], acceptance=[target])
    assert not call(conn, "pin_spec", args)[0]
    url = f"/api/parts/{part['id']}/{route}"
    saved = client.post(url, json={"name": "Wide", "values": {"width": 22}})
    assert saved.status_code == 200, saved.text
    failed, _ = call(conn, "amend_spec", dict(project_id=part["project_id"], part_name="bracket",
                                              acceptance=[requested(target=20, locked=True)]))
    assert not failed
    refused = client.post(url, json={"name": "Wider", "values": {"width": 24}})
    assert refused.status_code == 409 and "50 mm wide" in refused.text, refused.text


def test_saved_default_becomes_the_request(conn, part, client):  # noqa: F811
    # Saving 22 from the panel is the person's new request, so the plan and its
    # check follow and the build passes. A variant leaves the defaults' plan alone.
    target = requested(target=20)
    target["criterion"] = "Width is 20 mm."
    dims = [dict(name="width", value_mm=20, how="user stated", source="asked", provisional=False)]
    args = dict(SPEC, project_id=part["project_id"], acceptance=[target], dimensions=dims)
    assert not call(conn, "pin_spec", args)[0]
    variant = client.post(f"/api/parts/{part['id']}/variants", json={"name": "Wide", "values": {"width": 30}})
    assert variant.status_code == 200, variant.text
    assert spec.current(conn, part["project_id"])["acceptance"][0]["predicate"]["target"] == 20
    saved = client.post(f"/api/parts/{part['id']}/apply", json={"values": {"width": 22}})
    assert saved.status_code == 200, saved.text
    assert [r["status"] for r in saved.json()["build"]["requirements"]] == ["pass"]
    brief = spec.current(conn, part["project_id"])
    assert brief["acceptance"][0]["criterion"] == "Width is 22 mm."
    assert brief["acceptance"][0]["predicate"]["target"] == 22
    assert brief["dimensions"][0]["value_mm"] == 22
    card, = conn.execute("SELECT payload FROM messages WHERE project_id = ? ORDER BY sequence_number DESC LIMIT 1",
                         (part["project_id"],)).fetchone()
    assert json.loads(card)["spec"] == brief


def test_cancel(conn, part, monkeypatch):  # noqa: F811
    before = db.latest_run(conn, part["id"])["id"]
    sample = trials._sample
    calls = []

    def cancel(*args, **kwargs):
        result = sample(*args, **kwargs)
        calls.append(result)
        trials.cancel(part["id"])
        return result

    monkeypatch.setattr(trials, "_sample", cancel)
    with pytest.raises(trials.Refused, match="changed"):
        trials.check(conn, part, {}, explore=True)
    assert len(calls) == 1
    assert db.latest_run(conn, part["id"])["id"] == before


def test_off_grid_save(conn, part, client):  # noqa: F811
    assert explore(conn, part)["passed"]
    url = f"/api/parts/{part['id']}/apply"
    fractional = client.post(url, json={"values": {"count": 2.9}})
    assert fractional.status_code == 400 and "whole number" in fractional.text
    stale = client.post(url, json={"values": {"width": 22}, "expected_revision_id": "old"})
    assert stale.status_code == 409
    rejected = client.post(url, json={"values": {"width": 21.37}})
    assert rejected.status_code == 409 and "slot disappears" in rejected.text
    assert "Try width 20" in rejected.text
    assert db.parts_of(conn, part["project_id"])[0]["current_revision_id"] == part["current_revision_id"]
    precise = client.post(url, json={"values": {"width": 21.38001}})
    assert precise.status_code == 409 and "slot disappears" in precise.text
    accepted = client.post(url, json={"values": {"width": 21.38}})
    assert accepted.json()["revision"] == 2, accepted.text


def test_replacing_variant_checks_its_printer(conn, part, client):  # noqa: F811
    card = "```toml\n[variants.Small.params]\nwidth = 10.0\n[variants.Small.printer]\nbed = [15,15,15]\n```"
    db.edit_card(conn, part["id"], lambda _: card)
    response = client.post(f"/api/parts/{part['id']}/variants", json={"name": "Small", "values": {"width": 30}})
    assert response.status_code == 409 and "does not fit" in response.text
    assert db.parts_of(conn, part["project_id"])[0]["card_md"] == card


def test_approval_and_queue_deadline(conn, part, monkeypatch):  # noqa: F811
    import time

    with engine_run._WORKER_LOCK, pytest.raises(trials.Refused, match="time"):
        trials.check(conn, part, {}, deadline=time.monotonic() + 0.02)
    monkeypatch.setattr(engine_run, "needs_approval",
        lambda conn, pid: bool((conn.execute("SELECT needs_approval FROM projects WHERE id=?", (pid,)).fetchone() or [0])[0]))
    with conn:
        conn.execute("UPDATE projects SET needs_approval=1")
    with pytest.raises(engine_run.NeedsApproval):
        trials.check(conn, part, {})


def test_empty_refusal_cannot_save(conn, part, client):  # noqa: F811
    source = SOURCE.replace("The slot disappears.", "")
    revision = db.add_revision(conn, part["id"], source)
    response = client.post(f"/api/parts/{part['id']}/apply", json={"values": {"width": 21.37}})
    assert response.status_code == 409 and "did not build" in response.text
    assert db.parts_of(conn, part["project_id"])[0]["current_revision_id"] == revision


@pytest.mark.parametrize("wide, passes", [(20, True), (18, False)])
def test_time_that_runs_out_near_a_size_keeps_its_answer(conn, part, monkeypatch, wide, passes):  # noqa: F811
    """Each neighbor of a big plate takes seconds, and the answer for the plate itself went with them."""
    real, calls = trials._sample, []

    def slow(*args, **kwargs):
        calls.append(1)
        if len(calls) > 1:
            raise trials.TimedOut("The size check ran out of time. Try again.")
        return real(*args, **kwargs)

    monkeypatch.setattr(trials, "_sample", slow)
    values = {"width": wide, "count": 3}
    said = trials.check(conn, part, values, explore=True)
    assert [one["values"] for one in said["samples"]] == [values] and said["passed"] is passes and "ran out" in said["note"]
    if not passes:
        calls.clear()
        with pytest.raises(trials.Refused, match="Not saved") as refused:
            trials.check(conn, part, values)
        assert not isinstance(refused.value, trials.TimedOut)


def test_a_size_that_never_answers_is_no_answer(conn, part, monkeypatch):  # noqa: F811
    def never(*args, **kwargs):
        raise trials.TimedOut("The size check ran out of time. Try again.")

    monkeypatch.setattr(trials, "_sample", never)
    with pytest.raises(trials.TimedOut):
        trials.check(conn, part, {}, explore=True)
