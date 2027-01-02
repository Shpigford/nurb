"""Answers that took long to work out, on disk, so nobody waits for them twice.

People get an update of nurb nearly every day. An answer that was thrown away with each one, because some file of nurb's had
changed, had them wait half a minute for the steps of a robot again and again. So an answer belongs to the files that work it out
(`code`) and to all that it is asked with, and an update that leaves those alone leaves the answer standing.
"""

import contextlib
import functools
import hashlib
import json
import os
import pathlib
import threading
import zipfile

import numpy as np

from . import _native, db

ROOM = 200_000_000  # bytes on disk in all


class Unknown(Exception):
    """Something here has no name that means the same tomorrow, so an answer about it isn't kept."""


@functools.lru_cache(maxsize=32)
def code(*files):
    """What these files of nurb's say, by their names without `.py`, and the libraries that calculate for them. Whoever names files here names
    every one that has a say in the answer, and the compiled part counts with each file that uses it: `tests/test_kept_answers.py` holds each list against what the files import. Without any it is all of nurb."""
    import importlib.metadata

    out = hashlib.blake2b(" ".join(importlib.metadata.version(name) for name in ("numpy", "scipy", "trimesh", "manifold3d", "pillow")).encode(), digest_size=16)
    here = pathlib.Path(__file__).parent
    for file in [here / f"{name}.py" for name in files] or sorted(here.glob("*.py")):
        text = file.read_bytes()
        out.update(text + _native.SOURCES.encode() if b"_native" in text else text)
    return out.hexdigest()


def named(*what):
    """One name for all of this: numbers, words, arrays, and lists, tuples and dicts of them."""
    out = hashlib.blake2b(digest_size=16)

    def add(one):
        if isinstance(one, np.ndarray):
            if one.dtype.hasobject:
                raise Unknown(one.dtype)
            out.update(f"{one.dtype.str}{one.shape}".encode())
            out.update(np.ascontiguousarray(one).tobytes())
        elif isinstance(one, (list, tuple)):
            out.update(f"[{len(one)}".encode())
            for each in one:
                add(each)
        elif isinstance(one, dict):
            out.update(f"{{{len(one)}".encode())
            for pair in one.items():
                add(pair)
        elif isinstance(one, bytes):
            out.update(f"b{len(one)} ".encode())
            out.update(one)
        elif one is None or isinstance(one, (str, bool, int, float, np.generic)):
            said = repr(one.item() if isinstance(one, np.generic) else one).encode()
            out.update(f"{len(said)} ".encode() + said)
        else:
            raise Unknown(type(one))

    add(what)
    return out.hexdigest()


def _file(key):
    return db.home() / "moves" / (hashlib.blake2b(key.encode(), digest_size=16).hexdigest() + ".zip")


def find(key):
    """{name: bytes} of what is kept under this key, or None."""
    try:
        file = _file(key)
        with zipfile.ZipFile(file) as kept:
            found = {name: kept.read(name) for name in kept.namelist()}
        os.utime(file)  # the last one looked at is the last one dropped
    except Exception:  # not there, or damaged in one of the many ways a file can be: then it is made anew
        return None
    return found


def keep(key, parts):
    with contextlib.suppress(OSError):  # a full disk, or a build behind its walls, costs the next visit a few seconds and nothing else
        file = _file(key)
        file.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
        part = file.with_suffix(f".{os.getpid()}-{threading.get_ident()}.part")
        with zipfile.ZipFile(part, "w", zipfile.ZIP_DEFLATED, compresslevel=1) as kept:
            for name, data in parts.items():
                kept.writestr(name, data)
        part.replace(file)
        left = ROOM
        for old in sorted(file.parent.iterdir(), key=lambda f: -f.stat().st_mtime):
            left -= old.stat().st_size
            if left < 0 and old != file:
                old.unlink()


def find_json(key):
    try:
        return json.loads(find(key)["answer.json"])
    except (TypeError, KeyError, ValueError):
        return None


def keep_json(key, answer):
    keep(key, {"answer.json": json.dumps(answer)})
