"""The next steps come from the build, so each kind of build gets its own."""

import pytest

from nurb import edit, next_steps

SOURCE = "from nurb import *\n\n@part\ndef aa_battery_box(wall=2.4, cells=8, lid=True, name='A'):\n    return Box(1, 1, 1)\n"


def offered(status="ok", findings=(), uses=(), source=SOURCE, revision=2, fit_test=False, colored=False, sizes=0, words=(), **build):
    part = {"name": "aa_battery_box", "title": None, "source": source, "archived": 0}
    run = {"status": status, "findings": list(findings), "finished_at": "now", "stale": False, **build}
    return next_steps.offered(part, revision, run, list(uses), fit_test, colored, sizes=sizes, words=words)


def ids(steps):
    return [step["id"] for step in steps]


@pytest.mark.parametrize(
    "build, expected",
    [
        ({}, ["print_file", "copies", "colors"]),
        ({"findings": [{"severity": "warn", "message": "thin"}]}, ["print_file", "copies", "colors"]),
        ({"uses": ["lid", "base"]}, ["print_file", "pull_apart", "colors"]),
        ({"uses": ["lid"], "motion": [{}]}, ["print_file", "pull_apart", "motion", "colors"]),
        ({"source": SOURCE + "add_hinge(a, b)"}, ["print_file", "test_hinge", "colors"]),
        ({"fit_test": True}, ["print_file"]),
        ({"sizes": 3}, ["print_file", "copies", "colors", "sizes"]),
        ({"sizes": 1}, ["print_file", "copies", "colors"]),
        ({"sizes": 3, "fit_test": True}, ["print_file"]),
        ({"sizes": 3, "uses": ["lid"], "motion": [{}]}, ["print_file", "pull_apart", "motion", "colors"]),
        ({"sizes": 3, "status": "error"}, ["fix", "history"]),
        ({"status": "error"}, ["fix", "history"]),
        ({"status": "error", "revision": 1}, ["fix"]),
        ({"findings": [{"severity": "fail", "message": "thin", "where": [0, 0, 0]}]}, ["fix", "show_problem"]),
        ({"stale": True}, []),
        ({"finished_at": None}, []),
        ({"source": None}, []),
    ],
)
def test_each_build_gets_its_own_steps(build, expected):
    assert ids(offered(**build)) == expected


def test_a_fix_says_what_is_wrong_in_the_persons_words():
    problem = {"severity": "fail", "message": "the lid is too thin"}
    fix = offered(findings=[problem, problem])[0]
    assert fix["label"] == "Fix this"
    assert fix["say"].startswith("Aa battery box won't print as it is. The lid is too thin. Read")
    moved = offered(status="error", undo={"changed": [{"name": "wall_gap", "from": 2, "to": 9}]})[0]
    assert "does not build with wall gap at 9 (2 builds)" in moved["say"]


def test_a_part_with_colors_is_asked_for_other_ones():
    plain, colored = offered()[-1], offered(colored=True)[-1]
    assert (plain["label"], colored["label"]) == ("Suggest colors", "Suggest other colors")
    assert "re-read the nurb guide" in plain["say"]
    assert "three other color schemes" in colored["say"]
    assert "the pieces of this assembly" in offered(uses=["lid"])[-1]["say"]


def test_a_change_is_named_by_the_size_that_moved():
    after = SOURCE.replace("wall=2.4", "wall=3.0")
    assert edit.changed(SOURCE, after) == "Wall 2.4 to 3"
    assert edit.changed(SOURCE, SOURCE) is None
    assert edit.changed("not python (", after) is None
    # Text can become a number, and a history with such a pair still has to open.
    assert edit.changed(SOURCE, SOURCE.replace("'A'", "3.0")) == "Name “A” to 3"
    assert edit.changed(SOURCE.replace("True", "2"), SOURCE) == "Lid on"
    more = after.replace("cells=8", "cells=10").replace("True", "False").replace("'A'", "'B'")
    assert edit.changed(SOURCE, more) == "Wall 2.4 to 3, cells 8 to 10, lid off and 1 more"


def test_a_part_with_words_on_it_offers_to_change_them():
    """The message box gets the start of it, and a phone sends the whole sentence."""
    step = lambda words, **more: next((s for s in offered(words=words, **more) if s["id"] == "words"), None)  # noqa: E731
    assert step(["text"])["label"] == "Change the words" and step(["name"])["label"] == "Change the name"
    assert step(["name"])["start"] == "Make it say " and step(["name"])["say"] == "I want to change the name on it."
    assert step([]) is None and step(["text"], fit_test=True) is None
    assert [s["id"] for s in offered(words=["text"], sizes=3)] == ["print_file", "words", "colors", "sizes"]


def test_a_thing_with_electronics_leads_from_the_parts_to_the_table():
    part = {"title": "Basil waterer", "name": "basil_waterer", "source": "x", "archived": 0}
    build = {"status": "ok", "finished_at": "now", "findings": [], "stale": False}
    told = {"programs": [{"week": {"state": "done"}}], "findings": [{"severity": "warn", "rule": "peak", "plain": "It may ask for more."}]}
    ids = lambda circuit, printed=False: [step["id"] for step in next_steps.offered(part, 1, build, ["box"], making={"printed": 2, "rows": []}, inside=True, wired=next_steps.journey(circuit, printed))]  # noqa: E731
    assert ids(told) == ["get_parts", "print_file", "assemble", "fits"]
    assert next(s for s in next_steps.offered(part, 1, build, ["box"], wired=next_steps.journey(told, True)) if s["id"] == "print_file")["done"]
    # Nobody buys parts for something that still dries out, or while nurb is trying it.
    dried = {**told, "findings": [{"severity": "warn", "rule": "week_dried", "plain": "The soil dried out."}]}
    assert ids(dried) == ["fix"] and "The soil dried out." in next_steps.offered(part, 1, build, [], wired=next_steps.journey(dried, False))[0]["say"]
    assert ids({**told, "findings": [{"severity": "warn", "rule": "current_unknown", "plain": "Nobody says how much it draws."}]}) == ["fix"]
    assert ids({**told, "programs": [{"week": {"state": "running"}}]}) == ["fits"]
    assert "print_file" in ids(None) and "get_parts" not in ids(None)
