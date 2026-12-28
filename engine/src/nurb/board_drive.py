"""How files get onto a board that shows its storage as a drive. What goes on, and in which order, is board_copy.py's.

Names are always from the top of the board, with a slash: "nurb_1a2b3c4d/thirsty.py". `board_serial.Files` has the same
methods for a board without a drive.
"""

import contextlib
import errno
import os
import pathlib
import shutil

from .board_finding import Trouble, about, by_hand
from .platform_support import patiently


def closed():
    return Trouble("closed", "nurb may not open the board's drive. Allow it when your computer asks. On a Mac it's in System Settings, Privacy & Security, Files & Folders.")


def on_drive(wrong, board=None):
    """What a failed read or write on the board's drive means."""
    if wrong.errno == errno.EROFS or getattr(wrong, "winerror", None) == 19:
        return Trouble("read_only", f"The board has locked its drive, so nurb can't put code on it. {by_hand(board, 'to_safe')}")
    if wrong.errno == errno.ENOSPC:
        return full()
    if isinstance(wrong, PermissionError):
        return closed()
    return Trouble("gone", "The board went away during the copy. Plug it in again and try once more: nothing is broken.")


def full():
    return Trouble("full", "The board is full. Other files are on it.")


class Drive:
    alone = False  # the computer writes, so the board has to be held meanwhile

    def __init__(self, path):
        self.path = pathlib.Path(path)

    def says(self):
        """What the drive says of its board, {board, uid, size}."""
        try:
            it, size = about(self.path), shutil.disk_usage(self.path).total
        except OSError as wrong:
            raise on_drive(wrong) from None
        if it is None or it["mode"] != "python":
            raise Trouble("gone", "The board's drive isn't there. Plug it in again and try once more.")
        return {"board": it["board"], "uid": it["uid"], "size": size}

    def list(self, folder=""):
        """{name: size} of what is in a folder, with None for a folder. A link counts as one with nothing in it."""
        at = self.path / folder
        if at.is_symlink():
            return {}
        return {p.name: p.stat().st_size if p.is_file() and not p.is_symlink() else None for p in at.iterdir() if not _is_macs(p)}

    def read(self, name):
        """What is in a file, or None when there is none."""
        path = self.path / name
        try:
            return None if path.is_dir() else path.read_bytes()
        except FileNotFoundError:
            return None

    def free(self):
        return shutil.disk_usage(self.path).free

    def make(self, folder):
        (self.path / folder).mkdir()
        self._tidy(folder)

    def write(self, name, data):
        with open(self.path / name, "wb") as f:
            f.write(data)
            f.flush()
            os.fsync(f.fileno())
        self._tidy(name)

    def rename(self, name, to):
        """`to` is replaced when it is there."""
        patiently(lambda: os.replace(self.path / name, self.path / to))
        self._tidy(to)

    def remove(self, name):
        with contextlib.suppress(FileNotFoundError):
            patiently((self.path / name).unlink)
        self._tidy(name)

    def drop(self, folder):
        """Remove a folder and what is in it."""
        shutil.rmtree(self.path / folder)
        self._tidy(folder)

    def settle(self, folder=""):
        """Have the system write down what is in a folder."""
        if os.name == "nt":
            return  # Windows doesn't hold back what it writes on a removable drive
        with contextlib.suppress(OSError):
            fd = os.open(self.path / folder, os.O_RDONLY)
            try:
                os.fsync(fd)
            finally:
                os.close(fd)

    def _tidy(self, name):
        """Take away the second file that a Mac writes beside every file. It would fill the board."""
        path = self.path / name
        with contextlib.suppress(OSError):
            if _is_macs(beside := path.with_name(f"._{path.name}")):
                beside.unlink()


def _is_macs(path):
    """The second file a Mac writes beside every file on such a drive, for what a small drive can't hold."""
    if path.name == ".DS_Store":
        return True
    if not path.name.startswith("._"):
        return False
    try:
        with open(path, "rb") as f:
            return f.read(4) == b"\0\x05\x16\x07"
    except OSError:
        return False
