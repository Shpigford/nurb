"""Finding other people's projects, looking at one and opening it, with the pretend site behind a real address."""

import contextlib
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import people_server
import pytest
from test_plate import conn  # noqa: F401  (a fixture)

from nurb import db, others, owned, plain, private_line, share


@pytest.fixture
def site():
    class Handler(people_server.Handler):
        site = people_server.Accounts()

    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    Handler.site.port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()
    Handler.site.host = f"http://127.0.0.1:{server.server_port}"
    yield Handler.site
    server.shutdown()
    server.server_close()


def titles(found):
    return [one["title"] for one in found["projects"]]


def test_the_newest_come_first_and_only_what_fits_the_tools_and_the_words(site, monkeypatch):
    for folder, by in (("hook", "tom"), ("box", "ines"), ("bench", "ruth"), ("riser", "ruth")):
        site.put_up(folder, by, by.capitalize())
    asked = []
    real = others._ask
    monkeypatch.setattr(others, "_ask", lambda host, path: (asked.append(path), real(host, path))[1])
    monkeypatch.setattr(people_server, "PAGE", 2)
    find = lambda **more: others.find({"host": site.host, **more})  # noqa: E731
    every = find()
    assert titles(every) == ["Desk riser", "Hall bench", "Bolt box", "Coat hook 🧥"] and every["next"] is None
    assert every["projects"][1]["by"] == {"name": "ruth", "shown": "Ruth"} and every["projects"][1]["photo"] is True
    assert others.picture(every["projects"][0]["id"], every["projects"][0]["picture"])[1] == "image/png"
    assert others.picture("nobody0000", every["projects"][0]["picture"]) is None
    # A table saw is a saw, and somebody without tools finds nothing with that box ticked.
    assert titles(find(mine=True)) == []
    owned.add(tools=[{"name": "DeWalt table saw"}, {"name": "Drill"}])
    assert titles(find(mine=True)) == ["Hall bench"]
    site.put_up("plate", "sam", "Sam")  # it says nothing of what it takes
    assert titles(find(mine=True)) == ["Hall bench"]
    assert titles(find(words="BENCH ruth")) == ["Hall bench"] and titles(find(words="spaceship")) == []
    # Nothing of it reaches the site.
    assert all(path.partition("?")[2] in ("", *(f"next={id}" for id in site.projects)) for path in asked)
    monkeypatch.setattr(others, "ENOUGH", 1)
    first = find()
    assert titles(first) == ["Shelf plate", "Desk riser"] and titles(find(next=first["next"])) == ["Hall bench", "Bolt box"]


def test_a_project_is_shown_with_its_plan_and_what_of_it_they_have(site):
    owned.add(tools=[{"name": "Circular saw"}, {"name": "Cordless drill"}])
    id = site.put_up("bench", "ruth", "Ruth Adair")
    seen = others.look({"host": site.host, "id": id})
    assert (seen["title"], seen["version"], seen["by"]["shown"]) == ("Hall bench", 1, "Ruth Adair") and seen["page"] == f"{site.host}/@ruth"
    assert seen["plan"]["cuts"][0]["sheets"][0]["picture"] == "sheet-1" and seen["have"] == ["Saw", "Drill"]  # and not the drill bits
    assert others.picture(id, seen["pictures"]["steps/sheet-1.png"])[1] == "image/png" and others.picture(id, seen["picture"])[1] == "image/jpeg"
    # Without a plan it is told by its list.
    bare = others.look({"host": site.host, "id": site.put_up("box", "ines", "Ines")})
    assert bare["plan"] is None and bare["pieces"] and bare["tools"] == ["Laser cutter"]
    site.desk(id, "hide")
    with pytest.raises(private_line.No, match="isn’t there any more"):
        others.look({"host": site.host, "id": id})


