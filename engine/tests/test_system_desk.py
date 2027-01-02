"""A whole system on its way to the pretend nurb.app: one yes for all of it, and nothing twice however often it is interrupted."""

import contextlib
import functools
import json
import pathlib
import time

import people_site
import pytest
from test_publish_desk import HOST, App

from nurb import db, engine_run, fit_rooms, fit_versions, others, packing, private_line, publish_desk, published, raster, share, system_desk, system_sending, system_texts, systems, variants, wholes

COBBLE = pathlib.Path(__file__).parents[1] / "examples" / "cobble"
WORDS = {"title": "Cobble", "about": "Tiles for a desk.", "license": "CC-BY-4.0", "built": True}


@pytest.fixture(scope="module")
def worker():
    """Build workers of its own: a spare one from another test was started while systems were closed, and says nothing of a fit."""
    with pytest.MonkeyPatch.context() as patch:
        patch.setenv("NURB_SYSTEMS", "1")
        patch.setattr(engine_run, "_WORKER", engine_run._EngineWorker())
        patch.setattr(engine_run, "_PARKED", type(engine_run._PARKED)())
        yield
        for one in (engine_run._WORKER, *engine_run._PARKED.values()):
            one._stop()


@pytest.fixture(scope="module")
def library(tmp_path_factory, worker):
    """Cobble, built once for all of these tests. Each test has a copy of it."""
    home = tmp_path_factory.mktemp("cobble")
    with pytest.MonkeyPatch.context() as patch:
        patch.setenv("NURB_HOME", str(home))
        patch.setenv("NURB_SYSTEMS", "1")
        patch.setattr(systems, "OPEN", True)
        with contextlib.closing(db.connect()) as conn:
            project = db.create_project(conn, "Cobble", folder=True)
            db.create_part(conn, project, "system", (COBBLE / "system.py").read_text(encoding="utf-8"), kind="module")
            # All of them are there before the first one is built: a new part in a project has the others built again.
            for part in [db.create_part(conn, project, name, (COBBLE / f"parts/{name}.py").read_text(encoding="utf-8")) for name in ("fit_test", "tile", "pen_cup", "tray")]:
                _, told = engine_run.run_build(conn, part)
                assert told["error"] is None, told["error"]
        # The same pictures of the same few shapes in every test, up to a second each.
        patch.setattr(share, "cutout", functools.cache(share.cutout))
        patch.setattr(raster, "render", functools.cache(raster.render))
        yield home, project


@pytest.fixture
def cobble(library, tmp_path, monkeypatch):
    import sqlite3

    home, project = library
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    monkeypatch.setenv("NURB_SYSTEMS", "1")
    monkeypatch.setattr(systems, "OPEN", True)
    with contextlib.closing(db.connect()) as conn:
        file = next(home.glob("*.db"), None) or next(home.rglob("*.db"))
        with contextlib.closing(sqlite3.connect(file)) as was:
            was.backup(conn)
        yield conn, project


class Desk(App):
    """The app with the pieces for a system."""

    def __init__(self, conn, project):
        site = people_site.Site()
        site.person("ann", "laptop")
        super().__init__(conn, site)
        library = lambda: contextlib.nullcontext(conn)  # noqa: E731
        self.line = private_line.Line(publish_desk.questions(library) | system_sending.questions(library), self.hears, publish_desk.answers(library) | system_sending.answers(library))
        self.conn, self.project = conn, project

    def ids(self):
        return {row["name"]: row["id"] for row in db.parts_of(self.conn, self.project) if row["kind"] == "part"}

    def ask_for(self, *names, whole=True, words=WORDS):
        ids = self.ids()
        system_desk.keep(self.project, words)
        parts = [ids[name] for name in names]
        first = [one.row["id"] for one in system_desk.parts_of(self.conn, self.project, system_desk._of(self.conn, self.project))[1]] if whole else []
        for id in (*parts, *first):
            system_desk.ready(self.conn, self.project, id)
        stamp = system_desk.stamp(self.conn, self.project, [*parts, *first], system_desk.draft(self.project))
        return self.look("publish-system", project=self.project, parts=parts, whole=whole, stamp=stamp)

    def go(self):
        return self.now("system-go", project=self.project)

    def through(self):
        """Until all of it is sent, and then everything passes its look."""
        while (told := self.go()["said"])["left"]:
            pass
        for id, one in self.site.projects.items():
            for n, version in one["versions"].items():
                if version["state"] == "checking":
                    self.site.look(id, n, "fine")
        return self.go()["said"], told

    def state(self):
        return self.now("system", project=self.project)["said"]


@pytest.fixture
def desk(cobble):
    system_desk._ready.clear()  # every test has a copy of the same library, with the same ids
    system_desk._asked.clear()
    publish_desk._held.clear()
    return Desk(*cobble)


def said_of(desk, title):
    return next(one["versions"][max(one["versions"])]["read"].said for one in desk.site.projects.values() if one["versions"][max(one["versions"])]["read"].said["title"] == title)


