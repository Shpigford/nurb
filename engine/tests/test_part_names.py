"""One name for a part everywhere. `part_names.json` is also what the page has to answer: see partNames.test.ts."""

import json
import pathlib

from nurb import part_names


def test_a_file_name_is_said_in_plain_words():
    cases = json.loads(pathlib.Path(__file__).with_name("part_names.json").read_text())
    assert {name: part_names.spoken(name) for name in cases} == cases
    assert part_names.called({"title": "My hook", "name": "hook_scissors"}) == "My hook"
