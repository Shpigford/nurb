"""again.py <seconds> <command>...: runs a command that loads something. One that takes longer or fails is ended, with all it started, and
run again, three times at most. GitHub's machines have servers that go silent or slow now and then, and a release waits for them."""

import os
import shutil
import signal
import subprocess
import sys

TRIES = 3


def end(process):
    if os.name == "nt":
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(process.pid)], capture_output=True)
    else:
        os.killpg(process.pid, signal.SIGKILL)
    process.wait()


def main(seconds, command):
    command = [shutil.which(command[0]) or command[0], *command[1:]]  # Windows has npm as npm.cmd
    for turn in range(1, TRIES + 1):
        process = subprocess.Popen(command, start_new_session=os.name != "nt")
        try:
            code = process.wait(seconds)
            why = f"ended with {code}"
        except subprocess.TimeoutExpired:
            end(process)
            code, why = 1, f"took over {seconds:g} seconds"
        if code == 0:
            return 0
        print(f"\n::warning::{' '.join(sys.argv[2:])} {why}, try {turn} of {TRIES}", flush=True)
    return code


if __name__ == "__main__":
    sys.exit(main(float(sys.argv[1]), sys.argv[2:]))
