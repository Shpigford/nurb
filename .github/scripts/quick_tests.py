"""The engine tests a small pull request runs: changed files on standard input, test files on standard output.

A changed test runs. A changed module brings the tests named after it, or, when there are none, those that import it.
A few that hold the package together always run. The whole suite is for `full-round`, which a release always has.

With `<commit> <file>` it also takes those that ran what changed since that commit (engine/tests/picked.py), two minutes of them, and
writes into the file which tests of each test file run. `--machines <file>` says how many machines those take (engine/tests/shares.py)."""
import json, pathlib, re, sys

tests = pathlib.Path("engine/tests")
if sys.argv[1:2] == ["--machines"]:
    sys.path.insert(0, str(tests.resolve()))
    import shares

    print(shares.machines(*json.loads(pathlib.Path(sys.argv[2]).read_text("utf-8"))))
    sys.exit()
picked = {"test_api.py", "test_version.py", "test_tools.py", "test_release_script.py", "test_workflows.py"}
files = sys.stdin.read().split()
for name in map(pathlib.PurePosixPath, files):
    if name.parent.as_posix() == "engine/src/nurb/topics" or name.as_posix() == "site/can-do.json":
        picked.update({"test_can_do.py", "test_guide.py"})
    elif name.parent.as_posix() == "engine/tests" and name.name.startswith("test_"):
        picked.add(name.name)
    elif name.as_posix() == "ios/bin/e2e":
        picked.add("test_phone_checks.py")
    elif name.name == "tools.json":
        picked.update({"test_toolschema.py", "test_contract.py", "test_can_do.py", "test_tool_boundaries.py"})
    elif name.is_relative_to("engine/src/nurb") and name.suffix == ".py" and name.stem != "__init__":
        named = [p.name for p in tests.glob(f"test_{name.stem}*.py")]
        importing = re.compile(rf"^\s*(from|import) .*\b{re.escape(name.stem)}\b", re.M)
        picked.update(named or sorted(p.name for p in tests.glob("test_*.py") if importing.search(p.read_text("utf-8")))[:6])
picked = {name for name in picked if (tests / name).exists()}
if sys.argv[1:]:
    since, only = sys.argv[1:]
    sys.path.insert(0, str(tests.resolve()))
    import picked as touched

    known = touched.Map()
    more, _ = touched.fit(touched.picked(files, since, None, known), known, (), 120)
    whole = {f"engine/tests/{name}" for name in picked}
    pathlib.Path(only).write_text(json.dumps([[*sorted(whole), *more], list(known.tests)]), encoding="utf-8")
    picked |= {test.split("::")[0].rsplit("/", 1)[1] for test in more}
print(*(f"tests/{name}" for name in sorted(picked)))
