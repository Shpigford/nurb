"""A second look can only correct an explicit, measured size on the reviewed write."""

import base64
import json

import pytest

from nurb import db, engine_run, mcp_server, review, serve, spec

SOURCE = """from nurb import *
@part
def bracket(width=48.0):
    return Box(width, 20, 10)
"""


def tool(conn, name, **args):
    result = mcp_server.dispatch(conn, name, args, "http://localhost")
    assert not result.is_error, result.content[0].text
    return json.loads(result.content[0].text)


def build(conn, brief="Set the width to 50 mm", source=SOURCE, locked=False, agent="claude"):
    project = tool(conn, "create_project")["id"]
    turn = db.add_message(conn, project, "user", brief, {"agent": agent})
    criterion = dict(criterion="Width", check="width", predicate=dict(
        id="width", metric="x", target=50, tolerance=0.1, unit="mm", source="asked"))
    spec.pin(conn, project, dict(part_name="bracket", acceptance=[criterion],
                               dimensions=[dict(name="width", source="measured")] if locked else []))
    result = tool(conn, "write_part_source", project_id=project, part_name="bracket", source=source, note="builder claims success")
    return project, turn, "bracket", result["review_key"]


def check(conn, project, turn, name, key, sent):
    return review.review(conn, project, turn, name, dict({"agent": "claude"}, **sent, review_key=key))


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db")
    yield conn
    conn.close()


def test_review_rebuilds_and_checks_the_saved_revision(conn):
    key = build(conn)
    before = check(conn, *key, {})
    assert before["evidence"]["checks"][0]["actual"] == 48
    assert before["evidence"]["brief"] == "Set the width to 50 mm"
    assert "builder claims" not in str(before)
    assert base64.b64decode(before["png"]).startswith(b"\x89PNG")
    request = dict(stamp=before["stamp"], verdict="size", repair=True)
    trial = check(conn, *key, request)
    part = db.parts_of(conn, key[0])[0]
    assert len(db.list_revisions(conn, part["id"])) == 1
    assert "50 mm" in check(conn, *key, {**request, **trial})["note"]
    assert check(conn, *key, {**request, **trial})["note"] == review.STALE
    assert len(db.list_revisions(conn, part["id"])) == 2
    built = serve._project(conn, key[0])["parts"][0]["build"]
    found = tool(conn, "read_findings", project_id=key[0], part_name="bracket")
    assert built["requirements"] == found["requirements"]
    assert built["stats"]["review"] == found["stats"]["review"] == "corrected"
    assert built["requirements"][0]["actual"] == 50 and built["requirements"][0]["status"] == "pass"
    assert built["passed"]


@pytest.mark.parametrize("change", ["edit", "spec", "approval", "user", "preview", "ticket"])
def test_late_review(conn, monkeypatch, change):
    key = build(conn)
    part = db.parts_of(conn, key[0])[0]
    request = dict(stamp=check(conn, *key, {})["stamp"], verdict="size", repair=True)
    request.update(check(conn, *key, request))
    assert "ticket" in request
    if change == "edit":
        db.add_revision(conn, part["id"], SOURCE.replace("48.0", "62.0"))
    elif change == "spec":
        spec.pin(conn, key[0], dict(part_name="bracket", acceptance=[]))
    elif change == "approval":
        monkeypatch.setattr(engine_run, "needs_approval", lambda *_: True)
    elif change == "user":
        db.add_message(conn, key[0], "user", "Actually leave it alone", {})
    elif change == "preview":
        engine_run.run_build(conn, part["id"], overrides={"width": 62.0})
    else:
        request["ticket"] = "guessed"
    assert check(conn, *key, request)["note"] == review.STALE
    assert db.parts_of(conn, key[0])[0]["source"] == (SOURCE.replace("48.0", "62.0") if change == "edit" else SOURCE)


