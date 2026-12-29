import subprocess
import unittest
from pathlib import Path

import changed


class PageSteps(unittest.TestCase):
    def names(self, *files):
        return [name for name, *_ in changed.pages(list(files), False)]

    def test_a_change_brings_whoever_uses_it(self):
        self.assertEqual(self.names("engine/src/nurb/db.py"), [])
        self.assertEqual(self.names("desktop/src/App.tsx"), ["desktop types", "desktop tests"])
        workbench = ["packages/workbench types", "packages/workbench tests", "desktop types", "desktop tests"]
        self.assertEqual(self.names("packages/workbench/src/api.ts"), workbench)
        self.assertEqual(self.names("packages/ui/src/Icon.tsx"), ["packages/ui types", "packages/ui tests", *workbench])

    def command(self, *files):
        return next(command for name, command, _ in changed.pages(list(files), False) if name == "packages/workbench tests")

    def test_what_nobody_imports_brings_all_tests(self):
        self.assertIn("related", self.command("packages/workbench/src/api.ts"))
        for file in ("packages/workbench/vitest.config.ts", "packages/workbench/src/gone.ts", "package-lock.json"):
            self.assertIn("run", self.command("packages/workbench/src/api.ts", file))


class Snapshot(unittest.TestCase):
    def test_new_files_count_and_the_index_stays(self):
        git = lambda *args: subprocess.run(["git", "-C", str(changed.ROOT), *args], capture_output=True, text=True, check=True).stdout  # noqa: E731
        before, staged, new = changed.snapshot(), git("diff", "--cached"), Path(changed.ROOT, "scripts", "new-for-a-test.txt")
        try:
            new.write_text("x")
            after = changed.snapshot()
        finally:
            new.unlink()
        self.assertEqual(git("diff", "--name-only", before, after).split(), ["scripts/new-for-a-test.txt"])
        self.assertEqual(git("diff", "--cached"), staged)
        self.assertEqual(changed.snapshot(), before)


if __name__ == "__main__":
    unittest.main()
