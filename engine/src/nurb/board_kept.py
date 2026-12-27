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
import subprocess
import sys

from . import db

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
    tag = kept / "CACHEDIR.TAG"
    if not tag.exists():
        if sys.platform == "darwin":
            with contextlib.suppress(OSError, subprocess.SubprocessError):
                subprocess.run(["/usr/bin/tmutil", "addexclusion", str(kept)], capture_output=True, timeout=10)
        tag.write_text(TAG, encoding="utf-8")
    return kept


def close(copy):
    """Only this account may read the files of one copy."""
    if os.name == "nt":
        return  # the folder is inside the account's own, and Windows hands that on
    for path in [copy, *copy.rglob("*")]:
        path.chmod(0o700 if path.is_dir() else 0o600)
