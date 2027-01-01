"""USB sticks, for a machine that takes its files from one. They come from the system's own list, and nothing on a
stick is read to make it: a Mac asks the person before a program may look there, and that question belongs to the
moment they press Save.
"""

import dataclasses
import errno
import os
import pathlib
import re
import shutil
import subprocess
import sys

from .board_drive import Drive
from .board_finding import MOST_LOADER, _label


@dataclasses.dataclass(frozen=True)
class Stick:
    path: str
    name: str
    fat: bool  # FAT32, and not the exFAT that most large ones come with
    read_only: bool = False


class NotSaved(Exception):
    """Why nothing, or not everything, is on the stick, in words for the person."""


def sticks():
    """Every stick that is plugged in. A board's drive is smaller than any stick somebody still has, and is left out."""
    if sys.platform == "darwin":
        listed = _mac(subprocess.run(["/sbin/mount"], capture_output=True, text=True, errors="replace", timeout=5).stdout)
    elif os.name == "nt":
        listed = _windows()
    else:
        listed = _linux(pathlib.Path("/proc/mounts").read_text(errors="replace"))
    return [one for one in listed if _large(one.path)]


def _large(path):
    try:
        return shutil.disk_usage(path).total > MOST_LOADER
    except OSError:
        return False


def _mac(text):
    rows = re.findall(r"^/dev/disk\S+ on (/Volumes/.+) \((msdos|exfat)\b([^()]*)\)$", text, re.M)
    return [Stick(path, _label(path), kind == "msdos", "read-only" in more) for path, kind, more in rows if _label(path) != "EFI"]


def _linux(text):
    out = []
    for line in text.splitlines():
        device, path, kind, options = (line.split(" ") + [""] * 4)[:4]
        path = re.sub(r"\\([0-7]{3})", lambda o: chr(int(o[1], 8)), path)
        if kind in ("vfat", "exfat") and device.startswith("/dev/") and path.startswith(("/media/", "/run/media/")):
            out.append(Stick(path, _label(path), kind == "vfat", "ro" in options.split(",")))
    return out


def _windows():
    import ctypes

    kernel = ctypes.windll.kernel32
    before = ctypes.c_uint32()
    kernel.SetThreadErrorMode(1, ctypes.byref(before))  # an empty card reader would ask for a disk
    try:
        letters, out = kernel.GetLogicalDrives(), []
        for n in range(2, 26):
            root = f"{chr(65 + n)}:\\"
            if not letters >> n & 1 or kernel.GetDriveTypeW(root) != 2:  # 2: removable
                continue
            kind, name, flags = ctypes.create_unicode_buffer(32), ctypes.create_unicode_buffer(64), ctypes.c_uint32()
            if kernel.GetVolumeInformationW(root, name, 64, None, None, ctypes.byref(flags), kind, 32) and kind.value in ("FAT", "FAT32", "exFAT"):
                out.append(Stick(root, f"{name.value or 'USB drive'} ({root[:2]})", kind.value != "exFAT", bool(flags.value & 0x80000)))
        return out
    finally:
        kernel.SetThreadErrorMode(before.value, None)


def save(path, files):
    """Puts [(name, bytes)] on the stick at `path`, one that is plugged in now, and reads each back. A file of the
    same name is the one from last time, and is replaced once the new one is whole."""
    stick = next((one for one in sticks() if one.path == path), None)
    if stick is None:
        raise NotSaved("That USB stick isn’t plugged in any more.")
    if not stick.fat:
        raise NotSaved(f"{stick.name} isn’t formatted as FAT32, and Origin reads only that.")
    drive = Drive(path)
    try:
        for name, data in files:
            part = f"{name}.part"
            try:
                drive.write(part, data)
                if drive.read(part) != data:
                    raise NotSaved(f"{stick.name} didn’t keep a file as it was sent. Try another stick.")
                drive.rename(part, name)
            except BaseException:
                drive.remove(part)
                raise
        drive.settle()
    except OSError as wrong:
        raise NotSaved(_why(wrong, stick.name)) from None
    return stick.name


def _why(wrong, name):
    if wrong.errno == errno.ENOSPC:
        return f"{name} is full."
    if wrong.errno == errno.EROFS or getattr(wrong, "winerror", None) == 19:
        return f"{name} is locked, so nothing can be saved on it."
    if isinstance(wrong, PermissionError):
        return f"nurb may not write on {name}. Allow it when your computer asks. On a Mac it’s in System Settings, Privacy & Security, Files & Folders."
    return f"{name} went away while nurb was saving. Plug it in and try again."
