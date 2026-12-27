"""A size typed on the page is saved at once, and nothing else is lost by it."""

import json
import threading

import pytest

from nurb import db, edit, engine_run, spec, trials, typed
from test_plate import call, client, conn  # noqa: F401
from test_spec import SPEC, requested

SOURCE = """from nurb import *

IN = 25.4

@part
def tray(width=20.0, depth=10.0, height=4.0, count=2, inner=2 * 3.0, draft=False):
    # Kept as it is.
    if width > 60:
        reject("The lid would not close.")
    return Box(width, depth, height)
"""
SMALL_BED = "```toml\n[printer]\nbed = [15,15,15]\n```"


@pytest.fixture
def part(conn):  # noqa: F811
    project = db.create_project(conn, "Tray")
    part_id = db.create_part(conn, project, "tray", SOURCE)
    engine_run.run_build(conn, part_id)
    return now(conn, dict(id=part_id, project_id=project))


def now(conn, part):  # noqa: F811
    return next(p for p in db.parts_of(conn, part["project_id"]) if p["id"] == part["id"])


def sizes(conn, part):  # noqa: F811
    return edit._sizes(now(conn, part)["source"])


def put(client, part, name, was, value, **more):  # noqa: F811
    response = client.post(f"/api/parts/{part['id']}/size", json={"name": name, "was": was, "value": value, **more})
    assert response.status_code == 200, response.text
    return response.json()


def agent(conn, part, old, new):  # noqa: F811
    failed, said = call(conn, "edit_part_source", dict(project_id=part["project_id"], part_name="tray", old_string=old, new_string=new))
    return failed, said


def events(conn, part):  # noqa: F811
    return [dict(content=r["content"], **json.loads(r["payload"])) for r in conn.execute(
        "SELECT content, payload FROM messages WHERE project_id=? AND role='event' ORDER BY sequence_number", (part["project_id"],))]


def test_only_the_typed_size_is_saved(conn, part, client):  # noqa: F811
    saved = put(client, part, "width", 20, 30, trying={"height": 9})
    assert saved["change"] == {"name": "width", "from": 20.0, "to": 30.0, "variant": None}
    assert now(conn, part)["source"] == SOURCE.replace("width=20.0", "width=30.0")
    # What else is on the page stays on the page, and the newest build is of what is on the screen.
    assert json.loads(db.latest_run(conn, part["id"])["overrides"]) == {"height": 9.0}
    event, = events(conn, part)
    assert event["content"] == "Saved by hand: Width 20 to 30." and event["run_id"]
    # The same number again is nothing.
    assert put(client, part, "width", 30, 30)["change"] is None
    assert len(db.list_revisions(conn, part["id"])) == 2


def test_a_size_and_an_agents_edit_both_stay(conn, part, client):  # noqa: F811
    assert not agent(conn, part, "depth=10.0", "depth=14.0")[0]
    put(client, part, "width", 20, 30)  # typed on the page that still shows the revision before
    assert (sizes(conn, part)["width"], sizes(conn, part)["depth"]) == (30, 14)
    assert not agent(conn, part, "height=4.0", "height=6.0")[0]
    put(client, part, "width", 30, 20, undo=True)
    assert [sizes(conn, part)[k] for k in ("width", "depth", "height")] == [20, 14, 6]


def test_undo_never_writes_over_what_the_agent_set(conn, part, client):  # noqa: F811
    put(client, part, "width", 20, 30)
    assert not agent(conn, part, "width=30.0", "width=40.0")[0]
    undone = put(client, part, "width", 30, 20, undo=True)
    assert undone["why"] == "moved" and undone["now"] == 40 and "40 now" in undone["refused"]
    assert sizes(conn, part)["width"] == 40


