import os
from pathlib import Path
import subprocess
import tempfile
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


def folders(own=""):
    script = 'set -eu; scratch=$1; own=$2; . ./scratch.sh >&2; echo "$HOME|${XDG_CONFIG_HOME-}|$NURB_HOME"'
    with tempfile.TemporaryDirectory() as scratch:
        env = {"PATH": os.environ["PATH"], "HOME": "/people/ada", "XDG_CONFIG_HOME": "/people/ada/.config"}
        ran = subprocess.run(["sh", "-c", script, "sh", scratch, own], cwd=Path(__file__).parent, env=env, capture_output=True, text=True, check=True)
        assert ran.stderr.count("\n") == 1 and scratch in ran.stderr
        return ran.stdout.strip().replace(scratch, "scratch").split("|")


@unittest.skipIf(os.name == "nt", "the scripts that start nurb need a POSIX shell")
class ScratchTests(unittest.TestCase):
    def test_nothing_of_the_persons_own_unless_they_say_so(self):
        self.assertEqual(folders(), ["scratch/user", "scratch/config", "scratch/home"])
        self.assertEqual(folders("1"), ["/people/ada", "/people/ada/.config", "scratch/home"])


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
