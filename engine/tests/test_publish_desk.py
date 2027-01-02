"""The publish screen's half in the engine: what is kept while somebody types, and the last question over the private line,
with the app's end played here and the pretend site behind it."""

import contextlib
import json
import pathlib
import threading

import people_site
import pytest
from test_packing import HOOK, built, conn, hook, shot  # noqa: F401

from nurb import checks, db, engine_run, private_line, project_files, publish_desk, published

HOST = "https://people.test"
WORDS = {"title": "Coat hook", "about": "Holds a coat.", "license": "CC-BY-4.0", "built": True}


class App:
    """What the app does at its end of the line: it asks, answers for the site, and presses."""

    def __init__(self, conn, site):
        self.site, self.offline, self.sent, self.said = site, False, [], {}

        @contextlib.contextmanager
        def library():
            yield conn

        self.line = private_line.Line(publish_desk.questions(library), self.hears, publish_desk.answers(library))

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
        if not self.offline:
            status, answer = people_site.through_the_app(asks["path"], status, answer, self.site.sessions.get("laptop"))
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

    def files(self):
        return [asked for asked in self.sent if asked.startswith("PUT")]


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
    # The words change behind the modal's back: the list that is asked about is another one now.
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


def test_the_files_go_while_the_question_is_read(conn, app):  # noqa: F811
    part, run = opened(conn)
    seen = app.look("publish", part=part, mark=publish_desk.pack(conn, part, run))
    assert app.files() == [] and seen["shows"]["buttons"][-1]["busy"] == "Publishing…"
    assert app.ask(what="behind", ticket=seen["ticket"]) == {"done": True}
    sent = app.files()
    project = app.site.projects[db.publication_of(conn, part, HOST)]
    assert len(sent) == len(set(sent)) > 3 and project["versions"][1]["state"] == "draft"
    assert app.press(seen) == {"done": True} and app.files() == sent and project["versions"][1]["state"] == "checking"


def test_a_yes_waits_for_the_files_and_none_goes_twice(conn, app, monkeypatch):  # noqa: F811
    part, run = opened(conn)
    seen, begun, goes_on = app.look("publish", part=part, mark=publish_desk.pack(conn, part, run)), threading.Event(), threading.Event()
    ask = app.site.ask

    def slow(who, request, body=b""):
        if request.startswith("PUT"):
            begun.set()
            assert goes_on.wait(20)
        return ask(who, request, body)

    monkeypatch.setattr(app.site, "ask", slow)
    request = {"what": "behind", "back": "two", "ticket": seen["ticket"]}
    behind = threading.Thread(target=app.line.answer, args=(json.dumps(request),))
    behind.start()
    assert begun.wait(20)
    threading.Timer(0.5, goes_on.set).start()
    assert app.press(seen) == {"done": True} and goes_on.is_set()
    behind.join(20)
    assert len(app.files()) == len(set(app.files()))


def test_not_now_ends_the_sending_and_the_next_time_goes_on_from_there(conn, app, monkeypatch):  # noqa: F811
    part, run = opened(conn)
    mark = publish_desk.pack(conn, part, run)
    seen, ask = app.look("publish", part=part, mark=mark), app.site.ask

    def leaves(who, request, body=b""):
        if request.startswith("PUT"):
            app.line.answer(json.dumps({"what": "stop", "back": "two", "ticket": seen["ticket"]}))
        return ask(who, request, body)

    monkeypatch.setattr(app.site, "ask", leaves)
    monkeypatch.setattr(private_line, "together", lambda work, each, far: [work(one) for one in each])
    app.ask(what="behind", ticket=seen["ticket"])
    begun = app.files()
    assert len(begun) == 1, "only what was on its way"
    assert "Start again" in app.press(seen)["no"], "a closed question takes no yes"
    monkeypatch.setattr(app.site, "ask", ask)
    assert app.press(app.look("publish", part=part, mark=mark)) == {"done": True}
    assert len(app.files()) == len(set(app.files())) > len(begun)
    assert list(app.site.projects[db.publication_of(conn, part, HOST)]["versions"]) == [1]


