"""A size check that runs out of time is no answer, so the work is saved and the check finishes after."""

import pathlib
import threading
import time

import pytest

from nurb import db, engine_run, family, serve, trials, variants
from test_family import batch, rails, sizes  # noqa: F401
from test_plate import call, client  # noqa: F401
from test_spec import SPEC, requested

BLOCK = """from nurb import *

@part
def bracket(width=20.0):
    return Box(width, 10, 4)
"""
BATTERY_BOX = pathlib.Path(__file__).parents[2] / "docs" / "show-the-work" / "battery_box.py"


@pytest.fixture
def conn(tmp_path, monkeypatch):
    # Where the background builder opens its own connection.
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(check_same_thread=False)
    yield conn
    conn.close()


def planned(conn, name="bracket", target=1, also=()):
    project = db.create_project(conn, "Planned")
    goal = requested(id="pieces", metric="solids", unit="count", target=target, tolerance=0, locked=True)
    goal["criterion"] = f"It is {target} separate pieces."
    failed, said = call(conn, "pin_spec", dict(SPEC, project_id=project, part_name=name, acceptance=[goal, *also]))
    assert not failed, said
    return project


def write(conn, project, source=BLOCK, name="bracket"):
    return call(conn, "write_part_source", dict(project_id=project, part_name=name, source=source))


def shown(client, project):
    return client.get(f"/api/projects/{project}").json()["parts"][0]


def drain(conn, until):
    """The serve's own background builder, until `until` holds."""
    wake, stop = threading.Event(), threading.Event()
    wake.set()
    worker = threading.Thread(target=serve.build_unbuilt, args=(wake, stop), daemon=True)
    worker.start()
    end = time.monotonic() + 60
    try:
        while not until() and time.monotonic() < end:
            time.sleep(0.05)
    finally:
        stop.set()
        wake.set()
        worker.join(30)
    assert until()


@pytest.fixture
def no_time(monkeypatch):
    monkeypatch.setattr(trials, "SECONDS", 0)


def test_the_battery_box_saves_on_the_first_call(conn):
    flat = dict(id="flat", metric="findings", rule="overhang", unit="count", target=0, tolerance=0, source="asked", locked=True)
    project = planned(conn, "aa_battery_box", 2, [{"criterion": "Nothing overhangs.", "check": "overhang", "predicate": flat}])
    failed, saved = write(conn, project, BATTERY_BOX.read_text(encoding="utf-8"), "aa_battery_box")
    assert not failed, saved
    assert "size_check" not in saved
    assert [r["status"] for r in saved["requirements"]] == ["pass", "pass"]


def test_running_out_of_time_saves_and_the_build_gives_the_answer(conn, client, no_time):
    project = planned(conn)
    failed, saved = write(conn, project)
    assert not failed, saved
    assert "ran out of time" in saved["size_check"] and saved["requirements"][0]["status"] == "pass"
    assert shown(client, project)["checking_sizes"] is False


def test_a_miss_found_after_the_save_shows_on_the_part(conn, client, no_time):
    project = planned(conn, target=2)
    failed, saved = write(conn, project)
    assert not failed and saved["requirements"][0]["status"] == "fail"
    build = shown(client, project)["build"]
    assert "It is 2 separate pieces." in next(f["message"] for f in build["findings"] if f["rule"] == "requirement")


def test_a_failed_check_still_refuses(conn):
    project = planned(conn, target=2)
    failed, said = write(conn, project)
    assert failed and said.startswith("Not saved.")
    assert not [p for p in db.parts_of(conn, project) if p["source"]]


def test_the_part_says_so_until_the_background_builder_is_done(conn, client, monkeypatch):
    project = planned(conn)
    assert not write(conn, project)[0]
    before = shown(client, project)
    monkeypatch.setattr(trials, "SECONDS", 0)
    real = engine_run._build_project
    monkeypatch.setattr(engine_run, "_build_project", lambda *a, **k: engine_run._empty_result("build exceeded", timed_out=True))
    failed, said = write(conn, project, BLOCK.replace("20.0", "30.0"))
    assert failed and "is saved" in said and "leave the design as it is" in said
    waiting = shown(client, project)
    assert waiting["checking_sizes"] is True and waiting["revision"] == 2
    # Running out of time is not a broken part: the last shape stands, marked as the old one.
    assert waiting["build"]["id"] == before["build"]["id"] and waiting["build"]["stale"]
    monkeypatch.setattr(engine_run, "_build_project", real)
    drain(conn, lambda: not shown(client, project)["checking_sizes"])
    done = shown(client, project)["build"]
    assert done["status"] == "ok" and done["stats"]["bbox"][0] == 30 and not done["stale"]


