"""Keeps heavy Python of one's own from running beside this computer's queue, however it is started.

`.claude/scripts/session-setup.sh` has the Python of engine/.venv run this as it starts (a .pth file, so nothing of it is in nurb).
Where there is a queue (scripts/queue.sh), a script that loads the CAD kernel without having its turn is a quick one: four of them run
at once on the whole computer, and after a minute of processor time it ends and says how to start it. nurb's own processes, its
server, the scripts in this folder and whatever the queue runs are left alone."""

import os
import sys

KERNEL = {"build123d", "manifold3d", "nanocct"}
SECONDS = 60  # of processor time, for a script and all it starts
AT_ONCE = 4
STARTER = "NURB_STARTED_BY"  # the first Python of a run. A pool's processes have it from there
HOW = """This took a minute of processor time outside of this computer's queue, so it ends here. Start it like this, and it takes its turn:
    npm run py -- {script}
Many designs or cases in one go, four at a time, each result kept as it comes: see queued.results in scripts/queued.py."""


def alone():
    """Whether this process is somebody's own script, and there is a queue that doesn't know of it."""
    if os.name == "nt" or os.environ.get("CI") or os.environ.get("NURB_QUEUED") or os.environ.get("SLOT_HELD"):
        return False
    if sys.flags.safe_path or sys.flags.isolated or "nurb.serve" in sys.orig_argv:  # nurb starts its own with -P
        return False
    if any(os.path.dirname(os.path.realpath(one)) == os.path.dirname(os.path.realpath(__file__)) for one in sys.orig_argv[1:] if one.endswith(".py")):
        return False
    import pwd

    queue = os.environ.get("NURB_QUEUE", f"{pwd.getpwuid(os.getuid()).pw_dir}/.local/bin/slot")
    return bool(queue) and os.access(queue, os.X_OK)


def place():
    """One of the few for quick ones, until this process ends. It waits two minutes at most, because whoever has one can be idle."""
    import fcntl
    import tempfile
    import time

    folder = os.path.join(tempfile.gettempdir(), f"nurb-quick-{os.getuid()}")
    os.makedirs(folder, mode=0o700, exist_ok=True)
    began = time.monotonic()
    while time.monotonic() - began < 120:
        for i in range(AT_ONCE):
            file = os.open(os.path.join(folder, str(i)), os.O_CREAT | os.O_RDWR, 0o600)
            try:
                return fcntl.flock(file, fcntl.LOCK_EX | fcntl.LOCK_NB)  # and it stays open
            except BlockingIOError:
                os.close(file)
        time.sleep(0.5)


def under(first):
    """{process: seconds of processor time} of that one and everything it started."""
    import subprocess

    rows = [row.split() for row in subprocess.run(["ps", "-axo", "pid=,ppid=,time="], capture_output=True, text=True).stdout.splitlines()]
    children, took = {}, {}
    for pid, parent, time in rows:
        children.setdefault(int(parent), []).append(int(pid))
        took[int(pid)] = sum(float(part.replace(",", ".")) * 60**i for i, part in enumerate(reversed(time.replace("-", ":").split(":"))))
    found = [first]
    for one in found:
        found += children.get(one, [])
    return {pid: took.get(pid, 0) for pid in found}


def watch(first):
    import resource
    import signal
    import time

    while True:
        time.sleep(3)
        ended = resource.getrusage(resource.RUSAGE_CHILDREN)
        run = under(first)
        if "nurb.serve" in sys.modules or os.getpid() not in run:  # the first one is gone, and its number can be another program's
            return
        if sum(run.values()) + ended.ru_utime + ended.ru_stime < SECONDS:
            continue
        words = [word for word in sys.orig_argv[1:] if word.endswith(".py")] if first == os.getpid() else []
        os.write(2, ("\n" + HOW.format(script=words[0] if words else "<the script>") + "\n").encode())
        for pid in [one for one in run if one != os.getpid()] + [os.getpid()]:
            try:
                os.kill(pid, signal.SIGTERM)
            except ProcessLookupError:
                pass


class Kernel:
    """Says when it is loaded. Python asks this first for each module."""

    def find_spec(self, name, path=None, target=None):
        if name not in KERNEL:
            return
        sys.meta_path.remove(self)
        first = int(os.environ[STARTER])
        import threading

        if first == os.getpid():
            place()
        threading.Thread(target=watch, args=(first,), daemon=True).start()


if alone():
    os.environ.setdefault(STARTER, str(os.getpid()))
    sys.meta_path.insert(0, Kernel())
