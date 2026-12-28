"""What a part was opened from is remembered, for its credit."""

import pytest
from test_sync import both_ways, computers, folder, pair, tick  # noqa: F401  (the two computers are fixtures there)

from nurb import db, share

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
    assert len(ids(conn, project)) == 2
    for part_id in ids(conn, project).values():
        assert dict(db.origin_of(conn, part_id)) == TOM


def test_a_link_of_today_knows_its_id_and_title(conn):
    project, _ = share.land(conn, SHARED, {"host": "nurb.app", "id": TOM["id"]})
    credit = db.origin_of(conn, ids(conn, project)["slab"])
    assert dict(credit) == {**TOM, "version": None, "title": "Wide slab", "name": None, "license": None}


def test_what_a_link_says_of_itself_is_kept_short_and_plain(conn):
    project, _ = share.land(conn, SHARED, {**TOM, "version": True, "title": "a\nb" + "c" * 500, "name": ["Tom"]})
    credit = db.origin_of(conn, ids(conn, project)["slab"])
    assert credit["version"] is None and credit["name"] is None
    assert credit["title"].startswith("a bc") and len(credit["title"]) == db.NAME_LIMIT


def test_without_a_host_and_an_id_there_is_nothing_to_credit(conn):
    project, _ = share.land(conn, SHARED)
    assert db.origin_of(conn, ids(conn, project)["slab"]) is None
    db.create_part(conn, project, "own", SLAB.replace("slab", "own"))
    assert db.origin_of(conn, ids(conn, project)["own"]) is None


def test_a_project_can_hold_parts_from_several_people(conn):
    there, _ = share.land(conn, SHARED, TOM)
    here, _ = share.land(conn, {"format": 1, "name": "hook", "source": SLAB.replace("slab", "hook")}, {**TOM, "host": "people-preview.nurb.app", "name": "Ann"})
    slab = ids(conn, there)["slab"]
    db.move_part(conn, slab, here)
    assert {name: db.origin_of(conn, part_id)["name"] for name, part_id in ids(conn, here).items()} == {"slab": "Tom", "hook": "Ann"}
    db.delete_part(conn, slab)
    assert db.origin_of(conn, slab) is None


def test_it_reaches_the_persons_other_computers(pair):  # noqa: F811
    studio, laptop, _ = pair
    project, _ = share.land(studio.conn, SHARED, TOM)
    tick()
    both_ways(studio, laptop)
    slab = ids(laptop.conn, project)["slab"]
    assert dict(db.origin_of(laptop.conn, slab)) == TOM
    laptop.conn.execute("DELETE FROM parts WHERE id = ?", (slab,))
    tick()
    both_ways(laptop, studio)
    assert db.origin_of(studio.conn, slab) is None
