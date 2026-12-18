"""Stop this checkout's dev servers on macOS, never by process name or port alone."""

import os
from pathlib import Path
import re
import signal
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parents[1]
DEBUG = ROOT / "desktop/src-tauri/target/debug"


def dev_command(command):
    # npm passes an absolute bin path. Allow flags on dev servers, never vite build.
    if command in {str(DEBUG / "nurb"), str(DEBUG / "bundle/macos/nurb.app/Contents/MacOS/nurb")}:
        return True
    if re.fullmatch(re.escape(str(ROOT / "engine/.venv/bin/python")) + r" -m nurb\.serve( --port \d+)?", command):
        return True
    return bool(re.fullmatch(
        r"(?:\S*/)?node " + re.escape(str(ROOT)) +
        r"/(?:packages/ui/|packages/workbench/|desktop/|video/|relay/)?node_modules/\.bin/"
        r"(?:vite(?: preview)?(?: --.*)?|tauri dev(?: .*)?|wrangler dev(?: .*)?|remotion studio .*)",
        command,
    ))


def matching(rows):
    processes = {}
    for row in rows.splitlines():
        fields = row.split(None, 2)
        if len(fields) != 3 or not all(field.isdigit() for field in fields[:2]):
            continue
        pid, parent, command = fields
        processes[int(pid)] = int(parent), command
    for pid, (parent, command) in processes.items():
        if not dev_command(command):
            continue
        # xdist can put an extra Python worker between pytest and a route server.
        while parent in processes and parent > 1:
            parent, ancestor = processes[parent]
            if "pytest" in ancestor:
                break
        else:
            yield pid


def running():
    rows = subprocess.check_output(
        ["ps", "-ww", "-U", str(os.getuid()), "-o", "pid=,ppid=,command="],
        text=True, errors="replace",
    )
    return set(matching(rows))


if __name__ == "__main__":
    if sys.platform != "darwin":
        raise SystemExit("npm run stop requires macOS. Use Ctrl+C in each dev terminal.")
    pids = running()
    for pid in pids:
        try:
            os.kill(pid, signal.SIGTERM)
        except ProcessLookupError:
            pass
    for _ in range(50):
        if not pids:
            break
        time.sleep(0.1)
        pids.intersection_update(running())
    if pids:
        raise SystemExit(f"Still running: {sorted(pids)}")
    print("Dev processes stopped.")
