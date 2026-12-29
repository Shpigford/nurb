"""The engine tests that a change touches, the likeliest first.

`touched.json.gz` says for each test which functions of nurb ran in it and which files it read. To bring it up to date for a few test
files: `NURB_TEST_TOUCHED=/tmp/touched uv run pytest <files>`, then `python tests/picked.py /tmp/touched`. A changed
function brings the tests that ran it. Anything else that changed in a module brings the tests that ran a function which speaks of it.
A changed file brings the tests that read it, or that looked into its folder when it is new. What nobody has written down yet is found
by names: a new test file, and the tests named after a module."""

import collections
import gzip
import json
import pathlib
import re
import subprocess
import sys

import outline

ROOT = outline.ROOT
TESTS = "engine/tests"
ALWAYS_RUNS = 5  # a file with this much is never left out
MAP = pathlib.Path(__file__).with_name("touched.json.gz")
ALWAYS = ("test_api.py", "test_can_do.py", "test_contract.py", "test_guide.py", "test_rules.py", "test_tools.py", "test_toolschema.py", "test_version.py")  # a few seconds together, and they notice what no name leads to
WORD = re.compile(r"[A-Za-z_]\w*")


def read(rev, file):
    ran = subprocess.run(["git", "-C", str(ROOT), "show", f"{rev}:{file}"], capture_output=True)
    return ran.stdout.decode("utf-8", "replace") if not ran.returncode else ""


class Map:
    def __init__(self, file=MAP):
        said = json.loads(gzip.decompress(file.read_bytes())) if file.exists() else {"what": [], "tests": {}}
        self.names, self.tests = said["what"], {name: set(used) for name, used in said["tests"].items()}
        self.users = collections.defaultdict(set)
        for test, used in self.tests.items():
            for i in used:
                self.users[self.names[i]].add(test)
        self.functions = collections.defaultdict(set)
        for name in self.names:
            file, _, function = name.partition("::")
            if function:
                self.functions[file].add(function)


def changed_names(old, new):
    """What differs between two texts of a module: the functions, and the other names."""
    (was, before), (is_now, after) = outline.of(old), outline.of(new)
    functions = {name for name in was.keys() | is_now.keys() if was.get(name) != is_now.get(name)}
    count = collections.Counter(text for _, text in before)
    count.subtract(text for _, text in after)
    names = {name for set_, text in [*before, *after] if count[text] for name in set_ or {text.strip()}}
    # A name made out of a changed one changed too.
    while more := {name for set_, text in after for name in set_ if name not in names and names & set(WORD.findall(text))}:
        names |= more
    return functions, names


def own_tests(file, old, new, known):
    """The tests of a changed test file that are new or changed, or use what changed in it. The whole file when nobody knows its tests."""
    there = {test for test in known.tests if test.startswith(f"{file}::")}
    try:
        functions, names = changed_names(old, new)
        texts = outline.of(new)[0]
    except SyntaxError:
        return {file}
    if not there or not old:
        return {file}
    while more := {name for name, text in texts.items() if name not in functions and (functions | names) & set(WORD.findall(text))}:
        functions |= more
    tests = {name.split(".")[-1] for name in functions if name.split(".")[-1].startswith("test_") and name in texts}
    if len(tests) * 2 > len({test.split("::")[1].split("[")[0] for test in there}):
        return {file}
    # One that isn't known yet runs because its file does.
    return {test for test in there if test.split("::")[-1].split("[")[0] in tests} | {f"{file}::{name}" for name in tests}


def picked(files, since, now, known):
    """{test: how likely it is to notice}, for the changed `files` between two commits or trees. `now` None is the working tree."""
    score = collections.Counter()
    current = (lambda f: (ROOT / f).read_text("utf-8", "replace") if (ROOT / f).is_file() else "") if now is None else lambda f: read(now, f)

    def bring(tests, weight=1.0):
        # One that few tests use says more than one that all of them do.
        for test in tests:
            score[test] += weight / max(len(tests), 1)

    modules = {}
    for file in files:
        path = pathlib.PurePosixPath(file)
        bring(known.users.get(file, ()))
        if not known.users.get(file):
            bring(known.users.get(f"{path.parent}/", ()))
        if file.startswith(f"{outline.SOURCE}/") and path.suffix == ".py":
            bring({f"{TESTS}/{p.name}" for p in (ROOT / TESTS).glob(f"test_{path.stem}*.py")}, 0.5)
            try:
                modules[file] = changed_names(read(since, file), current(file))
            except SyntaxError as exc:
                sys.exit(f"{file}:{exc.lineno}: {exc.msg}")
        elif path.parent.as_posix() == TESTS and path.suffix == ".py" and current(file):
            if path.name.startswith("test_"):
                for test in own_tests(file, read(since, file), current(file), known):
                    score[test] += ALWAYS_RUNS
            else:
                bring({f"{TESTS}/{p.name}" for p in (ROOT / TESTS).glob("test_*.py") if re.search(rf"^\s*(from|import)\b.*\b{path.stem}\b", p.read_text("utf-8"), re.M)})
    spoken = {}
    for file, (functions, names) in modules.items():
        for name in functions:
            bring(known.users.get(f"{file}::{name}", ()))
        # New functions and everything outside of functions: whoever speaks of it, here and where this module is imported.
        names = names | {name.rsplit(".", 1)[-1] for name in functions if name not in known.functions[file]}
        names = {name for name in names if len(name) > 1}
        if names:
            stem = pathlib.PurePosixPath(file).stem
            for other in sorted((ROOT / outline.SOURCE).glob("*.py")):
                name = f"{outline.SOURCE}/{other.name}"
                text = current(name)
                if name != file and not re.search(rf"\b{stem}\b", text):
                    continue
                if name not in spoken:
                    try:
                        spoken[name] = {f: set(WORD.findall(t)) for f, t in outline.of(text)[0].items()}
                    except SyntaxError as exc:
                        sys.exit(f"{name}:{exc.lineno}: {exc.msg}")
                for function, words in spoken[name].items():
                    if words & names:
                        bring(known.users.get(f"{name}::{function}", ()))
    always = ALWAYS if any(file.startswith(("engine/", "site/")) for file in files) else ()
    for name in (*always, *(["test_workflows.py"] if any(file.startswith(".github/") for file in files) else [])):
        score[f"{TESTS}/{name}"] += ALWAYS_RUNS
    return score