@pytest.mark.parametrize("one_click", [True, False])
def test_open_makes_a_copy_that_asks_only_when_it_has_to(conn, site, monkeypatch, one_click):  # noqa: F811
    monkeypatch.setattr(plain, "one_click", lambda design: one_click)

    @contextlib.contextmanager
    def library():
        yield conn

    take = others.questions(library)["take"]
    id = site.put_up("bench", "ruth", "Ruth Adair")
    made = take({"host": site.host, "id": id, "version": 1})
    project = db.get_project(conn, made["project_id"])
    assert project["needs_approval"] == (db.ONLY_BEHIND_WALLS if one_click else 1)
    part = next(row for row in db.parts_of(conn, made["project_id"]) if row["name"] == made["part"])
    credit = dict(db.origin_of(conn, part["id"]))
    assert (credit["id"], credit["version"], credit["name"], credit["license"]) == (id, 1, "Ruth Adair", "CC-BY-NC-4.0")
    # A thing in several pieces is called what it was called in the list, too.
    air = take({"host": site.host, "id": site.put_up("gadget", "sam", "Sam"), "version": 1})
    assert db.get_project(conn, air["project_id"])["name"] == "Room air"
    assert next(row["title"] for row in db.parts_of(conn, air["project_id"]) if row["name"] == air["part"]) == "Room air"
    # What arrives has to be what the list names, and what is gone can't be opened.
    count = lambda: conn.execute("SELECT count(*) FROM projects").fetchone()[0]  # noqa: E731
    before = count()
    design = next(one["sha256"] for one in site.projects[id]["versions"][1]["read"].said["files"] if one["kind"] == "design")
    site.projects[id]["have"][design] = b"{}"
    with pytest.raises(private_line.No, match="in one piece"):
        take({"host": site.host, "id": id, "version": 1})
    site.take_down("ruth", b"", id)
    with pytest.raises(private_line.No, match="isn’t there any more"):
        take({"host": site.host, "id": id, "version": 1})
    assert count() == before


def test_only_the_sites_own_word_makes_it_a_link_from_before(site, monkeypatch):
    why = lambda id: pytest.raises(private_line.No, others.look, {"host": site.host, "id": id}).value.code  # noqa: E731
    id = site.put_up("bench", "ruth", "Ruth Adair")
    assert others.look({"host": site.host, "id": id})["title"] == "Hall bench"
    assert why("nobody0000") == "unknown"
    site.take_down("ruth", b"", id)
    assert why(id) == "gone"
    # A page that isn't the site's answer says nothing about it.
    monkeypatch.setattr(others, "_says", lambda _: None)
    assert why("nobody0000") == "gone"


@pytest.mark.parametrize("project", [None, "QJFRdg4NEq/3"])
def test_a_link_that_became_a_project_is_not_opened_without_its_credit(monkeypatch, project):
    class Answer(BaseHTTPRequestHandler):
        def do_GET(self):
            self.send_response(200)
            if project:
                self.send_header("Nurb-Project", project)
            self.end_headers()
            self.wfile.write(b'{"name": "bench"}')

        def log_message(self, *_):
            pass

    server = ThreadingHTTPServer(("127.0.0.1", 0), Answer)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    monkeypatch.setattr(share, "HOST", f"http://127.0.0.1:{server.server_port}")
    try:
        # A nurb that knows no projects opens it as the link it was.
        assert share.fetch("nurb://open/SckGVebnAF") == {"name": "bench"}
        if project:
            with pytest.raises(share.ShareError, match="Open it once more"):
                share.fetch("nurb://open/SckGVebnAF", projects=True)
        else:
            assert share.fetch("nurb://open/SckGVebnAF", projects=True) == {"name": "bench"}
    finally:
        server.shutdown()
        server.server_close()


def test_pictures_come_only_from_a_safe_address():
    with pytest.raises(private_line.No):
        others._get("https://nurb.app", "http://127.0.0.1:80/x", 10)
    with pytest.raises(private_line.No):
        others._get("https://nurb.app", "file:///etc/hosts", 10)
