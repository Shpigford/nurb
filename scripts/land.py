"""Take a pull request to merged: `npm run land -- <number> [--update] [--merge]`.

Waits for its checks and says in one line each what changed. A failed check ends the wait at once, with the names of its tests and
the end of its log. Main is taken in only with --update, and it says when that is needed. It merges only with --merge.

Ends with 0 when it is green (or merged), 1 when a check failed, 3 on a conflict with main, 4 when the time is up and 5 when
something else is in the way."""

import argparse
import json
import re
import subprocess
import sys
import time

GREEN, FAILED, CONFLICT, LATE, BLOCKED = 0, 1, 3, 4, 5
EVERY = 20  # seconds; all agents share one limit at GitHub
FIELDS = "number,state,isDraft,headRefOid,headRefName,baseRefName,labels,mergeCommit,isCrossRepository"


class Stop(Exception):
    def __init__(self, code, text):
        super().__init__(text)
        self.code = code


def run(*args, ok=(0,)):
    ran = subprocess.run(args, capture_output=True, text=True, errors="replace")
    if ran.returncode not in ok:
        raise Stop(BLOCKED, f"{' '.join(args[:4])}: {ran.stderr.strip() or ran.stdout.strip()}")
    return ran.stdout


def patient(*args, tries=4):
    """A question to GitHub, which doesn't always answer."""
    for left in reversed(range(tries)):
        try:
            return run(*args)
        except Stop:
            if not left:
                raise
            time.sleep(5)


def pull(number):
    return json.loads(patient("gh", "pr", "view", number, "--json", FIELDS))


def checks(number):
    """None when GitHub didn't answer, which is not the same as no checks."""
    ran = subprocess.run(["gh", "pr", "checks", number, "--json", "name,bucket,workflow,link"], capture_output=True, text=True)
    if ran.stdout.strip():
        return json.loads(ran.stdout)
    return [] if "no checks reported" in ran.stderr else None


def verdict(found, full_round=False):
    """`failed`, `waiting`, `green` or `none`, by what each check says and never by how a watcher ended."""
    if not found:
        return "none"
    buckets = [check["bucket"] for check in found]
    if any(bucket in ("fail", "cancel") for bucket in buckets):
        return "failed"
    if any(bucket not in ("pass", "skipping") for bucket in buckets):
        return "waiting"
    # The label starts the complete round a little later, and it skips `quick`. Until then these are the old checks.
    if full_round and any(check["name"] == "quick" and check["bucket"] == "pass" for check in found):
        return "waiting"
    return "green" if "pass" in buckets else "none"


def told(found):
    """The checks in one line."""
    names = {}
    for check in found:
        # GitHub never fills in the name of a skipped matrix.
        name = f"{check['workflow']}/{re.split(r' ?[(]?[$][{]', check['name'])[0]}" if check["workflow"] else check["name"]
        names.setdefault(check["bucket"], []).append(name)
    parts = [f"{len(names['pass'])} passed"] if "pass" in names else []
    parts += [f"{word} {', '.join(sorted(set(names[bucket])))}" for bucket, word in
              (("fail", "FAILED"), ("cancel", "canceled"), ("pending", "waiting for"), ("skipping", "not run:")) if bucket in names]
    return "; ".join(parts) or "no checks"


def failure(log):
    """The tests that failed, and why, or else the end of the log. Without GitHub's times."""
    lines = [re.sub(r"^\ufeff?\S+Z ?|\x1b\[[0-9;]*m", "", line) for line in log.splitlines()]
    tests = sorted({name for line in lines for name in re.findall(r"^(?:FAILED|ERROR) (\S+::.+?)(?: - .*)?$|^test (\S+) \.\.\. FAILED", line) for name in name if name})
    end = next((i for i, line in enumerate(lines) if line.startswith("##[error]")), len(lines))
    lines = [line for line in lines[:end + 1] if line.strip()]
    # pytest marks with E why a test failed, and prints the values it compared around that.
    why = [line for line in lines if line.startswith("E ")]
    return tests, why[:10] + lines[-2:] if why else lines[-15:]


