"""Joining somebody else's system from a chat: which one somebody seems to have, what others made already, and one press onto its page."""

import contextlib
import json

import pytest
from test_others import site  # noqa: F401  (a fixture)
from test_plate import conn  # noqa: F401  (a fixture)
from test_publish_desk import HOST
from test_system_desk import Desk, cobble, library, worker  # noqa: F401  (fixtures)

from nurb import db, engine_run, joining, others, private_line, publish_desk, published, system_desk, system_joined, system_open, systems


def one(title, about="", facts=(), **more):
    return {"id": title.ljust(10, "x")[:10], "title": title, "about": about, "by": {"shown": "Maya"}, "whole": "desk", "facts": [{"name": name, "say": say} for name, say in facts], "fits": {}, **more}


GRID = one("Drawerly", "Bins on a grid of squares, for drawers.", [("Grid", "42 mm squares")])
TILES = one("Cobble", "Tiles that lock together on a desk.", [("Grid", "80 mm tiles, a hole every 20 mm")])
WALL = one("Pegs", "Holders for a slotted panel.", [("Spacing", "Every 25.4 mm"), ("Holds", "A holder slides down onto the bracket, 12 mm deep.")])
EVERY = [GRID, TILES, WALL]


@pytest.mark.parametrize("text, title, because", [
    ("A bin for AA batteries, for my drawer grid with the 42 mm squares", "Drawerly", "42 mm squares"),
    ("it has to go on my desk tiles, a hole every 20 mm", "Cobble", "a hole every 20 mm"),
    ("A cup for my desk tiles, they are 80x80 mm squares", "Cobble", "80x80 mm squares"),
    ("a holder for my panel with slots every 1 inch", "Pegs", "slots every 1 inch"),
    ("a pen cup for my Cobble tiles", "Cobble", None),
    ("A bin 84 mm wide, for the 4.2 cm squares in my drawer", "Drawerly", "4.2 cm squares"),
    ("a box with a 20 mm hole for a cable, for my desk", None, None),
    ("shelf pins every 20 mm", None, None),  # the number alone says nothing
    ("a grid of 30 mm squares for my drawer", None, None),
    ("holders for a panel, slots every 25.4 mm and every 60 mm", None, None),  # one of the two isn't theirs
    ("a cobble stone for my garden", None, None),
])
def test_a_system_is_known_by_what_somebody_says(text, title, because):
    found = joining.grid(text, EVERY)
    assert (found and (found[0]["title"], found[1])) == (title and (title, because))


def test_what_others_made_is_near_by_what_it_is_and_never_by_holder():
    rows = [{"title": title} for title in ("Headphone stand", "AA bin, lying", "AA bin, upright", "AA and AAA", "Pen cup", "Note box", "Tray", "Watch and charger dock", "Key tray")]
    near = lambda text: [one["title"] for one in joining.near(text, rows)]  # noqa: E731
    assert near("A holder for my headphones") == ["Headphone stand"]
    assert near("a bin for AA batteries") == ["AA bin, lying", "AA bin, upright", "AA and AAA"]
    assert near("Something for pens") == ["Pen cup"] and near("a dock for my watch") == ["Watch and charger dock"]
    assert near("A holder for my scissors") == [] and near("a small tray") == [] and near("Make it bigger") == []


