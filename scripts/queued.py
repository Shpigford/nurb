"""For Python that keeps a computer busy: many designs, many renders, a pool of processes.

A script that calls `again()` first starts itself anew in this computer's queue (scripts/queue.sh). Without a queue it runs as it
is. In a queue it gets 10 minutes, so what takes longer has to be started in parts, or carry on where it stopped. `each()` does that. A pool takes `workers()`: four in a queue, because others work on that computer too, and otherwise what it has."""

import os
import pathlib
import sys
import time

NEXT = 99  # this part is over, and there is more to do


def again():
    if os.name != "nt" and not os.environ.get("NURB_QUEUED"):
        sys.stdout.flush()
        os.execv(pathlib.Path(__file__).with_name("queue.sh"), ["queue.sh", "test", sys.executable, *sys.orig_argv[1:]])


def workers():
    return int(os.environ.get("JOBS") or os.cpu_count() or 2)


def each(items, minutes=4):
    """Goes through them in parts, so that others get a turn in between. Only `npm run py` starts the next part."""
    kept = pathlib.Path(os.environ.get("NURB_PARTS") or os.devnull)
    done, began, first = set(kept.read_text().splitlines()), time.monotonic(), True
    for item in items:
        if str(item) in done:
            continue
        if "NURB_PARTS" in os.environ and not first and time.monotonic() - began > minutes * 60:
            sys.exit(NEXT)
        first = False
        yield item
        with kept.open("a") as file:
            file.write(f"{item}\n")
