"""A project with many designs that don't fit one another on its way to the pretend nurb.app and back: one yes, and never a design that
somebody took out of the list."""

import base64
import contextlib
import functools
import io
import json

import pytest
from PIL import Image
from test_system_desk import HOST, Desk, said_of
from test_system_desk import worker as worker  # a fixture

from nurb import db, engine_run, many_designs, publish_desk, published, raster, share, system_desk, system_open, system_routes, system_sending, systems

WORDS = {"title": "Yard", "about": "Small things for a model yard.", "license": "CC-BY-4.0", "built": True}
SIZES = '"""What some of them share."""\n\nWALL = 2.0\n'
PARTS = {
    "block": "from nurb import *\n\nfrom parts._sizes import WALL\n\n\n@part\ndef block(length=20.0):\n    return Box(length, 10, 4 * WALL)\n",
    "post": "from nurb import *\n\n\n@part\ndef post(height=30.0):\n    return Cylinder(4, height)\n",
    "leg": "from nurb import *\n\n\n@part\ndef leg(height=12.0):\n    return Box(4, 4, height)\n",
    "bench": 'from nurb import *\n\n\n@assembly\ndef bench():\n    """A bench on two legs."""\n    top = Pos(0, 0, 14) * Box(40, 12, 4)\n    top.label = "Top"\n    return [top, *(Pos(x, 0, 6) * use("leg") for x in (-15, 15))]\n',
}


@pytest.fixture(scope="module")
def library(tmp_path_factory, worker):
    home = tmp_path_factory.mktemp("yard")
    with pytest.MonkeyPatch.context() as patch:
        patch.setenv("NURB_HOME", str(home))
        patch.setenv("NURB_SYSTEMS", "1")
        patch.setattr(systems, "OPEN", True)
        with contextlib.closing(db.connect()) as conn:
            project = db.create_project(conn, "Yard", folder=True)
            db.create_part(conn, project, "_sizes", SIZES, kind=db.PARTS_MODULE_KIND)
            for part in [db.create_part(conn, project, name, source) for name, source in PARTS.items()]:
                _, told = engine_run.run_build(conn, part)
                assert told["error"] is None, told["error"]
        patch.setattr(share, "cutout", functools.cache(share.cutout))
        patch.setattr(raster, "render", functools.cache(raster.render))
        yield home, project


@pytest.fixture
def desk(library, tmp_path, monkeypatch):
    import sqlite3

    home, project = library
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    monkeypatch.setenv("NURB_SYSTEMS", "1")
    monkeypatch.setattr(systems, "OPEN", True)
    for held in (system_desk._ready, system_desk._asked, publish_desk._held):
        held.clear()
    with contextlib.closing(db.connect()) as conn:
        file = next(home.glob("*.db"), None) or next(home.rglob("*.db"))
        with contextlib.closing(sqlite3.connect(file)) as was:
            was.backup(conn)
        yield Desk(conn, project)


def by_itself(desk, name, title):
    """Publishes one of them on a page of its own, as before. Its id there."""
    part = desk.conn.execute("SELECT * FROM parts WHERE id = ?", (desk.ids()[name],)).fetchone()
    run = db.latest_ok_run(desk.conn, part["id"])
    publish_desk.ready(desk.conn, part, run)
    publish_desk.keep(part["id"], {**WORDS, "title": title})
    desk.press(desk.look("publish", part=part["id"], mark=publish_desk.pack(desk.conn, part["id"], run["id"])))
    (id,) = desk.site.projects
    desk.site.look(id, 1, "fine")
    return id


def up(desk):
    """{title: the project} of what others can see."""
    return {desk.site._public_list(one)["title"]: one for one in desk.site.projects.values() if desk.site._seen(one)}


def test_what_is_out_of_the_list_never_goes_along(desk):
    ids = desk.ids()
    told = system_routes.told(desk.conn, desk.project)
    # An assembly is one design, and its piece stays inside.
    assert [one["title"] for one in told["parts"]] == ["Bench", "Block", "Post"] and told["whole"] == "set" and told["first"] == []
    assert told["parts"][1]["say"] == "20 × 10 × 8 mm" and all(one["on"] for one in told["parts"])

    seen = desk.ask_for("block", "bench", words=WORDS | {"out": [ids["post"]]})
    assert seen["shows"]["title"] == "Publish Yard with 2 designs?"
    desk.press(seen)
    told, _ = desk.through()
    assert [(row["title"], row["state"]) for row in told["rows"]] == [("Yard", "public"), ("Bench", "public"), ("Block", "public")]
    yard, block = said_of(desk, "Yard"), said_of(desk, "Block")
    id = desk.state()["project"]["id"]
    assert yard["system"] == {"whole": "set", "first": [], "facts": [], "fits": {}} and yard["tools"] == ["3D printer"] and "for" not in yard
    assert block["for"] == {"system": id, "fits": {}, "say": "20 × 10 × 8 mm"}
    # Nothing that went up, in any file, knows of the one that stayed here.
    everything = [data for one in desk.site.projects.values() for data in one["have"].values()]
    assert set(up(desk)) == {"Yard", "Block", "Bench"} and everything and not any(b"post" in data.lower() for data in everything if data[:1] == b"{")
    now = desk.state()
    assert set(now["parts"]) == {ids["block"], ids["bench"]} and now["rest"] == [ids["post"]] and not (now["new"] or now["changed"] or now["whole"])


