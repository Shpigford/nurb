"""A few more engine processes for one project, for the parts of a big assembly that have to be made again.

After an update, or a change to a file that many parts share, most of an assembly's parts are built, drawn and
checked again, and none of that needs another part. The worker lists the parts it misses, everybody takes one at a
time, the worker included, and a part that is done is read back from the kept parts (`built_parts`). So nothing
depends on a helper: a part that one never finished is made by the worker itself.

This runs in the serve. A helper is a worker like any other, behind the same walls.
"""

import collections
import ctypes
import os
import sys
import threading

IDLE = 20  # seconds a helper waits for more before it goes
FEWEST = 3  # parts to make before starting a helper pays


def size():
    """How many helpers this computer has room for."""
    cores = os.cpu_count() or 1
    try:
        memory = os.sysconf("SC_PAGE_SIZE") * os.sysconf("SC_PHYS_PAGES") // 2**30
    except (AttributeError, OSError, ValueError):
        memory = 16  # Windows does not say it here
    return max(0, min(5, cores // 3, memory // 6))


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


def quiet(process, on):
    """Let a process have only what nobody else wants of this computer, or make it an ordinary one again."""
    pid = getattr(process, "pid", None)
    if pid is None:
        return
    try:
        if sys.platform == "darwin":
            # PRIO_DARWIN_PROCESS and PRIO_DARWIN_BG: the slow cores, and the disk after everybody else.
            ctypes.CDLL(None).setpriority(4, pid, 0x1000 if on else 0)
        elif sys.platform == "win32":
            _windows(pid, 0x40 if on else 0x20)
        else:
            for thread in os.listdir(f"/proc/{pid}/task"):
                os.sched_setscheduler(int(thread), os.SCHED_IDLE if on else os.SCHED_OTHER, os.sched_param(0))
    except (AttributeError, OSError):
        pass  # it only runs at the ordinary priority then


class Crew:
    """The helpers of one worker. `hire` makes a worker."""

    def __init__(self, hire):
        self.hire = hire
        self.there = threading.Condition()
        self.waiting = collections.deque()  # requests, by the file each part is kept in
        self.making = set()  # the files of those a helper is on
        self.helpers = []
        self.quietly = False
        self.gone = False

    def want(self, requests):
        """These parts are missing, in the order the assembly places them. One a helper is on already stays with it."""
        with self.there:
            self.waiting = collections.deque(r for r in requests if r["file"] not in self.making)
            self.gone = False
            most = min((size() + 1) // 2 if self.quietly else size(), len(self.waiting) - 1)
            for _ in range(most - len(self.helpers) if len(self.waiting) >= FEWEST else 0):
                helper = self.hire()
                self.helpers.append(helper)
                threading.Thread(target=self._work, args=(helper,), daemon=True).start()
            self.there.notify_all()

    def next(self):
        """What the worker does now: `take` this file's part, or wait while the helpers have `making` in hand."""
        with self.there:
            # Ahead of time the worker itself has next to nothing of the computer, so it leaves them to its helpers.
            mine = self.waiting and not (self.quietly and self.helpers)
            return {"take": self.waiting.popleft()["file"] if mine else None,
                    "making": [*self.making], "waiting": [r["file"] for r in self.waiting]}

    def rest(self):
        """The build is over, so nobody begins another part. What is in hand is finished: the next build wants it too."""
        with self.there:
            self.waiting.clear()

    def hush(self, on):
        """Work ahead of time, with half the helpers, or for somebody who waits."""
        with self.there:
            self.quietly = on

    def leave(self):
        with self.there:
            self.gone = True
            self.waiting.clear()
            helpers = [*self.helpers]
            self.there.notify_all()
        for helper in helpers:
            helper.end()

    def _work(self, helper):
        try:
            while True:
                with self.there:
                    if not self.there.wait_for(lambda: self.gone or self.waiting, IDLE) or self.gone:
                        break
                    request = self.waiting.popleft()
                    file = request["file"]
                    self.making.add(file)
                try:
                    helper.run({k: v for k, v in request.items() if k != "file"}, 240)
                finally:
                    with self.there:
                        self.making.discard(file)
        finally:
            with self.there:
                self.helpers.remove(helper)
            helper._stop()
