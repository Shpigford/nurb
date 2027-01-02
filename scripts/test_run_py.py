import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

import run_py

SCRIPT = """
import os, pathlib, queued
for name in queued.each(["a", "b", "c"], minutes=0):
    pathlib.Path(__file__).with_name("said").open("a").write(f"{name} {os.environ['NURB_HOME'].startswith(os.environ['HOME'])} {os.cpu_count()}\\n")
"""


ROUND = """
import os, pathlib, sys, time, queued

def look(name):
    if name == "stuck":
        time.sleep(60)
    if name == "dies":
        os._exit(9)
    if name == "fails":
        raise ValueError("no such design")
    time.sleep(0.3)
    return {"name": name}

if __name__ == "__main__":
    said = queued.results(look, ["stuck", "dies", "fails", *"abcdefgh"], minutes=0.02, turn=0.008)
    print(len(said), said["stuck"]["error"], said["dies"]["error"], said["fails"]["error"].splitlines()[-1], said["h"], sep="|")
"""


@unittest.skipUnless(run_py.PYTHON.exists() and os.name != "nt", "needs the engine's environment and a POSIX shell")
class RunPyTests(unittest.TestCase):
    def test_a_script_takes_a_turn_for_each_part_and_never_sees_the_persons_home(self):
        with tempfile.TemporaryDirectory() as folder:
            script, queue, turns = Path(folder, "mine.py"), Path(folder, "queue"), Path(folder, "turns")
            script.write_text(SCRIPT)
            queue.write_text(f'#!/bin/sh\necho "$HOME" >> "{turns}"\nshift 4\nexec "$@"\n')
            queue.chmod(0o755)
            ran = subprocess.run([sys.executable, "run_py.py", script], cwd=Path(__file__).parent, env={**{k: v for k, v in os.environ.items() if k != "SLOT_HELD"}, "NURB_QUEUE": str(queue)}, capture_output=True, text=True)
            self.assertEqual(ran.returncode, 0, ran.stderr)
            self.assertEqual(Path(folder, "said").read_text(), "a True 4\nb True 4\nc True 4\n")
            homes = turns.read_text().splitlines()
            self.assertEqual((len(homes), len(set(homes))), (3, 1))
            self.assertNotEqual(homes[0], os.path.expanduser("~"))
            self.assertFalse(Path(homes[0]).exists())

    def test_a_round_goes_on_in_its_next_turn_and_one_that_hangs_holds_nobody_up(self):
        with tempfile.TemporaryDirectory() as folder:
            script, queue, turns = Path(folder, "round.py"), Path(folder, "queue"), Path(folder, "turns")
            script.write_text(ROUND)
            queue.write_text(f'#!/bin/sh\necho turn >> "{turns}"\nshift 4\nexec "$@"\n')
            queue.chmod(0o755)
            env = {k: v for k, v in os.environ.items() if k not in ("SLOT_HELD", "NURB_QUEUED")}
            for _ in range(2):  # and a second round starts anew
                turns.write_text("")
                ran = subprocess.run([sys.executable, "run_py.py", script], cwd=Path(__file__).parent, env={**env, "NURB_QUEUE": str(queue)}, capture_output=True, text=True)
                self.assertEqual((ran.returncode, ran.stdout), (0, "11|not done after 0.02 min|its process ended with 9|ValueError: no such design|{'name': 'h'}\n"), ran.stderr)
                self.assertGreater(len(turns.read_text().splitlines()), 1)
                self.assertEqual(len(Path(folder, "round.jsonl").read_text().splitlines()), 11)

    def test_only_a_script_finds_the_scripts_here_as_modules(self):
        with tempfile.TemporaryDirectory() as folder:
            Path(folder, "script").mkdir()
            Path(folder, "module").mkdir()
            scripts = str(Path(run_py.__file__).resolve().parent)
            self.assertIn(scripts, run_py.scratch(Path(folder, "script"))["PYTHONPATH"].split(os.pathsep))
            self.assertNotIn(scripts, run_py.scratch(Path(folder, "module"), True)["PYTHONPATH"].split(os.pathsep))


if __name__ == "__main__":
    unittest.main()
