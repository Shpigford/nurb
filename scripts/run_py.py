"""Runs a Python script of your own with nurb's engine: `npm run py -- .context/today.py [its arguments]`, or `-m` and a module.

It takes its turn in this computer's queue (scripts/queue.sh), a pool gets four processes, and the person's settings, library and
slicer stay out of reach: the home folder is a scratch one, gone afterwards. After 10 minutes the queue ends it. To look at many designs
or cases, `queued.results(look, names)` does four at a time, keeps each result as it comes, ends one that hangs, and gives the others a
turn every four minutes (scripts/queued.py has an example). For a plain loop that does the last of these only:

    import queued
    for name in queued.each(names):    # one such loop in a script; what it found is kept in a file, because it starts again
"""

import os
import pathlib
import shutil
import signal
import subprocess
import sys
import tempfile

import queued

ROOT = pathlib.Path(__file__).resolve().parents[1]
PYTHON = ROOT / "engine/.venv" / ("Scripts/python.exe" if os.name == "nt" else "bin/python")


def scratch(folder, module=False):
    (folder / "no-slicers").mkdir()
    return {
        "HOME": str(folder), "XDG_CONFIG_HOME": str(folder / "config"), "NURB_HOME": str(folder / "nurb"), "NURB_SLICER_APPLICATIONS": str(folder / "no-slicers"),
        "UV_CACHE_DIR": os.environ.get("UV_CACHE_DIR") or os.path.expanduser("~/.cache/uv"),
        "NURB_PARTS": str(folder / "done"), "PYTHON_CPU_COUNT": "4", "PYTHONUNBUFFERED": "1",
        # Only a script of one's own needs `queued`. A test would take the scripts here for modules a design can't have, like `look`.
        "PYTHONPATH": os.pathsep.join(filter(None, [not module and str(ROOT / "scripts"), os.environ.get("PYTHONPATH")])),
    }


def main(args):
    if not args or args[0] in ("-h", "--help"):
        print(__doc__)
        return 0 if args else 2
    folder = pathlib.Path(tempfile.mkdtemp(prefix="nurb-py-"))
    command = [*([] if os.name == "nt" else [ROOT / "scripts/queue.sh", "test"]), PYTHON, *args]
    job = None
    queued.engine()  # here, because Rust is in the real home folder
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(143))
    try:
        env = {**os.environ, **scratch(folder, args[0] == "-m")}
        (folder / "done").touch()
        while True:
            # From where it was typed: npm itself goes to the root.
            job = subprocess.Popen(command, cwd=os.environ.get("INIT_CWD") or None, env=env)
            if (code := job.wait()) != queued.NEXT:
                return code
    finally:
        if job and job.poll() is None:
            job.terminate()
            job.wait()
        shutil.rmtree(folder, ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
