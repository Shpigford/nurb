"""Which boards are plugged in, and which drive belongs to which.

A board that runs CircuitPython is two things to a computer: a serial port, and a small drive with
its code. nurb writes on that drive, so it has to be sure whose it is. A drive counts only when all
of this is true: the system lists it as a FAT drive of at most 64 MB, it holds the file every such
board writes, and the number in that file is the number of a board that is on USB right now. So a
USB stick, a camera or a backup disk is never opened, let alone written to. Nothing here writes.
"""

import ctypes
import dataclasses
import os
import pathlib
import re
import shutil
import subprocess
import sys
import time
from dataclasses import dataclass

MOST_BYTES = 64 * 1024 * 1024
MOST_LOADER = 136 * 1024 * 1024  # a Pico's loader says that it has 128 MB
OLDEST = (10, 0, 0)  # the CircuitPython nurb's code is written for

# What nurb knows how to update. Every other board with CircuitPython on it is found by its files alone.
# What nurb knows of each board. Every other one with CircuitPython on it is found by its files alone.
_PICO = {
    "sketch": ((0x2E8A, 0x0005), (0x2E8A, 0x000A), (0x2E8A, 0xF00A)),  # with MicroPython, or a program made with the maker's tools or Arduino
    "loader": (0x2E8A, 0x0003),
    "loader_id": "RPI-RP2",
    "label": "RPI-RP2",
    "bytes": 128 * 1024 * 1024,  # what the boot program in the chip says of its made-up drive
    "watchdog": "RESET",  # it has no other mode, and stopping the program switches it off
    "to_loader": "Unplug the {}. Hold the white button on it down, plug it in again, then let go.",
    "to_safe": "Unplug the {} and plug it in again. Press its white button once, within a second. Then try again.",
    "loses": True,  # its loader gives no copy of the program that is on it
}
BOARDS = {
    "clue_nrf52840_express": {
        "name": "CLUE",
        "runs": (0x239A, 0x8072),
        "sketch": ((0x239A, 0x8071),),  # with a program from Arduino on it, as it leaves the factory
        "loader": (0x239A, 0x0071),
        "loader_id": "nRF52840-CLUE-revA",
        "watchdog": "RAISE",  # RESET can never be switched off there
        "held_low": ("board.P0", "board.P1", "board.P2"),  # resistors pull these to 0 V, so one with nothing on it reads 0
        "to_loader": "Press the small button on the back of the {} twice, quickly.",
        "to_safe": "Press the small button on the back of the {}. When the light blinks yellow, press it once more. Then try again.",
    },
    # The same pins as a Pico W, and a design for the one runs on the other.
    "raspberry_pi_pico": {"name": "Pico", "runs": (0x239A, 0x80F4), "also": ("raspberry_pi_pico_w",), **_PICO},
    "raspberry_pi_pico_w": {"name": "Pico W", "runs": (0x239A, 0x8120), **_PICO, "sketch": ()},
    **{
        kind: {
            "name": name, "runs": runs, "sketch": (), "loader": (0x2E8A, 0x000F), "loader_id": "RP2350", "label": "RP2350", "bytes": 128 * 1024 * 1024, "watchdog": "RESET",
            "why_not": "Some of them have a fault that can switch a motor on by itself while they start, so nurb doesn't use them yet.",
        }
        for kind, name, runs in (("raspberry_pi_pico2", "Pico 2", (0x2E8A, 0x000B)), ("raspberry_pi_pico2_w", "Pico 2 W", (0x239A, 0x8162)))
    },
}


class Trouble(Exception):
    """What went wrong with a board: `why` for the code, `plain` for the person."""

    def __init__(self, why, plain):
        super().__init__(plain)
        self.why, self.plain = why, plain


@dataclass(frozen=True)
class Port:
    device: str
    usb: tuple  # (vendor, product)
    serial: str
    product: str = ""


@dataclass(frozen=True)
class Mount:
    path: str
    read_only: bool = False
    label: str = ""  # the drive's name. A system adds a number to the second of one name
    size: int = 0


@dataclass(frozen=True)
class Found:
    """One board on USB. `mode` is "python", "loader" (ready to be updated) or "other" (it runs something else)."""

    mode: str
    port: Port
    board: str | None = None
    drive: str | None = None
    read_only: bool = False
    version: tuple | None = None  # of CircuitPython, or of the loader
    closed: bool = False  # the system doesn't let nurb open the drive

    @property
    def uid(self):
        return self.port.serial

    @property
    def name(self):
        return called(self.board, self.port.product)


def fits(kind, board):
    """Whether a design for one kind of board runs on another."""
    return board is not None and (board == kind or board in BOARDS.get(kind, {}).get("also", ()))


