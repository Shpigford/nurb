"""A few processes that only draw, for work with more than a hundred pictures, like everything somebody publishes.

A picture is a third of a second of numpy in many small steps, and Python lets only one thread at a time do those. So the
threads that make pages hand their pictures over here and wait. A drawer has nothing but what it was handed, goes before
nobody else on this computer, and nothing depends on it: a picture that one never finished is drawn by whoever wanted it.
"""

import contextlib
import os
import pathlib
import pickle
import queue
import struct
import subprocess
import sys
import threading

from . import crew

_there, _lock = [], threading.Lock()  # those who are hired now, the last one first in line


class Drawers:
    def __init__(self, many):
        self.free, self.all, self.users = queue.SimpleQueue(), [], 0
        for _ in range(many):
            # Isolated, so nothing in the person's environment is imported.
            one = subprocess.Popen(
                [sys.executable, "-I", "-c", "import sys; sys.path.insert(0, sys.argv[1]); from nurb import drawers; drawers.work()", str(pathlib.Path(__file__).parents[1])],
                stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, creationflags=subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0,
            )
            crew.lower(one)
            self.all.append(one)
            self.free.put(one)

    def draw(self, what, args, more):
        one = self.free.get()
        try:
            _send(one.stdin, (what, args, more))
            fine, said = _read(one.stdout)
        except (OSError, EOFError):
            fine, said = None, None
        finally:
            self.free.put(one)  # one that died says so at once, and the next picture is drawn at home too
        return fine, said

    def end(self):
        for one in self.all:
            one.kill()
        for one in self.all:
            one.wait()
            one.stdin.close()
            one.stdout.close()


@contextlib.contextmanager
def hired(many=None):
    """Drawers for as long as this lasts, as many as this computer has room for. With none, all is drawn by who wants it."""
    many = crew.size() if many is None else many
    if not many:
        yield
        return
    try:
        here = Drawers(many)
    except OSError:
        yield
        return
    with _lock:
        _there.append(here)
    try:
        yield
    finally:
        with _lock:
            _there.remove(here)
        here.end()


def call(what, *args, **more):
    """`raster.frame`, `raster.pointed_out` or `share.cutout`, by its name, drawn by a drawer when there is one."""
    with _lock:
        here = _there[-1] if _there else None
    if here:
        try:
            fine, said = here.draw(what, args, more)
        except (pickle.PicklingError, AttributeError, TypeError):
            fine = None  # a thing that can't be handed over
        if fine:
            return said
        if fine is False:
            raise said
    return _known(what)(*args, **more)


def _known(what):
    from . import raster, share

    return {"frame": raster.frame, "pointed_out": raster.pointed_out, "cutout": share.cutout}[what]


def _send(to, it):
    data = pickle.dumps(it, protocol=5)
    to.write(struct.pack("<Q", len(data)))
    to.write(data)
    to.flush()


def _read(of):
    head = of.read(8)
    if len(head) < 8:
        raise EOFError
    data = of.read(struct.unpack("<Q", head)[0])
    return pickle.loads(data)


def work():
    """What a drawer does, until nobody is there any more."""
    out = os.fdopen(os.dup(1), "wb")
    os.dup2(2, 1)  # whatever a library prints
    with contextlib.suppress(EOFError, OSError):
        while True:
            what, args, more = _read(sys.stdin.buffer)
            try:
                said = True, _known(what)(*args, **more)
            except ValueError as why:
                said = False, why
            _send(out, said)
