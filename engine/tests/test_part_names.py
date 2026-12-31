"""One name for a part everywhere. `part_names.json` is also what the page has to answer: see partNames.test.ts."""

import contextlib
import json
import pathlib

from nurb import db, part_names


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
