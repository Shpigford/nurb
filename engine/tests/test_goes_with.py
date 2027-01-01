"""What a part can't be used without lies beside it on the bed, is on the print plate in the right number, and goes along to its page."""

import io
import json
import zipfile

import pytest
from test_print_view import client, conn  # noqa: F401
from test_systems import HERE
from test_wholes import opened  # noqa: F401

from nurb import db, engine_run, folder, goes_with, packing, plate, publish_desk, published, system_desk, systems, variants


@pytest.fixture
def panel(conn):  # noqa: F811
    """A holder on two brackets, which is saved with one and with three of them too."""
    project, _ = folder.import_folder(conn, HERE / "panel")
    conn.execute("UPDATE projects SET needs_approval = 0")
    rows = {row["name"]: row for row in db.parts_of(conn, project)}
    card = ""
    for name, count in (("Narrow", 1), ("Usual", 2), ("Wide", 3)):
        card = variants.save(card, name, {"count": count, "spacing": 25.4, "every": 1, "tall": 32.0, "stop": 4.0, "said": 0.0})
    db.add_revision(conn, rows["holder"]["id"], rows["holder"]["source"], card)
    for name in ("bracket", "holder"):
        assert engine_run.run_build(conn, rows[name]["id"])[1]["error"] is None
    return project, {row["name"]: row["id"] for row in db.parts_of(conn, project)}


def things(data):
    return zipfile.ZipFile(io.BytesIO(data)).read("3D/3dmodel.model").decode().count("<item ")


def test_the_plate_starts_with_as_many_as_the_others_take(conn, panel):  # noqa: F811
    project, ids = panel

    def on():
        settings, rows, _ = plate.items(conn, project)
        return {row["name"]: plate.choices(settings, row) for row in rows}

    assert on() == {"bracket": [(None, 2, True)], "holder": [(None, 1, True)]}
    plate.change(conn, project, {ids["holder"]: {"count": 3}})
    assert on()["bracket"] == [(None, 6, True)]
    # Off and on again it still follows, and a number somebody types stays.
    plate.change(conn, project, {ids["bracket"]: {"on": False}})
    assert on()["bracket"] == [(None, 6, False)]
    plate.change(conn, project, {ids["bracket"]: {"on": True}, ids["holder"]: {"count": 1}})
    assert on()["bracket"] == [(None, 2, True)]
    plate.change(conn, project, {ids["bracket"]: {"count": 5}})
    plate.change(conn, project, {ids["holder"]: {"count": 4}})
    assert on()["bracket"] == [(None, 5, True)]
    assert plate.STARTS not in db.plate_of(conn, project) and plate.STARTS not in json.loads(conn.execute("SELECT plate FROM projects WHERE id = ?", (project,)).fetchone()[0])


def test_they_lie_on_the_bed_with_it_and_can_be_taken_off(client, conn, panel):  # noqa: F811
    _, ids = panel
    ask = lambda more, tail="": client.post(f"/api/parts/{ids['holder']}/print{tail}", json={"values": {}, "by_color": False, **more})  # noqa: E731
    names = lambda said: [one["name"] for one in said.json()["pieces"]]  # noqa: E731
    assert names(ask({"along": True})) == ["holder", "bracket", "bracket"] and names(ask({})) == ["holder"]
    assert things(ask({"along": True, "plate": 0}, "/export").content) == 3 and things(ask({"plate": 0}, "/export").content) == 1
    assert client.post(f"/api/parts/{ids['holder']}/plate", json={"count": 2}).status_code == 200
    settings, rows, _ = plate.items(conn, panel[0])
    assert {row["name"]: plate.choices(settings, row)[0][1:] for row in rows} == {"bracket": (4, True), "holder": (2, True)}
    assert client.post(f"/api/parts/{ids['holder']}/plate", json={"count": 0}).status_code == 400


def test_each_size_goes_along_with_its_own_number(conn, panel):  # noqa: F811
    project, ids = panel
    told = system_desk.ready(conn, project, ids["holder"])
    sizes = {name: f"files/{name.lower()}.3mf" for name in told["sizes"]}
    assert [(need["parts"], need["sizes"]) for need in told["needs"]] == [([{"name": "Bracket", "count": n}], [sizes[name]]) for n, name in ((2, "Usual"), (1, "Narrow"), (3, "Wide"))]
    had = system_desk._ready[project][ids["holder"]]
    packed = packing.pack(had, {"title": "Holder", "license": "CC-BY-4.0"}, app="1.59.0")
    for need, n in zip(json.loads(packed.raw)["needs"], (2, 1, 3)):
        assert [things(packed.files[path]) for path in need["files"]] == [n]
    # Whoever opens it has the bracket too.
    assert [one["name"] for one in json.loads(packed.files["design.json"])["parts"]] == ["bracket"]
    assert len(published.read(packed.raw).said["needs"]) == 3
    assert system_desk.ready(conn, project, ids["bracket"])["needs"] == []


def test_a_size_is_judged_without_what_is_drawn_in_it(conn, panel):  # noqa: F811
    """The thing is drawn for the usual size, and the wide one would cut into it. One that is really broken stays here, with its reason."""
    project, ids = panel
    row = next(row for row in db.parts_of(conn, project) if row["name"] == "holder")
    source = row["source"].replace("return Rot(90, 0, 0) * fit_at(", "return show_with(Rot(90, 0, 0) * fit_at(").replace("every=(every, 1))", "every=(every, 1)), Pos(52, -4, 0) * Box(10, 4, 10))")
    card = variants.save(row["card_md"], "Broken", {"count": 2, "spacing": 25.4, "every": 1, "tall": -1.0, "stop": 4.0, "said": 0.0})
    db.add_revision(conn, row["id"], source, card)
    assert engine_run.run_build(conn, row["id"])[1]["error"] is None
    wide = engine_run._build_project(*engine_run.part_identity(conn, row["id"]), {"count": 3}, None, 60)
    assert "object" in {one["rule"] for one in wide["findings"] if one["severity"] == "fail"}
    told = system_desk.ready(conn, project, ids["holder"])
    assert set(told["sizes"]) == {"Narrow", "Usual", "Wide"} and [one["what"] for one in told["missing"]] == ["Broken"] and told["missing"][0]["why"]


def test_a_changed_bracket_makes_the_holder_go_again(conn, panel):  # noqa: F811
    project, ids = panel
    rows = lambda: {row["name"]: row for row in db.parts_of(conn, project)}  # noqa: E731
    before = {name: publish_desk.design_of(conn, rows()[name]) for name in ("holder", "bracket")}
    db.add_revision(conn, ids["bracket"], rows()["bracket"]["source"] + "\n# thicker\n")
    assert engine_run.run_build(conn, ids["bracket"])[1]["error"] is None
    assert publish_desk.design_of(conn, rows()["holder"]) != before["holder"]


def test_names_read_like_a_sentence():
    assert goes_with.said([{"name": "Pin", "count": 2}, {"name": "Locking key", "count": 1}]) == "2 pins and 1 locking key"
    assert [goes_with.several(name, 2) for name in ("Brush", "LED clip", "Pin, short", "M4 bolt")] == ["2 brushes", "2 LED clips", "2 × Pin, short", "2 × M4 bolt"]


def test_without_a_system_nothing_is_needed(conn, panel, monkeypatch):  # noqa: F811
    monkeypatch.setattr(systems, "OPEN", False)
    settings, rows, _ = plate.items(conn, panel[0])
    assert [plate.choices(settings, row) for row in rows] == [[(None, 1, True)]] * 2