def test_a_check_that_never_finishes_is_tried_once(conn, client, monkeypatch):
    project = planned(conn)
    monkeypatch.setattr(trials, "SECONDS", 0)
    monkeypatch.setattr(engine_run, "_build_project", lambda *a, **k: engine_run._empty_result("build exceeded", timed_out=True))
    assert write(conn, project)[0]
    assert shown(client, project)["checking_sizes"] is True
    drain(conn, lambda: not shown(client, project)["checking_sizes"])
    assert shown(client, project)["build"]["status"] == "error"


def test_restoring_an_old_revision_out_of_time_restores_it(conn, client, monkeypatch):
    project = planned(conn)
    assert not write(conn, project)[0]
    assert not write(conn, project, BLOCK.replace("20.0", "30.0"))[0]
    monkeypatch.setattr(trials, "SECONDS", 0)
    failed, saved = call(conn, "restore_revision", dict(project_id=project, part_name="bracket", revision=1))
    assert not failed, saved
    part = shown(client, project)
    assert part["revision"] == 3 and part["build"]["stats"]["bbox"][0] == 20 and not part["checking_sizes"]


def late(monkeypatch, slow):
    """The family's trial builds, where the ones `slow` picks never answer."""
    real = engine_run.trial_build

    def trial(root, name, values, *args, **kwargs):
        return None if slow(name, values) else real(root, name, values, *args, **kwargs)

    monkeypatch.setattr(engine_run, "trial_build", trial)
    return lambda: monkeypatch.setattr(engine_run, "trial_build", real)


def test_a_shared_edit_out_of_time_saves_and_finishes_its_parts(conn, client, rails, monkeypatch):
    answer = late(monkeypatch, lambda name, values: name == "bin_b")
    reply = client.post(f"/api/projects/{rails}/settings", json=batch(conn, rails))
    assert reply.status_code == 200, reply.text
    chat = client.get(f"/api/projects/{rails}").json()
    assert "Checked 1 part. Still checking 1." in chat["messages"][-1]["content"]
    assert {p["name"]: p["checking_sizes"] for p in chat["parts"]} == {"bin_a": False, "bin_b": True}
    answer()
    drain(conn, lambda: not any(p["checking_sizes"] for p in client.get(f"/api/projects/{rails}").json()["parts"]))
    assert sizes(conn, rails) == [[22, 12, 4]] * 2


def test_a_saved_size_that_fails_after_the_save_is_said_in_the_chat(conn, client, rails, monkeypatch):
    answer = late(monkeypatch, lambda name, values: values is not None)
    reply = client.post(f"/api/projects/{rails}/settings", json=batch(conn, rails, 24))
    assert reply.status_code == 200, reply.text
    answer()
    bin_b = next(p for p in db.parts_of(conn, rails) if p["name"] == "bin_b")
    assert trials.owes(conn, bin_b["id"])
    family.finish(conn, bin_b["id"])
    assert not trials.owes(conn, bin_b["id"])
    said = client.get(f"/api/projects/{rails}").json()["messages"][-1]["content"]
    assert said == "Bin b (Small) does not work with the shared files as they are now. Too wide for the bracket"
    assert variants.find(bin_b["card_md"], "Small") is not None


def test_an_old_failure_does_not_end_the_check_after_the_save(conn, client, rails, monkeypatch):
    """The default and the first size failed before. The edit breaks the last size, and only the check after the save sees it."""
    db.create_part(conn, rails, "aaa", """from nurb import *
from rail import PITCH

@part
def aaa(limit=10.0):
    if PITCH > limit:
        raise ValueError(f"No room in {limit:g}")
    return Box(10, 10, 10)
""", variants.save(variants.save("", "Tiny", {"limit": 10.0}), "Wide", {"limit": 21.0}))
    answer = late(monkeypatch, lambda name, values: name == "aaa" and values == {"limit": 21.0})
    failed, said = call(conn, "edit_shared_source", dict(project_id=rails, name="rail", old_string="20.0", new_string="22.0"))
    assert not failed, said
    assert said["still_checking"] == ["aaa"] and "Running out of time is not a problem with the design." in said["note"]
    answer()
    family.finish(conn, next(p for p in db.parts_of(conn, rails) if p["name"] == "aaa")["id"])
    said = client.get(f"/api/projects/{rails}").json()["messages"][-1]["content"]
    assert said == "These do not work with the shared files as they are now:\n\n- AAA, AAA (Tiny): No room in 10\n- AAA (Wide): No room in 21"