def test_one_that_is_public_already_keeps_its_id_and_nurb_says_so_before(desk):
    alone = by_itself(desk, "block", "Block")
    assert set(up(desk)) == {"Block"}
    seen = desk.ask_for("block", "post", "bench", words=WORDS)
    assert "“Block” is public already. Its address stays." in "".join(text for text, _ in seen["shows"]["before"][0])
    desk.press(seen)
    desk.through()
    now = up(desk)
    assert now["Block"]["id"] == alone and now["Block"]["public"] == 2 and desk.site._public_list(now["Block"])["for"]["system"] == now["Yard"]["id"]
    (card,) = desk.now("page")["said"]["projects"]  # their profile has one card for all of it, with its designs in the order of the page
    assert card["designs"] == 3 and card["here"] == desk.project and [one["of"] for one in card["pictures"]] == [alone, now["Bench"]["id"], now["Post"]["id"]]


def test_later_one_more_one_changed_and_one_down(desk):
    ids = desk.ids()
    desk.press(desk.ask_for("block", "bench", words=WORDS | {"out": [ids["post"]]}))
    desk.through()
    system_desk.stays(desk.project, [ids["post"]], False)
    assert desk.state()["new"] == [ids["post"]]
    seen = desk.ask_for("post", whole=False, words=WORDS)
    assert seen["shows"]["title"] == "Add “Post” to Yard’s page?"
    desk.press(seen)
    desk.through()
    assert set(up(desk)) == {"Yard", "Block", "Post", "Bench"} and not desk.state()["whole"]
    # By its name this one would stand first. On the page it comes last.
    db.create_part(desk.conn, desk.project, "anvil", PARTS["block"].replace("def block", "def anvil"))
    assert [one["title"] for one in system_routes.told(desk.conn, desk.project)["parts"]] == ["Bench", "Block", "Post", "Anvil"]

    db.add_revision(desk.conn, ids["block"], PARTS["block"].replace("20.0", "24.0"))
    _, told = engine_run.run_build(desk.conn, ids["block"])
    assert told["error"] is None
    now = desk.state()
    assert now["changed"] == [ids["block"]] and now["whole"]  # its picture shows the old one
    desk.press(desk.ask_for("block", words=WORDS))
    desk.through()
    now = desk.state()
    assert not (now["changed"] or now["whole"]) and said_of(desk, "Block")["for"]["say"] == "24 × 10 × 8 mm"

    desk.press(desk.look("take-down", part=ids["post"]))
    now = desk.state()
    assert ids["post"] not in now["parts"] and now["whole"] and now["new"] == [] and now["rest"] == [ids["post"]]

    down = desk.look("take-down-system", project=desk.project)
    assert down["shows"]["title"] == "Take Yard and its designs down?"
    desk.press(down)
    assert up(desk) == {} and desk.state()["project"] is None and desk.state()["parts"] == {}


def test_none_of_its_designs_is_in_its_own_file():
    design = many_designs.design("Yard")
    assert design["source"] == "" and design["format"] == share.MANY == share.NEWEST
    published.look("design", "design.json", json.dumps(design).encode())


def test_all_of_them_open_as_one_project_with_the_newest_shared_file():
    shared = lambda more="": [{"name": "_sizes", "kind": "parts_module", "source": SIZES + more}]  # noqa: E731
    one = lambda name, **more: {"format": 1, "name": name, "title": name.title(), "source": f"# {name}\n", "card_md": None, **more}  # noqa: E731
    shape = {"path": "meshes/snapshot.stl", "content": "", "executable": False}
    fixed = [system_open._by_itself(one(name, fixed=True, files=[shape]) | {"source": share.fixed_source(name)}) for name in ("rock", "stump")]
    found = [("2027-01-04T01", one("block", modules=shared()), {"id": "a"}), ("2027-01-04T02", one("post", modules=shared("GAP = 0.2\n")), {"id": "b"}), *(("2027-01-04T00", design, {"id": design["name"]}) for design in fixed)]
    whole, origins, left = system_open._all_in_one(found)
    assert [whole["name"], *(part["name"] for part in whole["parts"])] == ["block", "post", "rock", "stump"] and left == []
    assert [module["source"] for module in whole["modules"]] == [SIZES + "GAP = 0.2\n"]
    assert {file["path"] for file in whole["files"]} == {"meshes/rock.stl", "meshes/stump.stl"} and "meshes/stump.stl" in whole["parts"][2]["source"]
    assert origins["post"] == {"id": "b"} and share.checked(whole)


