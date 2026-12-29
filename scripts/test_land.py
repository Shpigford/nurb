import os
import subprocess
import tempfile
import unittest
from unittest import mock

import land


def check(name, bucket, workflow="engine"):
    return {"name": name, "bucket": bucket, "workflow": workflow, "link": ""}


# What `gh pr checks 1245 --json` said when only the quick checks had run.
QUICK = [check("quick", "pass"), check("plan", "pass", "linux"), check("Cloudflare Pages", "pass", ""), check("test", "skipping"),
         check("windows${{ (((matrix.part != 'all') && format(' ({0})', matrix.part)) || '') }}", "skipping", "windows")]
PR = {"number": 7, "state": "OPEN", "isDraft": False, "headRefOid": "a" * 40, "headRefName": "mine", "baseRefName": "main", "labels": [], "mergeCommit": None, "isCrossRepository": False}


class Verdict(unittest.TestCase):
    def test_green_needs_a_check_that_passed_and_none_open(self):
        self.assertEqual(land.verdict(QUICK), "green")
        self.assertEqual(land.verdict([*QUICK, check("plan", "pending")]), "waiting")
        self.assertEqual(land.verdict([check("test", "skipping")]), "none")
        self.assertEqual(land.verdict([]), "none")

    def test_one_failure_or_cancel_is_enough(self):
        for bucket in ("fail", "cancel"):
            self.assertEqual(land.verdict([*QUICK, check("a", bucket), check("b", "pending")]), "failed")

    def test_old_quick_checks_are_no_complete_round(self):
        self.assertEqual(land.verdict(QUICK, full_round=True), "waiting")
        self.assertEqual(land.verdict([check("quick", "skipping"), check("test (0)", "pass")], full_round=True), "green")

    def test_what_did_not_run_is_said(self):
        self.assertEqual(land.told(QUICK), "3 passed; not run: engine/test, windows/windows")


class Failure(unittest.TestCase):
    def test_names_and_reasons_without_times(self):
        log = "\n".join("2026-12-28T18:13:01.1234567Z " + line for line in (
            "lots of lines", "E   assert 2 == 3", "FAILED tests/test_site.py::test_home[a b] - assert 2 == 3", "1 failed, 2 passed in 3s",
            "##[error]Process completed with exit code 1.", "Post job cleanup."))
        tests, end = land.failure(log)
        self.assertEqual(tests, ["tests/test_site.py::test_home[a b]"])
        self.assertEqual(end, ["E   assert 2 == 3", "1 failed, 2 passed in 3s", "##[error]Process completed with exit code 1."])


class Waiting(unittest.TestCase):
    def ends(self, answers, *args, pulls=None):
        """The exit code of the command, and the calls that would have changed something."""
        ran = []
        with (mock.patch.object(land, "pull", side_effect=pulls or (lambda number: dict(PR))), mock.patch.object(land, "checks", side_effect=answers), mock.patch.object(land.time, "sleep"),
              mock.patch.object(land, "beside", return_value=([], [], 0)), mock.patch.object(land, "tell_failures"),
              mock.patch.object(land, "run", side_effect=lambda *a, **k: ran.append(a) or ""), mock.patch("builtins.print")):
            return land.main(["7", *args]), [a for a in ran if a[:3] == ("gh", "pr", "merge")]

    def test_it_never_merges_unasked(self):
        self.assertEqual(self.ends([QUICK] * 3), (land.GREEN, []))

    def test_it_merges_the_commit_that_was_checked(self):
        merged = {**PR, "state": "MERGED", "mergeCommit": {"oid": "b" * 40}}
        code, merges = self.ends([QUICK] * 3, "--merge", pulls=[PR, PR, PR, merged])
        self.assertEqual((code, merges), (land.GREEN, [("gh", "pr", "merge", "7", "--squash", "--match-head-commit", "a" * 40)]))

    def test_nothing_else_is_merged(self):
        self.assertEqual(self.ends([[*QUICK, check("x", "fail")]], "--merge"), (land.FAILED, []))
        self.assertEqual(self.ends([[]] * 9, "--merge"), (land.BLOCKED, []))
        self.assertEqual(self.ends([None] * 9, "--merge", "--minutes", "0"), (land.LATE, []))
        self.assertEqual(self.ends([], "--merge", pulls=[{**PR, "isDraft": True}]), (land.BLOCKED, []))
        self.assertEqual(self.ends([QUICK] * 3, "--merge", pulls=[PR, PR, *[{**PR, "headRefOid": "c" * 40}] * 3]), (land.BLOCKED, []))