def test_a_shared_source_edit_names_what_it_still_checks(conn, rails, monkeypatch):
    late(monkeypatch, lambda name, values: True)
    failed, said = call(conn, "edit_shared_source", dict(project_id=rails, name="rail", old_string="20.0", new_string="22.0"))
    assert not failed, said
    assert said["still_checking"] == ["bin_a", "bin_b"] and "not a problem with the design" in said["note"]


def test_a_failure_there_was_no_time_to_compare_is_found_by_the_check_after(conn, rails, monkeypatch):
    """The build after the edit fails, and the one before it never answers."""
    real, asked = engine_run.trial_build, []

    def trial(root, name, *args, **kwargs):
        asked.append(name)
        return None if asked.count(name) > 1 else real(root, name, *args, **kwargs)

    monkeypatch.setattr(engine_run, "trial_build", trial)
    failed, said = call(conn, "edit_shared_source", dict(project_id=rails, name="rail", old_string="20.0", new_string="70.0"))
    assert not failed, said
    assert said["still_checking"] == ["bin_a", "bin_b"] and "still_failing" not in said
    bin_a = next(p for p in db.parts_of(conn, rails) if p["name"] == "bin_a")
    family.finish(conn, bin_a["id"])
    assert "Too wide for the bracket" in db.latest_run(conn, bin_a["id"])["error"]


def test_going_back_out_of_time_goes_back(conn, client, monkeypatch):
    project = planned(conn)
    assert not write(conn, project)[0]
    message = db.add_message(conn, project, "user", "Make it wider", {})
    assert not write(conn, project, BLOCK.replace("20.0", "30.0"))[0]
    monkeypatch.setattr(trials, "SECONDS", 0)
    reply = client.post(f"/api/projects/{project}/messages/{message}/restore")
    assert reply.status_code == 200, reply.text
    assert shown(client, project)["checking_sizes"] is True
    assert "width=20.0" in db.parts_of(conn, project)[0]["source"]
    # No shared file changed, so no saved size is owed a check or blamed on one.
    assert conn.execute("SELECT presets FROM unfinished_checks").fetchone()["presets"] == 0


def test_a_locked_database_does_not_lose_the_check(conn, client, monkeypatch):
    project = planned(conn)
    monkeypatch.setattr(trials, "SECONDS", 0)
    real = engine_run._build_project
    monkeypatch.setattr(engine_run, "_build_project", lambda *a, **k: engine_run._empty_result("build exceeded", timed_out=True))
    assert write(conn, project)[0]
    monkeypatch.setattr(engine_run, "_build_project", real)
    finish, calls = family.finish, []

    def locked_once(own, part_id):
        calls.append(part_id)
        if len(calls) > 1:
            return finish(own, part_id)
        own.execute("PRAGMA busy_timeout = 50")
        conn.execute("BEGIN IMMEDIATE")
        try:
            finish(own, part_id)
        finally:
            conn.execute("ROLLBACK")
            own.execute("PRAGMA busy_timeout = 5000")

    monkeypatch.setattr(family, "finish", locked_once)
    drain(conn, lambda: not trials.owes(conn, db.parts_of(conn, project)[0]["id"]))
    assert len(calls) == 2 and shown(client, project)["build"]["status"] == "ok"


def test_designs_name_their_part(conn, client):
    from test_designs import CLIP, SCREW

    project = db.create_project(conn, "Mount")
    db.create_draft_part(conn, project)
    failed, said = call(conn, "compare_designs", dict(project_id=project, part_name="bracket", no_drilling=False,
                                                      priority="tradeoff", designs=[CLIP, SCREW]))
    assert not failed, said
    card = client.get(f"/api/projects/{project}").json()["messages"][-1]["payload"]
    assert card["type"] == "designs" and card["part_name"] == "bracket"