def test_it_asks_once_and_the_site_never_hears_what_for(site, conn, monkeypatch):  # noqa: F811
    monkeypatch.setattr(systems, "OPEN", True)
    monkeypatch.setattr(joining, "KEPT", 0)
    id = site.put_up("tiles", "maya", "Maya Okafor")
    cup = site.put_up("cup", "ben", "Ben Carter", title="Pen cup", **{"for": {"system": id, "fits": {"foot": 1, "edge": 1}}})
    old = site.put_up("cup", "ben", "Ben Carter", title="Pen jar", **{"for": {"system": id, "fits": {"foot": 1}}})
    paths, real = [], others._ask
    monkeypatch.setattr(others, "_ask", lambda host, path: (paths.append(path), real(host, path))[1])
    ask = joining.answers(lambda: contextlib.nullcontext(conn))
    about = {"host": site.host}
    assert [(row["title"], row["parts"], row["people"]) for row in ask["systems"](about)["systems"]] == [("Cobble", 3, 2)]
    assert ask["systems"]({**about, "words": "shelves"}) == {"systems": [], "all": 1}

    project = db.create_project(conn, "New part", folder=False)
    said = {**about, "project": project, "text": "a cup for my pens, for the 80 mm tiles on my desk"}
    asked = ask["joining"](said)
    assert (asked["kind"], asked["system"]["id"], asked["because"]) == ("grid", id, "80 mm tiles")
    ask["joined"]({"project": project, "no": [id]})
    assert ask["joining"](said) is None  # "No" is the end of it in this chat
    assert ask["joining"]({**said, "project": db.create_project(conn, "New part", folder=False)})["kind"] == "grid"

    got = others.questions(lambda: contextlib.nullcontext(conn))["take"]({**about, "id": id, "version": 1, "how": "make"})
    # Whose parts are there never decides what comes into the library.
    assert {row["name"] for row in db.parts_of(conn, got["project_id"])} == {"system", "tile", "fit_test"}
    all_ = others.questions(lambda: contextlib.nullcontext(conn))["take"]({**about, "id": id, "version": 1, "how": "all"})
    assert {row["name"] for row in db.parts_of(conn, all_["project_id"])} == {"system", "tile", "fit_test"}
    wish = {**said, "project": got["project_id"], "text": "something for my pens"}
    asked = ask["joining"](wish)
    assert asked["kind"] == "made" and {(one["id"], one["by"]["shown"]) for one in asked["parts"]} == {(cup, "ben"), (old, "ben")}
    ask["joined"]({"project": got["project_id"], "seen": [cup]})
    assert [one["id"] for one in ask["joining"](wish)["parts"]] == [old]
    ask["joined"]({"project": got["project_id"], "seen": [old]})
    assert ask["joining"](wish) is None
    assert all("pen" not in path and "tile" not in path for path in paths)
    monkeypatch.setattr(others, "_ask", lambda host, path: (_ for _ in ()).throw(private_line.No("offline", "offline")))
    assert ask["joining"]({**said, "project": db.create_project(conn, "New part", folder=False)}) is None  # and the message just goes
    monkeypatch.setattr(systems, "OPEN", False)
    assert ask["joining"](said) is None and ask["systems"](about)["all"] == 0


# --- one press ------------------------------------------------------------------


@pytest.fixture
def ben(cobble):  # noqa: F811
    """Ann makes parts for Cobble, which is Maya's and public. The pen cup and the tray are her own."""
    system_desk._ready.clear(), publish_desk._held.clear()  # each test has the same ids
    desk = Desk(*cobble)
    desk.press(desk.ask_for())
    desk.through()
    (theirs,) = desk.site.projects
    desk.site.person("maya", "her laptop")
    desk.site.projects[theirs]["by"] = "maya"
    desk.theirs = theirs
    for name in ("tile", "fit_test"):
        db.add_origin(desk.conn, desk.ids()[name], {"host": "people.test", "id": theirs, "version": 1, "title": "Cobble", "name": "Maya", "license": "CC-BY-4.0"})
    system_desk.link(desk.conn, desk.project, HOST, theirs, "other", title="Cobble", name="Maya", version=1, license="CC-BY-4.0", files=system_desk._shared(desk.conn, desk.project))
    return desk


def add(desk, name="pen_cup"):
    part = desk.ids()[name]
    return desk.now("system-add", project=desk.project, part=part, build=db.latest_ok_run(desk.conn, part)["id"], shown="Ann Lee", who="account of ann")