class Beside(unittest.TestCase):
    """Against a repository of its own."""

    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.addCleanup(os.chdir, os.getcwd())
        os.chdir(folder.name)
        os.mkdir("far")
        self.git("init", "-q", "--bare", "far")
        self.git("clone", "-q", "far", "near")
        os.chdir("near")
        self.commit("main", a="1\n2\n3\n4\n5\n6\n7\n", b="1\n")
        self.git("push", "-q", "origin", "main")

    def git(self, *args):
        env = {**os.environ, "GIT_CONFIG_GLOBAL": os.devnull, "GIT_CONFIG_SYSTEM": os.devnull}
        return subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@t", "-c", "init.defaultBranch=main", *args], check=True, capture_output=True, text=True, env=env).stdout.strip()

    def commit(self, branch, **files):
        self.git("checkout", "-q", "-B", branch)
        for name, text in files.items():
            with open(name, "w") as out:
                out.write(text)
        self.git("add", ".")
        self.git("commit", "-qm", "x")

    def stands(self, mine, theirs):
        self.commit("mine", **mine)
        head = self.git("rev-parse", "HEAD")
        self.git("push", "-q", "origin", "HEAD:refs/pull/7/head")
        self.git("checkout", "-q", "main")
        self.commit("main", **theirs)
        self.git("push", "-q", "origin", "main")
        self.git("checkout", "-q", "mine")
        found = land.beside({**PR, "headRefOid": head})
        self.assertEqual((self.git("rev-parse", "HEAD"), self.git("status", "--porcelain")), (head, ""))
        return found

    def test_a_conflict_is_named(self):
        self.assertEqual(self.stands({"b": "2\n"}, {"b": "3\n"}), (["b"], ["b"], 1))

    def test_the_same_file_in_another_place_is_no_conflict(self):
        self.assertEqual(self.stands({"a": "0\n2\n3\n4\n5\n6\n7\n"}, {"a": "1\n2\n3\n4\n5\n6\n8\n"}), ([], ["a"], 1))

    def test_other_files_are_no_reason(self):
        self.assertEqual(self.stands({"b": "2\n"}, {"c": "3\n"}), ([], [], 1))

    def take_in(self, head):
        for name, value in (("user.name", "t"), ("user.email", "t@t")):
            self.git("config", name, value)
        with mock.patch("builtins.print"):
            return land.take_in({**PR, "headRefOid": head})

    def test_main_goes_in_and_out_again(self):
        self.stands({"b": "2\n"}, {"c": "3\n"})
        head = self.take_in(self.git("rev-parse", "HEAD"))
        self.assertEqual(self.git("ls-remote", "origin", "refs/heads/mine").split()[0], head)
        self.assertEqual(self.git("rev-parse", "HEAD^2"), self.git("rev-parse", "origin/main"))

    def test_a_conflict_or_open_work_leaves_everything_as_it_was(self):
        self.stands({"b": "2\n"}, {"b": "3\n"})
        head = self.git("rev-parse", "HEAD")
        with self.assertRaises(land.Stop):
            self.take_in(head)
        self.assertEqual((self.git("rev-parse", "HEAD"), self.git("status", "--porcelain")), (head, ""))
        with open("b", "w") as out:
            out.write("4\n")
        with self.assertRaisesRegex(land.Stop, "aren't committed"):
            self.take_in(head)
        self.assertEqual(self.git("ls-remote", "origin", "refs/heads/mine"), "")


if __name__ == "__main__":
    unittest.main()