def test_one_yes_for_all_of_it_and_nothing_before(desk):
    seen = desk.ask_for("pen_cup", "tray")
    assert seen["shows"]["title"] == "Publish Cobble and 2 parts?" and desk.files() == []
    assert [one["state"] for one in desk.site.projects.values()] == ["new"] and not next(iter(desk.site.projects.values()))["versions"]
    assert desk.press(seen) == {"done": True} and desk.files() == []
    assert [row["state"] for row in desk.state()["going"]["rows"]] == ["next"] * 3
    done, _ = desk.through()
    assert [(row["title"], row["state"]) for row in done["rows"]] == [("Cobble", "public"), ("Pen cup", "public"), ("Tray", "public")]
    system, cup = said_of(desk, "Cobble"), said_of(desk, "Pen cup")
    id = next(iter(desk.site.projects))
    assert system["system"]["whole"] == "desk" and system["system"]["fits"] == {"edge": 1, "foot": 1} and "size_mm" not in system
    assert [(one["name"], one.get("test")) for one in system["system"]["first"]] == [("The test print", True), ("Tile", None)]
    assert cup["for"] == {"system": id, "fits": {"foot": 1}, "say": "2 × 2 holes"} and cup["license"] == "CC-BY-4.0" and cup["built"] is False
    now = desk.state()
    assert now["project"]["shown"] and set(now["parts"]) == {desk.ids()["pen_cup"], desk.ids()["tray"]} and not (now["new"] or now["changed"] or now["whole"])


def test_what_comes_first_is_as_public_as_its_system(desk):
    # The tile had a page of its own before, which stays there as it was.
    tile = desk.conn.execute("SELECT * FROM parts WHERE id = ?", (desk.ids()["tile"],)).fetchone()
    run = db.latest_ok_run(desk.conn, tile["id"])
    publish_desk.ready(desk.conn, tile, run)
    publish_desk.keep(tile["id"], {**WORDS, "title": "Tile"})
    desk.press(desk.look("publish", part=tile["id"], mark=publish_desk.pack(desk.conn, tile["id"], run["id"])))
    (address,) = desk.site.projects
    desk.site.look(address, 1, "fine")
    desk.press(desk.ask_for("pen_cup"))
    assert desk.ids()["fit_test"] not in desk.now("mine")["said"]
    desk.through()
    mine, system = desk.now("mine")["said"], desk.state()["project"]["id"]
    assert {name: mine[id]["project"]["id"] == system for name, id in desk.ids().items() if id in mine} == {"tile": True, "fit_test": True, "pen_cup": False}
    assert not any(one["changed"] for one in mine.values()) and all(one["project"]["shown"] for one in mine.values())


def test_the_design_of_the_system_opens_with_what_every_part_shares(desk):
    desk.press(desk.ask_for("pen_cup"))
    desk.through()
    (project, *_) = desk.site.projects.values()
    listed = project["versions"][1]["read"].said["files"]
    files = {one["path"]: project["have"][one["sha256"]] for one in listed}
    design = json.loads(files["design.json"])
    assert (design["format"], design["name"], [one["name"] for one in design["parts"]], [one["name"] for one in design["modules"]]) == (6, "tile", ["fit_test"], ["system"])
    everything = b"".join(files.values())
    assert b"rooms.toml" not in everything and str(pathlib.Path.home()).encode() not in everything
    assert {"steps/tile.png", "steps/fit-test.png", "files/tile.3mf", "files/fit-test.3mf"} <= set(files) and "plan.json" not in files


def test_it_goes_on_after_the_network_was_gone_and_after_a_restart(desk):
    desk.press(desk.ask_for("pen_cup", "tray"))
    ask, gone = desk.site.ask, [3, 7, 9, 16]

    def shaky(session, request, body=b""):
        """The answer to some requests gets lost, after the site did what was asked."""
        gone[:] = [n - 1 for n in gone]
        answer = ask(session, request, body)
        return (None, None) if 0 in gone else answer

    desk.site.ask = shaky
    offline = 0
    for _ in range(12):
        told = desk.go()
        offline += "no" in told
        system_desk._asked.clear(), system_desk._ready.clear()  # nurb was closed
        if "said" in told and not told["said"]["left"]:
            break
    assert offline >= 1
    desk.site.ask = ask
    done, _ = desk.through()
    assert [row["state"] for row in done["rows"]] == ["public"] * 3
    assert len(desk.site.projects) == 3 and all(len(one["versions"]) == 1 for one in desk.site.projects.values())
    assert not system_sending._folder(desk.project).exists()


def test_what_the_site_refuses_is_named_and_the_rest_goes(desk):
    desk.press(desk.ask_for("pen_cup", "tray"))
    ask = desk.site.ask
    desk.site.ask = lambda session, request, body=b"": (422, {"code": "big", "error": "This is too big."}) if b'"title":"Pen cup"' in bytes(body if isinstance(body, bytes) else b"") else ask(session, request, body)
    done, _ = desk.through()
    assert [(row["state"], row["why"]) for row in done["rows"]] == [("public", None), ("failed", "This is too big."), ("public", None)]


