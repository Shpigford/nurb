"""Which drive is a board's. Anything else on USB must never be opened, let alone written to."""

import pathlib
import subprocess

import pytest
from pretend_board import UID, fill

from nurb import board_finding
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
    monkeypatch.setattr(board_finding, "mounts", lambda: pytest.fail("looked at the drives"))
    assert board_finding.boards([]) == []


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
    assert board_finding._mac(mac) == [Mount("/Volumes/CIRCUITPY"), Mount("/Volumes/A (1) on it", True)]
    linux = """/dev/nvme0n1p1 /boot/efi vfat rw,relatime 0 0
/dev/sda1 /media/me/MY\\040BOARD vfat rw,nosuid,nodev,flush 0 0
/dev/sdb1 /run/media/me/CIRCUITPY vfat ro,nosuid 0 0
tmpfs /tmp tmpfs rw 0 0
"""
    assert board_finding._linux(linux) == [Mount("/boot/efi"), Mount("/media/me/MY BOARD"), Mount("/run/media/me/CIRCUITPY", True)]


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
