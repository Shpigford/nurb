import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

HERE = Path(__file__).parent
# What the .pth file in engine/.venv does, with little time and a pretend kernel.
START = f"import sys; file = {str(HERE / 'turn.py')!r}; exec(compile(open(file).read().replace('SECONDS = 60', 'SECONDS = 1').replace('time.sleep(3)', 'time.sleep(0.2)'), file, 'exec'), {{'__name__': 'turn', '__file__': file}})\n"
BUSY = """
def busy(seconds):
    import manifold3d, time
    until = time.process_time() + seconds
    while time.process_time() < until:
        sum(range(1000))
"""


@unittest.skipIf(os.name == "nt", "there is no queue on Windows")
class TurnTests(unittest.TestCase):
    def run_it(self, text, *flags, **env):
        with tempfile.TemporaryDirectory() as folder:
            Path(folder, "manifold3d.py").write_text("")
            script, queue = Path(folder, "mine.py"), Path(folder, "queue")
            queue.write_text("")
            queue.chmod(0o755)
            script.write_text(START + BUSY + text)
            env = {"PATH": os.environ["PATH"], "TMPDIR": folder, "NURB_QUEUE": str(queue), "PYTHONPATH": folder, **env}
            return subprocess.run([sys.executable, *flags, script], env=env, capture_output=True, text=True, timeout=60)

    def test_a_long_one_ends_with_what_to_do_and_a_quick_one_never_notices(self):
        ran = self.run_it("busy(20); print('done')")
        self.assertEqual((ran.returncode, ran.stdout), (-15, ""))
        self.assertIn("npm run py -- ", ran.stderr)
        self.assertEqual(self.run_it("busy(0.1); print('done')").stdout, "done\n")

    def test_a_pool_counts_as_one_and_ends_as_a_whole(self):
        ran = self.run_it("""
if __name__ == "__main__":
    import multiprocessing
    with multiprocessing.get_context("spawn").Pool(3) as pool:
        pool.map(busy, [20] * 3)
""")
        self.assertEqual(ran.returncode, -15, ran.stderr)

    def test_whoever_has_a_turn_or_no_queue_or_serves_is_left_alone(self):
        long = "busy(2); print('done')"
        for env in ({"SLOT_HELD": "1"}, {"NURB_QUEUED": "yes"}, {"NURB_QUEUE": ""}, {"CI": "true"}):
            self.assertEqual(self.run_it(long, **env).stdout, "done\n", env)
        self.assertEqual(self.run_it("import types; sys.modules['nurb.serve'] = types.ModuleType('serve'); " + long).stdout, "done\n")
        self.assertEqual(self.run_it("sys.path.insert(0, str(__import__('pathlib').Path(__file__).parent)); " + long, "-P").stdout, "done\n")


if __name__ == "__main__":
    unittest.main()