def test_the_rest_can_be_stopped(desk, monkeypatch):
    monkeypatch.setattr(system_sending, "AT_ONCE", 1)
    desk.press(desk.ask_for("pen_cup", "tray"))
    desk.go()
    told = desk.now("system-stop", project=desk.project)["said"]
    assert [row["title"] for row in told["rows"]] == ["Cobble"] and len(desk.site.projects) == 1


def test_two_new_parts_later_and_a_part_that_was_public_before(desk):
    # The tray had a page of its own before there was a system.
    tray = desk.conn.execute("SELECT * FROM parts WHERE id = ?", (desk.ids()["tray"],)).fetchone()
    run = db.latest_ok_run(desk.conn, tray["id"])
    publish_desk.ready(desk.conn, tray, run)
    publish_desk.keep(tray["id"], {**WORDS, "title": "Tray"})
    desk.press(desk.look("publish", part=tray["id"], mark=publish_desk.pack(desk.conn, tray["id"], run["id"])))
    (address,) = desk.site.projects
    desk.site.look(address, 1, "fine")
    desk.press(desk.ask_for())
    desk.through()
    assert set(desk.state()["new"]) == {desk.ids()["pen_cup"], tray["id"]} and desk.state()["apart"] == [tray["id"]]
    seen = desk.ask_for("pen_cup", "tray", whole=False)
    assert seen["shows"]["title"] == "Add 2 parts to Cobble’s page?" and "stays as it is" in json.dumps(seen["shows"])
    desk.press(seen)
    before = len(desk.site.projects)
    desk.through()
    # The same address, with a second version that says what it is for.
    assert len(desk.site.projects) == before + 1 and desk.site.projects[address]["public"] == 2
    assert desk.site.projects[address]["versions"][2]["read"].said["for"]["fits"] == {"foot": 1}
    assert not desk.state()["new"]
    system_desk.keep(desk.project, {**WORDS, "out": [desk.ids()["pen_cup"]]})


def test_a_new_version_of_a_fit_takes_everything_with_it(desk, monkeypatch):
    desk.press(desk.ask_for("pen_cup", "tray"))
    desk.through()
    of = fit_versions.of
    monkeypatch.setattr(fit_versions, "of", lambda conn, project, fit, said, mark: 2 if fit == "foot" else of(conn, project, fit, said, mark))
    now = desk.state()
    assert now["fits"] == ["foot"] and now["whole"] and set(now["changed"]) == {desk.ids()["pen_cup"], desk.ids()["tray"]}


def test_the_picture_keeps_every_part_when_only_what_comes_first_goes_again(desk, monkeypatch):
    desk.press(desk.ask_for("pen_cup", "tray"))
    desk.through()
    drawn, public = [], wholes.public
    monkeypatch.setattr(wholes, "public", lambda conn, project, ids, runs: drawn.append((set(ids), set(runs))) or public(conn, project, ids, runs))
    system_desk._ready.clear()  # nurb was closed since, and only the test print and the tile are got ready again
    desk.press(desk.ask_for())
    ids = desk.ids()
    assert drawn[0] == ({ids[name] for name in ("fit_test", "tile", "pen_cup", "tray")},) * 2


def test_a_shared_file_changes_only_the_parts_that_come_out_another_way(desk):
    desk.press(desk.ask_for("pen_cup", "tray"))
    desk.through()
    shared = next(row for row in db.parts_of(desk.conn, desk.project) if row["name"] == "system")
    ids = desk.ids()

    def says(source):
        db.add_revision(desk.conn, shared["id"], source)
        for name in ("pen_cup", "tray"):
            assert engine_run.run_build(desk.conn, ids[name])[1]["error"] is None
        return set(desk.state()["changed"])

    assert says(shared["source"] + "\nLABEL = 3\n") == set()
    # And one's own code is one, also when it comes out the same.
    cup = desk.conn.execute("SELECT r.source FROM parts p JOIN part_revisions r ON r.id = p.current_revision_id WHERE p.id = ?", (ids["pen_cup"],)).fetchone()["source"]
    db.add_revision(desk.conn, ids["pen_cup"], cup + "\n# mine\n")
    assert says(shared["source"] + "\nLABEL = 4\n") == {ids["pen_cup"]}


