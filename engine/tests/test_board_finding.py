"""Which drive is a board's. Anything else on USB must never be opened, let alone written to."""

import pathlib
import subprocess

import pytest
from pretend_board import UID, fill

from nurb import board_finding
from nurb.board_book import BOARDS, TRIED
from nurb.board_finding import Mount, Port

CLUE = Port("/dev/cu.usbmodem1", (0x239A, 0x8072), UID, "CLUE nRF52840 Express")
PICO = Port("COM4", (0x239A, 0x80F4), "E660583883724A32", "Pico")


def loader(folder, version="0.9.2", board="nRF52840-CLUE-revA"):
    folder.mkdir()
    (folder / "INFO_UF2.TXT").write_text(f"UF2 Bootloader {version} lib/nrfx (v2.0.0) lib/tinyusb (0.12.0)\r\nModel: Adafruit CLUE nRF52840\r\nBoard-ID: {board}\r\nDate: Dec  4 2023\r\n", newline="")
    return folder


def test_a_board_and_its_drive_are_matched_by_the_boards_number(tmp_path):
    mine, other = fill(tmp_path / "CIRCUITPY 1"), fill(tmp_path / "CIRCUITPY", uid="AAAAAAAAAAAAAAAA")
    one, = board_finding.boards([CLUE], [Mount(str(other)), Mount(str(mine), True)])
    assert (one.mode, one.board, one.drive, one.version, one.read_only) == ("python", "clue_nrf52840_express", str(mine), (11, 0, 1), True)
    assert one.name == "CLUE"


def test_nothing_is_opened_without_a_board_and_no_other_drive_counts(tmp_path, monkeypatch):
    stick = tmp_path / "STICK"
    stick.mkdir()
    (stick / "boot_out.txt").write_text("my notes")
    copied = fill(tmp_path / "copied", uid="1234567890ABCDEF")
    assert board_finding.boards([CLUE], [Mount(str(stick)), Mount(str(copied))])[0].drive is None
    monkeypatch.setattr(board_finding, "mounts", lambda: [Mount(str(copied), label="COPIED")])
    monkeypatch.setattr(board_finding, "about", lambda path: pytest.fail("opened a drive"))
    assert board_finding.boards([]) == []


def test_the_loader_of_an_esp32_is_known_by_its_number_and_its_name_together(tmp_path):
    def tiny(name, board):
        folder = tmp_path / name
        folder.mkdir()
        (folder / "INFO_UF2.TXT").write_text(f"TinyUF2 Bootloader 0.35.0 - tinyusb (0.18.0)\r\nModel: X\r\nBoard-ID: {board}\r\n", newline="")
        (folder / "AUTORUN.INF").write_text("[Autorun]\r\nIcon=FAVICON.ICO\r\n")
        return Mount(str(folder), label=name)

    def sees(kind, drive):
        one, = board_finding.boards([Port("COM5", BOARDS[kind]["loader"][0], "7CDFA1")], [drive])
        return one.mode, one.board, one.version, one.drive == drive.path

    atom = tiny("CORES3BOOT", "ESP32S3-AtomS3-01")  # a CoreS3 calls itself an AtomS3
    assert sees("m5stack_cores3", atom) == ("loader", "m5stack_cores3", (0, 35, 0), True)
    assert sees("m5stack_atoms3", atom) == ("loader", "m5stack_atoms3", (0, 35, 0), True)
    small = tiny("YDESP32S3", "ESP32S3-N8R8")  # and these two have one number
    assert BOARDS["yd_esp32_s3_n8r8"]["loader"] == BOARDS["yd_esp32_s3_n16r8"]["loader"]
    assert sees("yd_esp32_s3_n16r8", small) == ("loader", "yd_esp32_s3_n8r8", (0, 35, 0), True)
    found, = board_finding.boards([Port("COM5", BOARDS["yd_esp32_s3_n8r8"]["loader"][0], "7CDFA1")], [small])
    assert board_finding.same_loader("yd_esp32_s3_n8r8", found) and not board_finding.same_loader("yd_esp32_s3_n16r8", found), "the file for 16 MB never goes on 8 MB"
    assert sees("lolin_s3", small)[3] is False


