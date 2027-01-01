import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

HERE = Path(__file__).parent


@unittest.skipIf(os.name == "nt", "the scripts that use the queue need a POSIX shell")
class QueueTests(unittest.TestCase):
    def run_it(self, *words, queue=""):
        return subprocess.run(["sh", "queue.sh", *words], cwd=HERE, env={"PATH": os.environ["PATH"], "HOME": "/nowhere", "NURB_QUEUE": queue}, capture_output=True, text=True)

    def test_without_a_queue_the_command_just_runs(self):
        for limit in ([], ["-m", "40"], ["-m", "40", "--sim", "nurb x"]):
            ran = self.run_it("build", *limit, "sh", "-c", 'echo "$1 $NURB_QUEUED"; exit 3', "sh", "two words")
            self.assertEqual((ran.stdout, ran.returncode), ("two words none\n", 3))

    def test_a_queue_gets_the_kind_the_limit_and_the_command(self):
        with tempfile.TemporaryDirectory() as folder:
            queue = Path(folder, "queue")
            queue.write_text('#!/bin/sh\necho "$# $*"\nexit 75\n')
            queue.chmod(0o755)
            ran = self.run_it("test", "-m", "40", "make", "two words", queue=str(queue))
            self.assertEqual((ran.stdout, ran.returncode), ("6 --kind test -m 40 make two words\n", 75))
            self.assertEqual(self.run_it("build", "make", queue=str(queue)).stdout, "5 --kind build -m 10 make\n")
            self.assertEqual(self.run_it("release", "make", queue=str(queue)).stdout, "3 --kind release make\n")
            self.assertEqual(self.run_it("sim", "nurb x", queue=str(queue)).stdout, "2 sim nurb x\n")
            again = subprocess.run([sys.executable, "-c", "import queued; queued.again(); print('went on')", "two words"], cwd=HERE, env={"PATH": os.environ["PATH"], "NURB_QUEUE": str(queue)}, capture_output=True, text=True)
            self.assertRegex(again.stdout, r"^8 --kind test -m 10 \S+ -c import queued.* two words\n$")
