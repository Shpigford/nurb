"""The card of a phone shows what the page's card shows: both have to answer main_things.json alike."""

import json
import pathlib

import pytest

from nurb import main_things

CASES = json.loads((pathlib.Path(__file__).parent / "main_things.json").read_text())


@pytest.mark.parametrize("case", CASES, ids=[case["why"] for case in CASES])
def test_a_card_shows_the_main_thing(case):
    assert [part["name"] for part in main_things.of(case["parts"], case["project"])] == case["shown"]