def test_every_loader_nurb_installs_with_is_found(tmp_path):
    for kind, known in BOARDS.items():
        if known["install"] != "uf2" or "bytes" in known or "why_not" in known:
            continue
        folder = tmp_path / kind
        folder.mkdir()
        (folder / "INFO_UF2.TXT").write_text(f"{'Tiny' if known['chip'].startswith('esp') else ''}UF2 Bootloader v3.15.0\r\nModel: X\r\nBoard-ID: {known['loader_id']}\r\n", newline="")
        one, = board_finding.boards([Port("COM5", known["loader"][0], "1")], [Mount(str(folder))])
        assert one.mode == "loader" and one.drive and board_finding.same_loader(kind, one) and one.board == kind, (kind, one)


def test_two_boards_of_one_kind_are_told_apart_or_left_alone(tmp_path):
    second = Port("/dev/cu.usbmodem2", (0x239A, 0x8072), "BBBBBBBBBBBBBBBB")
    a, b = fill(tmp_path / "a"), fill(tmp_path / "b", uid=second.serial)
    assert [f.drive for f in board_finding.boards([CLUE, second], [Mount(str(b)), Mount(str(a))])] == [str(a), str(b)]
    old = fill(tmp_path / "old", version="7.3.3", uid=None)
    assert board_finding.boards([CLUE], [Mount(str(old))])[0].version == (7, 3, 3)
    assert [f.drive for f in board_finding.boards([CLUE, second], [Mount(str(old))])] == [None, None]


def test_a_loader_counts_only_for_its_own_board_and_alone(tmp_path):
    port = Port("COM3", (0x239A, 0x0071), "X")
    drive = Mount(str(loader(tmp_path / "CLUEBOOT")))
    one, = board_finding.boards([port], [drive])
    assert (one.mode, one.board, one.version, one.drive) == ("loader", "clue_nrf52840_express", (0, 9, 2), drive.path)
    assert [f.drive for f in board_finding.boards([port, port], [drive])] == [None, None]
    assert board_finding.boards([port], [drive, Mount(str(loader(tmp_path / "2")))])[0].drive is None
    assert board_finding.boards([port], [Mount(str(loader(tmp_path / "3", board="Feather")))])[0].drive is None
    stick = loader(tmp_path / "4")
    (stick / "holiday.jpg").write_bytes(b"x")
    assert board_finding.boards([port], [Mount(str(stick))])[0].drive is None, "a stick with a copy of the loader's file"
    assert board_finding.boards([CLUE], [drive])[0].drive is None, "a running board has no loader's drive"


def rp2(folder, board="RPI-RP2", version="3.0"):
    folder.mkdir()
    (folder / "INFO_UF2.TXT").write_text(f"UF2 Bootloader v{version}\r\nModel: Raspberry Pi RP2\r\nBoard-ID: {board}\r\n", newline="")
    (folder / "INDEX.HTM").write_text("<html></html>")
    return folder


def test_a_new_pico_is_a_drive_and_nothing_else(tmp_path):
    drive = Mount(str(rp2(tmp_path / "RPI-RP2")), label="RPI-RP2", size=128 * 1024**2)
    one, = board_finding.boards([], [drive])
    assert (one.mode, one.board, one.name, one.drive, one.version) == ("loader", "raspberry_pi_pico", "Pico", drive.path, (3, 0, 0))
    assert {f.board for f in board_finding.boards([CLUE], [drive])} == {"clue_nrf52840_express", "raspberry_pi_pico"}
    two = Mount(str(rp2(tmp_path / "RPI-RP2 1")), label="RPI-RP2", size=128 * 1024**2)
    assert [f.drive for f in board_finding.boards([], [drive, two])] == [None, None], "which of the two is meant?"
    newer = Mount(str(rp2(tmp_path / "RP2350", "RP2350", "1.0")), label="RP2350", size=128 * 1024**2)
    one, = board_finding.boards([], [newer])
    assert (one.board, one.name, one.version) == ("raspberry_pi_pico2", "Pico 2", (1, 0, 0))
    assert {f.board for f in board_finding.boards([], [drive, newer])} == {"raspberry_pi_pico", "raspberry_pi_pico2"}