def page_first(desk, name="tray"):
    """The first part goes the long way, after its page."""
    part = desk.ids()[name]
    run = db.latest_ok_run(desk.conn, part)
    publish_desk.ready(desk.conn, db_part(desk, part), run)
    publish_desk.keep(part, {"title": "Tray", "license": "CC-BY-4.0", "built": False})
    mark = publish_desk.pack(desk.conn, part, run["id"], system=desk.theirs)
    assert desk.press(desk.look("publish", part=part, mark=mark)) == {"done": True}
    return part


def db_part(desk, id):
    return desk.conn.execute("SELECT * FROM parts WHERE id = ?", (id,)).fetchone()


def said(desk, title):
    return next(version["read"].said for one in desk.site.projects.values() for version in one["versions"].values() if version["read"].said["title"] == title)


def test_the_page_comes_first_and_then_one_press_is_enough(ben):
    assert add(ben)["code"] == "show_page" and len(ben.site.projects) == 1  # nothing reached the site
    page_first(ben)
    tray = said(ben, "Tray")
    assert tray["for"] == {"system": ben.theirs, "fits": {"foot": 1}, "say": "4 × 2 holes"} and tray["from"] == [{"id": ben.theirs, "version": 1}]
    assert ben.state()["theirs"]["one_press"] is True
    assert add(ben)["said"]["left"] == 1
    ben.through()
    assert said(ben, "Pen cup")["for"]["system"] == ben.theirs and ben.state()["parts"][ben.ids()["pen_cup"]]["state"] == "public"
    assert ben.state()["new"] == []


def test_the_site_can_ask_for_the_page_and_nothing_is_lost(ben, monkeypatch):
    page_first(ben)
    add(ben)
    monkeypatch.setattr(ben.site, "_knows_the_page", lambda who: False)
    told = ben.go()["said"]
    assert told["page"] == [ben.ids()["pen_cup"]] and not told["left"] and not any(version["state"] == "checking" for one in ben.site.projects.values() for version in one["versions"].values() if version["read"].said["title"] == "Pen cup")


def beside(line):
    """The pen cup with one more line above it."""
    return lambda source: source.replace("@part\ndef pen_cup(", f"{line}\n\n\n@part\ndef pen_cup(", 1)


@pytest.mark.parametrize("change, why", [
    (beside('WHOSE = "Anna\'s desk"'), "name"),
    (beside('WHERE = "12 Elm Street"'), "address"),
    (beside('WHO = "ann@example.com"'), "exposed"),
    (beside('SAYS = "the two brushes that grandpa left me"'), "chat"),
    (lambda source: "# Copyright Tom Okonkwo, MIT license\n\n" + source, "name"),  # a comment that packing leaves in
    (beside("ANNA_WIDTH = 3.0"), "name"),
])
def test_what_is_private_shows_the_page(ben, change, why):
    part = ben.ids()["pen_cup"]
    db.add_message(ben.conn, ben.project, "user", "A cup for the two brushes that grandpa left me", {})
    source = change(db_source(ben, part))
    db.add_revision(ben.conn, part, source)
    _, told = engine_run.run_build(ben.conn, part)
    assert told["error"] is None, told["error"]
    page_first(ben)
    answer = add(ben)
    assert (answer["code"], answer["no"]) == ("show_page", system_joined.WHY[why])


def test_what_stands_in_their_file_is_looked_at_too(ben):
    page_first(ben)
    module = next(row for row in db.parts_of(ben.conn, ben.project) if row["name"] == "system")
    db.add_revision(ben.conn, module["id"], module["source"] + '\n\nWHOSE = "for Anna"\n')
    _, told = engine_run.run_build(ben.conn, ben.ids()["pen_cup"])
    assert told["error"] is None, told["error"]
    assert add(ben)["no"] == system_joined.WHY["name"]