def tell_failures(found):
    for check in found:
        if check["bucket"] not in ("fail", "cancel"):
            continue
        print(f"\n{check['workflow'] or ''} {check['name']}: {check['link']}".lstrip())
        if job := re.search(r"/actions/runs/\d+/job/(\d+)", check["link"]):
            # Its log is there only once the whole run is done, and through the API at once.
            repo = check["link"].split("github.com/")[1].split("/actions")[0]
            ran = subprocess.run(["gh", "api", "--allow-escape-sequences", f"repos/{repo}/actions/jobs/{job[1]}/logs"], capture_output=True, text=True, errors="replace")
            tests, end = failure(ran.stdout or ran.stderr)
            print("\n".join([*(f"  {name}" for name in tests), "  --", *(f"  {line[:300]}" for line in end)]))


def conflicts(ours, theirs):
    """The files in which the two would conflict. Nothing in the checkout changes."""
    ran = subprocess.run(["git", "merge-tree", "--write-tree", "--name-only", "--no-messages", ours, theirs], capture_output=True, text=True)
    if ran.returncode not in (0, 1):
        raise Stop(BLOCKED, f"git merge-tree: {ran.stderr.strip()}")
    return sorted(set(ran.stdout.splitlines()[1:])) if ran.returncode else []


def changed(since, until):
    return set(run("git", "diff", "--name-only", since, until).splitlines())


def beside(pr):
    """How the pull request stands to the branch it goes into: its conflicts, and the files both changed."""
    patient("git", "fetch", "-q", "origin", pr["baseRefName"], f"refs/pull/{pr['number']}/head")
    base, head = f"origin/{pr['baseRefName']}", pr["headRefOid"]
    start = run("git", "merge-base", base, head).strip()
    behind = int(run("git", "rev-list", "--count", f"{head}..{base}"))
    return conflicts(base, head), sorted(changed(start, head) & changed(start, base)), behind


def tell_beside(pr, clash, both, behind):
    base = pr["baseRefName"]
    if clash:
        raise Stop(CONFLICT, f"conflicts with {base} in {', '.join(clash)}. Merge origin/{base} in its own checkout, settle them and push")
    if both:
        print(f"{base} also changed {', '.join(both[:8])}{' and more' if len(both) > 8 else ''}, without a conflict. --update takes it in, if that matters")
    elif behind:
        print(f"{behind} commits behind {base}, none in its files: no need to take {base} in")


def take_in(pr):
    """Main into the branch, in the checkout that has it, and out again."""
    where, branch = None, f"branch refs/heads/{pr['headRefName']}"
    for block in run("git", "worktree", "list", "--porcelain").split("\n\n"):
        lines = block.splitlines()
        if branch in lines:
            where = lines[0].removeprefix("worktree ")
    if not where or pr["isCrossRepository"]:
        raise Stop(BLOCKED, f"no checkout here has {pr['headRefName']}")
    if run("git", "-C", where, "status", "--porcelain", "--untracked-files=no").strip():
        raise Stop(BLOCKED, f"{where} has changes that aren't committed")
    if run("git", "-C", where, "rev-parse", "HEAD").strip() != pr["headRefOid"]:
        raise Stop(BLOCKED, f"{where} is not at what was pushed")
    base = f"origin/{pr['baseRefName']}"
    try:
        run("git", "-C", where, "merge", "-q", "--no-edit", base)
    except Stop:
        subprocess.run(["git", "-C", where, "merge", "--abort"], capture_output=True)
        raise
    run("git", "-C", where, "push", "-q", "origin", f"HEAD:refs/heads/{pr['headRefName']}")
    head = run("git", "-C", where, "rev-parse", "HEAD").strip()
    print(f"took {base} in and pushed {head[:8]}")
    return head