def test_saved_sizes_go_along_and_whoever_had_the_idea_is_named(desk):
    rows = {row["name"]: row for row in db.parts_of(desk.conn, desk.project)}
    idea = {"by": "Ada Hoyt", "link": "https://example.com/cobble", "label": "The video"}
    db.add_revision(desk.conn, rows["system"]["id"], rows["system"]["source"].replace('"nurb": 1,', f'"nurb": 1, "invented": {idea!r},', 1))
    own = {one["name"]: one["default"] for one in json.loads(db.latest_ok_run(desk.conn, rows["tray"]["id"])["params"])}
    name, value = next((name, value) for name, value in own.items() if type(value) is int)
    card = variants.save(rows["tray"]["card_md"] or "", "extra_wide", own | {name: value + 1})
    card = variants.save(variants.save(card, "Usual", own), "Huge", own | {name: value + 30})
    db.add_revision(desk.conn, rows["tray"]["id"], rows["tray"]["source"], card)
    for part in ("tile", "fit_test", "tray"):
        assert engine_run.run_build(desk.conn, rows[part]["id"])[1]["error"] is None
    made = system_desk.ready(desk.conn, desk.project, rows["tray"]["id"])
    assert made["sizes"] == ["Extra wide", "Usual"] and [one["what"] for one in made["missing"]] == ["Huge"] and made["missing"][0]["why"]
    desk.press(desk.ask_for("tray"))
    desk.through()
    system, tray = said_of(desk, "Cobble"), said_of(desk, "Tray")
    assert system["system"]["invented"] == idea and all("sizes" not in one for one in system["system"]["first"])
    assert [(one["path"], one["label"]) for one in tray["files"] if one["kind"] == "3mf"] == [("files/extra-wide.3mf", "Tray, Extra wide"), ("files/usual.3mf", "Tray, Usual")]


def test_taking_all_of_it_down(desk):
    desk.press(desk.ask_for("pen_cup"))
    desk.through()
    seen = desk.look("take-down-system", project=desk.project)
    assert seen["shows"]["title"] == "Take Cobble and its parts down?"
    assert desk.press(seen) == {"done": True}
    assert {one["state"] for one in desk.site.projects.values()} == {"down"}
    now = desk.state()
    assert now["project"] is None and now["down"] and not now["parts"]
    # And up again, as something new.
    desk.press(desk.ask_for("pen_cup"))
    desk.through()
    assert [one["state"] for one in desk.site.projects.values()] == ["down", "down", "public", "public"]


def test_a_part_that_does_not_go_on_stays_with_its_reason(desk):
    ids = desk.ids()
    run = db.latest_ok_run(desk.conn, ids["pen_cup"])
    desk.conn.execute("UPDATE build_runs SET findings = ? WHERE id = ?", (json.dumps([{"rule": "fit_blocked", "severity": "fail", "message": "foot: in the way.", "plain": "One foot misses its hole by 2 mm."}]), run["id"]))
    parts, first = system_desk.parts_of(desk.conn, desk.project, system_desk._of(desk.conn, desk.project))
    told = {one.row["name"]: one.told() for one in parts}
    assert told["pen_cup"]["why"] == "One foot misses its hole by 2 mm." and "foot: in the way." in told["pen_cup"]["ask"] and not told["pen_cup"]["on"]
    assert told["tray"]["why"] is None and [one.row["name"] for one in first] == ["tile", "fit_test"]


def test_a_part_for_somebody_elses_system_goes_the_same_way(desk):
    """The project came from their page: only the part made here goes, for their system, with their name in its credit."""
    site, conn = desk.site, desk.conn
    site.person("maya", "phone")
    desk.press(desk.ask_for())
    desk.through()
    (theirs,) = site.projects
    site.projects[theirs]["by"] = "maya"
    host = system_desk.netloc(HOST)
    for name in ("tile", "fit_test", "tray"):
        db.add_origin(conn, desk.ids()[name], {"host": host, "id": theirs, "version": 1, "title": "Cobble", "name": "Maya", "license": "CC-BY-4.0"})
    system_desk.link(conn, desk.project, HOST, theirs, "other", title="Cobble", name="Maya", version=1, license="CC-BY-4.0", files=system_desk._shared(conn, desk.project))
    assert desk.state()["new"] == [desk.ids()["pen_cup"]] and desk.state()["theirs"]["title"] == "Cobble"
    seen = desk.ask_for("pen_cup", whole=False)
    assert seen["shows"]["title"] == "Add “Pen cup” to Cobble’s page?"
    assert desk.press(seen) == {"done": True}
    desk.through()
    cup = said_of(desk, "Pen cup")
    assert cup["for"]["system"] == theirs and cup["from"] == [{"id": theirs, "version": 1}] and len(site.projects) == 2
    # The page has the very same print already. The list of one's own projects doesn't say that, only the project itself.
    assert "same_as" not in desk.state()["parts"][desk.ids()["pen_cup"]]
    there = {"id": "k", "address": "https://nurb.app/@maya/cup", "title": "Cup", "by": {"name": "maya", "shown": "Maya"}}
    site._same = lambda project: there
    system_sending._same.clear()
    assert desk.state()["parts"][desk.ids()["pen_cup"]]["same_as"] == there
    # Once how it holds is another one, it is no part of theirs any more.
    module = next(row for row in db.parts_of(conn, desk.project) if row["name"] == "system")
    assert not system_desk.still_theirs({"system": module["source"]}, {"system": module["source"].replace("STEP = 20.0", "STEP = 21.0")})
    assert system_desk.still_theirs({"system": module["source"]}, {"system": module["source"] + "\n\ndef hook():\n    return 1\n"})