def same_loader(kind, found):
    """Whether a board in its loader can be the kind that is meant: a Pico and a Pico W look the same there."""
    return found.mode == "loader" and found.board in BOARDS and kind in BOARDS and BOARDS[found.board]["loader"] == BOARDS[kind]["loader"]


def by_hand(board, what):
    """What a person does with the board's own button, "to_loader" or "to_safe", in one or two sentences."""
    words = BOARDS.get(board, {}).get(what)
    return words.format(called(board)) if words else "Unplug the board, plug it in again and try once more."


def called(board, product=""):
    """What to call a board in a sentence."""
    if board in BOARDS:
        return BOARDS[board]["name"]
    words = " ".join("".join(c for c in product if c.isprintable()).split())[:40]
    return words or (board or "board").replace("_", " ")[:40]


# ---------------------------------------------------------------- what the system says


def ports():
    """The serial ports that are USB, each with its board's own number."""
    from serial.tools import list_ports

    return [
        Port(p.device, (p.vid, p.pid), (p.serial_number or "").upper(), p.product or "")
        for p in list_ports.comports()
        if p.vid is not None
    ]


def mounts():
    """The small FAT drives, from the system's own list. No drive is opened to make it."""
    if sys.platform == "darwin":
        listed = _mac(subprocess.run(["/sbin/mount"], capture_output=True, text=True, errors="replace", timeout=5).stdout)
    elif os.name == "nt":
        listed = _windows()
    else:
        listed = _linux(pathlib.Path("/proc/mounts").read_text(errors="replace"))
    return [dataclasses.replace(m, size=size) for m in listed if (size := _small(m.path))]


def _small(path):
    """The size of a drive that is small enough to be a board's, or 0."""
    try:
        size = shutil.disk_usage(path).total
    except OSError:
        return 0
    return size if size <= MOST_LOADER else 0


def _label(path):
    return pathlib.PurePath(path).name


def _mac(text):
    out = []
    for line in text.splitlines():
        if (found := re.fullmatch(r"/dev/disk\S+ on (.+) \((msdos\b[^()]*)\)", line)) and found[1] != "/":
            out.append(Mount(found[1], "read-only" in found[2].split(", "), _label(found[1])))
    return out


def _linux(text):
    out = []
    for line in text.splitlines():
        device, path, kind, options = (line.split(" ") + [""] * 4)[:4]
        if kind == "vfat" and device.startswith("/dev/"):
            path = re.sub(r"\\([0-7]{3})", lambda o: chr(int(o[1], 8)), path)
            out.append(Mount(path, "ro" in options.split(","), _label(path)))
    return out


def _windows():
    kernel = ctypes.windll.kernel32
    before = ctypes.c_uint32()
    # Without this, an empty card reader puts a window on the screen that asks for a disk.
    kernel.SetThreadErrorMode(1, ctypes.byref(before))
    try:
        letters, out = kernel.GetLogicalDrives(), []
        for n in range(2, 26):  # A and B are floppy drives, and asking one makes it turn
            root = f"{chr(65 + n)}:\\"
            if not letters >> n & 1 or kernel.GetDriveTypeW(root) != 2:  # 2: removable
                continue
            kind, name, flags = ctypes.create_unicode_buffer(32), ctypes.create_unicode_buffer(64), ctypes.c_uint32()
            if kernel.GetVolumeInformationW(root, name, 64, None, None, ctypes.byref(flags), kind, 32) and kind.value.startswith("FAT"):
                out.append(Mount(root, bool(flags.value & 0x80000), name.value))
        return out
    finally:
        kernel.SetThreadErrorMode(before.value, None)


# ---------------------------------------------------------------- whose drive is it


def _start_of(drive, name):
    """The first bytes of a file on a drive as text. None when it isn't there, a PermissionError when nurb may not look."""
    try:
        with open(pathlib.Path(drive) / name, "rb") as f:
            return f.read(4096).decode("utf-8", "replace")
    except PermissionError:
        raise
    except OSError:
        return None


def _number(text, pattern):
    found = re.search(pattern, text)
    return tuple(int(n or 0) for n in found.groups()) if found else None


