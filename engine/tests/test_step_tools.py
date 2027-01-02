"""Every tool a step needs is on the lists, with its size and its tip."""

import json
import pathlib
import re
import time

import once
import pytest

from nurb import board_link, circuit, engine_run, instructions, known_parts, needed, products, reach, step_tools, wiring_steps

WIRED = pathlib.Path(__file__).parent / "wired"


@pytest.mark.parametrize("name, tools", [
    ("M2.5 x 8 mm Phillips pan-head self-tapping screw", ["Small Phillips screwdriver"]),
    ("#2 x 1/4 in (2.2 x 6.5 mm) pan-head self-tapping screw", ["Small Phillips screwdriver"]),
    ("Servo screw, comes with the servo", ["Small Phillips screwdriver"]),
    ("M5 x 12 mm flat-head screw", ["3 mm hex key"]),
    ("M5 x 12 mm Phillips flat-head screw", ["Phillips screwdriver"]),
    ("M3 x 10 mm countersunk self-tapping screw", ["Small Phillips screwdriver"]),
    ("M2 x 8 mm socket-head screw", ["1.5 mm hex key"]),
    ("M2.5 x 8 mm socket head screw", ["2 mm hex key"]),
    ("M3 x 8 mm button-head hex screw", ["2 mm hex key"]),
    ("M3 nut", ["5.5 mm wrench"]),
    ("Outdoor double-sided tape", []), ("Screw board for a Pico", []), ("CR1220 coin battery", []),
])
def test_a_screw_names_its_tool(name, tools):
    assert step_tools.of([name], printed={name}) == tools
    spelled = step_tools.spelled(name)
    assert step_tools.of([spelled], printed={spelled}) == tools and step_tools.spelled(spelled) == spelled
    if tools and "nut" not in name and "comes with" not in name:
        assert (re.search("hex|socket", spelled) is not None) == ("hex key" in tools[0]) and ("Phillips" in spelled) == ("Phillips" in tools[0]), "the screw and its tool say the same"


def test_a_screw_into_wood_takes_a_drill_and_the_bit():
    assert step_tools.of(["3.5 x 20 mm flat-head wood screw"]) == ["Drill", "2.5 mm drill bit", "Small Phillips screwdriver"]
    assert step_tools.said(["Drill", "2.5 mm drill bit", "Small Phillips screwdriver"]) == "Drill, 2.5 mm drill bit, small Phillips screwdriver"
    assert step_tools.said(["Drill", "Phillips screwdriver"]) == "Drill, Phillips screwdriver"


def test_which_tool_on_a_list_will_do():
    same = step_tools.same
    assert same("Small Phillips screwdriver", "Precision screwdriver set") and same("Small flat screwdriver", "Small screwdriver, flat and Phillips")
    assert not same("Small flat screwdriver", "Small Phillips screwdriver") and not same("Small Phillips screwdriver", "Small flat screwdriver")
    assert same("2.5 mm drill bit", "Drill bit, a bit thinner than the screw") and same("Drill", "Drill") and not same("Drill", "Drill bit") and not same("2.5 mm drill bit", "Drill")
    assert same("1.5 mm hex key", "Allen key set") and not same("1.5 mm hex key", "2.5 mm hex key") and not same("2 mm hex key", "Small screws")


@pytest.mark.parametrize("folder, name", [("street", "street_light"), ("magnet", "freezer_alarm"), ("bowl", "noon_feeder"), ("covered", "lamp"), ("clipped", "nudger"), ("front", "planter")])
def test_every_tool_of_a_step_is_on_the_first_page(folder, name):
    found = once.build(WIRED / folder, name)
    assert found["error"] is None, found["error"]
    record, hardware = circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"]))), found["stats"].get("hardware") or []
    plan = instructions.assembly_plan(found["glb_bytes"], name, str, hardware=hardware, wired=wiring_steps.of(record))
    asked, ready = step_tools.among(plan), [row["name"] for row in plan[0]["needs"]["things"]]
    assert set(asked) <= set(ready) and set(asked) <= {label for *_, label in plan[0]["things"]}
    assert all(step.get("tools") for step in plan if "crew" in (step.get("use") or ""))
    assert all(ready.count(one) == 1 for one in asked)
    assert reach.shut(found["glb_bytes"], hardware, record)[1] == asked, "Make and the agent hear of the same ones"
    screws = {row["name"] for row in plan[0]["needs"]["things"] if "screw" in row["name"].lower() and "driver" not in row["name"] and "board" not in row["name"].lower()}
    assert all(step_tools.DRIVE.search(one) or "comes with" in one or "came with" in one for one in screws), screws
    assert all(needed.Named(one).what for one in asked), "each has its drawing"


def thing(name, **more):
    return {"name": name, "note": "For it", "where": "get", **more}


def test_the_first_list_gets_its_screwdrivers_by_itself():
    listed = lambda things, saved=(): [(one["name"], one["where"]) for one in needed.checked(things, [], False, saved)[0]]  # noqa: E731
    both = [thing("Screw board for Pico", known="screws"), thing("Small screws")]
    assert listed(both)[2:] == [("Small Phillips screwdriver", "get"), ("Small flat screwdriver", "get")]
    assert listed([*both, thing("Small screwdriver, flat and Phillips")])[3:] == []
    assert listed(both, [("precision screwdriver set", "Precision screwdriver set")])[2:] == [("Small Phillips screwdriver", "have"), ("Small flat screwdriver", "have")]
    assert listed([thing("Raspberry Pi Pico H", known="pico")])[1:] == []
    assert listed([thing("Scale board", known="scale")])[1:] == [("Small flat screwdriver", "get")], "its four wires go under screws too"
    for page, amount in ((known_parts.PAGES["screws"], 12.5), ("https://www.adafruit.com/product/3284", 1.5)):
        products.change(page, name="It", price={"amount": amount, "currency": "USD", "for": 1, "stock": "in"}, read=time.time())
    assert needed.words(needed.checked(both, [], False, [])[0])[-1].startswith("About $14 to buy"), "12.50 and one of 1.50 that has both ends"


def test_a_tool_the_first_list_lacks_is_said_and_one_too_many_is_not():
    first = [thing("Small screws"), thing("Small Phillips screwdriver")]
    stats = {"making": {"rows": [{"how": "bought", "name": "M2 x 8 mm socket-head screw", "count": 4}]}}
    found = needed.changes(first, stats, ["1.5 mm hex key"])
    assert found["only_in_the_design"] == ["1.5 mm hex key"] and "take Phillips screws of the same size" in found["note"]
    assert needed.changes(first, stats, ["Small Phillips screwdriver"]) is None and needed.changes(first, stats) is None


def test_the_board_says_its_time_and_nurb_compares_it():
    heard = board_link._Heard()
    heard.feed(b"nurb left=7 state=ready\r\nnurb clock 14:32\r\n")
    assert heard.clock[1] == "14:32" and heard.values[-1][1] == {"left": "7", "state": "ready"}, "its values stay"
    at = lambda *t: time.mktime((2026, 12, 27, *t, 0, 0, 0, -1))  # noqa: E731
    assert board_link._off(at(14, 31), "14:32") == 1 and board_link._off(at(0, 1), "23:59") == 2 and board_link._off(at(15, 32), "14:32") == 60