@pytest.mark.parametrize("text, why", [
    ("For Anna", "name"), ("ANNA", "name"), ("my son Tom", "name"), ("Müller’s cup", "name"), ("anna cup", "name"), ("The cup of Okonkwo", "name"),
    ("12 elm street", "address"), ("221B Baker Street", "address"), ("Hoofdstraat 12", "address"), ("Musterstraße 4", "address"),
    ("Pen cup", None), ("Pen cup, wide", None), ("AA bin, lying", None), ("USB hub holder", None), ("Watch and charger dock", None), ("Tray for 12 pens", None), ("A stand 40 mm wide", None),
])
def test_a_title_with_a_name_or_a_place_in_it(ben, text, why):
    part = ben.ids()["pen_cup"]
    system_desk.ready(ben.conn, ben.project, part)
    assert system_joined.stands_out(ben.conn, system_desk._ready[ben.project][part], system_desk.other(ben.conn, ben.project), "Ann Lee", {"title": text}) == why


def test_a_press_counts_only_for_what_was_on_the_screen(ben):
    page_first(ben)
    part = ben.ids()["pen_cup"]
    seen = db.latest_ok_run(ben.conn, part)["id"]
    db.add_revision(ben.conn, part, beside("MORE = 1.0")(db_source(ben, part)))
    _, told = engine_run.run_build(ben.conn, part)
    assert told["error"] is None, told["error"]
    assert ben.now("system-add", project=ben.project, part=part, build=seen, shown="Ann Lee", who="account of ann")["code"] == "changed"
    db.add_revision(ben.conn, part, beside("MORE = 2.0")(db_source(ben, part)).replace("MORE = 1.0\n", "", 1))  # written and not built yet
    assert add(ben)["code"] == "changed"


def db_source(desk, id):
    return next(row["source"] for row in db.parts_of(desk.conn, desk.project) if row["id"] == id)


def test_a_photo_or_words_on_it_show_the_page(ben):
    part = ben.ids()["pen_cup"]
    system_desk.ready(ben.conn, ben.project, part)
    had, link = system_desk._ready[ben.project][part], system_desk.other(ben.conn, ben.project)
    out = lambda shown="Ann Lee", **words: system_joined.stands_out(ben.conn, had, link, shown, words)  # noqa: E731
    assert out() is None and out(title="Pen cup") is None
    assert out(photos=["a"]) == "photo" and out(license="CC-BY-NC-4.0") == "terms" and out(title="Call 555-123-4567") == "exposed"
    assert out(title="Ann’s cup") == "name" and out(title="A cup for Tom") == "name" and out(about="As Lee likes it") == "name"
    had.scan = {"names": [None]}
    assert out() == "scan"


# --- a fit that changed -----------------------------------------------------------


def test_a_changed_fit_is_checked_again_and_goes_back_with_its_new_number(ben, monkeypatch):
    page_first(ben)
    assert "said" in add(ben)
    ben.through()
    assert ben.state()["theirs"]["behind"] == []
    # Maya makes the small holes a little smaller, and publishes that.
    core = ben.site.projects[ben.theirs]
    version = core["versions"][1]
    old = system_desk._shared(ben.conn, ben.project)["system"]
    foot = old.index('"foot"')
    new = old.replace("PEG = 9.0", "PEG = 8.6")[:foot] + old.replace("PEG = 9.0", "PEG = 8.6")[foot:].replace('"version": 1', '"version": 2', 1)
    raw = json.loads(version["raw"])
    raw["system"]["fits"]["foot"] = 2
    raw = json.dumps(raw).encode()
    version = core["versions"][2] = {**version, "n": 2, "raw": raw, "read": published.read(raw)}
    core["public"] = 2
    now = ben.state()
    assert now["theirs"]["behind"] == ["foot"] and not now["new"] and not now["changed"]
    assert add(ben)["code"] == "behind"
    files = {one["path"]: core["have"][one["sha256"]] for one in version["read"].said["files"]}
    design = json.loads(files["design.json"])
    design["modules"][0]["source"] = new
    monkeypatch.setattr(system_open, "_fetched", lambda host, id, n, here: ({"id": id, "version": 2, "by": {}}, version["read"].said, design))
    cup = ben.ids()["pen_cup"]
    assert "said" in ben.now("system-renew", project=ben.project, part=cup)
    now = ben.state()
    assert now["theirs"]["behind"] == [] and cup in now["changed"]
    assert add(ben)["said"]["left"] == 1
    done, _ = ben.through()
    assert [row["state"] for row in done["rows"]] == ["public"], done
    last = max((version for one in ben.site.projects.values() if one["by"] == "ann" for version in one["versions"].values() if version["read"].said["title"] == "Pen cup"), key=lambda one: one["n"])
    assert last["n"] == 2 and last["read"].said["for"]["fits"] == {"foot": 2}
    # Somebody who made how it holds their own keeps that.
    module = next(row for row in db.parts_of(ben.conn, ben.project) if row["name"] == "system")
    db.add_revision(ben.conn, module["id"], module["source"].replace("STEP = 20.0", "STEP = 21.0"))
    assert "You changed how things hold" in ben.now("system-renew", project=ben.project, part=cup)["no"]


