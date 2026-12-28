"""A project's own sentences for what its board says: never nurb's, and never more than the board said."""

import ast
import pathlib
import re

import pytest

import nurb
from nurb import board_story, circuit, own_words

FOX = "The fox is watching the cookies."


@pytest.mark.parametrize("sentence, why", [
    ("nurb says that all is well.", "nurb"), ("Ask NURB for help.", "nurb"),
    ("See https://example.com for more.", "links"), ("Look at www.example.com", "links"), ("**Warning**", "marks"), ("[Press here](x)", "marks"), ("<b>Now</b>", "marks"),
    ("It heard 12 barks.", "number"), ("It is half past ½.", "number"), ("It heard {barks barks.", "number"), ("It heard {Barks!}.", "number"),
    ("One line\nand another", "one line"), ("turned \u202e round", "one line"), ("", "letters"), ("x" * 121, "letters"), (None, "letters"), (7, "letters"),
])
def test_what_no_sentence_may_be(sentence, why):
    assert why in own_words.fault({"guarding": sentence}, {})
    # The build is a stranger's too, so the record is held to the same.
    record = {"devices": {"pico": {"name": "Pico", "pins": {"GP0": {"does": "io", "volts": 3.3}}, "sources": [["What", "printed on it"]], "unsure": [], "runs": "raspberry_pi_pico"}}, "joins": [], "programs": {"pico": "guard"}}
    circuit.clean({**record, "words": {"pico": {"says": {"guarding": FOX}}}})
    with pytest.raises(ValueError):
        circuit.clean({**record, "words": {"pico": {"says": {"guarding": sentence}}}})
    with pytest.raises(ValueError):
        circuit.clean({**record, "words": {"other": {"says": {"guarding": FOX}}}})


@pytest.mark.parametrize("numbers", [{"Temp": "x"}, {"temp_c": ("a", "b", "c")}, {"temp_c": ("nurb", "°C")}, {"temp_c": ("Freezer", "x" * 13)}, {"temp_c": 3}])
def test_what_no_number_may_be_called(numbers):
    assert own_words.fault({}, numbers)


def test_a_sentence_is_said_only_with_the_boards_own_numbers():
    row = own_words.kept({"listening": "It heard {barks} so far, at {temp_c} and {cm}.", "Wire_loose?": "A plug is loose."}, {"barks": ["Barks", "barks"]})
    values = {"state": "listening", "barks": "12", "temp_c": "-18.0", "cm": "61"}
    assert own_words.said(row, values) == "It heard 12 barks so far, at −18.0 °C and 61 cm."
    for lost in ({"barks": "none"}, {"barks": "nan"}, {"state": "guarding"}):
        assert own_words.said(row, {**values, **lost}) is None
    assert own_words.said(row, {"barks": "1"}) is None and own_words.said({}, values) is None
    assert own_words.said(row, {"state": "wire loose?"}) == own_words.said(row, {"state": "wire_loose"}) == "A plug is loose."


def test_the_chat_says_whose_words_they_are_and_leaves_an_open_lid_alone():
    values, story = {"state": "wire_loose?"}, board_story.Story("p")
    told = {"devices": [{"name": "Raspberry Pi Pico H"}], "joins": [], "programs": [{"says": {"wire loose": "The freezer's sensor doesn't answer. Its plug may be loose."}}]}
    assert story.feed(1, {"is": "values", "values": values}) == board_story.LOOSE
    assert board_story.words(board_story.LOOSE, values, told, "15:04") == "“The freezer's sensor doesn't answer. Its plug may be loose.” That is how this project puts “wire loose”, which its board said at 15:04."
    assert board_story.words(board_story.LOOSE, values, {**told, "programs": [{}]}, "15:04") is None
    assert board_story.Story("p").feed(1, {"is": "values", "values": {"state": "open_or_wire_loose"}}) is None


def test_every_sentence_in_the_guide_is_one_that_works():
    found = 0
    for page in (pathlib.Path(nurb.__file__).parent / "topics").rglob("*.md"):
        text = page.read_text(encoding="utf-8")
        for name in ("says", "numbers"):
            for given in re.findall(name + r"=(\{[^{}]*(?:\{[a-z_]+\}[^{}]*)*\})", text):
                assert own_words.fault(*((ast.literal_eval(given), {}) if name == "says" else ({}, ast.literal_eval(given)))) is None, (page.name, given)
                found += 1
    assert found > 18
