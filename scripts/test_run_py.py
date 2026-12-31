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


@unittest.skipUnless(run_py.PYTHON.exists() and os.name != "nt", "needs the engine's environment and a POSIX shell")
class RunPyTests(unittest.TestCase):
    def test_a_script_takes_a_turn_for_each_part_and_never_sees_the_persons_home(self):
        with tempfile.TemporaryDirectory() as folder:
            script, queue, turns = Path(folder, "mine.py"), Path(folder, "queue"), Path(folder, "turns")
            script.write_text(SCRIPT)
            queue.write_text(f'#!/bin/sh\necho "$HOME" >> "{turns}"\nshift 4\nexec "$@"\n')
            queue.chmod(0o755)
            ran = subprocess.run([sys.executable, "run_py.py", script], cwd=Path(__file__).parent, env={**os.environ, "NURB_QUEUE": str(queue)}, capture_output=True, text=True)
            self.assertEqual(ran.returncode, 0, ran.stderr)
            self.assertEqual(Path(folder, "said").read_text(), "a True 4\nb True 4\nc True 4\n")
            homes = turns.read_text().splitlines()
            self.assertEqual((len(homes), len(set(homes))), (3, 1))
            self.assertNotEqual(homes[0], os.path.expanduser("~"))
            self.assertFalse(Path(homes[0]).exists())

    def test_only_a_script_finds_the_scripts_here_as_modules(self):
        with tempfile.TemporaryDirectory() as folder:
            Path(folder, "script").mkdir()
            Path(folder, "module").mkdir()
            scripts = str(Path(run_py.__file__).resolve().parent)
            self.assertIn(scripts, run_py.scratch(Path(folder, "script"))["PYTHONPATH"].split(os.pathsep))
            self.assertNotIn(scripts, run_py.scratch(Path(folder, "module"), True)["PYTHONPATH"].split(os.pathsep))


if __name__ == "__main__":
    unittest.main()