def test_files_that_failed_behind_the_question_go_with_the_yes(conn, app, monkeypatch):  # noqa: F811
    monkeypatch.setattr(publish_desk.packing, "PAUSE", 0)
    part, run = opened(conn)
    seen = app.look("publish", part=part, mark=publish_desk.pack(conn, part, run))
    app.offline = True
    assert app.ask(what="behind", ticket=seen["ticket"])["code"] == "offline"
    app.offline = False
    assert app.press(seen) == {"done": True}


def test_a_site_that_does_not_know_circuit_boards_gets_the_rest(conn, app, monkeypatch):  # noqa: F811
    part, run = opened(conn)
    zipped = (pathlib.Path(__file__).parents[2] / "docs/people/fixtures/gadget/files/circuit-board.zip").read_bytes()
    publish_desk.held(part, run).gathered.entries.append(({"path": "files/circuit-board.zip", "kind": "board", "label": "Circuit board"}, zipped))
    ask, knows = app.site.ask, False

    def older(who, what, body=b""):
        if not knows and "/versions?" in what and b'"kind":"board"' in body:
            return 422, {"error": "nurb doesn't know this kind of file.", "code": "kind", "where": "files[6]"}
        return ask(who, what, body)

    monkeypatch.setattr(app.site, "ask", older)
    mark = publish_desk.pack(conn, part, run)
    seen = app.look("publish", part=part, mark=mark)
    assert any("circuit board’s files don’t go along" in line[0][0] for line in seen["shows"]["before"])
    # Asked again about the same screen, it is the same question.
    seen = app.look("publish", part=part, mark=mark)
    assert any("circuit board’s files don’t go along" in line[0][0] for line in seen["shows"]["before"])
    assert app.press(seen) == {"done": True}
    version = app.site.projects[db.publication_of(conn, part, HOST)]["versions"][1]
    assert version["state"] == "checking" and published.fingerprint(zipped) not in " ".join(app.files())
    # Once the site knows them, they go along like any other file.
    knows = True
    app.site.look(db.publication_of(conn, part, HOST), 1, "fine")
    seen = app.look("publish", part=part, mark=publish_desk.pack(conn, part, run))
    assert not any("circuit board" in line[0][0] for line in seen["shows"]["before"])
    assert app.press(seen) == {"done": True} and published.fingerprint(zipped) in " ".join(app.files())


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
    assert app.now("page")["said"] == {"about": "", "words": None, "projects": []} and app.now("me")["said"] == {"picture": None, "waiting": None, "follows": []}
    part, run = opened(conn)
    app.press(app.look("publish", part=part, mark=publish_desk.pack(conn, part, run)))
    project = db.publication_of(conn, part, HOST)
    (waits,) = app.now("page")["said"]["projects"]
    assert waits["part"] == part and waits["project"]["waiting"]["state"] == "checking" and waits["title"] == "Coat hook" and waits["own"].startswith("data:image/png;base64,")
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


PAIR = "from nurb import *\n\n@assembly\ndef pair():\n    return [use('coat_hook'), Pos(60, 0, 0) * use('coat_hook')]\n"


