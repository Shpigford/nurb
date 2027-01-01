import unittest

import release_version


class Written(unittest.TestCase):
    def test_only_the_one_version_changes(self):
        text = '{\n  "version": "1.2.3",\n  "dependencies": {"@nurb/ui": "1.2.3", "clsx": "1.2.3"}\n}\n'
        self.assertEqual(release_version.written(text, "@nurb/ui", "1.3.0"), text.replace('"@nurb/ui": "1.2.3"', '"@nurb/ui": "1.3.0"'))

    def test_a_file_that_looks_different_stops_it(self):
        for text in ("{}", '"version": "1.2.3", "version": "1.2.3"'):
            with self.assertRaises(ValueError):
                release_version.written(text, "version", "1.3.0")


if __name__ == "__main__":
    unittest.main()
