"""Where a project came from is remembered, and stays with what came in."""

import pytest
from test_sync import both_ways, computers, folder, pair, tick  # noqa: F401  (the two computers are fixtures there)

from nurb import db
from nurb import folder as door
from nurb import share

SLAB = "from nurb import *\n\n\n@part\ndef slab(width=20.0):\n    return Box(width, 10, 2)\n"
CLIP = SLAB.replace("slab", "clip")
SHARED = {"format": 1, "name": "slab", "title": "Wide slab", "source": SLAB, "parts": [{"name": "clip", "source": CLIP}]}
TOM = {"host": "nurb.app", "id": "k3F9xQ2mPa", "version": 2, "title": "Shelf", "name": "Tom", "license": "CC-BY-4.0"}


@pytest.fixture
def conn(tmp_path):
    return db.connect(tmp_path / "nurb.db")


def ids(conn, project_id):
    return {row["name"]: row["id"] for row in db.parts_of(conn, project_id)}


def test_a_link_leaves_a_credit_on_every_part_of_it(conn):
    project, _ = share.land(conn, SHARED, TOM)
    assert db.from_others(conn, project)
    for part_id in ids(conn, project).values():
        assert dict(db.origin_of(conn, part_id, project)) == TOM


def test_a_link_of_today_knows_its_id_and_title(conn):
    project, _ = share.land(conn, SHARED, {"host": "nurb.app", "id": TOM["id"]})
    credit = db.origin_of(conn, ids(conn, project)["slab"], project)
    assert (credit["id"], credit["title"], credit["name"], credit["license"]) == (TOM["id"], "Wide slab", None, None)


def test_what_a_link_says_of_itself_is_kept_short_and_plain(conn):
    project, _ = share.land(conn, SHARED, {**TOM, "version": True, "title": "a\nb" + "c" * 500, "name": ["Tom"]})
    credit = db.origin_of(conn, ids(conn, project)["slab"], project)
    assert credit["version"] is None and credit["name"] is None
    assert credit["title"].startswith("a bc") and len(credit["title"]) == db.NAME_LIMIT


def test_a_project_made_here_is_ones_own_and_an_imported_folder_is_not(conn, tmp_path):
    own = db.create_project(conn, "Mine")
    db.create_part(conn, own, "slab", SLAB)
    assert not db.from_others(conn, own)
    (tmp_path / "box" / "parts").mkdir(parents=True)
    (tmp_path / "box" / "parts" / "slab.py").write_text(SLAB)
    project, _ = door.import_folder(conn, tmp_path / "box")
    assert db.from_others(conn, project)
    assert db.origin_of(conn, ids(conn, project)["slab"], project) is None


def test_ones_own_link_is_ones_own_until_what_it_shows_came_from_somebody_else(conn):
    own = db.create_project(conn, "Mine")
    part = db.create_part(conn, own, "slab", SLAB)
    conn.execute("INSERT INTO shares (part_id, share_id, token, shared_at) VALUES (?, ?, 'x', ?)", (part, TOM["id"], db.now()))
    back, _ = share.land(conn, SHARED, {"host": "nurb.app", "id": TOM["id"]})
    assert not db.from_others(conn, back)
    # The same id somewhere else is another project.
    other, _ = share.land(conn, SHARED, {"host": "people-preview.nurb.app", "id": TOM["id"]})
    assert db.from_others(conn, other)
    db.add_origin(conn, own, "link", part, {"id": "another0ne"})
    again, _ = share.land(conn, SHARED, {"host": "nurb.app", "id": TOM["id"]})
    assert db.from_others(conn, again)


def test_it_goes_along_with_a_part_and_stays_where_it_was(conn):
    there, _ = share.land(conn, SHARED, TOM)
    here = db.create_project(conn, "Mine", folder=True)
    kept = db.create_part(conn, here, "own", SLAB.replace("slab", "own"))
    slab = ids(conn, there)["slab"]
    db.move_part(conn, slab, here)
    assert db.from_others(conn, here) and db.from_others(conn, there)
    assert db.origin_of(conn, slab, here)["name"] == "Tom"
    assert db.origin_of(conn, kept, here) is None
    db.move_part(conn, slab, there)
    db.move_part(conn, slab, here)
    assert conn.execute("SELECT COUNT(*) FROM origins WHERE project_id = ?", (here,)).fetchone()[0] == 1


def test_a_part_made_in_somebody_elses_project_takes_the_mark_but_no_credit(conn):
    there, _ = share.land(conn, SHARED, TOM)
    made = db.create_part(conn, there, "extra", SLAB.replace("slab", "extra"))
    here = db.create_project(conn, "Mine", folder=True)
    db.move_part(conn, made, here)
    assert db.from_others(conn, here)
    assert db.origin_of(conn, made, here) is None


def test_deleting_the_part_that_came_in_does_not_make_the_rest_ones_own(conn):
    project, _ = share.land(conn, SHARED, TOM)
    for part_id in ids(conn, project).values():
        db.create_part(conn, project, f"x{part_id[:6]}", SLAB)
        db.delete_part(conn, part_id)
    assert db.from_others(conn, project)


def test_it_reaches_the_persons_other_computers(pair):  # noqa: F811
    studio, laptop, _ = pair
    project, _ = share.land(studio.conn, SHARED, TOM)
    tick()
    both_ways(studio, laptop)
    assert db.from_others(laptop.conn, project)
    assert dict(db.origin_of(laptop.conn, ids(laptop.conn, project)["slab"], project)) == TOM
    laptop.conn.execute("UPDATE origins SET mine = 1 WHERE project_id = ?", (project,))
    tick()
    both_ways(laptop, studio)
    assert not db.from_others(studio.conn, project)
    assert db.origin_of(studio.conn, ids(studio.conn, project)["slab"], project)["name"] == "Tom"


def test_a_library_from_before_is_all_ones_own(tmp_path, monkeypatch):
    before = next(i for i, step in enumerate(db.MIGRATIONS) if callable(step) and "_add_origins" in step.__code__.co_names)
    with monkeypatch.context() as old:
        old.setattr(db, "MIGRATIONS", db.MIGRATIONS[:before])
        old.setattr(db, "add_origin", lambda *a, **k: None)
        old.setattr(db, "from_others", lambda *a: False)
        conn = db.connect(tmp_path / "old.db")
        project, _ = share.land(conn, SHARED)
        conn.close()
    conn = db.connect(tmp_path / "old.db")
    assert not db.from_others(conn, project)