@pytest.mark.parametrize("whole", [False, True], ids=["a single part", "an assembly"])
@pytest.mark.parametrize("knew", ["the same", "less"])
def test_what_an_older_nurb_built_is_built_again_and_goes_on(conn, monkeypatch, whole, knew):  # noqa: F811
    part, run = hook(conn)
    if whole:
        part, run = built(conn, db.create_part(conn, part["project_id"], "pair", PAIR))
    if knew == "less":
        conn.execute("UPDATE build_runs SET stats=json_set(stats, '$.only_the_older_one', 1), slice='{\"grams\": 4}' WHERE id=?", (run["id"],))
    run = conn.execute("SELECT * FROM build_runs WHERE id=?", (run["id"],)).fetchone()
    monkeypatch.setattr(engine_run, "_engine", lambda: "a newer nurb")
    with pytest.raises(project_files.Refused, match="changed since it was built"):
        project_files.read(conn, part, run)
    told = publish_desk.ready(conn, part, run)
    assert (told["run_id"] == run["id"]) == (knew == "the same") and told["files"]
    # It is the design as it was, to the page too, and its price is kept.
    now = db.latest_run(conn, part["id"])
    assert (now["id"], now["revision_id"], now["finished_at"], now["slice"]) == (told["run_id"], run["revision_id"], run["finished_at"], run["slice"])
    publish_desk.keep(part["id"], WORDS)
    assert publish_desk.pack(conn, part["id"], told["run_id"])
    # Once is enough, also for a page that still asks about the old one.
    monkeypatch.setattr(engine_run, "_build_as_now", lambda *_: pytest.fail("built twice"))
    publish_desk._held.clear()
    assert publish_desk.ready(conn, part, run)["run_id"] == told["run_id"]


def test_what_is_only_beside_a_design_does_not_stop_it(conn, tmp_path, monkeypatch):  # noqa: F811
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "settings"))
    monkeypatch.setattr(checks, "global_file", lambda: tmp_path / "settings" / "config.toml")
    part, run = hook(conn)
    db.create_part(conn, part["project_id"], "shelf", HOOK.replace("coat_hook", "shelf"))
    assert publish_desk.ready(conn, part, run)["files"]
    checks.global_file().parent.mkdir()
    checks.global_file().write_text("min_wall = 0.9\n")
    assert publish_desk.ready(conn, part, run)["files"]


def test_a_design_that_changed_is_not_taken_for_an_old_build(conn, monkeypatch):  # noqa: F811
    part, run = hook(conn)
    monkeypatch.setattr(engine_run, "_engine", lambda: "a newer nurb")
    real = engine_run._on_worker

    def edited(*asked):
        done = real(*asked)
        db.add_revision(conn, part["id"], HOOK.replace("70.0", "80.0"))
        return done

    monkeypatch.setattr(engine_run, "_on_worker", edited)
    with pytest.raises(project_files.Refused, match="changed since it was built"):
        publish_desk.ready(conn, part, run)
    # Asked with what it says now, the old build isn't built again: it is of another design.
    monkeypatch.setattr(engine_run, "_build_as_now", lambda *_: pytest.fail("built the old one"))
    now = conn.execute("SELECT * FROM parts WHERE id=?", (part["id"],)).fetchone()
    with pytest.raises(project_files.Refused, match="changed since it was built"):
        publish_desk.ready(conn, now, run)


def test_a_design_the_newer_nurb_can_not_build_says_why_and_keeps_its_build(conn, monkeypatch):  # noqa: F811
    part, run = hook(conn)
    monkeypatch.setattr(engine_run, "_engine", lambda: "a newer nurb")
    monkeypatch.setattr(engine_run, "_on_worker", lambda *_: {"glb_bytes": None, "error": "ValueError: too thin"})
    with pytest.raises(project_files.Refused) as why:
        publish_desk.ready(conn, part, run)
    assert "changed" not in str(why.value) and db.latest_run(conn, part["id"])["id"] == run["id"]


BENCH = pathlib.Path(__file__).parents[2] / "docs/people/fixtures/bench"


def filmed(conn, title="Coat hook"):  # noqa: F811
    """A design with a plan that has steps, and both videos of it."""
    part, run = opened(conn)
    gathered = publish_desk.held(part, run).gathered
    publish_desk.page(part, run)
    said = json.loads((BENCH / "list.json").read_text("utf-8"))
    ours = {"plan", "step"}
    gathered.entries[:] = [one for one in gathered.entries if one[0]["kind"] not in ours] + [({"path": one["path"], "kind": one["kind"]}, (BENCH / one["path"]).read_bytes()) for one in said["files"] if one["kind"] in ours]
    gathered.tools = []  # the hook's printer isn't in the bench's plan
    gathered.plan = json.loads((BENCH / "plan.json").read_text("utf-8"))
    for path in publish_desk.FILMS:
        publish_desk.add_film(part, run, path, title, (BENCH / path).read_bytes())
    return part, run


