"""For Python that keeps a computer busy: many designs, many renders, a pool of processes.

A script that calls `again()` first starts itself anew in this computer's queue (scripts/queue.sh). Without a queue it runs as it
is. In a queue it gets 10 minutes, so what takes longer has to be started in parts, or carry on where it stopped. A pool takes `workers()`: four in a queue, because others work on that computer too, and otherwise what it has."""

import os
import pathlib
import sys


def again():
    if os.name != "nt" and not os.environ.get("NURB_QUEUED"):
        sys.stdout.flush()
        os.execv(pathlib.Path(__file__).with_name("queue.sh"), ["queue.sh", "test", sys.executable, *sys.orig_argv[1:]])


def workers():
    return int(os.environ.get("JOBS") or os.cpu_count() or 2)