def about(drive):
    """What a drive says of its board: {mode, board, version, uid}, or None when it isn't a board's."""
    if text := _start_of(drive, "boot_out.txt"):
        board = re.search(r"^Board ID:\s*([A-Za-z0-9_.-]{1,80})\s*$", text, re.M)
        uid = re.search(r"^UID:\s*([0-9A-Fa-f]{4,64})\s*$", text, re.M)
        if board and "CircuitPython" in text:
            version = _number(text, r"CircuitPython (\d+)\.(\d+)\.(\d+)")
            return {"mode": "python", "board": board[1], "version": version, "uid": uid[1].upper() if uid else None}
    if text := _start_of(drive, "INFO_UF2.TXT"):
        # A loader's drive is made up as it is read, and holds these three. A stick with more on it is somebody's own.
        if {n.upper() for n in os.listdir(drive) if not n.startswith(".")} - {"INFO_UF2.TXT", "INDEX.HTM", "CURRENT.UF2", "SYSTEM VOLUME INFORMATION"}:
            return None
        its = re.search(r"^Board-ID:\s*(\S{1,80})\s*$", text, re.M)
        if its and text.startswith("UF2 Bootloader"):
            board = next((b for b, known in BOARDS.items() if known["loader_id"] == its[1]), None)
            return {"mode": "loader", "board": board, "version": _number(text, r"^UF2 Bootloader v?(\d+)\.(\d+)(?:\.(\d+))?"), "uid": None}
    return None


def boards(seen=None, drives=None):
    """[Found] for every board on USB. A drive that can't be matched to exactly one board is left out."""
    seen = ports() if seen is None else seen
    seen = [p for p in seen if p.serial or any(p.usb in _usb(k) for k in BOARDS.values())]
    told, closed, bare = [], False, tuple({known["label"] for known in BOARDS.values() if "label" in known})
    for mount in mounts() if drives is None else drives:
        # Without a board on a serial line, only a drive with the name of a loader that has no such line is looked at.
        if not mount.label.startswith(bare) and (not seen or mount.size > MOST_BYTES):
            continue
        try:
            if it := about(mount.path):
                told.append((mount, it))
        except PermissionError:
            closed = True
    out = []
    for port in seen:
        board, mode = next(((b, m) for b, k in BOARDS.items() for m, ids in (("python", (k["runs"],)), ("loader", (k["loader"],)), ("other", k["sketch"])) if port.usb in ids), (None, None))
        if mode == "loader":
            # It gives no number, so it counts only while there is one of each.
            mine = [(m, it) for m, it in told if it["mode"] == "loader" and it["board"] == board]
            if sum(p.usb == port.usb for p in seen) != 1:
                mine = []
        else:
            mine = [(m, it) for m, it in told if it["mode"] == "python" and _same(it, port, board, seen, told)]
        if len(mine) == 1:
            (mount, it), = mine
            out.append(Found(it["mode"], port, it["board"], mount.path, mount.read_only, it["version"]))
        elif mode:
            out.append(Found(mode, port, board, closed=closed))
    # A Pico's loader is a drive and nothing else. It is the same on every board with that chip, so this is what it looks like.
    # Its size is part of it: a copy of its two files on somebody's stick is still a stick.
    lone = [(m, it) for m, it in told if it["mode"] == "loader" and (size := BOARDS.get(it["board"], {}).get("bytes")) and abs(m.size - size) < size // 20]
    for mount, it in lone:
        port = Port("", BOARDS[it["board"]]["loader"], "", called(it["board"]))
        out.append(Found("loader", port, it["board"], mount.path if len(lone) == 1 else None, mount.read_only, it["version"]))
    return out


def _usb(known):
    return known["runs"], *known["sketch"], known["loader"]


def _same(it, port, board, seen, told):
    """Whether a drive's file names this port's board."""
    if it["uid"]:
        return it["uid"] == port.serial
    # CircuitPython 7 and older doesn't write its number. Then there must be one board and one drive of that kind.
    return (
        board is not None and it["board"] == board
        and sum(p.usb == port.usb for p in seen) == 1
        and sum(other["board"] == board for _, other in told) == 1
    )


# ---------------------------------------------------------------- Linux without a desktop that mounts


_tried = {}


def mount_by_hand(uid, by_id="/dev/disk/by-id", run=subprocess.run):
    """Ask Linux to mount the drive of one board, where nothing does that by itself. The device is named
    after the board's own number, so it can be no other drive. "RPI_RP2" is the name a Pico's loader has there."""
    if not sys.platform.startswith("linux") or not re.fullmatch(r"[0-9A-F]{8,64}|RPI_RP2", uid) or time.monotonic() - _tried.get(uid, -60) < 10:
        return False
    names = sorted(p for p in pathlib.Path(by_id).glob("usb-*") if re.search(rf"[-_]{uid}[-_]", p.name.upper()))
    parts = [p for p in names if "-part" in p.name] or names
    if not parts or uid == "RPI_RP2" and len(parts) != 1:
        return False
    _tried[uid] = time.monotonic()
    try:
        return run(["udisksctl", "mount", "--no-user-interaction", "-b", str(parts[0])], capture_output=True, timeout=15).returncode == 0
    except (OSError, subprocess.SubprocessError):
        return False