def test_an_edit_that_lands_during_the_check_is_kept(conn, part, client, monkeypatch):  # noqa: F811
    sample, turns = trials._sample, []

    def slow(*args, **kwargs):
        if not turns:
            turns.append(1)
            source = now(conn, part)["source"].replace("depth=10.0", "depth=14.0")
            db.add_revision(conn, part["id"], source, card_md=None, note="Deeper")
        return sample(*args, **kwargs)

    monkeypatch.setattr(trials, "_sample", slow)
    put(client, part, "width", 20, 30)
    assert (sizes(conn, part)["width"], sizes(conn, part)["depth"]) == (30, 14)


def test_a_preview_that_calls_the_check_off_does_not_lose_the_size(conn, part, client, monkeypatch):  # noqa: F811
    sample, turns = trials._sample, []

    def off(*args, **kwargs):
        if len(turns) < 2:
            turns.append(1)
            trials.cancel(part["id"])
        return sample(*args, **kwargs)

    monkeypatch.setattr(trials, "_sample", off)
    assert put(client, part, "width", 20, 30)["change"]
    assert sizes(conn, part)["width"] == 30


def test_sizes_typed_at_the_same_moment_are_all_saved(conn, part, client):  # noqa: F811
    asks = [("width", 20, 31), ("depth", 10, 11), ("height", 4, 5), ("count", 2, 3)]
    out = []
    threads = [threading.Thread(target=lambda a=a: out.append(put(client, part, *a))) for a in asks]
    [t.start() for t in threads]
    [t.join() for t in threads]
    assert all(o.get("change") for o in out), out
    assert [sizes(conn, part)[k] for k in ("width", "depth", "height", "count")] == [31, 11, 5, 3]
    assert len(db.list_revisions(conn, part["id"])) == 5


def test_an_old_problem_refuses_nothing_and_a_new_one_does(conn, part, client):  # noqa: F811
    db.edit_card(conn, part["id"], lambda _: SMALL_BED)
    assert put(client, part, "height", 4, 5)["change"]
    db.edit_card(conn, part["id"], lambda _: SMALL_BED.replace("15,15,15", "30,30,30"))
    refused = put(client, part, "width", 20, 50)
    assert refused["why"] == "check" and "does not fit" in refused["refused"] and "Not saved" not in refused["refused"]
    assert sizes(conn, part)["width"] == 20
    # Put back what was there, even though it has a problem that the smaller size does not.
    db.edit_card(conn, part["id"], lambda _: SMALL_BED)
    assert put(client, part, "width", 20, 14)["change"]
    assert put(client, part, "width", 14, 20)["why"] == "check"
    assert put(client, part, "width", 14, 20, undo=True)["change"]
    assert sizes(conn, part)["width"] == 20


def test_a_size_that_does_not_build_names_the_nearest_that_does(conn, part, client):  # noqa: F811
    refused = put(client, part, "width", 20, 90)
    assert refused == {"refused": "The lid would not close.", "why": "check"}
    near = client.post(f"/api/parts/{part['id']}/size/nearest", json={"name": "width", "was": 20, "value": 90, "grid": 1})
    assert 58 <= near.json()["value"] <= 60
    assert sizes(conn, part)["width"] == 20 and len(db.list_revisions(conn, part["id"])) == 1


def test_a_preview_does_not_take_the_nearest_size_away(conn, part, client, monkeypatch):  # noqa: F811
    sample, turns = trials._sample, []

    def off(*args, **kwargs):
        if len(turns) < 2:
            turns.append(1)
            trials.cancel(part["id"])
        return sample(*args, **kwargs)

    monkeypatch.setattr(trials, "_sample", off)
    near = client.post(f"/api/parts/{part['id']}/size/nearest", json={"name": "width", "was": 20, "value": 90, "grid": 1})
    assert 58 <= near.json()["value"] <= 60