def fit(score, known, before=(), seconds=None):
    """(tests in the order to run them, those left out). A whole file stands for every test in it. `before` failed the last time."""
    times = json.loads(pathlib.Path(__file__).with_name("times.json").read_text("utf-8"))["linux"]
    inside = collections.defaultdict(list)
    for test in known.tests:
        if "::" in test:
            inside[test.split("::")[0]].append(test)

    def takes(test):
        if "::" in test:
            return times["tests"].get(test.removeprefix("engine/tests/"), times["files"].get(test.split("::")[0].rsplit("/", 1)[-1], 0.5))
        return sum(map(takes, inside[test])) or 5

    # What a file's fixtures use counts for each of its tests, and is likely for none of them.
    each = collections.Counter()
    for test, how in score.items():
        if "::" in test or test not in known.tests or how >= ALWAYS_RUNS:
            each[test] += how
        else:
            for one in inside[test]:
                each[one] += how / len(inside[test])
    whole = {test for test in each if "::" not in test}
    # For its time: one that takes a minute has to say more than sixty that take a second.
    worth = {test: how / max(takes(test), 0.2) ** 0.5 if "::" in test else float("inf") for test, how in each.items()}
    worth |= {test: float("inf") for test in worth if score.get(test, 0) >= ALWAYS_RUNS}
    # And each further one of the same file less, and of the same test with other values even less, because they mostly notice the same.
    nth = collections.Counter()
    for test in sorted(worth, key=worth.get, reverse=True):
        for alike, how in ((test.split("::")[0], 0.5), (test.split("[")[0] + "[", 0.5)):
            nth[alike] += 1
            worth[test] /= nth[alike] ** how
    order = [*before, *(test for test in sorted(worth, key=worth.get, reverse=True) if test not in before)]
    order = [test for test in order if (ROOT / test.split("::")[0]).exists() and ("::" not in test or test.split("::")[0] not in whole)]
    if seconds is None:
        return order, []
    runs, left, sum_ = [], [], 0.0
    for test in order:
        # A long one is left out before the short ones behind it are, and what was written now or failed before never is, and takes nothing from the others.
        cost = takes(test)
        if test in before or test in whole or score.get(test, 0) >= ALWAYS_RUNS:
            runs.append(test)
        elif sum_ + cost <= seconds:
            runs.append(test)
            sum_ += cost
        else:
            left.append(test)
    return runs, left


def merged(folder):
    """What touched.py wrote in `folder`, as the map."""
    workers, tests = collections.defaultdict(set), collections.defaultdict(set)
    for file in pathlib.Path(folder).glob("workers-*.tsv"):
        for line in file.read_text("utf-8").splitlines():
            name, _, what = line.partition("\t")
            workers[name].add(what)
    for file in pathlib.Path(folder).glob("tests-*.jsonl"):
        for line in file.read_text("utf-8").splitlines():
            name, used, running = json.loads(line)
            tests[f"engine/{name}"].update(used, *(workers[w] for w in running))
    return tests


def write(tests, file=MAP):
    """Keeps what is known of tests that didn't run now, as long as they are there."""
    old = Map(file)
    known = {name: {old.names[i] for i in used} for name, used in old.tests.items() if (ROOT / name.split("::")[0]).exists()} | tests
    known = {name: {w for w in used if not w.endswith("::<module>")} for name, used in known.items()}
    names = sorted({w for used in known.values() for w in used})
    place = {name: i for i, name in enumerate(names)}
    said = json.dumps({"what": names, "tests": {name: sorted(place[w] for w in used) for name, used in sorted(known.items())}}, separators=(",", ":"))
    file.write_bytes(gzip.compress(said.encode(), 9, mtime=0))


if __name__ == "__main__":
    # python tests/picked.py <what NURB_TEST_TOUCHED=<folder> wrote>: takes it into the map.
    write(merged(sys.argv[1]))
