"""The pretend board itself: what a test leaves on it ends with the test."""

import threading

import pretend_board
import pytest
from pretend_board import Board, fill

from nurb import board_copy


def running():
    return [thread for thread in threading.enumerate() if thread.name == "pretend-board"]


def holds(board):
    """A board that feeds its watchdog until its computer says something, as while nurb writes on its drive."""
    wire = board.wire()
    board_copy.quiet(wire)
    held = board_copy.held(wire)
    held.__enter__()
    return held


def test_what_runs_on_a_board_ends_with_its_test(tmp_path):
    assert running() == [], "nothing of the tests before"
    boards = [Board(fill(tmp_path / str(n))) for n in range(3)]
    kept = [holds(board) for board in boards]
    assert len(running()) == 3 == len(kept)
    assert pretend_board.end() == [] and running() == []


def test_a_board_without_its_cable_has_no_power(tmp_path):
    board = Board(fill(tmp_path / "d"))
    kept = holds(board)
    board.plugged = False
    running()[0].join(5)
    assert running() == [] and kept


@pytest.mark.parametrize("n", range(2))
def test_and_the_next_test_starts_without_it(tmp_path, n):
    """Each leaves one running, on purpose."""
    assert running() == []
    assert holds(Board(fill(tmp_path / "d"))) and len(running()) == 1
