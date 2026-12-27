"""Which boards are plugged in, and which drive belongs to which.

A board that runs CircuitPython is two things to a computer: a serial port, and a small drive with
its code. nurb writes on that drive, so it has to be sure whose it is. A drive counts only when all
of this is true: the system lists it as a FAT drive of at most 64 MB, it holds the file every such
board writes, and the number in that file is the number of a board that is on USB right now. So a
USB stick, a camera or a backup disk is never opened, let alone written to. Nothing here writes.
"""

import ctypes
import os
import pathlib
import re
import shutil
import subprocess
import sys
import time
from dataclasses import dataclass

MOST_BYTES = 64 * 1024 * 1024
OLDEST = (10, 0, 0)  # the CircuitPython nurb's code is written for

# What nurb knows how to update. Every other board with CircuitPython on it is found by its files alone.
BOARDS = {
    "clue_nrf52840_express": {
        "name": "CLUE",
        "runs": (0x239A, 0x8072),
        "sketch": (0x239A, 0x8071),  # with a program from Arduino on it, as it leaves the factory
        "loader": (0x239A, 0x0071),
        "loader_id": "nRF52840-CLUE-revA",
        "held_low": ("board.P0", "board.P1", "board.P2"),  # resistors pull these to 0 V, so one with nothing on it reads 0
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
    return [m for m in listed if _small(m.path)]


def _small(path):
    try:
        return 0 < shutil.disk_usage(path).total <= MOST_BYTES
    except OSError:
        return False


def _mac(text):
    out = []
    for line in text.splitlines():
        if (found := re.fullmatch(r"/dev/disk\S+ on (.+) \((msdos\b[^()]*)\)", line)) and found[1] != "/":
            out.append(Mount(found[1], "read-only" in found[2].split(", ")))
    return out


def _linux(text):
    out = []
    for line in text.splitlines():
        device, path, kind, options = (line.split(" ") + [""] * 4)[:4]
        if kind == "vfat" and device.startswith("/dev/"):
            path = re.sub(r"\\([0-7]{3})", lambda o: chr(int(o[1], 8)), path)
            out.append(Mount(path, "ro" in options.split(",")))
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
            kind, flags = ctypes.create_unicode_buffer(32), ctypes.c_uint32()
            if kernel.GetVolumeInformationW(root, None, 0, None, None, ctypes.byref(flags), kind, 32) and kind.value.startswith("FAT"):
                out.append(Mount(root, bool(flags.value & 0x80000)))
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
    return tuple(int(n) for n in found.groups()) if found else None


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
            return {"mode": "loader", "board": board, "version": _number(text, r"^UF2 Bootloader v?(\d+)\.(\d+)\.(\d+)"), "uid": None}
    return None


def boards(seen=None, drives=None):
    """[Found] for every board on USB. A drive that can't be matched to exactly one board is left out."""
    seen = ports() if seen is None else seen
    seen = [p for p in seen if p.serial or any(p.usb in _usb(k) for k in BOARDS.values())]
    if not seen:
        return []  # nothing to match a drive with, so none is even looked at
    told, closed = [], False
    for mount in mounts() if drives is None else drives:
        try:
            if it := about(mount.path):
                told.append((mount, it))
        except PermissionError:
            closed = True
    out = []
    for port in seen:
        board, mode = next(((b, m) for b, k in BOARDS.items() for m, key in (("python", "runs"), ("loader", "loader"), ("other", "sketch")) if port.usb == k[key]), (None, None))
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
    return out


def _usb(known):
    return known["runs"], known["sketch"], known["loader"]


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
    after the board's own number, so it can be no other drive."""
    if not sys.platform.startswith("linux") or not re.fullmatch(r"[0-9A-F]{8,64}", uid) or time.monotonic() - _tried.get(uid, -60) < 10:
        return False
    names = sorted(p for p in pathlib.Path(by_id).glob("usb-*") if f"_{uid}-" in p.name.upper())
    parts = [p for p in names if "-part" in p.name] or names
    if not parts:
        return False
    _tried[uid] = time.monotonic()
    try:
        return run(["udisksctl", "mount", "--no-user-interaction", "-b", str(parts[0])], capture_output=True, timeout=15).returncode == 0
    except (OSError, subprocess.SubprocessError):
        return False