@pytest.mark.parametrize("name", ["RPI-RP2", "RPI-RP2 1", "RPI-RP21", "RP2350", "RP23501"])
def test_a_new_pico_is_found_through_each_systems_own_list(tmp_path, monkeypatch, name):
    """From the text the system gives to the board, with nothing set by hand between."""
    import shutil
    import types

    where = rp2(tmp_path / name, "RPI-RP2" if name.startswith("RPI") else "RP2350")
    monkeypatch.setattr(shutil, "disk_usage", lambda p: types.SimpleNamespace(total=134_193_152))
    texts = {
        "darwin": (board_finding._mac, f"/dev/disk9s1 on {where} (msdos, local, nodev, nosuid, noowners, fskit)\n"),
        "linux": (board_finding._linux, f"/dev/sdb1 {str(where).replace(' ', chr(92) + '040')} vfat rw,nosuid 0 0\n"),
    }
    for read, text in texts.values():
        listed = [board_finding.dataclasses.replace(m, size=board_finding._small(m.path)) for m in read(text)]
        one, = board_finding.boards([], listed)
        assert one.drive == str(where) and one.mode == "loader"


def test_a_stick_with_a_picos_name_and_files_is_still_a_stick(tmp_path):
    stick = rp2(tmp_path / "RPI-RP2")
    for size in (1024**2, 32 * 1024**2, 64 * 1024**2):
        assert board_finding.boards([], [Mount(str(stick), label="RPI-RP2", size=size)]) == []


def test_without_a_board_only_a_drive_with_that_name_is_opened(tmp_path, monkeypatch):
    opened = []
    real = board_finding.about
    monkeypatch.setattr(board_finding, "about", lambda path: opened.append(path) or real(path))
    stick, big = Mount(str(tmp_path), label="HOLIDAY", size=2**21), Mount(str(tmp_path), label="CAMERA", size=120 * 1024**2)
    assert board_finding.boards([], [stick, big]) == [] and opened == []
    board_finding.boards([CLUE], [stick, big])
    assert opened == [str(tmp_path)], "with a board on USB a small one may be its drive, and a big one never"
    named = rp2(tmp_path / "mine")
    (named / "photo.jpg").write_bytes(b"x")
    assert board_finding.boards([], [Mount(str(named), label="RPI-RP2")]) == []


def test_a_design_for_a_pico_runs_on_a_pico_w_and_on_nothing_else():
    fits = board_finding.fits
    assert fits("raspberry_pi_pico", "raspberry_pi_pico") and fits("raspberry_pi_pico", "raspberry_pi_pico_w")
    assert not fits("raspberry_pi_pico_w", "raspberry_pi_pico") and not fits("raspberry_pi_pico", "raspberry_pi_pico2") and not fits("x", None)
    assert fits("raspberry_pi_pico2", "raspberry_pi_pico2_w") and not fits("raspberry_pi_pico2", "raspberry_pi_pico")


def test_every_board_says_what_to_do_by_hand():
    for board in TRIED:
        for what in ("to_loader", "to_safe"):
            assert board_finding.called(board) in board_finding.by_hand(board, what)
    assert "small button" not in board_finding.by_hand("raspberry_pi_pico", "to_safe") and board_finding.by_hand("another", "to_safe").startswith("Unplug")


def test_other_boards_are_named_and_other_serial_things_are_not_boards(tmp_path):
    pico = fill(tmp_path / "p", board="raspberry_pi_pico", uid=PICO.serial)
    one, = board_finding.boards([PICO], [Mount(str(pico))])
    assert (one.board, one.name) == ("raspberry_pi_pico", "Pico")
    assert board_finding.boards([Port("COM9", (0x1A86, 0x7523), "")], []) == []
    sketch, = board_finding.boards([Port("COM5", (0x239A, 0x8071), UID)], [])
    assert (sketch.mode, sketch.name) == ("other", "CLUE")


def test_a_drive_nurb_may_not_open_is_said(tmp_path, monkeypatch):
    def no(path):
        raise PermissionError(1, "Operation not permitted")

    monkeypatch.setattr(board_finding, "about", no)
    assert board_finding.boards([CLUE], [Mount(str(tmp_path))])[0].closed


