import os
from pathlib import Path
import subprocess
import unittest


def settings(**env):
    return subprocess.run(
        ["sh", "-eu", "-c", """
        . ./dev-env.sh
        echo "${NURB_WORKERS-}:${NURB_PYTEST_WORKERS-}:${CARGO_BUILD_JOBS-}:${RUST_TEST_THREADS-}"
        """],
        cwd=Path(__file__).parent,
        env={"PATH": os.environ["PATH"], **env},
        capture_output=True, text=True, check=True,
    ).stdout.strip()


class DevEnvTests(unittest.TestCase):
    def test_standalone_and_ci_keep_tool_defaults(self):
        self.assertEqual(settings(), ":::")
        self.assertEqual(settings(CI="true", CONDUCTOR_PORT="12345"), ":::")

    def test_shared_worktree_defaults(self):
        self.assertEqual(settings(CONDUCTOR_PORT="12345"), "3:auto:3:3")

    def test_explicit_limits_win(self):
        self.assertEqual(settings(NURB_WORKERS="4"), "4::4:4")
        self.assertEqual(settings(
            CONDUCTOR_PORT="12345", NURB_WORKERS="5", NURB_PYTEST_WORKERS="1",
            CARGO_BUILD_JOBS="7", RUST_TEST_THREADS="6",
        ), "5:1:7:6")

    def test_invalid_limits_fail_before_running_checks(self):
        for count in ("0", "-1", "many"):
            with self.assertRaises(subprocess.CalledProcessError):
                settings(NURB_WORKERS=count)