def test_a_part_taken_down_is_no_new_one_and_still_goes_up_by_itself(desk):
    cup = desk.ids()["pen_cup"]
    desk.press(desk.ask_for("pen_cup", "tray"))
    desk.through()
    seen = desk.look("take-down", part=cup)
    assert seen["shows"]["before"][0][0][0] == "It leaves Cobble’s page at once."
    desk.press(seen)
    now = desk.state()
    assert not now["new"] and now["rest"] == [cup] and now["project"]["state"] == "public" and list(now["parts"]) == [desk.ids()["tray"]]
    words = system_desk.draft(desk.project)
    desk.press(desk.ask_for("pen_cup", whole=False, words=words))
    desk.through()
    assert cup in desk.state()["parts"] and not desk.state()["rest"] and not system_desk.draft(desk.project)["out"]


def test_only_the_question_without_the_screen_offers_to_look_first(desk):
    acts = lambda seen: [one["act"] for one in seen["shows"]["buttons"]]  # noqa: E731
    seen = desk.ask_for("pen_cup")
    assert acts(seen) == ["leave", "yes"]
    desk.press(seen)
    desk.through()
    ids = desk.ids()
    system_desk.ready(desk.conn, desk.project, ids["tray"])
    stamp = system_desk.stamp(desk.conn, desk.project, [ids["tray"]], system_desk.draft(desk.project))
    assert acts(desk.look("publish-system", project=desk.project, parts=[ids["tray"]], whole=False, short=True, stamp=stamp)) == ["look", "yes"]


def test_nobodys_own_fit_goes_along(desk, monkeypatch):
    """What somebody found out on their printer is in none of the files, however their parts were built last."""
    conn, ids = desk.conn, desk.ids()
    files = lambda seen: {row.title: {path: published.fingerprint(data) for path, data in row.packed.files.items() if not path.endswith((".png", ".pdf"))} for row in system_desk._asked[desk.project][2]}  # noqa: E731
    before = files(desk.ask_for("pen_cup"))
    monkeypatch.setattr(fit_rooms, "_machine", lambda conn, project_id, part=None: ("bambu-a1", "pla", "0.4"))
    with db.transaction(conn):
        conn.execute("INSERT INTO rooms (id, project_id, fit, printer, material, nozzle, value, tries, outcome, created_at) VALUES ('r', ?, 'foot', 'bambu-a1', 'pla', '0.4', 0.4321, 0.4321, 'fits', ?)", (desk.project, db.now()))
    _, mine = engine_run.run_build(conn, ids["pen_cup"])
    assert mine["error"] is None and mine["stats"]["_rooms"]["foot"] == 0.4321
    system_desk._ready.clear()
    system_desk._asked.clear()
    publish_desk._held.clear()
    seen = desk.ask_for("pen_cup")
    assert files(seen) == before
    assert not any(b"4321" in data for row in system_desk._asked[desk.project][2] for path, data in row.packed.files.items() if path.endswith(".json"))
    # And what is public is still the same design, so nobody is asked to send it again.
    desk.press(seen)
    desk.through()
    assert not desk.state()["changed"] and not desk.state()["whole"]
    # Their own page still shows the part with their own fit.
    shown = json.loads(db.latest_ok_run(conn, ids["pen_cup"])["stats"])
    assert shown["_rooms"]["foot"] == 0.4321 and [one["fit"] for one in shown["fits"]] == ["foot"]


def test_what_somebody_said_yes_to_never_goes_up_under_another_account(desk, monkeypatch):
    monkeypatch.setattr(system_sending, "AT_ONCE", 1)
    desk.press(desk.ask_for("pen_cup", "tray"))
    desk.go()
    ann, desk.site.sessions = dict(desk.site.sessions), {}
    desk.site.person("bob", *ann)
    assert desk.go()["said"] is None and desk.state()["going"] is None
    assert {one["by"] for one in desk.site.projects.values()} == {"ann"} and len(desk.site.projects) == 1
    desk.site.sessions = ann
    desk.through()
    assert len(desk.site.projects) == 3 and {one["by"] for one in desk.site.projects.values()} == {"ann"}


def test_the_library_is_free_while_files_go_up(desk, monkeypatch):
    held = []

    @contextlib.contextmanager
    def released():
        held.append(True)
        yield
        held.pop()

    monkeypatch.setattr(engine_run, "store_released", released)
    send, seen = packing.send, []

    def sends(*args):  # beside the loop that starts them, which has the library for a moment more
        until = time.monotonic() + 5
        while not held and time.monotonic() < until:
            time.sleep(0.01)
        seen.append(bool(held))
        return send(*args)

    monkeypatch.setattr(packing, "send", sends)
    desk.press(desk.ask_for("pen_cup"))
    desk.through()
    assert seen == [True, True]


