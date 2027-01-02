"""How many test processes `-n auto` starts on somebody's own computer: as many as are free. Several checkouts of nurb run their tests
at once there, beside everything else, and more processes than cores make each run slower. Nobody waits: one process is always there."""

import contextlib
import os
import pathlib
import subprocess
import sys
import tempfile

MOST = 4  # for one run; more finish hardly sooner, because the longest test takes as long as before
_held = []


def _busy():
    """How many cores everything on this computer uses."""
    said = subprocess.run(["ps", "-A", "-o", "%cpu="], capture_output=True, text=True).stdout
    return sum(float(one.replace(",", ".")) for one in said.split()) / 100


def take(most=MOST):
    """Holds up to `most` places until this process ends, however it ends, and says how many there are."""
    if sys.platform == "win32" or os.environ.get("CI") or os.environ.get("PYTEST_XDIST_AUTO_NUM_WORKERS"):
        return None  # pytest's own answer. A job in the queue has its turn, and the queue says four there
    import fcntl

    cores = os.cpu_count() or 4
    folder = pathlib.Path(tempfile.gettempdir(), f"nurb-places-{os.getuid()}")
    folder.mkdir(mode=0o700, exist_ok=True)
    free = max(1, min(most, int(cores - _busy())))
    for i in range(max(2, cores - 4)):  # the rest is for whoever works at this computer
        if len(_held) == free:
            break
        with contextlib.suppress(OSError):
            place = os.open(folder / str(i), os.O_CREAT | os.O_RDWR, 0o600)
            try:
                fcntl.flock(place, fcntl.LOCK_EX | fcntl.LOCK_NB)
                _held.append(place)
            except BlockingIOError:
                os.close(place)
    return max(1, len(_held))