@pytest.mark.parametrize("options", [
    {"locked": True}, {"brief": "Don't change the width to 50 mm"}, {"brief": "Set the width to 49 mm"},
    {"source": SOURCE.replace("Box(width,", "Box(48.0,")},
])
def test_unsafe_correction_is_only_a_caveat(conn, options):
    key = build(conn, **options)
    stamp = check(conn, *key, {})["stamp"]
    outcome = check(conn, *key, dict(stamp=stamp, verdict="size", repair=True))
    assert "ticket" not in outcome and "48 mm" in outcome["note"]
    assert len(db.list_revisions(conn, db.parts_of(conn, key[0])[0]["id"])) == 1


def test_another_part_made_in_a_parts_own_chat_is_no_change(conn):
    project = tool(conn, "create_project")["id"]
    tool(conn, "write_part_source", project_id=project, part_name="bracket", source=SOURCE)
    turn = db.add_message(conn, project, "user", "Another one, lower", {"agent": "claude"}, part="bracket")
    result = tool(conn, "write_part_source", project_id=project, part_name="lower", source=SOURCE.replace("bracket", "lower"))
    assert check(conn, project, turn, "lower", result["review_key"], {})["note"] == ""


def test_another_writer_cannot_be_reviewed_as_this_turn(conn):
    key = build(conn)
    tool(conn, "write_part_source", project_id=key[0], part_name="bracket", source=SOURCE.replace("48.0", "49.0"))
    assert check(conn, *key, {})["note"] == review.STALE


def test_a_failed_build_is_not_said_to_have_changed_during_review(conn):
    key = build(conn, source=SOURCE.replace("return Box", "return Bx"))
    assert check(conn, *key, {})["note"] == ""


def test_match_cannot_hide_a_miss_or_outlive_the_plan(conn):
    key = build(conn)
    stamp = check(conn, *key, {})["stamp"]
    assert "48 mm" in check(conn, *key, dict(stamp=stamp, verdict="match"))["note"]
    def stats():
        return tool(conn, "read_findings", project_id=key[0], part_name="bracket")["stats"]
    assert stats()["review"] == "unclear"
    spec.pin(conn, key[0], dict(part_name="bracket", acceptance=[]))
    assert "review" not in stats() and "_review" not in stats()


def test_visual_verdict_expires_even_without_a_plan(conn):
    project = tool(conn, "create_project")["id"]
    turn = db.add_message(conn, project, "user", "Add a slot", {"agent": "claude"})
    result = tool(conn, "write_part_source", project_id=project, part_name="bracket", source=SOURCE)
    key = project, turn, "bracket", result["review_key"]
    stamp = check(conn, *key, {})["stamp"]
    assert "slot" in check(conn, *key, dict(stamp=stamp, verdict="missing_slot"))["note"]
    db.set_measurement(conn, project, "height", 25, "calipers")
    assert check(conn, *key, {})["note"] == review.STALE
    assert "review" not in serve._project(conn, project)["parts"][0]["build"]["stats"]


def test_review_and_readings_are_bound_to_the_answering_agent(conn):
    from nurb import photo_readings

    key = build(conn, agent="opencode")
    assert check(conn, *key, {"agent": "claude"})["note"] == review.STALE
    assert "png" in check(conn, *key, {"agent": "opencode"})
    for agent in ("claude", "codex", "cursor", "grok", "antigravity", "opencode", "own"):
        turn = db.add_message(conn, key[0], "user", "Copy this clip", {"agent": agent, "files": ["clip.png"]})
        reading = dict(index=0, opening="left", sha256="a" * 64, reader=f"{agent}-v1")
        with pytest.raises(ValueError):
            photo_readings.save(conn, key[0], turn, [{**reading, "reader": "other-v1"}])
        photo_readings.save(conn, key[0], turn, [reading])
        assert photo_readings.latest(conn, db.get_project(conn, key[0]), "bracket")[0]["photos"] == [reading]
