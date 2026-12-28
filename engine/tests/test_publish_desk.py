"""The publish screen's half in the engine: what is kept while somebody types, and the last question over the private line,
with the app's end played here and the pretend site behind it."""

import contextlib
import json
import pathlib
import threading

import people_site
import pytest
from test_packing import HOOK, built, conn, hook, shot  # noqa: F401

from nurb import db, private_line, publish_desk, published

HOST = "https://people.test"
WORDS = {"title": "Coat hook", "about": "Holds a coat.", "license": "CC-BY-4.0", "built": True}


class App:
    """What the app does at its end of the line: it asks, answers for the site, and presses."""

    def __init__(self, conn, site):
        self.site, self.offline, self.sent, self.said = site, False, [], {}

        @contextlib.contextmanager
        def library():
            yield conn

        self.line = private_line.Line(publish_desk.questions(library), publish_desk.answers(library), write=self.hears)

    def hears(self, line):
        _, back, said = line.split(" ", 2)
        said = json.loads(said)
        if "ask" not in said:
            self.said[back] = said
            return
        asks = said["ask"]
        self.sent.append(f"{asks['method']} {asks['path']}")
        body = pathlib.Path(asks["file"]).read_bytes() if "file" in asks else asks.get("json", b"")
        key = f"{'&' if '?' in asks['path'] else '?'}key={asks['key']}" if asks["key"] else ""
        status, answer = (None, None) if self.offline else self.site.ask("laptop", f"{asks['method']} {asks['path']}{key}", body)
        # The site's answer comes in on another thread, as the app's does.
        threading.Thread(target=self.line.answer, args=(json.dumps({"what": "answer", "n": said["n"], "status": status, "answer": answer}),)).start()

    def ask(self, **request):
        self.line.answer(json.dumps({"back": "one", **request}))
        return self.said.pop("one")

    def now(self, kind, **about):
        return self.ask(what="now", kind=kind, about={"host": HOST, **about})

    def look(self, kind, **about):
        return self.ask(what="look", kind=kind, about={"host": HOST, "shown": "Ann", "page": "people.test/@ann", **about})

    def press(self, seen):
        return self.ask(what="do", act="yes", ticket=seen["ticket"], words={})


@pytest.fixture
def app(conn):  # noqa: F811
    site = people_site.Site()
    site.person("ann", "laptop")
    return App(conn, site)


def opened(conn, words=WORDS):  # noqa: F811
    part, run = hook(conn)
    publish_desk.ready(conn, part, run)
    publish_desk.keep(part["id"], words)
    return part["id"], run["id"]


def test_the_words_stay_and_what_is_private_is_pointed_out(conn):  # noqa: F811
    part, run = hook(conn)
    told = publish_desk.ready(conn, part, run)
    assert told["run_id"] == run["id"] and told["files"][0]["path"] == "design.json"
    name = publish_desk.add_photo(part["id"], shot())
    found = publish_desk.keep(part["id"], {**WORDS, "about": "Questions? 555-0134", "photos": [name, "../../x"], "left": [], "other": 1})
    assert found == [{"what": "phone", "text": "555-0134", "where": "about"}]
    kept = publish_desk.draft(part["id"])
    assert kept["photos"] == [name] and "other" not in kept and b"Exif" not in publish_desk.photo(part["id"], name)
    first = publish_desk.pack(conn, part["id"], run["id"])
    publish_desk.keep(part["id"], {**kept, "title": "Hook"})
    assert publish_desk.pack(conn, part["id"], run["id"]) != first
    publish_desk.forget(part["id"])
    assert publish_desk.draft(part["id"]) == {} and publish_desk.photo(part["id"], name) is None


def test_the_page_and_its_files_can_be_looked_at(conn):  # noqa: F811
    part, run = opened(conn)
    plan = publish_desk.page(part, run)
    assert plan["prints"]["rows"][0]["name"] == "Coat hook"
    assert publish_desk.picture(part, run, f"steps/{plan['prints']['rows'][0]['picture']}.png").startswith(b"\x89PNG")
    assert publish_desk.picture(part, run, "picture.png") and publish_desk.picture(part, run, "design.json") is None
    assert publish_desk.look(part, run, "picture.png", 1)[0] == 1 and publish_desk.look(part, run, "files/print.3mf", 1) is None
    with pytest.raises(ValueError, match="changed since"):
        publish_desk.page(part, "another")


