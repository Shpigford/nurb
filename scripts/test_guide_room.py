import unittest

import guide_room


class GuideRoom(unittest.TestCase):
    def test_only_the_text_that_changed_counts(self):
        long = "x" * 20_000
        self.assertTrue(guide_room.too_long("engine/src/nurb/topics/magnets.md", long))
        self.assertTrue(guide_room.too_long("engine/src/nurb/topics/parts/lithium.md", "x" * 2_701))
        self.assertFalse(guide_room.too_long("engine/src/nurb/topics/parts/lithium.md", "x" * 2_700))
        self.assertFalse(guide_room.too_long("engine/src/nurb/checks.py", long))

    def test_each_section_of_the_doctrine_has_its_own(self):
        said = guide_room.too_long("engine/src/nurb/doctrine.md", "# a\n\n## Aesthetics\n" + "x" * 1_400 + "\n\n## Load path\n" + "x" * 1_600 + "\n### Holes\n" + "x" * 1_400)
        self.assertEqual(len(said), 1)
        self.assertIn("Load path", said[0])


if __name__ == "__main__":
    unittest.main()