def test_a_number_their_system_goes_by_is_part_of_how_it_holds(ben):
    link = system_desk.other(ben.conn, ben.project)
    files = json.loads(link["files"]) | {system_desk.NUMBERS: json.dumps({"hole": 9.0})}
    ben.conn.execute("UPDATE system_links SET files = ? WHERE project_id = ?", (json.dumps(files), ben.project))
    here = lambda: system_desk.as_it_came(ben.conn, system_desk.other(ben.conn, ben.project))  # noqa: E731
    db.set_measurement(ben.conn, ben.project, "hole", 9.0, "")
    db.set_measurement(ben.conn, ben.project, "brush", 7.0, "")  # one of their own
    assert here()
    db.set_measurement(ben.conn, ben.project, "hole", 9.4, "")
    assert not here()
    page_first(ben)
    assert add(ben)["code"] == "refused"


def test_whoever_signs_in_next_sends_nothing_of_the_yes_before(ben):
    page_first(ben)
    before, part = len(ben.site.projects), ben.ids()["pen_cup"]
    ben.site.person("kim", "another")
    press = lambda: ben.now("system-add", project=ben.project, part=part, build=db.latest_ok_run(ben.conn, part)["id"], shown="Ann Lee", who="account of ann")  # noqa: E731
    ben.site.sessions["laptop"] = "kim"
    assert press()["code"] == "changed"
    ben.site.sessions["laptop"] = "ann"
    assert press()["said"]["left"] == 1
    ben.site.sessions["laptop"] = "kim"  # after the press and before it is sent
    ben.go()
    assert len(ben.site.projects) == before and not any(one["by"] == "kim" for one in ben.site.projects.values())


def test_what_stands_beside_their_file_stays():
    old, new = "A = 1\n\n\ndef peg():\n    return A\n", "A = 2\n\n\ndef peg():\n    return A\n"
    assert system_joined.merged(old, new, old + "\n\ndef hook():\n    return peg()\n") == new.rstrip() + "\n\n\ndef hook():\n    return peg()\n"
    assert system_joined.merged(old, new, old) == new
    assert "@cache\ndef hook():" in system_joined.merged(old, new, old + "\n\n@cache\ndef hook():\n    return peg()\n")


def test_the_owner_hears_how_many_are_new_and_can_hide_one(ben):
    page_first(ben)
    for id, project in ben.site.projects.items():
        for n in project["versions"]:
            ben.site.look(id, n, "fine")
    tray = next(id for id, one in ben.site.projects.items() if one["by"] == "ann")
    ask = lambda request, who="her laptop": ben.site.ask(who, request)  # noqa: E731
    assert [one["id"] for one in ask(f"GET /systems/{ben.theirs}")[1]["others"]] == [tray]
    assert next(one for one in ask("GET /me/projects")[1]["projects"] if one["id"] == ben.theirs)["system"] == {"parts": 1, "new": 1}
    assert ask(f"PUT /systems/{ben.theirs}/hidden/{tray}", "laptop")[0] == 403 and ask(f"PUT /systems/{ben.theirs}/hidden/{tray}") == (200, {"hidden": True})
    assert ask(f"GET /systems/{ben.theirs}")[1]["others"] == [] and ask(f"GET /projects/{tray}", None)[0] == 200