def test_words_and_layouts_are_saved_like_sizes(conn, client):  # noqa: F811
    project = db.create_project(conn, "Sign")
    source = 'from nurb import *\n\n@part\ndef sign(name="Otto", grid: Layout = "AB/AC", round=False):\n    return Box(40, 40, 5)\n'
    sign = dict(id=db.create_part(conn, project, "sign", source), project_id=project)
    engine_run.run_build(conn, sign["id"])
    assert put(client, sign, "name", "Otto", 'Mi"lo')["change"]["to"] == 'Mi"lo'
    assert put(client, sign, "round", False, True)["change"]
    assert put(client, sign, "grid", "AB/AC", "AB/CD")["change"]
    assert [e["content"] for e in events(conn, sign)] == ["Saved by hand: Name “Otto” to “Mi\"lo”.", "Saved by hand: Round off to on.", "Saved by hand: Grid changed."]
    for name, was, value in (("grid", "AB/CD", "AB/AC"), ("round", True, False), ("name", 'Mi"lo', "Otto")):
        assert put(client, sign, name, was, value, undo=True)["change"]
    assert now(conn, sign)["source"] == source


def test_a_fixed_size_still_holds(conn, part, client):  # noqa: F811
    dims = [dict(name="width", value_mm=20, how="measured with calipers", source="measured", provisional=False)]
    params = [dict(name="width", kind="float", default=20.0, description="How wide")]
    failed, said = call(conn, "pin_spec", dict(SPEC, part_name="tray", project_id=part["project_id"], params=params, dimensions=dims,
                                               acceptance=[requested(target=20, locked=True)]))
    assert not failed, said
    assert put(client, part, "width", 20, 22)["why"] == "check"
    assert sizes(conn, part)["width"] == 20


def test_the_plan_follows_and_comes_back(conn, part, client):  # noqa: F811
    dims = [dict(name="width", value_mm=20, how="user stated", source="asked", provisional=False)]
    target = requested(target=20)
    target["criterion"] = "Width is 20 mm."
    failed, said = call(conn, "pin_spec", dict(SPEC, part_name="tray", project_id=part["project_id"], dimensions=dims, acceptance=[target]))
    assert not failed, said
    before = spec.current(conn, part["project_id"])
    put(client, part, "width", 20, 22)
    assert spec.current(conn, part["project_id"])["dimensions"][0]["value_mm"] == 22
    put(client, part, "width", 22, 20, undo=True)
    assert spec.current(conn, part["project_id"]) == before
    assert now(conn, part)["source"] == SOURCE


def test_a_saved_set_of_sizes_changes_and_the_part_does_not(conn, part, client):  # noqa: F811
    client.post(f"/api/parts/{part['id']}/variants", json={"name": "Tall", "values": {"height": 9}})
    card = now(conn, part)["card_md"]
    put(client, part, "width", 20, 30, variant="Tall")
    assert now(conn, part)["source"] == SOURCE and "width = 30.0" in now(conn, part)["card_md"]
    assert events(conn, part)[-1]["content"] == "Saved by hand in Tall: Width 20 to 30."
    assert json.loads(db.latest_run(conn, part["id"])["overrides"])["width"] == 30
    put(client, part, "width", 30, 20, variant="Tall", undo=True)
    assert now(conn, part)["card_md"] == card
    assert put(client, part, "width", 20, 30, variant="Gone")["why"] == "moved"


def test_a_size_worked_out_from_another_says_so(conn, part, client):  # noqa: F811
    tied = put(client, part, "inner", 6, 8)
    assert tied["why"] == "tied" and tied["refused"] == "Inner is worked out from other sizes in this design. Ask for it in the chat."
    assert now(conn, part)["source"] == SOURCE


def test_one_size_set_again_is_one_row_with_its_steps(conn, part, client):  # noqa: F811
    for was, value in ((20, 21), (21, 22), (22, 23)):
        put(client, part, "width", was, value)
    put(client, part, "depth", 10, 12)
    rows = db.list_revisions(conn, part["id"])
    assert len(rows) == 5 and len({r["group"] for r in rows}) == 3
    assert rows[1]["group_change"] == "Width 20 to 23" and rows[1]["change"] == "Width 22 to 23"
    put(client, part, "depth", 12, 10, undo=True)
    assert db.list_revisions(conn, part["id"])[0]["group_change"] == "Depth changed and put back"


