"""The engine tests a small pull request runs: changed files on standard input, test files on standard output.

A changed test runs. A changed module brings the tests named after it, or, when there are none, those that import it.
A few that hold the package together always run. The whole suite is for `full-round`, which a release always has."""
import pathlib, re, sys

tests = pathlib.Path("engine/tests")
picked = {"test_api.py", "test_version.py", "test_tools.py", "test_release_script.py", "test_workflows.py"}
for name in map(pathlib.PurePosixPath, sys.stdin.read().split()):
    if name.parent.as_posix() == "engine/src/nurb/topics" or name.as_posix() == "site/can-do.json":
        picked.update({"test_can_do.py", "test_guide.py"})
    elif name.parent.as_posix() == "engine/tests" and name.name.startswith("test_"):
        picked.add(name.name)
    elif name.name == "tools.json":
        picked.update({"test_toolschema.py", "test_contract.py", "test_can_do.py", "test_tool_boundaries.py"})
    elif name.is_relative_to("engine/src/nurb") and name.suffix == ".py" and name.stem != "__init__":
        named = [p.name for p in tests.glob(f"test_{name.stem}*.py")]
        importing = re.compile(rf"^\s*(from|import) .*\b{re.escape(name.stem)}\b", re.M)
        picked.update(named or sorted(p.name for p in tests.glob("test_*.py") if importing.search(p.read_text("utf-8")))[:6])
print(*(f"tests/{name}" for name in sorted(picked) if (tests / name).exists()))