def test_the_lists_of_mac_and_linux():
    mac = """/dev/disk3s1s1 on / (apfs, sealed, local, read-only, journaled)
/dev/disk16s1 on /Volumes/CIRCUITPY (msdos, local, nodev, nosuid, noowners, noatime, fskit, mounted by somebody)
/dev/disk17s1 on /Volumes/A (1) on it (msdos, local, nodev, nosuid, read-only, noowners, fskit)
/dev/disk5s1 on /Volumes/Photos (exfat, local, nodev, nosuid, noowners)
//me@server/share on /Volumes/share (smbfs, nodev, nosuid, mounted by me)
"""
    assert board_finding._mac(mac) == [Mount("/Volumes/CIRCUITPY", label="CIRCUITPY"), Mount("/Volumes/A (1) on it", True, "A (1) on it")]
    pico = "/dev/disk9s1 on /Volumes/RPI-RP2 (msdos, local, nodev, nosuid, noowners, fskit)\n"
    assert [m.label for m in board_finding._mac(pico)] == ["RPI-RP2"]
    linux = """/dev/nvme0n1p1 /boot/efi vfat rw,relatime 0 0
/dev/sda1 /media/me/MY\\040BOARD vfat rw,nosuid,nodev,flush 0 0
/dev/sdb1 /run/media/me/CIRCUITPY vfat ro,nosuid 0 0
tmpfs /tmp tmpfs rw 0 0
"""
    assert board_finding._linux(linux) == [Mount("/boot/efi", label="efi"), Mount("/media/me/MY BOARD", label="MY BOARD"), Mount("/run/media/me/CIRCUITPY", True, "CIRCUITPY")]


def test_a_big_drive_is_never_looked_at(monkeypatch, tmp_path):
    import shutil
    import types

    monkeypatch.setattr(shutil, "disk_usage", lambda p: types.SimpleNamespace(total=8 * 1024**3))
    assert not board_finding._small(str(tmp_path))
    monkeypatch.setattr(shutil, "disk_usage", lambda p: types.SimpleNamespace(total=2 * 1024**2))
    assert board_finding._small(str(tmp_path))


def test_the_systems_own_list_can_be_read():
    """On whichever system this runs. It opens no drive."""
    assert all(isinstance(m, Mount) for m in board_finding.mounts())


def test_linux_mounts_only_the_boards_own_drive(tmp_path, monkeypatch):
    monkeypatch.setattr(board_finding.sys, "platform", "linux")
    for name in (f"usb-Adafruit_CLUE_nRF52840_Express_{UID}-0:0", f"usb-Adafruit_CLUE_nRF52840_Express_{UID}-0:0-part1", "usb-Backup_Disk_99-0:0-part1"):
        (tmp_path / name.replace(":", "_")).touch()
    asked = []

    def run(command, **_):
        asked.append(pathlib.Path(command[-1]).name)
        return subprocess.CompletedProcess(command, 0)

    board_finding._tried.clear()
    assert board_finding.mount_by_hand(UID, tmp_path, run)
    assert asked == [f"usb-Adafruit_CLUE_nRF52840_Express_{UID}-0_0-part1"]
    assert not board_finding.mount_by_hand(UID, tmp_path, run), "not again at once"
    assert not board_finding.mount_by_hand("AAAAAAAAAAAAAAAA", tmp_path, run)
    assert not board_finding.mount_by_hand("*", tmp_path, run)
    assert not board_finding.mount_by_hand("RPI_RP2", tmp_path, run)
    (tmp_path / "usb-RPI_RP2_E0C9125B0D9B-0_0-part1").touch()
    assert board_finding.mount_by_hand("RPI_RP2", tmp_path, run) and asked[-1] == "usb-RPI_RP2_E0C9125B0D9B-0_0-part1"


def test_a_stick_named_like_some_boards_loader_is_never_opened(tmp_path, monkeypatch):
    """The book has the drive names of hundreds of loaders. Only those that have no number of their own are looked at without a board on USB."""
    monkeypatch.setattr(board_finding, "about", lambda path: pytest.fail("opened a drive"))
    names = {known["label"] for known in board_finding.BOARDS.values() if "label" in known and "by_id" not in known}
    assert "FEATHERBOOT" in names
    assert board_finding.boards([], [Mount(str(tmp_path), label=name, size=32 * 1024 * 1024) for name in names]) == []
