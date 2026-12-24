"""Every step the engine says it is on has words on the page, or the page says "undefined"."""

import ast
import pathlib
import re

import nurb

PAGE = pathlib.Path(__file__).parents[2] / "packages/workbench/src/progress.ts"


def sent():
    """{step: where it is sent}, from every progress.say() and every {"doing": ...} in the engine."""
    out = {}
    for path in sorted(pathlib.Path(nurb.__file__).parent.glob("*.py")):
        for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
            steps = []
            if isinstance(node, ast.Call) and ast.unparse(node.func) == "progress.say":
                steps = [node.args[0]]
            elif isinstance(node, ast.Dict) and path.name != "progress.py":
                steps = [value for key, value in zip(node.keys, node.values) if isinstance(key, ast.Constant) and key.value == "doing"]
            for step in steps:
                where = f"{path.name}:{node.lineno}"
                assert isinstance(step, ast.Constant), f"{where} sends a step this test can't read: write it out as text"
                out[step.value] = where
    return out


def test_the_page_has_words_for_every_step():
    # The switch below the type covers all of it, or the page doesn't compile.
    known = set(re.findall(r'"([^"]+)"', re.search(r"^  doing: (.+)$", PAGE.read_text(encoding="utf-8"), re.M)[1]))
    steps = sent()
    assert {"building", "waiting"} <= set(steps)
    missing = {step: where for step, where in steps.items() if step not in known}
    assert not missing, f"give these words in progress.ts: {missing}"
