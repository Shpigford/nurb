"""Where the copies go that nurb makes of a board before it changes anything.

What is on somebody's board can hold their Wi-Fi password, in plain text. So these copies stay on this computer:

- They are files beside the library and never in it. A share, a sync and an export are made from the library alone.
- Only the person's own account may open the folder.
- The system's own backup leaves it out: Time Machine by its mark, and others by the tag that many of them know.
- On Windows it isn't in the part of the account that a company copies to its server.
- Neither the build worker nor an agent is told where it is.
"""

import contextlib
import os
import pathlib
import plistlib
import re
import subprocess
import sys

from . import db

WORDS = re.compile(rb'WIFI_NAME = "[^\n]{1,200}"\nWIFI_PASSWORD = "')  # as `board_wifi.private` writes them, and nobody by chance
TAG = "Signature: 8a477f597d28d172789f06886806bc55\n# Copies of what was on a hobby board. They can hold a Wi-Fi password, so backups leave them out.\n"


def folder():
    """The one folder for all of them, made and closed when it isn't there yet."""
    home = db.home()
    if os.name == "nt" and not os.environ.get("NURB_HOME") and not os.environ.get("XDG_CONFIG_HOME") and (local := os.environ.get("LOCALAPPDATA")):
        home = pathlib.Path(local) / "nurb"
    kept = home / "board-copies"
    kept.mkdir(parents=True, exist_ok=True, mode=0o700)
    if os.name != "nt":
        kept.chmod(0o700)
    if sys.platform == "darwin" and not _left_out(kept):
        raise OSError("Time Machine can't be told to leave the copies of boards out")
    (kept / "CACHEDIR.TAG").write_text(TAG, encoding="utf-8")
    return kept


def _left_out(kept):
    """Give the folder Time Machine's own mark for what it leaves out, and look whether it is there. Asked every time,
    because the mark can get lost. `tmutil` writes the same one, and took 11 seconds for it on a busy Mac."""
    mark = "com.apple.metadata:com_apple_backup_excludeItem"
    value = plistlib.dumps("com.apple.backupd", fmt=plistlib.FMT_BINARY).hex()
    with contextlib.suppress(OSError, subprocess.SubprocessError):
        subprocess.run(["/usr/bin/xattr", "-wx", mark, value, str(kept)], capture_output=True, timeout=30)
        return mark in subprocess.run(["/usr/bin/xattr", str(kept)], capture_output=True, text=True, timeout=30).stdout
    return False


def holds_words(memory):
    """Whether a password that nurb put on a board is somewhere in its whole memory, also one that was deleted since. Such a copy
    isn't kept. `memory` is as the chip has it, or in the pieces of a UF2 file."""
    if memory[:4] == b"UF2\n":
        memory = b"".join(memory[at + 32:at + 32 + min(476, int.from_bytes(memory[at + 16:at + 20], "little"))] for at in range(0, len(memory), 512))
    return WORDS.search(memory) is not None


def close(copy):
    """Only this account may read the files of one copy."""
    if os.name == "nt":
        return  # the folder is inside the account's own, and Windows hands that on
    for path in [copy, *copy.rglob("*")]:
        path.chmod(0o700 if path.is_dir() else 0o600)