def test_a_part_or_project_deleted_in_the_middle_holds_nothing_up(desk):
    ids = desk.ids()
    desk.press(desk.ask_for("pen_cup", "tray"))
    db.delete_part(desk.conn, ids["pen_cup"])
    done, _ = desk.through()
    assert [(row["title"], row["state"]) for row in done["rows"]] == [("Cobble", "public"), ("Pen cup", "failed"), ("Tray", "public")]
    desk.press(desk.ask_for("tray"))
    db.delete_project(desk.conn, desk.project)
    assert desk.go()["said"] is None and not system_sending.of(desk.project)


def test_a_newer_version_from_another_computer_stays(desk):
    desk.press(desk.ask_for("pen_cup"))
    desk.through()
    cup = next(one for one in desk.site.projects.values() if one["versions"][1]["read"].said["title"] == "Pen cup")
    desk.press(desk.ask_for("pen_cup", whole=False))
    cup["versions"][2] = {**cup["versions"][1], "n": 2, "key": "elsewhere"}
    cup["public"] = 2
    (row,) = desk.go()["said"]["rows"]
    assert row["state"] == "failed" and "another computer" in row["why"] and cup["public"] == 2


def test_a_page_of_ones_own_keeps_its_words_and_outlives_the_system(desk):
    """The tray was public before there was a system, and is left out of it at first."""
    ids, conn = desk.ids(), desk.conn
    tray = conn.execute("SELECT * FROM parts WHERE id = ?", (ids["tray"],)).fetchone()
    publish_desk.ready(conn, tray, db.latest_ok_run(conn, tray["id"]))
    publish_desk.keep(tray["id"], {**WORDS, "title": "My lovely tray", "about": "For keys."})
    desk.press(desk.look("publish", part=tray["id"], mark=publish_desk.pack(conn, tray["id"], db.latest_ok_run(conn, tray["id"])["id"])))
    (own,) = desk.site.projects
    desk.site.look(own, 1, "fine")
    desk.press(desk.ask_for("pen_cup"))
    desk.through()
    assert desk.state()["apart"] == [tray["id"]] and tray["id"] not in desk.state()["parts"]
    # All of the system goes, and what never stood on its page stays.
    desk.press(desk.look("take-down-system", project=desk.project))
    assert desk.site.projects[own]["state"] == "public" and db.publication_of(conn, tray["id"], HOST) == own
    assert db.publication_of(conn, ids["pen_cup"], HOST) is None
    # And once it goes on that page, it is still called what its owner called it.
    desk.press(desk.ask_for("tray"))
    desk.through()
    now = desk.site.projects[own]["versions"][2]["read"].said
    assert (now["title"], now["about"], now["built"]) == ("My lovely tray", "For keys.", True) and now["for"]["fits"]


def test_an_update_from_the_parts_own_screen_leaves_it_on_the_page(desk):
    desk.press(desk.ask_for("tray"))
    desk.through()
    system = desk.state()["project"]["id"]
    tray = desk.conn.execute("SELECT * FROM parts WHERE id = ?", (desk.ids()["tray"],)).fetchone()
    run = db.latest_ok_run(desk.conn, tray["id"])
    publish_desk.ready(desk.conn, tray, run)
    publish_desk.keep(tray["id"], {**WORDS, "title": "Tray"})
    publish_desk.pack(desk.conn, tray["id"], run["id"], system=system)
    assert published.read(publish_desk._held[tray["id"]].packed.raw).said["for"] == {"system": system, "fits": {"foot": 1}, "say": "4 × 2 holes"}


BENCH = pathlib.Path(__file__).parents[2] / "docs/people/fixtures/bench"


@pytest.fixture
def filmed(desk, monkeypatch):
    """The tray has a page of its own with both videos, and a plan with steps, which only a design in pieces has."""
    ids, conn, listed = desk.ids(), desk.conn, json.loads((BENCH / "list.json").read_text("utf-8"))
    steps = [({"path": one["path"], "kind": one["kind"]}, (BENCH / one["path"]).read_bytes()) for one in listed["files"] if one["kind"] in ("plan", "step")]
    add_plan = packing.add_plan

    def with_steps(had):
        if had.plan is None and had.key.part["id"] == ids["tray"]:
            had.page, had.tools, had.plan = None, [], json.loads((BENCH / "plan.json").read_text("utf-8"))
            had.entries += steps
        return add_plan(had)

    monkeypatch.setattr(packing, "add_plan", with_steps)
    monkeypatch.setattr(others, "_file", lambda host, told, entry: (BENCH / entry["path"]).read_bytes())
    tray, run = conn.execute("SELECT * FROM parts WHERE id = ?", (ids["tray"],)).fetchone(), db.latest_ok_run(conn, ids["tray"])
    publish_desk.ready(conn, tray, run)
    publish_desk.keep(tray["id"], {**WORDS, "title": "Tray"})
    for path in publish_desk.FILMS:
        publish_desk.add_film(tray["id"], run["id"], path, "Tray", (BENCH / path).read_bytes())
    desk.press(desk.look("publish", part=tray["id"], mark=publish_desk.pack(conn, tray["id"], run["id"])))
    (own,) = desk.site.projects
    desk.site.look(own, 1, "fine")
    return own


