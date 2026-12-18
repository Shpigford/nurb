import unittest

from stop import DEBUG, ROOT, matching


class StopTests(unittest.TestCase):
    def test_only_dev_processes_in_this_worktree(self):
        vite = f"node {ROOT}/node_modules/.bin/vite"
        serve = f"{ROOT}/engine/.venv/bin/python -m nurb.serve --port 12345"
        processes = f"""
            11 1 {vite} --strictPort
            12 1 {vite} preview
            13 1 {DEBUG}/bundle/macos/nurb.app/Contents/MacOS/nurb
            14 1 {serve}
            15 1 {vite} build
            16 1 node {ROOT}-other/node_modules/.bin/vite
            17 1 sh -c {vite}
            18 1 /Applications/nurb.app/Contents/MacOS/nurb
            19 1 {ROOT}/engine/.venv/bin/python -m pytest
            20 19 {serve}
            21 19 python -u -c worker
            22 21 {serve}
        """
        self.assertEqual(list(matching(processes)), [11, 12, 13, 14])
