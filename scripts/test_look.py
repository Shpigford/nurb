import os
import pathlib
import subprocess
import unittest

import look


class LookTests(unittest.TestCase):
    def test_it_ends_only_what_runs_from_this_checkout(self):
        other = subprocess.Popen(["sleep", "30"])
        try:
            look.end(other.pid)
            self.assertIsNone(other.poll())
        finally:
            other.kill()
            other.wait()
        self.assertFalse(look.ours(None))

    def test_a_print_a_wood_and_an_electronics_design_are_there(self):
        folders, starters = look.designs()
        self.assertTrue({"notch", "plant", "robot"} <= set(folders))
        self.assertIn("step_stool", starters)

    def test_the_library_is_never_the_persons_own(self):
        self.assertTrue(look.HERE.is_relative_to(look.ROOT))
        self.assertNotEqual(look.HERE, pathlib.Path(os.path.expanduser("~/.config/nurb")))


if __name__ == "__main__":
    unittest.main()
