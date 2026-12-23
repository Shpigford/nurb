"""A part's Print view kept on disk, so a second visit is instant after a restart too.

Laying a big assembly out starts with building all of it, which on a cold engine takes most
of a minute. A layout belongs to one build on one printer, and its key says both, so a kept
one is never out of date: it is only never asked for again, and the oldest make room.
"""

import contextlib
import hashlib
import json
import os
import zipfile

from . import db

ROOM = 400_000_000  # bytes in all, about twenty plates of the biggest assembly measured


def _file(key):
    from .engine_run import _engine  # another nurb can lay the same part out differently

    return db.home() / "prints" / (hashlib.blake2b(f"{_engine()} {key}".encode(), digest_size=16).hexdigest() + ".zip")


def find(key):
    """What `engine_run.print_geometry` made for this key, or None."""
    file = _file(key)
    try:
        with zipfile.ZipFile(file) as kept:
            made = json.loads(kept.read("made.json"))
            for i, plate in enumerate(made["plates"]):
                plate["glb"] = kept.read(f"{i}.glb")
        os.utime(file)  # the last one looked at is the last one dropped
    except (OSError, KeyError, ValueError, zipfile.BadZipFile):
        return None
    return made


def keep(key, made):
    file = _file(key)
    with contextlib.suppress(OSError):  # a full disk costs the next visit its head start and nothing else
        file.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
        part = file.with_suffix(f".{os.getpid()}.part")
        with zipfile.ZipFile(part, "w") as kept:
            kept.writestr("made.json", json.dumps({**made, "plates": [{k: v for k, v in p.items() if k != "glb"} for p in made["plates"]]}))
            for i, plate in enumerate(made["plates"]):
                kept.writestr(f"{i}.glb", plate["glb"])
        part.replace(file)
        left = ROOM
        for old in sorted(file.parent.iterdir(), key=lambda f: -f.stat().st_mtime):
            left -= old.stat().st_size
            if left < 0 and old != file:
                old.unlink()
