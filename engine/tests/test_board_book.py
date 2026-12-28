"""What nurb knows of each kind of board."""

import subprocess
import sys

import pytest

from nurb import board_book
from nurb.board_book import BOARDS


@pytest.mark.parametrize("kind", BOARDS)
def test_a_record_holds_together(kind):
    known, names = BOARDS[kind], board_book.names(kind)
    assert known["name"] and known["maker"] and known["watchdog"] in ("RAISE", "RESET") and (known["install"], known["carry"]) == ("uf2", "drive")
    assert len(names) == sum(len(pin) for pin in known["pins"].values()), "one name is one pin"
    assert len({its for its, *_ in known["pins"].values()}) == len(known["pins"]), "and one pin is one name"
    assert all(board_book.CODE.fullmatch(f"board.{name}") for name in names)
    assert set(known.get("held_low", ())) <= set(known["pins"]) and board_book.measures(kind)
    assert all(other in BOARDS for other in known.get("also", ()))
    assert known["runs"] and known["loader"] and all(0 < number < 0x10000 for what in ("runs", "sketch", "loader") for pair in known[what] for number in pair)


def test_a_pin_has_one_name_and_its_chip_says_whether_it_reads_volts():
    names = board_book.names("raspberry_pi_pico")
    assert names["GP26_A0"] == names["A0"] == names["GP26"] == "GP26" and names["LED"] == "GP25"
    assert board_book.names("raspberry_pi_pico_w")["LED"] == "LED", "on a Pico W it hangs on the radio"
    assert {"GP26", "GP27", "GP28"} < set(board_book.measures("raspberry_pi_pico2")) and "GP22" not in board_book.measures("raspberry_pi_pico2")
    assert set(board_book.measures("clue_nrf52840_express")) == {"P0", "P1", "P2", "P3", "P4", "P10", "P12", "P16"}


def test_a_board_nobody_wrote_down_is_no_error():
    assert "another" not in BOARDS and BOARDS.get("another") is None and BOARDS.get(None, {}) == {}


def test_nobody_who_only_prints_waits_for_it():
    asked = "import nurb, nurb.serve; from nurb import board_book; print(board_book._read.cache_info().currsize)"
    assert subprocess.run([sys.executable, "-c", asked], capture_output=True, text=True, check=True).stdout.split()[-1] == "0"