def test_nothing_is_public_before_the_press_and_the_yes_is_to_that_list(conn, app):  # noqa: F811
    part, run = opened(conn)
    mark = publish_desk.pack(conn, part, run)
    seen = app.look("publish", part=part, mark=mark)
    assert seen["shows"]["title"] == "Publish “Coat hook”?" and seen["shows"]["about"]["address"] == "people.test/@ann"
    project = app.site.projects[db.publication_of(conn, part, HOST)]
    assert (project["state"], project["versions"][1]["state"]) == ("new", "draft")
    # The words change behind the window's back: the list that is asked about is another one now.
    publish_desk.keep(part, {**WORDS, "title": "Another"})
    publish_desk.pack(conn, part, run)
    assert "changed" in app.press(seen)["no"] and project["versions"][1]["state"] == "draft"
    publish_desk.keep(part, WORDS)
    seen = app.look("publish", part=part, mark=publish_desk.pack(conn, part, run))
    assert app.press(seen) == {"done": True}
    waits = max(project["versions"])
    assert project["versions"][waits]["state"] == "checking"
    told = app.now("state", part=part)["said"]
    assert told["project"]["waiting"]["state"] == "checking" and not told["changed"]
    app.site.look(project["id"], waits, "fine")
    assert app.now("state", part=part)["said"]["project"]["shown"]


def test_an_update_and_taking_down(conn, app):  # noqa: F811
    part, run = opened(conn)
    app.press(app.look("publish", part=part, mark=publish_desk.pack(conn, part, run)))
    project = db.publication_of(conn, part, HOST)
    app.site.look(project, 1, "fine")
    assert not app.now("state", part=part)["said"]["changed"]
    db.add_revision(conn, part, HOOK.replace("width=24.0", "width=30.0"))
    assert app.now("state", part=part)["said"]["changed"] and app.now("mine")["said"][part]["changed"]
    row, run = built(conn, part)
    publish_desk.ready(conn, row, run)
    seen = app.look("publish", part=part, mark=publish_desk.pack(conn, part, run["id"]))
    assert seen["shows"]["title"] == "Update the page?" and "everybody sees the old one" in json.dumps(seen["shows"])
    app.press(seen)
    app.now("call-off", part=part, project=project, version=2)
    assert app.site.projects[project]["versions"][2]["state"] == "gone" and app.site.projects[project]["state"] == "public"
    assert app.now("mine")["said"][part]["project"]["shown"]
    seen = app.look("take-down", part=part)
    assert seen["shows"]["title"] == "Take “Coat hook” down?" and app.site.projects[project]["state"] == "public"
    assert app.press(seen) == {"done": True} and app.site.projects[project]["state"] == "down"
    assert app.now("state", part=part)["said"] == {"project": None, "down": True}
    assert app.now("mine")["said"] == {}


def test_their_page_has_what_is_public_or_on_its_way_and_what_others_made(conn, app):  # noqa: F811
    assert app.now("page")["said"] == {"about": "", "projects": []} and app.now("me")["said"] == {"picture": None}
    part, run = opened(conn)
    app.press(app.look("publish", part=part, mark=publish_desk.pack(conn, part, run)))
    project = db.publication_of(conn, part, HOST)
    (waits,) = app.now("page")["said"]["projects"]
    assert waits["part"] == part and waits["project"]["waiting"]["state"] == "checking" and waits["title"] is None
    app.site.look(project, 1, "fine")
    (shown,) = app.now("page")["said"]["projects"]
    assert shown["project"]["shown"] and shown["title"] == "Coat hook" and not shown["changed"]
    app.site.person("tom", "friend")
    build = app.site.ask("friend", f"POST /projects/{project}/builds?key=1", {"version": 1, "how": "worked", "note": "Holds my coat."})[1]["id"]
    app.site.look_at_build(build, 1, "fine")
    said = app.now("builds")["said"]
    assert said["next"] is None and said["builds"][0]["note"] == "Holds my coat." and said["builds"][0]["project"]["title"] == "Coat hook"
    mine = app.site.ask("laptop", f"POST /projects/{project}/builds?key=2", {"version": 1, "how": "worked", "note": "In my hall."})[1]["id"]
    (own,) = app.now("made")["said"]["builds"]
    assert (own["id"], own["state"], own["waiting"]["state"], own["project"]["by"]["name"]) == (mine, "new", "checking", "ann")
    # Only what is on this computer has a design to open, and what is down is nowhere.
    conn.execute("DELETE FROM publications")
    assert app.now("page")["said"]["projects"][0]["part"] is None and app.now("mine")["said"] == {}
    app.site.ask("laptop", f"DELETE /projects/{project}")
    assert app.now("page")["said"]["projects"] == []


def test_no_answer_and_a_no_are_told_apart(conn, app):  # noqa: F811
    part, run = opened(conn)
    mark = publish_desk.pack(conn, part, run)
    app.offline = True
    assert app.look("publish", part=part, mark=mark)["code"] == "offline"
    app.offline, app.site.open = False, False
    assert app.look("publish", part=part, mark=mark)["code"] == "paused"
    app.site.open = True
    seen = app.look("publish", part=part, mark=mark)
    app.offline = True
    assert app.press(seen)["code"] == "offline"
    assert publish_desk.draft(part)["title"] == "Coat hook"


def test_nothing_goes_without_a_license(conn):  # noqa: F811
    part, run = opened(conn, {"title": "Coat hook"})
    with pytest.raises(published.Refused) as why:
        publish_desk.pack(conn, part, run)
    assert why.value.code == "license"
