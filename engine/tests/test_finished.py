"""What nurb remembers of a thing somebody made for real, and that it asks about it once."""

import datetime

import pytest
from test_archive import client, conn  # noqa: F401  (fixtures)

from nurb import db, finished, publish_desk


@pytest.fixture
def two(conn):  # noqa: F811
    project = db.create_project(conn, "Kitchen", folder=True)
    return project, [db.create_part(conn, project, name, "x = 1") for name in ("fruit_bowl", "tray")]


def test_a_finished_print_counts_only_for_the_one_design_that_went_out_by_that_name(two, monkeypatch):
    project, (bowl, tray) = two
    finished.handed(bowl, project, "fruit_bowl.3mf")
    assert finished.print_done(["benchy.gcode.3mf", None]) == [] and finished.of(bowl) == {}
    # As the printer says it, of the second download, with a plate's own file beside it.
    assert finished.print_done(["fruit_bowl 2", "/data/Metadata/plate_1.gcode"]) == [(bowl, project)]
    assert set(finished.of(bowl)) == {"printed"} and set(finished.every()) == {bowl}
    # Two of one name: nobody knows which it was.
    finished.handed(tray, project, "fruit_bowl.3mf")
    assert finished.print_done(["fruit_bowl_plate_1"]) == []
    # On one plate they went out as one file, so both are printed.
    finished.plate_handed([bowl, tray], project, "kitchen.3mf")
    assert sorted(finished.print_done(["kitchen"])) == sorted([(bowl, project), (tray, project)]) and "printed" in finished.of(tray)
    finished.said_printed(tray, False)
    assert finished.of(tray) == {}
    finished.handed(bowl, project, "fruit_bowl.3mf")
    publish_desk.forget(tray)
    now = finished._now()
    monkeypatch.setattr(finished, "_now", lambda: now + datetime.timedelta(days=20))
    assert finished.print_done(["fruit_bowl"]) == []


def test_one_project_is_asked_about_once_and_one_press_ends_it_for_all(conn, client, two):  # noqa: F811
    _, (bowl, tray) = two
    path = f"/api/parts/{bowl}/finished"
    assert client.get(path).json() == {"asked": False}
    told = client.post(path, json={"steps": 4}).json()
    assert told["steps"]["count"] == 4 and not told["asked"]
    assert next(one for one in client.get("/api/parts?view=cards").json()["parts"] if one["id"] == bowl)["finished"]["steps"]["count"] == 4
    client.post(path, json={"asked": True})
    assert client.get(f"/api/parts/{tray}/finished").json()["asked"]
    other = db.create_part(conn, db.create_project(conn, "Hall"), "hook", "x = 1")
    assert not client.get(f"/api/parts/{other}/finished").json()["asked"]
    client.post(path, json={"never": True})
    assert client.get(f"/api/parts/{other}/finished").json()["asked"]


def test_a_saved_file_is_asked_about_once_for_its_project_whichever_piece_it_was(conn, client):  # noqa: F811
    project = db.create_project(conn, "Desk", folder=True)
    lid, cup = db.create_part(conn, project, "lid", "x = 1"), db.create_part(conn, project, "cup", "lid = use(\"lid\")")
    at = lambda part: f"/api/parts/{part}/finished"  # noqa: E731
    assert "saved" not in client.get(at(cup)).json()
    client.post(at(lid), json={"saved": True})
    told = client.get(at(cup)).json()
    # The cup is what its lid was printed for, and a saved file alone doesn't say that it was made.
    assert told["saved"] and not told["asked"] and finished.of(lid) == {}
    client.post(at(cup), json={"asked": True})
    client.post(at(lid), json={"saved": True, "steps": 3})
    assert client.get(at(lid)).json()["asked"] and client.get(at(cup)).json()["asked"]


def test_a_clip_that_is_printed_isnt_said_to_crack(conn, client):  # noqa: F811
    """Printed, built into something that is put together, or said so to the agent. Every other finding stays."""
    project = db.create_project(conn, "Box", folder=True)
    clip, box = db.create_part(conn, project, "clip", "x = 1"), db.create_part(conn, project, "box", "lid = use(\"clip\")")
    cracks, thin = {"rule": "snap_cracks", "severity": "warn"}, {"rule": "thin_wall", "severity": "warn"}
    left = lambda: finished.unprinted(conn, clip, [cracks, thin])  # noqa: E731
    assert left() == [cracks, thin]
    finished.said_printed(clip, True)
    assert left() == [thin]
    finished.said_printed(clip, False)
    assert left() == [cracks, thin]
    client.post(f"/api/parts/{box}/finished", json={"steps": 2})
    assert left() == [thin]