def films(desk, project):
    said = max(desk.site.projects[project]["versions"].items())[1]["read"].said
    return [one["path"] for one in said["files"] if one["kind"] == "film"], "for" in said


def test_a_video_stays_when_its_part_joins_a_system_and_at_every_update(desk, filmed):
    seen = desk.ask_for("tray")
    assert "video" not in json.dumps(seen["shows"]["before"])
    desk.press(seen)
    desk.through()
    assert films(desk, filmed) == (["film.mp4", "film-dark.mp4"], True)
    system_desk._asked.clear()
    publish_desk._held.clear()
    desk.press(desk.ask_for("tray", whole=False))
    desk.through()
    assert films(desk, filmed) == (["film.mp4", "film-dark.mp4"], True) and desk.site.projects[filmed]["public"] == 3


def test_a_video_of_another_shape_is_made_anew_and_its_loss_is_said(desk, filmed, monkeypatch):
    tray = desk.ids()["tray"]
    monkeypatch.setattr(publish_desk, "_changed", lambda conn, part, host, told: part == tray)
    seen = desk.ask_for("pen_cup", "tray")
    assert "The video of “Tray” doesn’t go along." in json.dumps(seen["shows"]["before"], ensure_ascii=False)
    asked = lambda: desk.now("system-videos", project=desk.project, parts=[tray, desk.ids()["pen_cup"]])["said"]  # noqa: E731
    assert asked() == [{"part": tray, "title": "Tray"}]
    for path in publish_desk.FILMS:
        system_desk.add_film(desk.project, tray, path, "Tray", (BENCH / path).read_bytes())
    assert asked() == []
    seen = desk.ask_for("pen_cup", "tray")
    assert "video" not in json.dumps(seen["shows"]["before"])
    desk.press(seen)
    desk.through()
    assert films(desk, filmed) == (["film.mp4", "film-dark.mp4"], True)


def test_a_part_that_never_had_a_video_gets_none_in_a_system(desk, filmed):
    desk.site.projects.clear()
    desk.conn.execute("DELETE FROM publications")
    desk.press(desk.ask_for("tray"))
    desk.through()
    assert not any(films(desk, id)[0] for id in desk.site.projects) and desk.now("system-videos", project=desk.project, parts=[desk.ids()["tray"]])["said"] == []


def test_a_version_that_becomes_public_while_the_site_lists_them_is_public(desk, monkeypatch):
    """The site reads its projects and what waits one after the other. Between the two a version is in neither."""
    desk.press(desk.ask_for("pen_cup"))
    done, _ = desk.through()
    assert {row["state"] for row in done["rows"]} == {"public"}
    going, real = system_sending.of(desk.project), packing._asked
    for row in going["rows"]:
        row["state"] = "checking"

    def between(ask, method, path, *rest):
        told = real(ask, method, path, *rest)
        return {"projects": [{**one, "latest": 0, "waiting": None} for one in told["projects"]]} if path == "/me/projects" else told

    monkeypatch.setattr(packing, "_asked", between)
    with publish_desk._said():
        system_sending._look(desk.conn, going)
    assert [row["state"] for row in going["rows"]] == ["public", "public"]


def test_a_grid_in_a_drawer_has_squares_and_a_test_without_numbers_asks_for_none():
    steps = [{"way": (1.0, 0.0), "long": 42.0}, {"way": (0.0, 1.0), "long": 42.0}]
    fits = [{"fit": "grid", "added": True, "count": 2, "covers": [2, 1]}]
    taken = lambda whole: system_desk.takes({"whole": whole, "fits": {"grid": {"steps": steps, "follows": None, "comes": "gives"}}}, fits)  # noqa: E731
    assert (taken("drawer"), taken("desk")) == ("2 × 1 squares", "2 × 1 holes")
    said = lambda stats: system_desk.first_said(system_desk.Part({"name": "fit_test"}, {"stats": json.dumps(stats)}), None)["say"]  # noqa: E731
    foot = {"fit": "foot", "first": 1, "by": 0.05, "start": 0.2, "values": [0.3, 0.35, 0.4, 0.45, 0.5]}  # their own next test: everybody else gets the first one
    assert said({"room_steps": [foot]}) == "Print it first, and keep the number that holds without force. The files here are made for number 3. Did another one fit? Open the system in nurb and say which."
    assert "for numbers 3 and 7." in said({"room_steps": [foot, {**foot, "fit": "edge", "first": 6, "start": 0.1}]})
    assert said({"room_steps": [{key: foot[key] for key in foot if key != "start"}]}) == "Print it first, and keep the number that holds without force."
    assert said({}) == "Print it first, and try whether it goes together and apart without force."