def test_a_nurb_without_it_says_that_it_needs_an_update(monkeypatch):
    """What every nurb before this one does with such a file: it knows formats up to 6."""
    monkeypatch.setattr(share, "NEWEST", share.FITTED)
    with pytest.raises(published.Refused) as why:
        published.look("design", "design.json", json.dumps(many_designs.design("Yard")).encode())
    assert why.value.code == "newer"


def test_small_designs_go_all_at_once_and_big_ones_in_steps():
    small, big = [{"bytes": 400_000}] * 30, [{"bytes": 10 * 1024 * 1024}] * 5
    assert len(system_sending._step(small)) == system_sending.AT_ONCE
    assert len(system_sending._step(big)) == 2 and len(system_sending._step([{"bytes": 90 * 1024 * 1024}])) == 1
    assert len(system_sending._step([{}, {}])) == 2  # of a nurb before 1.62


def test_the_screen_shows_each_design_as_its_page_will(desk, monkeypatch):
    opened = lambda png: Image.open(io.BytesIO(png))  # noqa: E731
    shown = lambda name: opened(system_routes.picture(desk.conn, desk.project, [desk.ids()[name]]))  # noqa: E731
    desk.press(desk.ask_for("block", "post", "bench", words=WORDS))
    desk.through()
    for name in ("block", "post", "bench"):
        its = up(desk)[name.title()]
        public = opened(its["have"][next(one["sha256"] for one in desk.site._public_list(its)["files"] if one["path"] == "picture.png")])
        now = shown(name)
        assert max(now.size) == 480 and abs(now.width / now.height - public.width / public.height) < 0.02
    monkeypatch.setattr(share, "cutout", None)  # each is drawn once
    assert shown("block").size


def test_a_design_made_from_one_that_nobody_may_sell_keeps_those_terms_and_the_others_get_mine(desk):
    ids = desk.ids()
    db.add_origin(desk.conn, ids["block"], {"host": HOST, "id": "k3F9xQ2mPa", "version": 2, "title": "Tom’s block", "name": "Tom", "license": "CC-BY-NC-4.0"})
    assert [one["title"] for one in system_routes.told(desk.conn, desk.project)["parts"] if not one["on"]] == ["Block"]  # as it came, so it stays theirs
    db.add_revision(desk.conn, ids["block"], PARTS["block"].replace("20.0", "26.0"))
    assert engine_run.run_build(desk.conn, ids["block"])[1]["error"] is None
    assert all(one["on"] for one in system_routes.told(desk.conn, desk.project)["parts"])
    assert system_desk.ready(desk.conn, desk.project, ids["block"])["nc"] and not system_desk.ready(desk.conn, desk.project, ids["post"])["nc"]
    desk.ask_for("block", "post", "bench", words=WORDS)
    lists = [json.loads(row.packed.raw) for row in system_desk._asked[desk.project][2]]  # what the yes would be to
    assert {one["title"]: one["license"] for one in lists} == {"Yard": "CC-BY-4.0", "Block": "CC-BY-NC-4.0", "Post": "CC-BY-4.0", "Bench": "CC-BY-4.0"}


def test_what_still_waits_for_its_first_look_can_be_called_off_and_what_was_public_before_stays(desk):
    alone = by_itself(desk, "block", "Block")
    desk.press(desk.ask_for("block", "post", "bench", words=WORDS))
    while desk.go()["said"]["left"]:
        pass
    yard, post = (next(one for one in desk.site.projects.values() if one["versions"][1]["read"].said["title"] == title) for title in ("Yard", "Post"))
    desk.site.look(yard["id"], 1, "hold")
    desk.site.look(post["id"], 1, "fine")  # faster than the project
    seen = desk.look("take-down-system", project=desk.project)
    assert seen["shows"]["title"] == "Don’t publish Yard?" and seen["shows"]["buttons"][1]["label"] == "Don’t publish it"
    desk.press(seen)
    assert {one["id"] for one in desk.site.projects.values() if one["state"] != "down"} == {alone} and set(up(desk)) == {"Block"}
    assert desk.site.projects[alone]["public"] == 1 and not desk.site._waiting(desk.site.projects[alone])
    assert desk.state()["project"] is None


def test_what_waits_has_its_name_and_picture_on_their_profile_here_and_on_another_computer(desk):
    desk.press(desk.ask_for("block", "post", "bench", words=WORDS))
    while desk.go()["said"]["left"]:
        pass
    for one in desk.site.projects.values():
        desk.site.look(one["id"], 1, "hold")
    shape = lambda one: Image.open(io.BytesIO(base64.b64decode(one["own"].partition(",")[2]))).size  # noqa: E731
    (card,) = desk.now("page")["said"]["projects"]  # one for all of it
    assert card["title"] == "Yard" and card["designs"] == 3 and card["here"] == desk.project
    here = shape(card)

    desk.conn.execute("DELETE FROM publications")
    desk.conn.execute("DELETE FROM system_links")
    (card,) = desk.now("page")["said"]["projects"]
    assert card["title"] == "Yard" and card["designs"] == 3 and card["here"] is None and shape(card) == here
