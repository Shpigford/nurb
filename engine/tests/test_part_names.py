"""One name for a part everywhere. `part_names.json` is also what the page has to answer: see partNames.test.ts."""

import contextlib
import json
import pathlib
import threading
import urllib.parse

from starlette.applications import Starlette
from starlette.testclient import TestClient

from nurb import db, engine_run, mcp_server, part_names, serve


def test_a_file_name_is_said_in_plain_words():
    cases = json.loads(pathlib.Path(__file__).with_name("part_names.json").read_text())
    assert {name: part_names.spoken(name) for name in cases} == cases
    assert part_names.called({"title": "My hook", "name": "hook_scissors"}) == "My hook"


def test_a_design_says_its_title_and_a_person_has_the_last_word(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    source = 'from nurb import *\n\nTITLE = "{}"\n\n\n@part\ndef holder_calipers():\n    return Box(9, 9, 9)\n'
    with contextlib.closing(db.connect()) as conn:
        project = db.create_project(conn, "Wall", folder=True)
        part = db.create_part(conn, project, "holder_calipers", source.format("Calipers holder"))
        title = lambda: conn.execute("SELECT title FROM parts WHERE id = ?", (part,)).fetchone()[0]  # noqa: E731
        assert title() == "Calipers holder"
        db.add_revision(conn, part, source.format("Holder for calipers"))
        assert title() == "Holder for calipers"
        db.rename_part(conn, part, "holder_calipers", title="Mine")
        db.add_revision(conn, part, source.format("Another one"))
        assert title() == "Mine"
    assert part_names.given("TITLE = 3") is part_names.given("TITLE = made()") is part_names.given("x = 1") is None


def test_a_part_is_called_anything_and_everything_still_finds_it(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    design = "from nurb import *\n\n\n@{}\ndef {}():\n    return {}\n".format
    conn = db.connect(check_same_thread=False)
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")]))
    with contextlib.closing(conn):
        home, away = db.create_project(conn, "Wall", folder=True), db.create_project(conn, "Other", folder=True)
        part = db.create_part(conn, home, "bracket", design("part", "bracket", "Box(20, 10, 5)"))
        other = db.create_part(conn, home, "hook", design("part", "hook", "Box(5, 5, 5)"))
        whole = db.create_part(conn, home, "wall", design("assembly", "wall", "[use('bracket')]"))

        def call(name, which=part):
            return client.patch(f"/api/parts/{which}", json={"name": name})

        # The file's name follows words it can hold, and stays where it can't say them. The assembly follows both.
        for typed, file in (("3D printer stand", "part_3d_printer_stand"), ("Полка", "part_3d_printer_stand"), ("棚", "part_3d_printer_stand"), ("Türhaken", "turhaken"), ("Bracket", "bracket"), ("Полка 2", "bracket")):
            said = call(typed).json()
            assert (said["title"], said["name"]) == (typed, file)
            assert engine_run.run_build(conn, whole)[1]["status"] == "ok"
            saved = client.post(f"/api/parts/{part}/export", json={"format": "stl"})
            assert saved.status_code == 200 and len(saved.content) > 84
            shown = next(one for one in client.get(f"/api/projects/{home}").json()["parts"] if one["id"] == part)
            assert shown["file_name"] == (file if typed in ("Türhaken", "Bracket") else typed)
            assert f"{shown['file_name']}.stl" in urllib.parse.unquote(saved.headers["content-disposition"])
            # The AI has the name from the person, and not the file's.
            found = mcp_server.dispatch(conn, "get_project", {"project_id": home, "part_name": typed}, "")
            assert not found.is_error and f'"{file}"' in found.content[0].text

        # Other words that come out the same get a file of their own, and the same words are refused.
        assert call("Bracket!", other).json()["name"] == "bracket_2"
        for typed, why in (("полка 2", "already has a part called"), (" ", "needs a name"), ("я" * 101, "too long")):
            refused = call(typed, other)
            assert refused.status_code == 400 and why in refused.json()["error"] and "underscore" not in refused.json()["error"]

        # In another project, a file of that name is no reason to stay either.
        theirs = db.create_part(conn, away, "bracket", design("part", "bracket", "Box(1, 1, 1)"))
        db.move_design(conn, whole, away)
        assert {row["id"]: (row["name"], part_names.called(row)) for row in db.parts_of(conn, away)} == {
            theirs: ("bracket", "Bracket"), part: ("bracket_3", "Полка 2"), whole: ("wall", "Wall")
        }
        assert engine_run.run_build(conn, whole)[1]["status"] == "ok"

        # A name typed before there is a design outlives the one that the agent gives the file.
        draft, _ = db.create_draft_part(conn, home, "a shelf for")
        call("Полка", draft)
        db.adopt_draft(conn, draft, "shelf", design("part", "shelf", "Box(9, 9, 9)"))
        assert dict(conn.execute("SELECT name, title FROM parts WHERE id = ?", (draft,)).fetchone()) == {"name": "shelf", "title": "Полка"}