def test_every_pin_and_key_that_holders_need_comes_first():
    steps = [{"way": (1.0, 0.0), "long": 25.4}, None]
    fits = {"hook": {"steps": steps, "follows": None}, "pin": {"steps": [None, None], "follows": None}, "key": {"steps": [None, None], "follows": None}}
    row = lambda fit, added=True: {"fit": fit, "added": added}  # noqa: E731
    parts = {"fit_test": [row("hook"), row("pin", False)], "pin": [row("pin")], "key": [row("key")], "hammer": [row("hook"), row("pin", False), row("key", False)], "bin": [row("hook")]}
    core = lambda how, first: system_desk._core([{"name": name} for name in parts], {"base": {"how": how, "part": "bin"}, "first": first, "fits": fits}, parts)  # noqa: E731
    assert core("bought", ["fit_test", "pin", "key", "hammer"]) == (["pin", "key"], ["fit_test"])
    assert core("bought", ["fit_test", "hammer", "pin"]) == (["hammer"], ["fit_test"])
    assert core("printed", ["pin", "key"])[0] == ["bin"]


def test_a_text_alone_goes_up_for_a_part_that_is_public(desk):
    """Every part's text goes along, and another one later makes that part, and no other, one that goes up again."""
    ids, conn, project = desk.ids(), desk.conn, desk.project
    assert system_texts.keep(conn, project, ids["tray"], "Holds keys. Write to walt@example.com.", drafted=True)[0]["text"] == "walt@example.com"
    assert system_texts.told(ids["tray"])["unseen"] and not system_texts.told(ids["pen_cup"])["unseen"]
    system_texts.keep(conn, project, ids["tray"], "Holds keys.", drafted=True)
    system_texts.seen(conn, project)
    assert system_texts.told(ids["tray"]) == {"about": "Holds keys.", "unseen": False, "exposed": []}
    desk.press(desk.ask_for("tray", "pen_cup"))
    desk.through()
    assert said_of(desk, "Tray")["about"] == "Holds keys." and not said_of(desk, "Pen cup").get("about")
    now = desk.state()
    assert now["texts"] == {ids["tray"]: "Holds keys.", ids["pen_cup"]: ""} and now["changed"] == []

    system_texts.keep(conn, project, ids["tray"], "Holds keys and coins.")
    assert desk.state()["changed"] == [ids["tray"]] and not desk.state()["whole"]
    desk.press(desk.ask_for("tray", whole=False))
    desk.through()
    assert said_of(desk, "Tray")["about"] == "Holds keys and coins." and desk.state()["changed"] == []
    # One that went up with a nurb from before is asked about once, and a text that is taken away again counts too.
    sent = publish_desk._read(ids["tray"], "sent.json")
    sent.pop("about")
    publish_desk._write(ids["tray"], "sent.json", sent)
    system_texts.keep(conn, project, ids["tray"], "")
    assert desk.state()["texts"][ids["tray"]] == "Holds keys and coins." and desk.state()["changed"] == [ids["tray"]]
    assert publish_desk._read(ids["tray"], "text.json")["about"] == "Holds keys and coins."


def test_a_text_changed_after_the_screen_was_made_ready_is_asked_about_again(desk):
    ids = desk.ids()
    system_desk.keep(desk.project, WORDS)
    system_desk.ready(desk.conn, desk.project, ids["tray"])
    before = system_desk.stamp(desk.conn, desk.project, [ids["tray"]], WORDS)
    system_texts.keep(desk.conn, desk.project, ids["tray"], "Another one.")
    assert system_desk.stamp(desk.conn, desk.project, [ids["tray"]], WORDS) != before


def test_what_the_ai_gets_comes_in_portions_and_without_addresses(desk, monkeypatch):
    conn, project = desk.conn, desk.project
    rows = [row for row in db.parts_of(conn, project) if row["kind"] == "part"]
    conn.execute("UPDATE part_revisions SET source = source || ? WHERE id = ?", ("\n# For walt@example.com, in /Users/walter/parts\n", rows[0]["current_revision_id"]))
    monkeypatch.setattr(system_texts, "TOGETHER", 2)
    asked = system_texts.asked(conn, project, [row["id"] for row in rows])
    assert [len(one["parts"]) for one in asked] == [2] * (len(rows) // 2) + [1] * (len(rows) % 2)
    assert {id for one in asked for id in one["parts"].values()} == {row["id"] for row in rows}
    said = json.loads(asked[0]["input"])
    assert set(said) == set(asked[0]["parts"]) and "walt" not in asked[0]["input"]
    # One long design has a portion of its own, and what doesn't fit in it is left out.
    monkeypatch.undo()
    monkeypatch.setattr(system_texts, "PORTION", 100)
    monkeypatch.setattr(system_texts, "LONGEST", 50)
    assert all(len(one["parts"]) == 1 and len(next(iter(json.loads(one["input"]).values()))["design"]) <= 50 for one in system_texts.asked(conn, project, [row["id"] for row in rows]))
