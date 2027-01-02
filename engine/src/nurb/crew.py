"""More engine processes: for the parts of a big assembly that have to be made again, and for many parts ahead of time.

A cut on all cores takes a third more of the processor than on one, and comes back little sooner. So whoever has many
parts to make gives each one core, and makes as many at once as there are cores and memory (`size`). Those that nurb
builds by itself are `engine_run.beside`. The rest here is about an assembly.

After an update, or a change to a file that many parts share, most of an assembly's parts are built, drawn and
checked again, and none of that needs another part. The worker lists the parts it misses, everybody takes one at a
time, the worker included, and a part that is done is read back from the kept parts (`built_parts`). So nothing
depends on a helper: a part that one never finished is made by the worker itself.

This runs in the serve. A helper is a worker like any other, behind the same walls.
"""

import collections
import contextlib
import ctypes
import os
import shutil
import sys
import threading

from .platform_support import temporary_folder

IDLE = 20  # seconds a helper waits for more before it goes
FEWEST = 3  # parts to make before starting a helper pays


TIGHT = 3  # GB that have to be free before nurb does anything ahead of time


def memory():
    """(GB this computer has, GB of it that are free), or (0, 0) where it does not say. What the system can take back
    at once, like files it read, counts as free. Under pressure nothing is."""
    try:
        if sys.platform == "darwin":
            kernel = ctypes.CDLL(None)

            def ask(name, kind):
                value = kind()
                if kernel.sysctlbyname(name, ctypes.byref(value), ctypes.byref(ctypes.c_size_t(ctypes.sizeof(value))), None, 0):
                    raise OSError(name)
                return value.value

            total = ask(b"hw.memsize", ctypes.c_uint64) / 2**30
            return total, 0 if ask(b"kern.memorystatus_vm_pressure_level", ctypes.c_int) > 1 else total * ask(b"kern.memorystatus_level", ctypes.c_int) / 100
        if sys.platform == "win32":
            class Status(ctypes.Structure):
                _fields_ = [("length", ctypes.c_uint32), ("load", ctypes.c_uint32), *((n, ctypes.c_uint64) for n in "total free page freepage virtual freevirtual more".split())]

            status = Status(length=ctypes.sizeof(Status))
            if not ctypes.WinDLL("kernel32").GlobalMemoryStatusEx(ctypes.byref(status)):
                raise OSError("GlobalMemoryStatusEx")
            return status.total / 2**30, status.free / 2**30
        with open("/proc/meminfo") as said:
            rows = dict(line.split(":", 1) for line in said)
        return tuple(int(rows[name].split()[0]) / 2**20 for name in ("MemTotal", "MemAvailable"))
    except (AttributeError, KeyError, OSError, ValueError):
        return 0, 0


EACH = 1  # GB a helper takes at most: 0.3 as it starts, and the rest for the part it is on


def size():
    """How many helpers this computer has room for now, those that are there counted in: one for each core but the
    worker's own, and never more than the memory holds. Anybody else who wants a core goes before them (`lower`)."""
    return max(0, min((os.cpu_count() or 1) - 1, len(_hired) + int((memory()[1] - TIGHT) / EACH)))


def lower(process):
    """Let everything else on this computer go before a process, for good. It still gets on while the rest is busy."""
    try:
        if sys.platform == "win32":
            _windows(process.pid, 0x4000)
        else:
            os.setpriority(os.PRIO_PROCESS, process.pid, 10)
    except (AttributeError, OSError):
        pass  # it only runs at the ordinary priority then


def _windows(pid, level):
    kernel = ctypes.WinDLL("kernel32")
    kernel.OpenProcess.restype = ctypes.c_void_p
    handle = kernel.OpenProcess(0x0200, False, pid)
    if handle:
        kernel.SetPriorityClass(ctypes.c_void_p(handle), level)
        kernel.CloseHandle(ctypes.c_void_p(handle))


_held = []


def cores(many):
    """Let this process, and the library that cuts solids in it, have so many cores at most. It would take all there are."""
    try:
        if sys.platform == "linux":
            some = sorted(_held or os.sched_getaffinity(0))
            _held[:] = some
            for thread in os.listdir("/proc/self/task"):
                with contextlib.suppress(OSError):  # it just ended
                    os.sched_setaffinity(int(thread), some[:many])
        elif sys.platform == "win32":
            kernel = ctypes.WinDLL("kernel32")
            kernel.GetCurrentProcess.restype = ctypes.c_void_p
            kernel.SetProcessAffinityMask(ctypes.c_void_p(kernel.GetCurrentProcess()), ctypes.c_size_t((1 << min(many, os.cpu_count() or 1)) - 1))
        else:
            _held[:] = [_limit(many, _held)]
    except (AttributeError, OSError):
        pass  # it only goes before nobody then


