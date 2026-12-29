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

    def test_says_changes_only_what_it_names(self):
        self.assertEqual(look.line("plant", None), look.SAYS["plant"])
        for says in ("soil=2.20 state=thirsty", "nurb soil=2.20 state=thirsty"):
            self.assertEqual(look.line("plant", says), look.SAYS["plant"].replace("soil=1.42 state=happy", "soil=2.20 state=thirsty"))
        self.assertEqual(look.line("other", "speed=3"), "nurb state=ready speed=3")
        with self.assertRaises(SystemExit):
            look.line("plant", "thirsty")

    def test_a_click_can_be_said_many_times(self):
        self.assertEqual(look.times("click", "Next x3"), ["Next"] * 3)
        self.assertEqual(look.times("click", "4 x 8 ft"), ["4 x 8 ft"])
        self.assertEqual(look.times("eval", "a x2"), ["a x2"])


if __name__ == "__main__":
    unittest.main()
