"""What nurb knows of each kind of board."""

import itertools
import subprocess
import sys

import pytest

from nurb import board_book
from nurb.board_book import BOARDS, TRIED

ONE = "adafruit_feather_rp2040"


@pytest.mark.parametrize("kind", TRIED)
def test_a_board_the_tests_cover_is_whole(kind):
    known = BOARDS[kind]
    assert known["tried"] and "why_not" not in known and known["watchdog"] in ("RAISE", "RESET") and (known["install"], known["carry"]) == ("uf2", "drive")
    assert known["maker"] and known["runs"] and known["loader"] and known["python"]["sha256"] and board_book.measures(kind)
    assert set(known.get("held_low", ())) <= set(known["pins"]) and all(other in BOARDS for other in known.get("also", ()))


def test_every_record_holds_together():
    assert len(BOARDS) > 600 and tuple(itertools.islice(BOARDS, 5)) == ("clue_nrf52840_express", "raspberry_pi_pico", "raspberry_pi_pico2", "raspberry_pi_pico2_w", "raspberry_pi_pico_w")
    for kind, known in BOARDS.items():
        if known.get("language") == "arduino":
            continue  # test_board_arduino.py
        names = board_book.names(kind)
        assert len(names) == sum(len(pin) for pin in known["pins"].values()), f"{kind}: one name is one pin"
        assert all(board_book.CODE.fullmatch(f"board.{name}") for name in names), kind
        assert known["name"] and known["install"] in ("uf2", "esp", "none") and known["carry"] in ("drive", "serial"), kind
        assert bool(known["runs"]) == (known["carry"] == "drive") and {"board", "digitalio", "microcontroller"} <= known["modules"], kind
        assert known["install"] != "uf2" or known["loader"] and known["loader_id"], f"{kind}: nurb has to know the loader's drive"
        assert not known["chip"].startswith("esp32") or known["install"] != "uf2" or known["flash"] >= 8, f"{kind}: an older loader there leaves no room for it"
        assert "why_not" in known or (known["carry"] == "drive" or known["install"] == "esp") and known["chip"] in board_book.CHIPS, f"{kind}: nothing says yet what its pins survive"
        assert all(0 < number < 0x10000 for what in ("runs", "sketch", "loader") for pair in known[what] for number in pair), kind


def test_a_number_that_runs_code_is_nobodys_loader():
    runs = {usb for known in BOARDS.values() for usb in known["runs"]}
    assert not [kind for kind, known in BOARDS.items() if known["install"] == "uf2" and runs & set(known["loader"])]


def test_a_pin_has_one_name_and_its_chip_says_whether_it_reads_volts():
    names = board_book.names("raspberry_pi_pico")
    assert names["GP26_A0"] == names["A0"] == names["GP26"] == "GP26" and names["LED"] == "GP25"
    assert board_book.names("raspberry_pi_pico_w")["LED"] == "LED", "on a Pico W it hangs on the radio"
    assert {"GP26", "GP27", "GP28"} < set(board_book.measures("raspberry_pi_pico2")) and "GP22" not in board_book.measures("raspberry_pi_pico2")
    assert set(board_book.measures("clue_nrf52840_express")) == {"P0", "P1", "P2", "P3", "P4", "P10", "P12", "P16"}
    assert set(board_book.measures(ONE)) >= {"A0", "A1", "A2", "A3"}


@pytest.mark.parametrize("words, kind", [
    ("pico", "raspberry_pi_pico"), ("Raspberry Pi Pico 2 W", "raspberry_pi_pico2_w"), ("my feather rp2040", ONE), ("QT Py ESP32-S2", "adafruit_qtpy_esp32s2"),
    ("xiao rp2040", "seeeduino_xiao_rp2040"), ("Adafruit CLUE", "clue_nrf52840_express"), ("Metro M4 Express", "metro_m4_express"),
])
def test_a_board_is_found_by_what_somebody_calls_it(words, kind):
    assert board_book.find(words)[0] == kind


def test_a_board_nobody_wrote_down_is_no_error():
    assert "another" not in BOARDS and BOARDS.get("another") is None and BOARDS.get(None, {}) == {} and board_book.find("hamster") == []


def test_nobody_who_only_prints_waits_for_it():
    asked = "import nurb, nurb.serve; from nurb import board_book; print(board_book._read.cache_info().currsize)"
    assert subprocess.run([sys.executable, "-c", asked], capture_output=True, text=True, check=True).stdout.split()[-1] == "0"


def test_a_motor_hangs_only_where_somebody_has_read_that_it_may():
    assert "GP15" in board_book.motor_pins("raspberry_pi_pico") and not {"GP23", "GP25"} & set(board_book.motor_pins("raspberry_pi_pico"))
    assert "P2" in board_book.motor_pins("clue_nrf52840_express") and board_book.busy("clue_nrf52840_express", "P17") == "a light on the board"
    for kind, known in BOARDS.items():
        if "why_not" not in known:
            assert "motor_ok" in known and all(not board_book.busy(kind, pin) for pin in board_book.motor_pins(kind)), kind
            assert "watchdog" in known or "watchdog" not in known["modules"], f"{kind}: which mode does it have?"
        assert not {known["pins"][pin][0] for pin in board_book.motor_pins(kind)} & set(known.get("only_in", ())), kind
        if known["chip"] in ("esp32s2", "esp32s3"):
            its = {known["pins"][pin][0] for pin in board_book.motor_pins(kind)}
            assert not its & {f"GPIO{n}" for n in (0, 3 if known["chip"] == "esp32s3" else 0, 18, 19, 20, *range(26, 38), 43, 44, 45, 46)}, kind


def test_every_esp32_people_have_says_what_its_pins_can_do():
    strapped = {"esp32": (0, 2, 5, 12, 15), "esp32s2": (0, 45, 46), "esp32s3": (0, 3, 45, 46), "esp32c3": (2, 8, 9), "esp32c6": (4, 5, 8, 9, 15)}
    for chip, pins in strapped.items():
        known = board_book.CHIPS[chip]
        assert known["motor_ok"] and known["measures"] and known["watchdog"] == "both" and not {f"GPIO{n}" for n in pins} & set(known["motor_ok"]), chip