def test_an_agent_is_told_before_it_puts_a_typed_size_back(conn, part, client):  # noqa: F811
    db.add_message(conn, part["project_id"], "user", "Make it deeper", {})
    put(client, part, "width", 20, 30)
    whole = dict(project_id=part["project_id"], part_name="tray", source=SOURCE.replace("depth=10.0", "depth=14.0"))
    failed, said = call(conn, "write_part_source", whole)
    assert failed and "width from 20 to 30" in said
    assert sizes(conn, part)["width"] == 30
    failed, said = call(conn, "write_part_source", dict(whole, source=whole["source"].replace("width=20.0", "width=30.0")))
    assert not failed, said


def test_undo_outlives_a_restart(conn, part, client, tmp_path):  # noqa: F811
    put(client, part, "width", 20, 30)
    again = db.connect(tmp_path / "x.db")
    try:
        change = events(again, part)[-1]["change"]
        done = typed.save(again, lambda: now(again, part), change["name"], change["from"], change["to"], undo=True)
        assert done["change"] and now(again, part)["source"] == SOURCE
    finally:
        again.close()


def test_a_size_is_kept_when_the_build_after_it_never_comes(conn, part, client, monkeypatch):  # noqa: F811
    monkeypatch.setattr(engine_run, "run_build", lambda *a, **k: (_ for _ in ()).throw(RuntimeError("quit")))
    with pytest.raises(RuntimeError):
        put(client, part, "width", 20, 30)
    assert sizes(conn, part)["width"] == 30 and events(conn, part)[-1]["change"]["to"] == 30


def test_the_list_of_sizes_is_a_card_with_words_for_whoever_has_none(conn, part, client):  # noqa: F811
    failed, said = call(conn, "show_sizes", dict(project_id=part["project_id"], part_name="tray"))
    assert not failed and said["shown"] and said["sizes"]["width"] == 20 and "not repeat" in said["note"]
    put(client, part, "width", 20, 30)
    listed = client.get(f"/api/projects/{part['project_id']}").json()["messages"][0]
    # Only which part: the page reads the numbers as they are when somebody looks.
    assert listed["payload"] == {"type": "sizes", "part_id": part["id"], "tool": "show_sizes"}
    assert listed["content"] == "Width 20, depth 10, height 4, count 2, inner 6."
    assert call(conn, "show_sizes", dict(project_id=part["project_id"], part_name="lid"))[0]
    db.create_part(conn, part["project_id"], "ball", "from nurb import *\n\n@part\ndef ball():\n    return Sphere(5)\n")
    assert call(conn, "show_sizes", dict(project_id=part["project_id"], part_name="ball"))[1]["shown"] is False


def test_one_number_of_a_pair_is_kept_with_the_other(conn, client):  # noqa: F811
    project = db.create_project(conn, "Box")
    source = "from nurb import *\n\n@part\ndef box(grid_x=3, grid_y=2):\n    return Box(10 * grid_x, 10 * grid_y, 5)\n"
    box = dict(id=db.create_part(conn, project, "box", source), project_id=project)
    engine_run.run_build(conn, box["id"])
    assert put(client, box, "grid_x", 3, 4)["change"]["beside"] == 2
    assert put(client, box, "grid_x", 4, 3, undo=True)["change"] and now(conn, box)["source"] == source


def test_the_background_builder_leaves_a_revision_somebody_else_got_to(conn, part, client):  # noqa: F811
    """It sees a new revision the moment it is saved, and building it last took away what else was being tried."""
    put(client, part, "width", 20, 30, trying={"height": 9})
    runs = lambda: conn.execute("SELECT count(*) FROM build_runs").fetchone()[0]  # noqa: E731
    before = runs()
    assert engine_run.run_build(conn, part["id"], unbuilt=True) == (None, None)
    assert runs() == before and json.loads(db.latest_run(conn, part["id"])["overrides"]) == {"height": 9.0}
    db.add_revision(conn, part["id"], SOURCE, note="Nobody has built this one")
    assert engine_run.run_build(conn, part["id"], unbuilt=True)[0]
    assert db.latest_run(conn, part["id"])["overrides"] == "{}"
