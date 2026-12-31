"""Somebody's published system in the library: with all of its parts, or only what a part of one's own for it stands on."""

import contextlib
import json

import pytest
from test_others import site  # noqa: F401  (a fixture)
from test_plate import conn  # noqa: F401  (a fixture)

from nurb import db, others, plain, private_line, system_desk, systems


@pytest.fixture
def cobble(site, monkeypatch):  # noqa: F811
    monkeypatch.setattr(systems, "OPEN", True)
    id = site.put_up("tiles", "maya", "Maya Okafor")
    cups = [site.put_up("cup", "maya", "Maya Okafor", title=title, **{"for": {"system": id, "fits": {"foot": 1}, "say": "2 × 2 holes"}}) for title in ("Pen cup", "Brush cup")]
    return id, cups


def take(site, conn, id, how):  # noqa: F811
    return others.questions(lambda: contextlib.nullcontext(conn))["take"]({"host": site.host, "id": id, "version": 1, "how": how})


def test_all_of_it_with_the_credit_of_each_part(cobble, site, conn, monkeypatch):  # noqa: F811
    monkeypatch.setattr(plain, "one_click", lambda design: True)
    id, (cup, _) = cobble
    seen = others.look({"host": site.host, "id": id})
    assert seen["system"]["whole"] == "desk" and "system" not in others.look({"host": site.host, "id": cup})
    got = take(site, conn, id, "all")
    rows = {row["name"]: row for row in db.parts_of(conn, got["project_id"])}
    assert set(rows) == {"system", "tile", "fit_test", "pen_cup"} and got["left"] == []  # both cups are the same part here
    project = db.get_project(conn, got["project_id"])
    assert (project["name"], bool(project["folder"])) == ("Cobble", True)
    assert db.origin_of(conn, rows["pen_cup"]["id"])["id"] == cup and db.origin_of(conn, rows["tile"]["id"])["id"] == id
    assert rows["pen_cup"]["title"] == "Pen cup" and db.origin_of(conn, rows["pen_cup"]["id"])["name"] == "Maya Okafor"
    link = system_desk.link_of(conn, got["project_id"], site.host)
    assert (link["system"], link["made"], link["title"], link["name"], link["version"]) == (id, "other", "Cobble", "Maya Okafor", 1)
    assert system_desk.still_theirs(json.loads(link["files"]), system_desk._shared(conn, got["project_id"]))
    # All of it is somebody else's, so nothing of it is offered for their page.
    parts, _ = system_desk.parts_of(conn, got["project_id"], system_desk._of(conn, got["project_id"]), "other")
    assert parts == []


def test_a_part_of_ones_own_starts_with_only_what_it_stands_on(cobble, site, conn):  # noqa: F811
    got = take(site, conn, cobble[0], "make")
    assert {row["name"] for row in db.parts_of(conn, got["project_id"])} == {"system", "tile", "fit_test"}
    assert db.get_project(conn, got["project_id"])["name"] == "My Cobble parts"
    own = db.create_part(conn, got["project_id"], "hook", "from nurb import *\n")
    parts, _ = system_desk.parts_of(conn, got["project_id"], system_desk._of(conn, got["project_id"]), "other")
    assert [one.row["id"] for one in parts] == [own] and parts[0].why == "It isn’t built yet."


def test_a_part_that_is_gone_is_named_and_the_rest_opens(cobble, site, conn):  # noqa: F811
    real = site.show_system
    site.show_system = None
    from people_site import ROUTES, Site

    def odd(self, who, body, id):
        status, said = real(who, body, id)
        said["parts"].insert(0, {**said["parts"][0], "id": "Z" * 10, "title": "Lamp"})
        return status, said

    was = ROUTES["GET", r"/systems/(\w+)"]
    ROUTES["GET", r"/systems/(\w+)"] = odd
    try:
        got = take(site, conn, cobble[0], "all")
    finally:
        ROUTES["GET", r"/systems/(\w+)"] = was
        del site.show_system
    assert got["left"] == ["Lamp"] and "pen_cup" in {row["name"] for row in db.parts_of(conn, got["project_id"])} and Site.show_system


def test_nothing_of_it_while_the_switch_is_closed(cobble, site, conn, monkeypatch):  # noqa: F811
    monkeypatch.setattr(systems, "OPEN", False)
    assert "system" not in others.look({"host": site.host, "id": cobble[0]})
    with pytest.raises(private_line.No, match="can’t open systems"):
        take(site, conn, cobble[0], "all")
    # An ordinary open still works, as in every nurb: the tile and its test.
    assert others.questions(lambda: contextlib.nullcontext(conn))["take"]({"host": site.host, "id": cobble[0], "version": 1})["part"] == "tile"
