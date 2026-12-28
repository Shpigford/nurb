"""Board 1 and board 2: which file somebody has, which one is on its way, and that a changed design is never taken for it."""

import contextlib
import copy

import pytest
from test_board_traces import design

from nurb import board_files, board_orders, board_read, db, own_board


@pytest.fixture
def home(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    monkeypatch.setattr(own_board, "OPEN", True)
    with contextlib.closing(db.connect()) as conn:
        project = db.create_project(conn, "Thirsty plant")
        part = db.create_part(conn, project, "thirsty_plant", "from nurb import *\n")
        yield conn, part, conn.execute("SELECT current_revision_id FROM parts WHERE id = ?", (part,)).fetchone()[0]


def test_from_the_first_file_to_the_second_board(home):
    conn, part, revision = home
    one, two = design(("air", 5, ["GP4"])), design(("air", 5, ["GP4"]), ("light", 20, ["GP5"]))
    assert board_orders.state(conn, part, one) | {"mark": 0} == {"number": 1, "mark": 0, "saved": False, "before": None, "ordered": None}
    name, data = board_orders.save(conn, part, revision, one, "Thirsty plant")
    assert name == "thirsty-plant-board-1.zip" and board_read.faults(data, one, {}, "Thirsty plant, board 1") == []
    assert board_orders.state(conn, part, one)["saved"]

    # A design that changed has no file yet, and the old one is named.
    said = board_orders.state(conn, part, two)
    assert (said["number"], said["saved"], said["before"]["number"], said["before"]["ordered"]) == (2, False, 1, False)
    assert board_orders.save(conn, part, revision, two, "Thirsty plant")[0] == "thirsty-plant-board-2.zip"

    # Back to the first design is back to board 1, and never a third.
    assert board_orders.state(conn, part, one)["number"] == 1
    board_orders.ordered(conn, part, 1, "OSH Park")
    assert board_orders.state(conn, part, one)["ordered"] == "OSH Park"
    three = design(("fan", 200, ["GP15"]))
    assert board_orders.state(conn, part, three)["before"] | {"id": 0} == {"id": 0, "number": 1, "ordered": True}, "the one on its way counts more than a newer file"
    assert board_orders.by_revision(conn, part)[revision].startswith("Board ")


def test_a_new_name_or_box_is_the_same_board(home):
    conn, part, revision = home
    one = design(("air", 5, ["GP4"]))
    board_orders.save(conn, part, revision, one, "Thirsty plant")
    other = copy.deepcopy(one)
    other["devices"]["pico"]["piece"] = "7"
    assert board_orders.state(conn, part, other)["saved"]
    assert board_orders.save(conn, part, revision, other, "Basil")[0] == "basil-board-1.zip"
    assert conn.execute("SELECT COUNT(*) FROM own_boards").fetchone()[0] == 1


def test_a_faulty_file_leaves_nothing_behind(home, monkeypatch):
    conn, part, revision = home
    real = board_files.write
    monkeypatch.setattr(board_files, "write", lambda *a: {**real(*a), "board.GBO": "M02*\n"})
    with pytest.raises(board_files.Faulty):
        board_orders.save(conn, part, revision, design(("air", 5, ["GP4"])), "x")
    assert not conn.execute("SELECT 1 FROM own_boards").fetchall()
    with pytest.raises(LookupError):
        board_orders.ordered(conn, part, 1, "OSH Park")