def _limit(many, before):
    """A Mac pins nothing to a core, and there the library has its own switch: oneTBB's `global_control`, whose first kind is
    how many threads there may be at once."""
    import manifold3d

    class Control(ctypes.Structure):
        _fields_ = [("value", ctypes.c_size_t), ("reserved", ctypes.c_ssize_t), ("kind", ctypes.c_int)]

    library, control = ctypes.CDLL(manifold3d.__file__), Control(many, 0, 0)
    for old in before:
        library._ZN3tbb6detail2r17destroyERNS0_2d114global_controlE(ctypes.byref(old))
    library._ZN3tbb6detail2r16createERNS0_2d114global_controlE(ctypes.byref(control))
    return control


def quiet(process, on):
    """Let a process have only what nobody else wants of this computer, or make it an ordinary one again. Not on Linux,
    where an ordinary user can lower a process and never raise it again: the worker would stay slow for whoever asks next."""
    pid = getattr(process, "pid", None)
    if pid is None:
        return
    try:
        if sys.platform == "darwin":
            # PRIO_DARWIN_PROCESS and PRIO_DARWIN_BG: the slow cores, and the disk after everybody else.
            ctypes.CDLL(None).setpriority(4, pid, 0x1000 if on else 0)
        elif sys.platform == "win32":
            _windows(pid, 0x40 if on else 0x20)
    except (AttributeError, OSError):
        pass  # it only runs at the ordinary priority then


# Every helper there is, whichever project it is for: they share one computer.
_hired = set()
hired, gone = _hired.add, _hired.discard


class Copy:
    """A project's folder as it was when its parts were given out. The next build writes that folder anew while a
    helper may still be reading it, and what it made of both would be kept as made of the first."""

    def __init__(self, root, beside, users):
        self.folder = temporary_folder(beside, "crew-")
        self.path = self.folder.name
        self.users, self.lock = users, threading.Lock()
        shutil.copytree(root, self.path, dirs_exist_ok=True, ignore=shutil.ignore_patterns("__pycache__"))

    def done(self):
        """One part less that needs it."""
        with self.lock:
            self.users -= 1
            if self.users == 0:
                with contextlib.suppress(OSError):
                    self.folder.cleanup()


def _done(request):
    if request["folder"]:
        request["folder"].done()


class Crew:
    """The helpers of one worker. `hire` makes a worker."""

    def __init__(self, hire):
        self.hire = hire
        self.there = threading.Condition()
        self.waiting = collections.deque()  # requests, by the file each part is kept in
        self.making = set()  # the files of those a helper is on
        self.helpers = []
        self.alone = set()  # files of parts that cannot be handed over: one drawn in an installed font, or a gear
        self.quietly = False

    def want(self, requests, most):
        """These parts are missing, in the order the assembly places them. One a helper is on already stays with it.
        `most` is how many helpers may work on them."""
        with self.there:
            self.waiting = collections.deque()
            for request in requests:
                if request["file"] in self.making | self.alone:
                    _done(request)
                else:
                    self.waiting.append(request)
            here = min((most + 1) // 2 if self.quietly else most, len(self.waiting) - 1)
            for _ in range(min(here - len(self.helpers), most - len(_hired))):
                helper = self.hire()
                _hired.add(helper)
                self.helpers.append(helper)
                threading.Thread(target=self._work, args=(helper,), daemon=True).start()
            self.there.notify_all()

    def next(self):
        """What the worker does now: `take` this file's part, or wait while the helpers have `making` in hand."""
        with self.there:
            # Ahead of time the worker itself has next to nothing of the computer, so it leaves them to its helpers.
            mine = self.waiting and not (self.quietly and self.helpers)
            taken = self.waiting.popleft() if mine else None
            if taken:
                _done(taken)
            return {"take": taken and taken["file"],
                    "making": [*self.making], "waiting": [r["file"] for r in self.waiting]}

    def rest(self):
        """The build is over, so nobody begins another part. What is in hand is finished: the next build wants it too."""
        self._drop()

    def _drop(self):
        with self.there:
            for request in self.waiting:
                _done(request)
            self.waiting.clear()

    def hush(self, on):
        """Work ahead of time, with half the helpers, or for somebody who waits."""
        with self.there:
            self.quietly = on

    def leave(self):
        self._drop()
        with self.there:
            # None of them is this crew's from here on, nor what it has in hand: the next build may come before they end.
            helpers, self.helpers = self.helpers, []
            self.making.clear()
            _hired.difference_update(helpers)  # ending one takes a while, and the next build wants its place now
            self.there.notify_all()
        for helper in helpers:
            helper.end()

    def _work(self, helper):
        try:
            while True:
                with self.there:
                    if not self.there.wait_for(lambda: helper not in self.helpers or self.waiting, IDLE) or helper not in self.helpers:
                        break
                    request = self.waiting.popleft()
                    file = request["file"]
                    self.making.add(file)
                try:
                    said = helper.run({k: v for k, v in request.items() if k not in ("file", "folder")}, 240)
                    if said.get("kept") is False:
                        self.alone.add(file)
                finally:
                    with self.there:
                        if helper in self.helpers:
                            self.making.discard(file)
                    _done(request)
        finally:
            with self.there:
                if helper in self.helpers:
                    self.helpers.remove(helper)
            _hired.discard(helper)
            helper._stop()