def wait(number, until, head):
    """Until every check has an answer or one failed."""
    said, calm, pushed = None, 0, time.time()
    while True:
        pr = pull(number) if said is None or calm else pr
        if pr["state"] != "OPEN":
            raise Stop(BLOCKED, f"#{number} is {pr['state'].lower()}")
        if said is None and head and pr["headRefOid"] != head and time.time() - pushed < 60:
            time.sleep(5)  # GitHub hasn't seen the push yet
            continue
        if pr["headRefOid"] != (head or pr["headRefOid"]):
            raise Stop(BLOCKED, f"somebody pushed {pr['headRefOid'][:8]} meanwhile")
        head = pr["headRefOid"]
        found = checks(number)
        state = "waiting" if found is None else verdict(found, any(label["name"] == "full-round" for label in pr["labels"]))
        if found is not None and (line := told(found)) != said:
            print(f"{time.strftime('%H:%M')} {line}", flush=True)
            said, calm = line, 0
        if state == "failed":
            tell_failures(found)
            raise Stop(FAILED, f"#{number} has a failed check")
        # Right after a push only some of them are there, so what is green has to be so twice.
        calm = calm + 1 if state in ("green", "none") else 0
        if calm > (1 if state == "green" else 4):
            return pr, state
        if time.time() > until:
            raise Stop(LATE, f"the time is up; {said or 'GitHub gave no answer'}")
        time.sleep(EVERY)


def merge(pr):
    number, head = str(pr["number"]), pr["headRefOid"]
    if pr["isDraft"]:
        raise Stop(BLOCKED, f"#{number} is a draft")
    clash, _, _ = beside(pr)
    if clash:
        raise Stop(CONFLICT, f"conflicts with {pr['baseRefName']} in {', '.join(clash)}")
    run("gh", "pr", "merge", number, "--squash", "--match-head-commit", head)
    for _ in range(12):
        done = pull(number)
        if done["state"] == "MERGED":
            commit = done["mergeCommit"]["oid"]
            patient("git", "fetch", "-q", "origin", pr["baseRefName"])
            run("git", "merge-base", "--is-ancestor", commit, f"origin/{pr['baseRefName']}")
            print(f"merged: {commit[:8]} is in {pr['baseRefName']}")
            return
        time.sleep(5)
    raise Stop(BLOCKED, f"GitHub took the merge of #{number}, and it isn't in {pr['baseRefName']} yet")


def main(argv=None):
    parser = argparse.ArgumentParser(prog="npm run land --", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("number")
    parser.add_argument("--update", action="store_true", help="take main into the branch first, in the checkout that has it, and push")
    parser.add_argument("--merge", action="store_true", help="squash it into main once every check is green")
    parser.add_argument("--minutes", type=float, default=30, help="how long to wait (30)")
    asked = parser.parse_args(argv)
    number = asked.number.rsplit("/", 1)[-1].lstrip("#")
    try:
        pr = pull(number)
        if pr["state"] == "MERGED":
            print(f"#{number} is merged already: {pr['mergeCommit']['oid'][:8]}")
            return GREEN
        if pr["state"] != "OPEN" or asked.merge and pr["isDraft"]:
            raise Stop(BLOCKED, f"#{number} is {'a draft' if pr['isDraft'] else pr['state'].lower()}")
        clash, both, behind = beside(pr)
        tell_beside(pr, clash, both if not asked.update else [], behind if not asked.update else 0)
        head = take_in(pr) if asked.update and behind else None
        pr, state = wait(number, time.time() + asked.minutes * 60, head)
        if state == "none" and asked.merge:
            raise Stop(BLOCKED, f"no check ran for #{number}, so nothing says that it is right")
        if asked.merge:
            merge(pr)
        else:
            print(f"#{number} is {'green' if state == 'green' else 'without checks'}{' and a draft' if pr['isDraft'] else ''} at {pr['headRefOid'][:8]}. Not merged")
        return GREEN
    except Stop as stop:
        print(f"STOPPED: {stop}")
        return stop.code


if __name__ == "__main__":
    sys.exit(main())
