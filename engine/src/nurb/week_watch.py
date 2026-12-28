"""Looks at the memory of one pretend week on a Mac that holds no limit itself, and ends it when it has too much.

It is a process of its own that does nothing else, because nurb itself can be busy: a look that comes a few seconds late
is several GB late. It says when it looks, and only then does nurb hand the program over.
"""

import ctypes
import os
import signal
import sys
import time

FIRST, OFTEN, LATER = 10, 0.002, 0.01  # seconds: a program that fills the memory does so at once


def main(pid, most):
    lib, said = ctypes.CDLL(None), (ctypes.c_uint64 * 40)()
    lib.pthread_set_qos_class_self_np(0x21, 0)  # it gets its turn before everything that isn't on screen
    began = None
    while lib.proc_pid_rusage(pid, 0, said) == 0:
        if said[9] > most:  # see weeks.footprint
            os.kill(pid, signal.SIGKILL)
            return
        if began is None:
            began = time.monotonic()
            os.write(1, b"looking\n")
        time.sleep(OFTEN if time.monotonic() - began < FIRST else LATER)


if __name__ == "__main__":
    main(int(sys.argv[1]), int(sys.argv[2]))