def lines(seen):
    return json.dumps(seen["shows"]["before"], ensure_ascii=False)


def kinds(part, run):
    return [one["path"] for one in published.read(publish_desk.held(part, run).packed.raw).said["files"] if one["kind"] == "film"]


def test_both_videos_go_along_unless_left_out_or_with_another_name(conn, app):  # noqa: F811
    part, run = filmed(conn)
    row = conn.execute("SELECT * FROM parts WHERE id = ?", (part,)).fetchone()
    assert publish_desk.ready(conn, row, db.latest_ok_run(conn, part))["video"] == "Coat hook"
    mark = publish_desk.pack(conn, part, run)
    assert kinds(part, run) == ["film.mp4", "film-dark.mp4"]
    seen = app.look("publish", part=part, mark=mark)
    assert "video" not in lines(seen) and app.press(seen) == {"done": True}
    # Their own wish needs no words.
    publish_desk.keep(part, WORDS | {"video": False})
    publish_desk.pack(conn, part, run, without="late")
    assert not kinds(part, run) and publish_desk.held(part, run).without is None
    publish_desk.keep(part, WORDS | {"title": "Hook"})
    publish_desk.pack(conn, part, run, without="late")
    assert not kinds(part, run)


@pytest.mark.parametrize("why,says", [("late", "isn’t done yet"), ("failed", "couldn’t make the video"), ("slow", "would take long")])
def test_without_a_video_it_is_published_all_the_same_and_said(conn, app, why, says):  # noqa: F811
    part, run = opened(conn)
    seen = app.look("publish", part=part, mark=publish_desk.pack(conn, part, run, without=why))
    assert says in lines(seen) and app.press(seen) == {"done": True}


def test_a_video_that_is_not_nurbs_is_not_kept(conn):  # noqa: F811
    part, run = opened(conn)
    for path, data in (("film.mp4", b"no video"), ("view.mp4", (BENCH / "film.mp4").read_bytes())):
        with pytest.raises(published.Refused):
            publish_desk.add_film(part, run, path, "Coat hook", data)
    assert publish_desk.film(part, run, "film.mp4") is None


def test_a_site_that_does_not_know_videos_gets_the_rest(conn, app, monkeypatch):  # noqa: F811
    part, run = filmed(conn)
    ask = app.site.ask
    monkeypatch.setattr(app.site, "ask", lambda who, what, body=b"": (422, {"error": "no", "code": "kind", "where": "files[3]"}) if "/versions?" in what and b'"kind":"film"' in body else ask(who, what, body))
    mark = publish_desk.pack(conn, part, run)
    for _ in range(2):  # asked again about the same screen, it is the same question
        seen = app.look("publish", part=part, mark=mark)
        assert "The site can’t take it yet" in lines(seen)
    assert app.press(seen) == {"done": True} and not kinds(part, run)


def test_a_refused_video_can_stay_behind_right_there(conn, app, monkeypatch):  # noqa: F811
    part, run = filmed(conn)
    ask, bad = app.site.ask, published.fingerprint((BENCH / "film.mp4").read_bytes())
    monkeypatch.setattr(app.site, "ask", lambda who, what, body=b"": (422, {"error": "The video isn't one that nurb made.", "code": "film", "where": "film.mp4"}) if what.startswith("PUT") and bad in what else ask(who, what, body))
    seen = app.look("publish", part=part, mark=publish_desk.pack(conn, part, run))
    assert app.ask(what="behind", ticket=seen["ticket"]) == {"done": True}
    then = app.press(seen)
    assert "didn’t take the video" in lines(then) and app.site.projects[db.publication_of(conn, part, HOST)]["state"] == "new"
    assert app.press(then) == {"done": True} and not kinds(part, run)


# --- a scan somebody made -----------------------------------------------------

AROUND = """from nurb import *


@part
def coat_hook():
    return show_with(Box(60, 60, 5), Pos(0, 0, 20) * scanned("mug"))
"""


def scanned(conn, source=AROUND, step=False):  # noqa: F811
    import trimesh

    project = db.create_project(conn, "Mug")
    db.set_project_file(conn, project, "objects/mug.stl", trimesh.creation.cylinder(20, 30).export(file_type="stl"))
    if step:
        db.set_project_file(conn, project, "objects/mug.step", b"ISO-10303-21;")
    return built(conn, db.create_part(conn, project, "coat_hook", source))


def sent(part, run):
    files = publish_desk.held(part["id"], run["id"]).packed.files
    return json.loads(files["design.json"]), files


def test_a_scan_stays_here_unless_it_is_left_in(conn):  # noqa: F811
    part, run = scanned(conn)
    publish_desk.keep(part["id"], WORDS)
    told = publish_desk.ready(conn, part, run, "out")
    assert told["scan"] == {"names": ["mug"], "paths": ["objects/mug.stl"], "needed": False, "in": False}
    assert (told["kind"], told["fixed"]) == ("fixed", "They can print it, but not change it") and told["help"] is None
    assert publish_desk.scan(conn, part["id"], run["id"])[:4] == b"\x89PNG"
    publish_desk.pack(conn, part["id"], run["id"])
    design, files = sent(part, run)
    assert [one["path"] for one in design["files"]] == ["meshes/snapshot.stl"] and not any(b"mug" in data for data in files.values())

    told = publish_desk.ready(conn, part, run, "in")
    assert (told["kind"], told["fixed"], told["scan"]["in"]) == ("whole", None, True)
    publish_desk.pack(conn, part["id"], run["id"])
    assert [one["path"] for one in sent(part, run)[0]["files"]] == ["objects/mug.stl"]


def test_a_model_from_a_maker_is_no_scan(conn):  # noqa: F811
    told = publish_desk.ready(conn, *scanned(conn, step=True))
    assert told["scan"] is None and told["kind"] == "whole"


def test_a_design_with_wood_needs_its_scan_and_goes_only_after_a_yes(conn):  # noqa: F811
    part, run = scanned(conn, """from nurb import *


@assembly
def coat_hook():
    board = made(Box(200, 100, 12), "sheet", "Board", material="birch plywood")
    scanned("mug")
    return [board]
""")
    publish_desk.keep(part["id"], WORDS)
    told = publish_desk.ready(conn, part, run)
    assert told["kind"] == "whole" and told["scan"]["needed"] and not told["scan"]["in"]
    with pytest.raises(project_files.Refused, match="needs your scan"):
        publish_desk.pack(conn, part["id"], run["id"])
    publish_desk.ready(conn, part, run, "in")
    assert publish_desk.pack(conn, part["id"], run["id"])


def test_the_page_says_which_scans_it_has_and_a_left_out_one_can_follow(conn, app, monkeypatch):  # noqa: F811
    part, run = scanned(conn)
    monkeypatch.setattr(publish_desk.others, "_project", lambda host, id: ({"version": version}, published.read(publish_desk.held(part["id"], run["id"]).packed.raw).said))
    monkeypatch.setattr(publish_desk.others, "_file", lambda host, said, entry: sent(part, run)[1][entry["path"]])
    for version, choice in enumerate(("out", "in"), 1):
        publish_desk.keep(part["id"], {**WORDS, "scan": choice})
        publish_desk.ready(conn, part, run, choice)
        app.press(app.look("publish", part=part["id"], mark=publish_desk.pack(conn, part["id"], run["id"])))
        app.site.look(db.publication_of(conn, part["id"], HOST), version, "fine")
        said = app.now("state", part=part["id"])["said"]
        assert said["scans"] == (["objects/mug.stl"] if choice == "in" else []) and said.get("left_scan", False) == (choice == "out")
        assert "scan" not in publish_desk.draft(part["id"]), "the next update starts on what the page has"
